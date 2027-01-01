import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createEngineContext} from './engine-harness.mjs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
const file=process.argv[2];if(!file)throw Error('Provide an exported career .json.gz');
const baseline=process.argv[3];const count=Number(process.argv[4]||1);assert.ok([1,5,10].includes(count));
const sources=baseline?[baseline,'js/engine.js']:['js/engine.js'];
const challenges=readFileSync('js/mf-challenges.js','utf8'),store=readFileSync('js/mf-store.js','utf8');
const mods=vm.createContext({});vm.runInContext(challenges,mods);vm.runInContext(store,mods);
const packed=gunzipSync(readFileSync(file)).toString();
const metrics=s=>({season:s.season,finished:s.seasonOver,division:s.teams[0].div,position:s.history?.[0]?.season===s.season?s.history[0].pos:null,budget:s.club.budget,players:s.squad.length,squadValue:s.squad.reduce((n,p)=>n+(p.value||0),0),rating:Math.round(s.squad.reduce((n,p)=>n+p.ovr,0)/s.squad.length*100)/100,staff:s.club.staff,facilities:Object.fromEntries(['trainingLvl','academyLvl','medical','scoutLvl','stadiumLvl','vip','shop'].map(k=>[k,s.club[k]])),profile:s.club.deleg241.economyMF31,history:s.club.governHistory7||[],finance:s.financeYears?.at(-1)?.wageRatio,projects:s.projects?.map(x=>x.key)});
const report=[];
for(const filename of sources){const src=readFileSync(filename,'utf8'),ctx=createEngineContext(src);ctx.packed=packed;vm.runInContext(challenges,ctx);const initial=vm.runInContext(`render=()=>{};noSave=true;Date.now=()=>1700000000000;let migrationSeed=2917;Math.random=()=>{migrationSeed=(Math.imul(migrationSeed,1664525)+1013904223)>>>0;return migrationSeed/4294967296;};state=parseCareer177(packed);configureCountry(state.country);migrate();validateSave(state);({raw:JSON.stringify(state),uid:uidCounter})`,ctx,{timeout:60000});
 const code=`const window={addEventListener(){}};const document={addEventListener(){}};const localStorage={getItem(){return null},setItem(){},removeItem(){}};\n${mods.MFChallenges.workerSource()}${src}\nrender=()=>{};noSave=true;\n${mods.MFStudio.workerSource()}\nlet seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};self.onmessage(job);validateSave(state);`;
 const fn=new Function('self','job',code);let result=null;const self={postMessage(v){if(v.progress===undefined)result=v;}};const start=performance.now();fn(self,{data:{...initial,plan:{type:'long',count,rollover:true,skipManual:false,turbo:true}}});const ms=performance.now()-start;assert.ok(result&&!result.error,result?.error||'No worker result');
 const row={version:filename==='js/engine.js'?'RC7':'baseline',seconds:Math.round(ms)/1000,steps:result.steps,completed:result.completed,reason:result.reason,before:metrics(JSON.parse(initial.raw)),after:metrics(JSON.parse(result.raw))};report.push(row);console.error(row.version,row.seconds,row.reason,row.after.staff);}
console.log(JSON.stringify({seed:2917,requested:count,report},null,2));
