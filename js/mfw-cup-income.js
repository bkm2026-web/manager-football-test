// BAL-16. Read the one club ledger. Never post income or change financing.
(function(root){
'use strict';
const B=typeof module!=='undefined'&&module.exports?require('./r24-calendar.js'):root.MFWCalendar;
const kinds=['elite','federation','horizon','regional','super','intercontinental','club-world','world'];
const matchId=/^(\d+):cup:([a-z-]+):\d+$/;
const sources=new Map([['gate','tickets'],['services','services'],['club-win','bonuses'],['club-attendance','bonuses']]);
const yearOf=day=>Math.ceil(day/B.SEASON_DAYS);

function breakdown(entries){
  const years=new Map(),funding=new Map();
  function annual(season){
    if(!years.has(season))years.set(season,{season,tickets:0,services:0,bonuses:0,leaguePrize:0,
      cost:0,loan:0,advance:0,byCup:{}});
    return years.get(season);
  }
  for(const entry of entries){
    const {id,amount,day,kind}=entry;
    if(kind==='projectCredit'||kind==='sponsorAdvance'){
      funding.set(id.replace(/^funding:/,'club-invest:'),entry);
    }else if(kind==='clubInvestment'){
      const row=annual(yearOf(day)),money=funding.get(id);
      row.cost-=amount;
      if(money?.day===day)row[money.kind==='projectCredit'?'loan':'advance']+=money.amount;
    }else if(kind==='leaguePrize'){
      annual(yearOf(day)).leaguePrize+=amount;
    }else{
      const split=id.indexOf(':'),source=sources.get(id.slice(0,split));
      if(!source)continue;
      const match=matchId.exec(id.slice(split+1));
      if(!match||!kinds.includes(match[2]))continue;
      const row=annual(Number(match[1])),cup=match[2];
      row[source]+=amount;
      row.byCup[cup]=(row.byCup[cup]??0)+amount;
    }
  }
  return years;
}

function totals(rows){
  const result={tickets:0,services:0,bonuses:0,leaguePrize:0,cost:0,loan:0,advance:0};
  for(const row of rows)for(const k of Object.keys(result))result[k]+=row[k];
  result.income=result.tickets+result.services+result.bonuses;
  result.own=result.cost-result.loan-result.advance;
  return result;
}

function history(s){
  if(!s.finance?.entries)return null;
  const years=breakdown(s.finance.entries);
  // Preserve away-only campaigns even when the ledger has no matching credits.
  for(const event of s.clubBasic?.events??[]){
    if(event.kind!=='match'||event.competition!=='international')continue;
    const match=matchId.exec(event.id);
    if(!match||!kinds.includes(match[2]))continue;
    const season=Number(match[1]);
    if(!years.has(season))years.set(season,{...totals([]),season,byCup:{}});
    years.get(season).byCup[match[2]]??=0;
  }
  return [...years.values()].filter(r=>r.cost||Object.keys(r.byCup).length).sort((a,b)=>b.season-a.season);
}
const api=Object.freeze({kinds:Object.freeze(kinds),breakdown,totals,history});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWCupIncome=api;
})(globalThis);
