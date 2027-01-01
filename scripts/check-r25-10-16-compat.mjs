// Exact archived .15 source; no migration on read, existing matches keep old rules.
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import S from '../js/r23-slots.js';
const archive=resolve(process.argv[2]||'/mnt/data/MF-Football-World-R25.10.15-Repo-Complet.zip'),tmp=mkdtempSync(join(tmpdir(),'mfw116-compat-'));
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Migration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const go=(E,s,type,p={})=>E.command(s,{type,...p}),round=(E,s)=>go(E,E.fixture(s)?go(E,s,'kickoff',{mode:'full'}):go(E,s,'bye'),'next');
const cases=[];let restores=0,continuations=0,adoptions=0;
try{execFileSync('unzip',['-q',archive,'js/*','-d',tmp]);const require=createRequire(import.meta.url),O=require(join(tmp,'js/r23-career.js')),OZ=require(join(tmp,'js/r24-save-codec.js'));
 for(const country of ['AND','ROU']){
  const probe=(label,s)=>{const raw=O.pack(s),n=C.unpack(raw);assert.equal(C.pack(n),raw);assert.equal(C.pack(S.decode(OZ.compress(raw))),raw);assert.equal(C.prepareAdvanced(n),n);restores+=2;cases.push({country,label,format:JSON.parse(raw).format,standard:true,compact:true});return n;};
  const adopt=(s,cup=false)=>{const raw=C.pack(s),a=go(C,s,cup?'cup-kickoff':'kickoff',{mode:'live',assistantMode:'auto',matchRealism:1});assert.equal(JSON.parse(C.pack(a)).format,'mf-r25.10.16');assert.equal(a.matchRealismVersion,1);assert.equal((cup?a.world.current.match:a.match).venue,cup?'neutral':'league');assert.throws(()=>O.unpack(C.pack(a)),/save/);assert.equal(C.pack(s),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(C.pack(a))))),C.pack(a));adoptions++;};
  let s=O.create({...opts,country});probe('opening',s);while(!O.fixture(s))s=round(O,s);adopt(probe('league-ready',s));let live=go(O,s,'kickoff',{mode:'live',assistantMode:'auto'}),n=probe('league-live-5',live);while(live.phase!=='report'){live=go(O,live,'advance',{mode:'live'});n=go(C,n,'advance',{mode:'live'});assert.equal(C.pack(n),O.pack(live));if(OZ&&live.phase==='half')probe('league-half',live);}continuations++;probe('league-report',live);s=go(O,live,'next');probe('next-ready',s);while(s.phase==='ready'&&s.round<Math.floor(s.schedule.length/2))s=round(O,s);probe('mid-season',s);while(s.phase!=='complete')s=round(O,s);probe('league-complete',s);s=go(O,s,'cup-open',{kind:O.worldView(s).next[0]});adopt(probe('cup-ready',s),true);s=go(O,s,'cup-kickoff',{mode:'live',assistantMode:'semi'});n=probe('cup-live',s);while(s.world.current.status==='live'){s=go(O,s,'cup-advance',{mode:'live'});n=go(C,n,'cup-advance',{mode:'live'});assert.equal(C.pack(n),O.pack(s));}continuations++;probe('cup-report',s);
 }
 for(const file of ['docs/r25-10-3-qa/fixture-AND-20.json','docs/r25-10-5-qa/fixtures/and-50-input.json']){const raw=readFileSync(file,'utf8').trim(),s=C.unpack(raw);assert.equal(C.pack(s),raw);assert.equal(C.pack(S.decode(Z.compress(raw))),raw);restores+=2;cases.push({file,season:C.seasonNumber(s),standard:true,compact:true});}
 console.log(JSON.stringify({status:'PASS',archive:archive.split('/').at(-1),restores,continuations,adoptions,cases},null,2));
}finally{rmSync(tmp,{recursive:true,force:true});}
