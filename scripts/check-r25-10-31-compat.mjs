// Exact previous archive. All pre-existing matches keep their original rules.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const [archive,outDir='/tmp/mfw131-compat']=process.argv.slice(2);if(!archive)throw Error('Provide exact .30 archive');
const dir=mkdtempSync(join(tmpdir(),'mfw131-prev-')),out=resolve(outDir);mkdirSync(out,{recursive:true});
try{
 execFileSync('unzip',['-q',resolve(archive),'js/*','-d',dir]);
 const O=createRequire(import.meta.url)(join(dir,'js/r23-career.js'));
 const report={status:'PASS',commands:0,identicalStates:0,restores:0,legacyContinuedMatches:0,oldReaderRejects:0,adoptions:0,cases:[]};
 for(const country of ['AND','ROU']){
  const opts={country,seed:country==='AND'?42:73,manager:'QA',name:'Governance QA',color:'#15803d'};let b=O.createCurrent(opts),a=C.unpack(O.pack(b));
  const same=()=>{const raw=C.pack(a);assert.equal(raw,O.pack(b));assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);report.identicalStates++;report.restores+=2;};
  const cmd=(type,params={})=>{a=C.commandCurrent(a,{type,...params});b=O.commandCurrent(b,{type,...params});report.commands++;same();};
  same();let rounds=0;while(a.phase!=='complete'){if(C.fixture(a)){if(rounds===0){cmd('kickoff',{mode:'live'});while(a.phase!=='report')cmd('advance',{mode:'live'});report.legacyContinuedMatches++;}else cmd('kickoff',{mode:'full'});}else cmd('bye');cmd('next');rounds++;}
  cmd('cup-open',{kind:'national'});cmd('cup-kickoff',{mode:'live'});while(a.world.current.status==='live')cmd('cup-advance',{mode:'live'});report.legacyContinuedMatches++;cmd('cup-next');while(a.world.current.status!=='complete')cmd(a.world.current.status==='ready'?'cup-kickoff':a.world.current.status==='live'?'cup-advance':'cup-next',{mode:'full'});
  while(O.worldNavigation(b).next.length){const kind=O.worldNavigation(b).next[0];cmd('cup-open',{kind});while(b.world.current.status!=='complete')cmd(b.world.current.status==='ready'?'cup-kickoff':b.world.current.status==='live'?'cup-advance':'cup-next',{mode:'full'});}
  a=C.commandCurrent(a,{type:'season'});b=O.commandCurrent(b,{type:'season'});assert.equal(a.continentalGovernanceFromSeason,2);assert.throws(()=>O.unpack(C.pack(a)),/save/);report.oldReaderRejects++;report.adoptions++;const {continentalGovernanceFromSeason,...rest}=a;assert.deepEqual(rest,b);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(a))))),C.pack(a));
  report.cases.push({country,rounds,season:C.seasonNumber(a),phase:a.phase});
 }
 writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{rmSync(dir,{recursive:true,force:true});}
