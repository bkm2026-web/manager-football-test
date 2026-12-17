import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
const fresh=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const go=(s,a)=>C.commandCurrent(s,a);
const step=s=>go(s,C.simulationStep(s).action||C.progression(s).action);
function until(s,ready){
 for(let i=0;i<200;i++){
  if(ready(s))return s;
  s=step(s);
 }
 throw Error('fixture not reached');
}
test('Campus allows post-match investment and staff without advancing, with live play locked',()=>{
 const s=fresh(),live=go(s,{type:'kickoff'});
 assert.throws(()=>go(live,{type:'club-invest',target:'coach'}),/clubBoundary/);
 const report=until(s,x=>x.phase==='report');
 let n=go(report,{type:'club-invest',target:'training'});
 n=go(n,{type:'club-invest',target:'coach'});
 assert.equal(n.phase,'report');
 assert.equal(n.round,report.round);
 assert.deepEqual(n.results,report.results);
 assert.deepEqual(C.calendarClock(n),C.calendarClock(report));
 assert.ok(n.finance.balance<report.finance.balance);
 assert.equal(step(C.unpack(C.pack(n))).phase,'ready');
});
test('Transfer and registration windows share the extended calendar and validate late deals',()=>{
 let s=fresh();
 const mid=s.schedule.length/2;
 assert.deepEqual(C.transferWindows(s),[[0,5],[mid,mid+4]]);
 assert.deepEqual(C.transferWindows({...s,globalEconomyVersion:undefined}),[[0,2],[mid,mid+2]]);
 for(const [r,open] of [[5,true],[6,false],[mid+4,true],[mid+5,false]]){
  s=until(s,x=>x.phase==='ready'&&!x.world?.current&&x.round===r);
  assert.equal(C.marketStatus(s).open,open);
  assert.equal(C.registration(s).canEdit,open);
  if(r===5){
   const o=C.market(s).offers.find(v=>!v.clubId&&v.canBuy);
   s=go(s,{type:'market-accept',proposal:{type:'market-free',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}}});
   assert.equal(s.marketBasic.deals.at(-1).round,5);
  }
  if(r===mid+4)s=go(s,{type:'academy-promote',id:C.academy(s).players.find(v=>v.canPromote).player.id});
 }
 const next=until(s,x=>C.seasonNumber(x)===2);
 assert.equal(C.unpack(C.pack(next)).marketBasic.deals.at(-1).round,5);
});
test('Best natural XI includes low-minute players and prioritises renewals while respecting arrears',()=>{
 const s=fresh(),ps=C.user(s).players;
 const p=ps.filter(v=>v.role==='DEF').sort((a,b)=>M.quality(b)-M.quality(a))[1];
 for(const v of ps)v.minutes=v===p?0:900;
 s.squad.players[p.id].expires=1;
 const plan=()=>C.contractPlan(s).rows.find(r=>r.id===p.id);
 assert.equal(plan().priority,4);
 assert.ok(plan().approve);
 s.finance.balance=Math.floor(C.finance(s).periodExpense*2.5);
 assert.ok(plan().approve);
 s.squad.arrears=1;
 assert.equal(plan().approve,false);
 s.squad.arrears=0;
 s.marketBasic.saleList=[p.id];
 assert.equal(plan().reason,'listed');
});
