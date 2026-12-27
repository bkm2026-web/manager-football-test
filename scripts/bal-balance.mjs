#!/usr/bin/env node
// BAL-03. npm run bal:balance:quick -- --country ROU --json report.json
import {writeFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import market from '../js/r24-market.js';
import {C, USER, newCareer, power, mean, nextAction, args, list, parallel} from './bal-lib.mjs';
import {favourites, finances, seasonDivision, report} from './bal-metrics.mjs';

const membership = state => new Map(state.journey.divisions.flatMap(d => d.ids.map(id => [id, d.tier])));

function measure(start, end, next, previous) {
  const season = C.seasonNumber(end);
  const archive = next.competitionBasic.seasons.at(-1);
  if (archive?.season !== season || C.seasonNumber(next) !== season + 1) throw Error('Arhivă incompletă');
  const current = membership(end), following = membership(next);
  const archived = archive.divisions.flatMap(d => d.table.map(t => [t.id, d.tier]));
  if (new Set(archive.divisions.map(d => d.tier)).size !== end.journey.divisions.length ||
      archived.length !== current.size || current.size !== following.size ||
      archived.some(([id, tier]) => current.get(id) !== tier))
    throw Error('Componența diviziilor nu corespunde arhivei');
  const divisions = archive.divisions.map(d => seasonDivision(d, end.tier, previous, following));
  const active = divisions.find(d => d.active), matches = end.results.flat();
  if (!divisions.some(d => d.tier === 1) ||
      active?.games !== matches.length || active.goals !== matches.reduce((n, r) => n + r.h + r.a, 0) ||
      active.draws !== matches.filter(r => r.h === r.a).length) throw Error('Rezultatele nu corespund arhivei');
  const accounts = Object.keys(end.marketBasic.aiFunds).map(id => {
    const view = market.accountView(end, id);
    if (!view || !current.has(id)) throw Error('Cont AI indisponibil pentru ' + id);
    return {...view, tier: current.get(id)};
  });
  for (const d of divisions) d.economy = finances(accounts.filter(a => a.tier === d.tier));
  const table = C.table(end);
  const user = table.find(t => t.id === USER);
  const strengths = new Map(start.teams.map(t => [t.id, power(t)]));
  const transfers = end.marketBasic.deals.filter(d => d.season === season && ['purchase', 'sale'].includes(d.kind));
  return {
    season, tier: end.tier, userRank: table.indexOf(user) + 1, userPoints: user.pts, userGames: user.p, divisions,
    userPower: power(C.user(end)), leaguePower: mean(end.teams.filter(t => t.id !== USER).map(power)),
    firstLastPowerGap: strengths.get(table[0].id) - strengths.get(table.at(-1).id),
    favourites: favourites(matches, strengths), economy: finances(accounts),
    academyPromotions: end.academy.promotions.filter(p => p.season === season).length,
    transfers: transfers.length, transferVolume: transfers.reduce((total, d) => total + Math.abs(d.amount), 0)
  };
}

export function career({country, seed, seasons, mode}) {
  const rows = [];
  try {
    let state = newCareer(seed, country), previous;
    const tasks = mode === 'delegated' ? ['lineup', 'training', 'contracts', 'transfers', 'academy'] : [];
    for (const task of tasks) {
      const config = task === 'contracts' ? {mode: 'auto'} : {enabled: true};
      state = C.commandCurrent(state, {type: 'management-delegate', task, ...config});
    }
    for (let season = 1; season <= seasons; season++) {
      const start = state;
      let end, steps = 0;
      while (C.seasonNumber(state) === season) {
        if (++steps > 6000) throw Error('Limita de pași depășită');
        end = state;
        const action = nextAction(state);
        if (mode === 'recommended' && state.phase === 'ready' && action.type === 'kickoff')
          state = C.commandCurrent(state, {type: 'recommend'});
        state = C.commandCurrent(state, action);
      }
      rows.push(measure(start, end, state, previous));
      previous = membership(end);
    }
    return {country, seed, mode, rows};
  } catch (e) {
    return {country, seed, mode, rows, error: 'Sezon ' + (rows.length + 1) + ': ' + e.message};
  }
}

const fmt = (v, factor = 1) => v == null ? 'n/a' : (v * factor).toFixed(2).replace('.', ',');
function print(summary, seasons) {
  console.log('BAL-03 · Indicatori descriptivi și repere istorice BAL-04');
  for (const run of summary) {
    console.log(`\n${run.country} · seed ${run.seed} · ${run.mode === 'delegated' ? 'delegat' : '11 recomandat'} · ${run.completed}/${seasons} sezoane`);
    for (const issue of run.issues) console.log('EROARE · ' + issue);
    for (const c of run.checkpoints) {
      console.log(`S${c.seasons} · sold ×${fmt(c.aiCashGrowth)} · costuri ×${fmt(c.aiExpenseGrowth)} · rezervă mediană ${fmt(c.medianMonths)} luni · sezoane cu restanțe ${c.seasonsWithArrears}`);
      console.log(`Club · ${fmt(c.userPointsPerGame)} puncte/meci · ${c.academyPromotions} promovări din academie · liga activă, favorite ${fmt(c.favourites.winRate, 100)}% victorii, ${fmt(c.favourites.upsetRate, 100)}% înfrângeri`);
      console.log('Liga  meciuri  goluri/meci  egaluri%  campioane  serie max  promovate menținute');
      for (const d of c.divisions) {
        const kept = d.newcomers ? d.survived + '/' + d.newcomers : 'n/a';
        console.log([d.tier, d.games, fmt(d.goalsPerGame), fmt(d.drawRate, 100), d.distinctChampions, d.maxStreak, kept]
          .map((v, i) => String(v).padEnd([6, 9, 13, 10, 11, 11, 0][i])).join(''));
      }
      for (const {tier, historical} of c.divisions) {
        if (!historical?.simulated) continue;
        const {real, simulated} = historical;
        const fields = [];
        if (simulated.champions) {
          const label = x => x.profile + ' (' + fmt(x.sameClub, 100) + '% perechi cu aceeași campioană)';
          fields.push(label(real.champions) + ' → ' + label(simulated.champions));
        } else if (real.champions) fields.push('istoric incomplet pentru titluri');
        if (real.matches) {
          const label = x => fmt(x.goalsPerGame) + ' goluri/meci, ' + fmt(x.drawRate, 100) + '% egaluri';
          fields.push(label(real.matches) + ' → ' + label(simulated.matches));
        }
        console.log('L' + tier + ' · istoric → ultimele 10 sezoane · ' + fields.join(' · '));
      }
    }
  }
}

async function main() {
  const o = args(process.argv.slice(2), {country: 'ROU', seeds: '7,42', seasons: 50});
  const country = String(o.country).toUpperCase(), seasons = Number(o.seasons), seeds = list(o.seeds);
  if (!/^[A-Z]{3}$/.test(country) || o.seasons === true || !Number.isSafeInteger(seasons) || seasons < 1 ||
      !seeds.length || seeds.some(s => !Number.isSafeInteger(s)) || new Set(seeds).size !== seeds.length)
    throw Error('Verifică --country ROU --seeds 7,42 --seasons 50');
  const modes = o.compare ? ['delegated', 'recommended'] : ['delegated'];
  const jobs = seeds.flatMap(seed => modes.map(mode => ({country, seed, seasons, mode})));
  const careers = await parallel(fileURLToPath(import.meta.url), jobs);
  const summary = careers.map(c => report(c, seasons));
  print(summary, seasons);
  if (o.json) writeFileSync(o.json, JSON.stringify({schema: 'BAL-03', country, seeds, seasons, summary, careers}, null, 1));
  if (summary.some(r => r.issues.length)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--worker') process.send(career(JSON.parse(process.argv[3])));
  else await main();
}
