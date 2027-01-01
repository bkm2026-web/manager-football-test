import {readFileSync} from 'node:fs';
import {createEngineContext} from './engine-harness.mjs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const baseline=process.argv[2];if(!baseline)throw Error('Provide RC2 engine.js path');
const contexts=[baseline,'js/engine.js'].map(p=>createEngineContext(readFileSync(p,'utf8')));
const run=(c,s)=>vm.runInContext(s,c,{timeout:60000});
const setup=`chooseWorld2917(true);state={}; const cases=Array.from({length:60},(_,i)=>({name:'Test',manager:{formation:['4-4-2','4-3-3','5-3-2','4-5-1','3-5-2'][i%5]},sq:Array.from({length:22},(_,j)=>({id:'p'+j,pos:['P','F','F','M','A'][Math.floor(j/3)%5],ovr:40+(j*13+i*11)%55,fit:60+(j*7+i)%41,mor:30+(i*3+j*11)%71,age:17+(i+j)%20,inj:(i+j)%19===0?1:0,ban:(i+j)%23===0?1:0}))}));const codes=Object.entries(GLOBAL_EXPANSION_TARGETS).flatMap(([code,max])=>Array.from({length:max},(_,i)=>[code,i+1]));`;
for(const c of contexts)run(c,setup);
const equality=`JSON.stringify({plans:cases.map(s1Plan),factors:codes.map(x=>c1ScheduleFactor(...x))})`;
assert.equal(run(contexts[0],equality),run(contexts[1],equality));
const checks=`(()=>{const a=c1ScheduleFactor('ENG',3);state.mfWorld05={rules:{'ENG:3':{legs:4,count:22}}};const b=c1ScheduleFactor('ENG',3);delete state.mfWorld05;return JSON.stringify([a,b,c1ScheduleFactor('ENG',3)]);})()`;
assert.equal(run(contexts[0],checks),run(contexts[1],checks));
const workloads={schedule:'for(let i=0;i<1000;i++)for(const x of codes)c1ScheduleFactor(...x)',lineup:'for(let i=0;i<100;i++)for(const x of cases)s1Plan(x)'};
const report={node:process.version,exactEquality:true,customRuleEquality:true,syntheticSquads:60,workloads:{}};
for(const [name,work] of Object.entries(workloads)){for(const c of contexts)run(c,work);const times=[[],[]];for(let i=0;i<3;i++)for(const j of [i%2,1-i%2]){const start=performance.now();run(contexts[j],work);times[j].push(performance.now()-start);}const median=a=>a.slice().sort((x,y)=>x-y)[1];report.workloads[name]={baselineMs:times[0],candidateMs:times[1],baselineMedianMs:median(times[0]),candidateMedianMs:median(times[1]),speedup:median(times[0])/median(times[1])};}
console.log(JSON.stringify(report,null,2));
