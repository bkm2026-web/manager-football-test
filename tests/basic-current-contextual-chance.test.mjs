import test from 'node:test';
import assert from 'node:assert/strict';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
import Core from '../js/r24-core.js';
import Z from '../js/r24-save-codec.js';
const base={...M.defaults,...M.advancedDefaults},plans=[base,{...base,mentality:'attacking',press:'high',tempo:'quick'},{...base,formation:'4-5-1',mentality:'defensive',press:'low',tempo:'slow'},{...base,formation:'4-4-2',build:'direct',line:'low'}];
const team=(id,skill)=>({id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy:100,minutes:0,apps:0,goals:0}))});
function game(seed,id='H',mode='auto',context=true,venue='league',skill=42,gap=0){const h=team('H',skill),a=team('A',skill+gap),hp=plans[seed%4],ap=plans[(seed+1)%4];return M.create(h,a,M.recommend(h.players,hp),M.recommend(a.players,ap),hp,ap,seed,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:id,...(mode?{assistantMode:mode}:{}),realism:1,venue,...(context?{chanceQuality:1}:{})});}
const sporting=({assistantMode,aiSides,...m})=>m;
const go=(s,type,p={})=>C.command(s,{type,...p});
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Context QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
function ready(){let s=C.create(opts);while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}return s;}
function portable(s){let raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);return C.unpack(raw);}
test('Contextual league rule: identical AI and Auto both sides, bounded shot probabilities and replay',()=>{
 let changed=0;for(let i=1;i<=16;i++){const skill=[35,45,55,70][i%4],gap=[0,5,10,20][Math.floor(i/4)%4],both=M.advance(game(i,'__ai__',null,true,'league',skill,gap),'full'),old=M.advance(game(i,'__ai__',null,false,'league',skill,gap),'full');if(JSON.stringify(both.events)!==JSON.stringify(old.events))changed++;
  for(const id of ['H','A']){const start=game(i,id,'auto',true,'league',skill,gap),full=M.advance(start,'full');assert.deepEqual(sporting(full),sporting(both));assert.ok(full.events.filter(e=>e.type==='shot'&&!e.source).every(e=>e.xg>=.018&&e.xg<=.55));M.validateBasic(full);let live=start;while(M.minute(live)<90)live=M.advance(live,'live');assert.deepEqual(live,full);}
 }assert.ok(changed>0);
});
test('Contextual rule: Semi approvals reproduce Auto, tampering and neutral activation rejected',()=>{
 for(let i=1;i<=8;i++){const a=game(i),b=game(i,'H','semi');let auto=a,semi=b;while(M.minute(auto)<90){auto=M.advance(auto,'live');semi=M.advance(semi,'live');const before=JSON.stringify(semi),advice=M.assistantAdvice(semi);assert.equal(JSON.stringify(semi),before);if(advice)semi=M.coach(semi,'home',advice.plan,advice.changes,{});assert.deepEqual(semi.home,auto.home);assert.deepEqual(semi.away,auto.away);assert.deepEqual(M.score(semi),M.score(auto));assert.equal(semi.rng,auto.rng);}M.validateBasic(semi);const invalid=structuredClone(auto);invalid.chanceQualityVersion=2;assert.throws(()=>M.validateBasic(invalid));assert.throws(()=>game(i,'H','auto',true,'neutral'));}
});
test('Contextual rule: opt-in at safe league boundary, no automatic adoption, save replay and core fact',()=>{
 const s=ready(),raw=C.pack(s),legacy=go(s,'kickoff',{mode:'full',assistantMode:'auto',matchRealism:1});assert.equal(legacy.chanceQualityVersion,undefined);assert.equal(JSON.parse(C.pack(legacy)).format,'mf-r25.10.16');
 const full=go(s,'kickoff',{mode:'full',assistantMode:'auto',matchRealism:1,chanceQuality:1});let live=go(s,'kickoff',{mode:'live',assistantMode:'auto',matchRealism:1,chanceQuality:1});assert.equal(live.chanceQualityVersion,1);assert.equal(live.match.chanceQualityVersion,1);assert.equal(JSON.parse(C.pack(live)).format,'mf-r25.10.18');assert.throws(()=>go(live,'advance',{mode:'live',chanceQuality:1}));assert.throws(()=>go(s,'kickoff',{mode:'full',chanceQuality:1}));assert.throws(()=>go(s,'kickoff',{mode:'full',matchRealism:1,chanceQuality:2}));assert.throws(()=>go(s,'next',{chanceQuality:1}));assert.equal(C.pack(s),raw);live=portable(live);while(live.phase!=='report')live=go(live,'advance',{mode:'live'});assert.deepEqual({...live,rev:0},{...full,rev:0});let next=go(full,'next');assert.equal(next.chanceQualityVersion,1);portable(next);const bad=structuredClone(full);delete bad.match.chanceQualityVersion;assert.throws(()=>C.validate(bad));
 const authority=Core.legacyAuthority('qa:contextual'),intent=Core.intent('qa:contextual',s.rev,'enable',{type:'kickoff',mode:'live',assistantMode:'auto',matchRealism:1,chanceQuality:1});const result=Core.execute(s,intent,authority.context(Core.FOUNDER||'manager:founder'));assert.ok(result.facts.some(x=>x.type==='match.chance-quality.enabled'));
});
test('Contextual rule: senior league only, AI-only rounds, cup and U20 unaffected, season rollover',()=>{
 let s=ready(),n=0;while(s.phase!=='complete'){const type=s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next';const p=s.phase==='ready'?{...(C.fixture(s)?{mode:'full',assistantMode:'auto'}:{}),...(!s.chanceQualityVersion?{matchRealism:1,chanceQuality:1}:{})}:{};s=go(s,type,p);assert.ok(++n<100);if(s.match)assert.equal(s.match.chanceQualityVersion,1);}assert.equal(s.chanceQualityVersion,1);assert.ok(s.academyEvolution.results.flat().length>0);
 s=go(s,'cup-open',{kind:'national'});assert.throws(()=>go(s,'cup-kickoff',{mode:'full',assistantMode:'auto',chanceQuality:1}));let live=go(s,'cup-kickoff',{mode:'live',assistantMode:'auto'});const full=go(s,'cup-kickoff',{mode:'full',assistantMode:'auto'});assert.equal(live.world.current.match.chanceQualityVersion,undefined);assert.equal(live.world.current.match.venue,'neutral');live=portable(live);while(live.world.current.status==='live')live=go(live,'cup-advance',{mode:'live'});assert.deepEqual({...live,rev:0},{...full,rev:0});portable(full);
});
