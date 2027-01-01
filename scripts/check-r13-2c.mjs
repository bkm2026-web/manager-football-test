import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {createEngineContext} from './engine-harness.mjs';
const original=readFileSync(process.argv[2],'utf8');
const candidate=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const extract=s=>s.split('\n').find(l=>l.startsWith('function validateSave(s)'));
const c=createEngineContext(candidate);
vm.runInContext(extract(original).replace('function validateSave(','function baselineValidate('),c);
const run=s=>vm.runInContext(s,c,{timeout:180000});
run(`startSyntheticCareer({name:RO_DRAFT_2917[0][0][0],country:'România',difficulty:'accesibil',seed:2917});`);
const cases=run(`(()=>{const fixtures=[['null',null],['NaN',NaN],['Infinity',Infinity],['long text','x'.repeat(1000001)],['__proto__',JSON.parse('{"__proto__":1}')],['prototype',{prototype:1}],['constructor',{constructor:1}],['array key',Object.assign([],{constructor:1})],['sparse array',Array(3)],['nested valid',{a:[{b:42},null]}]];return fixtures.map(([name,value])=>{state.qaProbe=value;const result=f=>{try{f(state);return 'PASS'}catch(e){return e.message}};const before=result(baselineValidate),after=result(validateSave);delete state.qaProbe;return {name,before,after,equal:before===after}})})()`);
if(cases.some(x=>!x.equal))throw Error('Validator mismatch');
const timings={before:[],after:[]};
for(let i=0;i<6;i++)for(const key of i%2?['after','before']:['before','after']){const t=performance.now();run(key==='before'?'baselineValidate(state)':'validateSave(state)');timings[key].push(performance.now()-t)}
const median=a=>{const s=[...a].sort((a,b)=>a-b);return (s[2]+s[3])/2};
console.log(JSON.stringify({node:process.version,seed:2917,cases,timings,medianMs:{before:median(timings.before),after:median(timings.after)}},null,2));
