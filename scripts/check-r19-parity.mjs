import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const base=process.argv[2];if(!base)throw Error('Provide exact R18 engine.js [report.json]');
const src=[readFileSync(base,'utf8'),readFileSync(new URL('../js/engine.js',import.meta.url),'utf8')];
const hash=s=>createHash('sha256').update(s).digest('hex');
const results=[];
for(const profile of ['original','master']){
 const ctx=src.map(s=>createEngineContext(s));const run=(i,s)=>vm.runInContext(s,ctx[i],{timeout:120000});
 for(let i=0;i<2;i++)run(i,`Date.now=()=>1700000000000;startSyntheticCareer({name:'R19 QA',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});${profile==='master'?"state.masterProfile21='master';state.club.deleg241.economyMF31='balanced';":"state.masterProfile21='rc8';"}validateSave(state)`);
 assert.equal(run(0,'masterFullActive21()'),profile==='master');assert.equal(run(1,'masterFullActive21()'),profile==='master');
 const compact=ctx.map((_,i)=>run(i,'JSON.stringify(packState177(state,nationFor177(state)))'));assert.equal(hash(compact[0]),hash(compact[1]));
 // Cross-read R18->R19 and R19->R18 using actual codec and validations.
 for(let i=0;i<2;i++){ctx[i].raw=compact[1-i];run(i,'state=parseCareer177(raw);configureCountry(state.country);validateSave(state);restoreSyntheticRng(42);runStep();validateSave(state)');}
 const states=ctx.map((_,i)=>run(i,'JSON.stringify(state)'));assert.equal(hash(states[0]),hash(states[1]));
 const after=ctx.map((_,i)=>run(i,'JSON.stringify(packState177(state,nationFor177(state)))'));assert.equal(hash(after[0]),hash(after[1]));
 const row={profile,firstStep:run(1,'state.stepN'),season:run(1,'state.season'),compactBefore:hash(compact[0]),stateAfter:hash(states[0]),compactAfter:hash(after[0]),crossRead:true,exactStateParity:true};results.push(row);console.log(JSON.stringify(row));
}
if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify({seed:2917,stepSeed:42,country:'Canada',node:process.version,baselineSha256:hash(src[0]),candidateSha256:hash(src[1]),results},null,2)+'\n');
