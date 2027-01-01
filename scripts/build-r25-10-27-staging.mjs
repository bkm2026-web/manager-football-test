// Build a local staging directory; never deploy, overwrite or copy CNAME/QA saves.
import assert from 'node:assert/strict';
import {resolve,dirname,join,relative} from 'node:path';
import {existsSync,mkdirSync,readFileSync,copyFileSync,constants} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets,readPwaRelease,buildPwaWorkerBlock} from './pwa-release.mjs';
const root=resolve(process.argv[2]||'.');assert.ok(process.argv[3],'Usage: node scripts/build-r25-10-27-staging.mjs ROOT NEW_DIRECTORY');const out=resolve(process.argv[3]);assert.ok(!existsSync(out),'Destination must not exist');assert.ok(relative(root,out).startsWith('..'),'Use a separate directory outside the repository');
assert.ok(readFileSync(join(root,'sw.js'),'utf8').includes(buildPwaWorkerBlock(root)),'Stale PWA hashes');
const inventory=[...pwaAssets,'sw.js','start2917p1.html','fonts/Barlow/OFL.txt','fonts/BigShoulders/OFL.txt'];assert.equal(new Set(inventory).size,inventory.length);
const hash=b=>createHash('sha256').update(b).digest('hex');mkdirSync(out,{recursive:true});let bytes=0;const files={};for(const f of inventory){assert.ok(!f.includes('..')&&!f.startsWith('/'));const input=join(root,f),dest=join(out,f);mkdirSync(dirname(dest),{recursive:true});copyFileSync(input,dest,constants.COPYFILE_EXCL);const source=readFileSync(input),target=readFileSync(dest);assert.deepEqual(target,source);bytes+=source.length;files[f]=hash(source);}assert.ok(!existsSync(join(out,'CNAME'))&&!existsSync(join(out,'docs'))&&!existsSync(join(out,'tests')));console.log(JSON.stringify({status:'PASS',release:readPwaRelease(root),files:Object.keys(files).length,bytes,sha256:files,limits:'Local allowlist copy only; HTTPS serving, origin and real PWA remain untested'},null,2));
