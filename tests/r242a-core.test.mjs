import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Catalog from '../js/r23-catalog.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
const world='fixture:alpha',context=K.legacyAuthority(world).context(K.FOUNDER);
const make=(country='GIB',seed=42)=>C.create({country,manager:'QA Manager',name:'FC Foundation QA',color:'#15803d',seed});
const cmd=(s,type,extra={})=>C.command(s,{type,...extra});
const intent=(s,type,extra={},id='c:'+s.rev,w=world)=>K.intent(w,s.rev,id,{type,...extra});
function execute(s,type,extra={}){return K.execute(s,intent(s,type,extra),context);}
function memory(entries=[]){const m=new Map(entries);return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
function available(s){while(!C.fixture(s))s=cmd(cmd(s,'bye'),'next');return s;}
function completed(){const s=make(),ids=[C.USER,...s.teams.filter(t=>t.id!==C.USER).map(t=>t.id)];s.results=s.schedule.map(rs=>rs.map(f=>({...f,h:ids.indexOf(f.home)<ids.indexOf(f.away)?2:0,a:ids.indexOf(f.away)<ids.indexOf(f.home)?2:0})));s.round=s.schedule.length;s.phase='complete';s.match=null;C.validate(s);return s;}
test('all 79 founding associations: stable scoped IDs, detached reads, five domain views',()=>{
  assert.equal(Catalog.countries.length,79);
  for(const c of Catalog.countries){const s=make(c.code),local=L.forSlot(memory(),1),raw=local.commit(null,s).raw;assert.equal(s.tier,c.divisions.at(-1).tier);assert.equal(C.user(s).players.length,18);assert.equal(new Set(s.teams.flatMap(t=>t.players.map(p=>p.id))).size,s.teams.length*18);for(const view of ['match','squad','market','competition','club']){const result=K.query(s,{worldId:world,view},context);assert.equal(result.revision,0);assert.equal(result.worldId,world);}assert.equal(C.pack(s),raw);}
});
test('scoped worlds and mandates distinguish managers, clubs and identical local entity IDs',()=>{
  const a=K.authority('A',[{actorId:'alice',clubId:'club1'},{actorId:'bob',clubId:'club2'}]),b=K.authority('B',[{actorId:'alice',clubId:'club1'}]);
  assert.notDeepEqual(a.context('alice'),a.context('bob'));assert.notDeepEqual(a.context('alice'),b.context('alice'));
  assert.notDeepEqual(K.ref('A','player','p1'),K.ref('B','player','p1'));assert.throws(()=>a.context('missing'),/authority/);assert.throws(()=>K.authority('A',[{actorId:'a',clubId:'same'},{actorId:'b',clubId:'same'}]),/authority/);
  const s=make(),i=intent(s,'recommend');assert.throws(()=>K.execute(s,i,a.context('alice')),/scope/);assert.throws(()=>K.execute(s,i,K.authority(world,[{actorId:'bob',clubId:'club2'}]).context('bob')),/authority/);assert.throws(()=>K.execute(s,i,K.legacyAuthority(world).publicContext()),/authority/);
  assert.throws(()=>K.execute(s,{...i,expectedRevision:1},context),/conflict/);assert.throws(()=>K.execute(s,{...i,payload:{type:'season'}},context),/command/);assert.equal(s.rev,0);
});
test('canonical commands and all rejected actions preserve bytes, RNG and revision',()=>{
  const s=make(),raw=C.pack(s);assert.equal(K.fingerprint(intent(s,'plan',{plan:{press:'low',line:'mid',build:'short'}})),K.fingerprint(intent(s,'plan',{plan:{build:'short',line:'mid',press:'low'}})));
  for(const [type,extra] of [['formation',{formation:'99-0-0'}],['lineup',{xi:[]}],['market-sign',{id:'fake',out:'fake'}],['season',{}]])assert.throws(()=>execute(s,type,extra));
  assert.throws(()=>K.intent(world,0,'x',{type:'unregistered'}),/command/);assert.equal(C.pack(s),raw);
});
test('all five domain queries are detached and only public projection is accessible to other actors',()=>{
  let s=available(make());s=cmd(s,'kickoff');const before=C.pack(s);const publicContext=K.authority(world,[{actorId:'other',clubId:s.teams.find(t=>t.id!==C.USER).id}]).context('other');
  const p=K.query(s,{worldId:world,view:'public'},publicContext);assert.ok(p.table.length);assert.equal(p.clubs[0].players,undefined);assert.equal(p.rng,undefined);assert.equal(p.seed,undefined);assert.equal(p.match,undefined);assert.equal(p.tactics,undefined);
  for(const view of ['match','squad','market','competition','club'])assert.throws(()=>K.query(s,{worldId:world,view},publicContext),/authority/);
  const own=K.query(s,{worldId:world,view:'match'},context);assert.equal(own.clock.minute,15);assert.deepEqual(own.plan,s.match[C.userSide(s)].plan);assert.equal(own.opponentPlan,undefined);
  K.query(s,{worldId:world,view:'squad'},context).players[0].name='Changed';p.table[0].pts=999;assert.equal(C.pack(s),before);
});
test('domestic fixtures have stable IDs through preparation, minutes, official results and review',()=>{
  let s=available(make()),raw=C.pack(s);const f=K.clock(s,world).fixture;assert.ok(f);let r=execute(s,'kickoff');assert.deepEqual(K.clock(r.nextState,world).fixture,f);assert.equal(r.facts.filter(x=>x.type==='fixture.finalized').length,0);assert.equal(C.pack(s),raw);s=r.nextState;
  while(['live','half'].includes(s.phase)){const before=s;s=execute(s,'advance').nextState;r=execute(before,'advance');assert.equal(C.pack(s),C.pack(r.nextState));assert.deepEqual(K.clock(s,world).fixture,f);}
  const finished=r.facts.filter(x=>x.type==='fixture.finalized');assert.equal(finished.length,s.results.at(-1).length);assert.equal(new Set(finished.map(x=>JSON.stringify(x.fixture))).size,finished.length);assert.ok(finished.some(x=>JSON.stringify(x.fixture)===JSON.stringify(f)));assert.throws(()=>K.execute(s,intent(C.unpack(raw),'kickoff'),context),/conflict/);
});
test('two independent match plans are supported by the unchanged headless kernel',()=>{
  const s=available(make()),f=C.fixture(s),h=C.team(s,f.home),a=C.team(s,f.away);const hp={...M.defaults,formation:'4-5-1'},ap={...M.defaults,formation:'5-3-2',press:'low'};
  const m=M.create(h,a,M.recommend(h.players,hp.formation),M.recommend(a.players,ap.formation),hp,ap,123);assert.deepEqual(m.home.plan,hp);assert.deepEqual(m.away.plan,ap);const fast=M.playHalf(M.playHalf(m));let stepped=m;while(M.minute(stepped)<90)stepped=M.advance(stepped);assert.deepEqual(M.score(stepped),M.score(fast));assert.deepEqual(stepped.events,fast.events);
});
test('local session commits exactly once; immediate retry returns same receipt; conflicting/stale IDs fail',()=>{
  const m=memory([['legacy','opaque']]),session=L.forSlot(m,1),base=session.commit(null,make()),i=K.intent(session.worldId,0,'manual',{type:'recommend'});const r=session.submit(base.raw,i),again=session.submit(base.raw,i);assert.equal(again.replayed,true);assert.equal(r.raw,again.raw);assert.equal(r.revision,1);assert.deepEqual(r.facts,again.facts);assert.equal(session.raw(),r.raw);
  assert.throws(()=>session.submit(base.raw,{...i,type:'formation',payload:{formation:'4-4-2'}}),/command/);assert.throws(()=>L.forSlot(m,2).submit(base.raw,i),/scope/);
  const advanced=session.apply(r.raw,{type:'formation',formation:'4-4-2'});assert.throws(()=>session.submit(base.raw,i),/conflict/);assert.throws(()=>session.submit(advanced.raw,{...i,expectedRevision:2}),/command/);assert.equal(m.getItem('legacy'),'opaque');assert.equal(session.raw(),advanced.raw);
});
test('quota failure, ignored write, stale bytes and invalid commands do not acknowledge a transition',()=>{
  const m=memory(),normal=L.forSlot(m,1),base=normal.commit(null,make());const i=K.intent(normal.worldId,0,'retry',{type:'recommend'});let fail=true;const bad=L.forSlot({...m,setItem(k,v){if(fail)throw Error('quota');m.setItem(k,v);}},1);
  assert.throws(()=>bad.submit(base.raw,i),/quota/);assert.equal(normal.raw(),base.raw);fail=false;const r=bad.submit(base.raw,i);assert.equal(r.replayed,false);assert.equal(r.revision,1);
  const ignored=L.forSlot({...m,setItem(){}},1);assert.throws(()=>ignored.apply(r.raw,{type:'recommend'}),/readback/);assert.equal(normal.raw(),r.raw);assert.throws(()=>normal.apply(base.raw,{type:'recommend'}),/conflict/);assert.throws(()=>normal.apply(r.raw,{type:'market-sign',id:'bad',out:'bad'}));assert.equal(normal.raw(),r.raw);
});
test('actual slot lifecycle is compatible: restart, restore, export bytes, two worlds and old save keys',()=>{
  const m=memory([['legacy','opaque']]),a=L.forSlot(m,1),b=L.forSlot(m,2),s=make(),base=a.commit(null,s),other=b.restore(base.raw);assert.equal(a.key,S.key(1));assert.equal(b.key,S.key(2));assert.notEqual(a.worldId,b.worldId);assert.equal(a.raw(),b.raw());let r=a.apply(base.raw,{type:'formation',formation:'3-5-2'});r=a.apply(r.raw,{type:'recommend'});assert.equal(b.raw(),other.raw);assert.equal(a.restart(r.raw).raw,base.raw);a.remove(base.raw);assert.equal(a.raw(),null);assert.equal(b.raw(),other.raw);assert.equal(m.getItem('legacy'),'opaque');
});
test('legacy API parity across two domestic seasons including recruitment, substitutions and both match modes',()=>{
  let s=make('AND',81),n=0;const actions=new Set();function run(type,extra={}){const prev=C.pack(s),r=execute(s,type,extra),legacy=cmd(C.unpack(prev),type,extra);assert.equal(C.pack(r.nextState),C.pack(legacy));assert.equal(C.pack(s),prev);s=r.nextState;n++;actions.add(type);}
  for(let season=1;season<=2;season++){
    run('formation',{formation:season===1?'3-5-2':'4-4-2'});run('recommend');run('lineup',{xi:s.lineup});run('plan',{plan:{...s.tactics,press:'low'}});
    const o=C.market(s).offers.find(x=>x.cost<=C.market(s).budget);if(o)run('market-sign',{id:o.player.id,out:C.user(s).players.find(p=>p.role===o.player.role&&!s.lineup.includes(p.id))?.id||C.user(s).players.find(p=>p.role===o.player.role).id});
    while(s.phase!=='complete'){if(s.phase==='ready'){if(!C.fixture(s))run('bye');else if(s.round%2===0)run('start');else run('kickoff');}else if(s.phase==='half'&&s.round%2===0)run('finish',{plan:s.match[C.userSide(s)].plan});else if(['live','half'].includes(s.phase)){const side=s.match[C.userSide(s)],p=side.players.find(p=>!side.used.includes(p.id)&&p.role===side.players.find(q=>q.id===side.xi[0]).role);run('advance',{mode:'period',changes:p&&side.subs===0?[{slot:0,in:p.id}]:[]});}else if(s.phase==='report')run('next');else throw Error(s.phase);}
    run('season');
  }
  assert.equal(C.seasonNumber(s),3);assert.ok(n>60);assert.ok(actions.has('market-sign')&&actions.has('kickoff')&&actions.has('finish'));console.log('Domestic parity transitions:',n);
});
test('international commands and result facts retain byte parity; all fixture IDs unique',()=>{
  let s=completed(),n=0;const ids=new Set();function run(type,extra={}){const r=execute(s,type,extra);assert.equal(C.pack(r.nextState),C.pack(cmd(s,type,extra)));for(const f of r.facts.filter(f=>f.type==='fixture.finalized')){const id=JSON.stringify(f.fixture);assert.ok(!ids.has(id));ids.add(id);}s=r.nextState;n++;}
  run('cup-open',{kind:'elite'});run('cup-formation',{formation:'5-3-2'});run('cup-recommend');run('cup-lineup',{xi:s.world.current.lineup});run('cup-plan',{plan:s.world.current.plan});
  while(s.world.current.status!=='complete'){const phase=s.world.current.status;run(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',{mode:'period'});}
  assert.equal(ids.size,s.world.current.rounds.flat().length);run('season');console.log('Cup parity transitions:',n,'unique results:',ids.size);
});
test('Node and browser-global UMD branch produce exact same command, facts and read models',()=>{
  const vmContext=vm.createContext({});for(const file of ['r23-catalog.js','r23-match.js','r24-calendar.js','r24-club.js','r24-finance.js','r24-squad.js','r24-market.js','r24-competition.js','r23-career.js','r24-save-codec.js','r23-slots.js','r24-core.js','r24-local-session.js'])vm.runInContext(readFileSync(new URL('../js/'+file,import.meta.url),'utf8'),vmContext,{filename:file});
  const s=available(make()),i=intent(s,'kickoff'),node=K.execute(s,i,context);vmContext.raw=C.pack(s);vmContext.input=JSON.stringify(i);
  const result=vm.runInContext(`(()=>{const s=MFR23Career.unpack(raw),i=JSON.parse(input),c=MFWCore.legacyAuthority(i.worldId).context(MFWCore.FOUNDER),r=MFWCore.execute(s,i,c);return JSON.stringify({raw:MFR23Career.pack(r.nextState),facts:r.facts,view:MFWCore.query(r.nextState,{worldId:i.worldId,view:'match'},c)})})()`,vmContext);
  assert.deepEqual(JSON.parse(result),{raw:C.pack(node.nextState),facts:node.facts,view:K.query(node.nextState,{worldId:world,view:'match'},context)});
});

test('bye report does not relabel next-round fixture as a completed match',()=>{
  let s=make('AND');while(C.fixture(s)&&s.phase!=='complete'){s=cmd(cmd(cmd(s,'start'),'finish',{plan:s.tactics}),'next');}assert.equal(s.phase,'ready');assert.equal(C.fixture(s),null);const r=execute(s,'bye');assert.equal(K.clock(r.nextState,world).fixture,null);assert.ok(r.facts.filter(f=>f.type==='fixture.finalized').every(f=>!JSON.parse(f.fixture.id).slice(-2).includes(C.USER)));
});
test('old preseason recruitment and current window expose consistent scoped facts without changing save format',()=>{
  let s=cmd(completed(),'season');assert.ok(s.journey.offers.length);const o=s.journey.offers.find(o=>o.cost<=s.journey.budget),p=C.user(s).players.find(p=>p.role===o.player.role),r=execute(s,'recruit',{id:o.player.id,out:p.id});
  assert.equal(C.pack(r.nextState),C.pack(cmd(s,'recruit',{id:o.player.id,out:p.id})));const old=r.facts.find(f=>f.type==='market.recruited');assert.equal(old.playerIn.id,o.player.id);assert.equal(old.playerOut.id,p.id);assert.equal(old.cost,o.cost);assert.equal(old.source,'legacy-preseason');
  s=make();const n=C.market(s).offers.find(o=>o.cost<=C.market(s).budget),q=C.user(s).players.find(p=>p.role===n.player.role),t=execute(s,'market-sign',{id:n.player.id,out:q.id});const modern=t.facts.find(f=>f.type==='market.recruited');assert.deepEqual(Object.keys(modern),Object.keys(old));assert.equal(modern.source,'window');assert.equal(modern.cost,n.cost);assert.equal(modern.playerIn.id,n.player.id);
});
