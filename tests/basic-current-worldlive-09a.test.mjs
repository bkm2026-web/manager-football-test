import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import B from '../js/r24-calendar.js';
import {readFileSync} from 'node:fs';
const uiSource=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const progressSource=uiSource.slice(uiSource.indexOf('function careerProgress(s)'),uiSource.indexOf('async function advanceCareer()'));
const dateSource=uiSource.slice(uiSource.indexOf('function sportingDate(day)'),uiSource.indexOf('const sportingDateTag='));
assert.ok(dateSource.startsWith('function sportingDate(day)'));
const progress=new Function('C','root','tr','cupActive','cupName','button','esc',dateSource+progressSource+';return {careerProgress,careerCupRequired,careerEndActions,sportingDate};')(C,{MFWCalendar:B},(ro,en)=>en,s=>s.world?.current,k=>k,(a,l,p)=>a+':'+l+'; ',String);

const opts={country:'AND',manager:'QA',name:'Chronology QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1};
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function league(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);const p=progress.careerProgress(s);if(s.phase==='ready'&&!C.fixture(s)){assert.equal(p.type,'bye');const old=s.round;s=go(s,'bye');assert.equal(s.round,old+1);assert.equal(progress.careerProgress(s).type,'next');s=go(s,'next');assert.equal(s.round,old+1);}else{s=go(s,s.phase==='ready'?'kickoff':'next',{mode:'full'});}}return s;}
function finish(s){s=league(s);for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);const p=progress.careerProgress(s);assert.equal(p.type,'cup-open');assert.equal(p.kind,C.worldNavigation(s).next[0]);const end=progress.careerEndActions(s),plan=C.progression(s);assert.ok(!end.includes('season:'));assert.ok(end.includes('data-mfw-flow-next-day="'+plan.day+'"'));assert.ok(end.includes('<small>'+progress.sportingDate(plan.day)+'</small>'));s=cup(go(s,p.type,{kind:p.kind}));}assert.equal(progress.careerProgress(s).type,'season');assert.equal(progress.careerProgress(s).label,'Start season '+(C.seasonNumber(s)+1));const rollover=progress.careerEndActions(s),nextDay=C.progression(s).day;assert.ok(rollover.includes('data-mfw-flow-next-day="'+nextDay+'"'));assert.ok(rollover.includes('<small>S'+(C.seasonNumber(s)+1)+' · Day 1</small>'));return s;}
const open=C.createCurrent(opts),foreign=Catalog.countries.filter(c=>c.code!==open.country);
test('WLIVE-09A: new careers synchronize foreign league windows and national cup dates',()=>{
 const raw=C.pack(open);assert.equal(open.worldChronologyFromSeason,1);
 const clock=C.competitionWorldClock(open);assert.equal(clock.day,C.calendarClock(open).day);assert.equal(clock.settled,false);assert.equal(clock.managerDay,clock.day);
 assert.deepEqual(C.competitionWorldLeagueDates(open,open.country,1,open.tier),[]);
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
 const active=C.competitionTimeline(report,1).find(r=>r.kind==='league'&&r.round===1);assert.equal(active.status,'played');assert.equal(active.day,C.calendarClock(report).day);
 assert.equal(C.competitionWorldLeague(report,report.country,1,report.tier,true).rounds[0].day,active.day);assert.equal(C.competitionWorldClock(report).settled,false);
 const c=foreign[0],v=C.competitionWorldLeague(report,c.code,1,1);
 assert.ok(v.rounds.some(q=>q.day===C.calendarClock(report).day&&q.status==='played'));
 const closed=finish(open),closedRaw=C.pack(closed),managerClock=C.calendarClock(closed),worldClock=C.competitionWorldClock(closed);
 assert.equal(worldClock.settled,true);assert.equal(worldClock.managerDay,managerClock.day);assert.ok(worldClock.day>managerClock.day);assert.ok(worldClock.day<=365);
 const timeline=C.competitionTimeline(closed,1),final=timeline.filter(r=>r.kind==='intercontinental'&&r.status==='played').at(-1);
 assert.ok(final);assert.equal(worldClock.day,final.day);assert.ok(timeline.filter(r=>r.status==='played').every(r=>r.day<=worldClock.day));
 assert.deepEqual(C.competitionWorldCups(closed,'national',1)[0].days,[0,1,2].map(i=>B.cupDate(closed,'national',i,0,1)));
 assert.equal(C.pack(closed),closedRaw);assert.deepEqual(C.calendarClock(closed),managerClock);
 for(const c of foreign){const q=C.competitionWorldCups(closed,'national',1,C.competitionRegion(c.code),c.code)[0];assert.equal(q.status,'complete');assert.ok(q.winner);}
 const next=go(closed,progress.careerProgress(closed).type);assert.equal(C.seasonNumber(next),2);assert.equal(C.competitionWorldClock(next).settled,false);assert.equal(C.competitionWorldClock(next).day,C.calendarClock(next).day);
 for(const c of [Catalog.countries.find(c=>c.code===next.country),foreign[0]])for(const d of c.divisions){const dates=C.competitionWorldLeagueDates(next,c.code,1,d.tier),league=C.competitionWorldLeague(next,c.code,1,d.tier),n=league.clubs.length;assert.equal(dates.length,2*(n+n%2-1));assert.equal(dates[0].day,B.leagueDay(open,0));assert.equal(dates.at(-1).day,B.leagueLastDay(next,1));assert.ok(dates.every(r=>r.status==='archived'&&r.matches===null&&!Object.hasOwn(r,'fixtures')));}
 assert.deepEqual(C.competitionWorldCups(next,'national',1)[0].days,C.competitionWorldCups(closed,'national',1)[0].days);
 for(const c of foreign){const r=C.competitionRegion(c.code),a=C.competitionWorldCups(closed,'national',1,r,c.code)[0],b=C.competitionWorldCups(next,'national',1,r,c.code)[0];assert.deepEqual(a.days,b.days);assert.deepEqual(a.rounds,b.rounds);assert.equal(a.winner,b.winner);}
 const raw=C.pack(next);assert.equal(C.pack(C.unpack(raw)),raw);
});
test('WLIVE-09A: older inaugural saves retain prior dates and adopt only at rollover',()=>{
 const old=JSON.parse(JSON.stringify(open));delete old.worldChronologyFromSeason;
 assert.equal(C.competitionWorldClock(old).settled,false);assert.equal(C.competitionWorldClock(old).day,C.calendarClock(old).day);
 const c=foreign.find(c=>c.divisions[0].clubs.length!==open.teams.length),r=C.competitionRegion(c.code),before=C.competitionWorldCups(old,'national',1,r,c.code)[0].days;
 const next=go(finish(old),'season');assert.equal(next.worldChronologyFromSeason,2);
 assert.deepEqual(C.competitionWorldCups(next,'national',1,r,c.code)[0].days,before);
 assert.deepEqual(C.competitionWorldCups(next,'national',2,r,c.code)[0].days,[0,1,2].map(i=>B.cupDate(next,'national',i,0,2)));
 assert.throws(()=>C.validate({...next,worldChronologyFromSeason:3}));
});
