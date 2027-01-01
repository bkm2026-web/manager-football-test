// QA-only end-of-season observation. Pure: never initializes or repairs career data.
// This function is also evaluated inside the existing Node VM engine harness.
export function describeSeason20(S,a){
 if(!S?.seasonOver||!Number.isInteger(S.season))throw Error('Season details require a closed season');
 const season=S.season,ai=[...S.teams,...S.foreign].filter(t=>t.id!==0),clubs=[...S.teams,...S.foreign];
 const totals={players:0,under22:0,age22to29:0,age30plus:0,ageUnknown:0,ratingSum:0,ratingSample:0,rating80plus:0,rating90plus:0};
 const staff={aiClubs:ai.length,clubsWithSpecialists:0,specialists:0,levels:{},roles:{},annualContractWages:0,invalidWageRecords:0};
 const finance={aiClubs:ai.length,settledSample:0,above70:0,negativeOperating:0,operatingSample:0,currentContractPayrollSample:0,currentContractPayroll:0,currentCoachPayroll:0,currentSpecialistPayroll:0,groups:{}};
 const money=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
 for(const t of clubs){
  for(const p of (t.id===0?S.squad:t.sq)||[]){totals.players++;if(!Number.isFinite(p.age)||p.age<=0)totals.ageUnknown++;else if(p.age<=21)totals.under22++;else if(p.age<30)totals.age22to29++;else totals.age30plus++;if(Number.isFinite(p.ovr)){totals.ratingSample++;totals.ratingSum+=p.ovr;if(p.ovr>=80)totals.rating80plus++;if(p.ovr>=90)totals.rating90plus++;}}
  if(t.id===0)continue;
  const key=t.cc+'|'+t.div,g=finance.groups[key]??={clubs:0,settledSample:0,above70:0,negativeOperating:0,operatingSample:0,currentContractPayrollSample:0,currentContractPayroll:0,currentCoachPayroll:0,currentSpecialistPayroll:0,clubsWithSpecialists:0,specialists:0};g.clubs++;
  if(money(t.revenue)&&t.revenue>0&&money(t.payroll)){finance.settledSample++;g.settledSample++;if(t.payroll/t.revenue>.7){finance.above70++;g.above70++;}}
  if(Number.isFinite(t.operating)){finance.operatingSample++;g.operatingSample++;if(t.operating<0){finance.negativeOperating++;g.negativeOperating++;}}
  const specs=Object.entries(t.masterSpecialists21||{});if(specs.length){staff.clubsWithSpecialists++;g.clubsWithSpecialists++;}staff.specialists+=specs.length;g.specialists+=specs.length;
  let specialist=0,validStaff=true;for(const [role,p] of specs){staff.roles[role]=(staff.roles[role]||0)+1;staff.levels[p.level]=(staff.levels[p.level]||0)+1;if(money(p.masterWage21)){specialist+=52*p.masterWage21;staff.annualContractWages+=52*p.masterWage21;}else{validStaff=false;staff.invalidWageRecords++;}}
  // Contract snapshot is not the booked annual expense. Never infer the year's
  // staff expense by subtraction from t.payroll after end-of-season mutations.
  const squad=t.sq||[],master=S.masterProfile21==='master',coach=master?t.manager?.masterWage21:0;
  if(validStaff&&squad.length>0&&squad.every(p=>money(p.wage))&&money(coach)){
   const player=squad.reduce((n,p)=>n+52*p.wage,0),coachAnnual=52*coach;
   for(const obj of [g,finance]){obj.currentContractPayrollSample++;obj.currentContractPayroll+=player+coachAnnual+specialist;obj.currentCoachPayroll+=coachAnnual;obj.currentSpecialistPayroll+=specialist;}
  }
 }
 const t=a.total||{},r=a.rows?.[0]||{},honours=S.honours?.find(x=>x.season===season),champions=Object.values(S.competitionArchive292?.entries||{}).filter(x=>x.season===season).map(({kind,region,winner})=>({kind,region,winner}));
 return {season,roster:{...totals,meanRating:totals.ratingSample?totals.ratingSum/totals.ratingSample:null},staff:S.masterProfile21==='master'?staff:null,finance,sport:{matches:t.matches,aiMatches:t.aiMatches,goals:t.goals,aiGoals:t.aiGoals,shots:t.shots,xg:t.xg,reds:t.reds,injuries:t.injuries,w:t.w,d:t.d,l:t.l,userPosition:r.position??null,userDivision:r.division??null,userMove:S.lastSeason?.move??null,domesticTitles:honours?{...(honours.nat||{}),...(S.country&&honours.l1?{[S.country]:honours.l1}:{})}:null,internationalTitles:champions,archiveEntries:a.archiveEntries,aiWealth:r.aiWealth??null}};
}

// A settled annual payroll is eligible only when the observed components reconcile
// with the engine's booked expense. No counterfactual simulation or guessed split.
export function summarizeSettlement20(records){
 const make=()=>({observed:0,reconciled:0,unreconciled:0,above70:0,above70Reconciled:0,playerOnlyAbove70:0,staffThresholdCrossings:0,playerPayroll:0,coachPayroll:0,specialistPayroll:0,settledPayroll:0,revenue:0});
 const all=make(),groups={};
 for(const row of records){
  const g=groups[row.key]??=make(),valid=Number.isFinite(row.revenue)&&row.revenue>0&&[row.pay,row.player,row.coach,row.specialist].every(n=>Number.isFinite(n)&&n>=0),reconciled=valid&&Math.abs(row.player+row.coach+row.specialist-row.pay)<.005;
  for(const a of [all,g]){
   a.observed++;
   if(Number.isFinite(row.revenue)&&row.revenue>0&&Number.isFinite(row.pay)&&row.pay>=0&&row.pay/row.revenue>.7)a.above70++;
   if(!reconciled){a.unreconciled++;continue;}
   a.reconciled++;a.playerPayroll+=row.player;a.coachPayroll+=row.coach;a.specialistPayroll+=row.specialist;a.settledPayroll+=row.pay;a.revenue+=row.revenue;
   if(row.pay/row.revenue>.7){a.above70Reconciled++;if(row.player/row.revenue>.7)a.playerOnlyAbove70++;else a.staffThresholdCrossings++;}
  }
 }
 return {...all,groups};
}
