// Actual previous-release runtime, not a reconstruction using current code.
// Usage: node scripts/check-r25-10-4-compat.mjs /path/to/previous/extracted/repo [snapshot ...]
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),[base,...snapshots]=process.argv.slice(2);assert.ok(base);const O=require(join(resolve(base),'js/r23-career.js')),OldZ=require(join(resolve(base),'js/r24-save-codec.js'));
let s=O.create({country:'ROU',seed:42,manager:'QA',name:'FC Audit IV',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});
const restore=old=>{const raw=O.pack(old);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(OldZ.compress(raw)))),raw);return C.unpack(raw);};
restore(s);while(!O.fixture(s)){s=O.command(s,{type:'bye'});s=O.command(s,{type:'next'});}s=O.command(s,{type:'kickoff'});let n=restore(s),steps=0;
while(s.phase!=='report'){assert.equal(C.prepareAdvanced(n),n);const action={type:'advance',mode:'period'};s=O.command(s,action);n=C.command(n,action);assert.equal(C.pack(n),O.pack(s));restore(s);steps++;}
assert.equal(C.prepareAdvanced(n),n);s=O.command(s,{type:'next'});n=C.command(n,{type:'next'});assert.equal(C.pack(n),O.pack(s));const updated=C.prepareAdvanced(n);assert.equal(updated.finance.balance,s.finance.balance);assert.deepEqual(updated.finance.entries,s.finance.entries);assert.deepEqual(updated.results,s.results);assert.throws(()=>O.unpack(C.pack(updated)),/save/);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(updated))))),C.pack(updated));
console.log(JSON.stringify({status:'PASS',check:'actual R25.10.3.2 match resume and safe future-only migration',steps:steps+1,oldReaderRejectsNew:true}));
for(const file of snapshots){const raw=readFileSync(file,'utf8'),s=C.unpack(raw);assert.equal(C.pack(s),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);console.log(JSON.stringify({status:'PASS',check:'snapshot round trip',file,season:C.seasonNumber(s),bytes:Buffer.byteLength(raw)}));}
