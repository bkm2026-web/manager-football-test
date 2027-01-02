import test from 'node:test';
import assert from 'node:assert/strict';
import {C,newCareer} from '../scripts/bal-lib.mjs';
import Catalog from '../js/r23-catalog.js';
import D from '../js/r24-competition.js';
import T from '../js/r24-market.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

// EVO-01c · Keep this regression suite on its original recruitment model.
const fresh={...newCareer(42),rivalIntakeVersion:1},previous={...fresh};
delete previous.rivalIntakeVersion;
const country=Catalog.forCareer(fresh).find(c=>c.code==='ENG');
const [first,second]=country.divisions.map(d=>d.clubs);

test('EVO-01b · regula este opțională, versionată și păstrată la repornire',()=>{
 assert.equal(fresh.rivalIntakeVersion,1);
 for(const s of [fresh,previous]){
  const store=new Map(),slot=Slots.forSlot({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},1);
  const raw=slot.commit(null,s).raw;
  assert.equal(Slots.decode(Codec.compress(raw)).rivalIntakeVersion,s.rivalIntakeVersion);
  assert.equal(slot.restart(raw,true,true).state.rivalIntakeVersion,s.rivalIntakeVersion);
 }
 assert.throws(()=>C.createCurrent({rivalIntakeVersion:1}),/rivalIntakeVersion/);
 for(const change of [{rivalIntakeVersion:3},{backgroundD1Version:undefined},{academyPathVersion:undefined}]){
  assert.throws(()=>C.pack({...fresh,...change}));
 }
});

test('EVO-01b · aceeași generație timp de patru sezoane, fără efect asupra lotului inițial sau a RNG de meci',()=>{
 const raw=C.pack(fresh),club=first[0];
 const intake=y=>T.d1Intake(fresh,club,country,y);
 assert.deepEqual(intake(2),intake(5));
 assert.ok([6,10,14,18].some(y=>intake(y).rating!==intake(2).rating));
 assert.deepEqual(T.projectedRoster(fresh,club,country,1),T.projectedRoster(previous,club,country,1));
 assert.equal(C.pack(fresh),raw);
});

// Synthetic, ordered tables. Two promoted clubs return to D2 one year later.
function twoYears(reverse=false){
 const tables=country.divisions.map(d=>d.clubs.map(t=>[t.id,0,0,0,0]));
 if(reverse)tables[1].reverse();
 const [top,lower]=tables;
 const nextTop=[...top.slice(0,18),...lower.slice(0,2)];
 const nextLower=[...top.slice(18),...lower.slice(2)];
 return {...fresh,journey:{...fresh.journey,season:3},
  competitionBasic:{openingSeason:1,seasons:[top,nextTop].map((rows,i)=>({season:i+1,foreign:{ENG:rows}}))},
  worldAdvanced:{openingSeason:1,seasons:[lower,nextLower].map((rows,i)=>({season:i+1,lower:{ENG:[rows,...tables.slice(2)]}}))}};
}

test('EVO-01b · recrutarea urmează componența reală a ligii, inclusiv după retrogradare',()=>{
 const s=twoYears(),history=id=>D.foreignD1Intakes(s,country,id,3);
 assert.equal(history(first[0].id),'11');
 assert.equal(history(first.at(-1).id),'01');
 assert.equal(history(second[0].id),'10');
 assert.equal(history(second[2].id),'00');
 for(const year of [2,3]){
  const ids=new Set(D.foreignClubs(s,country,1,year).map(t=>t.id));
  for(const d of country.divisions)for(const {id} of d.clubs){
   assert.equal(history(id)[year-2]==='1',ids.has(id));
  }
 }
});

test('EVO-01b · cariere cu același seed și istorii diferite nu împart loturi greșite',()=>{
 const a=twoYears(),b=twoYears(true),club=second[0];
 const squad=s=>T.projectedRoster(s,club,country,2);
 const old=squad({...a,rivalIntakeVersion:undefined});
 const promoted=squad(a);
 assert.notDeepEqual(promoted,old);
 assert.deepEqual(squad(b),old);
 promoted[0].name='mutated';
 assert.deepEqual(squad(a),T.projectedRoster(a,club,country,2,false));
 assert.deepEqual(squad({...a,rivalIntakeVersion:undefined}),old);
 const before=T.projectedRoster(a,club,country,1);
 const players=squad(a);
 const survivors=players.filter(p=>before.some(q=>q.id===p.id));
 assert.ok(survivors.length>0);
 for(const p of survivors)assert.deepEqual(p,old.find(q=>q.id===p.id));
 assert.deepEqual(players.map(p=>p.role),before.map(p=>p.role));
});
