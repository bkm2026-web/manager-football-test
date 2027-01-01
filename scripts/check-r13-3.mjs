import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const source=readFileSync(process.argv[2]||new URL('../js/engine.js',import.meta.url),'utf8');
const c=createEngineContext(source);
Object.assign(c,{Blob,Response,CompressionStream,DecompressionStream,atob,btoa});
const run=s=>vm.runInContext(s,c,{timeout:180000});
run(`startSyntheticCareer({name:RO_DRAFT_2917[0][0][0],country:'România',difficulty:'accesibil',seed:2917});state.qaUnicode='Știința 🏆 日本語';validateSave(state);`);
const hash=b=>createHash('sha256').update(b).digest('hex');
const results=[];
for(let i=0;i<3;i++){
  global.gc?.();
  const a=await run('snapshot177(state)');
  const bytes=Buffer.from(await a.packed.arrayBuffer());
  assert.equal(gunzipSync(bytes).toString('utf8'),a.compact);
  assert.equal(a.compactSize,Buffer.byteLength(a.compact));
  assert.equal(a.rawSize,run('new Blob([JSON.stringify(state)]).size'));
  results.push({ms:a.ms,rawSize:a.rawSize,compactSize:a.compactSize,packedSize:bytes.length,compactHash:hash(a.compact),gzipHash:hash(bytes)});
}
c.CompressionStream=undefined;
const fallback=await run('snapshot177(state)');
assert.equal(fallback.packed,fallback.compact);
assert.equal(hash(fallback.compact),results[0].compactHash);
assert.equal(run('parseCareer177(JSON.stringify(packState177(state,nationFor177(state)))).qaUnicode'),'Știința 🏆 日本語');
console.log(JSON.stringify({node:process.version,seed:2917,results,fallback:'PASS',roundtrip:'PASS',peakRssKiB:process.resourceUsage().maxRSS},null,2));
