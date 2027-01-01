// BAL-11. Derive a domestic title history from the same archives as BAL-10.
(function(root){
'use strict';
const R=typeof module!=='undefined'&&module.exports?require('./mfw-rivalries.js'):root.MFWRivalries;

function standings(entry){
  const places=new Map();
  for(const {tier,table} of entry.divisions){
    (table??[]).forEach(({id},i)=>places.set(id,{tier,rank:i+1}));
  }
  return places;
}

// A cup rivalry alone is not evidence that these clubs have contested D1.
// Never look at an event in the title season itself when deciding surprise status.
function category(place,champion,holder,season,pairs){
  if(!place)return 'unknown';
  if(place.tier===2)return 'promoted';
  if(place.tier!==1||place.rank>20)return 'unknown';
  if(place.rank===1)return 'defence';
  if(place.rank===2)return 'runnerUp';
  const pair=pairs.get(JSON.stringify([champion,holder].sort()));
  if(pair){
    const past=pair.seasons.filter(y=>y.season<season);
    if(past.some(y=>y.events.some(e=>e.kind==='league'))&&R.trace(past,season-1).level)return 'rival';
  }
  return place.rank<=10?'moderate':'major';
}

function history(state){
  const entries=new Map((state.competitionBasic?.seasons??[]).map(e=>[e.season,e]));
  const years=R.seasonsFrom(state);
  const {pairs}=R.collect(years);
  const rows=[],lastTitle=new Map();
  let previous=new Map();
  for(const {season,podium} of years){
    const holder=rows.at(-1);
    if(holder?.season!==season-1){
      previous.clear();
      lastTitle.clear();
    }
    const current=standings(entries.get(season));
    const {id,name,pts}=podium[0],prior=previous.get(id)??null;
    const type=category(prior,id,holder?.id,season,pairs);
    const streak=type==='defence'?holder.streak+1:1;
    const regained=streak===1?lastTitle.get(id)??null:null;
    const down=[],up=[];
    // Count observed moves only. Last-place finishes in the final archive
    // have no next division to check yet.
    for(const club of lastTitle.keys()){
      const from=previous.get(club),to=current.get(club);
      if(from?.tier===1&&to?.tier===2)down.push(club);
      if(from?.tier===2&&to?.tier===1)up.push(club);
    }
    if(holder?.season===season-1)holder.next=current.get(holder.id)??null;
    rows.push({season,id,name,pts,prior,type,streak,regained,down,up,next:null});
    lastTitle.set(id,season);
    previous=current;
  }
  return rows;
}

function summary(rows){
  const count=fn=>rows.filter(fn).length;
  return {seasons:rows.length,known:count(r=>r.type!=='unknown'),
    moderate:count(r=>r.type==='moderate'),major:count(r=>r.type==='major'),
    promoted:count(r=>r.type==='promoted'),rivals:count(r=>r.type==='rival'),
    defended:count(r=>r.type==='defence'),regained:count(r=>r.regained!=null),
    dynasties:count(r=>r.streak===3),longest:rows.reduce((n,r)=>Math.max(n,r.streak),0),
    observed:count(r=>r.next),offPodium:count(r=>r.next&&(r.next.tier>1||r.next.rank>3)),
    bottom:count(r=>r.next?.tier===1&&r.next.rank>=11),
    down:rows.reduce((n,r)=>n+r.down.length,0),up:rows.reduce((n,r)=>n+r.up.length,0)};
}
const api={history,summary};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.MFWChampions=api;
})(globalThis);
