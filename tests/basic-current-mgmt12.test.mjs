import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Z from '../js/r24-save-codec.js';

const make=seed=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const delegate=(s,task)=>C.commandCurrent(s,{type:'management-delegate',task,enabled:true});
const step=s=>C.commandCurrent(s,C.simulationStep(s).action);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
test('MGMT12 gives a first reserve a start only with delegated XI, records actual minutes and preserves quality',()=>{
 const s=make(148),v=C.academyPlan(s).candidate;
 assert.equal(v.rotation,true);
 assert.equal(v.gap,-3);
 const manual=delegate(s,'academy');
 assert.deepEqual(manual.lineup,s.lineup);
 const auto=delegate(delegate(s,'lineup'),'academy');
 assert.ok(auto.lineup.includes(v.id));
 assert.equal(M.quality(C.user(auto).players.find(p=>p.id===v.id)),v.quality);
 assert.equal(C.academyPlan(auto).minutes,0);
 const after=reload(step(auto)),p=C.user(after).players.find(p=>p.id===v.id);
 assert.ok(p.minutes>0);
 assert.equal(C.academyPlan(after).minutes,p.minutes);
 assert.equal(after.academy.promotions.length,1);
 const keeper=delegate(delegate(make(150),'lineup'),'academy');
 assert.equal(keeper.academy.promotions[0].player.role,'GK');
 assert.ok(!keeper.lineup.includes(keeper.academy.promotions[0].id));
});
test('MGMT12 a real offer competes only on a tight budget or the last slot with transfers delegated',()=>{
 const s=delegate(make(1),'transfers'),raw=C.pack(s);
 assert.equal(C.academyPlan(s).reason,'ready');
 assert.equal(C.pack(s),raw);
 // Probe read-only decisions at the reserve threshold without executing a forged save.
 const tight=structuredClone(s);
 tight.finance.balance=20000;
 const v=C.academyPlan(tight),offer=C.market(tight).offers.find(o=>o.player.id===C.transferPlan(tight).id);
 assert.equal(v.reason,'market');
 assert.equal(offer.cost,v.alternative.cost);
 assert.equal(offer.player.role,v.alternative.role);
 assert.ok(v.alternative.gain>=6);
 tight.managementBasic.autoTransfers=false;
 assert.equal(C.academyPlan(tight).reason,'ready');
 // FREE-03.1: the manager has no squad cap (rosterMax null); delegated staff still stop at 24.
 assert.equal(C.market(s).rosterMax,null);
 const u=C.user(s),p=u.players.at(-1),max=24;
 while(u.players.length<max-1){
  const id='extra'+u.players.length;
  u.players.push({...p,id});s.squad.players[id]=s.squad.players[p.id];
 }
 assert.equal(C.academyPlan(s).reason,'market');
});
test('MGMT12 a suspended national bracket survives the last winter market round and a reload',()=>{
 let s=make(123);
 for(const task of ['lineup','training','contracts','transfers','academy'])
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 for(let i=0;i<200;i++){
  const a=C.simulationStep(s).action||C.progression(s).action;
  s=C.commandCurrent(s,a);
  if(C.seasonNumber(s)===2&&s.world.pendingNational&&s.phase==='ready')break;
 }
 assert.equal(C.seasonNumber(s),2);
 assert.equal(s.round,15);
 assert.ok(s.world.pendingNational&&C.market(s).open);
 assert.equal(C.transferPlan(s),null);
 assert.deepEqual(reload(s).world.pendingNational,s.world.pendingNational);
 assert.ok(step(step(s)).round>s.round);
});
test('MGMT12 RO and EN show rotation, market priority and league minutes',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const body=ui.slice(ui.indexOf('function academyDelegation('),ui.indexOf('function academyOutcomes('));
 const render=new Function('C','tr','s','const esc=String,role=String,euro=String,button=()=>"";'+body+';return academyDelegation(s)');
 const s=make(148),done=step(delegate(delegate(s,'lineup'),'academy')),market=delegate(make(1),'transfers');
 market.finance.balance=20000;
 for(const lang of [0,1]){
  const show=x=>render(C,(...a)=>a[lang],x);
  assert.ok(show(s).includes(['Rotație','Rotation'][lang]));
  assert.ok(show(done).includes(C.academyPlan(done).minutes+[' min în campionat',' league min'][lang]));
  assert.ok(show(market).includes(['Prioritate pe piață','Market priority'][lang]));
 }
});
