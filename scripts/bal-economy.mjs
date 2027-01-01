#!/usr/bin/env node
import {writeFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {C, M, power, newCareer, nextAction, args, list, parallel} from './bal-lib.mjs';
import {annualEngine} from './bal-annual.mjs';
import {accounts, ledger} from './bal-ledger.mjs';
import {checkpoints} from './bal-economy-report.mjs';

// BAL-07. Measure the actual loss of quality in a standard 4-3-3 line.
// Reconstruct the line just before the sale from the receipt, so another
// automatic transfer on the same matchday cannot be counted as part of it.
export function saleImpact(state, deal) {
  const {clubId, in: player, aiReplacement: free} = deal;
  const club = state.teams.find(t => t.id === clubId) ?? state.journey.inactive.find(t => t.id === clubId);
  const base = {clubId, role: player.role, quality: player.ability, free: free.ability};
  if (!club) return {...base, foreign: true};
  const slots = M.roles.filter(role => role === player.role).length;
  const peers = club.players.filter(p => p.role === player.role && p.id !== free.id)
    .map(M.quality).sort((a,b) => b - a);
  const cover = Math.max(peers[slots - 1] ?? 0, free.ability);
  return {...base, cover, loss: Math.max(0, player.ability - cover)};
}

export function economyCareer({seed, country, seasons, annual, adoptAfter = 0}, progress = () => {}) {
  const rows = [];
  let error;
  try {
    // BAL-06. Optional delayed activation only in this synthetic experiment.
    // The game never upgrades existing saves. There is no import path here.
    let state = newCareer(seed, country, adoptAfter ? false : undefined);
    if (state.pyramidVersion !== 1) throw Error('Este necesară structura PYR-01');
    for (const task of ['lineup','training','contracts','transfers','academy']) {
      const config = task === 'contracts' ? {mode: 'auto'} : {enabled: true};
      state = C.commandCurrent(state, {type: 'management-delegate', task, ...config});
    }
    const command = annual ? annualEngine() : C.commandCurrent;
    let start = accounts(state);
    for (let season = 1; season <= seasons; season++) {
      if (adoptAfter && season === adoptAfter + 1) {
        state = {...state, recruitmentVersion: 1, ...(process.env.BAL_06 === '1' ? {} : {retentionVersion: 1})};
        C.validate(state);
      }
      const powers = Object.fromEntries([...state.teams, ...state.journey.inactive].map(t => [t.id, power(t)]));
      const salesToManager = [];
      let end, steps = 0;
      while (C.seasonNumber(state) === season) {
        if (++steps > 6000) throw Error('Limita de pași depășită');
        end = state;
        state = command(state, nextAction(state));
        for (const deal of state.marketBasic.deals.slice(end.marketBasic.deals.length)) {
          if (deal.kind === 'purchase') salesToManager.push(saleImpact(state, deal));
        }
      }
      if (annual) C.validate(state);
      const archive = state.competitionBasic.seasons.at(-1), next = accounts(state);
      if (archive?.season !== season || C.seasonNumber(state) !== season + 1) throw Error('Arhivă incompletă');
      const row = ledger(state, {archive, powers, start, end: accounts(end), tier: end.tier}, next);
      const deals = state.rosterBasic.aiDeals.filter(d => d.season === season);
      row.recruitment = {version: state.recruitmentVersion ?? 0, retention: state.retentionVersion ?? 0,
        salesToManager, exchanges: deals.length,
        imports: deals.filter(d => d.sellerArrival && start[d.buyer]).length,
        projects: row.clubs.filter(c => c.campus > 0).length};
      rows.push(row);
      start = next;
      progress(season);
    }
  } catch (e) {
    error = 'S' + (rows.length + 1) + ' · ' + e.message;
  }
  return {country, seed, rows, checkpoints: checkpoints(rows), error};
}

async function main() {
  const o = args(process.argv.slice(2), {country: 'ROU', seeds: '7,42', seasons: 10});
  const country = String(o.country).toUpperCase(), seeds = list(o.seeds), seasons = Number(o.seasons);
  const adoptAfter = Number(o['adopt-after'] ?? 0);
  if (!/^[A-Z]{3}$/.test(country) || o.seasons === true || !Number.isSafeInteger(seasons) || seasons < 1 ||
      !seeds.length || seeds.some(s => !Number.isSafeInteger(s)) || new Set(seeds).size !== seeds.length ||
      o['adopt-after'] === true || !Number.isSafeInteger(adoptAfter) || adoptAfter < 0 || adoptAfter >= seasons ||
      o.json === true || (o.annual !== undefined && o.annual !== true))
    throw Error('Verifică --country ROU --seeds 7,42 --seasons 100 --annual --adopt-after 60 --json ../raport.json');
  const annual = o.annual === true;
  const careers = await parallel(fileURLToPath(import.meta.url), seeds.map(seed => ({seed, country, seasons, annual, adoptAfter})));
  for (const run of careers) {
    if (!run || run.error || run.rows.length !== seasons) {
      console.error(country, run?.seed, run?.error || 'Parcurs incomplet');
      process.exitCode = 1;
    }
    for (const point of run?.checkpoints || []) {
      const d = point.divisions[0].recent;
      console.log(`${country} · ${run.seed} · S${point.seasons} · sold ×${point.cashGrowth.toFixed(2)} · costuri ×${point.expenseGrowth.toFixed(2)} · rezervă mediană ${point.current.medianMonths.toFixed(1)} luni`);
      console.log(`L1 · ultimele ${d.seasons} sezoane · ${d.distinct} campioane · cel mai mare sold AI la ${d.richestWins} din ${d.aiWins} titluri AI`);
    }
  }
  if (o.json) writeFileSync(o.json, JSON.stringify({schema: 'BAL-05', country, seeds, seasons, annual, adoptAfter, careers}));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--worker') {
    const job = JSON.parse(process.argv[3]);
    process.send(economyCareer(job, n => {
      if (n % 10 === 0 || n === 25) console.log(job.country, job.seed, '· S' + n, 'verificat');
    }));
  } else await main();
}
