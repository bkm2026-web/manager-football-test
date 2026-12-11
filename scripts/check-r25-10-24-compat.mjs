import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const archive=resolve(process.argv[2]||'/mnt/data/MF-Football-World-R25.10.23-Repo-Complet.zip'),tmp=mkdtempSync(join(tmpdir(),'mfw124-compat-'));
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Migration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const go=(E,s,type,p={})=>E.command(s,{type,...p}),round=(E,s)=>go(E,E.fixture(s)?go(E,s,'kickoff',{mode:'full',assistantMode:'auto',matchRealism:1,progression:1,teamShape:1}):go(E,s,'bye',{matchRealism:1,progression:1,teamShape:1}),'next');
let restores=0,continuations=0,adoptions=0;const cases=[];
try{execFileSync('unzip',['-q',archive,'js/*','-d',tmp]);const require=createRequire(import.meta.url),O=require(join(tmp,'js/r23-career.js')),OZ=require(join(tmp,'js/r24-save-codec.js'));
 for(const country of ['AND','ROU']){
  const probe=(label,s)=>{const raw=O.pack(s),n=C.unpack(raw);assert.equal(C.pack(n),raw);assert.equal(C.pack(C.unpack(Z.expand(OZ.compress(raw)))),raw);assert.equal(C.prepareAdvanced(n),n);restores+=2;cases.push({country,label,format:JSON.parse(raw).format});return n;};
  let s=O.create({...opts,country});probe('opening',s);while(!O.fixture(s))s=round(O,s);let n=probe('league-ready',s);
  const adopted=go(C,n,'kickoff',{mode:'live',assistantMode:'auto',matchRealism:1,chanceQuality:1,progression:1,teamShape:1,keeperSupport:1});assert.equal(JSON.parse(C.pack(adopted)).format,'mf-r25.10.24');assert.throws(()=>O.unpack(C.pack(adopted)),/save/);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(adopted))))),C.pack(adopted));adoptions++;
  let live=go(O,s,'kickoff',{mode:'live',assistantMode:'auto',matchRealism:1,progression:1,teamShape:1,...(country==='ROU'?{chanceQuality:1}:{})});n=probe('league-live-5',live);while(live.phase!=='report'){live=go(O,live,'advance',{mode:'live'});n=go(C,n,'advance',{mode:'live'});assert.equal(C.pack(n),O.pack(live));if(live.phase==='half')probe('league-half',live);}continuations++;probe('league-report',live);s=go(O,live,'next');probe('next-ready',s);
  while(s.phase==='ready'&&s.round<Math.floor(s.schedule.length/2))s=round(O,s);probe('mid-season',s);while(s.phase!=='complete')s=round(O,s);probe('league-complete',s);s=go(O,s,'cup-open',{kind:O.worldView(s).next[0]});probe('cup-ready',s);s=go(O,s,'cup-kickoff',{mode:'live',assistantMode:'semi',matchRealism:1});n=probe('cup-live',s);while(s.world.current.status==='live'){s=go(O,s,'cup-advance',{mode:'live'});n=go(C,n,'cup-advance',{mode:'live'});assert.equal(C.pack(n),O.pack(s));}continuations++;probe('cup-report',s);
 }
 for(const file of ['docs/r25-10-3-qa/fixture-AND-20.json','docs/r25-10-5-qa/fixtures/and-50-input.json']){const raw=readFileSync(file,'utf8').trim(),s=C.unpack(raw);assert.equal(C.pack(s),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);restores+=2;cases.push({file,season:C.seasonNumber(s)});}
 console.log(JSON.stringify({status:'PASS',archive:archive.split('/').at(-1),restores,continuations,adoptions,cases},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
