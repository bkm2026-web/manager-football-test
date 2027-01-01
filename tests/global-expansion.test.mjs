import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const ctx=createEngineContext(readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));
const run=s=>vm.runInContext(s,ctx);
const inventory=JSON.parse(run('JSON.stringify(globalExpansionInventory())'));
test('19 planned leagues, 228 provisional clubs, stable unique keys',()=>{
 assert.equal(inventory.length,19);const clubs=inventory.flatMap(x=>x.clubs);assert.equal(clubs.length,228);assert.equal(new Set(clubs.map(x=>x.key)).size,228);assert.ok(inventory.every(x=>x.provisional&&x.clubs.length===12));assert.equal(JSON.stringify(inventory),run('JSON.stringify(globalExpansionInventory())'));
});
test('all proposed depths represented; Romania untouched',()=>{
 const targets=JSON.parse(run('JSON.stringify(GLOBAL_EXPANSION_TARGETS)'));for(const [code,depth] of Object.entries(targets))assert.deepEqual(inventory.filter(x=>x.code===code).map(x=>x.div),Array.from({length:depth-2},(_,i)=>i+3));assert.ok(!inventory.some(x=>x.code==='ROU'));
});
test('ratings finite and expanded career inventory active',()=>{
 assert.ok(inventory.every(x=>x.clubs.every(c=>Number.isInteger(c.rating)&&c.rating>=25&&c.rating<=99)));assert.equal(run('WORLD_DRAFT_2917.length'),79);assert.equal(run('countryDivisions(WORLD_DRAFT_2917.find(x=>x[1]==="ENG")).length'),6);
});
