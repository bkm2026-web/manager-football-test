import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function cup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<40);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function finish(s){s=cup(s);for(let i=0;s.phase!=='complete';i++){assert.ok(i<120);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<12);s=cup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
const open=C.createCurrent({country:'AND',manager:'QA',name:'WLIVE QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1});
let state;
const ready=()=>state??=go(finish(go(finish(open),'season')),'season');
const foreign=Catalog.countries.filter(c=>c.code!==open.country);
test('WLIVE-08: compact foreign national and supercup archives persist exactly two completed editions',()=>{
 const s=ready(),raw=C.pack(s),a=s.foreignCupArchive;assert.equal(a.fromSeason,1);assert.equal(a.seasons.length,2);
 for(const c of foreign){const r=C.competitionRegion(c.code);for(let y=1;y<=2;y++){const v=C.competitionWorldCups(s,'national',y,r,c.code)[0];assert.equal(v.source,'worldNationalArchive');assert.equal(v.rounds.flat().length,7);assert.ok(v.winner);assert.equal(a.seasons[y-1].countries[c.code][0][0].length,8);}
  assert.equal(a.seasons[0].countries[c.code][1],null);const v=C.competitionWorldCups(s,'national-super',2,r,c.code)[0];assert.equal(v.source,'worldSuperArchive');assert.equal(v.rounds.length,1);assert.ok(v.winner);
 }
 assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(C.pack(s),raw);assert.ok(JSON.stringify(a).length<50000);
});
test('WLIVE-08: trophy views match archived champions, restrict edition and never mutate state',()=>{
 const s=ready(),raw=C.pack(s);assert.equal(C.clubTrophies(open,'AND',C.USER).total,0);
 for(const c of foreign){const r=C.competitionRegion(c.code);for(let y=1;y<=2;y++){const v=C.competitionWorldCups(s,'national',y,r,c.code)[0],q=C.clubTrophies(s,c.code,v.winner,y);assert.ok(q.entries.some(e=>e.kind==='national'&&e.season===y&&e.source==='worldNationalArchive'));assert.ok(q.entries.every(e=>e.season<=y));assert.equal(q.total,q.groups.reduce((n,g)=>n+g.total,0));}const v=C.competitionWorldCups(s,'national-super',2,r,c.code)[0];assert.ok(C.clubTrophies(s,c.code,v.winner,2).entries.some(e=>e.kind==='national-super'&&e.season===2));}
 for(const r of ['EU','SA','NA','AF','AS','OC']){const k=r==='EU'?'elite':'regional',v=C.competitionWorldCups(s,k,1,r,s.country)[0],w=v.clubs.find(t=>t.id===v.winner);assert.ok(C.clubTrophies(s,w.country,w.id,1).entries.some(e=>e.kind===k&&e.season===1));}
 const v=C.competitionWorldCups(s,'intercontinental',1)[0],w=v.clubs.find(t=>t.id===v.winner);assert.ok(C.clubTrophies(s,w.country,w.id,1).entries.some(e=>e.kind==='intercontinental'));
 assert.equal(C.pack(s),raw);
});
test('WLIVE-08: malformed cup archive rejected; pre-archive saves retain original replay',()=>{
 const s=ready(),bad=JSON.parse(JSON.stringify(s));bad.foreignCupArchive.seasons[0].countries[foreign[0].code][0][1].pop();assert.throws(()=>C.validate(bad));
 const legacy=JSON.parse(JSON.stringify(s));delete legacy.foreignCupArchive;const raw=C.pack(legacy);assert.equal(C.pack(C.unpack(raw)),raw);
 const v=C.competitionWorldCups(legacy,'national',1,C.competitionRegion(foreign[0].code),foreign[0].code)[0];assert.equal(v.source,'worldNationalLive');
});
