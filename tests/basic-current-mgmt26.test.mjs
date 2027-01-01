import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import M from '../js/r23-match.js';
import {annual,maintenance,candidate} from '../scripts/audit-mgmt26.mjs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source=candidate(read('js/r23-career.js'));
const ageRoster=new Function('M','USER','followOnActive','succession','resetPlayer','attributes',
 source.slice(source.indexOf('function seniorMaintenance('),source.indexOf('// Only one budget,',source.indexOf('function ageRoster(')))+';return ageRoster')(
 M,'user',(s,y)=>s.followOnFromSeason<=y,()=>null,()=>{},['save','defend','pass','finish','pace','stamina']);
const skill={GK:'save',DEF:'defend',MID:'pass',FWD:'finish'};
const make=(age=32,minutes=1350)=>Object.keys(skill).map((role,i)=>({id:'ai'+i,age,role,minutes,save:75,pace:74,pass:71,defend:72,finish:73,stamina:76}));
const state=()=>({squad:{trainingEvolution:{}},journey:{season:3},globalEconomyVersion:1,followOnFromSeason:1,marketBasic:{deals:[]}});
function apply(players,s=state(),observed=true){
 const t={id:'AI',players:structuredClone(players)};
 ageRoster(s,t,null,observed,null);
 return t.players;
}
test('MGMT26 preserves at most one role point after normal decline, at both age boundaries',()=>{
 for(const age of [29,30,31,32,34,35]){
  const players=make(age);
  const old=apply(players,{...state(),globalEconomyVersion:0});
  const result=apply(players);
  for(const [i,p] of result.entries()){
   const key=skill[p.role];
   assert.deepEqual(p,{...old[i],[key]:old[i][key]+Number(age>=30&&age<=34)});
   assert.ok(M.quality(p)<=M.quality(players[i]));
   assert.ok(M.quality(p)-M.quality(old[i])<=1);
  }
 }
});
test('MGMT26 requires league minutes, active season rules and excludes returning loans',()=>{
 const original=make();
 const normal=apply(original,{...state(),globalEconomyVersion:0});
 for(const change of [{followOnFromSeason:3},{squad:{}},{marketBasic:{deals:original.map(p=>({kind:'loan',season:2,in:{id:p.id}}))}}])
  assert.deepEqual(apply(original,{...state(),...change}),normal);
 assert.deepEqual(apply(original,state(),false),normal);
 assert.deepEqual(apply(make(32,1349)),normal.map(p=>({...p,minutes:1349})));
 assert.deepEqual(apply(make(22)),apply(make(22),{...state(),globalEconomyVersion:0}));
 const floor=make().map(p=>({...p,[skill[p.role]]:15}));
 assert.deepEqual(apply(floor),apply(floor,{...state(),globalEconomyVersion:0}));
});
test('MGMT26 tracks the same club after relegation and excludes exits from the annual sample',()=>{
 const players=make(),teams=[{id:'AI',players}];
 const x=annual({teams,clubId:'user'},{teams},{teams:[],journey:{inactive:[{id:'AI',players:apply(players.slice(1))}]}},M);
 assert.equal(x['ai/30plus/regular'].n,3);
 assert.equal(x['ai/30plus/regular'].during,0);
 assert.ok(x['ai/30plus/regular'].net<0);
});
test('MGMT26 compares veteran attributes against normal ageing on the identical player',()=>{
 const old=make(31),next=apply(old);
 for(const [i,p] of old.entries())assert.equal(maintenance(p,next[i],M).eligible,1);
 assert.throws(()=>maintenance(old[0],{...next[0],save:80},M));
});

import {growth,path,report} from '../scripts/report-mgmt26.mjs';
test('MGMT26 measures player-years, not unweighted club averages',()=>{
 const rows=[{n:2,net:-4},{n:8,net:-8}].map(x=>({growth:{'ai/30plus/regular':x}}));
 assert.equal(growth(rows)['ai/30plus/all'].annual,-1.2);
 const p=path([2,1,1,2,1].map((tier,i)=>({tier,rank:1,season:i+1,to:[1,1,2,1,1][i]})));
 assert.equal(p.titles,3);
 assert.equal(p.streak,2);
});
test('MGMT26 covers the full matched sample and checks veteran limits',()=>{
 const d=JSON.parse(read('docs/mgmt26-results.json'));
 assert.equal(d.clubs.length,27);
 assert.equal(new Set(d.clubs.map(c=>c.country)).size,9);
 assert.equal(new Set(d.clubs.map(c=>c.name)).size,27);
 assert.deepEqual([d.base.total.games,d.base.total.cups,d.base.total.titles],[19192,2860,177]);
 for(const arm of ['base','trial']){
  const q=d[arm];
  assert.equal(q.total.seasons,675);
  assert.equal(q.total.games,2*q.total.rivals);
  assert.equal(q.periods.reduce((n,r)=>n+r.d1.titles,0),q.d1.titles);
  assert.equal(q.common[2].seasons,d.shared*5);
  for(const k of ['up','down','titles'])assert.equal(d.clubs.reduce((s,c)=>s+c[arm][k],0),q[k]??q.total[k]);
  for(const c of d.clubs){
   const p=c[arm];
   assert.equal(p.tiers.length,25);
   assert.equal(p.finish,Number(p.tiers[0])+p.down-p.up);
  }
 }
 const v=d.trial.growth['ai/30plus/regular'];
 assert.ok(v.saved>0&&v.saved<=v.eligible&&v.eligible<=v.n);
 assert.equal(d.trial.growth['ai/30plus/all'].eligible,v.eligible);
 assert.equal(d.trial.growth['ai/30plus/all'].saved,v.saved);
 assert.equal(read('docs/mgmt26-seniors.md'),report(d));
});
