/* Club Basic: one financial ledger, durable sporting events, deterministic development. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r24-calendar.js'):root.MFWCalendar);if(n)module.exports=api;else root.MFWClub=api;})(globalThis,function(B){
'use strict';
const VERSION=1,RESERVE=1500,PERIOD=30;
const spendable=s=>Math.max(0,s.finance.balance-RESERVE-(s.basicEdition?(s.squad?.arrears||0):0));
const specs=Object.freeze({stadium:{initial:1,max:5,cost:4000},academy:{initial:1,max:5,cost:3000},training:{initial:1,max:5,cost:2500},medical:{initial:1,max:5,cost:2200},coach:{initial:0,max:3,cost:2000},physio:{initial:0,max:3,cost:1800},scout:{initial:0,max:3,cost:1800}});
const sponsors=Object.freeze({local:{period:400,win:0,perReputation:3},performance:{period:200,win:250,perReputation:2}});
const offer=(plan,reputation,s)=>s?.basicEdition?{plan,period:(plan==='local'?250:125)+reputation,win:plan==='local'?0:125}:{plan,period:sponsors[plan].period+sponsors[plan].perReputation*reputation,win:sponsors[plan].win};
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('clubState');};
const yr=d=>Math.floor((d-1)/B.SEASON_DAYS)+1;
const initialLevels=()=>Object.fromEntries(Object.entries(specs).map(([k,v])=>[k,v.initial]));
const capacity=l=>500*2**(l.stadium-1);
const ticketPrice=s=>s.basicEdition?2:s.balanceVersion===1?3:4;
// Snapshot estimate only: current demand held constant, no sporting forecast or recurring cost claim.
function stadiumProjection(seats,fans,ticket,cost){const gain=demand=>(Math.min(seats*2,demand)-Math.min(seats,demand))*ticket;const leagueGain=gain(fans),cupGain=gain(Math.floor(fans*1.25));return {leagueGain,cupGain,leagueMatches:leagueGain?Math.ceil(cost/leagueGain):null};}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const price=(k,l)=>specs[k].cost*2**(l[k]-specs[k].initial);
const mutable=s=>s.phase==='ready'&&!s.world?.current;
const boundary=s=>!!s.competitionBasic&&!s.clubBasic&&mutable(s)&&s.round===0;
function enable(s){if(!boundary(s))throw Error('clubBoundary');s.clubBasic={version:VERSION,openingSeason:B.clock(s).season,openingDay:B.clock(s).day,openingTier:s.tier,levels:initialLevels(),events:[]};}
// All event-derived money is reconciled against the shared finance ledger. No separate club account.
function model(s){const c=s.clubBasic;if(!c)return null;const ticket=ticketPrice(s),throughDay=B.clock(s).day,levels=initialLevels(),money=new Map(),contracts=new Map(),matches=new Map(),seasons=new Map();let fans=250+50*Math.max(0,4-c.openingTier),reputation=10+2*Math.max(0,4-c.openingTier),lastAttendance=null,last=c.openingDay,idx=0;
 const add=(id,day,kind,amount)=>{if(money.has(id)||!Number.isSafeInteger(amount)||!amount)fail();money.set(id,{id,day,kind,amount});};
 for(const e of c.events){idx++;if(!e||!int(e.day,last,throughDay)||yr(e.day)<c.openingSeason)fail();last=e.day;const year=yr(e.day);
  if(e.kind==='investment'){const k=e.target;if(!Object.hasOwn(specs,k)||levels[k]>=specs[k].max||e.level!==levels[k]+1||e.cost!==price(k,levels))fail();levels[k]++;add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);}
  else if(e.kind==='sponsor'){if(!Object.hasOwn(sponsors,e.plan)||contracts.has(year))fail();contracts.set(year,{...offer(e.plan,reputation,s),day:e.day});}
  else if(e.kind==='match'){if(typeof e.id!=='string'||matches.has(e.id)||!e.id.startsWith(year+':')||!['league','national','international'].includes(e.competition)||typeof e.home!=='boolean'||!int(e.gf,0,100)||!int(e.ga,0,100))fail();matches.set(e.id,e);const cup=e.competition!=='league';
   if(e.home){const attendance=Math.min(capacity(levels),Math.max(1,Math.floor(fans*(cup?1.25:1))));lastAttendance={id:e.id,day:e.day,attendance,capacity:capacity(levels),income:attendance*ticket};add('gate:'+e.id,e.day,'gate',attendance*ticket);}
   const contract=contracts.get(year),win=e.gf>e.ga;if(win&&contract&&contract.win)add('club-win:'+e.id,e.day,'sponsorWin',contract.win);
   fans=clamp(fans+(win?(cup?24:12):e.gf===e.ga?2:-8),50,100000);reputation=clamp(reputation+(win?(cup?2:1):e.gf===e.ga?0:-1),0,100);
  }else if(e.kind==='season'){if(seasons.has(year)||!int(e.promotion,-1,1)||!int(e.trophies,0,5))fail();seasons.set(year,e);fans=clamp(fans+e.promotion*100+e.trophies*80,50,100000);reputation=clamp(reputation+e.promotion*5+e.trophies*4,0,100);}
  else fail();
 }
 for(let d=(Math.floor(c.openingDay/PERIOD)+1)*PERIOD;d<=throughDay;d+=PERIOD){const contract=contracts.get(yr(d));if(contract&&contract.day<d)add('club-sponsor:'+d,d,'sponsorIncome',contract.period);}
 return {levels,fans,reputation,lastAttendance,contracts,matches,seasons,money};
}
function command(s,a){if(!s.clubBasic||!mutable(s))throw Error('clubBoundary');const c=s.clubBasic,day=B.clock(s).day;
 if(a.type==='club-invest'){const k=a.target;if(!Object.hasOwn(specs,k)||c.levels[k]>=specs[k].max)throw Error('clubInvestment');const cost=price(k,c.levels);if(cost>spendable(s))throw Error('budget');c.levels[k]++;c.events.push({kind:'investment',day,target:k,level:c.levels[k],cost});}
 else if(a.type==='club-sponsor'){if(!Object.hasOwn(sponsors,a.plan)||model(s).contracts.has(yr(day)))throw Error('clubSponsor');c.events.push({kind:'sponsor',day,plan:a.plan});}
 else throw Error('command');
}
function matchEvent(s,x){const r=x.result,home=r.home===s.clubId;return {kind:'match',id:x.id,day:x.day,competition:x.competition,home,gf:home?r.h:r.a,ga:home?r.a:r.h};}
function seasonEvent(s,year,day){const r=s.journey.history[year-1],cups=(s.world?.history||[]).filter(h=>h.season===year&&h.winner===s.clubId).length;return {kind:'season',day,promotion:Math.sign(r.tier-r.to),trophies:cups+(r.rank===1?1:0)};}
function advance(before,after){if(!before.clubBasic)return;const from=B.clock(before),to=B.clock(after),events=after.clubBasic.events;
 if(to.season!==from.season){events.push(seasonEvent(after,from.season,from.day));return;}
 if(before.round===after.round&&(before.world?.current?.rounds.length||0)===(after.world?.current?.rounds.length||0))return;
 const played=new Set(B.calendar(before).filter(x=>x.result).map(x=>x.id));for(const x of B.calendar(after))if(x.result&&!played.has(x.id)&&[x.result.home,x.result.away].includes(after.clubId))events.push(matchEvent(after,x));
}
function validate(s){if(s.clubBasic===undefined)return;const c=s.clubBasic,clock=B.clock(s);if(!s.competitionBasic||!c||c.version!==VERSION||!int(c.openingSeason,s.competitionBasic.openingSeason,clock.season)||c.openingDay!==(c.openingSeason-1)*B.SEASON_DAYS+1||c.openingTier!==(s.journey?.history[c.openingSeason-1]?.tier??s.tier)||!Array.isArray(c.events)||!c.levels)fail();
 const m=model(s);if(Object.keys(c.levels).length!==Object.keys(specs).length||Object.keys(specs).some(k=>c.levels[k]!==m.levels[k]))fail();
 const current=B.calendar(s).filter(x=>x.result&&[x.result.home,x.result.away].includes(s.clubId));for(const x of current)if(JSON.stringify(m.matches.get(x.id))!==JSON.stringify(matchEvent(s,x)))fail();if([...m.matches.values()].filter(e=>yr(e.day)===clock.season).length!==current.length)fail();
 for(let y=c.openingSeason;y<clock.season;y++){const e=m.seasons.get(y),r=s.journey.history[y-1];if(!e||JSON.stringify(e)!==JSON.stringify(seasonEvent(s,y,e.day)))fail();const a=[...m.matches.values()].filter(x=>yr(x.day)===y&&x.competition==='league');const rounds=(r.clubs+r.clubs%2-1)*2,step=Math.min(7,Math.max(1,Math.floor(300/rounds)));if(a.some(x=>{const m=new RegExp(`^${y}:league:${r.tier}:(\\d+)$`).exec(x.id);return !m||!int(Number(m[1]),0,rounds-1)||x.day!==(y-1)*B.SEASON_DAYS+1+Number(m[1])*step;})||a.filter(x=>x.home).length!==r.clubs-1||a.length!==r.played||a.reduce((n,x)=>n+x.gf,0)!==r.gf||a.reduce((n,x)=>n+x.ga,0)!==r.ga||a.filter(x=>x.gf>x.ga).length!==r.wins||a.filter(x=>x.gf===x.ga).length!==r.draws)fail();
  const cups=(s.world?.history||[]).filter(h=>h.season===y);let round=0;for(const h of cups)for(const rs of h.rounds){round++;const f=rs.find(f=>[f.home,f.away].includes(s.clubId));if(!f)continue;const v=m.matches.get([y,'cup',h.kind||'world',round].join(':'));if(!v||v.day!==(y-1)*B.SEASON_DAYS+1+(rounds-1)*step+5*round||v.competition!==(h.kind==='national'?'national':'international')||v.home!==(f.home===s.clubId)||v.gf!==(v.home?f.h:f.a)||v.ga!==(v.home?f.a:f.h))fail();}const count=cups.flatMap(h=>h.rounds).flat().filter(f=>[f.home,f.away].includes(s.clubId)).length;if(e.day!==(y-1)*B.SEASON_DAYS+1+(rounds-1)*step+5*round||[...m.matches.values()].filter(x=>yr(x.day)===y&&x.competition!=='league').length!==count)fail();
 }
 if(m.seasons.size!==clock.season-c.openingSeason)fail();
}
function finance(s){return model(s)?.money||new Map();}
function view(s){if(!s.clubBasic)return null;const m=model(s),c=s.clubBasic,day=B.clock(s).day,contract=m.contracts.get(yr(day));return {levels:{...m.levels},capacity:capacity(m.levels),supporters:m.fans,stadiumProjection:m.levels.stadium<specs.stadium.max?stadiumProjection(capacity(m.levels),m.fans,ticketPrice(s),price('stadium',m.levels)):null,reputation:m.reputation,lastAttendance:m.lastAttendance,canManage:mutable(s),investments:Object.keys(specs).map(k=>({target:k,level:m.levels[k],max:specs[k].max,cost:m.levels[k]<specs[k].max?price(k,m.levels):null,affordable:m.levels[k]<specs[k].max&&price(k,m.levels)<=spendable(s)})),sponsor:contract?{...contract,expiresSeason:yr(day)}:null,sponsors:Object.keys(sponsors).map(plan=>offer(plan,m.reputation,s)),recentInvestments:c.events.filter(e=>e.kind==='investment').slice(-5).reverse(),trainingBonus:(m.levels.training-1)*10+m.levels.coach*10,injuryReduction:(m.levels.medical-1)+m.levels.physio*2,academyBonus:(m.levels.academy-1)*2,scoutingLevel:m.levels.scout};}
return Object.freeze({VERSION,RESERVE,spendable,stadiumProjection,boundary,enable,command,advance,validate,finance,view});
});
