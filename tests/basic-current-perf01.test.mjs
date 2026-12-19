import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import L from '../js/r24-local-session.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Perf QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:version,globalCapitalVersion:1,globalEconomyVersion:1});
for(const version of [4,5])test('PERF-01 deterministic results and saves over 10 Romanian rounds, calendar '+version,()=>{
 let raw=null,writes=0;
 const slot=L.forCurrentSlot({getItem:()=>raw,setItem:(k,v)=>{writes++;raw=v;}},1);
 let current=slot.commit(null,make(version)),count=0;
 while(count<10&&writes<65){
  const step=C.simulationStep(current.state);
  assert.ok(step.action);
  current=slot.apply(current.raw,step.action);
  count+=step.count;
 }
 assert.equal(count,10);
 assert.equal(writes,20); // initial write plus 10 rounds and 9 acknowledgements
 assert.equal(current.raw,raw);
 const sport=createHash('sha256').update(JSON.stringify([current.state.results,current.state.match])).digest('hex');
 const saved=C.unpack(raw);
 assert.equal(C.pack(saved),raw);
 assert.deepEqual(saved.rosterBasic.aiDeals.map(d=>d.round),version===5?[1,2,3,4,5]:[1]);
 if(version===5){
  // MGMT-27 changes the round-five AI export. Keep the independent
  // sporting fingerprint unchanged and pin the new transfer and save.
  const fifth=saved.rosterBasic.aiDeals[4];
  assert.deepEqual([fifth.buyer,fifth.seller,fifth.in.id],['NIR:2:11','ROU:4:2','ROU:4:2:p6']);
  assert.equal(sport,'090a08f0f2cddd15d7b077c740490a94f8f45576747e5360c76166bf5b1f7648');
  assert.equal(createHash('sha256').update(raw).digest('hex'),'a1676c2e6c202c3d1f13ccf7d4a89efc048c79150d4430a20a7c2cd52cf3f93f');
 }else{
  // Calendar 4 still plays the original single-exchange market. Restore
  // only the calendar marker in its original field order for the historic
  // calendar 5 fingerprint. No team, match or transaction is rewritten.
  assert.equal(sport,'79b399fd57056b683c0ee0ad1172ab33018fa5a3bfb39dfd3d598f8d8f68a9f5');
  assert.equal(saved.followOnFromSeason,undefined);
 }
 const prior={};
 for(const [key,value] of Object.entries(saved)){
  prior[key]=value;
  if(version===4&&key==='continentalAIFromSeason')prior.followOnFromSeason=1;
 }
 if(version===4)assert.equal(createHash('sha256').update(C.pack(prior)).digest('hex'),'9fdfd6c31a094b4e3c9f52d7e02c5ac907b8c9e5c735f97e0e33e5d8e92c4796');
 const message=prior.managementBasic.inbox[0];
 assert.equal(message.id,'[1,"market","1:0",36,""]');
 assert.equal(message.dueDay,36);
 message.dueDay=15;
 message.id='[1,"market","1:0",15,""]';
 assert.equal(createHash('sha256').update(C.pack(prior)).digest('hex'),version===5?'0daf4072dea19a70d4d3886525f557e9234a2866ba22500fa7225c32febad5cd':'fbd082b8c374f70bbea259d1649f7708d01d5c01b6e4a5cb9f31bee24e0e2615');
});
test('PERF-01 completed replay checks changed events even after a successful validation',()=>{
 const s=make(),m=C.commandCurrent(s,C.simulationStep(s).action).match;
 const saved=structuredClone(m),minutes=M.validateBasic(m);
 const result=M.validateBasic(structuredClone(m));
 assert.deepEqual(result,minutes);
 result[0]=-1;
 const step=m.events.find(e=>e.pitch?.steps.length).pitch.steps[0];
 step.to[0]++;
 assert.throws(()=>M.validateBasic(m),/state/);
 assert.deepEqual(M.validateBasic(saved),minutes);
 const altered=structuredClone(saved);
 altered.home.players[0].energy--;
 assert.throws(()=>M.validateBasic(altered),/state/);
});
