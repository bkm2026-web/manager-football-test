import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import Catalog from '../js/r23-catalog.js';
import I from '../js/r24-interleaved-admission.js';

const opts={country:'AND',manager:'QA',name:'Interleave QA',color:'#15803d',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:2};
function audit(s){
 const raw=C.pack(s),plan=I.planSeason(s,C,B,Catalog);
 assert.equal(plan.associations,79);
 assert.equal(plan.continental.length,8);
 assert.equal(plan.sourceSeason,plan.season===1?null:plan.season-1);
 const entries=plan.continental.flatMap(p=>p.entrants);
 assert.equal(new Set(entries.map(e=>e.id)).size,entries.length);
 for(const p of plan.continental){
  assert.deepEqual(p.entrants.map(e=>e.id).sort(),C.continentalPool(s,p.region,p.kind,plan.season).map(e=>e.id).sort());
  assert.equal(p.days.length,B.cupRounds(p.kind,p.entrants.length));
 }
 assert.equal(plan.managedKey,plan.continental.find(p=>p.entrants.some(e=>e.id===C.USER))?.key??null);
 assert.ok(plan.events.every((e,i)=>!i||e.day-plan.events[i-1].day>=3));
 assert.equal(plan.events.filter(e=>e.kind==='league').length,s.schedule.length);
 assert.equal(plan.events.filter(e=>e.kind==='national').length,3);
 const counts={};
 for(const e of plan.events){assert.deepEqual(I.nextRound(plan,counts),e);counts[e.key]=e.round;}
 assert.equal(I.nextRound(plan,counts),null);
 assert.throws(()=>I.nextRound(plan,{national:1}),/interleaveSkippedRound/);
 assert.equal(C.pack(s),raw);
 return plan;
}
test('WLIVE-12B.4A: actual inaugural qualifications and one chronological round sequence',()=>{
 const s=C.createCurrent(opts),p=audit(s);
 assert.equal(p.managedKey,null);
 assert.equal(p.continental.flatMap(x=>x.entrants).length, Catalog.countries.reduce((n,c)=>n+C.qualificationSlots(c.code).reduce((a,q)=>a+q.to-q.from+1,0),0));
 const first=Math.min(...p.continental.flatMap(x=>x.days)),before=I.dueBackground(p,first-1);
 assert.deepEqual(before,[]);
 const cursors={},seen=new Set(),lastDay=p.season*365;
 for(let day=first;day<=lastDay;day++){
  for(const r of I.dueBackground(p,day,cursors)){
   assert.equal(r.day,day);
   const id=r.key+':'+r.round;assert.ok(!seen.has(id));seen.add(id);cursors[r.key]=r.round;
  }
 }
 assert.equal(seen.size,p.continental.reduce((n,x)=>n+x.days.length,0));
 assert.deepEqual(I.dueBackground(p,lastDay,cursors),[]);
 assert.throws(()=>I.dueBackground(p,first-1,{[p.continental[0].key]:1}),/interleaveFutureResult/);
 assert.throws(()=>I.planSeason(s,{...C,continentalBerths:(state,code,year)=>code==='AND'?null:C.continentalBerths(state,code,year)},B,Catalog),/interleaveQualificationPending/);
 assert.throws(()=>I.planSeason({...s,inauguralWorldVersion:undefined},C,B,Catalog),/interleavePolicy/);
});
test('WLIVE-12B.4A: actual season rollover supplies archived qualification before any new fixture',()=>{
 let s=C.createCurrent(opts),closed=false;
 for(let i=0;i<145;i++){
  const c=s.world?.current;
  const a=c&&c.status!=='complete'?c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}:s.phase==='ready'?{type:C.fixture(s)?'kickoff':'bye',mode:'full'}:s.phase==='report'?{type:'next'}:C.worldNavigation(s).next.length?{type:'cup-open',kind:C.worldNavigation(s).next[0]}:{type:'season'};
  s=C.commandCurrent(s,a);
  if(a.type==='season'){closed=true;break;}
 }
 assert.ok(closed);assert.equal(C.seasonNumber(s),2);assert.equal(s.round,0);
 const p=audit(s),q=C.continentalBerths(s,s.country,2);
 assert.equal(p.sourceSeason,1);
 assert.equal(p.managedKey,q.entries.some(e=>e.id===C.USER)?C.competitionRegion(s.country)+':'+q.entries.find(e=>e.id===C.USER).kind:null);
 assert.ok(p.continental.flatMap(x=>x.entrants).every(x=>['league','nationalCup'].includes(x.source)));
 assert.ok(I.dueBackground(p,730).every(x=>x.key!==p.managedKey));
});
test('WLIVE-12B.4A: all catalog divisions reserve separated dates for maximum continental bracket',()=>{
 let cases=0;
 for(const year of [1,2,4])for(const c of Catalog.countries)for(const d of c.divisions)for(const n of [d.clubs.length,d.clubs.length+1]){
  const len=2*(n+n%2-1),p=B.interleavedSeasonPlan(year,len,year===4);
  const all=[...p.league,...p['national-super'],...p.national,...p.elite,...p.super,...p.intercontinental,...p['club-world']].sort((a,b)=>a-b);
  assert.ok(all.every((v,i)=>!i||v-all[i-1]>=3));assert.ok(all.at(-1)<=year*365);
  const active=p.elite.filter(x=>x>p.league[0]&&x<p.league.at(-1));
  assert.equal(active.length,7);cases++;
 }
 assert.equal(cases,1044);
});
