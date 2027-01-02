import test from 'node:test';
import assert from 'node:assert/strict';
import {newCareer,C,M} from '../scripts/bal-lib.mjs';
import Catalog from '../js/r23-catalog.js';
import T from '../js/r24-market.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

const current=newCareer(42),previous={...current,rivalIntakeVersion:1};
const c=Catalog.forCareer(current).find(t=>t.code==='ENG');
const [top,lower]=c.divisions.map(d=>d.clubs);

test('EVO-01c · profilul se păstrează la import, compresie și repornire',()=>{
 assert.equal(current.rivalIntakeVersion,2);
 for(const s of [current,previous]){
  const store=new Map(),slot=Slots.forSlot({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},1);
  const raw=slot.commit(null,s).raw;
  assert.equal(Slots.decode(Codec.compress(raw)).rivalIntakeVersion,s.rivalIntakeVersion);
  assert.equal(slot.restart(raw,true,true).state.rivalIntakeVersion,s.rivalIntakeVersion);
  assert.ok(C.pack(C.unpack(raw))===raw);
 }
 assert.throws(()=>C.validate({...current,rivalIntakeVersion:3}));
 assert.deepEqual(current.teams,previous.teams);
 assert.deepEqual(T.projectedRoster(current,lower[0],c,1),T.projectedRoster(previous,lower[0],c,1));
});

// The last two D1 clubs are relegated, the top two D2 clubs replace them.
// Reverse those moves in year two to test a founding D1 club's return.
function seasonThree(seed){
 const rows=clubs=>clubs.map(t=>[t.id,0,0,0,0]);
 const d1=rows(top),d2=rows(lower);
 return {...current,seed,journey:{...current.journey,season:3},
  competitionBasic:{openingSeason:1,seasons:[d1,[...d1.slice(0,18),...d2.slice(0,2)]]
   .map((table,i)=>({season:i+1,foreign:{ENG:table}}))},
  worldAdvanced:{openingSeason:1,seasons:[d2,[...d1.slice(18),...d2.slice(2)]]
   .map((table,i)=>({season:i+1,lower:{ENG:[table]}}))}};
}
const squads=(s,t,y)=>[1,2].map(rivalIntakeVersion=>T.projectedRoster({...s,rivalIntakeVersion},t,c,y));

test('EVO-01c · rămân intacte cluburile fără promovare și istoricul proiectat în aceeași sesiune',()=>{
 const s=seasonThree(28);
 for(const team of [top[0],top.at(-1),lower[2]])for(const year of [1,2]){
  const [a,b]=squads(s,team,year);
  assert.deepEqual(a,b);
 }
 const [a,b]=squads(s,top[0],3);
 assert.deepEqual(a,b);
 for(const version of [2,1,2]){
  const state={...s,rivalIntakeVersion:version};
  assert.deepEqual(T.projectedRoster(state,lower[0],c,2),T.projectedRoster(state,lower[0],c,2,false));
 }
});

test('EVO-01c · maximum o rezervă înlocuită la urcare, inclusiv reveniri, doar pentru un titular mai bun',()=>{
 for(const [club,year] of [[lower[0],2],[top.at(-1),3]]){
  let changes=0;
  for(let seed=1;seed<=64;seed++){
   const s=seasonThree(seed),rng=s.rng;
   const [before,after]=squads(s,club,year);
   assert.equal(s.rng,rng);
   assert.deepEqual(after.map(p=>p.role),before.map(p=>p.role));
   assert.equal(new Set(after.map(p=>p.id)).size,after.length);
   const replaced=after.filter((p,i)=>p.id!==before[i].id);
   if(!replaced.length){assert.deepEqual(before,after);continue;}
   changes++;
   assert.equal(replaced.length,1);
   const added=replaced[0],index=after.indexOf(added),out=before[index];
   assert.ok(out.age>=30&&!M.recommend(before).includes(out.id));
   assert.ok(added.age>=21&&added.age<=29&&M.recommend(after).includes(added.id));
   const starters=new Set(M.recommend(before));
   const bar=Math.min(...before.filter(p=>starters.has(p.id)&&p.role===added.role).map(M.quality));
   assert.ok(M.quality(added)>=bar+2);
   assert.deepEqual(after.filter((_,i)=>i!==index),before.filter((_,i)=>i!==index));
  }
  assert.ok(changes>0&&changes<64);
 }
});
