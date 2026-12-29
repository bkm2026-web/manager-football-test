import test from 'node:test';
import assert from 'node:assert/strict';
import {newCareer,C,nextAction} from '../scripts/bal-lib.mjs';
import H from '../js/r24-club.js';
import P from '../js/mfw-projects.js';
import Z from '../js/r24-save-codec.js';

const book=s=>P.portfolio(s,H.view(s));
const order=(s,target)=>C.commandCurrent(s,{type:'club-invest',target});
const receive=(s,id)=>C.commandCurrent(s,{type:'club-complete',project:id});
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));

test('DEV-06 · aceleași oferte, termene și plăți ca la club, fără scrieri la consultare',()=>{
 for(const country of ['ROU','CAN']){
  const s=newCareer(7,country),raw=C.pack(s),all=book(s);
  assert.equal(all.plans.length,8);
  assert.equal(P.portfolio(s,{ruleOf3:false}),null);
  for(const p of all.plans){
   const paid=order(s,p.target),a=book(paid).active[0];
   assert.equal(C.finance(paid).balance,p.after);
   assert.equal(p.after,C.finance(s).balance-p.cost);
   assert.equal(a.cost,p.cost);
   assert.equal(a.dueDay,p.dueDay);
   assert.equal(P.upkeep(paid,a),p.upkeep);
   assert.equal(P.review(paid,a,a.day),null);
  }
  assert.equal(C.pack(s),raw);
 }
});

test('DEV-06 · două fluxuri în paralel, blocare până la termen și recepție fără plată nouă',()=>{
 let s=order(order(newCareer(7),'services'),'coach');
 const b=book(s);
 assert.deepEqual(b.active.map(p=>p.target),['coach','services']);
 assert.ok(b.plans.every(x=>x.state==='busy'));
 assert.throws(()=>receive(s,b.active[0].id),/clubProjectDue/);
 for(let i=0;i<60&&(!H.view(s).canManage||book(s).active.some(p=>!p.ready));i++)
  s=C.commandCurrent(s,nextAction(s));
 const cash=C.finance(s).balance;
 for(const p of book(s).active){
  assert.equal(p.state,'ready');
  s=receive(s,p.id);
  assert.throws(()=>receive(s,p.id),/clubProjectDue/);
 }
 assert.equal(C.finance(s).balance,cash);
 const saved=book(reload(s));
 assert.equal(saved.active.length,0);
 assert.equal(saved.history.length,2);
 assert.equal(saved.plans.find(x=>x.target==='training').owner,'coach');
 const review=P.review(s,saved.history[0],saved.day);
 assert.equal(review.maintenance,0);
 assert.equal(review.final,false);
 assert.equal(review.delay,saved.day-b.active[1].dueDay);
});

test('DEV-06 · bilanț fix la 365 zile, meci în ziua recepției și scadență deja decontată',()=>{
 const s=order(newCareer(7),'services'),p=book(s).active[0];
 const add=e=>s.clubBasic.events.push(e);
 const match=(day,id)=>{
  add({kind:'match',day,home:true,gf:1,ga:0,id});
  s.finance.entries.push({id:'services:'+id,amount:50},{id:'gate:'+id,amount:300});
 };
 match(30,'before');
 add({kind:'completion',project:p.id,day:30,target:'services',level:1});
 match(30,'after');match(394,'last');match(395,'next');
 const row={...p,completedDay:30,index:s.clubBasic.events.findIndex(e=>e.kind==='completion')};
 const r=P.review(s,row,395);
 assert.deepEqual(r,P.review(s,row,1250));
 assert.equal(r.final,true);
 assert.equal(r.dues,12);
 assert.equal(r.cost,p.cost+12*P.upkeep(s,p));
 assert.equal(r.home,2);assert.equal(r.receipts,100);
 assert.equal(P.review(s,row,394).final,false);
});

test('DEV-06 · închiderea serviciilor oprește costurile și nu amestecă redeschiderea',()=>{
 const s=order(newCareer(7),'services'),p=book(s).active[0];
 const row={...p,completedDay:25,index:s.clubBasic.events.length};
 s.clubBasic.events.push({kind:'completion',project:p.id,day:25,target:'services',level:1},
  {kind:'downsizing',target:'services',level:0,day:60},
  {kind:'completion',target:'services',level:1,day:120},
  {kind:'match',home:true,id:'new',day:121});
 s.finance.entries.push({id:'services:new',amount:60});
 const r=P.review(s,row,450);
 assert.deepEqual([r.closed,r.dues,r.receipts,r.games],[60,2,0,0]);
 assert.equal(r.maintenance,2*P.upkeep(s,row));
});

test('DEV-06 · extinderile succesive pierd mai întâi ultimul bloc, arhiva păstrează toate proiectele',()=>{
 const s=newCareer(7),v=H.view(s);
 const events=s.clubBasic.events;
 for(let block=1;block<=10;block++){
  const project=events.length+1;
  events.push({kind:'project',target:'stadium',level:5,seats:4000,day:1,dueDay:91,cost:60000},
   {kind:'completion',target:'stadium',level:5,project,seats:4000,day:91});
 }
 events.push({kind:'downsizing',target:'stadium',level:5,seats:-4000,day:150});
 const {history}=P.portfolio(s,v);
 assert.equal(history.length,10);
 const recent=P.review(s,history[0],456),previous=P.review(s,history[1],456);
 assert.equal(recent.closed,150);assert.equal(previous.closed,null);
 assert.equal(recent.dues,2);assert.equal(previous.dues,12);
 assert.ok(previous.maintenance>recent.maintenance);
});
