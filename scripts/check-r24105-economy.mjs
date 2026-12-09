// Paired natural careers, no score or cash edits. Only the selected economic policies run.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {writeFileSync} from 'node:fs';
const [rootArg,out,country,seedText,countText,policy]=process.argv.slice(2),root=resolve(rootArg),seed=Number(seedText),count=Number(countText);
assert.ok(out&&count>0&&['prudent','growth','stress','stadium','stadium-control'].includes(policy));
const req=createRequire(root+'/package.json'),C=req('./js/r23-career.js'),M=req('./js/r23-match.js'),T=req('./js/r24-market.js'),Z=req('./js/r24-save-codec.js');
let s=C.create({country,seed,manager:'QA',name:'FC Economic QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1}),commands=0,minCash=s.finance.balance,maxArrears=0,maxAIArrears=0,compact=0;
const report={scope:'Natural command paths, no score/cash edits; paired seed and policy, trajectories may diverge; euro',country,seed,policy,count,status:'RUNNING',openingCash:s.finance.balance,seasons:[]};
function go(type,extra={}){s=C.command(s,{type,...extra});commands++;minCash=Math.min(minCash,s.finance.balance);maxArrears=Math.max(maxArrears,s.squad.arrears);maxAIArrears=Math.max(maxAIArrears,...Object.values(s.marketBasic.aiAccounts.arrears));}
const own=()=>C.user(s).players;
function verify(){const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(Z.expand(Z.compress(raw)),raw);compact++;assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));assert.equal(s.marketBasic.deals.reduce((n,d)=>n+d.amount,0),s.finance.entries.filter(e=>e.id.startsWith('trade:')).reduce((n,e)=>n+e.amount,0));assert.ok(T.rosterOk(own()));assert.ok(Object.values(s.marketBasic.aiFunds).every(f=>f.balance>=0));assert.ok(Object.values(s.marketBasic.aiAccounts.arrears).every(a=>a>=0));assert.equal(s.marketBasic.aiAccounts.months.length,Math.floor(C.calendarClock(s).day/30));}
function buy(high=false){const v=C.market(s);if(!v.open||!v.canExpand)return false;const options=v.offers.filter(o=>o.clubId&&o.canBuy&&o.cost<=v.budget).sort((a,b)=>high?b.cost-a.cost:M.quality(b.player)-M.quality(a.player)||a.cost-b.cost);const o=options[0];if(!o)return false;go('market-buy',{mode:'expand',id:o.player.id,quote:o.quote,years:3});return true;}
function free(){const v=C.market(s),o=v.offers.find(o=>!o.clubId);if(!v.open||!v.canExpand||!o)return false;go('market-free',{mode:'expand',id:o.player.id,quote:o.quote,years:3});return true;}
function sell(){const v=C.market(s),o=v.sales.filter(o=>o.canReduce).sort((a,b)=>b.price-a.price)[0];if(!v.open||!o)return false;go('market-sell',{mode:'reduce',out:o.player.id,clubId:o.clubId,quote:o.quote});return true;}
function invest(target){const o=C.clubBasic(s).investments.find(x=>x.target===target);if(!o?.affordable)return false;go('club-invest',{target});return true;}
function spend(){// Attempt to spend most funds, a deliberate stress policy rather than a recommended strategy.
 while(buy(true)){};for(;;){const o=C.clubBasic(s).investments.filter(x=>x.affordable).sort((a,b)=>b.cost-a.cost)[0];if(!o)break;invest(o.target);}}
try{for(let year=1;year<=count;year++){
 const dealsBefore=s.marketBasic.deals.length,aiBefore=s.rosterBasic.aiDeals.length,entryBefore=s.finance.entries.length,opening=s.finance.balance;
 if(policy!=='stress'||year>1)go('club-sponsor',{plan:'local'});go('renew-expiring');
 if(policy==='growth'){go('management-delegate',{task:'lineup',enabled:true});go('management-delegate',{task:'training',enabled:true});if(year===1){buy();free();invest('training');invest('academy');}else{sell();buy();if(C.clubBasic(s).supporters>C.clubBasic(s).capacity)invest('stadium');}}
 if(policy==='stress'){if(year===1)spend();else sell();}
 if(policy==='stadium'&&year===1)invest('stadium');
 while(s.phase!=='complete'){
  if(s.phase==='ready'){
   if(s.round===Math.floor(s.schedule.length/2)){if(policy==='growth'){sell();if(year%2===0)buy();else free();}if(policy==='stress'&&year>1)sell();}
   if(!C.fixture(s))go('bye');else go('start');
  }else if(['live','half'].includes(s.phase))go('finish',{plan:s.match[C.userSide(s)].plan});else go('next');
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const c=s.world.current;go(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',{mode:'period'});}}
 const rank=C.summary(s),stats=C.clubBasic(s);verify();go('season');verify();
 const entries=s.finance.entries.slice(entryBefore),byKind={};for(const e of entries)byKind[e.kind]=(byKind[e.kind]||0)+e.amount;
 const deals=s.marketBasic.deals.slice(dealsBefore),row={year,tier:rank.tier,nextTier:s.tier,rank:rank.rank,clubs:rank.clubs,openingCash:opening,cash:s.finance.balance,arrears:s.squad.arrears,periodWages:C.squad(s).periodWages,aiArrears:Object.values(s.marketBasic.aiAccounts.arrears).reduce((a,b)=>a+b,0),aiCash:Object.values(s.marketBasic.aiFunds).reduce((a,b)=>a+b.balance,0),supporters:stats.supporters,capacity:stats.capacity,roster:own().length,aiExchanges:s.rosterBasic.aiDeals.length-aiBefore,deals:deals.map(d=>({kind:d.kind,amount:d.amount})),byKind};report.seasons.push(row);console.log(country,policy,year,'rank',row.rank+'/'+row.clubs,'tier',row.tier+'>'+row.nextTier,'cash',row.cash,'arrears',row.arrears,'AI arrears',row.aiArrears);writeFileSync(out,JSON.stringify({...report,commands,minCash,maxArrears,maxAIArrears,compact},null,2)+'\n');
}if(process.env.MFW_FINAL_SAVE)writeFileSync(process.env.MFW_FINAL_SAVE,C.pack(s));report.status='PASS';Object.assign(report,{commands,minCash,maxArrears,maxAIArrears,compact});writeFileSync(out,JSON.stringify(report,null,2)+'\n');}catch(e){report.status='FAIL';report.error=String(e.stack);Object.assign(report,{commands,minCash,maxArrears,maxAIArrears,compact});writeFileSync(out,JSON.stringify(report,null,2)+'\n');throw e;}
