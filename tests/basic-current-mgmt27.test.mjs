import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {activity} from '../scripts/audit-mgmt27.mjs';
import {metrics} from '../scripts/report-mgmt27.mjs';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const market=read('js/r24-market.js');
const chunk=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const roles=['GK','DEF','MID','FWD'];
const slots=new Function('M','ROLES',chunk(market,'const rankRole=','const roleSlots=')+
 chunk(market,'function recruitmentSlots(','function recruitmentPlan(')+';return recruitmentSlots')(M,roles);
const select=new Function('M','aiPlan','available',chunk(read('js/r23-career.js'),'function aiSelection(','function opponentPlan(')+';return aiSelection')
 (M,()=>M.defaults,(s,t)=>t.players);
const sample=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Fit QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
test('MGMT27 at full energy the forecast follows the existing match selector and leaves the roster untouched',()=>{
 const s=sample();
 for(const t of s.teams){
  for(const p of t.players)p.energy=100;
  const before=structuredClone(t),result=slots(t);
  const selected=select(s,t,1,'league',2).xi;
  for(const role of roles)assert.equal(result[role],t.players.filter(p=>p.role===role&&selected.includes(p.id)).length);
  assert.deepEqual(t,before);
 }
});
test('MGMT27 a thin position cannot force an impossible formation',()=>{
 const team=sample().teams[0];
 team.players=team.players.filter(p=>p.role!=='FWD').concat(team.players.find(p=>p.role==='FWD'));
 assert.deepEqual(slots(team),{GK:1,DEF:4,MID:5,FWD:1});
});
test('MGMT27 counts only starts after the deal, ignores byes, handles late arrivals',()=>{
 const games=[{round:1,ids:['a']},{round:3,ids:['a']},{round:4,ids:['b']}];
 assert.deepEqual(activity(games,'a',1),{starts:1,games:2,regular:1});
 assert.deepEqual(activity(games,'b',4),{starts:0,games:0,regular:0});
 assert.deepEqual(activity(games,'a',3),{starts:0,games:1,regular:0});
});
test('MGMT27 weights the start share by opportunities, not the number of seasons',()=>{
 const x=metrics([{buys:1,regular:1,starts:8,opportunities:10},{buys:2,regular:0,starts:4,opportunities:30}]);
 assert.equal(x.used,.3);
 assert.equal(x.rate,.333333);
});
test('MGMT27 a domestic signing improves both thresholds and protects the projected starters',()=>{
 let s=sample(),checked=0;
 for(let i=0;i<10;i++){
  const prev=s;
  s=C.commandCurrent(s,C.simulationStep(s).action);
  if(prev.rosterBasic.aiDeals.length===s.rosterBasic.aiDeals.length)continue;
  const d=s.rosterBasic.aiDeals.at(-1),role=d.in.role;
  if(d.recruitment!==1)continue;
  const buyer=prev.teams.find(t=>t.id===d.buyer),seller=prev.teams.find(t=>t.id===d.seller);
  const original=M.roles.filter(r=>r===role).length;
  const rank=t=>t.players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a);
  const bar=rank(buyer)[Math.min(original,slots(buyer)[role])-1];
  assert.ok(d.in.ability>=bar+2);
  const n=Math.max(original,slots(seller)[role]);
  assert.deepEqual(rank(seller).slice(0,n),rank(s.teams.find(t=>t.id===seller.id)).slice(0,n));
  checked++;
 }
 assert.ok(checked>0);
});
import {report} from '../scripts/report-mgmt27.mjs';
test('MGMT27 paired samples, market receipts and season totals reconcile',()=>{
 const d=JSON.parse(read('docs/mgmt27-results.json'));
 for(const [sample,count,years] of [[d.pilot,4,5],[d.full,9,25]]){
  assert.equal(new Set(sample.clubs.map(c=>c.name)).size,count);
  assert.equal(sample.base.paired.seasons,sample.trial.paired.seasons);
  const same=sample.clubs.reduce((s,c)=>s+[...c.base.tiers].filter((v,i)=>c.trial.tiers[i]===v).length,0);
  assert.equal(sample.base.paired.seasons,same);
  for(const a of ['base','trial']){
   const x=sample[a].all;
   assert.equal(x.seasons,count*years);
   assert.equal(x.buys,x.free+x.imports+x.domestic);
   for(const k of ['buys','regular','unused','starts','opportunities','titles','games','cups','debt']){
    assert.equal(x[k],sample.clubs.reduce((s,c)=>s+c[a][k],0));
    assert.equal(x[k],sample[a].periods.reduce((s,r)=>s+r[k],0));
   }
   for(const c of sample.clubs){
    const y=c[a];
    assert.equal(y.start+y.down-y.up,y.finish);
    assert.equal(y.tiers.length,years);
    assert.ok(y.regular+y.unused<=y.buys&&y.starts<=y.opportunities);
   }
  }
 }
 assert.equal(read('docs/mgmt27-recruitment.md'),report(d));
});
