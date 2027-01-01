import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const ctx=createEngineContext(source);
for(const depth of [3,4,6])test(`lower pyramid ${depth} tiers: balanced, adjacent, unique`,()=>{
 const result=JSON.parse(vm.runInContext(`JSON.stringify((()=>{const tiers=Array.from({length:${depth}},(_,i)=>i+1),rows=tiers.map(d=>Array.from({length:12},(_,i)=>({id:d*100+i,div:d})));return planLowerPyramidGlobal(d=>rows[d-1],tiers,[200,201,110,111]).moves})())`,ctx));
 assert.equal(result.length,4*(depth-2));assert.equal(new Set(result.map(x=>x.id)).size,result.length);
 for(const x of result){assert.equal(Math.abs(Math.floor(x.id/100)-x.to),1);assert.ok(![200,201,110,111].includes(x.id));}
 for(let d=2;d<=depth;d++)assert.equal(result.filter(x=>x.to===d).length,result.filter(x=>Math.floor(x.id/100)===d).length);
});
test('two tiers remain unchanged',()=>assert.equal(vm.runInContext('planLowerPyramidGlobal(()=>[],[1,2]).moves.length',ctx),0));
test('non-contiguous tiers rejected',()=>assert.throws(()=>vm.runInContext('planLowerPyramidGlobal(()=>[],[1,2,4])',ctx),/Non-contiguous/));
test('RC2 repeated lower pyramid exchanges keep club counts and membership stable',()=>{
 const result=JSON.parse(vm.runInContext(`JSON.stringify((()=>{const tiers=[1,2,3,4,5,6],rows=tiers.map(d=>Array.from({length:12},(_,i)=>({id:d*100+i,div:d})));let transitions=0;for(let season=0;season<10;season++){const moves=planLowerPyramidGlobal(d=>rows[d-1],tiers).moves;const byId=new Map(moves.map(m=>[m.id,m.to]));const all=rows.flat();for(const t of all){if(byId.has(t.id)){t.div=byId.get(t.id);transitions++;}}for(const d of tiers)rows[d-1]=all.filter(t=>t.div===d).sort((a,b)=>((a.id+season*13)%37)-((b.id+season*13)%37));if(rows.some(r=>r.length!==12)||new Set(rows.flat().map(t=>t.id)).size!==72)throw Error('membership invariant');}return {transitions,counts:rows.map(r=>r.length)};})())`,ctx));
 assert.equal(result.transitions,160);assert.deepEqual(result.counts,[12,12,12,12,12,12]);
});
