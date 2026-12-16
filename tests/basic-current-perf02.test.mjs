import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
function memory(raw){
 return {raw,writes:0,getItem(){return this.raw;},setItem(_,v){this.raw=v;this.writes++;}};
}
test('PERF-02 local simulation preserves authoritative commands, receipts and compact saves',()=>{
 const initial=C.pack(make());
 for(const compact of [false,true]){
  const disk=memory(null),session=L.forCurrentSlot(disk,1);
  let current=session.restore(initial,compact);
  for(let n=1;n<=2;n++){
   const before=S.decode(current.raw),action=C.simulationStep(before).action;
   const intent=K.intent(session.worldId,before.rev,'local:1:'+before.rev+':'+n,action);
   const full=K.executeCurrent(before,intent,session.context);
   const old=current.raw;
   current.state.rev=-1; // An exposed UI object must never be treated as the saved state.
   current=session.apply(old,action);
   assert.equal(S.isCompact(disk.raw),compact);
   assert.equal(S.portable(disk.raw),C.pack(full.nextState));
   assert.deepEqual(current.facts,full.facts);
   assert.equal(current.raw,disk.raw);
   const retry=session.submit(old,intent);
   assert.ok(retry.replayed);
   assert.equal(retry.raw,current.raw);
   assert.deepEqual(retry.facts,current.facts);
   assert.equal(disk.writes,n+1);
   assert.throws(()=>session.apply(old,action),/conflict/);
  }
 }
});
test('PERF-02 rejects malformed snapshots even with a recomputed checksum',()=>{
 const s=make(),raw=C.pack(s),a=C.simulationStep(s).action;
 const disk=memory(raw),l=L.forCurrentSlot(disk,1);
 s.rev=-1;
 assert.throws(()=>C.command(s,a,true,s),/state/);
 assert.throws(()=>C.commandCurrent(s,a,s),/state/);
 assert.throws(()=>C.pack(s),/state/);
 assert.throws(()=>C.openSimulation(raw).run({type:'season'}),/command/);
 const env=JSON.parse(raw);
 env.payload=JSON.stringify(s);
 let n=2166136261;
 for(let i=0;i<env.payload.length;i++)n=Math.imul(n^env.payload.charCodeAt(i),16777619);
 env.checksum=(n>>>0).toString(16).padStart(8,'0');
 disk.raw=JSON.stringify(env);
 assert.throws(()=>l.apply(disk.raw,a),/save/);
 assert.equal(disk.writes,0);
});
test('PERF-02 refuses unauthorized, stale, reused and conflicting transactions',()=>{
 const s=make(),raw=C.pack(s),a=C.simulationStep(s).action;
 const disk=memory(raw),store=S.forSlot(disk,1),step=store.prepareSimulation(raw);
 const w='local:slot:1',authority=K.legacyAuthority(w),ctx=authority.context(K.FOUNDER);
 const intent=K.intent(w,s.rev,'perf',a);
 assert.throws(()=>K.executeSimulation(step,intent,authority.publicContext()),/authority/);
 assert.throws(()=>K.executeSimulation(step,{...intent,expectedRevision:s.rev+1},ctx),/conflict/);
 assert.throws(()=>K.executeSimulation(step,{...intent,worldId:'other'},ctx),/scope/);
 assert.throws(()=>step.commit(),/conflict/);
 K.executeSimulation(step,intent,ctx);
 assert.throws(()=>step.run(a),/conflict/);
 disk.raw='other writer';
 assert.throws(()=>step.commit(),/conflict/);
 disk.raw=raw;
 assert.throws(()=>step.commit(),/conflict/);
 assert.equal(disk.writes,0);
 disk.setItem=function(){this.raw='interleaved';};
 assert.throws(()=>L.forCurrentSlot(disk,1).apply(raw,a),/readback/);
 assert.equal(disk.raw,'interleaved');
});
const historical=()=>C.unpack(readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-10.json',import.meta.url),'utf8'));
test('PERF-02 historical cup projections stay tied to their country, seed and year',()=>{
 const s=historical();
 // Exercise the historical projection without an archived draw. Results
 // recorded against the same ten-season fixture before PERF-02.
 s.worldCupBerthsFromSeason=2;
 function winners(seed){
  s.seed=seed;
  return [2,3,4,5].map(y=>C.continentalBerths(s,'ROU',y).entries.find(b=>b.source==='nationalCup')?.id);
 }
 const first=winners(99);
 assert.deepEqual(first,['ROU:3:12','ROU:1:8','ROU:3:4','ROU:1:2']);
 assert.deepEqual(winners(101),['ROU:1:7','ROU:4:10','ROU:2:11','ROU:2:7']);
 assert.deepEqual(winners(99),first);
});
test('PERF-02 sharing payday projections never skips individual account rows',()=>{
 const s=historical();
 const months=s.marketBasic.aiAccounts.months;
 for(const month of [months[1],months.at(-1)]){
  const row=month.rows[1];
  row[2]++;
  assert.throws(()=>C.validate(s));
  row[2]--;
  C.validate(s);
 }
});
