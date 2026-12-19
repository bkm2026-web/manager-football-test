import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';

const make=(current=true)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 ...(current?{globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5}:{})});
const toggle=(task,enabled=true)=>({type:'management-delegate',task,enabled});
const set=(s,...tasks)=>tasks.reduce((x,k)=>C.commandCurrent(x,toggle(k)),s);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const step=s=>C.commandCurrent(s,C.simulationStep(s).action);
const orders=s=>s.clubBasic.events.filter(e=>e.kind==='project'||e.kind==='staff-contract');
const day=s=>C.calendarClock(s).day;
function until(s,condition){
 for(let i=0;i<42;i++){
  if(condition(s))return s;
  const next=step(s);
  assert.equal(next.rev,s.rev+1);
  s=next;
 }
 assert.fail('Expected a decision in the first part of the season');
}
test('MGMT29–31 explicit and independent opt-in, no spending on toggle, compatible save roundtrip',()=>{
 const s=make(),raw=C.pack(s),legacy=make(false);
 assert.equal(C.investmentPlan(s).reason,'manual');
 assert.equal(C.investmentPlan(legacy),null);
 assert.throws(()=>set(legacy,'staff'),/managementBoundary/);
 for(const task of ['campus','staff']){
  assert.throws(()=>C.commandCurrent(s,toggle(task,1)),/managementBoundary/);
  assert.throws(()=>C.commandCurrent(s,{...toggle(task),budget:999}),/managementBoundary/);
  let on=reload(set(s,task));
  assert.deepEqual(on.finance,s.finance);
  assert.deepEqual(on.clubBasic,s.clubBasic);
  assert.equal(C.unchangedSelection(on,toggle(task)),true);
  assert.equal(C.unchangedSelection(on,toggle(task,false)),false);
  assert.equal(C.investmentPlan(on).target,task==='staff'?'coach':'services');
  on=C.commandCurrent(on,toggle(task,false));
  assert.deepEqual(on.managementBasic,s.managementBasic);
  assert.equal(orders(step(step(on))).length,0);
 }
 assert.equal(C.pack(s),raw);
 for(const key of ['autoStaff','autoCampus']){
  const forged=make();forged.managementBasic[key]='yes';
  assert.throws(()=>C.validate(forged),/managementState/);
 }
});
test('MGMT29 campus uses real price and due date, completion can be taken back, no staff expense',()=>{
 const s=set(make(),'campus'),before=step(s),control=step(step(C.commandCurrent(s,toggle('campus',false))));
 const run=C.openSimulation(C.pack(before)).run(C.simulationStep(before).action);
 const paid=reload(run.next),project=orders(paid)[0];
 assert.equal(C.pack(paid),run.text);
 assert.equal(project.target,'services');
 assert.equal(project.cost,C.clubBasic(s).services.cost);
 assert.equal(paid.finance.balance,control.finance.balance-project.cost);
 assert.equal(C.clubBasic(paid).services.level,0);
 const manual=until(C.commandCurrent(paid,toggle('campus',false)),x=>day(x)>=project.dueDay);
 const auto=until(paid,x=>day(x)>=project.dueDay);
 assert.equal(C.clubBasic(manual).services.level,0);
 assert.equal(C.clubBasic(auto).services.level,1);
 assert.equal(auto.finance.balance,manual.finance.balance);
 assert.equal(orders(auto).length,1);
 assert.equal(auto.clubBasic.events.filter(e=>e.kind==='completion').length,1);
});
test('MGMT30 regular hire, automatic specialist, no duplicate bill after reload or toggling',()=>{
 let s=until(set(make(),'staff'),x=>orders(x).length===1);
 const first=orders(s)[0];
 assert.equal(first.target,'coach');
 assert.equal(C.investmentPlan(set(C.commandCurrent(s,toggle('staff',false)),'staff')).reason,'pause');
 s=until(reload(s),x=>orders(x).length===2);
 const second=orders(s)[1];
 assert.equal(second.kind,'staff-contract');
 assert.ok(second.day>=first.day+45&&second.day>=first.dueDay);
 assert.equal(C.clubBasic(s).advanced.specialist.id,second.id);
 assert.equal(C.clubBasic(s).levels.coach,1);
 assert.deepEqual(orders(step(step(reload(s)))),orders(s));
});
test('MGMT31 forecast protects renewals and cash, blocks arrears, open talks and cup pauses',()=>{
 const s=set(make(),'campus','staff'),f=C.finance(s),p=C.investmentPlan(s);
 assert.ok(p.reserve>=4*f.periodExpense);
 assert.equal(p.budget,Math.floor(.4*(f.available-p.reserve)));
 assert.ok(p.commitment<=p.budget&&p.commitment>p.cost);
 // Read-only what-if inputs, never persisted or submitted for play.
 for(const [adjust,reason] of [[x=>x.squad.arrears=100,'debt'],[x=>x.finance.balance=10,'reserve'],
  [x=>x.marketEvolution.threads.push({}),'talks'],[x=>x.world={pendingNational:true},'calendar']]){
  const copy=structuredClone(s);adjust(copy);
  const plan=C.investmentPlan(copy);assert.equal(plan.reason,reason);assert.equal(plan.action,null);
 }
 const rich=structuredClone(s);rich.finance.balance+=100000;delete rich.managementBasic.autoStaff;
 assert.equal(C.investmentPlan(rich).target,'training');
 rich.managementBasic.autoAcademy=true;
 assert.equal(C.investmentPlan(rich).target,'academy');
 for(const p of C.user(rich).players.slice(0,2))rich.basic.availability[p.id]={until:10};
 assert.equal(C.investmentPlan(rich).target,'medical');
});
test('MGMT31 existing manual orders consume both slots, paid projects complete within scope',()=>{
 let s=make();
 for(const target of ['coach','services'])s=C.commandCurrent(s,{type:'club-invest',target});
 s=until(set(s,'campus'),x=>day(x)>=60);
 assert.equal(C.clubBasic(s).services.level,1);
 assert.equal(C.clubBasic(s).levels.coach,0);
 assert.equal(orders(s).length,2);
 assert.equal(C.investmentPlan(s).reason,'limit');
});
test('MGMT29–31 bilingual manager tools render real policy, scope and cash without changing state',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const slice=(a,b)=>ui.slice(ui.indexOf('function '+a+'('),ui.indexOf('function '+b+'(',ui.indexOf('function '+a+'(')));
 const s=set(make(),'staff'),raw=C.pack(s),q=C.management(s);
 const mode=new Function(slice('ax12DelegationMode','ax12InboxFilter')+';return ax12DelegationMode')();
 assert.deepEqual(mode(q,true),{count:1,total:6,mode:'mixed'});
 for(const en of [true,false]){
  const render=new Function('C','tr','button','esc','euro',slice('investmentTools','managerTools')+
   slice('cpxFacilityName','cpxHomeNote')+';return investmentTools')(C,(a,b)=>en?b:a,(a,label,_,attrs)=>attrs+label,String,String);
  const html=render(s,q,'disabled');
  assert.match(html,/data-r247d-task="staff" data-r247d-enabled="false" disabled/);
  assert.match(html,/data-r247d-task="campus" data-r247d-enabled="true" disabled/);
  assert.ok(html.includes(en?'Reserve':'Rezervă')&&html.includes(String(C.investmentPlan(s).budget)));
  assert.equal(render(s,{},''),'');
 }
 assert.equal(C.pack(s),raw);
});
test('MGMT29–31 all responsibilities together: market goes first, reloading does not repeat charges',()=>{
 let s=set(make(),'lineup','training','academy','campus','staff');
 s=C.commandCurrent(s,{type:'management-delegate',task:'contracts',mode:'auto'});
 s=C.commandCurrent(s,{...toggle('transfers'),listReserves:true});
 const plain=C.commandCurrent(C.commandCurrent(s,toggle('campus',false)),toggle('staff',false));
 const reference=step(step(plain));
 s=step(step(s));
 assert.deepEqual(s.marketBasic.deals,reference.marketBasic.deals);
 assert.ok(reference.marketBasic.deals.length>0);
 const first=orders(s)[0];
 assert.equal(s.finance.balance,reference.finance.balance-first.cost);
 assert.ok(s.finance.balance>=4*C.finance(s).periodExpense);
 s=until(s,x=>day(x)>=140);
 const events=orders(s);
 assert.ok(events.length>=2);
 assert.ok(events.filter(e=>e.kind==='project').length<=2);
 assert.ok(events.filter(e=>e.kind==='staff-contract').length<=2);
 for(const [i,e] of events.entries())if(i)assert.ok(e.day-events[i-1].day>=45);
 const restored=reload(s);
 assert.deepEqual(orders(restored),events);
 assert.equal(C.pack(step(restored)),C.pack(step(s)));
});
