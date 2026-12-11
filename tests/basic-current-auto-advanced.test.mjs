import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
const opts={country:'AND',manager:'QA',name:'FC Automatic QA',color:'#15803d',seed:42,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,basicEdition:1};
const make=(country='AND',advancedDefaults=false)=>C.create({...opts,country,advancedDefaults});
const all=s=>C.advancedIntegration(s).every(x=>x.active);
function mem(){const data=new Map();let writes=0,fail=false;return {getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');writes++;data.set(k,v);},removeItem:k=>data.delete(k),writes:()=>writes,fail:v=>fail=v};}
function play(s){if(C.fixture(s)){s=C.command(s,{type:'start'});s=C.command(s,{type:'finish',plan:s.match[C.userSide(s)].plan});}else s=C.command(s,{type:'bye'});return C.command(s,{type:'next'});}
test('R25.10.3.1 production founding activates all nine modules at revision zero, free of charge and without RNG changes',()=>{
 for(const c of ['AND','ROU','BRA']){const legacy=make(c),s=make(c,true);assert.ok(all(s));assert.equal(s.rev,0);assert.equal(s.rng,legacy.rng);assert.deepEqual(s.finance,{...legacy.finance,economyStartDay:1});assert.deepEqual(s.teams,legacy.teams);assert.deepEqual(s.registrationBasic,legacy.registrationBasic);assert.equal(s.academy.players.length,8);assert.ok(Object.values(s.squad.players).every(p=>p.focus==='team'));assert.equal(s.squad.dynamics.intensity,'normal');assert.equal(C.prepareAdvanced(s),s);const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(Z.expand(Z.compress(raw)),raw);}
});
test('R25.10.3.1 safe upgrade is pure, atomic and idempotent; retains prior focus, tactics, and both other slots',()=>{
 let s=make();const p=C.user(s).players.find(p=>p.role!=='GK');s=C.command(s,{type:'player-training',id:p.id,focus:'skill-'+Q.development(s,p).aptitude});s=C.command(s,{type:'player-intensity',id:p.id,intensity:'light'});const orig=C.pack(s),ad=mem(),slot=L.forSlot(ad,1,{autoAdvanced:true}),other=L.forSlot(ad,2);slot.restore(orig,true);other.restore(C.pack(make('ROU')),false);const old=slot.raw(),untouched=other.raw(),before=ad.writes(),a=C.prepareAdvanced(s);assert.ok(all(a));assert.equal(a.rev,s.rev+1);assert.equal(a.rng,s.rng);assert.deepEqual(a.finance,{...s.finance,economyStartDay:C.calendarClock(s).day});assert.deepEqual(a.squad.players,s.squad.players);assert.equal(C.pack(s),orig);ad.fail(true);assert.throws(()=>slot.commit(old,a),/quota/);assert.equal(slot.raw(),old);ad.fail(false);const after=slot.commit(old,a);assert.equal(ad.writes(),before+1);assert.ok(S.isCompact(after.raw));assert.equal(other.raw(),untouched);assert.equal(C.prepareAdvanced(after.state),after.state);assert.throws(()=>slot.commit(old,a),/conflict/);
});
test('R25.10.3.1 existing live match remains byte identical through final whistle; activation waits for ready; one write at next',()=>{
 let s=make();while(!C.fixture(s))s=play(s);s=C.command(s,{type:'start'});const raw=C.pack(s);assert.equal(C.prepareAdvanced(s),s);const ad=mem(),slot=L.forSlot(ad,1,{autoAdvanced:true});let a=slot.restore(raw,false);const finish={type:'finish',plan:s.match[C.userSide(s)].plan},expected=C.command(s,finish);a=slot.apply(a.raw,finish);assert.equal(C.pack(a.state),C.pack(expected));assert.equal(a.state.match.engineVersion,undefined);const before=ad.writes();a=slot.apply(a.raw,{type:'next'});assert.equal(ad.writes(),before+1);assert.equal(a.state.rev,expected.rev+1);assert.equal(a.state.matchEngineVersion,1);assert.ok(a.state.academy);assert.equal(a.state.worldAdvanced,undefined);assert.equal(a.state.results.length,expected.results.length);assert.equal(a.state.rng,C.command(expected,{type:'next'}).rng);assert.ok(a.facts.some(f=>f.type==='advanced.enabled'));assert.equal(C.prepareAdvanced(a.state),a.state);
});
test('R25.10.3.1 deferred world starts naturally after first season; prior external archive stays unchanged',()=>{
 let s=play(make());const ad=mem(),slot=L.forSlot(ad,1,{autoAdvanced:true});let a=slot.restore(C.pack(C.prepareAdvanced(s)),true);assert.ok(!a.state.worldAdvanced);const step=action=>a=slot.apply(a.raw,action);let guard=0;while(a.state.phase!=='complete'){assert.ok(++guard<250);const x=a.state;if(x.phase==='ready')step({type:C.fixture(x)?'start':'bye'});else if(x.phase==='half')step({type:'finish',plan:x.match[C.userSide(x)].plan});else step({type:'next'});}
 step({type:'cup-open',kind:'national'});guard=0;while(a.state.world?.current?.status!=='complete'){assert.ok(++guard<80);const c=a.state.world.current;if(c.status==='ready')step({type:'cup-kickoff'});else if(c.status==='live')step({type:'cup-advance',mode:'period'});else step({type:'cup-next'});}
 const prior=C.command(a.state,{type:'season'});step({type:'season'});assert.ok(all(a.state));assert.equal(C.seasonNumber(a.state),2);assert.equal(a.state.worldAdvanced.openingSeason,2);assert.deepEqual(a.state.competitionBasic.seasons,prior.competitionBasic.seasons);assert.deepEqual(a.state.finance,prior.finance);assert.equal(a.state.rng,prior.rng);
});
test('R25.10.3.1 restart creates default Advanced in one commit; legacy recovery API stays untouched',()=>{
 const ad=mem(),slot=L.forSlot(ad,1,{autoAdvanced:true}),s=make();let a=slot.restore(C.pack(s),true);const before=ad.writes();a=slot.restart(a.raw,true);assert.equal(ad.writes(),before+1);assert.ok(all(a.state));assert.equal(a.state.rev,0);assert.ok(S.isCompact(a.raw));const legacy=C.create({country:'AND',manager:'QA',name:'FC Legacy QA',color:'#15803d',seed:42});assert.equal(C.prepareAdvanced(legacy),legacy);
});
