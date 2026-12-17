import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import B from '../js/r24-calendar.js';

const opts={manager:'QA',name:'QA Calendar 13',color:'#15803d',seed:42,inauguralWorldVersion:1,globalCapitalVersion:1,globalEconomyVersion:1};
const founded=country=>C.createCurrent({...opts,country,nationalBlockVersion:5});

test('WLIVE-13A: every active division and national cup is visible on the first day without invented results',()=>{
 const s=founded('ROU'),raw=C.pack(s);
 assert.equal(B.clock(s).day,1);
 let leagues=0,cups=0,rounds=0,fixtures=0;
 for(const country of Catalog.countries){
  for(const division of country.divisions){
   const label=country.code+'/'+division.tier;
   // The current-season competition view is authoritative; the dates-only
   // endpoint intentionally serves archived seasons and returns [] here.
   const v=C.competitionWorldLeague(s,country.code,1,division.tier),n=v.clubs.length;
   assert.equal(v.rows.length,n,label);
   assert.equal(v.rounds.length,2*(n+n%2-1),label);
   assert.equal(v.rounds[0].day,1,label);
   assert.equal(v.playedRounds,0,label);
   assert.equal(v.complete,false,label);
   for(const [i,r] of v.rounds.entries()){
    assert.equal(r.status,'scheduled',label);
    assert.ok(r.day>=1&&r.day<=B.SEASON_DAYS&&(i===0||r.day>=v.rounds[i-1].day),label);
    assert.equal(r.fixtures.length,Math.floor(n/2),label);
    fixtures+=r.fixtures.length;
   }
   leagues++;rounds+=v.rounds.length;
  }
  const q=C.competitionWorldCups(s,'national',1,C.competitionRegion(country.code),country.code)[0];
  assert.ok(q&&q.days.length,country.code);
  assert.equal(q.winner,null,country.code);
  assert.equal(q.rounds.length,0,country.code);
  assert.ok(q.days.every((d,i)=>d>=1&&d<=B.SEASON_DAYS&&(i===0||d>=q.days[i-1])),country.code);
  cups++;
 }
 assert.equal(leagues,Catalog.countries.reduce((n,c)=>n+c.divisions.length,0));
 assert.equal(cups,Catalog.countries.length);
 const follow=C.competitionTimeline(s,1).filter(x=>['super','intercontinental','club-world'].includes(x.kind));
 assert.deepEqual(follow.map(x=>[x.kind,x.day,x.status]),[['super',321,'reserved'],['intercontinental',325,'reserved'],['intercontinental',329,'reserved'],['intercontinental',333,'reserved']]);
 assert.equal(C.pack(s),raw);
 console.log('WLIVE-13A opening world',JSON.stringify({countries:cups,leagues,rounds,fixtures}));
});

test('WLIVE-13A: normal unboosted founders across regions, small and long leagues; old policy remains readable',()=>{
 const old=C.createCurrent({...opts,country:'ROU'}),oldRaw=C.pack(old);
 assert.equal(old.followOnFromSeason,undefined);
 for(const country of ['ROU','ENG','ALG','BRA','USA','JPN','AUS','GIB','AND']){
  const s=founded(country),p=C.simulationStep(s);
  assert.equal(s.followOnFromSeason,1,country);
  assert.equal(B.clock(s).day,1,country);
  assert.equal(p.kind,'league',country);
  assert.equal(p.count,1,country);
  const next=C.commandCurrent(s,p.action);
  assert.equal(next.phase,'report',country);
  assert.equal(next.finance.throughDay,B.clock(next).day,country);
  assert.equal(B.clock(next).day,1,country);
  const raw=C.pack(next);
  assert.equal(JSON.parse(raw).format,next.tier<4&&next.clubBasic.events.some(e=>e.kind==='match'&&e.home)?'mf-r25.10.51-stadium1':'mf-r25.10.50-commercial2',country);
  assert.equal(C.pack(C.unpack(raw)),raw,country);
 }
 assert.equal(C.pack(C.unpack(oldRaw)),oldRaw);
 assert.equal(C.pack(old),oldRaw);
 assert.equal(C.unpack(oldRaw).followOnFromSeason,undefined);
});
