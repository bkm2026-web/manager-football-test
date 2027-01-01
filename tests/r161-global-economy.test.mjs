import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
function probe(code,setup=''){
 const c=createEngineContext(source);c.assert=assert;
 return vm.runInContext(`{${setup}\n${code}}`,c,{timeout:60000});
}
const fixture=`
 chooseWorld2917(true);state={country:'România',season:4,marketPartial25:false,marketGlobalPartial161:false,marketYear25:{},marketHistory25:[],club:{budget:100,debt:5,recovery27:{principal:10,interestDue:2}},squad:[{age:20,ovr:65,pot:70,value:1000000,wage:3000}],financeYears:[{season:4,revenue:200,wages:120}],teams:[{id:0,cc:'ROU',div:4}],foreign:[{id:100,cc:'CAN',div:1,revenue:100,payroll:80,money:300,debt:15,sq:[{age:26,ovr:80,pot:80,value:13650000,wage:40000}]},{id:101,cc:'ENG',div:6,revenue:100,payroll:40,money:50,sq:[]}]};
`;
test('expanded universe scope matches every actual division, without changing economy policies',()=>probe(`
 startSyntheticCareer({name:'QA Economy',country:'Canada',difficulty:'accesibil',seed:2917,takeover:false});
 const scope=marketScope161(),keys=scope.flatMap(c=>c.divisions.map(d=>c.code+'|'+d));
 assert.equal(scope.length,79);assert.equal(keys.length,174);assert.equal(Object.keys(ECON25).length,17);assert.equal(Object.keys(FIN_POLICY).length,17);assert.equal(state.marketGlobalPartial161,false);
 assert.equal(marketDivisions161('ENG').at(-1),6);assert.equal(marketDivisions161('CAN').length,1);assert.equal(marketCoverage298().length,79);
 assert.ok(marketCoverage298().every(c=>c.divisions.every(d=>d.observations===0&&d.premium===null)));
 const before=JSON.stringify({...state,marketHistory25:[]});marketAudit25();const rows=state.marketHistory25.at(-1).rows;
 assert.equal(Object.keys(rows).length,174);assert.ok(keys.every(k=>Object.hasOwn(rows,k)));assert.equal(Object.values(rows).reduce((s,r)=>s+r.clubCount161,0),state.teams.length+state.foreign.length);
 assert.equal(JSON.stringify({...state,marketHistory25:[]}),before);
 validateSave(state);const copy=parseCareer177(JSON.stringify(packState177(state,nationFor177(state))));validateSave(copy);assert.equal(JSON.stringify(copy.marketHistory25),JSON.stringify(state.marketHistory25));assert.equal(copy.marketGlobalPartial161,false);
`));
test('paid transfers use buyer association and division, exclude loans and invalid prices',()=>probe(`
 const p={age:26,ovr:80,value:100};const buyer=state.foreign[0];
 priceBucket25(p,120,buyer);priceBucket25(p,100,buyer);priceBucket25(p,80,buyer);
 priceBucket25({...p,loanIn:true},100,buyer);priceBucket25({...p,kind:'imprumut'},100,buyer);priceBucket25(p,Infinity,buyer);priceBucket25({...p,value:0},100,buyer);priceBucket25(p,100,{cc:'XXX',div:1});priceBucket25(p,100,{cc:'CAN',div:7});
 assert.equal(Object.keys(state.marketYear25).join(','),'CAN|1');assert.equal(state.marketYear25['CAN|1'].n,3);assert.equal(state.marketYear25['CAN|1'].nominal,300);
 marketAudit25();const r=state.marketHistory25[0].rows['CAN|1'];assert.equal(r.transferPremium298,1);assert.equal(r.price80,13650000);assert.equal(r.transferPartial161,false);assert.equal(state.marketHistory25[0].rows['ENG|6'].n,0);assert.equal(marketTrends298('CAN|1').premiumSample,3);
`,fixture));
test('upgraded midseason rows do not pollute transaction trend; legacy complete observations survive',()=>probe(`
 state.marketGlobalPartial161=true;
 for(let i=0;i<3;i++){priceBucket25({ovr:80,age:26,value:100},100,state.foreign[0]);priceBucket25({ovr:80,age:26,value:100},150,state.foreign[1]);}
 marketAudit25();const old=state.marketHistory25[0].rows;
 assert.equal(old['CAN|1'].transferPartial161,true);assert.equal(old['CAN|1'].price80,null);assert.equal(old['CAN|1'].transferPremium298,null);assert.equal(marketTrends298('CAN|1').premium,null);assert.equal(old['CAN|1'].n,3);
 assert.equal(old['ENG|6'].transferPartial161,false);assert.equal(marketTrends298('ENG|6').premium,1.5);
 state.season++;state.marketGlobalPartial161=false;state.marketYear25={};for(let i=0;i<3;i++)priceBucket25({ovr:80,age:26,value:100},120,state.foreign[0]);marketAudit25();const t=marketTrends298('CAN|1');assert.equal(t.observations,2);assert.equal(t.transferObservations161,1);assert.equal(t.premiumSample,3);assert.equal(t.premium,1.2);assert.equal(t.premiumChange,null);assert.equal(t.premiumPeriod.first,5);
`,fixture));
test('financial and age samples distinguish unavailable from zero, include recovery debt and user club',()=>probe(`
 marketAudit25();const rows=state.marketHistory25[0].rows,can=rows['CAN|1'],rou=rows['ROU|4'],eng=rows['ENG|6'];
 assert.equal(can.medianWageRevenue161,.8);assert.equal(can.wageOver,1);assert.equal(can.medianCashRevenue161,3);assert.equal(can.medianDebt161,15);
 assert.equal(rou.medianDebt161,17);assert.equal(rou.medianWageRevenue161,.6);assert.equal(rou.u21Count161,1);assert.equal(rou.medianAge161,20);
 assert.equal(eng.medianDebt161,0);assert.equal(eng.medianAge161,null);assert.equal(eng.ageSample161,0);assert.equal(eng.transferPremium298,null);
 state.financeYears=[];state.season++;marketAudit25();assert.equal(state.marketHistory25[1].rows['ROU|4'].clubs,0);assert.equal(state.marketHistory25[1].rows['ROU|4'].medianWageRevenue161,null);
`,fixture));
test('legacy universe only exposes present association/division pairs; missing periods stay missing',()=>probe(`
 chooseWorld2917(false);const legacy=new Set(WORLD.map(r=>r[1]));
 const scope=marketScope161();assert.ok(scope.every(r=>legacy.has(r.code)));assert.ok(scope.length<=3);assert.ok(!marketDivisions161('XXX').length);
 state.marketHistory25=[{season:1,partial:false,rows:{'ENG|6':{n:3,transferPremium298:1,price80:100,n80prime:3}}},{season:2,partial:true,rows:{'ENG|6':{n:3,transferPremium298:9,price80:900,n80prime:3}}}];
 assert.equal(marketTrends298('ENG|6').premium,1);assert.equal(marketTrends298('ENG|6').observations,1);assert.equal(marketTrends298('ROU|4').observations,0);
`,fixture));
test('actual UI filter handles new association and sixth division; rejects unavailable division',()=>{
 const c=createEngineContext(source);c.assert=assert;
 const ui=readFileSync(new URL('../js/ui.js',import.meta.url),'utf8');
 const select=ui.slice(ui.indexOf('function select297('),ui.indexOf('\n',ui.indexOf('function select297(')));
 const handler=ui.slice(ui.indexOf('const oldChange297=handleE12Change;'),ui.indexOf('\n',ui.indexOf('const oldChange297=handleE12Change;')));
 vm.runInContext(`{${fixture} ${select} render=()=>{};function handleE12Change(){return false;} ${handler}
 assert.equal(handleE12Change({id:'country298',value:'CAN'}),true);assert.equal(marketCountry298,'CAN');assert.equal(marketDiv298,1);assert.equal(handleE12Change({id:'div298',value:'6'}),false);
 assert.equal(handleE12Change({id:'country298',value:'ENG'}),true);assert.equal(handleE12Change({id:'div298',value:'6'}),true);assert.equal(marketDiv298,6);assert.match(marketInflationHTML298(),/value="6" selected/);
 }`,c,{timeout:15000});
});
