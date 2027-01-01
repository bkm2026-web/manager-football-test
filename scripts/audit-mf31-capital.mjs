import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createEngineContext} from './engine-harness.mjs';
const ctx=createEngineContext(readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));
ctx.fixture=gunzipSync(readFileSync(process.argv[2])).toString();ctx.assert=assert;
const result=vm.runInContext(`state=parseCareer177(fixture);validateSave(state);noSave=true;migrate();
const d=delegation241(),before=state.club.budget;const rows=[];for(const k of Object.keys(MF31_ECONOMY)){d.economyMF31=k;const l=effectiveMandate26(),p=financialPolicyMF31();rows.push({profile:k,annual:l.season,wage:l.wage,head:p?.head??null});}
d.economyMF31='aggressive';d.protectedCapitalMF31=before;assert.equal(financialPolicyMF31().head,0);assert.equal(staffSpend241(1),false);assert.equal(state.club.budget,before);JSON.stringify({season:state.season,balance:before,rows,protectedFloorTest:true})`,ctx,{timeout:60000});
console.log(result);
