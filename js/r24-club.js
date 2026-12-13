/* Club Basic: one financial ledger, durable sporting events, deterministic development. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r24-calendar.js'):root.MFWCalendar);if(n)module.exports=api;else root.MFWClub=api;})(globalThis,function(B){
'use strict';
const VERSION=1,PERIOD=30;
const spendable=s=>Math.max(0,s.finance.balance);
const specs=Object.freeze({stadium:{initial:1,max:5,cost:4000},academy:{initial:1,max:5,cost:3000},training:{initial:1,max:5,cost:2500},medical:{initial:1,max:5,cost:2200},coach:{initial:0,max:3,cost:2000},physio:{initial:0,max:3,cost:1800},scout:{initial:0,max:3,cost:1800},services:{initial:0,max:1,cost:900}});
// Rule of 3: keep historical physical levels for exact replay. New current-career
// decisions target 1, 3 or 5; old 2/4 retain their precise assets and benefits.
const threeFacility=k=>['stadium','academy','training','medical'].includes(k);
const visibleLevel=(k,n)=>threeFacility(k)?(n===1?1:n===5?3:2):n;
const ruleOf3Boundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
const ruleOf3Edition=s=>!!s.clubBasic?.events.some(e=>e.ruleOf3===1);
const tierDecision=(s,k)=>threeFacility(k)&&ruleOf3Boundary(s);
const nextLevel=(k,n,three)=>three?(n===1?3:n<5?5:null):n<specs[k].max?n+1:null;
const lowerLevel=(k,n,three)=>three?(n===5?3:n>1?1:null):n>specs[k].initial?n-1:null;
const rangeSum=(start,end,fn)=>{let sum=0;for(let n=start;n<end;n++)sum+=fn(n);return sum;};
// Extra recurring maintenance per completed upgrade, in integer EUR per 30 sporting days.
const upkeepRates=Object.freeze({stadium:35,academy:20,training:20,medical:20,coach:25,physio:25,scout:25,services:15});
// Only completion/instant upgrade events change the charge. Strictly before a due day:
// completing on a day already settled must not retroactively change that bill.
function upkeepSchedule(s){const steps=[],specialists=[],levels=initialLevels();let total=0;for(const e of s.clubBasic?.events||[]){if(e.kind==='staff-contract'){specialists.push(e);continue;}if(!['investment','completion','downsizing'].includes(e.kind))continue;total+=(e.level-(levels[e.target]??0))*upkeepRates[e.target];levels[e.target]=e.level;steps.push([e.day,total]);}return day=>{const wage=specialists.reduce((n,e)=>n+(e.day<day&&day<=e.endDay?e.wage:0),0);for(let i=steps.length-1;i>=0;i--)if(steps[i][0]<day)return steps[i][1]+wage;return wage;};}
const sponsors=Object.freeze({local:{period:400,win:0,perReputation:3},performance:{period:200,win:250,perReputation:2}});
// Frozen commercial v1 terms; only current unified careers can sign attendance.
const attendanceReceipt=attendance=>Math.floor(Math.min(500,attendance)/4);
const attendanceEdition=s=>!!s.clubBasic?.events.some(e=>e.kind==='sponsor'&&e.plan==='attendance');
const attendanceBoundary=s=>ruleOf3Boundary(s);
const allowedSponsor=(s,plan)=>Object.hasOwn(sponsors,plan)||plan==='attendance'&&attendanceBoundary(s);
const sponsorPlans=s=>attendanceBoundary(s)?['local','attendance','performance']:Object.keys(sponsors);
const offer=(plan,reputation,s)=>plan==='attendance'?{plan,period:200+reputation,win:0,attendanceCap:125}:s?.basicEdition?{plan,period:(plan==='local'?250:125)+reputation,win:plan==='local'?0:125}:{plan,period:sponsors[plan].period+sponsors[plan].perReputation*reputation,win:sponsors[plan].win};
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('clubState');};
const yr=d=>Math.floor((d-1)/B.SEASON_DAYS)+1;
const initialLevels=()=>Object.fromEntries(Object.entries(specs).filter(([k])=>k!=='services').map(([k,v])=>[k,v.initial]));
const capacity=l=>500*2**(l.stadium-1);
const ticketPrice=s=>s.basicEdition?2:s.balanceVersion===1?3:4;
// Shared commercial baseline: user starts here; AI accounts use a conservative
// season-level projection at initial facilities rather than invented staff/events.
const initialSupporters=tier=>250+50*Math.max(0,4-tier);
const initialReputation=tier=>10+2*Math.max(0,4-tier);
// A modest kiosk serves at most 500 spectators; receipts are net of variable costs.
const serviceReceipt=attendance=>Math.floor(Math.min(500,attendance)/4);
const servicesEdition=s=>!!s.clubBasic?.events.some(e=>e.kind==='project'&&e.target==='services');
const servicesBoundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
const gateReceipt=(fans,seats,ticket,cup=false)=>Math.min(seats,Math.max(1,Math.floor(fans*(cup?1.25:1))))*ticket;
const commercialBaseline=(s,tier)=>({gate:gateReceipt(initialSupporters(tier),capacity(initialLevels()),ticketPrice(s)),sponsor:offer('local',initialReputation(tier),s).period});
// Snapshot estimate only: current demand held constant, no sporting forecast or recurring cost claim.
function stadiumProjection(seats,fans,ticket,cost,nextSeats=seats*2){const gain=demand=>(Math.min(nextSeats,demand)-Math.min(seats,demand))*ticket;const leagueGain=gain(fans),cupGain=gain(Math.floor(fans*1.25));return {leagueGain,cupGain,leagueMatches:leagueGain?Math.ceil(cost/leagueGain):null};}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const price=(k,l)=>specs[k].cost*2**(l[k]-specs[k].initial);
const mutable=s=>s.phase==='ready'&&!s.world?.current;
// Sponsor choice is also possible before an opening national Super Cup; other club mutations stay locked.
const sponsorMutable=s=>mutable(s)||s.phase==='ready'&&s.round===0&&s.world?.current?.kind==='national-super'&&s.world.current.status==='ready';
// R25.9: one prepaid infrastructure project and one staff assignment at a time.
// Completion is explicit on a safe management day; no backdating of sporting effects.
const staffTargets=['coach','physio','scout'], priorities=['balanced','youth','senior'];
const group=k=>staffTargets.includes(k)?'staff':'facility';
const projectDays=(k,l)=>group(k)==='staff'?14+7*l[k]:21+7*l[k];
const upgradeCost=(k,n,to)=>rangeSum(n,to,i=>price(k,{[k]:i}));
const upgradeDays=(k,n,to)=>rangeSum(n,to,i=>projectDays(k,{[k]:i}));
const advancedBoundary=s=>!!(s.basicEdition&&s.clubBasic&&s.finance&&!s.clubAdvanced&&mutable(s));
function enableAdvanced(s){if(!advancedBoundary(s))throw Error('clubBoundary');s.clubAdvanced={version:1,openingDay:B.clock(s).day,firstEvent:s.clubBasic.events.length};}
const priority=s=>s.clubAdvanced?(s.clubBasic.events.findLast(e=>e.kind==='staff-focus'||e.kind==='downsizing'&&e.target==='coach'&&e.level===0)?.priority??'balanced'):'balanced';
const specialist=(s,day=B.clock(s).day)=>s.worldEvolution?s.clubBasic.events.findLast(e=>e.kind==='staff-contract'&&!B.medicalContract(e)&&e.day<=day&&day<=e.endDay):undefined;
function staffCandidates(s,day=B.clock(s).day){return ['balanced','youth','senior'].map((focus,i)=>{const id=`coach:${yr(day)}:${i+1}`,skill=i===0?1:2;return {id,name:staffName(s,id,{id:yr(day)*10+i}),focus,skill,fee:[600,900,900][i],wage:[20,35,35][i],endDay:yr(day)*B.SEASON_DAYS};});}
// The shared contract event and ledger remain authoritative. Do not reinterpret
// historical coach contracts. Medical candidates are offered only in current careers.
const medicalBoundary=s=>!!(s.basicEdition===1&&s.unifiedMatchVersion===1&&s.worldEvolution&&s.clubAdvanced&&s.finance?.economyStartDay!==undefined);
function medicalCandidates(s,day=B.clock(s).day){return [1,2].map((skill,i)=>{const id=`physio:${yr(day)}:${i+1}`;return {id,name:staffName(s,id,{id:yr(day)*10+i}),focus:i?'rehab':'recovery',skill,fee:[450,750][i],wage:[15,30][i],endDay:yr(day)*B.SEASON_DAYS};});}
const coachRate=(s,p,day=B.clock(s).day)=>{const level=s.clubBasic?.levels.coach||0,focus=priority(s),base=!level||focus==='balanced'?level:level+((focus==='youth')===(p.age<=23)?1:-1),c=specialist(s,day);return base+(level&&c&&(c.focus==='balanced'||(c.focus==='youth')===(p.age<=23))?c.skill:0);};
const academyCost=level=>price('academy',{academy:level}),academyUpkeep=level=>(level-1)*upkeepRates.academy;
const boundary=s=>!!s.competitionBasic&&!s.clubBasic&&mutable(s)&&s.round===0;
function enable(s){if(!boundary(s))throw Error('clubBoundary');s.clubBasic={version:VERSION,openingSeason:B.clock(s).season,openingDay:B.clock(s).day,openingTier:s.tier,levels:initialLevels(),events:[]};}
// All event-derived money is reconciled against the shared finance ledger. No separate club account.
function model(s,observe=false){const c=s.clubBasic;if(!c)return null;const ticket=ticketPrice(s),throughDay=B.clock(s).day,levels=initialLevels(),money=new Map(),contracts=new Map(),matches=new Map(),seasons=new Map(),projects=new Map(),pending=new Map(),appointments=new Map(),coachContracts=new Set(),medicalContracts=new Set();let coachPriority='balanced',fans=initialSupporters(c.openingTier),reputation=initialReputation(c.openingTier),lastAttendance=null,last=c.openingDay,idx=0,rule3Seen=false;
 // AX10 observation only: the existing replay is authoritative. Capture a bounded
 // home-match history and the opening-of-season (or first available) reference.
 const referenceDay=Math.max(c.openingDay,(yr(throughDay)-1)*B.SEASON_DAYS+1);
 const observation=observe?{reference:{day:referenceDay,supporters:fans,reputation},recentHome:[]}:null;
 const add=(id,day,kind,amount)=>{if(money.has(id)||!Number.isSafeInteger(amount)||!amount)fail();money.set(id,{id,day,kind,amount});};
 for(const e of c.events){idx++;if(!e||!int(e.day,last,throughDay)||yr(e.day)<c.openingSeason)fail();last=e.day;const year=yr(e.day);
  const advanced=!!s.clubAdvanced&&idx>s.clubAdvanced.firstEvent;
  const marked=e.ruleOf3!==undefined,three=marked&&e.ruleOf3===1;
  if(marked&&(!three||!threeFacility(e.target)||!['project','downsizing'].includes(e.kind)||!ruleOf3Boundary(s)||e.day<s.finance.economyStartDay))fail();
  if(rule3Seen&&threeFacility(e.target)&&['project','downsizing','investment'].includes(e.kind)&&!three)fail();
  if(three)rule3Seen=true;
  if(e.kind==='project'){const k=e.target;if(k==='services'){if(!servicesBoundary(s)||e.day<s.finance.economyStartDay)fail();levels.services??=0;}if(!advanced||!Object.hasOwn(specs,k)||levels[k]>=specs[k].max||pending.has(group(k))||e.level!==nextLevel(k,levels[k],three)||e.cost!==upgradeCost(k,levels[k],e.level)||e.dueDay!==e.day+upgradeDays(k,levels[k],e.level)||three&&Object.keys(e).length!==7)fail();const p={...e,id:idx,completedDay:null};projects.set(idx,p);pending.set(group(k),p);add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);}
  else if(e.kind==='completion'){const p=projects.get(e.project);if(!advanced||!p||p.completedDay!==null||pending.get(group(p.target))!==p||e.day<p.dueDay||e.target!==p.target||e.level!==p.level||e.level!==nextLevel(e.target,levels[e.target],p.ruleOf3===1))fail();p.completedDay=e.day;pending.delete(group(p.target));levels[e.target]=p.level;if(group(e.target)==='staff'&&!appointments.has(e.target))appointments.set(e.target,{day:e.day,id:e.project});}
  else if(e.kind==='downsizing'){const k=e.target;if(!advanced||s.finance?.economyStartDay===undefined||e.day<s.finance.economyStartDay||!Object.hasOwn(specs,k)||pending.has(group(k))||levels[k]<=specs[k].initial||e.level!==lowerLevel(k,levels[k],three)||Object.keys(e).length!==(three?5:4))fail();levels[k]=e.level;if(group(k)==='staff'&&!levels[k]){if(k==='coach'&&coachContracts.has(year)||k==='physio'&&medicalContracts.has(year))fail();appointments.delete(k);if(k==='coach')coachPriority='balanced';}}
  else if(e.kind==='staff-contract'){const medical=B.medicalContract(e),role=medical?'physio':'coach',signed=medical?medicalContracts:coachContracts,candidate=(medical?medicalCandidates(s,e.day):staffCandidates(s,e.day)).find(c=>c.id===e.id);if(!advanced||!s.worldEvolution||e.day<s.worldEvolution.openingDay||medical&&(!medicalBoundary(s)||e.day<s.finance.economyStartDay)||!levels[role]||!candidate||signed.has(year)||Object.keys(e).length!==Object.keys(candidate).length+2||Object.keys(candidate).some(k=>candidate[k]!==e[k]))fail();signed.add(year);add('club-invest:'+idx,e.day,'clubInvestment',-e.fee);}
  else if(e.kind==='staff-focus'){if(!advanced||!levels.coach||!priorities.includes(e.priority)||e.priority===coachPriority)fail();coachPriority=e.priority;}
  else if(e.kind==='investment'){const k=e.target;if(advanced||k==='services')fail();if(!Object.hasOwn(specs,k)||levels[k]>=specs[k].max||e.level!==levels[k]+1||e.cost!==price(k,levels))fail();levels[k]++;if(group(k)==='staff'&&!appointments.has(k))appointments.set(k,{day:e.day,id:idx});add('club-invest:'+idx,e.day,'clubInvestment',-e.cost);}
  else if(e.kind==='sponsor'){if(!allowedSponsor(s,e.plan)||contracts.has(year)||e.plan==='attendance'&&(e.day<s.finance.economyStartDay||Object.keys(e).length!==3))fail();contracts.set(year,{...offer(e.plan,reputation,s),day:e.day});}
  else if(e.kind==='match'){if(typeof e.id!=='string'||matches.has(e.id)||!e.id.startsWith(year+':')||!['league','national','international'].includes(e.competition)||typeof e.home!=='boolean'||!int(e.gf,0,100)||!int(e.ga,0,100))fail();matches.set(e.id,e);const cup=e.competition!=='league';
   if(e.home){const attendance=gateReceipt(fans,capacity(levels),ticket,cup)/ticket;lastAttendance={id:e.id,day:e.day,attendance,capacity:capacity(levels),income:attendance*ticket};add('gate:'+e.id,e.day,'gate',attendance*ticket);if(levels.services){const amount=serviceReceipt(attendance);lastAttendance.servicesIncome=amount;if(amount)add('services:'+e.id,e.day,'matchdayIncome',amount);}if(contracts.get(year)?.plan==='attendance'){const amount=attendanceReceipt(attendance);lastAttendance.sponsorBonus=amount;if(amount)add('club-attendance:'+e.id,e.day,'sponsorAttendance',amount);}if(observation){observation.recentHome.push({...lastAttendance,competition:e.competition});if(observation.recentHome.length>6)observation.recentHome.shift();}}
   const contract=contracts.get(year),win=e.gf>e.ga;if(win&&contract&&contract.win)add('club-win:'+e.id,e.day,'sponsorWin',contract.win);
   fans=clamp(fans+(win?(cup?24:12):e.gf===e.ga?2:-8),50,100000);reputation=clamp(reputation+(win?(cup?2:1):e.gf===e.ga?0:-1),0,100);
  }else if(e.kind==='season'){if(seasons.has(year)||!int(e.promotion,-1,1)||!int(e.trophies,0,5))fail();seasons.set(year,e);fans=clamp(fans+e.promotion*100+e.trophies*80,50,100000);reputation=clamp(reputation+e.promotion*5+e.trophies*4,0,100);}
  else fail();
  if(observation&&e.day<referenceDay){observation.reference.supporters=fans;observation.reference.reputation=reputation;}
 }
 for(let d=(Math.floor(c.openingDay/PERIOD)+1)*PERIOD;d<=throughDay;d+=PERIOD){const contract=contracts.get(yr(d));if(contract&&contract.day<d)add('club-sponsor:'+d,d,'sponsorIncome',contract.period);}
 return {levels,fans,reputation,lastAttendance,contracts,matches,seasons,money,projects,pending,appointments,coachPriority,...(observation?{observation}:{})};
}
// Current-career fallback is invoked only by a sporting command on its private state copy.
function ensureSponsor(s){if(!attendanceBoundary(s)||!s.clubBasic)return false;const day=B.clock(s).day;if(model(s).contracts.has(yr(day)))return false;s.clubBasic.events.push({kind:'sponsor',day,plan:'local'});return true;}
function command(s,a){if(a.type==='club-advanced-enable'){enableAdvanced(s);return;}if(!s.clubBasic||!(a.type==='club-sponsor'?sponsorMutable(s):mutable(s)))throw Error('clubBoundary');const c=s.clubBasic,day=B.clock(s).day;
 if(a.type==='club-invest'){const k=a.target;if(k==='services'){if(!servicesBoundary(s))throw Error('clubBoundary');c.levels.services??=0;}if(!Object.hasOwn(specs,k)||c.levels[k]>=specs[k].max)throw Error('clubInvestment');const three=tierDecision(s,k),to=nextLevel(k,c.levels[k],three),cost=upgradeCost(k,c.levels[k],to);if(cost>spendable(s))throw Error('budget');if(s.clubAdvanced){const m=model(s);if(m.pending.has(group(k)))throw Error('clubProjectBusy');c.events.push({kind:'project',day,target:k,level:to,cost,dueDay:day+upgradeDays(k,c.levels[k],to),...(three?{ruleOf3:1}:{})});}else{c.levels[k]++;c.events.push({kind:'investment',day,target:k,level:c.levels[k],cost});}}
 else if(a.type==='club-complete'){if(!s.clubAdvanced)throw Error('clubBoundary');const p=model(s).projects.get(a.project);if(!p||p.completedDay!==null||day<p.dueDay)throw Error('clubProjectDue');c.levels[p.target]=p.level;c.events.push({kind:'completion',day,project:p.id,target:p.target,level:p.level});}
 else if(a.type==='club-downsize'){const k=a.target;if(k==='coach'&&c.levels.coach===1&&specialist(s)||k==='physio'&&c.levels.physio===1&&B.medicalSpecialist(s))throw Error('staffContractActive');if(!s.clubAdvanced||s.finance?.economyStartDay===undefined||!Object.hasOwn(specs,k)||!Number.isInteger(c.levels[k])||c.levels[k]<=specs[k].initial)throw Error('clubDownsize');const m=model(s);if(m.pending.has(group(k)))throw Error('clubProjectBusy');const three=tierDecision(s,k);c.levels[k]=lowerLevel(k,c.levels[k],three);c.events.push({kind:'downsizing',day,target:k,level:c.levels[k],...(three?{ruleOf3:1}:{})});}
 else if(a.type==='staff-contract'){const medical=typeof a.id==='string'&&a.id.startsWith('physio:');if(!s.worldEvolution||!s.clubAdvanced||(medical?!medicalBoundary(s)||!c.levels.physio||B.medicalSpecialist(s):!c.levels.coach||specialist(s)))throw Error('staffContractActive');const v=(medical?medicalCandidates(s,day):staffCandidates(s,day)).find(v=>v.id===a.id);if(!v)throw Error('staffCandidate');if(v.fee>spendable(s))throw Error('budget');c.events.push({kind:'staff-contract',day,...v});}
 else if(a.type==='staff-focus'){if(!s.clubAdvanced||!c.levels.coach||!priorities.includes(a.priority)||a.priority===priority(s))throw Error('clubStaffFocus');c.events.push({kind:'staff-focus',day,priority:a.priority});}
 else if(a.type==='club-sponsor'){if(!allowedSponsor(s,a.plan)||model(s).contracts.has(yr(day)))throw Error('clubSponsor');c.events.push({kind:'sponsor',day,plan:a.plan});}
 else throw Error('command');
}
function matchEvent(s,x){const r=x.result,home=r.home===s.clubId;return {kind:'match',id:x.id,day:x.day,competition:x.competition,home,gf:home?r.h:r.a,ga:home?r.a:r.h};}
function seasonEvent(s,year,day){const r=s.journey.history[year-1],cups=(s.world?.history||[]).filter(h=>h.season===year&&h.winner===s.clubId).length;return {kind:'season',day,promotion:Math.sign(r.tier-r.to),trophies:cups+(r.rank===1?1:0)};}
function advance(before,after){if(!before.clubBasic)return;const from=B.clock(before),to=B.clock(after),events=after.clubBasic.events;
 if(to.season!==from.season){events.push(seasonEvent(after,from.season,from.day));return;}
 if(before.round===after.round&&(before.world?.current?.rounds.length||0)===(after.world?.current?.rounds.length||0))return;
 const played=new Set(B.calendar(before).filter(x=>x.result).map(x=>x.id));for(const x of B.calendar(after))if(x.result&&!played.has(x.id)&&[x.result.home,x.result.away].includes(after.clubId))events.push(matchEvent(after,x));
}
function validate(s){if(s.clubBasic===undefined){if(s.clubAdvanced!==undefined)fail();return;}const c=s.clubBasic,clock=B.clock(s);if(!s.competitionBasic||!c||c.version!==VERSION||!int(c.openingSeason,s.competitionBasic.openingSeason,clock.season)||c.openingDay!==(c.openingSeason-1)*B.SEASON_DAYS+1||c.openingTier!==(s.journey?.history[c.openingSeason-1]?.tier??s.tier)||!Array.isArray(c.events)||!c.levels)fail();
 const a=s.clubAdvanced;if(a!==undefined){if(!a||a.version!==1||!s.basicEdition||!s.finance||Object.keys(a).length!==3||!int(a.openingDay,c.openingDay,clock.day)||!int(a.firstEvent,0,c.events.length)||(c.events[a.firstEvent-1]?.day??0)>a.openingDay||(c.events[a.firstEvent]?.day??Infinity)<a.openingDay)fail();}
 const m=model(s);if(Object.keys(c.levels).length!==Object.keys(m.levels).length||Object.keys(m.levels).some(k=>c.levels[k]!==m.levels[k]))fail();
 const current=B.calendar(s).filter(x=>x.result&&[x.result.home,x.result.away].includes(s.clubId));for(const x of current)if(JSON.stringify(m.matches.get(x.id))!==JSON.stringify(matchEvent(s,x)))fail();const matchesByYear=new Map(),cupsByYear=new Map();for(const e of m.matches.values()){const year=yr(e.day);if(!matchesByYear.has(year))matchesByYear.set(year,[]);matchesByYear.get(year).push(e);}for(const h of s.world?.history||[]){if(!cupsByYear.has(h.season))cupsByYear.set(h.season,[]);cupsByYear.get(h.season).push(h);}if((matchesByYear.get(clock.season)||[]).length!==current.length)fail();
 for(let y=c.openingSeason;y<clock.season;y++){const e=m.seasons.get(y),r=s.journey.history[y-1];if(!e||JSON.stringify(e)!==JSON.stringify(seasonEvent(s,y,e.day)))fail();const a=(matchesByYear.get(y)||[]).filter(x=>x.competition==='league');const rounds=(r.clubs+r.clubs%2-1)*2,step=Math.min(7,Math.max(1,Math.floor(300/rounds)));if(a.some(x=>{const m=new RegExp(`^${y}:league:${r.tier}:(\\d+)$`).exec(x.id);return !m||!int(Number(m[1]),0,rounds-1)||x.day!==(y-1)*B.SEASON_DAYS+1+B.leagueOffset(s,y)+Number(m[1])*step;})||a.filter(x=>x.home).length!==r.clubs-1||a.length!==r.played||a.reduce((n,x)=>n+x.gf,0)!==r.gf||a.reduce((n,x)=>n+x.ga,0)!==r.ga||a.filter(x=>x.gf>x.ga).length!==r.wins||a.filter(x=>x.gf===x.ga).length!==r.draws)fail();
  const cups=cupsByYear.get(y)||[];let round=0,lastCupSlot=0;for(const h of cups)for(const [i,rs] of h.rounds.entries()){const opening=h.kind==='national-super';if(!opening){round++;lastCupSlot=B.cupSlot(s,h.kind,i,round-i-1,y)+1;}const f=rs.find(f=>[f.home,f.away].includes(s.clubId));if(!f)continue;const v=m.matches.get([y,'cup',h.kind||'world',opening?1:round].join(':'));if(!v||v.day!==(y-1)*B.SEASON_DAYS+1+(opening?0:B.leagueOffset(s,y)+(rounds-1)*step+B.cupOffset(s,lastCupSlot,y))||v.competition!==B.cupCompetition(h)||v.home!==(f.home===s.clubId)||v.gf!==(v.home?f.h:f.a)||v.ga!==(v.home?f.a:f.h))fail();}const count=cups.flatMap(h=>h.rounds).flat().filter(f=>[f.home,f.away].includes(s.clubId)).length;if(e.day!==(y-1)*B.SEASON_DAYS+1+B.leagueOffset(s,y)+(rounds-1)*step+B.cupOffset(s,lastCupSlot,y)||(matchesByYear.get(y)||[]).filter(x=>x.competition!=='league').length!==count)fail();
 }
 if(m.seasons.size!==clock.season-c.openingSeason)fail();
}
function finance(s){return model(s)?.money||new Map();}
function staffName(s,k,appointment){let h=s.seed>>>0;for(const x of k+':'+appointment.id+':r25.9')h=Math.imul(h^x.charCodeAt(0),16777619)>>>0;const first=['Alex','Daniel','Marco','Robin','Adrian','Sam','Luca','Nico'],last=['Marin','Costa','Vega','Ionescu','Silva','Novak','Rossi','Meyer'];return first[h%first.length]+' '+last[(h>>>8)%last.length];}
function advancedView(s,m,day){if(!s.clubAdvanced)return {active:false,canEnable:advancedBoundary(s)};return {active:true,canEnable:false,day,priority:m.coachPriority,priorities:priorities.slice(),...(s.worldEvolution?{specialist:specialist(s,day)??null,candidates:staffCandidates(s,day),canContract:mutable(s)&&m.levels.coach>0&&!specialist(s,day)}:{}),...(medicalBoundary(s)?{medical:B.medicalSpecialist(s,day)??null,medicalCandidates:medicalCandidates(s,day),canMedicalContract:mutable(s)&&m.levels.physio>0&&!B.medicalSpecialist(s,day)}:{}),staff:staffTargets.map(k=>({target:k,level:m.levels[k],...(m.appointments.has(k)?{name:staffName(s,k,m.appointments.get(k)),since:m.appointments.get(k).day}: {})})),projects:[...m.pending.values()].map(p=>({...p,remaining:Math.max(0,p.dueDay-day),ready:day>=p.dueDay})),history:[...m.projects.values()].filter(p=>p.completedDay!==null).slice(-8).reverse().map(p=>({...p})),completed:[...m.projects.values()].filter(p=>p.completedDay!==null).length,canManage:mutable(s)};}
// Same replay owns the project's cost, upkeep and actual matchday receipts.
function servicesView(s,m,day){
 if(!servicesBoundary(s))return null;
 const level=m.levels.services||0,project=m.pending.get('facility'),pending=project?.target==='services'?{...project,remaining:Math.max(0,project.dueDay-day),ready:day>=project.dueDay}:null;
 const perHome=serviceReceipt(Math.min(capacity(m.levels),m.fans)),perCup=serviceReceipt(Math.min(capacity(m.levels),Math.floor(m.fans*1.25))),cost=specs.services.cost,upkeep=upkeepRates.services;
 const homeMatches=s.teams.length-1,annualNet=homeMatches*perHome-13*upkeep;
 let income=0,seasonIncome=0;for(const e of m.money.values())if(e.kind==='matchdayIncome'){income+=e.amount;if(yr(e.day)===yr(day))seasonIncome+=e.amount;}
 return {level,pending,cost,upkeep,days:projectDays('services',{services:0}),affordable:spendable(s)>=cost,busy:!!project,canOrder:mutable(s)&&!project&&!level&&spendable(s)>=cost,canClose:mutable(s)&&!project&&!!level,perHome,perCup,homeMatches,annualNet,paybackSeasons:annualNet>0?Math.ceil(cost/annualNet):null,income,seasonIncome};
}
function investmentView(s,m,k){
 const level=m.levels[k],three=tierDecision(s,k),to=nextLevel(k,level,three),down=lowerLevel(k,level,three),cost=to===null?null:upgradeCost(k,level,to);
 return {target:k,level,max:specs[k].max,visibleLevel:three?visibleLevel(k,level):level,visibleMax:three?3:specs[k].max,nextVisibleLevel:to===null?null:three?visibleLevel(k,to):to,ruleOf3:three,cost,delta:to===null?0:to-level,affordable:cost!==null&&cost<=spendable(s),...(s.clubAdvanced?{days:to===null?0:upgradeDays(k,level,to),busy:m.pending.has(group(k))}:{}),...(s.finance?.economyStartDay!==undefined?{extraUpkeep:(to===null?0:to-level)*upkeepRates[k],downUpkeep:(down===null?0:level-down)*upkeepRates[k],downVisibleLevel:down===null?null:three?visibleLevel(k,down):down,canDownsize:!!s.clubAdvanced&&down!==null&&!m.pending.has(group(k))&&!(k==='coach'&&level===1&&specialist(s))&&!(k==='physio'&&level===1&&B.medicalSpecialist(s,dayOf(s)))}:{})};
}
// Advisory only: earliest possible completion of already paid projects.
function pendingUpkeep(c,dueDay){
 return (c.advanced?.projects||[]).reduce((sum,p)=>sum+(p.dueDay<dueDay?(p.level-c.levels[p.target])*upkeepRates[p.target]:0),0);
}
const dayOf=s=>B.clock(s).day;
// Separate comparison only; conservative finance outlook still excludes bonuses.
function commercialView(s,m,day,contract){
 const year=yr(day),end=year*B.SEASON_DAYS,dues=Math.floor(end/PERIOD)-Math.floor(day/PERIOD);
 const league=B.calendar(s).filter(x=>x.competition==='league'&&x.fixture&&!x.result&&x.day>=day&&x.day<=end);
 const home=league.filter(x=>x.fixture.home===s.clubId).length,games=league.length,attendance=Math.min(capacity(m.levels),m.fans);
 const plans=sponsorPlans(s).map(plan=>offer(plan,m.reputation,s)),local=plans.find(x=>x.plan==='local');
 const compare=x=>{const perHome=x.plan==='attendance'?attendanceReceipt(attendance):0,scenarioWins=Math.floor(games/2),floor=x.period*dues,example=floor+perHome*home+x.win*scenarioWins;
  const gap=Math.max(0,(local.period-x.period)*dues),perEvent=perHome||x.win;
  return {floor,example,perHome,scenarioWins,breakEven:gap===0?0:perEvent?Math.ceil(gap/perEvent):null};
 };
 const received={fixed:0,bonus:0},revenue={tickets:0,services:0,total:0};
 for(const e of s.finance.entries)if(yr(e.day)===year){if(e.kind==='sponsorIncome')received.fixed+=e.amount;else if(e.kind==='sponsorWin'||e.kind==='sponsorAttendance')received.bonus+=e.amount;else if(e.kind==='gate')revenue.tickets+=e.amount;else if(e.kind==='matchdayIncome')revenue.services+=e.amount;}
 revenue.total=revenue.tickets+revenue.services+received.fixed+received.bonus;
 return {dues,home,games,attendance,received,revenue,reference:m.observation.reference,recentHome:m.observation.recentHome.slice().reverse(),offers:plans.map(x=>({...x,...compare(x)})),active:contract?compare(contract):null};
}
function view(s){if(!s.clubBasic)return null;const m=model(s,attendanceBoundary(s)),c=s.clubBasic,day=B.clock(s).day,contract=m.contracts.get(yr(day)),stadium=investmentView(s,m,'stadium'),nextCapacity=stadium.cost===null?null:capacity({stadium:m.levels.stadium+stadium.delta});const commercial=attendanceBoundary(s)?commercialView(s,m,day,contract):null;return {nextCapacity,ruleOf3:ruleOf3Boundary(s),...(commercial?{commercial}:{}),advanced:advancedView(s,m,day),levels:{...m.levels},capacity:capacity(m.levels),supporters:m.fans,stadiumProjection:stadium.cost!==null?stadiumProjection(capacity(m.levels),m.fans,ticketPrice(s),stadium.cost,nextCapacity):null,reputation:m.reputation,lastAttendance:m.lastAttendance,...(servicesBoundary(s)?{services:servicesView(s,m,day)}:{}),canManage:mutable(s),canSignSponsor:sponsorMutable(s),investments:Object.keys(specs).filter(k=>k!=='services').map(k=>investmentView(s,m,k)),sponsor:contract?{...contract,expiresSeason:yr(day)}:null,sponsors:commercial?commercial.offers:sponsorPlans(s).map(plan=>offer(plan,m.reputation,s)),recentInvestments:c.events.filter(e=>e.kind==='investment').slice(-5).reverse(),trainingBonus:(m.levels.training-1)*10+m.levels.coach*10,injuryReduction:(m.levels.medical-1)+m.levels.physio*2,academyBonus:(m.levels.academy-1)*2,scoutingLevel:m.levels.scout};}
return Object.freeze({VERSION,academyCost,academyUpkeep,commercialBaseline,spendable,upkeepSchedule,pendingUpkeep,stadiumProjection,visibleLevel,ruleOf3Boundary,ruleOf3Edition,servicesEdition,serviceReceipt,attendanceEdition,attendanceBoundary,attendanceReceipt,ensureSponsor,advancedBoundary,coachRate,boundary,enable,command,advance,validate,finance,view});
});
