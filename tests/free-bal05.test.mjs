import test from 'node:test';
import assert from 'node:assert/strict';
import {USER} from '../scripts/bal-lib.mjs';
import {cashChange, managerLedger, transfers} from '../scripts/bal-ledger.mjs';
import {checkpoints, leagueWindow} from '../scripts/bal-economy-report.mjs';
import {economyCareer} from '../scripts/bal-economy.mjs';

const club = (id, rank, opening) => ({
  id, name: id, xi: 60 - rank, tier: 1, rank, opening, budget: opening - 5, openingPayroll: 10,
  income: 15, gate: 7, sponsors: 4, wages: 10, operations: 10, academy: 2, campus: 0,
  transfers: 0, purchases: 0, sales: 0, prize: rank === 1 ? 8 : 3, balance: rank === 1 ? 500 : 50
});

test('BAL-05 · transferuri interne, tranzacții externe și semnul sumelor managerului', () => {
  const state = {
    rosterBasic: {aiDeals: [
      {season: 1, buyer: 'A', seller: 'B', amount: 140},
      {season: 1, buyer: 'C', seller: 'A', amount: 100},
      {season: 2, buyer: 'B', seller: 'A', amount: 200}
    ]},
    marketBasic: {deals: [{season: 1, clubId: 'A', amount: -80}, {season: 1, clubId: 'B', amount: 50}]}
  };
  assert.deepEqual([...transfers(state, 1, ['A','B'])], [
    ['A',{purchases: 140, sales: 180, transfers: 40}], ['B',{purchases: 50, sales: 140, transfers: 90}]
  ]);
  assert.equal(cashChange(club('A', 1, 200)), 12);
});

test('BAL-05 · comparația folosește soldul de start, fără premiul campioanei', () => {
  const clubs = [club('A', 1, 60), club('B', 2, 100), club('C', 3, 50)];
  const d = leagueWindow([{season: 1, clubs}, {season: 3, clubs}], 1);
  assert.equal(d.longest, 1);
  assert.equal(d.distinct, 1);
  assert.equal(d.richestWins, 0);
  assert.equal(d.medianVsSecond, 0.6);
  assert.equal(d.medianVsRivals, 0.8);
  assert.equal(d.aboveSecond, 0);
  assert.equal(d.flows.change, 52);
  assert.throws(() => checkpoints([{season: 2, clubs}]), /Sezoane/);
});

test('BAL-05 · titlurile managerului se numără, finanțele lui rămân separate', () => {
  const user = rank => ({tier: 1, rank, id: USER, name: 'Manager', xi: 65, opening: 60});
  const d = leagueWindow([
    {season: 1, clubs: [user(1), club('B', 2, 100)]},
    {season: 2, clubs: [club('B', 1, 90), user(2), club('C', 3, 0)]}
  ], 1);
  assert.equal(d.distinct, 2);
  assert.equal(d.aiWins, 1);
  assert.equal(d.managerWins, 1);
  assert.equal(d.managerMedianVsSecond, 0.6);
  assert.equal(d.managerMedianXiGap, 7);
  assert.equal(d.managerBelowSecond, 1);
  assert.equal(d.pairs, 0);
  assert.equal(d.medianVsSecond, null);
  assert.equal(d.medianVsRivals, null);
  assert.equal(d.flows.observations, 3);
  assert.equal(leagueWindow([], 1).medianBudgetVsRivals, null);
});

test('BAL-05 · un sezon real reconciliază fiecare cont și păstrează cele cinci ligi', () => {
  const job = {seed: 7, seasons: 1, country: 'ROU', annual: true};
  const run = economyCareer(job);
  if (process.env.BAL_LEGACY === '1') return assert.match(run.error, /PYR-01/);
  assert.equal(run.error, undefined);
  // A fast replay must produce exactly the same observations as public commands.
  assert.deepEqual(run, economyCareer({...job, annual: false}));
  const [point] = run.checkpoints;
  assert.equal(point.current.clubs, 99);
  assert.deepEqual(point.divisions.map(d => d.active.seasons), [0,0,0,0,1]);
  assert.deepEqual(point.divisions.map(d => d.background.seasons), [1,1,1,1,0]);
  const clubs = run.rows[0].clubs.filter(c => c.id !== USER);
  assert.equal(point.flows.change, clubs.reduce((n, c) => n + c.closing - c.opening, 0));
  for (const c of clubs) assert.equal(cashChange(c), c.closing - c.opening);
  const failed = economyCareer({...job, country: 'ZZZ'});
  assert.ok(failed.error);
  assert.deepEqual(failed.checkpoints, []);
});

test('BAL-05 · plata de la schimbarea anului și încasarea de la primul meci rămân distincte', () => {
  const f = {openingCash: 100, entries: [
    {day: 1824, kind: 'leaguePrize', amount: 5}, {day: 1830, kind: 'wages', amount: -10},
    {day: 1831, kind: 'gate', amount: 8}, {day: 1831, kind: 'transferPurchase', amount: -11}
  ]};
  const a = managerLedger(f, 5, 1470, 1860), b = managerLedger(f, 6, 1860, 2220);
  assert.equal(a.closing, 95);
  assert.equal(a.closing, b.opening);
  assert.equal(b.closing, 92);
  assert.equal(b.purchases, 11);
  assert.throws(() => checkpoints([{season: 1, clubs: [{id: 'A', closing: 95}]},
    {season: 2, clubs: [{id: 'A', opening: 100}]}]), /discontinue/);
});
