import test from 'node:test';
import assert from 'node:assert/strict';
import {newCareer,C,nextAction} from '../scripts/bal-lib.mjs';
import H from '../js/r24-club.js';
import P from '../js/mfw-projects.js';
import F from '../js/r24-finance.js';
import Z from '../js/r24-save-codec.js';

const order=(s,target,funding,extra={})=>C.commandCurrent(s,{type:'club-invest',target,
 ...(funding?{funding,revision:s.rev}:{}),...extra});
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const portfolio=s=>P.portfolio(s,H.view(s));
const offers=(s,target)=>F.projectOptions(s,H.view(s),portfolio(s).plans.find(p=>p.target===target));
const sign=s=>C.commandCurrent(s,{type:'club-sponsor',plan:'local'});

test('DEV-07 · consultarea și plata integrală păstrează traseul vechi',()=>{
 const s=newCareer(7),raw=C.pack(s),[budget,sponsor,credit]=offers(s,'stadium');
 assert.deepEqual([budget.source,sponsor.source,credit.source],['budget','sponsor','credit']);
 assert.equal(sponsor.reason,'unsigned');
 assert.throws(()=>order(s,'stadium','sponsor'),/clubBoundary/);
 assert.throws(()=>order(s,'stadium','credit',{revision:s.rev+1}),/clubBoundary/);
 assert.throws(()=>order(s,'stadium','credit',{amount:100}),/clubBoundary/);
 assert.throws(()=>order(s,'stadium','free'),/clubBoundary/);
 assert.equal(raw,C.pack(s));
 const paid=order(s,'stadium');
 assert.deepEqual(H.fundingSchedule(paid),[]);
 assert.equal(paid.finance.balance,budget.after);
 assert.equal(C.pack(reload(paid)),C.pack(paid));
});

test('DEV-07 · împrumut, sold, dobândă o singură dată și registru legat de proiect',()=>{
 const s=newCareer(7,'CAN'),offer=offers(s,'stadium')[2];
 const paid=order(s,'stadium'),loan=reload(order(s,'stadium','credit'));
 const p=portfolio(loan).active[0],q=p.funding;
 assert.equal(q.amount,Math.floor(p.cost/2));
 assert.equal(q.interest,Math.ceil(q.amount*8/100));
 assert.equal(loan.finance.balance,offer.after);
 assert.equal(F.view(loan).creditDue,offer.first);
 assert.equal(F.outlook(paid,true).closing-F.outlook(loan,true).closing,q.interest);
 assert.equal(P.review(loan,{...p,completedDay:p.dueDay},p.dueDay).cost,p.cost+q.interest);
 assert.equal(offers(loan,'coach')[2].reason,'unavailable');
 assert.throws(()=>order(loan,'coach','credit'),/clubBoundary/);
 assert.deepEqual(loan.finance.entries.slice(-2).map(e=>[e.id,e.amount]),
  [['funding:'+p.id,q.amount],['club-invest:'+p.id,-p.cost]]);
 for(const mutate of [
  x=>x.clubBasic.events.at(-2).amount++,
  x=>x.clubBasic.events.at(-2).version++,
  x=>x.clubBasic.events.at(-2).source='sponsor',
  x=>x.finance.entries.reverse(),
  x=>x.finance.entries.at(-2).amount++
 ]){
  const copy=structuredClone(loan);mutate(copy);assert.throws(()=>reload(copy));
 }
});

test('DEV-07 · avansul reduce încasările fixe, creditul trece în sezonul următor',()=>{
 const s=sign(newCareer(7)),period=H.view(s).sponsor.period;
 const offer=offers(s,'services')[1],paid=order(s,'services');
 let a=order(s,'services','sponsor');
 const [advance]=H.fundingSchedule(a);
 assert.equal(advance.amount,Math.min(Math.floor(portfolio(a).active[0].cost/3),6*period));
 assert.equal(F.outlook(a,true).closing,F.outlook(paid,true).closing);
 assert.equal(F.view(a).sponsorIncome,period-offer.first);
 assert.equal(offers(a,'coach')[1].reason,'unavailable');
 assert.throws(()=>order(a,'coach','sponsor'),/clubBoundary/);
 for(let i=0;i<60&&(a.finance.throughDay<30||!H.view(a).canManage);i++)a=C.commandCurrent(a,nextAction(a));
 assert.equal(a.finance.entries.find(e=>e.id==='club-sponsor:30').amount,period-offer.first);
 const b=reload(order(a,'coach','credit')),q=H.fundingSchedule(b)[1];
 assert.equal(F.nextSeason(b,b.tier,b.teams.length).credit,H.fundingLeft(q,365));
 assert.ok(H.fundingLeft(q,365)>0);
 assert.equal(F.view(b).sponsorDeduction,H.fundingDue(advance,F.view(b).nextDueDay));
 assert.equal(F.view(b).periodExpense-F.view(a).periodExpense,H.fundingDue(q,q.first));
});

test('DEV-07 · scadențe stricte, rotunjire la euro și ultima plată',()=>{
 const q=H.fundingOffer('credit',30,11989,null,[]);
 assert.equal(q.first,60);
 assert.equal(H.fundingDue(q,30),0);
 assert.equal(H.fundingDue(q,61),0);
 assert.equal(H.fundingDue(q,q.last+30),0);
 let total=0;
 for(let d=q.first;d<=q.last;d+=30){
  total+=H.fundingDue(q,d);
  assert.equal(H.fundingLeft(q,d),q.total-total);
 }
 assert.equal(total,5994+480);
 assert.equal(H.fundingOffer('credit',q.last-1,300,null,[q]),null);
 assert.ok(H.fundingOffer('credit',q.last,300,null,[q]));
 assert.equal(H.fundingOffer('sponsor',360,400,{period:277},[]),null);
});

test('DEV-07 · contribuția proprie poate fi acoperită chiar când prețul integral depășește soldul',()=>{
 let s=order(order(newCareer(7),'academy'),'coach');
 for(let i=0;i<80&&portfolio(s).active.length;i++){
  const ready=portfolio(s).active.find(p=>p.ready);
  s=C.commandCurrent(s,ready&&H.view(s).canManage?{type:'club-complete',project:ready.id}:nextAction(s));
 }
 const [budget,sponsor,credit]=offers(s,'stadium');
 assert.equal(budget.reason,'short');
 assert.throws(()=>order(s,'stadium'),/budget/);
 for(const o of [sponsor,credit]){
  assert.equal(o.reason,null);
  const x=order(s,'stadium',o.source),f=F.view(x);
  assert.equal(f.balance,o.after);
  assert.equal(f.balance+f.periodIncome-f.reserve-H.pendingUpkeep(H.view(x),f.nextDueDay,x),o.balanceAtDue);
 }
});
