import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
for(const [country,division] of [['România',4],['Anglia',6],['Canada',1]])test(`From Scratch: ${country}`,()=>{
 const ctx=createEngineContext(source);
 const result=vm.runInContext(`selectedChallenge='zero';startSyntheticCareer({name:'FC Test Global',country:${JSON.stringify(country)},difficulty:'realist',seed:2917,takeover:false});JSON.stringify({country:state.country,div:myDiv(),challenge:state.challenge,academy:state.club.academyLvl,origin:state.journal171.origin,takeover:state.takeover})`,ctx,{timeout:90000});
 const r=JSON.parse(result);assert.equal(r.country,country);assert.equal(r.div,division);assert.equal(r.challenge,'zero');assert.equal(r.takeover,false);assert.ok(r.academy>=1);assert.equal(r.origin.zero,true);assert.equal(r.origin.zeroStartDiv,division);
});
