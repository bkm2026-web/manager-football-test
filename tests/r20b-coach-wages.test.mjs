import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
function probe(code){const c=createEngineContext(source);c.assert=assert;return vm.runInContext(`{
 state={season:5,masterProfile21:'master',club:{deleg241:{economyMF31:'balanced'}},teams:[],foreign:[]};
 const t={id:100,name:'QA',cc:'AND',div:1,anchor:40,str:40,capacity:2500,money:1e6,sq:[],manager:{name:'Coach',skill:3,style:'echilibrat',formation:'4-4-2',since:3,until26:7,age:40,ageSeason26:5,experience:12}};
 state.foreign=[t];
 ${code}
}`,c,{timeout:30000});}
test('R20-B quote is monotonic by skill, rounded, positive, and never above the old scale',()=>probe(`
 const base=q1Recurring;let seenReduction=false;
 for(const revenue of [1,10000,50000,250000,1000000,24000000,155000000]){
  q1Recurring=()=>revenue;let prior=0;
  for(let skill=1;skill<=5;skill++){
   const p={skill},old=masterCoachWage21(t,p),w=masterCoachNewWage20B(t,p),share=[0,.02,.035,.05,.065,.08][skill];
   assert.ok(Number.isSafeInteger(w)&&w>=50&&w%25===0&&w>=prior&&w<=old);
   assert.ok(w===50||w*52<=revenue*share);seenReduction ||= w<old;prior=w;
  }
 }
 assert.ok(seenReduction);for(const invalid of [NaN,Infinity,-1,0]){q1Recurring=()=>invalid;assert.equal(masterCoachNewWage20B(t,t.manager),masterCoachWage21(t,t.manager));}q1Recurring=base;
`));
test('R20-B forecast excludes European guarantees, parachute and cash; quote has no career-state effects',()=>probe(`
 const before=JSON.stringify(state),quote=masterCoachNewWage20B(t,t.manager);assert.equal(JSON.stringify(state),before);
 t.money=1e9;t.euroGuarantee179=1e9;t.parachute178={old:1e9,next:10000,age:0};t.euroIncome178=1e9;
 assert.equal(masterCoachNewWage20B(t,t.manager),quote);
`));
test('R20-B leaves explicit and implicit unexpired coach salary intact',()=>probe(`
 const legacy=masterCoachWage21(t,t.manager);q1Recurring=()=>100000;
 assert.equal(masterCoachAnnualPay21(t),legacy*52);masterCoachSeason21(state);
 assert.equal(t.manager.masterWage21,legacy);assert.equal(t.manager.until26,7);
 const id=t.manager.masterStaffId21;t.manager.masterWage21=5000;state.season=6;t.div=2;masterCoachSeason21(state);
 assert.equal(t.manager.masterStaffId21,id);assert.equal(t.manager.masterWage21,5000);assert.equal(t.manager.until26,7);
 assert.equal(masterCoachAnnualPay21(t),260000);
`));
test('R20-B renewal applies the new quote only on expiry, retains identity and is idempotent',()=>probe(`
 t.manager.until26=5;t.manager.masterWage21=5000;q1Recurring=()=>100000;rng=()=>.99;
 const id=masterCoachRecord21(state,t).masterStaffId21,expected=masterCoachNewWage20B(t,t.manager);masterCoachSeason21(state);
 assert.equal(t.manager.masterStaffId21,id);assert.equal(t.manager.masterWage21,expected);assert.equal(t.manager.until26,7);assert.ok(masterStaffMarketValid21(state));
 const snapshot=JSON.stringify(state);masterCoachSeason21(state);assert.equal(JSON.stringify(state),snapshot);
`));
test('R20-B replacement from free market reprices the expired contract, not identity',()=>probe(`
 t.manager.age=68;t.manager.masterWage21=5000;q1Recurring=()=>100000;
 const free={name:'Available',age:42,ageSeason26:5,experience:15,skill:4,style:'echilibrat',formation:'4-4-2',since:2,masterWage21:9000};
 assert.ok(masterStaffRelease21(state,free,'coach','different club'));
 masterCoachSeason21(state);assert.equal(t.manager.masterStaffId21,free.masterStaffId21);assert.equal(t.manager.masterWage21,masterCoachNewWage20B(t,free));assert.equal(t.manager.until26,7);assert.equal(t.manager.since,5);assert.ok(masterStaffMarketValid21(state));
`));
test('R20-B fresh replacement without a free coach gets new quote; Original excludes all coach pay',()=>probe(`
 t.manager.age=68;q1Recurring=()=>100000;restoreSyntheticRng(42);
 masterCoachSeason21(state);assert.equal(t.manager.since,5);assert.equal(t.manager.masterWage21,masterCoachNewWage20B(t,t.manager));assert.ok(masterStaffMarketValid21(state));
 t.sq=[{wage:123}];assert.equal(aiPayroll178(t),52*(123+t.manager.masterWage21));state.masterProfile21='rc8';assert.equal(aiPayroll178(t),52*123);
`));

test('R20-B real synthetic world quote sweep across every club and all five levels',t=>{
 const c=createEngineContext(source);c.assert=assert;
 const result=vm.runInContext(`(()=>{
  selectedChallenge='zero';startSyntheticCareer({name:'R20-B world quote QA',country:'Canada',difficulty:'accesibil',seed:42,takeover:false});state.masterProfile21='master';state.club.deleg241.economyMF31='balanced';
  const all=[...state.teams,...state.foreign].filter(t=>t.id!==0),before=JSON.stringify(state),groups={},total={clubs:all.length,quotes:0,reduced:0,unchanged:0,floor:0,floorOverShare:0,invalidForecast:0};
  for(const t of all){const g=groups[t.cc+'|'+t.div]??={clubs:0,reduced:0,unchanged:0,floor:0};g.clubs++;let prior=0;const rev=q1Recurring(t);if(!Number.isFinite(rev)||rev<=0)total.invalidForecast++;
   for(let skill=1;skill<=5;skill++){const p={skill},old=masterCoachWage21(t,p),w=masterCoachNewWage20B(t,p),share=[0,.02,.035,.05,.065,.08][skill];total.quotes++;
    assert.ok(Number.isSafeInteger(w)&&w>=50&&w<=old&&w>=prior&&w%25===0);prior=w;
    const kind=w<old?'reduced':'unchanged';g[kind]++;total[kind]++;if(w===50){g.floor++;total.floor++;if(52*w>rev*share)total.floorOverShare++;}else assert.ok(52*w<=rev*share);
   }
  }
  assert.equal(total.clubs,2589);assert.equal(total.quotes,2589*5);assert.equal(total.invalidForecast,0);assert.equal(JSON.stringify(state),before);return JSON.stringify({total,groups});
 })()`,c,{timeout:120000});
 const r=JSON.parse(result);t.diagnostic(JSON.stringify({total:r.total,groups:Object.fromEntries(['AND|1','AND|2','SMR|1','ENG|1','ESP|1','GER|1','ITA|1','FRA|1'].map(k=>[k,r.groups[k]]))}));
});
