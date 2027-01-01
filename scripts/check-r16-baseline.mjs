// R15.9 -> R16, exact source archive supplied separately. This does not replace
// the six historical Git migration cases or exercise browser storage.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
if(!process.argv[2])throw Error('Usage: node scripts/check-r16-baseline.mjs /path/to/R15.9/js/engine.js');
const original=readFileSync(process.argv[2],'utf8');
assert.equal(createHash('sha256').update(original).digest('hex'),'6f2836fff5a2cfedf1eb1c0328a4625c08c2b47e3176965e2bb3d96913c9dfd5','Exact R15.9 engine required');
const current=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const run=(ctx,code)=>vm.runInContext(code,ctx,{timeout:120000});
const fp=`s=>({country:s.country,profile:s.masterProfile21??'rc8',budget:s.club.budget,season:s.season,week:s.week,step:s.stepN,team:s.teams[0].name,fixtures:s.fixtures,table:s.table,history:s.history,finLog:s.finLog,staffMarket:s.masterStaffMarket21??null,specialists:[...s.teams,...s.foreign].filter(t=>t.masterSpecialists21).map(t=>[t.id,t.masterSpecialists21]),players:s.squad.map(({id,name,age,ovr,pot,wage})=>({id,name,age,ovr,pot,wage}))})`;
for(const profile of ['rc8','master']){
 const old=createEngineContext(original);old.profile=profile;
 const fixture=JSON.parse(run(old,`{
  startSyntheticCareer({name:'R15.9 migration QA',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});
  if(profile==='master'){
   state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';
   const t=state.foreign[0];t.revenue=2e8;t.money=2e8;delete t.recovery27;delete t.c1Credit;
   masterSpecialistSeason21(state);
  }
  runStep();validateSave(state);JSON.stringify({save:packState177(state,nationFor177(state)),fingerprint:(${fp})(state)})
 }`));
 const now=createEngineContext(current);now.fixture=JSON.stringify(fixture.save);
 const result=JSON.parse(run(now,`{
  state=parseCareer177(fixture);validateSave(state);noSave=true;migrate();validateSave(state);
  const copy=parseCareer177(JSON.stringify(packState177(state,nationFor177(state))));validateSave(copy);JSON.stringify((${fp})(copy));
 }`));
 assert.deepEqual(result,fixture.fingerprint);console.log('PASS exact R15.9 -> R16 codec + migration: '+profile+'; Canada seed 2917; one match; preserved progress, budget, roster, fixture and staff fingerprint');
}
