// Natural multi-season careers; paired seeds, same policy except guard on discretionary spending.
// This is an audit sample, not a balance certification or a human playtest.
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Q from '../js/r24-squad.js';
import Z from '../js/r24-save-codec.js';
const [country='AND',seedText='42',yearsText='3',policy='guarded']=process.argv.slice(2),seed=Number(seedText),years=Number(yearsText);
assert.ok(['guarded','aggressive'].includes(policy));
let s=C.create({country,seed,manager:'QA',name:'FC Audit II',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
const go=(type,p={})=>{try{s=C.command(s,{type,...p});}catch(e){console.error(JSON.stringify({country,seed,policy,season:C.seasonNumber(s),round:s.round,phase:s.phase,type,p,error:e.message}));throw e;}};go('advanced-enable');
const own=()=>C.user(s).players,player=id=>own().find(p=>p.id===id),profile=id=>s.squad.players[id],totalWage=()=>Object.values(s.squad.players).reduce((n,p)=>n+p.wage,0),ledger=()=>assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));
let tracked=null;
for(let y=1;y<=years;y++){
 let approved=0,refused=0,unfeasible=0,spend=0,played=0,projectCount=0,min=s.finance.balance,peakArrears=0,minEnergy=100,goalsFor=0,goalsAgainst=0,xgFor=0,xgAgainst=0,shots=0,leagueMatches=0,wins=0,draws=0,losses=0,renewals=0,signs=0,promotions=0;
 function consider(action){let n;try{n=C.command(s,action);}catch(e){if(!['budget','rosterLimit','marketOffer','marketLoan','registration','negotiationWage','negotiationFee','squadBoundary','clubBoundary'].includes(e.message))throw e;unfeasible++;return false;}
  const estimate=C.financeOutlook(n),reserve=C.finance(n).reserve;
  if(policy==='guarded'&&estimate.low<reserve){refused++;return false;}
  spend+=Math.max(0,s.finance.balance-n.finance.balance);s=n;approved++;min=Math.min(min,s.finance.balance);return true;
 }
 function snapshot(){min=Math.min(min,s.finance.balance);const f=C.finance(s);peakArrears=Math.max(peakArrears,(f.wageArrears||0)+f.operationsArrears);minEnergy=Math.min(minEnergy,...own().map(p=>p.energy));for(const p of own()){const v=profile(p.id);assert.ok(v.gains<=3&&v.potential>=M.quality(p));}ledger();}
 function record(m,league){assert.equal(m.engineVersion,1);assert.equal(m.calibration,1);const side=m.home.id===C.USER?'home':'away',v=M.stats(m)[side],opp=M.stats(m)[side==='home'?'away':'home'];if(league){leagueMatches++;goalsFor+=v.goals;goalsAgainst+=opp.goals;xgFor+=v.xg;xgAgainst+=opp.xg;shots+=v.shots;wins+=Number(v.goals>opp.goals);draws+=Number(v.goals===opp.goals);losses+=Number(v.goals<opp.goals);}played++;}
 if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
 const start=C.financeOutlook(s),openingOVR=own().reduce((n,p)=>n+M.quality(p),0)/own().length,openingCash=s.finance.balance,openingWage=totalWage();
 if(!tracked||!player(tracked)){const junior=C.academy(s).players.find(x=>x.player.role!=='GK');if(junior&&own().length<24){go('academy-promote',{id:junior.player.id});tracked=junior.player.id;promotions++;go('player-training',{id:tracked,focus:'skill-'+Q.development(s,player(tracked)).aptitude});}}
 if(tracked&&player(tracked)){
  const p=player(tracked);assert.ok(profile(tracked));const idx=M.shapeRoles(M.shapeOf(s.tactics)).indexOf(p.role);if(idx>=0&&!s.lineup.includes(tracked)){const xi=s.lineup.slice();xi[idx]=tracked;go('lineup',{xi});}
  if(profile(tracked).expires===y&&p.age<36){const old=profile(tracked);if(consider({type:'renew-contract',id:tracked,years:3,wagePercent:90,quote:Q.renewalQuote(C.calendarClock(s).day,p,old)})){renewals++;assert.equal(profile(tracked).expires,y+2);assert.equal(profile(tracked).wage,Q.wageAt(p,s,90));}}
 }
 const trackedStart=player(tracked)?{id:tracked,age:player(tracked).age,ovr:M.quality(player(tracked)),attribute:Q.development(s,player(tracked)).attribute,attributeValue:Q.development(s,player(tracked)).attributeValue}:null;
 for(const target of ['training','coach']){const p=C.clubBasic(s).investments.find(x=>x.target===target);if(p?.affordable&&!p.busy)consider({type:'club-invest',target});}
 // Highest-cost feasible acquisition (one per season), budget and terms checked by engine.
 const offers=C.market(s).offers.filter(o=>o.clubId&&o.canBuy).sort((a,b)=>b.cost-a.cost);
 if(own().length<24)for(const o of offers){if(Math.round(o.cost*o.negotiationFloor/100)>C.finance(s).available)continue;const cash=s.finance.balance,ai=s.marketBasic.aiFunds[o.clubId].balance;const done=consider({type:'market-buy',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent:90}});if(done){signs++;const d=s.marketBasic.deals.at(-1);assert.equal(s.finance.balance,cash+d.amount);assert.equal(s.marketBasic.aiFunds[o.clubId].balance,ai-d.amount);assert.equal(profile(o.player.id).expires,y+2);assert.equal(profile(o.player.id).wage,Q.wageAt(o.player,s,90));assert.equal(s.finance.entries.filter(e=>e.id==='trade:'+d.id).length,1);break;}if(policy==='guarded')break;}
 const after=C.financeOutlook(s);snapshot();
 while(s.phase!=='complete'){
  for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready)){go('club-complete',{project:p.id});projectCount++;}
  if(C.fixture(s)){go('start');while(['live','half'].includes(s.phase))go('advance',{mode:'period'});record(s.match,true);}else go('bye');go('next');snapshot();
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;if(phase==='report'&&s.world.current.match)record(s.world.current.match,false);go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});snapshot();}}
 const rank=C.table(s).findIndex(x=>x.id===C.USER)+1,tier=s.tier,meanOVR=own().reduce((n,p)=>n+M.quality(p),0)/own().length,track=player(tracked)&&trackedStart?{...trackedStart,endAge:player(tracked).age,endOvr:M.quality(player(tracked)),endAttribute:player(tracked)[trackedStart.attribute],gains:profile(tracked).gains,minutes:player(tracked).minutes,potential:profile(tracked).potential}:null;
 const preRolloverCash=s.finance.balance;go('season');snapshot();C.validate(s);const raw=C.pack(s);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);assert.equal(C.worldAdvanced(s).lastPromotions,C.worldAdvanced(s).lastRelegations);assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,9);
 console.log(JSON.stringify({country,seed,policy,season:y,tier,nextTier:s.tier,rank,leagueMatches,played,wins,draws,losses,goalsFor,goalsAgainst,xgFor,xgAgainst,shots,openingCash,openingWage,openingOVR,meanOVR,approved,refused,unfeasible,spend,projectCount,renewals,signs,promotions,track,start,after,min,preRolloverCash,closingCash:s.finance.balance,periodWage:totalWage(),peakArrears,wageArrears:C.finance(s).wageArrears,operationsArrears:C.finance(s).operationsArrears,minEnergy,portableBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(Z.compress(raw))}));
}
console.log(JSON.stringify({country,seed,policy,years,status:'PASS'}));
