/* Squad Basic: deterministic player development, simple contracts, payroll obligations. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r23-match.js'):root.MFR23Match,n?require('./r24-calendar.js'):root.MFWCalendar,n?require('./r24-club.js'):root.MFWClub);if(n)module.exports=api;else root.MFWSquad=api;})(globalThis,function(M,B,H){
'use strict';
const ECON=H.globalEconomy;
const VERSION=1,PERIOD=30,INTERVAL=28,MAX_GAINS=3,DEVELOPMENT_VERSION=1;
// R25.1: existing attributes and broad positions remain authoritative. Specialization
// training is available in every unified career, with no edition selector or migration.
const skills=Object.freeze({GK:Object.freeze(['save','stamina']),DEF:Object.freeze(['defend','pace','pass','finish','stamina']),MID:Object.freeze(['pass','defend','finish','stamina']),FWD:Object.freeze(['finish','pace','pass','stamina'])});
const skillFocus=f=>typeof f==='string'&&f.startsWith('skill-')?f.slice(6):null;
const individualFocuses=(s,p)=>['team',...focuses,...(s.basicEdition?(skills[p.role]||[]).map(k=>'skill-'+k):[])];
// The same selection contract applies to active and temporarily loaned profiles.
const validSelection=(s,p,v)=>!!v&&individualFocuses(s,p).includes(v.focus)&&(!skillFocus(v.focus)||s.squad.developmentVersion===DEVELOPMENT_VERSION)&&(v.intensity===undefined||!!s.squad.dynamics&&intensities.includes(v.intensity));
const intensities=Object.freeze(['light','normal','intense']),personalities=Object.freeze(['competitive','collective','resilient']);
const focuses=Object.freeze(['balanced','attack','defence','fitness','recovery']);
const integer=n=>Number.isSafeInteger(n),inRange=(n,a,b)=>integer(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('squadState');};
const season=s=>B.clock(s).season,own=s=>s.teams.find(t=>t.id===s.clubId).players;
const mutable=s=>['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete');
const boundary=s=>!!s.finance&&!s.squad&&mutable(s);
function hash(s,id){let h=s.seed>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
// New agreements only; existing signed wages and payroll records remain unchanged.
function wage(p,s,version=s?.basicEdition?2:1){const q=p.ability??M.quality(p);return Math.max(10,Math.min(48,ECON.cost(Math.round(q/2+(version===2?Math.max(0,q-44)*.22:0)),s)));}
const wagePercentages=[90,95,100,105,110];
const wageFloor=years=>({1:110,2:100,3:90})[years];
const wageAt=(p,s,pct)=>Math.max(10,Math.min(48,Math.round(wage(p,s)*pct/100)));
function negotiatedWage(p,s,years,pct){if(!inRange(years,1,3)||!wagePercentages.includes(pct)||wageAt(p,s,pct)<wageAt(p,s,wageFloor(years)))throw Error('negotiationWage');return wageAt(p,s,pct);}
const renewalQuote=(day,p,old)=>JSON.stringify([day,p.id,p.age,p.ability??M.quality(p),old.expires,old.wage]);
function renewAdvanced(s,p,v,a,expires){const day=B.clock(s).day,old={expires:v.expires,wage:v.wage};if(a.quote!==renewalQuote(day,p,old))throw Error('offerExpired');const agreed=negotiatedWage(p,s,a.years,a.wagePercent);s.marketAdvanced.renewals.push({day,id:p.id,age:p.age,ability:M.quality(p),old,years:a.years,wagePercent:a.wagePercent,wage:agreed,expires,quote:a.quote,dealCount:s.marketBasic.deals.length});v.expires=expires;v.wage=agreed;}
function validateNegotiation(s){const n=s.marketAdvanced;if(n===undefined)return;const now=season(s),day=B.clock(s).day,deals=s.marketBasic?.deals;if(!n||n.version!==1||!s.basicEdition||!s.marketTerms||!Array.isArray(deals)||!inRange(n.openingDay,s.marketTerms.openingDay,day)||!inRange(n.firstDeal,s.marketTerms.firstDeal,deals.length)||deals.slice(0,n.firstDeal).some(d=>d.day>n.openingDay)||deals.slice(n.firstDeal).some(d=>d.day<n.openingDay)||!Array.isArray(n.renewals))fail();let last=n.openingDay,lastCount=n.firstDeal;const latest=new Map();for(const r of n.renewals){if(!r||!inRange(r.day,last,day)||typeof r.id!=='string'||!r.id.includes(':')||!inRange(r.age,17,35)||!inRange(r.ability,15,95)||!inRange(r.dealCount,lastCount,deals.length)||deals.slice(0,r.dealCount).some(d=>d.day>r.day)||deals.slice(r.dealCount).some(d=>d.day<r.day))fail();const y=Math.floor((r.day-1)/B.SEASON_DAYS)+1;if(!inRange(r.old?.expires,y,y+2)||!inRange(r.old?.wage,10,48)||!inRange(r.years,1,3)||r.expires!==y+r.years-1||r.expires<=r.old.expires||r.quote!==renewalQuote(r.day,r,r.old))fail();try{if(r.wage!==negotiatedWage(r,s,r.years,r.wagePercent))fail();}catch(e){fail();}const prior=latest.get(r.id);if(prior&&!deals.slice(prior.dealCount,r.dealCount).some(d=>d.in?.id===r.id||d.out?.id===r.id)&&(r.old.expires!==prior.expires||r.old.wage!==prior.wage))fail();latest.set(r.id,r);last=r.day;lastCount=r.dealCount;}
 for(const d of deals.slice(n.firstDeal)){if(!d.negotiation||!d.in)continue;const v=s.squad.players[d.in.id],i=deals.indexOf(d),r=latest.get(d.in.id);if(v&&!deals.slice(i+1).some(x=>x.in?.id===d.in.id||x.out?.id===d.in.id)&&(!r||r.dealCount<=i)&&(v.expires!==d.terms.contractEnd||v.wage!==d.terms.wage))fail();}for(const [id,r] of latest){const v=s.squad.players[id];if(v&&!deals.slice(r.dealCount).some(d=>d.in?.id===id||d.out?.id===id)&&(v.expires!==r.expires||v.wage!==r.wage))fail();}}
function profile(s,p){const q=M.quality(p),h=hash(s,p.id);return {potential:Math.min(95,q+(p.age<=23?8+h%13:p.age<=28?3+h%6:0)),form:50,morale:65,focus:'team',progress:0,gains:0,wage:wage(p,s),expires:season(s)+1+h%2};}
// Stable learning aptitude uses career seed and player ID, not mutable ability,
// club membership, current season or the match RNG. Only the matching new focus benefits.
function aptitude(s,p){const list=skills[p.role];return list[hash(s,p.id+':r25.1:learning')%list.length];}
// R25.3 personality is a stable projection, private to the senior squad. No extra RNG.
function personality(s,p){return personalities[hash(s,p.id+':r25.3:personality')%personalities.length];}
function intensity(s,v){return v.intensity??s.squad.dynamics?.intensity??'normal';}
const safeIntensity=(mode,energy)=>mode==='intense'&&energy<60?'light':mode;
function dynamicsView(s,p){const v=s.squad.players[p.id],kind=personality(s,p),focus=v.focus==='team'?s.squad.teamFocus:v.focus;return {active:!!s.squad.dynamics,personality:kind,selection:v.intensity??'team',intensity:intensity(s,v),effectiveIntensity:safeIntensity(intensity(s,v),p.energy),recovery:focus==='recovery',energy:p.energy,morale:v.morale,form:v.form};}
function moraleReaction(kind,outcome,minutes){return kind==='competitive'?(minutes===0?-2:minutes>=45?1:0):kind==='collective'?(outcome===1?1:outcome===-1?-1:0):kind==='resilient'&&outcome===-1?1:0;}
function sportProfile(p){const list=skills[p.role]||[];const strengths=list.slice().sort((a,b)=>p[b]-p[a]||list.indexOf(a)-list.indexOf(b)).slice(0,2).map(attribute=>({attribute,value:p[attribute]}));const alternatives=p.role==='GK'?[]:['DEF','MID','FWD'].filter(role=>role!==p.role).map(role=>({role,ovr:M.quality({...p,role})})).sort((a,b)=>b.ovr-a.ovr||a.role.localeCompare(b.role));return {primaryRole:p.role,strengths,alternatives};}
function trainingAttribute(p,focus){return skillFocus(focus)||(focus==='fitness'?'stamina':focus==='attack'?(p.role==='GK'?'pass':'finish'):focus==='defence'?(p.role==='GK'?'save':'defend'):focus==='recovery'?null:({GK:'save',DEF:'defend',MID:'pass',FWD:'finish'}[p.role]));}
function gainLimit(p,v,s){return v.training?H.trainingLimit(s,p.age):MAX_GAINS;}
// A downgrade stops further gains without erasing attributes already earned this season.
function validGains(s,p,v){
 if(inRange(v.gains,0,v.training?6:MAX_GAINS))return true;
 if(v.training?.facilityCredit===undefined||s.squad.trainingBonusVersion!==1||!inRange(v.gains,7,8)||p.age>23)return false;
 if(v.gains<=gainLimit(p,v,s))return true;
 const {day,seasonDay}=B.clock(s),start=day-seasonDay+1;
 let level=1;
 for(const e of s.clubBasic.events){
  if(e.target!=='training'||!['completion','investment','downsizing'].includes(e.kind))continue;
  if(e.day>=start&&v.gains<=H.trainingLimit(s,p.age,level))return true;
  level=e.level;
 }
 return false;
}
function gainBlock(p,v,attr,s){if(p.age>=(v.training?36:30))return 'age';if(v.gains>=gainLimit(p,v,s))return 'season-limit';if(p[attr]>=95)return 'attribute-limit';if(M.quality({...p,[attr]:p[attr]+1})>v.potential)return 'potential';return null;}
function development(s,p){const v=s.squad?.players[p.id];if(!s.basicEdition||!v)return null;const focus=v.focus==='team'?s.squad.teamFocus:v.focus,attr=trainingAttribute(p,focus),special=skillFocus(focus),talent=aptitude(s,p);return {...sportProfile(p),aptitude:talent,individualFocuses:individualFocuses(s,p),targets:skills[p.role].map(attribute=>({attribute,value:p[attribute],nextOvr:p[attribute]<95?M.quality({...p,[attribute]:p[attribute]+1}):M.quality(p),bonus:attribute===talent?25:0,blocked:gainBlock(p,v,attribute,s)})),focus,attribute:attr,attributeValue:attr===null?null:p[attr],potential:v.potential,ovr:M.quality(p),progress:v.progress,target:INTERVAL,gains:v.gains,gainLimit:Math.max(v.gains,gainLimit(p,v,s)),...(v.training?{evolution:true}:{}),bonus:special===talent?25:0,blocked:attr===null?null:gainBlock(p,v,attr,s),injuryDays:B.status(s,p.id).injuryDays};}
function enable(s){if(!boundary(s))throw Error('squadBoundary');s.squad={version:VERSION,openingDay:B.clock(s).day,teamFocus:'balanced',cohesion:50,players:Object.fromEntries(own(s).map(p=>[p.id,profile(s,p)])),payroll:[],arrears:0};}
// R25.10.10: bounded weekly programme and individual preparation, versioned
// separately from the legacy training and wage history. No wall clock or RNG.
const sessions=Object.freeze(['team','technical','tactical','fitness','recovery','rest']);
const defaultWeek=Object.freeze(['recovery','team','technical','tactical','fitness','recovery','rest']);
// Three optional weekly shortcuts, using only existing sessions and sporting rules.
// A customized week is still valid, not a fourth purchasable tier.
const trainingPresets=Object.freeze({
 basic:Object.freeze(['recovery','team','technical','rest','tactical','recovery','rest']),
 medium:defaultWeek,
 advanced:Object.freeze(['recovery','team','technical','tactical','fitness','technical','rest'])
});
const trainingPresetOf=week=>Object.keys(trainingPresets).find(k=>trainingPresets[k].every((v,i)=>week?.[i]===v))??null;
const trainingPresetCanManage=s=>!!s.squad?.trainingEvolution&&(mutable(s)||s.phase==='complete'&&s.world?.current?.status==='ready');
const talks=Object.freeze(['praise','support','challenge']);
const mentalKeys=Object.freeze(['technique','decisions','composure']);
function attributesOf(p){return {technique:Math.round((p.pass+p.pace+p.finish)/3),decisions:Math.round((p.pass+p.defend+p.stamina)/3),composure:Math.round((p.finish+p.save+p.pass)/3)};}
function trainingProfile(p){return {...attributesOf(p),sharpness:70,load:Math.round((100-p.energy)/2),recentMinutes:45,xp:{technique:0,decisions:0,composure:0},gains:0,talkDay:0,lastTalk:null};}
function validTrainingProfile(s,v,optional=false){const x=v?.training;if(x===undefined)return optional||!s.squad?.trainingEvolution;return !!s.squad?.trainingEvolution&&!!x&&Object.keys(x).length===(x.facilityCredit===undefined?10:11)&&(x.facilityCredit===undefined||s.squad.trainingBonusVersion===1&&inRange(x.facilityCredit,0,9))&&mentalKeys.every(k=>inRange(x[k],15,95))&&inRange(x.sharpness,0,100)&&inRange(x.load,0,100)&&inRange(x.recentMinutes,0,90)&&inRange(x.gains,0,4)&&!!x.xp&&Object.keys(x.xp).length===3&&mentalKeys.every(k=>inRange(x.xp[k],0,27))&&inRange(x.talkDay,0,s.squad.trainingEvolution.throughDay)&&((x.talkDay===0&&x.lastTalk===null)||(x.talkDay>0&&talks.includes(x.lastTalk)));}
function enableTrainingEvolution(s){if(!s.basicEdition||s.matchEvolution!==1||!s.squad||s.squad.trainingEvolution)throw Error('training');const day=B.clock(s).day;s.squad.trainingEvolution={version:1,openingDay:day,throughDay:day,week:defaultWeek.slice()};for(const p of own(s))s.squad.players[p.id].training=trainingProfile(p);}
function nextSession(s,day){return s.squad.trainingEvolution.week[(day-1)%7];}
function prepareSnapshot(p,v){return v?.training?Object.fromEntries(['technique','decisions','composure','sharpness','load'].map(k=>[k,v.training[k]])):{...attributesOf(p),sharpness:70,load:Math.round((100-p.energy)/2)};}
function trainingEvolutionView(s){const e=s.squad.trainingEvolution;if(!e)return null;const ps=own(s).map(p=>s.squad.players[p.id].training),avg=k=>Math.round(ps.reduce((n,x)=>n+x[k],0)/ps.length);return {...M.clone(e),canManage:trainingPresetCanManage(s),preset:trainingPresetOf(e.week),presets:Object.keys(trainingPresets),sessions:sessions.slice(),next:Array.from({length:7},(_,i)=>({day:e.throughDay+1+i,session:nextSession(s,e.throughDay+1+i)})),sharpness:avg('sharpness'),load:avg('load'),highLoad:ps.filter(x=>x.load>=70).length};}
function trainDay(s,p,v,day,healthy,allowBase){const x=v.training,selected=v.focus==='team'?s.squad.teamFocus:v.focus,session=nextSession(s,day),focus=selected==='recovery'||session==='recovery'?'recovery':session==='rest'?'rest':selected;
 const mode=safeIntensity(intensity(s,v),p.energy);if(!healthy){x.load=Math.max(0,x.load-5);x.sharpness=Math.max(0,x.sharpness-1);return;}
 if(focus==='recovery'||focus==='rest'){x.load=Math.max(0,x.load-(focus==='recovery'?9:6));x.sharpness=Math.max(0,x.sharpness-(focus==='rest'?2:1));p.energy=Math.min(100,p.energy+(focus==='recovery'?4:2));return;}
 const intensive=mode==='intense',light=mode==='light',overload=x.load>=70||p.energy<55;const units=overload?1:light?1:intensive?3:2;
 x.load=M.clamp(x.load+(session==='fitness'?3:1)+(intensive?(s.balanceCD===1?2:5):light?-4:1),0,100);
 // BAL-02. Light work helps a player regain basic match sharpness, but
 // playing time or a regular session is needed to build on it. Do not
 // penalise a player who is automatically protected from intense work.
 const lightWork=s.tacticalContextVersion===1&&light&&intensity(s,v)==='light';
 const rhythm=overload?0:lightWork?(x.sharpness<70?1:0):session==='tactical'?3:2;
 x.sharpness=M.clamp(x.sharpness+rhythm,0,100);
 p.energy=M.clamp(Number((p.energy+(overload||light?1:intensive?-2:-1)).toFixed(2)),0,100);
 const attr=trainingAttribute(p,focus);
 if(allowBase&&attr&&!gainBlock(p,v,attr,s)&&(session!=='fitness'||attr==='stamina')){
  const bonus=H.trainingPoints(s),carry=bonus>0&&H.trainingPolicy(s);
  const rate=s.clubBasic?H.coachRate(s,p,day)+(carry?0:bonus):0;
  v.progress+=units+Math.floor(day*rate/10)-Math.floor((day-1)*rate/10)+(skillFocus(focus)===aptitude(s,p)&&day%4===0?1:0);
  // Keep the coach calendar. Accumulate facility tenths only on eligible days.
  if(carry){
   s.squad.trainingBonusVersion=1;
   const credit=(x.facilityCredit??0)+bonus;
   v.progress+=Math.floor(credit/10);
   x.facilityCredit=credit%10;
  }
  if(v.progress>=INTERVAL){v.progress-=INTERVAL;p[attr]++;v.gains++;}
 }
 const mental=session==='technical'?'technique':session==='tactical'?'decisions':session==='team'?'composure':null;
 if(mental&&!overload&&p.age<36&&x.gains<4&&x[mental]<Math.min(95,Math.max(v.potential+5,attributesOf(p)[mental]+(p.age<=23?12:6)))){x.xp[mental]+=units;if(x.xp[mental]>=INTERVAL){x.xp[mental]-=INTERVAL;x[mental]++;x.gains++;}}
}
function advanceTrainingEvolution(before,after,newSeason,fresh){const e=after.squad.trainingEvolution;if(!e)return;const now=B.clock(after).day;
 if(newSeason){e.throughDay=now;for(const p of own(after)){const v=after.squad.players[p.id],x=v.training??(v.training=trainingProfile(p));x.gains=0;delete x.facilityCredit;x.xp={technique:0,decisions:0,composure:0};x.load=0;x.sharpness=65;x.recentMinutes=45;x.talkDay=0;x.lastTalk=null;}return;}
 for(const p of own(after)){const v=after.squad.players[p.id],x=v.training??(v.training=trainingProfile(p));for(const f of fresh){const m=f.competition==='league'?after.match:after.world?.current?.match;if(!m)continue;const side=m.home.id===after.clubId?'home':'away',index=m[side].players.findIndex(q=>q.id===p.id);const mp=m[side].players[index];const minutes=mp?Math.max(0,mp.minutes-(m.origin?.sides[side]?.minutes[index]??mp.minutes)):0;x.recentMinutes=Math.round((x.recentMinutes*2+minutes)/3);x.sharpness=M.clamp(x.sharpness+(minutes>=45?5:minutes>0?2:-2),0,100);x.load=M.clamp(x.load+Math.round(minutes/6),0,100);if(minutes===0&&x.recentMinutes<25&&personality(after,p)==='competitive'&&!B.status(after,p.id).injuryDays)v.morale=Math.max(0,v.morale-1);}}
 // Cup clock can return to league day when the bracket closes. The watermark
 // prevents duplicate sessions. No off-season catch-up, no training in live/report.
 const c=after.world?.current,ready=c?c.status==='ready':after.phase==='ready';if(!ready||now<=e.throughDay)return;
 for(const p of own(after)){const v=after.squad.players[p.id],until=Math.max(before.basic.availability[p.id]?.until||0,after.basic.availability[p.id]?.until||0),cp=c?.teams.find(t=>t.id===after.clubId)?.players.find(q=>q.id===p.id);if(cp){const prior=before.world?.current;if(prior&&prior.kind===c.kind)p.energy=cp.energy;else if(prior)p.energy=prior.teams.find(t=>t.id===after.clubId)?.players.find(q=>q.id===p.id)?.energy??p.energy;}for(let day=e.throughDay+1;day<=now;day++)trainDay(after,p,v,day,day>=until,!c);if(cp)cp.energy=p.energy;}
 e.throughDay=now;if(after.squad.teamFocus==='balanced'&&after.marketDay===undefined&&e.throughDay-(before.marketDay!==undefined?B.leagueDay(before,before.round-1):before.squad.trainingEvolution.throughDay)>=5)after.squad.cohesion=Math.min(100,after.squad.cohesion+1);
}
function command(s,a){const cupReady=s.phase==='complete'&&s.world?.current?.status==='ready'&&['training-week','training-preset','player-talk'].includes(a.type);if(!s.squad||!mutable(s)&&!cupReady)throw Error('squadBoundary');const q=s.squad;
 if(a.type==='training-preset'){if(!q.trainingEvolution||!Object.hasOwn(trainingPresets,a.preset))throw Error('training');q.trainingEvolution.week=trainingPresets[a.preset].slice();return;}
 if(a.type==='training-week'){if(!q.trainingEvolution||!inRange(a.day,0,6)||!sessions.includes(a.session))throw Error('training');q.trainingEvolution.week[a.day]=a.session;return;}
 if(a.type==='player-talk'){const p=own(s).find(p=>p.id===a.id),v=p&&q.players[p.id],x=v?.training,day=B.clock(s).day;if(!x||!talks.includes(a.message)||x.talkDay&&day-x.talkDay<14)throw Error('training');const delta=a.message==='praise'?(v.form>=60?5:-3):a.message==='support'?(v.morale<65?6:1):v.form<55?(personality(s,p)==='competitive'?5:2):-4;v.morale=M.clamp(v.morale+delta,0,100);x.talkDay=day;x.lastTalk=a.message;return;}
if(a.type==='team-intensity'){if(!s.basicEdition||!intensities.includes(a.intensity))throw Error('training');q.dynamics??={version:1,intensity:'normal'};q.dynamics.intensity=a.intensity;return;}if(a.type==='squad-training'){if(!focuses.includes(a.focus))throw Error('training');if(q.teamFocus!==a.focus)for(const v of Object.values(q.players))if(v.focus==='team')v.progress=0;q.teamFocus=a.focus;return;}
 if(a.type==='renew-expiring'){if(s.marketAdvanced)throw Error('negotiationWage');for(const p of own(s)){const v=q.players[p.id];if(v.expires===season(s)&&p.age<36&&!s.marketBasic?.deals.some(d=>d.season===season(s)&&d.kind==='loan'&&d.in?.id===p.id)){v.expires=season(s)+1;v.wage=wage(p,s);}}return;}
 const p=own(s).find(p=>p.id===a.id),v=p&&q.players[p.id];if(!v)throw Error('squadPlayer');
 if(a.type==='player-intensity'){if(!s.basicEdition||!['team',...intensities].includes(a.intensity))throw Error('training');if(a.intensity==='team')delete v.intensity;else{q.dynamics??={version:1,intensity:'normal'};v.intensity=a.intensity;}}
 else if(a.type==='player-training'){if(!individualFocuses(s,p).includes(a.focus))throw Error('training');if(skillFocus(a.focus))q.developmentVersion=DEVELOPMENT_VERSION;if(v.focus!==a.focus){v.focus=a.focus;v.progress=0;}}
 else if(a.type==='renew-contract'){if(p.age>=36||!inRange(a.years,1,3))throw Error('contract');const expires=season(s)+a.years-1;if(expires<=v.expires)throw Error('contract');if(s.marketAdvanced)renewAdvanced(s,p,v,a,expires);else{if(a.wagePercent!==undefined||a.quote!==undefined)throw Error('negotiationBoundary');v.expires=expires;v.wage=wage(p,s);}}
 else throw Error('command');
}
function expired(s,p){return !!s.squad&&s.squad.players[p.id]?.expires<season(s);}
const potential=(s,p)=>s.squad?.players[p.id]?.potential??95;
// MGMT-19. Project sessions on demand from the last settled senior fixture.
// Reading a lineup or resuming a live match never consumes a training day.
function aiTrainingActive(s){
 return s.globalEconomyVersion===1&&!!s.squad?.trainingEvolution&&
  integer(s.followOnFromSeason)&&s.followOnFromSeason<=(s.journey?.season??1);
}
// MGMT-20. Bring forward ONE point already earned under ageRoster.
// Only after the last window: no change of ownership or minute reset can
// move a credited player to a different club before annual settlement.
function aiGrowthOpen(s){
 return aiTrainingActive(s)&&s.round>B.transferWindows(s)[1][1];
}
function aiGrowthSkill(s,p,previous=p[trainingAttribute(p,'balanced')]){
 if(p.age>27||p.minutes<(p.age<=23?900:1350))return null;
 const attr=trainingAttribute(p,'balanced');
 if(!attr||!inRange(previous,15,94))return null;
 const cap=s.marketBasic.potential[p.id]??95;
 if(M.quality({...p,[attr]:previous})>=cap||M.quality({...p,[attr]:previous+1})>cap)return null;
 // Manager loans go back before annual development, under their own profile.
 if(s.marketBasic.deals.some(d=>d.season===(s.journey?.season??1)&&d.kind==='loan'&&d.out?.id===p.id))return null;
 return attr;
}
function advanceAISeniors(s){
 if(!aiGrowthOpen(s))return;
 for(const t of s.teams)if(t.id!==s.clubId)for(const p of t.players){
  if(Object.hasOwn(s.squad.aiGrowth??{},p.id))continue;
  const attr=aiGrowthSkill(s,p);
  if(!attr)continue;
  (s.squad.aiGrowth??={})[p.id]=p[attr];
  p[attr]++;
 }
}
function reconcileAISeniors(s,settle=false){
 const records=s.squad?.aiGrowth;
 if(records===undefined)return;
 if(!records||Object.getPrototypeOf(records)!==Object.prototype||!aiGrowthOpen(s))fail();
 let count=0;
 for(const t of s.teams)if(t.id!==s.clubId)for(const p of t.players){
  if(!Object.hasOwn(records,p.id))continue;
  const previous=records[p.id],attr=aiGrowthSkill(s,p,previous);
  if(!attr||p[attr]!==previous+1)fail();
  if(settle)p[attr]=previous;
  count++;
 }
 if(!count||count!==Object.keys(records).length)fail();
 if(settle)delete s.squad.aiGrowth;
}
function aiSnapshot(s,p,day){
 const x=s.squad?.aiPreparation?.[p.id];
 if(!x||!integer(day))return prepareSnapshot(p,null);
 let {sharpness,load}=x;
 const week=x.minutes?trainingPresets.medium:trainingPresets.basic;
 for(let d=x.day+1;d<=day;d++){
  if(d<x.until){load=Math.max(0,load-5);sharpness=Math.max(0,sharpness-1);continue;}
  const session=load>=70||p.energy<55?'recovery':week[(d-1)%7];
  const rest=session==='rest',recover=session==='recovery';
  load=M.clamp(load+(rest?-6:recover?-9:session==='fitness'?4:2),0,100);
  sharpness=M.clamp(sharpness+(rest?-2:recover?-1:session==='tactical'?3:2),0,100);
 }
 return {...attributesOf(p),sharpness,load};
}
function settleAI(s,t,side,day){
 if(t.id===s.clubId||!aiTrainingActive(s)||!s.teams.some(team=>team.id===t.id)&&
  !s.journey?.inactive?.some(team=>team.id===t.id))return;
 const records=s.squad.aiPreparation??={};
 const {coach,training}=H.campusLevels(s,t.id,day);
 for(const p of t.players){
  const mp=side.players.find(q=>q.id===p.id);
  if(!mp?.preparation)continue;
  const minutes=mp.minutes-p.minutes,{sharpness,load}=mp.preparation;
  records[p.id]={day:Math.max(day,records[p.id]?.day??0),minutes,
   until:s.basic.availability[p.id]?.until||0,
   sharpness:M.clamp(sharpness+(minutes>=45?5:minutes>0?2:-2)+coach,0,100),
   load:M.clamp(load+Math.round(minutes/6)-(training-1),0,100)};
 }
}
// Domestic transfers retain the player's record. Discard departures, including
// signings by the manager, who uses the richer individual training profile.
function syncAIPreparation(s,check=false){
 const records=s.squad?.aiPreparation;
 if(records===undefined)return;
 if(!records||Object.getPrototypeOf(records)!==Object.prototype||!aiTrainingActive(s))fail();
 const ids=new Set();
 for(const t of [...s.teams,...(s.journey?.inactive??[])])if(t.id!==s.clubId)
  for(const p of t.players)ids.add(p.id);
 const end=season(s)*B.SEASON_DAYS;
 for(const id of Object.keys(records)){
  if(!ids.has(id)){if(check)fail();delete records[id];continue;}
  if(!check)continue;
  const x=records[id];
  if(!x||Object.keys(x).length!==5||!inRange(x.day,end-B.SEASON_DAYS+1,end)||
   !inRange(x.minutes,0,90)||!inRange(x.sharpness,0,100)||!inRange(x.load,0,100)||
   !(x.until===0||inRange(x.until,x.day+1,x.day+28)))fail();
 }
}
function matchTeam(s,t,xi,evolution=false,day){
 const training=s.coaching?.training?.[t.id];
 if(training&&evolution&&t.id!==s.clubId)return {...t,players:t.players.map(p=>{
  const preparation=aiSnapshot(s,p,day),x=training.players[p.id];
  if(x){
   preparation.load=M.clamp(preparation.load+(x.load??0),0,100);
   for(const k of ['technique','decisions','composure'])preparation[k]=M.clamp(preparation[k]+(x.gain??0),1,95);
  }
  return {...p,preparation};
 })};
 if(!s.squad||t.id!==s.clubId)return evolution?{...t,players:t.players.map(p=>({...p,preparation:aiSnapshot(s,p,day)}))}:t;return {...t,players:t.players.map(p=>{const v=s.squad.players[p.id];const current=own(s).find(x=>x.id===p.id);return {...p,...(evolution?{preparation:prepareSnapshot(current,v)}:{}),...Object.fromEntries(['pace','pass','defend','finish','save','stamina'].map(k=>[k,current[k]])),conditionFactor:Number(M.clamp(1+(v.form-50)/1600+(v.morale-65)/2000+(s.squad.cohesion-50)/2000+(s.managementBasic?.captain&&xi?.includes(s.managementBasic.captain) ? .005 : 0),.94,1.06).toFixed(4))};})};}
function training(s,p,v,days){const focus=v.focus==='team'?s.squad.teamFocus:v.focus;if(!days)return;const healthyDays=days;if(s.clubBasic){const rate=s.clubBasic.levels.training-1+H.coachRate(s,p),day=B.clock(s).day;days+=Math.floor(day*rate/10)-Math.floor((day-days)*rate/10);}if(focus==='recovery'){p.energy=Math.min(100,p.energy+days);v.progress=0;return;}
 // Intensity is independent of skill, facilities and aptitude. It changes real energy
 // even for older/capped players. Recovery focus supersedes intensity.
 if(s.squad.dynamics){const mode=safeIntensity(intensity(s,v),p.energy),day=B.clock(s).day,delta=Math.floor(day/3)-Math.floor((day-healthyDays)/3);if(mode==='light'){days-=delta;p.energy=Math.min(100,Number((p.energy+healthyDays).toFixed(2)));}else if(mode==='intense'){days+=delta;p.energy=Math.max(0,Number((p.energy-2*healthyDays).toFixed(2)));}}
 if(v.gains>=MAX_GAINS||p.age>=30)return;
 const attr=trainingAttribute(p,focus),special=skillFocus(focus);if(special){if(gainBlock(p,v,attr,s))return;if(special===aptitude(s,p)){const day=B.clock(s).day;days+=Math.floor(day/4)-Math.floor((day-healthyDays)/4);}}v.progress+=days;
 while(v.progress>=INTERVAL&&v.gains<MAX_GAINS){if(special&&gainBlock(p,v,attr,s))break;v.progress-=INTERVAL;const old=p[attr];p[attr]=Math.min(95,old+1);if(M.quality(p)>v.potential)p[attr]=old;if(p[attr]>old)v.gains++;}
 v.progress%=INTERVAL;
}
function advance(before,after,a){if(!before.squad)return;const q=after.squad,oldPlayers=new Map(own(before).map(p=>[p.id,p])),newSeason=season(after)!==season(before),from=B.clock(before).day,to=B.clock(after).day;
 const settled=!newSeason&&(before.round!==after.round||(before.world?.current?.rounds.length||0)!==(after.world?.current?.rounds.length||0));const played=new Set(settled?B.calendar(before).filter(x=>x.result).map(x=>x.id):[]);const fresh=settled?B.calendar(after).filter(x=>x.result&&!played.has(x.id)&&[x.result.home,x.result.away].includes(after.clubId)):[];
 for(const x of fresh){const r=x.result,home=r.home===after.clubId,gf=home?r.h:r.a,ga=home?r.a:r.h,outcome=gf>ga?1:gf<ga?-1:0;const m=x.competition==='league'?after.match:after.world?.current?.match;const side=m&&(m.home.id===after.clubId?m.home:m.away);q.cohesion=M.clamp(q.cohesion+outcome,0,100);
  for(const p of own(after)){const v=q.players[p.id];if(!v)continue;const mp=side?.players.find(y=>y.id===p.id);const minutes=x.competition==='league'?p.minutes-(oldPlayers.get(p.id)?.minutes||0):mp?mp.minutes-(before.world?.current?.teams.find(t=>t.id===after.clubId)?.players.find(y=>y.id===p.id)?.minutes||0):0;v.form=M.clamp(v.form+(minutes>0?outcome*3+(m?.events.filter(e=>e.type==='shot'&&e.outcome==='goal'&&e.player===p.id).length||0)*2:Math.sign(50-v.form)),0,100);const reaction=q.dynamics&&!B.status(before,p.id).injuryDays?moraleReaction(personality(after,p),r.winner?(r.winner===after.clubId?1:-1):outcome,minutes):0;v.morale=M.clamp(v.morale+outcome*2+(minutes>=45?1:minutes===0?-1:0)+reaction,0,100);}
 }
 const ids=new Set(own(after).map(p=>p.id));for(const id of Object.keys(q.players))if(!ids.has(id))delete q.players[id];
 for(const p of own(after)){if(!q.players[p.id]){q.players[p.id]=profile(after,p);const prior=after.marketBasic?.potential[p.id];if(prior!==undefined)q.players[p.id].potential=Math.max(M.quality(p),prior);else if(newSeason&&after.clubBasic&&p.id.startsWith(after.clubId+':y'))q.players[p.id].potential=Math.min(95,q.players[p.id].potential+(after.clubBasic.levels.academy-1)*2);if(after.marketBasic?.deals.some(d=>d.season===season(after)&&d.kind==='loan'&&d.in?.id===p.id))q.players[p.id].expires=season(after);const deal=after.marketBasic?.deals.at(-1);if(!newSeason&&deal?.terms&&deal.in?.id===p.id&&after.marketBasic.deals.length>before.marketBasic.deals.length){q.players[p.id].expires=deal.terms.contractEnd;q.players[p.id].wage=deal.terms.wage;}}else if(newSeason){const v=q.players[p.id];v.gains=0;v.progress=0;v.form=50;v.morale=Math.round((v.morale+65)/2);}}
 if(['market-sign','recruit','market-buy','market-sell','market-free','market-loan'].includes(a.type))q.cohesion=Math.max(0,q.cohesion-3);
 if(q.trainingEvolution)advanceTrainingEvolution(before,after,newSeason,fresh);
 if(newSeason){q.cohesion=Math.round((q.cohesion+50)/2);return;}
 if(q.trainingEvolution)return;
 if(to>from&&!after.world?.current&&!before.world?.current){for(const p of own(after)){const oldUntil=before.basic.availability[p.id]?.until||0,newUntil=after.basic.availability[p.id]?.until||0;const healthy=Math.max(0,to-Math.max(from,oldUntil,newUntil));training(after,p,q.players[p.id],healthy);}
 if(Math.floor(to/INTERVAL)>Math.floor(from/INTERVAL)&&q.teamFocus==='balanced')q.cohesion=Math.min(100,q.cohesion+1);}
}
function bill(before,after,day,cash,payObligation){const q=after.squad,billed=Object.values(before.squad.players).reduce((n,p)=>n+p.wage,0),settlement=payObligation?payObligation(cash,billed,q.arrears):{paid:Math.min(cash,billed+q.arrears)},paid=settlement.paid;q.arrears+=billed-paid;q.payroll.push({day,billed,paid,arrears:q.arrears});if(q.arrears)for(const p of Object.values(q.players))p.morale=Math.max(0,p.morale-2);return paid;}
function validate(s){if(s.squad===undefined)return;syncAIPreparation(s,true);reconcileAISeniors(s);const q=s.squad,day=B.clock(s).day,now=season(s);if(q?.dynamics!==undefined&&(!s.basicEdition||!q.dynamics||Object.getPrototypeOf(q.dynamics)!==Object.prototype||q.dynamics.version!==1||!intensities.includes(q.dynamics.intensity)||Object.keys(q.dynamics).length!==2))fail();if(q?.developmentVersion!==undefined&&(!s.basicEdition||q.developmentVersion!==DEVELOPMENT_VERSION))fail();if(!s.finance||!q||q.version!==VERSION||!inRange(q.openingDay,s.finance.openingDay,day)||!focuses.includes(q.teamFocus)||!inRange(q.cohesion,0,100)||!q.players||Object.getPrototypeOf(q.players)!==Object.prototype||!Array.isArray(q.payroll)||!integer(q.arrears)||q.arrears<0)fail();
 if(q.trainingBonusVersion!==undefined&&(q.trainingBonusVersion!==1||!H.trainingPolicy(s)))fail();
 const e=q.trainingEvolution;if(e!==undefined&&(!s.basicEdition||s.matchEvolution!==1||!e||e.version!==1||Object.keys(e).length!==4||!inRange(e.openingDay,q.openingDay,e.throughDay)||!inRange(e.throughDay,1,day)||!Array.isArray(e.week)||e.week.length!==7||e.week.some(v=>!sessions.includes(v))))fail();
 const ps=own(s);if(Object.keys(q.players).length!==ps.length)fail();for(const p of ps){const v=q.players[p.id];if(!validSelection(s,p,v)||!inRange(v.potential,M.quality(p),95)||!inRange(v.form,0,100)||!inRange(v.morale,0,100)||!inRange(v.progress,0,INTERVAL-1)||!validGains(s,p,v)||!validTrainingProfile(s,v)||!inRange(v.wage,10,48)||!inRange(v.expires,now,now+2))fail();}
 let arrears=0,d=(Math.floor(q.openingDay/PERIOD)+1)*PERIOD;for(const r of q.payroll){if(!r||r.day!==d||!inRange(r.billed,180,s.rosterBasic&&r.day>s.rosterBasic.openingDay?1152:864)||!inRange(r.paid,0,r.billed+arrears)||r.arrears!==arrears+r.billed-r.paid)fail();arrears=r.arrears;d+=PERIOD;}if(d<=day||d-PERIOD>day||arrears!==q.arrears)fail();
}
function view(s){if(!s.squad)return null;const q=s.squad;return {teamFocus:q.teamFocus,cohesion:q.cohesion,...(q.trainingEvolution?{trainingEvolution:trainingEvolutionView(s)}:{}),players:M.clone(q.players),renewalWages:Object.fromEntries(own(s).map(p=>[p.id,wage(p,s)])),periodWages:Object.values(q.players).reduce((n,p)=>n+p.wage,0),arrears:q.arrears,canManage:mutable(s),recentPayroll:q.payroll.slice(-1),...(s.basicEdition?{development:Object.fromEntries(own(s).map(p=>[p.id,development(s,p)])),dynamics:{active:!!q.dynamics,intensity:q.dynamics?.intensity??'normal',players:Object.fromEntries(own(s).map(p=>[p.id,dynamicsView(s,p)]))}}:{})};}
return Object.freeze({VERSION,trainingProfile,DEVELOPMENT_VERSION,sessions,trainingPresets,trainingPresetOf,trainingPresetCanManage,talks,enableTrainingEvolution,validTrainingProfile,validGains,wageFloor,wageAt,negotiatedWage,renewalQuote,validateNegotiation,intensities,personality,moraleReaction,focuses,individualFocuses,validSelection,sportProfile,development,canManage:s=>!!s.squad&&mutable(s),wage,boundary,enable,profile,command,expired,potential,matchTeam,settleAI,syncAIPreparation,advanceAISeniors,reconcileAISeniors,advance,bill,validate,view});
});
