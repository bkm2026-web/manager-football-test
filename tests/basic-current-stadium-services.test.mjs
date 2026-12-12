import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
import V from '../js/r25-career-storage.js';
const make=(seed=42)=>C.createCurrent({country:'AND',manager:'QA',name:'Campus QA',seed,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
const service=s=>C.clubBasic(s).services;
const order=s=>go(s,'club-invest',{target:'services'});
const receipts=s=>s.finance.entries.filter(e=>e.kind==='matchdayIncome');
const format=s=>JSON.parse(C.pack(s)).format;
function assertLedger(s){C.validate(s);assert.equal(s.finance.balance,s.finance.entries.reduce((n,e)=>n+e.amount,s.finance.openingCash));}
const base=make(),raw=C.pack(base),pending=order(base);
let ready=pending;while(!service(ready).pending.ready)ready=round(ready);
const active=go(ready,'club-complete',{project:service(ready).pending.id});
test('Stadium services are optional, share the facility project lane and pay once',()=>{
 assert.equal(C.pack(base),raw);assert.equal(Object.hasOwn(base.clubBasic.levels,'services'),false);assert.equal(service(base).canOrder,true);
 assert.notEqual(format(base),'mf-r25.10.38-campus1');assert.equal(format(pending),'mf-r25.10.38-campus1');assert.equal(pending.finance.balance,base.finance.balance-900);assert.equal(pending.finance.entries.length,base.finance.entries.length+1);
 assert.equal(service(pending).pending.dueDay,B.clock(base).day+21);assert.equal(service(pending).level,0);assert.equal(receipts(ready).length,0);
 assert.throws(()=>order(pending),/clubProjectBusy/);assert.throws(()=>go(pending,'club-invest',{target:'stadium'}),/clubProjectBusy/);assert.throws(()=>go(pending,'club-complete',{project:service(pending).pending.id}),/clubProjectDue/);
 assert.equal(H.upkeepSchedule(active)(B.clock(active).day),H.upkeepSchedule(ready)(B.clock(active).day));assert.equal(H.upkeepSchedule(active)(B.clock(active).day+1)-H.upkeepSchedule(ready)(B.clock(active).day+1),15);
 assert.equal(active.finance.balance,ready.finance.balance);assert.throws(()=>order(active),/clubInvestment/);assert.throws(()=>go(active,'club-complete',{project:service(ready).pending.id}),/clubProjectDue/);assertLedger(active);
 const a=F.outlook(active),r=F.outlook(ready);assert.equal(a.receipts-r.receipts,a.home*service(active).perHome);assert.equal(a.costs-r.costs,a.dues*15);
});
test('Actual match journal unchanged, actual home attendance posts separate revenue; away and closure post none',()=>{
 let s=active,control=ready,home=null,away=0;
 while(s.phase==='ready'&&!home){const f=C.fixture(s),a=receipts(s).length;
  if(f){const played=go(s,'kickoff',{mode:'full'}),plain=go(control,'kickoff',{mode:'full'});assert.deepEqual(played.match,plain.match);s=go(played,'next');control=go(plain,'next');}
  else{s=round(s);control=round(control);}
  if(f?.home===s.clubId){home=receipts(s).at(-1);assert.equal(receipts(s).length,a+1);const gate=s.finance.entries.find(e=>e.id===home.id.replace('services:','gate:'));assert.equal(home.amount,Math.floor(Math.min(500,gate.amount/2)/4));assert.equal(home.day,gate.day);assert.equal(H.finance(s).get(home.id).amount,home.amount);assert.equal(service(s).income,home.amount);assert.equal(C.clubBasic(s).lastAttendance.servicesIncome,home.amount);}
  else{assert.equal(receipts(s).length,a);if(f)away++;}
 }
 assert.ok(home&&away>0);assert.equal(receipts(control).length,0);assertLedger(s);
 const closed=go(s,'club-downsize',{target:'services'}),day=B.clock(s).day;assert.equal(closed.finance.balance,s.finance.balance);assert.equal(service(closed).level,0);assert.equal(service(closed).income,home.amount);assert.equal(H.upkeepSchedule(s)(day+1)-H.upkeepSchedule(closed)(day+1),15);assert.equal(format(closed),'mf-r25.10.38-campus1');
 let later=closed;while(later.phase==='ready'&&C.fixture(later)?.home!==later.clubId)later=round(later);assert.equal(C.fixture(later)?.home,later.clubId);later=round(later);assert.deepEqual(receipts(later),receipts(closed));assertLedger(later);
 assert.equal(H.serviceReceipt(10000),125);console.log('Real stadium receipt',JSON.stringify({day:home.day,amount:home.amount,awayMatches:away}));
});
test('Versioned opt-in save roundtrip and slot isolation',()=>{
 const other=[C.pack(make(73)),C.pack(make(74))],map=new Map([[S.key(2),other[0]],[S.key(3),other[1]]]),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const slot=L.forCurrentSlot(adapter,1),before=slot.restore(raw,true),signed=slot.apply(before.raw,{type:'club-invest',target:'services'}),portable=S.portable(signed.raw);
 assert.equal(JSON.parse(portable).format,'mf-r25.10.38-campus1');assert.equal(JSON.parse(signed.raw).format,Z.DEFLATE_FORMAT);assert.equal(C.pack(C.unpack(portable)),portable);assert.equal(C.pack(C.unpack(raw)),raw);
 assert.throws(()=>slot.apply(signed.raw,{type:'club-invest',target:'services'}),/clubProjectBusy/);assert.throws(()=>slot.apply(before.raw,{type:'club-invest',target:'services'}),/conflict/);assert.equal(slot.raw(),signed.raw);assert.deepEqual([map.get(S.key(2)),map.get(S.key(3))],other);
 const independent=L.forCurrentSlot({getItem:k=>map.get('import:'+k)??null,setItem:(k,v)=>map.set('import:'+k,v),removeItem:k=>map.delete('import:'+k)},1);assert.equal(S.portable(independent.restore(portable,false).raw),portable);
});
test('Transactional vault keeps exact pre-project backup and recovers without touching other slots',async()=>{
 const memory=new Map([[S.key(1),Z.compress(raw)],[S.key(2),C.pack(make(73))],[S.key(3),C.pack(make(74))]]),disk=new Map();const local={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const openDriver=async()=>({run:async(names,decide)=>{const a=decide(new Map(names.map(k=>[k,disk.has(k)?structuredClone(disk.get(k)):undefined])));for(const [k,v] of a.writes||[])disk.set(k,structuredClone(v));return a.result;},close(){}});
 const boot=async()=>{const v=V.create({local,idb:{},openDriver});await v.start();return v;};let vault=await boot();const before=[await vault.verify(1),await vault.verify(2),await vault.verify(3)];
 const signed=await vault.perform(()=>L.forCurrentSlot(vault.adapter,1).apply(before[0],{type:'club-invest',target:'services'}));assert.equal(await vault.backup(1),raw);vault=await boot();assert.equal(await vault.verify(1),signed.raw);await vault.recover(1,signed.raw);assert.equal(await vault.verify(1),before[0]);assert.equal(await vault.verify(2),before[1]);assert.equal(await vault.verify(3),before[2]);assert.equal(await vault.backup(1),S.portable(signed.raw));
});
