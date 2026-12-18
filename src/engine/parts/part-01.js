
// C1 experimental finance: amounts in EUR; debt principal is already included in t.debt.
function c1VenueCost(capacity,matches){const home=Math.ceil(matches/2),away=matches-home;return Math.round(capacity*(1.5*home+.65*away));}
// RC3: cache only immutable catalog counts, never career-specific rules or finance.
let rc3CatalogMode=-1;const rc3CatalogCounts=new Map();
function rc3LeagueCount(code,div){if(rc3CatalogMode!==worldMode2917){rc3CatalogCounts.clear();rc3CatalogMode=worldMode2917;}const key=code+':'+div;if(rc3CatalogCounts.has(key))return rc3CatalogCounts.get(key);const l=WORLD.find(x=>x[1]===code);const n=l?leagueRatings(l,div).length:null;rc3CatalogCounts.set(key,n);return n;}
function c1ScheduleFactor(code,div){if(code==='ROU')return 1;const n=rc3LeagueCount(code,div);if(n===null)return 1;return Math.sqrt(Math.max(1,domesticMatchCount007(code,div,n)/38));}
function c1AIPrincipal(t){return Math.min(Math.max(0,t.debt||0),Math.max(0,t.c1Credit?.principal||0));}
function c1AIInterest(t,rev){const p=c1AIPrincipal(t),d=Math.max(0,(t.debt||0)-p);return p*.03+d*debtRate178(d,rev);}
function c1AIService(t){return Math.min(c1AIPrincipal(t),(t.c1Credit?.annual||0)+(t.c1Credit?.arrears||0));}
function c1RepayAI(t,amount){const p=c1AIPrincipal(t),other=Math.max(0,(t.debt||0)-p),paid=Math.min(t.debt||0,Math.max(0,amount));const productive=Math.max(0,paid-other);t.debt-=paid;t.money-=paid;if(t.c1Credit){t.c1Credit.principal=Math.max(0,p-productive);t.c1Credit.paid=(t.c1Credit.paid||0)+productive;}return paid;}
function c1ProjectLoan(cash,cost,reserve,annualRevenue,annualCost,existingDebt){const need=Math.max(0,Math.ceil(cost+reserve-cash));if(existingDebt>0||need<=0||need>cost*.5)return 0;const annual=need/10+need*.03;return .8*annualRevenue-annualCost>=annual*1.25&&cash+need-cost>=reserve?need:0;}
// LW14-Q1 pilot. Relegation exposure and liquidity before new commitments.
// LW15-Q2: preserve stadium assets and principal; close uneconomic sectors, renegotiate only feasible debt schedules.
function q2OpenCapacity(t){return Math.min(t.capacity||2500,Math.max(1,t.q2OpenSeats??t.capacity??2500));}
function q2VenueCost(t,matches){const cap=t.capacity||2500;return Math.round(c1VenueCost(cap,matches)*.35+c1VenueCost(q2OpenCapacity(t),matches)*.65);}
function q2Estimate(t,open){const x={...t,q2OpenSeats:open,euroGuarantee179:0,parachute178:null};const rev=q1Recurring(x),e=countryEcon(x),policy=econ25(x.cc),service=e.d===1?policy.service1:e.d===2?policy.service2:.06,matches=domesticMatchCount007(x.cc,e.d,e.n),pay=aiPayroll178(x),ops=rev*(.12+service*.52)+q2VenueCost(x,matches)+c1AIInterest(x,rev),net=rev-pay-ops;
 const other=Math.max(0,(x.debt||0)-c1AIPrincipal(x))+recoveryDebt27(x);return {open,rev,ops,pay,net:net-Math.max(0,net*.16)-other/10-recoveryDebt27(x)*RECOVERY_RATE27};}
function q2Review(t,relegated=false){const P=c1AIPrincipal(t),oldOpen=q2OpenCapacity(t),old=q2Estimate(t,oldOpen),arrears=t.c1Credit?.arrears||0;
 if(!relegated&&!arrears&&!t.q2OpenSeats&&(t.money>=old.rev*.5||old.net>=0))return false;
 const z=state.q2Stats??={reviewed:0,closed:0,reopened:0,refinanced:0,refused:0,rescheduledArrears:0,principalRescheduled:0};z.reviewed++;
 const cap=t.capacity||2500,candidates=[...new Set([oldOpen,cap,...[.1,.2,.3,.4,.55,.7,.85].map(f=>Math.min(cap,Math.max(2500,Math.round(cap*f/1000)*1000)))])].map(open=>q2Estimate(t,open)).sort((a,b)=>b.net-a.net||b.open-a.open);
 let best=candidates[0];if(best.net-old.net<Math.max(1000,old.rev*.01))best=old;
 if(best.open!==oldOpen){if(best.open<oldOpen)z.closed++;else z.reopened++;if(best.open===cap)delete t.q2OpenSeats;else t.q2OpenSeats=best.open;}
 const credit=t.c1Credit,oldAnnual=credit?.annual||0,beforeDebt=t.debt||0;let refinance=false,newAnnual=oldAnnual,term=0;
 if(P>0&&(arrears>0||relegated)&&!credit.q2Rescheduled){
  const due=c1AIService(t),affordable=Math.floor(Math.max(0,best.net)*.8/1000)*1000,minimum=Math.ceil(P/20);
  newAnnual=Math.min(Math.max(minimum,affordable),Math.max(minimum,oldAnnual));
  if(affordable>=minimum&&newAnnual<due&&newAnnual<=affordable){
   term=Math.ceil(P/newAnnual);credit.annual=newAnnual;credit.arrears=0;credit.q2Rescheduled={season:state.season+1,oldAnnual,arrears,principal:P,term};z.refinanced++;z.rescheduledArrears+=arrears;z.principalRescheduled+=P;refinance=true;
  }else z.refused++;
 }
 if(t.debt!==beforeDebt||c1AIPrincipal(t)!==P)throw Error('Q2 principal mismatch');
 if(best.open!==oldOpen||refinance||arrears){(state.q2Events??=[]).push({season:state.season+1,id:t.id,club:t.name,div:t.div,capacity:cap,oldOpen,open:best.open,oldRev:old.rev,rev:best.rev,oldNet:old.net,net:best.net,principal:P,arrears,oldAnnual,newAnnual:credit?.annual||0,term,refinance});}
 return refinance||best.open!==oldOpen;}
function q1Recurring(t){return estimatedAIRevenue178({...t,euroGuarantee179:0,parachute178:null});}
function q1Costs(t,rev,pay,loan=0){const e=countryEcon(t),policy=econ25(t.cc),service=e.d===1?policy.service1:e.d===2?policy.service2:.06;return pay+rev*(.12+service*.52)+q2VenueCost(t,domesticMatchCount007(t.cc,e.d,e.n))+c1AIInterest(t,rev)+recoveryDebt27(t)*RECOVERY_RATE27+c1AIService(t)+loan*.13;}
function q1StadiumRisk(t,cost,step,loan){const pay=aiPayroll178(t),cash=t.money+loan-cost,project={...t,capacity:t.capacity+step,q2OpenSeats:undefined};const maxDiv=t.cc==='ROU'?4:WORLD.find(l=>l[1]===t.cc)?.[5]?2:1,down={...project,div:Math.min(maxDiv,(t.div||1)+1)};
 const baseRev=q1Recurring(project),downRev=q1Recurring(down),baseCost=q1Costs(project,baseRev,pay,loan),downCost=q1Costs(down,downRev,pay,loan);
 return {cash,baseRev,downRev,baseCost,downCost,baseGap:cash-baseCost*.5+.8*baseRev-baseCost,downGap:cash-downCost*.5+downRev-downCost};}
function q1NewCommitment(t,p,replace,fee){const rev=q1Recurring(t),cost=q1Costs(t,rev,aiPayroll178(t)),vulnerable=(t.money||0)<cost*.5||(t.c1Credit?.arrears||0)>0||recoveryDebt27(t)>0||(t.operating??0)<0;if(!vulnerable)return true;const quote=aiQuote179(t,p,estimatedAIRevenue178(t));return aiPayroll178(t)+(quote-(replace?.wage||0))*52<=mf015Capacity(t,rev,fee);}
function c1AIStadium(t,revenue,reserve,pay,ops){const cost=stadiumCost({capacity:t.capacity}),step=stadiumStep({capacity:t.capacity});if(!cost||!step)return false;const forecast=estimatedAIRevenue178(t)-(t.euroGuarantee179||0)-(t.parachute178?support178(t.parachute178.old,t.parachute178.next,t.parachute178.age):0);const e=countryEcon(t),matches=domesticMatchCount007(t.cc,e.d,e.n),extra=c1VenueCost(t.capacity+step,matches)-c1VenueCost(t.capacity,matches);const loan=t.money-reserve>=cost?0:c1ProjectLoan(t.money,cost,reserve,Math.min(revenue,forecast),pay+ops+extra,(t.debt||0)+recoveryDebt27(t));if(t.money+loan-reserve<cost)return false;const risk=q1StadiumRisk(t,cost,step,loan),stats=state.q1Stats??={tested:0,blocked:0,approved:0,loanBlocked:0};stats.tested++;if(risk.baseGap<0||risk.downGap<0){stats.blocked++;if(loan)stats.loanBlocked++;return false;}stats.approved++;if(loan){t.debt=(t.debt||0)+loan;t.c1Credit={principal:loan,annual:Math.ceil(loan/10),issued:loan,paid:0,season:state.season};t.c1CreditIssued=(t.c1CreditIssued||0)+loan;t.money+=loan;}t.money-=cost;t.capacity+=step;t.c1StadiumCapex=(t.c1StadiumCapex||0)+cost;return true;}
function c1UserService(){const c=state.club,p=Math.min(c.debt||0,c.stadiumDebt178||0);return Math.min(p,(c.c1StadiumAnnual||Math.ceil(p/10))+(c.c1StadiumArrears||0));}
function c1UserRisk(f=projectedFinance(),delta=0,fee=0){const annual=f.annual+delta*52,service=c1UserService(),cost=annual+f.ops+service,reserve=cost/2,cash=state.club.budget-fee,base=f.rev-cost,stress=.8*f.rev-cost;return {annual,cost,reserve,cash,base,stress,baseGap:cash-reserve+2*base,stressGap:cash-reserve+2*stress};}
function mf015Capacity(t,rev,fee=0){const e=countryEcon(t),policy=econ25(t.cc),service=e.d===1?policy.service1:e.d===2?policy.service2:.06;const debt=(t.debt||0)+recoveryDebt27(t),ops=rev*(.12+service*.52)+q2VenueCost(t,domesticMatchCount007(t.cc,e.d,e.n))+c1AIInterest(t,rev)+recoveryDebt27(t)*RECOVERY_RATE27+c1AIService(t);const stressed=rev*.8, cash=Math.max(0,(t.money||0)-Math.max(0,fee)*1.04-debt*.25);return Math.max(0,Math.min((cash+2*(stressed-ops))/2.5,(cash+stressed-ops)/1.5));}
function mf015UserCapacity(){const f=projectedFinance(),cash=Math.max(0,state.club.budget-totalDebt27()*.25),net=f.rev*.8-f.ops-c1UserService();return Math.max(0,Math.min((cash+2*net)/2.5,(cash+net)/1.5));}

/* =========================================================
   MANAGER DE FOTBAL – prototip: două divizii + trei cupe europene
   Structura: STARE (un singur obiect) → REGULI (calcule) →
   AFIȘARE (render) → EVENIMENTE (click-uri).
   ========================================================= */

// E17.6: economy policy. All amounts are fictional design parameters, not audited club accounts.
const GAME_VERSION='2.9.17';
const GAME_DISPLAY_VERSION='V 1.0 Beta';
const RULES_SAVE_VERSION006='2.9.17.1';
const EXPANSION_SAVE_VERSION='2.9.17.2';
const developerUI2913=typeof location!=='undefined'&&new URLSearchParams(location.search).get('dev')==='1';
const OWNER178={investor:{label:'Investitor',rate:0,desc:'Reține profitul în club; fără dividende.'},business:{label:'Om de afaceri',rate:.125,desc:'12,5% din profitul disponibil, maximum 8% din venitul anual.'},ambitious:{label:'Ambițios',rate:.10,desc:'Obiective sportive mai ridicate; aport limitat dacă obiectivul este atins.'}};
let chosenOwner178='business';
function ownerType178(c){return OWNER178[c.ownerType178]||OWNER178.business;}
function dividend178(cash,profit,revenue,reserve,ok,kind){return ok?Math.max(0,Math.min(Math.round(Math.max(0,Math.min(profit,cash-reserve))*(OWNER178[kind]?.rate??.125)),Math.floor(Math.max(0,revenue)*.08))):0;}
function debtRate178(debt,revenue){return .04+Math.min(.10,Math.max(0,debt)/Math.max(1,revenue)*.08);}
function clubDebtRate178(c){const r=Math.max(1,c.lastRevenue178||eligibleRevenue176().eligible);const d=c.debt||0,s=Math.min(d,c.stadiumDebt178||0);return d?(debtRate178(d-s,r)*(d-s)+.03*s)/d:.04;}
function support178(oldTV,newTV,age){return Math.round(Math.max(0,oldTV-newTV)*([.5,.3,.15][age]||0));}
function objectiveFanGain178(pos,target,n){return clamp((target-pos)/Math.max(1,n-1)*.28,-.04,.24);}
function ownerLabel178(){return ownerType178(state.club).label;}
function ownerObjective178(obj){if(state.club.ownerType178==='ambitious'&&myDiv()===1&&obj.phase!=='stabilizare'&&obj.phase!=='reconstrucție'&&squadLevel()>=DIVS[1].avg+2){obj.maxPos=Math.max(1,obj.maxPos-1);obj.label='Clasare în primele '+obj.maxPos;}return obj;}
function ffpLevel178(r,streak){return r>.7?Math.min(3,Math.max(1,streak+1)):0;}
function noteWages178(kind,before,after){const a=account176();const x=(a.wageChanges178??={});const q=(x[kind]??={count:0,delta:0});q.count++;q.delta+=(after-before)*52;}
function ffpText178(c){return ['Fără sancțiuni','Avertisment','Plafon transferuri','Interdicție achiziții'][c.ffpLevel178||0];}
function prizeShares178(ids,fixtures,prizes){const n=ids.length,appear=new Map(ids.map(id=>[id,0]));for(let r=0;r<fixtures.length;r++){const games=fixtures[r].filter(m=>m[0]>=0&&m[1]>=0);if(!games.length)continue;const m=games[(r*7+Math.floor(r/n))%games.length];for(const id of m)appear.set(id,(appear.get(id)||0)+1);}const sum=[...appear.values()].reduce((a,b)=>a+b,0),rankTotal=n*(n+1)/2,pool=Math.round(prizes.reduce((a,b)=>a+(b||0),0));const out=ids.map((id,i)=>Math.floor(pool*(.5/n+.25*(n-i)/rankTotal+.25*(sum?(appear.get(id)||0)/sum:1/n))));out[0]+=pool-out.reduce((a,b)=>a+b,0);return out;}
function wageIndex178(t){const code=t.cc||activeCode(),div=t.div||1;return Math.max(.25,Math.min(1.25,(t.revenue||domesticCap176(code,div)*.65)/Math.max(1,domesticCap176(code,div))));}
function premium178(p,rep,capacity){return 1+clamp((p.ovr-72)/18,0,1)*clamp(rep,0,1)*clamp(capacity,0,1.25)*.30;}
function affordableStart178(squad,revenue){const wage=squad.reduce((a,p)=>a+p.wage,0)*52,limit=Math.max(0,revenue)*.58;if(wage<=limit||!wage)return 1;const factor=limit/wage;for(const p of squad)p.wage=Math.max(50,Math.floor(p.wage*factor/50)*50);return factor;}
function worldRule05(code,div,S=state){return S?.mfWorld05?.rules?.[code+':'+div]||null;}
function worldCup05(code=activeCode()){return state?.mfWorld05?.cups?.[code]||null;}
function worldCupPrize05(stage,won){const base=won?(CUP_WINS[stage]??CUP_WINS.pre):(stage==='f'?CUP_RUNNER:0);return Math.round(base*(worldCup05()?.percent??100)/100);}
function worldPrize05(code,div,prizes){const r=worldRule05(code,div);return r?[r.prize]:prizes;}
function worldSchedule05(ids,tier,code,div){const rule=worldRule05(code,div);if(!rule||tier)return leagueSchedule006(ids,tier);const base=makeFixtures(ids);return Array.from({length:rule.legs/2},()=>base.map(round=>round.map(pair=>pair.slice()))).flat();}
function validateWorld05(S){const w=S?.mfWorld05;if(w===undefined)return;const bad=()=>{throw Error('Regulament World Builder invalid.');};if(!w||w.v!==1||!w.rules||Array.isArray(w.rules)||Object.keys(w.rules).length>120||!S.worldEditor2913?.simulation)bad();const clubs=[...S.teams,...S.foreign];for(const [key,r] of Object.entries(w.rules)){const m=/^([A-Z]{3}):([1-4])$/.exec(key);if(!m||!r||!Number.isSafeInteger(r.prize)||r.prize<0||r.prize>1000000000||![2,4].includes(r.legs)||!Number.isSafeInteger(r.count)||r.count<8||r.count>32||r.count%2||r.legs*(r.count-1)>96||m[1]==='ROU'&&Number(m[2])<3||clubs.filter(t=>t.cc===m[1]&&t.div===Number(m[2])).length!==r.count)bad();}for(const [field,fn] of [['cups',r=>r&&['all','top2'].includes(r.entrants)&&Number.isSafeInteger(r.percent)&&r.percent>=0&&r.percent<=500],['exchange',r=>Number.isSafeInteger(r)&&r>=1&&r<=3]]){if(w[field]===undefined)continue;if(!w[field]||typeof w[field]!=='object'||Array.isArray(w[field])||Object.keys(w[field]).length>120)bad();for(const [code,r] of Object.entries(w[field])){if(!/^[A-Z]{3}$/.test(code)||!fn(r)||field==='exchange'&&(code==='ROU'||WORLD_CLOSED_2917.has(code)||![1,2].every(d=>clubs.filter(t=>t.cc===code&&t.div===d).length>=8)))bad();}}}
function domesticMatchCount007(code,division,clubs){
  const custom=worldRule05(code,division);if(custom)return custom.legs*(custom.count-1);
  if(code==='ROU'&&division===1)return state?.competitionRulesVersion===1?39:44;
  if(code==='ROU'&&division===2&&state?.competitionRulesVersion===1)return 28;
  return Math.max(0,2*(clubs-1));
}
function playerMatches007(){
  const div=myDiv(),groups=domesticSplit006(div);
  if(groups)return state.fixtures[div].filter(round=>round.some(pair=>pair.includes(0))).length;
  return domesticMatchCount007(activeCode(),div,divIds(div).length);
}
function localCost007(){
  return state.expansionRulesVersion===1?clamp(Math.sqrt(DIVS[myDiv()].ref/22),.48,1.08):1;
}
function openingPayroll007(squad,gross,ops,rate){
  const limit=Math.max(0,Math.min(gross*rate,gross*.94-ops));
  const wages=52*squad.reduce((total,p)=>total+p.wage,0);
  const factor=wages?Math.min(1,limit/wages):1;
  for(const p of squad)p.wage=Math.max(50,Math.floor(p.wage*factor/50)*50);
  return factor;
}
function surplusDistribution007(cash,profit,revenue,reserve){
  if(revenue<=0||profit<=0)return 0;
  const excess=cash-Math.max(reserve,3*revenue);
  const rate=.32+.68*clamp(cash/revenue-3,0,1);
  return Math.max(0,Math.floor(Math.min(excess,profit*rate)));
}
// LW13: commercial reputation tracks performance gradually, without rewriting the sporting anchor.
function lw13BrandLevel(t){return Number.isFinite(t.lw13CommercialBrand)?t.lw13CommercialBrand:(t.anchor||t.str);}
function lw13BrandStart(t){if(!Number.isFinite(t.lw13CommercialOriginRep)){t.lw13CommercialOriginRep=t.rep??t.anchor??t.str;t.lw13CommercialBrand=t.anchor||t.str;}}
function lw13BrandUpdate(t){lw13BrandStart(t);if(t.lw13CommercialSeason===state.season)return;const target=(t.anchor||t.str)+.5*((t.rep??t.anchor??t.str)-t.lw13CommercialOriginRep);t.lw13CommercialBrand+=.25*(target-t.lw13CommercialBrand);t.lw13CommercialSeason=state.season;}
function estimatedAIRevenue178(t){const e=countryEcon(t),matches=state?.expansionRulesVersion===1?domesticMatchCount007(t.cc,e.d,e.n):t.cc==='ROU'&&e.d===1?44:2*(e.n-1),gate=q2OpenCapacity(t)*.67*e.ref*matches/2,rank=.88+.35*(1-clamp(t.lastRank??.5,0,1)),commercial=(RO_ECON[e.d].spBase*e.fac+q2OpenCapacity(t)*1.9)*matches*rank*(1+(t.commercialGrowth178||0)),brand=Math.max(0,Math.exp((lw13BrandLevel(t)-62)*.145)-1)*1100000*rank,prizes=RO_ECON[e.d].prizes.reduce((a,b)=>a+b,0)/e.n*e.fac;return Math.max(1,Math.min(domesticCap176(t.cc,e.d),Math.round(e.tv*matches+gate+commercial+brand+prizes))+(t.euroGuarantee179||0)+(t.parachute178?support178(t.parachute178.old,t.parachute178.next,t.parachute178.age):0));}
function wageQuote179(p,code,div,revenue,level,extra=1){const weight=clamp(Math.exp((p.ovr-level)*.105),.32,2.7),pool=Math.max(0,revenue)*.54/52/22,market=clubWage176(p,code,div),local=pool*weight,globalFloor=Math.min(market*clamp((p.ovr-69)*.038,0,.76),local*(div>1?1.5:2.1));return Math.max(div>=3?50:100,Math.round(Math.max(globalFloor,local*.82+clamp(market,local*.4,local*1.7)*.18)*extra/50)*50);}
function aiQuote179(t,p,rev=estimatedAIRevenue178(t)){return wageQuote179(p,t.cc||activeCode(),t.div||1,rev,t.str,premium178(p,clamp(((t.rep||t.str)-65)/25,0,1),wageIndex178(t)));}
function initialPayroll179(sq,rev,rate=.54){const old=sq.reduce((n,p)=>n+p.wage,0)*52,limit=rev*rate;if(!old||!Number.isFinite(limit)||limit<=0)return 1;const factor=limit/old;for(const p of sq)p.wage=Math.max(50,Math.round(p.wage*factor/50)*50);return factor;}
// LW18-F4: flexible AI rosters. Physical contracts are not removed to fit a number.
// A playable minimum covers all modeled formations; rotation depth is a soft plan.
const F4_MIN={P:2,F:5,M:5,A:3};
function f4Stats(){return state.f4Stats??={renewed:0,expiryReleased:0,optionalSigned:0,optionalNoFit:0,optionalNoBudget:0,essentialSigned:0,essentialEmergency:0,paidAdds:0,userAdds:0,postSaleNoFill:0};}
function f4Counts(sq){const c={P:0,F:0,M:0,A:0};for(const p of sq)c[p.pos]++;return c;}
function f4Plan(t){const e=countryEcon(t),shape=FORMATIONS[managerFor(t).formation].need;
 const games=domesticMatchCount007(t.cc,e.d,e.n)+5+(t.euroGuarantee179?14:e.d===1&&(t.lastRank??.5)<.15?8:0);
 const factor=1+games/36,goal={};for(const k of Object.keys(F4_MIN))goal[k]=Math.max(F4_MIN[k],Math.round(shape[k]*factor));
 return {games,goal};}
function f4Gap(sq,goal=F4_MIN){const c=f4Counts(sq);return Object.keys(goal).reduce((n,k)=>n+Math.max(0,goal[k]-c[k]),0);}
function f3Budget(t,rev=estimatedAIRevenue178(t)){
 const cap=Math.max(0,Math.floor(mf015Capacity(t,rev,0)/52/50)*50),pending=t.sq.filter(p=>p.renew179),fixed=t.sq.filter(p=>!p.renew179).reduce((a,p)=>a+p.wage,0),vacancies=f4Gap(t.sq),slots=pending.length+vacancies;
 return {cap,fixed,pending:pending.length,vacancies,slots,available:cap-fixed,shortfall:Math.max(0,fixed+slots*50-cap)};
}
function f3Stats(){return state.f3Stats??={fillAttempts:0,fillMinShortfall:0,fillWageLimitShortfall:0,renewalBatches:0,renewalShortfallBatches:0,renewalShortfallWeekly:0,newContracts:0};}
function f3FillLimit(t,rev,wageLimit){const z=f3Budget(t,rev),a=f3Stats();a.fillAttempts++;if(z.shortfall>0)a.fillMinShortfall++;if(wageLimit<50)a.fillWageLimitShortfall++;
 return Math.max(0,Math.min(wageLimit,Math.floor(z.available/Math.max(1,z.slots)/50)*50));}
function f4RecurringBudget(t){
 const recurring=estimatedAIRevenue178({...t,euroGuarantee179:0,parachute178:null}),e=countryEcon(t),policy=econ25(t.cc),service=e.d===1?policy.service1:e.d===2?policy.service2:.06;
 const ops=recurring*(.12+service*.52)+c1VenueCost(t.capacity||2500,domesticMatchCount007(t.cc,e.d,e.n))+c1AIInterest(t,recurring)+recoveryDebt27(t)*RECOVERY_RATE27+c1AIService(t);
 const annual=Math.max(0,Math.min(mf015Capacity(t,recurring,0),.9*recurring-ops));return Math.floor(annual/52/50)*50;}
function f4OptionalLimit(t,rev){const z=f3Budget(t,rev);return Math.max(0,Math.floor((Math.min(z.cap,f4RecurringBudget(t))-z.fixed-z.slots*50)/50)*50);}
// An optional offer must be attractive to the footballer, not only to the club.
// Expectations adapt to unemployment, but are not automatically clipped to every local bid.
function f4FreeAsk(t,x,quote,idle,optional){if(!optional)return Math.max(50,Math.round(Math.min(quote*.85,x.lastWage*.80*Math.pow(.78,idle))/50)*50);
 const previous=T(x.from),move=previous&&previous.cc!==t.cc?1.12:1,repGap=previous?Math.max(0,(previous.rep??previous.str)-(t.rep??t.str)):0;
 const old=x.lastWage*.68*Math.pow(.75,idle)*move*(1+Math.min(20,repGap)*.012);
 return Math.max(50,Math.ceil(Math.max(quote*.72,old)/50)*50);}

function f4Complete(t,season=state.season,optional=false){
 const counts=f4Counts(t.sq),goal=optional?f4Plan(t).goal:F4_MIN,stats=f4Stats();
 for(const k of Object.keys(goal)){while(counts[k]<goal[k]){
  const mandatory=counts[k]<F4_MIN[k],p=f2Fill(t,{pos:k},mandatory?'essential-vacancy':'rotation-depth',17,21,Infinity,false,season,!mandatory);
  if(!p)break;t.sq.push(p);counts[k]++;if(mandatory)stats.essentialSigned++;else stats.optionalSigned++;
 }}syncAISquad(t);}
function f4AfterSale(t,p,season=state.season){const z=f4Counts(t.sq);if(z[p.pos]<F4_MIN[p.pos]){const np=f2Refill(t,p,'sale-essential-vacancy',18,23,Infinity,false,season);t.sq.push(np);f4Stats().essentialSigned++;}else f4Stats().postSaleNoFill++;syncAISquad(t);}
function aiRenew179(t,rev=estimatedAIRevenue178(t)){
 const due=t.sq.filter(p=>p.renew179),fixed=t.sq.filter(p=>!p.renew179),goal=f4Plan(t).goal,stats=f4Stats();
 if(due.length){
  // Retain key sporting depth first; expired surplus contracts are not renewed automatically.
  const c=f4Counts(fixed),chosen=[],released=[],budget=Math.max(0,Math.floor(mf015Capacity(t,rev,0)/52/50)*50),fixedPay=fixed.reduce((a,p)=>a+p.wage,0);
  let available=budget-fixedPay;
  const value=p=>p.ovr+Math.max(0,Math.min(10,p.pot-p.ovr))*(p.age<=23?.35:0);
  const xs=due.slice().sort((a,b)=>value(b)-value(a)||String(a.id).localeCompare(String(b.id)));
  // First reserve the minimum necessary per position. Then choose cover up to sporting plan.
  for(const p of xs){if(c[p.pos]>=F4_MIN[p.pos])continue;chosen.push(p);c[p.pos]++;available-=50;}
  available=Math.min(available,f4RecurringBudget(t)-fixedPay-chosen.length*50);
  for(const p of xs){if(chosen.includes(p))continue;const quote=aiQuote179(t,p,rev),line=fixed.concat(chosen).filter(x=>x.pos===p.pos).sort((a,b)=>b.ovr-a.ovr),need=FORMATIONS[managerFor(t).formation].need[p.pos],upgrade=p.ovr>=(line[need-1]?.ovr??40)+3;
   if((c[p.pos]<goal[p.pos]||upgrade)&&available>=Math.max(50,quote*.68)){chosen.push(p);c[p.pos]++;available-=Math.max(50,quote*.68);}else released.push(p);
  }
  t.sq=fixed.concat(chosen);const z=f3Budget(t,rev),a=f3Stats();a.renewalBatches++;if(z.shortfall>0){a.renewalShortfallBatches++;a.renewalShortfallWeekly+=z.shortfall;}
  const quotes=chosen.map(p=>aiQuote179(t,p,rev)),weights=quotes.map(x=>Math.max(0,x-50)),surplus=Math.max(0,Math.min(z.available,f4RecurringBudget(t)-z.fixed)-50*z.slots),factor=Math.min(1.25,surplus/Math.max(1,weights.reduce((a,b)=>a+b,0)));
  for(const [i,p] of chosen.entries()){const offer=50+Math.floor(weights[i]*factor/50)*50;if(masterFullActive21()?!masterRenewalAccept21(p,offer,quotes[i]):p.ovr>=76&&offer<quotes[i]*.68){t.sq=t.sq.filter(x=>x!==p);released.push(p);}else{p.wage=offer;delete p.renew179;stats.renewed++;}}
  for(const p of released){f2Release(t,p,'expiry-roster-plan');stats.expiryReleased++;}
 }
 f4Complete(t,state.season,true);
}

function aiPayroll178(t){return (t.sq||[]).reduce((s,p)=>s+(p.wage||0),0)*52+(masterFullActive21()?masterCoachAnnualPay21(t)+masterSpecialistAnnualPay21(t):0);}
function m6Stats(){return state.m6Stats??={embargoRejects:0,freeUserSigns:0,freeUserStale:0,freeUserDeclines:0,expiryReleased:0};}
function aiCanSign178(t,p,replace,fee){if((t.ffpLevel178||0)>=3){m6Stats().embargoRejects++;return false;}const rev=estimatedAIRevenue178(t),quote=aiQuote179(t,p,rev);if(masterFullActive21()&&fee>0&&!masterReserveAllows21(t.money,fee+Math.round(fee*.04),masterAIReserve21(t,rev,quote)))return false;return (fee<=0||t.money>=Math.round(fee*1.04)+Math.max(0,aiPayroll178(t)*.12,rev*.06))&&aiPayroll178(t)+quote*52<=mf015Capacity(t,rev,fee)&&q1NewCommitment(t,p,null,fee);}

const FIN_POLICY={ROU:[24000000,3200000,1250000,640000],ENG:[155000000,35000000],ESP:[105000000,22000000],ITA:[105000000,21000000],GER:[110000000,25000000],FRA:[85000000,20000000],BRA:[38000000,7500000],ARG:[27000000,5500000],MEX:[48000000,9000000],USA:[65000000,12000000],JPN:[42000000,8500000],KOR:[30000000,6000000],MAR:[12000000,3000000],EGY:[16000000,3500000],RSA:[12000000,2800000],AUS:[24000000,5000000],NZL:[4500000,1400000]};
// Alpha 5B: fictional recurring revenue ceilings for the expanded pyramid.
function globalTierCap(code,div){const caps=FIN_POLICY[code]||[26000000,5000000];return caps[div-1]??(div>=3?Math.round(caps[1]*Math.pow(.42,div-2)):div===1?26000000:5000000);}
function domesticCap176(code=activeCode(),div=myDiv()){return Math.round(globalTierCap(code,div)*leagueIndex294(code)*c1ScheduleFactor(code,div));}
function salaryFactor176(code,div){const caps=FIN_POLICY[code]||[26000000,5000000];if(code==='ROU')return [0,.83,.47,.30,.21][div]||.3;return clamp(Math.pow(globalTierCap(code,div)/(div===1?120e6:23e6),.33),div>=3?.15:.32,1.22);}
function clubWage176(p,code,div,extra=1){return Math.max(div>=3?100:180,Math.round(marketWage(p)*salaryFactor176(code,div)*extra/50)*50);}
function reputationWage176(p){const c=state?.club,brand=clamp((prestige()-1)/.85,0,1);return premium178(p,brand,Math.min(1.25,(c?.lastRevenue178||domesticCap176()*.65)/domesticCap176()));}
function signingWage176(p,factor=1,div=myDiv()){if(!state?.club||!state.fixtures?.[myDiv()])return clubWage176(p,activeCode(),div,factor);const sq=state.squad||[],level=sq.length?sq.reduce((n,x)=>n+x.ovr,0)/sq.length+2:DIVS[div].avg,rev=eligibleRevenue176().eligible;return wageQuote179(p,activeCode(),div,rev,level,factor*reputationWage176(p));}
function account176(c=state.club){const a=c.financeYear??={revenue:0,costs:0,transfer:0,fees:0,prizes:0};a.domestic??=0;a.wages??=0;a.sellOn??=0;a.owner??=0;a.commercial??=0;a.capex??=0;a.agent??=0;a.txCount??=0;a.txRatio??=0;a.tx80Count??=0;a.tx80Ratio??=0;a.equity??=0;a.parachute??=0;a.tx80Value??=0;return a;}
function capFin176(f,label){const a=account176();let room=Math.max(0,domesticCap176()-a.domestic);const out={...f};for(const k of ['tv','sponsor','tickets']){if(!(out[k]>0))continue;const allowed=Math.min(room,out[k]);room-=allowed;a.domestic+=allowed;out[k]=allowed;}return out;}
function eligibleRevenue176(){
  const c=state.club,div=myDiv(),revised=state.expansionRulesVersion===1;
  const len=revised?playerMatches007():seasonLen();
  const ticket=gate(expectedAttendance(c),false);
  const perMatch=Math.round(DIVS[div].tv*masterTVFactor21())+(c.sponsor?.weekly||sponsorOffers(c.fans)[0].weekly)
    +ticket*(revised?.40:.50)+shopRev();
  const averagePrize=Math.round((DIVS[div].prizes?.reduce((a,b)=>a+b,0)||0)/Math.max(1,divIds(div).length));
  const rec=Math.min(domesticCap176(),perMatch*len+(revised?Math.round(averagePrize*.5):averagePrize));
  const k=userComp(),guaranteed=k?EU[k].part:0;
  return {rec,eligible:Math.max(1,rec+guaranteed+(account176().parachute||0))};
}
function payrollRule176(wage=0){const f=eligibleRevenue176(),base=complianceBase294(f),annual=52*(weeklyWages()+Math.max(0,wage))+bonusExposure26();return {annual,limit:base*.7,ratio:annual/base,blocked:annual>mf015UserCapacity()+1,revenue:f.eligible,capital:base-f.eligible,actualRatio:annual/f.eligible};}
function canSign176(fee,wage){return canCommit(fee,wage)&&52*(weeklyWages()+Math.max(0,wage))+bonusExposure26()<=mf015UserCapacity()-Math.max(0,fee)/1.5;}
function signBlocked176(){return `<div class="check ${payrollRule176().blocked?'':'ok'}"><b>Fair-play financiar · ${Math.round(payrollRule176().ratio*100)}% / 70%</b><p class="note">${payrollRule176().blocked?'Transferurile de intrare sunt blocate. Redu salariile, vinde sau împrumută jucători.':'Poți semna numai dacă salariul nou menține raportul sub 70%.'} Sancțiune: ${ffpText178(state.club)}. Venit eligibil estimat: ${money(payrollRule176().revenue)}; rezervă proprie autorizată: ${money(payrollRule176().capital)}. Raport fără rezervă: ${Math.round(payrollRule176().actualRatio*100)}%; creditele și vânzările nu sunt venituri recurente.</p></div>`;}
function fanSeason176(pos,n,move){const c=state.club;const rank=(n-pos)/Math.max(1,n-1),gain=rank>=.65?.08+.16*rank:rank>=.35?.04:.005;fanMul((1+Math.max(0,gain+objectiveFanGain178(pos,state.board?.obj?.maxPos||Math.ceil(n/2),n)))*(move==='up'?1.18:move==='down'?.90:1));}
function teamKey176(t){if(!t.clubKey176)t.clubKey176=(t.cc||activeCode())+'|'+t.name;return t.clubKey176;}
function attachSellOn176(p){if(!p.aca||p.age>24)return;const key=teamKey176(state.teams[0]);state.sellOn176??={};state.sellOn176[p.id]={club:key,rate:.15,name:p.name,season:state.season};inbox(`Clauză de revânzare: ${p.name}, 15% din următorul transfer plătit.`,'offer');}
function settleSellOn176(p,fee,seller){const claim=state.sellOn176?.[p.id];if(!claim||fee<=0)return;const owner=[...state.teams,...state.foreign].find(t=>teamKey176(t)===claim.club);delete state.sellOn176[p.id];if(!owner||owner===seller)return;const share=Math.round(fee*claim.rate);if(seller.id===0)logFin('Clauză plătită: '+p.name,{transfer:-share});else seller.money-=share;if(owner.id===0){logFin('Clauză de revânzare: '+p.name,{transfer:share});account176().sellOn+=share;inbox(`${p.name}: ai încasat ${money(share)} din următorul transfer.`,'offer');}else owner.money=(owner.money||0)+share;}
function promotionPlayoff176(ranked,direct=2){const ids=ranked.slice(direct,direct+4).map(t=>t.id),games=[];const match=(h,a,neutral)=>{const [gh,ga]=simMatch(power(h),power(a),neutral);const winner=gh===ga?(rng()<.5?h:a):gh>ga?h:a;games.push({h,a,gh,ga,winner,pen:gh===ga});return winner;};const a=match(ids[0],ids[3],false),b=match(ids[1],ids[2],false),winner=match(a,b,true);return {winner,games};}

const SAVE_KEY = 'manager-fotbal-v2', OLD_KEY = 'manager-fotbal-v1';

// ---------- Date de bază ----------
const FIRST = ['Andrei','Mihai','Alexandru','Ionuț','Cristian','Vlad','Răzvan','Florin','Bogdan','Darius','Ștefan','Marius','Adrian','Sorin','Gabriel','Radu','Cosmin','Denis','Robert','Tudor','Paul','Lucian','Dragoș','Emil','Ovidiu','Sebastian','Claudiu','Rareș'];
const LAST  = ['Popescu','Ionescu','Stan','Dumitru','Marin','Tudose','Munteanu','Matei','Lazăr','Neagu','Barbu','Ene','Moldovan','Toma','Petrescu','Sava','Dobre','Nistor','Rusu','Ciobanu','Vasile','Oprea','Badea','Gheorghe','Mocanu','Ilie','Pavel','Crăciun','Zamfir','Manole'];
// Nume de jucători pe țări, ca un club englez să nu aibă un „Ionuț Popescu” în lot.
const NAMES = {
  ESP:[['Javier','Pablo','Sergio','Álvaro','Diego','Iker','Marcos','Rubén'],['García','Moreno','Navarro','Ortega','Romero','Castillo','Vidal','Serrano']],
  ENG:[['Jack','Harry','Callum','Liam','Oliver','Mason','Ryan','Ben'],['Walker','Hughes','Turner','Collins','Bennett','Cooper','Fletcher','Ward']],
  ITA:[['Luca','Marco','Davide','Matteo','Andrea','Simone','Federico','Lorenzo'],['Rossi','Bianchi','Ferraro','Esposito','Galli','Conti','Marchetti','Romano']],
  GER:[['Lukas','Jonas','Felix','Leon','Niklas','Tim','Moritz','Jan'],['Müller','Schmidt','Becker','Wagner','Hoffmann','Keller','Richter','Vogel']],
  FRA:[['Théo','Lucas','Hugo','Antoine','Maxime','Julien','Nathan','Bastien'],['Martin','Bernard','Lefèvre','Moreau','Girard','Fournier','Lambert','Rousseau']],
  POR:[['João','Tiago','Rúben','Diogo','André','Gonçalo','Pedro','Nuno'],['Silva','Santos','Ferreira','Costa','Oliveira','Martins','Rodrigues','Pereira']],
  NED:[['Daan','Sem','Thijs','Lars','Bram','Jesse','Ruben','Milan'],['de Jong','Bakker','Visser','Smit','Mulder','de Vries','Meijer','van Dijk']],
  BEL:[['Arthur','Noah','Louis','Wout','Jules','Senne','Victor','Lucas'],['Peeters','Janssens','Maes','Claes','Willems','Dubois','Goossens','Wouters']],
  TUR:[['Emre','Burak','Mert','Kerem','Arda','Yusuf','Cenk','Ozan'],['Yılmaz','Demir','Kaya','Çelik','Şahin','Aydın','Öztürk','Arslan']],
  SCO:[['Callum','Fraser','Ross','Euan','Lewis','Kyle','Craig','Jamie'],['MacLeod','Campbell','Stewart','Murray','Robertson','Fraser','Reid','Ross']],
  GRE:[['Giorgos','Nikos','Kostas','Dimitris','Yannis','Petros','Stelios','Vasilis'],['Papadopoulos','Nikolaou','Georgiou','Dimitriou','Pappas','Vlachos','Karras','Ioannou']],
  SRB:[['Nikola','Marko','Stefan','Luka','Aleksandar','Miloš','Filip','Dušan'],['Jovanović','Petrović','Nikolić','Marković','Đorđević','Stojanović','Ilić','Pavlović']],
  CRO:[['Ivan','Luka','Josip','Mateo','Ante','Marko','Domagoj','Petar'],['Horvat','Kovačević','Babić','Marić','Jurić','Novak','Knežević','Vuković']],
  AUT:[['Lukas','David','Florian','Stefan','Michael','Tobias','Philipp','Sebastian'],['Gruber','Huber','Bauer','Wagner','Pichler','Steiner','Moser','Mayer']],
  HUN:[['Bence','Dániel','Máté','Levente','Ádám','Gergő','Zsolt','Balázs'],['Nagy','Kovács','Tóth','Szabó','Horváth','Varga','Kiss','Molnár']]
};
Object.assign(NAMES, {
  NORD:[['Erik','Lars','Magnus','Oskar','Jonas','Mikkel','Emil','Anders'],['Hansen','Johansson','Nielsen','Larsen','Andersson','Berg','Lindqvist','Olsen']],
  POL:[['Jakub','Kacper','Mateusz','Bartosz','Michał','Piotr','Kamil','Szymon'],['Nowak','Kowalski','Wiśniewski','Lewandowski','Zieliński','Kamiński','Wójcik','Krawczyk']],
  CZE:[['Jakub','Tomáš','Lukáš','Ondřej','Martin','Matěj','Patrik','Filip'],['Novák','Svoboda','Dvořák','Černý','Procházka','Kučera','Veselý','Horák']],
  UKR:[['Oleksandr','Andrii','Mykola','Dmytro','Vladyslav','Artem','Taras','Bohdan'],['Kovalenko','Shevchenko','Bondarenko','Tkachenko','Kravchenko','Melnyk','Boiko','Moroz']],
  ALB:[['Arbër','Ermal','Kristjan','Elseid','Armando','Endrit','Rey','Klaus'],['Hoxha','Krasniqi','Berisha','Shala','Gashi','Dervishi','Kola','Ramadani']],
  GEO:[['Giorgi','Luka','Nika','Levan','Davit','Saba','Zuriko','Otar'],['Beridze','Kapanadze','Gelashvili','Lobjanidze','Mikautadze','Kvaratskhelia','Tsitaishvili','Chakvetadze']],
  ARM:[['Armen','Hovhannes','Tigran','Aram','Narek','Edgar','Vahan','Gor'],['Harutyunyan','Grigoryan','Sargsyan','Petrosyan','Hovhannisyan','Avetisyan','Mkrtchyan','Ghazaryan']],
  ISR:[['Itay','Omri','Yonatan','Dor','Eran','Liel','Tai','Gavriel'],['Cohen','Levi','Mizrahi','Peretz','Biton','Dahan','Avraham','Friedman']],
  BUL:[['Georgi','Ivan','Dimitar','Nikolay','Kiril','Martin','Stanislav','Valentin'],['Ivanov','Petrov','Georgiev','Dimitrov','Nikolov','Stoyanov','Kostov','Todorov']],
  BAL:[['Mārtiņš','Edgaras','Kristjan','Artūras','Rauno','Vladislavs','Karl','Domantas'],['Bērziņš','Kazlauskas','Tamm','Jankauskas','Kalniņš','Saar','Petrauskas','Ozols']]
});
const randName = cc => { const n = NAMES[(typeof NAME_MAP !== 'undefined' && NAME_MAP[cc]) || cc]; return n ? `${pick(n[0])} ${pick(n[1])}` : `${pick(FIRST)} ${pick(LAST)}`; };
// Cluburi suplimentare, ca fiecare campionat străin să aibă 8 echipe.
const CLUB_NAMES = {
  ESP:[['CD','UD','Real','Atlético'],['Montecillo','Valdeluz','Costa Norte','Río Seco','Peñalta','San Lázaro'],'pre'],
  ENG:[['United','Town','City','Rovers'],['Bramford','Holloway','Eastmere','Fenwick','Ashby','Kirkdale'],'post'],
  ITA:[['AC','US','SS','Virtus'],['Valdarno','Montecorvo','Riva Alta','San Felice','Torrebianca','Castelmare'],'pre'],
  GER:[['FC','SV','TSV','VfL'],['Lindenau','Steinbach','Ostheim','Bergdorf','Weißenfeld','Altmühl'],'pre'],
  FRA:[['AS','FC','Stade','Olympique'],['Valrose','Montclair','Saint-Aubin','Belleville','Rochenoir','Pont-Neuf'],'pre'],
  POR:[['SC','CD','FC','Académico'],['Vale Verde','Porto Alto','Serra Nova','Ribeira','Alvorada','Mondego'],'pre'],
  NED:[['FC','SV','VV','Sparta'],['Duinwijk','Hoogvliet','Zandhoven','Lindeburg','Waalstad','Meerdorp'],'pre'],
  BEL:[['KV','RC','Sporting','Royal'],['Meerhout','Waasland','Ardenne','Leiebrug','Kempen','Haspengouw'],'pre'],
  TUR:[['Spor','SK','FK','Belediyespor'],['Ege','Toros','Kapadokya','Marmara','Karabağ','Pamukkale'],'post'],
  SCO:[['FC','Athletic','Thistle','United'],['Glenrock','Inverloch','Strathmore','Kilbride','Lochend','Braeside'],'post'],
  GRE:[['FC','AE','PAS','Asteras'],['Thessaly','Ionikos','Kalamata Nea','Epirus','Lamia Nea','Kerkyra'],'pre'],
  SRB:[['FK','Radnički','OFK','Sloga'],['Šumadija','Zlatibor','Podunavlje','Timok','Banat','Srem'],'pre'],
  CRO:[['NK','HNK','Slaven','Rudeš'],['Dalmacija','Zagorje','Slavonija','Istra','Lika','Međimurje'],'pre'],
  AUT:[['SV','SK','FC','Admira'],['Tirol West','Innviertel','Wachau','Steiermark','Vorarlberg','Mühlviertel'],'pre'],
  HUN:[['FC','MTK','Haladás','Vasas'],['Balaton','Tiszavidék','Mátra','Pannónia','Bakony','Hortobágy'],'pre']
};
const FILL_RANGE = {A:[67,74], B:[61,68], C:[55,62]};
function extraClubs(code, tier, have, n){
  const [affix, towns, mode] = CLUB_NAMES[code], used = new Set(have), out = [];
  for (const town of shuffle(towns)){
    if (out.length >= n) break;
    const nm = mode === 'pre' ? `${pick(affix)} ${town}` : `${town} ${pick(affix)}`;
    if (used.has(nm)) continue; used.add(nm);
    out.push([nm, ri(...FILL_RANGE[tier])]);
  }
  return out;
}
// Univers fictiv: 16 cluburi în Liga 1 și 22 în Liga 2.
const DIV1_TEAMS = [["FC Vultureni",74],["AS Cetatea Albina",74],["ACS Stejarul Nord",73],["FC Lumina Ardealului",72],["Atletic Raza",71],["Sporting Codrul",71],["FC Valul Azuriu",69],["ACS Focul Verde",67],["FC Dunaris Nou",67],["Atletic Meridia",66],["FC Zorile",66],["CS Aurora Sud",65],["FC Izvorul Rece",64],["AS Cetatea de Fier",64],["Sportul Frasin",64],["FC Câmpia Soarelui",63]];
const DIV2_TEAMS = [["FC Turnul Argintiu",61],["AS Colina Albastră",61],["Atletic Orizont",60],["FC Piatra Vie",60],["Sporting Lunca",59],["FC Tricolor Vale",59],["AS Cetatea Mesteacăn",58],["FC Steaua de Jad",57],["Atletic Slatina Nouă",57],["FC Mureșana",56],["CS Dealul Viu",56],["FC Aripa Nord",55],["ACS Valea Cristal",55],["FC Puntea Verde",55],["CS Dunărea Mică",53],["AS Zarea",53],["FC Cetina",52],["Atletic Râul Nou",52],["FC Brândușa",52],["FC Livezi",51],["CS Vatra Nouă",51],["FC Codrul de Aur",50]];
const BIG_CLUBS = ['FC Vultureni','AS Cetatea Albina'];
// Rivalități fictive; dacă rivalul nu e în aceeași divizie, jocul alege clubul cu forța cea mai apropiată.
const DERBIES = {'FC Vultureni':['Sporting Codrul','Atletic Raza','AS Colina Albastră'], 'Sporting Codrul':['FC Vultureni','Atletic Raza'], 'Atletic Raza':['Sporting Codrul','FC Vultureni'],
  'AS Colina Albastră':['FC Vultureni','Sporting Codrul'], 'ACS Stejarul Nord':['FC Lumina Ardealului'], 'FC Lumina Ardealului':['ACS Stejarul Nord'], 'AS Cetatea Albina':['FC Vultureni','Sporting Codrul'],
  'FC Valul Azuriu':['FC Vultureni'], 'ACS Focul Verde':['Atletic Raza','FC Piatra Vie'], 'Atletic Meridia':['FC Tricolor Vale','Atletic Orizont'],
  'FC Tricolor Vale':['Atletic Meridia','FC Puntea Verde'], 'Atletic Orizont':['Atletic Meridia'], 'FC Dunaris Nou':['FC Valul Azuriu'], 'Sportul Frasin':['FC Izvorul Rece'],
  'FC Izvorul Rece':['Sportul Frasin'], 'CS Aurora Sud':['AS Cetatea Albina'], 'AS Cetatea de Fier':['FC Turnul Argintiu'], 'FC Turnul Argintiu':['AS Cetatea de Fier','FC Brândușa']};
const NEW_D1 = [], NEW_D2 = [];

// Fiecare divizie are economia ei: drepturi TV, preț de referință al biletului, sponsori, premii, piață.
const DIVS = {
  // Economie v5, aproape de realitate: drepturi TV pe etapă, sponsori, premii de clasament (16 locuri).
  1:{name:'Liga 1', tv:100000, ref:25, spBase:22000, top3:2000000, top5:700000, avg:69,
     prizes:[3000000,2200000,1600000,1250000,1000000,850000,720000,620000,540000,470000,410000,360000,310000,270000,230000,200000], market:[[0.6,58,66],[0.9,67,72],[1,73,78]]},
  2:{name:'Liga 2', tv:10000,  ref:12, spBase:4000, top3:300000, top5:100000,  avg:57,
     prizes:[500000,380000,290000,230000,190000,160000,135000,115000,100000,85000,72000,62000,54000,46000,38000,34000,30000,27000,24000,21000,18000,15000], market:[[0.6,48,57],[0.9,58,64],[1,65,70]]}
};

// ---------- Cupele europene ----------
// Primele 3 din Liga 1 se califică: locul 1 în Liga de Elită, 2 în Cupa Federațiilor, 3 în Cupa Orizont.
// Fiecare cupă: 16 echipe, 4 grupe de 4 (tur-retur), apoi sferturi, semifinale, finală (meci unic).
const EU = {
  CL: {name:'Liga de Elită', short:'LEL',  part:18000000, win:2100000, draw:700000, stage:{po:1000000, r16:11000000, qf:12500000, sf:15000000, f:18500000, w:6500000}, fans:1.08, crowd:1.8},
  EL: {name:'Cupa Federațiilor',      short:'CF',  part:4300000,  win:450000,  draw:150000, stage:{po:300000, r16:1750000, qf:2500000, sf:4000000, f:6000000, w:6000000}, fans:1.05, crowd:1.6},
  ECL:{name:'Cupa Orizont', short:'CO', part:3200000,  win:400000,  draw:133000, stage:{po:200000, r16:800000, qf:1300000, sf:2000000, f:3000000, w:4000000}, fans:1.03, crowd:1.4}
};
const EU_KEYS = ['CL','EL','ECL'];
const EU_AFTER = [1,2,4,5,7,8,10,12,14];   // pentru un sezon de 14 etape; se scalează la lungimea sezonului
const EU_ROUND = ['grupe, etapa 1','grupe, etapa 2','grupe, etapa 3','grupe, etapa 4','grupe, etapa 5','grupe, etapa 6','sferturi','semifinale','finala'];
const STAGE_NAME = {g:'faza grupelor', l:'faza ligă', po:'play-off', r16:'optimi', qf:'sferturi', sf:'semifinale', f:'finală', w:'câștigător'};
// Campionatele străine nu se văd: fiecare sezon se „joacă” în fundal, iar primele clasate merg în cupe.
// Nivelul A dă 2 echipe în LC + 1 LE + 1 LCF; B dă 1+1+1; C dă 1 LE + 1 LCF.
const TIER_SLOTS = {A:['CL','CL','EL','ECL'], B:['CL','EL','ECL'], C:['EL','ECL']};
const TIER_RANGE = {A:[72,90], B:[66,82], C:[60,76]};
// ---------- Campionatele Europei (sezonul 2026-2027; ligile mari verificate, celelalte după componența cunoscută) ----------
// [țara, cod, forța celui mai bun club, forța ultimului, cluburi în ordinea aproximativă a valorii, liga a 2-a (doar țările de top)]
const LEAGUES = [
["Anglia","ENG",88,74,["Avenmere Athletic","Brinbrook Athletic","Cavormoor Athletic","Dalengrove Athletic","Eldfell Athletic","Faronbay Athletic","Galenridge Athletic","Havenhaven Athletic","Iverholm Athletic","Jorinshore Athletic","Kalenpark Athletic","Liormark Athletic","Marinlane Athletic","Navorford Athletic","Orvenridge Athletic","Pelorbridge Athletic","Quarinmarch Athletic","Rivenview Athletic","Solencrest Athletic","Tavorvale Athletic"],[74,66,["Uldenfield Athletic","Varenbourne Athletic","Wexhill Athletic","Yarencourt Athletic","Zorinpoint Athletic","Alvenholm Athletic","Belorcrest Athletic","Corinport Athletic","Dorinstone Athletic","Evarglen Athletic","Falorstead Athletic","Gavorvale Athletic","Helordale Athletic","Ilvengate Athletic","Javorcliff Athletic","Kavorland Athletic","Lavenreach Athletic","Morinford Athletic","Nelvenwick Athletic","Orenmont Athletic"]]],
["Spania","ESP",89,70,["UD Faronforda","UD Galenridgea","UD Havenbridgea","UD Ivermarcha","UD Jorinviewa","UD Kalencresta","UD Liorvalea","UD Marinfielda","UD Navorbournea","UD Orvenhilla","UD Pelorcourta","UD Quarinpointa","UD Rivenholma","UD Solencresta","UD Tavorporta","UD Uldenstonea","UD Varenglena","UD Wexsteada","UD Yarenvalea","UD Zorindalea"],[72,64,["UD Alvengatea","UD Belorcliffa","UD Corinlanda","UD Dorinreacha","UD Evarforda","UD Falorwicka","UD Gavormonta","UD Helorwooda","UD Ilvenwatera","UD Javorrocka","UD Kavorburna","UD Lavenmerea","UD Morinbrooka","UD Nelvenmoora","UD Orengrovea","UD Pavenfella","UD Ralonbaya","UD Savorridgea","UD Tivenhavena","UD Avenholma"]]],
["Italia","ITA",87,70,["AS Kalencresto","AS Liorporto","AS Marinstoneo","AS Navorgleno","AS Orvensteado","AS Pelorvaleo","AS Quarindaleo","AS Rivengateo","AS Solencliffo","AS Tavorlando","AS Uldenreacho","AS Varenfordo","AS Wexwicko","AS Yarenmonto","AS Zorinwoodo","AS Alvenwatero","AS Belorrocko","AS Corinburno","AS Dorinmereo","AS Evarbrooko"],[72,62,["AS Falormooro","AS Gavorgroveo","AS Helorfello","AS Ilvenbayo","AS Javorridgeo","AS Kavorhaveno","AS Lavenholmo","AS Morinshoreo","AS Nelvenparko","AS Orenmarko","AS Pavenlaneo","AS Ralonfordo","AS Savorridgeo","AS Tivenbridgeo","AS Avenmarcho","AS Brinviewo","AS Cavorcresto","AS Dalenvaleo","AS Eldfieldo","AS Faronbourneo"]]],
["Germania","GER",88,70,["SV Pelormontheim","SV Quarinwoodheim","SV Rivenwaterheim","SV Solenrockheim","SV Tavorburnheim","SV Uldenmereheim","SV Varenbrookheim","SV Wexmoorheim","SV Yarengroveheim","SV Zorinfellheim","SV Alvenbayheim","SV Belorridgeheim","SV Corinhavenheim","SV Dorinholmheim","SV Evarshoreheim","SV Falorparkheim","SV Gavormarkheim","SV Helorlaneheim"],[72,63,["SV Ilvenfordheim","SV Javorridgeheim","SV Kavorbridgeheim","SV Lavenmarchheim","SV Morinviewheim","SV Nelvencrestheim","SV Orenvaleheim","SV Pavenfieldheim","SV Ralonbourneheim","SV Savorhillheim","SV Tivencourtheim","SV Avenpointheim","SV Brinholmheim","SV Cavorcrestheim","SV Dalenportheim","SV Eldstoneheim","SV Faronglenheim","SV Galensteadheim"]]],
["Franța","FRA",87,68,["AS Uldenholmac","AS Varenshoreac","AS Wexparkac","AS Yarenmarkac","AS Zorinlaneac","AS Alvenfordac","AS Belorridgeac","AS Corinbridgeac","AS Dorinmarchac","AS Evarviewac","AS Falorcrestac","AS Gavorvaleac","AS Helorfieldac","AS Ilvenbourneac","AS Javorhillac","AS Kavorcourtac","AS Lavenpointac","AS Morinholmac"],[70,60,["AS Nelvencrestac","AS Orenportac","AS Pavenstoneac","AS Ralonglenac","AS Savorsteadac","AS Tivenvaleac","AS Avendaleac","AS Bringateac","AS Cavorcliffac","AS Dalenlandac","AS Eldreachac","AS Faronfordac","AS Galenwickac","AS Havenmontac","AS Iverwoodac","AS Jorinwaterac","AS Kalenrockac","AS Liorburnac"]]],
["Portugalia","POR",84,62,["SC Alvenbourneal","SC Belorhillal","SC Corincourtal","SC Dorinpointal","SC Evarholmal","SC Falorcrestal","SC Gavorportal","SC Helorstoneal","SC Ilvenglenal","SC Javorsteadal","SC Kavorvaleal","SC Lavendaleal","SC Moringateal","SC Nelvencliffal","SC Orenlandal","SC Pavenreachal","SC Ralonfordal","SC Savorwickal"]],
["Olanda","NED",82,63,["SV Falorcliffdam","SV Gavorlanddam","SV Helorreachdam","SV Ilvenforddam","SV Javorwickdam","SV Kavormontdam","SV Lavenwooddam","SV Morinwaterdam","SV Nelvenrockdam","SV Orenburndam","SV Pavenmeredam","SV Ralonbrookdam","SV Savormoordam","SV Tivengrovedam","SV Avenfelldam","SV Brinbaydam","SV Cavorridgedam","SV Dalenhavendam"]],
["Belgia","BEL",79,62,["KV Kavorgrovebeek","KV Lavenfellbeek","KV Morinbaybeek","KV Nelvenridgebeek","KV Orenhavenbeek","KV Pavenholmbeek","KV Ralonshorebeek","KV Savorparkbeek","KV Tivenmarkbeek","KV Avenlanebeek","KV Brinfordbeek","KV Cavorridgebeek","KV Dalenbridgebeek","KV Eldmarchbeek","KV Faronviewbeek","KV Galencrestbeek"]],
["Turcia","TUR",81,62,["Pavenmarchspor","Ralonviewspor","Savorcrestspor","Tivenvalespor","Avenfieldspor","Brinbournespor","Cavorhillspor","Dalencourtspor","Eldpointspor","Faronholmspor","Galencrestspor","Havenportspor","Iverstonespor","Joringlenspor","Kalensteadspor","Liorvalespor","Marindalespor","Navorgatespor"]],
["Cehia","CZE",77,58,["SK Bringlenov","SK Cavorsteadov","SK Dalenvaleov","SK Elddaleov","SK Farongateov","SK Galencliffov","SK Havenlandov","SK Iverreachov","SK Jorinfordov","SK Kalenwickov","SK Liormontov","SK Marinwoodov","SK Navorwaterov","SK Orvenrockov","SK Pelorburnov","SK Quarinmereov"]],
["Grecia","GRE",79,58,["AO Galenrockos","AO Havenburnos","AO Ivermereos","AO Jorinbrookos","AO Kalenmooros","AO Liorgroveos","AO Marinfellos","AO Navorbayos","AO Orvenridgeos","AO Pelorhavenos","AO Quarinholmos","AO Rivenshoreos","AO Solenparkos","AO Tavormarkos"]],
["Polonia","POL",74,58,["KS Liormarkowo","KS Marinlaneowo","KS Navorfordowo","KS Orvenridgeowo","KS Pelorbridgeowo","KS Quarinmarchowo","KS Rivenviewowo","KS Solencrestowo","KS Tavorvaleowo","KS Uldenfieldowo","KS Varenbourneowo","KS Wexhillowo","KS Yarencourtowo","KS Zorinpointowo","KS Alvenholmowo","KS Belorcrestowo","KS Corinportowo","KS Dorinstoneowo"]],
["Danemarca","DEN",77,58,["Quarinpoint BK","Rivenholm BK","Solencrest BK","Tavorport BK","Uldenstone BK","Varenglen BK","Wexstead BK","Yarenvale BK","Zorindale BK","Alvengate BK","Belorcliff BK","Corinland BK"]],
["Norvegia","NOR",77,56,["Varenford IL","Wexwick IL","Yarenmont IL","Zorinwood IL","Alvenwater IL","Belorrock IL","Corinburn IL","Dorinmere IL","Evarbrook IL","Falormoor IL","Gavorgrove IL","Helorfell IL","Ilvenbay IL","Javorridge IL","Kavorhaven IL","Lavenholm IL"]],
["Elveția","SUI",76,58,["FC Belorridgeberg","FC Corinhavenberg","FC Dorinholmberg","FC Evarshoreberg","FC Falorparkberg","FC Gavormarkberg","FC Helorlaneberg","FC Ilvenfordberg","FC Javorridgeberg","FC Kavorbridgeberg","FC Lavenmarchberg","FC Morinviewberg"]],
["Austria","AUT",77,58,["SV Gavorvaletal","SV Helorfieldtal","SV Ilvenbournetal","SV Javorhilltal","SV Kavorcourttal","SV Lavenpointtal","SV Morinholmtal","SV Nelvencresttal","SV Orenporttal","SV Pavenstonetal","SV Ralonglental","SV Savorsteadtal"]],
["Israel","ISR",74,56,["SC Lavendaleon","SC Moringateon","SC Nelvencliffon","SC Orenlandon","SC Pavenreachon","SC Ralonfordon","SC Savorwickon","SC Tivenmonton","SC Avenwoodon","SC Brinwateron","SC Cavorrockon","SC Dalenburnon","SC Eldmereon","SC Faronbrookon"]],
["Scoția","SCO",79,58,["Ralonbrook Thistle","Savormoor Thistle","Tivengrove Thistle","Avenfell Thistle","Brinbay Thistle","Cavorridge Thistle","Dalenhaven Thistle","Eldholm Thistle","Faronshore Thistle","Galenpark Thistle","Havenmark Thistle","Iverlane Thistle"]],
["Croația","CRO",78,56,["NK Cavorridgegrad","NK Dalenbridgegrad","NK Eldmarchgrad","NK Faronviewgrad","NK Galencrestgrad","NK Havenvalegrad","NK Iverfieldgrad","NK Jorinbournegrad","NK Kalenhillgrad","NK Liorcourtgrad"]],
["Cipru","CYP",74,52,["FC Havenporta","FC Iverstonea","FC Joringlena","FC Kalensteada","FC Liorvalea","FC Marindalea","FC Navorgatea","FC Orvencliffa","FC Pelorlanda","FC Quarinreacha","FC Rivenforda","FC Solenwicka","FC Tavormonta","FC Uldenwooda"]],
["Serbia","SRB",78,52,["FK Marinwoodica","FK Navorwaterica","FK Orvenrockica","FK Pelorburnica","FK Quarinmereica","FK Rivenbrookica","FK Solenmoorica","FK Tavorgroveica","FK Uldenfellica","FK Varenbayica","FK Wexridgeica","FK Yarenhavenica","FK Zorinholmica","FK Alvenshoreica","FK Belorparkica","FK Corinmarkica"]],
["Suedia","SWE",74,56,["Rivenshore IF","Solenpark IF","Tavormark IF","Uldenlane IF","Varenford IF","Wexridge IF","Yarenbridge IF","Zorinmarch IF","Alvenview IF","Belorcrest IF","Corinvale IF","Dorinfield IF","Evarbourne IF","Falorhill IF","Gavorcourt IF","Helorpoint IF"]],
["Ungaria","HUN",75,55,["Wexhill SE","Yarencourt SE","Zorinpoint SE","Alvenholm SE","Belorcrest SE","Corinport SE","Dorinstone SE","Evarglen SE","Falorstead SE","Gavorvale SE","Helordale SE","Ilvengate SE"]],
["Ucraina","UKR",77,55,["FK Corinlandiv","FK Dorinreachiv","FK Evarfordiv","FK Falorwickiv","FK Gavormontiv","FK Helorwoodiv","FK Ilvenwateriv","FK Javorrockiv","FK Kavorburniv","FK Lavenmereiv","FK Morinbrookiv","FK Nelvenmooriv","FK Orengroveiv","FK Pavenfelliv","FK Ralonbayiv","FK Savorridgeiv"]],
["Slovenia","SVN",70,52,["FC Helorfella","FC Ilvenbaya","FC Javorridgea","FC Kavorhavena","FC Lavenholma","FC Morinshorea","FC Nelvenparka","FC Orenmarka","FC Pavenlanea","FC Ralonforda"]],
["Azerbaidjan","AZE",74,50,["FC Morinviewa","FC Nelvencresta","FC Orenvalea","FC Pavenfielda","FC Ralonbournea","FC Savorhilla","FC Tivencourta","FC Avenpointa","FC Brinholma","FC Cavorcresta","FC Dalenporta","FC Eldstonea"]],
["Bulgaria","BUL",75,50,["FK Savorsteadovo","FK Tivenvaleovo","FK Avendaleovo","FK Bringateovo","FK Cavorcliffovo","FK Dalenlandovo","FK Eldreachovo","FK Faronfordovo","FK Galenwickovo","FK Havenmontovo","FK Iverwoodovo","FK Jorinwaterovo","FK Kalenrockovo","FK Liorburnovo","FK Marinmereovo","FK Navorbrookovo"]],
["Slovacia","SVK",72,52,["FK Dalenburnec","FK Eldmereec","FK Faronbrookec","FK Galenmoorec","FK Havengroveec","FK Iverfellec","FK Jorinbayec","FK Kalenridgeec","FK Liorhavenec","FK Marinholmec","FK Navorshoreec","FK Orvenparkec"]],
["Kazahstan","KAZ",70,50,["FC Iverlanea","FC Jorinforda","FC Kalenridgea","FC Liorbridgea","FC Marinmarcha","FC Navorviewa","FC Orvencresta","FC Pelorvalea","FC Quarinfielda","FC Rivenbournea","FC Solenhilla","FC Tavorcourta","FC Uldenpointa","FC Varenholma"]],
["Republica Moldova","MDA",70,44,["FC Navorholmeni","FC Orvencresteni","FC Pelorporteni","FC Quarinstoneeni","FC Rivengleneni","FC Solensteadeni","FC Tavorvaleeni","FC Uldendaleeni"]],
["Armenia","ARM",66,48,["FC Solenwickan","FC Tavormontan","FC Uldenwoodan","FC Varenwateran","FC Wexrockan","FC Yarenburnan","FC Zorinmerean","FC Alvenbrookan","FC Belormooran","FC Coringrovean"]],
["Irlanda","IRL",66,50,["Yarenhaven Rovers","Zorinholm Rovers","Alvenshore Rovers","Belorpark Rovers","Corinmark Rovers","Dorinlane Rovers","Evarford Rovers","Falorridge Rovers","Gavorbridge Rovers","Helormarch Rovers"]],
["Bosnia și Herțegovina","BIH",68,50,["FC Dorinfielda","FC Evarbournea","FC Falorhilla","FC Gavorcourta","FC Helorpointa","FC Ilvenholma","FC Javorcresta","FC Kavorporta","FC Lavenstonea","FC Moringlena","FC Nelvensteada","FC Orenvale BIHa"]],
["Letonia","LAT",66,46,["FC Ilvengatea","FC Javorcliffa","FC Kavorlanda","FC Lavenreacha","FC Morinforda","FC Nelvenwicka","FC Orenmonta","FC Pavenwooda","FC Ralonwatera","FC Savorrocka"]],
["Finlanda","FIN",66,50,["Nelvenmoor IFK","Orengrove IFK","Pavenfell IFK","Ralonbay IFK","Savorridge IFK","Tivenhaven IFK","Avenholm IFK","Brinshore IFK","Cavorpark IFK","Dalenmark IFK","Eldlane IFK","Faronford IFK"]],
["Insulele Feroe","FRO",62,44,["FC Tivenbridgea","FC Avenmarcha","FC Brinviewa","FC Cavorcrest FROa","FC Dalenvalea","FC Eldfielda","FC Faronbournea","FC Galenhilla","FC Havencourta","FC Iverpointa"]],
["Kosovo","KOS",62,46,["FC Eldstone KOSa","FC Faronglena","FC Galensteada","FC Havenvalea","FC Iverdalea","FC Joringatea","FC Kalencliffa","FC Liorlanda","FC Marinreacha","FC Navorforda"]],
["Islanda","ISL",64,48,["Jorinwater FK","Kalenrock FK","Liorburn FK","Marinmere FK","Navorbrook FK","Orvenmoor FK","Pelorgrove FK","Quarinfell FK","Rivenbay FK","Solenridge FK","Tavorhaven FK","Uldenholm FK"]],
["Macedonia de Nord","MKD",63,46,["FC Orvenparka","FC Pelormarka","FC Quarinlanea","FC Rivenford MKDa","FC Solenridgea","FC Tavorbridgea","FC Uldenmarcha","FC Varenviewa","FC Wexcresta","FC Yarenvalea","FC Zorinfielda","FC Alvenbournea"]],
["Georgia","GEO",66,48,["FC Tavorcourti","FC Uldenpointi","FC Varenholmi","FC Wexcresti","FC Yarenporti","FC Zorinstonei","FC Alvengleni","FC Belorsteadi","FC Corinvalei","FC Dorindalei"]],
["Belarus","BLR",64,48,["FC Zorinreacha","FC Alvenforda","FC Belorwicka","FC Corinmonta","FC Dorinwooda","FC Evarwatera","FC Falorrocka","FC Gavorburna","FC Helormerea","FC Ilvenbrooka","FC Javormoora","FC Kavorgrovea","FC Lavenfella","FC Morinbaya","FC Nelvenridgea","FC Orenhavena"]],
["Lituania","LTU",64,46,["FC Evarbaya","FC Falorridgea","FC Gavorhavena","FC Helorholma","FC Ilvenshorea","FC Javorparka","FC Kavormarka","FC Lavenlanea","FC Morinford LTUa","FC Nelvenridge LTUa"]],
["Albania","ALB",63,46,["FC Javorcrest ALBa","FC Kavorvalea","FC Lavenfielda","FC Morinbournea","FC Nelvenhilla","FC Orencourta","FC Pavenpointa","FC Ralonholma","FC Savorcresta","FC Tivenporta"]],
["Malta","MLT",60,44,["FC Orenvale MLTa","FC Pavendalea","FC Ralongatea","FC Savorcliffa","FC Tivenlanda","FC Avenreacha","FC Brinforda","FC Cavorwicka","FC Dalenmonta","FC Eldwooda","FC Faronwatera","FC Galenrocka"]],
["Luxemburg","LUX",60,42,["FC Avenmerea","FC Brinbrooka","FC Cavormoora","FC Dalengrovea","FC Eldfella","FC Faronbaya","FC Galenridgea","FC Havenhavena","FC Iverholma","FC Jorinshorea","FC Kalenparka","FC Liormarka","FC Marinlanea","FC Navorford LUXa","FC Orvenridgea","FC Pelorbridgea"]],
["Muntenegru","MNE",60,44,["FC Faronforda","FC Galenridge MNEa","FC Havenbridgea","FC Ivermarcha","FC Jorinviewa","FC Kalencresta","FC Liorvale MNEa","FC Marinfielda","FC Navorbournea","FC Orvenhilla"]],
["Țara Galilor","WAL",60,40,["Kalencrest Town","Liorport Town","Marinstone Town","Navorglen Town","Orvenstead Town","Pelorvale Town","Quarindale Town","Rivengate Town","Solencliff Town","Tavorland Town","Uldenreach Town","Varenford Town"]],
["Estonia","EST",63,44,["FC Pelormonta","FC Quarinwooda","FC Rivenwatera","FC Solenrocka","FC Tavorburna","FC Uldenmerea","FC Varenbrooka","FC Wexmoora","FC Yarengrovea","FC Zorinfella"]],
["Irlanda de Nord","NIR",61,44,["FC Uldenholma","FC Varenshorea","FC Wexparka","FC Yarenmarka","FC Zorinlanea","FC Alvenford NIRa","FC Belorridgea","FC Corinbridgea","FC Dorinmarcha","FC Evarviewa","FC Falorcresta","FC Gavorvalea"]],
["Gibraltar","GIB",58,38,["FC Alvenbourne GIBa","FC Belorhilla","FC Corincourta","FC Dorinpointa","FC Evarholma","FC Falorcrest GIBa","FC Gavorporta","FC Helorstonea","FC Ilvenglena","FC Javorsteada"]],
["Andorra","AND",54,36,["FC Falorcliffa","FC Gavorlanda","FC Helorreacha","FC Ilvenforda","FC Javorwicka","FC Kavormonta","FC Lavenwooda","FC Morinwatera","FC Nelvenrocka","FC Orenburna"]],
["San Marino","SMR",50,34,["SS Kavorgrove","SS Lavenfell","SS Morinbay","SS Nelvenridge","SS Orenhaven","FC Pavenholma","FC Ralonshorea","FC Savorparka","FC Tivenmarka","FC Avenlanea","SS Brinford","FC Cavorridgea","FC Dalenbridgea","FC Eldmarcha","FC Faronviewa","FC Galencresta"]]
];
// Ordinea inițială în clasamentul coeficienților (aproximativ ca în realitate); România se intercalează după istoricul carierei.
const COEF_ORDER = ['ENG','ITA','ESP','GER','FRA','POR','NED','BEL','TUR','CZE','GRE','POL','DEN','NOR','SUI','AUT','ISR','SCO','CRO','CYP','SRB','SWE','HUN','UKR','ROU','SVN','AZE','BUL','SVK','KAZ','MDA','ARM','IRL','BIH','LAT','FIN','FRO','KOS','ISL','MKD','GEO','BLR','LTU','ALB','MLT','LUX','MNE','WAL','EST','NIR','GIB','AND','SMR'];
const COUNTRIES = LEAGUES.map(L => [L[0], L[1], 'X', L[4]]);   // compatibil cu restul codului: [țara, cod, -, cluburi]
// Nume de jucători: țările fără listă proprie folosesc lista unei țări apropiate.
const NAME_MAP = {SCO:'SCO', IRL:'ENG', NIR:'ENG', WAL:'ENG', GIB:'ENG', NOR:'NORD', SWE:'NORD', DEN:'NORD', FIN:'NORD', ISL:'NORD', FRO:'NORD', CZE:'CZE', SVK:'CZE',
  UKR:'UKR', BLR:'UKR', KAZ:'UKR', SVN:'CRO', BIH:'SRB', MNE:'SRB', MKD:'SRB', ALB:'ALB', KOS:'ALB', GEO:'GEO', ARM:'ARM', AZE:'TUR', ISR:'ISR', CYP:'GRE',
  BUL:'BUL', LAT:'BAL', LTU:'BAL', EST:'BAL', LUX:'FRA', AND:'ESP', SMR:'ITA', MLT:'ITA', SUI:'GER', MDA:'ROU', POL:'POL'};


// Cupa: cu 16 echipe începe din optimi; cu 20, 8 echipe din Liga 2 joacă întâi un tur preliminar.
const CUP_ST = {pre:'tur preliminar', r64:'treizecișidoimi', r32:'șaisprezecimi', r16:'optimi', qf:'sferturi', sf:'semifinale', f:'finala'};
const CUP_WINS = {pre:10000, r32:20000, r16:40000, qf:80000, sf:150000, f:500000}, CUP_RUNNER = 200000;   // prima pentru fiecare tur câștigat
const cupName = r => CUP_ST[state.cup.stages[r]];
