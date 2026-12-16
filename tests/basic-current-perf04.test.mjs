import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';

test('PERF-04 a warm batch rejects a changed state even with a valid checksum and matching revision',()=>{
 const batch={};
 const start=C.createCurrent({country:'ROU',manager:'QA',name:'QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 const first=C.openSimulation(C.pack(start),batch).run(C.simulationStep(start).action);
 const env=JSON.parse(first.text);
 const broken=JSON.parse(env.payload);
 broken.teams=[];
 env.payload=JSON.stringify(broken);
 let n=2166136261;
 for(let i=0;i<env.payload.length;i++)n=Math.imul(n^env.payload.charCodeAt(i),16777619);
 env.checksum=(n>>>0).toString(16).padStart(8,'0');
 assert.throws(()=>C.openSimulation(JSON.stringify(env),batch));
 const action=C.simulationStep(first.next).action;
 const next=C.openSimulation(first.text,batch).run(action);
 assert.equal(next.text,C.pack(C.commandCurrent(first.next,action)));
});
