import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const original=readFileSync(process.argv[2] || (()=>{throw Error('Provide original engine.js path')})(),'utf8');
const current=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const run=(ctx,code)=>vm.runInContext(code,ctx,{timeout:60000});
const fingerprint=`s=>({country:s.country,budget:s.club.budget,season:s.season,week:s.week,team:s.teams[0].name,fixtures:s.fixtures,table:s.table,players:s.squad.map(({id,name,age,ovr,pot,wage})=>({id,name,age,ovr,pot,wage}))})`;
for(const country of ['România','England']){
 const old=createEngineContext(original); old.country=country;
 const fixture=run(old,`startSyntheticCareer({name:'RC7 test club',country,difficulty:'accesibil',seed:2917,takeover:false}); runStep(); JSON.stringify({save:packState177(state,nationFor177(state)),fingerprint:(${fingerprint})(state)})`);
 const data=JSON.parse(fixture); const now=createEngineContext(current); now.fixture=JSON.stringify(data.save);
 const result=JSON.parse(run(now,`state=parseCareer177(fixture); validateSave(state); noSave=true; migrate(); const after=parseCareer177(JSON.stringify(packState177(state,nationFor177(state)))); validateSave(after); JSON.stringify((${fingerprint})(after))`));
 assert.deepEqual(result,data.fingerprint); console.log('PASS original archive migration: '+country);
}
