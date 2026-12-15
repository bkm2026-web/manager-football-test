import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import Catalog from '../js/r23-catalog.js';
import I from '../js/r24-interleaved-admission.js';
const opts={"country":"AND","manager":"QA","name":"Continental Checkpoint QA","color":"#15803d","seed":42,"globalCapitalVersion":1,"globalEconomyVersion":1,"inauguralWorldVersion":1,"nationalBlockVersion":2};
test('WLIVE-12B.4B1: eight canonical AI brackets, actual engine, checkpoint after every round',()=>{
 const s=C.createCurrent(opts),raw=C.pack(s),plan=I.planSeason(s,C,B,Catalog);
 let played=0,rounds=0;
 for(const p of plan.continental){
  let checkpoint=C.openContinentalCheckpoint(s,p.region,p.kind);
  assert.deepEqual(checkpoint.days,p.days);
  const initial=JSON.stringify(checkpoint),all=C.advanceContinentalCheckpoint(s,checkpoint,365);
  assert.equal(JSON.stringify(checkpoint),initial);
  assert.equal(all.record.rounds.flat().length,p.entrants.length-1);
  assert.ok(all.record.winner);assert.ok(all.record.rounds.flat().every(f=>Array.isArray(f.minutes)));
  for(const day of p.days){
   const before=C.advanceContinentalCheckpoint(s,checkpoint,day-1);
   assert.deepEqual(before.rounds,[]);
   const step=C.advanceContinentalCheckpoint(s,before.checkpoint,day);
   assert.equal(step.rounds.length,1);assert.equal(step.rounds[0].day,day);
   checkpoint=JSON.parse(JSON.stringify(step.checkpoint));
   assert.deepEqual(C.advanceContinentalCheckpoint(s,checkpoint,day).rounds,[]);
   played+=step.rounds[0].fixtures.length;rounds++;
  }
  assert.deepEqual(C.advanceContinentalCheckpoint(s,checkpoint,365).record,all.record);
  assert.throws(()=>C.advanceContinentalCheckpoint(s,checkpoint,p.days[0]-1),/continentalCheckpointDay/);
  const tampered=JSON.parse(initial);tampered.days[0]++;
  assert.throws(()=>C.advanceContinentalCheckpoint(s,tampered,365),/state/);
  const future=JSON.parse(initial);future.throughDay=p.days[0];
  assert.throws(()=>C.advanceContinentalCheckpoint(s,future,365),/state/);
 }
 assert.equal(played,plan.continental.reduce((n,p)=>n+p.entrants.length-1,0));
 assert.equal(rounds,plan.continental.reduce((n,p)=>n+p.days.length,0));
 assert.equal(C.pack(s),raw);
});
test('WLIVE-12B.4B1: old policy stays runnable, all eight canonical archives and rollover',()=>{
 let s=C.createCurrent(opts),closed=false;
 for(let i=0;i<145;i++){
  const c=s.world?.current;
  const a=c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};
  s=C.commandCurrent(s,a);
  if(a.type==='season'){closed=true;break;}
 }
 assert.ok(closed);assert.equal(C.seasonNumber(s),2);
 assert.equal(JSON.parse(C.pack(s)).format,'mf-r25.10.45-nationalinterleave2');
 assert.equal(s.world.continentalRecords.filter(q=>q.season===1&&q.kind!=='super').length,8);
 assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
});
