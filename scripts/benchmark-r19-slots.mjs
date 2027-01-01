import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const base=process.argv[2];if(!base)throw Error('Pass exact R18 engine.js and optional output path');
const source=[readFileSync(base,'utf8'),readFileSync(new URL('../js/engine.js',import.meta.url),'utf8')];
const hash=s=>createHash('sha256').update(s).digest('hex');
const make=src=>{const c=createEngineContext(src);Object.assign(c,{Blob,Response,CompressionStream,DecompressionStream,atob,btoa,assert});return c;};
const run=(c,s)=>vm.runInContext(s,c,{timeout:120000});
const fixture=make(source[0]);run(fixture,"Date.now=()=>1700000000000;startSyntheticCareer({name:'R19 Slot QA',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});validateSave(state)");
const compact=run(fixture,'JSON.stringify(packState177(state,nationFor177(state)))');
const result=[];
for(const count of [1,3,6]){
 const rows=[];
 for(let i=0;i<2;i++){
  global.gc?.();const c=make(source[i]);Object.assign(c,{compact,count});run(c,'for(let n=1;n<=count;n++)localStorage.setItem(slotKey(n),compact);');
  const started=performance.now();await run(c,`(async()=>{const careers=await Promise.all(CAREER_SLOTS_MON03.map(n=>loadDurableSlot176(n,null,n===1)));state=prepareLoadedCareer176(careers[0]);validateSave(state);assert.equal(saveFailures176.size,0);assert.equal(CAREER_SLOTS_MON03.filter(n=>!!slotInfo(n)).length,count)})()`);const boot=performance.now()-started;
  const mark=performance.now();run(c,'for(let j=0;j<20;j++)for(const n of CAREER_SLOTS_MON03)slotInfo(n)');const summaries=performance.now()-mark;
  const fingerprint=hash(run(c,'JSON.stringify(state)'));rows.push({source:i===0?'R18':'R19',ms:+boot.toFixed(2),summary20Ms:+summaries.toFixed(2),fingerprint});
 }
 assert.equal(rows[0].fingerprint,rows[1].fingerprint);result.push({slots:count,rows});console.log(JSON.stringify({slots:count,rows}));
}
const report={node:process.version,fixture:'Identical compact synthetic Canadian career cloned across occupied slots; in-memory localStorage, no IndexedDB or phone',samplesPerCase:1,compactBytes:Buffer.byteLength(compact),baselineEngineSha256:hash(source[0]),candidateEngineSha256:hash(source[1]),result};if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
