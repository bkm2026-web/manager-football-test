import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const archive=resolve(process.argv[2]||'/mnt/data/MF-Football-World-R25.10.24-Repo-Complet.zip'),tmp=mkdtempSync(join(tmpdir(),'mfw125-compat-'));
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Single Engine Migration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const go=(E,s,type,p={})=>E.command(s,{type,...p}),now=(s,type,p={})=>C.commandCurrent(s,{type,...p});
const flags=[{}, {matchRealism:1}, {matchRealism:1,chanceQuality:1}, {matchRealism:1,progression:1},{matchRealism:1,progression:1,teamShape:1},{matchRealism:1,progression:1,teamShape:1,keeperSupport:1},{matchRealism:1,chanceQuality:1,progression:1,teamShape:1,keeperSupport:1}];
let restores=0,continuations=0,adoptions=0,cupContinuations=0,retired=0;const cases=[];
const omit=(s,keys)=>Object.fromEntries(Object.entries(s).filter(([k])=>!keys.includes(k)));
const fields=['matchRealismVersion','chanceQualityVersion','progressionVersion','teamShapeVersion','keeperSupportVersion','unifiedMatchVersion'];
try{
 execFileSync('unzip',['-q',archive,'js/*','-d',tmp]);const require=createRequire(import.meta.url),O=require(join(tmp,'js/r23-career.js')),OZ=require(join(tmp,'js/r24-save-codec.js'));
 function probe(s,label){const raw=O.pack(s),n=C.unpack(raw);assert.equal(C.pack(n),raw);assert.equal(C.pack(C.unpack(Z.expand(OZ.compress(raw)))),raw);restores+=2;cases.push({country:s.country,label,format:JSON.parse(raw).format});return n;}
 function adopted(before,after){for(const k of fields)assert.equal(after[k],1);assert.equal(JSON.parse(C.pack(after)).format,'mf-r25.10.25');assert.throws(()=>O.unpack(C.pack(after)),/save/);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(after))))),C.pack(after));assert.deepEqual(omit(before,[...fields,'rev']),omit(after,[...fields,'rev']));assert.equal(C.prepareCurrent(after),after);adoptions++;}
 for(const country of ['AND','ROU']){
  let opening=O.create({...opts,country});while(!O.fixture(opening))opening=go(O,go(O,opening,'bye'),'next');const n=probe(opening,'opening-ready');adopted(n,C.prepareCurrent(n));
  for(const [i,p] of flags.entries()){
   let a=go(O,opening,'kickoff',{mode:'live',assistantMode:'auto',...p}),b=probe(a,'league-live-'+i);assert.equal(C.prepareCurrent(b),b);
   while(a.phase!=='report'){a=go(O,a,'advance',{mode:'live'});b=now(b,'advance',{mode:'live'});assert.equal(C.pack(b),O.pack(a));if(a.phase==='half')probe(a,'league-half-'+i);}
   continuations++;probe(a,'league-report-'+i);assert.equal(C.prepareCurrent(b),b);const expected=go(O,a,'next'),next=now(b,'next');adopted(expected,next);assert.equal(expected.rev,next.rev);
   for(const k of ['matchRealism','chanceQuality','progression','teamShape','keeperSupport']){assert.throws(()=>now(next,'bye',{[k]:1}),/matchPolicy/);retired++;}
  }
  let a=opening;const complete=flags.at(-1);while(a.phase!=='complete'){const type=a.phase==='ready'?(O.fixture(a)?'kickoff':'bye'):'next';a=go(O,a,type,type==='kickoff'?{mode:'full',assistantMode:'auto',...complete}:type==='bye'?complete:{});}
  a=go(O,a,'cup-open',{kind:O.worldView(a).next[0]});const ready=probe(a,'cup-ready');adopted(ready,C.prepareCurrent(ready));let b=now(ready,'cup-kickoff',{mode:'live'});assert.equal(b.world.current.match.unifiedMatchVersion,1);assert.equal(b.world.current.match.venue,'neutral');
  a=go(O,a,'cup-kickoff',{mode:'live',assistantMode:'auto'});b=probe(a,'cup-live');assert.equal(C.prepareCurrent(b),b);while(a.world.current.status==='live'){a=go(O,a,'cup-advance',{mode:'live'});b=now(b,'cup-advance',{mode:'live'});assert.equal(C.pack(b),O.pack(a));}cupContinuations++;probe(a,'cup-report');assert.equal(C.prepareCurrent(b),b);const expected=go(O,a,'cup-next'),next=now(b,'cup-next');adopted(expected,next);assert.equal(expected.rev,next.rev);
 }
 for(const file of ['docs/r25-10-3-qa/fixture-AND-20.json','docs/r25-10-5-qa/fixtures/and-50-input.json']){const raw=readFileSync(file,'utf8').trim(),s=O.unpack(raw);assert.equal(O.pack(s),raw);probe(s,file);const next=C.prepareCurrent(s);assert.equal(next.unifiedMatchVersion,1);assert.deepEqual(next.journey.history,s.journey.history);assert.deepEqual(next.results,s.results);assert.equal(next.rng,s.rng);assert.equal(next.rev,s.rev+1);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(next))))),C.pack(next));adoptions++;}
 console.log(JSON.stringify({status:'PASS',archive:archive.split('/').at(-1),restores,continuations,cupContinuations,adoptions,retired,cases},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
