// Optional long-run QA mode. Only private, freshly generated careers are eligible.
// No writes to the engine, require cache, game storage or user saves.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';

function clone(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(clone);
  const out = {};
  for (const key of Object.keys(value)) if (value[key] !== undefined) out[key] = clone(value[key]);
  return out;
}

// These archives only append in delegated careers. Copy the lists and retain
// old rows. All mutable squads, accounts, fixtures and live matches stay private.
function copyCareer(s) {
  const result = {};
  for (const [key, v] of Object.entries(s)) {
    if (v === undefined) continue;
    if (['worldAdvanced','foreignCupArchive','competitionBasic'].includes(key)) {
      result[key] = {...v, seasons: v.seasons.slice()};
    } else if (key === 'world') {
      result.world = {...v, current: clone(v.current)};
      for (const field of ['history','continentalRecords','globalRecords'])
        if (v[field]) result.world[field] = v[field].slice();
    } else if (key === 'marketBasic') {
      const {deals, aiAccounts: {months, ...accounts}, ...market} = v;
      result.marketBasic = {...clone(market), deals: deals.slice(),
        aiAccounts: {...clone(accounts), months: months.slice()}};
    } else if (key === 'journey' || key === 'academyEvolution') {
      const {history, ...live} = v;
      result[key] = {...clone(live), history: history.slice()};
    } else result[key] = clone(v);
  }
  return result;
}

export function annualEngine(onMatch) {
  const url = new URL('../js/r23-career.js', import.meta.url);
  let source = readFileSync(url, 'utf8');
  // Full validation is performed by the unmodified public engine every year.
  for (const [anchor, replacement] of [
    ...(onMatch ? [
      ['function settle(s,m){', 'function settle(s,m){if(m.home.id===USER||m.away.id===USER)onMatch(s,m,B.leagueDay(s),"league",s.round);'],
      ['function cupResult(s,c,m,scheduledDay){', 'function cupResult(s,c,m,scheduledDay){if(m.home.id===USER||m.away.id===USER)onMatch(s,m,scheduledDay??B.cupDay(s,c),c.kind,c.rounds.length);']
    ] : []),
    ['function validate(s){', 'function validate(s){return true;'],
    ['const copy=M.clone;', 'const copy=v=>v?.marketBasic&&v.journey?copyCareer(v):M.clone(v);']
  ]) {
    if (source.split(anchor).length !== 2) throw Error('Motor schimbat. Rulează fără --annual.');
    source = source.replace(anchor, replacement);
  }
  const module = {exports: {}};
  new Function('module', 'require', 'copyCareer', 'onMatch', source)(module, createRequire(url), copyCareer, onMatch);
  return module.exports.commandCurrent;
}
