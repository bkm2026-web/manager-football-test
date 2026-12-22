import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import L from '../js/r24-local-session.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Perf QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:version,globalCapitalVersion:1,globalEconomyVersion:1});
// STAB-01: fingerprints re-pinned after the FREE-02/03 squad, registration and keeper rules
// (verified deterministic across runs; identical with and without the STAB-01 registration fix).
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
  assert.equal(sport,'740c8880933b4a09af005a21fa156610b81010ef1677a3d7a6fe26459bbcaff7');
  assert.equal(createHash('sha256').update(raw).digest('hex'),'bcfd990db4af38aa33e09b034fcf215bab707af8d238bceb095354489be39778');
 }else{
  // Calendar 4 still plays the original single-exchange market. Restore
  // only the calendar marker in its original field order for the historic
  // calendar 5 fingerprint. No team, match or transaction is rewritten.
  assert.equal(sport,'1cbac7ab277726393092e1cd2512132e67eaceed9bd1207b7f3b3cfc65159aa4');
  assert.equal(saved.followOnFromSeason,undefined);
 }
 const prior={};
 for(const [key,value] of Object.entries(saved)){
  prior[key]=value;
  if(version===4&&key==='continentalAIFromSeason')prior.followOnFromSeason=1;
 }
 if(version===4)assert.equal(createHash('sha256').update(C.pack(prior)).digest('hex'),'c6ced215e4d8edc44aa35bfd9b137b66fbc969fcfdfe4c3c76389c1a85197436');
 const message=prior.managementBasic.inbox[0];
 assert.equal(message.id,'[1,"market","1:0",36,""]');
 assert.equal(message.dueDay,36);
 message.dueDay=15;
 message.id='[1,"market","1:0",15,""]';
 assert.equal(createHash('sha256').update(C.pack(prior)).digest('hex'),version===5?'3cb61a385df2f9deacb8cef1325e7ba43cca3e79578e4c1f15497b3e9ddf1d0a':'9e9d145f8ef606bb52884a4f7806ddef5a0ca752042fed84fd5a76b85c0dc65e');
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
