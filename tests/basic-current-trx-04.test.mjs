import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';

const make=(seed=2,global=false)=>C.createCurrent({country:'ROU',manager:'QA',name:'Transfer QA',seed,color:'#15803d',...(global?{globalCapitalVersion:1,globalEconomyVersion:1}:{})});
const player='r23:club:p7',market=s=>C.market(s);
const own=s=>C.user(s).players.map(p=>p.id).sort();
const set=(s,id,listed)=>C.commandCurrent(s,{type:'market-list-sale',id,listed});
const sameEconomy=(a,b)=>{assert.deepEqual(a.finance,b.finance);assert.deepEqual(a.squad,b.squad);assert.deepEqual(a.marketBasic.aiFunds,b.marketBasic.aiFunds);assert.deepEqual(a.marketBasic.deals,b.marketBasic.deals);assert.deepEqual(own(a),own(b));assert.equal(a.rng,b.rng);assert.deepEqual(C.calendarClock(a),C.calendarClock(b));};
test('TRX-04: owned transfer listing persists, is reversible and does not change sporting or financial state',()=>{
 for(const s of [make(),make(2,true)]){
  assert.equal(s.marketBasic.saleList,undefined);assert.deepEqual(market(s).saleList,[]);
  const before=JSON.stringify(s),a=set(s,player,true);
  assert.equal(JSON.stringify(s),before);sameEconomy(s,a);
  assert.equal(a.rev,s.rev+1);assert.deepEqual(market(a).saleList,[player]);
  assert.equal(JSON.parse(C.pack(a)).format,'mf-r25.10.43-trx04');
  assert.deepEqual(C.unpack(C.pack(a)),a);
  const b=set(C.unpack(C.pack(a)),player,false);
  assert.deepEqual(market(b).saleList,[]);sameEconomy(a,b);
  assert.equal(JSON.parse(C.pack(b)).format,'mf-r25.10.43-trx04');
  assert.equal(C.unchangedSelection(b,{type:'market-list-sale',id:player,listed:false}),true);
  assert.equal(C.unchangedSelection(b,{type:'market-list-sale',id:'foreign',listed:false}),false);
  assert.throws(()=>set(s,'foreign',true));
  assert.throws(()=>set(s,player,'true'));
  for(const list of [[player,player],['foreign'],null]){
   const broken=JSON.parse(JSON.stringify(a));broken.marketBasic.saleList=list;
   assert.throws(()=>C.validate(broken));
  }
 }
 assert.equal(K.commandDomain('market-list-sale'),'market');
});
test('TRX-04: listing creates real additional youth demand only from eligible and funded buyers',()=>{
 const s=make(),v=market(s);assert.ok(v.open);assert.ok(!v.sales.some(o=>o.player.id===player));
 const a=set(s,player,true),o=market(a).sales.find(o=>o.player.id===player);
 assert.ok(o&&o.competitors.length>0&&o.quote);
 sameEconomy(s,a);
 const p={type:'market-sell',id:o.replacements[0].player.id,out:player,clubId:o.clubId,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:null}};
 const pending=C.commandCurrent(a,{type:'market-propose',proposal:p});
 assert.equal(market(pending).evolution.threads.length,1);sameEconomy(a,pending);
 const b=set(pending,player,false);
 assert.equal(market(b).evolution.threads.length,0);assert.ok(!market(b).sales.some(o=>o.player.id===player));
 sameEconomy(pending,b);
 assert.throws(()=>C.commandCurrent(b,{type:'market-propose',proposal:p}));
 let n=pending,t=market(n).evolution.threads[0];
 for(let i=0;i<4&&!t.agreed;i++){n=C.commandCurrent(n,{type:'market-counter',threadId:t.id});t=market(n).evolution.threads[0];}
 assert.ok(t.agreed);
 const sold=C.commandCurrent(n,{type:'market-confirm',threadId:t.id});
 assert.ok(!own(sold).includes(player));assert.deepEqual(market(sold).saleList,[]);
 assert.equal(market(sold).deals[0].kind,'sale');assert.equal(C.finance(sold).balance,C.finance(a).balance+t.fee);
});
test('TRX-04: active loan is not owned, outbound transfer removes its listing, old saves need no migration',()=>{
 const s=make(42),o=market(s).offers.find(o=>o.canLoanIn&&o.loanFee<=market(s).budget&&o.player.role==='MID');
 assert.ok(o);
 const borrowed=C.commandCurrent(s,{type:'market-loan',mode:'expand',id:o.player.id,out:null,quote:o.quote});
 assert.ok(!market(borrowed).saleListable.includes(o.player.id));assert.throws(()=>set(borrowed,o.player.id,true));
 const offer=market(s).offers.find(o=>o.clubId&&o.canBuy&&o.cost<=market(s).budget&&o.player.role==='MID');
 let b=C.commandCurrent(s,{type:'market-propose',proposal:{type:'market-buy',mode:'expand',id:offer.player.id,out:null,quote:offer.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}}});
 let t=market(b).evolution.threads[0];for(let i=0;i<4&&!t.agreed;i++){b=C.commandCurrent(b,{type:'market-counter',threadId:t.id});t=market(b).evolution.threads[0];}
 b=C.commandCurrent(b,{type:'market-confirm',threadId:t.id});
 const loan=market(b).outboundOffers[0];assert.ok(loan);
 b=set(b,loan.player.id,true);
 const after=C.commandCurrent(b,{type:'market-loan',mode:'outbound',out:loan.player.id,clubId:loan.clubId,quote:loan.quote});
 assert.deepEqual(market(after).saleList,[]);assert.ok(!market(after).saleListable.includes(loan.player.id));
 assert.equal(market(after).deals[0].ownerContract.wage,b.squad.players[loan.player.id].wage);
 assert.deepEqual(C.unpack(C.pack(s)),s);assert.equal(s.marketBasic.saleList,undefined);
});
