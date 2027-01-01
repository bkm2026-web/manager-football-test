import {readFileSync} from 'node:fs';
import {createEngineContext} from './engine-harness.mjs';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base=process.argv[2];if(!base)throw Error('Provide baseline engine.js');
const out=[];
for(const p of [base,'js/engine.js']){
 const c=createEngineContext(readFileSync(p,'utf8'));
 const run=s=>vm.runInContext(s,c,{timeout:60000});
 run(`Date.now=()=>1700000000000;startSyntheticCareer({name:'FC Test',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});const d=delegation241();d.dynamic26=true;for(const k of Object.keys(d.modes))d.modes[k]='auto';d.economyMF31='balanced';`);
 const start=performance.now();run('runStep()');const ms=performance.now()-start;
 run('validateSave(state)');
 const raw=run('JSON.stringify(state)');out.push({ms,hash:createHash('sha256').update(raw).digest('hex'),step:run('state.stepN'),season:run('state.season'),cash:run('state.club.budget')});
}
assert.equal(out[0].hash,out[1].hash);console.log(JSON.stringify({country:'Canada',seed:2917,profile:'balanced',steps:1,baseline:out[0],candidate:out[1],exactStateEquality:true},null,2));
