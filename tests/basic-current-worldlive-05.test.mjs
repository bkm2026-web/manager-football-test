import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';

const competitions=[['EU','elite'],['EU','federation'],['EU','horizon'],...['SA','NA','AF','AS','OC'].map(r=>[r,'regional'])];
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<30);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function league(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<100);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}return s;}
function cups(s){for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<8);s=cup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
let start,closed,opened,rolled;
function opening(){if(start)return start;let s=C.createCurrent({country:'AND',manager:'QA',name:'WLIVE QA',seed:42,color:'#15803d'});for(const p of C.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=90;s.squad.players[p.id].potential=95;}return start=go(cups(league(s)),'season');}
const view=(s,r,k)=>C.competitionWorldCups(s,k,2,r,s.country)[0];
const ids=v=>v.clubs.map(t=>t.id);
function nationalClosed(){return closed??=cup(go(league(opening()),'cup-open',{kind:'national'}));}
function managedOpened(){return opened??=go(nationalClosed(),'cup-open',{kind:C.worldNavigation(nationalClosed()).next[0]});}
test('WLIVE-05: all eight governed continental draws and calendar dates confirmed on S2 day one',()=>{
 const s=opening(),before=C.pack(s),timeline=C.competitionTimeline(s,2);
 assert.equal(C.seasonNumber(s),2);assert.equal(C.calendarClock(s).seasonDay,1);
 let n=0;
 for(const [r,k] of competitions){const v=view(s,r,k);
  assert.equal(v.source,'scheduledContinental');assert.equal(v.sourceSeason,1);
  assert.equal(v.winner,null);assert.deepEqual(v.rounds,[]);
  assert.deepEqual(ids(v).sort(),C.continentalPool(s,r,k,2).map(t=>t.id).sort());
  assert.deepEqual(v.draw,B.knockoutFixtures(v.clubs,[]));
  assert.ok(v.draw.every(f=>!Object.hasOwn(f,'h')));
  assert.equal(v.byes.length,v.clubs.length-2*v.draw.length);
  const rows=timeline.filter(t=>t.region===r&&t.kind===k);
  assert.deepEqual(rows.map(t=>t.day),v.days);
  assert.equal(rows[0].status,'confirmed');assert.equal(rows[0].matches,v.draw.length);
  assert.ok(rows.slice(1).every(t=>t.status==='reserved'));n+=v.clubs.length;
 }
 assert.equal(n,321);
 assert.deepEqual(C.competitionWorldCups(s,'super',2,'EU',s.country),[]);
 assert.equal(C.pack(s),before);
});
test('WLIVE-05: official AI archives retain the opening draw; public results stay hidden before matchday',()=>{
 const s=nationalClosed(),before=C.pack(s),records=s.world.continentalRecords.filter(q=>q.kind!=='super');
 assert.equal(records.length,7);
 for(const q of records){const v=view(s,q.region,q.kind),initial=view(opening(),q.region,q.kind);
  assert.deepEqual(ids(initial),q.entrants.map(t=>t.id));
  assert.equal(v.source,'continentalLive');assert.equal(v.winner,null);assert.deepEqual(v.rounds,[]);
  assert.deepEqual(v.draw,initial.draw);
 }
 const cur=managedOpened();assert.equal(cur.world.current.kind,'federation');
 assert.deepEqual(cur.world.current.teams.map(t=>t.id),ids(view(opening(),'EU','federation')));
 assert.equal(C.pack(s),before);
});
test('WLIVE-05: S3 rollover preserves all eight canonical S2 draws and archived results',()=>{
 const s=rolled??=go(cups(cup(managedOpened())),'season'),raw=C.pack(s);
 assert.equal(C.seasonNumber(s),3);
 for(const [r,k] of competitions){const v=view(s,r,k);
  assert.equal(v.status,'complete');assert.ok(v.winner);
  assert.deepEqual(ids(v),ids(view(opening(),r,k)));
  assert.equal(v.rounds.flat().length,v.clubs.length-1);
 }
 assert.equal(C.pack(C.unpack(raw)),raw);
});
