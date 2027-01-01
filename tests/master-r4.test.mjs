import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const c=createEngineContext(fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));c.assert=assert;
const run=s=>vm.runInContext(s,c);
test('explicit RC8 profile suppresses legacy Master paired journal and strategy even with balanced economy',()=>run(`{state={masterProfile21:'rc8',club:{masterStrategy21:'academy',deleg241:{economyMF31:'balanced'}}};const p={id:'p1'},b={money:1000,sq:[]},s={money:100,sq:[p]};state.masterAudit21={enabled:true};assert.equal(masterAuditEnabled21(),false);assert.equal(masterAuditEnable21(),false);assert.equal(masterStrategy21(),null);assert.equal(masterPairedFee21(b,s,100,p),true);assert.equal(b.money,896);assert.equal(s.money,200);assert.equal(state.masterJournal21,undefined);assert.equal(masterCaptureSeason21(),false);}`));
test('Master crisis restructuring cannot unilaterally downgrade or dismiss contracted staff',()=>run(`{state={masterProfile21:'master',club:{deleg241:{economyMF31:'balanced'},staff:{medic:3},staffPeople:{medic:{name:'Test',until26:4,level:3}}}};const before=JSON.stringify(state);assert.equal(staffCut27(),0);assert.equal(JSON.stringify(state),before);}`));
