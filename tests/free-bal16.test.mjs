import test from 'node:test';
import assert from 'node:assert/strict';
import H from '../js/mfw-cup-income.js';

const entry=(id,amount,kind='gate',day=1)=>({id,amount,kind,day});

test('BAL-16 · încasări brute pe competiție, fără liga internă, cupa națională sau premii',()=>{
  const entries=[entry('gate:1:cup:elite:4',1300),entry('gate:1:cup:club-world:10',1200),
    entry('gate:1:cup:intercontinental:8',800),entry('services:1:cup:regional:5',160,'matchdayIncome'),
    entry('club-attendance:1:cup:regional:5',90,'sponsorAttendance'),entry('club-win:1:cup:super:7',75,'sponsorWin'),
    entry('gate:1:league:1:0',2500),entry('gate:1:cup:national:1',500),entry('club-win:1:cup:national-super:1',50,'sponsorWin'),
    entry('prize:1',2000,'leaguePrize'),entry('gate:2:cup:horizon:4',750,'gate',635)];
  const saved=JSON.stringify(entries);
  const years=H.breakdown(entries),first=years.get(1);
  assert.deepEqual(first.byCup,{elite:1300,'club-world':1200,intercontinental:800,regional:250,super:75});
  assert.equal(first.leaguePrize,2000);
  assert.equal(H.totals([first]).income,3625);
  assert.equal(H.totals(years.values()).income,4375);
  assert.equal(JSON.stringify(entries),saved);
});

test('BAL-16 · avansul și creditul se scad numai la proiectul finanțat la semnare',()=>{
  const entries=[entry('funding:3',500,'projectCredit',365),entry('club-invest:3',-1000,'clubInvestment',365),
    entry('funding:6',150,'sponsorAdvance',366),entry('club-invest:6',-600,'clubInvestment',366),
    entry('club-invest:7',-100,'clubInvestment',366),entry('funding:10',1000,'projectCredit',370),
    entry('operations:12',-500,'operations',370)];
  const rows=H.history({finance:{entries}});
  assert.deepEqual(rows.map(r=>[r.season,r.cost,r.loan,r.advance]),[[2,700,0,150],[1,1000,500,0]]);
  assert.equal(H.totals(rows).own,1050);
  assert.equal(H.totals(rows).income,0);
});

test('BAL-16 · deplasare fără venit și registru vechi indisponibil',()=>{
  assert.equal(H.history({}),null);
  const s={finance:{entries:[entry('prize:1',3000,'leaguePrize')]},clubBasic:{events:[
    {kind:'match',competition:'international',id:'1:cup:federation:4'},
    {kind:'match',competition:'national',id:'2:cup:national:1'}]}};
  const rows=H.history(s);
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].byCup,{federation:0});
  assert.equal(H.totals(rows).income,0);
});
