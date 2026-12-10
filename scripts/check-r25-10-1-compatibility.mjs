// Read fixtures created by each historical archive's actual runtime. No migration or writes.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const require=createRequire(import.meta.url),dir=resolve(process.argv[2]||'..');
const opts={country:'AND',seed:42,manager:'QA',name:'FC Integration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
let count=0;
for(let v=1;v<=10;v++){
 const tmp=mkdtempSync(join(tmpdir(),'mfw-old-'));
 try{
  const zip=join(dir,`MF-Football-World-R25.${v}-Repo-Complet.zip`);execFileSync('unzip',['-q',zip,'js/*','-d',tmp]);
  const O=require(join(tmp,'js/r23-career.js')),M=require(join(tmp,'js/r23-match.js')),Q=require(join(tmp,'js/r24-squad.js')),OldZ=require(join(tmp,'js/r24-save-codec.js'));
  let s=O.create(opts);const go=(type,p={})=>s=O.command(s,{type,...p});
  const check=(kind)=>{const raw=O.pack(s),compact=OldZ.compress(raw),restored=C.unpack(raw);C.validate(restored);assert.equal(C.pack(restored),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);count++;console.log(JSON.stringify({version:`R25.${v}`,kind,status:'PASS',bytes:Buffer.byteLength(raw)}));};
  check('unified-baseline');const p=O.user(s).players.find(p=>p.role!=='GK');go('player-training',{id:p.id,focus:'skill-'+Q.development(s,p).aptitude});
  if(v>=2)go('academy-start');if(v>=3)go('team-intensity',{intensity:'normal'});if(v>=4)go('plan',{plan:{...s.tactics,...M.advancedDefaults}});if(v>=5)go('match-engine-enable');if(v>=6)go('market-advanced-enable');if(v>=7)go('scout-enable');if(v>=8)go('world-enable');if(v>=9)go('club-advanced-enable');
  assert.equal(JSON.parse(O.pack(s)).format,`mf-r25.${Math.min(v,9)}`);check('cumulative-advanced');
  while(!O.fixture(s)){go('bye');go('next');}go('kickoff');while(s.phase==='live')go('advance',{mode:'period'});assert.equal(s.phase,'half');check('half-time');
 }finally{rmSync(tmp,{recursive:true,force:true});}
}
console.log(JSON.stringify({status:'PASS',states:count,archives:10}));
