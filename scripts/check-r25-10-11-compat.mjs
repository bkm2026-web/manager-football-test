// Actual archived runtimes; no automatic migration or write on read.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import S from '../js/r23-slots.js';
const require=createRequire(import.meta.url),dir=resolve(process.argv[2]||'/mnt/data');
const versions=['25.10.1','25.10.2','25.10.3','25.10.3.1','25.10.3.2','25.10.4','25.10.4.1','25.10.4.2','25.10.5','25.10.6','25.10.7','25.10.8','25.10.9','25.10.10'];
const opts={country:'AND',seed:42,manager:'QA',name:'FC Audit Final',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
let count=0;
for(const v of versions){const tmp=mkdtempSync(join(tmpdir(),'mfw-patch-old-'));try{
 execFileSync('unzip',['-q',join(dir,`MF-Football-World-R${v}-Repo-Complet.zip`),'js/*','-d',tmp]);const O=require(join(tmp,'js/r23-career.js')),OldZ=require(join(tmp,'js/r24-save-codec.js'));let s=O.create(opts);const go=(type,p={})=>s=O.command(s,{type,...p});
 const check=kind=>{const raw=O.pack(s),compact=OldZ.compress(raw),restored=C.unpack(raw);assert.equal(C.pack(restored),raw);assert.equal(C.pack(S.decode(compact)),raw);assert.equal(Z.expand(Z.compress(raw)),raw);count++;console.log(JSON.stringify({version:v,kind,status:'PASS',format:JSON.parse(raw).format,bytes:Buffer.byteLength(raw)}));};
 check('fresh');if(O.advancedIntegration(s).filter(x=>x.active).length<9)go('advanced-enable');check('advanced');while(!O.fixture(s)){go('bye');go('next');}go('kickoff');while(s.phase==='live')go('advance',{mode:'period'});assert.equal(s.phase,'half');check('half-time');
 // Resume with the old rules: no prepareAdvanced write in a started match.
 let n=C.unpack(O.pack(s));assert.equal(C.prepareAdvanced(n),n);while(s.phase!=='report'){go('advance',{mode:'period'});n=C.command(n,{type:'advance',mode:'period'});assert.equal(C.pack(n),O.pack(s));}check('full-time');
 if(v==='25.10.8'||v==='25.10.9'||v==='25.10.10'){let ready=O.command(s,{type:'next'});while(ready.phase==='ready'&&!O.fixture(ready)){ready=O.command(ready,{type:'bye'});ready=O.command(ready,{type:'next'});}const raw=O.pack(ready),prepared=C.prepareAdvanced(C.unpack(raw));assert.equal(prepared.matchEvolution,1);assert.equal(prepared.squad.trainingEvolution.version,1);assert.equal(prepared.academyEvolution.version,1);assert.deepEqual(prepared.finance,ready.finance);assert.deepEqual(prepared.teams,ready.teams);assert.equal(prepared.rng,ready.rng);assert.equal(C.pack(ready),raw);assert.throws(()=>O.unpack(C.pack(prepared)));assert.equal(C.prepareAdvanced(prepared),prepared);assert.equal(C.command(prepared,{type:'kickoff',mode:'live'}).match.spatialVersion,1);console.log(JSON.stringify({status:'PASS',version:v,kind:'safe migration; ledger/roster/RNG unchanged; old reader refuses new envelope'}));}
 }finally{rmSync(tmp,{recursive:true,force:true});}}
console.log(JSON.stringify({status:'PASS',states:count,archives:versions.length}));
