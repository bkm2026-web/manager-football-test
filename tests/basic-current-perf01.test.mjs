import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import L from '../js/r24-local-session.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Perf QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
test('PERF-01 keeps pre-optimization results and deterministic ECON-02 saves over 10 Romanian rounds',()=>{
 let raw=null,writes=0;
 const slot=L.forCurrentSlot({getItem:()=>raw,setItem:(k,v)=>{writes++;raw=v;}},1);
 let current=slot.commit(null,make()),count=0;
 while(count<10&&writes<65){
  const step=C.simulationStep(current.state);
  assert.ok(step.action);
  current=slot.apply(current.raw,step.action);
  count+=step.count;
 }
 assert.equal(count,10);
 assert.equal(writes,20); // initial write plus 10 rounds and 9 acknowledgements
 assert.equal(current.raw,raw);
 // Sporting digest from the pre-ECON career. Gate income and the envelope now differ.
 assert.equal(createHash('sha256').update(JSON.stringify([current.state.results,current.state.match])).digest('hex'),'79b399fd57056b683c0ee0ad1172ab33018fa5a3bfb39dfd3d598f8d8f68a9f5');
 assert.equal(createHash('sha256').update(raw).digest('hex'),'fbd082b8c374f70bbea259d1649f7708d01d5c01b6e4a5cb9f31bee24e0e2615');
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
