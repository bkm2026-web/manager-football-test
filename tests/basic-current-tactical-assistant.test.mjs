import test from 'node:test';
import assert from 'node:assert/strict';
import M from '../js/r23-match.js';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import Core from '../js/r24-core.js';
const team=(id,skill=55,energy=100)=>({id,name:id,players:['GK','GK',...Array(5).fill('DEF'),...Array(6).fill('MID'),...Array(5).fill('FWD')].map((role,i)=>({id:`${id}:${i}`,name:`${id} ${i}`,role,age:25,pace:skill,pass:skill,defend:skill,finish:skill,save:skill,stamina:65,energy,minutes:0,apps:0,goals:0}))});
function game(seed=42,side='H',assistantMode,plan={...M.defaults,...M.advancedDefaults},energy=100){const h=team('H',55,energy),a=team('A',55,energy),p={...M.defaults,...M.advancedDefaults},hp=side==='H'?plan:p,ap=side==='A'?plan:p;return M.create(h,a,M.recommend(h.players,hp),M.recommend(a.players,ap),hp,ap,seed,{home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},2,{version:1,calibration:1,spatial:1,managedId:side,...(assistantMode?{assistantMode}:{})});}
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Fair Play QA',color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const go=(s,type,p={})=>C.command(s,{type,...p});
const normalized=s=>({...s,rev:0});
function ready(){let s=C.create(opts);while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}return s;}
function portable(s){const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);return C.unpack(raw);}
const comparable=({assistantMode,aiSides,...m})=>m;

test('Automatic assistant: 32 seeds on both sides are journal-identical to AI vs AI; no changes to initial XI or plan',()=>{
 let subs=0,formationChanges=0;
 for(let i=1;i<=32;i++){
  const seed=Math.imul(i,2654435761)>>>0||1,baseline=M.advance(game(seed,'__ai__'),'full');
  for(const [club,side] of [['H','home'],['A','away']]){
   const start=game(seed,club,'auto'),full=M.advance(start,'full');assert.equal(start.aiSides.length,1);assert.deepEqual(comparable(full),comparable(baseline));M.validateBasic(full);subs+=full[side].subs;formationChanges+=full.events.filter(e=>e.side===side&&e.type==='reform').length;
   assert.ok(full[side].subs<=5);assert.equal(new Set(full[side].used).size,full[side].used.length);
  }
 }
 assert.ok(subs>0&&formationChanges>0);
 const p={...M.defaults,...M.advancedDefaults,formation:'4-4-2',mentality:'attacking',width:'wide'};const a=game(42,'H','auto',p),b=game(42,'H',undefined,p);assert.deepEqual(a.home,b.home);assert.deepEqual(a.origin,b.origin);assert.equal(a.rng,b.rng);
});

test('Automatic assistant: full, live, and half views replay identically; manual overrides permitted and validated',()=>{
 for(let i=1;i<=12;i++){
  const start=game(i,'H','auto'),full=M.advance(start,'full');let m=start;while(M.minute(m)<90)m=M.advance(m,'live');assert.deepEqual(m,full);assert.deepEqual(M.advance(M.advance(start,'period'),'period'),full);
 }
 let m=M.advance(game(437,'H','auto'),'live');const before=structuredClone(m.events),id=M.on(m.home).find(p=>p.role!=='GK').id;m=M.coach(m,'home',{...m.home.plan,formation:'4-4-2',width:'wide'},[],{[id]:'support'});m=M.advance(m,'full');assert.deepEqual(m.events.slice(0,before.length),before);assert.equal(m.orders.length,1);M.validateBasic(m);
 for(const edit of [x=>x.assistantMode='semi',x=>delete x.assistantMode,x=>x.assistantMode='invalid',x=>x.orders[0].plan.width='narrow',x=>x.events.find(e=>e.pitch).pitch.steps[0].to[0]++]){const bad=structuredClone(m);edit(bad);assert.throws(()=>M.validateBasic(bad));}
});

test('Semi assistant: advice is a read-only proposal; accept uses same policy; ignore remains exactly manual',()=>{
 let approved=0,subs=0;
 for(let i=1;i<=24;i++)for(const [id,k] of [['H','home'],['A','away']]){
  let semi=game(i,id,'semi'),manual=game(i,id),auto=game(i,id,'auto');
  while(M.minute(semi)<90){semi=M.advance(semi,'live');manual=M.advance(manual,'live');auto=M.advance(auto,'live');const raw=JSON.stringify(semi),a=M.assistantAdvice(semi);assert.equal(JSON.stringify(semi),raw);if(a){assert.deepEqual(a,M.assistantAdvice(semi));semi=M.coach(semi,k,a.plan,a.changes,{});assert.equal(M.assistantAdvice(semi),null);approved++;subs+=a.changes.length;}assert.deepEqual(semi[k],auto[k]);assert.deepEqual(semi[k==='home'?'away':'home'],auto[k==='home'?'away':'home']);assert.equal(semi.rng,auto.rng);assert.deepEqual(M.score(semi),M.score(auto));}
  M.validateBasic(semi);const skipped=M.advance(game(i,id,'semi'),'full');assert.deepEqual(comparable(skipped),comparable(manual));
 }
 assert.ok(approved>0&&subs>0);
});

test('League: explicit choice, quick/full vs segmented exact, save marker, compact round trip, legacy manual mode unchanged',()=>{
 const s=ready(),raw=C.pack(s);assert.equal(JSON.parse(raw).format,'mf-r25.10.14');const manual=go(s,'kickoff',{mode:'full'});assert.deepEqual(manual,go(s,'kickoff',{mode:'full',assistantMode:'manual'}));
 const full=go(s,'kickoff',{mode:'full',assistantMode:'auto'});let live=go(s,'kickoff',{mode:'live',assistantMode:'auto'});assert.equal(live.assistantVersion,1);assert.equal(live.match.assistantMode,'auto');assert.equal(JSON.parse(C.pack(live)).format,'mf-r25.10.15');live=portable(live);while(live.phase!=='report')live=go(live,'advance',{mode:'live'});assert.deepEqual(normalized(live),normalized(full));portable(full);assert.equal(C.pack(s),raw);
 let bad=structuredClone(full);delete bad.assistantVersion;assert.throws(()=>C.validate(bad));assert.throws(()=>go(s,'kickoff',{mode:'full',assistantMode:'unknown'}));assert.throws(()=>go(s,'next',{assistantMode:'auto'}));assert.throws(()=>go(live,'advance',{acceptAssistant:true}));
 const next=go(full,'next');assert.equal(next.assistantVersion,1);portable(next);
});

test('League semi: accept via authoritative command, rejects mixed/invalid payload; local facts and rollback',()=>{
 const s=ready();let live=go(s,'kickoff',{mode:'live',assistantMode:'semi'});assert.equal(M.assistantAdvice(live.match),null);const raw=C.pack(live);assert.throws(()=>go(live,'advance',{mode:'live',acceptAssistant:true}));assert.equal(C.pack(live),raw);
 while(!M.assistantAdvice(live.match)&&live.phase!=='report')live=go(live,'advance',{mode:'live'});assert.ok(M.assistantAdvice(live.match));const a=M.assistantAdvice(live.match),side=C.userSide(live);assert.throws(()=>go(live,'advance',{mode:'live',acceptAssistant:true,plan:a.plan}));assert.throws(()=>go(live,'advance',{mode:'live',acceptAssistant:false}));
 const expected=go(live,'advance',{mode:'live',plan:a.plan,changes:a.changes}),accepted=go(live,'advance',{mode:'live',acceptAssistant:true});assert.deepEqual(accepted,expected);assert.ok(accepted.match.orders.length);portable(accepted);assert.equal(accepted.match.orders.at(-1).side,side);
 const world='qa:assistant',context=Core.legacyAuthority(world).context(Core.FOUNDER||'local:founder');const intent=Core.intent(world,live.rev,'qa:accept',{type:'advance',mode:'live',acceptAssistant:true});const executed=Core.execute(live,intent,context);assert.deepEqual(executed.nextState,accepted);assert.ok(executed.facts.some(x=>x.type==='match.assistant.accepted'));
});

test('National cup: assisted live and full match settle identically; choice survives season rollover',()=>{
 let s=ready(),n=0;while(s.phase!=='complete'){s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{...(s.phase==='ready'&&C.fixture(s)?{mode:'full',assistantMode:'auto'}:{})});assert.ok(++n<100);}
 s=go(s,'cup-open',{kind:'national'});const full=go(s,'cup-kickoff',{mode:'full',assistantMode:'auto'});let live=go(s,'cup-kickoff',{mode:'live',assistantMode:'auto'});live=portable(live);while(live.world.current.status==='live')live=go(live,'cup-advance',{mode:'live'});assert.deepEqual(normalized(live),normalized(full));portable(full);
 let semi=go(s,'cup-kickoff',{mode:'live',assistantMode:'semi'});while(!M.assistantAdvice(semi.world.current.match)&&semi.world.current.status==='live')semi=go(semi,'cup-advance',{mode:'live'});assert.ok(M.assistantAdvice(semi.world.current.match));semi=go(semi,'cup-advance',{mode:'live',acceptAssistant:true});portable(semi);
 s=full;while(s.world.current.status!=='complete')s=go(s,s.world.current.status==='ready'?'cup-kickoff':'cup-next',s.world.current.status==='ready'?{mode:'full',assistantMode:'auto'}:{});while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete')s=go(s,s.world.current.status==='ready'?'cup-kickoff':'cup-next',s.world.current.status==='ready'?{mode:'full',assistantMode:'auto'}:{});}s=go(s,'season');assert.equal(s.assistantVersion,1);portable(s);
});
