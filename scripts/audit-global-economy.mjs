// Read-only synthetic career audit. No browser, real saves, network or gameplay tuning.
import fs from 'node:fs';
import vm from 'node:vm';
import {createHash} from 'node:crypto';
import {createEngineContext} from './engine-harness.mjs';
import {describeSeason20,summarizeSettlement20} from './audit-season-details.mjs';
import {prototypeOpeningCash20C,legacyOpeningCash20C} from './audit-opening-cash-r20c.mjs';
import {instrumentDebt20C,debtSnapshot20C,debtResidual20C,createDebtObserver20C,debtTotals20C,addDebt20C} from './audit-debt-r20c.mjs';
const args=process.argv.slice(2), options=new Map();
const allowed=['--country','--profile','--start','--difficulty','--seed','--seasons','--timeout-ms','--report','--debt','--opening-cash'];
for(let i=0;i<args.length;i+=2){const [k,v]=args.slice(i,i+2);if(!allowed.includes(k)||!v||v.startsWith('--')||options.has(k))throw Error('Invalid option: '+k);options.set(k,v);}
const opt=(k,d)=>options.get(k)??d;
const config={country:opt('--country','CAN'),profile:opt('--profile','original'),start:opt('--start','lowest'),difficulty:opt('--difficulty','accesibil'),seed:Number(opt('--seed','2917')),seasons:Number(opt('--seasons','3')),timeoutMs:Number(opt('--timeout-ms','180000'))};
if(!['original','master'].includes(config.profile)||!['lowest','takeover'].includes(config.start)||!['accesibil','realist','expert'].includes(config.difficulty)||!Number.isInteger(config.seed)||config.seed<0||config.seed>0xffffffff||!Number.isInteger(config.seasons)||config.seasons<1||config.seasons>25||!Number.isInteger(config.timeoutMs)||config.timeoutMs<1000||config.timeoutMs>3600000)throw Error('Invalid audit configuration');
const observeDebt=opt('--debt','no');if(!['yes','no'].includes(observeDebt))throw Error('Invalid debt option');
const openingCash=opt('--opening-cash','runtime');if(!['runtime','legacy','finer'].includes(openingCash))throw Error('Invalid opening cash experiment');
const runtimeSource=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),source=openingCash==='finer'?prototypeOpeningCash20C(runtimeSource):openingCash==='legacy'?legacyOpeningCash20C(runtimeSource):runtimeSource,instrumented=observeDebt==='yes'?instrumentDebt20C(source):source,c=createEngineContext(instrumented);
if(observeDebt==='yes')vm.runInContext([debtSnapshot20C,debtResidual20C,createDebtObserver20C,debtTotals20C,addDebt20C].map(f=>f.toString()).join('\n')+'\nconst debt20C=createDebtObserver20C();const review20C=q2Review;q2Review=function(t,...a){const before=debtSnapshot20C(t),result=review20C(t,...a);debt20C.review(t,before,debtSnapshot20C(t));return result;};',c);
c.observeDebt=observeDebt==='yes';
c.config=config;
vm.runInContext(describeSeason20.toString()+"\n"+summarizeSettlement20.toString(),c,{timeout:1000});
const run=code=>vm.runInContext(code,c,{timeout:config.timeoutMs});
const read=code=>JSON.parse(run('JSON.stringify('+code+')'));
const report={schema:1,environment:'Node VM synthetic career, engine only',node:process.version,engineSha256:createHash('sha256').update(source).digest('hex'),config,scope:null,seasons:[],status:'RUNNING',stop:null};
if(openingCash==='finer')report.openingCashExperiment={variant:'finer',baseEngineSha256:createHash('sha256').update(legacyOpeningCash20C(runtimeSource)).digest('hex')};
if(observeDebt==='yes')report.debtInstrumentation={schema:1,instrumentedSha256:createHash('sha256').update(instrumented).digest('hex')};
const dest=opt('--report',null);
function persist(){if(dest){fs.writeFileSync(dest+'.tmp',JSON.stringify(report,null,2)+'\n');fs.renameSync(dest+'.tmp',dest);}}
try{
 report.scope=read(`(()=>{
  const row=WORLD_DRAFT_2917.find(x=>x[1]===config.country||x[0]===config.country);if(!row)throw Error('Unknown association '+config.country);
  if(config.start==='lowest')selectedChallenge='zero';
  startSyntheticCareer({name:config.start==='lowest'?'FC Economy QA':row[4][0],country:row[0],difficulty:config.difficulty,seed:config.seed,takeover:config.start==='takeover'});
  if(activeCode()!==row[1])throw Error('Unexpected association');
  if(config.profile==='master'){state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';}
  else state.masterProfile21='rc8';
  if(masterFullActive21()!==(config.profile==='master'))throw Error('Unexpected engine profile');
  const scope=marketScope161(),keys=scope.flatMap(x=>x.divisions.map(d=>x.code+'|'+d));
  if(scope.length!==79||keys.length!==174)throw Error('Unexpected world coverage');
  validateSave(state);return {associations:scope.length,divisions:keys.length,keys,clubs:state.teams.length+state.foreign.length,code:row[1],userDivision:myDiv()};
 })()`);
 persist();
 for(let i=0;i<config.seasons;i++){
  const result=read(`(()=>{
   if(observeDebt)debt20C.reset();
   if(state.seasonOver&&!state.fired)newSeason();
   if(state.fired)return {completed:false,fired:true,errors:{},warnings:{},stop:'Manager dismissed'};
   if(masterFullActive21()!==(config.profile==='master'))throw Error('Unexpected engine profile');
   if(observeDebt)debt20C.open(state);
   const season=state.season,recorded=new Map(),settleBase=settleAI;
   // Observe actual annual settlement; no changes to salary, revenue, state or RNG.
   settleAI=function(t,...args){
    const master=masterFullActive21(),player=(t.sq||[]).reduce((n,p)=>n+(p.wage||0),0)*52;
    const coach=master?masterCoachAnnualPay21(t):0,specialist=master?masterSpecialistAnnualPay21(t):0;
    const result=settleBase(t,...args);
    if(t.id&&!recorded.has(t.id))recorded.set(t.id,{key:t.cc+'|'+t.div,player,coach,specialist,pay:t.payroll,revenue:t.revenue});
    return result;
   };
   let a;try{a=runAudit29(1);}finally{settleAI=settleBase;}
   const r=a.rows[0],h=state.marketHistory25?.at(-1);
   validateSave(state);
   if(!r?.completed)return {season,completed:false,fired:!!state.fired,errors:a.errors,warnings:a.warnings,stop:a.stop,elapsedMs:a.elapsedMs};
   if(h?.season!==season||h.partial)throw Error('Missing complete season snapshot');
   const keys=marketScope161().flatMap(x=>x.divisions.map(d=>x.code+'|'+d)),rows=h.rows;
   if(keys.length!==Object.keys(rows).length||keys.some(k=>!Object.hasOwn(rows,k)))throw Error('Missing or unexpected division rows');
   for(const [key,row] of Object.entries(rows)){
    if(row.transferPartial161||!Number.isInteger(row.n)||row.n<0||!Number.isInteger(row.clubCount161)||row.clubCount161<1)throw Error('Invalid row '+key);
    if(Object.values(row).some(v=>typeof v==='number'&&!Number.isFinite(v)))throw Error('Nonfinite row '+key);
    if(row.clubs>row.clubCount161||row.wageOK+row.wageOver>row.clubs||row.cashSample161>row.clubCount161||row.debtSample161>row.clubCount161||row.u21Count161>row.ageSample161)throw Error('Invalid samples '+key);
   }
   const values=Object.values(rows),sum=k=>values.reduce((n,r)=>n+(r[k]??0),0),clubs=state.teams.length+state.foreign.length;
   if(sum('clubCount161')!==clubs)throw Error('Club coverage mismatch');
   if(sum('cashSample161')!==clubs||sum('debtSample161')!==clubs)throw Error('Missing valid cash/debt');
   const bytes=new TextEncoder().encode(JSON.stringify(packState177(state,nationFor177(state)))).byteLength;
   const debt20=observeDebt?debt20C.close(state):undefined;
   if(debt20&&(debt20.totals.unreconciled||debt20.totals.outsideSettlementClubs||debt20.totals.indebted+ +(debt20.userDebt>0)!==sum('debtClubs161')))throw Error('Debt audit reconciliation failed '+JSON.stringify(debt20.totals));
   return {debt20,season,completed:true,fired:!!state.fired,profile:state.masterProfile21,errors:a.errors,warnings:a.warnings,stop:a.stop,matches:a.total.matches,aiMatches:a.total.aiMatches,elapsedMs:a.elapsedMs,user:{division:r.division,position:r.position,startCash:r.startCash,endCash:r.endCash,realizedPayroll:r.realizedPayroll},coverage:{associations:new Set(keys.map(k=>k.split('|')[0])).size,divisions:keys.length,clubs,financeSample:sum('clubs'),wageOver:sum('wageOver'),debtClubs:sum('debtClubs161'),negativeCash:sum('negativeCash161'),rosterSample:sum('rosterCount298'),paidTransfers:sum('n'),paidFees:sum('nominal'),divisionsWithPaidSample:values.filter(r=>r.n>=3).length,compactBytes:bytes},details20:describeSeason20(state,a),settlement20:summarizeSettlement20([...recorded.values()]),rows};
  })()`);
  report.seasons.push(result);
  if(Object.keys(result.errors).length){report.status='FAIL';report.stop=result.stop;break;}
  if(!result.completed){report.status=result.fired?'STOPPED':'FAIL';report.stop=result.stop;break;}
  if(result.fired&&i+1<config.seasons){report.status='STOPPED';report.stop='Manager dismissed after completed season';break;}
  if(i+1===config.seasons)report.status='PASS';
  console.error('CHECKPOINT '+JSON.stringify({season:result.season,coverage:result.coverage,errors:result.errors,warnings:result.warnings,fired:result.fired}));persist();
 }
}catch(e){report.status=e.code==='ERR_SCRIPT_EXECUTION_TIMEOUT'?'BLOCKED':'FAIL';report.stop=String(e.message||e);}
if(report.status==='RUNNING')report.status='FAIL';
persist();
console.log(JSON.stringify(dest?{status:report.status,stop:report.stop,config,completed:report.seasons.filter(x=>x.completed).length,report:dest}:report,null,2));
process.exitCode=report.status==='PASS'?0:report.status==='STOPPED'||report.status==='BLOCKED'?2:1;
