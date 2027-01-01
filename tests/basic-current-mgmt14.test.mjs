import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {summarize,benchmark,verifyDelegation,startsBySource,matrix,seeds} from '../scripts/audit-mgmt14.mjs';

const year=(season,tier,rank,to=tier,played=10,points=15)=>({season,tier,rank,to,played,points,youth:0,youthMinutes:0,arrivals:0,sales:0,debt:0});
test('MGMT14 separates winning a lower tier, reaching the top tier, and defending the title',()=>{
 const rows=[year(1,2,1,1),year(2,1,1),year(3,1,1),year(4,1,12,2),year(5,2,1,1),year(6,1,1)];
 const a=summarize(rows);
 assert.equal(a.promoted,2);
 assert.equal(a.firstTop,2);
 assert.equal(a.firstTitle,2);
 assert.equal(a.topSeasons,4);
 assert.equal(a.titles,3);
 assert.equal(a.longest,2);
 assert.equal(a.lostTop,1);
 assert.equal(a.topThree,3);
});
test('MGMT14 no top-flight season is distinct from a winless stay and direct entry',()=>{
 const lower=summarize([year(1,3,1,2),year(2,2,1,1)]);
 assert.equal(lower.firstTop,null);
 assert.equal(lower.firstTitle,null);
 assert.equal(lower.topPPG,null);
 const direct=summarize([year(1,1,9,1,16,0),year(2,1,6,1,24,48)]);
 assert.equal(direct.firstTop,1);
 assert.equal(direct.promoted,0);
 assert.equal(direct.topPPG,1.2);
 assert.equal(direct.firstTitle,null);
});
test('MGMT14 all five policies, including automatic reserve listing, are required',()=>{
 const q={autoLineup:true,autoTraining:true,autoAcademy:true,autoTransfers:true,autoListing:true,contractMode:'auto'};
 verifyDelegation({managementBasic:q});
 for(const key of Object.keys(q))assert.throws(()=>verifyDelegation({managementBasic:{...q,[key]:false}}));
 assert.throws(()=>verifyDelegation({managementBasic:{...q,contractMode:'review'}}));
});
test('MGMT14 natural XI uses 4-3-3 and ignores spare keepers and fatigue',()=>{
 const players=['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'].map(role=>({role,ovr:50,energy:100}));
 players.push({role:'GK',ovr:72,energy:10},{role:'GK',ovr:70,energy:100});
 assert.equal(benchmark(players),52);
 assert.throws(()=>benchmark(players.filter(p=>p.role!=='DEF')));
});
test('MGMT14 starts refer to actual lineups, including prior graduates and returning signings only once',()=>{
 const xi=Array.from({length:11},(_,i)=>['id'+i,60]);
 const s=startsBySource([{xi},{xi}],new Set(['id1','id3','bench']),new Set(['id2','id3']));
 assert.deepEqual(s,{signedStarts:4,youthStarts:2});
 assert.throws(()=>startsBySource([{xi:Array(11).fill(xi[0])}],new Set(),new Set()));
});
test('MGMT14 published series include every country and seed, with a continuous league history',()=>{
 const runs=JSON.parse(readFileSync(new URL('../docs/mgmt14-seasons.json',import.meta.url),'utf8'));
 assert.deepEqual(runs.map(r=>[r.country,r.seed,r.name]),Object.entries(matrix).flatMap(([c,names])=>seeds.map((seed,i)=>[c,seed,names[i]])));
 for(const {rows,startingTier,summary} of runs){
  assert.equal(rows.length,15);
  assert.deepEqual(summarize(rows),summary);
  for(const [i,r] of rows.entries()){
   assert.equal(r.season,i+1);
   assert.equal(r.tier,i?rows[i-1].to:startingTier);
   assert.ok(r.rank>=1&&r.rank<=r.clubs);
   assert.equal(r.played,2*(r.clubs-1));
   assert.ok(r.signedStarts+r.youthStarts<=r.played*11);
   assert.ok(r.fromRivals<=r.arrivals);
   assert.ok(r.activeRivals<=2*r.exchanges);
  }
 }
});
