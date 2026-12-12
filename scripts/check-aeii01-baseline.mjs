// AEII-01 only: prove that the acceptance branch has not changed the candidate runtime.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pwaAssets, readPwaRelease } from './pwa-release.mjs';
const base='3786990485dad095a5a1e379dee6ce1657613abf';
const expected='3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
git('cat-file','-e',base+'^{commit}');
assert.equal(readPwaRelease('.'),expected);
const files=[...pwaAssets,'sw.js','start2917p1.html','scripts/pwa-release.mjs'];
assert.equal(pwaAssets.length,78);
assert.equal(new Set(files).size,files.length);
for(const file of files){
  assert.equal(git('hash-object','--no-filters',file),git('rev-parse',base+':'+file),file);
}
const manifest=JSON.parse(readFileSync('manifest.webmanifest','utf8'));
assert.equal(manifest.orientation,'landscape');
assert.equal(git('diff','--name-only',base,'--','css','js','ui-patch','index.html','start.html','manifest.webmanifest','sw.js','start2917p1.html'),'');
console.log(JSON.stringify({status:'PASS',base,head:git('rev-parse','HEAD'),release:expected,immutableRuntimeFiles:files.length,cachedResources:pwaAssets.length,scope:'Byte identity only; run npm test, UI and native probes separately'},null,2));
