// R20-C read-only summary. Match an instrumented trajectory to the exact uninstrumented R20-B prefix.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {legacyOpeningCash20C} from './audit-opening-cash-r20c.mjs';
import {instrumentDebt20C,debtTotals20C,debtResidual20C} from './audit-debt-r20c.mjs';
const near=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<.005;
const require=(ok,msg)=>{if(!ok)throw Error(msg);};
const scenario=c=>[c.country,c.profile,c.start,c.difficulty,c.seed];
const matches=['rows','coverage','user','matches','aiMatches','details20','settlement20','errors','warnings','profile','completed','fired'];
const flows=['shortfall','newStadiumCredit','recoveryInterest','stadiumDue','stadiumPaid','extraRepayment','recoveryPrincipalPaid','recoveryInterestPaid','convertedToRecovery','writeoff'];
export function summarizeDebt20C(pairs,engineSha256,instrumentedSha256){
 require(Array.isArray(pairs)&&pairs.length>0,'Missing report pairs');
 const trajectories=[],seen=new Set();let seasons=0,settlements=0,aiMatches=0,userMatches=0;
 for(const [run,base] of pairs){
  const tag=JSON.stringify(scenario(run.config));require(!seen.has(tag),'Duplicate trajectory');seen.add(tag);
  require(run.schema===1&&base.schema===1&&run.engineSha256===engineSha256&&base.engineSha256===engineSha256,'Mixed engine');
  require(run.debtInstrumentation?.schema===1&&run.debtInstrumentation.instrumentedSha256===instrumentedSha256&&!base.debtInstrumentation,'Incorrect instrumentation or baseline');
  require(run.status==='PASS'&&base.status==='PASS'&&run.seasons.length===run.config.seasons&&base.seasons.length===base.config.seasons&&base.seasons.length>=run.seasons.length,'Incomplete report');
  require(isDeepStrictEqual(scenario(run.config),scenario(base.config))&&isDeepStrictEqual(run.scope,base.scope)&&run.scope.clubs===2590&&run.scope.keys.length===174,'Scenario/scope mismatch');
  const cumulative=Object.fromEntries(flows.map(k=>[k,0])),byId=new Map(),annual=[];let priorEnd=null,transitionReviewCount=0,refinancedCount=0;
  for(const [i,s] of run.seasons.entries()){
   const b=base.seasons[i],d=s.debt20,t=d?.totals;
   require(s.season===i+1&&b.season===s.season&&s.completed&&!Object.keys(s.errors).length&&matches.every(k=>isDeepStrictEqual(s[k],b[k])),'Baseline parity failed '+tag+' S'+s.season);
   require(d.schema===1&&d.season===s.season&&t.clubs===2589&&d.userDebt>=0&&t.indebted+ +(d.userDebt>0)===s.coverage.debtClubs&&t.unreconciled===0&&t.outsideSettlementClubs===0,'Debt reconciliation/coverage failed');
   require(Object.keys(d.groups).length===174&&run.scope.keys.every(k=>Object.hasOwn(d.groups,k)),'Missing debt divisions');
   for(const k of Object.keys(debtTotals20C()))require(near(t[k],Object.values(d.groups).reduce((sum,g)=>sum+g[k],0)),'Group total mismatch '+k);
   require(near(t.closingDebt,t.stadiumDebt+t.otherBankDebt+t.recoveryPrincipal+t.recoveryInterestDue),'Debt composition mismatch');
   require(near(t.closingDebt-t.openingDebt,t.shortfall+t.newStadiumCredit+t.recoveryInterest-t.stadiumPaid-t.extraRepayment-t.recoveryPrincipalPaid-t.recoveryInterestPaid-t.writeoff),'Aggregate debt equation mismatch');
   if(priorEnd!==null)require(near(priorEnd,t.openingDebt),'Debt changed between seasons');priorEnd=t.closingDebt;
   const ids=new Set();for(const r of d.affected){require(!ids.has(r.id)&&Math.abs(debtResidual20C(r))<.005&&Math.abs(r.outsideDelta)<.005,'Unreconciled individual debt record');ids.add(r.id);const c=byId.get(r.id)??{id:r.id,name:r.name,debtSeasons:0,negativeOperatingSeasons:0,shortfallSeasons:0,writeoffSeasons:0,arrearsSeasons:0,indebtedLossSeasons:0,runLoss:0,maxRunLoss:0,lastLoss:0,lastDebt:0,key:r.endKey};
    const e=r.seasonClosing,loss=e.total>0&&r.op.operating<0;c.debtSeasons+=+(e.total>0);c.negativeOperatingSeasons+=+(r.op.operating<0);c.shortfallSeasons+=+(r.flows.shortfall>0);c.writeoffSeasons+=+(r.flows.writeoff>0);c.arrearsSeasons+=+(e.arrears>0);c.indebtedLossSeasons+=+loss;if(loss){c.runLoss=c.lastLoss===s.season-1?c.runLoss+1:1;c.maxRunLoss=Math.max(c.maxRunLoss,c.runLoss);c.lastLoss=s.season;}c.lastDebt=e.total;c.lastSeen=s.season;c.key=r.endKey;byId.set(r.id,c);
   }
   require(d.affected.filter(r=>r.seasonClosing.total>0).length===t.indebted&&d.affected.filter(r=>r.op.operating<0).length===t.negativeOperating,'Missing affected clubs');
   for(const k of flows)cumulative[k]+=t[k];transitionReviewCount+=d.transitionReviews.length;refinancedCount+=d.transitionReviews.filter(x=>x.before.annual!==x.after.annual).length;
   seasons++;settlements+=t.clubs;aiMatches+=s.aiMatches;userMatches+=s.matches;
   annual.push({season:s.season,parity:true,...t,userDebt:d.userDebt,stadiumDebtShare:t.closingDebt?t.stadiumDebt/t.closingDebt:null,transitionReviews:d.transitionReviews.length,refinanced:d.transitionReviews.filter(x=>x.before.annual!==x.after.annual).length});
  }
  const history=[...byId.values()],last=run.seasons.at(-1),n=run.seasons.length,repeat=history.filter(c=>c.shortfallSeasons>=2||c.maxRunLoss>=3||c.writeoffSeasons>=2||c.arrearsSeasons>=2).map(c=>({...c,lastDebt:c.lastSeen===n?c.lastDebt:0})).sort((a,b)=>b.shortfallSeasons-a.shortfallSeasons||b.maxRunLoss-a.maxRunLoss||b.lastDebt-a.lastDebt);
  trajectories.push({config:run.config,annual,cumulative,transitionReviewCount,refinancedCount,repeatShortfall:history.filter(c=>c.shortfallSeasons>=2).length,indebtedLoss3Consecutive:history.filter(c=>c.maxRunLoss>=3).length,repeatWriteoff:history.filter(c=>c.writeoffSeasons>=2).length,repeatArrears:history.filter(c=>c.arrearsSeasons>=2).length,repeat,finalDivisions:Object.entries(last.debt20.groups).filter(([,g])=>g.indebted>0||g.negativeOperating>0).map(([division,g])=>({division,...g})).sort((a,b)=>b.indebtedNegativeOperating-a.indebtedNegativeOperating||b.indebted-b.indebted)});
 }
 return {schema:1,engineSha256,instrumentedSha256,seasons,settlements,aiMatches,userMatches,trajectories};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [dest,...files]=process.argv.slice(2);const legacy=files.at(-1)==='--legacy-opening-cash';if(legacy)files.pop();if(!dest||!files.length||files.length%2)throw Error('Usage: summarize-debt-r20c.mjs output.json run.json baseline.json [...] [--legacy-opening-cash]');
 const runtime=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),source=legacy?legacyOpeningCash20C(runtime):runtime,sha=s=>createHash('sha256').update(s).digest('hex');
 const pairs=Array.from({length:files.length/2},(_,i)=>files.slice(i*2,i*2+2).map(f=>JSON.parse(fs.readFileSync(f,'utf8'))));
 const summary=summarizeDebt20C(pairs,sha(source),sha(instrumentDebt20C(source)));fs.writeFileSync(dest,JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({seasons:summary.seasons,settlements:summary.settlements,aiMatches:summary.aiMatches,userMatches:summary.userMatches,trajectories:summary.trajectories.map(x=>({config:x.config,last:x.annual.at(-1),repeatShortfall:x.repeatShortfall,indebtedLoss3Consecutive:x.indebtedLoss3Consecutive,repeatWriteoff:x.repeatWriteoff,repeatArrears:x.repeatArrears}))},null,2));
}
