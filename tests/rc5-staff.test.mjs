import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
test('staff progression, sporting effect, protection and legacy strategy',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`startSyntheticCareer({name:'FC Test',country:'Romania',difficulty:'accesibil',seed:2917,takeover:false});
 for(const k of Object.keys(STAFF)){for(let l=1;l<5;l++){assert.ok(staffWage(l+1,k)>=staffWage(l,k));assert.ok(staffBonusRC5(k,l+1)>staffBonusRC5(k,l));}assert.ok(staffEffectsRC5(k,5).includes('5/5'));}
 state.club.staff.ofensiv=1;const a=teamPower(state.squad,state.club.tactic).att;state.club.staff.ofensiv=5;assert.ok(Math.abs(teamPower(state.squad,state.club.tactic).att-a-.9)<1e-8);
 const d=delegation241();d.economyMF31='aggressive';const p=state.squad.slice().sort((a,b)=>b.ovr-a.ovr)[0];assert.equal(squadGuardRC5(p,5),false);assert.ok(successionScoreRC5({age:20,ovr:70,pot:90},5)>successionScoreRC5({age:34,ovr:70,pot:70},5));d.economyMF31='original';assert.equal(squadGuardRC5(p,5),true);assert.equal(successionScoreRC5({age:20,ovr:70,pot:90},5),0);
 `,c,{timeout:60000});
});
