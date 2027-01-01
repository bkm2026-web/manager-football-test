import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Sponsor QA',seed:42,color:'#15803d'});
const go=(s,type,extra={})=>C.commandCurrent(s,{type,...extra});
const events=s=>s.clubBasic.events.filter(e=>e.kind==='sponsor');
const receipts=s=>s.finance.entries.filter(e=>e.kind==='sponsorIncome');
const action=s=>C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'};
const advance=(s,command=C.commandCurrent)=>command(command(s,action(s)),{type:'next'});
test('UAT11 default sponsor is atomic, manual choices win, historical command is unchanged',()=>{
 const s=make(),raw=C.pack(s),n=C.commandCurrent(s,action(s));
 assert.equal(events(n).length,1);assert.equal(events(n)[0].plan,'local');assert.equal(n.rev,s.rev+1);
 assert.equal(C.pack(s),raw);assert.equal(C.pack(C.unpack(C.pack(n))),C.pack(n));
 assert.equal(events(C.command(s,action(s))).length,0);
 for(const plan of ['local','attendance','performance']){
  const signed=go(make(),'club-sponsor',{plan}),played=C.commandCurrent(signed,action(signed));
  assert.equal(events(played).length,1);assert.equal(events(played)[0].plan,plan);
  const ready=go(played,'next');if(ready.phase==='ready')assert.throws(()=>go(ready,'club-sponsor',{plan:'local'}));
 }
});
test('UAT11 existing unsigned career gets only future receipts; no duplicate or historical rewrite',()=>{
 let s=make();while(C.calendarClock(s).day<=35)s=advance(s,C.command);
 const day=C.calendarClock(s).day,ledger=structuredClone(s.finance.entries);
 assert.equal(receipts(s).length,0);
 s=advance(s);assert.equal(events(s).length,1);assert.equal(events(s)[0].day,day);
 while(C.calendarClock(s).day<=day+36)s=advance(s);
 assert.deepEqual(s.finance.entries.slice(0,ledger.length),ledger);
 assert.equal(events(s).length,1);assert.ok(receipts(s).length>0);assert.ok(receipts(s).every(e=>e.day>day));
});

test('UAT11 renewed Basic after rollover when manager makes no choice',()=>{
 let s=make();while(s.phase==='ready')s=advance(s);
 while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;s=go(s,phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='report'?{}:{mode:'full'});}}
 assert.equal(events(s).length,1);const first=structuredClone(events(s)[0]);s=go(s,'season');assert.equal(C.clubBasic(s).sponsor,null);assert.equal(events(s).length,1);
 if(s.world?.current?.kind==='national-super'){assert.ok(C.cupFixture(s));s=go(s,'cup-kickoff',{mode:'full'});}else{s=C.commandCurrent(s,action(s));}
 assert.equal(events(s).length,2);assert.deepEqual(events(s)[0],first);assert.equal(events(s)[1].plan,'local');assert.ok(events(s)[1].day>=366);assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
});
