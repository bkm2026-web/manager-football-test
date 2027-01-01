// R20-C -> R20-C.1 actual migration pipeline on synthetic existing careers.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
import {legacyOpeningCash20C} from './audit-opening-cash-r20c.mjs';
const src=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),base=legacyOpeningCash20C(src),sha=s=>createHash('sha256').update(s).digest('hex');
assert.equal(sha(base),'58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae');
const run=(c,s)=>vm.runInContext(s,c,{timeout:120000}),pack=c=>run(c,'JSON.stringify(packState177(state,nationFor177(state)))');
const finances=c=>JSON.parse(run(c,`JSON.stringify({user:[state.club.budget,state.club.seasonStart,state.club.debt??0],teams:[...state.teams,...state.foreign].filter(t=>t.id).map(t=>[t.id,t.money,t.debt??0]),week:state.week,season:state.season,profile:state.masterProfile21,players:state.squad.map(p=>[p.id,p.wage,p.cy])})`));
const rows=[];
for(const profile of ['original','master']){
 const a=createEngineContext(base);run(a,`Date.now=()=>1700000000000;selectedChallenge='normal';startSyntheticCareer({name:'FC Ordino',country:'Andorra',difficulty:'realist',seed:2026,takeover:true});state.masterProfile21='${profile==='original'?'rc8':'master'}';${profile==='master'?"state.club.deleg241.economyMF31='balanced';":''}validateSave(state);`);
 const fixture=pack(a),old=finances(a);assert.equal(old.user[0],0);
 const migrated=[base,src].map(engine=>{const c=createEngineContext(engine);c.raw=fixture;run(c,'Date.now=()=>1700000000000;uidCounter=1700000000000;noSave=true;render=()=>{};state=prepareLoadedCareer176(parseCareer177(raw));restoreSyntheticRng(42);migrate();validateSave(state);');return c;});
 for(const c of migrated)assert.deepEqual(finances(c),old);
 assert.equal(sha(pack(migrated[0])),sha(pack(migrated[1])),'Packed state mismatch after migration');
 for(const c of migrated)run(c,'restoreSyntheticRng(42);runStep();validateSave(state);');
 const after=migrated.map(pack);assert.equal(sha(after[0]),sha(after[1]),'Packed state mismatch after first step');
 rows.push({profile,initialBudget:old.user[0],migratedBudget:old.user[0],allFinancesPreserved:true,identicalMigratedPackedState:true,identicalAfterOneStep:true,afterStepSha:sha(after[0])});console.error('PASS '+JSON.stringify(rows.at(-1)));
}
const result={baselineSha:sha(base),candidateSha:sha(src),rows};if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
