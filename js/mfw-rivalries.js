// BAL-10. A read-only view over completed seasons. No career fields or match modifiers.
(function(root){
'use strict';
const kinds=new Set(['national','national-super','elite','federation','horizon','regional','super','world','intercontinental','club-world']);
const international=kind=>kind!=='national'&&kind!=='national-super';
const pairKey=(a,b)=>JSON.stringify([a,b].sort());

function seasonsFrom(s){
  const years=new Map();
  for(const entry of s.competitionBasic?.seasons??[]){
    const table=entry.divisions?.find(d=>d.tier===1)?.table;
    if(table?.length>=3)years.set(entry.season,{season:entry.season,podium:table.slice(0,3),cups:[]});
  }
  for(const field of ['history','continentalRecords','globalRecords']){
    for(const cup of s.world?.[field]??[])years.get(cup.season)?.cups.push(cup);
  }
  return [...years.values()].sort((a,b)=>a.season-b.season);
}

// For a single-club view skip unrelated fixtures before allocating histories.
function collect(years,club){
  const pairs=new Map(),names=new Map();
  const wanted=(a,b)=>!club||a===club||b===club;
  function add(season,a,b,event){
    if(!a||!b||a===b||!wanted(a,b))return;
    const key=pairKey(a,b);
    let pair=pairs.get(key);
    if(!pair){
      pair={ids:[a,b].sort(),seasons:[]};
      pairs.set(key,pair);
    }
    const last=pair.seasons.at(-1);
    if(!last||last.season!==season)pair.seasons.push({season,events:[]});
    pair.seasons.at(-1).events.push(event);
  }
  for(const {season,podium,cups} of years){
    for(let i=0;i<3;i++){
      const a=podium[i];
      names.set(a.id,a.name);
      for(let j=i+1;j<3;j++){
        const b=podium[j];
        add(season,a.id,b.id,{kind:'league',a:a.id,b:b.id,first:i+1,second:j+1,
          points:[a.pts,b.pts],close:podium[0].pts-b.pts<=6});
      }
    }
    const seen=new Set();
    for(const c of cups){
      if(!kinds.has(c.kind)||!c.rounds?.length)continue;
      if(club&&!c.entrants?.some(t=>t.id===club))continue;
      for(const t of c.entrants??[])names.set(t.id,t.name);
      c.rounds.forEach((matches,i)=>{
        // As in cupResult, the first three Club World Cup rounds are groups.
        if(c.kind==='club-world'&&i<3)return;
        for(const m of matches){
          if(!wanted(m.home,m.away)||![m.home,m.away].includes(m.winner))continue;
          const key=c.kind+'|'+i+'|'+pairKey(m.home,m.away);
          if(seen.has(key))continue;
          seen.add(key);
          add(season,m.home,m.away,{kind:c.kind,a:m.home,b:m.away,score:[m.h,m.a],pen:m.pen,
            winner:m.winner,final:i===c.rounds.length-1,external:international(c.kind)});
        }
      });
    }
  }
  return {pairs,names};
}

// One qualifying season per pair, even when a podium and several cups overlap.
// A final can revive a previously established rivalry after a gap.
function trace(seasons,until){
  let last=0,streak=0,peak=0,formed=null,revivals=0,level=0;
  const milestones=[];
  for(const {season,events} of seasons){
    const gap=season-last;
    if(!events.length||gap<1||season>until)throw Error('Invalid rivalry timeline');
    streak=gap===1?streak+1:1;
    const revival=!!formed&&gap>1&&events.some(e=>e.final);
    const next=streak>=5?3:streak>=3?2:streak>=2||revival?1:0;
    if(next&&(!level||gap>1)){
      milestones.push({season,type:formed?'return':'start'});
      if(formed)revivals++;
      else formed=season;
    }else if(next>level)milestones.push({season,type:next===3?'historic':'strong'});
    level=next;
    last=season;
    peak=Math.max(peak,streak);
  }
  const pause=until-last;
  return {formed,last,peak,revivals,milestones,level:pause?0:level,
    status:!formed?'pending':pause>=2?'dormant':pause===1?'quiet':level?'active':'rebuilding'};
}

function forClub(state,id){
  const years=seasonsFrom(state),until=years.at(-1)?.season??0;
  const {pairs,names}=collect(years,id);
  const rivals=[];
  for(const pair of pairs.values()){
    const other=pair.ids.find(k=>k!==id),history=trace(pair.seasons,until);
    if(history.formed)rivals.push({...history,other,name:names.get(other)||other,seasons:pair.seasons});
  }
  rivals.sort((a,b)=>b.level-a.level||b.last-a.last||b.peak-a.peak||a.other.localeCompare(b.other));
  return {until,rivals};
}

const api={seasonsFrom,collect,trace,forClub};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWRivalries=api;
})(globalThis);
