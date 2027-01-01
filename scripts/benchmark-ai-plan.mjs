import {readFileSync} from 'node:fs';
import {createEngineContext} from './engine-harness.mjs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const baseline=process.argv[2];if(!baseline)throw Error('Provide baseline engine.js path');
const sources=[baseline,'js/engine.js'];
const contexts=sources.map(p=>createEngineContext(readFileSync(p,'utf8')));
const setup=`startSyntheticCareer({name:WORLD_DRAFT_2917.find(x=>x[1]==='ENG')[4][0],country:WORLD_DRAFT_2917.find(x=>x[1]==='ENG')[0],difficulty:'accesibil',seed:2917}); const sample=state.foreign.slice(0,200); for(const t of sample)for(let i=0;i<t.sq.length;i++){const p=t.sq[i];p.fit=60+i%41;p.mor=35+i%60;p.inj=i%17===0?1:0;}`;
for(const c of contexts)vm.runInContext(setup,c);
const plans=contexts.map(c=>vm.runInContext('JSON.stringify(sample.map(s1Plan))',c));assert.equal(plans[0],plans[1]);
const workload='for(let i=0;i<30;i++)for(const t of sample)s1Plan(t);';
for(const c of contexts)vm.runInContext(workload,c);
const timings=[[],[]];for(let i=0;i<5;i++)for(const j of [i%2,1-i%2]){const start=performance.now();vm.runInContext(workload,contexts[j]);timings[j].push(performance.now()-start);}
const med=a=>a.slice().sort((x,y)=>x-y)[2];console.log(JSON.stringify({seed:2917,clubs:200,plansPerSample:6000,samples:5,exactPlanEquality:true,node:process.version,baselineMs:timings[0],candidateMs:timings[1],baselineMedianMs:med(timings[0]),candidateMedianMs:med(timings[1])},null,2));
