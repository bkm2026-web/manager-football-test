import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'World Cups QA',seed:42,color:'#15803d'});
test('WLIVE-03: all 79 national cups are drawn and scheduled from S1 day 1 without leaking results',()=>{
 const s=make(),raw=C.pack(s);let n=0;
 for(const c of Catalog.countries){
  const v=C.competitionWorldCups(s,'national',1,C.competitionRegion(c.code),c.code)[0];
  assert.ok(v&&v.clubs.length===8,c.code);assert.equal(v.days.length,3,c.code);
  assert.equal(v.rounds.length,0,c.code);assert.equal(v.draw.length,4,c.code);
  assert.equal(new Set(v.clubs.map(t=>t.id)).size,8,c.code);
  assert.ok(v.days.every(d=>Number.isSafeInteger(d)&&d>1&&d<=365));
  if(c.code===s.country)assert.equal(v.source,'scheduledNational');
  else {assert.equal(v.source,'worldNationalLive');assert.equal(v.clubs.some(t=>t.id===C.USER),false);}
  n++;
 }
 assert.equal(n,79);assert.equal(C.pack(s),raw);
});
test('WLIVE-03: S1 continental brackets in six regions draw actual D1 clubs, with one unique berth per club',()=>{
 const s=make(),raw=C.pack(s);
 for(const r of ['EU','SA','NA','AF','AS','OC']){
  const seen=new Set(),kinds=r==='EU'?['elite','federation','horizon']:['regional'];
  for(const kind of kinds){
   const v=C.competitionWorldCups(s,kind,1,r,s.country)[0];
   assert.ok(v&&v.clubs.length>=2,r+kind);assert.ok(v.days.at(-1)<=365);
   assert.equal(v.rounds.length,0);assert.ok(v.draw.length>0);
   for(const t of v.clubs){assert.ok(!seen.has(t.id),'duplicate berth '+t.id);seen.add(t.id);assert.ok(Catalog.countries.find(c=>c.code===t.country).divisions[0].clubs.some(q=>q.id===t.id));}
  }
 }
 assert.equal(C.pack(s),raw);
});
test('WLIVE-03: staged AI results obey dates; opening a cup cannot mutate the save',()=>{
 let s=make();const r='OC',code='NZL',kind='regional',raw=C.pack(s);
 let v=C.competitionWorldCups(s,kind,1,r,code)[0];assert.equal(v.rounds.length,0);
 assert.ok(v.draw.every(f=>!Object.hasOwn(f,'h')));
 for(let i=0;i<42&&s.phase!=='complete';i++){
  if(C.fixture(s))s=C.commandCurrent(s,{type:'kickoff',mode:'full'});else s=C.commandCurrent(s,{type:'bye'});
  s=C.commandCurrent(s,{type:'next'});
 }
 v=C.competitionWorldCups(s,kind,1,r,code)[0];const day=C.calendarClock(s).day;
 assert.equal(v.rounds.length,v.days.filter(d=>d<day).length);
 assert.ok(v.rounds.flat().every(m=>Number.isInteger(m.h)&&Number.isInteger(m.a)));
 assert.ok(v.draw.every(m=>!Object.hasOwn(m,'h')));
 assert.deepEqual(v,C.competitionWorldCups(s,kind,1,r,code)[0]);
 assert.equal(C.pack(C.unpack(raw)),raw);
});
test('WLIVE-03: canonical previous-season qualifying and saved career format unchanged',()=>{
 const s=make(),raw=C.pack(s);
 assert.deepEqual(C.competitionCups(s,'elite',1,'EU'),[]);
 assert.equal(C.continentalBerths(s,'ROU',1),null);
 assert.ok(C.competitionWorldCups(s,'elite',1,'EU','ROU').length);
 assert.equal(C.pack(s),raw);
});

test('WLIVE-03: S2 foreign national cups still have draws and a new yearly seed',()=>{
 let s=make();
 while(s.phase!=='complete'){
  if(C.fixture(s))s=C.commandCurrent(s,{type:'kickoff',mode:'full'});else s=C.commandCurrent(s,{type:'bye'});
  s=C.commandCurrent(s,{type:'next'});
 }
 while(C.worldNavigation(s).next.length){
  s=C.commandCurrent(s,{type:'cup-open',kind:C.worldNavigation(s).next[0]});
  let guard=0;
  while(s.world.current.status!=='complete'&&guard++<20){
   const status=s.world.current.status;
   s=C.commandCurrent(s,{type:status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',mode:'full'});
  }
 }
 s=C.commandCurrent(s,{type:'season'});
 assert.equal(C.seasonNumber(s),2);
 const current=C.competitionWorldCups(s,'national',2,'EU','ENG')[0];
 const previous=C.competitionWorldCups(s,'national',1,'EU','ENG')[0];
 assert.equal(current.clubs.length,8);
 assert.equal(current.draw.length,4);
 assert.equal(current.rounds.length,0);
 assert.equal(previous.rounds.length,3);
 assert.notDeepEqual(current.days,previous.days);
});
