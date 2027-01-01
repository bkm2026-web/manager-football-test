import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const challenges=readFileSync(new URL('../js/mf-challenges.js',import.meta.url),'utf8');
const src=readFileSync(new URL('../js/mf-store.js',import.meta.url),'utf8');
function load(){const ctx={};runInNewContext(challenges,ctx);runInNewContext(src,ctx);return ctx.MFStudio;}
const plain=x=>JSON.parse(JSON.stringify(x));
test('all four editions are demo only and Full Control is separate',()=>{const a=load();assert.equal(a.edition(),'free');assert.equal(a.hasPro(),false);a.setDemo('pro');assert.equal(a.hasPro(),false);a.setDemo('ultimate');assert.equal(a.hasPro(),false);a.setDemo('complete');assert.equal(a.hasPro(),true);assert.equal(load().edition(),'free');a.setDemo('free');assert.equal(a.hasPro(),false);assert.throws(()=>a.setDemo('paid'));});
test('catalog is isolated and uses integer cents',()=>{const a=load(),e=a.editions();assert.deepEqual(plain(e.map(x=>x.id)),['free','pro','ultimate','complete']);e[0].price=4000;assert.equal(a.editions()[0].price,0);assert.ok([...a.editions(),...a.packs(),...a.cosmetics()].every(x=>Number.isSafeInteger(x.price)&&x.price>=0));assert.equal(a.price(4999),'49,99 lei');});
test('career type is not determined by purchase/demo entitlement',()=>{const a=load(),s={worldEditor2913:{custom:false,simulation:false}};a.setDemo('pro');assert.equal(a.careerType(s),'authentic');s.worldEditor2913.custom=true;assert.equal(a.careerType(s),'identity');s.worldEditor2913.simulation=true;assert.equal(a.careerType(s),'sandbox');a.setDemo('free');assert.equal(a.careerType(s),'sandbox');assert.equal(a.careerType({}),'authentic');});
test('integer validation rejects invalid, empty, fractional and out of range values',()=>{const a=load();for(const v of ['',null,undefined,true,'1.2','Infinity','NaN','101',-1])assert.throws(()=>a.safeInt(v,0,100,'test'));assert.equal(a.safeInt('0',0,100,'test'),0);assert.equal(a.safeInt('100',0,100,'test'),100);});
test('journal is bounded, validates its shape and preserves legacy saves',()=>{const a=load(),s={season:1,stepN:0};a.historyValid(s);for(let i=0;i<55;i++){a.appendHistory(s,'Edit '+i,[['Value',i,i+1]]);}assert.equal(s.mfStudioHistory.length,50);assert.equal(s.mfStudioHistory[0].subject,'Edit 54');assert.equal(s.mfStudioHistory.at(-1).subject,'Edit 5');a.historyValid(s);assert.throws(()=>a.historyValid({mfStudioHistory:[{season:1,step:0,subject:'bad',changes:[['x',4,'6']]}]}));assert.throws(()=>a.historyValid({mfStudioHistory:{}}));});
test('journal truncates oversized metadata, no executable references',()=>{const a=load(),s={season:2,stepN:9};a.appendHistory(s,'x'.repeat(500),[['x','y'.repeat(500),42]]);a.historyValid(s);assert.equal(s.mfStudioHistory[0].subject.length,200);assert.equal(s.mfStudioHistory[0].changes[0][1].length,300);assert.equal(s.mfStudioHistory[0].changes[0][2],'42');});
test('scenario blueprints round-trip and reject unknown fields or structural modifications',()=>{const a=load();const p=a.presets();assert.equal(p.length,3);for(const x of p)assert.deepEqual(plain(a.parseScenario(JSON.stringify(x))),plain(x));assert.throws(()=>a.scenario({...p[0],country:'ROU'}));assert.throws(()=>a.scenario({...p[0],reputation:31}));assert.throws(()=>a.scenario({...p[0],owner:'bogus'}));assert.throws(()=>a.parseScenario('x'.repeat(8193)));});

test('MON-02 catalog unlocks every individual item without granting the complete editor',()=>{
 const a=load(),items=[...a.packs(),...a.cosmetics(),...a.capital()];
 assert.equal(items.length,28);assert.equal(new Set(items.map(x=>x.id)).size,28);
 for(const item of items){assert.equal(a.hasProduct(item.id),false);a.grant(item.id);assert.equal(a.hasProduct(item.id),true);assert.equal(a.hasPro(),false);assert.equal(a.hasAdvanced(),false);}
 a.grant('editor');assert.equal(a.hasPro(),true);assert.equal(a.hasAdvanced(),false);
 a.setDemo('free');assert.equal(a.individual().length,items.length+1);assert.equal(a.hasPro(),true);
 const fresh=load();
 fresh.setDemo('pro');assert.equal(fresh.hasAdvanced(),true);assert.equal(fresh.hasProduct('kits'),false);
 fresh.setDemo('ultimate');assert.ok([...fresh.packs(),...fresh.cosmetics()].every(x=>fresh.hasProduct(x.id)));assert.ok(fresh.capital().every(x=>!fresh.hasProduct(x.id)));
 assert.throws(()=>a.grant('unknown'));assert.deepEqual(plain(a.capital().map(x=>x.amount)),[500000,2000000,10000000,50000000]);
});
test('MON-02 challenge presets, goals and saved cosmetics validate independently of demo activation',()=>{
 const a=load();for(const p of a.packs())assert.deepEqual(plain(a.parseScenario(JSON.stringify(a.productScenario(p.id)))),plain(a.productScenario(p.id)));
 const s={country:'ROU',teams:[{name:'Orizont',cc:'ROU'}],history:[{div:1,pos:1,cupW:true}],squad:[{aca:true},{aca:true}],managerCareer:{clubs:[{country:'ROU'},{country:'CAN'},{country:'ROU'}]}};
 s.mfStudioProducts={style:{club:a.clubKey(s),kits:'stripes',badges:'round',themes:'ocean',stadiums:'modern'},challenge:{id:'world'}};
 a.productMetadataValid(s);assert.equal(a.appearance(s).kits,'stripes');assert.equal(a.challengeProgress(s).value,2);assert.equal(a.challengeProgress(s,'road').value,0);assert.equal(a.challengeProgress(s,'giants').value,0);assert.equal(a.challengeProgress(s,'academy').value,0);assert.equal(a.challengeProgress(s).certified,false);
 s.teams[0].name='Different';assert.equal(a.appearance(s).kits,'classic');assert.equal(a.appearance(s).themes,'ocean');
 for(const p of a.cosmetics()){const opts=a.choices(p.id);assert.equal(opts.length,6);for(const [v] of opts)assert.match(a.graphic(p.id,v,'<script>'),/^<svg/);assert.equal(new Set(opts.slice(1).map(([v])=>a.graphic(p.id,v))).size,5);}
 assert.throws(()=>a.productMetadataValid({mfStudioProducts:{style:{club:'x',kits:'invalid'}}}));assert.throws(()=>a.productMetadataValid({mfStudioProducts:{challenge:{id:'invalid'}}}));
});
test('MON-02 simulation plans have explicit bounds and stop for decisions',()=>{
 const a=load();assert.deepEqual(plain(a.simulationSpec({type:'matches',count:100,rollover:true})),{type:'matches',count:100,rollover:true});
 for(const v of [{type:'other',count:1},{type:'seasons',count:4},{type:'matches',count:101},{type:'matches',count:0}])assert.throws(()=>a.simulationSpec(v));
 function simulate(initial,plan,offerAt=0){const out=[],ctx={state:null,uidCounter:0,configureCountry(){},delegation241:()=>({pending:ctx.state.pending||[]}),seasonLen:()=>3,self:{postMessage:v=>out.push(v)},runStep(){ctx.state.stepN++;ctx.state.week++;if(offerAt===ctx.state.stepN)ctx.state.offers.push({pid:'test'});if(ctx.state.week===3){ctx.state.seasonOver=true;ctx.state.history=[{season:ctx.state.season,move:'up'}];ctx.state.lastSeason={won:['cup']};}},newSeason(){ctx.state.season++;ctx.state.week=0;ctx.state.seasonOver=false;}};runInNewContext(a.workerSource(),ctx);ctx.self.onmessage({data:{raw:JSON.stringify(initial),uid:7,plan}});return out.at(-1);}
 const start={country:'ROU',season:1,stepN:0,week:0,offers:[],history:[]};let r=simulate(start,{type:'seasons',count:3,rollover:true});assert.equal(r.steps,9);assert.equal(r.completed,3);assert.equal(JSON.parse(r.raw).season,3);
 r=simulate(start,{type:'seasons',count:3,rollover:false});assert.equal(r.steps,3);assert.equal(r.completed,1);
 r=simulate(start,{type:'promotion',count:3,rollover:true});assert.equal(r.steps,3);assert.equal(r.reason,'Obiectiv atins');
 r=simulate(start,{type:'matches',count:10,rollover:true},2);assert.equal(r.steps,2);assert.match(r.reason,/Oferte/);
 r=simulate({...start,pending:[{id:1}]},{type:'matches',count:10,rollover:true});assert.equal(r.steps,0);assert.match(r.reason,/staff/);
 assert.equal(start.stepN,0);
});

test('PRO long simulation: 1/5/10 seasons, automatic offers and manual/approval stops',()=>{
 const a=load();for(const n of [1,5,10])assert.equal(a.simulationSpec({type:'long',count:n}).count,n);for(const n of [0,2,4,11])assert.throws(()=>a.simulationSpec({type:'long',count:n}));
 function simulate(count,{sell='auto',pending=false,manual=false,skipManual=false,over=false}={}){const out=[],modes=Object.fromEntries(['tactic','subs','mark','talk','lineup','sell'].map(k=>[k,'auto']));modes.sell=sell;if(manual)modes.lineup='manual';const d={modes,pending:pending?[{id:'approval'}]:[],paused:-1};const ctx={state:null,uidCounter:0,configureCountry(){},delegation241:()=>d,reviewStaff241(){},staffCandidate241:k=>k==='lineup'&&manual?{text:'Select XI'}:null,resolveOffer(id){ctx.state.offers=ctx.state.offers.filter(o=>o.id!==id)},delegationLog241(){},staffFor241:()=>({role:'sportiv'}),seasonLen:()=>35,self:{postMessage:v=>out.push(v)},runStep(){ctx.state.stepN++;ctx.state.week++;ctx.state.offers=[{id:'offer'}];if(ctx.state.week===35)ctx.state.seasonOver=true;},newSeason(){ctx.state.season++;ctx.state.week=0;ctx.state.seasonOver=false;}};runInNewContext(a.workerSource(),ctx);ctx.self.onmessage({data:{raw:JSON.stringify({country:'ENG',season:1,stepN:0,week:0,offers:[],seasonOver:over}),uid:7,plan:a.simulationSpec({type:'long',count,skipManual})}});return out.at(-1);}
 let r=simulate(10);assert.equal(r.steps,350);assert.equal(r.completed,10);assert.equal(r.reason,'Limita de sezoane atinsă');r=simulate(5,{over:true});assert.equal(r.completed,5);assert.equal(JSON.parse(r.raw).season,6);r=simulate(1,{sell:'manual'});assert.equal(r.steps,1);assert.match(r.reason,/Oferte/);r=simulate(1,{pending:true});assert.equal(r.steps,0);assert.match(r.reason,/aprobat/);r=simulate(1,{manual:true});assert.equal(r.steps,0);assert.match(r.reason,/manuală/);r=simulate(1,{manual:true,skipManual:true});assert.equal(r.steps,0);assert.match(r.reason,/manuală/);
});
