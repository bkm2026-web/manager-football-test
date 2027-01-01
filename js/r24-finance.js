/* Financial Core Basic. Integer EUR, one cash balance, sporting clock only. */
(function(root,factory){const api=factory(typeof module!=='undefined'&&module.exports?require('./r24-calendar.js'):root.MFWCalendar,typeof module!=='undefined'&&module.exports?require('./r24-club.js'):root.MFWClub);if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFWFinance=api;})(globalThis,function(B,H){
'use strict';
const ECON=H.globalEconomy;
const VERSION=1, PERIOD=30, SUPPORT=2000, OPERATIONS=1500;
const legacySupport=(s,cash)=>s.basicEdition?Math.max(1100,OPERATIONS-cash):s.balanceVersion===1?1500:SUPPORT;
// R24.11.3: ordinary periodic revenue remains, but no cash-dependent rescue top-up.
const support=s=>s.basicEdition?1100:legacySupport(s,0);
// Audit IV: a dated ruleset, never a cash-dependent bailout. Historical league size and
// tier are used for each due day, including dues settled at season rollover.
const yearOf=day=>Math.floor((day-1)/B.SEASON_DAYS)+1;
const policyActive=(s,day)=>s.finance?.economyStartDay!==undefined&&day>s.finance.economyStartDay;
const economyBoundary=s=>!!(s.basicEdition===1&&s.finance&&s.clubBasic&&s.finance.economyStartDay===undefined&&s.phase==='ready'&&!s.world?.current);
function enableEconomy(s){if(!economyBoundary(s))throw Error('financeBoundary');s.finance.economyStartDay=B.clock(s).day;}
// Same league terms and cash settlement for every persistent domestic club.
function leagueTerms(tier,clubs,upkeep=0,s){const factor=Math.max(0,4-tier),base=ECON.cost(OPERATIONS+100*factor,s);return {income:ECON.central(1400+25*Math.max(0,14-(clubs-1))+125*factor,s,tier),operating:base+upkeep,base,upkeep};}
function payObligation(cash,billed,arrears){const paid=Math.min(cash,billed+arrears);return {paid,balance:cash-paid,arrears:billed+arrears-paid};}
function commercialTerms(s,tier,clubs,day){const year=yearOf(day),start=(year-1)*B.SEASON_DAYS,end=year*B.SEASON_DAYS,first=Math.floor(start/PERIOD),n=Math.floor(end/PERIOD)-first,i=Math.floor(day/PERIOD)-first,base=H.commercialBaseline(s,tier),total=base.gate*(clubs-1);return {sponsor:base.sponsor,gate:Math.floor(total*i/n)-Math.floor(total*(i-1)/n)};}
// Read-only baseline projection, also used by domestic AI settlement. External
// clubs have no persistent cash journal; never invent their balance or debt.
function clubProjection(s,tier,clubs,day,payroll=0,upkeep=0){const core=leagueTerms(tier,clubs,upkeep,s),commercial=commercialTerms(s,tier,clubs,day),receipts=core.income+commercial.sponsor+commercial.gate;return {...core,...commercial,receipts,payroll,expenses:core.operating+payroll,net:receipts-core.operating-payroll};}
// DEV-07 · Contract deductions change fixed receipts. Credit is billed once
// with operating obligations; any unpaid part follows the existing arrears path.
function fundingAt(rows,source,d){
 return H.fundingDue(rows.find(q=>q.source===source&&q.first<=d&&d<=q.last),d);
}
function periodTerms(s){const funding=H.fundingSchedule(s),upkeep=H.upkeepSchedule(s),current=B.clock(s).season;return day=>{
 if(!policyActive(s,day))return {income:support(s),operating:OPERATIONS,base:OPERATIONS,upkeep:0};
 const year=yearOf(day),league=year<current?s.journey.history[year-1]:{tier:s.tier,clubs:s.teams.length};
 const terms=leagueTerms(league.tier,league.clubs,upkeep(day),s);
 const credit=fundingAt(funding,'credit',day),advance=fundingAt(funding,'sponsor',day);
 if(credit){terms.credit=credit;terms.operating+=credit;}
 if(advance)terms.advance=advance;
 return terms;
};}
const operatingDebt=(s,terms=periodTerms(s))=>s.finance.entries.reduce((debt,e)=>e.kind==='operations'?debt+terms(e.day).operating+e.amount:debt,0);
const integer=n=>Number.isSafeInteger(n), nonnegative=n=>integer(n)&&n>=0;
const fail=()=>{throw Error('financeState');};
const boundary=s=>!!s.basic&&!s.finance&&['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete');
const available=H.spendable;
const gate=(tier,competition)=>competition!=='league'?2000:600+200*Math.max(0,6-tier);
const prize=(r,s)=>{const amount=s?.basicEdition?500+200*(r.clubs-r.rank):1000+500*(r.clubs-r.rank);return ECON.central(amount,s,r.tier??s?.tier);};
function enable(s,cash){if(!boundary(s))throw Error('financeBoundary');if(!nonnegative(cash))fail();const day=B.clock(s).day;s.finance={version:VERSION,openingDay:day,openingCash:cash,balance:cash,throughDay:day,entries:[]};}
function post(f,id,day,kind,amount,policy){if(!integer(amount)||(!amount&&kind!=='operations')||!nonnegative(f.balance+amount))fail();f.entries.push({id,day,kind,amount,...(policy===2||policy===3?{policy}: {})});f.balance+=amount;}
// All changes are part of the same cloned career command. No write on query.
function advance(before,after,action,Q){if(!before.finance)return;const f=after.finance,day=B.clock(before).day,next=B.clock(after).day;
 if(day!==f.throughDay||next<day)fail();
 const clubMoney=H.finance(after);
 if(action.type==='scout-order'){const r=after.scoutingAdvanced?.assignments.at(-1);if(!r||r.cost>available(before))throw Error('budget');post(f,r.id,day,'scouting',-r.cost);}
 if(action.type==='club-invest'||action.type==='staff-contract'){
  const id=after.clubBasic.events.length,e=clubMoney.get('club-invest:'+id),q=clubMoney.get('funding:'+id);
  if(q){
   if(q.kind==='projectCredit'&&(before.squad?.arrears||operatingDebt(before)))throw Error('budget');
   post(f,q.id,q.day,q.kind,q.amount);
  }
  if(!e||-e.amount>f.balance)throw Error('budget');
  post(f,e.id,e.day,e.kind,e.amount);
 }
 if(action.type==='market-sign'||action.type==='recruit'){
   const offer=action.type==='market-sign'?after.market.transfers.at(-1):before.journey.offers.find(o=>o.player.id===action.id);
   if(!offer||!nonnegative(offer.cost)||offer.cost>available(before))throw Error('budget');
   post(f,'recruit:'+action.id,day,'recruitment',-offer.cost);
 }
 if(before.marketBasic&&after.marketBasic.deals.length>before.marketBasic.deals.length){const d=after.marketBasic.deals.at(-1);if(d.amount<0&&-d.amount>available(before))throw Error('budget');if(d.amount)post(f,'trade:'+d.id,day,({purchase:'transferPurchase',sale:'transferSale',loan:'loanFee'})[d.kind],d.amount);}
 if(B.clock(after).season===B.clock(before).season){
   if(after.round!==before.round||(after.world?.current?.rounds.length||0)!==(before.world?.current?.rounds.length||0)){
     const played=new Set(B.calendar(before).filter(x=>x.result).map(x=>x.id));
     for(const x of B.calendar(after))if(x.result&&!played.has(x.id)){if(x.result.home===after.clubId){const id='gate:'+x.id;post(f,id,x.day,'gate',clubMoney.get(id)?.amount??gate(after.tier,x.competition));const extra=clubMoney.get('services:'+x.id);if(extra)post(f,extra.id,extra.day,extra.kind,extra.amount);const attendance=clubMoney.get('club-attendance:'+x.id);if(attendance)post(f,attendance.id,attendance.day,attendance.kind,attendance.amount);}const bonus=clubMoney.get('club-win:'+x.id);if(bonus)post(f,bonus.id,bonus.day,bonus.kind,bonus.amount);}
   }
 }else{
   const r=after.journey.history.at(-1);post(f,'prize:'+r.season,day,'leaguePrize',prize(r,after));
 }
 // Absolute-day periodic dues, including time between seasons. No retroactive billing.
 if(Math.floor(next/PERIOD)>Math.floor(day/PERIOD)){
  const terms=periodTerms(after);let debt=operatingDebt(after,terms);
  for(let d=(Math.floor(day/PERIOD)+1)*PERIOD;d<=next;d+=PERIOD){
   const t=terms(d);post(f,'support:'+d,d,'support',t.income,policyActive(after,d)?3:after.basicEdition?2:undefined);
   const sponsor=clubMoney.get('club-sponsor:'+d);if(sponsor)post(f,sponsor.id,d,sponsor.kind,sponsor.amount);
   const settlement=payObligation(f.balance,t.operating,debt),paidOperations=settlement.paid;debt=settlement.arrears;
   post(f,'operations:'+d,d,'operations',-paidOperations);
   if(before.squad){const paid=Q.bill(before,after,d,f.balance,payObligation);if(paid)post(f,'wages:'+d,d,'wages',-paid);}
  }
 }
 f.throughDay=next;
}
function validate(s){if(s.finance===undefined)return;const f=s.finance,clock=B.clock(s);
 if(!s.basic||!f||f.version!==VERSION||!nonnegative(f.openingCash)||!integer(f.openingDay)||f.openingDay<1||f.openingDay>clock.day||f.throughDay!==clock.day||!nonnegative(f.balance)||!Array.isArray(f.entries)||s.market&&(s.market.budget!==0)||s.journey&&s.journey.budget!==0)fail();
 if(f.economyStartDay!==undefined&&(!s.basicEdition||!s.clubBasic||!integer(f.economyStartDay)||f.economyStartDay<Math.max(f.openingDay,s.clubBasic.openingDay)||f.economyStartDay>clock.day))fail();
 const terms=periodTerms(s);let balance=f.openingCash,last=f.openingDay,operatingArrears=0,revised=false;const seen=new Set(),periods=new Map();
 const records=s.squad?.payroll||[],payroll=new Map(records.filter(r=>r.paid>0).map(r=>[r.day,r.paid])),dues=new Map(records.map((r,i)=>[r.day,{...r,prior:i?records[i-1].arrears:0}]));
 const deals=new Map((s.marketBasic?.deals||[]).filter(d=>d.amount!==0).map(d=>['trade:'+d.id,d]));
 const clubMoney=H.finance(s);
 const scouting=new Map((s.scoutingAdvanced?.assignments||[]).map(r=>[r.id,r]));
 const currentFixtures=new Map(B.calendar(s).filter(x=>x.result?.home===s.clubId).map(x=>[x.id,x]));
 const signings=new Map([...(s.journey?.history||[]).flatMap(h=>h.transfers||[]),...(s.market?.transfers||[])].map(t=>[t.in.id,t.cost]));
 let fundedProject=null;
 for(const e of f.entries){
   if(fundedProject&&e?.id!==fundedProject)fail();
   fundedProject=null;
   if(!e||typeof e.id!=='string'||e.id.length>512||seen.has(e.id)||!integer(e.day)||e.day<last||e.day>f.throughDay||!integer(e.amount)||(!e.amount&&e.kind!=='operations')||(e.policy!==undefined&&(e.kind!=='support'||![2,3].includes(e.policy)||!s.basicEdition)))fail();seen.add(e.id);last=e.day;const expectedClub=clubMoney.get(e.id);if(expectedClub){if(e.day!==expectedClub.day||e.kind!==expectedClub.kind||e.amount!==expectedClub.amount)fail();clubMoney.delete(e.id);}if(['recruitment','transferPurchase','loanFee','clubInvestment'].includes(e.kind)&&-e.amount>Math.max(0,balance))fail();balance+=e.amount;if(!nonnegative(balance))fail();
   if(e.kind==='support'||e.kind==='operations'){
    if(e.day<=f.openingDay||e.day%PERIOD||e.id!==e.kind+':'+e.day)fail();
    const prior=periods.get(e.day)||0;
    if(e.kind==='support'){
     const active=policyActive(s,e.day);
     if(prior!==0||(active?e.policy!==3:e.policy===3||revised&&e.policy!==2))fail();
     revised=revised||e.policy===2||e.policy===3;
     if(e.amount!==(active?terms(e.day).income:revised?support(s):legacySupport(s,balance-e.amount)))fail();
    }else{
     if(prior!==1)fail();
     const cost=terms(e.day).operating,expected=revised?-Math.min(balance-e.amount,cost+operatingArrears):-OPERATIONS;
     if(e.amount!==expected)fail();operatingArrears+=cost+e.amount;
     if(!nonnegative(operatingArrears))fail();
     const r=dues.get(e.day);if(r&&r.paid!==Math.min(balance,r.billed+r.prior))fail();
    }
    periods.set(e.day,prior+1);
   }
   else if(e.kind==='wages'){if(e.id!=='wages:'+e.day||!seen.has('operations:'+e.day)||payroll.get(e.day)!==-e.amount)fail();payroll.delete(e.day);}
   else if(e.kind==='gate'){const match=/^gate:(\d+):(league:(\d+):(\d+)|cup:[a-zA-Z0-9-]+:\d+)$/.exec(e.id);if(!match||s.clubBasic&&e.day>=s.clubBasic.openingDay&&!expectedClub)fail();const season=Number(match[1]),international=match[2].startsWith('cup:');if(season!==Math.floor((e.day-1)/B.SEASON_DAYS)+1||!expectedClub&&e.amount!==gate(Number(match[3]),international?'international':'league'))fail();if(season===clock.season&&currentFixtures.get(e.id.slice(5))?.day!==e.day)fail();}

   else if(e.kind==='leaguePrize'){const match=/^prize:(\d+)$/.exec(e.id),r=match&&s.journey?.history[Number(match[1])-1];if(!r||Number(match[1])!==Math.floor((e.day-1)/B.SEASON_DAYS)+1||e.amount!==prize(r,s))fail();}
   else if(e.kind==='recruitment'){const id=e.id.slice(8);if(!e.id.startsWith('recruit:'+s.clubId+':')||e.amount>=0)fail();if(id.startsWith(s.clubId+':m')&&signings.get(id)!==-e.amount)fail();}
   else if(['transferPurchase','transferSale','loanFee'].includes(e.kind)){const d=deals.get(e.id);if(!d||d.amount!==e.amount||d.day!==e.day||e.kind!==({purchase:'transferPurchase',sale:'transferSale',loan:'loanFee'})[d.kind])fail();deals.delete(e.id);}
   else if(e.kind==='scouting'){const r=scouting.get(e.id);if(!r||e.day!==r.day||e.amount!==-r.cost)fail();scouting.delete(e.id);}
   else if(e.kind==='projectCredit'||e.kind==='sponsorAdvance'){
    if(!expectedClub)fail();
    fundedProject='club-invest:'+e.id.slice('funding:'.length);
   }
   else if(['clubInvestment','sponsorIncome','sponsorWin','sponsorAttendance','matchdayIncome'].includes(e.kind)){if(!expectedClub)fail();}
   else fail();
 }
 if(fundedProject||clubMoney.size||deals.size||payroll.size||scouting.size||balance!==f.balance||periods.size!==Math.floor(f.throughDay/PERIOD)-Math.floor(f.openingDay/PERIOD)||[...periods.values()].some(n=>n!==2))fail();
}
// ECON-13. Only the guaranteed league distribution backs recurring wages.
// FREE-01: authority comes from the execution path, never a saved preference.
function wageDecision(actor,room,delta){
 if(!['manager','staff','opponent'].includes(actor))throw Error('authority');
 const excess=Math.max(0,delta-room);
 return {actor,excess,status:!excess?'available':actor==='manager'?'risk':'blocked'};
}
function fairPlay(income,payroll){
 const cap=Math.floor(income*7/10);
 return {income,payroll,cap,room:Math.max(0,cap-payroll),
  status:payroll>cap?'over':payroll*10>=income*6?'warning':'ok'};
}
function view(s){if(!s.finance)return null;const f=s.finance,clock=B.clock(s),start=(clock.season-1)*B.SEASON_DAYS+1;let income=0,expense=0;for(const e of f.entries)if(e.day>=start){if(e.amount>0)income+=e.amount;else expense-=e.amount;}
 const due=(Math.floor(f.throughDay/PERIOD)+1)*PERIOD,contract=H.view(s)?.sponsor,terms=periodTerms(s),t=terms(due),operationsArrears=operatingDebt(s,terms),periodWages=s.squad?Object.values(s.squad.players).reduce((n,p)=>n+p.wage,0):0,periodExpense=t.operating+periodWages,sponsorIncome=contract&&yearOf(due)===contract.expiresSeason?contract.period-(t.advance||0):0;return {version:VERSION,...(t.credit?{creditDue:t.credit}:{}),...(t.advance?{sponsorDeduction:t.advance}:{}),balance:f.balance,available:available(s),reserve:periodExpense+(s.squad?.arrears||0)+operationsArrears,operationsArrears,openingCash:f.openingCash,seasonIncome:income,seasonExpense:expense,nextDueDay:due,nextDueSeason:Math.floor((due-1)/B.SEASON_DAYS)+1,nextDueSeasonDay:(due-1)%B.SEASON_DAYS+1,periodIncome:t.income+sponsorIncome,periodExpense,...(f.economyStartDay!==undefined?{economyStartDay:f.economyStartDay,centralIncome:t.income,...(s.worldEvolution&&s.globalEconomyVersion===1?{fairPlay:fairPlay(t.income,periodWages)}:{}),sponsorIncome,periodOperatingCost:t.operating,operatingBase:t.base,upkeep:t.upkeep,periodWages,periodNet:t.income+sponsorIncome-periodExpense}:{}),...(s.squad?{wageArrears:s.squad.arrears}:{}),recent:f.entries.slice(-8).reverse().map(e=>({...e}))};}
// ECON-11. One complete future season at today's demand and roster.
// This is a conservative planning scenario, never an entry in the ledger.
function nextSeason(s,tier,clubs,raises=0){
 if(!ECON.active(s)||!H.ruleOf3Boundary(s)||!s.squad)return null;
 const c=H.view(s),season=B.clock(s).season+1,start=(season-1)*B.SEASON_DAYS;
 const core=leagueTerms(tier,clubs,0,s),upkeep=H.upkeepSchedule(s);
 const payroll=Object.values(s.squad.players).reduce((n,p)=>n+p.wage,raises);
 const funding=H.fundingSchedule(s);
 let dues=0,maintenance=0,credit=0;
 for(let d=(Math.floor(start/PERIOD)+1)*PERIOD;d<=start+B.SEASON_DAYS;d+=PERIOD){
  dues++;
  maintenance+=upkeep(d)+H.pendingUpkeep(c,d,s);
  credit+=fundingAt(funding,'credit',d);
 }
 // No unbuilt capacity or services, cup gates, sales, awards or unsigned sponsors.
 const attendance=Math.min(c.capacity,c.supporters);
 const tickets=H.partnerGate(s,attendance,c.capacity,H.leagueTicket(s,tier),c.partnerRate,c.community).income;
 const gate=(clubs-1)*(tickets+(c.services?.level?c.services.perHome:0));
 const central=dues*core.income,operating=dues*core.base,wages=dues*payroll;
 const income=central+gate,cost=operating+maintenance+wages+credit;
 return {season,tier,clubs,dues,central,gate,operating,maintenance,...(credit?{credit}:{}),wages,raises,income,cost,net:income-cost};
}
// Keep the existing minimum cash runway. In a loss-making scenario cover
// the projected gap plus one period of liquidity (two before campus spending).
function planningReserve(plan,expense,periods,extra=0){
 const floor=periods*(expense+extra);
 if(!plan)return floor;
 const gap=Math.max(0,plan.dues*extra-plan.net);
 return Math.max(floor,gap+(periods-2)*(expense+extra));
}
// R25.10: fixed-input planning scenario, not a financial ledger or a prediction of results.
// Only the present season, confirmed league home fixtures and existing recurring terms.
function outlook(s,withPending=false){
 if(!s.finance||s.basicEdition!==1||!s.clubBasic)return null;
 const f=view(s),c=H.view(s),clock=B.clock(s),end=clock.season*B.SEASON_DAYS,terms=periodTerms(s);
 const days=[];let receipts=0,costs=0,home=0,dues=0,pendingCosts=0;
 const attendance=Math.min(c.capacity,c.supporters);
 const gateEstimate=c.ticketBase===undefined?ECON.commercial(2*attendance,s):H.partnerGate(s,attendance,c.capacity,c.ticketBase,c.partnerRate,c.community).income;
 const ticket=gateEstimate+(c.services?.level?c.services.perHome:0);
 for(const x of B.calendar(s))if(x.competition==='league'&&x.fixture?.home===s.clubId&&!x.result&&x.day>=clock.day&&x.day<=end){home++;receipts+=ticket;days.push({day:x.day,order:1,amount:ticket});}
 let arrears=f.operationsArrears+(f.wageArrears||0);
 for(let d=f.nextDueDay;d<=end;d+=PERIOD){const t=terms(d),extra=withPending&&policyActive(s,d)?H.pendingUpkeep(c,d,s):0,income=t.income+(c.sponsor&&c.sponsor.day<d?c.sponsor.period-(t.advance||0):0),cost=t.operating+extra+(f.periodWages??f.periodExpense-OPERATIONS)+arrears;pendingCosts+=extra;arrears=0;dues++;receipts+=income;costs+=cost;days.push({day:d,order:0,amount:income-cost});}
 // If there is no further due before rollover, existing arrears still count as an obligation.
 if(arrears){costs+=arrears;days.push({day:end,order:0,amount:-arrears});}
 days.sort((a,b)=>a.day-b.day||a.order-b.order);
 let cash=f.balance,low=cash,lowDay=clock.day;
 for(const e of days){cash+=e.amount;if(cash<low){low=cash;lowDay=e.day;}}
 return {throughDay:end,home,dues,receipts,costs,net:receipts-costs,closing:cash,low,lowDay,shortfall:Math.max(0,-low),...(withPending?{pendingCosts}: {})};
}
// The comparison uses the next due date with no speculative match income.
// The project only adds upkeep after acceptance, even if its deadline is earlier.
function projectOptions(s,v,p,f=view(s)){
 const rows=H.fundingSchedule(s),day=v.advanced.day,due=f.nextDueDay;
 const choices=ECON.active(s)&&v.ruleOf3?['budget','sponsor','credit']:['budget'];
 return choices.map(source=>{
  const q=H.fundingOffer(source,day,p.cost,v.sponsor,rows);
  const own=p.cost-(q?.amount||0),after=f.balance-own,first=H.fundingDue(q,due);
  const pending=H.pendingUpkeep(v,due,s)+(p.dueDay<due?p.upkeep:0);
  const balanceAtDue=after+f.periodIncome-first-f.reserve-pending;
  const reason=!v.canManage?'locked':p.state==='busy'?'busy':
   source==='credit'&&(f.operationsArrears||f.wageArrears)?'arrears':
   source==='sponsor'&&!v.sponsor?'unsigned':source!=='budget'&&!q?'unavailable':
   after<0?'short':null;
  return {source,terms:q,first,own,after,reason,balanceAtDue,due,wages:f.periodWages,
   upkeep:p.upkeep,shortfall:Math.max(0,-balanceAtDue)};
 });
}
return Object.freeze({VERSION,projectOptions,PERIOD,SUPPORT,OPERATIONS,wageDecision,fairPlay,leagueTerms,payObligation,commercialTerms,clubProjection,economyBoundary,enableEconomy,boundary,enable,advance,validate,view,outlook,nextSeason,planningReserve,available,gate,prize});
});
