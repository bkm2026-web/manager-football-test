import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=()=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const offer=(o,out=null)=>({type:o.clubId?'market-buy':'market-free',id:o.player.id,out,...(!out?{mode:'expand'}:{}),quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}});
function expand(n){
 let s=fresh();
 while(C.user(s).players.length<n){
  const o=C.market(s).offers.find(v=>!v.clubId);
  assert.ok(o);
  s=act(s,offer(o));
 }
 return restore(s);
}
test('A 30-player squad can list everyone and keep competition limits',()=>{
 let s=expand(30);
 for(const p of C.user(s).players)s=act(s,{type:'market-list-sale',id:p.id,listed:true});
 s=restore(s);
 assert.equal(C.market(s).saleList.length,30);
 assert.equal(C.market(s).rosterMax,null);
 assert.deepEqual(Object.values(s.registrationBasic.lists).map(a=>a.length),[24,22,20]);
});
test('Academy promotion at 24',()=>{
 let s=expand(24);
 const id=C.academy(s).players.find(v=>v.canPromote).player.id;
 s=restore(act(s,{type:'academy-promote',id}));
 assert.equal(C.user(s).players.length,25);
});
test('Player 25 can replace a same-role player on the league list',()=>{
 let s=expand(25);
 const p=C.user(s).players[24],ids=s.registrationBasic.lists.league.slice();
 assert.ok(!ids.includes(p.id));
 const slot=ids.findIndex(id=>C.user(s).players.find(v=>v.id===id).role===p.role);
 assert.ok(slot>=0);
 ids[slot]=p.id;
 s=restore(act(s,{type:'registration-set',competition:'league',ids}));
 assert.deepEqual(s.registrationBasic.lists.league,ids);
 assert.equal(C.user(s).players.length,25);
});
test('Loan returns above 24 after a full season',()=>{
 let s=expand(24);
 const o=C.market(s).outboundOffers[0];
 assert.ok(o);
 s=act(s,{type:'market-loan',mode:'outbound',id:null,out:o.player.id,clubId:o.clubId,quote:o.quote});
 for(let i=0;i<2;i++)s=act(s,offer(C.market(s).offers.find(v=>!v.clubId)));
 assert.equal(C.user(s).players.length,25);
 for(let i=0;i<180;i++){
  const step=C.simulationStep(s);
  s=act(s,step.action??C.progression(s).action);
  if(step.stop==='season')break;
 }
 s=restore(s);
 assert.equal(s.journey.season,2);
 assert.equal(C.user(s).players.length,26);
 assert.equal(C.user(s).players.filter(p=>p.id===o.player.id).length,1);
});
test('Paid purchase and inbound loan above 24',()=>{
 let s=expand(24);
 const m=C.market(s),o=m.offers.find(v=>v.clubId&&v.canBuy&&v.cost<=m.budget);
 s=restore(act(s,offer(o)));
 const v=C.market(s),loan=v.offers.find(x=>x.canLoanIn&&x.loanFee<=v.budget);
 assert.ok(loan);
 s=restore(act(s,{type:'market-loan',id:loan.player.id,out:null,mode:'expand',quote:loan.quote}));
 assert.equal(C.user(s).players.length,26);
 assert.equal(C.academyPlan(s).reason,'capacity');
});
