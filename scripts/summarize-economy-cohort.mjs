// R20 QA only: compare matched trajectories, without changing the engine or saves.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

const profiles=['original','master'];
const statuses=['PASS','STOPPED','FAIL','BLOCKED','RUNNING'];
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const sum=(items,key)=>items.reduce((n,r)=>n+r[key],0);
const rate=(n,d)=>d>0?n/d:null;
const median=values=>{const a=values.filter(Number.isFinite).sort((a,b)=>a-b);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2:null;};
const scenarioKey=c=>JSON.stringify([c.country,c.start,c.difficulty,c.seed]);
const groupKey=c=>JSON.stringify([c.country,c.start,c.difficulty]);
const fail=(ok,message)=>{if(!ok)throw Error(message);};

export function summarizeCohort(reports,engineSha256){
 fail(Array.isArray(reports)&&reports.length>0,'No audit reports');
 fail(typeof engineSha256==='string'&&/^[a-f0-9]{64}$/.test(engineSha256),'Invalid engine SHA-256');
 const seen=new Set(),runs=[];let scopeSignature=null;
 for(const r of reports){
  const c=r?.config,label=`${c?.country}/${c?.profile}/${c?.seed}`;
  fail(r?.schema===1&&r.engineSha256===engineSha256,`Mixed or incompatible engine: ${label}`);
  fail(c&&typeof c.country==='string'&&c.country&&profiles.includes(c.profile)&&['lowest','takeover'].includes(c.start)&&['accesibil','realist','expert'].includes(c.difficulty)&&integer(c.seed)&&c.seed<=0xffffffff&&integer(c.seasons)&&c.seasons>=1&&c.seasons<=25,`Invalid scenario: ${label}`);
  const id=scenarioKey(c)+'/'+c.profile;fail(!seen.has(id),`Duplicate trajectory: ${label}`);seen.add(id);
  fail(statuses.includes(r.status)&&Array.isArray(r.seasons)&&r.seasons.length<=c.seasons,`Invalid report: ${label}`);
  const completed=[],errors={},warnings={};let unfinished=false;
  const keys=r.scope?.keys;
  if(r.scope!==null){
   fail(Array.isArray(keys)&&keys.length===174&&keys.every(k=>typeof k==='string'&&k.includes('|'))&&new Set(keys).size===174&&r.scope.associations===79&&new Set(keys.map(k=>k.split('|')[0])).size===79&&r.scope.clubs===2590,`Unexpected world scope: ${label}`);
   const signature=JSON.stringify([...keys].sort());fail(scopeSignature===null||scopeSignature===signature,`Mismatched division universe: ${label}`);scopeSignature=signature;
  }
  for(const [i,s] of r.seasons.entries()){
   fail(!unfinished&&(s.season===i+1||(!s.completed&&s.fired&&s.season===undefined)),`Non-contiguous seasons: ${label}`);
   for(const [from,to] of [[s.errors,errors],[s.warnings,warnings]]){fail(from&&typeof from==='object'&&!Array.isArray(from),`Missing diagnostics: ${label}`);for(const [k,v] of Object.entries(from)){fail(integer(v)&&v>0,`Invalid diagnostic count: ${label}`);to[k]=(to[k]||0)+v;}}
   if(!s.completed){unfinished=true;continue;}
   const q=s.coverage,rows=s.rows,all=Object.values(rows||{});
   fail(q&&Array.isArray(keys)&&all.length===keys.length&&keys.every(k=>Object.hasOwn(rows,k)),`Incomplete division coverage: ${label} S${s.season}`);
   for(const row of all){
    const fields=['clubCount161','clubs','wageOver','debtSample161','debtClubs161','cashSample161','negativeCash161','rosterCount298','ageSample161','u21Count161','n','nominal'];
    fail(fields.every(k=>integer(row[k]))&&row.clubCount161>0&&row.clubs<=row.clubCount161&&row.wageOver<=row.clubs&&row.debtSample161===row.clubCount161&&row.debtClubs161<=row.debtSample161&&row.cashSample161===row.clubCount161&&row.negativeCash161<=row.cashSample161&&row.u21Count161<=row.ageSample161&&row.transferPartial161===false,`Invalid sample: ${label} S${s.season}`);
    fail(row.clubs===0?row.medianWageRevenue161===null:Number.isFinite(row.medianWageRevenue161),`Missing payroll median: ${label}`);
    fail(row.n<3?row.transferPremium298===null:Number.isFinite(row.transferPremium298),`Invalid transfer sample: ${label}`);
   }
   for(const [a,b] of [['clubs','clubCount161'],['financeSample','clubs'],['wageOver','wageOver'],['debtClubs','debtClubs161'],['negativeCash','negativeCash161'],['rosterSample','rosterCount298'],['paidTransfers','n'],['paidFees','nominal']])fail(q[a]===sum(all,b),`Coverage mismatch ${a}: ${label} S${s.season}`);
   fail(q.clubs===r.scope.clubs&&q.associations===79&&q.divisions===174&&integer(s.matches)&&integer(s.aiMatches)&&integer(q.compactBytes)&&q.compactBytes>0,`Invalid season totals: ${label}`);
   completed.push({season:s.season,profile:c.profile,clubs:q.clubs,financeSample:q.financeSample,wageOver:q.wageOver,wageRate:rate(q.wageOver,q.financeSample),debtClubs:q.debtClubs,debtRate:rate(q.debtClubs,q.clubs),negativeCash:q.negativeCash,rosterSample:q.rosterSample,u21:sum(all,'u21Count161'),ageSample:sum(all,'ageSample161'),paidTransfers:q.paidTransfers,paidFees:q.paidFees,transferPremiumMedian:median(all.filter(x=>x.n>=3).map(x=>x.transferPremium298)),divisionMedianRating:median(all.map(x=>x.medianRating298)),divisionMedianAge:median(all.map(x=>x.medianAge161)),compactBytes:q.compactBytes,matches:s.matches,aiMatches:s.aiMatches,user:s.user??null,details20:s.details20??null,settlement20:s.settlement20??null,rows});
  }
  fail(r.status!=='PASS'||(completed.length===c.seasons&&!Object.keys(errors).length),`False PASS: ${label}`);
  runs.push({config:c,status:r.status,stop:r.stop??null,completed,errors,warnings});
 }
 const groups=new Map();for(const r of runs){const k=groupKey(r.config);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
 const comparisons=[];
 for(const [key,group] of groups){
  const pairs=[];
  for(const seed of [...new Set(group.map(r=>r.config.seed))].sort((a,b)=>a-b)){
   const a=group.find(r=>r.config.seed===seed&&r.config.profile==='original'),b=group.find(r=>r.config.seed===seed&&r.config.profile==='master');
   if(!a||!b)continue;const horizon=Math.min(a.completed.length,b.completed.length);if(!horizon)continue;
   pairs.push({seed,horizon,original:a,master:b});
  }
  // Use one common horizon, not the latest unequal years of separate trajectories.
  const horizon=pairs.length?Math.min(...pairs.map(p=>p.horizon)):0,signals=[];
  if(horizon&&pairs.length>=2){
   for(const profile of profiles){
    const snapshots=pairs.map(p=>({seed:p.seed,rows:p[profile].completed[horizon-1].rows}));
    for(const division of Object.keys(snapshots[0].rows)){
     for(const [metric,n,d] of [['wageOver70','wageOver','clubs'],['debt','debtClubs161','debtSample161']]){
      const samples=snapshots.map(p=>({seed:p.seed,affected:p.rows[division][n],sample:p.rows[division][d]}));
      // 25% with at least two affected clubs and full per-division sample. These are review signals only.
      if(samples.every(x=>x.sample>0&&x.affected>=2&&x.affected/x.sample>=.25)&&snapshots.every(p=>p.rows[division][d]===p.rows[division].clubCount161))signals.push({profile,division,metric,season:horizon,samples});
     }
    }
   }
  }
  const paired10=pairs.filter(p=>p.horizon>=10&&[p.original,p.master].every(r=>!Object.keys(r.errors).length)).length;
  const paired25=pairs.filter(p=>p.horizon>=25&&[p.original,p.master].every(r=>r.status==='PASS'&&!Object.keys(r.errors).length)).length;
  comparisons.push({scenario:JSON.parse(key),commonHorizon:horizon,matchedSeeds:pairs.map(p=>({seed:p.seed,horizon:p.horizon})),paired10,paired25,signals});
 }
 // A review gate, never an automatic approval to recalibrate or publish.
 const gate={structuralErrors:runs.some(r=>r.status==='FAIL'||Object.keys(r.errors).length),incomplete:runs.some(r=>r.status!=='PASS'),paired10AtLeastTwoSeeds:comparisons.some(c=>c.paired10>=2),paired25AtLeastOneSeed:comparisons.some(c=>c.paired25>=1)};
 gate.readyForCalibrationReview=!gate.structuralErrors&&!gate.incomplete&&gate.paired10AtLeastTwoSeeds&&gate.paired25AtLeastOneSeed&&comparisons.filter(c=>c.paired10>=1).length>=2;
 return {schema:1,engineSha256,thresholds:{wageRatio:.7,divisionReviewShare:.25,minAffected:2,minMatchedSeeds:2},notes:['Signals are descriptive, not confirmed defects. Debt is not insolvency.','Rates use observed club counts; division medians are unweighted across divisions. Transfer premium median uses divisions with at least three observed paid transfers.','No automatic gameplay change. Additional scenarios and human review remain necessary.'],gate,comparisons,totals:{trajectories:runs.length,seasons:runs.reduce((n,r)=>n+r.completed.length,0),matches:runs.reduce((n,r)=>n+sum(r.completed,'matches'),0),aiMatches:runs.reduce((n,r)=>n+sum(r.completed,'aiMatches'),0)},runs:runs.map(r=>({...r,completed:r.completed.map(({rows,...s})=>s)}))};
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [output,...inputs]=process.argv.slice(2);if(!output||!inputs.length)throw Error('Usage: node scripts/summarize-economy-cohort.mjs OUTPUT.json REPORT.json [...]');
 const engineSha256=createHash('sha256').update(fs.readFileSync(new URL('../js/engine.js',import.meta.url))).digest('hex');
 const result=summarizeCohort(inputs.map(f=>JSON.parse(fs.readFileSync(f,'utf8'))),engineSha256);
 fs.writeFileSync(output+'.tmp',JSON.stringify(result,null,2)+'\n');fs.renameSync(output+'.tmp',output);console.log(JSON.stringify({gate:result.gate,totals:result.totals,comparisons:result.comparisons.map(c=>({scenario:c.scenario,horizon:c.commonHorizon,matchedSeeds:c.matchedSeeds,signals:c.signals.length}))},null,2));
}
