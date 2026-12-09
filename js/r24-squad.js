/* Squad Basic: deterministic player development, simple contracts, payroll obligations. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r23-match.js'):root.MFR23Match,n?require('./r24-calendar.js'):root.MFWCalendar);if(n)module.exports=api;else root.MFWSquad=api;})(globalThis,function(M,B){
'use strict';
const VERSION=1,PERIOD=30,INTERVAL=28,MAX_GAINS=3;
const focuses=Object.freeze(['balanced','attack','defence','fitness','recovery']);
const integer=n=>Number.isSafeInteger(n),inRange=(n,a,b)=>integer(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('squadState');};
const season=s=>B.clock(s).season,own=s=>s.teams.find(t=>t.id===s.clubId).players;
const mutable=s=>['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete');
const boundary=s=>!!s.finance&&!s.squad&&mutable(s);
function hash(s,id){let h=s.seed>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
// New agreements only; existing signed wages and payroll records remain unchanged.
function wage(p,s,version=s?.basicEdition?2:1){const q=p.ability??M.quality(p);return Math.max(10,Math.min(48,Math.round(q/2+(version===2?Math.max(0,q-44)*.22:0))));}
function profile(s,p){const q=M.quality(p),h=hash(s,p.id);return {potential:Math.min(95,q+(p.age<=23?8+h%13:p.age<=28?3+h%6:0)),form:50,morale:65,focus:'team',progress:0,gains:0,wage:wage(p,s),expires:season(s)+1+h%2};}
function enable(s){if(!boundary(s))throw Error('squadBoundary');s.squad={version:VERSION,openingDay:B.clock(s).day,teamFocus:'balanced',cohesion:50,players:Object.fromEntries(own(s).map(p=>[p.id,profile(s,p)])),payroll:[],arrears:0};}
function command(s,a){if(!s.squad||!mutable(s))throw Error('squadBoundary');const q=s.squad;if(a.type==='squad-training'){if(!focuses.includes(a.focus))throw Error('training');if(q.teamFocus!==a.focus)for(const v of Object.values(q.players))if(v.focus==='team')v.progress=0;q.teamFocus=a.focus;return;}
 if(a.type==='renew-expiring'){for(const p of own(s)){const v=q.players[p.id];if(v.expires===season(s)&&p.age<36&&!s.marketBasic?.deals.some(d=>d.season===season(s)&&d.kind==='loan'&&d.in?.id===p.id)){v.expires=season(s)+1;v.wage=wage(p,s);}}return;}
 const p=own(s).find(p=>p.id===a.id),v=p&&q.players[p.id];if(!v)throw Error('squadPlayer');
 if(a.type==='player-training'){if(a.focus!=='team'&&!focuses.includes(a.focus))throw Error('training');if(v.focus!==a.focus){v.focus=a.focus;v.progress=0;}}
 else if(a.type==='renew-contract'){if(p.age>=36||!inRange(a.years,1,3))throw Error('contract');const expires=season(s)+a.years-1;if(expires<=v.expires)throw Error('contract');v.expires=expires;v.wage=wage(p,s);}
 else throw Error('command');
}
function expired(s,p){return !!s.squad&&s.squad.players[p.id]?.expires<season(s);}
const potential=(s,p)=>s.squad?.players[p.id]?.potential??95;
function matchTeam(s,t,xi){if(!s.squad||t.id!==s.clubId)return t;return {...t,players:t.players.map(p=>{const v=s.squad.players[p.id];const current=own(s).find(x=>x.id===p.id);return {...p,...Object.fromEntries(['pace','pass','defend','finish','save','stamina'].map(k=>[k,current[k]])),conditionFactor:Number(M.clamp(1+(v.form-50)/1600+(v.morale-65)/2000+(s.squad.cohesion-50)/2000+(s.managementBasic?.captain&&xi?.includes(s.managementBasic.captain) ? .005 : 0),.94,1.06).toFixed(4))};})};}
function training(s,p,v,days){const focus=v.focus==='team'?s.squad.teamFocus:v.focus;if(!days)return;if(s.clubBasic){const rate=s.clubBasic.levels.training-1+s.clubBasic.levels.coach,day=B.clock(s).day;days+=Math.floor(day*rate/10)-Math.floor((day-days)*rate/10);}if(focus==='recovery'){p.energy=Math.min(100,p.energy+days);v.progress=0;return;}
 if(v.gains>=MAX_GAINS||p.age>=30)return;
 v.progress+=days;const attr=focus==='fitness'?'stamina':focus==='attack'?(p.role==='GK'?'pass':'finish'):focus==='defence'?(p.role==='GK'?'save':'defend'):({GK:'save',DEF:'defend',MID:'pass',FWD:'finish'}[p.role]);
 while(v.progress>=INTERVAL&&v.gains<MAX_GAINS){v.progress-=INTERVAL;const old=p[attr];p[attr]=Math.min(95,old+1);if(M.quality(p)>v.potential)p[attr]=old;if(p[attr]>old)v.gains++;}
 v.progress%=INTERVAL;
}
function advance(before,after,a){if(!before.squad)return;const q=after.squad,oldPlayers=new Map(own(before).map(p=>[p.id,p])),newSeason=season(after)!==season(before),from=B.clock(before).day,to=B.clock(after).day;
 const settled=!newSeason&&(before.round!==after.round||(before.world?.current?.rounds.length||0)!==(after.world?.current?.rounds.length||0));const played=new Set(settled?B.calendar(before).filter(x=>x.result).map(x=>x.id):[]);const fresh=settled?B.calendar(after).filter(x=>x.result&&!played.has(x.id)&&[x.result.home,x.result.away].includes(after.clubId)):[];
 for(const x of fresh){const r=x.result,home=r.home===after.clubId,gf=home?r.h:r.a,ga=home?r.a:r.h,outcome=gf>ga?1:gf<ga?-1:0;const m=x.competition==='league'?after.match:after.world?.current?.match;const side=m&&(m.home.id===after.clubId?m.home:m.away);q.cohesion=M.clamp(q.cohesion+outcome,0,100);
  for(const p of own(after)){const v=q.players[p.id];if(!v)continue;const mp=side?.players.find(y=>y.id===p.id);const minutes=x.competition==='league'?p.minutes-(oldPlayers.get(p.id)?.minutes||0):mp?mp.minutes-(before.world?.current?.teams.find(t=>t.id===after.clubId)?.players.find(y=>y.id===p.id)?.minutes||0):0;v.form=M.clamp(v.form+(minutes>0?outcome*3+(m?.events.filter(e=>e.type==='shot'&&e.outcome==='goal'&&e.player===p.id).length||0)*2:Math.sign(50-v.form)),0,100);v.morale=M.clamp(v.morale+outcome*2+(minutes>=45?1:minutes===0?-1:0),0,100);}
 }
 const ids=new Set(own(after).map(p=>p.id));for(const id of Object.keys(q.players))if(!ids.has(id))delete q.players[id];
 for(const p of own(after)){if(!q.players[p.id]){q.players[p.id]=profile(after,p);const prior=after.marketBasic?.potential[p.id];if(prior!==undefined)q.players[p.id].potential=Math.max(M.quality(p),prior);else if(newSeason&&after.clubBasic&&p.id.startsWith(after.clubId+':y'))q.players[p.id].potential=Math.min(95,q.players[p.id].potential+(after.clubBasic.levels.academy-1)*2);if(after.marketBasic?.deals.some(d=>d.season===season(after)&&d.kind==='loan'&&d.in?.id===p.id))q.players[p.id].expires=season(after);const deal=after.marketBasic?.deals.at(-1);if(!newSeason&&deal?.terms&&deal.in?.id===p.id&&after.marketBasic.deals.length>before.marketBasic.deals.length){q.players[p.id].expires=deal.terms.contractEnd;q.players[p.id].wage=deal.terms.wage;}}else if(newSeason){const v=q.players[p.id];v.gains=0;v.progress=0;v.form=50;v.morale=Math.round((v.morale+65)/2);}}
 if(['market-sign','recruit','market-buy','market-sell','market-free','market-loan'].includes(a.type))q.cohesion=Math.max(0,q.cohesion-3);
 if(newSeason){q.cohesion=Math.round((q.cohesion+50)/2);return;}
 if(to>from&&!after.world?.current&&!before.world?.current){for(const p of own(after)){const oldUntil=before.basic.availability[p.id]?.until||0,newUntil=after.basic.availability[p.id]?.until||0;const healthy=Math.max(0,to-Math.max(from,oldUntil,newUntil));training(after,p,q.players[p.id],healthy);}
 if(Math.floor(to/INTERVAL)>Math.floor(from/INTERVAL)&&q.teamFocus==='balanced')q.cohesion=Math.min(100,q.cohesion+1);}
}
function bill(before,after,day,cash){const q=after.squad,billed=Object.values(before.squad.players).reduce((n,p)=>n+p.wage,0),paid=Math.min(cash,billed+q.arrears);q.arrears+=billed-paid;q.payroll.push({day,billed,paid,arrears:q.arrears});if(q.arrears)for(const p of Object.values(q.players))p.morale=Math.max(0,p.morale-2);return paid;}
function validate(s){if(s.squad===undefined)return;const q=s.squad,day=B.clock(s).day,now=season(s);if(!s.finance||!q||q.version!==VERSION||!inRange(q.openingDay,s.finance.openingDay,day)||!focuses.includes(q.teamFocus)||!inRange(q.cohesion,0,100)||!q.players||Object.getPrototypeOf(q.players)!==Object.prototype||!Array.isArray(q.payroll)||!integer(q.arrears)||q.arrears<0)fail();
 const ps=own(s);if(Object.keys(q.players).length!==ps.length)fail();for(const p of ps){const v=q.players[p.id];if(!v||!inRange(v.potential,M.quality(p),95)||!inRange(v.form,0,100)||!inRange(v.morale,0,100)||v.focus!=='team'&&!focuses.includes(v.focus)||!inRange(v.progress,0,INTERVAL-1)||!inRange(v.gains,0,MAX_GAINS)||!inRange(v.wage,10,48)||!inRange(v.expires,now,now+2))fail();}
 let arrears=0,d=(Math.floor(q.openingDay/PERIOD)+1)*PERIOD;for(const r of q.payroll){if(!r||r.day!==d||!inRange(r.billed,180,s.rosterBasic&&r.day>s.rosterBasic.openingDay?1152:864)||!inRange(r.paid,0,r.billed+arrears)||r.arrears!==arrears+r.billed-r.paid)fail();arrears=r.arrears;d+=PERIOD;}if(d<=day||d-PERIOD>day||arrears!==q.arrears)fail();
}
function view(s){if(!s.squad)return null;const q=s.squad;return {teamFocus:q.teamFocus,cohesion:q.cohesion,players:M.clone(q.players),renewalWages:Object.fromEntries(own(s).map(p=>[p.id,wage(p,s)])),periodWages:Object.values(q.players).reduce((n,p)=>n+p.wage,0),arrears:q.arrears,canManage:mutable(s),recentPayroll:q.payroll.slice(-1)};}
return Object.freeze({VERSION,focuses,wage,boundary,enable,profile,command,expired,potential,matchTeam,advance,bill,validate,view});
});
