import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import catalog from '../js/r23-catalog.js';

import {boundaries, compareHistory, concentration, history} from '../scripts/bal-history.mjs';
import {report} from '../scripts/bal-metrics.mjs';

const fixture = file => JSON.parse(readFileSync(new URL('../scripts/data/bal-' + file + '.json', import.meta.url)));
const titles = fixture('titles'), results = fixture('results');

test('BAL-04 covers the catalogue and keeps ten observations per series', () => {
  const countries = new Map(catalog.countries.map(c => [c.code, c.divisions.length]));
  assert.deepEqual(Object.keys(titles), [...countries.keys()].sort());
  for (const [url, pattern] of Object.values(titles)) {
    assert.match(url, /^https:\/\/www\.rsssf\.org\//);
    assert.equal(pattern.split(',').length, 10);
    for (const slot of pattern.split(',')) assert.match(slot, /^([A-Z]+|[-?])$/);
  }
  let total = 0;
  for (const [id, [code, ...years]] of Object.entries(results)) {
    const [country, tier] = id.split('-');
    assert.ok(+tier > 0 && +tier <= countries.get(country));
    assert.match(code, /^[A-Z0-9]+$/);
    assert.equal(years.length, 10);
    for (const [games, goals, draws] of years) {
      assert.ok([games, goals, draws].every(Number.isSafeInteger));
      assert.ok(games > 0 && goals >= games - draws && draws >= 0 && draws <= games);
      total += games;
    }
  }
  assert.equal(total, 120880);
});

test('BAL-04 concentration uses distinct pairs, with one vote per complete league', () => {
  assert.equal(concentration([]).sameClub, null);
  assert.equal(concentration(['a']).sameClub, null);
  assert.equal(concentration(['a','a','b','b']).sameClub, 1/3);
  assert.equal(concentration(['a','b','c']).sameClub, 0);
  assert.deepEqual(boundaries, [22/90, 32/90]);
  assert.equal(history('ROU', 1).champions.sameClub, 22/90);
  assert.equal(history('ROU', 1).champions.profile, 'Echilibrat');
  assert.equal(history('ENG', 1).champions.profile, 'Competitiv');
  assert.equal(history('BUL', 1).champions.profile, 'Dominant');
  assert.equal(history('BUL', 1).champions.sameClub, 1);
});

test('BAL-04 preserves split titles, vacancies, short histories and absent divisions', () => {
  assert.equal(history('NED', 1).champions.titles, 9);
  assert.equal(history('BLR', 1).champions.vacant, 1);
  assert.equal(history('MEX', 1).champions.titles, 19);
  assert.equal(history('MEX', 1).champions.multiple, true);
  assert.equal(history('CAN', 1).champions.profile, null);
  assert.equal(history('CAN', 1).champions.titles, 7);
  assert.equal(history('ROU', 2).matches.games, 3062);
  assert.equal(history('ROU', 2).champions, null);
  assert.equal(history('ROU', 3), null);
  assert.equal(history('ENG', 2).champions, null);
  assert.equal(history('ENG', 2).matches.games, 5520);
  assert.equal(history('AND', 1).matches, null);
  assert.equal(compareHistory('ROU', 1, []).simulated, null);
});

test('BAL-04 compares only the last decade with match-weighted rates', () => {
  const rows = Array.from({length: 25}, (_, i) => ({
    season: i + 1, economy: {}, favourites: {},
    divisions: [{tier: 1, champion: i < 15 ? i : 'a', active: true,
      games: i === 24 ? 11 : 1, goals: i === 24 ? 20 : 0, draws: i === 24 ? 1 : 0}]
  }));
  const r = report({country: 'ROU', rows}, 25);
  const [first, last] = r.checkpoints.map(c => c.divisions[0]);
  assert.equal(first.historical.simulated.champions.profile, 'Echilibrat');
  assert.equal(last.distinctChampions, 16);
  assert.equal(last.historical.simulated.champions.profile, 'Dominant');
  assert.deepEqual(last.historical.simulated.matches, {games: 20, goalsPerGame: 1, drawRate: 1/20});
  assert.equal(last.historical.real.matches.games, 2942);
  assert.deepEqual(r.issues, []);
});
