import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const base=process.argv[2];if(!base)throw Error('Usage: node --expose-gc scripts/benchmark-r19-codec.mjs /path/to/R18/js/engine.js [report.json]');
const candidate=new URL('../js/engine.js',import.meta.url);
const digest=s=>createHash('sha256').update(s).digest('hex');
const sources=[readFileSync(base,'utf8'),readFileSync(candidate,'utf8')];
const results=[];
for(const profile of ['original','master']){
 const ctx=sources.map(src=>{const c=createEngineContext(src);Object.assign(c,{Blob,Response,CompressionStream,DecompressionStream,atob,btoa,assert});return c;});
 const run=(i,s)=>vm.runInContext(s,ctx[i],{timeout:120000});
 // The exact fixture is shared, so the benchmark isolates codec changes.
 run(0,`Date.now=()=>1700000000000;startSyntheticCareer({name:'R19 QA',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});`);
 if(profile==='master')run(0,`state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';`);
 else run(0,`state.masterProfile21='rc8';`);
 assert.equal(run(0,'masterFullActive21()'),profile==='master');
 const raw=run(0,'JSON.stringify(state)');
 for(let i=0;i<2;i++){ctx[i].raw=raw;run(i,'state=JSON.parse(raw);configureCountry(state.country);validateSave(state)');}
 const row={profile,fixtureBytes:Buffer.byteLength(raw),fixtureSha256:digest(raw),samples:5,baseline:[],candidate:[]};
 // Alternate order across rounds to reduce warm-up/order bias. One warm-up each.
 for(let i=0;i<2;i++)run(i,'JSON.stringify(packState177(state,nationFor177(state)))');
 let compact;
 for(let j=0;j<5;j++)for(const i of (j%2?[1,0]:[0,1])){
  global.gc?.();const t=performance.now();const packed=run(i,'JSON.stringify(packState177(state,nationFor177(state)))');const packMs=performance.now()-t;
  if(compact===undefined)compact=packed;else assert.equal(digest(packed),digest(compact),'Packed bytes differ');
  ctx[i].compact=packed;const u=performance.now();const expanded=run(i,'JSON.stringify(parseCareer177(compact))');const unpackMs=performance.now()-u;
  if(i===0&&j===0)row.expandedSha256=digest(expanded);else assert.equal(digest(expanded),row.expandedSha256,'Expanded bytes differ');
  (i===0?row.baseline:row.candidate).push({packMs:+packMs.toFixed(2),unpackMs:+unpackMs.toFixed(2)});
 }
 row.compactBytes=Buffer.byteLength(compact);row.compactSha256=digest(compact);
 for(let i=0;i<2;i++){
  global.gc?.();const t=performance.now();const snap=await run(i,'snapshotBody177(state,nationFor177(state))');
  const snapshotMs=performance.now()-t;
  assert.equal(digest(snap.compact),row.compactSha256);
  ctx[i].stored=snap.packed;
  const restored=await run(i,`(async()=>JSON.stringify(parseCareer177(await rawCareer177(stored))))()`);
  assert.equal(digest(restored),row.expandedSha256);
  row[i?'candidateSnapshot':'baselineSnapshot']={ms:+snapshotMs.toFixed(2),rawBytes:snap.rawSize,compactBytes:snap.compactSize,gzipBytes:typeof snap.packed==='string'?Buffer.byteLength(snap.packed):snap.packed.size};
 }
 const median=(list,k)=>list.map(x=>x[k]).sort((a,b)=>a-b)[Math.floor(list.length/2)];
 row.medianMs={baselinePack:median(row.baseline,'packMs'),candidatePack:median(row.candidate,'packMs'),baselineUnpack:median(row.baseline,'unpackMs'),candidateUnpack:median(row.candidate,'unpackMs')};
 results.push(row);console.log(JSON.stringify({profile,medianMs:row.medianMs,exactPackedAndExpandedBytes:true}));
 }
 const report={node:process.version,seed:2917,country:'Canada',difficulty:'accesibil',baselineEngineSha256:digest(sources[0]),candidateEngineSha256:digest(sources[1]),results};
 if(process.argv[3])writeFileSync(process.argv[3],JSON.stringify(report,null,2)+'\n');
