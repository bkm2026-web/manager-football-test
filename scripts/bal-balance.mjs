#!/usr/bin/env node
// BAL-01: long-career balance check.
// Plays fully delegated careers for many seasons and checks the targets from the roadmap:
// no dynasties, varied champions, AI money under control, realistic goals and draws.
// Usage: node scripts/bal-balance.mjs [--seeds 7,42] [--seasons 50] [--strict] [--json out.json]
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {C, USER, newCareer, power, mean, tryCmd, nextAction, args, list, parallel, verdict, printVerdicts} from './bal-lib.mjs';

const TASKS = ['lineup', 'training', 'contracts', 'transfers', 'academy'];

function career({seed, seasons}) {
  let s = newCareer(seed);
  for (const t of TASKS) s = tryCmd(s, {type: 'management-delegate', task: t, ...(t === 'contracts' ? {mode: 'auto'} : {enabled: true})});
  const rows = [];
  while (C.seasonNumber(s) <= seasons) {
    const S = C.seasonNumber(s);
    let prev = s, steps = 0;
    try {
      while (C.seasonNumber(s) === S && steps < 6000) { prev = s; s = C.commandCurrent(s, nextAction(s)); steps++; }
    } catch (e) { rows.push({season: S, crash: String(e.message)}); break; }
    if (steps >= 6000) { rows.push({season: S, stuck: true}); break; }
    const table = C.table(prev), res = prev.results.flat();
    const funds = Object.values(prev.marketBasic?.aiFunds || {}).map(f => f.balance);
    rows.push({season: S, tier: prev.tier, champion: table[0].id, championName: table[0].name, userRank: table.findIndex(r => r.id === USER) + 1,
      goals: mean(res.map(m => m.h + m.a)), draws: res.filter(m => m.h === m.a).length / Math.max(1, res.length),
      aiMean: mean(funds), aiNeg: funds.filter(x => x < 0).length,
      userPower: power(prev.teams.find(t => t.id === USER)), leaguePower: mean(prev.teams.filter(t => t.id !== USER).map(power))});
  }
  return {seed, rows};
}

function evaluate(careers, seasons) {
  const out = [];
  for (const {seed, rows} of careers) {
    const ok = rows.filter(r => !r.crash && !r.stuck);
    let best = 0, run = 0, last = null;
    for (const r of ok) { run = r.champion === last ? run + 1 : 1; last = r.champion; best = Math.max(best, run); }
    const top = ok.filter(r => r.tier === 1), pool = top.length >= 10 ? top : ok;
    out.push({seed, seasons: ok.length, crash: rows.find(r => r.crash || r.stuck), maxStreak: best,
      distinctTop: top.length >= 10 ? new Set(top.map(r => r.champion)).size : null, topSeasons: top.length,
      userTitles: ok.filter(r => r.champion === USER).length,
      aiGrowth: ok.length > 1 && ok[0].aiMean > 0 ? ok.at(-1).aiMean / ok[0].aiMean : 1, aiNegSeasons: ok.filter(r => r.aiNeg > 0).length,
      goals: mean(pool.map(r => r.goals)), draws: mean(pool.map(r => r.draws)), goalsScope: top.length >= 10 ? 'prima ligă' : 'toate ligile'});
  }
  return out;
}

async function main() {
  const o = args(process.argv.slice(2), {seeds: '7,42', seasons: 50});
  const seasons = Number(o.seasons), seeds = list(o.seeds);
  const t0 = Date.now();
  const careers = await parallel(fileURLToPath(import.meta.url), seeds.map(seed => ({seed, seasons})));
  const summary = evaluate(careers, seasons);
  console.log(`BAL-01 balans: ${seeds.length} cariere × ${seasons} sezoane, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  console.log('seed  sezoane  serie max  campioni L1  titluri user  bani AI ×  sezoane AI pe minus  goluri  egaluri');
  for (const r of summary) console.log(`${String(r.seed).padEnd(6)}${String(r.seasons).padEnd(9)}${String(r.maxStreak).padEnd(11)}${String(r.distinctTop ?? 'n/a').padEnd(13)}${String(r.userTitles).padEnd(14)}${r.aiGrowth.toFixed(1).padEnd(11)}${String(r.aiNegSeasons).padEnd(21)}${r.goals.toFixed(2).padEnd(8)}${(r.draws * 100).toFixed(1)}%`);
  const all = f => summary.every(f), long = seasons >= 30;
  const v = [
    verdict(all(r => !r.crash), 'fără crash sau blocaje', summary.filter(r => r.crash).length + ' cariere oprite', '0'),
    verdict(all(r => r.maxStreak <= 5), 'cea mai lungă serie de titluri consecutive', Math.max(...summary.map(r => r.maxStreak)), '≤ 5'),
    ...(long ? [verdict(all(r => r.distinctTop === null || r.distinctTop >= 8), 'campioni diferiți în prima ligă', summary.map(r => r.distinctTop ?? 'n/a').join(' / '), '≥ 8')] : []),
    verdict(all(r => r.aiGrowth <= 3), 'creșterea banilor AI', summary.map(r => '×' + r.aiGrowth.toFixed(1)).join(' / '), '≤ ×3'),
    ...(long ? [verdict(all(r => r.aiNegSeasons > 0), 'cluburi AI care ajung pe minus', summary.map(r => r.aiNegSeasons).join(' / ') + ' sezoane', '> 0')] : []),
    verdict(all(r => r.goals >= 2.5 && r.goals <= 2.8), 'goluri pe meci', summary.map(r => r.goals.toFixed(2)).join(' / '), '2,5–2,8'),
    verdict(all(r => r.draws >= .24 && r.draws <= .28), 'procent de egaluri', summary.map(r => (r.draws * 100).toFixed(1) + '%').join(' / '), '24–28%'),
  ];
  const pass = printVerdicts('Ținte BAL-01', v);
  if (o.json) writeFileSync(o.json, JSON.stringify({seeds, seasons, summary, verdicts: v, careers}, null, 1));
  if (o.strict && !pass) process.exit(1);
}

if (process.argv[2] === '--worker') { process.send(career(JSON.parse(process.argv[3]))); }
else await main();
