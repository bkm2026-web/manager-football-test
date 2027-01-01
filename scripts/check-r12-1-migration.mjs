import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const path=process.argv[2];
const wrapper=JSON.parse(fs.readFileSync(path,'utf8'));
assert.equal(hash(wrapper.data),wrapper.sha256);
const cp=JSON.parse(wrapper.data);
const c=createEngineContext(source);
c.fixture=JSON.stringify(cp.snapshot.state);
const result=JSON.parse(vm.runInContext(`
 const fingerprint=s=>({country:s.country,season:s.season,week:s.week,stepN:s.stepN,budget:s.club.budget,clubName:s.teams[0].name,players:s.squad.map(({id,name,age,ovr,pot,wage})=>({id,name,age,ovr,pot,wage})),table:s.table,fixtures:s.fixtures,history:s.history,results:s.results,finLog:s.finLog,worldEditor:s.worldEditor2913});
 const raw=fixture; fixture=null;
 const initial=parseCareer177(raw);validateSave(initial);
 const before=fingerprint(initial);state=initial;noSave=true;render=()=>{};restoreSyntheticRng(2917);migrate();validateSave(state);
 const migrated=fingerprint(state);
 const compact=JSON.stringify(packState177(state,nationFor177(state)));
 const restored=parseCareer177(compact);validateSave(restored);
 const roundTrip=fingerprint(restored);
 // Re-encode in the historical packed18 shape using only default fields.
 const legacy=JSON.parse(JSON.stringify(state));legacy.packed18=true;
 for(const t of [...legacy.teams,...legacy.foreign]) {if(t.id===0||!t.sq)continue;for(const p of t.sq){p.z=true;for(const k of CODEC_FIELDS177){const fallback=codecDefault177(p,t.cc||nationFor177(legacy),k);if(JSON.stringify(p[k])===JSON.stringify(fallback))delete p[k];}}}
 const decoded=parseCareer177(JSON.stringify(legacy));validateSave(decoded);
 const codecAudit=(a,b)=>{let players=0,mismatches=0;for(const group of ['teams','foreign'])for(let i=0;i<a[group].length;i++){const x=a[group][i],y=b[group][i];if(x.id===0||!x.sq)continue;for(let j=0;j<x.sq.length;j++){const p=x.sq[j],q=y.sq[j];players++;for(const k of Object.keys(p))if(JSON.stringify(p[k])!==JSON.stringify(q?.[k]))mismatches++;}}return {players,mismatches};};
 JSON.stringify({before,migrated,roundTrip,legacy:fingerprint(decoded),codecModern:codecAudit(state,restored),codecLegacy:codecAudit(state,decoded),rawBytes:new TextEncoder().encode(raw).length,compactBytes:new TextEncoder().encode(compact).length});
`,c,{timeout:120000}));
const diff=(a,b)=>Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]));
const report={path,sourceHash:cp.sourceHash,currentHash:hash(source),season:result.before.season,step:result.before.stepN,codecModern:result.codecModern,codecLegacy:result.codecLegacy,rawBytes:result.rawBytes,compactBytes:result.compactBytes,migrationDifferences:diff(result.before,result.migrated),roundTripDifferences:diff(result.migrated,result.roundTrip),legacyDifferences:diff(result.migrated,result.legacy)};
console.log(JSON.stringify(report,null,2));
assert.equal(report.codecModern.mismatches,0);assert.equal(report.codecLegacy.mismatches,0);assert.deepEqual(report.migrationDifferences,[]);assert.deepEqual(report.roundTripDifferences,[]);assert.deepEqual(report.legacyDifferences,[]);
