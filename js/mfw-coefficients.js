// BAL-15. An archive-only country ranking. Never used to allocate berths.
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const C=node?require('./r23-career.js'):root.MFR23Career;
const catalog=node?require('./r23-catalog.js'):root.MFR23Catalog;
const kinds=['elite','federation','horizon','regional'];

function score(cup){
  const teams=new Map(cup.entrants.map(({id,name,country})=>[id,{id,name,country,results:0,bonus:0}]));
  for(const [i,round] of cup.rounds.entries()){
    const lastFour=i>=cup.rounds.length-4;
    for(const m of round){
      const h=teams.get(m.home),a=teams.get(m.away);
      if(!h||!a)return null;
      h.results+=m.h===m.a?1:m.h>m.a?2:0;
      a.results+=m.h===m.a?1:m.a>m.h?2:0;
      if(lastFour){h.bonus++;a.bonus++;}
    }
  }
  const final=cup.rounds.at(-1);
  if(final?.length!==1||!teams.has(final[0].winner))return null;
  teams.get(final[0].winner).bonus+=2;
  return [...teams.values()];
}

// Store integer tenths throughout, including the tie-break by most recent season.
function compare(a,b){
  if(a.total!==b.total)return b.total-a.total;
  for(let i=1;i<=5;i++){
    const diff=(b.window.at(-i)??0)-(a.window.at(-i)??0);
    if(diff)return diff;
  }
  return a.code.localeCompare(b.code);
}
function history(s){
  const regions=new Map(),index=new Map(),cups=new Map();
  for(const {code} of catalog.forCareer(s)){
    const region=C.competitionRegion(code);
    if(!regions.has(region))regions.set(region,[]);
    const country={region,code,slots:C.qualificationSlots(code,true,s).reduce((n,k)=>n+k.to-k.from+1,0)};
    regions.get(region).push(country);index.set(code,country);
  }
  for(const records of [s.world?.continentalRecords,s.world?.history]){
    for(const c of records??[]){
      if(!kinds.includes(c.kind)||c.season>=(s.journey?.season??1)||!c.entrants?.length||!c.rounds?.length)continue;
      const region=index.get(c.entrants[0].country)?.region;
      if(!region)continue;
      const key=c.season+':'+region;
      if(!cups.has(key))cups.set(key,{region,season:c.season,events:new Map()});
      cups.get(key).events.set(c.kind,c);
    }
  }
  const rows=[],prior=new Map();
  for(const {region,season,events} of [...cups.values()].sort((a,b)=>a.season-b.season)){
    const required=region==='EU'?kinds.slice(0,3):['regional'];
    if(!required.every(k=>events.has(k)))continue;
    const teams=required.flatMap(k=>score(events.get(k))??[]);
    const byCountry=new Map();
    for(const t of teams){
      if(!byCountry.has(t.country))byCountry.set(t.country,[]);
      byCountry.get(t.country).push(t);
    }
    const countries=regions.get(region);
    if(!countries.every(c=>byCountry.get(c.code)?.length===c.slots)||new Set(teams.map(t=>t.id)).size!==teams.length)continue;
    const table=countries.map(c=>{
      const clubs=byCountry.get(c.code);
      const points=clubs.reduce((n,t)=>n+t.results+t.bonus,0);
      const previous=prior.get(c.code);
      const last=previous?.season===season-1?previous:null;
      const window=[...(last?.window??[]).slice(-4),Math.round(10*points/clubs.length)];
      return {...c,season,clubs,points,window,total:window.reduce((n,v)=>n+v,0),previousRank:last?.rank??null};
    }).sort(compare);
    table.forEach((row,i)=>{row.rank=i+1;prior.set(row.code,row);rows.push(row);});
  }
  return rows;
}

// Same D1 cohort before and after the season. The user has no AI appeal.
function appeal(s,code,season){
  if(s.worldEvolution?.clubAppealVersion!==1)return null;
  const year=s.competitionBasic?.seasons?.find(y=>y.season===season);
  const ids=code===s.country?year?.divisions?.find(d=>d.tier===1)?.table.map(t=>t.id):year?.foreign?.[code]?.map(t=>t[0]);
  const clubs=ids?.filter(id=>id!==C.USER);
  if(!clubs?.length)return null;
  const mean=y=>clubs.reduce((n,id)=>n+C.clubAppeal(s,id,y)*100,0)/clubs.length;
  return {count:clubs.length,before:mean(season),after:mean(season+1)};
}
const api=Object.freeze({score,history,appeal});
if(node)module.exports=api;
else root.MFWCoefficients=api;
})(globalThis);
