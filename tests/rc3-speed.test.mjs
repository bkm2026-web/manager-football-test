import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
test('catalog counts and dynamic schedule rules equal uncached formula in both world modes',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`state={}; const oldFactor=(code,div)=>{if(code==='ROU')return 1;const l=WORLD.find(x=>x[1]===code);if(!l)return 1;return Math.sqrt(Math.max(1,domesticMatchCount007(code,div,leagueRatings(l,div).length)/38));};for(const mode of [false,true,false,true]){chooseWorld2917(mode);for(const l of WORLD)for(let d=1;d<=6;d++)assert.equal(c1ScheduleFactor(l[1],d),oldFactor(l[1],d));assert.equal(c1ScheduleFactor('ZZZ',1),1);state.mfWorld05={rules:{'ENG:3':{legs:4,count:22}}};assert.equal(c1ScheduleFactor('ENG',3),oldFactor('ENG',3));state.mfWorld05.rules['ENG:3'].count=10;assert.equal(c1ScheduleFactor('ENG',3),oldFactor('ENG',3));delete state.mfWorld05;assert.equal(c1ScheduleFactor('ENG',3),oldFactor('ENG',3));}`,c,{timeout:10000});
});
test('hoisted discipline and injury seeds preserve the exact deterministic random values',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`const oldRandom=(p,t,salt)=>{let h=(parseInt(p.id.slice(1),36)>>>0)^Math.imul(state.season,2654435761)^Math.imul((t.s1Games||0)+salt,2246822519);h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967296;};for(const season of [1,17,125,500,1000]){state={season};for(const s1Games of [0,1,16,75,120])for(let i=0;i<80;i++){const p={id:'p'+(1700000000000+i*123456).toString(36)},t={s1Games};for(const salt of [17,47,61,97]){const expected=oldRandom(p,t,salt);assert.equal(s1Random(p,t,salt),expected);assert.equal(rc3RandomHash((parseInt(p.id.slice(1),36)>>>0)^rc3RandomSalt(season,s1Games,salt)),expected);}}}`,c,{timeout:10000});
});
test('specialized stamina calculation equals original formula for all valid ratings and varied ages and extras',()=>{
 const c=createEngineContext(source);c.assert=assert;
 vm.runInContext(`for(let ovr=20;ovr<=99;ovr++)for(const age of [16,21,30,31,40])for(const extra of [undefined,{}, {REZ:-15},{REZ:0},{REZ:15}]){const p={ovr,age,extra};assert.equal(s1BStamina(p),clamp(1+(75-skill22(p,['REZ']))*.007+(p.age>=31?.1:0),.7,1.35));}`,c,{timeout:10000});
});
