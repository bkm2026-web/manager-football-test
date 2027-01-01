'use strict';
// GSCM-02: actual commands, same seed and policy, no synthetic state edits.
// Each arm is independent; realized decisions can differ with affordability.
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const ownAvg=(C,M,s)=>Math.round(10*sum(C.user(s).players.map(p=>M.quality(p)))/C.user(s).players.length)/10;
const debt=s=>sum(Object.values(s.marketBasic.aiAccounts.arrears))+sum(Object.values(s.marketBasic.aiAccounts.operatingArrears||{}));
function start(engine,country,seed,policy){
 if(!['steady','prudent'].includes(policy))throw Error('gscmPolicy');
 const {C,M}=engine;
 let s=C.createCurrent({country,seed,manager:'QA',name:'GSCM Paired Career',color:'#15803d'});
 const opening={cash:s.finance.balance,aiCash:sum(Object.values(s.marketBasic.aiFunds).map(f=>f.balance)),ovr:ownAvg(C,M,s),tier:s.tier,roster:C.user(s).players.length};
 let commands=0,leagueMatches=0,cupCommands=0,buys=0,projects=0,refused=0,spent=0;
 const rows=[],observation=()=>({cash:s.finance.balance,arrears:C.finance(s).wageArrears+C.finance(s).operationsArrears,aiDebt:debt(s)});
 let low=opening.cash,peakArrears=0,peakAIDebt=0,zeroCashSteps=0,negativeCount=0;
 function observe(){const o=observation();low=Math.min(low,o.cash);peakArrears=Math.max(peakArrears,o.arrears);peakAIDebt=Math.max(peakAIDebt,o.aiDebt);if(o.cash===0)zeroCashSteps++;if(o.cash<0)negativeCount++;assert(o.cash>=0,'negative user cash');assert(Object.values(s.marketBasic.aiFunds).every(f=>f.balance>=0),'negative AI cash');}
 function go(type,more={}){const prev=s;try{s=C.commandCurrent(s,{type,...more});commands++;observe();}catch(e){throw Error(country+' '+seed+' '+policy+' S'+C.seasonNumber(prev)+' R'+prev.round+' '+type+' '+e.message);}}
 function attempt(action,kind){
  const before=s;let n;
  try{n=C.commandCurrent(s,action);}catch(e){if(!['budget','rosterLimit','marketOffer','marketLoan','registration','negotiationWage','negotiationFee','squadBoundary','clubBoundary','clubProjectBusy','academyBoundary','rosterSize','window','resale','offerExpired'].includes(e.message))throw e;refused++;return;}
  const f=C.finance(n);if(f.wageArrears||f.operationsArrears||f.balance<3*f.periodExpense){refused++;return;}
  spent+=Math.max(0,before.finance.balance-n.finance.balance);s=n;commands++;if(kind==='buy')buys++;else if(kind==='project')projects++;observe();
 }
 function completeProjects(){for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready))go('club-complete',{project:p.id});}
 function manage(){
  if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
  if(policy==='steady')return;
  for(const target of ['training','medical','scout','stadium']){
   const q=C.clubBasic(s).investments.find(x=>x.target===target);if(q&&q.cost!==null&&!q.busy&&q.affordable)attempt({type:'club-invest',target},'project');
  }
  if(C.user(s).players.length<21&&C.marketStatus(s).open){
   const o=C.market(s).offers.filter(o=>o.clubId&&o.canBuy&&Number.isFinite(o.negotiationFloor)).sort((a,b)=>a.cost-b.cost||a.player.id.localeCompare(b.player.id))[0];
   if(o)attempt({type:'market-buy',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent:100}},'buy');
  }
 }
 function finishCup(){let limit=0;while(s.world?.current&&s.world.current.status!=='complete'){
  const phase=s.world.current.status;assert(++limit<=100,'cup loop');
  if(phase==='ready')go('cup-kickoff',{mode:'full'});else if(phase==='live')go('cup-advance',{mode:'full'});else if(phase==='report')go('cup-next');else throw Error('unknown cup phase '+phase);cupCommands++;
 }}
 function report(season,phase,summary,firstEntry,firstCash){
  const f=C.finance(s),accounts=s.marketBasic.aiAccounts,clubs=Object.values(s.marketBasic.aiFunds),entries=s.finance.entries.slice(firstEntry),ledger={};for(const e of entries)ledger[e.kind]=(ledger[e.kind]||0)+e.amount;
  assert(s.finance.balance===s.finance.openingCash+sum(s.finance.entries.map(e=>e.amount)),'ledger mismatch');assert(s.finance.balance-firstCash===sum(Object.values(ledger)),'period ledger mismatch');
  const raw=C.pack(s);s=C.unpack(raw);assert(C.pack(s)===raw,'roundtrip');
  return {country,seed,policy,season,phase,day:C.calendarClock(s).day,tier:summary.tier,rank:summary.rank,clubs:summary.clubs,played:summary.played,points:summary.points,gf:summary.gf,ga:summary.ga,nextTier:s.tier,cash:f.balance,low,peakArrears,wageArrears:f.wageArrears,operationsArrears:f.operationsArrears,aiCash:sum(clubs.map(f=>f.balance)),aiDebt:debt(s),peakAIDebt,aiClubsInArrears:Object.keys(accounts.arrears).filter(id=>accounts.arrears[id]+(accounts.operatingArrears?.[id]||0)>0).length,zeroCashSteps,negativeCount,avgOVR:ownAvg(C,M,s),roster:C.user(s).players.length,commands,leagueMatches,cupCommands,buys,projects,refused,spent,ledger,saveUnits:raw.length};
 }
 // A separate short-run diagnostic; it never claims to finish a season.
 function firstPeriod(){const firstEntry=s.finance.entries.length,firstCash=s.finance.balance;manage();while(C.calendarClock(s).day<31&&s.phase!=='complete'){completeProjects();if(s.phase==='ready'){if(C.fixture(s)){go('kickoff',{mode:'full'});leagueMatches++;}else go('bye');}else go('next');}return report(1,'first-period',C.summary(s),firstEntry,firstCash);}
 function season(){
  const y=C.seasonNumber(s),firstEntry=s.finance.entries.length,firstCash=s.finance.balance;low=firstCash;peakArrears=0;peakAIDebt=debt(s);zeroCashSteps=0;
  if(s.world?.current?.kind==='national-super')finishCup();
  manage();let rounds=0;
  while(s.phase!=='complete'){
   assert(++rounds<=250,'league loop');completeProjects();
   if(s.phase==='ready'){if(C.fixture(s)){go('kickoff',{mode:'full'});leagueMatches++;}else go('bye');}else go('next');
  }
  let cups=0;while(C.worldNavigation(s).next.length){assert(++cups<=10,'eligible cup loop');go('cup-open',{kind:C.worldNavigation(s).next[0]});finishCup();}
  const summary=C.summary(s);go('season');assert(C.seasonNumber(s)===y+1,'season advance');
  const row=report(y,'completed-season',summary,firstEntry,firstCash);rows.push(row);return row;
 }
 return {opening,firstPeriod,season,rows};
}
function pair(engines,country,seed,policy){
 const a=start(engines.baseline,country,seed,policy),b=start(engines.candidate,country,seed,policy);
 assert(a.opening.ovr===b.opening.ovr&&a.opening.tier===b.opening.tier&&a.opening.roster===b.opening.roster,'different sporting start');
 return {baseline:a,candidate:b};
}
module.exports={start,pair};
