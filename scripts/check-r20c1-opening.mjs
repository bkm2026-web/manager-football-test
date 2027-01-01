// Real synthetic new-career / codec regression. No browser, network or real saves.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
import {legacyOpeningCash20C,prototypeOpeningCash20C,scanOpeningCash20C} from './audit-opening-cash-r20c.mjs';
const source=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),baseline=legacyOpeningCash20C(source),sha=s=>createHash('sha256').update(s).digest('hex');
assert.equal(sha(baseline),'58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae','Exact R20-C reference required');
assert.notEqual(source,baseline);assert.equal(prototypeOpeningCash20C(baseline),source);
const scan=scanOpeningCash20C(source);assert.equal(scan.runtimeSha256,scan.prototypeSha256);assert.equal(scan.changed,74);assert.equal(scan.unchanged,2516);assert.ok(scan.changes.every(x=>x.prototype>0));
const run=(c,s)=>vm.runInContext(s,c,{timeout:120000}),read=(c,s)=>JSON.parse(run(c,'JSON.stringify('+s+')'));
const pack=c=>run(c,'JSON.stringify(packState177(state,nationFor177(state)))');
const snap=c=>read(c,`({budget:state.club.budget,seasonStart:state.club.seasonStart,division:myDiv(),local:state.teams.filter(t=>t.id!==0).map(t=>[t.name,t.div,t.money]),foreign:state.foreign.map(t=>[t.name,t.cc,t.div,t.money]),profile:state.masterProfile21})`);
function observeInitialization(src){
 // Record allocations before the already-existing summer window (which can transfer money).
 const hook='state.foreign = makeForeign();';
 const summer='  aiWindow("summer"); save();\n}';
 const allocationEnd='state.club.debt=0;state.club.instructions={};state.club.roles={};state.cashJournal=0;state.loanNet=0;save();};';
 if(src.split(hook).length!==2||src.split(summer).length!==2||src.split(allocationEnd).length!==2)throw Error('Missing opening QA hook');
 return src.replace(hook,`globalThis.openingC1=JSON.parse(JSON.stringify({budget:state.club.budget,local:state.teams.filter(t=>t.id!==0).map(t=>[t.name,t.div,t.money])}));${hook}`)
 .replace(summer,`  globalThis.beforeSummerC1=JSON.parse(JSON.stringify({local:state.teams.filter(t=>t.id!==0).map(t=>[t.name,t.div,t.money]),foreign:state.foreign.map(t=>[t.name,t.cc,t.div,t.money])}));\n${summer}`).replace(allocationEnd,`globalThis.finalOpeningC1=state.club.budget;${allocationEnd}`);
}
function career(src,config){const c=createEngineContext(observeInitialization(src));c.config=config;run(c,`Date.now=()=>1700000000000;const rowC1=WORLD_DRAFT_2917.find(x=>x[1]===config.code);if(!rowC1)throw Error('Missing association');selectedChallenge=config.takeover?'normal':'zero';startSyntheticCareer({name:config.name,country:rowC1[0],difficulty:'realist',seed:2026,takeover:config.takeover});state.masterProfile21=config.profile==='master'?'master':'rc8';if(config.profile==='master')state.club.deleg241.economyMF31='balanced';validateSave(state);if(masterFullActive21()!==(config.profile==='master'))throw Error('Wrong profile');`);return c;}
function load(src,raw){const c=createEngineContext(src);c.raw=raw;run(c,'state=parseCareer177(raw);configureCountry(state.country);validateSave(state)');return c;}
const cases=[];
// One representative affected takeover in each country. Both profiles represented; AND foundation in both profiles.
for(const [i,code] of ['AND','SMR','WAL','GIB','SOL','PNG'].entries()){
 const x=scan.changes.find(x=>x.code===code);cases.push({code,name:x.name,takeover:true,profile:i%2?'master':'original',expected:x.prototype});
}
for(const profile of ['original','master'])cases.push({code:'AND',name:'FC Opening QA',takeover:false,profile});
const rows=[];
const mode=process.argv[3]??'all';if(!['all','takeover','foundation'].includes(mode))throw Error('Unknown case selection');
for(const config of cases.filter(c=>mode==='all'||(mode==='takeover'?c.takeover:!c.takeover))){
 const a=career(baseline,config),b=career(source,config),x=snap(a),y=snap(b);
 assert.equal(x.budget,0,JSON.stringify(config));assert.ok(y.budget>0,JSON.stringify(config));if(config.expected!==undefined)assert.equal(y.budget,config.expected);
 const ix=read(a,'openingC1'),iy=read(b,'openingC1'),sx=read(a,'beforeSummerC1'),sy=read(b,'beforeSummerC1');
 assert.equal(read(a,'finalOpeningC1'),0);assert.ok(read(b,'finalOpeningC1')>0);assert.equal(x.division,y.division);if(config.takeover){assert.equal(ix.budget,0);assert.ok(iy.budget>0);}
 assert.deepEqual(sx.foreign,sy.foreign,'Foreign allocations before the initial summer window must not change');
 assert.equal(ix.local.length,iy.local.length);let corrected=0;
 for(let i=0;i<ix.local.length;i++){assert.deepEqual(ix.local[i].slice(0,2),iy.local[i].slice(0,2));if(ix.local[i][2]===0){assert.ok(iy.local[i][2]>0);corrected++;}else assert.equal(ix.local[i][2],iy.local[i][2]);}
 const finalLocalChanged=x.local.filter((v,i)=>v[2]!==y.local[i][2]).length,finalForeignChanged=x.foreign.filter((v,i)=>v[3]!==y.foreign[i][3]).length;
 // Both directions use the actual previous/current codec and validation.
 const old=pack(a),next=pack(b),oldLoaded=load(source,old),newLoaded=load(baseline,next);
 assert.deepEqual(snap(oldLoaded),x);assert.deepEqual(snap(newLoaded),y);assert.equal(pack(oldLoaded),old);assert.equal(pack(newLoaded),next);
 rows.push({...config,oldBudget:x.budget,newBudget:y.budget,localAICorrected:corrected,foreignAllocationUnchanged:sx.foreign.length,finalLocalChanged,finalForeignChanged,initialBudget:read(b,'finalOpeningC1'),exactCrossRead:true});
 console.error('PASS '+JSON.stringify(rows.at(-1)));
 // Drop references before the next synthetic career; avoid retaining many worlds.
 if(global.gc)global.gc();
}
const result={schema:1,baselineSha256:sha(baseline),candidateSha256:sha(source),node:process.version,scope:'synthetic takeover/foundation, profiles selected after initial career creation as in economic harness; actual packed codec both directions; not historical migration suite',catalog:scan,rows};
const dest=process.argv[2];if(dest)fs.writeFileSync(dest,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({cases:rows.length,catalog:scan.changed,rows},null,2));
