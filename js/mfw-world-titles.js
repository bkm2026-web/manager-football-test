// BAL-14. Read completed brackets from either the manager or background archive.
(function(root){
'use strict';
const C=typeof module!=='undefined'&&module.exports?require('./r23-career.js'):root.MFR23Career;
const regions=Object.keys(C.globalQuotas);

function history({world}){
  const cups=new Map(),events=new Map();
  for(const list of [world?.continentalRecords,world?.globalRecords,world?.history]){
    for(const c of list??[]){
      if(!['elite','regional','club-world','intercontinental'].includes(c.kind))continue;
      const final=c.rounds?.at(-1)?.[0];
      if(!final?.winner||!c.entrants?.length||c.rounds.at(-1).length!==1)continue;
      const winner=c.entrants.find(t=>t.id===final.winner);
      if(!winner?.country)continue;
      if(c.kind==='elite'||c.kind==='regional'){
        cups.set(c.season+':'+C.competitionRegion(winner.country),winner);
      }else if(c.rounds.length===(c.kind==='club-world'?7:3)){
        events.set(c.season+':'+c.kind,c);
      }
    }
  }
  return [...events.values()].sort((a,b)=>b.season-a.season).map(c=>{
    const {season,kind,rounds}=c,first=kind==='club-world'?season-3:season;
    const final=rounds.at(-1)[0];
    const entrants=c.entrants.map(({id,name,country})=>{
      const region=C.competitionRegion(country);
      // 0 groups, 1 round of 16, 2 quarter-final, 3 semi-final, 4 final, 5 winner.
      let stage=final.winner===id?5:0;
      for(let i=1;i<=4&&!stage;i++){
        if(rounds.at(-i)?.some(m=>m.home===id||m.away===id))stage=5-i;
      }
      return {id,name,country,region,stage,champion:null};
    });
    const byRegion=regions.map(region=>{
      const winners=new Map();
      let complete=true;
      for(let year=first;year<=season;year++){
        const team=cups.get(year+':'+region);
        if(!team){complete=false;continue;}
        winners.set(team.id,team);
      }
      const teams=entrants.filter(t=>t.region===region);
      if(complete)for(const t of teams)t.champion=winners.has(t.id);
      const missed=complete?[...winners.values()].filter(w=>!teams.some(t=>t.id===w.id)):null;
      return {region,teams,missed};
    });
    return {season,kind,first,final,entrants,byRegion};
  });
}

function summary(editions){
  return regions.map(region=>{
    const groups=editions.map(e=>e.byRegion.find(g=>g.region===region));
    const teams=groups.flatMap(g=>g.teams);
    const champions=teams.filter(t=>t.champion);
    return {region,entries:teams.length,titles:teams.filter(t=>t.stage===5).length,
      finals:teams.filter(t=>t.stage>=4).length,qualified:champions.length,
      championTitles:champions.filter(t=>t.stage===5).length,
      missed:groups.every(g=>g.missed!==null)?groups.reduce((n,g)=>n+g.missed.length,0):null};
  });
}

const api=Object.freeze({history,summary});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWWorldTitles=api;
})(globalThis);
