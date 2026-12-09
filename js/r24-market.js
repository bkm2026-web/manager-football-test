/* R24.4 Market Basic: persistent domestic player ownership, atomic roster exchanges, cash journal.
 * Fixed 18-player registrations are retained until Competition/registration is extended.
 * Local AI transfer funds reconcile counterpart cash; no full AI operating accounts or online authority. */
(function(root,factory){const n=typeof module!=='undefined'&&module.exports;const api=factory(n?require('./r23-match.js'):root.MFR23Match,n?require('./r24-calendar.js'):root.MFWCalendar,n?require('./r24-finance.js'):root.MFWFinance,n?require('./r23-catalog.js'):root.MFR23Catalog,n?require('./r24-squad.js'):root.MFWSquad);if(n)module.exports=api;else root.MFWMarket=api;})(globalThis,function(M,B,F,Catalog,Q){
'use strict';
const VERSION=1,ROLES=['GK','DEF','MID','FWD'],ATTR=['pace','pass','defend','finish','save','stamina'],LIMIT=8,WATCH=32;
const season=s=>B.clock(s).season,own=s=>s.teams.find(t=>t.id===s.clubId),state=s=>s.marketBasic;
const integer=n=>Number.isSafeInteger(n),inRange=(n,a,b)=>integer(n)&&n>=a&&n<=b;
const fail=()=>{throw Error('marketState');};
const clone=M.clone;
const records=s=>state(s).deals.filter(d=>d.season===season(s));
function windowAt(s,round=s.round){const mid=Math.floor(s.schedule.length/2);return round>=0&&round<Math.min(3,mid)?0:round>=mid&&round<Math.min(mid+3,s.schedule.length)?1:null;}
const boundary=s=>!!s.squad&&!state(s)&&s.phase==='ready'&&s.round===0&&!s.world?.current&&!(s.market?.transfers?.length);
const open=s=>s.phase==='ready'&&!s.world?.current&&windowAt(s)!==null&&records(s).filter(d=>d.window===windowAt(s)).length<LIMIT;
const record=p=>({id:p.id,name:p.name,role:p.role,age:p.age,ability:M.quality(p),apps:p.apps,minutes:p.minutes,goals:p.goals});
const value=p=>Math.max(1000,Math.round((p.ability??M.quality(p))-10)*300);
const salePrice=p=>Math.round(value(p)*.7),loanFee=p=>Math.round(value(p)*.1);
const wage=p=>Math.max(10,Math.round(M.quality(p)/2));
// Interim AI transfer funding, not full club accounts. Transfers conserve cash across both parties.
const domesticCatalog=s=>Catalog.countries.find(c=>c.code===s.country).divisions.flatMap(d=>d.clubs);
const allocation=t=>Math.max(12000,20000+Math.round(t.rating-30)*1000);
const annualGrant=t=>Math.round(allocation(t)/4);
function aiFunds(s){return Object.fromEntries(domesticCatalog(s).map(t=>[t.id,{opening:allocation(t),annualGrant:annualGrant(t),balance:allocation(t)}]));}
const reset=p=>({...p,apps:0,goals:0,minutes:0});
const idsOf=d=>[d.in.id,d.out.id,...(d.aiReplacement?[d.aiReplacement.id]:[])];
const locked=s=>new Set(records(s).flatMap(idsOf));
const unrestricted=(s,p)=>['league','international','national'].every(c=>B.status(s,p.id,B.clock(s).day,c).eligible);
const available=(s,p,used)=>!used.has(p.id)&&unrestricted(s,p);
function seedPool(s){const x=state(s),c=Catalog.countries.find(t=>t.code===s.country),[first,last]=c.names;for(const role of ROLES){while(x.free.filter(p=>p.role===role).length<3){const id=`market:${s.country}:free:${++x.serial}`;let hash=s.seed;for(const ch of id)hash=Math.imul(hash^ch.charCodeAt(0),16777619);const rng={rng:hash>>>0||1};const base=own(s).rating-2,attr=(bonus=0)=>Math.round(M.clamp(base+bonus+Math.floor(M.rand(rng)*21)-10,15,95));x.free.push({id,name:M.pick(rng,first)+' '+M.pick(rng,last),role,age:18+Math.floor(M.rand(rng)*12),pace:attr(role==='FWD'?7:0),pass:attr(role==='MID'?8:-4),defend:attr(role==='DEF'?8:-8),finish:attr(role==='FWD'?8:-12),save:attr(role==='GK'?8:-22),stamina:attr(12),energy:100,apps:0,goals:0,minutes:0});}}}
function enable(s){if(!boundary(s))throw Error('marketBoundary');s.marketBasic={version:VERSION,openingSeason:season(s),openingDay:B.clock(s).day,serial:0,free:[],deals:[],watch:[],potential:{},loanProfiles:{},aiFunds:aiFunds(s)};delete s.market;if(s.journey)s.journey.offers=[];seedPool(s);}
function freeCandidates(s,role,used){return state(s).free.filter(p=>p.role===role&&available(s,p,used)).sort((a,b)=>M.quality(b)-M.quality(a)||a.id.localeCompare(b.id));}
function targetList(s,used){const candidates=[];for(const role of ROLES){const pool=s.teams.filter(t=>t.id!==s.clubId).map(t=>({club:t,p:t.players.filter(p=>p.role===role&&available(s,p,used)).sort((a,b)=>M.quality(b)-M.quality(a)||a.id.localeCompare(b.id))[0]})).filter(x=>x.p);pool.sort((a,b)=>M.quality(b.p)-M.quality(a.p)||a.club.id.localeCompare(b.club.id));const selected=pool.slice(0,4);for(const club of s.teams.filter(t=>t.id!==s.clubId))for(const p of club.players.filter(p=>p.role===role&&state(s).watch.includes(p.id)&&available(s,p,used)))if(!selected.some(y=>y.p.id===p.id))selected.push({club,p});for(const {club,p} of selected)candidates.push({player:p,clubId:club.id,clubName:club.name,cost:value(p),loanFee:loanFee(p)});for(const p of freeCandidates(s,role,used).filter((p,i)=>i<4||state(s).watch.includes(p.id)))candidates.push({player:p,clubId:null,clubName:null,cost:0,loanFee:null});}return candidates;}
// AI makes a transparent, deterministic Basic offer for a player who improves its available weakest slot.
function buyer(s,p,used){const choices=s.teams.filter(t=>t.id!==s.clubId).map(t=>({club:t,p:t.players.filter(x=>x.role===p.role&&available(s,x,used)).sort((a,b)=>M.quality(a)-M.quality(b)||a.id.localeCompare(b.id))[0]})).filter(x=>x.p&&M.quality(x.p)<=M.quality(p)&&state(s).aiFunds[x.club.id].balance>=salePrice(p));choices.sort((a,b)=>M.quality(a.p)-M.quality(b.p)||a.club.id.localeCompare(b.club.id));return choices[0]||null;}
function sales(s,used){return own(s).players.filter(p=>available(s,p,used)).flatMap(p=>{const b=buyer(s,p,used),free=freeCandidates(s,p.role,used).slice(0,4);return b&&free.length?[{player:p,clubId:b.club.id,clubName:b.club.name,price:salePrice(p),marketValue:value(p),replacements:free.map(x=>({player:x,wage:wage(x),contractEnd:Q.profile(s,x).expires}))}]:[];});}
function remember(s,p){const v=s.squad.players[p.id];if(v)state(s).potential[p.id]=v.potential;}
function releaseExpired(s,p){if(!state(s))return;remember(s,p);state(s).free.push({...reset(p),energy:100});}
function replace(t,out,inside){const i=t.players.findIndex(p=>p.id===out.id);if(i<0)fail();t.players[i]=reset(inside);}
function replaceOwn(s,out,inside){remember(s,out);replace(own(s),out,inside);s.lineup=s.lineup.map(id=>id===out.id?inside.id:id);}
function removeFree(s,p){const x=state(s),i=x.free.findIndex(q=>q.id===p.id);if(i<0)fail();x.free.splice(i,1);}
function watch(s,a,used){const x=state(s),i=x.watch.indexOf(a.id);if(i>=0){x.watch.splice(i,1);return;}if(x.watch.length>=WATCH||!targetList(s,used).some(o=>o.player.id===a.id))throw Error('marketOffer');x.watch.push(a.id);}
function command(s,a){if(!state(s))throw Error('marketBoundary');const x=state(s),used=locked(s);if(a.type==='market-watch'){watch(s,a,used);return;}
 if(!open(s))throw Error('window');const u=own(s),out=u.players.find(p=>p.id===a.out);if(!out||!available(s,out,used))throw Error('marketOffer');
 let incoming,club=null,other=null,amount=0,kind;
 if(a.type==='market-sell'){
  const b=buyer(s,out,used);if(!b||a.clubId!==b.club.id)throw Error('marketOffer');incoming=freeCandidates(s,out.role,used).find(p=>p.id===a.id);if(!incoming)throw Error('marketOffer');club=b.club;other=b.p;amount=salePrice(out);kind='sale';
 }else{
  const offer=targetList(s,used).find(o=>o.player.id===a.id);if(!offer||offer.player.role!==out.role)throw Error('marketOffer');incoming=offer.player;club=offer.clubId?s.teams.find(t=>t.id===offer.clubId):null;
  if(a.type==='market-loan'){
   if(!club||out.age>=36||incoming.age>=36||s.squad.players[out.id].expires<=season(s))throw Error('marketLoan');kind='loan';amount=-loanFee(incoming);
  }else if(a.type==='market-buy'&&club){other=freeCandidates(s,incoming.role,used)[0];if(!other)throw Error('marketOffer');kind='purchase';amount=-value(incoming);}
  else if(a.type==='market-free'&&!club){kind='free';}
  else throw Error('marketOffer');
 }
 if(amount<0&&-amount>F.available(s))throw Error('budget');
 const d={id:`${season(s)}:${s.round}:${x.deals.length+1}`,season:season(s),round:s.round,day:B.clock(s).day,window:windowAt(s),kind,clubId:club?.id??null,clubName:club?.name??null,in:record(incoming),out:record(out),aiReplacement:other?record(other):null,amount};
 if(kind==='purchase'){removeFree(s,other);replace(club,incoming,other);x.free.push(reset(out));}
 else if(kind==='sale'){removeFree(s,incoming);replace(club,other,out);x.free.push(reset(other));}
 else if(kind==='free'){removeFree(s,incoming);x.free.push(reset(out));}
 else {x.loanProfiles[d.id]=clone(s.squad.players[out.id]);replace(club,incoming,out);}
 replaceOwn(s,out,incoming);if(club)x.aiFunds[club.id].balance-=amount;x.deals.push(d);x.watch=x.watch.filter(id=>!idsOf(d).includes(id));
}
function returnLoans(s){if(!state(s))return;const x=state(s),u=own(s);for(const d of records(s).filter(d=>d.kind==='loan')){const club=s.teams.find(t=>t.id===d.clubId),borrowed=u.players.find(p=>p.id===d.in.id),returned=club?.players.find(p=>p.id===d.out.id);if(!borrowed||!returned||!x.loanProfiles[d.id])fail();
  // The season archive was captured before return. Combine minutes for annual development, then ageRoster resets them.
  const add=(p,r)=>({...p,apps:p.apps+r.apps,minutes:p.minutes+r.minutes,goals:p.goals+r.goals});
  replaceOwn(s,borrowed,returned);replace(club,returned,borrowed);Object.assign(u.players.find(p=>p.id===returned.id),add(returned,d.out));Object.assign(club.players.find(p=>p.id===borrowed.id),add(borrowed,d.in));
  delete s.squad.players[borrowed.id];s.squad.players[returned.id]=x.loanProfiles[d.id];delete x.loanProfiles[d.id];
 }
}
function ageFree(s){if(!state(s))return;const x=state(s);x.free=x.free.filter(p=>p.age<36).map(p=>{const a=reset(p);a.age++;a.energy=100;for(const k of ATTR)a[k]=Math.max(15,a[k]-(a.age>=30?1:0));return a;});}
function newSeason(s){if(!state(s))return;for(const f of Object.values(state(s).aiFunds))f.balance+=f.annualGrant;seedPool(s);const known=new Set([...s.teams,...(s.journey?.inactive||[])].flatMap(t=>(t.players||[]).map(p=>p.id)).concat(state(s).free.map(p=>p.id)));state(s).watch=state(s).watch.filter(id=>known.has(id));}
function departures(s){return state(s)?records(s).map(d=>clone(d.out)):[];}
// Player identity is not a club prefix once a registered transfer occurs.
function registeredFor(s,clubId,id,year){if(!state(s)||year<state(s).openingSeason)return id.startsWith(clubId+':');let owner=id.startsWith(clubId+':')?clubId:null;for(const d of state(s).deals){if(d.season>year)break;if(d.kind==='loan'){if(d.in.id===id)owner=d.season===year?s.clubId:d.clubId;if(d.out.id===id)owner=d.season===year?d.clubId:s.clubId;continue;}if(d.in.id===id)owner=s.clubId;if(d.out.id===id)owner=d.kind==='sale'?d.clubId:null;if(d.aiReplacement?.id===id)owner=d.kind==='purchase'?d.clubId:null;}return owner===clubId;}
function potentialRange(s,p,q,estimate){const lower=Math.max(q,Math.min(estimate,q+(p.age<=23?8:p.age<=28?3:0))),upper=Math.max(q,estimate),level=s.clubBasic?.levels.scout||0;if(!level)return [lower,upper];const actual=Math.max(q,state(s).potential[p.id]??Q.profile(s,p).potential),margin=[0,6,3,1][level];return [Math.max(q,Math.min(actual,Math.max(lower,actual-margin))),Math.max(actual,Math.min(upper,actual+margin))];}
function view(s){const x=state(s),used=locked(s),w=windowAt(s),mid=Math.floor(s.schedule.length/2),can=open(s),offers=targetList(s,used).map(o=>{const p=o.player,q=M.quality(p),potential=x.potential[p.id]??Math.min(95,q+(p.age<=23?20:p.age<=28?8:0));return {...o,wage:wage(p),marketValue:value(p),contractEnd:Q.profile(s,p).expires,potentialEstimate:potentialRange(s,p,q,potential),watch:x.watch.includes(p.id),releases:own(s).players.filter(r=>r.role===p.role&&available(s,r,used)).map(r=>({id:r.id,name:r.name,ability:M.quality(r),loanEligible:r.age<36&&p.age<36&&s.squad.players[r.id].expires>season(s)})),canBuy:!o.clubId||freeCandidates(s,p.role,used).length>0};});
 return clone({basicMarket:true,window:w,open:can,budget:F.available(s),initial:s.finance.openingCash,finance:F.view(s),nextRound:s.round<mid?mid:null,offers,sales:sales(s,used),watch:x.watch.slice(),transfers:[],deals:x.deals.slice(-24).reverse(),dealCount:x.deals.length,activeLoans:records(s).filter(d=>d.kind==='loan'),remaining:w===null?0:Math.max(0,LIMIT-records(s).filter(d=>d.window===w).length),freeCount:x.free.length});}
function validate(s,pids){if(!state(s))return;const x=state(s),now=season(s),day=B.clock(s).day;
 if(!s.squad||s.market||s.journey?.offers.length||x.version!==VERSION||!inRange(x.openingSeason,1,now)||!inRange(x.openingDay,1,day)||!inRange(x.serial,0,10000000)||!Array.isArray(x.free)||!Array.isArray(x.deals)||!Array.isArray(x.watch)||x.watch.length>WATCH||new Set(x.watch).size!==x.watch.length||!x.potential||!x.loanProfiles||!x.aiFunds||typeof x.aiFunds!=='object')fail();
 const free=new Set();for(const p of x.free){if(!p||typeof p.id!=='string'||!p.id.includes(':')||pids.has(p.id)||free.has(p.id)||typeof p.name!=='string'||!p.name||!ROLES.includes(p.role)||!inRange(p.age,17,36)||ATTR.some(k=>!inRange(p[k],15,95))||!Number.isFinite(p.energy)||p.energy<0||p.energy>100||p.apps!==0||p.goals!==0||p.minutes!==0)fail();free.add(p.id);}
 const recordOk=p=>p&&typeof p.id==='string'&&p.id.includes(':')&&typeof p.name==='string'&&!!p.name&&ROLES.includes(p.role)&&inRange(p.age,17,36)&&inRange(p.ability,15,95)&&[p.apps,p.minutes,p.goals].every(v=>integer(v)&&v>=0);
 const funds=aiFunds(s);if(Object.keys(x.aiFunds).length!==Object.keys(funds).length)fail();let fundingYear=x.openingSeason;const fundThrough=year=>{if(year<fundingYear)fail();for(const f of Object.values(funds))f.balance+=(year-fundingYear)*f.annualGrant;fundingYear=year;};
 const bySeason=new Map(),activeLoan=new Set(),users=new Set(own(s).players.map(p=>p.id));let lastDay=x.openingDay;
 for(const [i,d] of x.deals.entries()){
  if(!d||!inRange(d.season,x.openingSeason,now)||!inRange(d.day,lastDay,day)||d.season!==Math.floor((d.day-1)/B.SEASON_DAYS)+1||d.id!==`${d.season}:${d.round}:${i+1}`||!recordOk(d.in)||!recordOk(d.out)||d.in.role!==d.out.role||d.in.id===d.out.id||!['purchase','sale','free','loan'].includes(d.kind))fail();lastDay=d.day;
  const n=d.season===now?s.teams.length:s.journey?.history[d.season-1]?.clubs;if(!n)fail();const length=(n+n%2-1)*2;if(!inRange(d.round,0,length-1)||d.window!==windowAt({schedule:{length},round:d.round})||d.window===null||d.day!==(d.season-1)*B.SEASON_DAYS+1+d.round*Math.min(7,Math.max(1,Math.floor(300/length)))||d.season===now&&d.round>s.round)fail();
  const list=bySeason.get(d.season)||[];if(list.filter(v=>v.window===d.window).length>=LIMIT||idsOf(d).some(id=>list.some(v=>idsOf(v).includes(id)))||new Set(idsOf(d)).size!==idsOf(d).length)fail();list.push(d);bySeason.set(d.season,list);
  const ai=d.kind!=='free',replacement=d.kind==='purchase'||d.kind==='sale';if(ai?typeof d.clubId!=='string'||d.clubId===s.clubId||typeof d.clubName!=='string'||!Catalog.countries.find(c=>c.code===s.country).divisions.some(v=>v.clubs.some(t=>t.id===d.clubId)):d.clubId!==null||d.clubName!==null)fail();if(replacement?(!recordOk(d.aiReplacement)||d.aiReplacement.role!==d.in.role):d.aiReplacement!==null)fail();
  if(d.amount!==({purchase:-value(d.in),sale:salePrice(d.out),free:0,loan:-loanFee(d.in)}[d.kind]))fail();fundThrough(d.season);if(ai){if(!funds[d.clubId])fail();funds[d.clubId].balance-=d.amount;if(funds[d.clubId].balance<0)fail();}
  if(d.season===now){const club=ai?s.teams.find(t=>t.id===d.clubId):null;if(!users.has(d.in.id)||users.has(d.out.id)||ai&&!club)fail();if(d.kind==='purchase'&&(!free.has(d.out.id)||!club.players.some(p=>p.id===d.aiReplacement.id)))fail();if(d.kind==='sale'&&(!free.has(d.aiReplacement.id)||!club.players.some(p=>p.id===d.out.id)))fail();if(d.kind==='free'&&!free.has(d.out.id))fail();if(d.kind==='loan'){if(!club.players.some(p=>p.id===d.out.id)||!x.loanProfiles[d.id]||s.squad.players[d.in.id]?.expires!==now)fail();activeLoan.add(d.id);const v=x.loanProfiles[d.id];if(!inRange(v.potential,d.out.ability,95)||!inRange(v.expires,now+1,now+2)||!inRange(v.wage,10,48)||!inRange(v.form,0,100)||!inRange(v.morale,0,100)||!inRange(v.progress,0,27)||!inRange(v.gains,0,3)||v.focus!=='team'&&!Q.focuses.includes(v.focus))fail();}}
 }
 fundThrough(now);for(const [id,f] of Object.entries(funds)){const a=x.aiFunds[id];if(!a||a.opening!==f.opening||a.annualGrant!==f.annualGrant||a.balance!==f.balance||!integer(a.balance)||a.balance<0)fail();}
 if(Object.keys(x.loanProfiles).some(id=>!activeLoan.has(id)))fail();for(const t of [...s.teams,...(s.journey?.inactive||[])])if(t.players?.some(p=>!registeredFor(s,t.id,p.id,now)))fail();for(const [id,p] of Object.entries(x.potential))if(typeof id!=='string'||!inRange(p,15,95))fail();if(x.watch.some(id=>typeof id!=='string'||id.length>256))fail();
 for(const [year,list] of bySeason)if(year<now){const ps=s.journey.history[year-1]?.players;if(!Array.isArray(ps)||ps.length!==18+list.length||new Set(ps.map(p=>p.id)).size!==ps.length||list.some(d=>!ps.some(p=>JSON.stringify(p)===JSON.stringify(d.out))&&!ps.some(p=>p.id===d.out.id&&p.minutes===d.out.minutes&&p.goals===d.out.goals&&p.apps===d.out.apps)))fail();}
}
return Object.freeze({VERSION,boundary,enable,command,view,validate,returnLoans,ageFree,newSeason,releaseExpired,departures,registeredFor,activeLoan:(s,id)=>!!state(s)&&records(s).some(d=>d.kind==='loan'&&d.in.id===id),value,salePrice,loanFee});
});
