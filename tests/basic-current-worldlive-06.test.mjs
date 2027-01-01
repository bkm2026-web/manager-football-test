import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function league(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}return s;}
function cups(s){for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);s=cup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
let start,second,third;
function opening(){if(start)return start;const s=C.createCurrent({country:'AND',manager:'QA',name:'WLIVE QA',seed:42,color:'#15803d'});for(const p of C.user(s).players){for(const k of ['pace','pass','defend','finish','save','stamina'])p[k]=90;s.squad.players[p.id].potential=95;}return start=s;}
function s2(){return second??=go(cups(league(opening())),'season');}
function s3(){return third??=go(cups(league(s2())),'season');}
const foreign=Catalog.countries.filter(c=>c.code!=='AND');
const view=(s,c,y)=>C.competitionWorldCups(s,'national-super',y,C.competitionRegion(c.code),c.code)[0];
test('WLIVE-06: national supercups in all 79 associations use archived standings and cup winners',()=>{
 const s=s2(),before=C.pack(s);let double=0;
 for(const c of Catalog.countries)assert.equal(C.competitionWorldCups(opening(),'national-super',1,C.competitionRegion(c.code),c.code).length,0);
 assert.ok(C.competitionWorldCups(s,'national-super',2,'EU','AND')[0]);
 for(const c of foreign){const r=C.competitionRegion(c.code),v=view(s,c,2),league=C.competitionWorldLeague(s,c.code,1,1),cup=C.competitionWorldCups(s,'national',1,r,c.code)[0];
  const challenger=cup.winner===league.rows[0].id?league.rows[1].id:cup.winner;
  assert.equal(v.source,'worldNationalSuper');assert.equal(v.country,c.code);
  assert.deepEqual(v.clubs.map(t=>t.id),[league.rows[0].id,challenger]);
  assert.deepEqual(v.domesticSources,{season:1,champion:league.rows[0].id,cupWinner:cup.winner,challenger});
  assert.deepEqual(v.days,[366]);assert.equal(v.rounds.length,0);assert.equal(v.winner,null);
  assert.ok(v.draw.length===1&&!Object.hasOwn(v.draw[0],'h'));
  if(cup.winner===league.rows[0].id)double++;
 }
 assert.equal(foreign.length,78);assert.ok(double>0);assert.equal(C.pack(s),before);
});
test('WLIVE-06: national supercup archive is reproducible and never simulates the managed club abroad',()=>{
 const s=s3(),before=C.pack(s);
 for(const c of foreign){const v=view(s,c,2);
  assert.equal(v.status,'complete');assert.equal(v.rounds.length,1);assert.ok(v.winner);
  assert.ok(v.clubs.every(t=>t.country===c.code&&t.id!==C.USER));
  assert.deepEqual(v,view(s,c,2));
  assert.deepEqual(v.clubs,view(s2(),c,2).clubs);
 }
 assert.equal(C.pack(s),before);
});
test('WLIVE-06: world calendar reserves slots without revealing unplayed continental champions',()=>{
 const s=s3(),before=C.pack(s);assert.ok(C.globalActive(s,3));
 assert.equal(C.competitionWorldQualification(s,'intercontinental',3),null);
 assert.deepEqual(C.competitionWorldCups(s,'intercontinental',3),[]);
 const windows=C.competitionTimeline(s,3).filter(t=>t.kind==='intercontinental');
 assert.equal(windows.length,3);assert.ok(windows.every(t=>t.status==='reserved'&&t.matches===null));
 assert.equal(C.pack(s),before);
 const closed=cup(go(league(s),'cup-open',{kind:'national'}));
 assert.equal(C.competitionWorldQualification(closed,'intercontinental',3),null);
 const next=go(cups(closed),'season'),q=C.competitionWorldQualification(next,'intercontinental',3),v=C.competitionWorldCups(next,'intercontinental',3)[0];
 assert.equal(q.entries.length,6);assert.equal(new Set(q.entries.map(t=>t.region)).size,6);
 assert.equal(v.rounds.flat().length,5);assert.ok(v.winner);
 assert.deepEqual(v.clubs.map(t=>t.id).sort(),q.entries.map(t=>t.id).sort());
 const raw=C.pack(next);assert.equal(C.pack(C.unpack(raw)),raw);
});
test('WLIVE-06: current and archived Club World groups match canonical records and four-edition cycle',()=>{
 const read=n=>C.unpack(readFileSync(new URL('../docs/r25-10-32-qa/fixtures/'+n+'.json',import.meta.url),'utf8'));
 for(const name of ['managed-ready','managed-report','ai-archived']){
  const s=read(name),q=C.competitionWorldQualification(s,'club-world',5),v=C.competitionWorldCups(s,'club-world',5)[0];
  assert.equal(q.entries.length,32);assert.equal(q.fromSeason,2);
  assert.equal(v.groups.length,8);assert.ok(v.groups.every(g=>g.length===4));
  assert.deepEqual(v,C.competitionCups(s,'club-world',5)[0]);
  assert.equal(C.competitionWorldQualification(s,'club-world',4),null);
  assert.deepEqual(C.competitionWorldCups(s,'club-world',4),[]);
 }
});
