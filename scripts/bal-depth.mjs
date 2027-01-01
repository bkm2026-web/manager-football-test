#!/usr/bin/env node
// BAL-02: decision-depth check.
// Plays the same careers many times, changing one manager decision at a time, and checks that
// no fixed choice always wins, no choice is always a trap, and adapting to the opponent pays off.
// Usage: node scripts/bal-depth.mjs [--seeds 1,...,10] [--variants base,attack,...] [--strict] [--json out.json]
import {writeFileSync, readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {C, M, USER, newCareer, power, mean, tryCmd, nextAction, args, list, parallel, verdict, printVerdicts} from './bal-lib.mjs';

const ATTACK = {mentality: 'attacking', press: 'high', tempo: 'quick', line: 'high'};
const DEFEND = {mentality: 'defensive', press: 'low', tempo: 'slow', line: 'low'};
const BALANCED = {mentality: 'balanced', press: 'balanced', tempo: 'balanced', line: 'mid'};
// Each variant is a manager who always makes the same choice. "adaptive" reads the opponent first.
export const VARIANTS = {
  base: {label: 'echilibrat, primul 11 recomandat'},
  attack: {label: 'atac total', plan: ATTACK},
  mentAtt: {label: 'doar mentalitate ofensivă', plan: {mentality: 'attacking'}},
  defend: {label: 'apărare totală', plan: DEFEND},
  mentDef: {label: 'doar mentalitate defensivă', plan: {mentality: 'defensive'}},
  lineLow: {label: 'linie joasă', plan: {line: 'low'}, extra: true},
  lineHigh: {label: 'linie sus', plan: {line: 'high'}, extra: true},
  pressLow: {label: 'presing jos', plan: {press: 'low'}, extra: true},
  pressHigh: {label: 'presing sus', plan: {press: 'high'}, extra: true},
  tempoSlow: {label: 'tempo lent', plan: {tempo: 'slow'}, extra: true},
  tempoQuick: {label: 'tempo rapid', plan: {tempo: 'quick'}, extra: true},
  f442: {label: 'formația 4-4-2', formation: '4-4-2'},
  f451: {label: 'formația 4-5-1', formation: '4-5-1'},
  f352: {label: 'formația 3-5-2', formation: '3-5-2'},
  f532: {label: 'formația 5-3-2', formation: '5-3-2'},
  intense: {label: 'intensitate mare', intensity: 'intense'},
  light: {label: 'intensitate ușoară', intensity: 'light'},
  trainAdv: {label: 'antrenament avansat', preset: 'advanced'},
  noRotate: {label: 'fără rotație (același 11)', noRecommend: true},
  adaptive: {label: 'se adaptează la adversar', adaptive: true},
  worstXI: {label: 'control: 11 slăbit', worst: true, control: true},
};
const FIXED = Object.keys(VARIANTS).filter(k => !['base', 'adaptive'].includes(k) && !VARIANTS[k].control);
const GAP = 2; // quality points that make an opponent "stronger" or "weaker"
const context = d => d > GAP ? 'mai puternic' : d < -GAP ? 'mai slab' : 'egal';

function weakenXI(s) {
  const u = C.user(s), xi = [...s.lineup];
  const bench = u.players.filter(p => !xi.includes(p.id)).sort((a, b) => M.quality(b) - M.quality(a));
  const starters = xi.map((id, i) => ({i, p: u.players.find(q => q.id === id)})).filter(x => x.i > 0)
    .sort((a, b) => M.quality(b.p) - M.quality(a.p)).slice(0, 5);
  starters.forEach((st, k) => {
    const cand = [...xi]; cand[st.i] = bench.at(-1 - k)?.id;
    const t = tryCmd(s, {type: 'lineup', xi: cand});
    if (t !== s) { s = t; xi[st.i] = cand[st.i]; }
  });
  return s;
}

const DELEGATED = ['lineup', 'training', 'contracts', 'transfers', 'academy'];
// "matur": a delegated career played until at least four league rivals are clearly weaker,
// so decisions are also measured with the club as a favourite in part of its matches.
function snapshot({seed, file, maxSeasons = 6}) {
  let s = newCareer(seed);
  for (const t of DELEGATED) s = tryCmd(s, {type: 'management-delegate', task: t, ...(t === 'contracts' ? {mode: 'auto'} : {enabled: true})});
  const weaker = x => { const me = power(C.user(x)); return x.teams.filter(t => t.id !== USER && power(t) < me - GAP).length; };
  while (C.seasonNumber(s) < maxSeasons && weaker(s) < 4) {
    const S = C.seasonNumber(s);
    let steps = 0;
    while (C.seasonNumber(s) === S && steps++ < 6000) s = C.commandCurrent(s, nextAction(s));
  }
  for (const t of ['lineup', 'training']) s = tryCmd(s, {type: 'management-delegate', task: t, enabled: false});
  writeFileSync(file, C.pack(s));
  return {seed, file, season: C.seasonNumber(s), weaker: weaker(s)};
}

function season({variant, seed, seasons = 1, file, scenario = 'start'}) {
  const v = VARIANTS[variant];
  let s = file ? C.unpack(readFileSync(file, 'utf8')) : newCareer(seed);
  const last = C.seasonNumber(s) + seasons - 1;
  if (v.intensity) s = tryCmd(s, {type: 'team-intensity', intensity: v.intensity});
  if (v.preset) s = tryCmd(s, {type: 'training-preset', preset: v.preset});
  const out = [];
  while (C.seasonNumber(s) <= last) {
    const S = C.seasonNumber(s), oppPower = Object.fromEntries(s.teams.map(t => [t.id, power(t)]));
    let prev = s, steps = 0;
    while (C.seasonNumber(s) === S && steps < 6000) {
      prev = s;
      const a = nextAction(s);
      if (s.phase === 'ready' && a.type === 'kickoff') {
        if (v.formation && s.tactics.formation !== v.formation) s = tryCmd(s, {type: 'formation', formation: v.formation});
        let plan = v.plan;
        if (v.adaptive) {
          const d = power(C.opponent(s)) - power(C.user(s));
          plan = d > GAP ? DEFEND : d < -GAP ? ATTACK : BALANCED;
        }
        if (plan) {
          const p = M.checkPlan({...s.tactics, ...plan});
          if (JSON.stringify(p) !== JSON.stringify(s.tactics)) s = tryCmd(s, {type: 'plan', plan: p});
        }
        if (v.worst) s = weakenXI(s); else if (!v.noRecommend) s = tryCmd(s, {type: 'recommend'});
      }
      s = C.commandCurrent(s, a);
      steps++;
    }
    const table = C.table(prev), me = table.find(r => r.id === USER), myPower = oppPower[USER];
    const matches = prev.results.flat().filter(m => m.home === USER || m.away === USER).map(m => {
      const home = m.home === USER, f = home ? m.h : m.a, g = home ? m.a : m.h, opp = home ? m.away : m.home;
      return {ctx: context((oppPower[opp] ?? myPower) - myPower), pts: f > g ? 3 : f === g ? 1 : 0, gf: f, ga: g};
    });
    out.push({season: S, pts: me.pts, gf: me.gf, ga: me.ga, rank: table.indexOf(me) + 1, matches});
  }
  return {variant, seed, scenario, seasons: out};
}

function evaluate(runs) {
  const by = {};
  for (const r of runs) (by[r.variant] ??= []).push(r);
  const baseBySeed = Object.fromEntries((by.base || []).map(r => [r.scenario + ':' + r.seed, r.seasons[0].pts]));
  const rows = Object.entries(by).map(([variant, rs]) => {
    const diffs = rs.map(r => r.seasons[0].pts - baseBySeed[r.scenario + ':' + r.seed]);
    const ctx = {};
    for (const r of rs) for (const m of r.seasons[0].matches) (ctx[m.ctx] ??= []).push(m.pts);
    return {variant, label: VARIANTS[variant].label, pts: mean(rs.map(r => r.seasons[0].pts)), diff: mean(diffs),
      se: diffs.length > 1 ? Math.sqrt(mean(diffs.map(d => (d - mean(diffs)) ** 2)) * diffs.length / (diffs.length - 1) / diffs.length) : 0,
      gf: mean(rs.map(r => r.seasons[0].gf)), ga: mean(rs.map(r => r.seasons[0].ga)),
      ctx: Object.fromEntries(Object.entries(ctx).map(([k, p]) => [k, {ppm: mean(p), n: p.length}]))};
  });
  return rows;
}

async function main() {
  const o = args(process.argv.slice(2), {seeds: '1,2,3,4,5,6,7,8,9,10', variants: Object.keys(VARIANTS).filter(k => !VARIANTS[k].extra).join(',')});
  const seeds = list(o.seeds), variants = list(o.variants);
  if (!variants.includes('base')) variants.unshift('base');
  const scenarios = o.scenario === 'start' || o.scenario === 'matur' ? [o.scenario] : ['start', 'matur'];
  const t0 = Date.now(), me = fileURLToPath(import.meta.url), dir = mkdtempSync(join(tmpdir(), 'bal-depth-'));
  let snaps = [];
  if (scenarios.includes('matur')) {
    snaps = await parallel(me, seeds.map(seed => ({snapshot: true, seed, file: join(dir, `matur-${seed}.txt`)})));
    console.log('Scenariu matur: ' + snaps.map(x => `seed ${x.seed} sezonul ${x.season} (${x.weaker} rivali mai slabi)`).join(', '));
  }
  const jobs = scenarios.flatMap(scenario => variants.flatMap(variant => seeds.map(seed => ({variant, seed, scenario,
    ...(scenario === 'matur' ? {file: snaps.find(x => x.seed === seed).file} : {})}))));
  const runs = await parallel(me, jobs);
  rmSync(dir, {recursive: true, force: true});
  const rows = evaluate(runs), get = k => rows.find(r => r.variant === k);
  console.log(`BAL-02 adâncime: ${variants.length} variante × ${seeds.length} cariere × ${scenarios.join(' + ')}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log('variantă                        puncte  față de bază   goluri     puncte/meci: mai slab · egal · mai puternic');
  for (const r of rows) {
    const c = k => r.ctx[k] ? r.ctx[k].ppm.toFixed(2) : '–';
    console.log(`${r.label.padEnd(32)}${r.pts.toFixed(1).padEnd(8)}${((r.diff >= 0 ? '+' : '') + r.diff.toFixed(1) + ' ±' + r.se.toFixed(1)).padEnd(15)}${(r.gf.toFixed(0) + '–' + r.ga.toFixed(0)).padEnd(11)}${c('mai slab')} · ${c('egal')} · ${c('mai puternic')}`);
  }
  const fixed = rows.filter(r => FIXED.includes(r.variant));
  const best = fixed.reduce((a, b) => (b.diff > a.diff ? b : a), {diff: 0, label: 'echilibrat'});
  const v = [
    verdict(fixed.every(r => r.diff <= 3), 'nicio alegere fixă dominantă', `cea mai bună: ${best.label} ${best.diff >= 0 ? '+' : ''}${best.diff.toFixed(1)}`, '≤ +3 puncte față de bază'),
    verdict(fixed.every(r => r.diff >= -8), 'nicio capcană', fixed.filter(r => r.diff < -8).map(r => `${r.label} ${r.diff.toFixed(1)}`).join(', ') || 'niciuna', '≥ −8 puncte față de bază'),
  ];
  if (get('adaptive')) {
    const gain = get('adaptive').diff - Math.max(0, best.diff);
    v.push(verdict(gain >= 4, 'adaptarea la adversar contează', `${gain >= 0 ? '+' : ''}${gain.toFixed(1)} față de cea mai bună alegere fixă`, '≥ +4 puncte'));
  }
  const trio = ['attack', 'base', 'defend'].map(get).filter(Boolean);
  if (trio.length === 3) {
    const winners = new Set(['mai slab', 'egal', 'mai puternic'].map(k => trio.reduce((a, b) => ((b.ctx[k]?.ppm ?? -1) > (a.ctx[k]?.ppm ?? -1) ? b : a)).variant));
    v.push(verdict(winners.size === 3, 'fiecare mentalitate câștigă într-un context', [...winners].map(k => VARIANTS[k].label).join(', '), 'atac, echilibru și apărare, câte un context fiecare'));
  }
  if (get('worstXI')) v.push(verdict(get('worstXI').diff <= -8, 'control: calitatea lotului contează', get('worstXI').diff.toFixed(1), '≤ −8 puncte'));
  // A decision is "dead" only if it changes nothing overall AND in no context (a context-dependent
  // choice can average out to zero across a season and still matter match by match).
  const base = get('base'), spread = r => Math.max(...Object.keys(base.ctx).map(k => Math.abs((r.ctx[k]?.ppm ?? base.ctx[k].ppm) - base.ctx[k].ppm)));
  const dead = fixed.filter(r => Math.abs(r.diff) < 1.5 && spread(r) < .15).map(r => r.label);
  if (dead.length) console.log(`\nInfo: decizii fără efect (|Δ| < 1,5 puncte și sub 0,15 puncte/meci în orice context): ${dead.join(', ')}`);
  const pass = printVerdicts('Ținte BAL-02', v);
  if (o.json) writeFileSync(o.json, JSON.stringify({seeds, variants, rows, verdicts: v}, null, 1));
  if (o.strict && !pass) process.exit(1);
}

if (process.argv[2] === '--worker') { const job = JSON.parse(process.argv[3]); process.send(job.snapshot ? snapshot(job) : season(job)); }
else await main();
