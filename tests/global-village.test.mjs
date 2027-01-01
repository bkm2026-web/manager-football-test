import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const fixture=`({challenge:'zero',takeover:false,season:1,teams:[{clubKey176:'origin',div:6}],club:{academyLvl:1,capacity:800},managerCareer:{clubs:[{}]},journal171:{origin:{zero:true,known:true,clubCount:1,zeroStartDiv:6}},trophies:[]})`;
test('milestones persist, track promotion and trophies, freeze after departure',()=>{
 const ctx=createEngineContext(source);
 const result=JSON.parse(vm.runInContext(`(()=>{const s=${fixture};const j=observeVillage6(s);s.season=2;s.teams[0].div=5;observeVillage6(s);s.season=3;s.teams[0].div=1;s.club.academyLvl=3;s.club.capacity=10000;s.trophies=[{season:3,title:'Campioană în Liga 1'},{season:3,title:'Liga de Elită'},{season:3,title:'Cupa Mondială a Cluburilor'}];observeVillage6(s);s.season=4;s.teams[0].div=2;observeVillage6(s);s.managerCareer.clubs.push({});s.takeover=true;observeVillage6(s);return JSON.stringify(j);})()`,ctx));
 assert.equal(result.bestDiv,1);assert.equal(result.events.promotion,2);assert.equal(result.events.world,3);assert.equal(Object.keys(result.events).length,8);assert.equal(result.closed,true);
});
test('ordinary or unknown-origin careers do not earn milestones',()=>{
 const ctx=createEngineContext(source);
 assert.equal(vm.runInContext(`(()=>{const s=${fixture};s.challenge='normal';return observeVillage6(s);})()`,ctx),null);
 assert.equal(vm.runInContext(`(()=>{const s=${fixture};s.journal171.origin.known=false;return observeVillage6(s);})()`,ctx),null);
});
test('English tier-six career initializes journey and renders panel',()=>{
 const ctx=createEngineContext(source);
 const r=JSON.parse(vm.runInContext(`selectedChallenge='zero';startSyntheticCareer({name:'Village Test',country:'Anglia',difficulty:'realist',seed:2917,takeover:false});JSON.stringify({j:state.village6,html:villageHTML6(state)})`,ctx,{timeout:90000}));
 assert.equal(r.j.startDiv,6);assert.equal(r.j.bestDiv,6);assert.equal(r.j.events.foundation,1);assert.match(r.html,/FROM VILLAGE TO WORLD CHAMPION/);
});
