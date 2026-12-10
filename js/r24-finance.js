/* Financial Core Basic. Integer EUR, one cash balance, sporting clock only. */
(function(root,factory){const api=factory(typeof module!=='undefined'&&module.exports?require('./r24-calendar.js'):root.MFWCalendar,typeof module!=='undefined'&&module.exports?require('./r24-club.js'):root.MFWClub);if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFWFinance=api;})(globalThis,function(B,H){
'use strict';
const VERSION=1, PERIOD=30, SUPPORT=2000, OPERATIONS=1500;
const legacySupport=(s,cash)=>s.basicEdition?Math.max(1100,OPERATIONS-cash):s.balanceVersion===1?1500:SUPPORT;
// R24.11.3: ordinary periodic revenue remains, but no cash-dependent rescue top-up.
const support=s=>s.basicEdition?1100:legacySupport(s,0);
const operatingDebt=f=>f.entries.reduce((debt,e)=>e.kind==='operations'?debt+OPERATIONS+e.amount:debt,0);
const integer=n=>Number.isSafeInteger(n), nonnegative=n=>integer(n)&&n>=0;
const fail=()=>{throw Error('financeState');};
const boundary=s=>!!s.basic&&!s.finance&&['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete');
const available=H.spendable;
const gate=(tier,competition)=>competition!=='league'?2000:600+200*Math.max(0,6-tier);
const prize=(r,s)=>s?.basicEdition?500+200*(r.clubs-r.rank):1000+500*(r.clubs-r.rank);
function enable(s,cash){if(!boundary(s))throw Error('financeBoundary');if(!nonnegative(cash))fail();const day=B.clock(s).day;s.finance={version:VERSION,openingDay:day,openingCash:cash,balance:cash,throughDay:day,entries:[]};}
function post(f,id,day,kind,amount,policy){if(!integer(amount)||(!amount&&kind!=='operations')||!nonnegative(f.balance+amount))fail();f.entries.push({id,day,kind,amount,...(policy===2?{policy}: {})});f.balance+=amount;}
// All changes are part of the same cloned career command. No write on query.
function advance(before,after,action,Q){if(!before.finance)return;const f=after.finance,day=B.clock(before).day,next=B.clock(after).day;
 if(day!==f.throughDay||next<day)fail();
 const clubMoney=H.finance(after);
 if(action.type==='club-invest'){const e=clubMoney.get('club-invest:'+after.clubBasic.events.length);if(!e||-e.amount>available(before))throw Error('budget');post(f,e.id,e.day,e.kind,e.amount);}
 if(action.type==='market-sign'||action.type==='recruit'){
   const offer=action.type==='market-sign'?after.market.transfers.at(-1):before.journey.offers.find(o=>o.player.id===action.id);
   if(!offer||!nonnegative(offer.cost)||offer.cost>available(before))throw Error('budget');
   post(f,'recruit:'+action.id,day,'recruitment',-offer.cost);
 }
 if(before.marketBasic&&after.marketBasic.deals.length>before.marketBasic.deals.length){const d=after.marketBasic.deals.at(-1);if(d.amount<0&&-d.amount>available(before))throw Error('budget');if(d.amount)post(f,'trade:'+d.id,day,({purchase:'transferPurchase',sale:'transferSale',loan:'loanFee'})[d.kind],d.amount);}
 if(B.clock(after).season===B.clock(before).season){
   if(after.round!==before.round||(after.world?.current?.rounds.length||0)!==(before.world?.current?.rounds.length||0)){
     const played=new Set(B.calendar(before).filter(x=>x.result).map(x=>x.id));
     for(const x of B.calendar(after))if(x.result&&!played.has(x.id)){if(x.result.home===after.clubId){const id='gate:'+x.id;post(f,id,x.day,'gate',clubMoney.get(id)?.amount??gate(after.tier,x.competition));}const bonus=clubMoney.get('club-win:'+x.id);if(bonus)post(f,bonus.id,bonus.day,bonus.kind,bonus.amount);}
   }
 }else{
   const r=after.journey.history.at(-1);post(f,'prize:'+r.season,day,'leaguePrize',prize(r,after));
 }
 // Absolute-day periodic dues, including time between seasons. No retroactive billing.
 if(Math.floor(next/PERIOD)>Math.floor(day/PERIOD)){
  let debt=operatingDebt(f);
  for(let d=(Math.floor(day/PERIOD)+1)*PERIOD;d<=next;d+=PERIOD){
   post(f,'support:'+d,d,'support',support(after),after.basicEdition?2:undefined);
   const sponsor=clubMoney.get('club-sponsor:'+d);if(sponsor)post(f,sponsor.id,d,sponsor.kind,sponsor.amount);
   const paidOperations=Math.min(f.balance,OPERATIONS+debt);debt+=OPERATIONS-paidOperations;
   post(f,'operations:'+d,d,'operations',-paidOperations);
   if(before.squad){const paid=Q.bill(before,after,d,f.balance);if(paid)post(f,'wages:'+d,d,'wages',-paid);}
  }
 }
 f.throughDay=next;
}
function validate(s){if(s.finance===undefined)return;const f=s.finance,clock=B.clock(s);
 if(!s.basic||!f||f.version!==VERSION||!nonnegative(f.openingCash)||!integer(f.openingDay)||f.openingDay<1||f.openingDay>clock.day||f.throughDay!==clock.day||!nonnegative(f.balance)||!Array.isArray(f.entries)||s.market&&(s.market.budget!==0)||s.journey&&s.journey.budget!==0)fail();
 let balance=f.openingCash,last=f.openingDay,operatingArrears=0,revised=false;const seen=new Set(),periods=new Map();
 const records=s.squad?.payroll||[],payroll=new Map(records.filter(r=>r.paid>0).map(r=>[r.day,r.paid])),dues=new Map(records.map((r,i)=>[r.day,{...r,prior:i?records[i-1].arrears:0}]));
 const deals=new Map((s.marketBasic?.deals||[]).filter(d=>d.amount!==0).map(d=>['trade:'+d.id,d]));
 const clubMoney=H.finance(s);
 const currentFixtures=new Map(B.calendar(s).filter(x=>x.result?.home===s.clubId).map(x=>[x.id,x]));
 const signings=new Map([...(s.journey?.history||[]).flatMap(h=>h.transfers||[]),...(s.market?.transfers||[])].map(t=>[t.in.id,t.cost]));
 for(const e of f.entries){if(!e||typeof e.id!=='string'||e.id.length>512||seen.has(e.id)||!integer(e.day)||e.day<last||e.day>f.throughDay||!integer(e.amount)||(!e.amount&&e.kind!=='operations')||(e.policy!==undefined&&(e.kind!=='support'||e.policy!==2||!s.basicEdition)))fail();seen.add(e.id);last=e.day;const expectedClub=clubMoney.get(e.id);if(expectedClub){if(e.day!==expectedClub.day||e.kind!==expectedClub.kind||e.amount!==expectedClub.amount)fail();clubMoney.delete(e.id);}if(['recruitment','transferPurchase','loanFee','clubInvestment'].includes(e.kind)&&-e.amount>Math.max(0,balance))fail();balance+=e.amount;if(!nonnegative(balance))fail();
   if(e.kind==='support'||e.kind==='operations'){
    if(e.day<=f.openingDay||e.day%PERIOD||e.id!==e.kind+':'+e.day)fail();
    const prior=periods.get(e.day)||0;
    if(e.kind==='support'){
     if(prior!==0||revised&&e.policy!==2)fail();
     revised=revised||e.policy===2;
     if(e.amount!==(revised?support(s):legacySupport(s,balance-e.amount)))fail();
    }else{
     if(prior!==1)fail();
     const expected=revised?-Math.min(balance-e.amount,OPERATIONS+operatingArrears):-OPERATIONS;
     if(e.amount!==expected)fail();operatingArrears+=OPERATIONS+e.amount;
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
   else if(['clubInvestment','sponsorIncome','sponsorWin'].includes(e.kind)){if(!expectedClub)fail();}
   else fail();
 }
 if(clubMoney.size||deals.size||payroll.size||balance!==f.balance||periods.size!==Math.floor(f.throughDay/PERIOD)-Math.floor(f.openingDay/PERIOD)||[...periods.values()].some(n=>n!==2))fail();
}
function view(s){if(!s.finance)return null;const f=s.finance,clock=B.clock(s),start=(clock.season-1)*B.SEASON_DAYS+1;let income=0,expense=0;for(const e of f.entries)if(e.day>=start){if(e.amount>0)income+=e.amount;else expense-=e.amount;}
 const due=(Math.floor(f.throughDay/PERIOD)+1)*PERIOD,contract=H.view(s)?.sponsor,operationsArrears=operatingDebt(f),periodExpense=OPERATIONS+(s.squad?Object.values(s.squad.players).reduce((n,p)=>n+p.wage,0):0);return {version:VERSION,balance:f.balance,available:available(s),reserve:periodExpense+(s.squad?.arrears||0)+operationsArrears,operationsArrears,openingCash:f.openingCash,seasonIncome:income,seasonExpense:expense,nextDueDay:due,nextDueSeason:Math.floor((due-1)/B.SEASON_DAYS)+1,nextDueSeasonDay:(due-1)%B.SEASON_DAYS+1,periodIncome:support(s)+(contract&&Math.floor((due-1)/B.SEASON_DAYS)+1===contract.expiresSeason?contract.period:0),periodExpense,...(s.squad?{wageArrears:s.squad.arrears}:{}),recent:f.entries.slice(-8).reverse().map(e=>({...e}))};}
return Object.freeze({VERSION,PERIOD,SUPPORT,OPERATIONS,boundary,enable,advance,validate,view,available,gate,prize});
});
