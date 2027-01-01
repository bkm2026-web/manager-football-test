import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {checkTable,config,summarize,extend} from '../scripts/audit-mgmt21.mjs';
import C from '../js/r23-career.js';

const year=(season,tier,to,margin=null)=>({season,tier,to,margin,played:22,debt:0});

test('MGMT21 separates qualification from playing D1 and leaves the last promotion open',()=>{
 const r=summarize([year(1,3,2,2),year(2,2,1,0)]);
 assert.deepEqual([r.earnedD1,r.playedD1,r.followed,r.double,r.bounced],[2,null,1,1,0]);
 assert.equal(r.close,0);
});

test('MGMT21 counts a return once and excludes D1 seasons from lower league stagnation',()=>{
 const r=summarize([year(1,2,1,3),year(2,1,2),year(3,2,2,-3),year(4,2,1,0),
  year(5,1,1),year(6,1,1),year(7,1,1)]);
 assert.deepEqual([r.ups,r.repeats,r.downs,r.bounced,r.stalled,r.eligible,r.close],[2,1,1,1,1,3,1]);
 assert.equal(r.playedD1,2);
});

test('MGMT21 rejects broken season chains and starting at the top',()=>{
 assert.throws(()=>summarize([year(1,1,1)]));
 assert.throws(()=>summarize([year(1,3,2),year(2,3,2)]));
 assert.throws(()=>summarize([year(1,2,2),year(3,2,1)]));
});

test('MGMT21 respects the official rank on equal points and rejects a fictitious promotion',()=>{
 const table=['a','b',C.USER,'c'].map(id=>({id,pts:6,p:6,w:0,d:6,l:0,gf:0,ga:0}));
 const r={rank:3,tier:2,to:2,clubs:4,promotionPlaces:2,relegationPlaces:0,
  points:6,wins:0,draws:6,losses:0,gf:0,ga:0,played:6};
 assert.equal(checkTable(r,table),0);
 assert.throws(()=>checkTable({...r,to:1},table));
 const a=summarize([year(1,2,2,0),year(2,2,2,-4)]);
 assert.deepEqual([a.firstUp,a.ups,a.stalled,a.close,a.ties],[null,0,2,1,1]);
});

test('MGMT21 archived totals reconcile with the full matrix and paired follow-up',()=>{
 const {runs,followUp}=JSON.parse(readFileSync(new URL('../docs/mgmt21-results.json',import.meta.url)));
 const expected=Object.entries(config.clubs).flatMap(([c,names])=>names.map((n,i)=>[c,config.seeds[i],n]));
 assert.deepEqual(runs.map(r=>[r.country,r.seed,r.name]),expected);
 const selected=runs.filter(extend);
 assert.deepEqual(followUp.map(r=>r.name),selected.map(r=>r.name));
 for(const [i,extra] of followUp.entries()){
  // Only a promotion in S10 can acquire new follow-up information.
  const prefix=extra.rows.slice(0,config.seasons).map(r=>({...r}));
  delete prefix.at(-1).aiPeers;
  delete prefix.at(-1).aiDropped;
  assert.deepEqual(prefix,selected[i].rows);
 }
 for(const run of [...runs,...followUp]){
  const {country,seed,name,rows,...totals}=run;
  assert.equal(rows.length,runs.includes(run)?config.seasons:config.followSeasons);
  assert.deepEqual(totals,summarize(rows));
  assert.equal(totals.ups-totals.downs,totals.start-totals.finish);
  assert.equal(totals.ups-totals.repeats,totals.start-totals.best);
  for(const [i,r] of rows.entries()){
   assert.equal(r.to<r.tier,r.rank<=r.slots);
   assert.equal(r.margin===null,r.tier===1);
   assert.equal(r.gapSecond===null,r.tier===1);
   if(r.tier>1)assert.equal(r.gapSecond>=0,r.strengthRank<=r.slots);
   assert.equal(r.played,2*(r.clubs-1));
   assert.ok(r.strengthRank>=1&&r.strengthRank<=r.clubs);
   if(r.to<r.tier&&i+1<rows.length){
    assert.equal(r.aiPeers,r.slots-1);
    assert.ok(r.aiDropped>=0&&r.aiDropped<=r.aiPeers);
   }else assert.ok(!('aiPeers' in r)&&!('aiDropped' in r));
  }
 }
});
