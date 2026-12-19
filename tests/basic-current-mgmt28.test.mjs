import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spells,group,analyze,report} from '../scripts/audit-mgmt28.mjs';
function sample(...tiers){
 return tiers.slice(0,-1).map((tier,i)=>({season:i+1,tier,to:tiers[i+1],games:20,
  rank:tiers[i+1]>tier?11:1,points:22,xgd:3,gf:25,ga:20,own:65,ai:64,best:67}));
}
test('MGMT28 right censoring excludes incomplete windows without assuming survival',()=>{
 const x=group([{rows:sample(4,3,2,1)}]);
 assert.deepEqual([x.up,x.direct.n,x.eligible2,x.held2,x.top.n,x.finish],[3,2,1,1,0,1]);
 assert.equal(x.top.ppg,null);
});
test('MGMT28 immediate drop followed by rebound remains a failure, later drop resets exposure',()=>{
 const rows=sample(4,3,4,3,3,4);
 const p=spells(rows);
 assert.deepEqual(p.drops.map(r=>r.after),[1,2]);
 assert.deepEqual(p.promotions.map(r=>r.held2),[false,false]);
 assert.deepEqual(spells(sample(4,3,2,3,4)).drops.map(r=>r.after),[1,null]);
 assert.equal(spells(sample(4,3,2,3)).promotions[0].held2,true);
});
test('MGMT28 D1 streaks break across seasons outside D1, lower titles excluded',()=>{
 const p=spells(sample(2,1,1,1,2,1,1));
 assert.equal(p.longest,2);
 assert.equal(p.top.length,4);
 assert.throws(()=>spells([...sample(3,2),{...sample(3,2)[0],season:2}]));
});
test('MGMT28 equal club weighting differs from pooled exposure and excludes no follow-up',()=>{
 const g=group([{rows:sample(4,3,4,3,4)},{rows:sample(4,3,3)},{rows:sample(4,3)}]);
 assert.equal(g.clubRisk,.5);
 assert.equal(g.direct.down,2);
 assert.equal(g.direct.n,3);
 assert.equal(g.below.ppg,null);
});
test('MGMT28 primary cohort reconciles with published results and every continuous trajectory',()=>{
 const read=p=>readFileSync(new URL('../docs/'+p,import.meta.url),'utf8');
 const old=JSON.parse(read('mgmt27-results.json')).full;
 const data=JSON.parse(read('mgmt28-seasons.json'));
 const d=analyze(data);
 assert.equal(report(d),read('mgmt28-stability.md'));
 for(const arm of ['base','trial']){
  const x=d.original[arm],y=old[arm];
  for(const key of ['up','down'])assert.equal(x[key],y.all[key]);
  for(const k of ['top','late'])assert.deepEqual([x[k].n,x[k].titles],[y[k].seasons,y[k].titles]);
  for(const [i,c] of x.clubs.entries()){
   const prev=old.clubs[i][arm];
   assert.deepEqual([c.up,c.drops.length,c.top.titles],[prev.up,prev.down,prev.titles]);
   assert.equal(data.sets[c.key][arm].map(r=>r[1]).join(''),prev.tiers);
  }
  assert.equal(d.all[arm].clubs.length,13);
  for(const { [arm]:g } of Object.values(d)){
   assert.equal(g.direct.down,g.clubs.reduce((s,c)=>s+c.immediate,0));
   assert.equal(g.direct.n,g.survived.n+g.failed.n);
   assert.equal(g.direct.n,g.d1Entry.n+g.lower.n);
   assert.equal(g.firstFive.n,g.lastFive.n);
   assert.equal(g.direct.down,g.below.down+g.atLeast.down);
   assert.equal(g.dropMoves.n,g.failed.n);
   for(const v of [g.dropMoves,g.safeMoves])if(v.n)assert.ok(Math.abs(v.prior+v.ownGain-v.leagueGain-v.after)<.0003);
   assert.ok(g.held2<=g.eligible2&&g.eligible2<=g.direct.n&&g.direct.n<=g.up);
  }
 }
 assert.deepEqual([d.original.trial.direct.down,d.original.trial.second],[6,3]);
 assert.equal(d.all.base.firstFive.n,d.all.trial.firstFive.n);
 data.sets.ENG509.trial.pop();
 assert.throws(()=>analyze(data));
});
test('MGMT28 matched D1 windows exclude late arrivals and count titles against stronger rivals',()=>{
 const rows=sample(2,...Array(25).fill(1));
 const other=sample(...Array(18).fill(2),...Array(8).fill(1));
 const g=group([{key:'both',rows},{key:'late',rows:other},{key:'one arm only',rows}],new Set(['both','late']));
 assert.equal(g.firstFive.n,5);
 assert.equal(g.lastFive.n,5);
 assert.equal(g.lastFive.winsBehind,5);
 assert.equal(g.late.n,15);
 assert.equal(g.firstFive.ppg,1.1);
 assert.equal(g.top.titles,55);
});
