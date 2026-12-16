import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
const raw=readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-10.json',import.meta.url),'utf8');
const mode=m=>({type:'management-delegate',task:'contracts',mode:m});
const go=(s,m)=>C.commandCurrent(s,mode(m));
const renewals=s=>s.marketAdvanced.renewals;
test('DEL-01 legacy saves default to manual, settings persist independently and invalid modes fail closed',()=>{
 const s=C.unpack(raw);
 assert.equal(C.contractPlan(s).mode,'manual');
 assert.equal(C.pack(s),raw);
 for(const m of ['review','auto','manual']){
  const n=C.unpack(C.pack(go(s,m)));
  assert.equal(C.contractPlan(n).mode,m);
  assert.deepEqual(renewals(n),renewals(s));
  assert.equal(n.managementBasic.autoTraining,s.managementBasic.autoTraining);
  assert.equal(n.managementBasic.autoLineup,s.managementBasic.autoLineup);
  assert.equal(n.rng,s.rng);
 }
 assert.throws(()=>go(s,'force'),/managementBoundary/);
 s.managementBasic.contractMode=true;
 assert.throws(()=>C.pack(s),/managementState/);
});
test('DEL-01 recommendations respect reserve, arrears, age and the transfer list',()=>{
 const s=C.unpack(raw),r=C.contractPlan(s).rows.find(v=>v.approve);
 assert.ok(r);
 for(const change of [n=>n.finance.balance=0,n=>n.squad.arrears=1,n=>C.user(n).players.find(p=>p.id===r.id).age=36,n=>n.marketBasic.saleList=[r.id]]){
  const n=structuredClone(s);change(n);
  assert.ok(!C.contractPlan(n).rows.find(v=>v.id===r.id)?.approve);
 }
 const n=go(s,'review');
 const signed=C.commandCurrent(n,{type:'renew-contract',id:r.id,quote:r.quote,years:r.years,wagePercent:100});
 assert.equal(renewals(signed).length,renewals(s).length+1);
 assert.ok(!C.contractPlan(signed).rows.some(x=>x.id===r.id));
});
test('DEL-01 last round is atomic, automatic renewal matches the approved quotes, review never signs silently',()=>{
 let s=C.unpack(raw);
 for(let i=0;i<100&&!(s.phase==='report'&&s.round===s.schedule.length-1);i++)s=C.commandCurrent(s,C.progression(s).action);
 assert.equal(s.phase,'report');
 const step={type:'next'},manual=C.commandCurrent(s,step);
 const proposal=C.contractPlan(manual);
 assert.ok(proposal.due);
 const picks=proposal.rows.filter(r=>r.approve);
 assert.ok(picks.length);
 assert.deepEqual(renewals(go(manual,'review')),renewals(manual));
 const late=go(manual,'auto');
 assert.deepEqual(renewals(late).slice(renewals(s).length).map(r=>r.id),picks.map(r=>r.id));
 assert.equal(late.finance.balance,manual.finance.balance);
 for(const m of ['review','auto']){
  const prev=C.unpack(raw);
  let t=go(prev,m);
  for(let i=0;i<100&&t.rev<s.rev+1;i++)t=C.commandCurrent(t,C.progression(t).action);
  assert.equal(t.phase,'report');
  assert.equal(renewals(t).length,renewals(s).length);
  let value=C.pack(t),writes=0;
  const slot=L.forCurrentSlot({getItem:()=>value,setItem:(k,v)=>{value=v;writes++;}},1);
  const old=value;
  slot.apply(old,step);
  const result=C.unpack(value);
  assert.equal(writes,1);
  assert.deepEqual(renewals(result),renewals(m==='auto'?late:manual));
  assert.equal(result.rng,manual.rng);
  assert.throws(()=>slot.apply(old,step),/conflict/);
  assert.equal(writes,1);
 }
});
