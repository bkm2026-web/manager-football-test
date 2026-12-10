// Actual original runtime from the supplied archive; compare in-progress league/cup rounds byte for byte.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),tmp=mkdtempSync(join(tmpdir(),'mfw-old-'));
try{
 execFileSync('unzip',['-q',resolve(process.argv[2]||'../MF-Football-World-R25.10.1-Repo-Complet.zip'),'js/*','-d',tmp]);
 const O=require(join(tmp,'js/r23-career.js'));
 const opts={country:'AND',seed:42,manager:'QA',name:'FC Audit II',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
 let s=O.command(O.create(opts),{type:'advanced-enable'});let checked=0;
 const go=(type,p={})=>s=O.command(s,{type,...p});
 const check=(kind,phase)=>{const raw=O.pack(s),n=C.unpack(Z.expand(Z.compress(raw)));assert.equal(C.pack(n),raw);assert.equal((n.match||n.world.current.match).calibration,undefined);let a=n,b=s;const live=()=>kind==='league'?['live','half'].includes(b.phase):b.world.current.status==='live';let steps=0;while(live()){const command={type:kind==='league'?'advance':'cup-advance',mode:'step'};b=O.command(b,command);a=C.command(a,command);assert.equal(C.pack(a),O.pack(b));steps++;checked++;}console.log(JSON.stringify({kind,phase,steps,status:'PASS',bytes:Buffer.byteLength(C.pack(a))}));};
 while(!O.fixture(s)){go('bye');go('next');}go('kickoff');check('league',15);go('advance',{mode:'period'});check('league',45);go('advance',{mode:'period'});go('next');
 while(s.phase!=='complete'){if(O.fixture(s)){go('start');go('advance',{mode:'period'});}else go('bye');go('next');}
 go('cup-open',{kind:O.worldView(s).next[0]});go('cup-kickoff');check('cup',15);go('cup-advance',{mode:'period'});check('cup',45);go('cup-advance',{mode:'period'});go('cup-next');
 const ready=O.command(O.create(opts),{type:'advanced-enable'});let n=C.unpack(O.pack(ready));while(!C.fixture(n)){n=C.command(n,{type:'bye'});n=C.command(n,{type:'next'});}n=C.command(n,{type:'kickoff'});assert.equal(n.match.calibration,1);const raw=C.pack(n);assert.equal(JSON.parse(raw).format,'mf-r25.10.2');assert.throws(()=>O.unpack(raw),/save/);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);
 console.log(JSON.stringify({status:'PASS',identicalCommands:checked,newEnvelope:'mf-r25.10.2',oldReaderRefuses:true}));
}finally{rmSync(tmp,{recursive:true,force:true});}
