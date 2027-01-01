import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('country economics cache matches original across modes and live custom counts',()=>{
 const c=createEngineContext(read('js/engine.js'));c.assert=assert;
 vm.runInContext(`state={};const old=t=>{const l=WORLD.find(x=>x[1]===t.cc)||RO_WORLD,d=t.div||1,ratings=leagueRatings(l,d),avg=ratings.reduce((s,x)=>s+x[1],0)/ratings.length,fac=l[1]==='ROU'?1:Math.exp((avg-RO_ECON[d].avg)*.17)*(l[1]==='ENG'?1.5:1.08);return {avg,fac,d,n:worldRule05(t.cc,d)?.count??ratings.length,tv:(l[1]==='ROU'&&d===2?35000:RO_ECON[d].tv)*fac,ref:RO_ECON[d].ref*Math.pow(fac,.34)};};for(const mode of [false,true,false,true]){chooseWorld2917(mode);for(const l of WORLD)for(let div=1;div<=6;div++){const t={cc:l[1],div};assert.deepEqual(e17CountryEcon(t),old(t));}const t={cc:'ENG',div:3};state.mfWorld05={rules:{'ENG:3':{count:22}}};assert.deepEqual(e17CountryEcon(t),old(t));state.mfWorld05.rules['ENG:3'].count=10;assert.deepEqual(e17CountryEcon(t),old(t));delete state.mfWorld05;assert.deepEqual(e17CountryEcon(t),old(t));}`,c);
});
test('turbo changes reporting cadence only and cannot bypass staff decisions',()=>{
 const api={};vm.runInNewContext(read('js/mf-challenges.js'),api);vm.runInNewContext(read('js/mf-store.js'),api);
 function run(turbo,manual=false){let clock=0;const out=[],d={modes:Object.fromEntries(['tactic','subs','mark','talk','lineup','sell'].map(k=>[k,'auto'])),pending:[],paused:-1,log:[]};if(manual)d.modes.lineup='manual';const c={state:null,uidCounter:0,Date:{now:()=>clock},configureCountry(){},delegation241:()=>d,reviewStaff241(){},staffCandidate241:k=>manual&&k==='lineup'?{text:'XI'}:null,seasonLen:()=>35,self:{postMessage:v=>out.push(v)},runStep(){clock+=100;c.state.stepN++;c.state.week++;if(c.state.week===35)c.state.seasonOver=true;},newSeason(){c.state.season++;c.state.week=0;c.state.seasonOver=false;}};vm.runInNewContext(api.MFStudio.workerSource(),c);c.self.onmessage({data:{raw:JSON.stringify({country:'ENG',season:1,stepN:0,week:0,offers:[],seasonOver:false}),uid:1,plan:api.MFStudio.simulationSpec({type:'long',count:10,turbo,skipManual:true})}});return out;}
 const a=run(false),b=run(true);assert.deepEqual(JSON.parse(JSON.stringify(a.at(-1))),JSON.parse(JSON.stringify(b.at(-1))));assert.equal(b.at(-1).completed,10);assert.ok(b.length<a.length);assert.equal(run(true,true).at(-1).steps,0);assert.match(run(true,true).at(-1).reason,/manual/);
});
