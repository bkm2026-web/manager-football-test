// Exact previous release comparison. QA-only strengthened Gibraltar roster.
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const [archive,outDir='/tmp/mfw129-compat']=process.argv.slice(2);if(!archive)throw Error('Provide exact .28 archive');
const dir=mkdtempSync(join(tmpdir(),'mfw129-prev-')),out=resolve(outDir);mkdirSync(out,{recursive:true});
try{
 execFileSync('unzip',['-q',resolve(archive),'js/*','-d',dir]);
 const O=createRequire(import.meta.url)(join(dir,'js/r23-career.js'));
 const report={status:'PASS',commands:0,identicalStates:0,restores:0,seniorMatches:0,youthMatches:0,cupMatches:0,cups:[],cases:[]};
 for(const country of ['ROU','GIB']){
  const opts={country,seed:42,manager:'QA',name:country==='ROU'?'Q':'Competition Centre QA',color:'#b7ef45'};let a=C.createCurrent(opts),b=O.createCurrent(opts);
  if(country==='GIB')for(const [K,s] of [[C,a],[O,b]]){for(const p of K.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=90;s.squad.players[p.id].potential=95;}K.validate(s);}
  const same=()=>{const raw=C.pack(a);assert.equal(raw,O.pack(b));assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);report.identicalStates++;report.restores+=2;};
  const cmd=(type,params={})=>{a=C.commandCurrent(a,{type,...params});b=O.commandCurrent(b,{type,...params});report.commands++;same();};
  const save=n=>writeFileSync(join(out,n+'.json'),C.pack(a));same();
  let rounds=0;while(a.phase!=='complete'&&(country==='GIB'||rounds<2)){if(C.fixture(a))cmd('kickoff',{mode:'full'});else cmd('bye');cmd('next');rounds++;}
  for(const youth of [false,true]){const n=C.competitionLeague(a,country,1,a.tier,youth).rounds.filter(r=>r.status==='played').flatMap(r=>r.fixtures).length;report[youth?'youthMatches':'seniorMatches']+=n;}
  save(country==='ROU'?'rou-progress':'gib-league');
  if(country==='GIB'){
   while(C.worldView(a).next.length){const kind=C.worldView(a).next[0];cmd('cup-open',{kind});save('gib-'+kind+'-open');while(a.world.current.status!=='complete'){cmd(a.world.current.status==='ready'?'cup-kickoff':a.world.current.status==='live'?'cup-advance':'cup-next',{mode:'full'});}const n=a.world.current.rounds.flat().length;report.cupMatches+=n;report.cups.push({kind,matches:n});}
   cmd('season');save('gib-archive');
  }
  report.cases.push({country,rounds,season:C.seasonNumber(a),phase:a.phase});
 }
 writeFileSync(join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{rmSync(dir,{recursive:true,force:true});}
