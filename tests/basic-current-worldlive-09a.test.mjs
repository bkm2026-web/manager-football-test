import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import B from '../js/r24-calendar.js';

const opts={country:'AND',manager:'QA',name:'Chronology QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1};
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function league(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}return s;}
function finish(s){s=league(s);for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);s=cup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
const open=C.createCurrent(opts),foreign=Catalog.countries.filter(c=>c.code!==open.country);
test('WLIVE-09A: new careers synchronize foreign league windows and national cup dates',()=>{
 const raw=C.pack(open);assert.equal(open.worldChronologyFromSeason,1);
 for(const c of foreign){
  const v=C.competitionWorldLeague(open,c.code,1,1);
  assert.equal(v.rounds[0].day,B.leagueDay(open,0));
  assert.equal(v.rounds.at(-1).day,B.leagueLastDay(open,1));
  assert.ok(v.rounds.every((r,i)=>i===0||r.day>=v.rounds[i-1].day));
  assert.ok(v.rounds.every(r=>r.status==='scheduled'));
  const q=C.competitionWorldCups(open,'national',1,C.competitionRegion(c.code),c.code)[0];
  assert.deepEqual(q.days,[0,1,2].map(i=>B.cupDate(open,'national',i,0,1)));
  assert.equal(q.winner,null);
 }
 assert.equal(C.pack(open),raw);
});
test('WLIVE-09A: matchday report exposes same-day AI rounds; national cup archive agrees',()=>{
 const report=go(open,C.fixture(open)?'kickoff':'bye',{mode:'full'});
 assert.equal(report.phase,'report');
 const c=foreign[0],v=C.competitionWorldLeague(report,c.code,1,1);
 assert.ok(v.rounds.some(q=>q.day===C.calendarClock(report).day&&q.status==='played'));
 const closed=finish(open);
 for(const c of foreign){const q=C.competitionWorldCups(closed,'national',1,C.competitionRegion(c.code),c.code)[0];assert.equal(q.status,'complete');assert.ok(q.winner);}
 const next=go(closed,'season');
 for(const c of foreign){const r=C.competitionRegion(c.code),a=C.competitionWorldCups(closed,'national',1,r,c.code)[0],b=C.competitionWorldCups(next,'national',1,r,c.code)[0];assert.deepEqual(a.days,b.days);assert.deepEqual(a.rounds,b.rounds);assert.equal(a.winner,b.winner);}
 const raw=C.pack(next);assert.equal(C.pack(C.unpack(raw)),raw);
});
test('WLIVE-09A: older inaugural saves retain prior dates and adopt only at rollover',()=>{
 const old=JSON.parse(JSON.stringify(open));delete old.worldChronologyFromSeason;
 const c=foreign.find(c=>c.divisions[0].clubs.length!==open.teams.length),r=C.competitionRegion(c.code),before=C.competitionWorldCups(old,'national',1,r,c.code)[0].days;
 const next=go(finish(old),'season');assert.equal(next.worldChronologyFromSeason,2);
 assert.deepEqual(C.competitionWorldCups(next,'national',1,r,c.code)[0].days,before);
 assert.deepEqual(C.competitionWorldCups(next,'national',2,r,c.code)[0].days,[0,1,2].map(i=>B.cupDate(next,'national',i,0,2)));
 assert.throws(()=>C.validate({...next,worldChronologyFromSeason:3}));
});
