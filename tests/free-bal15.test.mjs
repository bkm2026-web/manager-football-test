import test from 'node:test';
import assert from 'node:assert/strict';
import H from '../js/mfw-coefficients.js';
import C from '../js/r23-career.js';

const entrants=['AUS','NZL','FIJ','SOL','PNG'].flatMap(country=>[1,2].map(n=>({country,id:country+':1:'+n,name:'Club'})));
const match=(a,b)=>({home:entrants[a].id,away:entrants[b].id,h:1,a:0,winner:entrants[a].id});
function cup(season){
  return {kind:'regional',season,entrants,rounds:[[match(0,8),match(1,9)],
    [match(0,4),match(1,5),match(2,6),match(3,7)],[match(0,2),match(1,3)],[match(0,1)]]};
}
function simulation(...years){
  return {pyramidVersion:1,journey:{season:7},world:{continentalRecords:years.map(cup)}};
}

test('BAL-15 · penalty-urile păstrează egalul, bonusul pentru trofeu merge la câștigătoare',()=>{
  const c=cup(1),final=c.rounds.at(-1)[0];
  Object.assign(final,{a:1,pen:{h:3,a:4},winner:final.away});
  const scores=H.score(c);
  assert.deepEqual(scores.slice(0,2).map(t=>[t.results,t.bonus]),[[7,4],[7,6]]);
  assert.equal(scores[8].bonus,1);
});

test('BAL-15 · cinci sezoane, fără date curente sau duble și fără bonus la tragerea la sorți',()=>{
  const s=simulation(1,2,3,4,5,6,7);
  s.world.history=[cup(6),{...cup(6),kind:'club-world'}];
  const before=JSON.stringify(s),rows=H.history(s);
  assert.equal(rows.length,30);
  const a=rows.find(r=>r.code==='AUS'&&r.season===6);
  assert.deepEqual([a.rank,a.slots,a.points,a.total],[1,2,24,600]);
  assert.deepEqual(a.window,[120,120,120,120,120]);
  assert.equal(rows.find(r=>r.code==='NZL').points,8);
  assert.equal(JSON.stringify(s),before);
});

test('BAL-15 · arhive incomplete și pauze între sezoane',()=>{
  const s=simulation(1,2,3);
  s.world.continentalRecords[1].rounds.pop();
  const r=H.history(s);
  assert.equal(r.length,10);
  assert.equal(r.at(-1).window.length,1);
  assert.equal(r.at(-1).previousRank,null);
  assert.deepEqual(H.history({}),[]);
  assert.equal(H.appeal(s,'AUS',2),null);
});

test('BAL-15 · efectivul AI exclude managerul, coeficientul nu schimbă atractivitatea sau cotele',()=>{
  const s=simulation(1,2);
  const id='AUS:1:1';
  Object.assign(s,{country:'AUS',clubId:C.USER,worldEvolution:{clubAppealVersion:1},
    competitionBasic:{openingSeason:1,seasons:[{season:1,divisions:[{tier:1,table:[{id},{id:C.USER}]}]}]}});
  const a=H.appeal(s,'AUS',1);
  assert.deepEqual(a,{count:1,before:100*C.clubAppeal(s,id,1),after:100*C.clubAppeal(s,id,2)});
  const slots=C.qualificationSlots('AUS',true,s);
  s.world.continentalRecords=[];
  assert.deepEqual(H.appeal(s,'AUS',1),a);
  assert.deepEqual(C.qualificationSlots('AUS',true,s),slots);
});
