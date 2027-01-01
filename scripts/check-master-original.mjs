// Compare deterministic Original-mode sporting and financial state against an unmodified RC8 source.
// This is an engine VM comparison, not browser/Drive validation.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
const args=process.argv.slice(2),opt=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d;
const baseline=opt('--baseline',null),steps=Number(opt('--steps','8')),seed=Number(opt('--seed','2917'));
if(!baseline||!Number.isInteger(steps)||steps<1||steps>120||!Number.isInteger(seed))throw Error('Use --baseline path/to/original/js/engine.js --steps 8 --seed 2917');
const sources={baseline:fs.readFileSync(baseline,'utf8'),candidate:fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8')};
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const runs={};
for(const [kind,source] of Object.entries(sources)){
 const c=createEngineContext(source);c.config={name:'Original parity QA',country:'România',difficulty:'accesibil',seed,takeover:false};c.steps=steps;c.kind=kind;
 const result=JSON.parse(vm.runInContext(`Date.now=()=>1700000000000;selectedChallenge='zero';startSyntheticCareer(config);state.club.deleg241.economyMF31='original';if(kind==='candidate')state.masterProfile21='rc8';let played=0;for(let i=0;i<steps&&!state.seasonOver&&!state.fired;i++){const before=state.stepN;runStep();if(state.stepN===before)throw Error('No progress');played++;}validateSave(state);JSON.stringify({played,clock:[state.season,state.week,state.stepN,state.rs],club:state.club,squad:state.squad,youth:state.youth,loans:state.loans,teams:state.teams,foreign:state.foreign,table:state.table,foreignLeagues:state.flg,finance:state.finLog,results:state.results,freeAgents:state.f2Free,europe:state.euro,international:state.internationalRC8})`,c,{timeout:180000}));
 runs[kind]=Object.fromEntries(Object.entries(result).map(([k,v])=>[k,k==='played'||k==='clock'?v:digest(v)]));
}
const fields=Object.keys(runs.baseline),different=fields.filter(k=>JSON.stringify(runs.baseline[k])!==JSON.stringify(runs.candidate[k]));
console.log(JSON.stringify({seed,steps,baseline:runs.baseline,candidate:runs.candidate,different,pass:different.length===0&&runs.baseline.played===steps},null,2));
process.exitCode=different.length===0&&runs.baseline.played===steps?0:1;
