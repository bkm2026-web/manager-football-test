import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
function finishCup(s){for(let i=0;s.world?.current&&s.world.current.status!=='complete';i++){assert.ok(i<30);const status=s.world.current.status;s=go(s,status==='ready'?'cup-kickoff':status==='live'?'cup-advance':'cup-next',{mode:'full'});}return s;}
function finishSeason(s){for(let i=0;s.phase!=='complete';i++){assert.ok(i<100);s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}for(let i=0;C.worldNavigation(s).next.length;i++){assert.ok(i<8);s=finishCup(go(s,'cup-open',{kind:C.worldNavigation(s).next[0]}));}return s;}
const opening=()=>C.createCurrent({country:'ROU',manager:'QA',name:'World Berths QA',seed:42,color:'#15803d'});
let stage;
function adopted(){return stage??=go(finishSeason(opening()),'season');}
test('WLIVE-04: 79 countries preserve slots and use the exact previous cup winners',()=>{
 const s=adopted(),raw=C.pack(s);assert.equal(s.worldCupBerthsFromSeason,2);const all=[];let lower=0;
 for(const c of Catalog.countries){
  const region=C.competitionRegion(c.code),v=C.continentalBerths(s,c.code,2),cup=C.competitionWorldCups(s,'national',1,region,c.code)[0];
  const league=C.competitionWorldLeague(s,c.code,1,1);
  assert.ok(cup?.winner&&league?.rows&&v,c.code);
  const slots=league.qualifications,expected=slots.reduce((n,q)=>n+q.to-q.from+1,0);
  assert.equal(v.entries.length,expected,c.code);
  assert.equal(new Set(v.entries.map(e=>e.id)).size,expected,c.code);
  for(const slot of slots)assert.equal(v.entries.filter(e=>e.kind===slot.kind).length,slot.to-slot.from+1,c.code);
  const prior=v.entries.find(e=>e.id===cup.winner);
  const eligible=region==='EU'||slots[0].to>slots[0].from;
  if(eligible){assert.ok(prior,c.code);if(prior.source==='nationalCup'){assert.equal(prior.kind,region==='EU'?'federation':'regional');if(prior.rank===undefined)lower++;}else assert.ok(region==='EU'?prior.kind==='elite':prior.rank===1);}
  if(region!=='EU')assert.equal(v.entries[0].id,league.rows[0].id,c.code);
  for(const e of v.entries)if(e.source==='league')assert.equal(league.rows[e.rank-1].id,e.id,c.code);
  assert.ok(league.berthsFinal,c.code);assert.deepEqual(league.confirmedBerths,v.entries,c.code);
  all.push(...v.entries);
 }
 assert.equal(new Set(all.map(e=>e.id)).size,all.length);
 assert.ok(lower>0,'seed must exercise a lower-tier Cup winner');
 assert.equal(C.pack(s),raw);assert.equal(C.pack(C.unpack(raw)),raw);
});
test('WLIVE-04: legacy saves retain original rules; malformed activation is rejected',()=>{
 const s=adopted(),legacy=JSON.parse(JSON.stringify(s));delete legacy.worldCupBerthsFromSeason;
 const raw=C.pack(legacy);assert.equal(C.pack(C.unpack(raw)),raw);
 for(const c of Catalog.countries.filter(c=>c.code!==legacy.country))assert.ok(C.continentalBerths(legacy,c.code,2).entries.every(e=>e.source==='league'));
 const invalid=JSON.parse(JSON.stringify(s));invalid.worldCupBerthsFromSeason=1;assert.throws(()=>C.validate(invalid));
});
test('WLIVE-04: lower-tier qualifiers survive real continental simulation and archive round-trip',()=>{
 const s=finishSeason(adopted());
 const records=s.world.continentalRecords||[];
 assert.ok(records.length>0);
 const entrants=[...records,...(s.world.history||[]),...(s.world.current?.status==='complete'?[{entrants:s.world.current.teams}]:[])].flatMap(q=>q.entrants||[]);
 assert.ok(entrants.some(e=>e.country!==s.country&&e.qualification==='nationalCup'&&e.rank===undefined));
 const next=go(s,'season'),raw=C.pack(next);
 assert.equal(C.pack(C.unpack(raw)),raw);
 assert.equal(next.worldCupBerthsFromSeason,2);
 for(const c of Catalog.countries)assert.deepEqual(C.continentalBerths(next,c.code,2),C.continentalBerths(s,c.code,2),c.code);
});
