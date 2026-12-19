import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';

const kinds=['super','intercontinental','club-world'];
function run(country,strength,name){
 const opts={country,manager:'QA',name,color:'#15803d',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1};
 let s=C.createCurrent(opts),steps=0,managed=[],restores=0,receipts=0,aiSteps=0,compactBytes=0;
 // QA-only stronger squad to cover genuine qualification paths, not a balance change.
 for(const p of C.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=strength;s.squad.players[p.id].potential=95;}C.validate(s);
 const worldId='qa:followon:'+country,context=K.legacyAuthority(worldId).context(K.FOUNDER),unique=new Set();
 const map=new Map(),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 while(C.seasonNumber(s)<5&&steps++<600){
  const prev=s,plan=C.progression(s),a=plan.action,oldDay=B.clock(s).day,year=C.seasonNumber(s);
  if(a.type==='world-next'){
   assert.throws(()=>C.commandCurrent(s,{type:'season'}),/followOnRequired/);
   assert.ok(plan.day>oldDay);
  }
  const out=K.executeCurrent(s,K.intent(worldId,s.rev,'cmd:'+steps,a),context);s=out.nextState;
  assert.ok(B.clock(s).day>=oldDay);assert.equal(s.finance.throughDay,B.clock(s).day);
  for(const f of out.facts.filter(x=>x.type==='fixture.finalized')){
   const id=JSON.stringify(f.fixture),p=JSON.parse(f.fixture.id);assert.ok(!unique.has(id));unique.add(id);
   if(/^cup:(EU:super|GLOBAL:)/.test(p[1]))receipts++;
  }
  if(a.type==='world-next'){
   aiSteps++;assert.equal(B.clock(s).day,plan.day);assert.equal(C.seasonNumber(s),year);
   const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);restores++;
   const v=C.competitionWorldCups(s,plan.kind,year,plan.kind==='super'?'EU':C.competitionRegion(s.country),s.country)[0];
   assert.ok(v);assert.equal(v.rounds.length,plan.round);assert.equal(!!v.winner,plan.round===v.days.length);
   if(s.world.pendingFollowOn){
    const bad=JSON.parse(JSON.stringify(s));bad.world.pendingFollowOn.rounds.pop();assert.throws(()=>C.validate(bad));
    const moved=JSON.parse(JSON.stringify(s));moved.world.followOnDay++;assert.throws(()=>C.validate(moved));
    if(!compactBytes){
     const packed=Z.compress(raw);assert.equal(Z.expand(packed),raw);compactBytes=packed.length;
     const slot=L.forCurrentSlot(adapter,1);const saved=slot.restore(packed);assert.equal(C.pack(saved.state),raw);
     assert.equal(C.pack(L.forCurrentSlot(adapter,1).read().state),raw);
    }
   }
  }
  if(a.type==='cup-kickoff'&&kinds.includes(prev.world?.current?.kind)){
   managed.push([year,prev.world.current.kind,prev.world.current.rounds.length+1]);
   const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);restores++;
  }
 }
 assert.equal(C.seasonNumber(s),5);assert.equal(JSON.parse(C.pack(s)).format,'mf-r25.10.51-stadium1');
 assert.equal(s.world.followOnDay,undefined);assert.equal(s.world.pendingFollowOn,undefined);assert.ok(compactBytes>0);
 const all=[...(s.world.continentalRecords||[]).filter(q=>q.kind==='super'),...(s.world.globalRecords||[])];
 assert.equal(receipts,all.reduce((n,q)=>n+q.rounds.flat().length,0));
 const combined=[...all,...s.world.history.filter(q=>kinds.includes(q.kind))];
 for(let y=1;y<=4;y++){
  assert.equal(combined.filter(q=>q.season===y&&q.kind==='super').length,1);
  assert.equal(combined.filter(q=>q.season===y&&q.kind==='intercontinental').length,1);
  assert.equal(combined.filter(q=>q.season===y&&q.kind==='club-world').length,y===4?1:0);
 }
 const world=combined.find(q=>q.season===4&&q.kind==='club-world');assert.equal(world.rounds.length,7);assert.equal(world.rounds.flat().length,63);
 // Confirm the sporting qualification separately from the seeded path.
 if(country==='CAN'){
  for(let season=1;season<=4;season++){
   const domestic=s.world.history.find(q=>q.season===season&&q.kind==='regional');
   const regional=domestic||s.world.continentalRecords.find(q=>q.season===season&&q.region==='NA'&&q.kind==='regional');
   const global=combined.find(q=>q.season===season&&q.kind==='intercontinental');
   assert.ok(regional?.winner);
   assert.ok(global.entrants.some(t=>t.id===regional.winner));
   assert.equal(global.entrants.some(t=>t.id===s.clubId),regional.winner===s.clubId);
   if(season===3){
    assert.equal(s.journey.history[1].rank,2);
    assert.equal(regional.winner,'USA:1:6');
    assert.equal(global.rounds.flat().length,5);
   }
  }
 }
 // Reconcile every managed kickoff with the archived fixture, including
 // the exact elimination round. Background fixtures are counted above.
 const played=s.world.history.filter(q=>kinds.includes(q.kind)).flatMap(q=>
  q.rounds.flatMap((rs,i)=>rs.filter(f=>[f.home,f.away].includes(s.clubId)).map(()=>[q.season,q.kind,i+1])));
 assert.deepEqual(managed,played);
 return {country,steps,managed,restores,receipts,aiSteps,compactBytes,archives:all.map(q=>[q.season,q.kind,q.rounds.length,q.rounds.flat().length])};
}
test('WLIVE-12B.4C: four-season AI chronology, no early rollover, actual World Club groups and knockouts',()=>{
 const r=run('AND',90,'Follow-on QA');assert.equal(r.receipts,87);assert.equal(r.aiSteps,23);assert.equal(r.managed.length,0);console.log('WLIVE-12B.4C AI',JSON.stringify(r));
});
test('WLIVE-12B.4C: qualified managed Intercontinental and Club World, elimination and rollover',()=>{
 const r=run('CAN',95,'Follow-on Managed QA');
 // MGMT-27: this seed finishes second in Canada in S2. Three AI-only
 // Intercontinentals (five matches each) and four European Super Cups.
 assert.deepEqual(r.managed,[
  [2,'intercontinental',1],[2,'intercontinental',2],[2,'intercontinental',3],
  [4,'club-world',1],[4,'club-world',2],[4,'club-world',3]
 ]);
 assert.equal(r.receipts,19);
 assert.equal(r.aiSteps,13);
 console.log('WLIVE-12B.4C managed',JSON.stringify(r));
});
