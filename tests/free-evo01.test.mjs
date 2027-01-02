import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {C,M,newCareer,nextAction} from '../scripts/bal-lib.mjs';
import Slots from '../js/r23-slots.js';

const fresh=newCareer(42),legacy={...fresh};
// EVO-01b also requires the D1 model. Keep the pre-EVO control coherent.
delete legacy.rivalIntakeVersion;
delete legacy.backgroundD1Version;
const league=(s,country,tier,round=38)=>C.competitionWorldLeague(
 round===38?{...s,phase:'complete'}:{...s,round},country,1,tier);

test('EVO-01 · doar sloturile noi primesc regula, inclusiv după repornire',()=>{
 assert.equal(fresh.backgroundD1Version,1);
 for(const s of [fresh,legacy]){
  const store=new Map(),slot=Slots.forSlot({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},1);
  const raw=slot.commit(null,s).raw;
  assert.equal(Slots.decode(raw).backgroundD1Version,s.backgroundD1Version);
  assert.equal(slot.restart(raw,true,true).state.backgroundD1Version,s.backgroundD1Version);
  assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
 }
 assert.throws(()=>C.createCurrent({backgroundD1Version:1}),/backgroundD1Version/);
 for(const change of [{backgroundD1Version:2},{tacticalShapeVersion:undefined},{leagueStrengthVersion:undefined}]){
  assert.throws(()=>C.pack({...fresh,...change}));
 }
});

test('EVO-01 · D1 internă și externă folosesc aceleași rezultate la progres, final și reîncărcare',()=>{
 const raw=C.pack(fresh);
 for(const country of ['ROU','ENG']){
  const final=league(fresh,country,1),prefix=league(fresh,country,1,14);
  assert.equal(final.playedRounds,38);
  assert.equal(prefix.playedRounds,14);
  assert.deepEqual(prefix.rounds.slice(0,14),final.rounds.slice(0,14));
  assert.deepEqual(league(C.unpack(raw),country,1),final);
  assert.notDeepEqual(final.rows,league(legacy,country,1).rows);
  assert.deepEqual(league(fresh,country,2),league(legacy,country,2));
  for(const row of final.rows){
   const scores=final.rounds.flatMap(r=>r.fixtures).filter(f=>[f.home,f.away].includes(row.id))
    .map(f=>f.home===row.id?f.h-f.a:f.a-f.h);
   assert.equal(scores.length,38);
   assert.equal(scores.reduce((n,g)=>n+(g>0?3:g===0?1:0),0),row.pts);
  }
 }
 assert.equal(C.pack(fresh),raw);
});

test('EVO-01 · primul meci al managerului este identic',()=>{
 function play(s){
  for(let i=0;i<20&&!C.fixture(s);i++)s=C.commandCurrent(s,nextAction(s));
  return M.advance(C.commandCurrent(s,{type:'kickoff',mode:'step'}).match,'full');
 }
 assert.deepEqual(play(fresh),play(legacy));
});

test('EVO-01 · miza folosește primul adversar de cealaltă parte a pragului',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const race=new Function('tr',src.slice(src.indexOf('function evoLeagueRace('),src.indexOf('function dashboard(s)'))+';return evoLeagueRace;')((ro)=>ro);
 const rows=[57,57,56,50,45,43,42,37].map(pts=>({pts,p:11}));
 const note=(rank,tier=2,left=3)=>race(rows,{rank,tier,promotionPlaces:2,relegationPlaces:2},left);
 assert.deepEqual(note(1),{text:'Promovare +1 pct · 3 et.',other:3});
 assert.equal(note(3).text,'Promovare −1 pct · 3 et.');
 assert.equal(note(2,1).text,'Titlu · egalitate · 3 et.');
 assert.equal(note(6).text,'Salvare +1 pct · 3 et.');
 assert.equal(note(7).text,'Salvare −1 pct · 3 et.');
 assert.equal(note(4),null);
 assert.equal(note(1,2,11),null);
 assert.equal(note(1,2,0),null);
 rows[2].p--;
 assert.equal(note(1),null);
});
