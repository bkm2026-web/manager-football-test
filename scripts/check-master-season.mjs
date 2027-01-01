// RC8 engine VM test, explicitly opt in to Master. No real saves or network writes.
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from './engine-harness.mjs';
const args=process.argv.slice(2),opt=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d;
const seed=Number(opt('--seed','2917')),limit=Number(opt('--timeout-ms','180000'));
const countryOption=opt('--country','România');
if(!Number.isSafeInteger(seed)||!Number.isSafeInteger(limit)||limit<1000)throw Error('Invalid seed or timeout');
const c=createEngineContext(fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));
c.countryOption=countryOption;
const country=vm.runInContext('WORLD_DRAFT_2917.find(row=>row[0]===countryOption||row[1]===countryOption)?.[0]',c);
if(!country)throw Error('Unknown country: '+countryOption);
c.config={name:'Master Season QA',country,difficulty:'accesibil',seed,takeover:false};c.transition=args.includes('--transition');
try{
 const report=JSON.parse(vm.runInContext(`selectedChallenge='zero';startSyntheticCareer(config);if(state.country!==config.country)throw Error('Unexpected career country: '+state.country);state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';if(!masterFullActive21())throw Error('Master not active');const audit=runAudit29(1,p=>console.log('PROGRESS '+JSON.stringify(p)));validateSave(state);const seasonReport=state.masterSeason21?.reports?.at(-1),finished=state.season;let next=null;console.log('SEASON_CHECKPOINT '+JSON.stringify({seed:config.seed,country:config.country,season:finished,completed:audit.rows.filter(x=>x.completed).length,active:masterFullActive21(),matches:audit.total.matches,aiMatches:audit.total.aiMatches,errors:audit.errors,warnings:audit.warnings,stop:audit.stop,seasonOver:state.seasonOver,fired:state.fired}));if(transition&&state.seasonOver&&!state.fired){newSeason();validateSave(state);const copy=unpackState177(JSON.parse(JSON.stringify(packState177(state,nationFor177(state)))));validateSave(copy);next={season:state.season,active:masterFullActive21(),codec:copy.season===state.season&&copy.masterProfile21===state.masterProfile21,advanced:state.season===finished+1,freeAgents:state.f2Free?.length||0};}JSON.stringify({next,seed:config.seed,country:config.country,profile:state.masterProfile21,active:masterFullActive21(),completed:audit.rows.filter(x=>x.completed).length,matches:audit.total.matches,aiMatches:audit.total.aiMatches,errors:audit.errors,warnings:audit.warnings,stop:audit.stop,elapsedMs:audit.elapsedMs,operating:seasonReport?.operating||null,feiCountries:Object.keys(seasonReport?.countryFEI||{}).length,spiCountries:Object.keys(seasonReport?.countrySPI||{}).length})`,c,{timeout:limit}));
 console.log('RESULT '+JSON.stringify(report));
 process.exitCode=report.completed===1&&report.active&&Object.keys(report.errors).length===0&&(!c.transition||report.next?.advanced&&report.next?.active&&report.next?.codec)?0:1;
}catch(e){console.error('BLOCKED/FAIL '+String(e.stack||e));process.exitCode=1;}
