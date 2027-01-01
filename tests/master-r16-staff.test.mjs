import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createEngineContext } from '../scripts/engine-harness.mjs';
const source = readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
function probe(code){
 const c=createEngineContext(source);c.assert=assert;
 return vm.runInContext(`{
  state={season:1,masterProfile21:'master',club:{deleg241:{economyMF31:'balanced'}},teams:[],foreign:[]};
  const t={id:100,name:'R16 Test',cc:'ROU',div:1,sq:[],revenue:2e8,money:2e8,manager:{skill:3,masterWage21:500}};
  state.foreign=[t];
  ${code}
 }`,c,{timeout:15000});
}
test('R16 affordable specialist renews at expiry and adds a different role',()=>probe(`
 masterSpecialistSeason21(state);const firstRole=Object.keys(t.masterSpecialists21)[0],p=t.masterSpecialists21[firstRole],id=p.masterStaffId21;
 p.age=35;const originalWage=p.masterWage21,originalExperience=p.experience;
 for(let year=2;year<=8;year++){
  state.season=year;masterSpecialistSeason21(state);assert.equal(Object.keys(t.masterSpecialists21).length,year);
  assert.equal(t.masterSpecialists21[firstRole].masterStaffId21,id);
  assert.equal(t.masterSpecialists21[firstRole].masterWage21,originalWage);
  assert.equal(t.masterSpecialists21[firstRole].experience,originalExperience+year-1);
  assert.ok(masterSpecialistAnnualPay21(t)<=t.revenue*.05);assert.ok(aiPayroll178(t)<=t.revenue*.70);
  assert.ok(t.money>=masterAIReserve21(t,t.revenue));assert.ok(masterStaffMarketValid21(state));
 }
 assert.ok([...governEssential7,'fizio'].every(role=>t.masterSpecialists21[role]));
 const fingerprint=JSON.stringify(state);masterSpecialistSeason21(state);assert.equal(JSON.stringify(state),fingerprint);
`));
test('R16 a cash-starved club retains unexpired terms and releases unaffordable expiry',()=>probe(`
 masterSpecialistSeason21(state);const role=Object.keys(t.masterSpecialists21)[0],p=t.masterSpecialists21[role],id=p.masterStaffId21;p.age=35;
 t.money=1;state.season=2;masterSpecialistSeason21(state);assert.equal(t.masterSpecialists21[role].masterStaffId21,id);assert.equal(Object.keys(t.masterSpecialists21).length,1);
 state.season=3;masterSpecialistSeason21(state);assert.equal(Object.keys(t.masterSpecialists21).length,0);
 assert.equal(state.masterStaffMarket21.free.find(x=>x.person.masterStaffId21===id).person.age,37);assert.ok(masterStaffMarketValid21(state));
`));
test('R16 retiring specialist is not renewed or returned to the free market',()=>probe(`
 masterSpecialistSeason21(state);const role=Object.keys(t.masterSpecialists21)[0],p=t.masterSpecialists21[role],id=p.masterStaffId21;p.age=67;
 state.season=2;masterSpecialistSeason21(state);assert.notEqual(t.masterSpecialists21[role]?.masterStaffId21,id);
 assert.ok(!state.masterStaffMarket21.free.some(x=>x.person.masterStaffId21===id));assert.ok(masterStaffMarketValid21(state));
`));
test('R16 renewed terms are compatible with existing market schema and codec',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`{
  startSyntheticCareer({name:'R16 codec',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});
  state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';
  const t=state.foreign[0];t.revenue=2e8;t.money=2e8;delete t.recovery27;delete t.c1Credit;
  masterSpecialistSeason21(state);const role=Object.keys(t.masterSpecialists21)[0],p=t.masterSpecialists21[role];p.age=35; p.until26=state.season;
  // Simulate an existing, schema-1 contract due this season, without changing the career calendar.
  delete state.masterStaffMarket21.specialistSeason;masterSpecialistSeason21(state);
  assert.equal(t.masterSpecialists21[role].masterStaffId21,p.masterStaffId21);assert.equal(t.masterSpecialists21[role].until26,state.season+2);
  validateSave(state);const copy=parseCareer177(JSON.stringify(packState177(state,nationFor177(state))));validateSave(copy);
  assert.equal(JSON.stringify(copy.foreign.find(q=>q.id===t.id).masterSpecialists21),JSON.stringify(t.masterSpecialists21));
 }`,c,{timeout:45000});
});
