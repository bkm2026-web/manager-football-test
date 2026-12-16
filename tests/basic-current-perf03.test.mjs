import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
const fresh=seed=>C.createCurrent({country:'ROU',manager:'QA',name:'QA',seed,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
function memory(){
 let raw=null;
 return L.forCurrentSlot({getItem:()=>raw,setItem:(k,v)=>{raw=v;}},1);
}
test('PERF-03 consecutive steps use independent snapshots in standard and compact slots',()=>{
 for(const compact of [false,true]){
  const batch={},slot=memory();
  let s=fresh(42),current=slot.restore(C.pack(s),compact);
  for(let i=0;i<4;i++){
   const action=C.simulationStep(s).action;
   s=C.commandCurrent(s,action);
   current=slot.apply(current.raw,action,batch);
   assert.equal(S.isCompact(current.raw),compact);
   assert.equal(S.portable(current.raw),C.pack(s));
   current.state.teams[0].name='changed outside the engine';
   current.state.rev=-1;
  }
  assert.equal(C.pack(slot.read().state),C.pack(s));
 }
});
test('PERF-03 equal revisions never substitute for exact bytes or a valid checksum',()=>{
 const batch={},one=fresh(42),two=fresh(43);
 const kickoff=C.simulationStep(one).action;
 const a=C.openSimulation(C.pack(one),batch).run(kickoff);
 const b=C.commandCurrent(two,C.simulationStep(two).action);
 assert.equal(a.next.rev,b.rev);
 const action=C.simulationStep(b).action;
 const changed=C.openSimulation(C.pack(b),batch).run(action);
 assert.equal(changed.text,C.pack(C.commandCurrent(b,action)));
 const broken=JSON.parse(changed.text);
 broken.checksum='invalid';
 assert.throws(()=>C.openSimulation(JSON.stringify(broken),batch),/save/);
});
test('PERF-03 archived and current state cannot alias across a step',()=>{
 const batch={},s=C.unpack(readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-10.json',import.meta.url),'utf8'));
 const first=C.openSimulation(C.pack(s),batch).run(C.simulationStep(s).action);
 const second=C.openSimulation(first.text,batch).run(C.simulationStep(first.next).action);
 second.before.world.history.push({});
 first.next.teams.length=0;
 assert.equal(C.pack(second.next),second.text);
});
