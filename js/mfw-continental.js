// BAL-13. Only the manager's four main continental knockout competitions.
// The Super Cup and world tournaments have their own calendar.
(function(root){
'use strict';
const B=typeof module!=='undefined'&&module.exports?require('./r24-calendar.js'):root.MFWCalendar;
const continental=kind=>['elite','federation','horizon','regional'].includes(kind);
const points=({gf,ga})=>gf===ga?1:gf>ga?3:0;

// One league result per window, even when two cup rounds fit in the gap.
function windows(league,cups){
  return league.map((game,i)=>{
    const previous=league[i-1];
    const between=cups.filter(c=>c.day>(previous?.day??-Infinity)&&c.day<game.day&&game.day-c.day<=7);
    return {game,previous,after:between.some(c=>continental(c.kind)),other:between.some(c=>!continental(c.kind))};
  });
}

function receipts(entries,season,kind){
  if(!Array.isArray(entries))return null;
  let gate=0,extras=0;
  for(const {id,amount} of entries){
    const [type,y,competition,k]=id.split(':');
    if(+y!==season||competition!=='cup'||k!==kind)continue;
    if(type==='gate')gate+=amount;
    if(['services','club-attendance','club-win'].includes(type))extras+=amount;
  }
  return {gate,extras,total:gate+extras};
}

function history(s){
  const id=s.clubId;
  const years=new Map((s.journey?.history??[]).map(y=>[y.season,y]));
  const rows=[];
  for(const {season,kind,rounds,players,entrants,winner} of s.world?.history??[]){
    if(!continental(kind))continue;
    const names=new Map((entrants??[]).map(t=>[t.id,t.name]));
    const games=[];
    for(const [i,round] of rounds.entries()){
      const m=round.find(x=>x.home===id||x.away===id);
      if(!m)continue;
      const home=m.home===id,opponent=home?m.away:m.home;
      games.push({kind,home,opponent:names.get(opponent)??opponent,gf:home?m.h:m.a,ga:home?m.a:m.h,
        pen:m.pen?[home?m.pen.h:m.pen.a,home?m.pen.a:m.pen.h]:null,
        day:B.continentalInterleaveActive(s,season)?B.cupDate(s,kind,i,0,season):null});
    }
    if(!games.length)continue;
    const year=years.get(season);
    let form=null;
    if(year?.directScores?.length&&year.clubs&&B.continentalInterleaveActive(s,season)){
      const league=year.directScores.filter(([,a,b])=>a===id||b===id)
        .map(([round,a,b,h,v])=>({round,day:B.leagueDate(s,round-1,season),gf:a===id?h:v,ga:a===id?v:h}))
        .sort((a,b)=>a.round-b.round);
      const next=windows(league,games).filter(w=>w.after).map(w=>w.game);
      if(next.length)form={games:next.length,points:next.reduce((n,g)=>n+points(g),0)};
    }
    const used=players?.filter(p=>p.minutes>0).sort((a,b)=>b.minutes-a.minutes);
    rows.push({season,kind,games,won:winner===id,form,used:used?.length?used:null,
      revenue:receipts(s.finance?.entries,season,kind)});
  }
  return rows.reverse();
}

const api=Object.freeze({continental,points,windows,receipts,history});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWContinental=api;
})(globalThis);
