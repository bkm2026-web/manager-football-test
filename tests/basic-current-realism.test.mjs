import test from 'node:test';
import assert from 'node:assert/strict';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
import Core from '../js/r24-core.js';
import Z from '../js/r24-save-codec.js';
const base={...M.defaults,...M.advancedDefaults};
const profiles=[base,{...base,mentality:'attacking',press:'high',tempo:'quick',width:'wide'},{...base,mentality:'defensive',press:'low',tempo:'slow',formation:'4-5-1'},{...base,build:'direct',line:'low',formation:'4-4-2'}];
const team=(id,skill=55,energy=100)=>({id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy,minutes:0,apps:0,goals:0}))});
function game(seed,id='H',mode='auto',venue='league',hp=base,ap=base){const h=team('H'),a=team('A');return M.create(h,a,M.recommend(h.players,hp),M.recommend(a.players,ap),hp,ap,seed,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:id,...(mode?{assistantMode:mode}:{}),realism:1,venue});}
const sporting=({assistantMode,aiSides,...m})=>m;
const go=(s,type,p={})=>C.command(s,{type,...p});
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Realism QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
function ready(){let s=C.create(opts);while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}return s;}
function portable(s){let raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);return C.unpack(raw);}

test('Realism: four distinct styles; Auto and AI use identical policy and supplied initial plans on both sides',()=>{
 assert.deepEqual(profiles.map(M.spatialStyle),['balanced','initiative','cautious','counter']);let changes=0;
 for(let i=1;i<=24;i++)for(const venue of ['league','neutral']){
  const hp=profiles[i%4],ap=profiles[(i+1)%4],both=M.advance(game(i,'__ai__',null,venue,hp,ap),'full');
  for(const id of ['H','A']){const start=game(i,id,'auto',venue,hp,ap);assert.deepEqual(start.home.plan,M.checkPlan(hp));assert.deepEqual(start.away.plan,M.checkPlan(ap));const full=M.advance(start,'full');assert.deepEqual(sporting(full),sporting(both));M.validateBasic(full);changes+=full.events.filter(e=>e.type==='tactic').length;}
 }
 assert.ok(changes>0);
});
test('Realism: live, half and full exact; semi acceptance reproduces Auto and advice does not consume RNG',()=>{
 let approved=0;for(let i=1;i<=16;i++)for(const [id,k] of [['H','home'],['A','away']]){
  const hp=profiles[i%4],ap=profiles[(i+2)%4],start=game(i,id,'auto','league',hp,ap);const full=M.advance(start,'full');let auto=start,semi=game(i,id,'semi','league',hp,ap);
  while(M.minute(auto)<90){auto=M.advance(auto,'live');semi=M.advance(semi,'live');const before=JSON.stringify(semi),a=M.assistantAdvice(semi);assert.equal(JSON.stringify(semi),before);if(a){semi=M.coach(semi,k,a.plan,a.changes,{});approved++;}assert.deepEqual(semi.home,auto.home);assert.deepEqual(semi.away,auto.away);assert.deepEqual(M.score(semi),M.score(auto));assert.equal(semi.rng,auto.rng);}
  assert.deepEqual(auto,full);assert.deepEqual(M.advance(M.advance(start,'period'),'period'),full);M.validateBasic(semi);
 }assert.ok(approved>0);
});
test('Realism: explicit venue and rules version replay; invalid markers or journal changes rejected',()=>{
 let different=0;for(let i=1;i<=32;i++){
  const l=M.advance(game(i,'H','auto','league'),'full'),n=M.advance(game(i,'H','auto','neutral'),'full');M.validateBasic(l);M.validateBasic(n);if(JSON.stringify(l.events)!==JSON.stringify(n.events))different++;
  for(const patch of [x=>x.realismVersion=2,x=>x.venue='invalid',x=>delete x.venue,x=>delete x.realismVersion,x=>x.events.find(e=>e.pitch).pitch.steps[0].to[0]++]){const bad=structuredClone(l);patch(bad);assert.throws(()=>M.validateBasic(bad));}
 }assert.ok(different>0);
});
test('Realism career adoption only on safe kickoff, all modes, marker persists and standard/compact save replay',()=>{
 const s=ready(),raw=C.pack(s);assert.equal(s.matchRealismVersion,undefined);
 for(const mode of ['manual','semi','auto']){
  const full=go(s,'kickoff',{mode:'full',assistantMode:mode,matchRealism:1});let live=go(s,'kickoff',{mode:'live',assistantMode:mode,matchRealism:1});assert.equal(live.match.realismVersion,1);assert.equal(live.match.venue,'league');assert.equal(live.matchRealismVersion,1);assert.equal(JSON.parse(C.pack(live)).format,'mf-r25.10.16');live=portable(live);assert.throws(()=>go(live,'advance',{mode:'live',matchRealism:1}));while(live.phase!=='report')live=go(live,'advance',{mode:'live'});assert.deepEqual({...live,rev:0},{...full,rev:0});let next=go(full,'next');assert.equal(next.matchRealismVersion,1);portable(next);let bad=structuredClone(full);delete bad.matchRealismVersion;assert.throws(()=>C.validate(bad));
 }
 assert.equal(C.pack(s),raw);assert.throws(()=>go(s,'kickoff',{mode:'full',matchRealism:2}));assert.throws(()=>go(s,'next',{matchRealism:1}));
 const authority=Core.legacyAuthority('qa:realism'),intent=Core.intent('qa:realism',s.rev,'enable',{type:'kickoff',mode:'live',assistantMode:'auto',matchRealism:1});const result=Core.execute(s,intent,authority.context(Core.FOUNDER||'manager:founder'));assert.ok(result.facts.some(x=>x.type==='match.realism.enabled'));
});
test('Realism league and national cup integration: neutral cup venue, continued save, and AI-only rounds',()=>{
 let s=ready(),n=0;while(s.phase!=='complete'){s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',s.phase==='ready'?(C.fixture(s)?{mode:'full',assistantMode:'auto',matchRealism:1}:{matchRealism:1}):{});assert.ok(++n<100);}
 s=go(s,'cup-open',{kind:'national'});const full=go(s,'cup-kickoff',{mode:'full',assistantMode:'auto'});let live=go(s,'cup-kickoff',{mode:'live',assistantMode:'auto'});assert.equal(live.world.current.match.venue,'neutral');assert.equal(live.world.current.match.realismVersion,1);live=portable(live);while(live.world.current.status==='live')live=go(live,'cup-advance',{mode:'live'});assert.deepEqual({...live,rev:0},{...full,rev:0});portable(full);
});
