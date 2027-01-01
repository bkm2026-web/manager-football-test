import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import H from '../js/r24-club.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
import V from '../js/r25-career-storage.js';
const make=(seed=42)=>C.createCurrent({country:'AND',manager:'QA',name:'Medical QA',seed,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
function recruit(s,target){s=go(s,'club-invest',{target});const p=C.clubBasic(s).advanced.projects.find(p=>p.target===target);while(B.clock(s).day<p.dueDay)s=round(s);return go(s,'club-complete',{project:p.id});}
const base=recruit(make(),'physio'),candidates=C.clubBasic(base).advanced.medicalCandidates,raw=C.pack(base);
const hire=(s,i=1)=>go(s,'staff-contract',{id:C.clubBasic(s).advanced.medicalCandidates[i].id});
function assertLedger(s){C.validate(s);assert.equal(s.finance.balance,s.finance.entries.reduce((n,e)=>n+e.amount,s.finance.openingCash));}
test('Medical specialist is optional, requires completed post and a valid candidate; old save format unchanged',()=>{
 const s=make(),before=C.pack(s);assert.equal(C.clubBasic(s).advanced.canMedicalContract,false);
 assert.throws(()=>hire(s),/staffContractActive/);assert.equal(C.pack(s),before);
 assert.throws(()=>go(base,'staff-contract',{id:'physio:999:2'}),/staffCandidate/);assert.equal(C.pack(base),raw);
 assert.equal(C.pack(C.unpack(raw)),raw);assert.notEqual(JSON.parse(raw).format,'mf-r25.10.37-staff1');
 assert.equal(C.clubBasic(base).advanced.canMedicalContract,true);
});
test('Medical terms, fee once, due-date wages, no training bonus, no retroactive healing, one contract per role',()=>{
 for(const [i,c] of candidates.entries()){
  const s=hire(base,i),day=B.clock(s).day,delta=c.skill;
  assert.equal(s.rev,base.rev+1);assert.deepEqual(s.basic.availability,base.basic.availability);
  assert.equal(s.finance.balance,base.finance.balance-c.fee);assert.equal(s.finance.entries.length,base.finance.entries.length+1);
  assert.equal(s.finance.entries.at(-1).amount,-c.fee);
  assert.equal(H.upkeepSchedule(s)(day),H.upkeepSchedule(base)(day));
  assert.equal(H.upkeepSchedule(s)(day+1)-H.upkeepSchedule(base)(day+1),c.wage);
  assert.equal(H.upkeepSchedule(s)(c.endDay+1),H.upkeepSchedule(base)(c.endDay+1));
  assert.equal(B.injuryDuration(s,s.clubId,10,day),B.injuryDuration(base,base.clubId,10,day)-delta);
  assert.equal(B.injuryDuration(s,s.clubId,10,day-1),B.injuryDuration(base,base.clubId,10,day-1));
  assert.equal(B.injuryDuration(s,s.clubId,10,c.endDay+1),B.injuryDuration(base,base.clubId,10,c.endDay+1));
  assert.equal(B.injuryDuration(s,s.clubId,3,day),1);assert.equal(B.injuryDuration(s,s.clubId,2,day),0);
  assert.equal(B.injuryDuration(s,'other',10,day),10);
  for(const p of C.user(s).players)assert.equal(H.coachRate(s,p),H.coachRate(base,p));
  assert.throws(()=>hire(s,1-i),/staffContractActive/);assert.throws(()=>go(s,'club-downsize',{target:'physio'}),/staffContractActive/);
  assertLedger(s);assert.equal(C.pack(base),raw);
 }
 let withCoach=recruit(base,'coach');const coach=C.clubBasic(withCoach).advanced.candidates[1];withCoach=go(withCoach,'staff-contract',{id:coach.id});const both=hire(withCoach);
 assert.equal(C.clubBasic(both).advanced.specialist.id,coach.id);assert.equal(C.clubBasic(both).advanced.medical.id,candidates[1].id);
 assert.equal(H.upkeepSchedule(both)(B.clock(both).day+1)-H.upkeepSchedule(withCoach)(B.clock(both).day+1),30);assertLedger(both);
});
test('Medical recovery is applied at settlement, with independent AI and unchanged pre-existing injuries',()=>{
 const s=hire(base),day=B.clock(s).day,opponent=C.opponent(s)||s.teams.find(t=>t.id!==s.clubId),p=C.user(s).players[0],q=opponent.players[0];
 const m={basic:true,home:C.user(s),away:opponent,events:[{type:'injury',side:'home',player:p.id,days:10},{type:'injury',side:'away',player:q.id,days:10}]};
 const plain=structuredClone(base),medical=structuredClone(s);
 B.settle(plain,m,day,'league');B.settle(medical,m,day,'league');
 assert.equal(plain.basic.availability[p.id].until,day+8);assert.equal(medical.basic.availability[p.id].until,day+6);
 assert.equal(plain.basic.availability[q.id].until,medical.basic.availability[q.id].until);
 medical.basic.availability[p.id].until=day+12;B.settle(medical,m,day,'league');assert.equal(medical.basic.availability[p.id].until,day+12);
});
test('Actual match journal and result identical; treatment changes only future availability',()=>{
 let found=null;
 for(let seed=1;seed<=24&&!found;seed++){
  let s=recruit(make(seed),'physio');
  for(let n=0;n<4&&!found&&s.phase==='ready';n++){
   if(!C.fixture(s)){s=round(s);continue;}
   const hired=hire(s),a=go(s,'kickoff',{mode:'full',assistantMode:'auto'}),b=go(hired,'kickoff',{mode:'full',assistantMode:'auto'});
   assert.deepEqual(b.match,a.match);
   const inj=a.match.events.find(e=>e.type==='injury'&&a.match[e.side].id===s.clubId&&B.injuryDuration(s,s.clubId,e.days)>1);
   if(inj){const day=B.leagueDay(s);assert.equal(a.basic.availability[inj.player].until,day+B.injuryDuration(s,s.clubId,inj.days,day));assert.equal(b.basic.availability[inj.player].until,day+B.injuryDuration(hired,s.clubId,inj.days,day));assert.ok(b.basic.availability[inj.player].until<a.basic.availability[inj.player].until);found={seed,day,player:inj.player,base:a.basic.availability[inj.player].until-day,medical:b.basic.availability[inj.player].until-day};break;}
   s=go(a,'next');
  }
 }
 assert.ok(found,'no real qualifying injury');console.log('Real injury',JSON.stringify(found));
});
test('Versioned opt-in save roundtrip and session command preserves other slots and rejects duplicate or stale writes',()=>{
 const map=new Map([[S.key(2),C.pack(make(73))],[S.key(3),C.pack(make(74))]]),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const others=[map.get(S.key(2)),map.get(S.key(3))],slot=L.forCurrentSlot(adapter,1);
 const before=slot.restore(raw,true),result=slot.apply(before.raw,{type:'staff-contract',id:candidates[1].id}),portable=S.portable(result.raw);
 assert.equal(JSON.parse(portable).format,'mf-r25.10.37-staff1');assert.equal(JSON.parse(result.raw).format,Z.DEFLATE_FORMAT);assert.equal(C.pack(C.unpack(portable)),portable);
 assert.equal(C.pack(L.forCurrentSlot(adapter,1).read().state),portable);
 assert.throws(()=>slot.apply(result.raw,{type:'staff-contract',id:candidates[0].id}),/staffContractActive/);
 assert.throws(()=>slot.apply(before.raw,{type:'staff-contract',id:candidates[0].id}),/conflict/);
 assert.equal(slot.raw(),result.raw);assert.deepEqual([map.get(S.key(2)),map.get(S.key(3))],others);
 const independent=L.forCurrentSlot({getItem:k=>map.get('import:'+k)??null,setItem:(k,v)=>map.set('import:'+k,v),removeItem:k=>map.delete('import:'+k)},1);
 assert.equal(S.portable(independent.restore(portable,false).raw),portable);assert.equal(S.portable(before.raw),raw);
});
test('Transactional vault keeps exact pre-contract backup and recovers without touching other slots',async()=>{
 const memory=new Map([[S.key(1),Z.compress(raw)],[S.key(2),C.pack(make(73))],[S.key(3),C.pack(make(74))]]),disk=new Map();
 const local={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
 const openDriver=async()=>({run:async(names,decide)=>{const a=decide(new Map(names.map(k=>[k,disk.has(k)?structuredClone(disk.get(k)):undefined])));for(const [k,v] of a.writes||[])disk.set(k,structuredClone(v));return a.result;},close(){}});
 const boot=async()=>{const v=V.create({local,idb:{},openDriver});await v.start();return v;};
 let vault=await boot();const before=[await vault.verify(1),await vault.verify(2),await vault.verify(3)];
 const signed=await vault.perform(()=>L.forCurrentSlot(vault.adapter,1).apply(before[0],{type:'staff-contract',id:candidates[1].id}));
 assert.equal(await vault.backup(1),raw);assert.equal(JSON.parse(S.portable(signed.raw)).format,'mf-r25.10.37-staff1');
 vault=await boot();assert.equal(await vault.verify(1),signed.raw);assert.equal(await vault.backup(1),raw);
 await vault.recover(1,signed.raw);assert.equal(await vault.verify(1),before[0]);assert.equal(await vault.verify(2),before[1]);assert.equal(await vault.verify(3),before[2]);
 assert.equal(await vault.backup(1),S.portable(signed.raw));
});
