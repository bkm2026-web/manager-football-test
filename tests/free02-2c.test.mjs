import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=()=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const offer=(o,out=null)=>({type:o.clubId?'market-buy':'market-free',id:o.player.id,out,...(!out?{mode:'expand'}:{}),quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}});
const list=(s,id)=>restore(act(s,{type:'market-list-sale',id,listed:true}));
function sale(s,id,abroad=false){
 const o=C.market(s).sales.find(o=>o.player.id===id);
 assert.ok(o,'missing sale '+id);
 const b=o.competitors.find(b=>abroad?!b.clubId.startsWith('ROU:'):b.clubId.startsWith('ROU:4:'));
 assert.ok(b,'missing buyer '+id);
 return {type:'market-sell',id:null,out:id,mode:'reduce',clubId:b.clubId,quote:b.quote,negotiation:{version:1,wagePercent:null,feePercent:b.bidPercent}};
}
function accept(s,proposal){return restore(act(s,{type:'market-accept',proposal}));}
for(const kind of ['free','purchase']){
 test(kind+' → sale → buyback → resale',()=>{
 let s=fresh();
 const m=C.market(s);
 const o=m.offers.find(v=>v.player.id===(kind==='free'?'market:ROU:free:6':'ROU:4:1:p5'));
 assert.ok(o);
 const id=o.player.id,balance=C.finance(s).balance;
 s=list(restore(act(s,offer(o))),id);
 const first=sale(s,id);
 const prior=kind==="free"?sale(s,id,true):null;
 s=accept(s,first);
 const back=C.market(s).offers.find(v=>v.player.id===id);
 assert.ok(back);
 s=list(restore(act(s,offer(back))),id);
 assert.throws(()=>accept(s,first));
 const current=sale(s,id,true);
 if(prior){
  assert.equal(prior.clubId,current.clubId);
  assert.notEqual(prior.quote,current.quote);
  assert.throws(()=>accept(s,{...current,quote:prior.quote}),/offerExpired/);
 }
 s=accept(s,current);
 assert.deepEqual(s.marketBasic.deals.map(d=>d.kind),[kind,'sale','purchase','sale']);
 assert.equal(C.finance(s).balance,balance+s.marketBasic.deals.reduce((sum,d)=>sum+d.amount,0));
 });
}
test('Purchase then loan with ownership protected',()=>{
 let s=fresh();
 const id='ROU:4:1:p5';
 s=restore(act(s,offer(C.market(s).offers.find(v=>v.player.id===id))));
 const o=C.market(s).outboundOffers.find(v=>v.player.id===id);
 assert.ok(o);
 s=restore(act(s,{type:'market-loan',mode:'outbound',id:null,out:id,clubId:o.clubId,quote:o.quote}));
 assert.ok(!C.market(s).offers.some(v=>v.player.id===id));
 assert.throws(()=>list(s,id));
});
test('A recent AI arrival can be purchased and reloaded',()=>{
 let s=fresh();
 for(let i=0;i<2;i++)s=act(s,C.simulationStep(s).action);
 const d=s.rosterBasic.aiDeals[0];
 const o=C.market(s).offers.find(v=>v.player.id===d.in.id);
 assert.equal(o.clubId,d.buyer);
 s=restore(act(s,offer(o)));
 assert.ok(C.user(s).players.some(p=>p.id===d.in.id));
 assert.ok(!C.market(s).offers.some(v=>v.player.id===d.in.id));
});
test('Foreign buyback keeps a single entry through season rollover',()=>{
 let s=fresh();
 const id='market:ROU:free:6';
 s=list(act(s,offer(C.market(s).offers.find(v=>v.player.id===id))),id);
 s=accept(s,sale(s,id,true));
 s=restore(act(s,offer(C.market(s).offers.find(v=>v.player.id===id))));
 for(let i=0;i<180;i++){
  const step=C.simulationStep(s);
  s=act(s,step.action??C.progression(s).action);
  if(step.stop==='season')break;
 }
 s=restore(s);
 assert.equal(s.journey.season,2);
 assert.equal(s.journey.history[0].players.filter(p=>p.id===id).length,1);
});
