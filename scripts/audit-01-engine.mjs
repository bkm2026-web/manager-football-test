// AUD-01. Use generated gzip exports, never the active browser store.
// Replay exactly one engine command from the same state on each pass.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {C,nextAction} from './bal-lib.mjs';
import Codec from '../js/r24-save-codec.js';

const files=process.argv.slice(2);
assert.ok(files.length,'node scripts/audit-01-engine.mjs QA.json.gz ...');
for(const file of files){
 const bytes=readFileSync(file);
 const raw=gunzipSync(bytes).toString('utf8');
 const times={};
 function measure(label,fn){
  const t=performance.now();
  const result=fn();
  (times[label]??=[]).push(Math.round(performance.now()-t));
  return result;
 }
 let expected,season,action,compact;
 for(let trial=0;trial<3;trial++){
  const state=measure('unpack',()=>C.unpack(raw));
  season=C.seasonNumber(state);
  assert.ok(measure('pack',()=>C.pack(state))===raw,'Round trip changed');
  compact=measure('compress',()=>Codec.compress(raw));
  assert.ok(measure('expand',()=>Codec.expand(compact))===raw,'Compression changed bytes');
  action=nextAction(state);
  const next=measure('step',()=>C.commandCurrent(state,action));
  const result=C.pack(next);
  assert.ok(result!==raw&&(!trial||result===expected),'Replay mismatch');
  expected=result;
 }
 const median=Object.fromEntries(Object.entries(times).map(([k,a])=>[k,a.toSorted((x,y)=>x-y)[1]]));
 console.log(JSON.stringify({season,action:action.type,raw:Buffer.byteLength(raw),compact:Buffer.byteLength(compact),gzip:bytes.length,median}));
}
