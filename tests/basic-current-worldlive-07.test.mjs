import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

const opts={country:'AND',manager:'QA',name:'WLIVE QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1};
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function league(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}return s;}
function cups(s){for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);s=cup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
const comps=[['EU','elite'],['EU','federation'],['EU','horizon'],...['SA','NA','AF','AS','OC'].map(r=>[r,'regional'])];
const open=C.createCurrent({...opts,inauguralWorldVersion:1});
let firstEnd,next;
const s1End=()=>firstEnd??=cups(league(open));
const s2=()=>next??=go(s1End(),'season');
test('WLIVE-07: founding flow activates canonical world from S1, without altering old creation/replay',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 assert.match(ui,/C\.createCurrent\(\{\.\.\.founder,identity:founderIdentity\(\),seed,inauguralWorldVersion:1,/);
 const legacy=C.createCurrent(opts),raw=C.pack(legacy);
 assert.equal(legacy.inauguralWorldVersion,undefined);assert.equal(C.globalActive(legacy,1),false);
 assert.equal(C.pack(C.unpack(raw)),raw);
 assert.equal(C.globalActive(open,1),true);assert.equal(C.worldEdition(open,4),true);
 assert.equal(C.worldEdition(open,1),false);
 assert.throws(()=>C.validate({...open,inauguralWorldVersion:2}));
 assert.throws(()=>C.validate({...open,globalGovernanceFromSeason:2}));
});
test('WLIVE-07: initial rating qualifies exactly 321 clubs from 79 associations and no fictitious S0',()=>{
 const raw=C.pack(open);let total=0;const ids=new Set();
 for(const c of Catalog.countries){const b=C.continentalBerths(open,c.code,1);assert.equal(b.sourceSeason,null);assert.ok(b.entries.every(e=>e.source==='initialRating'&&e.id!==C.USER));}
 for(const [r,k] of comps){const v=C.competitionWorldCups(open,k,1,r,open.country)[0];assert.equal(v.source,'scheduledContinental');assert.equal(v.sourceSeason,null);assert.equal(v.qualificationMode,'initialRating');assert.equal(v.winner,null);assert.equal(v.rounds.length,0);assert.ok(v.draw.every(f=>!Object.hasOwn(f,'h')));for(const t of v.clubs){assert.ok(!ids.has(t.id));ids.add(t.id);assert.equal(t.qualification,'initialRating');}total+=v.clubs.length;}
 assert.equal(total,321);const calendar=C.competitionTimeline(open,1);
 assert.equal(calendar.filter(t=>t.kind==='intercontinental').length,3);
 assert.ok(calendar.filter(t=>t.kind==='intercontinental').every(t=>t.status==='reserved'));
 assert.equal(calendar.find(t=>t.kind==='national').status,'confirmed');
 assert.equal(C.pack(open),raw);
});
test('WLIVE-07: all S1 opening continental draws become canonical archives, first Intercontinental has six champions',()=>{
 const s=s1End(),n=s2();assert.equal(s.world.continentalRecords.length,9);
 for(const [r,k] of comps){const a=C.competitionWorldCups(open,k,1,r,open.country)[0],b=C.competitionWorldCups(s,k,1,r,s.country)[0];assert.equal(b.source,'continentalArchive');assert.equal(b.sourceSeason,null);assert.ok(b.winner);assert.deepEqual(a.clubs.map(t=>t.id),b.clubs.map(t=>t.id));assert.equal(b.rounds.flat().length,b.clubs.length-1);assert.deepEqual(C.competitionWorldCups(n,k,1,r,n.country)[0],b);assert.equal(C.competitionWorldCups(n,k,2,r,n.country)[0].sourceSeason,1);}
 const q=C.competitionWorldQualification(s,'intercontinental',1),v=C.competitionWorldCups(s,'intercontinental',1)[0];assert.equal(q.entries.length,6);assert.equal(v.rounds.flat().length,5);assert.ok(v.winner);
 assert.equal(C.seasonNumber(n),2);assert.equal(C.pack(C.unpack(C.pack(n))),C.pack(n));
});
test('WLIVE-07: S1-S4 annual world editions, S4 32-club tournament and save round trip',()=>{
 let s=s2();
 for(let y=2;y<=4;y++){assert.equal(C.seasonNumber(s),y);const calendar=C.competitionTimeline(s,y);assert.ok(calendar.every(e=>e.day>(y-1)*365&&e.day<=y*365));if(y===4){const w=calendar.filter(e=>e.kind==='club-world');assert.equal(w.length,7);assert.ok(w.every(e=>e.status==='reserved'));}
  const end=cups(league(s));const inter=C.competitionWorldCups(end,'intercontinental',y)[0];assert.equal(inter.clubs.length,6);assert.equal(inter.rounds.flat().length,5);
  if(y===4){const q=C.competitionWorldQualification(end,'club-world',y),v=C.competitionWorldCups(end,'club-world',y)[0];assert.equal(q.fromSeason,1);assert.equal(q.entries.length,32);assert.equal(v.groups.length,8);assert.ok(v.groups.every(g=>g.length===4));assert.equal(v.rounds.flat().length,63);assert.ok(v.winner);}
  s=go(end,'season');const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);
 }
 assert.equal(C.seasonNumber(s),5);
});
