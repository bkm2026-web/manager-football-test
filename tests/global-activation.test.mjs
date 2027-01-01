import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
test('expanded universe, English tier six, calendars and save',()=>{
 const ctx=createEngineContext(source);
 const r=JSON.parse(vm.runInContext(`selectedChallenge='zero';startSyntheticCareer({name:'FC Test Global',country:'Anglia',difficulty:'realist',seed:2917,takeover:false});validateSave(state);JSON.stringify({div:myDiv(),clubs:state.teams.length+state.foreign.length,leagues:Object.keys(state.fixtures).length+Object.keys(state.flg).length,counts:domesticDivs().map(d=>divIds(d).length),calendars:domesticDivs().slice(2).map(d=>state.fixtures[d].length),legacy:countryDivisions(WORLD_DRAFT_2917.find(x=>x[1]==='ENG'),false)})`,ctx,{timeout:90000}));
 assert.equal(r.div,6);assert.equal(r.clubs,2590);assert.equal(r.leagues,174);assert.deepEqual(r.counts.slice(2),[12,12,12,12]);assert.deepEqual(r.calendars,[22,22,22,22]);assert.deepEqual(r.legacy,[1,2]);
});
