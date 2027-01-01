import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createEngineContext} from '../scripts/engine-harness.mjs';
import {legacyOpeningCash20C,prototypeOpeningCash20C,scanOpeningCash20C,roundOpeningCash20C} from '../scripts/audit-opening-cash-r20c.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const baseline=legacyOpeningCash20C(source),sha=s=>createHash('sha256').update(s).digest('hex');
test('Opening cash fix is present in runtime and its prior expression is reversible',()=>{
 assert.notEqual(sha(baseline),sha(source));
 assert.equal(prototypeOpeningCash20C(baseline),source);assert.equal(prototypeOpeningCash20C(source),source);assert.equal(legacyOpeningCash20C(baseline),baseline);assert.throws(()=>legacyOpeningCash20C(source+source));
});
test('Catalog actual runtime fixes every zero result and changes no positive result',()=>{const r=scanOpeningCash20C(source);assert.equal(r.runtimeSha256,sha(source));assert.equal(r.prototypeSha256,sha(source));assert.equal(r.associations,79);assert.equal(r.divisions,174);assert.equal(r.clubs,2590);assert.equal(r.changed,74);assert.equal(r.unchanged,2516);assert.equal(Math.min(...r.changes.map(x=>x.prototype)),14000);assert.equal(Math.max(...r.changes.map(x=>x.prototype)),66150);});
test('Boundary at 50k retains positive legacy rounding and has no zero lower branch',()=>{assert.equal(roundOpeningCash20C(1),1000);assert.equal(roundOpeningCash20C(499),1000);assert.equal(roundOpeningCash20C(49999),50000);assert.equal(roundOpeningCash20C(50000),100000);assert.equal(roundOpeningCash20C(50001),100000);for(const n of [0,-1,Infinity,NaN])assert.throws(()=>roundOpeningCash20C(n));});
test('Foreign initialization with established cash is not reset, and local formula does not mutate career state',()=>{const c=createEngineContext(source);const result=JSON.parse(vm.runInContext(`JSON.stringify((()=>{configureCountry('Andorra');const team={id:123,name:'QA',cc:'AND',str:50,anchor:50,money:0,manager:{name:'QA',skill:1}};aiInit(team);const saved=team.money;const positive=clubStart(1,DIVS[1].avg).budget;return {saved,positive}})())`,c));assert.equal(result.saved,0);assert.ok(result.positive>0);});
