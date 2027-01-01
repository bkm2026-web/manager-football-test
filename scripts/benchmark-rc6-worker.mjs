import {readFileSync} from 'node:fs';
import {createEngineContext} from './engine-harness.mjs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
const baseline=process.argv[2];if(!baseline)throw Error('Provide baseline engine.js');
const count=Number(process.argv[3]||1);assert.ok([1,5,10].includes(count));
const sources=[baseline,'js/engine.js'].map(x=>readFileSync(x,'utf8'));
const baselineStore=readFileSync(process.argv[4]||'js/mf-store.js','utf8');
const challenges=readFileSync('js/mf-challenges.js','utf8'),store=readFileSync('js/mf-store.js','utf8');
const mods=vm.createContext({});vm.runInContext(challenges,mods);vm.runInContext(store,mods);
const fixture=createEngineContext(sources[0]);vm.runInContext(challenges,fixture);
const job=vm.runInContext(`Date.now=()=>1700000000000;startSyntheticCareer({name:'FC Test',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});const d=delegation241();d.dynamic26=true;for(const k of Object.keys(d.modes))d.modes[k]='auto';d.economyMF31='balanced';validateSave(state);({data:{raw:JSON.stringify(state),uid:uidCounter,plan:{type:'long',count:${count},rollover:true,skipManual:false}}})`,fixture,{timeout:30000});
const report=[];
for(const [i,src] of sources.entries()){
 const c=vm.createContext({});vm.runInContext(challenges,c);vm.runInContext(i===0?baselineStore:store,c);
 const prefix=c.MFChallenges.workerSource(),suffix=c.MFStudio.workerSource();
 const code=`const window={addEventListener(){}};const document={addEventListener(){}};const localStorage={getItem(){return null},setItem(){},removeItem(){}};\n${prefix}${src}\nrender=()=>{};noSave=true;\n${suffix}\nconst originalRandom=Math.random;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};try{self.onmessage(job);validateSave(state);}finally{Math.random=originalRandom;}`;
 const fn=new Function('self','job',code);let result=null,progress=0;
 const self={postMessage(v){if(v.progress!==undefined)progress++;else result=v;}};
 const start=performance.now();fn(self,{data:{...job.data,plan:{...job.data.plan,turbo:i===1}}});const ms=performance.now()-start;
 assert.ok(result&&!result.error,result?.error||'No worker result');
 report.push({ms,steps:result.steps,completed:result.completed,reason:result.reason,hash:createHash('sha256').update(result.raw).digest('hex'),progressMessages:progress});
}
assert.equal(report[0].hash,report[1].hash);assert.equal(report[0].completed,count,JSON.stringify(report));
console.log(JSON.stringify({country:'Canada',seed:2917,profile:'balanced',requestedSeasons:count,baseline:report[0],candidate:report[1],exactStateEquality:true,speedup:report[0].ms/report[1].ms},null,2));
