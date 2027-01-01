// Natural deterministic progression. No edit to scores, cash, players, eligibility or contracts.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import T from '../js/r24-market.js';
import Z from '../js/r24-save-codec.js';
const [out,country,seedText,countText,edition]=process.argv.slice(2),seed=Number(seedText),count=Number(countText);
assert.ok(out&&country&&count>0&&['standard','calibrated'].includes(edition));
let s=C.create({country,seed,manager:'QA',name:'FC Flexible Long QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,balanceVersion:edition==='calibrated'?1:undefined}),commands=0,compactChecks=0,minuteChecks=0;
const report={scope:'Natural command paths, no synthetic edits; AI exchanges use local domestic active division only',country,seed,edition,count,status:'RUNNING',seasons:[]};
const go=(type,extra={})=>{s=C.command(s,{type,...extra});commands++;};
const own=()=>C.user(s).players;
function verify(){const ids=[...s.teams,...(s.journey?.inactive||[])].flatMap(t=>(t.players||[]).map(p=>p.id)).concat(s.marketBasic.free.map(p=>p.id));assert.equal(new Set(ids).size,ids.length);assert.equal(Object.keys(s.squad.players).length,own().length);assert.ok(T.rosterOk(own()));assert.equal(T.sizeAt(s),own().length);assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));assert.equal(new Set(s.finance.entries.map(e=>e.id)).size,s.finance.entries.length);assert.equal(s.marketBasic.deals.reduce((n,d)=>n+d.amount,0),s.finance.entries.filter(e=>e.id.startsWith('trade:')).reduce((n,e)=>n+e.amount,0));const funds=Object.values(s.marketBasic.aiFunds);assert.equal(funds.reduce((n,f)=>n+f.balance,0),funds.reduce((n,f)=>n+f.opening+(C.seasonNumber(s)-s.marketBasic.openingSeason)*f.annualGrant,0)-s.marketBasic.deals.reduce((n,d)=>n+d.amount,0));assert.ok(funds.every(f=>f.balance>=0));const raw=C.pack(s),compact=Z.compress(raw);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(Z.expand(compact),raw);compactChecks++;return {bytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact)};}
function add(preferClub=false){const v=C.market(s);if(!v.open||!v.canExpand)return false;const options=v.offers.filter(o=>o.canBuy&&o.cost<=v.budget),o=(preferClub&&options.find(o=>o.clubId))||options.find(o=>!o.clubId);if(!o)return false;go(o.clubId?'market-buy':'market-free',{mode:'expand',id:o.player.id});return true;}
function sell(){const v=C.market(s),o=v.sales.find(o=>o.canReduce);if(!v.open||!o)return false;go('market-sell',{mode:'reduce',out:o.player.id,clubId:o.clubId});return true;}
function loan(){const v=C.market(s),o=v.offers.find(o=>o.clubId&&o.loanFee<=v.budget&&o.releases.some(r=>r.loanEligible));if(!v.open||!o)return false;go('market-loan',{id:o.player.id,out:o.releases.find(r=>r.loanEligible).id});return true;}
try{for(let year=1;year<=count;year++){
 const dealsBefore=s.marketBasic.deals.length,aiBefore=s.rosterBasic.aiDeals.length,commandsBefore=commands;
 go('club-sponsor',{plan:'local'});go('renew-expiring');go('formation',{formation:Object.keys(M.formations)[(year-1)%5]});go('management-delegate',{task:'lineup',enabled:true});go('management-delegate',{task:'training',enabled:true});
 if(year===1){assert.ok(add(true));while(own().length<24&&add()){}assert.equal(own().length,24);}else{sell();sell();}
 while(s.phase!=='complete'){
  if(s.phase==='ready'){
   if(s.round===Math.floor(s.schedule.length/2)){if(year%2===0){add(true);add();}else if(year>1)sell();loan();}
   if(!C.fixture(s))go('bye');else go('kickoff');
  }else if(['live','half'].includes(s.phase)){if(M.minute(s.match)===15){const before=C.pack(s);s=C.unpack(before);assert.equal(C.pack(s),before);minuteChecks++;}go('advance',{mode:'period'});}
  else go('next');
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const c=s.world.current;go(c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',{mode:'period'});}}
 const rank=C.summary(s),end=s.finance.balance,roster=own().length,deals=s.marketBasic.deals.slice(dealsBefore).map(d=>({kind:d.kind,mode:d.mode??'exchange'})),ai=s.rosterBasic.aiDeals.slice(aiBefore);assert.ok(ai.length<=2);const size=verify();go('season');assert.equal(own().length,roster);verify();report.seasons.push({season:year,tier:rank.tier,rank:rank.rank,clubs:rank.clubs,gf:rank.gf,ga:rank.ga,balance:end,arrears:s.squad.arrears,roster,deals,aiExchanges:ai.length,commands:commands-commandsBefore,...size});console.log(country,edition,year,'size',roster,'ai',ai.length,'cash',end);writeFileSync(out,JSON.stringify({...report,commands,compactChecks,minuteChecks},null,2)+'\n');
}report.status='PASS';report.commands=commands;report.compactChecks=compactChecks;report.minuteChecks=minuteChecks;report.finalStorage=verify();writeFileSync(out,JSON.stringify(report,null,2)+'\n');}catch(e){report.status='FAIL';report.error=String(e.stack);report.commands=commands;writeFileSync(out,JSON.stringify(report,null,2)+'\n');throw e;}
