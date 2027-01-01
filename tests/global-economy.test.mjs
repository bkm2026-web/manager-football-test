import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const ctx=createEngineContext(readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));
const run=s=>JSON.parse(vm.runInContext(`JSON.stringify(${s})`,ctx));
test('expanded national ceilings decline by tier; Romania unchanged',()=>{
 for(const code of ['ENG','GER','ESP','ITA','FRA','BRA','ARG','POR','NED','JPN']){const a=run(`[2,3,4,5,6].map(d=>globalTierCap('${code}',d))`);assert.ok(a.every((v,i)=>v>0&&(!i||v<a[i-1])));}
 assert.deepEqual(run('[1,2,3,4].map(d=>globalTierCap("ROU",d))'),[24000000,3200000,1250000,640000]);
 assert.ok(run('globalTierCap("ENG",3)>globalTierCap("BRA",3)'));
});
test('opening budget and stadium shrink with tier',()=>{
 vm.runInContext('configureCountry("Anglia")',ctx);
 const a=run('[3,4,5,6].map(d=>clubStart(d,DIVS[d].avg))');
 assert.ok(a.every((x,i)=>x.budget>0&&x.capacity>=x.fans&&(!i||x.budget<a[i-1].budget)));
 assert.ok(run('salaryFactor176("ENG",6)<salaryFactor176("ENG",3)'));
});
