import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Rule 3 Risk',seed:42,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
test('Rule of 3 advisory: exact due dates and both pending lanes; no speculative income or mutation',()=>{
 const s=make(),raw=C.pack(s),base=C.financeOutlook(s);
 assert.deepEqual(C.financeOutlook(s,true),{...base,pendingCosts:0});
 let n=go(s,'club-invest',{target:'stadium'});n=go(n,'club-invest',{target:'coach'});
 const c=C.clubBasic(n),standard=C.financeOutlook(n),risk=C.financeOutlook(n,true),ordered=C.pack(n);
 assert.deepEqual(c.advanced.projects.map(p=>[p.target,p.dueDay]),[['stadium',64],['coach',15]]);
 assert.equal(H.pendingUpkeep(c,15),0);assert.equal(H.pendingUpkeep(c,30),25);
 assert.equal(H.pendingUpkeep(c,64),25);assert.equal(H.pendingUpkeep(c,90),95);
 assert.equal(risk.pendingCosts,1000);assert.equal(risk.costs,standard.costs+1000);
 assert.equal(risk.closing,standard.closing-1000);assert.equal(risk.receipts,standard.receipts);
 assert.ok(risk.low<=standard.low);assert.equal(C.pack(n),ordered);assert.equal(C.pack(s),raw);
 const signed=go(n,'club-sponsor',{plan:'attendance'}),forecast=C.financeOutlook(signed,true);
 assert.equal(forecast.pendingCosts,risk.pendingCosts);
 assert.equal(forecast.receipts-risk.receipts,12*(200+c.reputation));
 assert.deepEqual(signed.finance,n.finance);assert.equal(C.pack(C.unpack(C.pack(signed))),C.pack(signed));
});
test('Rule of 3 advisory: completed projects are not double billed; old one-step projects have one-step upkeep',()=>{
 let s=make();s=go(s,'club-invest',{target:'coach'});const p=C.clubBasic(s).advanced.projects[0];
 while(!C.clubBasic(s).advanced.projects[0].ready)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
 const before=C.financeOutlook(s,true),n=go(s,'club-complete',{project:p.id}),after=C.financeOutlook(n,true);
 assert.equal(after.pendingCosts,0);assert.equal(before.receipts,after.receipts);assert.equal(before.costs,after.costs);
 assert.equal(before.closing,after.closing);assert.equal(after.closing,C.financeOutlook(n).closing);
 // Isolated historical view projection, not a forged career or a persisted edit.
 const legacy={levels:{training:2},advanced:{projects:[{target:'training',level:3,dueDay:30}]}};
 assert.equal(H.pendingUpkeep(legacy,30),0);assert.equal(H.pendingUpkeep(legacy,60),20);
});
test('Rule of 3 advisory: legitimate last-euro order remains available despite a reserve warning',()=>{
 const s=make();s.finance.openingCash=s.finance.balance=12000; // synthetic boundary fixture only
 const raw=C.pack(s),n=go(s,'club-invest',{target:'stadium'}),risk=C.financeOutlook(n,true);
 assert.equal(n.finance.balance,0);assert.ok(risk.low<C.finance(n).reserve);assert.equal(risk.shortfall,Math.max(0,-risk.low));assert.equal(C.pack(s),raw);
 assert.equal(C.pack(C.unpack(C.pack(n))),C.pack(n));
});
