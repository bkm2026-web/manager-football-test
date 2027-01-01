import test from 'node:test';
import assert from 'node:assert/strict';
import W from '../js/mfw-world-titles.js';

const team=(id,country='AUS')=>({id,country,name:'Club'});
const match=(home,away)=>({home,away,h:0,a:0,pen:{h:3,a:4},winner:away});
const cup=(season,id)=>({season,kind:'regional',entrants:[team(id),team('x')],rounds:[[match('x',id)]]});
const mundial={kind:'club-world',season:4,entrants:[team('one'),team('two'),team('eng','ENG'),team('aus','AUS')],
  rounds:[[],[],[],[match('two','eng')],[match('eng','one')],[match('aus','one')],[match('one','winner')]]};
mundial.entrants.push(team('winner','ESP'));
const oc=e=>e.byRegion.find(g=>g.region==='OC');

test('BAL-14 · cluburile se identifică prin ID, la departajare contează câștigătoarea',()=>{
  const world={history:[mundial],globalRecords:[mundial],continentalRecords:[]};
  const before=JSON.stringify(world);
  const rows=W.history({world});
  assert.equal(rows.length,1);
  assert.deepEqual(rows[0].entrants.map(t=>t.stage),[4,1,2,3,5]);
  assert.equal(rows[0].entrants.at(-1).champion,null);
  assert.equal(JSON.stringify(world),before);
});

test('BAL-14 · fiecare campioană distinctă contează o dată pe ciclu, inclusiv cele necalificate',()=>{
  const rows=W.history({world:{globalRecords:[mundial],history:[cup(4,'two')],
    continentalRecords:[cup(1,'one'),cup(2,'one'),cup(3,'out'),cup(5,'aus')]}});
  assert.deepEqual(oc(rows[0]).teams.map(t=>t.champion),[true,true,false]);
  assert.deepEqual(oc(rows[0]).missed.map(t=>t.id),['out']);
  assert.deepEqual(W.summary(rows).find(r=>r.region==='OC'),
    {region:'OC',entries:3,titles:0,finals:1,qualified:2,championTitles:0,missed:1});
});

test('BAL-14 · Intercontinentala folosește numai campioana sezonului curent',()=>{
  const annual={season:4,kind:'intercontinental',entrants:[team('old'),team('new')],
    rounds:[[],[],[match('old','new')]]};
  const rows=W.history({world:{history:[cup(3,'old'),cup(4,'new'),annual,mundial]}});
  assert.equal(rows.length,2);
  assert.deepEqual(oc(rows[0]).teams.map(t=>t.champion),[false,true]);
  assert.equal(W.summary([rows[0]]).find(r=>r.region==='OC').championTitles,1);
  assert.equal(oc(rows[1]).missed,null);
});

test('BAL-14 · arhive vechi, ediții neîncheiate și alte cupe',()=>{
  assert.deepEqual(W.history({}),[]);
  assert.deepEqual(W.history({world:{history:[{...mundial,kind:'world'},
    {...mundial,rounds:mundial.rounds.slice(0,6)},{...mundial,rounds:[]},cup(1,'one')]}}),[]);
});
