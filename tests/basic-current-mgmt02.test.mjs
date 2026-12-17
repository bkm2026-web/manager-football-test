import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import K from '../js/r24-core.js';

function fresh(){
 let s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
 const id=C.academyPlan(s).candidate.id;
 return C.commandCurrent(s,{type:'academy-promote',id});
}
function competition(){
 let s=fresh();
 for(const p of C.user(s).players){
  s=C.commandCurrent(s,{type:'market-list-sale',id:p.id,listed:true});
  const o=C.market(s).sales.find(o=>o.canReduce&&o.competitors.length>1&&o.player.id===p.id);
  if(o)return {s,o};
 }
 throw Error('competing offers required');
}
function advance(s){
 const r=s.round;
 for(let i=0;i<20;i++){
  s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
  if(s.round!==r&&s.phase==='ready'&&!s.world?.current)return s;
 }
 throw Error('next round');
}
const proposal=(o,b=o)=>({type:'market-sell',mode:'reduce',id:null,out:o.player.id,clubId:b.clubId,quote:b.quote,negotiation:{version:1,feePercent:b.bidPercent,wagePercent:null}});
test('MGMT-02 refusal lasts one window for one player and club, with no transfer or charge',()=>{
 const {s,o}=competition(),a={type:'market-decline',id:o.player.id,clubId:o.clubId,quote:o.quote};
 assert.equal(K.commandDomain(a.type),'market');
 const pending=C.commandCurrent(s,{type:'market-propose',proposal:proposal(o)});
 let n=C.commandCurrent(pending,a);
 assert.deepEqual(n.marketEvolution.threads,[]);
 assert.deepEqual(n.finance,s.finance);
 assert.deepEqual(n.marketBasic,s.marketBasic);
 assert.deepEqual(C.user(n),C.user(s));
 assert.ok(C.market(n).sales.some(b=>b.player.id===a.id&&b.clubId!==a.clubId));
 assert.throws(()=>C.commandCurrent(n,a));
 assert.throws(()=>C.commandCurrent(n,{type:'market-accept',proposal:proposal(o)}));
 const forged=structuredClone(n);
 forged.marketEvolution.declined.push([a.id,a.clubId]);
 assert.throws(()=>C.validate(forged));
 n=C.unpack(C.pack(n));
 for(let r=0;r<6;r++){
  assert.ok(!C.market(n).sales.find(b=>b.player.id===a.id)?.competitors.some(b=>b.clubId===a.clubId));
  n=advance(n);
 }
 assert.equal(n.marketEvolution.declined,undefined);
 assert.ok(n.marketBasic.saleList.includes(a.id));
});
test('MGMT-02 live bids are ranked, repeatable and settled at the selected price',()=>{
 let {s,o}=competition();
 const first=proposal(o);
 for(let i=0;i<3;i++)s=advance(s);
 assert.throws(()=>C.commandCurrent(s,{type:'market-accept',proposal:first}));
 const raw=C.pack(s),bids=C.market(s).sales;
 assert.deepEqual(C.market(s).sales,bids);
 assert.equal(raw,C.pack(s));
 const best=bids.find(x=>x.canReduce&&x.competitors.length>1&&x.bidPercent>100);
 assert.ok(best);
 assert.ok(best.competitors.length<=3);
 for(const b of best.competitors){
  assert.ok(best.price>=b.price);
  assert.equal(b.price,T.feeAt(best.basePrice,b.bidPercent));
  assert.ok(b.bidPercent<=b.ceiling);
  const n=C.commandCurrent(s,{type:'market-accept',proposal:proposal(best,b)});
  assert.equal(n.finance.balance-s.finance.balance,b.price);
  assert.equal(C.unpack(C.pack(n)).marketBasic.deals.at(-1).clubId,b.clubId);
 }
});
