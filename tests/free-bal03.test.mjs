import test from 'node:test';
import {career} from '../scripts/bal-balance.mjs';
import assert from 'node:assert/strict';
import {divisionReport, favourites, finances, report, seasonDivision} from '../scripts/bal-metrics.mjs';

const division = (tier, champion, active, games = 2, goals = 4, draws = 0) => ({
  tier, champion, active, games, goals, draws, promoted: 0, relegated: 0, dropped: 0, bouncedBack: 0, newcomers: 0, survived: 0
});

test('BAL-03: promotion cannot join a division-two trophy to the top-flight streak', () => {
  const years = [
    {divisions: [division(1,'other',false), division(2,'user',true)]},
    {divisions: [division(1,'user',true), division(2,'down',false)]},
    {divisions: [division(1,'user',true), division(2,'down',false)]},
    {divisions: [division(1,'other',false), division(2,'user',true)]}
  ];
  const top = divisionReport(years, 1);
  assert.equal(top.maxStreak, 2);
  assert.equal(top.distinctChampions, 2);
  assert.equal(top.active.seasons, 2);
  assert.equal(top.background.seasons, 2);
  assert.equal(divisionReport(years, 2).maxStreak, 2);
  assert.throws(() => divisionReport(years, 3));
});

test('BAL-03: totals weight matches, and no data stays unknown', () => {
  const stats = divisionReport([{divisions:[division(1,'a',false)]},
    {divisions:[division(1,'b',false, 6, 20, 2)]}],1);
  assert.equal(stats.goalsPerGame, 3);
  assert.equal(stats.drawRate, .25);
  assert.equal(stats.survivalRate, null);
  assert.equal(stats.active.goalsPerGame, null);
  assert.equal(stats.active.drawRate, null);
});

test('BAL-03: one match counts once, survival is determined by next membership', () => {
  const div = {tier:2,table:['a','b','c'].map(id=>({
    id, p:2, w:1, d:0, l:1, gf:2, ga:2, pts:3
  }))};
  const before = new Map([['a',3],['b',2],['c',3]]);
  const after = new Map([['a',1],['b',2],['c',3]]);
  const d = seasonDivision(div, 2, before, after);
  assert.equal(d.games,3);
  assert.equal(d.goals,6);
  assert.equal(d.newcomers,2);
  assert.equal(d.survived,1);
  assert.equal(d.promoted,1);
  assert.equal(d.relegated,1);
  const back = seasonDivision(div, 2, new Map([['a',1],['b',1],['c',2]]), after);
  assert.equal(back.dropped,2);
  assert.equal(back.bouncedBack,1);
  assert.equal(divisionReport([{divisions:[back]}],2).immediateReturnRate,.5);
  assert.equal(seasonDivision(div,2,null,after).newcomers,0);
  assert.throws(()=>seasonDivision(div,2,before,new Map()));
});

test('BAL-03: reserve bands include 3 and 12, deduct arrears and exclude unknown costs', () => {
  const account = (balance,expenses=10,wageArrears=0,operationsArrears=0) =>
    ({balance,expenses,payroll:5,wageArrears,operationsArrears});
  const f = finances([account(30),account(120),account(121),account(5,10,5,1),account(7,0)]);
  assert.deepEqual([f.below3,f.from3to12,f.above12,f.unknownMonths],[1,2,1,1]);
  assert.equal(f.medianMonths,7.5);
  assert.equal(f.negativeCash,0);
  assert.equal(f.negativeAfterArrears,1);
  assert.equal(f.withArrears,1);
  assert.equal(finances([]).medianMonths,null);
});

test('BAL-03: opening strengths handle away favourites, upsets, draws and equal squads', () => {
  const strengths=new Map([['a',50],['b',55],['c',50]]);
  const f=favourites([{home:'a',away:'b',h:0,a:1},{home:'b',away:'a',h:1,a:2},
    {home:'a',away:'b',h:1,a:1},{home:'a',away:'c',h:2,a:1}],strengths);
  assert.deepEqual(f,{games:3,level:1,wins:1,draws:1,upsets:1,winRate:1/3,upsetRate:1/3});
});

test('BAL-03: no performance cutoffs, technical failures reported at every horizon', () => {
  const rows=Array.from({length:100},(_,i)=>({season:i+1,divisions:[division(1,'same',true)],
    economy:{meanBalance:i+1,meanPayroll:1,meanExpenses:1,withArrears:0,medianMonths:2},
    userPoints:5,userGames:2,favourites:{games:0,wins:0,upsets:0},academyPromotions:0,transferVolume:0}));
  const r=report({rows},100);
  assert.deepEqual(r.issues,[]);
  assert.deepEqual(r.checkpoints.map(c=>c.seasons),[10,25,50,100]);
  assert.equal(r.checkpoints.at(-1).aiCashGrowth,100);
  assert.equal(r.checkpoints.at(-1).divisions[0].maxStreak,100);
  assert.equal(r.checkpoints.at(-1).favourites.winRate,null);
  assert.ok(report({rows:[],error:'stuck'},10).issues.length);
  assert.ok(report({rows:rows.slice(0,9)},10).issues.length);
});

test('BAL-03: a real Andorran season includes all divisions and invalid input reports a failure', () => {
  const run = country => career({country,seed:7,seasons:1,mode:'delegated'});
  const data = run('AND');
  assert.equal(data.error,undefined);
  const [row] = data.rows;
  assert.equal(row.economy.clubs, row.divisions.reduce((n,d)=>n+d.economy.clubs,0));
  // PYR-01: the current founding profile starts in D5 with exactly 20 clubs.
  // The legacy harness still starts in the smaller Andorran second division.
  const tiers = report(data,1).checkpoints[0].divisions;
  const legacy = process.env.BAL_LEGACY === '1';
  const games = legacy ? [90,72] : [380,380,380,380,380];
  assert.deepEqual(tiers.map(d=>d.games),games);
  assert.deepEqual(tiers.map(d=>d.active.games),games.map((n,i)=>i===games.length-1?n:0));
  assert.deepEqual(tiers.map(d=>d.background.games),games.map((n,i)=>i===games.length-1?0:n));
  assert.equal(row.favourites.games+row.favourites.level,tiers.at(-1).games);
  const broken = report(run('ZZZ'),1);
  assert.ok(broken.issues.length);
  assert.equal(broken.checkpoints.length,0);
});
