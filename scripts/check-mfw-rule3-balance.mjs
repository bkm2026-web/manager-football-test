// Natural current-career audit. No synthetic cash, results, age, RNG or state edits.
// node --expose-gc scripts/check-mfw-rule3-balance.mjs COUNTRY SEED YEARS PROFILE OUT
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync,appendFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import Z from '../js/r24-save-codec.js';
const [country='AND',seedText='42',yearsText='10',policy='medium',out='/tmp/mfw-rule3-balance']=process.argv.slice(2);
const seed=Number(seedText),years=Number(yearsText);
const policies={
 basic:{plan:'local',preset:'basic',targets:[],prudent:true},
 medium:{plan:'attendance',preset:'medium',targets:['training','medical','services','coach'],prudent:true},
 advanced:{plan:'performance',preset:'advanced',targets:['stadium','academy','training','medical','services','coach','physio','scout'],prudent:false}
};
assert.ok(Object.hasOwn(policies,policy));assert.ok(Number.isInteger(years)&&years>=1&&years<=50);
const p=policies[policy],start=performance.now();mkdirSync(out,{recursive:true});
const log=join(out,'seasons.jsonl'),summary=join(out,'summary.json');writeFileSync(log,'');
let s=C.createCurrent({country,manager:'QA',name:'Rule 3 Balance',seed,color:'#15803d'}),commands=0,leagueMatches=0,cupMatches=0,projects=0,completions=0;
const result={status:'RUNNING',country,seed,years,policy,profile:p,seasons:[],limits:'Natural deterministic policy, not player behavior forecast or physical device/storage test.'};
const persist=()=>writeFileSync(summary,JSON.stringify(result,null,2)+'\n');
const hash=raw=>createHash('sha256').update(raw).digest('hex');
const bytes=raw=>Buffer.byteLength(raw,'utf8');
const go=(type,extra={})=>{try{s=C.commandCurrent(s,{type,...extra});commands++;}catch(e){console.error(JSON.stringify({country,policy,season:C.seasonNumber(s),round:s.round,phase:s.phase,cup:s.world?.current?.status,type,extra,error:e.message}));throw e;}};
persist();
try{
 for(let y=1;y<=years;y++){
  assert.equal(C.seasonNumber(s),y);const t=performance.now(),from=s.finance.entries.length,before=s.finance.balance,firstCommands=commands;
  let planned=false,low=before,peakDebt=0,signings=0,refused=0;
  const observe=()=>{const f=C.finance(s);low=Math.min(low,f.balance);peakDebt=Math.max(peakDebt,f.operationsArrears+f.wageArrears);assert.ok(f.balance>=0&&f.operationsArrears>=0&&f.wageArrears>=0);};
  observe();
  while(C.seasonNumber(s)===y){
   const c=s.world?.current;
   if(c&&c.status!=='complete'){
    if(c.status==='report'&&c.match)cupMatches++;
    go(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',c.status==='report'?{}:{mode:'full'});
   }else if(s.phase==='ready'){
    let v=C.clubBasic(s);
    if(v.canManage){
     for(const work of v.advanced.projects.filter(x=>x.ready)){go('club-complete',{project:work.id});completions++;}
     v=C.clubBasic(s);
     if(!v.sponsor){go('club-sponsor',{plan:p.plan});signings++;}
     if(!planned){
      planned=true;
      if(C.squad(s).trainingEvolution.preset!==p.preset)go('training-preset',{preset:p.preset});
      for(const target of p.targets){
       const v=C.clubBasic(s),x=target==='services'?v.services:v.investments.find(z=>z.target===target);
       const eligible=target==='services'?x?.canOrder:x&&x.cost!==null&&x.affordable&&!x.busy;
       if(!eligible)continue;
       if(p.prudent){
        const f=C.finance(s),o=C.financeOutlook(s),extra=(target==='services'?x.upkeep:x.extraUpkeep)||0;
        if(o.low-x.cost-extra*o.dues<3*(f.reserve+extra)){refused++;continue;}
       }
       go('club-invest',{target});projects++;observe();
      }
     }
    }
    if(C.fixture(s)){go('kickoff',{mode:'full'});leagueMatches++;}else go('bye');
    go('next');
   }else if(s.phase==='complete'){
    const kind=C.worldNavigation(s).next[0];if(kind)go('cup-open',{kind});else go('season');
   }else throw Error('Unexpected career phase '+s.phase);
   observe();
   assert.ok(commands-firstCommands<3000,'bounded commands per season');
  }
  assert.equal(C.seasonNumber(s),y+1);assert.equal(signings,1,'one actual annual contract');
  assert.equal(s.finance.balance,s.finance.entries.reduce((n,e)=>n+e.amount,s.finance.openingCash));
  assert.equal(new Set(s.finance.entries.map(e=>e.id)).size,s.finance.entries.length);
  assert.equal(s.finance.balance-before,s.finance.entries.slice(from).reduce((n,e)=>n+e.amount,0));
  const map=new Map(s.finance.entries.map(e=>[e.id,e]));
  for(const e of s.finance.entries.filter(e=>e.kind==='sponsorAttendance')){
   const gate=map.get(e.id.replace('club-attendance:','gate:'));assert.ok(gate&&gate.day===e.day);
   assert.equal(e.amount,H.attendanceReceipt(gate.amount/2));
  }
  for(const e of s.clubBasic.events.filter(e=>e.ruleOf3===1&&e.kind==='project'))assert.ok([3,5].includes(e.level));
  const f=C.finance(s),v=C.clubBasic(s),row=s.journey.history.at(-1),q=C.squad(s).trainingEvolution;
  for(const x of v.investments){assert.equal(x.visibleMax,3);assert.ok(x.visibleLevel>=0&&x.visibleLevel<=3);}
  assert.equal(q.preset,p.preset);
  const annual=s.finance.entries.filter(e=>e.day>(y-1)*365&&e.day<=y*365);
  const ledger={};for(const e of annual)ledger[e.kind]=(ledger[e.kind]||0)+e.amount;
  const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);
  let compactBytes=null,compressMs=null,expandMs=null;
  if([10,25,50,years].includes(y)){
   let tick=performance.now();const compact=Z.compress(raw);compressMs=Math.round(performance.now()-tick);
   tick=performance.now();assert.equal(Z.expand(compact),raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);expandMs=Math.round(performance.now()-tick);
   compactBytes=bytes(compact);writeFileSync(join(out,'S'+y+'.json'),raw);writeFileSync(join(out,'S'+y+'.compact.json'),compact);
  }
  global.gc?.();const memory=process.memoryUsage();
  const entry={season:y,tier:row.tier,rank:row.rank,clubs:row.clubs,commands,leagueMatches,cupMatches,projects,completions,refused,cash:f.balance,low,peakDebt,wageArrears:f.wageArrears,operationsArrears:f.operationsArrears,supporters:v.supporters,capacity:v.capacity,levels:v.levels,training:{preset:q.preset,load:q.load,sharpness:q.sharpness,highLoad:q.highLoad},ledger,portableBytes:bytes(raw),compactBytes,compressMs,expandMs,heapUsed:memory.heapUsed,rss:memory.rss,sha256:hash(raw),ms:Math.round(performance.now()-t)};
  result.seasons.push(entry);appendFileSync(log,JSON.stringify(entry)+'\n');persist();console.log(JSON.stringify(entry));
 }
 result.status='PASS';result.elapsedMs=Math.round(performance.now()-start);persist();console.log(JSON.stringify({status:'PASS',country,policy,years,commands,leagueMatches,cupMatches}));
}catch(e){result.status='FAIL';result.error=String(e);result.failedAt={season:C.seasonNumber(s),round:s.round,phase:s.phase,commands};persist();throw e;}
