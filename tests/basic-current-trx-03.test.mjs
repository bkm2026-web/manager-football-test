import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Transfer QA',seed:42,color:'#15803d'});
const own=s=>C.user(s).players.map(p=>p.id).sort();
const contract=(s,id)=>s.squad.players[id];
const cash=s=>C.finance(s).balance;
const wages=s=>C.finance(s).periodWages;
const market=s=>C.market(s);
const fee=(sale=false)=>({version:1,feePercent:100,wagePercent:sale?null:100});
const deal=(s,proposal)=>{
 let n=C.commandCurrent(s,{type:'market-propose',proposal});
 assert.equal(cash(n),cash(s));assert.equal(wages(n),wages(s));
 assert.deepEqual(own(n),own(s));assert.equal(market(n).dealCount,market(s).dealCount);
 let t=market(n).evolution.threads[0];
 for(let i=0;i<4&&!t.agreed;i++){
  n=C.commandCurrent(n,{type:'market-counter',threadId:t.id});t=market(n).evolution.threads[0];
  assert.equal(cash(n),cash(s));assert.deepEqual(own(n),own(s));
 }
 assert.ok(t.agreed);
 return {pending:n,thread:t,done:C.commandCurrent(n,{type:'market-confirm',threadId:t.id})};
};
function buy(s){
 const v=market(s),o=v.offers.find(o=>o.clubId&&o.canBuy&&o.cost<=v.budget&&o.player.role==='MID');
 assert.ok(o&&v.open&&v.canExpand);
 return {o,...deal(s,{type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:fee()})};
}
test('TRX-03: agreed permanent purchase is the only point cash, roster and contract change',()=>{
 const s=make(),before=JSON.stringify(s),{o,pending,thread,done}=buy(s),d=market(done).deals[0];
 assert.equal(JSON.stringify(s),before);
 assert.equal(own(done).length,own(s).length+1);assert.ok(own(done).includes(o.player.id));
 assert.equal(cash(done),cash(s)-thread.fee);assert.equal(d.amount,-thread.fee);
 assert.equal(wages(done),wages(s)+thread.wage);assert.equal(contract(done,o.player.id).wage,thread.wage);
 assert.equal(contract(done,o.player.id).expires,C.seasonNumber(s)+thread.years-1);
 assert.equal(d.kind,'purchase');assert.equal(d.mode,'expand');assert.equal(d.in.id,o.player.id);assert.equal(d.out,null);
 assert.equal(market(done).dealCount,1);assert.equal(market(done).evolution.threads.length,0);
 const cancel=C.commandCurrent(pending,{type:'market-cancel',threadId:thread.id});
 assert.deepEqual(own(cancel),own(s));assert.equal(cash(cancel),cash(s));assert.equal(market(cancel).dealCount,0);
 assert.equal(market(cancel).evolution.threads.length,0);
 assert.throws(()=>C.commandCurrent(done,{type:'market-confirm',threadId:thread.id}));
});
test('TRX-03: own-player independent sale respects roster minimum, pays cash and removes contract',()=>{
 const s=make(),v=market(s);assert.ok(v.sales.length);assert.equal(v.sales.filter(o=>o.canReduce).length,0);
 const blocked=v.sales[0];
 assert.throws(()=>C.commandCurrent(s,{type:'market-propose',proposal:{type:'market-sell',mode:'reduce',id:null,out:blocked.player.id,clubId:blocked.clubId,quote:blocked.quote,negotiation:fee(true)}}));
 const b=buy(s).done,o=market(b).sales.find(o=>o.canReduce);assert.ok(o);
 const id=o.player.id,{thread,done}=deal(b,{type:'market-sell',mode:'reduce',id:null,out:id,clubId:o.clubId,quote:o.quote,negotiation:fee(true)}),d=market(done).deals[0];
 assert.equal(own(done).length,own(b).length-1);assert.ok(!own(done).includes(id));
 assert.equal(cash(done),cash(b)+thread.fee);assert.equal(d.amount,thread.fee);
 assert.equal(wages(done),wages(b)-contract(b,id).wage);assert.equal(contract(done,id),undefined);
 assert.equal(d.kind,'sale');assert.equal(d.mode,'reduce');assert.equal(d.out.id,id);assert.equal(d.in,null);
 assert.ok(done.teams.find(t=>t.id===d.clubId).players.some(p=>p.id===id));
 assert.equal(market(done).dealCount,market(b).dealCount+1);
});
test('TRX-03: outbound loan pays only quoted fee, keeps owner contract and an active loan record',()=>{
 const s=make(),b=buy(s).done,v=market(b),o=v.outboundOffers[0];assert.ok(o);
 const id=o.player.id,old=contract(b,id),before=JSON.stringify(b);
 const a={type:'market-loan',mode:'outbound',out:id,clubId:o.clubId,quote:o.quote};
 const done=C.commandCurrent(b,a),d=market(done).deals[0];
 assert.equal(JSON.stringify(b),before);
 assert.equal(own(done).length,own(b).length-1);assert.ok(!own(done).includes(id));
 assert.equal(cash(done),cash(b)+o.fee);assert.equal(wages(done),wages(b)-old.wage);
 assert.equal(d.amount,o.fee);assert.equal(d.kind,'loan');assert.equal(d.mode,'outbound');assert.equal(d.out.id,id);
 assert.deepEqual(d.ownerContract,{expires:old.expires,wage:old.wage});
 assert.equal(d.terms.contractEnd,C.seasonNumber(b));
 assert.equal(market(done).outboundCount,v.outboundCount+1);
 assert.equal(market(done).dealCount,v.dealCount+1);
 assert.ok(done.teams.find(t=>t.id===o.clubId).players.some(p=>p.id===id));
 assert.throws(()=>C.commandCurrent(done,a));
});
