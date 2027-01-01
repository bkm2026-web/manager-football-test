import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
import H from '../js/r24-club.js';
const opts={country:'AND',seed:42,manager:'QA',name:'MFW Integration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const make=()=>C.create(opts),go=(s,type,p={})=>C.command(s,{type,...p}),round=s=>go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next'),day=s=>C.calendarClock(s).day,fmt=s=>JSON.parse(C.pack(s)).format;
const legacy=()=>{const s=make();delete s.worldEvolution.balanceFromDay;return s;};
const portable=s=>{const r=C.pack(s);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(r)))),r);return r;};
const until=(s,d)=>{while(day(s)<d&&s.phase==='ready')s=round(s);return s;};
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const investment=s=>s.marketBasic.aiAccounts.months.flatMap(m=>m.rows).reduce((n,r)=>n+(r[3]||0),0);

test('R25.10.14: migration preserves paid investment rows and every previous field except the dated marker and revision',()=>{
 let s=until(legacy(),92);assert.ok(investment(s)>0);const raw=portable(s),m=C.prepareAdvanced(s);assert.equal(fmt(s),'mf-r25.10.13');assert.equal(fmt(m),'mf-r25.10.14');assert.equal(m.worldEvolution.balanceFromDay,day(s));assert.equal(m.rev,s.rev+1);const q=structuredClone(m);delete q.worldEvolution.balanceFromDay;q.rev=s.rev;assert.deepEqual(q,s);assert.equal(C.pack(s),raw);assert.equal(C.prepareAdvanced(m),m);assert.equal(investment(m),investment(s));for(const bad of [0,day(m)+1,day(m)+.5,'1']){const c=structuredClone(m);c.worldEvolution.balanceFromDay=bad;assert.throws(()=>C.validate(c));}portable(m);
});
test('R25.10.14: mixed old/new policy history replays after season rollover and future investment',()=>{
 let s=until(legacy(),92);const original=structuredClone(s.marketBasic.aiAccounts.months),spent=investment(s),activation=day(s);s=C.prepareAdvanced(s);while(s.phase!=='complete')s=round(s);while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;s=go(s,phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full'});}}s=go(s,'season');const old={...s.worldEvolution.aiAcademies};s=until(s,457);assert.deepEqual(s.marketBasic.aiAccounts.months.slice(0,original.length),original);assert.equal(investment(s)-spent,Object.keys(old).filter(k=>s.worldEvolution.aiAcademies[k]>old[k]).reduce((n,k)=>n+H.academyCost(old[k]),0));assert.equal(s.worldEvolution.balanceFromDay,activation); // date of the safe command, not the last due
 portable(s);
});
test('R25.10.14: reserve rule changes future AI investments only, no senior RNG, youth results or manager ledger changes before cutover',()=>{
 let old=legacy(),n=make();assert.equal(n.worldEvolution.balanceFromDay,1);const a=until(old,92),b=until(n,92);assert.ok(investment(b)<investment(a));assert.deepEqual(a.results,b.results);assert.equal(a.rng,b.rng);assert.deepEqual(a.finance,b.finance);assert.ok(Object.values(b.marketBasic.aiFunds).every(f=>f.balance>=0));assert.ok(Object.values(b.marketBasic.aiAccounts.arrears).every(x=>x===0));const corrupt=structuredClone(b);delete corrupt.worldEvolution.balanceFromDay;assert.throws(()=>C.validate(corrupt));portable(b);
});
test('R25.10.14: local session defers activation through live and report, commits one migration and keeps stale commands atomic',()=>{
 let s=legacy();while(!C.fixture(s))s=round(s);s=go(s,'kickoff',{mode:'live'});const slot=L.forSlot(memory(),1,{autoAdvanced:true});let a=slot.restore(portable(s),true);assert.equal(C.prepareAdvanced(a.state),a.state);while(a.state.phase!=='report'){a=slot.apply(a.raw,{type:'advance',mode:'live'});assert.equal(fmt(a.state),'mf-r25.10.13');}const prev=a,expected=go(a.state,'next');a=slot.apply(a.raw,{type:'next'});assert.equal(fmt(a.state),'mf-r25.10.14');assert.equal(a.state.rev,expected.rev);assert.ok(a.facts.some(f=>f.type==='world.balance.enabled'&&f.day===day(a.state)));const q=structuredClone(a.state);delete q.worldEvolution.balanceFromDay;assert.deepEqual(q,expected);assert.throws(()=>slot.apply(prev.raw,{type:'next'}),/conflict/);assert.equal(slot.raw(),a.raw);portable(a.state);
});
