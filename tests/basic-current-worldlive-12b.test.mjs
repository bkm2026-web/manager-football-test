import test from 'node:test';
import assert from 'node:assert/strict';
import B from '../js/r24-calendar.js';
import Catalog from '../js/r23-catalog.js';

const rounds=n=>2*(n+n%2-1);
const scenarios=Catalog.countries.flatMap(c=>c.divisions.flatMap((d,i)=>i===c.divisions.length-1?[d.clubs.length,d.clubs.length+1]:[d.clubs.length]));
const kinds=['league','national-super','national','elite','super','intercontinental','club-world'];
test('WLIVE-12B.1: shared windows fit all catalog and founded-club leagues',()=>{
 assert.equal(scenarios.length,253);
 assert.ok(Math.max(...scenarios.map(rounds))<=B.INTERLEAVED_LEAGUE_CAPACITY);
 assert.equal(B.INTERLEAVED_LEAGUE_CAPACITY,74);
 for(const year of [1,2,3,4]){
  const world=year===4,offset=(year-1)*B.SEASON_DAYS,reference=B.interleavedSeasonPlan(year,14,world);
  for(const n of scenarios){
   const plan=B.interleavedSeasonPlan(year,rounds(n),world);
   assert.equal(plan.league.length,rounds(n));
   assert.equal(plan.league[0],offset+(year===1?1:6));
   assert.equal(plan.league.at(-1),offset+309);
   for(const kind of kinds.slice(1))assert.deepEqual(plan[kind],reference[kind]);
   for(const kind of ['federation','horizon','regional'])assert.deepEqual(plan[kind],plan.elite);
   const dates=kinds.flatMap(k=>plan[k]).sort((a,b)=>a-b);
   assert.ok(dates.every((d,i)=>d>offset&&d<=offset+365&&(!i||d-dates[i-1]>=B.INTERLEAVED_MIN_GAP)));
   assert.ok(plan.national.every(d=>d>plan.league[0]&&d<plan.league.at(-1)));
   assert.ok(plan.elite.every(d=>d>plan.league[0]&&d<plan.league.at(-1)));
   assert.ok(plan.super[0]>plan.elite.at(-1));
   assert.ok(plan.intercontinental[0]>plan.super.at(-1));
   assert.equal(plan['club-world'].length,world?7:0);
   if(world)assert.ok(plan['club-world'][0]>plan.intercontinental.at(-1));
  }
 }
});
test('WLIVE-12B.1: chronological round merge without modifying inputs',()=>{
 const plan=B.interleavedSeasonPlan(4,74,true);
 const cursors=kinds.map(kind=>({kind,total:plan[kind].length,played:0})).filter(c=>c.total);
 const raw=JSON.stringify(plan),events=[];
 for(let i=0;i<100;i++){
  const before=JSON.stringify(cursors),next=B.nextInterleavedRound(plan,cursors);
  assert.equal(JSON.stringify(cursors),before);assert.equal(JSON.stringify(plan),raw);
  if(!next)break;
  const c=cursors.find(c=>c.kind===next.kind);
  assert.equal(next.round,c.played+1);assert.equal(next.day,plan[c.kind][c.played]);
  c.played++;events.push(next);
 }
 assert.equal(events.length,kinds.reduce((n,k)=>n+plan[k].length,0));
 assert.ok(events.every((e,i)=>!i||e.day-events[i-1].day>=3));
 assert.equal(events[0].kind,'national-super');
 assert.equal(events.at(-1).kind,'club-world');
 assert.equal(B.nextInterleavedRound(plan,cursors),null);
 const small=B.interleavedSeasonPlan(1,14,false);
 const mixed=[{kind:'league',total:14,played:1},{kind:'national',total:B.cupRounds('national',8),played:0},{kind:'regional',total:B.cupRounds('regional',10),played:0}];
 assert.equal(B.nextInterleavedRound(small,mixed).kind,'league');
 mixed[0].played=14;assert.equal(B.nextInterleavedRound(small,mixed).kind,'national');
});
test('WLIVE-12B.1: invalid cursors and managed collisions rejected; legacy dates unchanged',()=>{
 assert.throws(()=>B.interleavedSeasonPlan(1,75,true),/interleavedCalendar/);
 assert.throws(()=>B.interleavedSeasonPlan(0,14,false),/interleavedCalendar/);
 const plan=B.interleavedSeasonPlan(2,14,false),league={kind:'league',total:14,played:0};
 assert.throws(()=>B.nextInterleavedRound(plan,[league,{kind:'elite',total:3,played:0},{kind:'regional',total:2,played:0}]),/interleavedCollision/);
 assert.throws(()=>B.nextInterleavedRound(plan,[league,{kind:'club-world',total:7,played:0}]),/interleavedCursor/);
 assert.throws(()=>B.nextInterleavedRound(plan,[{...league,played:15}]),/interleavedCursor/);
 assert.throws(()=>B.nextInterleavedRound(plan,[league,league]),/interleavedCursor/);
 assert.throws(()=>B.nextInterleavedRound(plan,[{...league,total:12}]),/interleavedCursor/);
 const s={schedule:Array.from({length:14},()=>[]),round:0,phase:'ready',journey:{season:1,history:[]},competitionBasic:{},domesticGovernanceFromSeason:1,continentalGovernanceFromSeason:1,globalGovernanceFromSeason:1,calendarGovernanceFromSeason:1,teams:Array(8).fill({})};
 const before=JSON.stringify(s),last=B.leagueLastDay(s,1),cup=B.cupDate(s,'national',0,0,1);
 B.interleavedSeasonPlan(1,s.schedule.length,false);
 assert.equal(JSON.stringify(s),before);assert.equal(B.leagueLastDay(s,1),last);assert.equal(B.cupDate(s,'national',0,0,1),cup);
 assert.equal(B.clock(s).day,1);assert.ok(cup>last);
});
