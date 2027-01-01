'use strict';
// GSCM-07A: real current runtime. Each transaction path starts from a legal
// founding state. No synthetic cash, player, ledger or sporting-state edits.
function audit({C,Q,T,H,F},country='AND',seed=42,{rollover=false}={}){
 const ok=(v,m)=>{if(!v)throw Error(country+': '+m);};
 const eq=(a,b,m)=>ok(a===b,m+' ('+a+' != '+b+')');
 const opts={country,seed,manager:'QA',name:'GSCM Transaction QA',color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1};
 const make=()=>C.createCurrent(opts),results=[];
 let commands=0,rounds=0;
 function verify(s){
  const raw=C.pack(s);eq(C.pack(C.unpack(raw)),raw,'exact save roundtrip');
  eq(s.globalEconomyVersion,1,'policy');eq(s.finance.balance,s.finance.entries.reduce((n,e)=>n+e.amount,s.finance.openingCash),'ledger');
  ok(s.finance.balance>=0&&Object.values(s.marketBasic.aiFunds).every(f=>f.balance>=0),'cash below zero');
  eq(new Set(s.finance.entries.map(e=>e.id)).size,s.finance.entries.length,'duplicate journal id');
 }
 function go(s,type,p={}){
  const prev=C.pack(s),n=C.commandCurrent(s,{type,...p});commands++;eq(C.pack(s),prev,'input mutated '+type);
  verify(n);return n;
 }
 function reject(s,a){
  const raw=C.pack(s);let rejected=false;try{C.commandCurrent(s,a)}catch(_){rejected=true;}
  ok(rejected,'invalid command accepted '+a.type);eq(C.pack(s),raw,'rejection changed state');
 }
 function round(s){rounds++;return go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');}
 function through(s,day){let guard=0;while(C.calendarClock(s).day<day&&s.phase==='ready'){ok(++guard<=100,'round guard');s=round(s);}ok(C.calendarClock(s).day>=day,'day not reached');return s;}
 function record(path,s,extra={}){verify(s);results.push({path,day:C.calendarClock(s).day,cash:s.finance.balance,...extra});}
 const offer=s=>C.market(s).offers.filter(o=>o.clubId&&o.canBuy&&o.quote&&o.cost<=s.finance.balance).sort((a,b)=>a.cost-b.cost||a.player.id.localeCompare(b.player.id))[0];
 function deal(s,a,expected,path){
  const n=go(s,a.type,a),d=n.marketBasic.deals.at(-1);eq(d.amount,expected,path+' fee');
  eq(n.finance.balance,s.finance.balance+expected,path+' user cash');
  if(d.clubId){
   const cash=state=>state.marketBasic.aiFunds[d.clubId]?.balance??(T.globalOpeningCapital(d.clubId.split(':')[0],d.clubId)
    -state.marketBasic.deals.reduce((sum,row)=>row.clubId===d.clubId?sum+row.amount:sum,0));
   eq(cash(n),cash(s)-expected,path+' counterparty cash');
   ok(cash(n)>=0,path+' overdrawn counterparty');
  }
  eq(n.finance.entries.filter(e=>e.id==='trade:'+d.id).length,expected===0?0:1,path+' ledger count');
  return n;
 }
 // Purchase, negotiated wage and stale offer rejection.
 let s=make(),o=offer(s);ok(o,'purchase fixture');
 let a={type:'market-buy',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent:90}};
 reject(s,{...a,quote:'expired'});s=deal(s,a,-Math.round(o.cost*o.negotiationFloor/100),'purchase');
 eq(s.squad.players[o.player.id].wage,Q.wageAt(o.player,s,90),'purchase wage');
 eq(s.squad.players[o.player.id].expires,3,'purchase contract');reject(s,a);record('purchase',s,{fee:s.marketBasic.deals.at(-1).amount});
 // Free signing, then outbound loan, with owner contract restoration tested on rollover below.
 s=make();o=C.market(s).offers.find(o=>!o.clubId&&o.quote&&o.canBuy);ok(o,'free fixture');
 a={type:'market-free',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:100,wagePercent:90}};
 s=deal(s,a,0,'free agent');eq(s.squad.players[o.player.id].wage,Q.wageAt(o.player,s,90),'free wage');record('free-agent',s);
 o=C.market(s).outboundOffers[0];ok(o,'outbound fixture');const loaned=o.player.id,owner={...s.squad.players[loaned]};
 s=deal(s,{type:'market-loan',mode:'outbound',out:loaned,clubId:o.clubId,quote:o.quote},o.fee,'outbound loan');
 ok(!C.user(s).players.some(p=>p.id===loaned),'outbound still in squad');record('loan-out',s,{fee:o.fee});
 const outbound=s;
 // Separate inbound and negotiated sale scenarios.
 s=make();o=C.market(s).offers.find(o=>o.clubId&&o.canLoanIn&&o.quote&&T.loanFee(o.player,s)<=s.finance.balance);ok(o,'inbound fixture');
 s=deal(s,{type:'market-loan',id:o.player.id,out:null,mode:'expand',quote:o.quote},-T.loanFee(o.player,s),'inbound loan');
 eq(s.squad.players[o.player.id].expires,1,'loan term');record('loan-in',s,{fee:s.marketBasic.deals.at(-1).amount});
 s=make();o=C.market(s).sales.find(o=>o.negotiationCeiling>=105&&o.replacements.length&&o.quote);ok(o,'sale fixture');
 const replacement=o.replacements[0];s=deal(s,{type:'market-sell',id:replacement.player.id,out:o.player.id,clubId:o.clubId,quote:o.quote,years:2,negotiation:{version:1,feePercent:105,wagePercent:null}},Math.round(o.price*1.05),'sale');
 eq(s.squad.players[replacement.player.id].wage,replacement.wage,'replacement wage');record('sale',s,{fee:s.marketBasic.deals.at(-1).amount});
 // Renew and promote from actual academy, with no transfer fee.
 s=make();const p=C.user(s).players.find(p=>p.age<36&&s.squad.players[p.id].expires<3);ok(p,'renewal fixture');
 a={type:'renew-contract',id:p.id,years:3,wagePercent:90,quote:Q.renewalQuote(C.calendarClock(s).day,p,s.squad.players[p.id])};
 reject(s,{...a,quote:'expired'});let before=s.finance.balance;s=go(s,a.type,a);
 eq(s.finance.balance,before,'renewal cash');eq(s.squad.players[p.id].wage,Q.wageAt(p,s,90),'renewal wage');record('renewal',s);
 const youth=C.academy(s).players.find(x=>x.canPromote);ok(youth,'academy fixture');s=go(s,'academy-promote',{id:youth.player.id});
 eq(s.squad.players[youth.player.id].wage,youth.wage,'academy wage');eq(s.finance.balance,before,'academy fee');record('academy-promotion',s);
 // Scouting actual quote, completion and immutable booked cost.
 s=make();o=C.market(s).offers.find(o=>o.scouting?.canInitial);ok(o,'scouting fixture');const scoutCost=C.market(s).scouting.modes.initial.cost;
 before=s.finance.balance;s=go(s,'scout-order',{id:o.player.id,mode:'initial'});
 const assignment=s.scoutingAdvanced.assignments.at(-1);eq(assignment.cost,scoutCost,'scout quote');eq(s.finance.balance,before-scoutCost,'scout ledger');
 s=through(s,assignment.dueDay);ok(C.market(s).scouting.assignments.some(x=>x.id===assignment.id&&x.status==='complete'),'scout not complete');record('scouting',s,{fee:scoutCost});
 // Facilities and staff: valid project life cycle, cost and specialist fees.
 s=make();const inv=C.clubBasic(s).investments.find(x=>x.target==='physio');ok(inv.affordable,'physio quote');before=s.finance.balance;
 s=go(s,'club-invest',{target:'physio'});eq(s.finance.balance,before-inv.cost,'physio project cost');
 let project=C.clubBasic(s).advanced.projects.find(p=>p.target==='physio');s=through(s,project.dueDay);
 s=go(s,'club-complete',{project:project.id});const medic=C.clubBasic(s).advanced.medicalCandidates[1];before=s.finance.balance;
 s=go(s,'staff-contract',{id:medic.id});eq(s.finance.balance,before-medic.fee,'medical fee');reject(s,{type:'staff-contract',id:medic.id});record('medical-contract',s,{fee:medic.fee,wage:medic.wage});
 s=make();const coach=C.clubBasic(s).investments.find(x=>x.target==='coach');before=s.finance.balance;
 s=go(s,'club-invest',{target:'coach'});eq(s.finance.balance,before-coach.cost,'coach project cost');
 project=C.clubBasic(s).advanced.projects.find(p=>p.target==='coach');s=through(s,project.dueDay);s=go(s,'club-complete',{project:project.id});
 const specialist=C.clubBasic(s).advanced.candidates[1];before=s.finance.balance;s=go(s,'staff-contract',{id:specialist.id});eq(s.finance.balance,before-specialist.fee,'coach fee');record('coach-contract',s,{fee:specialist.fee,wage:specialist.wage});
 // Commercial receipts and projections: only actual home matches earn bonus.
 s=make();const view=C.clubBasic(s),contract=view.sponsors.find(x=>x.plan==='attendance');
 const exp=view.commercial.expansion,attendance=view.commercial.attendance;ok(exp,'stadium impact');
 const bonus=n=>Math.round(contract.attendanceCap*Math.min(1,n/contract.attendanceTarget));
 eq(exp.bonusGain,bonus(exp.attendance)-bonus(attendance),'stadium bonus projection');
 eq(exp.serviceGain,H.serviceReceipt(exp.attendance,s)-H.serviceReceipt(attendance,s),'stadium services projection');
 s=go(s,'club-sponsor',{plan:'attendance'});eq(C.clubBasic(s).sponsor.period,contract.period,'signed terms');eq(C.clubBasic(s).sponsor.attendanceCap,Math.round(view.sponsors[0].period*12*.38/(s.teams.length-1)),'signed cap');
 const service=C.clubBasic(s).services;before=s.finance.balance;s=go(s,'club-invest',{target:'services'});eq(s.finance.balance,before-service.cost,'services cost');
 project=C.clubBasic(s).services.pending;s=through(s,project.dueDay);s=go(s,'club-complete',{project:project.id});
 let home=0,away=0,guard=0;while((!home||!away)&&s.phase==='ready'){ok(++guard<=30,'commercial fixture guard');const f=C.fixture(s),count=s.finance.entries.length;s=round(s);
  if(!f)continue;const entries=s.finance.entries.slice(count);
  if(f.home===s.clubId){home++;const last=C.clubBasic(s).lastAttendance;eq(entries.find(e=>e.kind==='gate')?.amount,last.income,'gate amount');eq(entries.find(e=>e.kind==='sponsorAttendance')?.amount,bonus(last.attendance),'attendance bonus');eq(entries.find(e=>e.kind==='matchdayIncome')?.amount,H.serviceReceipt(last.attendance,s),'services receipt');}
  else{away++;ok(!entries.some(e=>['gate','sponsorAttendance','matchdayIncome'].includes(e.kind)),'away match commercial receipt');}
 }
 ok(home&&away,'home and away coverage');eq(C.clubBasic(s).sponsor.period,contract.period,'locked sponsor');record('commercial-services',s,{home,away,bonusCap:contract.attendanceCap});
 // At least one real season for outbound loan restoration and exact archived policy replay.
 if(rollover){
  s=outbound;let guard=0;while(s.phase==='ready'){ok(++guard<=150,'season guard');s=round(s);}
  guard=0;while(C.worldNavigation(s).next.length||s.world?.current&&s.world.current.status!=='complete'){
   ok(++guard<=200,'cup guard');const c=s.world?.current;if(c&&c.status!=='complete')s=go(s,c.status==='ready'?'cup-kickoff':c.status==='live'?'cup-advance':'cup-next',c.status==='report'?{}:{mode:'full'});else s=go(s,'cup-open',{kind:C.worldNavigation(s).next[0]});
  }
  s=go(s,'season');eq(C.seasonNumber(s),2,'season');ok(C.user(s).players.some(p=>p.id===loaned),'loan return');eq(s.squad.players[loaned].wage,owner.wage,'loan restored wage');record('rollover-loan-return',s);
 }
 return {country,seed,commands,rounds,paths:results};
}
module.exports={audit};
