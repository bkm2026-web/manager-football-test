/* WLIVE-12B.4A: admission and chronological round scheduler.
   Staged: not wired into the live career or save policy. One existing calendar and match engine. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFWInterleavedAdmission=api;})(globalThis,function(){
'use strict';
const kinds=['elite','federation','horizon','regional'];
const fail=code=>{throw Error(code);};
const ordered=(a,b)=>a.day-b.day||a.key.localeCompare(b.key)||a.round-b.round;
const int=n=>Number.isSafeInteger(n);
function planSeason(s,C,B,Catalog){
 if(s?.inauguralWorldVersion!==1||!Array.isArray(s.schedule)||!Array.isArray(Catalog?.countries))fail('interleavePolicy');
 const year=C.seasonNumber(s),rounds=s.schedule.length,offset=(year-1)*B.SEASON_DAYS;
 const calendar=B.interleavedSeasonPlan(year,rounds,B.worldEdition(s,year));
 const pools=new Map(),ids=new Set(),associations=new Set();
 // Do not infer a missing association's entrants from its neighbours or current table.
 // Season one uses the canonical initial rating; subsequent editions use the archived
 // prior season's league and national cup allocation, including lower-tier cup winners.
 for(const country of Catalog.countries){
  const code=country.code;
  if(associations.has(code))fail('interleaveAssociation');
  associations.add(code);
  const q=C.continentalBerths(s,code,year),slots=C.qualificationSlots(code);
  if(!q||q.country!==code||q.edition!==year||q.sourceSeason!==(year===1?null:year-1)||!Array.isArray(q.entries))fail('interleaveQualificationPending');
  if(q.entries.length!==slots.reduce((n,x)=>n+x.to-x.from+1,0))fail('interleaveQualificationPending');
  const region=C.competitionRegion(code);
  for(const slot of slots){
   const entries=q.entries.filter(x=>x.kind===slot.kind);
   if(entries.length!==slot.to-slot.from+1||!kinds.includes(slot.kind)||(region==='EU')===(slot.kind==='regional'))fail('interleaveQualificationPending');
   const key=region+':'+slot.kind;
   if(!pools.has(key))pools.set(key,{key,region,kind:slot.kind,entrants:[]});
   for(const e of entries){
    if(e.country!==code||typeof e.id!=='string'||!e.id||ids.has(e.id)||typeof e.name!=='string'||!e.name||!(year===1?e.source==='initialRating':['league','nationalCup'].includes(e.source)))fail('interleaveQualificationInvalid');
    if(e.id===s.clubId&&code!==s.country)fail('interleaveQualificationInvalid');
    ids.add(e.id);
    pools.get(key).entrants.push({...e});
   }
  }
 }
 const continental=[...pools.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(p=>{
  const count=B.cupRounds(p.kind,p.entrants.length);
  if(p.entrants.length<2||!int(count)||count>calendar[p.kind].length)fail('interleaveCapacity');
  const days=calendar[p.kind].slice(0,count);
  return {...p,days,managed:p.entrants.some(e=>e.id===s.clubId)};
 });
 if(continental.filter(p=>p.managed).length>1)fail('interleaveCollision');
 const managed=continental.find(p=>p.managed)||null;
 const domesticSuper=C.superParticipants(s,year);
 const active=[{key:'league',kind:'league',days:calendar.league},{key:'national',kind:'national',days:calendar.national}];
 if(domesticSuper?.includes(s.clubId))active.push({key:'national-super',kind:'national-super',days:calendar['national-super']});
 if(managed)active.push({key:managed.key,kind:managed.kind,days:managed.days});
 const events=active.flatMap(p=>p.days.map((day,i)=>({key:p.key,kind:p.kind,round:i+1,day,leagueRoundsBefore:calendar.league.filter(x=>x<day).length}))).sort(ordered);
 if(events.some((e,i)=>e.day<offset+1||e.day>offset+B.SEASON_DAYS||i>0&&e.day-events[i-1].day<calendar.minGap))fail('interleaveCollision');
 // Follow-on cups are reserved, not admitted. Their qualifiers depend on winners.
 return {version:1,season:year,sourceSeason:year===1?null:year-1,associations:associations.size,calendar,continental,managedKey:managed?.key??null,events,followOn:{super:calendar.super.slice(),intercontinental:calendar.intercontinental.slice(),'club-world':calendar['club-world'].slice()}};
}
function progressMap(keys,cursors){
 if(!cursors||typeof cursors!=='object'||Array.isArray(cursors)||Object.keys(cursors).some(k=>!keys.has(k)))fail('interleaveCursor');
 const out=new Map();
 for(const [k,max] of keys){const n=Object.hasOwn(cursors,k)?cursors[k]:0;if(!int(n)||n<0||n>max)fail('interleaveCursor');out.set(k,n);}
 return out;
}
// Counters record completed rounds, including real byes. Reject skipping earlier
// unplayed dates; never present a later fixture merely because its counter advanced.
function nextRound(plan,cursors={}){
 if(plan?.version!==1||!Array.isArray(plan.events))fail('interleavePlan');
 const keys=new Map();
 for(const e of plan.events)keys.set(e.key,(keys.get(e.key)||0)+1);
 const counts=progressMap(keys,cursors);
 let next=null;
 for(const e of plan.events){
  const settled=counts.get(e.key)>=e.round;
  if(!settled&&!next)next=e;
  if(settled&&next)fail('interleaveSkippedRound');
 }
 return next?{...next}:null;
}
// Background competitions progress in chronological order through an explicitly
// settled day. This produces work items only, never scores, winners or state writes.
// The managed bracket is excluded, even after elimination: it retains one owner.
function dueBackground(plan,throughDay,cursors={}){
 if(plan?.version!==1||!Array.isArray(plan.continental)||!int(throughDay)||throughDay<(plan.season-1)*365||throughDay>plan.season*365)fail('interleaveDay');
 const background=plan.continental.filter(p=>!p.managed);
 const counts=progressMap(new Map(background.map(p=>[p.key,p.days.length])),cursors);
 const due=[];
 for(const p of background){
  const n=counts.get(p.key);
  if(n>0&&p.days[n-1]>throughDay)fail('interleaveFutureResult');
  for(let i=n;i<p.days.length&&p.days[i]<=throughDay;i++)due.push({key:p.key,kind:p.kind,region:p.region,round:i+1,day:p.days[i]});
 }
 return due.sort(ordered);
}
return Object.freeze({planSeason,nextRound,dueBackground});
});
