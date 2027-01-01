// BAL-08. Synthetic paired careers. No read/write access to the game's saves.
import {writeFileSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {C, M, USER, power, mean, newCareer, nextAction, args, list, parallel} from './bal-lib.mjs';
import {annualEngine} from './bal-annual.mjs';
import {accounts, ledger} from './bal-ledger.mjs';
import {promotionReport,divisionReport,pairedReport} from './bal-promotion-report.mjs';

// BAL-02 plans, submitted like a manager before league kick-off.
// No access to future results. Leave all five delegation settings unchanged.
const profiles = ['staff','adaptive','bal06','projects'];
const plans = {
  attack: {mentality:'attacking', press:'high', tempo:'quick', line:'high'},
  defend: {mentality:'defensive', press:'low', tempo:'slow', line:'low'},
  base: {mentality:'balanced', press:'balanced', tempo:'balanced', line:'mid'}
};

export function planFor(gap) {
  return gap > 2 ? 'defend' : gap < -2 ? 'attack' : 'base';
}

export function career({country, seed, mode, seasons, annual, onMatch}, stopAfterSeason) {
  const rows = [];
  try {
    let s = newCareer(seed, country, true, mode !== 'bal06');
    if (s.recruitmentVersion !== 1 || s.tier !== 5) throw Error('Profilul BAL-06 sau BAL-07 este necesar');
    if (!profiles.includes(mode)) throw Error('Mod de joc necunoscut');
    const tasks = ['lineup','training','contracts','transfers','academy'];
    if (mode === 'projects') tasks.push('campus','staff');
    for (const task of tasks) {
      const config = task === 'contracts' ? {mode:'auto'} : {enabled:true};
      s = C.commandCurrent(s, {type:'management-delegate', task, ...config});
    }
    const play = annual ? annualEngine(onMatch) : C.commandCurrent;
    let start = accounts(s);
    for (let season = 1; season <= seasons; season++) {
      const tier = s.tier, opening = C.finance(s), eventCount = s.clubBasic.events.length;
      const openingEntries = s.finance.entries.length, openingBalance = s.finance.balance;
      const powers = Object.fromEntries([...s.teams,...s.journey.inactive].map(t => [t.id,power(t)]));
      const decisions = {attack:0,defend:0,base:0};
      let steps = 0, end;
      while (C.seasonNumber(s) === season) {
        if (++steps > 6000) throw Error('Calendar blocat');
        const action = nextAction(s);
        if (mode === 'adaptive' && action.type === 'kickoff') {
          const key = planFor(power(C.opponent(s)) - power(C.user(s)));
          decisions[key]++;
          const plan = M.checkPlan({...s.tactics,...plans[key]});
          if (JSON.stringify(plan) !== JSON.stringify(s.tactics)) s = play(s,{type:'plan',plan});
        }
        end = s;
        s = play(s,action);
      }
      C.validate(s);
      const next = accounts(s), archive = s.competitionBasic.seasons.at(-1), h = s.journey.history.at(-1);
      if (archive?.season !== season || h?.season !== season || h.to !== s.tier || h.tier !== tier)
        throw Error('Istoric inconsistent');
      const {clubs} = ledger(s,{archive,powers,openingEntries,start,end:accounts(end),tier},next);
      const manager = clubs.find(c => c.id === USER);
      if (manager.opening !== openingBalance) throw Error('Sold inițial inconsistent');
      const rivals = clubs.filter(c => c.tier === tier && c.id !== USER);
      const matches = h.directScores.filter(([,a,b]) => a === USER || b === USER).map(([,a,b,gf,ga]) => {
        const home = a === USER;
        return {id:home ? b : a, points:gf === ga ? 1 : (gf > ga) === home ? 3 : 0};
      });
      if (matches.length !== 38 || matches.reduce((n,m)=>n+m.points,0) !== manager.pts ||
          manager.rank !== h.rank || rivals.some(c => matches.filter(m => m.id === c.id).length !== 2))
        throw Error('Rezultate directe inconsistente');
      const top = new Set(rivals.slice().sort((a,b)=>a.rank-b.rank).slice(0,2).map(c=>c.id));
      const purchases = s.marketBasic.deals.filter(d => d.season === season && d.kind === 'purchase');
      const moves = s.journey.divisions.flatMap(d => d.ids.map(id => [id,d.tier]));
      const destinations = new Map(moves);
      const ai = clubs.filter(c=>c.id!==USER).map(c=>({
        id:c.id,tier:c.tier,to:destinations.get(c.id),rank:c.rank,pts:c.pts,xi:c.xi,
        purchases:c.purchases,wages:c.wages,investment:c.academy+c.campus
      }));
      const external = (s.world?.history || []).filter(c=>c.season===season &&
        !['national','national-super'].includes(c.kind)).flatMap(c=>c.rounds.flat())
        .filter(m=>m.home===USER || m.away===USER).length;
      const events = s.clubBasic.events.slice(eventCount);
      rows.push({season,tier,to:s.tier,rank:h.rank,points:h.points,xi:manager.xi,
        gap:manager.xi-mean(rivals.map(c=>c.xi)),second:clubs.find(c=>c.tier===tier&&c.rank===2).pts,
        headToHead:matches.filter(m=>top.has(m.id)).reduce((n,m)=>n+m.points,0),
        budget:opening.available,wages:manager.wages,spend:manager.purchases,
        external,closing:manager.closing,prize:manager.prize,
        projects:events.filter(e=>e.kind==='project').map(e=>e.target),
        hires:events.filter(e=>e.kind==='staff-contract').reduce((n,e)=>n+e.fee,0),
        investment:events.filter(e=>['project','investment'].includes(e.kind))
          .reduce((n,e)=>n+e.cost,0),
        signings:purchases.map(d=>d.in.ability),decisions,ai});
      start = next;
      if (stopAfterSeason?.(s, rows.at(-1), clubs)) break;
    }
    return {country,seed,mode,rows};
  } catch (e) {
    return {country,seed,mode,rows,error:'S'+(rows.length+1)+' · '+e.message};
  }
}

async function main() {
  const o = args(process.argv.slice(2),{countries:'ROU,ENG,BRA,GIB',seeds:'1,2,3,7,42',seasons:5,modes:'staff,adaptive,bal06'});
  const countries = list(o.countries), seeds = list(o.seeds), seasons = Number(o.seasons);
  const annual = o.annual === true, modes = list(o.modes);
  if (!modes.length || new Set(modes).size!==modes.length || modes.some(m=>!profiles.includes(m)))
    throw Error('Verifică --modes staff,adaptive,projects,bal06');
  if (!countries.length || !seeds.length || countries.some(c=>!/^[A-Z]{3}$/.test(c)) ||
      seeds.some(s=>!Number.isSafeInteger(s)) || new Set(seeds).size !== seeds.length ||
      new Set(countries).size !== countries.length || !Number.isSafeInteger(seasons) || seasons < 1 ||
      o.seasons === true || (o.annual !== undefined && !annual) || o.json === true)
    throw Error('Verifică --countries ROU,ENG --seeds 7,42 --seasons 4 --annual --json ../raport.json');
  const jobs = countries.flatMap(country=>seeds.flatMap(seed=>modes.map(mode=>({country,seed,mode,seasons,annual}))));
  const runs = await parallel(fileURLToPath(import.meta.url), jobs);
  const report={schema:'BAL-08',countries,seeds,seasons,annual,modes,runs};
  report.promotions=promotionReport(runs,seasons);
  report.divisions=divisionReport(report);
  report.pairs=pairedReport(report);
  if (o.json) writeFileSync(o.json,JSON.stringify(report));
  for (const run of runs) if (run.error) console.error(run.country,run.seed,run.mode,run.error);
  console.table(report.promotions);
  if (runs.some(r=>r.error)) process.exitCode = 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv[2] === '--worker') {
    const run = career(JSON.parse(process.argv[3]));
    console.log(run.country,run.seed,run.mode,run.error || run.rows.map(r=>r.tier+'/'+r.rank).join(' '));
    process.send(run);
  } else await main();
}
