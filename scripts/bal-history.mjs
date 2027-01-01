// BAL-04. Offline references for QA only. No imports from the game engine.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import catalog from '../js/r23-catalog.js';

const read = file => JSON.parse(readFileSync(new URL('./data/bal-' + file + '.json', import.meta.url)));
const titles = read('titles'), results = read('results');

export function concentration(winners) {
  const counts = new Map();
  for (const id of winners) counts.set(id, (counts.get(id) || 0) + 1);
  const n = winners.length, sizes = [...counts.values()];
  // Chance that two different titles drawn without replacement went to the same club.
  const sameClub = n < 2 ? null : sizes.reduce((sum, k) => sum + k * (k - 1), 0) / (n * (n - 1));
  return {titles: n, clubs: counts.size, mostTitles: n ? Math.max(...sizes) : null, sameClub};
}

const archive = new Map(Object.entries(titles).map(([country, [source, pattern]]) => {
  const slots = pattern.split(',');
  const winners = slots.filter(x => x !== '-' && x !== '?').flatMap(x => [...x]);
  return [country, {source, ...concentration(winners), missing: slots.filter(x => x === '?').length,
    vacant: slots.filter(x => x === '-').length, multiple: slots.some(x => x.length > 1)}];
}));

// One vote per league. Equal values always go into the same group.
const reference = [...archive.values()].filter(x => !x.missing && x.sameClub !== null)
  .map(x => x.sameClub).sort((a, b) => a - b);
export const boundaries = [1, 2].map(k => reference[Math.ceil(k * reference.length / 3) - 1]);
function profile(value) {
  if (value === null) return null;
  if (value <= boundaries[0]) return 'Echilibrat';
  return value <= boundaries[1] ? 'Competitiv' : 'Dominant';
}

function rates(years) {
  const sum = key => years.reduce((n, d) => n + d[key], 0);
  const games = sum('games');
  return {games, goalsPerGame: sum('goals') / games, drawRate: sum('draws') / games};
}

export function history(country, tier) {
  const entry = tier === 1 && archive.get(country);
  const data = results[country + '-' + tier];
  if (!entry && !data) return null;
  const champions = entry ? {...entry, profile: entry.missing ? null : profile(entry.sameClub)} : null;
  const matches = data ? {code: data[0], ...rates(data.slice(1).filter(Boolean)
    .map(([games, goals, draws]) => ({games, goals, draws})))} : null;
  return {champions, matches};
}

// Only compare a full decade, even at S25, S50 and S100. Cumulative BAL-03
// statistics still describe the entire career at that checkpoint.
export function compareHistory(country, tier, rows) {
  const real = history(country, tier);
  if (!real) return null;
  const last = rows.slice(-10);
  if (last.length !== 10) return {real, simulated: null};
  const titles = real.champions?.profile ? concentration(last.map(d => d.champion)) : null;
  return {real, simulated: {
    champions: titles && {...titles, profile: profile(titles.sameClub)},
    matches: real.matches && rates(last)
  }};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('BAL-04 · Campionate până în 2025 · ' + reference.length + ' profiluri');
  console.log('Limite între treimi (%)', ...boundaries.map(n => (100 * n).toFixed(2)));
  console.log('Liga\tProfil\tTitluri\tCluburi\tPerechi (%)\tMeciuri\tGoluri/meci\tEgaluri (%)');
  for (const {code, divisions} of catalog.countries) {
    for (const {tier} of divisions) {
      const {champions: c, matches: m} = history(code, tier) || {};
      console.log([code + '-' + tier, c?.profile, c?.titles, c?.clubs,
        c && (100 * c.sameClub).toFixed(2), m?.games, m?.goalsPerGame.toFixed(2),
        m && (100 * m.drawRate).toFixed(2)].map(v => v ?? '—').join('\t'));
    }
  }
}
