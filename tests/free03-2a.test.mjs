import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
const fresh=(seed=42)=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const offer=(o,out=null)=>({type:o.clubId?'market-buy':'market-free',id:o.player.id,out,...(!out?{mode:'expand'}:{}),quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}});
const list=(s,id)=>restore(act(s,{type:'market-list-sale',id,listed:true}));
function sell(s,role){
 const p=C.user(s).players.find(p=>p.role===role);
 s=list(s,p.id);
 const o=C.market(s).sales.find(o=>o.player.id===p.id);
 assert.ok(o?.canReduce,'sale '+role+' '+p.id);
 const b=o.competitors[0];
 return restore(act(s,{type:'market-accept',proposal:{type:'market-sell',id:null,out:p.id,mode:'reduce',clubId:b.clubId,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}}}));
}
function small(){
 let s=fresh();
 for(const role of ['FWD','FWD','FWD','FWD','MID'])s=sell(s,role);
 return s;
}
test('14 to 13 without forwards',()=>{
 let s=small();
 assert.equal(C.user(s).players.length,13);
 assert.ok(!C.market(s).sales.some(o=>o.canReduce));
 assert.ok(!C.market(s).outboundOffers.length);
 for(let i=0;i<180;i++){
  const step=C.simulationStep(s);
  s=act(s,step.action??C.progression(s).action);
  if(step.stop==='season')break;
 }
 assert.equal(restore(s).journey.season,2);
});
test('At 13 a funded sale cannot reduce to 12, including after reload',()=>{
 let s=small();
 const id=C.user(s).players.find(p=>p.role==='DEF').id;
 s=list(s,id);
 const o=C.market(s).sales.find(o=>o.player.id===id);
 assert.equal(o.canReduce,false);
 const b=o.competitors[0];
 const proposal={type:'market-sell',id:null,out:id,mode:'reduce',clubId:b.clubId,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}};
 assert.throws(()=>act(s,{type:'market-accept',proposal}),/rosterSize/);
 assert.equal(C.user(restore(s)).players.length,13);
 const free=C.market(s).offers.find(v=>!v.clubId&&v.player.role==='MID');
 s=restore(act(s,offer(free)));
 assert.equal(C.market(s).sales.find(v=>v.player.id===id).canReduce,true);
});
test('No defender or no midfielder and no fixed registration quotas',()=>{
 for(const role of ['DEF','MID']){
  let s=fresh(1);
  const o=C.market(s).offers.find(v=>!v.clubId&&v.player.role==='FWD');
  s=act(s,offer(o));
  for(let i=0;i<6;i++)s=sell(s,role);
  const ps=C.user(s).players;
  assert.equal(ps.length,13);
  assert.ok(!ps.some(p=>p.role===role));
  for(const competition of ['league','national','international']){
   const ids=ps.map(p=>p.id);
   s=restore(act(s,{type:'registration-set',competition,ids}));
   assert.throws(()=>act(s,{type:'registration-set',competition,ids:ids.slice(0,12)}),/registration/);
  }
  s=restore(act(s,C.simulationStep(s).action));
  assert.equal(s.round,1);
 }
});
test('A borrowed player cannot cover a permanent sale at the floor',()=>{
 let s=small();
 const o=C.market(s).offers.find(v=>v.canLoanIn&&v.loanFee<=C.market(s).budget);
 s=restore(act(s,{type:'market-loan',mode:'expand',id:o.player.id,out:null,quote:o.quote}));
 assert.equal(C.user(s).players.length,14);
 assert.ok(!C.market(s).sales.some(v=>v.canReduce));
});
test('The second goalkeeper remains protected and staff retain their targets',()=>{
 let s=fresh();
 for(const p of C.user(s).players)s=list(s,p.id);
 const m=C.market(s);
 assert.ok(m.sales.some(o=>o.player.role==='GK'));
 assert.ok(!m.sales.some(o=>o.player.role==='GK'&&o.canReduce));
 assert.ok(m.sales.some(o=>o.player.role==='DEF'&&o.canReduce));
 assert.ok(!T.view(s,true).sales.some(o=>o.canReduce));
});
test('At 13 a same-position replacement is allowed without changing headcount',()=>{
 let s=small();
 const id=C.user(s).players.find(p=>p.role==='DEF').id;
 s=list(s,id);
 const o=C.market(s).sales.find(o=>o.player.id===id),b=o.competitors[0];
 s=restore(act(s,{type:'market-sell',id:o.replacements[0].player.id,out:id,years:2,clubId:b.clubId,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}}));
 assert.equal(C.user(s).players.length,13);
 assert.ok(!C.user(s).players.some(p=>p.id===id));
});
