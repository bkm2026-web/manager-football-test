/* R23.6.1: managerial career, stable international clubs and ranked berths. */
(function(root,factory){const api=factory(typeof module!=='undefined'&&module.exports?require('./r23-match.js'):root.MFR23Match,typeof module!=='undefined'&&module.exports?require('./r23-catalog.js'):root.MFR23Catalog,typeof module!=='undefined'&&module.exports?require('./r24-calendar.js'):root.MFWCalendar,typeof module!=='undefined'&&module.exports?require('./r24-finance.js'):root.MFWFinance,typeof module!=='undefined'&&module.exports?require('./r24-squad.js'):root.MFWSquad,typeof module!=='undefined'&&module.exports?require('./r24-market.js'):root.MFWMarket,typeof module!=='undefined'&&module.exports?require('./r24-competition.js'):root.MFWCompetition,typeof module!=='undefined'&&module.exports?require('./r24-club.js'):root.MFWClub);if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFR23Career=api;})(globalThis,function(M,Catalog,B,F,Q,T,D,H){
'use strict';
const USER='r23:club';const KEY='mf.r23.1.preview.career';const schema=1;const copy=M.clone;
const attributes=['pace','pass','defend','finish','save','stamina'];
const bad=()=>{throw Error('state');};
// R25.10.33: ephemeral memoization of pure historical qualification lookups.
// A new scope for every validation; no previously validated state is trusted.
let validationScope=null;
function validationMemo(s,key,build){const scope=validationScope;if(scope?.state!==s)return build();if(!scope.values.has(key))scope.values.set(key,build());return scope.values.get(key);}
// Memoization lives only for one synchronous read. No cached mutable state
// crosses a command, a save validation, or a revision.
function worldRead(s,build){if(validationScope?.state===s)return build();const previous=validationScope;validationScope={state:s,values:new Map()};try{return build();}finally{validationScope=previous;}}
// WLIVE-09B: index immutable archive rows only during the current validation/read.
function worldRecordLookup(s,field,kind,year,r){
 const list=s.world?.[field];
 if(validationScope?.state!==s)return list?.find(q=>q.season===year&&q.kind===kind&&(r===undefined||q.region===r))||null;
 const index=validationMemo(s,'world-index:'+field,()=>{
  const m=new Map();for(const q of list||[]){const k=[q.season,q.kind,field==='continentalRecords'?q.region:''].join(':');if(!m.has(k))m.set(k,q);}return m;
 });
 return index.get([year,kind,r??''].join(':'))||null;
}
const synchronizedWorld=(s,y)=>Number.isSafeInteger(s.worldChronologyFromSeason)&&y>=s.worldChronologyFromSeason;

const roster=T.roster;
function schedule(ids){const a=ids.slice();if(a.length%2)a.push(null);const rounds=[];for(let r=0;r<a.length-1;r++){const pairs=[];for(let j=0;j<a.length/2;j++){let home=a[j],away=a[a.length-1-j];if((j===0?r:r+j)%2)[home,away]=[away,home];if(home&&away)pairs.push({home,away});}rounds.push(pairs);a.splice(1,0,a.pop());}return [...rounds,...rounds.map(r=>r.map(f=>({home:f.away,away:f.home})))];}
// Cosmetic identity only: no RNG, ratings, finance or competition dependency.
function validClubIdentity(i){return !!i&&typeof i==='object'&&!Array.isArray(i)&&Object.keys(i).length===8&&i.version===1&&['shield','round','classic','diamond','hex','oval'].includes(i.shape)&&['ball','star','crown','stripe','none'].includes(i.symbol)&&typeof i.text==='string'&&i.text.length<=48&&!/[\u0000-\u001f\u007f]/.test(i.text)&&[i.secondary,i.accent].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))&&[i.home,i.away].every(k=>k&&typeof k==='object'&&!Array.isArray(k)&&Object.keys(k).length===2&&['plain','vertical','horizontal','sash','halves','chevron'].includes(k.pattern)&&['primary','secondary','accent'].includes(k.base));}
function create({country,pyramidVersion,leagueStrengthVersion,manager,name,color,identity,seed,basic=false,finance=false,squad=false,marketBasic=false,competitionBasic=false,clubBasic=false,balanceVersion,managementVersion,rosterVersion,termsVersion,registrationVersion,basicEdition,globalCapitalVersion,globalEconomyVersion,advancedDefaults=false}){if(globalEconomyVersion!==undefined&&(globalEconomyVersion!==1||globalCapitalVersion!==1||!advancedDefaults))throw Error('globalEconomyVersion');if(globalCapitalVersion!==undefined&&(globalCapitalVersion!==1||basicEdition!==1||!finance||!marketBasic))throw Error('globalCapitalVersion');if(basicEdition!==undefined&&(basicEdition!==1||registrationVersion!==1||managementVersion!==1||balanceVersion!==1))throw Error('basicEdition');if(registrationVersion!==undefined&&(registrationVersion!==1||termsVersion!==1))throw Error('registrationBoundary');if(termsVersion!==undefined&&(termsVersion!==1||rosterVersion!==1))throw Error('termsBoundary');if(rosterVersion!==undefined&&(rosterVersion!==1||!clubBasic))throw Error('rosterBoundary');if(managementVersion!==undefined&&(managementVersion!==1||!clubBasic))throw Error('managementState');if(balanceVersion!==undefined&&(balanceVersion!==1||!clubBasic))throw Error('balanceVersion');if(clubBasic)competitionBasic=true;if(competitionBasic)marketBasic=true;if(pyramidVersion!==undefined&&(pyramidVersion!==1||basicEdition!==1))throw Error('pyramidVersion');if(leagueStrengthVersion!==undefined&&(leagueStrengthVersion!==1||pyramidVersion!==1))throw Error('leagueStrengthVersion');const c=Catalog.forCareer({country,pyramidVersion,leagueStrengthVersion}).find(x=>x.code===country);manager=String(manager||'').trim();name=String(name||'').trim();if(!c||!manager||manager.length>40||!name||name.length>48||!/^#[0-9a-f]{6}$/i.test(color)||!Number.isInteger(seed)||seed<1||seed>4294967295)throw Error('identity');const d=c.divisions.at(-1);if(c.divisions.some(d=>d.clubs.some(t=>t.name.toLowerCase()===name.toLowerCase())))throw Error('nameTaken');const s={schema,rev:0,seed,rng:seed,country,tier:d.tier,provisional:d.provisional,manager,clubId:USER,color,teams:[],round:0,phase:'ready',results:[],match:null,tactics:{...M.defaults}};if(pyramidVersion===1)s.pyramidVersion=1;if(leagueStrengthVersion===1)s.leagueStrengthVersion=1;if(identity!==undefined){if(!validClubIdentity(identity))throw Error('identity');s.identity=copy(identity);}if(balanceVersion===1)s.balanceVersion=1;if(basicEdition===1)s.basicEdition=1;if(globalCapitalVersion===1)s.globalCapitalVersion=1;if(globalEconomyVersion===1)s.globalEconomyVersion=1;const teams=[...d.clubs,{id:USER,name,rating:Math.min(...d.clubs.map(t=>t.rating))}];s.teams=teams.map(t=>({...t,players:roster(s,t,c)}));s.schedule=schedule(teams.map(t=>t.id));s.lineup=M.recommend(user(s).players);if(basic||finance||squad||marketBasic)B.enable(s);if(finance||squad||marketBasic)enableFinance(s);if(squad||marketBasic)Q.enable(s);if(marketBasic)T.enable(s);if(competitionBasic)D.enable(s);if(clubBasic)H.enable(s);if(managementVersion===1){enableManagement(s);managementAdvance(null,s,{type:'enable-management'});}if(rosterVersion===1)T.enableRoster(s);if(termsVersion===1)T.enableTerms(s);if(registrationVersion===1)B.enableRegistration(s);if(s.basicEdition){initJourney(s);for(const t of s.journey.inactive)t.players=copy(nationalBase(s,t.id).players);T.enableAccounts(s);}validate(s);return advancedDefaults?prepareAdvanced(s,false):s;}
function team(s,id){const t=s.teams.find(t=>t.id===id);if(!t)bad();return t;}
function user(s){return team(s,USER);}
function fixture(s){return s.schedule[s.round]?.find(f=>f.home===USER||f.away===USER)||null;}
function userSide(s){return s.match?.home.id===USER?'home':'away';}
function opponent(s){const f=fixture(s);return f?team(s,f.home===USER?f.away:f.home):null;}
function aiPlan(t){const n=t.id.split('').reduce((v,k)=>v+k.charCodeAt(0),0);return {build:M.options.build[n%3],press:M.options.press[Math.floor(n/3)%3],line:M.options.line[Math.floor(n/9)%3]};}
// Match preparation is deterministic and uses only eligible squad information.
// A small club-specific preference breaks close ties, not a match RNG draw.
function aiSelection(s,t,day,comp,version=matchBalance(s)){const base=aiPlan(t),ps=available(s,t,day,comp);if(version!==2)return {plan:base,xi:M.recommend(ps)};
 let hash=2166136261;for(const c of t.id)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
 const shapes=Object.keys(M.formations),preferred=shapes[hash%shapes.length];let best=null;
 for(const formation of shapes){let xi;try{xi=M.recommend(ps,formation);}catch(e){if(e.message==='lineup')continue;throw e;}const starters=xi.map(id=>ps.find(p=>p.id===id));const rating=starters.reduce((sum,p)=>sum+M.quality(p)*(.65+.35*p.energy/100),0)/11+(formation===preferred?1.1:0);if(!best||rating>best.rating)best={formation,xi,starters,rating};}
 if(!best){
  const plan={...base,...M.advancedDefaults};
  return {plan,xi:M.recommend(ps,plan)};
 }
 const average=(ps,k)=>ps.reduce((sum,p)=>sum+p[k],0)/ps.length;
 const mids=best.starters.filter(p=>p.role==='MID'),fwds=best.starters.filter(p=>p.role==='FWD'),defs=best.starters.filter(p=>p.role==='DEF');
 const energy=average(best.starters,'energy'),stamina=average(best.starters,'stamina'),passing=average(mids,'pass'),pace=average(fwds,'pace');
 const build=passing>=pace+7?'short':pace>=passing+7?'direct':base.build;
 const press=energy<78?'low':base.press==='high'&&(energy<87||stamina<58)?'balanced':base.press;
 const line=base.line==='high'&&(average(defs,'pace')<48||energy<80)?'mid':base.line;
 return {plan:M.checkPlan({build,press,line,formation:best.formation}),xi:best.xi};
}
function opponentPlan(s,t,cup=false){return opponentForecast(s,t,cup).plan;}
function opponentForecast(s,t,cup=false){
 const c=cup?s.world?.current:null,comp=c?B.cupCompetition(c):'league',day=c?B.cupDay(s,c):B.leagueDay(s);
 const rival=B.matchRoster(s,t,comp),selection=aiSelection(s,rival,day,comp);
 const plan=selection.plan;
 if(s.tacticalContextVersion!==1)return {plan};
 // Estimate from the selected XI and the likely opposing XI, not club prestige.
 const own=B.matchRoster(s,c?cupTeam(c,USER):user(s),comp);
 const strength=(team,ids)=>ids.map(id=>team.players.find(p=>p.id===id)).reduce((sum,p)=>p?sum+M.quality(p):NaN,0)/11;
 const gap=strength(own,c?c.lineup:s.lineup)-strength(rival,selection.xi);
 return Number.isFinite(gap)?{plan,gap}:{plan};
}
function matchBalance(s){return s.basicEdition?2:s.balanceVersion;}
// Canonical sporting profile for new matches; venue changes only home advantage.
function unifiedEngine(managedId,venue,assistantMode){return {version:1,managedId,calibration:1,spatial:1,realism:1,venue,unified:1,...(assistantMode?{assistantMode}:{})};}
// BAL-02 also applies during a domestic or foreign appointment. Preserve
// the previous appointment engine and AI-only games in existing careers.
function managedEngine(s,id,venue,assistantMode,involvesUser=true){
 const engine=unifiedEngine(id,venue,assistantMode);
 if(involvesUser&&s.tacticalContextVersion===1)return {...engine,tacticDepth:1,balanceCD:1,tacticalContextVersion:1,...(s.tacticalShapeVersion===1?{tacticalShapeVersion:1}:{})};
 if(id===USER&&s.tacticDepthVersion===1)return {...engine,tacticDepth:1,...(s.balanceCD===1?{balanceCD:1}:{})};
 return engine;
}
function matchEngine(s,calibration=1,spatial=s.matchEvolution===1,assistantMode,venue='league',involvesUser=true){if(s.unifiedMatchVersion===1){if(calibration!==1||!spatial)throw Error('matchPolicy');return managedEngine(s,USER,venue,assistantMode,involvesUser);}return s.matchEngineVersion===1?{version:1,managedId:USER,...(calibration===1?{calibration}: {}),...(spatial&&calibration===1?{spatial:1}:{}),...(assistantMode?{assistantMode}:{}),...(spatial&&calibration===1&&s.matchRealismVersion===1?{realism:1,venue}:{}),...(spatial&&calibration===1&&s.chanceQualityVersion===1&&venue==='league'?{chanceQuality:1}:{}),...(spatial&&calibration===1&&s.progressionVersion===1&&venue==='league'?{progression:1}:{}),...(spatial&&calibration===1&&s.teamShapeVersion===1&&venue==='league'?{teamShape:1}:{}),...(spatial&&calibration===1&&s.keeperSupportVersion===1&&venue==='league'?{keeperSupport:1}:{})}:undefined;}
function matchEngineBoundary(s){const c=s.world?.current;return s.basicEdition===1&&!s.matchEngineVersion&&((s.phase==='ready'&&(!c||c.status==='complete'))||(s.phase==='complete'&&c?.status==='ready'));}
function sameTacticalRules(s,m){return m.tacticalContextVersion===s.tacticalContextVersion&&m.tacticalShapeVersion===s.tacticalShapeVersion;}
function validMatchBalance(s,m){return sameTacticalRules(s,m)&&(m.balanceVersion===s.balanceVersion||s.basicEdition===1&&m.balanceVersion===2);}
function available(s,t,day,comp){return B.eligible(s,t.players,day,comp);}
function validXI(s,t,xi,formation,day,comp){M.checkXI(t.players,xi,formation);if(s.basic&&xi.some(id=>!B.matchStatus(s,id,day,comp).eligible))throw Error('eligibility');return xi.slice();}
function recommended(s,t,formation,preferred,day,comp,preserveSlots=false){return M.recommend(available(s,t,day,comp),formation,preferred,preserveSlots);}
// Only a deliberate, pre-match plan command activates the new save boundary.
function selectedPlan(s,previous,input){const p=M.checkPlan(input);if(M.shapeOf(p)!==M.shapeOf(previous))throw Error('formation');if(previous.advancedVersion===1&&p.advancedVersion!==1)throw Error('plan');if(p.advancedVersion===1){if(!s.basicEdition)throw Error('plan');s.advancedTacticsVersion=1;}return p;}

function restrictions(s,h,a,day,comp){return s.basic?{home:B.restriction(s,h,day,comp),away:B.restriction(s,a,day,comp)}:undefined;}
function syncLineup(s){if(!s.basic)return;const c=s.world?.current;if(s.phase==='ready'){const day=B.leagueDay(s);if(s.lineup.some(id=>!user(s).players.some(p=>p.id===id)||!B.matchStatus(s,id,day,'league').eligible))s.lineup=recommended(s,user(s),s.tactics,s.lineup,day,'league',true);}if(c?.status==='ready'){if(c.lineup.some(id=>!B.matchStatus(s,id,B.cupDay(s,c),B.cupCompetition(c)).eligible))c.lineup=recommended(s,cupTeam(c,USER),c.plan,c.lineup,B.cupDay(s,c),B.cupCompetition(c),true);}}
// DEV-02. Optional opening instructions for the founding club's league games.
// Keep the manager's template, the live assistant and all cup decisions separate.
const staffPlans={
 attack:{mentality:'attacking',line:'high',press:'high',tempo:'quick'},
 hold:{mentality:'balanced',line:'mid',press:'balanced',tempo:'balanced'},
 defend:{mentality:'defensive',line:'low',press:'low',tempo:'slow'}
};
const staffEligible=s=>s.tacticalContextVersion===1&&s.unifiedMatchVersion===1&&s.tactics?.advancedVersion===1&&!!s.managementBasic;
const foundingManager=s=>!s.coaching||s.coaching.current?.club===USER;
function staffCharacter(focus){
 return focus==='youth'?'bold':focus==='senior'?'careful':'balanced';
}
function staffRecommendation(s){
 if(!staffEligible(s)||!foundingManager(s)||s.phase!=='ready'||s.world?.current||s.marketDay!==undefined||!fixture(s))return null;
 const rival=opponent(s),{gap}=opponentForecast(s,rival);
 if(!Number.isFinite(gap))return null;
 const a=H.view(s).advanced,coach=a.specialist||a.staff?.find(p=>p.target==='coach'&&p.level);
 const focus=a.specialist?.focus||a.priority||'balanced',character=staffCharacter(focus);
 // The coach's appetite for risk shifts the two normal thresholds by one.
 const bias=character==='bold'?1:character==='careful'?-1:0;
 const starters=user(s).players.filter(p=>s.lineup.includes(p.id)&&p.role!=='GK');
 const tired=starters.filter(p=>p.energy<76).length;
 const pick=gap+bias < -2?'defend':gap+bias>2&&tired<2?'attack':'hold';
 return {season:seasonNumber(s),round:s.round+1,rival:rival.id,coach:coach?.name||'',focus,
  gap:Math.round(gap*100)/100,tired,pick};
}
function staffDecision(s,a){
 const q=s.managementBasic;
 if(!staffEligible(s)||!foundingManager(s)||!['auto','manual','approve','decline'].includes(a.mode)||
    Object.keys(a).some(k=>!['type','mode','revision'].includes(k))||a.revision!==s.rev)throw Error('managementBoundary');
 if(a.mode==='manual'){delete q.tacticalDuty;return;}
 if(a.mode==='auto'){q.tacticalDuty={mode:'auto'};return;}
 const offer=staffRecommendation(s);
 if(!offer)throw Error('managementBoundary');
 q.tacticalDuty={mode:a.mode,...offer};
}
function staffKickoff(s,plan){
 const q=s.managementBasic,duty=q?.tacticalDuty;
 if(!duty||!foundingManager(s))return null;
 const decision=duty.mode==='auto'?staffRecommendation(s):duty;
 if(!decision)return null;
 q.lastStaffPlan={...decision,mode:duty.mode};
 if(duty.mode!=='auto')delete q.tacticalDuty;
 return duty.mode==='decline'?plan:M.checkPlan({...plan,...staffPlans[decision.pick]});
}
function validateStaffDecisions(s,q){
 const duty=q?.tacticalDuty,last=q?.lastStaffPlan;
 if(duty===undefined&&last===undefined)return;
 const fail=()=>{throw Error('managementState');};
 if(!staffEligible(s)||duty!==undefined&&!foundingManager(s))fail();
 const check=(d,pending)=>{
  if(!d||!['auto','approve','decline'].includes(d.mode))fail();
  if(pending&&d.mode==='auto'){if(Object.keys(d).length!==1)fail();return;}
  if(Object.keys(d).length!==9||!Object.hasOwn(staffPlans,d.pick)||typeof d.pick!=='string'||
     !['youth','senior','balanced'].includes(d.focus)||typeof d.coach!=='string'||d.coach.length>128||
     !Number.isFinite(d.gap)||Math.abs(d.gap)>100||!Number.isInteger(d.tired)||d.tired<0||d.tired>11||
     d.season!==seasonNumber(s)||!Number.isInteger(d.round)||d.round<1||d.round>s.schedule.length||
     (pending?s.phase!=='ready'||d.round!==s.round+1:d.round>s.round+Number(!!s.match))||
     !s.schedule[d.round-1].some(f=>f.home===USER&&f.away===d.rival||f.away===USER&&f.home===d.rival))fail();
 };
 if(duty!==undefined)check(duty,true);
 if(last!==undefined)check(last,false);
}
// MGMT-23. Only a neutral delegated plan in automatic play is adaptable.
// Use the opposing roster, never its hidden XI, current RNG or future events.
function delegatedPlan(s,mode,t,other,xi,plan){
 const q=s.managementBasic;
 if(mode!=='auto'||s.unifiedMatchVersion!==1||!q?.autoLineup||!q.autoTraining||M.shapeOf(plan)!=='4-3-3')return plan;
 const defaults={...M.defaults,...M.advancedDefaults};
 if(Object.keys(defaults).some(k=>plan[k]!==defaults[k]))return plan;
 const starters=t.players.filter(p=>xi.slice(1).includes(p.id));
 const rivals=other.players.filter(p=>p.role!=='GK');
 if(!starters.length||!rivals.length)return plan;
 const avg=(ps,attr)=>ps.reduce((n,p)=>n+p[attr],0)/ps.length;
 const energy=avg(starters,'energy'),stamina=avg(starters,'stamina');
 const backs=starters.filter(p=>p.role==='DEF'),mids=starters.filter(p=>p.role==='MID');
 const attack=rivals.filter(p=>p.role==='FWD'),middle=rivals.filter(p=>p.role==='MID');
 const defenders=rivals.filter(p=>p.role==='DEF');
 if(!backs.length||!mids.length||!attack.length||!middle.length||!defenders.length)return plan;
 // Compare counterparts. Do not compare the best passers with the entire opposition.
 const tired=energy<86||starters.filter(p=>p.energy<76).length>=2;
 if(tired)return M.checkPlan({...plan,press:'low'});
 const strongest=(pool,key,n)=>pool.map(p=>p[key]).sort((a,b)=>b-a).slice(0,n)
  .reduce((sum,v)=>sum+v,0)/Math.min(n,pool.length);
 const paceGap=avg(attack,'pace')-avg(backs,'pace');
 if(paceGap>=16&&energy<94)return M.checkPlan({...plan,line:'low'});
 if(energy>=95&&stamina>=58&&paceGap<9&&avg(mids,'stamina')>=avg(middle,'stamina'))
  return M.checkPlan({...plan,press:'high'});
 if(avg(mids,'pass')>=strongest(middle,'pass',3)+8&&avg(mids,'pass')>=strongest(defenders,'defend',4)+5)
  return M.checkPlan({...plan,build:'short'});
 return plan;
}
// The founder remains the world anchor. A coaching appointment follows a club ID.
function managerRecord(s){
 const r=summary(s),record={club:USER,name:user(s).name,season:1,round:0,w:0,d:0,l:0};
 for(const year of [...(s.journey?.history||[]),r]){
  record.w+=year.wins||0;record.d+=year.draws||0;record.l+=year.losses||0;
 }
 return record;
}
// A foreign mandate follows the host league clock. The founding club stays in place.
function hostCountry(s,code){return Catalog.forCareer(s).find(c=>c.code===code);}
function finishAppointment(s,job,endRound){
 const c=s.coaching;
 const {lineup,...record}=job;
 c.history.push({...record,endSeason:job.season,endRound});
 c.extension={...job,tier:job.tier??s.tier,through:job.through??job.season};
 c.current=null;c.left=job.club;c.leftSeason=job.season;c.leftRound=s.round;
}
function resumeAppointment(s){
 const c=s.coaching,old=c?.extension;
 if(!old)return;
 delete c.extension;
 const season=seasonNumber(s);
 if(old.through<season)return;
 const country=old.country??s.country,local=country===s.country;
 const ds=local?divisions(s):D.worldMembership(s,hostCountry(s,country));
 const d=ds.find(x=>x.ids.includes(old.club));
 if(!d)bad();
 const job=c.current={club:old.club,name:old.name,season,round:0,w:0,d:0,l:0,plan:old.plan,
  since:old.since??old.season,through:old.through,tier:d.tier};
 if(!local||d.tier!==s.tier){
  Object.assign(job,{country,cursor:0,total:schedule(d.ids).length});
  saveHostRounds(s,job,hostProgress(s,job));
 }
 if(old.lineup){
  const t=job.country?hostTeam(s,job):team(s,job.club);
  job.lineup={shape:old.lineup.shape,xi:M.recommend(t.players,{formation:old.lineup.shape,advancedVersion:1},old.lineup.xi,true)};
 }
}
function localResults(s,tier,teams,played){
 const year=seasonNumber(s),results=fastResults(inactiveDomesticRng(s,tier,year),teams,played,tier===1?s.backgroundD1Version:undefined);
 const saved=s.coaching?.hostRounds?.[hostKey(year,s.country,tier)];
 if(saved)for(let i=0;i<Math.min(saved.length,results.length);i++)results[i]=saved[i];
 return results;
}
function hostTeam(s,job){
 if(job.country===s.country)return nationalBase(s,job.club);
 const c=hostCountry(s,job.country),base=D.foreignClubs(s,c,job.tier).find(t=>t.id===job.club);
 if(!base)bad();
 return internationalTeam(s,base,c);
}
function worldOffers(s,base,career,interest){
 const year=seasonNumber(s);
 if(!D.worldActive(s,year))return [];
 const countries=Catalog.forCareer(s).filter(c=>c.code!==s.country),offers=[];
 const offset=(s.seed+year+s.round)%countries.length;
 for(let i=0;i<countries.length&&offers.length<3;i++){
  const c=countries[(offset+i)%countries.length];
  const reputation=offers.length?base:interest;
  const tier=Math.min(c.divisions.length,Math.max(1,4-Math.floor(reputation/25)));
  const league=leagueView(s,c.code,year,tier,true);
  if(!league?.rows||league.playedRounds>=league.totalRounds)continue;
  const start=Math.floor((league.rows.length-1)*(1-reputation/100)*.8);
  const index=league.rows.findIndex((r,n)=>n>=start&&!(career.left===r.id&&career.leftSeason===year&&career.leftRound===s.round));
  if(index>=0)offers.push({...league.rows[index],country:c.code,tier,rank:index+1,played:league.playedRounds,total:league.totalRounds});
 }
 return offers;
}
function hostProgress(s,job,limit=job.cursor){
 const c=hostCountry(s,job.country),local=job.country===s.country;
 const clubs=local?divisions(s).find(d=>d.tier===job.tier).ids.map(id=>nationalBase(s,id)):D.foreignClubs(s,c,job.tier);
 const rounds=schedule(clubs.map(t=>t.id)),played=Math.min(limit,worldLeaguePlayed(s,rounds.length));
 if(local){
  const results=localResults(s,job.tier,clubs,played);
  return {teams:clubs,rows:standings(clubs,results),results,rounds,played};
 }
 const rank=foreignRanked(s,c,job.tier,clubs,played);
 return {...rank,rounds,played};
}
function hostKey(year,code,tier){return year+'|'+code+'|'+tier;}
function saveHostRounds(s,job,progress){
 const archive=s.coaching.hostRounds??={};
 const key=hostKey(job.season,job.country,job.tier);
 if(job.country===s.country)(s.coaching.localOrders??={})[key]=progress.teams.map(t=>t.id);
 archive[key]=progress.results;
}
function hostKickoff(s,job,p,n,f){
  const prepareBoth=!!s.coaching.training?.[job.club]||[f.home,f.away].some(id=>{const l=H.campusLevels(s,id);return l.coach>0||l.training>1;});
  const side=id=>{
   const t=p.teams.find(t=>t.id===id);
   const selection=managerPlan(s,t,aiSelection(s,t,worldLeagueDay(s,p.rounds.length,n),'league',2));
   const {coach,training}=H.campusLevels(s,id);
   const prepared=prepareBoth?Q.matchTeam(s,t,selection.xi,true,worldLeagueDay(s,p.rounds.length,n)):t;
   if(prepared!==t)for(const player of prepared.players){
    player.preparation.sharpness=Math.min(100,player.preparation.sharpness+coach);
    player.preparation.load=Math.max(0,player.preparation.load-training+1);
    player.preparation.decisions=Math.min(95,player.preparation.decisions+Math.floor((training-1)/2));
   }
   return {t:prepared,...selection,plan:M.checkPlan({...M.advancedDefaults,...selection.plan})};
  };
  const h=side(f.home),a=side(f.away);
  const seed=internationalRng(s,job.country,job.season,job.tier,n,f.home,f.away,'appointment').rng;
  const limits={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}};
  return M.create(h.t,a.t,h.xi,a.xi,h.plan,a.plan,seed,limits,2,managedEngine(s,job.club,'league'));
}
function advanceHost(s,recorded){
 const job=s.coaching?.current;
 if(!job?.country)return;
 if(job.total&&worldLeaguePlayed(s,job.total)<=job.cursor)return;
 const p=hostProgress(s,job,recorded?job.cursor+1:Infinity);
 if(p.played<=job.cursor)return;
 for(let n=job.cursor;n<p.played;n++){
  const f=p.results[n].find(r=>r.home===job.club||r.away===job.club);
  if(!f)continue;
  const m=recorded||M.advance(hostKickoff(s,job,p,n,f),'full');
  if(m.home.id!==f.home||m.away.id!==f.away)bad();
  trainClub(s,job,p.teams.find(t=>t.id===job.club).players);
  [f.h,f.a]=M.score(m);
  const diff=(f.h-f.a)*(f.home===job.club?1:-1);
  job[diff>0?'w':diff<0?'l':'d']++;
 }
 job.cursor=p.played;
 saveHostRounds(s,job,p);
 if(p.played===p.rounds.length)finishAppointment(s,job,p.played);
}
function managerReputation({w,d,l}){
 const played=w+d+l;
 return Math.min(100,Math.round(15+Math.min(30,played/3)+55*(3*w+d)/(3*played+18)));
}
function founderGames(s){
 const games=[];
 for(const c of [...(s.world?.history??[]),s.world?.current].filter(Boolean)){
  c.rounds.forEach((rows,i)=>{
   const r=rows.find(f=>[f.home,f.away].includes(USER));
   if(r)games.push({club:USER,year:c.season,kind:c.kind??'world',...r,final:i+1===B.cupRounds(c.kind,c.teams?.length??c.entrants.length)});
  });
 }
 return games;
}
// DEV-08. A person can hold multiple appointments. Only a new person starts
// a new reputation. The club, its payments and competition archives stay put.
const successionRoles=['captain','director','family'];
const dynastyEnabled=s=>s.globalEconomyVersion===1&&s.unifiedMatchVersion===1&&!!s.clubAdvanced&&!!s.journey;
const validSuccessor=(name,role)=>successionRoles.includes(role)&&typeof name==='string'&&
 name===name.trim()&&name.length>0&&name.length<=40&&!/[\x00-\x1f\x7f]/.test(name);
function dynastyPeople(s){
 return s.dynasty?.people??[{name:s.manager,season:1,role:'founder'}];
}
function personalCareer(s,index){
 const c=s.coaching??{current:managerRecord(s),history:[]},people=dynastyPeople(s);
 if(people.length===1)return c;
 const id=index??people.length-1,from=people[id].season,to=people[id+1]?.season??Infinity;
 const inside=y=>y>=from&&y<to;
 return {...c,current:inside(c.current?.season)?c.current:null,history:c.history.filter(j=>inside(j.season)),
  founderGames:(c.founderGames||[]).filter(r=>inside(r.year)),cupLog:(c.cupLog||[]).filter(r=>inside(r.year))};
}
function dynastyView(s){
 if(!dynastyEnabled(s))return null;
 const people=dynastyPeople(s),author=people.length-1,season=seasonNumber(s),d=s.dynasty;
 const canManage=foundingManager(s)&&!s.coaching?.live&&!s.world?.current&&['ready','report','complete'].includes(s.phase);
 const players=user(s).players.filter(p=>p.age<=21).map(p=>({id:p.id,name:playerDisplayName(p.name),age:p.age,role:p.role}));
 const promises=(d?.promises||[]).map(p=>{
  const personal=p.kind==='minutes',due=p.season+Number(!personal),target=personal?90:1;
  const rows=personal?(due===season?seasonPlayers(s):s.journey.history[due-1]?.players):null;
  const player=rows?.find(r=>r.id===p.player&&r.name===p.name);
  const actual=personal?(player&&player.minutes>=p.base?player.minutes-p.base:null):
   s.academy?.promotions.filter(x=>x.season===due).length??null;
  const status=p.closed??(actual===null?'unknown':actual>=target&&(personal||season>due)?'kept':season>due?'missed':'open');
  return {...p,due,target,actual:p.closed?p.atClose:actual,status,
   responsible:personal?p.author:season<due?null:season===due?(foundingManager(s)?author:null):p.responsible};
 });
 const available=kind=>canManage&&!promises.some(p=>p.kind===kind&&p.season===season);
 const trust=kind=>{
  const rows=promises.filter(p=>p.kind===kind&&p.responsible===author);
  const kept=rows.filter(p=>p.status==='kept').length,missed=rows.filter(p=>p.status==='missed').length;
  return {kept,missed,level:Math.sign(kept-missed)};
 };
 return {season,author,people:copy(people),pending:d?.pending?copy(d.pending):null,canManage,
  players,promises,minutes:available('minutes')&&s.round<s.schedule.length&&players.length>0,
  academy:available('academy')&&!!s.academy,trust:{minutes:trust('minutes'),academy:trust('academy')}};
}
function dynastyDecision(input,a){
 validate(input);
 const v=dynastyView(input),fields=(...keys)=>Object.keys(a).length===keys.length+2&&keys.every(k=>Object.hasOwn(a,k));
 if(!v?.canManage||a.revision!==input.rev)throw Error('command');
 const s=copy(input),d=s.dynasty??={version:1,people:v.people,promises:[]};
 if(a.type==='dynasty-nominate'){
  if(!fields('role','name')||d.pending||!validSuccessor(a.name,a.role))throw Error('command');
  d.pending={name:a.name,role:a.role};
 }else if(a.type==='dynasty-cancel'){
  if(!fields()||!d.pending)throw Error('command');
  delete d.pending;
 }else{
  const p={kind:a.kind,season:v.season,author:v.author};
  if(a.kind==='minutes'&&v.minutes&&fields('kind','player')&&v.players.some(r=>r.id===a.player)){
   const r=seasonPlayers(s).find(x=>x.id===a.player);
   Object.assign(p,{player:r.id,name:r.name,base:r.minutes});
  }else if(a.kind!=='academy'||!v.academy||!fields('kind'))throw Error('command');
  d.promises.push(p);
 }
 s.rev++;validate(s);return s;
}
function closePersonal(s,reason){
 const p=s.dynasty?.promises.findLast(x=>x.kind==='minutes'&&x.season===seasonNumber(s));
 if(!p||p.closed)return;
 const r=seasonPlayers(s).find(x=>x.id===p.player);
 if(!r||r.minutes<p.base)return;
 const atClose=r.minutes-p.base;
 if(atClose<90)Object.assign(p,{closed:reason,atClose});
}
function dynastyAdvance(before,s){
 const d=s.dynasty;
 if(!d)return;
 const year=seasonNumber(before);
 const personal=d.promises.findLast(p=>p.kind==='minutes'&&p.season===year);
 if(year===seasonNumber(s)){
  if(personal&&!personal.closed&&!user(s).players.some(p=>p.id===personal.player))closePersonal(s,'transfer');
  return;
 }
 // Resolve expiring commitments before assigning the next manager.
 if(personal&&!personal.closed&&B.status(before,personal.player).injuryDays>0){
  const r=s.journey.history.at(-1).players.find(x=>x.id===personal.player);
  if(r&&r.minutes>=personal.base&&r.minutes-personal.base<90)Object.assign(personal,{closed:'injury',atClose:r.minutes-personal.base});
 }
 const club=d.promises.find(p=>p.kind==='academy'&&p.season+1===year);
 if(club)club.responsible=foundingManager(before)?d.people.length-1:null;
 if(!d.pending)return;
 const c=s.coaching??={current:managerRecord(before),history:[],founderGames:founderGames(before)};
 c.history.push({...c.current,endSeason:year,endRound:before.round});
 c.current={club:USER,name:user(s).name,season:year+1,round:0,w:0,d:0,l:0,plan:'balance'};
 s.manager=d.pending.name;
 d.people.push({...d.pending,season:year+1});
 delete d.pending;
 if(s.managementBasic&&s.managementBasic.tacticalDuty?.mode!=='auto')delete s.managementBasic.tacticalDuty;
}
function validateDynasty(s){
 const d=s.dynasty;
 if(d===undefined)return;
 const year=seasonNumber(s),keys=(x,fields)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>fields.includes(k));
 if(!dynastyEnabled(s)||!keys(d,['version','people','promises','pending'])||d.version!==1||
    !Array.isArray(d.people)||!d.people.length||d.people.length>year||
    !Array.isArray(d.promises)||d.promises.length>2*year||d.people.at(-1)?.name!==s.manager)bad();
 const at=y=>d.people.findLastIndex(r=>r.season<=y);
 for(const [i,r] of d.people.entries()){
  if(!keys(r,['season','role','name'])||!Number.isInteger(r.season)||r.season>year||
   (i===0?r.season!==1||r.role!=='founder'||typeof r.name!=='string'||!r.name.trim()||r.name.length>40:
    r.season<=d.people[i-1].season||!validSuccessor(r.name,r.role)||
    !s.coaching?.history.some(j=>j.club===USER&&j.endSeason===r.season-1&&j.endRound===s.journey.history[r.season-2]?.played)))bad();
 }
 if(d.pending!==undefined&&(!keys(d.pending,['role','name'])||!foundingManager(s)||!validSuccessor(d.pending.name,d.pending.role)))bad();
 const seen=new Set();
 for(const p of d.promises){
  if(!p||!['minutes','academy'].includes(p.kind)||!Number.isInteger(p.season)||
     p.season<1||p.season>year||p.author!==at(p.season)||seen.has(p.kind+p.season))bad();
  seen.add(p.kind+p.season);
  if(p.kind==='minutes'){
   if(!keys(p,['kind','season','author','name','player','base','closed','atClose'])||
     typeof p.player!=='string'||!p.player||p.player.length>512||typeof p.name!=='string'||!p.name||p.name.length>256||
     !Number.isSafeInteger(p.base)||p.base<0||p.base>90*s.schedule.length&&p.season===year)bad();
   if(p.closed===undefined?p.atClose!==undefined:
     !['transfer','departure','injury'].includes(p.closed)||!Number.isInteger(p.atClose)||p.atClose<0||p.atClose>=90||
     p.closed==='injury'&&year===p.season)bad();
  }else if(p.kind!=='academy'||!s.academy||!keys(p,['kind','season','author','responsible'])||
   (year>p.season+1?p.responsible!==null&&p.responsible!==at(p.season+1):p.responsible!==undefined))bad();
 }
}
function managerProfile(s,index){
 const now=seasonNumber(s),c=personalCareer(s,index);
 const totals={w:0,d:0,l:0},cups={w:0,d:0,l:0},honours=[],moves=[],clubs=new Map();
 const spells=[...c.history,c.current].filter(Boolean);
 const years=[...(s.journey?.history??[]),summary(s)];
 const entries=spells.flatMap(job=>{
  const code=job.country??s.country,end=job.endSeason??now,active=job===c.current;
  const parts=[{season:job.season,w:job.w,d:job.d,l:job.l}];
  const row=clubs.get(job.club)??{club:job.club,league:{w:0,d:0,l:0},cups:{w:0,d:0,l:0},titles:0};
  Object.assign(row,{name:job.name,code,active});
  for(const k of ['w','d','l'])row.league[k]+=job[k];
  clubs.delete(job.club);
  clubs.set(job.club,row);
  const tier=job.tier??years.find(y=>y.season===job.season)?.tier;
  const result=(year,division,rank,to)=>{
   const info={year,club:job.club,name:job.name,code,tier:division,rank};
   if(rank===1)honours.push({...info,kind:'league'});
   if(to&&to!==division)moves.push({...info,to});
  };
  if(job.club===USER){
   for(const y of years){
    if(y.season<job.season||y.season>end)continue;
    if(y.season>job.season){
     const part={season:y.season,w:y.wins,d:y.draws,l:y.losses};
     for(const k of ['w','d','l'])parts[0][k]-=part[k];
     parts.push(part);
    }
    if(y.season===now&&s.round!==s.schedule.length)continue;
    if(y.season===end&&!active&&job.endRound<y.played)continue;
    if(y.season===job.season&&job.round>=y.played)continue;
    result(y.season,y.tier,y.rank,y.to);
   }
  }else if(!active&&job.w+job.d+job.l){
   const rows=end<now?D.archivedTable(s,code,end,tier):job.country?hostProgress(s,job,job.endRound).rows:table(s);
   if(rows?.length&&job.endRound===schedule(rows.map(t=>t.id)).length){
    const rank=rows.findIndex(r=>r.id===job.club)+1;
    const ds=code===s.country?divisions(s):D.worldMembership(s,hostCountry(s,code),end);
    const i=ds.findIndex(d=>d.tier===tier);
    if(rank&&i>=0){
     const up=i>0&&rank<=movementCount(ds,i-1),down=i<ds.length-1&&rank>rows.length-movementCount(ds,i);
     result(end,tier,rank,up?tier-1:down?tier+1:tier);
    }
   }
  }
  return parts.map(part=>{
   const before=managerReputation(totals);
   for(const k of ['w','d','l'])totals[k]+=part[k];
   return {club:job.club,name:job.name,code,tier:job.club===USER?years.find(y=>y.season===part.season)?.tier:tier,
    ...part,end:part.season,active:active&&part.season===end,before,after:managerReputation(totals)};
  });
 });
 // Older saves cannot identify the owner of every founding-club cup game in a split season.
 const firstAway=spells.find(j=>j.club!==USER)?.season??c.leftSeason??now+1;
 const founder=c.founderGames??founderGames(s).filter(r=>r.year<firstAway);
 for(const r of [...founder,...(c.cupLog??[])]){
  const job=spells.findLast(j=>j.club===r.club&&j.season<=r.year);
  const code=job?.country??r.code??s.country;
  const diff=(r.h-r.a)*(r.home===r.club?1:-1);
  const outcome=diff===0?'d':diff>0?'w':'l';
  cups[outcome]++;
  if(clubs.has(r.club))clubs.get(r.club).cups[outcome]++;
  if(r.winner!==r.club)continue;
  let final=r.final;
  if(final===undefined){
   if(r.kind==='national-super'||r.kind==='super')final=true;
   else if(r.kind==='national'){
    const country=hostCountry(s,code);
    const winner=code===s.country?nationalWinner(s,r.year):foreignNationalWinner(s,country,r.year);
    if(winner===r.club){
     const rows=code===s.country?(worldRecordLookup(s,'history','national',r.year)??s.world?.current)?.rounds:
      foreignArchivedCup(s,country,'national',r.year)?.rounds??projectedCupRounds(s,'national',code,r.year,backgroundNationalEntrants(s,country,r.year));
     final=rows?.at(-1)?.some(f=>f.home===r.home&&f.away===r.away);
    }
   }
   else{
    const archive=globalKind(r.kind)?globalRecord(s,r.kind,r.year):continentalWinner(s,region(code),r.kind,r.year);
    final=archive?.winner===r.club&&archive.rounds?.at(-1)?.some(f=>f.home===r.home&&f.away===r.away);
   }
  }
  if(final)honours.push({year:r.year,club:r.club,code,region:region(code),name:job?.name??(r.home===r.club?r.homeName:r.awayName),kind:r.kind});
 }
 for(const h of honours)if(clubs.has(h.club))clubs.get(h.club).titles++;
 return {name:index===undefined?s.manager:dynastyPeople(s)[index].name,clubs:clubs.size,byClub:[...clubs.values()].reverse(),entries,totals,cups,reputation:managerReputation(totals),honours:honours.sort((a,b)=>b.year-a.year),moves};
}
const {clubVenueName,aiClubIdentity}=T;
function recentAchievements(profile,year){
 const recent=x=>x.year>=year-1&&x.year<=year;
 const titles=profile.honours.filter(recent);
 const promotions=profile.moves.filter(x=>recent(x)&&x.to<x.tier&&
  !titles.some(t=>t.kind==='league'&&t.club===x.club&&t.year===x.year));
 return Math.min(20,titles.length*10+promotions.length*7);
}
// Named local groups only. A shared division or similar rating is not geography.
const localGroups=[
 ['ROU','Snagov','Gruiu','Ciolpani'],['ROU','Domnești','Ciorogârla','Clinceni'],
 ['ROU','Corbeanca','Balotești','Periș'],['ROU','Bran','Moieciu','Fundata'],
 ['ROU','Mogoșoaia','Chiajna'],['ROU','Prejmer','Hărman','Sânpetru'],
 ['ROU','Costinești','Tuzla'],['ROU','Agigea','Cumpăna'],['ROU','Sadu','Rășinari','Șelimbăr'],
 ['ROU','Vama','Mănăstirea Humorului','Cacica'],['ROU','Afumați','Dascălu','Găneasa'],
 ['ENG','Bibury','Adlestrop','Castle Combe']
];
function rivalAllowed(s,id){
 return id!==USER&&countryFor(s).divisions.some(d=>d.clubs.some(t=>t.id===id));
}
function directRecord(s,id,other){
 const now=seasonNumber(s),games=[],seen=new Set();
 const add=(year,r,kind='league',round=0)=>{
  if(!r||!((r.home===id&&r.away===other)||(r.away===id&&r.home===other))||!Number.isInteger(r.h)||!Number.isInteger(r.a))return;
  const key=[year,kind,r.home,r.away,r.h,r.a].join('|');
  if(seen.has(key))return;
  seen.add(key);
  const home=r.home===id;
  games.push({year,kind,round,home,gf:home?r.h:r.a,ga:home?r.a:r.h,pen:r.pen?r.winner===id?'W':'L':null});
 };
 const league=(year,rounds)=>rounds.forEach((rows,i)=>rows.forEach(r=>add(year,r,'league',i+1)));
 league(now,s.results);
 for(const h of s.journey?.history??[])for(const [round,home,away,goals,against] of h.directScores??[])add(h.season,{home,away,h:goals,a:against},'league',round);
 for(const [key,rounds] of Object.entries(s.coaching?.hostRounds??{}))league(Number(key.split('|')[0]),rounds);
 for(const c of [...(s.world?.history??[]),s.world?.current].filter(Boolean))
  c.rounds.forEach((rows,i)=>rows.forEach(r=>add(c.season,r,c.kind??'world',i+1)));
 for(const r of s.coaching?.cupLog??[])add(r.year,r,r.kind);
 games.sort((a,b)=>b.year-a.year||b.round-a.round);
 const w=games.filter(g=>g.gf>g.ga).length,l=games.filter(g=>g.gf<g.ga).length;
 const founder=id===USER||other===USER;
 const local=founder?!!s.journey?.localRival&&s.journey.localRival===(id===USER?other:id):
  localGroups.some(([code,...names])=>{
   if(!id.startsWith(code+':')||!other.startsWith(code+':'))return false;
   const teams=hostCountry(s,code).divisions.flatMap(d=>d.clubs);
   return [id,other].every(k=>names.includes(teams.find(t=>t.id===k)?.name.replace(/^FC | FC$/g,'')));
  });
 const last=games.slice(0,6);
 const rivalry=last.length>=3&&last.filter(g=>Math.abs(g.gf-g.ga)<=1).length>=Math.ceil(last.length*2/3)&&
  Math.abs(last.reduce((n,g)=>n+Math.sign(g.gf-g.ga),0))<=1;
 return {games,w,d:games.length-w-l,l,local,rivalry};
}
function matchInterest(s,home,away,cup=null,appointment=false){
 const duel=directRecord(s,home,away);
 const final=!!cup&&(cup.final===true||!!cup.teams&&cup.rounds.length+(cup.status==='report'?0:1)===B.cupRounds(cup.kind,cup.teams.length));
 let decisive=false;
 if(!cup){
  const job=appointment?s.coaching?.current:null;
  const host=job?.country?hostProgress(s,job):null;
  const played=host?host.played:s.round-(s.phase==='report'?1:0);
  const left=(host?host.rounds.length:s.schedule.length)-played;
  if(left>0&&left<=3){
   const rows=host?.rows??standings(s.teams,s.results.slice(0,played));
   const ds=host?D.worldMembership(s,hostCountry(s,job.country),seasonNumber(s)):divisions(s);
   const i=ds.findIndex(d=>d.tier===(job?.tier??s.tier));
   const cuts=[1];
   if(i>0)cuts.push(movementCount(ds,i-1));
   if(i>=0&&i<ds.length-1)cuts.push(rows.length-movementCount(ds,i));
   decisive=cuts.some(k=>k>0&&k<rows.length&&[home,away].some(id=>{
    const rank=rows.findIndex(r=>r.id===id);
    return rank>=0&&Math.abs(rows[rank].pts-rows[rank<k?k:k-1].pts)<=3*left;
   }));
  }
 }
 const boost=Math.min(40,(duel.local?20:duel.rivalry?10:0)+(final?30:decisive?15:0));
 return {derby:duel.local,rivalry:duel.rivalry,decisive,final,boost};
}
function matchCrowd(s,home,away,cup=null,appointment=false){
 if(!s?.schedule||!home||!away)return null;
 const x=matchInterest(s,home,away,cup,appointment);
 const own=home===USER,club=own?H.view(s):aiClubIdentity(s,home);
 if(!club)return null;
 const {capacity,supporters}=club;
 const report=!appointment&&(cup?cup.status:s.phase)==='report';
 const gate=own&&report?club.lastAttendance:null;
 const demand=own?H.matchAttendance(supporters,capacity,!!cup,x.boost):
  Math.min(capacity,Math.round(supporters*(.39+club.prestige/400)*(cup?1.25:1)*(1+x.boost/100)));
 const attendance=gate?.attendance??(own&&(club.partnerRate||club.community)?H.partnerGate(s,demand,capacity,club.ticketBase,club.partnerRate,club.community).attendance:demand),seats=gate?.capacity??capacity;
 const occupancy=attendance===seats?100:Math.min(99,Math.round(100*attendance/seats));
 return {...x,attendance,capacity:seats,occupancy,estimated:!own||!report,level:occupancy>=90?2:occupancy>=60?1:0};
}
function managerJobs(s){
 const career=personalCareer(s);
 const current=career.current,external=!!current&&current.club!==USER;
 const totals=[...career.history,current].filter(Boolean).reduce((a,r)=>({w:a.w+r.w,d:a.d+r.d,l:a.l+r.l}),{w:0,d:0,l:0});
 const played=totals.w+totals.d+totals.l;
 const reputation=managerReputation(totals);
 const rows=table(s);
 const open=s.basicEdition===1&&s.unifiedMatchVersion===1&&s.round<s.schedule.length&&!s.world?.current&&['ready','report'].includes(s.phase)&&!s.marketEvolution?.threads?.length&&s.marketDay===undefined;
 const offers=[];
 let interest=reputation;
 if(open&&!external){
  const year=seasonNumber(s);
  if(played||career.founderGames?.length||career.cupLog?.length||s.world?.history?.length)
   interest=Math.min(100,reputation+recentAchievements(managerProfile(s),year));
  const eligible=rows.map((r,i)=>({...r,rank:i+1})).filter(r=>r.id!==USER&&
   !(r.id===career.left&&career.leftSeason===year&&career.leftRound===s.round));
  const threshold=score=>Math.floor(rows.length*(1-score/100)*.65);
  const best=eligible.find(r=>r.rank>threshold(interest));
  if(best)offers.push(best);
  offers.push(...eligible.filter(r=>r!==best&&r.rank>threshold(reputation)).slice(0,2));
  offers.push(...worldOffers(s,reputation,career,interest));
 }
 const host=current?.country?hostProgress(s,current):null;
 return {current,external,history:career.history,played,reputation,interest,offers,open,rows:host?.rows??rows,
  host:host?{played:host.played,total:host.rounds.length,next:host.rounds[host.played],last:host.results.at(-1)}:null};
}
const workPlans=['recovery','balanced','intensive'];
function managerDevelopment(s){
 const job=s.coaching?.current,campus=T.appointmentCampus(s);
 if(!job||!campus||job.club===USER)return null;
 const club=job.club,year=seasonNumber(s),t=job.country?hostTeam(s,job):team(s,club);
 const d=s.coaching.training?.[club],pool=s.academyEvolution?.ai[club];
 const academy=campus.options.find(o=>o.target==='academy').from;
 const juniors=pool?pool.players.map(v=>({player:v.player,potential:v.potential})):
  roster({rng:youthSeed(s,club+':class:'+year)},t,hostCountry(s,job.country)||countryFor(s)).filter((p,i)=>[0,2,8,14].includes(i)).map(p=>{
   p.id=club+':cadet:'+year+':'+p.role;p.age=17;
   for(const k of attributes)p[k]=M.clamp(p[k]-7+academy,15,95);
   return {player:p,potential:Math.min(95,M.quality(p)+10+academy)};
  }).filter(v=>!s.coaching.promotions?.some(g=>g.player.id===v.player.id));
 return {club,plan:d?.plan??'auto',juniors,room:t.players.length<24,
  players:t.players.map(p=>({id:p.id,name:p.name,role:p.role,energy:Math.round(p.energy),...d?.players[p.id]}))};
}
function developClub(s,a){
 const v=managerDevelopment(s);
 if(!v||v.club!==a.club)throw Error('command');
 if(a.type==='manager-training'){
  if(!(workPlans.includes(a.plan)||a.player&&a.plan==="team")||a.player!==undefined&&!v.players.some(p=>p.id===a.player))throw Error('command');
  const d=(s.coaching.training??={})[a.club]??={plan:'balanced',players:{}};
  if(!a.player)d.plan=a.plan;
  else if(a.plan==='team')delete (d.players[a.player]??={}).override;
  else (d.players[a.player]??={}).override=a.plan;
  return;
 }
 const junior=v.juniors.find(x=>x.player.id===a.player);
 if(!v.room||!junior)throw Error('command');
 const player=copy(junior.player),club=v.club,season=seasonNumber(s),pool=s.academyEvolution?.ai[club];
 resetPlayer(player);
 const local=!!pool||!s.coaching.current.country||s.coaching.current.country===s.country;
 (s.coaching.promotions??=[]).push({club,season,day:B.clock(s).day,player:copy(player),local});
 if(local){
  const t=nationalBase(s,club);
  if(pool){
   pool.players=pool.players.filter(x=>x.player.id!==player.id);
   youthFillAI(s,t,pool);
   s.academyEvolution.graduates.push({id:player.id,club,season,role:player.role,ability:M.quality(player)});
  }
  t.players.push(player);
  if(s.marketEvolution)s.marketBasic.potential[player.id]=junior.potential;
  T.syncContracts(s);Q.syncAIPreparation(s);
 }
}
function trainClub(s,job,players){
 const d=s.coaching?.training?.[job.club];
 if(!d)return;
 const levels=H.campusLevels(s,job.club);
 for(const p of players){
  const x=d.players[p.id]??={};
  const plan=x.override??d.plan;
  x.load=M.clamp((x.load??0)+({recovery:-10,balanced:-2,intensive:7})[plan]-Math.floor(levels.training/2),-12,30);
  const xp=(x.xp??0)+({recovery:0,balanced:2,intensive:4})[plan]*(p.age<=23?2:1)+(plan==='recovery'?0:levels.coach);
  x.gain=Math.min(8,(x.gain??0)+Math.floor(xp/16));x.xp=xp%16;
 }
}
function managerDecision(input,a){
 const view=managerJobs(input);
 const s=copy(input),career=s.coaching??={current:managerRecord(s),history:[],founderGames:founderGames(s)};
 if(a.type==='manager-extend'){
  const e=career.extension;
  if(!e||career.current||a.club!==e.club||![0,1,2,3].includes(a.years)||a.season!==e.season||e.through>e.season&&a.years!==0)throw Error('command');
  if(a.years)e.through=e.season+a.years;
  else delete career.extension;
 }else if(['manager-training','manager-promote'].includes(a.type))developClub(s,a);
 else if(a.type==='manager-invest')T.investCampus(s,a);
 else if(['manager-trade','manager-renew'].includes(a.type)){
  T.appointmentCommand(s,a);
  const l=career.current.lineup;
  if(a.type==='manager-trade'&&a.direct&&!a.buy&&l?.xi.includes(a.player)){
   const players=(career.current.country?hostTeam(s,career.current):team(s,a.club)).players;
   l.xi=M.recommend(players,{formation:l.shape,advancedVersion:1},l.xi,true);
  }
 }else if(a.type==='manager-lineup'){
  if(!view.external||a.club!==career.current.club)throw Error('command');
  if(a.auto===true)delete career.current.lineup;
  else{
   if(typeof a.shape!=='string'||!Object.hasOwn(M.formations,a.shape))throw Error('formation');
   const xi=validXI(s,career.current.country?hostTeam(s,career.current):team(s,a.club),a.xi,a.shape,B.leagueDay(s),'league');
   career.current.lineup={shape:a.shape,xi};
  }
 }else if(a.type==='manager-plan'){
  if(!view.external||!['protect','balance','attack'].includes(a.plan))throw Error('command');
  career.current.plan=a.plan;
 }else{
  const quit=a.type==='manager-resign',back=a.type==='manager-return';
  if(quit&&(!view.current||(!view.external&&!view.open)))throw Error('command');
  if(back&&view.current)throw Error('command');
  if(!quit&&!back&&!view.offers.some(r=>r.id===a.club))throw Error('command');
  delete career.extension;
  if(s.dynasty&&foundingManager(s)&&!back){
   closePersonal(s,'departure');
   delete s.dynasty.pending;
  }
  const old=career.current;
  if(old){
   delete old.lineup;
   if(old.w+old.d+old.l)career.history.push({...old,endSeason:seasonNumber(s),endRound:old.cursor??s.round});
   career.left=old.club;career.leftSeason=seasonNumber(s);career.leftRound=s.round;
  }
  // The new appointment must never inherit the founder's instructions.
  if(s.managementBasic)delete s.managementBasic.tacticalDuty;
  const club=back?USER:a.club;
  const offer=view.offers.find(r=>r.id===club);
  const abroad=offer?.country?{country:offer.country,tier:offer.tier,cursor:offer.played,total:offer.total}:{};
  career.current=quit?null:{club,name:offer?.name??team(s,club).name,season:seasonNumber(s),round:offer?.played??s.round,w:0,d:0,l:0,plan:'balance',...abroad};
  if(career.current?.country)saveHostRounds(s,career.current,hostProgress(s,career.current));
 }
 T.syncHostBooks(s);s.rev++;validate(s);return s;
}
function managerRound(s,rows){
 const job=s.coaching?.current;if(!job||job.country)return;
 const f=rows.find(x=>x.home===job.club||x.away===job.club);
 if(f){
  const diff=(f.h-f.a)*(f.home===job.club?1:-1);
  job[diff>0?'w':diff<0?'l':'d']++;
 }
 if(job.club!==USER&&f)trainClub(s,job,team(s,job.club).players);
 if(job.club!==USER&&s.round===s.schedule.length)finishAppointment(s,job,s.round);
}
function appointmentXI(pool,shape,preferred){
 const roles=M.shapeRoles(shape),ids=preferred.map((id,i)=>pool.some(p=>p.id===id&&p.role===roles[i])?id:null);
 const picks=M.recommend(pool,shape,ids);
 for(let i=0;i<11;i++)if(!ids[i])ids[i]=picks.find(id=>!ids.includes(id)&&pool.some(p=>p.id===id&&p.role===roles[i]));
 return M.checkXI(pool,ids,shape);
}
function appointmentSelection(s,t,selection){
 const job=s.coaching?.current;
 if(job?.club!==t.id||!job.lineup)return selection;
 const pool=available(s,t,B.leagueDay(s),'league');
 try{
  const {shape,xi}=job.lineup;
  return {plan:M.checkPlan({...selection.plan,formation:shape}),xi:appointmentXI(pool,shape,xi)};
 }catch(e){
  if(e.message!=='lineup')throw e;
  return {...selection,xi:M.recommend(pool,selection.plan,job.lineup.xi)};
 }
}
function managerSquad(s){
 const job=s.coaching?.current;
 if(!job||job.club===USER)return null;
 const t=job.country?hostTeam(s,job):team(s,job.club),day=B.leagueDay(s),pool=available(s,t,day,'league');
 const auto=aiSelection(s,t,day,'league'),selected=appointmentSelection(s,t,auto);
 const shapes={};
 for(const shape of Object.keys(M.formations)){
  try{shapes[shape]=M.recommend(pool,shape,selected.xi);}
  catch(e){if(e.message!=='lineup')throw e;}
 }
 return {club:t.id,shape:M.shapeOf(selected.plan),xi:selected.xi.slice(),shapes,
  custom:!!job.lineup,changed:job.lineup?job.lineup.xi.filter(id=>!selected.xi.includes(id)):[],
  players:t.players.map(p=>({id:p.id,name:p.name,role:p.role,energy:Math.round(p.energy),rating:Math.round(M.quality(p)),...B.matchStatus(s,p.id,day,'league')}))};
}
function managerPlan(s,t,selection){
 const job=s.coaching?.current;
 if(job?.club!==t.id||t.id===USER)return selection;
 selection=appointmentSelection(s,t,selection);
 // The appointment XI can come with a basic AI plan. Attach the advanced
 // defaults before applying the manager's instructions, not after them.
 if(s.tacticalContextVersion===1)selection={...selection,plan:{...M.advancedDefaults,...selection.plan}};
 const attack=job.plan==='attack',protect=job.plan==='protect';
 return {...selection,plan:{...selection.plan,...(selection.plan.advancedVersion===1?{mentality:attack?'attacking':protect?'defensive':'balanced',tempo:attack?'quick':protect?'slow':'balanced'}:{}),press:attack?'high':protect?'low':'balanced',line:attack?'high':protect?'low':'mid',build:attack?'direct':protect?'short':'mixed'}};
}
function appointmentFixture(s){
 const job=s.coaching?.current;
 if(job?.country)return hostProgress(s,job).rounds[job.cursor]?.find(f=>f.home===job.club||f.away===job.club);
 const id=s.coaching?.current?.club;
 if(!id||id===USER||s.phase!=='ready'||s.world?.current)return null;
 return s.schedule[s.round]?.find(f=>f.home===id||f.away===id)||null;
}
function appointmentKickoff(s,f){
 const job=s.coaching.current;
 if(job.country)return hostKickoff(s,job,hostProgress(s,job),job.cursor,f);
 // Use a private RNG cursor until the whole round is settled.
 const cursor={...s},founder=fixture(s);
 if(founder&&founder!==f)M.rand(cursor);
 for(const other of s.schedule[s.round]){
  if(other===f)break;
  if(other!==founder)M.rand(cursor);
 }
 return setupMatch(cursor,f,2,1,true,undefined,s.coaching.current.club);
}
// A calendar command can settle several knockout rounds. Pause before each
// managed fixture, then replay the same command with the completed games.
let cupRun=null;
function managedCupGame(kind,year,index,game,normal,final){
 const run=cupRun;
 if(!run||year!==run.year||![game.home.id,game.away.id].includes(run.job.club))return normal();
 const key=[year,kind,index,game.home.id,game.away.id].join('|');
 const played=run.done[run.cursor++];
 if(!played)throw {pause:run,kind,key,game,final};
 if(played.key!==key||M.minute(played.game)!==90||JSON.stringify(played.game.origin)!==JSON.stringify(game.origin))bad();
 return played.game;
}
function cupManager(s){return s.coaching?.current??s.coaching?.extension;}
function cupCalendar(input,command){
 const pending=input.coaching?.cupSession,job=cupManager(input);
 if(!job||job.club===USER||cupRun)throw Error('command');
 const base=copy(input),done=pending?.done.slice()??[];
 if(pending){
  if(M.minute(input.coaching.live)!==90)throw Error('clock');
  done.push({key:pending.key,game:input.coaching.live});
  command=pending.command;
  delete base.coaching.cupSession;
  if(pending.league)base.coaching.live=pending.league;else delete base.coaching.live;
 }
 const run={job,year:seasonNumber(base)+(command.type==="season"&&job.through>seasonNumber(base)?1:0),done,cursor:0,log:[]};
 cupRun=run;
 try{
  const result=runCurrent(base,command);
  if(run.cursor!==done.length)bad();
  if(run.log.length)(result.coaching.cupLog??=[]).push(...run.log);
  result.rev=input.rev+1;
  return result;
 }catch(e){
  if(e?.pause!==run)throw e;
  const s=copy(base);
  s.coaching.cupSession={command,done,key:e.key,kind:e.kind,final:e.final,league:base.coaching.live??null};
  s.coaching.live=M.advance(e.game,'live');
  s.rev=input.rev+1;
  cupRun=null;validate(s);
  return s;
 }finally{cupRun=null;}
}
function cupLog(kind,year,row,m,final){
 if(!cupRun||year!==cupRun.year||![row.home,row.away].includes(cupRun.job.club))return;
 cupRun.log.push({kind,year,final,code:cupRun.job.country,homeName:m.home.name,awayName:m.away.name,club:cupRun.job.club,home:row.home,away:row.away,h:row.h,a:row.a,pen:row.pen??null,winner:row.winner});
}
function hostKnockouts(before,s){
 if(!cupRun||seasonNumber(s)!==cupRun.year)return;
 const job=cupRun.job,code=job.country;
 if(!code||code===s.country)return;
 const country=hostCountry(s,code),year=cupRun.year;
 for(const kind of ['national-super','national']){
  const clubs=kind==='national'?backgroundNationalEntrants(s,country,year):foreignSuperView(s,country,year)?.clubs;
  if(!clubs?.some(t=>t.id===job.club))continue;
  const days=projectedCupDays(s,kind,year,B.knockoutRounds(clubs.length),code);
  for(let i=visibleCupRounds(before,days);i<visibleCupRounds(s,days);i++){
   const rounds=projectedCupRounds(s,kind,code,year,clubs),f=rounds[i].find(r=>[r.home,r.away].includes(job.club));
   if(!f)continue;
   const teams=[f.home,f.away].map(id=>internationalTeam(s,clubs.find(t=>t.id===id),country));
   const c={kind,season:year,teams,rounds:rounds.slice(0,i),rng:internationalRng(s,code,year,kind,i,'manager').rng};
   const game=cupSetup(s,c,f,2,1,true,undefined,days[i]);
   const m=managedCupGame(kind,year,i,game,()=>M.advance(game,'full'),i+1===rounds.length);
   const [h,a]=M.score(m),pen=h===a?penalties(c,m):null;
   const row={home:f.home,away:f.away,h,a,...(pen?{pen}:{}),winner:(pen?pen.h>pen.a:h>a)?f.home:f.away};
   (s.coaching.cupScores??={})[[year,code,kind,i,f.home,f.away].join('|')]=row;
   cupLog(kind,year,row,m,i+1===rounds.length);
  }
 }
}
function appointmentLive(input,a){
 if(!cupRun&&a.step==='record'&&input.coaching?.live&&M.minute(input.coaching.live)===90)return cupCalendar(input,a);
 const f=appointmentFixture(input),job=cupManager(input);
 const step=simulationStep(input).action;
 if(!input.coaching?.cupSession&&(!f||!job.country&&!['kickoff','bye'].includes(step?.type)))throw Error('command');
 const live=input.coaching.live;
 if(a.step==='record'){
  if(!live||M.minute(live)!==90)throw Error('clock');
  if(job.country){
   let next=copy(input);
   delete next.coaching.live;
   advanceHost(next,live);
   while(next.coaching.current?.cursor===job.cursor){
    const action=simulationStep(next).action;
    if(!action)throw Error('clock');
    next=runCurrent(next,action,undefined,live);
   }
   next.rev=input.rev+1;validate(next);return next;
  }
  return runCurrent(input,step,undefined,true);
 }
 const s=copy(input);
 if(!live){
  if(a.step!=='start')throw Error('clock');
  s.coaching.live=M.advance(appointmentKickoff(s,appointmentFixture(s)),'live');
 }else{
  if(M.minute(live)>=90||!['live','period','full'].includes(a.step)||a.minute!==M.minute(live))throw Error('clock');
  const side=live.home.id===job.club?'home':'away';
  const m=a.plan||a.changes?.length?M.coach(live,side,a.plan||live[side].plan,a.changes||[]):live;
  s.coaching.live=M.advance(m,a.step);
 }
 s.rev++;validate(s);return s;
}
function reportOwner(s,m){
 const cup=s.world?.current;
 if(cup?.match===m&&cup.status==='report'&&[m.home.id,m.away.id].includes(cup.managerClub))return cup.managerClub;
 const d=s.coaching?.duel;
 return d&&m===s.match&&s.phase==='report'&&d.season===seasonNumber(s)&&d.round===s.round&&
  [m.home.id,m.away.id].includes(d.club)?d.club:USER;
}
function validateCoaching(s){
 if(s.coaching===undefined)return;
 const c=s.coaching;
 if(!c||!Array.isArray(c.history)||c.history.some(r=>!r||!Number.isSafeInteger(r.endRound)||!Number.isSafeInteger(r.endSeason))||c.current!==null&&!c.current?.country&&!s.teams.some(t=>t.id===c.current?.club))bad();
 if(c.training!==undefined){
  if(!c.training||Object.getPrototypeOf(c.training)!==Object.prototype)bad();
  for(const [club,d] of Object.entries(c.training)){
   if(club===USER||!workPlans.includes(d?.plan)||!d.players||Object.getPrototypeOf(d.players)!==Object.prototype)bad();
   for(const x of Object.values(d.players)){
    if(!x||x.override!==undefined&&!workPlans.includes(x.override))bad();
    for(const [k,min,max] of [['load',-12,30],['xp',0,15],['gain',0,8]])if(x[k]!==undefined&&(!Number.isInteger(x[k])||x[k]<min||x[k]>max))bad();
   }
  }
 }
 if(c.promotions!==undefined){
  if(!Array.isArray(c.promotions))bad();
  const ids=new Set();
  for(const g of c.promotions){
   const p=g?.player;
   if(!p||g.club===USER||typeof g.local!=='boolean'||!Number.isInteger(g.season)||g.season<1||g.season>seasonNumber(s)||!Number.isInteger(g.day)||g.day<1||g.day>B.clock(s).day||
    !p.id?.startsWith(g.club+':')||ids.has(p.id)||!M.roles.includes(p.role)||!Number.isInteger(p.age)||p.age<17||p.age>19||
    attributes.some(k=>!Number.isInteger(p[k])||p[k]<15||p[k]>95))bad();
   ids.add(p.id);
  }
 }
 if(c.extension!==undefined){
  const e=c.extension,r=c.history.at(-1);
  if(!e||c.current||!r||e.club!==r.club||e.name!==r.name||e.season!==seasonNumber(s)||e.season!==r.endSeason||!Number.isInteger(e.through)||e.through<e.season||e.through>e.season+3||e.plan!==r.plan)bad();
 }
 if(c.hostRounds!==undefined){
  if(!c.hostRounds||Array.isArray(c.hostRounds)||typeof c.hostRounds!=='object')bad();
  for(const [key,results] of Object.entries(c.hostRounds)){
   const [y,code,k]=key.split('|'),year=Number(y),tier=Number(k),country=hostCountry(s,code);
   if(!country||!Number.isInteger(year)||year<1||year>seasonNumber(s)||!D.worldActive(s,year)||!country.divisions.some(d=>d.tier===tier)||key!==hostKey(year,code,tier))bad();
   const ids=code===s.country?c.localOrders?.[key]:D.foreignClubs(s,country,tier,year).map(t=>t.id);
   if(code===s.country){
    const members=year===seasonNumber(s)?divisions(s).find(d=>d.tier===tier)?.ids:D.archivedTable(s,code,year,tier)?.map(t=>t.id);
    if(!Array.isArray(ids)||!members||members.length!==ids.length||new Set(ids).size!==ids.length||ids.some(id=>!members.includes(id)))bad();
   }
   const rounds=schedule(ids);
   if(!Array.isArray(results)||results.length>rounds.length)bad();
   for(const [i,row] of results.entries())if(!Array.isArray(row)||row.length!==rounds[i].length||row.some((f,j)=>!f||f.home!==rounds[i][j].home||f.away!==rounds[i][j].away||![f.h,f.a].every(n=>Number.isSafeInteger(n)&&n>=0)))bad();
  }
 }
 if(c.current?.country){
  const job=c.current;
  if(job.season!==seasonNumber(s)||job.total!==schedule(job.country===s.country?divisions(s).find(d=>d.tier===job.tier).ids:D.foreignClubs(s,hostCountry(s,job.country),job.tier).map(t=>t.id)).length||job.cursor!==c.hostRounds?.[hostKey(job.season,job.country,job.tier)]?.length||job.cursor<job.round||hostTeam(s,job).name!==job.name)bad();
 }
 if(c.cupSession){
  const q=c.cupSession,m=c.live,job=cupManager(s);
  if(!job||!m||!sameTacticalRules(s,m)||!Array.isArray(q.done)||typeof q.key!=='string'||!q.key.endsWith('|'+m.home.id+'|'+m.away.id)||![m.home.id,m.away.id].includes(job.club)||m.aiSides?.length!==1||m[m.aiSides[0]].id===job.club||M.minute(m)<5)bad();
  if(!['manager-live','season','kickoff','bye','next','cup-open','cup-kickoff','cup-next','world-next'].includes(q.command?.type))bad();
  if(q.command.type==='manager-live'&&(q.command.step!=='record'||!q.league||M.minute(q.league)!==90))bad();
  for(const d of q.done){if(!sameTacticalRules(s,d.game)||M.minute(d.game)!==90)bad();M.validateBasic(d.game);}
  M.validateBasic(m);
 }else if(c.live!==undefined){
  const f=appointmentFixture(s),m=c.live;
  if(!f||!m||!sameTacticalRules(s,m)||m.home?.id!==f.home||m.away?.id!==f.away||m.unifiedMatchVersion!==1||m.spatialVersion!==1||
    m.aiSides?.length!==1||m.aiSides[0]!== (f.home===c.current.club?'away':'home')||M.minute(m)<5)bad();
  if(JSON.stringify(m.origin)!==JSON.stringify(appointmentKickoff(s,f).origin))bad();
  M.validateBasic(m);
 }
 for(const r of [...c.history,c.current].filter(x=>x!==null)){
  if(!r||typeof r.club!=='string'||typeof r.name!=='string'||![r.w,r.d,r.l,r.season,r.round].every(n=>Number.isSafeInteger(n)&&n>=0)||r.season<1||r.season>seasonNumber(s))bad();
  if(r.country!==undefined){
   const results=c.hostRounds?.[hostKey(r.season,r.country,r.tier)];
   if(!results||!Number.isInteger(r.cursor)||r.cursor<r.round||r.cursor>results.length||r!==c.current&&r.endRound!==r.cursor)bad();
   const counts={w:0,d:0,l:0};
   for(const round of results.slice(r.round,r.cursor)){
    const f=round.find(m=>m.home===r.club||m.away===r.club);
    if(!f)continue;
    const diff=(f.h-f.a)*(f.home===r.club?1:-1);
    counts[diff>0?'w':diff<0?'l':'d']++;
   }
   if(['w','d','l'].some(k=>r[k]!==counts[k]))bad();
  }
  if(r.lineup!==undefined){
   const l=r.lineup;
   if(r.club===USER||!l||typeof l.shape!=='string'||!Object.hasOwn(M.formations,l.shape)||!Array.isArray(l.xi)||l.xi.length!==11||new Set(l.xi).size!==11||l.xi.some(id=>typeof id!=='string'||!id))bad();
  }
  if(r.club!==USER&&!['attack','balance','protect'].includes(r.plan))bad();
 }
}
function setupMatch(s,f,version=matchBalance(s),calibration=1,spatial=s.matchEvolution===1,assistantMode,managed=USER){const h=B.matchRoster(s,team(s,f.home),'league'),a=B.matchRoster(s,team(s,f.away),'league'),day=B.leagueDay(s);const selection=t=>t.id===USER?{xi:validXI(s,t,s.lineup,s.tactics,day,'league'),plan:s.tactics}:managerPlan(s,t,aiSelection(s,t,day,'league',version));M.rand(s);let seed=s.rng;seed=Math.imul(seed^(seed>>>16),0x7feb352d);seed=Math.imul(seed^(seed>>>15),0x846ca68b);seed=(seed^(seed>>>16))>>>0;const hs=selection(h),as=selection(a),hx=hs.xi,ax=as.xi;
 if(h.id===USER)hs.plan=(managed===USER&&staffKickoff(s,hs.plan))||delegatedPlan(s,assistantMode,h,a,hx,hs.plan);
 if(a.id===USER)as.plan=(managed===USER&&staffKickoff(s,as.plan))||delegatedPlan(s,assistantMode,a,h,ax,as.plan);
 if(managed!==USER){
  const own=h.id===managed?hs:as;
  own.plan=M.checkPlan({...M.advancedDefaults,...own.plan});
 }
 return M.create(Q.matchTeam(s,h,hx,spatial&&!!s.squad?.trainingEvolution,day),Q.matchTeam(s,a,ax,spatial&&!!s.squad?.trainingEvolution,day),hx,ax,hs.plan,as.plan,seed||1,restrictions(s,h,a,day,'league'),version,managed===USER?matchEngine(s,calibration,spatial,assistantMode,'league',h.id===USER||a.id===USER):managedEngine(s,managed,'league'));}
function settle(s,m){const minutes=['home','away'].map(k=>m[k].players.reduce((n,p)=>n+p.minutes-team(s,m[k].id).players.find(q=>q.id===p.id).minutes,0));B.settle(s,m,B.leagueDay(s),'league');for(const k of ['home','away']){const side=m[k],t=team(s,side.id);Q.settleAI(s,t,side,B.leagueDay(s));const goals=new Map();for(const e of m.events)if(e.type==='shot'&&e.outcome==='goal'&&e.side===k)goals.set(e.player,(goals.get(e.player)||0)+1);for(const p of t.players){const mp=side.players.find(v=>v.id===p.id);if(s.registrationBasic&&!mp)continue;const mins=mp.minutes-p.minutes;if(mins>0){p.minutes=mp.minutes;p.apps++;p.goals+=goals.get(p.id)||0;}p.energy=mp.energy;}}
 const [h,a]=M.score(m);return {home:m.home.id,away:m.away.id,h,a,...(m.basic?{minutes}: {})};}
function finalizeRound(s,m){
 const live=s.coaching?.live;
 if(live){
  if(M.minute(live)!==90)throw Error('clock');
  delete s.coaching.live;
 }
 const fixtures=s.schedule[s.round],rows=[];for(const f of fixtures){if(m&&f.home===m.home.id&&f.away===m.away.id){rows.push(settle(s,m));continue;}if(live&&live.home.id===f.home&&live.away.id===f.away){
  M.rand(s);rows.push(settle(s,live));continue;
 }
 let ai=setupMatch(s,f,m?m.balanceVersion:matchBalance(s),m?m.calibration??0:1,m?m.spatialVersion===1:s.matchEvolution===1);ai=M.playHalf(M.playHalf(ai));rows.push(settle(s,ai));}s.results.push(rows);s.round++;managerRound(s,rows);Q.advanceAISeniors(s);for(const t of s.teams)for(const p of t.players)p.energy=Math.min(100,Number((p.energy+17).toFixed(2)));s.phase='report';s.match=m;return s;}
function standings(teams,results){const rows=teams.map(t=>({id:t.id,name:t.name,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));const map=new Map(rows.map(r=>[r.id,r]));for(const rs of results)for(const f of rs){const h=map.get(f.home),a=map.get(f.away);h.p++;a.p++;h.gf+=f.h;h.ga+=f.a;a.gf+=f.a;a.ga+=f.h;if(f.h>f.a){h.w++;a.l++;h.pts+=3;}else if(f.h<f.a){a.w++;h.l++;a.pts+=3;}else{h.d++;a.d++;h.pts++;a.pts++;}}return rows.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id));}
function table(s){return standings(s.teams,s.results);}
function form(s){return s.results.flat().filter(f=>f.home===USER||f.away===USER).map(f=>{const a=f.home===USER?f.h:f.a,b=f.home===USER?f.a:f.h;return a>b?'W':a<b?'L':'D';}).slice(-5);}
// Other domestic divisions use a deliberately light, rating-based result model.
// Their player-level match history is not fabricated. Active division uses the full match kernel.
function countryFor(s){return Catalog.forCareer(s).find(c=>c.code===s.country);}
function seasonNumber(s){return s.journey?.season||1;}
function divisions(s){return s.journey?.divisions||countryFor(s).divisions.map(d=>({tier:d.tier,ids:d.tier===s.tier?s.teams.map(t=>t.id):d.clubs.map(t=>t.id)}));}
function movementCount(ds,i){return Math.min(2,Math.floor(ds[i].ids.length/3),Math.floor(ds[i+1].ids.length/3));}
function summary(s){const rows=table(s),rank=rows.findIndex(t=>t.id===USER)+1,ds=divisions(s),i=ds.findIndex(d=>d.tier===s.tier),up=i>0?movementCount(ds,i-1):0,down=i<ds.length-1?movementCount(ds,i):0;const r=rows[rank-1];const to=s.phase==='complete'?(up&&rank<=up?s.tier-1:down&&rank>rows.length-down?s.tier+1:s.tier):s.tier;return {season:seasonNumber(s),tier:s.tier,rank,clubs:rows.length,played:r.p,points:r.pts,wins:r.w,draws:r.d,losses:r.l,gf:r.gf,ga:r.ga,to,promotionPlaces:up,relegationPlaces:down};}
function overview(s){const rows=table(s),r=summary(s),u=user(s),own=rows[r.rank-1];const targetRank=r.promotionPlaces||1,target=rows[targetRank-1];const remaining=2*(rows.length-1)-own.p;const gap=own.p===0?null:own.pts-target.pts;const results=s.results.flat().filter(f=>f.home===USER||f.away===USER);const last=results.at(-1);const seasonSquad=seasonPlayers(s);const scorers=seasonSquad.filter(p=>p.goals>0).sort((a,b)=>b.goals-a.goals||a.id.localeCompare(b.id));const young=u.players.filter(p=>p.age<=21&&p.minutes>0).sort((a,b)=>b.minutes-a.minutes||a.id.localeCompare(b.id));const history=s.journey?.history||[];return {targetRank,gap,remaining,rank:own.p?r.rank:null,firstWin:own.w===1&&!history.some(h=>h.wins>0),wins:own.w+history.reduce((n,h)=>n+h.wins,0),promotions:history.filter(h=>h.to<h.tier).length,titles:history.filter(h=>h.rank===1).length,last:last?{opponent:team(s,last.home===USER?last.away:last.home).name,gf:last.home===USER?last.h:last.a,ga:last.home===USER?last.a:last.h}:null,scorer:scorers[0]?{name:scorers[0].name,goals:scorers[0].goals,...(u.players.some(p=>p.id===scorers[0].id)?{}:{departed:true})}:null,young:young[0]?{name:young[0].name,age:young[0].age,minutes:young[0].minutes}:null};}
// Advanced I: project confirmed achievements; no new state, RNG or sporting command.
function clubJourney(s){
 const season=seasonNumber(s),r=summary(s),history=s.journey?.history||[],completed=s.phase==='complete'?[...history,r]:history;
 const targetRank=r.promotionPlaces||1,rank=r.played?r.rank:null,finished=s.phase==='complete';
 const goal={season,targetRank,rank,points:r.points,remaining:2*(r.clubs-1)-r.played,finished,status:finished?(r.rank<=targetRank?'achieved':'missed'):rank===null?'unstarted':rank<=targetRank?'in-target':'chasing'};
 // Prefer a notable achievement from the most recent recorded season. Dates
 // are shown only when the underlying event supplies one; no synthetic dates.
 const milestones=[],add=(kind,year,priority,detail={})=>milestones.push({kind,season:year,priority,...detail});
 const promoted=completed.findLast(x=>x.to<x.tier),title=completed.findLast(x=>x.rank===1);
 if(promoted)add('promotion',promoted.season,5,{tier:promoted.to});
 if(title)add('league-title',title.season,6,{tier:title.tier});
 const cups=s.world?.history||[],c=s.world?.current;
 const won=c?.status==='complete'&&c.rounds.at(-1)?.[0]?.winner===s.clubId?c:cups.findLast(x=>x.winner===s.clubId);
 if(won)add('cup',won.season,7,{competition:won.kind||'world'});
 const youth=s.academy?.promotions||[],graduate=youth.at(-1);
 if(graduate)add('youth',graduate.season,4,{day:graduate.day,name:graduate.player.name});
 const projects=(s.clubBasic?.events||[]).filter(e=>e.kind==='completion'||e.kind==='investment'),project=projects.at(-1);
 if(project)add('project',Math.floor((project.day-1)/365)+1,4,{day:project.day,target:project.target,level:project.level});
 const first=[...history,r].find(x=>x.wins>0),latest=[...history,r].findLast(x=>x.wins>0);
 if(first&&first.season===latest.season&&latest.wins===1)add('first-win',first.season,3);
 else if(latest)add('league-wins',latest.season,2,{wins:latest.wins});
 milestones.sort((a,b)=>b.season-a.season||b.priority-a.priority||(b.day||0)-(a.day||0));
 const milestone=milestones.length?(({priority,...event})=>event)(milestones[0]):null;
 return {goal,milestone,promotions:completed.filter(x=>x.to<x.tier).length,titles:completed.filter(x=>x.rank===1).length,cups:cups.filter(x=>x.winner===s.clubId).length+(c?.status==='complete'&&c.rounds.at(-1)?.[0]?.winner===s.clubId?1:0),youthPromoted:youth.length,projectsCompleted:projects.length};
}
function poisson(s,mean){const limit=Math.exp(-mean);let p=1,n=0;do{n++;p*=M.rand(s);}while(p>limit&&n<16);return n-1;}
function clubSizeAt(s,t,year=Infinity,opening=false){
 let size=18+(s.coaching?.promotions??[]).filter(g=>g.club===t.id&&g.season<=year-Number(opening)).length;
 for(const d of s.rosterBasic?.aiDeals||[])if(d?.direct&&d.season<=year-Number(opening)){
  size+=Number(d.buyer===t.id)-Number(d.seller===t.id);
  if(size<B.seniorFloor)return -1;
 }
 return size;
}
function rosterXI(t){
 // Retain historical ratings wherever the default natural XI is available.
 if(['GK','DEF','MID','FWD'].some((role,i)=>t.players.filter(p=>p.role===role).length<[1,4,3,3][i]))
  return M.recommend(t.players,{advancedVersion:1});
 return M.recommend(t.players);
}
function strength(t){return t.players?Math.round(rosterXI(t).reduce((a,id)=>a+M.quality(t.players.find(p=>p.id===id)),0)/11):t.rating;}
// EVO-01 · Only the fast D1 schedule. Fit the scoring rates to paired XI
// simulations. Cap the advantage in mismatches and keep both teams in play.
// The RNG belongs to this league and year. Never draw from the manager's match.
function fastResults(s,teams,limit=Infinity,profile){
 const r=new Map(teams.map(t=>[t.id,strength(t)]));
 return schedule(teams.map(t=>t.id)).slice(0,limit).map(round=>round.map(f=>{
  const diff=r.get(f.home)-r.get(f.away);
  if(profile===1){
   const ratio=Math.exp(M.clamp(.06*diff,-1,1));
   return {...f,h:poisson(s,1.42*ratio+.13),a:poisson(s,1.42/ratio-.13)};
  }
  return {...f,h:poisson(s,M.clamp(1.38+diff/45,.35,3.8)),a:poisson(s,M.clamp(1.12-diff/45,.35,3.8))};
 }));
}
function fastTable(s,teams,limit=Infinity){return standings(teams,fastResults(s,teams,limit));}
// Presentation only. Keep the original names and IDs for archive validation,
// transfer records and deterministic season generation. Pass a player name,
// never a composed label (e.g. top scorer followed by a goal count).
function playerDisplayName(name){
 return typeof name==='string'&&name.endsWith(')')?name.replace(/ \((?:[1-9]\d*|m[1-9]\d*-[01]-(?:GK|DEF|MID|FWD)-[01])\)$/,''):name;
}
function youth(s,t,c,role,serial){const p=roster(s,t,c).find(p=>p.role===role);p.id=t.id+':y'+serial;p.age=17+Math.floor(M.rand(s)*3);p.name+=' ('+serial+')';for(const k of attributes)p[k]=M.clamp(p[k]-4+(t.id===USER&&s.clubBasic?(s.clubBasic.levels.academy-1)*2:0),15,95);return p;}
// R25.2: a persistent, separate youth roster. No match RNG, match eligibility,
// payroll or market ownership before an explicit promotion.
const ACADEMY_SIZE=8,ACADEMY_MAX_AGE=19;
const academyBoundary=s=>!!s.basicEdition&&s.phase==='ready'&&!s.world?.current;
// BAL-17b. A promoted club can recruit from its present division. Only the
// template for the next intake changes, never the club or an existing player.
function academyRecruitment(s,id=USER){
 if(s.academyPathVersion!==1||!s.academyEvolution)return null;
 const club=id===USER?user(s):nationalBase(s,id);
 const catalog=countryFor(s).divisions;
 const origin=id===USER?catalog.at(-1):catalog.find(d=>d.clubs.some(t=>t.id===id));
 const tier=divisions(s).find(d=>d.ids.includes(id)).tier;
 const division=catalog.find(d=>d.tier===tier);
 const average=division.clubs.reduce((sum,t)=>sum+t.rating,0)/division.clubs.length;
 const level=id===USER?s.clubBasic.levels.academy:s.worldEvolution.aiAcademies[id];
 const base=club.rating;
 // Basic, Medium and Advanced recoup 50%, 75% and 100% of a positive gap.
 const boost=l=>tier<origin.tier?Math.round(Math.max(0,average-base)*(3+l)/8):0;
 return {tier,base,boost:boost(level),next:level<5?boost(Math.min(5,level+2)):null};
}
function academySource(s,t){
 if(s.academyPathVersion!==1)return t;
 const recruitment=academyRecruitment(s,t.id);
 const extra=recruitment?.boost;
 if(s.rivalIntakeVersion&&seasonNumber(s)>1&&t.id!==USER&&recruitment?.tier===1){
  const intake=T.d1Intake(s,t,countryFor(s),seasonNumber(s));
  // Retain the existing recruitment floor earned through promotion.
  if(extra)intake.rating=Math.max(intake.rating,t.rating+extra);
  return intake;
 }
 return extra?{id:t.id,rating:t.rating+extra}:t;
}
function academyFill(s){const a=s.academy,level=s.clubBasic.levels.academy,source=academySource(s,user(s));while(a.players.length<(s.academyEvolution?YOUTH_SIZE:ACADEMY_SIZE)){const serial=++a.serial,role=s.academyEvolution?youthRole(a.players):M.roles.slice().sort((x,y)=>a.players.filter(v=>v.player.role===x).length-a.players.filter(v=>v.player.role===y).length||M.roles.indexOf(x)-M.roles.indexOf(y))[0];const rng={rng:parseInt(checksum(`${s.seed}:r25.2:academy:${serial}`),16)||1};const player=roster(rng,source,countryFor(s)).find(p=>p.role===role);player.id=`${USER}:a${serial}`;player.age=17;for(const k of attributes)player[k]=M.clamp(player[k]-6+(level-1)*2,15,95);const potential=Math.min(95,M.quality(player)+10+Math.floor(M.rand(rng)*9)+(level-1)*2);a.players.push({player,potential,joinedSeason:seasonNumber(s),intakeLevel:level,...(s.academyEvolution?{youth:youthProfile()}: {})});}}
function academyPromoteBlock(s){if(!academyBoundary(s)||!B.registrationView(s)?.canEdit)return 'window';return null;}
function academyCommand(s,a){if(!academyBoundary(s))throw Error('academyBoundary');if(a.type==='academy-start'){if(s.academy)throw Error('academyState');s.academy={version:1,openingDay:B.clock(s).day,serial:0,players:[],promotions:[]};academyFill(s);return;}if(!s.academy)throw Error('academyState');const block=academyPromoteBlock(s);if(block)throw Error(block==='window'?'registrationWindow':'rosterSize');const i=s.academy.players.findIndex(v=>v.player.id===a.id);if(i<0)throw Error('academyPlayer');const v=s.academy.players[i],p=v.player,profile=Q.profile(s,p);if(s.academyEvolution&&!youthEligible(s.academy.players.filter((_,j)=>j!==i)))throw Error('youthMinimum');s.academy.players.splice(i,1);s.academy.promotions.push({id:p.id,day:B.clock(s).day,season:seasonNumber(s),round:s.round,dealCount:s.marketBasic.deals.length,player:copy(p),potential:v.potential,joinedSeason:v.joinedSeason,intakeLevel:v.intakeLevel,...(v.youth?{youth:copy(v.youth)}:{})});user(s).players.push(p);s.squad.players[p.id]={...profile,potential:v.potential,expires:seasonNumber(s)+1};}
function academyAdvance(before,s){if(s.academyEvolution){advanceYouth(before,s);return;}if(!s.academy||seasonNumber(before)===seasonNumber(s))return;const a=s.academy;for(const v of a.players){const p=v.player;p.age++;if(p.age<=ACADEMY_MAX_AGE){const attr=({GK:'save',DEF:'defend',MID:'pass',FWD:'finish'})[p.role];for(const k of [attr,'stamina']){const old=p[k];p[k]=Math.min(95,old+1);if(M.quality(p)>v.potential)p[k]=old;}}}a.players=a.players.filter(v=>v.player.age<=ACADEMY_MAX_AGE);academyFill(s);}
// ECON-08. Count vacancies without rolling a future intake.
function academyIntake(s){
 if(!s.academyEvolution||!s.academy)return null;
 const players=s.academy.players;
 const years=players.length<YOUTH_SIZE?1:ACADEMY_MAX_AGE+1-Math.max(...players.map(v=>v.player.age));
 const places=YOUTH_SIZE-players.filter(v=>v.player.age+years<=ACADEMY_MAX_AGE).length;
 return {season:seasonNumber(s)+years,places,capacity:YOUTH_SIZE};
}
function academyReport(s){
 if(!s.academyEvolution||!s.academy)return null;
 // Only actual U20 promotions. Emergency replacements and AI trainees have other IDs.
 const owned=new Map(user(s).players.map(p=>[p.id,p]));
 const graduates=new Map(s.academy.promotions.map(v=>[v.id,{id:v.id,season:v.season,owned:owned.has(v.id),sale:null}]));
 let receipts=0,sold=0,inSquad=0;
 const year=seasonNumber(s);
 const renewals=new Map();
 for(const r of s.marketAdvanced?.renewals||[]){
  if(graduates.has(r.id))renewals.set(r.id,(renewals.get(r.id)||0)+1);
 }
 for(const d of s.marketBasic.deals){
  const g=graduates.get(d.out?.id);
  if(!g||g.sale||d.season<g.season)continue;
  if(d.kind==='loan'&&d.mode==='outbound'&&d.season===year)g.away=true;
  if(d.kind!=='sale')continue;
  // Attribute only the first sale. A later buyback and resale are separate operations.
  g.sale={season:d.season,amount:d.amount};
  receipts+=d.amount;sold++;
 }
 // ECON-10. Both snapshots use today's public tariff. A reference price
 // never contributes to cash. End the comparison at the first sale.
 let expiring=0,advice;
 const mode=s.managementBasic?.contractMode??'manual';
 for(const v of s.academy.promotions){
  const g=graduates.get(v.id);
  if(!g.owned)continue;
  const p=owned.get(g.id),profile=s.squad.players[g.id];
  if(!g.sale&&profile&&!T.activeLoan(s,g.id)){
   g.valuation={initial:T.value(v.player,s),current:T.value(p,s),base:T.salePrice(p,s)};
   const due=profile.expires===year;
   g.contract={expires:profile.expires,due,renewals:renewals.get(g.id)||0};
   if(due){
    expiring++;
    if(mode==='auto'&&s.phase==='ready'&&s.round<s.schedule.length-1){
     advice??=new Map((contractPlan(s)?.rows||[]).map(r=>[r.id,r]));
     const row=advice.get(g.id);
     if(row)g.contract.forecast={approve:row.approve,reason:row.reason};
    }
   }
  }
  inSquad++;
 }
 // New levels count strictly after completion. Billed amounts can include arrears.
 let works=0,upkeep=0,level=1,i=0;
 const events=s.clubBasic.events.filter(e=>e.target==='academy');
 for(const e of events)if(e.kind==='project'||e.kind==='investment')works+=e.cost;
 for(const entry of s.finance.entries){
  if(entry.kind!=='operations'||!(entry.day>s.finance.economyStartDay))continue;
  while(i<events.length&&events[i].day<entry.day){
   const e=events[i++];
   if(['investment','completion','downsizing'].includes(e.kind))level=e.level;
  }
  upkeep+=H.academyUpkeep(level,s);
 }
 return {works,upkeep,inSquad,sold,receipts,coverage:receipts-works-upkeep,expiring,mode,graduates:Object.fromEntries(graduates)};
}
function academyView(s){if(!s.basicEdition)return null;const a=s.academy,blocked=academyPromoteBlock(s);return {active:!!a,canStart:!a&&academyBoundary(s),blocked,level:s.clubBasic.levels.academy,capacity:s.academyEvolution?YOUTH_SIZE:ACADEMY_SIZE,maxAge:ACADEMY_MAX_AGE,seniorSize:user(s).players.length,seniorMax:null,players:(a?.players||[]).map(v=>({...copy(v),ovr:M.quality(v.player),wage:Q.wage(v.player,s),expires:seasonNumber(s)+1,...(s.academyEvolution?{canPromote:!blocked&&youthEligible(a.players.filter(x=>x!==v))}:{})})),promotions:copy(a?.promotions||[]),...(s.academyEvolution?{competition:youthView(s)}:{})};}
function validateAcademy(s,pids){const a=s.academy;if(a===undefined)return;const now=seasonNumber(s),day=B.clock(s).day,ok=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h,fail=()=>{throw Error('academyState');};if(!s.basicEdition||!a||a.version!==1||!ok(a.openingDay,1,day)||!ok(a.serial,ACADEMY_SIZE,(s.academyEvolution?YOUTH_SIZE*(now-Math.floor((a.openingDay-1)/365)+1):ACADEMY_SIZE*(now-Math.floor((a.openingDay-1)/365))))||!Array.isArray(a.players)||a.players.length>(s.academyEvolution?YOUTH_SIZE:ACADEMY_SIZE)||!Array.isArray(a.promotions)||a.promotions.length>a.serial)fail();const start=Math.floor((a.openingDay-1)/365)+1,used=new Set();function check(v,year){const p=v?.player;if(!p||typeof p.id!=='string'||!p.id.startsWith(USER+':a')||!ok(Number(p.id.slice((USER+':a').length)),1,a.serial)||p.id!==USER+':a'+Number(p.id.slice((USER+':a').length))||used.has(p.id)||typeof p.name!=='string'||!p.name||!M.roles.includes(p.role)||!ok(v.joinedSeason,start,year)||p.age!==17+year-v.joinedSeason||!ok(p.age,17,ACADEMY_MAX_AGE)||!ok(v.intakeLevel,1,5)||attributes.some(k=>!ok(p[k],15,95))||!ok(v.potential,M.quality(p),95)||p.energy!==100||p.minutes!==0||p.apps!==0||p.goals!==0)fail();used.add(p.id);}
 let lastDay=a.openingDay,lastDeals=0;for(const v of a.promotions){if(!v||!ok(v.season,start,now)||!ok(v.day,lastDay,day)||v.season!==Math.floor((v.day-1)/365)+1||!ok(v.dealCount,lastDeals,s.marketBasic.deals.length))fail();const n=v.season===now?s.teams.length:s.journey.history[v.season-1]?.clubs,length=(n+n%2-1)*2;if(!ok(v.round,0,length-1)||B.transferWindow({globalEconomyVersion:s.globalEconomyVersion,schedule:{length},round:v.round})===null||v.day!==B.leagueDate(s,v.round,v.season,length)||v.season===now&&v.round>s.round||s.marketBasic.deals[v.dealCount-1]?.day>v.day||s.marketBasic.deals[v.dealCount]?.day<v.day)fail();check(v,v.season);if(v.id!==v.player.id)fail();lastDay=v.day;lastDeals=v.dealCount;if(v.season<now&&!s.journey.history[v.season-1]?.players.some(p=>p.id===v.id))fail();if(v.season===now&&!user(s).players.some(p=>p.id===v.id)&&!s.marketBasic.deals.some(d=>d.season===now&&d.out?.id===v.id))fail();}
 for(const v of a.players){check(v,now);if(pids.has(v.player.id))fail();pids.add(v.player.id);}for(const p of [...s.teams,...(s.journey?.inactive||[])].flatMap(t=>t.players||[]))if(p.id.startsWith(USER+':a')&&!a.promotions.some(v=>v.id===p.id))fail();}
// R25.10.11: domestic youth academies and a development league in the managed tier.
// Independent deterministic seeds; senior RNG and accounts are not touched by youth games.
const YOUTH_SIZE=18,YOUTH_FOCUSES=['balanced','technical','tactical','fitness','recovery'],YOUTH_SELECTION=['quality','development'];
const YOUTH_TARGET={GK:2,DEF:6,MID:6,FWD:4};
function youthRole(players){return Object.keys(YOUTH_TARGET).sort((a,b)=>(YOUTH_TARGET[b]-players.filter(v=>v.player.role===b).length)-(YOUTH_TARGET[a]-players.filter(v=>v.player.role===a).length))[0];}
function youthProfile(focus='balanced'){return {focus,xp:0,gains:0,apps:0,minutes:0,goals:0,sharpness:65,energy:100};}
function youthEligible(players){return players.length>=11&&players.some(v=>v.player.role==='GK')&&players.filter(v=>v.player.role!=='GK').length>=10;}
function youthSeed(s,key){return parseInt(checksum(`${s.seed}:r25.10.11:youth:${key}`),16)||1;}
function youthClubs(s){return [...s.teams,...s.journey.inactive].filter(t=>t.id!==USER);}
function youthFillAI(s,t,pool){if(pool.players.length>=YOUTH_SIZE)return;const source=academySource(s,t);while(pool.players.length<YOUTH_SIZE){const serial=++pool.serial,role=youthRole(pool.players),rng={rng:youthSeed(s,`${t.id}:intake:${serial}`)},player=roster(rng,source,countryFor(s)).find(p=>p.role===role);player.id=`${t.id}:u20:${serial}`;player.age=17;for(const k of attributes)player[k]=M.clamp(player[k]-6,15,95);const potential=Math.min(95,M.quality(player)+10+Math.floor(M.rand(rng)*9));pool.players.push({player,potential,joinedSeason:seasonNumber(s),intakeLevel:1,youth:youthProfile()});}}
function enableYouth(s){const year=seasonNumber(s);s.academyEvolution={version:1,openingSeason:year,openingRound:s.round,selection:'quality',results:[],history:[],ai:{},graduates:[]};for(const v of s.academy.players)v.youth=youthProfile();academyFill(s);for(const t of youthClubs(s)){const pool=s.academyEvolution.ai[t.id]={serial:0,players:[]};youthFillAI(s,t,pool);}}
function youthPlayers(s,id){return id===USER?s.academy.players:s.academyEvolution.ai[id].players;}
function youthCommand(s,a){const e=s.academyEvolution;if(!e||!academyBoundary(s))throw Error('academyBoundary');if(a.type==='academy-lineup'){if(!YOUTH_SELECTION.includes(a.mode))throw Error('academyTraining');e.selection=a.mode;return;}const v=s.academy.players.find(v=>v.player.id===a.id);if(!v||!YOUTH_FOCUSES.includes(a.focus))throw Error('academyTraining');v.youth.focus=a.focus;}
function youthGrow(v,units,level){const x=v.youth,p=v.player,focus=x.focus;const key=focus==='technical'?(p.role==='FWD'?'finish':'pass'):focus==='tactical'?(p.role==='GK'?'save':'defend'):focus==='fitness'?'stamina':({GK:'save',DEF:'defend',MID:'pass',FWD:'finish'})[p.role];if(focus==='recovery'){x.energy=Math.min(100,x.energy+10);return;}if(x.gains>=5||p[key]>=95||M.quality(p)>=v.potential){x.xp=0;return;}x.xp+=units+Math.floor((level-1)/2);while(x.xp>=12&&x.gains<5&&p[key]<95&&M.quality(p)<v.potential){p[key]++;if(M.quality(p)>v.potential){p[key]--;break;}x.xp-=12;x.gains++;}x.xp=Math.min(11,x.xp);}
function youthMatch(s,f,round){const e=s.academyEvolution,plan={...M.defaults,...M.advancedDefaults},selection=id=>{const vs=youthPlayers(s,id),development=id===USER&&e.selection==='development';const players=vs.map(v=>({...v.player,energy:Math.min(100,v.youth.energy+45),preparation:{technique:Math.round((v.player.pass+v.player.pace+v.player.finish)/3),decisions:Math.round((v.player.pass+v.player.defend+v.player.stamina)/3),composure:Math.round((v.player.finish+v.player.save+v.player.pass)/3),sharpness:v.youth.sharpness,load:Math.max(0,100-v.youth.energy)}}));const ranked=vs.slice().sort((a,b)=>a.youth.minutes-b.youth.minutes||b.potential-a.potential||a.player.id.localeCompare(b.player.id));const preferred=development?ranked.slice(0,11).map(v=>v.player.id):[];const t=team(s,id);return {id,name:t.name,players,xi:M.recommend(players,plan,preferred)};};
 const h=selection(f.home),a=selection(f.away),restrictions={home:{blocked:[],restricted:[]},away:{blocked:[],restricted:[]}},m=M.advance(M.create(h,a,h.xi,a.xi,plan,plan,youthSeed(s,`${seasonNumber(s)}:${round}:${f.home}:${f.away}`),restrictions,2,s.unifiedMatchVersion===1?unifiedEngine('youth:automatic','league'):{version:1,managedId:'youth:automatic',calibration:1,spatial:1}),'full'),[hg,ag]=M.score(m);
 for(const side of ['home','away']){const id=m[side].id,goals=new Map();for(const ev of m.events)if(ev.type==='shot'&&ev.outcome==='goal'&&ev.side===side)goals.set(ev.player,(goals.get(ev.player)||0)+1);for(const v of youthPlayers(s,id)){const p=m[side].players.find(p=>p.id===v.player.id),x=v.youth,mins=p.minutes;x.energy=Math.min(100,Math.round(p.energy));if(mins>0){x.apps++;x.minutes+=mins;x.goals+=goals.get(p.id)||0;}x.sharpness=M.clamp(x.sharpness+(mins>=45?4:mins>0?1:-2),0,100);youthGrow(v,2+Math.floor(mins/30)+(id===USER?0:(s.worldEvolution?.aiAcademies[id]??1)-1),id===USER?s.clubBasic.levels.academy:s.worldEvolution?.aiAcademies[id]??1);}}
 return {...f,h:hg,a:ag};}
function readyYouth(pool,role){
 return pool.players.filter(v=>v.player.age>=18&&v.player.role===role).sort((a,b)=>M.quality(b.player)-M.quality(a.player)||b.youth.minutes-a.youth.minutes||a.player.id.localeCompare(b.player.id))[0];
}
function graduateAI(s,t,role){const e=s.academyEvolution,pool=e.ai[t.id];if(!pool)return null;const v=readyYouth(pool,role);if(!v)return null;pool.players=pool.players.filter(x=>x!==v);const p=copy(v.player);p.age++;resetPlayer(p);if(s.marketEvolution)s.marketBasic.potential[p.id]=v.potential;e.graduates.push({id:p.id,club:t.id,season:seasonNumber(s),role:p.role,ability:M.quality(p)});return p;}
function youthSeasonRecord(s){const e=s.academyEvolution,year=seasonNumber(s),players=[...s.academy.players,...s.academy.promotions.filter(v=>v.season===year&&v.youth)].map(v=>({id:v.player.id,name:v.player.name,age:v.player.age,role:v.player.role,ovr:M.quality(v.player),potential:v.potential,apps:v.youth.apps,minutes:v.youth.minutes,goals:v.youth.goals,gains:v.youth.gains}));return {season:year,tier:s.tier,openingRound:e.openingRound,clubs:s.teams.map(t=>({id:t.id,name:t.name})),results:copy(e.results),players};}
function advanceYouth(before,s){const e=s.academyEvolution;if(seasonNumber(before)!==seasonNumber(s)){e.history.push(youthSeasonRecord(before));e.openingRound=0;e.results=[];for(const v of s.academy.players){v.player.age++;v.youth=youthProfile(v.youth.focus);}s.academy.players=s.academy.players.filter(v=>v.player.age<=ACADEMY_MAX_AGE);academyFill(s);for(const t of youthClubs(s)){const pool=e.ai[t.id];for(const v of pool.players){if(!v.youth.apps)youthGrow(v,12+((s.worldEvolution?.aiAcademies[t.id]??1)-1)*6,s.worldEvolution?.aiAcademies[t.id]??1);v.player.age++;v.youth=youthProfile(v.youth.focus);}pool.players=pool.players.filter(v=>v.player.age<=ACADEMY_MAX_AGE);youthFillAI(s,t,pool);}return;}
 if(s.round===before.round)return;const r=s.round-1;if(r!==e.openingRound+e.results.length)throw Error('academyEvolution');e.results.push(s.schedule[r].map(f=>youthMatch(s,f,r)));}
function youthView(s){const e=s.academyEvolution,clubs=s.teams.map(t=>({id:t.id,name:t.name})),last=e.results.at(-1)?.find(f=>[f.home,f.away].includes(USER)),next=s.schedule[s.round]?.find(f=>[f.home,f.away].includes(USER));return {selection:e.selection,focuses:YOUTH_FOCUSES.slice(),selections:YOUTH_SELECTION.slice(),canManage:academyBoundary(s),openingRound:e.openingRound,playedRounds:e.results.length,remaining:s.schedule.length-s.round,clubs:clubs.length,domesticAcademies:Object.keys(e.ai).length+1,graduates:e.graduates.length,table:standings(clubs,e.results),last:last?{opponent:team(s,last.home===USER?last.away:last.home).name,gf:last.home===USER?last.h:last.a,ga:last.home===USER?last.a:last.h}:null,next:next?team(s,next.home===USER?next.away:next.home).name:null,history:e.history.map(h=>({season:h.season,tier:h.tier,rank:standings(h.clubs,h.results).findIndex(t=>t.id===USER)+1,played:standings(h.clubs,h.results).find(t=>t.id===USER).p,players:copy(h.players)}))};}
function validateYouth(s,pids){const e=s.academyEvolution;if(e===undefined){if(s.academy?.players.some(v=>v.youth!==undefined)||s.academy?.promotions.some(v=>v.youth!==undefined))throw Error('academyEvolution');return;}const fail=()=>{throw Error('academyEvolution');},ok=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h,year=seasonNumber(s);if(!s.academy||!s.squad?.trainingEvolution||!e||e.version!==1||!ok(e.openingSeason,1,year)||!ok(e.openingRound,0,s.round)||!YOUTH_SELECTION.includes(e.selection)||!Array.isArray(e.history)||e.history.length!==year-e.openingSeason||!Array.isArray(e.results)||e.results.length!==s.round-e.openingRound||!e.ai||!Array.isArray(e.graduates)||!youthEligible(s.academy.players))fail();
 const clubs=youthClubs(s),clubIds=new Set(clubs.map(t=>t.id)),graduateIds=new Set();if(Object.keys(e.ai).length!==clubIds.size)fail();
 for(const g of e.graduates){if(!g||!clubIds.has(g.club)||!ok(g.season,e.openingSeason+(s.coaching?.promotions?.some(x=>x.player.id===g.id)?0:1),year)||!M.roles.includes(g.role)||!ok(g.ability,15,95)||typeof g.id!=='string'||!ok(Number(g.id.split(':').at(-1)),1,e.ai[g.club]?.serial)||g.id!==`${g.club}:u20:${Number(g.id.split(':').at(-1))}`||graduateIds.has(g.id))fail();graduateIds.add(g.id);}
 for(const id of [...pids,...(s.marketBasic?.free||[]).map(p=>p.id)])if(typeof id==='string'&&id.includes(':u20:')&&!graduateIds.has(id))fail();
 const stat=(x,games=100)=>!!x&&YOUTH_FOCUSES.includes(x.focus)&&ok(x.xp,0,11)&&ok(x.gains,0,5)&&ok(x.apps,0,games)&&ok(x.minutes,x.apps,90*x.apps)&&ok(x.goals,0,100*x.apps)&&ok(x.sharpness,0,100)&&ok(x.energy,0,100);
 function resultRows(clubs,rows,opening){const fixtures=schedule(clubs.map(t=>t.id));if(!ok(opening,0,fixtures.length)||!Array.isArray(rows)||rows.length>fixtures.length-opening)fail();for(let i=0;i<rows.length;i++){const f=fixtures[opening+i],r=rows[i];if(!Array.isArray(r)||r.length!==f.length||r.some((x,j)=>!x||x.home!==f[j].home||x.away!==f[j].away||!ok(x.h,0,100)||!ok(x.a,0,100)))fail();}return new Map(standings(clubs,rows).map(r=>[r.id,r]));}
 const ids=new Set([...clubIds,USER]);for(let i=0;i<e.history.length;i++){const h=e.history[i],n=h?.clubs?.length;if(!h||h.season!==e.openingSeason+i||!s.journey.history[h.season-1]||h.tier!==s.journey.history[h.season-1].tier||n!==s.journey.history[h.season-1].clubs||new Set(h.clubs.map(t=>t.id)).size!==n||!h.clubs.every(t=>ids.has(t.id)&&typeof t.name==='string')||!h.clubs.some(t=>t.id===USER)||h.results.length!==(n+n%2-1)*2-h.openingRound||i>0&&h.openingRound!==0||!Array.isArray(h.players)||new Set(h.players.map(p=>p.id)).size!==h.players.length)fail();const r=resultRows(h.clubs,h.results,h.openingRound).get(USER);if(h.players.some(p=>!p.id.startsWith(USER+':a')||!ok(p.age,17,19)||!M.roles.includes(p.role)||!ok(p.ovr,15,95)||!ok(p.potential,p.ovr,95)||!ok(p.apps,0,r.p)||!ok(p.minutes,p.apps,90*p.apps)||!ok(p.goals,0,r.gf)||!ok(p.gains,0,5))||h.players.reduce((n,p)=>n+p.goals,0)!==r.gf)fail();}
 const table=resultRows(s.teams,e.results,e.openingRound);const currentUser=[...s.academy.players,...s.academy.promotions.filter(v=>v.season===year&&v.youth)];const ur=table.get(USER);if(currentUser.some(v=>!stat(v.youth,ur.p))||currentUser.reduce((n,v)=>n+v.youth.goals,0)!==ur.gf||s.academy.promotions.some(v=>v.youth&&!stat(v.youth)))fail();
 for(const t of clubs){const pool=e.ai[t.id],r=table.get(t.id),games=r?.p||0;if(!pool||!ok(pool.serial,YOUTH_SIZE,YOUTH_SIZE*(year-e.openingSeason+1)+(s.coaching?.promotions??[]).filter(g=>g.club===t.id).length)||!Array.isArray(pool.players)||pool.players.length!==YOUTH_SIZE||!youthEligible(pool.players))fail();for(const v of pool.players){const p=v?.player;if(!p||typeof p.id!=='string'||!p.id.startsWith(t.id+':u20:')||!ok(Number(p.id.split(':').at(-1)),1,pool.serial)||p.id!==`${t.id}:u20:${Number(p.id.split(':').at(-1))}`||pids.has(p.id)||graduateIds.has(p.id)||typeof p.name!=='string'||!p.name||!M.roles.includes(p.role)||!ok(v.joinedSeason,e.openingSeason,year)||p.age!==17+year-v.joinedSeason||!ok(p.age,17,19)||v.intakeLevel!==1||attributes.some(k=>!ok(p[k],15,95))||!ok(v.potential,M.quality(p),95)||p.energy!==100||p.minutes!==0||p.apps!==0||p.goals!==0||!stat(v.youth,games))fail();pids.add(p.id);}if(pool.players.reduce((n,v)=>n+v.youth.goals,0)!==(r?.gf||0))fail();}
}
function initJourney(s){if(s.journey)return;const c=countryFor(s);s.journey={season:1,history:[],divisions:divisions(s),inactive:c.divisions.filter(d=>d.tier!==s.tier).flatMap(d=>d.clubs.map(t=>({...t}))),serial:0,development:[],budget:0,offers:[]};}
const resetPlayer=T.resetPlayer;
// MGMT-16. Decide after loans return, before any player ages. Retirements
// get first claim on their own position. Allow one further succession per
// club only when an actual U20 can already improve an expiring reserve.
function succession(s,t,observed,budgets){
 const pool=s.academyEvolution?.ai[t.id];
 if(!budgets||!pool||t.id===USER)return null;
 const a=s.marketBasic.aiAccounts,core=T.coreAI(t);
 const retiring=new Set(t.players.filter(p=>p.age>=36).map(p=>p.role));
 let best=null;
 for(const p of t.players){
  const deal=a.contracts[p.id];
  if(deal?.clubId!==t.id||deal.expires!==seasonNumber(s)-1||p.age<30||
     retiring.has(p.role)||core.has(p.id)||observed&&p.minutes>s.round*45)continue;
  const junior=readyYouth(pool,p.role);
  if(!junior)continue;
  const gain=M.quality(junior.player)-M.quality(p);
  const extra=Q.wage(junior.player,s)-deal.wage;
  if(gain<2||extra>0&&(a.arrears[t.id]||a.operatingArrears?.[t.id]||12*extra>budgets[t.id]))continue;
  const score=gain+(p.age-30);
  if(!best||score>best.score||score===best.score&&p.id<best.id)best={id:p.id,score};
 }
 return best?.id;
}
function ageRoster(s,t,c,observed,budgets){if(!t.players)return;const j=s.journey;
 const outgoing=succession(s,t,observed,budgets);
 const vacancies=t.id===USER?T.rolloverVacancies(s,t.players):[];
 if(vacancies.length)j.history.at(-1).vacancies=vacancies;
 t.players=t.players.map(p=>{const before=M.quality(p),played=observed?p.minutes:0,old=p.name;p.age++;if(p.age>=37||t.id===USER&&Q.expired(s,p)){if(p.age<37&&s.marketBasic)T.releaseExpired(s,p);
 if(vacancies.includes(p.id)){
  j.development.push({type:p.age>=37?'retired':'released',name:old,id:p.id,vacant:true});
  return null;
 }
 const q=(s.academyEvolution&&t.id!==USER?graduateAI(s,t,p.role):null)||youth(s,t,c,p.role,++j.serial);if(t.id===USER)j.development.push({type:p.age>=37?'retired':'released',name:old,id:p.id,replacement:q.name,after:M.quality(q)});return q;}let step=p.age<=23?(played>=900?2:1):p.age<=28?(played>=900?1:0):p.age>=33?-2:p.age>=30?-1:0;if(t.id===USER&&s.squad&&step>0)step=Math.min(step,Math.max(0,Q.potential(s,p)-before));if(t.id!==USER&&s.marketEvolution&&step>0&&s.marketBasic.potential[p.id]!==undefined&&p.id.includes(':u20:'))step=Math.min(step,Math.max(0,s.marketBasic.potential[p.id]-before));for(const k of attributes)p[k]=M.clamp(p[k]+step,15,95);resetPlayer(p);
 if(p.id===outgoing){
  const graduate=graduateAI(s,t,p.role);
  if(!graduate)bad();
  T.releaseExpired(s,p);
  return graduate;
 }
 if(t.id===USER)j.development.push({type:'growth',id:p.id,name:p.name,before,after:M.quality(p)});return p;}).filter(Boolean);}
// Only one budget, reset at the next season. No wages, debt, sales proceeds or hidden fees.
function allocation(tier,clubs=0,rank=0){return Math.round((10000+Math.max(0,6-tier)*8000+Math.max(0,clubs-rank)*2000)/1000)*1000;}
function playerRecord(p){return {id:p.id,name:p.name,age:p.age,role:p.role,ability:M.quality(p),apps:p.apps,goals:p.goals,minutes:p.minutes};}
function seasonPlayers(s){
 const rows=[...user(s).players.map(playerRecord),...(s.market?.transfers||[]).map(t=>({...t.out}))];
 if(s.marketBasic)for(const prior of T.departures(s)){
  const current=rows.find(p=>p.id===prior.id);
  if(current)for(const k of ['apps','minutes','goals'])current[k]+=prior[k];
  else rows.push(prior);
 }
 return rows;
}
function windowAt(s,round=s.round){if(round<0||round>=s.schedule.length)return null;const mid=Math.floor(s.schedule.length/2);if(round<Math.min(3,mid))return 0;if(round>=mid&&round<Math.min(mid+3,s.schedule.length))return 1;return null;}
function openingBudget(s){return s.journey?s.journey.budget:Math.max(20000,allocation(s.tier));}
function enableFinance(s){const cash=s.market?.budget??(s.globalCapitalVersion===1?T.globalOpeningCapital(s.country,null,s):openingBudget(s));F.enable(s,cash);if(s.market){s.market.initial-=s.market.budget;s.market.budget=0;}if(s.journey)s.journey.budget=0;}
// Pure preview; a separate RNG means browsing cannot change future match outcomes.
function signingCost(ability){return Math.max(3000,Math.round((ability-15)*450/1000)*1000);}
function marketOffers(s,window){const seed=parseInt(checksum(`${s.seed}:${s.country}:${seasonNumber(s)}:${window}:market4`),16)||1;
 const fresh=user(s).players.map(p=>({...p,energy:100}));const baseRating=Math.round(M.recommend(fresh).reduce((n,id)=>n+M.quality(fresh.find(p=>p.id===id)),0)/11);
 const rng={rng:seed},base={id:USER,rating:baseRating+3},c=countryFor(s),prospects=roster(rng,base,c),usedNames=new Set(seasonPlayers(s).map(p=>p.name));
 return ['GK','DEF','MID','FWD'].flatMap(role=>prospects.filter(p=>p.role===role).slice(0,2).map((p,i)=>{p.id=`${USER}:m${seasonNumber(s)}-${window}-${role}-${i}`;p.age=i===0?18+Math.floor(M.rand(rng)*4):27+Math.floor(M.rand(rng)*6);if(usedNames.has(p.name))p.name+=' ('+p.id.split(':').at(-1)+')';usedNames.add(p.name);return {player:p,cost:signingCost(M.quality(p))};}));}
function marketStatus(s){if(s.marketBasic)return T.windowStatus(s);const window=windowAt(s);return {window,open:s.phase==='ready'&&window!==null};}
function market(s){if(s.marketBasic)return T.view(s);const window=windowAt(s),mid=Math.floor(s.schedule.length/2),open=s.phase==='ready'&&window!==null;
 const initial=s.finance?s.finance.openingCash:s.market?.initial??openingBudget(s),budget=s.finance?F.available(s):s.market?.budget??initial;
 const offers=open?(s.market?.windows.find(w=>w.window===window)?.offers??marketOffers(s,window)):[];
 const nextRound=s.round<mid?mid:null;
 return {window,open,initial,budget,offers:copy(offers),nextRound,transfers:copy(s.market?.transfers||[]),...(s.finance?{finance:F.view(s)}:{})};}
function marketSign(s,a){const view=market(s);if(!view.open)throw Error('window');const offer=view.offers.find(o=>o.player.id===a.id),u=user(s),index=u.players.findIndex(p=>p.id===a.out);
 if(!offer||index<0||u.players[index].role!==offer.player.role)throw Error('recruit');if(offer.cost>view.budget)throw Error('budget');
 if(!s.market){s.market={season:seasonNumber(s),initial:s.finance?0:view.initial,budget:s.finance?0:view.budget,windows:[],transfers:[]};if(s.journey){s.journey.budget=0;s.journey.offers=[];}}
 const m=s.market;let w=m.windows.find(w=>w.window===view.window);if(!w){w={window:view.window,offers:view.offers};m.windows.push(w);}
 const released=u.players[index];m.transfers.push({window:view.window,round:s.round,cost:offer.cost,in:playerRecord(offer.player),out:playerRecord(released)});
 u.players[index]=copy(offer.player);s.lineup=s.lineup.map(id=>id===released.id?offer.player.id:id);if(s.finance)m.initial+=offer.cost;else m.budget-=offer.cost;w.offers=w.offers.filter(o=>o.player.id!==offer.player.id);
}
const marketCount=n=>Number.isSafeInteger(n)&&n>=0;
const marketRole=r=>['GK','DEF','MID','FWD'].includes(r);
const marketRecord=p=>p&&typeof p.id==='string'&&typeof p.name==='string'&&p.name.length>0&&marketRole(p.role)&&Number.isInteger(p.age)&&p.age>=17&&p.age<=36&&Number.isInteger(p.ability)&&p.ability>=15&&p.ability<=95&&[p.apps,p.goals,p.minutes].every(marketCount);
function marketOfferId(id,season,window,role){return [0,1].some(i=>id===`${USER}:m${season}-${window}-${role}-${i}`);}
function validateMarket(s,pids){const m=s.market,money=marketCount,roleOk=marketRole,recordOk=marketRecord;
 if(!m||m.season!==seasonNumber(s)||!money(m.initial)||!money(m.budget)||m.budget>m.initial||!Array.isArray(m.windows)||m.windows.length>2||!Array.isArray(m.transfers)||m.transfers.length>16||s.journey&&(s.journey.budget!==0||s.journey.offers.length!==0))bad();
 const validOfferId=(id,w,role)=>marketOfferId(id,m.season,w,role);const seenWindows=new Set(),offerIds=new Set(),sold=new Set(),signed=new Set();let spent=0,lastRound=-1;
 for(const w of m.windows){if(!w||![0,1].includes(w.window)||seenWindows.has(w.window)||!Array.isArray(w.offers)||w.offers.length>8||w.window===1&&s.round<Math.floor(s.schedule.length/2))bad();seenWindows.add(w.window);
  for(const o of w.offers){const p=o?.player;if(!p||!roleOk(p.role)||!validOfferId(p.id,w.window,p.role)||pids.has(p.id)||offerIds.has(p.id)||typeof p.name!=='string'||!Number.isInteger(p.age)||p.age<18||p.age>32||p.energy!==100||p.apps!==0||p.goals!==0||p.minutes!==0||attributes.some(k=>!Number.isInteger(p[k])||p[k]<15||p[k]>95)||!money(o.cost)||o.cost!==signingCost(M.quality(p)))bad();offerIds.add(p.id);}}
 for(const t of m.transfers){if(!t||!recordOk(t.in)||!recordOk(t.out)||!seenWindows.has(t.window)||!Number.isInteger(t.round)||t.round<lastRound||t.round>s.round||windowAt(s,t.round)!==t.window||!validOfferId(t.in.id,t.window,t.in.role)||t.in.role!==t.out.role||t.in.id===t.out.id||offerIds.has(t.in.id)||signed.has(t.in.id)||sold.has(t.out.id)||pids.has(t.out.id)||!t.out.id.startsWith(USER+':')||!money(t.cost)||t.cost!==signingCost(t.in.ability)||t.in.apps||t.in.minutes||t.in.goals)bad();signed.add(t.in.id);sold.add(t.out.id);spent+=t.cost;lastRound=t.round;}
 for(const id of signed)if(!user(s).players.some(p=>p.id===id)&&!sold.has(id))bad();
 if(spent!==m.initial-m.budget||m.windows.some(w=>w.offers.length+m.transfers.filter(t=>t.window===w.window).length!==8))bad();
}
function validateMarketHistory(h){
 if(h.directScores!==undefined&&(!Array.isArray(h.directScores)||h.directScores.length>h.clubs*h.clubs||
  h.directScores.some(r=>!Array.isArray(r)||r.length!==5||typeof r[1]!=='string'||typeof r[2]!=='string'||r[1]===r[2]||![r[0],r[3],r[4]].every(n=>Number.isSafeInteger(n)&&n>=0))))bad();
 if(!Object.hasOwn(h,'transfers'))return;const ts=h.transfers,ps=h.players;if(!Array.isArray(ts)||ts.length>16||!Array.isArray(ps)||ps.length!==18+ts.length||ps.some(p=>!marketRecord(p))||new Set(ps.map(p=>p.id)).size!==ps.length)bad();const sold=new Set(),signed=new Set();let last=-1;const cal={schedule:{length:(h.clubs+(h.clubs%2)-1)*2}};const map=new Map(ps.map(p=>[p.id,p]));for(const t of ts){if(!t||!marketRecord(t.in)||!marketRecord(t.out)||![0,1].includes(t.window)||!Number.isInteger(t.round)||t.round<last||windowAt(cal,t.round)!==t.window||!marketOfferId(t.in.id,h.season,t.window,t.in.role)||t.in.role!==t.out.role||t.in.id===t.out.id||sold.has(t.out.id)||signed.has(t.in.id)||!map.has(t.in.id)||!map.has(t.out.id)||t.cost!==signingCost(t.in.ability)||t.in.apps||t.in.goals||t.in.minutes||Object.keys(t.out).some(k=>map.get(t.out.id)[k]!==t.out[k]))bad();sold.add(t.out.id);signed.add(t.in.id);last=t.round;}}
// R23.5: fictional World Champions Cup; domestic state and RNG stay independent.
// Geographic region groups projected from R22 WORLD/regionOf, not real confederation rules.
const regionGroups={SA:['BRA','ARG','URU','COL','CHI'],NA:['MEX','USA','CAN','CRC','HON'],AF:['MAR','EGY','RSA','NGA','ALG'],AS:['JPN','KOR','CHN','KSA','IRN'],OC:['AUS','NZL','FIJ','SOL','PNG']};
function region(code){return Object.keys(regionGroups).find(k=>regionGroups[k].includes(code))||'EU';}
function shuffled(rng,items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(M.rand(rng)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function qualified(s){return s.phase==='complete'&&s.tier===1&&summary(s).rank===1;}
const regions=['EU','SA','NA','AF','AS','OC'];
const kinds=['elite','federation','horizon','regional','super','world','intercontinental','club-world'];
const mainKind=r=>r==='EU'?'elite':'regional';
const countFor=k=>['super','national-super'].includes(k)?2:k==='regional'?4:k==='intercontinental'?6:k==='club-world'?32:8;
const domesticActive=(s,year=seasonNumber(s))=>Number.isSafeInteger(s.domesticGovernanceFromSeason)&&year>=s.domesticGovernanceFromSeason;
const domesticKind=k=>k==='national'||k==='national-super';
const continentalActive=(s,year=seasonNumber(s))=>Number.isSafeInteger(s.continentalGovernanceFromSeason)&&year>=s.continentalGovernanceFromSeason;
const continentalKind=k=>['elite','federation','horizon','regional'].includes(k);
const globalKind=k=>['intercontinental','club-world'].includes(k);
const globalActive=(s,y=seasonNumber(s))=>B.globalCalendar(s,y);
const globalQuotas=Object.freeze({EU:12,SA:6,NA:4,AF:4,AS:4,OC:2});
// One annual champion per region; every fourth canonical continental edition
// also ranks all main-competition participants over the four-edition cycle.
function globalQualification(s,kind,year=seasonNumber(s)){return validationMemo(s,["global",kind,year].join(":"),()=>globalQualificationUncached(s,kind,year));}
function globalQualificationUncached(s,kind,year=seasonNumber(s)){
 if(!globalActive(s,year)||!globalKind(kind)||kind==='club-world'&&!B.worldEdition(s,year))return null;
 const start=kind==='intercontinental'?year:year-3,entries=[],rankings={};
 for(const r of regions){const stats=new Map();for(let y=start;y<=year;y++){const q=continentalWinner(s,r,mainKind(r),y);if(!q)return null;for(const t of q.entrants){let v=stats.get(t.id);if(!v){v={id:t.id,name:t.name,country:t.country,rating:t.rating,region:r,titles:0,points:0,gf:0,ga:0,wins:0,editions:0,championSeasons:[]};stats.set(t.id,v);}v.editions++;if(q.winner===t.id){v.titles++;v.championSeasons.push(y);}}for(const f of q.rounds.flat()){for(const [id,gf,ga] of [[f.home,f.h,f.a],[f.away,f.a,f.h]]){const v=stats.get(id);v.gf+=gf;v.ga+=ga;if(gf>ga){v.points+=3;v.wins++;}else if(gf===ga)v.points++;}}}
  const ranked=[...stats.values()].sort((a,b)=>b.titles-a.titles||b.points-a.points||b.wins-a.wins||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id));const n=kind==='intercontinental'?1:globalQuotas[r];if(ranked.length<n)bad();rankings[r]=ranked.map((v,i)=>({...v,rank:i+1,source:v.titles?'champion':'ranking',qualified:i<n}));entries.push(...rankings[r].slice(0,n));}
 return {kind,season:year,fromSeason:start,entries,rankings};
}
// The draw seed is shared by AI-only and managed competitions. The rule
// version is determined by the edition, never by the active UI or manager.
function seededKnockout(rng,entries,compare){const ranked=shuffled(rng,entries).sort(compare),n=ranked.length,power=2**Math.floor(Math.log2(n)),pairs=n===power?n/2:n-power,bye=n-2*pairs;const top=ranked.slice(0,bye),play=ranked.slice(bye),left=shuffled(rng,play.slice(0,pairs)),right=shuffled(rng,play.slice(pairs));return left.flatMap((v,i)=>[v,right[i]]).concat(top);}
function continentalOrder(s,r,kind,year,entries){return seededKnockout(internationalRng(s,r,kind,year,'continental-seeds-v2'),entries,(a,b)=>(a.rank??Infinity)-(b.rank??Infinity));}
function globalOrder(s,kind,year){const q=globalQualification(s,kind,year);if(!q)return null;if(!B.seededCalendar(s,year))return shuffled(internationalRng(s,'GLOBAL',kind,year,'global-draw'),q.entries);const rng=internationalRng(s,'GLOBAL',kind,year,'global-seeds-v2'),compare=(a,b)=>b.titles-a.titles||b.points/b.editions-a.points/a.editions||b.rating-a.rating;if(kind==='intercontinental')return seededKnockout(rng,q.entries,(a,b)=>b.rating-a.rating);const ranked=shuffled(rng,q.entries).sort(compare),pots=Array.from({length:4},(_,i)=>shuffled(rng,ranked.slice(i*8,(i+1)*8)));return Array.from({length:8},(_,g)=>pots.map(p=>p[g])).flat();}

function globalTeams(s,ordered){return ordered.map(b=>{const c=Catalog.forCareer(s).find(c=>c.code===b.country),base=b.country===s.country?nationalBase(s,b.id):c.divisions.flatMap(d=>d.clubs).find(t=>t.id===b.id);if(!base)bad();const t=internationalTeam(s,{id:base.id,name:base.name,rating:base.rating,country:b.country},c);return {...t,ability:freshStrength(t)};});}
function globalRecord(s,kind,year){return worldRecordLookup(s,'globalRecords',kind,year)||worldRecordLookup(s,'history',kind,year)||(s.world?.current?.kind===kind&&s.world.current.season===year&&s.world.current.status==='complete'?cupRecord(s.world.current):null);}
function globalPrerequisites(s,year){return ['elite','federation','horizon','super'].every(k=>!!continentalWinner(s,'EU',k,year))&&regions.filter(r=>r!=='EU').every(r=>!!continentalWinner(s,r,'regional',year));}
function globalNext(s,year,records){if(!globalPrerequisites(s,year))return [];for(const kind of ['intercontinental','club-world']){const q=globalQualification(s,kind,year);if(!q)continue;const done=records.some(h=>h.kind===kind)||s.world?.globalRecords?.some(h=>h.kind===kind&&h.season===year);if(!done)return q.entries.some(t=>t.id===USER)?[kind]:[];}return [];}
function sealGlobalBackground(s){if(followOnActive(s))return;const year=seasonNumber(s);if(!globalActive(s,year)||!globalPrerequisites(s,year))return;for(const kind of ['intercontinental','club-world']){const q=globalQualification(s,kind,year);if(!q||globalRecord(s,kind,year))continue;if(q.entries.some(t=>t.id===USER))return;const ordered=globalOrder(s,kind,year),teams=globalTeams(s,ordered),rng=internationalRng(s,'GLOBAL',kind,year,'global-play');const scratch={...s,basic:{...s.basic,availability:copy(s.basic.availability)},registrationBasic:{...s.registrationBasic,deferred:copy(s.registrationBasic.deferred)},world:{history:[],current:null}};const c={kind,season:year,rng:rng.rng,teams,rounds:[],status:'ready',match:null,plan:copy(s.tactics),lineup:s.lineup.slice()};while(c.rounds.length<B.cupRounds(kind,teams.length))cupRound(scratch,c,null);(s.world.globalRecords??=[]).push({kind,season:year,entrants:teams.map(entryMeta),rounds:copy(c.rounds),winner:c.rounds.at(-1)[0].winner});}}
function enterGlobal(s,kind){const ordered=globalOrder(s,kind,seasonNumber(s)),teams=globalTeams(s,ordered),rng=internationalRng(s,'GLOBAL',kind,seasonNumber(s),'global-play');finishWorld(s);s.world.current={kind,poolVersion:1,season:seasonNumber(s),rng:rng.rng,teams,qualifiers:[],rounds:[],status:'ready',match:null,lineup:s.lineup.slice(),plan:copy(s.tactics)};const c=s.world.current;if(!cupFixture(s)){cupRound(s,c,null);c.status='ready';}}

// An edition consumes the previous completed season's real archived standings.
// WLIVE-04: adopt deterministic national cup entitlement at season rollover only.
// Earlier continental editions retain their original rules and archive validation.
function worldCupBerthsActive(s,edition=seasonNumber(s)){return Number.isSafeInteger(s.worldCupBerthsFromSeason)&&edition>=s.worldCupBerthsFromSeason;}
// WLIVE-07: the production founding flow adopts one canonical world on day one.
const inauguralEdition=(s,edition)=>s?.inauguralWorldVersion===1&&edition===1;
function continentalQualification(s,b,edition){return inauguralEdition(s,edition)||b.country===s.country||worldCupBerthsActive(s,edition)&&b.source==='nationalCup'?b.source:undefined;}
function allocateWorldCupBerths(rows,slots,winner){
 const out=[],used=new Set();
 const add=(id,kind,source)=>{const rank=rows.findIndex(t=>t.id===id)+1;out.push({id,kind,source,...(rank?{rank}:{})});used.add(id);};
 for(const slot of slots){
  const n=slot.to-slot.from+1;
  let filled=0;
  // A league champion always retains the main regional berth. Europe reserves
  // a federation berth after Elite; elsewhere use the second regional berth if present.
  if(slot.kind==='regional'&&n>1&&rows[0]){add(rows[0].id,slot.kind,'league');filled++;}
  if((slot.kind==='federation'||slot.kind==='regional'&&n>1)&&winner&&!used.has(winner)){add(winner,slot.kind,'nationalCup');filled++;}
  for(const row of rows){if(filled===n)break;if(!used.has(row.id)){add(row.id,slot.kind,'league');filled++;}}
 }
 return out;
}
// Pre-archive seasons derive a foreign cup solely from the seed, code,
// year and ordered divisions (IDs and ratings). Remember only the winner
// ID, never a saved bracket or any validation result. Recheck the catalog
// in every read scope since the editor can replace clubs between reads.
const legacyProjectedWinners=new WeakMap();
function historicalForeignWinner(s,c,year){
 const bucket=validationMemo(s,'projection:'+c.code,()=>{
  const signature=JSON.stringify(c.divisions.map(d=>d.clubs.map(t=>[t.id,t.rating])));
  let b=legacyProjectedWinners.get(c);
  if(!b||b.seed!==s.seed||b.code!==c.code||b.signature!==signature){
   b={seed:s.seed,code:c.code,signature,winners:new Map()};
   legacyProjectedWinners.set(c,b);
  }
  return b;
 });
 if(bucket.winners.has(year))return bucket.winners.get(year);
 const clubs=backgroundNationalEntrants(s,c,year);
 const winner=projectedCupRounds(s,'national',c.code,year,clubs).at(-1)?.[0]?.winner||null;
 if(bucket.winners.size>=128)bucket.winners.delete(bucket.winners.keys().next().value);
 bucket.winners.set(year,winner);
 return winner;
}
function foreignNationalWinner(s,c,year){
 const archived=foreignArchivedCup(s,c,'national',year);
 if(archived)return archived.rounds.at(-1)[0].winner;
 if(year<seasonNumber(s))return historicalForeignWinner(s,c,year);
 const clubs=backgroundNationalEntrants(s,c,year),days=projectedCupDays(s,'national',year,B.knockoutRounds(clubs.length),c.code);
 if(year>seasonNumber(s)||year===seasonNumber(s)&&(synchronizedWorld(s,year)?visibleCupRounds(s,days)<days.length:B.clock(s).day<=days.at(-1)))return null;
 return projectedCupRounds(s,'national',c.code,year,clubs).at(-1)?.[0]?.winner||null;
}
function continentalBerths(s,code=s.country,edition=seasonNumber(s)){return validationMemo(s,["berths",code,edition].join(":"),()=>continentalBerthsUncached(s,code,edition));}
function continentalBerthsUncached(s,code=s.country,edition=seasonNumber(s)){
 const c=Catalog.forCareer(s).find(c=>c.code===code),year=edition-1;if(!c||!Number.isSafeInteger(edition)||edition<1||edition>seasonNumber(s)+1)return null;
 if(inauguralEdition(s,edition)){
  const ranked=inauguralRanks(c),entries=qualificationSlots(code,true,s).flatMap(slot=>ranked.slice(slot.from-1,slot.to).map((t,i)=>({id:t.id,kind:slot.kind,source:'initialRating',rank:slot.from+i,country:code,name:t.name})));
  return {country:code,edition,sourceSeason:null,entries};
 }
 if(year<1)return null;
 const rows=code===s.country?domesticTop(s,year):year===seasonNumber(s)&&s.phase==='complete'?foreignRanked(s,c).rows:s.competitionBasic?.seasons[year-s.competitionBasic.openingSeason]?.foreign?.[code]?.map(r=>({id:r[0]}));if(!rows)return null;
 const slots=qualificationSlots(code,true,s);let berths;
 if(code===s.country&&!nationalWinner(s,year))return null;
 if(worldCupBerthsActive(s,edition)){
  const needsWinner=slots.some(slot=>slot.kind==='federation'||slot.kind==='regional'&&slot.to>slot.from);
  const winner=needsWinner?(code===s.country?nationalWinner(s,year):foreignNationalWinner(s,c,year)):null;
  if(needsWinner&&!winner)return null;
  berths=allocateWorldCupBerths(rows,slots,winner);
 }else berths=code===s.country?domesticBerths(s,year):slots.flatMap(slot=>rows.slice(slot.from-1,slot.to).map((t,i)=>({id:t.id,kind:slot.kind,source:'league',rank:slot.from+i})));
 if(!berths)return null;
 const names=validationMemo(s,'names:'+code,()=>{const m=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t.name])));if(code===s.country)m.set(USER,user(s).name);return m;});
 return {country:code,edition,sourceSeason:year,entries:berths.map(b=>({...b,country:code,name:names.get(b.id)}))};
}
function continentalPool(s,r,kind,edition=seasonNumber(s)){return validationMemo(s,["pool",r,kind,edition].join(":"),()=>continentalPoolUncached(s,r,kind,edition));}
function continentalPoolUncached(s,r,kind,edition=seasonNumber(s)){return Catalog.forCareer(s).filter(c=>region(c.code)===r).flatMap(c=>continentalBerths(s,c.code,edition)?.entries.filter(b=>b.kind===kind)||[]);}
function editionCount(s,kind,year=seasonNumber(s),r=region(s.country)){return continentalActive(s,year)&&continentalKind(kind)?continentalPool(s,r,kind,year).length:countFor(kind);}
function continentalEntry(s,b){const c=Catalog.forCareer(s).find(c=>c.code===b.country),t=b.country===s.country?nationalBase(s,b.id):c.divisions.flatMap(d=>d.clubs).find(t=>t.id===b.id);if(!t)bad();const actual=internationalTeam(s,t,c);return entryMeta({...t,country:b.country,rank:b.rank,qualification:continentalQualification(s,b,seasonNumber(s)),ability:freshStrength(actual)});}
// Calendar projections only: no synthetic result or extra sporting clock.
function competitionCalendar(s){const out=B.calendar(s),year=seasonNumber(s);if(!continentalActive(s,year))return out;const b=continentalBerths(s,s.country,year)?.entries.find(b=>b.id===USER),r=region(s.country),last=B.leagueDay(s,s.schedule.length-1),step=B.cupStep(s),current=s.world?.current,records=completedThisSeason(s);
 const project=(kind,n)=>{for(let i=0;i<B.cupRounds(kind,n);i++){const day=B.cupDate(s,kind,i,0,year);out.push({id:continentalKind(kind)?[year,'cup',kind,i+4].join(':'):[year,'planned',kind,i+1].join(':'),day,seasonDay:day-(year-1)*B.SEASON_DAYS,competition:'international',kind,fixture:null,result:null,status:'scheduled'});}};
 if(b&&!records.some(h=>continentalKind(h.kind))&&!continentalKind(current?.kind)&&!s.world?.pendingContinental)project(b.kind,editionCount(s,b.kind,year,r));
 if(B.continentalInterleaveActive(s)&&b){const p=s.world?.pendingContinental||current;if(p?.kind===b.kind){const n=editionCount(s,b.kind,year,r),from=p.rounds.length+(p===current&&['ready','live'].includes(p.status)?1:0);for(let i=from;i<B.cupRounds(b.kind,n);i++){const day=B.cupDate(s,b.kind,i);out.push({id:[year,'cup',b.kind,i+4].join(':'),day,seasonDay:day-(year-1)*B.SEASON_DAYS,competition:'international',kind:b.kind,fixture:null,result:null,status:'scheduled'});}}}
 if(globalActive(s,year))for(const kind of ['intercontinental','club-world']){const q=globalQualification(s,kind,year);if(q?.entries.some(t=>t.id===USER)&&current?.kind!==kind&&!globalRecord(s,kind,year))project(kind,q.entries.length);}
 return out.sort((a,b)=>a.day-b.day);
}
// Policy 1: a second berth per competition for associations with >=12 catalog top-tier clubs.
// This is a fictional, fixed gameplay rule; the legacy policy remains valid for old tournament records.
function qualificationSlots(code,modern=true,s){const c=Catalog.forCareer(s).find(x=>x.code===code);if(!c)bad();const width=modern&&c.divisions[0].clubs.length>=12?2:1;return (region(code)==='EU'?['elite','federation','horizon']:['regional']).map((kind,i)=>({kind,from:i*width+1,to:(i+1)*width}));}
function rankFits(s,code,kind,rank,modern=true){return qualificationSlots(code,modern,s).some(x=>x.kind===kind&&rank>=x.from&&rank<=x.to);}
const internationalRng=T.internationalRng;
// Stateless, season-addressable foreign squads. No simulation of payroll, fake minutes or global ledger.
// Once generated, a surviving player keeps their ID, name and role. New IDs include their entry season and slot.
const projectedRoster=T.projectedRoster;
function internationalTeam(s,t,c){if(c.code===s.country){const own=domesticActive(s)?nationalBase(s,t.id):team(s,t.id);const players=copy(own.players);players.forEach(resetPlayer);return {...t,players};}return {...t,players:projectedRoster(s,t,c)};}
// A single deterministic domestic ranking per foreign association and season, independent of cup/draw/order.
function foreignRanked(s,c,tier=1,clubs=D.foreignClubs(s,c,tier),limit=Infinity,year=seasonNumber(s)){const teams=clubs.map(t=>year===seasonNumber(s)?internationalTeam(s,t,c):({...t,players:projectedRoster(s,t,c,year)})),results=fastResults(internationalRng(s,c.code,year,...(tier===1?['league']:['league',tier])),teams,limit,tier===1?s.backgroundD1Version:undefined);
 const saved=s.coaching?.hostRounds?.[hostKey(year,c.code,tier)];
 if(saved)for(let i=0;i<Math.min(saved.length,results.length);i++)results[i]=saved[i];
 return {teams,rows:standings(teams,results),results};}
// New domestic governance: the inactive D1 result is computed by the same fast league algorithm
// from a season-specific seed, and is also the table used for promotion/relegation at rollover.
function domesticTop(s,year=seasonNumber(s)){
 if(year<seasonNumber(s))return D.archivedTable(s,s.country,year,1);
 if(year!==seasonNumber(s)||s.phase!=='complete')return null;
 if(s.tier===1)return table(s);
 const ids=divisions(s).find(d=>d.tier===1).ids;
 const clubs=ids.map(id=>nationalBase(s,id));
 return standings(clubs,localResults(s,1,clubs,Infinity));
}
function nationalWinner(s,year){return validationMemo(s,["national",year].join(":"),()=>nationalWinnerUncached(s,year));}
function nationalWinnerUncached(s,year){const h=worldRecordLookup(s,'history','national',year);if(h)return h.winner;const c=s.world?.current;return c?.season===year&&c.kind==='national'&&c.status==='complete'?c.rounds.at(-1)[0].winner:null;}
// European federation berth reserved for the cup winner unless already qualified for Elite.
// Fill remaining berths by D1 order, without duplicates or additional berths.
function domesticBerths(s,year=seasonNumber(s)){
 const rows=domesticTop(s,year);if(!rows)return null;const slots=qualificationSlots(s.country,true,s),out=[],used=new Set();
 const winner=domesticActive(s,year)&&region(s.country)==='EU'?nationalWinner(s,year):null;
 const add=(id,kind,source)=>{const rank=rows.findIndex(t=>t.id===id)+1;out.push({id,kind,source,...(rank?{rank}:{})});used.add(id);};
 for(const slot of slots){const n=slot.to-slot.from+1;let filled=0;if(slot.kind==='federation'&&winner&&!used.has(winner)){add(winner,slot.kind,'nationalCup');filled++;}for(const r of rows){if(filled===n)break;if(!used.has(r.id)){add(r.id,slot.kind,'league');filled++;}}}
 return out;
}
function superParticipants(s,year=seasonNumber(s)){if(!domesticActive(s,year-1))return null;const table= D.archivedTable(s,s.country,year-1,1),cup=nationalWinner(s,year-1);if(!table?.[0]||!table?.[1]||!cup)return null;return [table[0].id,cup===table[0].id?table[1].id:cup];}
function rankedInternational(s,c){if(c.code===s.country)return table(s).map((row,i)=>({t:team(s,row.id),rank:i+1}));const {teams,rows}=foreignRanked(s,c),byId=new Map(teams.map(t=>[t.id,t]));return rows.map((row,i)=>({t:byId.get(row.id),rank:i+1}));}
// WLIVE-01: every association and division has a live calendar from S1 day 1.
// Read-only projections reuse the authoritative league simulator; no save writes.
function worldLeagueDay(s,total,round,year=seasonNumber(s)){
 if(B.nationalInterleaveActive(s,year))return B.nationalInterleaveLeagueDay(year,total,round);
 if(B.nationalBlockActive(s,year))return B.nationalBlockLeagueDay(year,total,round);
 const start=(year-1)*B.SEASON_DAYS+1+B.leagueOffset(s,year);
 // Share the managed league's opening and closing dates. Different numbers
 // of rounds are distributed over that window, without changing scores.
 if(synchronizedWorld(s,year)&&total>1){
  const end=B.leagueLastDay(s,year);
  if(Number.isSafeInteger(end)&&end>=start)return start+Math.floor(round*(end-start)/(total-1));
 }
 return start+round*B.leagueStep({schedule:{length:total}});
}
function worldLeaguePlayed(s,total,year=seasonNumber(s)){
 if(year<seasonNumber(s)||s.phase==='complete')return total;
 if(year!==seasonNumber(s)||!total)return 0;
 const now=B.clock(s).day,ready=synchronizedWorld(s,year)?s.phase==='report'||['report','complete'].includes(s.world?.current?.status):Array.isArray(s.results)&&s.results.length>s.round;
 let played=0;
 for(let i=0;i<total;i++){const day=worldLeagueDay(s,total,i,year);if(day<now||day===now&&ready)played++;else break;}
 return played;
}
function inactiveDomesticRng(s,tier,year=seasonNumber(s)){
 return tier===1?internationalRng(s,s.country,year,'domestic-governance-top'):internationalRng(s,s.country,year,'domestic-live-tier',tier);
}
// Historic archives are immutable; current season results are linked to career day.
function legacyLeagueView(s,code,year,tier=1){if(!s.competitionBasic||!Number.isInteger(year)||year<s.competitionBasic.openingSeason||year>seasonNumber(s))return null;if(year<seasonNumber(s)){const rows=D.archivedTable(s,code,year,tier);return rows?{source:code===s.country?'domesticArchive':'foreignArchive',rows:copy(rows)}:null;}if(code===s.country){if(tier===s.tier)return {source:'activeLeague',rows:table(s)};if(tier===1&&domesticActive(s,year)&&s.phase==='complete')return {source:'domesticSimulated',rows:domesticTop(s,year)};const d=divisions(s).find(d=>d.tier===tier);return d?{source:'membership',clubs:d.ids.map(id=>{const t=[...s.teams,...(s.journey?.inactive||[])].find(t=>t.id===id)||countryFor(s).divisions.flatMap(d=>d.clubs).find(t=>t.id===id);return {id:t.id,name:t.name,rating:t.rating};})}:null;}const c=Catalog.forCareer(s).find(c=>c.code===code);if(!c||!c.divisions.some(d=>d.tier===tier)||tier!==1&&!D.worldActive(s,year))return null;const clubs=D.foreignClubs(s,c,tier,year);if(s.worldEvolution&&year>=s.worldEvolution.foreignFromSeason&&s.phase!=='complete'){const total=(clubs.length+clubs.length%2-1)*2,played=Math.floor(total*s.round/s.schedule.length);return {source:'foreignProgress',playedRounds:played,totalRounds:total,rows:foreignRanked(s,c,tier,clubs,played).rows};}return s.phase==='complete'?{source:tier===1?'foreignSimulated':'foreignLowerSimulated',rows:foreignRanked(s,c,tier).rows}:{source:'membership',clubs:clubs.map(t=>({id:t.id,name:t.name,rating:t.rating}))};}
function leagueView(s,code,year,tier=1,worldLive=false){if(!worldLive)return legacyLeagueView(s,code,year,tier);
 if(!s.competitionBasic||!Number.isInteger(year)||year<s.competitionBasic.openingSeason||year>seasonNumber(s))return null;
 if(year<seasonNumber(s)){const rows=D.archivedTable(s,code,year,tier);return rows?{source:code===s.country?'domesticArchive':'foreignArchive',rows:copy(rows)}:null;}
 if(code===s.country){
  if(tier===s.tier)return {source:'activeLeague',rows:table(s)};
  const d=divisions(s).find(d=>d.tier===tier);if(!d)return null;
  if(tier===1&&domesticActive(s,year)&&s.phase==='complete')return {source:'domesticSimulated',rows:domesticTop(s,year)};
  if(s.basicEdition===1){
   const teams=d.ids.map(id=>nationalBase(s,id)),total=schedule(d.ids).length,played=worldLeaguePlayed(s,total,year);
   return {source:'domesticProgress',playedRounds:played,totalRounds:total,rows:standings(teams,localResults(s,tier,teams,played))};
  }
  return {source:'membership',clubs:d.ids.map(id=>{const t=[...s.teams,...(s.journey?.inactive||[])].find(t=>t.id===id)||countryFor(s).divisions.flatMap(d=>d.clubs).find(t=>t.id===id);return {id:t.id,name:t.name,rating:t.rating};})};
 }
 const c=Catalog.forCareer(s).find(c=>c.code===code);if(!c||!c.divisions.some(d=>d.tier===tier)||tier!==1&&!D.worldActive(s,year)&&s.basicEdition!==1)return null;
 const clubs=D.foreignClubs(s,c,tier,year);
 if(s.basicEdition===1||s.worldEvolution&&year>=s.worldEvolution.foreignFromSeason&&s.phase!=='complete'){
  const total=schedule(clubs.map(t=>t.id)).length,job=s.coaching?.current,played=job?.country===code&&job.tier===tier?job.cursor:worldLeaguePlayed(s,total,year);
  return {source:s.phase==='complete'?(tier===1?'foreignSimulated':'foreignLowerSimulated'):'foreignProgress',playedRounds:played,totalRounds:total,rows:foreignRanked(s,c,tier,clubs,played).rows};
 }
 return s.phase==='complete'?{source:tier===1?'foreignSimulated':'foreignLowerSimulated',rows:foreignRanked(s,c,tier).rows}:{source:'membership',clubs:clubs.map(t=>({id:t.id,name:t.name,rating:t.rating}))};
}

// R25.10.29: a read model for the competition centre. Never consumes career RNG.
// Background league fixtures are the very same seeded results used by leagueView/record.
// Historic senior archives contain standings, not match rows: do not reconstruct fictitious scores.
function competitionLeague(s,code,year,tier=1,youth=false,worldLive=false){
 const now=seasonNumber(s),c=Catalog.forCareer(s).find(x=>x.code===code);if(!c||!Number.isInteger(year)||year<1||year>now||!Number.isInteger(tier)||tier<1||tier>c.divisions.length)return null;
 if(youth){const e=s.academyEvolution;if(code!==s.country||!e)return null;const h=year===now?(tier===s.tier?{clubs:s.teams.map(t=>({id:t.id,name:t.name})),results:e.results,openingRound:e.openingRound}:null):e.history.find(h=>h.season===year&&h.tier===tier);if(!h)return null;const fixtures=year===now?s.schedule:schedule(h.clubs.map(t=>t.id)),opening=h.openingRound||0,results=h.results;const players=year===now?youthSeasonRecord(s).players:h.players;
  return copy({source:year===now?'activeYouth':'youthArchive',country:code,season:year,tier,youth:true,clubs:h.clubs,rows:standings(h.clubs,results),rounds:fixtures.map((fs,i)=>({round:i+1,...(worldLive&&synchronizedWorld(s,year)?{day:worldLeagueDay(s,fixtures.length,i,year)}:{}),status:i<opening?'unavailable':i-opening<results.length?'played':'scheduled',fixtures:i<opening?[]:results[i-opening]||fs})),openingRound:opening,playedRounds:results.length,complete:opening+results.length===fixtures.length,promotionPlaces:0,relegationPlaces:0,qualifications:[],players,playerScope:'managedYouth'});
 }
 const v=leagueView(s,code,year,tier,worldLive);if(!v)return null;let clubs=(v.rows||v.clubs).map(t=>({id:t.id,name:t.name})),rounds=null,players=null,playerScope=null;
 const active=v.source==='activeLeague',foreign=['foreignProgress','foreignSimulated','foreignLowerSimulated'].includes(v.source),domesticProgress=v.source==='domesticProgress',archived=year<now,complete=archived||active&&s.phase==='complete'||foreign&&s.phase==='complete'||domesticProgress&&s.phase==='complete'||v.source==='domesticSimulated';
 if(active){rounds=s.schedule.map((fs,i)=>({round:i+1,day:B.leagueDay(s,i),status:s.results[i]?'played':i===s.round&&['live','half'].includes(s.phase)?'live':'scheduled',fixtures:s.results[i]||fs}));players=seasonPlayers(s);playerScope='managedSenior';}
 else if(foreign){const f=foreignRanked(s,c,tier,D.foreignClubs(s,c,tier,year),v.playedRounds??Infinity),total=schedule(f.teams.map(t=>t.id)).length;rounds=schedule(f.teams.map(t=>t.id)).map((fs,i)=>({round:i+1,day:worldLeagueDay(s,total,i,year),status:f.results[i]?'played':'scheduled',fixtures:f.results[i]||fs}));}
 else if(domesticProgress){const d=divisions(s).find(d=>d.tier===tier),teams=d.ids.map(id=>nationalBase(s,id)),total=schedule(d.ids).length,results=localResults(s,tier,teams,v.playedRounds);rounds=schedule(d.ids).map((fs,i)=>({round:i+1,day:worldLeagueDay(s,total,i,year),status:results[i]?'played':'scheduled',fixtures:results[i]||fs}));}
 else if(v.source==='foreignArchive'){const f=foreignRanked(s,c,tier,D.foreignClubs(s,c,tier,year),Infinity,year),keys=['id','name','p','w','d','l','gf','ga','pts'];if(f.rows.length===v.rows.length&&f.rows.every((row,i)=>keys.every(k=>row[k]===v.rows[i][k]))){rounds=f.results.map((fs,i)=>({round:i+1,...(synchronizedWorld(s,year)?{day:worldLeagueDay(s,f.results.length,i,year)}:{}),status:'played',fixtures:fs}));v.source='foreignArchiveReplay';}}
 else if(v.source==='domesticSimulated'){const teams=divisions(s).find(d=>d.tier===1).ids.map(id=>nationalBase(s,id)),results=s.backgroundD1Version===1?localResults(s,1,teams,Infinity):fastResults(internationalRng(s,s.country,year,'domestic-governance-top'),teams);rounds=results.map((fs,i)=>({round:i+1,...(synchronizedWorld(s,year)?{day:worldLeagueDay(s,results.length,i,year)}:{}),status:'played',fixtures:fs}));}
 else if(archived&&code===s.country){const h=s.journey?.history.find(x=>x.season===year&&x.tier===tier);if(h?.players){players=h.players;playerScope='managedSenior';}}
 // Zone boundaries use the same movementCount formula. Historic membership counts come from archives.
 const ds=code===s.country?(archived?s.competitionBasic?.seasons.find(x=>x.season===year)?.divisions.map(d=>({tier:d.tier,ids:d.table.map(t=>t.id)})):divisions(s)):(D.worldActive(s,year)||s.basicEdition===1&&year===now?D.worldMembership(s,c,year):null),idx=ds?.findIndex(d=>d.tier===tier)??-1;
 const confirmed=tier===1&&complete&&worldCupBerthsActive(s,year+1)?continentalBerths(s,code,year+1):null;
 return copy({source:v.source,country:code,season:year,tier,youth:false,clubs,rows:v.rows||null,rounds,playedRounds:rounds?.filter(r=>r.status==='played').length??null,complete,promotionPlaces:idx>0?movementCount(ds,idx-1):0,relegationPlaces:idx>=0&&idx<ds.length-1?movementCount(ds,idx):0,qualifications:tier===1?qualificationSlots(code,true,s):[],...(confirmed?{confirmedBerths:confirmed.entries,berthsFinal:true}:tier===1&&code===s.country&&domesticActive(s,year)&&complete&&!worldCupBerthsActive(s,year+1)?{confirmedBerths:domesticBerths(s,year),berthsFinal:!!nationalWinner(s,year)}:{}),players,playerScope});
}
const competitionWorldLeague=(s,code,year,tier=1,youth=false)=>competitionLeague(s,code,year,tier,youth,true);
// WLIVE-12A: historic calendars use recorded league membership and the shared
// sporting window. This does not reconstruct missing fixtures or scores.
function competitionWorldLeagueDates(s,code,year,tier=1){
 if(!Number.isSafeInteger(year)||year<1||year>=seasonNumber(s)||!synchronizedWorld(s,year)||!Number.isSafeInteger(tier)||tier<1)return [];
 const c=Catalog.forCareer(s).find(t=>t.code===code);if(!c||!c.divisions.some(d=>d.tier===tier))return [];
 const rows=D.archivedTable(s,code,year,tier);if(!rows||rows.length<2)return [];
 const total=2*(rows.length+rows.length%2-1),offset=(year-1)*B.SEASON_DAYS;
 return Array.from({length:total},(_,i)=>{const day=worldLeagueDay(s,total,i,year);return {round:i+1,day,seasonDay:day-offset,status:'archived',matches:null};});
}
function continentalDates(s,kind,year,n){if(B.leagueLastDay(s,year)===null)return [];return Array.from({length:B.cupRounds(kind,n)},(_,i)=>B.cupDate(s,kind,i,0,year));}
// One timeline for the career association plus all authoritative continental and
// worldwide cup rounds. Planned windows never claim that a match was played.
function competitionTimeline(s,year=seasonNumber(s)){return worldRead(s,()=>competitionTimelineRead(s,year));}
function competitionTimelineRead(s,year){
 if(!Number.isSafeInteger(year)||year<1||year>seasonNumber(s)||!s.competitionBasic)return [];
 const rows=[],offset=(year-1)*B.SEASON_DAYS,local=region(s.country),now=seasonNumber(s);
 const league=s.journey?.history[year-1],len=year===now?s.schedule.length:league?2*(league.clubs+league.clubs%2-1):0;
 for(let i=0;i<len;i++){const day=B.leagueDate(s,i,year,len);rows.push({kind:'league',region:local,round:i+1,day,seasonDay:day-offset,status:year<now||s.results[i]?'played':i===s.round&&['live','half'].includes(s.phase)?'live':'scheduled',matches:year===now?s.results[i]?.length??s.schedule[i].length:Math.floor(league.clubs/2)});}
 const e=s.academyEvolution,youth=year===now?(e&&e.openingSeason<=year?{openingRound:e.openingRound,results:e.results}:null):e?.history.find(h=>h.season===year);if(youth){const opening=youth.openingRound||0;for(let i=opening;i<len;i++){const day=B.leagueDate(s,i,year,len),rs=youth.results[i-opening];rows.push({kind:'youth',region:local,round:i+1,day,seasonDay:day-offset,status:rs?'played':'scheduled',matches:rs?.length??(year===now?s.schedule[i].length:Math.floor(league.clubs/2))});}}
 const kinds=[['national-super',local],['national',local],...regions.flatMap(r=>(r==='EU'?['elite','federation','horizon','super']:['regional']).map(k=>[k,r])),...(globalActive(s,year)?[['intercontinental',local],...(B.worldEdition(s,year)?[['club-world',local]]:[])]:[['world',local]])];
 for(const [kind,r] of kinds){const records=year===now&&(globalKind(kind)||continentalActive(s,year)&&(continentalKind(kind)||kind==='super')||inauguralEdition(s,year)&&kind==='national')?competitionWorldCups(s,kind,year,r,s.country):competitionCups(s,kind,year,r);const v=records.find(q=>['careerCurrent','careerArchive','continentalArchive','globalArchive','scheduledContinental','continentalLive','scheduledWorld','globalLive','scheduledNational'].includes(q.source));let n=v?.clubs.length??(kind==='national-super'?superParticipants(s,year)?.length:kind==='national'?8:continentalKind(kind)?continentalPool(s,r,kind,year).length:kind==='super'?2:kind==='intercontinental'?6:kind==='club-world'?32:0);if(!n||n<2)continue;
  for(let i=0;i<B.cupRounds(kind,n);i++){const rs=v?.rounds[i],draw=i===v?.rounds.length?v.draw:null,day=v?.days?.[i]??B.cupDate(s,kind,i,0,year);if(day===null)continue;rows.push({kind,region:r,round:i+1,day,seasonDay:day-offset,status:rs?'played':draw?.length?v.status==='live'?'live':'confirmed':'reserved',matches:rs?.length??draw?.length??null});}}
 return rows.sort((a,b)=>a.day-b.day||a.kind.localeCompare(b.kind)||a.region.localeCompare(b.region));
}
function competitionCups(s,kind,year=seasonNumber(s),r=region(s.country)){
 const now=seasonNumber(s),ownRegion=region(s.country);if(!Number.isInteger(year)||year<1||year>now||!regions.includes(r)||!['national','national-super',...kinds].includes(kind))return [];
 if(globalKind(kind)){const current=s.world?.current?.kind===kind&&s.world.current.season===year?s.world.current:null,partial=followOnActive(s,year)&&year===now&&s.world?.pendingFollowOn?.kind===kind?s.world.pendingFollowOn:null,q=current||globalRecord(s,kind,year);if(partial&&!q){const clubs=copy(partial.entrants),rounds=copy(partial.rounds),qualification=globalQualification(s,kind,year);return [{source:'globalLive',season:year,kind,region:ownRegion,clubs,sourceSeason:qualification.fromSeason,days:continentalDates(s,kind,year,clubs.length),byes:kind==='intercontinental'?clubs.slice(B.knockoutFixtures(clubs,[]).length*2).map(t=>t.id):[],rounds,draw:B.cupFixtures(clubs,rounds,kind),status:'ready',winner:null,players:null,groups:kind==='club-world'?B.groupTables(clubs,rounds):null,qualificationSources:[],qualification:qualification.entries}];}if(!q)return [];const teams=q.teams||q.entrants,complete=!current||current.status==='complete',qualification=globalQualification(s,kind,year);return copy([{source:current?'careerCurrent':q.players?'careerArchive':'globalArchive',season:year,kind,region:ownRegion,clubs:teams.map(entryMeta),sourceSeason:qualification.fromSeason,days:continentalDates(s,kind,year,teams.length),byes:kind==='intercontinental'?teams.slice(B.knockoutFixtures(teams,[]).length*2).map(t=>t.id):[],rounds:q.rounds,draw:current&&['ready','live'].includes(current.status)?cupFixtures(current):[],status:current?current.status:'complete',winner:complete?q.winner||q.rounds.at(-1)?.[0]?.winner:null,players:current?cupTeam(current,USER).players.map(playerRecord):q.players||null,groups:kind==='club-world'?B.groupTables(teams,q.rounds):null,qualificationSources:[],qualification:qualification.entries}]);}
 const pending=year===now?(kind==='national'?pendingNationalView(s):s.world?.pendingContinental?.kind===kind?pendingContinentalView(s):null):null;
 const records=[...(s.world?.history||[]),...(pending?[pending]:[]),...(s.world?.current?[s.world.current]:[])].filter(h=>h.season===year),out=[];
 const background=backgroundRecord(s,r,kind,year);if(background)out.push({source:'continentalArchive',season:year,kind,region:r,clubs:copy(background.entrants),sourceSeason:kind==='super'?year:inauguralEdition(s,year)?null:year-1,...(inauguralEdition(s,year)&&kind!=='super'?{qualificationMode:'initialRating'}:{}),days:continentalDates(s,kind,year,background.entrants.length),byes:background.entrants.slice(B.knockoutFixtures(background.entrants,[]).length*2).map(t=>t.id),rounds:copy(background.rounds),draw:[],status:'complete',winner:background.winner,players:null,qualificationSources:kind==='super'?['elite','federation'].map(k=>{const q=continentalWinner(s,'EU',k,year);return {kind:k,region:'EU',winner:q.winner,name:entrant(q,q.winner)?.name};}):[]});
 const partial=year===now&&continentalAIActive(s)?s.world?.pendingContinentalAI?.find(q=>q.kind===kind&&q.region===r):null;
 if(partial)out.push({source:'continentalLive',season:year,kind,region:r,clubs:copy(partial.entrants),sourceSeason:inauguralEdition(s,year)?null:year-1,days:continentalDates(s,kind,year,partial.entrants.length),byes:partial.entrants.slice(B.knockoutFixtures(partial.entrants,[]).length*2).map(t=>t.id),rounds:copy(partial.rounds),draw:B.knockoutFixtures(partial.entrants,partial.rounds),status:'ready',winner:null,players:null,qualificationSources:[],qualificationMode:inauguralEdition(s,year)?'initialRating':'previousSeason'});
 for(const h of records){const hk=h.kind||'world',current=h===s.world?.current||h===pending,local=domesticKind(hk)||hk==='world'||r===ownRegion;
  if(hk===kind&&local){const teams=h.teams||h.entrants,complete=current?h.status==='complete':true,draw=current&&['ready','live'].includes(h.status)?cupFixtures(h):[];out.push({source:current?'careerCurrent':'careerArchive',season:year,kind:hk,region:ownRegion,clubs:teams.map(entryMeta),...(continentalActive(s,year)&&continentalKind(hk)?{sourceSeason:year-1,days:continentalDates(s,hk,year,teams.length),byes:teams.slice(B.knockoutFixtures(teams,[]).length*2).map(t=>t.id)}:{}),rounds:copy(h.rounds),draw:copy(draw),status:current?h.status:'complete',winner:complete||h.rounds.length===B.knockoutRounds(teams.length)?(h.winner||h.rounds.at(-1)?.[0]?.winner):null,players:current?cupTeam(h,USER).players.map(playerRecord):h.players||[],...(hk==='national-super'?{domesticSources:{season:year-1,champion:teams[0].id,cupWinner:nationalWinner(s,year-1),challenger:teams[1].id}}:{}),qualificationSources:(h.qualifiers||[]).map(q=>({kind:q.kind,region:q.region,winner:q.winner,name:entrant(q,q.winner)?.name}))});}
  // Only surface qualifier tournaments actually retained in a cup record, not hypothetical draws.
  for(const q of h.qualifiers||[])if(q.kind===kind&&q.region===r&&!out.some(x=>['qualificationRecord','continentalArchive'].includes(x.source)&&x.winner===q.winner&&JSON.stringify(x.rounds)===JSON.stringify(q.rounds)))out.push({source:'qualificationRecord',season:year,kind,region:r,clubs:copy(q.entrants),...(continentalActive(s,year)?{sourceSeason:year-1,days:continentalDates(s,q.kind,year,q.entrants.length),byes:q.entrants.slice(B.knockoutFixtures(q.entrants,[]).length*2).map(t=>t.id)}:{}),rounds:copy(q.rounds),draw:[],status:'complete',winner:q.winner,players:null,qualificationSources:[]});
 }
 return copy(out);
}

// WLIVE-03: read-only S1 inaugural cups using the canonical light AI scoring
// helpers and knockout progression. Never play or settle a user's fixture.
function inauguralRanks(c){return c.divisions[0].clubs.slice().sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id));}
function inauguralEntrants(s,r,kind){
 const entries=[];
 for(const c of Catalog.forCareer(s).filter(c=>region(c.code)===r)){
  const ranked=inauguralRanks(c),slot=qualificationSlots(c.code,true,s).find(q=>q.kind===kind);
  if(!slot)continue;
  for(let i=slot.from-1;i<Math.min(slot.to,ranked.length);i++){
   const t=ranked[i];entries.push({...entryMeta(t),country:c.code,rank:i+1,qualification:'initialRating'});
  }
 }
 if(entries.length<2)return entries;
 return seededKnockout(internationalRng(s,'world-live-03',r,kind,1,'inaugural-draw'),entries,(a,b)=>a.rank-b.rank||b.rating-a.rating||a.id.localeCompare(b.id));
}
function backgroundNationalEntrants(s,c,year=seasonNumber(s)){
 const rng=internationalRng(s,'world-live-03',c.code,year,'national-draw'),ids=new Set(),selected=[];
 const add=t=>{if(t&&!ids.has(t.id)&&selected.length<8){selected.push(t);ids.add(t.id);}};
 for(const d of c.divisions)add(shuffled(rng,d.clubs)[0]);
 for(const t of shuffled(rng,c.divisions.flatMap(d=>d.clubs).filter(t=>!ids.has(t.id))))add(t);
 return shuffled(rng,selected).map(t=>({...entryMeta(t),country:c.code}));
}
function projectedCupDays(s,kind,year,count,code){
 const offset=(year-1)*B.SEASON_DAYS;
 if(kind==='national'){
  if(code===s.country||synchronizedWorld(s,year))return Array.from({length:count},(_,i)=>B.cupDate(s,'national',i,0,year));
  const c=Catalog.forCareer(s).find(t=>t.code===code),length=schedule(c.divisions[0].clubs.map(t=>t.id)).length;
  const last=1+B.leagueOffset(s,year)+(length-1)*B.leagueStep({schedule:{length}});
  return Array.from({length:count},(_,i)=>offset+last+5*(i+1));
 }
 if(kind==='super')return [offset+99];
 // Earliest calendars cover the whole season, including short leagues.
 return Array.from({length:count},(_,i)=>offset+15+11*i);
}
function projectedCupRounds(s,kind,key,year,clubs){
 const rng=internationalRng(s,'world-live-03',key,kind,year,'results'),skill=new Map(clubs.map(t=>[t.id,t.rating])),rounds=[];
 let ids=clubs.map(t=>t.id);
 while(ids.length>1){
  const fs=B.knockoutFixtures(clubs,rounds),rows=fs.map(f=>{
   const diff=(skill.get(f.home)||50)-(skill.get(f.away)||50),h=poisson(rng,M.clamp(1.38+diff/45,.35,3.8)),a=poisson(rng,M.clamp(1.12-diff/45,.35,3.8));
   const pen=h===a?penalties(rng):null;
   const saved=s.coaching?.cupScores?.[[year,key,kind,rounds.length,f.home,f.away].join('|')];
   if(saved)return copy(saved);
   return {...f,h,a,...(pen?{pen}:{}),winner:(pen?pen.h>pen.a:h>a)?f.home:f.away};
  });
  rounds.push(rows);ids=B.knockoutIds(clubs,rounds);
  if(rounds.length>10)bad();
 }
 return rounds;
}
// WLIVE-08: persist compact foreign cup draws and score tuples at rollover.
// The archive is independent of future random draws and never contains a USER fixture.
function encodeForeignCup(clubs,rounds){
 return [clubs.map(t=>t.id),rounds.flat().map(f=>f.pen?[f.h,f.a,f.pen.h,f.pen.a,f.pen.kicks]:[f.h,f.a])];
}
function decodeForeignCup(c,kind,record,catalog=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t])))){
 const n=kind==='national'?8:2;
 if(!Array.isArray(record)||record.length!==2||!Array.isArray(record[0])||record[0].length!==n||new Set(record[0]).size!==n||!Array.isArray(record[1])||record[1].length!==n-1)bad();
 const clubs=record[0].map(id=>{const t=catalog.get(id);if(!t)bad();return entryMeta({...t,country:c.code});});
 const rounds=[];let cursor=0;
 while(cursor<record[1].length){
  const fs=B.knockoutFixtures(clubs,rounds);if(!fs.length)bad();
  rounds.push(fs.map(f=>{
   const a=record[1][cursor++];if(!Array.isArray(a)||![2,5].includes(a.length)||!a.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000))bad();
   const [h,g,ph,pa,kicks]=a,tie=h===g;
   if(tie!==(a.length===5)||tie&&(kicks<5||kicks>100||ph===pa||ph>kicks||pa>kicks||kicks>5&&Math.abs(ph-pa)!==1))bad();
   const pen=tie?{h:ph,a:pa,kicks}:null;
   return {...f,h,a:g,...(pen?{pen}:{}),winner:(tie?ph>pa:h>g)?f.home:f.away};
  }));
 }
 if(cursor!==record[1].length||rounds.length!==B.knockoutRounds(n))bad();
 return {clubs,rounds};
}
function foreignArchivedCup(s,c,kind,year){
 const a=s.foreignCupArchive;if(!a||c.code===s.country||year<a.fromSeason||year>=seasonNumber(s))return null;
 const record=a.seasons[year-a.fromSeason]?.countries?.[c.code]?.[kind==='national'?0:1];
 return record?validationMemo(s,['foreignCup',c.code,kind,year].join(':'),()=>decodeForeignCup(c,kind,record,validationMemo(s,'foreign-catalog:'+c.code,()=>new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t])))))):null;
}
function sealForeignDomesticArchive(s,year){
 if(s.inauguralWorldVersion!==1)return;
 const a=s.foreignCupArchive??={fromSeason:year,seasons:[]};
 if(year!==a.fromSeason+a.seasons.length||year!==seasonNumber(s)-1)bad();
 const countries={};
 for(const c of Catalog.forCareer(s)){if(c.code===s.country)continue;
  const clubs=backgroundNationalEntrants(s,c,year),rounds=projectedCupRounds(s,'national',c.code,year,clubs),supercup=foreignSuperView(s,c,year);
  countries[c.code]=[encodeForeignCup(clubs,rounds),supercup?encodeForeignCup(supercup.clubs,supercup.rounds):null];
 }
 a.seasons.push({season:year,countries});
}
function validateForeignDomesticArchive(s){
 const a=s.foreignCupArchive;if(a===undefined)return;
 const now=seasonNumber(s),countries=Catalog.forCareer(s).filter(c=>c.code!==s.country);
 if(s.inauguralWorldVersion!==1||!a||!Number.isSafeInteger(a.fromSeason)||a.fromSeason<1||a.fromSeason>now||!Array.isArray(a.seasons)||a.seasons.length!==now-a.fromSeason)bad();
 for(const [i,y] of a.seasons.entries()){
  const year=a.fromSeason+i;if(!y||y.season!==year||!y.countries||Object.keys(y.countries).length!==countries.length)bad();
  for(const c of countries){
   const rec=y.countries[c.code];if(!Array.isArray(rec)||rec.length!==2||!rec[0])bad();
   const national=foreignArchivedCup(s,c,'national',year);
   if(!national||!national.clubs.length)bad();
   const table=year>1?D.archivedTable(s,c.code,year-1,1):null,cup=table?foreignNationalWinner(s,c,year-1):null;
   const expected=table?.[0]&&table?.[1]&&cup?[table[0].id,cup===table[0].id?table[1].id:cup]:null;
   if(!!rec[1]!==!!expected)bad();
   if(expected){
    const supercup=foreignArchivedCup(s,c,'national-super',year);
    if(!supercup||supercup.clubs.some((t,j)=>t.id!==expected[j]))bad();
   }else if(rec[1]!==null)bad();
  }
 }
}
function projectedCupView(s,kind,year,r,code,clubs,own=false){
 if(clubs.length<2)return null;
 const n=B.knockoutRounds(clubs.length),days=projectedCupDays(s,kind,year,n,code),past=year<seasonNumber(s),today=B.clock(s).day;
 if(!days.length||days.some(d=>!Number.isSafeInteger(d)||d>year*B.SEASON_DAYS))return null;
 const played=own?0:past?n:synchronizedWorld(s,year)?visibleCupRounds(s,days):days.filter(d=>d<today).length;
 const scores=own?[]:projectedCupRounds(s,kind,code||r,year,clubs),rounds=scores.slice(0,played),draw=played<n?B.knockoutFixtures(clubs,rounds):[];
 return {source:own?'scheduledNational':kind==='national'?'worldNationalLive':'inauguralContinental',
  season:year,kind,region:r,country:code||null,clubs:copy(clubs),sourceSeason:year,
  days,byes:clubs.slice(B.knockoutFixtures(clubs,[]).length*2).map(t=>t.id),
  rounds:copy(rounds),draw:copy(draw),status:played===n?'complete':'ready',
  winner:played===n?rounds.at(-1)?.[0]?.winner||null:null,players:null,qualificationSources:[],
  qualificationMode:kind==='national'?'openPyramid':'initialRating'};
}
// WLIVE-05: reconstruct the exact canonical draw without simulating a match.
// Keep the original RNG sequence for both old unseeded and seeded editions.
function scheduledContinental(s,kind,year,r){
 const pool=continentalPool(s,r,kind,year);
 if(pool.length<2)return null;
 const own=pool.find(b=>b.id===USER);
 let ordered;
 if(B.seededCalendar(s,year))ordered=continentalOrder(s,r,kind,year,pool);
 else if(own){
  const rng=internationalRng(s,s.country,year,kind,'draw');
  ordered=shuffled(rng,[own,...shuffled(rng,pool.filter(b=>b.id!==USER))]);
 }else ordered=shuffled(internationalRng(s,r,kind,year,'continental-governance'),pool);
 const clubs=ordered.map(b=>{
  const c=Catalog.forCareer(s).find(c=>c.code===b.country),t=b.id===USER?user(s):c.divisions.flatMap(d=>d.clubs).find(t=>t.id===b.id);
  if(!t)bad();
  return entryMeta({...t,name:b.name,country:b.country,rank:b.rank,qualification:continentalQualification(s,b,year)});
 });
 const days=continentalDates(s,kind,year,clubs.length),draw=B.knockoutFixtures(clubs,[]);
 return {source:'scheduledContinental',season:year,kind,region:r,sourceSeason:inauguralEdition(s,year)?null:year-1,
  clubs,days,byes:clubs.slice(draw.length*2).map(t=>t.id),rounds:[],draw,status:'ready',
  winner:null,players:null,qualificationSources:[],qualificationMode:inauguralEdition(s,year)?'initialRating':'previousSeason'};
}
// AI cups are canonically settled in the existing end-of-season transaction.
// During an active managed journey, expose only sporting rounds reached by the
// clock. If no managed action remains, the season is settled and all canonical
// results may be inspected before rollover. Never re-simulate or mutate here.
function continentalPresentationClosed(s){
 return s.phase==='complete'&&(!s.world?.current||s.world.current.status==='complete')&&!eligibleCups(s).length&&(!followOnActive(s)||!nextFollowOn(s));
}
// WLIVE-12A: the global calendar is a sporting read cursor, not the manager's
// transaction/finance clock. On automatic AI closure the cursor reaches the
// last real completed world event, even when the managed club has no fixture.
// No state mutation, invented event, RNG use or historic rule migration.
function competitionWorldClock(s){
 return worldRead(s,()=>{
  const base=B.clock(s),year=seasonNumber(s),managerDay=base.day;
  if(!synchronizedWorld(s,year)||!continentalPresentationClosed(s))return {...base,managerDay,settled:false};
  const records=[...(s.world?.history||[]),...(s.world?.continentalRecords||[]),...(s.world?.globalRecords||[])];
  if(s.world?.current?.status==='complete')records.push(s.world.current);
  let day=managerDay;
  for(const q of records){if(q.season!==year||!q.rounds?.length)continue;const last=B.cupDate(s,q.kind||'world',q.rounds.length-1,0,year);if(Number.isSafeInteger(last)&&last<=year*B.SEASON_DAYS)day=Math.max(day,last);}
  return {...base,day,seasonDay:day-(year-1)*B.SEASON_DAYS,managerDay,settled:true};
 });
}
function visibleCupRounds(s,days){
 const today=B.clock(s).day,c=s.world?.current,atDay=c&&['report','complete'].includes(c.status)||followOnActive(s)&&!c&&s.phase==='complete'&&Number.isSafeInteger(s.world?.followOnDay);
 return days.filter(d=>d<today||atDay&&d===today).length;
}
function continentalRecordView(s,v,settled){
 if(v.season!==seasonNumber(s)||v.source!=='continentalArchive'||settled)return v;
 const n=visibleCupRounds(s,v.days);
 if(n>=v.rounds.length)return v;
 const rounds=v.rounds.slice(0,n);
 return {...v,source:'continentalLive',rounds,draw:B.knockoutFixtures(v.clubs,rounds),status:'ready',winner:null,players:null};
}
// WLIVE-06: foreign domestic supercups are a read-only replay of actual
// archived league standings and the already established national cup seed.
function foreignSuperView(s,c,year){
 if(year<2||year>seasonNumber(s))return null;
 const table=D.archivedTable(s,c.code,year-1,1),cup=foreignNationalWinner(s,c,year-1);
 if(!table?.[0]||!table?.[1]||!cup)return null;
 const champion=table[0].id,challenger=cup===champion?table[1].id:cup;
 const catalog=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t])));
 const clubs=[champion,challenger].map(id=>catalog.get(id)).map(t=>t&&entryMeta({...t,country:c.code}));
 if(clubs.some(t=>!t)||champion===challenger)return null;
 const days=[B.cupDate(s,'national-super',0,0,year)],played=year<seasonNumber(s)||visibleCupRounds(s,days)>0,archive=foreignArchivedCup(s,c,'national-super',year);
 const rounds=archive?archive.rounds:played?projectedCupRounds(s,'national-super',c.code,year,clubs):[];
 return {source:archive?'worldSuperArchive':'worldNationalSuper',season:year,kind:'national-super',region:region(c.code),country:c.code,
  sourceSeason:year-1,clubs,days,byes:[],rounds,draw:played?[]:B.knockoutFixtures(clubs,[]),status:played?'complete':'ready',
  winner:played?rounds[0][0].winner:null,players:null,qualificationSources:[],
  domesticSources:{season:year-1,champion,cupWinner:cup,challenger}};
}
// Keep the authoritative qualification API unchanged for save validation.
// Only the world-facing view waits until all main continental winners are public.
function competitionWorldQualification(s,kind,year=seasonNumber(s)){
 const now=seasonNumber(s);
 if(!Number.isSafeInteger(year)||year<1||year>now||!globalActive(s,year)||!globalKind(kind)||kind==='club-world'&&!B.worldEdition(s,year))return null;
 if(year===now&&!continentalPresentationClosed(s)){
  for(const r of regions){const k=mainKind(r),q=continentalWinner(s,r,k,year);
   if(!q)return null;
   const background=backgroundRecord(s,r,k,year);
   if(background&&visibleCupRounds(s,continentalDates(s,k,year,background.entrants.length))<background.rounds.length)return null;
  }
 }
 return globalQualification(s,kind,year);
}
function worldCompetitionView(s,kind,year,original){
 const q=competitionWorldQualification(s,kind,year);
 if(!q)return [];
 if(original.length){
  if(year!==seasonNumber(s)||continentalPresentationClosed(s))return original;
  return original.map(v=>{
   if(v.source!=='globalArchive')return v;
   const n=visibleCupRounds(s,v.days);if(n>=v.rounds.length)return v;
   const rounds=v.rounds.slice(0,n);
   return {...v,source:'globalLive',rounds,draw:B.cupFixtures(v.clubs,rounds,kind),status:'ready',winner:null,
    groups:kind==='club-world'?B.groupTables(v.clubs,rounds):null};
  });
 }
 if(year!==seasonNumber(s))return [];
 const clubs=globalOrder(s,kind,year)?.map(t=>entryMeta(t));
 if(!clubs?.length)return [];
 const draw=B.cupFixtures(clubs,[],kind);
 return [{source:'scheduledWorld',season:year,kind,region:region(s.country),sourceSeason:q.fromSeason,
  clubs,days:continentalDates(s,kind,year,clubs.length),byes:kind==='intercontinental'?clubs.slice(draw.length*2).map(t=>t.id):[],
  rounds:[],draw,status:'ready',winner:null,players:null,groups:kind==='club-world'?B.groupTables(clubs,[]):null,
  qualificationSources:[],qualification:q.entries}];
}
function competitionWorldCups(s,kind,year=seasonNumber(s),r=region(s.country),code=s.country){return worldRead(s,()=>competitionWorldCupsRead(s,kind,year,r,code));}
function competitionWorldCupsRead(s,kind,year,r,code){
 const c=Catalog.forCareer(s).find(c=>c.code===code),foreignDomestic=!!c&&code!==s.country&&domesticKind(kind)&&!!s.competitionBasic&&year>=1&&year<=seasonNumber(s)&&regions.includes(r);
 // A foreign domestic view never consumes the managed country's cup archive.
 const original=foreignDomestic?[]:competitionCups(s,kind,year,r);
 if(!s.competitionBasic||year<1||year>seasonNumber(s)||!c||!regions.includes(r))return original;
 if(kind==='national-super'){
  if(code===s.country)return original.map(v=>({...v,days:v.days||[B.cupDate(s,kind,0,0,year)]}));
  const v=foreignSuperView(s,c,year);return v?[v]:[];
 }
 if(globalKind(kind))return worldCompetitionView(s,kind,year,original);
 if(kind==='national'){
  if(code===s.country){
   if(original.length||year<seasonNumber(s))return synchronizedWorld(s,year)?original.map(v=>({...v,days:v.days||continentalDates(s,kind,year,v.clubs.length)})):original;
   const draw=nationalDraw(s).ids.map(id=>({...entryMeta(nationalBase(s,id)),country:code}));
   return [projectedCupView(s,kind,year,region(code),code,draw,true)].filter(Boolean);
  }
  const archive=foreignArchivedCup(s,c,kind,year);
  if(archive){const {clubs,rounds}=archive;return [{source:'worldNationalArchive',season:year,kind,region:region(code),country:code,sourceSeason:year,clubs,days:projectedCupDays(s,kind,year,rounds.length,code),byes:[],rounds,draw:[],status:'complete',winner:rounds.at(-1)[0].winner,players:null,qualificationSources:[],qualificationMode:'openPyramid'}];}
  return [projectedCupView(s,kind,year,region(code),code,backgroundNationalEntrants(s,c,year))].filter(Boolean);
 }
 if(year===seasonNumber(s)&&continentalActive(s,year)&&(continentalKind(kind)||kind==='super')){
  if(kind==='super'&&r!=='EU'||kind==='regional'&&r==='EU'||continentalKind(kind)&&kind!=='regional'&&r!=='EU')return original;
  const settled=continentalPresentationClosed(s);
  if(kind==='super'){
   // Do not leak the two winners through a future Super Cup draw.
   const elite=competitionWorldCups(s,'elite',year,'EU',code)[0],fed=competitionWorldCups(s,'federation',year,'EU',code)[0];
   if(!elite?.winner||!fed?.winner)return original.filter(v=>v.source==='careerCurrent');
   if(original.length)return original.map(v=>continentalRecordView(s,{...v,days:v.days||continentalDates(s,kind,year,v.clubs.length)},settled));
   const a=elite.clubs.find(t=>t.id===elite.winner),b=fed.clubs.find(t=>t.id===fed.winner);
   if(!a||!b)return [];
   const teams=[a,b],own=teams.find(t=>t.id===USER),clubs=own?shuffled(internationalRng(s,s.country,year,kind,'draw'),[own,teams.find(t=>t.id!==USER)]):teams;
   return [{source:'scheduledContinental',season:year,kind,region:r,sourceSeason:year,clubs:copy(clubs),days:continentalDates(s,kind,year,2),byes:[],rounds:[],draw:B.knockoutFixtures(clubs,[]),status:'ready',winner:null,players:null,qualificationSources:[{kind:'elite',region:'EU',winner:a.id,name:a.name},{kind:'federation',region:'EU',winner:b.id,name:b.name}]}];
  }
  if(original.length)return original.map(v=>continentalRecordView(s,v,settled));
  const scheduled=scheduledContinental(s,kind,year,r);return scheduled?[scheduled]:[];
 }
 if(inauguralEdition(s,year)||year!==1||!['elite','federation','horizon','regional','super'].includes(kind))return original;
 if(original.some(v=>['careerCurrent','careerArchive','continentalArchive'].includes(v.source)))return original;
 if(kind!=='super'&&(r==='EU'&&kind==='regional'||r!=='EU'&&kind!=='regional'))return original;
 if(kind==='super'){
  if(r!=='EU')return original;
  const elite=competitionWorldCups(s,'elite',year,'EU',code)[0],fed=competitionWorldCups(s,'federation',year,'EU',code)[0];
  if(!elite?.winner||!fed?.winner)return original;
  const a=elite.clubs.find(t=>t.id===elite.winner),b=fed.clubs.find(t=>t.id===fed.winner);
  return [projectedCupView(s,kind,year,r,'EU',[a,b])].filter(Boolean);
 }
 return [projectedCupView(s,kind,year,r,r,inauguralEntrants(s,r,kind)),...original.filter(v=>v.source==='qualificationRecord')].filter(Boolean);
}

// Read-only palmares: count only winners from completed league tables and visible cup results.
function clubTrophies(s,code,id,through=seasonNumber(s)){return worldRead(s,()=>clubTrophiesRead(s,code,id,through));}
function clubTrophiesRead(s,code,id,through){
 const c=Catalog.forCareer(s).find(t=>t.code===code),now=seasonNumber(s),first=s.competitionBasic?.openingSeason||1;
 if(!c||!s.competitionBasic||!Number.isSafeInteger(through)||through<first||through>now||!(code===s.country&&id===USER)&&!c.divisions.some(d=>d.clubs.some(t=>t.id===id)))return null;
 const entries=[],seen=new Set(),r=region(code);
 const add=v=>{const key=[v.season,v.kind,v.tier||0,v.region].join(':');if(!seen.has(key)){seen.add(key);entries.push(v);}};
 for(let year=first;year<=through;year++){
  for(const d of c.divisions){
   let rows=year<now?D.archivedTable(s,code,year,d.tier):null,source=code===s.country?'domesticArchive':'foreignArchive';
   if(year===now&&s.phase==='complete'){const v=leagueView(s,code,year,d.tier,true);rows=v?.rows;source=v?.source;}
   if(rows?.[0]?.id===id)add({season:year,kind:'league',tier:d.tier,region:r,category:'national',source,points:rows[0].pts,played:rows[0].p});
  }
  const cups=[['national','national'],['national-super','national'],...(r==='EU'?['elite','federation','horizon','super']:['regional']).map(k=>[k,'continental']),...['intercontinental','club-world','world'].map(k=>[k,'world'])];
  for(const [kind,category] of cups){
   // Avoid materializing complete historical draws and global qualification
   // tables for clubs that are already known not to have won the edition.
   if(year<now){
    const canonical=globalKind(kind)&&globalActive(s,year)?globalRecord(s,kind,year):category==='continental'&&continentalActive(s,year)?continentalWinner(s,r,kind,year):null;
    if(canonical&&canonical.winner!==id)continue;
   }
   const views=competitionWorldCups(s,kind,year,r,code);
   for(const v of views){if(v.winner!==id)continue;const f=v.rounds.at(-1)?.[0];if(!f||f.winner!==id)continue;
    const home=f.home===id,opp=home?f.away:f.home;
    add({season:year,kind,region:r,category,source:v.source,opponent:v.clubs.find(t=>t.id===opp)?.name||opp,gf:home?f.h:f.a,ga:home?f.a:f.h,...(f.pen?{pen:[home?f.pen.h:f.pen.a,home?f.pen.a:f.pen.h]}:{})});
   }
  }
 }
 entries.sort((a,b)=>b.season-a.season||a.category.localeCompare(b.category)||a.kind.localeCompare(b.kind)||(a.tier||0)-(b.tier||0));
 const groups=[];for(const e of entries){let g=groups.find(g=>g.kind===e.kind&&g.tier===e.tier&&g.region===e.region);if(!g){g={kind:e.kind,...(e.tier?{tier:e.tier}:{}),region:e.region,category:e.category,entries:[]};groups.push(g);}g.entries.push(e);}
 return {total:entries.length,fromSeason:first,throughSeason:through,groups:groups.map(g=>({...g,total:g.entries.length})),entries};
}
function clubView(s,code,id){if(!s.competitionBasic)return null;const c=Catalog.forCareer(s).find(c=>c.code===code);if(!c)return null;let t,source,tier,clubs;if(code===s.country){const d=divisions(s).find(d=>d.ids.includes(id));if(!d)return null;tier=d.tier;clubs=d.ids.length;const existing=[...s.teams,...(s.journey?.inactive||[])].find(t=>t.id===id);source=existing?.players?'domesticRoster':'projectedRoster';t=nationalBase(s,id);}else{const ds=D.worldMembership(s,c),d=ds.find(d=>d.ids.includes(id));if(!d||d.tier!==1&&!D.worldActive(s))return null;const base=c.divisions.flatMap(d=>d.clubs).find(t=>t.id===id);if(!base)return null;tier=d.tier;clubs=d.ids.length;source='projectedRoster';t=internationalTeam(s,base,c);}const history=[];if(s.worldAdvanced){for(let year=Math.max(s.worldAdvanced.openingSeason,seasonNumber(s)-5);year<seasonNumber(s);year++)for(const d of c.divisions){const rows=D.archivedTable(s,code,year,d.tier),i=rows?.findIndex(r=>r.id===id)??-1;if(i>=0){history.push({season:year,tier:d.tier,rank:i+1,points:rows[i].pts});break;}}}let economy;if(s.marketBasic?.aiAccounts?.unifiedFromDay!==undefined){if(code===s.country&&id===s.clubId){const f=F.view(s,Q);economy={source:'userLedger',balance:s.finance.balance,wageArrears:f.wageArrears,operationsArrears:f.operationsArrears};}else if(code===s.country)economy=T.accountView(s,id);else if(s.marketBasic.hostBooks?.[id])economy=T.hostAccount(s,id,tier,clubs);else{const day=(Math.floor(B.clock(s).day/F.PERIOD)+1)*F.PERIOD;economy={source:'projectedBaseline',nextDueDay:day,...F.clubProjection({basicEdition:s.basicEdition,balanceVersion:s.balanceVersion,country:code,pyramidVersion:s.pyramidVersion,globalEconomyVersion:s.globalEconomyVersion},tier,clubs,day,t.players.reduce((n,p)=>n+Q.wage(p,{basicEdition:s.basicEdition,country:code,pyramidVersion:s.pyramidVersion,globalEconomyVersion:s.globalEconomyVersion}),0))};}}return {id:t.id,name:t.name,country:code,tier,source,...(economy?{economy}:{}),ability:freshStrength(t),players:t.players.map(p=>({id:p.id,name:p.name,role:p.role,age:p.age,ability:M.quality(p)})),...(s.worldAdvanced?{history}: {})};}
function freshStrength(t){return strength({...t,players:t.players.map(p=>({...p,energy:100}))});}
function entryMeta(t){const {id,name,country,rating,rank,ability,qualification}=t;return {id,name,country,rating,...(rank===undefined?{}:{rank}),...(ability===undefined?{}:{ability}),...(qualification===undefined?{}:{qualification})};}

function eligibleFor(s,tier,rank,r,records,code,modern=true){
 if(tier!==1)return [];
 if(!records.length)return qualificationSlots(code,modern,s).filter(x=>rank>=x.from&&rank<=x.to).map(x=>x.kind);
 const first=records[0];if(!first.kind||first.winner!==USER)return [];
 const done=new Set(records.map(x=>x.kind));const next=[];
 if(r==='EU'&&['elite','federation'].includes(first.kind)&&!done.has('super')&&!done.has('world'))next.push('super');
 if(first.kind===mainKind(r)&&!done.has('world'))next.push('world');
 return next;
}
function cupEligibility(s,season,records,modern=true){if(D.enabled(s,season.season)&&!records.some(r=>r.kind==='national'))return ['national'];const continental=records.filter(r=>!domesticKind(r.kind)&&!globalKind(r.kind));if(globalActive(s,season.season)){const berth=continentalBerths(s,s.country,season.season)?.entries.find(x=>x.id===USER);if(berth&&!continental.some(h=>h.kind===berth.kind))return [berth.kind];const first=continental[0];if(first?.winner===USER&&region(s.country)==='EU'&&['elite','federation'].includes(first.kind)&&!continental.some(h=>h.kind==='super'))return ['super'];return globalNext(s,season.season,records);} if(domesticActive(s,season.season)){if(!continental.length)return (continentalActive(s,season.season)?continentalBerths(s,s.country,season.season)?.entries||[]:domesticBerths(s,season.season)||[]).filter(x=>x.id===USER).map(x=>x.kind);return eligibleFor(s,1,season.rank,region(s.country),continental,s.country,modern);}return eligibleFor(s,season.tier,season.rank,region(s.country),continental,s.country,modern);}
function completedThisSeason(s){const season=seasonNumber(s),records=(s.world?.history||[]).filter(h=>h.season===season);const c=s.world?.current;return c?.status==='complete'?[...records,cupRecord(c)]:records;}
function eligibleCups(s){if(s.phase!=='complete'||s.world?.current&&s.world.current.status!=='complete')return [];return cupEligibility(s,summary(s),completedThisSeason(s));}
// Navigation does not need to clone the entire historical match archive.
function worldNavigation(s){const next=eligibleCups(s);return {qualified:next.length>0,next,region:region(s.country)};}
function worldView(s){const v=worldNavigation(s);return {qualified:v.qualified,next:v.next,current:copy(s.world?.current??null),history:copy(s.world?.history??[]),region:v.region};}
function cupFixtures(c){return B.cupFixtures(c.teams,c.rounds,c.kind);}
function cupTeam(c,id){const t=c.teams.find(t=>t.id===id);if(!t)bad();return t;}
function cupFixture(s){const c=s.world?.current;return c&&['ready','live'].includes(c.status)?cupFixtures(c).find(f=>[f.home,f.away].includes(USER))??null:null;}
// Draw by association berths, then use its actual/simulated ranking. At most two clubs per association.
// Prefer geographic diversity after one possible second berth; never add a club twice or move it across tiers.
function governedForeignEntries(s,rng,r,kind,n){
 const domestic=domesticBerths(s)||[],ownInCup=domestic.some(x=>x.id===USER&&x.kind===kind)&&r===region(s.country);
 const pool=shuffled(rng,Catalog.forCareer(s).filter(c=>region(c.code)===r)).map(c=>{const slot=qualificationSlots(c.code,true,s).find(x=>x.kind===kind);const candidates=c.code===s.country?domestic.filter(x=>x.kind===kind&&x.id!==USER):Array.from({length:slot.to-slot.from+1},(_,i)=>({rank:slot.from+i}));return {c,candidates};}).filter(x=>x.candidates.length);
 const selected=[],own=pool.find(x=>x.c.code===s.country),pair=pool.find(x=>x.candidates.length>=2),add=(x,v)=>selected.push({c:x.c,v});
 if(own&&ownInCup&&n>0)add(own,own.candidates[0]);else if(pair&&n>=2){add(pair,pair.candidates[0]);add(pair,pair.candidates[1]);}
 for(const x of pool){if(selected.length===n)break;if(!selected.some(y=>y.c.code===x.c.code))add(x,x.candidates[0]);}
 for(const x of pool)for(const v of x.candidates){if(selected.length===n)break;if(!selected.some(y=>y.c.code===x.c.code&&y.v===v))add(x,v);}
 if(selected.length!==n)bad();const cache=new Map();return selected.map(({c,v})=>{if(c.code===s.country){const t=nationalBase(s,v.id);return entryMeta({...t,country:c.code,rank:v.rank,qualification:v.source,ability:freshStrength(t)});}if(!cache.has(c.code))cache.set(c.code,rankedInternational(s,c));const t=cache.get(c.code)[v.rank-1].t;return entryMeta({...t,country:c.code,rank:v.rank,ability:freshStrength(t)});});
}
function foreignEntries(s,rng,r,kind,n){
 if(continentalActive(s)){const pool=continentalPool(s,r,kind).filter(b=>b.id!==USER);if(pool.length!==n)bad();return shuffled(rng,pool).map(b=>continentalEntry(s,b));}
 if(domesticActive(s))return governedForeignEntries(s,rng,r,kind,n);
 const ownRank=summary(s).rank;const pool=shuffled(rng,Catalog.forCareer(s).filter(c=>region(c.code)===r)).map(c=>{const slot=qualificationSlots(c.code,true,s).find(x=>x.kind===kind);const ranks=[];for(let i=slot.from;i<=slot.to;i++)if(c.code!==s.country||i!==ownRank)ranks.push(i);return {c,ranks};}).filter(x=>x.ranks.length);
 const selected=[];const own=pool.find(x=>x.c.code===s.country),ownInCup=rankFits(s,s.country,kind,ownRank)&&r===region(s.country);
 // If the manager has a co-qualified domestic club, include it; otherwise reserve a pair where available.
 const pair=pool.find(x=>x.ranks.length>=2);const add=(x,rank)=>{selected.push({c:x.c,rank});};
 if(own&&ownInCup&&n>0)add(own,own.ranks[0]);
 else if(pair&&n>=2){add(pair,pair.ranks[0]);add(pair,pair.ranks[1]);}
 for(const x of pool){if(selected.length===n)break;if(!selected.some(y=>y.c.code===x.c.code))add(x,x.ranks[0]);}
 for(const x of pool)for(const rank of x.ranks){if(selected.length===n)break;if(!selected.some(y=>y.c.code===x.c.code&&y.rank===rank))add(x,rank);}
 if(selected.length!==n)bad();const cache=new Map();return selected.map(({c,rank})=>{if(!cache.has(c.code))cache.set(c.code,rankedInternational(s,c));const row=cache.get(c.code)[rank-1];if(!row||row.t.id===USER)bad();return entryMeta({...row.t,country:c.code,rank,ability:freshStrength(row.t)});});
}
// External cup results use a separate regional/season seed and the same qualifying squads.
function externalCup(s,r,kind){if(continentalActive(s)){const q=backgroundRecord(s,r,kind,seasonNumber(s));if(!q)bad();return copy(q);}const rng=internationalRng(s,r,kind,seasonNumber(s),'external-cup');const entrants=foreignEntries(s,rng,r,kind,editionCount(s,kind,seasonNumber(s),r));const rounds=[];let ids=entrants.map(t=>t.id);const map=new Map(entrants.map(t=>[t.id,t]));while(ids.length>1){const rows=[];for(const {home,away} of B.knockoutFixtures(entrants,rounds)){const diff=map.get(home).ability-map.get(away).ability;const h=poisson(rng,M.clamp(1.38+diff/45,.35,3.8)),a=poisson(rng,M.clamp(1.12-diff/45,.35,3.8));const pen=h===a?penalties(rng):null;rows.push({home,away,h,a,pen,winner:(pen?pen.h>pen.a:h>a)?home:away});}rounds.push(rows);ids=B.knockoutIds(entrants,rounds);}return {region:r,kind,entrants,rounds,winner:ids[0]};}
function entrant(q,id){return q.entrants.find(t=>t.id===id);}
// AI-only competitions are canonical records, not another league or engine.
// A scratch availability/registration context isolates non-managed competitions
// from the career's financial clock. All actual fixtures use cupSetup/cupResult.
function backgroundRecord(s,r,kind,year){return validationMemo(s,["background",r,kind,year].join(":"),()=>backgroundRecordUncached(s,r,kind,year));}
function backgroundRecordUncached(s,r,kind,year){return worldRecordLookup(s,'continentalRecords',kind,year,r);}
function continentalWinner(s,r,kind,year){const q=backgroundRecord(s,r,kind,year);if(q)return q;return r===region(s.country)?(worldRecordLookup(s,'history',kind,year)||(s.world?.current?.season===year&&s.world.current.kind===kind&&s.world.current.status==='complete'?cupRecord(s.world.current):null)):null;}
// WLIVE-12B.4B1: resumable AI continental match batches. The old settlement
// uses the very same round primitive; the new calendar is still test-opt-in only.
function backgroundCupStart(s,r,kind,entrants,interleaved=false){
 const year=seasonNumber(s),rng=internationalRng(s,r,kind,year,'continental-governance');
 const ordered=kind==='super'?entrants:B.seededCalendar(s,year)?continentalOrder(s,r,kind,year,entrants):shuffled(rng,entrants),teams=ordered.map(t=>internationalTeam(s,t,Catalog.forCareer(s).find(c=>c.code===t.country)));
 const n=B.knockoutRounds(teams.length),days=interleaved?B.interleavedSeasonPlan(year,s.schedule.length,B.worldEdition(s,year))[kind].slice(0,n):Array.from({length:n},(_,i)=>B.cupDate(s,kind,i,0,year));
 if(n<1||days.length!==n||days.some((d,i)=>!Number.isSafeInteger(d)||i>0&&d<=days[i-1]))bad();
 return {version:1,season:year,region:r,kind,interleaved,days,throughDay:(year-1)*B.SEASON_DAYS,entrants:ordered.map(entryMeta),
  cup:{kind,season:year,rng:rng.rng,teams,rounds:[],status:'ready',match:null,plan:copy(s.tactics),lineup:s.lineup.slice()},
  availability:copy(s.basic.availability),deferred:copy(s.registrationBasic.deferred)};
}
function backgroundCupStep(s,p,day){
 const c=p.cup,i=c.rounds.length;
 if(i>=p.days.length||day!==p.days[i])bad();
 const national=completedThisSeason(s).find(h=>h.kind==='national'),scratch={...s,basic:{...s.basic,availability:p.availability},registrationBasic:{...s.registrationBasic,deferred:p.deferred},world:{history:national?[national]:[],current:null}};
 cupRound(scratch,c,null,day);
 c.status=c.rounds.length===p.days.length?'complete':'ready';
 p.throughDay=day;
}
function backgroundCupRecord(p){
 const c=p.cup;if(c.rounds.length!==p.days.length||c.status!=='complete')return null;
 return {season:p.season,region:p.region,kind:p.kind,entrants:copy(p.entrants),rounds:copy(c.rounds),winner:c.rounds.at(-1)[0].winner};
}
function backgroundCup(s,r,kind,entrants){
 const p=backgroundCupStart(s,r,kind,entrants);
 for(const day of p.days)backgroundCupStep(s,p,day);
 return backgroundCupRecord(p);
}
// Candidate checkpoint API: the caller supplies the settled sporting day, not
// a wall-clock timestamp. No write to the career and no fabricated results.
// This API is intentionally not exposed to game commands or existing save slots.
function openContinentalCheckpoint(s,r,kind){
 if(s.inauguralWorldVersion!==1||!continentalActive(s)||!regions.includes(r)||!(r==='EU'?['elite','federation','horizon']:['regional']).includes(kind))throw Error('continentalCheckpoint');
 const pool=continentalPool(s,r,kind);
 if(pool.length<2||pool.some(b=>b.id===USER))throw Error('continentalCheckpointOwnership');
 return backgroundCupStart(s,r,kind,pool.map(b=>continentalEntry(s,b)),true);
}
function validateContinentalCheckpoint(s,p){
 if(!p||p.version!==1||p.interleaved!==true||p.season!==seasonNumber(s)||!regions.includes(p.region)||!(p.region==='EU'?['elite','federation','horizon']:['regional']).includes(p.kind)||!Number.isSafeInteger(p.throughDay)||p.throughDay<(p.season-1)*B.SEASON_DAYS||p.throughDay>p.season*B.SEASON_DAYS||!p.availability||!p.deferred||Array.isArray(p.availability)||Array.isArray(p.deferred))throw Error('continentalCheckpoint');
 const pool=continentalPool(s,p.region,p.kind,p.season),ordered=continentalOrder(s,p.region,p.kind,p.season,pool);
 if(pool.length<2||pool.some(b=>b.id===USER)||!Array.isArray(p.entrants)||p.entrants.length!==ordered.length)bad();
 const c=p.cup,days=B.interleavedSeasonPlan(p.season,s.schedule.length,B.worldEdition(s,p.season))[p.kind].slice(0,B.knockoutRounds(ordered.length));
 if(!Array.isArray(p.days)||JSON.stringify(days)!==JSON.stringify(p.days)||!c||c.kind!==p.kind||c.season!==p.season||c.match!==null||!Number.isSafeInteger(c.rng)||c.rng<1||c.rng>4294967295||!Array.isArray(c.teams)||c.teams.length!==ordered.length||!Array.isArray(c.rounds)||c.rounds.length!==days.filter(d=>d<=p.throughDay).length||c.status!==(c.rounds.length===days.length?'complete':'ready'))bad();
 const ids=new Set();
 for(const [i,t] of c.teams.entries()){
  const b=ordered[i],e=p.entrants[i],country=Catalog.forCareer(s).find(x=>x.code===b.country),base=country.divisions.flatMap(d=>d.clubs).find(x=>x.id===b.id);
  if(!base||!e||e.id!==b.id||e.country!==b.country||e.name!==b.name||e.rank!==b.rank||e.qualification!==continentalQualification(s,b,p.season)||e.rating!==base.rating||!Number.isInteger(e.ability)||e.ability<15||e.ability>95||JSON.stringify(entryMeta(t))!==JSON.stringify(e)||!Array.isArray(t.players)||t.players.length!==clubSizeAt(s,t,p.season))bad();
  for(const player of t.players){
   if(!player||typeof player.id!=='string'||ids.has(player.id)||!marketRecord(playerRecord(player))||attributes.some(k=>!Number.isInteger(player[k])||player[k]<15||player[k]>95)||!Number.isFinite(player.energy)||player.energy<0||player.energy>100||player.apps>c.rounds.length)bad();
   ids.add(player.id);
  }
  const matches=c.rounds.flat().filter(f=>f.home===t.id||f.away===t.id);
  if(t.players.reduce((n,x)=>n+x.minutes,0)!==matches.reduce((n,f)=>n+(f.minutes?.[f.home===t.id?0:1]??990),0)||t.players.reduce((n,x)=>n+x.goals,0)!==matches.reduce((n,f)=>n+(f.home===t.id?f.h:f.a),0))bad();
 }
 const survivors=validateBracket(p.entrants,c.rounds,p.kind);
 if(c.rounds.length===days.length&&survivors.length!==1)bad();
 M.checkPlan(c.plan);
}
function advanceContinentalCheckpoint(s,input,throughDay){
 validateContinentalCheckpoint(s,input);
 if(!Number.isSafeInteger(throughDay)||throughDay<input.throughDay||throughDay>input.season*B.SEASON_DAYS)throw Error('continentalCheckpointDay');
 const p=copy(input),from=p.cup.rounds.length;
 for(let i=from;i<p.days.length&&p.days[i]<=throughDay;i++)backgroundCupStep(s,p,p.days[i]);
 p.throughDay=throughDay;
 validateContinentalCheckpoint(s,p);
 return {checkpoint:p,rounds:p.cup.rounds.slice(from).map((fixtures,i)=>({round:from+i+1,day:p.days[from+i],fixtures:copy(fixtures)})),record:backgroundCupRecord(p)};
}
// WLIVE-12B.4B3: primary AI brackets share the actual career calendar.
const continentalAIActive=(s,y=seasonNumber(s))=>Number.isSafeInteger(s.continentalAIFromSeason)&&y>=s.continentalAIFromSeason;
function continentalAIFrontier(s){
 const c=s.world?.current,clock=B.clock(s);
 return clock.day-(c?['report','complete'].includes(c.status)?0:1:['report','complete'].includes(s.phase)?0:1);
}
function continentalAISpecs(s){
 const managed=managedContinentalKind(s),year=seasonNumber(s),out=[];
 for(const r of regions)for(const kind of r==='EU'?['elite','federation','horizon']:['regional']){
  if(r===region(s.country)&&kind===managed)continue;
  const pool=continentalPool(s,r,kind,year);
  if(pool.length<2||pool.some(b=>b.id===USER))bad();
  out.push({r,kind,pool,days:continentalDates(s,kind,year,pool.length)});
 }
 return out;
}
function continentalAICompact(p){
 const ids=new Set(p.cup.teams.flatMap(t=>t.players.map(q=>q.id))),filter=o=>Object.fromEntries(Object.entries(o).filter(([id])=>ids.has(id)));
 return {season:p.season,region:p.region,kind:p.kind,rng:p.cup.rng,entrants:copy(p.entrants),rounds:copy(p.cup.rounds),
  stats:p.cup.teams.map(t=>t.players.map(q=>[q.id,q.apps,q.minutes,q.goals,q.energy])),
  availability:filter(p.availability),deferred:filter(p.deferred)};
}
function continentalAIRestore(s,p,days){
 const teams=p.entrants.map((e,i)=>{
  const t=internationalTeam(s,e,Catalog.forCareer(s).find(c=>c.code===e.country)),stats=new Map(p.stats[i].map(q=>[q[0],q]));
  if(stats.size!==t.players.length)bad();
  for(const player of t.players){const row=stats.get(player.id);if(!row)bad();const [,apps,minutes,goals,energy]=row;Object.assign(player,{apps,minutes,goals,energy});}
  return t;
 });
 return {version:1,season:p.season,region:p.region,kind:p.kind,days,entrants:p.entrants,
  cup:{kind:p.kind,season:p.season,rng:p.rng,teams,rounds:copy(p.rounds),status:'ready',match:null,plan:copy(s.tactics),lineup:s.lineup.slice()},
  availability:copy(p.availability),deferred:copy(p.deferred)};
}
function settleContinentalAI(s){
 if(!continentalAIActive(s))return;
 const year=seasonNumber(s),frontier=continentalAIFrontier(s);
 if(frontier<B.cupDate(s,'elite',0,0,year))return;
 if(!nationalWinner(s,year)||!s.world)bad();
 const specs=continentalAISpecs(s),pending=s.world.pendingContinentalAI??=[],records=s.world.continentalRecords??=[];
 const completed=new Set(records.filter(q=>q.season===year).map(q=>q.region+':'+q.kind));
 // Settle all due brackets in chronological window order.
 for(let i=0;i<7;i++)for(const {r,kind,pool,days} of specs){
  if(i>=days.length||days[i]>frontier||completed.has(r+':'+kind))continue;
  const at=pending.findIndex(q=>q.region===r&&q.kind===kind);
  const old=at<0?null:pending[at],played=old?.rounds.length||0;
  if(played>i)continue;
  if(played!==i)bad();
  const p=old?continentalAIRestore(s,old,days):backgroundCupStart(s,r,kind,pool.map(b=>continentalEntry(s,b)));
  backgroundCupStep(s,p,days[i]);
  const record=backgroundCupRecord(p);
  if(record){if(at>=0)pending.splice(at,1);records.push(record);completed.add(r+':'+kind);}
  else{const checkpoint=continentalAICompact(p);if(at>=0)pending[at]=checkpoint;else pending.push(checkpoint);}
 }
 if(!pending.length)delete s.world.pendingContinentalAI;else s.world.pendingContinentalAI=pending;
}
function validateContinentalAI(s){
 const pending=s.world?.pendingContinentalAI;
 if(!continentalAIActive(s)){if(pending!==undefined)bad();return;}
 const year=seasonNumber(s),frontier=continentalAIFrontier(s),records=(s.world?.continentalRecords||[]).filter(q=>q.season===year&&continentalKind(q.kind));
 if(pending!==undefined&&(!Array.isArray(pending)||!pending.length||pending.length>8))bad();
 if(frontier<B.cupDate(s,'elite',0,0,year)){if(pending!==undefined||records.length)bad();return;}
 if(!nationalWinner(s,year))bad();
 const specs=continentalAISpecs(s),seen=new Set(),archiveKeys=new Set(records.map(q=>q.region+':'+q.kind)),allowed=new Set(specs.map(q=>q.r+':'+q.kind));
 if(records.some(q=>!allowed.has(q.region+':'+q.kind)))bad();
 const registered=T.registrationLookup(s);
 for(const p of pending||[]){
  const key=p?.region+':'+p?.kind,spec=specs.find(q=>q.r===p?.region&&q.kind===p?.kind);
  if(!spec||seen.has(key)||archiveKeys.has(key)||p.season!==year||Object.keys(p).length!==9||!Number.isSafeInteger(p.rng)||p.rng<1||p.rng>4294967295)bad();
  seen.add(key);
  const due=spec.days.filter(d=>d<=frontier).length,ordered=continentalOrder(s,p.region,p.kind,year,spec.pool);
  if(!Array.isArray(p.rounds)||p.rounds.length!==due||due<1||due>=spec.days.length||!Array.isArray(p.entrants)||p.entrants.length!==ordered.length||!Array.isArray(p.stats)||p.stats.length!==ordered.length)bad();
  validateBracket(p.entrants,p.rounds,p.kind);
  const ids=new Set();
  for(const [i,t] of p.entrants.entries()){
   const b=ordered[i],country=Catalog.forCareer(s).find(c=>c.code===b.country),base=country.divisions.flatMap(d=>d.clubs).find(x=>x.id===b.id),stats=p.stats[i];
   if(!base||t.id!==b.id||t.name!==b.name||t.country!==b.country||t.rating!==base.rating||t.rank!==b.rank||t.qualification!==continentalQualification(s,b,year)||!Number.isInteger(t.ability)||t.ability<15||t.ability>95||!Array.isArray(stats)||stats.length!==clubSizeAt(s,t,year))bad();
   for(const q of stats){
    if(!Array.isArray(q)||q.length!==5||typeof q[0]!=='string'||ids.has(q[0])||!(registered(t.id,q[0],year))||!q.slice(1,4).every(marketCount)||q[1]>due||!Number.isFinite(q[4])||q[4]<0||q[4]>100)bad();
    ids.add(q[0]);
   }
   const matches=p.rounds.flat().filter(f=>f.home===t.id||f.away===t.id);
   if(stats.reduce((n,q)=>n+q[2],0)!==matches.reduce((n,f)=>n+(f.minutes?.[f.home===t.id?0:1]??990),0)||stats.reduce((n,q)=>n+q[3],0)!==matches.reduce((n,f)=>n+(f.home===t.id?f.h:f.a),0))bad();
  }
  if(!p.availability||Object.getPrototypeOf(p.availability)!==Object.prototype||!p.deferred||Object.getPrototypeOf(p.deferred)!==Object.prototype)bad();
  for(const [id,a] of Object.entries(p.availability))if(!ids.has(id)||!a||!Number.isSafeInteger(a.until)||a.until<0||a.until>spec.days[due-1]+28||![0,1].includes(a.league)||![0,1].includes(a.international)||a.national!==undefined&&![0,1].includes(a.national))bad();
  for(const [id,a] of Object.entries(p.deferred))if(!ids.has(id)||!a||Object.keys(a).length!==3||['league','national','international'].some(k=>!Number.isSafeInteger(a[k])||a[k]<0||a[k]>1000))bad();
 }
 for(const q of specs){
  const key=q.r+':'+q.kind,due=q.days.filter(d=>d<=frontier).length;
  if(archiveKeys.has(key)!==(due===q.days.length)||seen.has(key)!==(due>0&&due<q.days.length))bad();
 }
}
// WLIVE-12B.4C: finish the sporting year using the same clock and engine.
const followOnActive=(s,y=seasonNumber(s))=>Number.isSafeInteger(s.followOnFromSeason)&&y>=s.followOnFromSeason;
function followOnSpec(s,kind){
 const year=seasonNumber(s);
 if(kind==='super'){
  const elite=continentalWinner(s,'EU','elite',year),fed=continentalWinner(s,'EU','federation',year);
  if(!elite||!fed)return null;
  const entries=[entrant(elite,elite.winner),entrant(fed,fed.winner)];
  return {kind,region:'EU',entries,days:continentalDates(s,kind,year,entries.length)};
 }
 const q=globalQualification(s,kind,year);
 if(!q||!globalPrerequisites(s,year))return null;
 return {kind,region:'GLOBAL',entries:q.entries,days:continentalDates(s,kind,year,q.entries.length)};
}
function followOnRecord(s,kind,year=seasonNumber(s)){return kind==='super'?continentalWinner(s,'EU','super',year):globalRecord(s,kind,year);}
function nextFollowOn(s){
 if(!followOnActive(s)||s.phase!=='complete'||s.world?.current&&s.world.current.status!=='complete')return null;
 const year=seasonNumber(s);
 for(const kind of ['super','intercontinental',...(B.worldEdition(s,year)?['club-world']:[])]){
  if(followOnRecord(s,kind,year))continue;
  const spec=followOnSpec(s,kind);if(!spec)return null;
  const round=s.world?.pendingFollowOn?.kind===kind?s.world.pendingFollowOn.rounds.length:0;
  if(round>=spec.days.length)bad();
  return {...spec,round,day:spec.days[round],managed:spec.entries.some(t=>t.id===USER)};
 }
 return null;
}
// One canonical decision for the next progress click. It is read-only and can
// also drive the future Home/Match shortcut without duplicating sporting rules.
// A report can open the gap before the next league fixture. Cup dates
// take priority and the ordinary Next action keeps its original semantics.
function marketTime(s){
 if(s.globalEconomyVersion!==1||!s.marketEvolution||s.world?.current||s.round<1||s.round>=s.schedule.length||
    B.transferWindow(s)===null||nationalBlockDue(s)||
    !(s.phase==='report'||s.phase==='ready'&&s.marketDay!==undefined))return null;
 const day=B.clock(s).day,match=B.leagueDay(s);
 if(match<=day)return null;
 const pending=s.marketEvolution.threads.length;
 const report=s.scoutingAdvanced.assignments.reduce((d,r)=>r.dueDay>day?Math.min(d,r.dueDay):d,match);
 return {day,match,pending,stop:report,days:match-day};
}
function moveMarketTime(before,s,days){
 const v=marketTime(before);
 if(!v||![1,7,'match'].includes(days)||v.pending)throw Error('marketTime');
 const target=Math.min(v.stop,days==='match'?v.match:v.day+days);
 if(target<v.match)s.marketDay=target;
 else delete s.marketDay;
}
function progression(s){
 if(s.marketDay!==undefined)return {kind:'league',day:B.leagueDay(s),action:{type:'next',marketDays:'match'}};
 const c=s.world?.current,day=B.clock(s).day;
 if(c&&c.status!=='complete')return {kind:c.kind||'world',day,action:c.status==='ready'?{type:'cup-kickoff',mode:'full'}:c.status==='report'?{type:'cup-next'}:{type:'cup-advance',mode:'full'}};
 if(s.phase==='ready')return {kind:'league',day,action:{type:fixture(s)?'kickoff':'bye',mode:'full'}};
 if(s.phase==='report')return {kind:'league',day,action:{type:'next'}};
 if(s.phase==='live'||s.phase==='half')return {kind:'league',day,action:{type:s.phase==='half'?'finish':'advance',mode:'full'}};
 const eligible=eligibleCups(s)[0];
 if(eligible)return {kind:eligible,day:B.cupDate(s,eligible,0),action:{type:'cup-open',kind:eligible}};
 const f=nextFollowOn(s);
 if(f){if(f.managed)bad();return {kind:f.kind,day:f.day,round:f.round+1,action:{type:'world-next'}};}
 return {kind:'season',day:seasonNumber(s)*B.SEASON_DAYS+1,action:{type:'season'}};
}
// FLOW-02: simulation pace is a choice over ordinary, validated sporting
// commands. Acknowledging a report does not count as another simulated round.
function simulationStep(s){
 if(s.marketDay!==undefined||s.globalEconomyVersion===1&&s.marketEvolution?.threads.length)return {stop:'manual'};
 if(s?.basicEdition!==1||s.unifiedMatchVersion!==1)return {stop:'legacy'};
 const active=s.world?.current,phase=active?active.status:s.phase;
 if(['live','half'].includes(phase))return {stop:'live'};
 const p=progression(s),a=p.action;
 if(a.type==='season')return {stop:'season'};
 if(a.type==='cup-open'&&a.kind!=='national'&&!continentalActive(s))return {stop:'optional'};
 if(!['kickoff','bye','next','cup-open','cup-kickoff','cup-next','world-next'].includes(a.type))return {stop:'manual'};
 const action={...a};
 if(['kickoff','cup-kickoff'].includes(action.type)){action.mode='full';action.assistantMode='auto';}
 return {action,kind:p.kind,day:p.day,count:['kickoff','bye','cup-kickoff','world-next'].includes(action.type)?1:0};
}
function followOnStart(s,spec){
 if(spec.kind==='super')return backgroundCupStart(s,'EU','super',spec.entries);
 const teams=globalTeams(s,globalOrder(s,spec.kind,seasonNumber(s))),rng=internationalRng(s,'GLOBAL',spec.kind,seasonNumber(s),'global-play');
 return {season:seasonNumber(s),region:'GLOBAL',kind:spec.kind,days:spec.days,entrants:teams.map(entryMeta),
  cup:{kind:spec.kind,season:seasonNumber(s),rng:rng.rng,teams,rounds:[],status:'ready',match:null,plan:copy(s.tactics),lineup:s.lineup.slice()},
  availability:copy(s.basic.availability),deferred:copy(s.registrationBasic.deferred)};
}
function advanceFollowOn(s){
 const spec=nextFollowOn(s);
 if(!spec||spec.managed||eligibleCups(s).length||spec.day<=B.clock(s).day)throw Error('followOnRequired');
 if(s.world?.current)finishWorld(s);
 const old=s.world.pendingFollowOn;
 const p=old?continentalAIRestore(s,old,spec.days):followOnStart(s,spec);
 if(p.kind!==spec.kind||p.cup.rounds.length!==spec.round)bad();
 backgroundCupStep(s,p,spec.day);
 const result=backgroundCupRecord(p);
 if(result){
  delete s.world.pendingFollowOn;
  if(spec.kind==='super')(s.world.continentalRecords??=[]).push(result);
  else{delete result.region;(s.world.globalRecords??=[]).push(result);}
 }else s.world.pendingFollowOn=continentalAICompact(p);
 s.world.followOnDay=spec.day;
}
function validateFollowOn(s){
 const p=s.world?.pendingFollowOn,marker=s.world?.followOnDay;
 if(!followOnActive(s)){if(p!==undefined||marker!==undefined)bad();return;}
 const year=seasonNumber(s),ownRegion=region(s.country),ai=[];
 for(const q of s.world?.continentalRecords||[])if(q.season===year&&q.kind==='super')ai.push(q);
 for(const q of s.world?.globalRecords||[])if(q.season===year)ai.push(q);
 if(s.phase!=='complete'){if(p!==undefined||marker!==undefined||ai.length)bad();return;}
 const expectedDays=ai.map(q=>B.cupDate(s,q.kind,q.rounds.length-1,0,year));
 if(p!==undefined){
  if(!p||Object.keys(p).length!==9||p.season!==year||p.region!=='GLOBAL'||!globalKind(p.kind)||!Number.isSafeInteger(p.rng)||p.rng<1||p.rng>4294967295||s.world?.current)bad();
  const spec=followOnSpec(s,p.kind),ordered=globalOrder(s,p.kind,year);
  if(!spec||spec.entries.some(t=>t.id===USER)||followOnRecord(s,p.kind,year)||!Array.isArray(p.rounds)||p.rounds.length<1||p.rounds.length>=spec.days.length||!Array.isArray(p.entrants)||p.entrants.length!==ordered.length||!Array.isArray(p.stats)||p.stats.length!==ordered.length)bad();
  if(p.kind==='club-world'&&!followOnRecord(s,'intercontinental',year))bad();
  validateBracket(p.entrants,p.rounds,p.kind);
  const ids=new Set(),registered=T.registrationLookup(s);
  for(const [i,t] of p.entrants.entries()){
   const b=ordered[i],stats=p.stats[i];
   if(t.id!==b.id||t.name!==b.name||t.country!==b.country||t.rating!==b.rating||t.rank!==undefined||t.qualification!==undefined||!Number.isInteger(t.ability)||t.ability<15||t.ability>95||!Array.isArray(stats)||stats.length!==clubSizeAt(s,t,year))bad();
   for(const q of stats){
    if(!Array.isArray(q)||q.length!==5||typeof q[0]!=='string'||ids.has(q[0])||!(registered(t.id,q[0],year))||!q.slice(1,4).every(marketCount)||q[1]>p.rounds.length||!Number.isFinite(q[4])||q[4]<0||q[4]>100)bad();
    ids.add(q[0]);
   }
   const matches=p.rounds.flat().filter(f=>f.home===t.id||f.away===t.id);
   if(stats.reduce((n,q)=>n+q[2],0)!==matches.reduce((n,f)=>n+(f.minutes?.[f.home===t.id?0:1]??990),0)||stats.reduce((n,q)=>n+q[3],0)!==matches.reduce((n,f)=>n+(f.home===t.id?f.h:f.a),0))bad();
  }
  if(!p.availability||Object.getPrototypeOf(p.availability)!==Object.prototype||!p.deferred||Object.getPrototypeOf(p.deferred)!==Object.prototype)bad();
  const last=spec.days[p.rounds.length-1];expectedDays.push(last);
  for(const [id,a] of Object.entries(p.availability))if(!ids.has(id)||!a||!Number.isSafeInteger(a.until)||a.until<0||a.until>last+28||![0,1].includes(a.league)||![0,1].includes(a.international)||a.national!==undefined&&![0,1].includes(a.national))bad();
  for(const [id,a] of Object.entries(p.deferred))if(!ids.has(id)||!a||Object.keys(a).length!==3||['league','national','international'].some(k=>!Number.isSafeInteger(a[k])||a[k]<0||a[k]>1000))bad();
 }
 if(marker!==(expectedDays.length?Math.max(...expectedDays):undefined))bad();
 if(marker!==undefined&&(marker>B.clock(s).day||marker>year*B.SEASON_DAYS))bad();
 // Missing prerequisites and missing earlier rounds cannot be hidden behind a later cursor.
 if(!followOnRecord(s,'super',year)&&(p!==undefined||ai.some(q=>q.kind!=='super')))bad();
 if(ai.some(q=>q.kind==='club-world')&&!followOnRecord(s,'intercontinental',year))bad();
 if(p&&nextFollowOn(s)?.kind!==p.kind)bad();
}
function sealContinentalBackground(s){
 const year=seasonNumber(s);if(!continentalActive(s)||!nationalWinner(s,year))return;
 const records=s.world.continentalRecords??=[];const managed=continentalBerths(s,s.country,year)?.entries.find(b=>b.id===USER);
 if(continentalAIActive(s)){if(s.phase!=='complete')return;for(const {r,kind} of continentalAISpecs(s))if(!backgroundRecord(s,r,kind,year))bad();sealEuropeanSuper(s);return;}
 for(const r of regions)for(const kind of r==='EU'?['elite','federation','horizon']:['regional']){
  if(r===region(s.country)&&kind===managed?.kind||backgroundRecord(s,r,kind,year))continue;
  const pool=continentalPool(s,r,kind,year);if(pool.some(b=>b.id===USER)||pool.length<2)bad();records.push(backgroundCup(s,r,kind,pool.map(b=>continentalEntry(s,b))));
 }
 sealEuropeanSuper(s);
}
function sealEuropeanSuper(s){if(followOnActive(s))return;const year=seasonNumber(s);if(!continentalActive(s)||!s.world?.continentalRecords||backgroundRecord(s,'EU','super',year))return;const elite=continentalWinner(s,'EU','elite',year),fed=continentalWinner(s,'EU','federation',year);if(!elite||!fed||[elite.winner,fed.winner].includes(USER))return;const entries=[entrant(elite,elite.winner),entrant(fed,fed.winner)];s.world.continentalRecords.push(backgroundCup(s,'EU','super',entries));}

function runner(q){const f=q.rounds.at(-1)[0];return f.home===q.winner?f.away:f.home;}
function nationalBase(s,id){const c=countryFor(s),t=[...s.teams,...(s.journey?.inactive||[])].find(t=>t.id===id)||c.divisions.flatMap(d=>d.clubs).find(t=>t.id===id);if(!t)bad();return t.players?t:{...t,players:projectedRoster(s,t,c)};}
function nationalDraw(s){const rng=internationalRng(s,s.country,seasonNumber(s),'national','draw'),ds=divisions(s),ids=[USER];for(const d of ds){const pool=shuffled(rng,d.ids.filter(id=>id!==USER));if(pool.length&&ids.length<8)ids.push(pool[0]);}ids.push(...shuffled(rng,ds.flatMap(d=>d.ids).filter(id=>!ids.includes(id))).slice(0,8-ids.length));return {ids:shuffled(rng,ids),rng};}
function nationalBlockDue(s){
 if(!B.nationalBlockActive(s)||s.phase!=='report'||s.world?.current||nationalWinner(s,seasonNumber(s)))return false;
 if(B.nationalInterleaveActive(s))return s.round===B.nationalInterleaveCuts(s.schedule.length)[s.world?.pendingNational?.rounds.length||0];
 return s.round===B.nationalBlockCut(s.schedule.length);
}
function inNationalBlock(s){
 const c=s.world?.current;if(!B.nationalBlockActive(s)||s.phase!=='ready'||c?.kind!=='national')return false;
 const index=c.rounds.length-(['report','complete'].includes(c.status)?1:0);
 return s.round===(B.nationalInterleaveActive(s)?B.nationalInterleaveCuts(s.schedule.length)[index]:B.nationalBlockCut(s.schedule.length));
}
// A suspended bracket retains cup-only counters, not a second senior roster.
function pendingNationalView(s){
 const p=s.world?.pendingNational;if(!p)return null;
 const teams=nationalDraw(s).ids.map((id,i)=>{
  const t=copy(nationalBase(s,id));t.country=s.country;
  const stats=p.stats[i];if(!Array.isArray(stats)||stats.length!==t.players.length)bad();
  for(const player of t.players){const q=stats.find(v=>v.id===player.id);if(!q)bad();Object.assign(player,{apps:q.apps,minutes:q.minutes,goals:q.goals});}
  t.ability=freshStrength(t);return t;
 });
 return {kind:'national',poolVersion:1,season:p.season,rng:p.rng,teams,qualifiers:[],rounds:copy(p.rounds),status:'ready',match:null,lineup:p.lineup.slice(),plan:copy(p.plan)};
}
function copyNationalEnergy(s,c){
 for(const t of c.teams){const base=nationalBase(s,t.id);for(const p of base.players){const q=t.players.find(x=>x.id===p.id);if(q)p.energy=q.energy;}}
}
function suspendNational(s,c){
 copyNationalEnergy(s,c);c.match=null;
 if(c.rounds.length===3){c.status='complete';finishWorld(s);return;}
 s.world.pendingNational={kind:'national',season:c.season,rng:c.rng,rounds:copy(c.rounds),stats:c.teams.map(t=>t.players.map(({id,apps,minutes,goals})=>({id,apps,minutes,goals}))),lineup:c.lineup.slice(),plan:copy(c.plan)};
 s.world.current=null;
}
function enterNationalWindow(s){
 if(!B.nationalInterleaveActive(s)){enterNational(s);return;}
 if(s.world?.pendingNational){const c=pendingNationalView(s);delete s.world.pendingNational;s.world.current=c;}
 else{enterNational(s);for(const t of s.world.current.teams){const base=nationalBase(s,t.id);for(const p of t.players)p.energy=base.players.find(q=>q.id===p.id).energy;}}
 const c=s.world.current;
 if(!cupFixture(s)){cupRound(s,c,null);suspendNational(s,c);}
}
function validatePendingNational(s,p){
 if(!p||Object.keys(p).length!==7||p.kind!=='national'||p.season!==seasonNumber(s)||!Number.isSafeInteger(p.rng)||p.rng<1||p.rng>4294967295||!Array.isArray(p.rounds)||p.rounds.length<1||p.rounds.length>2||!Array.isArray(p.stats)||p.stats.length!==8||!Array.isArray(p.lineup)||!p.plan)bad();
 const c=pendingNationalView(s);validateBracket(c.teams,p.rounds,'national');
 M.checkXI(cupTeam(c,USER).players,c.lineup,c.plan);M.checkPlan(c.plan);
 for(const [i,t] of c.teams.entries()){
  const stats=p.stats[i],ids=new Set(stats.map(q=>q?.id));
  if(ids.size!==stats.length||stats.some(q=>!q||Object.keys(q).length!==4||!marketCount(q.apps)||!marketCount(q.minutes)||!marketCount(q.goals)||q.apps>p.rounds.length))bad();
  const matches=p.rounds.flat().filter(f=>[f.home,f.away].includes(t.id));
  if(stats.reduce((n,q)=>n+q.minutes,0)!==matches.reduce((n,f)=>n+(f.minutes?.[f.home===t.id?0:1]??990),0)||stats.reduce((n,q)=>n+q.goals,0)!==matches.reduce((n,f)=>n+(f.home===t.id?f.h:f.a),0))bad();
 }
}
function validateNationalBlock(s){
 const pending=s.world?.pendingNational;
 if(B.nationalInterleaveActive(s)){
  const cuts=B.nationalInterleaveCuts(s.schedule.length),c=s.world?.current,active=c?.kind==='national',year=seasonNumber(s),archive=(s.world?.history||[]).filter(h=>h.kind==='national'&&h.season===year);
  if(archive.length>1||pending&&(archive.length||active)||active&&(!inNationalBlock(s)||archive.length||c.status==='complete'))bad();
  if(pending)validatePendingNational(s,pending);
  const completed=archive.length?3:active?c.rounds.length:pending?.rounds.length||0;
  const expected=cuts.filter(r=>r<s.round||r===s.round&&s.phase!=='report').length;
  if(completed+(active&&c.status!=='report'?1:0)!==expected)bad();
  return;
 }
 if(pending!==undefined)bad();
 if(!B.nationalBlockActive(s))return;
 const year=seasonNumber(s),cut=B.nationalBlockCut(s.schedule.length),records=(s.world?.history||[]).filter(h=>h.kind==='national'&&h.season===year),active=s.world?.current?.kind==='national';
 if(records.length>1||active&&(!inNationalBlock(s)||records.length||s.world.current.status==='complete'))bad();
 const entered=s.round>cut||s.round===cut&&s.phase!=='report';
 if(entered!==!!(records.length||active))bad();
}
function finishNationalBlock(s){
 const c=s.world.current;
 copyNationalEnergy(s,c);
 finishWorld(s);
}
function enterNational(s){const {ids,rng}=nationalDraw(s),teams=ids.map(id=>{const t=copy(nationalBase(s,id));t.country=s.country;t.ability=freshStrength(t);t.players.forEach(resetPlayer);return t;});finishWorld(s);s.world??={history:[],current:null};s.world.version=2;s.world.current={kind:'national',poolVersion:1,season:seasonNumber(s),rng:rng.rng,teams,qualifiers:[],rounds:[],status:'ready',match:null,lineup:s.lineup.slice(),plan:copy(s.tactics)};}
function enterWorld(s,requested,interleaved=false){const eligible=interleaved?[continentalBerths(s,s.country,seasonNumber(s))?.entries.find(b=>b.id===USER)?.kind].filter(Boolean):eligibleCups(s),kind=requested??eligible[0];if(!eligible.includes(kind))throw Error('qualification');if(kind==='national'){enterNational(s);return;}if(globalKind(kind)){enterGlobal(s,kind);return;}const prior=completedThisSeason(s).filter(r=>!domesticKind(r.kind));const rng=internationalRng(s,s.country,seasonNumber(s),kind,'draw');const r=region(s.country),domestic=copy(user(s));domestic.country=s.country;if(domesticActive(s)){const berth=(continentalActive(s)?continentalBerths(s)?.entries||[]:domesticBerths(s)).find(x=>x.id===USER);if(!berth)bad();if(berth.rank!==undefined)domestic.rank=berth.rank;domestic.qualification=berth.source;}else domestic.rank=summary(s).rank;domestic.ability=freshStrength(domestic);domestic.players.forEach(resetPlayer);let qualifiers=[],foreign=[];
 if(kind==='world'){qualifiers=regions.filter(k=>k!==r).map(k=>externalCup(s,k,mainKind(k)));foreign=qualifiers.map(q=>entrant(q,q.winner));foreign.push(...shuffled(rng,qualifiers).slice(0,2).map(q=>entrant(q,runner(q))));}
 else if(kind==='super'){const other=prior[0].kind==='elite'?'federation':'elite';qualifiers=[externalCup(s,'EU',other)];foreign=[entrant(qualifiers[0],qualifiers[0].winner)];}
 else foreign=foreignEntries(s,rng,r,kind,editionCount(s,kind)-1);
 let teams=shuffled(rng,[domestic,...foreign.map(t=>internationalTeam(s,t,Catalog.forCareer(s).find(c=>c.code===t.country)))]);if(B.seededCalendar(s)&&continentalKind(kind)){const byId=new Map(teams.map(t=>[t.id,t]));teams=continentalOrder(s,r,kind,seasonNumber(s),continentalPool(s,r,kind)).map(t=>byId.get(t.id));}
 finishWorld(s);s.world??={history:[],current:null};s.world.version=2;s.world.current={kind,poolVersion:1,season:seasonNumber(s),rng:rng.rng,teams,qualifiers,rounds:[],status:'ready',match:null,lineup:s.lineup.slice(),plan:copy(s.tactics)};
 // A bye is an advancement, not a match. Play the other preliminary fixtures
 // on their scheduled day; the manager starts at the next actual fixture.
 if(!interleaved&&continentalActive(s)&&continentalKind(kind)&&!cupFixture(s)){const c=s.world.current;cupRound(s,c,null);c.status='ready';}
}
// WLIVE-12B.4B2: executable late-season managed continental windows.
// Registration has closed; restore cup-only counters onto the current senior roster.
function managedContinentalKind(s){return continentalBerths(s,s.country,seasonNumber(s))?.entries.find(b=>b.id===USER)?.kind||null;}
function inContinentalWindow(s){
 const c=s.world?.current;
 if(!B.continentalInterleaveActive(s)||!c||s.phase!=='ready'||!continentalKind(c.kind)||c.kind!==managedContinentalKind(s)||!nationalWinner(s,seasonNumber(s)))return false;
 const i=c.rounds.length-(['report','complete'].includes(c.status)?1:0),day=B.cupDate(s,c.kind,i);
 return s.round>0&&B.leagueDay(s,s.round-1)<day&&day<B.leagueDay(s,s.round);
}
function sharedContinentalEnergy(s,c,toCup){
 for(const t of c.teams)if(t.country===s.country){const base=nationalBase(s,t.id);for(const p of t.players){const q=base.players.find(x=>x.id===p.id);if(!q)bad();if(toCup)p.energy=q.energy;else q.energy=p.energy;}}
}
function pendingContinentalView(s){
 const p=s.world?.pendingContinental;if(!p)return null;
 const r=region(s.country),pool=continentalPool(s,r,p.kind,p.season),ordered=continentalOrder(s,r,p.kind,p.season,pool);
 const teams=ordered.map((b,i)=>{
  const t=internationalTeam(s,continentalEntry(s,b),Catalog.forCareer(s).find(c=>c.code===b.country)),stats=p.stats[i];
  if(!Array.isArray(stats)||stats.length!==t.players.length)bad();
  for(const player of t.players){const q=stats.find(v=>v.id===player.id);if(!q)bad();Object.assign(player,{apps:q.apps,minutes:q.minutes,goals:q.goals});if(t.country!==s.country)player.energy=q.energy;}
  t.ability=freshStrength(t);return t;
 });
 const c={kind:p.kind,poolVersion:1,season:p.season,rng:p.rng,teams,qualifiers:[],rounds:copy(p.rounds),status:'ready',match:null,lineup:p.lineup.slice(),plan:copy(p.plan)};
 sharedContinentalEnergy(s,c,true);return c;
}
function suspendContinental(s,c){
 sharedContinentalEnergy(s,c,false);c.match=null;
 if(c.rounds.length===B.cupRounds(c.kind,c.teams.length)){c.status='complete';finishWorld(s);return;}
 s.world.pendingContinental={kind:c.kind,season:c.season,rng:c.rng,rounds:copy(c.rounds),stats:c.teams.map(t=>t.players.map(p=>({id:p.id,apps:p.apps,minutes:p.minutes,goals:p.goals,...(t.country===s.country?{}:{energy:p.energy})}))),lineup:c.lineup.slice(),plan:copy(c.plan)};
 s.world.current=null;
}
function enterContinentalWindows(s){
 if(!B.continentalInterleaveActive(s)||s.phase!=='ready'||s.world?.current||!nationalWinner(s,seasonNumber(s)))return;
 const kind=managedContinentalKind(s);if(!kind||completedThisSeason(s).some(h=>h.kind===kind))return;
 const n=editionCount(s,kind);
 while(!s.world.current&&!completedThisSeason(s).some(h=>h.kind===kind)){
  const i=s.world.pendingContinental?.rounds.length||0;
  if(i>=B.cupRounds(kind,n)||B.cupDate(s,kind,i)>=B.leagueDay(s,s.round))return;
  if(s.round<1||B.cupDate(s,kind,i)<=B.leagueDay(s,s.round-1))bad();
  if(s.world.pendingContinental){const c=pendingContinentalView(s);delete s.world.pendingContinental;s.world.current=c;}
  else{enterWorld(s,kind,true);sharedContinentalEnergy(s,s.world.current,true);}
  const c=s.world.current,day=B.cupDay(s,c);B.serviceDeferred(s,day,'international');
  if(cupFixture(s)){c.lineup=recommended(s,cupTeam(c,USER),c.plan,c.lineup,day,'international',true);return;}
  cupRound(s,c,null);suspendContinental(s,c);
 }
}
function validateManagedContinental(s){
 const p=s.world?.pendingContinental;
 if(!B.continentalInterleaveActive(s)){if(p!==undefined)bad();return;}
 const year=seasonNumber(s),kind=managedContinentalKind(s),c=s.world?.current,active=continentalKind(c?.kind),archive=(s.world?.history||[]).filter(h=>h.season===year&&continentalKind(h.kind));
 if(!kind){if(p!==undefined||active||archive.length)bad();return;}
 const total=B.cupRounds(kind,editionCount(s,kind)),day=B.clock(s).day;
 if(archive.length>1||archive.some(h=>h.kind!==kind)||active&&(!inContinentalWindow(s)||archive.length||c.status==='complete')||p&&(active||archive.length||p.kind!==kind||p.season!==year||Object.keys(p).length!==7||!Number.isSafeInteger(p.rng)||p.rng<1||p.rng>4294967295||!Array.isArray(p.rounds)||p.rounds.length<1||p.rounds.length>=total||!Array.isArray(p.stats)||p.stats.length!==editionCount(s,kind)||!Array.isArray(p.lineup)||!p.plan))bad();
 if(p){
  const v=pendingContinentalView(s);validateBracket(v.teams,v.rounds,kind);M.checkPlan(v.plan);M.checkXI(cupTeam(v,USER).players,v.lineup,v.plan);
  for(const [i,t] of v.teams.entries()){
   const stats=p.stats[i],ids=new Set(stats.map(q=>q?.id)),foreign=t.country!==s.country;
   if(ids.size!==stats.length||stats.some(q=>!q||Object.keys(q).length!==(foreign?5:4)||!marketCount(q.apps)||!marketCount(q.minutes)||!marketCount(q.goals)||q.apps>p.rounds.length||foreign&&(!Number.isFinite(q.energy)||q.energy<0||q.energy>100)))bad();
   const matches=p.rounds.flat().filter(f=>f.home===t.id||f.away===t.id);
   if(stats.reduce((n,q)=>n+q.minutes,0)!==matches.reduce((n,f)=>n+(f.minutes?.[f.home===t.id?0:1]??990),0)||stats.reduce((n,q)=>n+q.goals,0)!==matches.reduce((n,f)=>n+(f.home===t.id?f.h:f.a),0))bad();
  }
 }
 const settled=archive.length?total:active?c.rounds.length:p?.rounds.length||0;
 const expected=Array.from({length:total},(_,i)=>B.cupDate(s,kind,i)).filter(d=>d<day||active&&c.status==='report'&&d===day).length;
 if(settled!==expected)bad();
}
function openDomesticSuper(s){
 const ids=superParticipants(s);if(!ids)return;
 const teams=ids.map(id=>{const t=copy(nationalBase(s,id));t.country=s.country;t.ability=freshStrength(t);t.players.forEach(resetPlayer);return t;});
 const rng=internationalRng(s,s.country,seasonNumber(s),'national-super');
 const c={kind:'national-super',poolVersion:1,season:seasonNumber(s),rng:rng.rng,teams,qualifiers:[],rounds:[],status:'ready',match:null,lineup:s.lineup.slice(),plan:copy(s.tactics)};
 s.world.current=c;B.serviceDeferred(s,B.cupDay(s,c),'national');
 if(ids.includes(USER)){c.lineup=recommended(s,cupTeam(c,USER),c.plan,s.lineup,B.cupDay(s,c),'national',true);}else{cupRound(s,c,null);closeDomesticSuper(s);}
}
function closeDomesticSuper(s){const c=s.world.current;for(const t of c.teams){const base=nationalBase(s,t.id);for(const p of base.players){const q=t.players.find(x=>x.id===p.id);if(q)p.energy=q.energy;}}finishWorld(s);}
function cupSetup(s,c,f,version=matchBalance(s),calibration=1,spatial=s.matchEvolution===1,assistantMode,scheduledDay){const h=B.matchRoster(s,cupTeam(c,f.home),B.cupCompetition(c)),a=B.matchRoster(s,cupTeam(c,f.away),B.cupCompetition(c)),day=scheduledDay??B.cupDay(s,c);const selection=t=>t.id===USER?{xi:validXI(s,t,c.lineup,c.plan,day,B.cupCompetition(c)),plan:c.plan}:aiSelection(s,t,day,B.cupCompetition(c),version);M.rand(c);let seed=c.rng;seed=Math.imul(seed^(seed>>>16),0x7feb352d);seed=Math.imul(seed^(seed>>>15),0x846ca68b);seed=(seed^(seed>>>16))>>>0;const hs=selection(h),as=selection(a),hx=hs.xi,ax=as.xi;
 if(h.id===USER)hs.plan=delegatedPlan(s,assistantMode,h,a,hx,hs.plan);
 if(a.id===USER)as.plan=delegatedPlan(s,assistantMode,a,h,ax,as.plan);
 const job=cupRun?.job,managed=job&&c.season===cupRun.year&&[h.id,a.id].includes(job.club);
 if(managed){
  const side=h.id===job.club?hs:as,t=h.id===job.club?h:a;
  const pool=available(s,t,day,B.cupCompetition(c));
  const plan={...M.advancedDefaults,...side.plan};
  if(job.lineup){
   plan.formation=job.lineup.shape;
   side.xi=M.recommend(pool,plan,job.lineup.xi,true);
  }
  const attack=job.plan==='attack',protect=job.plan==='protect';
  side.plan=M.checkPlan({...plan,mentality:attack?'attacking':protect?'defensive':'balanced',press:attack?'high':protect?'low':'balanced',line:attack?'high':protect?'low':'mid',build:attack?'direct':protect?'short':'mixed'});
 }
 return M.create(Q.matchTeam(s,h,hs.xi,spatial&&!!s.squad?.trainingEvolution,day),Q.matchTeam(s,a,as.xi,spatial&&!!s.squad?.trainingEvolution,day),hs.xi,as.xi,hs.plan,as.plan,seed||1,restrictions(s,h,a,day,B.cupCompetition(c)),version,managed?managedEngine(s,job.club,'neutral'):matchEngine(s,calibration,spatial,assistantMode,'neutral',h.id===USER||a.id===USER)); }
// Five penalties each, then paired sudden death. Kept separate from 90-minute score.
function penalties(rng,m){let h=0,a=0,kicks=0;const spatial=m?.spatialVersion===1,lists=spatial?Object.fromEntries(['home','away'].map(k=>[k,M.on(m[k]).slice().sort((x,y)=>y.finish-x.finish||x.id.localeCompare(y.id))])):null;const chance=(k,i)=>{if(!spatial)return .75;const p=lists[k][i%lists[k].length],opp=lists[k==='home'?'away':'home'],gk=m.flexKeeperVersion===1?M.matchKeeper(m[k==='home'?'away':'home']):opp.find(x=>x.role==='GK')||opp[0];return M.clamp(.74+(p.finish-gk.save)/250+(p.energy-70)/700,.48,.91);};do{h+=M.rand(rng)<chance('home',kicks)?1:0;a+=M.rand(rng)<chance('away',kicks)?1:0;kicks++;if(kicks>100)throw Error('shootout');}while(kicks<5||h===a);return {h,a,kicks};}
function cupResult(s,c,m,scheduledDay){const minutes=['home','away'].map(k=>m[k].players.reduce((n,p)=>n+p.minutes-cupTeam(c,m[k].id).players.find(q=>q.id===p.id).minutes,0));B.settle(s,m,scheduledDay??B.cupDay(s,c),B.cupCompetition(c));const [h,a]=M.score(m);const group=c.kind==='club-world'&&c.rounds.length<3,pen=h===a&&!group?penalties(c,m):null;const winner=group&&h===a?null:(pen?pen.h>pen.a:h>a)?m.home.id:m.away.id;const row={home:m.home.id,away:m.away.id,h,a,pen,winner,...(m.basic?{minutes}: {})};
 for(const k of ['home','away']){const side=m[k],t=cupTeam(c,side.id);Q.settleAI(s,t,side,scheduledDay??B.cupDay(s,c));for(const p of t.players){const mp=side.players.find(x=>x.id===p.id);if(s.registrationBasic&&!mp)continue;if(mp.minutes>p.minutes){p.apps++;p.minutes=mp.minutes;p.goals+=m.events.filter(e=>e.side===k&&e.type==='shot'&&e.outcome==='goal'&&e.player===p.id).length;}p.energy=Math.min(100,Number((mp.energy+17).toFixed(2)));}}
 return row;}
function cupRound(s,c,m,scheduledDay){if(s.basicEdition&&!m)B.serviceDeferred(s,scheduledDay??B.cupDay(s,c),B.cupCompetition(c));const rows=[];for(const f of cupFixtures(c)){let game=m&&m.home.id===f.home&&m.away.id===f.away?m:null;if(!game){const start=cupSetup(s,c,f,m?m.balanceVersion:matchBalance(s),m?m.calibration??0:1,m?m.spatialVersion===1:s.matchEvolution===1,undefined,scheduledDay);game=managedCupGame(c.kind,c.season,c.rounds.length,start,()=>M.playHalf(M.playHalf(start)),c.rounds.length+1===B.cupRounds(c.kind,c.teams.length));}const row=cupResult(s,c,game,scheduledDay);const final=c.rounds.length+1===B.cupRounds(c.kind,c.teams.length);
 if(s.coaching?.current?.club===USER&&[row.home,row.away].includes(USER)){
  const career=s.coaching;
  career.founderGames??=founderGames(s).filter(r=>r.year<(career.history.find(j=>j.club!==USER)?.season??career.leftSeason??0));
  career.founderGames.push({club:USER,year:c.season,kind:c.kind??'world',...row,final});
 }
 cupLog(c.kind,c.season,row,game,final);if(game===m&&cupRun&&[row.home,row.away].includes(cupRun.job.club))c.managerClub=cupRun.job.club;rows.push(row);}c.rounds.push(rows);c.match=m;c.status=m?'report':'complete';}
function cupCommand(s,a){const c=s.world?.current;if(a.type==='cup-open'){enterWorld(s,a.kind);return;}if(!c||s.phase!=='complete'&&!(c.kind==='national-super'&&s.phase==='ready'&&s.round===0)&&!inNationalBlock(s)&&!inContinentalWindow(s))throw Error('command');if(a.type==='cup-lineup'&&c.status==='ready')c.lineup=validXI(s,cupTeam(c,USER),a.xi,c.plan,B.cupDay(s,c),B.cupCompetition(c));else if(a.type==='cup-recommend'&&c.status==='ready')c.lineup=recommended(s,cupTeam(c,USER),c.plan,[], B.cupDay(s,c),B.cupCompetition(c));else if(a.type==='cup-formation'&&c.status==='ready'){const f=a.formation;if(!Object.hasOwn(M.formations,f))throw Error('formation');c.plan=M.checkPlan({...c.plan,formation:f});c.lineup=recommended(s,cupTeam(c,USER),c.plan,c.lineup,B.cupDay(s,c),B.cupCompetition(c));s.tacticalVersion=1;}else if(a.type==='cup-plan'&&c.status==='ready'){c.plan=selectedPlan(s,c.plan,a.plan);}else if(a.type==='cup-kickoff'&&c.status==='ready'){const f=cupFixture(s);if(!f)bad();const start=cupSetup(s,c,f,matchBalance(s),1,s.matchEvolution===1,chooseAssistant(s,a)),m=managedCupGame(c.kind,c.season,c.rounds.length,start,()=>M.advance(start,a.mode??'step'),c.rounds.length+1===B.cupRounds(c.kind,c.teams.length));if(M.minute(m)===90)cupRound(s,c,m);else{c.match=m;c.status='live';}}else if(a.type==='cup-advance'&&c.status==='live'){const side=c.match.home.id===USER?'home':'away';const m=M.advance(coachMatch(c.match,side,a),a.mode??'step');if(m.spatialVersion===1&&M.shapeOf(m[side].plan)!=='4-3-3')s.tacticalVersion=1;if(M.minute(m)===90)cupRound(s,c,m);else c.match=m;}else if(a.type==='cup-next'&&c.status==='report'){if(c.kind==='national'&&B.nationalInterleaveActive(s)&&inNationalBlock(s)){suspendNational(s,c);return;}if(inContinentalWindow(s)){suspendContinental(s,c);return;}c.match=null;if(c.rounds.length===B.cupRounds(c.kind,c.teams.length)){c.status='complete';if(c.kind==='national-super')closeDomesticSuper(s);}else if(cupFixtures(c).some(f=>[f.home,f.away].includes(USER))){c.status='ready';}else{while(c.rounds.length<B.cupRounds(c.kind,c.teams.length))cupRound(s,c,null);c.status='complete';}if(c.kind==='national'&&c.status==='complete'&&inNationalBlock(s))finishNationalBlock(s);}else throw Error('command');}
function cupRecord(c){const own=c.rounds.flat().filter(r=>r.home===USER||r.away===USER);return {...(c.kind?{kind:c.kind,qualifiers:copy(c.qualifiers)}:{}),...(c.poolVersion===1?{poolVersion:1}:{}),season:c.season,entrants:c.teams.map(t=>c.poolVersion===1?{...entryMeta(t),squadIds:t.players.map(p=>p.id)}:entryMeta(t)),rounds:copy(c.rounds),winner:c.rounds.at(-1)[0].winner,played:own.length,players:c.teams.find(t=>t.id===USER)?.players.map(playerRecord)||[]};}
function finishWorld(s){if(!s.world?.current)return;const c=s.world.current;if(c.status!=='complete')throw Error('cupActive');s.world.history.push(cupRecord(c));s.world.current=null;}
// Known competition history only: do not claim results for unplayed/unrecorded seasons.
function clubHistory(s,id){const records=s.world?.history||[],cur=s.world?.current,meetings=[];let appearances=0,titles=0,previous=null;
 for(const h of [...records,...(cur?[{...cur,entrants:cur.teams,winner:cur.status==='complete'?cur.rounds.at(-1)[0].winner:null}]:[])]){if(h.entrants.some(t=>t.id===id)){appearances++;if(h.winner===id)titles++;}for(const f of h.rounds.flat())if([f.home,f.away].includes(USER)&&[f.home,f.away].includes(id))meetings.push({season:h.season,kind:h.kind||'world',gf:f.home===USER?f.h:f.a,ga:f.home===USER?f.a:f.h,outcome:f.winner===null?'D':f.winner===USER?'W':'L',pen:!!f.pen});if(h!==cur&&h.season<seasonNumber(s)){const t=h.entrants.find(t=>t.id===id);if(t?.squadIds)previous={season:h.season,ids:t.squadIds};}}
 const current=cur?.teams.find(t=>t.id===id),retained=previous&&current?current.players.filter(p=>previous.ids.includes(p.id)).length:null;return {appearances,titles,meetings,last:meetings.at(-1)||null,retained,previousSeason:previous?.season??null};}
function validateModernEntries(s,teams,kind,qualifiers,firstKind,season,active,registeredFor,foreignClubs){
 if(globalKind(kind)){const ids=globalOrder(s,kind,season.season);if(!ids||!Array.isArray(qualifiers)||qualifiers.length||!Array.isArray(teams)||teams.length!==ids.length||!teams.some(t=>t.id===USER))bad();for(const [i,t] of teams.entries()){const b=ids[i];if(t.id!==b.id||t.name!==b.name||t.rating!==b.rating||t.country!==b.country||t.rank!==undefined||t.qualification!==undefined||!Number.isInteger(t.ability)||t.ability<15||t.ability>95)bad();if(t.squadIds!==undefined&&(!Array.isArray(t.squadIds)||t.squadIds.length!==(t.id===USER?T.sizeAt(s,season.season):clubSizeAt(s,t,season.season))||new Set(t.squadIds).size!==t.squadIds.length||t.squadIds.some(id=>!(registeredFor(t.id,id,season.season)))))bad();}return;}
 const ownRegion=region(s.country),governedEdition=continentalActive(s,season.season),n=editionCount(s,kind,season.season,ownRegion);if(kind==='national-super'){const ids=superParticipants(s,season.season);if(!ids||!Array.isArray(qualifiers)||qualifiers.length||!Array.isArray(teams)||teams.length!==2||teams.some((t,i)=>t.id!==ids[i]))bad();for(const t of teams){const base=t.id===USER?user(s):countryFor(s).divisions.flatMap(d=>d.clubs).find(x=>x.id===t.id);if(!base||t.country!==s.country||t.name!==base.name||t.rating!==base.rating||t.rank!==undefined||t.qualification!==undefined||!Number.isInteger(t.ability)||t.ability<15||t.ability>95)bad();if(t.squadIds!==undefined&&(!Array.isArray(t.squadIds)||t.squadIds.length!==(t.id===USER?T.sizeAt(s,season.season,true):clubSizeAt(s,t,season.season,true))||new Set(t.squadIds).size!==t.squadIds.length||t.squadIds.some(id=>!registeredFor(t.id,id,season.season,true))))bad();}return;}if(kind==='national'){const c=countryFor(s),source=new Map(c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,t])));source.set(USER,user(s));if(!D.enabled(s,season.season)||!Array.isArray(qualifiers)||qualifiers.length||!Array.isArray(teams)||teams.length!==8||new Set(teams.map(t=>t.id)).size!==8||!teams.some(t=>t.id===USER))bad();for(const t of teams){const base=source.get(t.id);if(!base||t.country!==s.country||t.name!==base.name||t.rating!==base.rating||t.rank!==undefined||!Number.isInteger(t.ability)||t.ability<15||t.ability>95)bad();if(t.squadIds!==undefined&&(!Array.isArray(t.squadIds)||t.squadIds.length!==(t.id===USER?T.sizeAt(s,season.season):clubSizeAt(s,t,season.season))||new Set(t.squadIds).size!==t.squadIds.length||t.squadIds.some(id=>typeof id!=='string'||!registeredFor(t.id,id,season.season))))bad();}if(active&&teams.some((t,i)=>t.id!==nationalDraw(s).ids[i]))bad();return;}if(!kinds.includes(kind)||!Array.isArray(qualifiers)||!Array.isArray(teams)||teams.length!==n||new Set(teams.map(t=>t.id)).size!==n)bad();
 const verify=(entries,comp,expectedRegion,allowUser,expectedN)=>{if(!Array.isArray(entries)||entries.length!==expectedN||new Set(entries.map(t=>t.id)).size!==expectedN)bad();const slots=new Set(),counts=new Map(),poolCache=new Map();for(const t of entries){const c=Catalog.forCareer(s).find(x=>x.code===t.country),governed=t.country===s.country&&domesticActive(s,season.season),foreignCup=governedEdition&&worldCupBerthsActive(s,season.season)&&t.country!==s.country&&t.qualification==='nationalCup';if(!c||!governed&&!foreignCup&&!Number.isInteger(t.rank)||!Number.isInteger(t.ability)||t.ability<15||t.ability>95||typeof t.name!=='string'||!t.name||!Number.isFinite(t.rating))bad();const r=region(t.country);if(expectedRegion&&r!==expectedRegion)bad();const k=comp==='world'?mainKind(r):comp;const count=(counts.get(t.country)||0)+1;counts.set(t.country,count);const slotKey=t.country+':'+(t.rank??t.id);if(count>2||slots.has(slotKey))bad();slots.add(slotKey);
 // A legacy continental winner may enter a new-format follow-on cup under the original rank policy.
 if(governedEdition){if(!poolCache.has(t.country))poolCache.set(t.country,continentalBerths(s,t.country,season.season)?.entries||[]);const berth=poolCache.get(t.country).find(b=>b.id===t.id&&b.kind===k);if(!berth||berth.rank!==t.rank||continentalQualification(s,berth,season.season)!==t.qualification)bad();}else if(governed){const berth=domesticBerths(s,season.season)?.find(x=>x.id===t.id&&x.kind===k);if(!berth||berth.rank!==t.rank||berth.source!==t.qualification)bad();}else if(t.qualification!==undefined||!rankFits(s,t.country,k,t.rank)&&!(t.id===USER&&['world','super'].includes(kind)&&rankFits(s,t.country,k,t.rank,false)))bad();
 if(t.id===USER){if(!allowUser||t.country!==s.country||!governed&&t.rank!==season.rank)bad();}else{const source=t.country===s.country||foreignCup?c.divisions.flatMap(d=>d.clubs):foreignClubs(c,1,governedEdition?season.season-1:season.season);if(!source.some(x=>x.id===t.id&&x.name===t.name&&x.rating===t.rating))bad();if(active&&t.country===s.country&&!governed&&table(s)[t.rank-1]?.id!==t.id)bad();if(!governedEdition&&!active&&D.enabled(s,season.season)&&t.country!==s.country){const archived=D.archivedTable(s,t.country,season.season);if(archived&&archived[t.rank-1]?.id!==t.id)bad();}}
 if(t.squadIds!==undefined&&(!Array.isArray(t.squadIds)||t.squadIds.length!==(t.id===USER?T.sizeAt(s,season.season):clubSizeAt(s,t,season.season))||new Set(t.squadIds).size!==t.squadIds.length||t.squadIds.some(id=>typeof id!=='string'||!(registeredFor(t.id,id,season.season)))))bad();}
 };
 // Super Cup pairs clubs from different tiers; their ranks are checked against their own competitions.
 if(kind==='super'){if(qualifiers.length!==1||!['elite','federation'].includes(firstKind))bad();const other=firstKind==='elite'?'federation':'elite';verify(teams.filter(t=>t.id===USER),firstKind,'EU',true,1);verify(teams.filter(t=>t.id!==USER),other,'EU',false,1);}else verify(teams,kind,kind==='world'?null:ownRegion,true,n);
 if(!teams.some(t=>t.id===USER))bad();if(kind!=='world'&&kind!=='super'){if(qualifiers.length)bad();if(governedEdition){const rng=internationalRng(s,s.country,season.season,kind,'draw'),pool=continentalPool(s,ownRegion,kind,season.season).filter(b=>b.id!==USER),ids=B.seededCalendar(s,season.season)?continentalOrder(s,ownRegion,kind,season.season,continentalPool(s,ownRegion,kind,season.season)).map(b=>b.id):shuffled(rng,[USER,...shuffled(rng,pool).map(b=>b.id)]);if(teams.some((t,i)=>t.id!==ids[i]))bad();}return;}
 const expected=kind==='world'?regions.filter(k=>k!==ownRegion):['EU'];if(qualifiers.length!==expected.length||new Set(qualifiers.map(q=>q.region)).size!==expected.length)bad();
 for(const q of qualifiers){if(!expected.includes(q.region)||q.kind!==(kind==='world'?mainKind(q.region):firstKind==='elite'?'federation':'elite'))bad();if(governedEdition&&JSON.stringify(q)!==JSON.stringify(backgroundRecord(s,q.region,q.kind,season.season)))bad();verify(q.entrants,q.kind,q.region,false,editionCount(s,q.kind,season.season,q.region));const ids=validateBracket(q.entrants,q.rounds);if(ids.length!==1||ids[0]!==q.winner)bad();}
 const foreign=teams.filter(t=>t.id!==USER),same=(a,b)=>a&&b&&['id','country','name','rating','rank','ability','qualification'].every(k=>a[k]===b[k]);if(qualifiers.some(q=>!foreign.some(t=>same(t,entrant(q,q.winner)))))bad();if(foreign.some(t=>!qualifiers.some(q=>same(t,entrant(q,q.winner))||kind==='world'&&same(t,entrant(q,runner(q))))))bad();if(kind==='world'&&new Set(teams.map(t=>region(t.country))).size!==6)bad();
}
function validateEntrants(s,teams,country,kind,qualifiers=[],firstKind){const r=region(country),n=countFor(kind||'world');if(!Array.isArray(teams)||teams.length!==n||new Set(teams.map(t=>t.id)).size!==n||new Set(teams.map(t=>t.country)).size!==n)bad();for(const t of teams){const c=Catalog.forCareer(s).find(x=>x.code===t.country);if(!c||typeof t.name!=='string'||!t.name||!Number.isFinite(t.rating)||t.id===USER&&t.country!==country||t.id!==USER&&(t.country===country||!c.divisions[0].clubs.some(x=>x.id===t.id&&x.name===t.name&&x.rating===t.rating)))bad();}if(!teams.some(t=>t.id===USER))bad();
 if(!kind){if(new Set(teams.map(t=>region(t.country))).size!==6)bad();return;}
 if(!kinds.includes(kind)||!Array.isArray(qualifiers))bad();
 if(kind!=='world'&&teams.some(t=>region(t.country)!==r))bad();
 if(kind!=='world'&&kind!=='super'){if(qualifiers.length)bad();return;}
 const expected=kind==='world'?regions.filter(k=>k!==r):['EU'];if(qualifiers.length!==expected.length||new Set(qualifiers.map(q=>q.region)).size!==expected.length)bad();
 for(const q of qualifiers){if(!expected.includes(q.region)||q.kind!==(kind==='world'?mainKind(q.region):firstKind==='elite'?'federation':'elite')||!Array.isArray(q.entrants)||q.entrants.length!==countFor(q.kind)||new Set(q.entrants.map(t=>t.id)).size!==q.entrants.length||new Set(q.entrants.map(t=>t.country)).size!==q.entrants.length)bad();for(const t of q.entrants){const c=Catalog.forCareer(s).find(x=>x.code===t.country);if(!c||t.country===country||region(t.country)!==q.region||!c.divisions[0].clubs.some(x=>x.id===t.id&&x.name===t.name&&x.rating===t.rating))bad();}const ids=validateBracket(q.entrants,q.rounds);if(ids.length!==1||ids[0]!==q.winner)bad();}
 const foreign=teams.filter(t=>t.id!==USER),same=(a,b)=>a.id===b.id&&a.country===b.country&&a.name===b.name&&a.rating===b.rating;
 if(qualifiers.some(q=>!foreign.some(t=>same(t,entrant(q,q.winner)))))bad();if(foreign.some(t=>!qualifiers.some(q=>same(t,entrant(q,q.winner))||kind==='world'&&same(t,entrant(q,runner(q))))))bad();
 if(kind==='world'&&new Set(teams.map(t=>region(t.country))).size!==6)bad();
}
function validMinutes(r){return r.minutes===undefined||Array.isArray(r.minutes)&&r.minutes.length===2&&r.minutes.every(n=>Number.isInteger(n)&&n>=630&&n<=990&&n%5===0);}
function validateBracket(teams,rounds,kind){if(!Array.isArray(rounds)||rounds.length>B.cupRounds(kind,teams.length))bad();let ids=teams.map(t=>t.id),played=[];for(const rs of rounds){const fixtures=B.cupFixtures(teams,played,kind);if(!Array.isArray(rs)||rs.length!==fixtures.length)bad();for(let i=0;i<rs.length;i++){const r=rs[i];if(!r||r.home!==fixtures[i].home||r.away!==fixtures[i].away||![r.h,r.a].every(marketCount)||!validMinutes(r))bad();if(kind==='club-world'&&played.length<3&&r.h===r.a){if(r.pen!==null||r.winner!==null)bad();}else if(r.h===r.a){const p=r.pen;if(!p||![p.h,p.a,p.kicks].every(marketCount)||p.kicks<5||p.kicks>100||p.h===p.a||p.h>p.kicks||p.a>p.kicks||p.kicks>5&&Math.abs(p.h-p.a)!==1||r.winner!==(p.h>p.a?r.home:r.away))bad();}else if(r.pen!==null||r.winner!==(r.h>r.a?r.home:r.away))bad();}played.push(rs);ids=B.cupIds(teams,played,kind);}return ids;}
function validateContinentalArchive(s){
 const all=s.world?.continentalRecords,now=seasonNumber(s);if(!continentalActive(s)){if(all!==undefined)bad();return;}
 if(all!==undefined&&!Array.isArray(all))bad();const entries=all||[],seen=new Set(),cache=new Map(),catalog=new Map(Catalog.forCareer(s).flatMap(c=>c.divisions.flatMap(d=>d.clubs.map(t=>[t.id,{...t,country:c.code}]))));
 const pool=(r,kind,y)=>{const key=[r,kind,y].join(':');if(!cache.has(key))cache.set(key,continentalPool(s,r,kind,y));return cache.get(key);};
 let prev=0;for(const q of entries){if(!q||!Number.isSafeInteger(q.season)||q.season< s.continentalGovernanceFromSeason||q.season>now||q.season<prev||!regions.includes(q.region)||!(q.region==='EU'?['elite','federation','horizon','super']:['regional']).includes(q.kind))bad();prev=q.season;
  const key=[q.season,q.region,q.kind].join(':');if(seen.has(key)||!nationalWinner(s,q.season))bad();seen.add(key);
  let eligible;if(q.kind==='super'){const elite=continentalWinner(s,'EU','elite',q.season),fed=continentalWinner(s,'EU','federation',q.season);if(!elite||!fed||[elite.winner,fed.winner].includes(USER))bad();eligible=[entrant(elite,elite.winner),entrant(fed,fed.winner)].map(entryMeta);if(JSON.stringify(q.entrants)!==JSON.stringify(eligible))bad();}
  else{eligible=pool(q.region,q.kind,q.season);if(eligible.some(b=>b.id===USER))bad();if(!Array.isArray(q.entrants)||q.entrants.length!==eligible.length||new Set(q.entrants.map(t=>t.id)).size!==eligible.length)bad();const ids=(B.seededCalendar(s,q.season)?continentalOrder(s,q.region,q.kind,q.season,eligible):shuffled(internationalRng(s,q.region,q.kind,q.season,'continental-governance'),eligible)).map(b=>b.id);if(q.entrants.some((t,i)=>t.id!==ids[i]))bad();const byId=new Map(eligible.map(b=>[b.id,b]));for(const t of q.entrants){const b=byId.get(t.id),base=catalog.get(t.id);if(!b||!base||base.country!==t.country||b.country!==t.country||base.name!==t.name||base.rating!==t.rating||b.rank!==t.rank||continentalQualification(s,b,q.season)!==t.qualification||!Number.isInteger(t.ability)||t.ability<15||t.ability>95)bad();}}
  const ids=validateBracket(q.entrants,q.rounds);if(ids.length!==1||ids[0]!==q.winner||q.rounds.flat().length!==q.entrants.length-1||q.rounds.flat().some(f=>!f.minutes))bad();
 }
 for(let y=s.continentalGovernanceFromSeason;y<=now;y++){const ended=!!nationalWinner(s,y);if(!ended||B.nationalBlockActive(s,y)&&y===now&&s.phase!=='complete')continue;const managed=continentalBerths(s,s.country,y)?.entries.find(b=>b.id===USER);for(const r of regions)for(const k of r==='EU'?['elite','federation','horizon']:['regional']){const expected=!(r===region(s.country)&&k===managed?.kind);if(seen.has([y,r,k].join(':'))!==expected)bad();}if(y<now&&managed){const local=continentalWinner(s,region(s.country),managed.kind,y);if(!local||!local.entrants.some(t=>t.id===USER))bad();const won=local.winner===USER;if(won&&['elite','regional'].includes(managed.kind)&&!s.world.history.some(h=>h.season===y&&h.kind===(globalActive(s,y)?'intercontinental':'world')))bad();if(won&&['elite','federation'].includes(managed.kind)&&!s.world.history.some(h=>h.season===y&&h.kind==='super'))bad();}const elite=continentalWinner(s,'EU','elite',y),fed=continentalWinner(s,'EU','federation',y);const superExpected=!!(elite&&fed&&![elite.winner,fed.winner].includes(USER))&&(!followOnActive(s,y)||y<now||(s.world?.followOnDay||0)>=B.cupDate(s,'super',0,0,y));if(seen.has([y,'EU','super'].join(':'))!==superExpected)bad();}
}
function validateGlobalArchive(s){const all=s.world?.globalRecords,now=seasonNumber(s);if(!globalActive(s)){if(all!==undefined)bad();return;}if(all!==undefined&&!Array.isArray(all))bad();const seen=new Set();for(const q of all||[]){if(!q||!globalKind(q.kind)||!Number.isSafeInteger(q.season)||q.season<s.globalGovernanceFromSeason||q.season>now||!globalPrerequisites(s,q.season))bad();const key=q.season+':'+q.kind,order=globalOrder(s,q.kind,q.season);if(seen.has(key)||!order||order.some(t=>t.id===USER)||!Array.isArray(q.entrants)||q.entrants.length!==order.length)bad();seen.add(key);for(const [i,t] of q.entrants.entries()){const b=order[i];if(t.id!==b.id||t.name!==b.name||t.country!==b.country||t.rating!==b.rating||!Number.isInteger(t.ability)||t.ability<15||t.ability>95||t.rank!==undefined||t.qualification!==undefined)bad();}const ids=validateBracket(q.entrants,q.rounds,q.kind);if(ids.length!==1||ids[0]!==q.winner||q.rounds.length!==B.cupRounds(q.kind,q.entrants.length)||q.rounds.flat().some(f=>!f.minutes))bad();}
 for(let y=s.globalGovernanceFromSeason;y<=now;y++){if(!globalPrerequisites(s,y)){if(y<now)bad();continue;}for(const k of ['intercontinental','club-world']){const q=globalQualification(s,k,y);if(!q)continue;const done=globalRecord(s,k,y);if(done)continue;if(y<now||!followOnActive(s,y)&&!q.entries.some(t=>t.id===USER))bad();break;}}
}
function validateWorld(s){validateContinentalArchive(s);validateGlobalArchive(s);const registeredFor=T.registrationLookup(s),foreignClubs=D.foreignLookup(s),w=s.world,modern=w?.version===2,now=seasonNumber(s);if(!w||w.version!==undefined&&!modern||!Array.isArray(w.history)||w.history.length>(modern?now*(s.globalGovernanceFromSeason?6:s.domesticGovernanceFromSeason?5:s.competitionBasic?4:3):now-1))bad();let previous=0,records=[];for(const h of w.history){if(!h||!Number.isInteger(h.season)||h.season<1||h.season>now||h.season<previous||h.season===now&&h.kind!=='national-super'&&!(B.nationalBlockActive(s,now)&&h.kind==='national'&&s.round>=B.nationalBlockCut(s.schedule.length))&&!(B.continentalInterleaveActive(s,now)&&continentalKind(h.kind)&&s.round>=B.nationalInterleaveCuts(s.schedule.length)[2])&&!(followOnActive(s,now)&&s.phase==='complete'&&(h.kind==='super'||globalKind(h.kind))&&(w.followOnDay||0)>=B.cupDate(s,h.kind,h.rounds.length-1,0,now))&&(!modern||s.phase!=='complete'||!w.current))bad();const season=h.season===now?summary(s):s.journey?.history[h.season-1];if(!season||!domesticKind(h.kind)&&season.tier!==1&&!domesticActive(s,h.season))bad();if(h.season!==previous)records=[];previous=h.season;if(h.kind==='national-super'){if(!modern||records.length||h.poolVersion!==1)bad();}else if(h.kind===undefined){if(records.length||season.rank!==1)bad();}else if(!modern||!cupEligibility(s,season,records,h.poolVersion===1).includes(h.kind))bad();if(h.poolVersion===1){validateModernEntries(s,h.entrants,h.kind,h.qualifiers,records.find(r=>!domesticKind(r.kind))?.kind,season,false,registeredFor,foreignClubs);if(h.entrants.some(t=>!t.squadIds))bad();}else{if(h.poolVersion!==undefined)bad();validateEntrants(s,h.entrants,s.country,h.kind,h.qualifiers,records[0]?.kind);}const ids=validateBracket(h.entrants,h.rounds,h.kind);if(ids.length!==1||ids[0]!==h.winner||h.played!==h.rounds.flat().filter(r=>[r.home,r.away].includes(USER)).length||!Array.isArray(h.players)||h.players.length!==(h.entrants.some(t=>t.id===USER)?T.sizeAt(s,h.season,h.kind==='national-super'):0)||h.players.some(p=>!marketRecord(p))||new Set(h.players.map(p=>p.id)).size!==h.players.length||h.players.reduce((n,p)=>n+p.minutes,0)!==h.rounds.flat().filter(r=>[r.home,r.away].includes(USER)).reduce((n,r)=>n+(r.minutes?.[r.home===USER?0:1]??990),0)||h.players.reduce((n,p)=>n+p.goals,0)!==h.rounds.flat().reduce((n,r)=>n+(r.home===USER?r.h:r.away===USER?r.a:0),0))bad();records.push(h);}
 const c=w.current;if(domesticActive(s)){for(let y=s.domesticGovernanceFromSeason+1;y<=now;y++){const expected=superParticipants(s,y);const records=w.history.filter(h=>h.season===y&&h.kind==='national-super');const active=c?.season===y&&c.kind==='national-super';if(records.length+(active?1:0)!==(expected?1:0))bad();}}if(c===null)return;if(!c||s.phase!=='complete'&&!(c.kind==='national-super'&&s.phase==='ready'&&s.round===0)&&!inNationalBlock(s)&&!inContinentalWindow(s)||c.season!==now||!Number.isInteger(c.rng)||c.rng<1||c.rng>4294967295||!['ready','live','report','complete'].includes(c.status))bad();const prior=previous===now?records:[];if(c.kind==='national-super'){if(!modern||prior.length||c.poolVersion!==1||!c.teams.some(t=>t.id===USER)||c.status==='complete')bad();}else if(c.kind===undefined){if(prior.length||!qualified(s)||modern)bad();}else if(!modern||!cupEligibility(s,summary(s),prior,c.poolVersion===1).includes(c.kind))bad();if(c.poolVersion===1)validateModernEntries(s,c.teams,c.kind,c.qualifiers,prior.find(r=>!domesticKind(r.kind))?.kind,summary(s),true,registeredFor,foreignClubs);else{if(c.poolVersion!==undefined)bad();validateEntrants(s,c.teams,s.country,c.kind,c.qualifiers,prior[0]?.kind);}const ids=validateBracket(c.teams,c.rounds,c.kind);const all=new Set();for(const t of c.teams){if(!Array.isArray(t.players)||t.players.length!==(t.id===USER?T.sizeAt(s,c.season):clubSizeAt(s,t,c.season)))bad();for(const p of t.players){if(!p||typeof p.id!=='string'||all.has(p.id)||!marketRecord(playerRecord(p))||attributes.some(k=>!Number.isInteger(p[k])||p[k]<15||p[k]>95)||!Number.isFinite(p.energy)||p.energy<0||p.energy>100)bad();all.add(p.id);}rosterXI(t);if(c.poolVersion===1){if(t.ability!==freshStrength(t)||t.players.some(p=>!(registeredFor(t.id,p.id,c.season))))bad();if(t.country===s.country&&t.id!==USER){const base=domesticKind(c.kind)||domesticActive(s,c.season)?nationalBase(s,t.id):team(s,t.id);if(t.players.some(p=>!base.players.some(q=>['id','name','role','age',...attributes].every(k=>p[k]===q[k]))))bad();}}}const u=cupTeam(c,USER);if(u.name!==user(s).name||u.rating!==user(s).rating||u.players.some(p=>!user(s).players.some(q=>['id','name','role','age',...attributes].every(k=>p[k]===q[k]))))bad();M.checkXI(u.players,c.lineup,c.plan);M.checkPlan(c.plan);
 const played=c.rounds.flat().filter(r=>[r.home,r.away].includes(USER));if(u.players.reduce((n,p)=>n+p.minutes,0)!==played.reduce((n,r)=>n+(r.minutes?.[r.home===USER?0:1]??990),0)||u.players.reduce((n,p)=>n+p.goals,0)!==played.reduce((n,r)=>n+(r.home===USER?r.h:r.a),0))bad();
 if(c.status==='complete'){if(ids.length!==1||c.match!==null)bad();return;}if(c.status==='ready'){if(c.match!==null||ids.length<2||!ids.includes(USER))bad();if(s.basic)validXI(s,u,c.lineup,c.plan,B.cupDay(s,c),B.cupCompetition(c));return;}const f=c.status==='live'?cupFixture(s):played.at(-1),m=c.match;if(!f||!m||m.home.id!==f.home||m.away.id!==f.away)bad();const t=M.minute(m);if(c.status==='live'?!(m.spatialVersion===1?t>=5&&t<90&&t%5===0:[15,30,45,60,75].includes(t)):t!==90||!played.length||!c.rounds.at(-1).includes(f))bad();if(m.half!==Math.floor(t/45)||!Number.isInteger(m.rng)||m.rng<1||m.rng>4294967295||!Array.isArray(m.events)||m.events.some(e=>!e||!['home','away'].includes(e.side)||!Number.isInteger(e.minute)||e.minute<1||e.minute>t||!['shot','turnover','sub','tactic',...(m.spatialVersion===1?['possession','reform','keeper-switch','duty']:[]),...(m.basic?['foul','card','injury']:[])].includes(e.type)||e.type==='shot'&&(!['goal','save','miss'].includes(e.outcome)||!Number.isFinite(e.xg)||e.xg<0||e.xg>1)||e.type==='tactic'&&(!Object.hasOwn(M.activeOptions(m[e.side].plan),e.key)||!M.activeOptions(m[e.side].plan)[e.key].includes(e.from)||!M.activeOptions(m[e.side].plan)[e.key].includes(e.to))))bad();for(const k of ['home','away']){const side=m[k],base=B.matchRoster(s,cupTeam(c,side.id),B.cupCompetition(c));if(side.name!==base.name||!Array.isArray(side.players)||side.players.length!==base.players.length||new Set(side.players.map(p=>p.id)).size!==side.players.length||side.players.some(p=>!base.players.some(q=>['id','name','role','age',...attributes].every(a=>p[a]===q[a]))||!Number.isFinite(p.energy)||p.energy<0||p.energy>100||!marketCount(p.minutes)))bad();M.checkXI(side.players,side.xi,side.plan);M.checkPlan(side.plan);if(!marketCount(side.subs)||side.subs>5||!Array.isArray(side.used)||side.used.length!==11+side.subs||new Set(side.used).size!==side.used.length||side.used.some(id=>!side.players.some(p=>p.id===id))||side.xi.some(id=>!side.used.includes(id)))bad();}if(!!m.basic!==!!s.basic||!validMatchBalance(s,m))bad();checkRegistrationMatch(s,m,c.status==='live',B.cupCompetition(c),B.cupDay(s,c));const actualMinutes=M.validateBasic(m);if(c.status==='report'&&actualMinutes&&JSON.stringify(f.minutes)!==JSON.stringify(actualMinutes))bad();if(c.status==='report'&&M.score(m).some((n,i)=>n!==[f.h,f.a][i]))bad();}

function preseason(s){if(s.phase!=='complete')throw Error('command');if(followOnActive(s)&&nextFollowOn(s))throw Error('followOnRequired');if(D.enabled(s)&&!completedThisSeason(s).some(h=>h.kind==='national'))throw Error('nationalCupRequired');if(continentalActive(s)&&eligibleCups(s).length)throw Error('continentalCupRequired');if(globalActive(s)){sealGlobalBackground(s);for(const k of ['intercontinental','club-world'])if(globalQualification(s,k)&&!globalRecord(s,k,seasonNumber(s)))throw Error('globalCupRequired');}finishWorld(s);if(followOnActive(s)&&s.world){delete s.world.followOnDay;delete s.world.pendingFollowOn;}initJourney(s);if(D.enabled(s))for(const t of s.journey.inactive)if(!t.players)t.players=copy(nationalBase(s,t.id).players);const j=s.journey,c=countryFor(s),record=summary(s);const all=[...s.teams,...j.inactive],byId=new Map(all.map(t=>[t.id,t]));const ds=j.divisions,ranked=ds.map(d=>d.tier===s.tier?table(s):d.tier===1&&domesticActive(s)?domesticTop(s):s.coaching?.hostRounds?.[hostKey(j.season,s.country,d.tier)]?standings(d.ids.map(id=>byId.get(id)),localResults(s,d.tier,d.ids.map(id=>byId.get(id)),Infinity)):fastTable(s,d.ids.map(id=>byId.get(id))));D.record(s,ds,ranked,(c,tier,clubs)=>foreignRanked(s,c,tier,clubs).rows);const outgoing=new Map();for(let i=0;i<ds.length-1;i++){const k=movementCount(ds,i);for(const r of ranked[i].slice(-k))if(k)outgoing.set(r.id,ds[i+1].tier);for(const r of ranked[i+1].slice(0,k))outgoing.set(r.id,ds[i].tier);}
 const next=ds.map(d=>({tier:d.tier,ids:[]}));for(const d of ds)for(const id of d.ids)next.find(n=>n.tier===(outgoing.get(id)||d.tier)).ids.push(id);
 // Restore the pre-credit attributes on this command's private state before
 // succession and ageRoster grant the full annual step exactly once.
 Q.reconcileAISeniors(s,true);
 // Price the incremental wage against the final pre-rollover budget.
 const budgets=s.academyEvolution&&T.smartMarket(s,j.season)?T.aiBudgets(s):null;
 const oldIds=new Set(s.teams.map(t=>t.id));record.players=seasonPlayers(s);if(s.market)record.transfers=copy(s.market.transfers);if(s.basicEdition===1)record.directScores=s.results.flatMap((rows,i)=>rows.map(r=>[i+1,r.home,r.away,r.h,r.a]));
 j.history.push(record);if(s.marketBasic){T.returnLoans(s);T.ageFree(s);}j.season++;if(s.squad)delete s.squad.aiPreparation;j.development=[];for(const t of all)ageRoster(s,t,c,oldIds.has(t.id),budgets);s.tier=next.find(d=>d.ids.includes(USER)).tier;if(s.tier!==record.to)bad();j.divisions=next;s.provisional=c.divisions.find(d=>d.tier===s.tier).provisional;
 const active=new Set(next.find(d=>d.tier===s.tier).ids);s.teams=all.filter(t=>active.has(t.id));j.inactive=all.filter(t=>!active.has(t.id));for(const t of s.teams)if(!t.players)t.players=roster(s,t,c);s.schedule=schedule(s.teams.map(t=>t.id));s.round=0;s.phase='ready';s.results=[];s.match=null;const u=user(s);if(s.tactics.advancedVersion===1)s.lineup=M.recommend(u.players,s.tactics,s.lineup,true);else{s.lineup=s.lineup.map((id,i)=>u.players.some(p=>p.id===id)?id:null);for(let i=0;i<s.lineup.length;i++)if(!s.lineup[i])s.lineup[i]=u.players.filter(p=>p.role===M.shapeRoles(M.shapeOf(s.tactics))[i]&&!s.lineup.includes(p.id)).sort((a,b)=>M.quality(b)-M.quality(a))[0].id;}
 sealForeignDomesticArchive(s,j.season-1);
 // A seasonal sporting allocation, not cash, payroll or an accounting ledger.
 j.budget=s.finance?0:allocation(s.tier,record.clubs,record.rank);
 if(s.marketBasic){j.offers=[];T.newSeason(s);return s;}
 if(s.market){const budget=s.finance?0:Math.max(20000,j.budget);s.market={season:j.season,initial:budget,budget,windows:[],transfers:[]};j.budget=0;j.offers=[];return s;}
 const base={id:USER,rating:Math.round(strength(u)+3)};const prospects=roster(s,base,c);j.offers=['GK','DEF','MID','FWD'].flatMap(role=>prospects.filter(p=>p.role===role).slice(0,2).map(p=>{p.id=USER+':r'+(++j.serial);p.age=19+Math.floor(M.rand(s)*9);p.name+=' ('+j.serial+')';return {player:p,cost:Math.max(3000,Math.round((M.quality(p)-15)*450/1000)*1000)};}));
 return s;}
function recruit(s,a){const j=s.journey;if(s.market||s.phase!=='ready'||s.round!==0||!j)throw Error('window');const offer=j.offers.find(o=>o.player.id===a.id);const u=user(s),index=u.players.findIndex(p=>p.id===a.out);if(!offer||index<0||u.players[index].role!==offer.player.role)throw Error('recruit');if(offer.cost>(s.finance?F.available(s):j.budget))throw Error('budget');const released=u.players[index];u.players[index]=copy(offer.player);s.lineup=s.lineup.map(id=>id===released.id?offer.player.id:id);if(!s.finance)j.budget-=offer.cost;j.offers=j.offers.filter(o=>o!==offer);j.development.push({type:'signed',id:offer.player.id,name:offer.player.name,released:released.name,cost:offer.cost});}

// R24.7D: explicitly enabled local management edition. No browsing mutation, no new RNG.
const MANAGEMENT_INBOX_LIMIT=80, MANAGEMENT_REPORT_LIMIT=32;
const managementBoundary=s=>!!s.clubBasic&&['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete');
const managementIdle=s=>!['live','half'].includes(s.phase)&&s.world?.current?.status!=='live';
function enableManagement(s){if(s.managementBasic!==undefined||!managementBoundary(s))throw Error('managementBoundary');s.managementBasic={version:1,captain:null,autoLineup:false,autoTraining:false,inbox:[],reports:[]};}
// MGMT-23. Keep the existing weekly plans, recovery rules and player limits.
// A custom week belongs to the manager, even when upgrading an existing save.
function delegatedWeek(s){
 const e=s.squad?.trainingEvolution;
 if(!e||!s.managementBasic?.autoTraining||s.unifiedMatchVersion!==1||!Q.trainingPresetCanManage(s))return;
 const prev=Q.trainingPresetOf(e.week);
 if(!prev)return;
 const ps=user(s).players.filter(p=>s.lineup.includes(p.id)&&B.status(s,p.id).eligible);
 if(ps.length<8)return;
 const mean=f=>ps.reduce((n,p)=>n+f(p),0)/ps.length;
 const profile=p=>s.squad.players[p.id].training;
 const energy=mean(p=>p.energy),load=mean(p=>profile(p).load),sharp=mean(p=>profile(p).sharpness);
 const tired=energy<86||load>=44||ps.filter(p=>p.energy<75||profile(p).load>=65).length>=2;
 const fresh=energy>=94&&load<22&&s.squad.teamFocus==='balanced'&&s.squad.dynamics?.intensity!=='intense';
 const preset=tired||s.squad.teamFocus==='recovery'?'basic':fresh&&sharp<85?'advanced':'medium';
 if(prev!==preset)Q.command(s,{type:'training-preset',preset});
}
function trainingRecommendation(s){if(!Q.canManage(s))return null;const eligible=user(s).players.filter(p=>B.status(s,p.id).eligible);if(!eligible.length)return null;const averageEnergy=Math.round(eligible.reduce((n,p)=>n+p.energy,0)/eligible.length),tired=eligible.filter(p=>p.energy<=70).length;const focus=averageEnergy<=80||tired>=3?'recovery':s.squad.teamFocus==='recovery'&&averageEnergy>=95?'balanced':null;return focus&&focus!==s.squad.teamFocus?{focus,averageEnergy,tired,eligible:eligible.length,action:{type:'squad-training',focus}}:null;}
function managementWindow(s){
 if(s.phase!=='ready'||s.world?.current)return null;
 const w=B.transferWindow(s);
 return w===null?null:{window:w,lastDay:B.leagueDay(s,B.transferWindows(s)[w][1])};
}
// ECON-09. Optional U20 pathway, separate from the U20 team selection policy.
function academyDelegationAvailable(s){
 return !!(s.managementBasic&&s.academyEvolution&&s.registrationBasic&&s.marketTerms&&H.trainingPolicy(s));
}
// A paused bracket stores counters against the exact roster at the last
// cup match. Don't resize that roster from a delegated calendar action.
const pausedCupRoster=s=>!!(s.world?.pendingNational||s.world?.pendingContinental);
function academyPlan(s){
 if(!academyDelegationAvailable(s))return null;
 const plan={enabled:!!s.managementBasic.autoAcademy,canManage:managementBoundary(s)};
 const graduate=s.academy.promotions.find(v=>v.season===seasonNumber(s));
 if(graduate)return {...plan,reason:'done',name:graduate.player.name,minutes:user(s).players.find(p=>p.id===graduate.id)?.minutes};
 if(pausedCupRoster(s))return {...plan,reason:'window'};
 const block=academyPromoteBlock(s);
 if(block)return {...plan,reason:block};
 if(!T.canExpand(s,true))return {...plan,reason:'capacity'};
 // Compare with a natural starter at full fitness, independent of temporary injuries.
 const slots=M.shapeRoles(M.shapeOf(s.tactics)),players=user(s).players;
 const cutoffs={},reserves={};
 for(const role of M.roles){
  const n=slots.filter(r=>r===role).length;
  const peers=players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a);
  cutoffs[role]=peers[n-1]??peers.at(-1)??0;
  reserves[role]=peers[n]??0;
 }
 const candidates=[];
 for(const v of s.academy.players){
  const p=v.player,quality=M.quality(p),gap=quality-cutoffs[p.role];
  const starter=gap>=0||gap>=-2&&v.potential>=cutoffs[p.role]+5;
  // A reserve needs a real path to minutes and enough upside to start.
  const rotation=!starter&&gap>=-8&&quality>=reserves[p.role]&&v.potential>=cutoffs[p.role]&&
   (p.age===19||gap>=-5&&v.potential>=cutoffs[p.role]+3);
  if(!starter&&!rotation)continue;
  if(!youthEligible(s.academy.players.filter(other=>other!==v)))continue;
  candidates.push({id:p.id,name:p.name,role:p.role,quality,gap,rotation,potential:v.potential,wage:Q.profile(s,p).wage});
 }
 if(!candidates.length)return {...plan,reason:'quality'};
 const f=F.view(s);
 const candidate=candidates.sort((a,b)=>Number(a.rotation)-Number(b.rotation)||b.gap-a.gap||b.potential-a.potential||a.id.localeCompare(b.id))
  .find(x=>!s.squad.arrears&&!f.operationsArrears&&f.available>=3*(f.periodExpense+x.wage));
 if(!candidate)return {...plan,reason:'budget'};
 // Compare against a signable offer, including its wages and fee. No fee
 // or roster place is committed until an ordinary command actually succeeds.
 if(s.managementBasic.autoTransfers&&transferDelegationAvailable(s)&&s.marketDay===undefined&&
    !s.marketEvolution.threads.length&&marketStatus(s).open){
  const window=B.transferWindow(s);
  const bought=s.marketBasic.deals.some(d=>d.season===seasonNumber(s)&&d.window===window&&d.in);
  if(!bought){
   const v=T.view(s,true),{bar}=transferProtection(s);
   const annual=seasonBudget(s),rival=recruitmentOptions(s,v,bar,annual)[0];
   if(rival){
    const last=v.rosterSize+(v.outboundCount??0)+1>=v.rosterMax;
    const competing=last||rival.o.cost+F.planningReserve(annual,f.periodExpense,3,candidate.wage+rival.wage)>f.available;
    const gain=M.quality(rival.o.player)-bar.get(rival.o.player.role);
    if(competing&&gain>=Math.max(6,candidate.gap+5)&&rival.score>Math.max(0,candidate.gap))
     return {...plan,reason:'market',alternative:{role:rival.o.player.role,gain,cost:rival.o.cost}};
   }
  }
 }
 return {...plan,reason:'ready',candidate};
}
function graduateTraining(s){
 const v=s.academy.promotions.at(-1),profile=s.squad.players[v.id];
 if(!s.squad.trainingEvolution||!v.youth)return;
 const x=profile.training??(profile.training=Q.trainingProfile(v.player));
 x.sharpness=v.youth.sharpness;
 x.recentMinutes=Math.round(v.youth.minutes/Math.max(1,v.youth.apps));
}
function delegatedLeagueXI(s){
 const eligible=available(s,user(s),B.leagueDay(s),'league'),xi=M.recommend(eligible,s.tactics);
 if(!s.managementBasic.autoAcademy)return xi;
 const grad=s.academy.promotions.find(v=>v.season===seasonNumber(s));
 if(!grad||(s.round-grad.round)%2||xi.includes(grad.id)||T.saleListed(s,grad.id))return xi;
 const p=eligible.find(v=>v.id===grad.id);
 const academyRotationTarget=900;
 if(!p||p.energy<80||p.minutes>=academyRotationTarget)return xi;
 const slots=M.shapeRoles(M.shapeOf(s.tactics));
 const score=v=>M.positionQuality(v,p.role)*(.65+.35*v.energy/100);
 const starter=eligible.filter(v=>v.role===p.role&&slots[xi.indexOf(v.id)]===p.role).sort((a,b)=>score(a)-score(b))[0];
 // Allow a slightly wider gap once every four rounds for an outfield
 // graduate, without changing ratings or displacing the captain.
 const margin=p.role!=='GK'&&(s.round-grad.round)%4===0&&p.minutes<450?5:2;
 if(starter&&starter.id!==s.managementBasic.captain&&score(p)>=score(starter)-margin)xi[xi.indexOf(starter.id)]=p.id;
 return M.checkXI(eligible,xi,s.tactics);
}
// Transfers are a separate opt-in. Use published offers and ordinary
// settlement, never a swap that silently sends an extra player away.
function transferDelegationAvailable(s){
 return !!(s.managementBasic&&s.globalEconomyVersion===1&&s.worldAdvanced&&s.marketEvolution&&s.rosterBasic&&s.marketAdvanced&&s.finance);
}
function transferProtection(s){
 const players=user(s).players,slots=M.shapeRoles(M.shapeOf(s.tactics));
 const keep=new Set([...s.lineup,s.managementBasic.captain]);
 const quality=M.quality,bar=new Map();
 const regulars=players.filter(p=>p.minutes>0).sort((a,b)=>b.minutes-a.minutes||quality(b)-quality(a)).slice(0,11);
 for(const p of regulars)keep.add(p.id);
 for(const role of new Set(slots)){
  const n=slots.filter(r=>r===role).length;
  const ranked=players.filter(p=>p.role===role).sort((a,b)=>quality(b)-quality(a)||b.minutes-a.minutes||a.id.localeCompare(b.id));
  for(const p of ranked.slice(0,n))keep.add(p.id);
  if(n&&ranked.length>=n)bar.set(role,quality(ranked[n-1]));
  for(const p of ranked)if(p.age<=22&&s.squad.players[p.id].potential>=quality(ranked[0]))keep.add(p.id);
 }
 return {keep,bar};
}
function refreshReserveListing(s){
 if(pausedCupRoster(s)||!s.managementBasic?.autoListing||s.phase!=='ready'||s.world?.current||
    s.marketEvolution.threads.length||!marketStatus(s).open)return;
 const {keep}=transferProtection(s);
 if(s.marketBasic.assistantListing&&!T.reserveCandidates(s,keep).some(p=>p.id===s.marketBasic.assistantListing))T.clearAssistantListing(s);
 T.listReserve(s,keep);
}
// Compare the last natural starter for each line against the same slot
// in the other clubs of this division. Use the manager's actual formation.
// This is a recruitment signal only: no form, future results or match RNG.
function recruitmentDeficits(s,bar,margin=10){
 const slots=M.shapeRoles(M.shapeOf(s.tactics)),deficits=new Map();
 for(const [role,own] of bar){
  const n=slots.filter(r=>r===role).length;
  const peers=[];
  for(const t of s.teams){
   if(t.id===s.clubId)continue;
   const ranked=t.players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a);
   if(ranked.length>=n)peers.push(ranked[n-1]);
  }
  if(!peers.length)continue;
  peers.sort((a,b)=>a-b);
  const mid=Math.floor(peers.length/2);
  const median=peers.length%2?peers[mid]:(peers[mid-1]+peers[mid])/2;
  deficits.set(role,Math.max(0,median-own-margin));
 }
 return deficits;
}
// BAL-08c. The last official move, not the current table, opens a single
// adaptation season. A transfer policy never makes a manual sale or bid.
function promotedSeason(s){
 const last=s.journey?.history.at(-1);
 return s.promotionPlanVersion===1&&last?.to===s.tier&&last.tier>s.tier&&last.season+1===seasonNumber(s);
}
function promotionNeeds(s,bar){
 if(!promotedSeason(s))return null;
 const gaps=recruitmentDeficits(s,bar,0);
 return [...gaps.values()].some(g=>g>=6)?gaps:null;
}
// Read-only advice for the manager. Use the same positions and selection
// threshold as the transfer shortlist, even when the manager buys manually.
function promotionAdvice(s){
 if(!promotedSeason(s)||s.phase==='complete'||!transferDelegationAvailable(s))return null;
 const {bar}=transferProtection(s),needs=promotionNeeds(s,bar);
 if(!needs)return null;
 const [role,gap]=[...needs].sort((a,b)=>b[1]-a[1])[0];
 return {role,gap,own:bar.get(role),median:bar.get(role)+gap,tier:s.tier};
}
// Do not budget for promotion before the final table. Official movement
// already accounts for the receiving division's place in the pyramid.
function seasonBudget(s,contracts){
 if(!investmentControl(s))return null;
 const tier=s.phase==='complete'?summary(s).to:s.tier;
 const clubs=divisions(s).find(d=>d.tier===tier).ids.length;
 const plan=contracts??contractPlan(s);
 const raises=plan.mode==='auto'?plan.rows.reduce((n,r)=>n+(r.approve?Math.max(0,r.wage-r.old):0),0):0;
 return F.nextSeason(s,tier,clubs,raises);
}
function recruitmentOptions(s,v,bar,annual=seasonBudget(s)){
 const quality=M.quality;
 const grad=s.managementBasic.autoAcademy&&s.academy.promotions.find(g=>g.season===seasonNumber(s));
 const junior=grad&&user(s).players.find(p=>p.id===grad.id);
 // Both delegated modes address weak positions after promotion. Only
 // Automatic may put reserves on the transfer list.
 const options=[],deficits=promotionNeeds(s,bar)??(s.managementBasic.autoListing?recruitmentDeficits(s,bar):null);
 for(const o of v.offers){
  const p=o.player,gain=quality(p)-bar.get(p.role);
  if(!o.canBuy||!o.quote||p.age>30||!(gain>=3))continue;
  if(s.journey.history.at(-1)?.vacancies?.includes(p.id))continue;
  if(junior?.role===p.role&&!T.saleListed(s,junior.id)&&gain<6)continue;
  const wage=Q.negotiatedWage(p,s,2,100);
  if(F.wageDecision('staff',v.finance.fairPlay?.room??Infinity,wage).status==='blocked')continue;
  if(o.cost+F.planningReserve(annual,v.finance.periodExpense,3,wage)>v.budget)continue;
  const score=gain-Math.max(0,p.age-25)*0.6-10*(o.cost+12*wage)/Math.max(1,v.budget);
  // Only credit points that actually close a severe gap. Keep the unadjusted
  // value for the U20 comparison, so urgency cannot inflate a transfer's return.
  const recovery=Math.min(gain,deficits?.get(p.role)??0);
  options.push({o,wage,score,priority:score+1.5*recovery});
 }
 return options.sort((a,b)=>b.priority-a.priority||a.o.cost-b.o.cost||a.o.player.id.localeCompare(b.o.player.id));
}
function transferPlan(s){
 if(pausedCupRoster(s)||!transferDelegationAvailable(s)||s.phase!=='ready'||s.world?.current||s.marketDay!==undefined||
    s.marketEvolution.threads.length||!marketStatus(s).open)return null;
 const w=B.transferWindow(s),year=seasonNumber(s);
 const deals=s.marketBasic.deals.filter(d=>d.season===year&&d.window===w);
 const sell=s.marketBasic.saleList?.length&&!deals.some(d=>d.out);
 const buy=!deals.some(d=>d.in)&&!s.squad.arrears;
 if(!buy&&!sell)return null;
 const {keep,bar}=transferProtection(s);
 const automatic=s.marketBasic.assistantListing;
 if(automatic&&!T.reserveCandidates(s,keep).some(p=>p.id===automatic))keep.add(automatic);
 const v=T.view(s,true);
 if(!v.open)return null;
 if(sell){
  const sale=v.sales.filter(o=>o.canReduce&&T.saleListed(s,o.player.id)&&!keep.has(o.player.id)&&o.price>=o.basePrice)
   .sort((a,b)=>b.price-a.price)[0];
  if(sale)return {type:'market-sell',mode:'reduce',out:sale.player.id,id:null,clubId:sale.clubId,quote:sale.quote,
   negotiation:{version:1,feePercent:sale.bidPercent,wagePercent:null}};
 }
 if(!buy||!v.canExpand||v.finance.operationsArrears)return null;
 const best=recruitmentOptions(s,v,bar)[0]?.o;
 return best?{type:best.clubId?'market-buy':'market-free',mode:'expand',id:best.player.id,out:null,quote:best.quote,years:2,
  negotiation:{version:1,feePercent:100,wagePercent:100}}:null;
}
function delegatedTransfer(s){
 const proposal=transferPlan(s);
 if(!proposal)return s;
 // One durable revision for the calendar action and its delegated decision.
 let updated;
 try{updated=runCommand(s,{type:'market-accept',proposal},true,undefined,'staff');}
 catch(error){
  if(['budget','fairPlay','marketOffer','offerExpired','rosterSize','negotiationProposal'].includes(error.message))return s;
  throw error;
 }
 if(proposal.mode==='expand'){
  const f=F.view(updated);
  if(f.available<F.planningReserve(seasonBudget(updated),f.periodExpense,3))return s;
 }
 updated.rev=s.rev;
 updated.marketBasic.deals.at(-1).delegated=true;
 if(updated.managementBasic.autoLineup&&fixture(updated))updated.lineup=delegatedLeagueXI(updated);
 validate(updated);
 return updated;
}
// DEL-01. The assistant uses the normal renewal quote and payroll journal.
// The shortlist is advisory until an explicit opt-in or individual approval.
function contractPlan(s){
 const q=s.managementBasic;
 if(!q||!s.marketAdvanced||!s.finance)return null;
 const mode=q.contractMode??'manual',year=seasonNumber(s),players=user(s).players;
 const eligible=players.filter(p=>!T.activeLoan(s,p.id)&&!T.saleListed(s,p.id)&&p.age<36);
 // Protect the strongest natural XI even after injury, suspension or rotation.
 const core=new Set(),slots=M.shapeRoles(M.shapeOf(s.tactics));
 for(const role of M.roles){
  const n=slots.filter(r=>r===role).length;
  const ranked=eligible.filter(p=>p.role===role).sort((a,b)=>M.quality(b)-M.quality(a)||b.minutes-a.minutes||a.id.localeCompare(b.id));
  for(const p of ranked.slice(0,n))core.add(p.id);
 }
 const minutes=eligible.reduce((total,p)=>total+p.minutes,0);
 const usual=new Set(eligible.slice().sort((a,b)=>b.minutes-a.minutes||M.quality(b)-M.quality(a)).slice(0,11).map(p=>p.id));
 const f=F.view(s),day=B.clock(s).day,rows=[];
 for(const p of players){
  const v=s.squad.players[p.id];
  if(v.expires!==year||T.activeLoan(s,p.id))continue;
  const quality=M.quality(p),potential=v.potential,peers=eligible.filter(t=>t.role===p.role);
  const regular=usual.has(p.id)&&minutes>0&&p.minutes>0;
  const cover=core.has(p.id)||peers.length>0&&quality===Math.max(...peers.map(M.quality));
  const prospect=p.age<=22&&potential>=quality+7&&potential>=Math.max(...peers.map(M.quality))&&potential===Math.max(...peers.map(t=>s.squad.players[t.id].potential));
  const reason=p.age>=36?'age':T.saleListed(s,p.id)?'listed':regular?'regular':cover?'role':prospect?'potential':'depth';
  const years=p.age>=31?2:3,wage=Q.negotiatedWage(p,s,years,100);
  rows.push({id:p.id,name:p.name,role:p.role,quality,potential,reason,years,wage,old:v.wage,
   priority:core.has(p.id)?4:regular?3:cover?2:prospect?1:0,quote:Q.renewalQuote(day,p,v)});
 }
 rows.sort((a,b)=>b.priority-a.priority||b.quality-a.quality||b.potential-a.potential);
 let cost=f.periodExpense;
 for(const r of rows){
  r.approve=false;
  if(!['regular','role','potential'].includes(r.reason))continue;
  const delta=r.wage-r.old;
  if(s.squad.arrears||f.operationsArrears||f.available<(r.priority===4?2:3)*(cost+delta)){r.reason='budget';continue;}
  cost+=delta;r.approve=true;
 }
 return {mode,rows,delta:cost-f.periodExpense,available:f.available,canManage:managementBoundary(s),
  due:s.phase==='ready'&&s.round===s.schedule.length-1&&!s.world?.current};
}
function renewDelegated(s,a){
 if(s.managementBasic?.contractMode!=='auto'||s.phase!=='ready'||s.round!==s.schedule.length-1||s.world?.current)return;
 if(!['next','cup-next'].includes(a.type)&&!(a.type==='management-delegate'&&a.task==='contracts'))return;
 for(const r of contractPlan(s).rows)if(r.approve){
  Q.command(s,{type:'renew-contract',id:r.id,years:r.years,wagePercent:100,quote:r.quote});
 }
}
// MGMT-29–31. Separate opt-ins. The existing journal is the source of truth
// for limits so manual orders and toggling a policy cannot reset the budget.
const investmentControl=s=>!!(s.managementBasic&&s.globalEconomyVersion===1&&H.ruleOf3Boundary(s)&&s.marketAdvanced&&s.squad&&s.worldEvolution);
const investmentKey=task=>task==='campus'?'autoCampus':task==='staff'?'autoStaff':null;
const staffProject=k=>['coach','physio','scout'].includes(k);
function investmentPlan(s){
 if(!investmentControl(s))return null;
 const q=s.managementBasic;
 const enabled=k=>staffProject(k)?q.autoStaff:q.autoCampus;
 const wait=reason=>({reason,budget:0,reserve:null,action:null});
 if(!q.autoCampus&&!q.autoStaff)return wait('manual');
 if(s.phase!=='ready'||s.world?.current||pausedCupRoster(s)||s.marketDay!==undefined)return wait('calendar');
 const c=H.view(s),a=c.advanced,day=a.day;
 if(!c.canManage)return wait('calendar');
 const f=F.view(s);
 if(f.wageArrears||f.operationsArrears||f.available<=0)return wait('debt');
 const outlook=F.outlook(s,true);
 const contracts=contractPlan(s),annual=seasonBudget(s,contracts);
 const renewals=contracts.rows.reduce((n,r)=>n+Math.max(0,r.wage-r.old),0);
 // Three payroll/operations periods plus one for recruitment. Do not
 // spend projected revenue. Include the season low and all projects in progress.
 const pending=H.pendingUpkeep(c,Infinity,s);
 const expense=f.periodExpense+renewals+pending;
 const drawdown=Math.max(0,f.balance-outlook.low);
 const reserve=F.planningReserve(annual,expense,4)+drawdown;
 const budget=Math.floor(.4*Math.max(0,f.available-reserve));
 const result={reserve,budget,action:null,reason:'reserve'};
 if(!budget)return result;
 const due=a.projects.find(p=>p.ready&&enabled(p.target));
 if(due)return {...result,reason:'complete',target:due.target,cost:0,action:{type:'club-complete',project:due.id}};
 if(s.marketEvolution?.threads.length)return {...result,reason:'talks'};
 // Complete paid work first. Defer new orders until the first arrival or
 // the end of the opening window, whichever happens first.
 if(q.autoTransfers&&promotedSeason(s)&&B.transferWindow(s)===0&&T.canExpand(s,true)&&
    !s.marketBasic.deals.some(d=>d.season===seasonNumber(s)&&d.window===0&&d.in)&&
    promotionNeeds(s,transferProtection(s).bar))return {...result,budget:0,reason:'reinforce'};
 const orders=s.clubBasic.events.filter(e=>e.kind==='project'||e.kind==='staff-contract');
 if(day-(orders.at(-1)?.day??-Infinity)<45)return {...result,reason:'pause'};
 const start=(seasonNumber(s)-1)*B.SEASON_DAYS+1;
 const journal=s.clubBasic.events.filter(e=>e.day>=start);
 const projects=journal.filter(e=>e.kind==='project');
 const hires=journal.filter(e=>e.kind==='staff-contract');
 const closed=new Set(journal.filter(e=>e.kind==='downsizing').map(e=>e.target));
 const injured=user(s).players.filter(p=>B.status(s,p.id).injuryDays>0).length;
 const youth=user(s).players.filter(p=>p.age<=23).length;
 const options=[];
 function add(target,score,cost,commitment,action,upkeep=0){
  // Specialist contracts expire this season. Permanent upgrades carry upkeep forward.
  if(!closed.has(target))options.push({target,score,cost,commitment,action,upkeep});
 }
 if(projects.length<2){
  const scores={training:79,academy:q.autoAcademy?85:66,medical:injured>=2?99:55,
   stadium:91,coach:88,physio:injured>=2?100:75,scout:q.autoTransfers?70:48};
  for(const x of c.investments){
   const k=x.target;
   if(!enabled(k)||x.busy||x.cost===null)continue;
   if(k==='stadium'&&!(c.supporters>=c.capacity&&c.stadiumProjection?.paybackSeasons>0&&c.stadiumProjection.paybackSeasons<=5))continue;
   const repeat=projects.some(p=>staffProject(p.target)===staffProject(k));
   const score=scores[k]-12*(x.visibleLevel-(staffProject(k)?0:1))-(repeat?30:0);
   add(k,score,x.cost,x.cost+13*x.extraUpkeep,{type:'club-invest',target:k},x.extraUpkeep);
  }
  const v=c.services;
  if(q.autoCampus&&v&&!v.level&&!v.busy&&v.paybackSeasons>0&&v.paybackSeasons<=3)
   add('services',64,v.cost,v.cost+13*v.upkeep,{type:'club-invest',target:'services'},v.upkeep);
 }
 if(q.autoStaff&&hires.length<2&&start+B.SEASON_DAYS-1-day>=90){
  const focus=a.priority!=='balanced'?a.priority:youth*2>=user(s).players.length?'youth':'balanced';
  for(const [k,list,can] of [['coach',a.candidates,a.canContract],['physio',a.medicalCandidates,a.canMedicalContract]]){
   if(!can)continue;
   for(const p of list){
    const periods=Math.floor(p.endDay/F.PERIOD)-Math.floor(day/F.PERIOD);
    const score=k==='coach'?(p.focus===focus?84:43):injured>=2?88+p.skill:57-p.skill;
    add(k,score,p.fee,p.fee+periods*p.wage,{type:'staff-contract',id:p.id});
   }
  }
 }
 const pick=options.filter(x=>x.commitment<=budget&&
  f.available-x.cost>=drawdown+F.planningReserve(annual,expense,4,x.upkeep)).sort((a,b)=>b.score-a.score||a.commitment-b.commitment)[0];
 return pick?{...result,...pick,reason:'planned'}:{...result,reason:options.length?'reserve':'limit'};
}
function delegatedInvestment(s){
 const plan=investmentPlan(s);
 if(!plan?.action)return s;
 // Use the ordinary finance ledger, eligibility checks and due dates.
 const updated=runCommand(s,plan.action,true,undefined,'staff');
 if(F.available(updated)<plan.reserve)return s;
 updated.rev=s.rev;
 return updated;
}
function managementCommand(s,a){const q=s.managementBasic;if(a.type==='enable-management'){enableManagement(s);return;}if(!q)throw Error('managementBoundary');
 if(a.type==='management-read-all'){
  if(!managementIdle(s))throw Error('managementBoundary');
  if(!q.inbox.some(m=>!m.read))throw Error('managementMessage');
  for(const m of q.inbox)m.read=true;
  return;
 }
 if(a.type==='management-read'){if(!managementIdle(s)||typeof a.read!=='boolean')throw Error('managementBoundary');const m=q.inbox.find(x=>x.id===a.id);if(!m||m.read===a.read)throw Error('managementMessage');m.read=a.read;return;}
 if(!managementBoundary(s))throw Error('managementBoundary');
 if(a.type==='management-tactics'){staffDecision(s,a);return;}
 if(a.type==='management-captain'){if(a.id!==null&&!user(s).players.some(p=>p.id===a.id))throw Error('managementCaptain');q.captain=a.id;return;}
 if(a.type==='management-delegate'&&investmentKey(a.task)){
  if(!investmentControl(s)||typeof a.enabled!=='boolean'||Object.keys(a).some(k=>!['type','task','enabled'].includes(k)))throw Error('managementBoundary');
  const key=investmentKey(a.task);
  if(a.enabled)q[key]=true;else delete q[key];
  return;
 }
 if(a.type==='management-delegate'&&a.task==='transfers'){
  if(!transferDelegationAvailable(s)||typeof a.enabled!=='boolean')throw Error('managementBoundary');
  if(a.listReserves!==undefined&&(typeof a.listReserves!=='boolean'||!a.enabled))throw Error('managementBoundary');
  if(a.enabled)q.autoTransfers=true;else delete q.autoTransfers;
  if(a.listReserves)q.autoListing=true;else delete q.autoListing;
  return;
 }
 if(a.type==='management-delegate'&&a.task==='academy'){
  if(!academyDelegationAvailable(s)||typeof a.enabled!=='boolean')throw Error('managementBoundary');
  if(a.enabled)q.autoAcademy=true;else delete q.autoAcademy;
  return;
 }
 if(a.type==='management-delegate'&&a.task==='contracts'){
  if(!s.marketAdvanced||!s.finance||!['manual','review','auto'].includes(a.mode))throw Error('managementBoundary');
  if(a.mode==='manual')delete q.contractMode;else q.contractMode=a.mode;
  return;
 }
 if(a.type==='management-delegate'){if(!['lineup','training'].includes(a.task)||typeof a.enabled!=='boolean')throw Error('managementBoundary');q[a.task==='lineup'?'autoLineup':'autoTraining']=a.enabled;return;}
 if(a.type==='management-scout'){if(s.scoutingAdvanced)throw Error('scoutBoundary');const o=market(s).offers.find(x=>x.player.id===a.id);if(!o)throw Error('marketOffer');const day=B.clock(s).day;if(q.reports.some(x=>x.playerId===a.id&&x.day===day))throw Error('managementReport');const p=o.player;const window=managementWindow(s);q.reports.push({playerId:p.id,name:p.name,role:p.role,clubId:o.clubId,clubName:o.clubName,day,season:seasonNumber(s),ability:M.quality(p),potential:o.potentialEstimate.slice(),value:o.marketValue,fee:o.cost,source:'local-market-estimate',windowLastDay:window?.lastDay??null});if(q.reports.length>MANAGEMENT_REPORT_LIMIT)q.reports.shift();return;}
 throw Error('command');
}
function managementAdvance(before,s,a){const q=s.managementBasic;if(!q)return;const now=B.clock(s),prior=before?.managementBasic?before:null;const seasonChanged=!!prior&&seasonNumber(prior)!==now.season;
 if(seasonChanged)delete q.lastStaffPlan;
 if(a.type==='plan'||a.type==='formation'||!foundingManager(s)||seasonChanged&&q.tacticalDuty?.mode!=='auto')delete q.tacticalDuty;
 const add=(kind,ref,label='',amount=0,dueDay=null,detail='')=>{const id=JSON.stringify([now.day,kind,ref,dueDay,detail]);if(!q.inbox.some(m=>m.id===id))q.inbox.push({id,day:now.day,season:now.season,kind,ref,label,amount,dueDay,detail,read:false});};
 if(q.captain&&!user(s).players.some(p=>p.id===q.captain)){add('captain-left',q.captain,prior?user(prior).players.find(p=>p.id===q.captain)?.name||'':'');q.captain=null;}
 if(['lineup','recommend','formation','cup-lineup','cup-recommend','cup-formation'].includes(a.type))q.autoLineup=false;
 if(['squad-training','training-week','training-preset'].includes(a.type))q.autoTraining=false;
 // Only at a newly prepared fixture, or upon explicit opt-in. Never replace a manually confirmed XI at kickoff.
 const prepare=s.marketDay===undefined&&['next','season','cup-open','cup-next','enable-management'].includes(a.type),c=s.world?.current;
 const academyToggle=a.type==='management-delegate'&&a.task==='academy';
 if(q.autoAcademy&&(prepare||academyToggle)&&academyBoundary(s)){
  const candidate=academyPlan(s)?.candidate;
  if(candidate){
   academyCommand(s,{type:'academy-promote',id:candidate.id});
   graduateTraining(s);
   B.syncRegistration(before,s);
  }
 }
 if(q.autoLineup&&(prepare||academyToggle||a.type==='management-delegate'&&a.task==='lineup'&&a.enabled)){
  if(c?.status==='ready')c.lineup=recommended(s,cupTeam(c,USER),c.plan,[], B.cupDay(s,c),B.cupCompetition(c));
  else if(s.phase==='ready'&&fixture(s))s.lineup=delegatedLeagueXI(s);
 }
 if(q.autoTraining&&s.phase==='ready'&&!c&&(prepare||a.type==='management-delegate'&&a.task==='training'&&a.enabled)){const advice=trainingRecommendation(s);if(advice)Q.command(s,advice.action);delegatedWeek(s);}
 renewDelegated(s,a);
 // Only new facts. The live briefing remains a projection of unresolved matters; this is a bounded history.
 const oldWindow=prior&&managementWindow(prior),window=managementWindow(s);
 if(window&&(!oldWindow||oldWindow.window!==window.window||seasonChanged)&&marketStatus(s).open){
  // report -> ready may reopen the same window: the season/window key prevents duplicates while retained.
  const key=`${now.season}:${window.window}`;if(!q.inbox.some(m=>m.kind==='market'&&m.ref===key))add('market',key,'',0,window.lastDay);
 }
 if(!prior||seasonChanged){const expiring=user(s).players.filter(p=>s.squad.players[p.id].expires===now.season&&!T.activeLoan(s,p.id));if(expiring.length)add('contracts',String(now.season),'',expiring.length,now.season*365);}
 if(seasonChanged){const expired=user(prior).players.filter(p=>prior.squad.players[p.id].expires===seasonNumber(prior)&&!T.activeLoan(prior,p.id));if(expired.length)add('contracts-expired',String(seasonNumber(prior)),'',expired.length);}
 for(const p of user(s).players){const cur=s.basic.availability[p.id],old=prior?.basic.availability[p.id];if(!cur)continue;if(cur.until>now.day&&cur.until>(old?.until||0))add('injury',p.id,p.name,cur.until-now.day,cur.until);for(const comp of ['league','national','international'])if(cur[comp]&&!old?.[comp])add('suspension',p.id,p.name,0,null,comp);}
 const oldCup=prior?.world?.current;if(c?.status==='complete'&&(oldCup?.status!=='complete'||oldCup?.kind!==c.kind||oldCup?.season!==c.season)){const winner=c.rounds.at(-1)?.[0]?.winner;if(winner)add('cup-result',c.kind||'world',c.teams.find(t=>t.id===winner)?.name||winner,winner===USER?1:0);}
 if(s.phase==='complete'&&prior&&prior.phase!=='complete'){const result=summary(s);add('objective',String(result.promotionPlaces||1),'',result.rank);}
 if(q.inbox.length>MANAGEMENT_INBOX_LIMIT)q.inbox.splice(0,q.inbox.length-MANAGEMENT_INBOX_LIMIT);
}
function validateManagement(s){if(s.managementBasic===undefined)return;const q=s.managementBasic,day=B.clock(s).day,season=seasonNumber(s),ok=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,str=(x,len=256)=>typeof x==='string'&&x.length<=len,kind=['market','contracts','contracts-expired','injury','suspension','cup-result','captain-left','objective'];
 validateStaffDecisions(s,q);
 for(const key of ['autoCampus','autoStaff'])if(q?.[key]!==undefined&&(q[key]!==true||!investmentControl(s)))throw Error('managementState');
 if(q?.autoListing!==undefined&&(q.autoListing!==true||!q.autoTransfers))throw Error('managementState');
 if(q?.autoTransfers!==undefined&&(q.autoTransfers!==true||!transferDelegationAvailable(s)))throw Error('managementState');
 if(q?.autoAcademy!==undefined&&(q.autoAcademy!==true||!academyDelegationAvailable(s)))throw Error('managementState');
 if(q?.contractMode!==undefined&&(!s.marketAdvanced||!s.finance||!['review','auto'].includes(q.contractMode)))throw Error('managementState');
 if(!s.clubBasic||!q||q.version!==1||q.captain!==null&&!user(s).players.some(p=>p.id===q.captain)||typeof q.autoLineup!=='boolean'||typeof q.autoTraining!=='boolean'||!Array.isArray(q.inbox)||q.inbox.length>MANAGEMENT_INBOX_LIMIT||!Array.isArray(q.reports)||q.reports.length>MANAGEMENT_REPORT_LIMIT)throw Error('managementState');
 const ids=new Set(),reports=new Set();let lastDay=0;for(const m of q.inbox){if(!m||!kind.includes(m.kind)||!str(m.id,512)||m.id!==JSON.stringify([m.day,m.kind,m.ref,m.dueDay,m.detail])||ids.has(m.id)||!ok(m.day,Math.max(1,lastDay),day)||!ok(m.season,1,season)||m.season!==Math.floor((m.day-1)/365)+1||!str(m.ref)||!m.ref||!str(m.label)||!ok(m.amount,0,1000)||m.dueDay!==null&&!ok(m.dueDay,m.day,m.kind==='injury'?m.day+28:m.season*365)||!str(m.detail,32)||m.kind==='suspension'&&!['league','national','international'].includes(m.detail)||m.kind!=='suspension'&&m.detail!==''||typeof m.read!=='boolean')throw Error('managementState');ids.add(m.id);lastDay=m.day;}
 lastDay=0;for(const p of q.reports){if(!p||!str(p.playerId)||!p.playerId||!str(p.name)||!p.name||!M.roles.includes(p.role)||p.clubId!==null&&(!str(p.clubId)||!p.clubId)||p.clubName!==null&&!str(p.clubName)||!ok(p.day,Math.max(1,lastDay),day)||!ok(p.season,1,season)||p.season!==Math.floor((p.day-1)/365)+1||!ok(p.ability,15,95)||!Array.isArray(p.potential)||p.potential.length!==2||!ok(p.potential[0],p.ability,95)||!ok(p.potential[1],p.potential[0],95)||!ok(p.value,0,1e9)||!ok(p.fee,0,1e9)||p.source!=='local-market-estimate'||p.windowLastDay!==null&&!ok(p.windowLastDay,p.day,p.season*365)||reports.has(`${p.day}:${p.playerId}`))throw Error('managementState');reports.add(`${p.day}:${p.playerId}`);lastDay=p.day;}
}
function managementView(s){return s.managementBasic?{...copy(s.managementBasic),...(staffEligible(s)&&foundingManager(s)?{tacticalControl:true}:{}),...(investmentControl(s)?{investmentControl:true}:{}),...(transferDelegationAvailable(s)?{transferControl:true}:{}),canManage:managementBoundary(s),canRead:managementIdle(s),unread:s.managementBasic.inbox.filter(m=>!m.read).length}:null;}

function unchangedSelection(s,a){
 if(a.type==='market-list-sale')return Object.keys(a).length===3&&typeof a.listed==='boolean'&&T.saleListable(s,a.id)&&T.saleListed(s,a.id)===a.listed;
 if(a.type==='training-preset')return !s.managementBasic?.autoTraining&&Q.trainingPresetCanManage(s)&&Object.hasOwn(Q.trainingPresets,a.preset)&&Q.trainingPresetOf(s.squad.trainingEvolution.week)===a.preset;
 if(s.academyEvolution&&academyBoundary(s)&&a.type==='academy-training'&&YOUTH_FOCUSES.includes(a.focus))return s.academy.players.find(v=>v.player.id===a.id)?.youth.focus===a.focus;
 if(s.academyEvolution&&academyBoundary(s)&&a.type==='academy-lineup'&&a.id===undefined)return a.mode===s.academyEvolution.selection;
 if(a.type==='plan'&&s.managementBasic?.tacticalDuty)return false;
 if(s.basicEdition&&((a.type==='plan'&&s.phase==='ready')||(a.type==='cup-plan'&&s.phase==='complete'&&s.world?.current?.status==='ready'))){const plan=a.type==='plan'?s.tactics:s.world.current.plan;if(plan.advancedVersion===1)return JSON.stringify(M.checkPlan(a.plan))===JSON.stringify(plan);}

 if(s.basicEdition&&Q.canManage(s)){if(a.type==='training-week')return !s.managementBasic?.autoTraining&&Number.isInteger(a.day)&&a.day>=0&&a.day<7&&Q.sessions.includes(a.session)&&s.squad.trainingEvolution?.week[a.day]===a.session;if(a.type==='team-intensity')return s.squad.dynamics?.intensity===a.intensity&&Q.intensities.includes(a.intensity);if(a.type==='player-intensity')return Object.hasOwn(s.squad.players,a.id)&&['team',...Q.intensities].includes(a.intensity)&&(s.squad.players[a.id].intensity??'team')===a.intensity;}
 if(!s.basicEdition||!managementBoundary(s))return false;
 const q=s.managementBasic;
 if(a.type==='management-captain')return a.id===q.captain;
 if(a.type==='management-delegate'&&investmentKey(a.task))return investmentControl(s)&&typeof a.enabled==='boolean'&&Object.keys(a).length===3&&!!q[investmentKey(a.task)]===a.enabled;
 if(a.type==='management-delegate'&&a.task==='transfers')return transferDelegationAvailable(s)&&!!q.autoTransfers===a.enabled&&!!q.autoListing===(a.listReserves??false)&&(!Object.hasOwn(a,'listReserves')||a.enabled);
 if(a.type==='management-delegate'&&a.task==='academy')return academyDelegationAvailable(s)&&!!q.autoAcademy===a.enabled;
 if(a.type==='management-delegate')return ['lineup','training'].includes(a.task)&&typeof a.enabled==='boolean'&&q[a.task==='lineup'?'autoLineup':'autoTraining']===a.enabled;
 if(a.type==='squad-training')return !!s.squad&&!q.autoTraining&&a.focus===s.squad.teamFocus;
 if(a.type==='player-training')return !!s.squad&&Object.hasOwn(s.squad.players,a.id)&&a.focus===s.squad.players[a.id].focus;
 return false;
}
// R25.10: a read-only inventory and one atomic opt-in of currently available modules.
// Individual specializations remain an explicit player decision; no extra edition or save marker.
function advancedIntegration(s){
 if(s.basicEdition!==1)return null;
 const idle=s.phase==='ready'&&!s.world?.current;
 const row=(id,active,available)=>({id,active:!!active,available:!active&&idle&&!!available});
 return [row('development',s.squad?.developmentVersion===1,false),
 row('academy',s.academy,academyBoundary(s)),row('dynamics',s.squad?.dynamics,Q.canManage(s)),
 row('tactics',s.advancedTacticsVersion===1,true),row('match',s.matchEngineVersion===1,matchEngineBoundary(s)),
 row('market',s.marketAdvanced,T.negotiationBoundary(s)),row('scouting',s.scoutingAdvanced,T.scoutBoundary(s)),
 row('world',s.worldAdvanced,D.worldBoundary(s)),row('club',s.clubAdvanced,H.advancedBoundary(s))];
}
function activateAdvanced(s){
 const ids=advancedIntegration(s)?.filter(x=>x.available).map(x=>x.id)||[];
 if(!ids.length)throw Error('advancedBoundary');
 for(const id of ids){
  if(id==='academy')academyCommand(s,{type:'academy-start'});
  else if(id==='dynamics')Q.command(s,{type:'team-intensity',intensity:'normal'});
  else if(id==='tactics')s.tactics=selectedPlan(s,s.tactics,{...s.tactics,...M.advancedDefaults});
  else if(id==='match')s.matchEngineVersion=1;
  else if(id==='market')T.enableNegotiation(s);
  else if(id==='scouting')T.scoutCommand(s,{type:'scout-enable'});
  else if(id==='world')D.enableWorld(s);
  else if(id==='club')H.command(s,{type:'club-advanced-enable'});
 }
}
// Local product policy: enable available Advanced modules together at a safe league boundary.
// Legacy engine commands remain callable for historical fixtures and compatibility testing.
function prepareAdvanced(input,bumpRevision=true){
 // A cup boundary with no ongoing fixture is also safe for the sporting upgrade.
 if(input?.basicEdition===1&&input.phase==='complete'&&input.world?.current?.status==='ready'&&input.world.current.match===null&&input.matchEngineVersion===1&&input.advancedTacticsVersion===1&&input.world.current.plan?.advancedVersion===1&&(input.matchEvolution===undefined||!input.squad?.trainingEvolution)){validate(input);const s=copy(input);s.matchEvolution=1;if(s.squad&&!s.squad.trainingEvolution)Q.enableTrainingEvolution(s);if(bumpRevision)s.rev++;validate(s);return s;}
 if(input?.basicEdition!==1||input.phase!=='ready'||input.world?.current)return input;
 const rows=advancedIntegration(input),development=!!input.squad&&input.squad.developmentVersion!==Q.DEVELOPMENT_VERSION;
 const economy=F.economyBoundary(input),unified=T.unifiedBoundary(input),evolution=input.matchEvolution!==1,training=!!input.squad&&!input.squad.trainingEvolution,youthUpgrade=!input.academyEvolution,marketUpgrade=T.evolutionBoundary(input),worldUpgrade=!!input.marketEvolution&&!!input.worldAdvanced&&!!input.clubAdvanced&&!input.worldEvolution,balanceUpgrade=!!input.worldEvolution&&input.worldEvolution.balanceFromDay===undefined;
 if(!economy&&!unified&&!development&&!evolution&&!training&&!youthUpgrade&&!marketUpgrade&&!worldUpgrade&&!balanceUpgrade&&!rows.some(x=>x.available))return input;
 validate(input);const s=copy(input);
 if(rows.some(x=>x.available))activateAdvanced(s);
 if(development)s.squad.developmentVersion=Q.DEVELOPMENT_VERSION;
 if(economy)F.enableEconomy(s);
 if(unified)T.enableUnifiedAccounts(s);
 if(evolution&&s.matchEngineVersion===1&&s.advancedTacticsVersion===1)s.matchEvolution=1;
 if(training&&s.matchEvolution===1)Q.enableTrainingEvolution(s);
 if(youthUpgrade&&s.academy&&s.squad?.trainingEvolution)enableYouth(s);
 if(T.evolutionBoundary(s))T.enableEvolution(s);
 if(s.marketEvolution&&s.worldAdvanced&&s.clubAdvanced&&!s.worldEvolution)T.enableWorldEvolution(s);
 if(s.worldEvolution&&s.worldEvolution.balanceFromDay===undefined)s.worldEvolution.balanceFromDay=B.clock(s).day;
 if(bumpRevision)s.rev++;
 validate(s);return s;
}
// Product boundary: one profile, automatic atomic adoption, no gameplay switches.
// command()/create()/prepareAdvanced() retain their historical semantics for replay and QA.
const retiredMatchOptions=['matchRealism','chanceQuality','progression','teamShape','keeperSupport','unifiedMatchVersion','unified'];
function assertCurrentAction(a){if(a&&retiredMatchOptions.some(k=>Object.hasOwn(a,k)))throw Error('matchPolicy');}
function prepareCurrent(input,bumpRevision=true){
 const prepared=prepareAdvanced(input,false);
 const safe=prepared?.basicEdition===1&&!prepared.match&&!prepared.world?.current?.match&&(prepared.phase==='ready'&&!prepared.world?.current||prepared.phase==='complete');
 const eligible=safe;
 if(eligible&&prepared.unifiedMatchVersion!==1){validate(prepared);const s=copy(prepared);
  // Sporting migration is independent of the economic/world upgrade boundary.
  if(s.tactics.advancedVersion!==1)s.tactics=selectedPlan(s,s.tactics,{...s.tactics,...M.advancedDefaults});
  if(s.world?.current?.status==='ready'&&s.world.current.plan.advancedVersion!==1)s.world.current.plan=selectedPlan(s,s.world.current.plan,{...s.world.current.plan,...M.advancedDefaults});
  s.advancedTacticsVersion=1;s.matchEngineVersion=1;s.matchEvolution=1;s.matchRealismVersion=1;s.chanceQualityVersion=1;s.progressionVersion=1;s.teamShapeVersion=1;s.keeperSupportVersion=1;s.unifiedMatchVersion=1;if(bumpRevision)s.rev=input.rev+1;validate(s);return s;}
 if(prepared!==input&&bumpRevision){prepared.rev=input.rev+1;validate(prepared);}return prepared;
}
function createCurrent(options){
 if(options.rivalIntakeVersion!==undefined&&(![1,2].includes(options.rivalIntakeVersion)||options.backgroundD1Version!==1||options.academyPathVersion!==1))throw Error('rivalIntakeVersion');
 if(options.backgroundD1Version!==undefined&&(options.backgroundD1Version!==1||options.tacticalShapeVersion!==1||options.leagueStrengthVersion!==1||options.inauguralWorldVersion!==1))throw Error('backgroundD1Version');
 if(options.academyPathVersion!==undefined&&(options.academyPathVersion!==1||options.leagueStrengthVersion!==1||options.recruitmentVersion!==1))throw Error('academyPathVersion');
 if(options.starterTalksVersion!==undefined&&(options.starterTalksVersion!==1||options.retentionVersion!==1))throw Error('starterTalksVersion');
 if(options.promotionPlanVersion!==undefined&&(options.promotionPlanVersion!==1||options.retentionVersion!==1))throw Error('promotionPlanVersion');
 if(options.retentionVersion!==undefined&&(options.retentionVersion!==1||options.recruitmentVersion!==1))throw Error('retentionVersion');
 if(options.recruitmentVersion!==undefined&&(options.recruitmentVersion!==1||options.pyramidVersion!==1||
    options.inauguralWorldVersion!==1||options.nationalBlockVersion!==5||options.globalEconomyVersion!==1))throw Error('recruitmentVersion');
 if(options.nationalBlockVersion!==undefined&&options.inauguralWorldVersion!==1)throw Error('nationalBlockVersion');
 const s=prepareCurrent(create({...options,basic:true,finance:true,squad:true,marketBasic:true,competitionBasic:true,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,basicEdition:1,advancedDefaults:true}),false);
 // Only a freshly founded production career adopts the inaugural policy.
 // The historical createCurrent entry without this profile stays replay-compatible.
 if(options.inauguralWorldVersion!==undefined){
  if(options.inauguralWorldVersion!==1)throw Error('inauguralWorldVersion');
  Object.assign(s,{inauguralWorldVersion:1,domesticGovernanceFromSeason:1,continentalGovernanceFromSeason:1,globalGovernanceFromSeason:1,calendarGovernanceFromSeason:1,worldCupBerthsFromSeason:2});
  s.foreignCupArchive={fromSeason:1,seasons:[]};
  s.worldChronologyFromSeason=1;
  if(options.recruitmentVersion===1)s.recruitmentVersion=1;
  if(options.retentionVersion===1)s.retentionVersion=1;
  if(options.academyPathVersion===1)s.academyPathVersion=1;
  if(options.starterTalksVersion===1)s.starterTalksVersion=1;
  if(options.promotionPlanVersion===1)s.promotionPlanVersion=1;
  if(options.clubAppealVersion===1)s.worldEvolution.clubAppealVersion=1;
  // BAL-01b: tactical trade-offs for careers founded from the interface (see AGENTS §9).
  if(options.tacticDepthVersion!==undefined){if(options.tacticDepthVersion!==1)throw Error('tacticDepthVersion');s.tacticDepthVersion=1;}
  if(options.tacticalContextVersion!==undefined){if(options.tacticalContextVersion!==1||options.balanceCD!==1)throw Error('tacticalContextVersion');s.tacticalContextVersion=1;}
  if(options.tacticalShapeVersion!==undefined){if(options.tacticalShapeVersion!==1||s.tacticalContextVersion!==1)throw Error('tacticalShapeVersion');s.tacticalShapeVersion=1;}
  if(options.balanceCD!==undefined){if(options.balanceCD!==1||s.tacticDepthVersion!==1)throw Error('balanceCD');s.balanceCD=1;}
  if(options.backgroundD1Version===1)s.backgroundD1Version=1;
  if(options.rivalIntakeVersion!==undefined)s.rivalIntakeVersion=options.rivalIntakeVersion;
  if(options.rpgVersion!==undefined){if(options.rpgVersion!==1)throw Error('rpgVersion');s.rpgVersion=1;}
  if(options.nationalBlockVersion!==undefined){if(![1,2,3,4,5].includes(options.nationalBlockVersion))throw Error('nationalBlockVersion');s.nationalBlockFromSeason=1;if(options.nationalBlockVersion>=2)s.nationalInterleaveFromSeason=1;if(options.nationalBlockVersion>=3)s.continentalInterleaveFromSeason=1;if(options.nationalBlockVersion>=4)s.continentalAIFromSeason=1;if(options.nationalBlockVersion===5)s.followOnFromSeason=1;}
  validate(s);
  if(s.rpgVersion===1)rpgObserve(null,s);
 }
 return s;
}
// Appearance is a current-career transaction, not a sporting advance or an upgrade.
function changeClubAppearance(input,a){
 validate(input);
 if(!a||Object.keys(a).length!==3||typeof a.color!=='string'||!/^#[0-9a-f]{6}$/i.test(a.color)||!validClubIdentity(a.identity))throw Error('clubIdentity');
 const s=copy(input);s.color=a.color;s.identity=copy(a.identity);s.rev++;validate(s);return s;
}
// A local simulation owns the decoded input until its single command
// finishes. Never accept a caller's "already validated" state or flag.
function simulationAction(type){return ['kickoff','next','bye','cup-kickoff','cup-next','world-next'].includes(type);}
// Retain one immutable JSON payload for the duration of a simulation
// batch only. Never reuse an exposed object or trust a revision number.
const batchSnapshots=new WeakMap();
function openSimulation(raw,batch){
 const grouped=batch!==null&&typeof batch==='object';
 const last=grouped?batchSnapshots.get(batch):null;
 if(grouped)batchSnapshots.delete(batch);
 const same=last&&last.text===raw;
 // Only an exact match for the preceding validated engine output can skip
 // input validation. Every result still passes validate before caching.
 const before=same?JSON.parse(last.payload):unpack(raw);
 const decoded={state:before,payload:same?last.payload:null};
 let consumed=false;
 return Object.freeze({rev:before.rev,clubId:before.clubId,run(action){
  if(consumed)throw Error('conflict');
  consumed=true;
  const a=copy(action);
  if(!simulationAction(a.type))throw Error('command');
  const next=rpgObserve(before,runCurrent(before,a,decoded));
  // command validates the result. Encode it here, before any references
  // are returned. No state object is shared with the next transaction.
  const payload=JSON.stringify(next),text=encodeValidated(next,payload);
  if(grouped)batchSnapshots.set(batch,{text,payload});
  return {before,next,text};
 }});
}
// RPG-01: progresia vizibilă (js/mfw-rpg.js). Doar carierele cu rpgVersion:1; regulile jocului rămân aceleași.
const rpgApi={seasonNumber,seasonPlayers,user,summary,finance:s=>F.view(s),managerProfile};
function rpgLayer(){return globalThis.MFWRPG||(typeof require==='function'?require('./mfw-rpg.js'):null);}
function rpgObserve(before,after){if(after?.rpgVersion!==1)return after;const R=rpgLayer();return R?R.observe(rpgApi,before,after):after;}
function commandCurrent(input,action){return rpgObserve(input,runCurrent(input,action));}
function runCurrent(input,action,decoded,record=false){
 if(action?.type==='manager-calendar'){
  if(input.coaching?.live)throw Error('clock');
  const step=simulationStep(input),command=step.action??(step.stop==='season'?{type:'season'}:null);
  if(!command)throw Error('command');
  return cupCalendar(input,command);
 }
 if(action?.type==='manager-live')return appointmentLive(input,action);
 if(input.coaching?.live&&!record)throw Error('clock');
 assertCurrentAction(action);
 if(['manager-extend','manager-sign','manager-resign','manager-return','manager-plan','manager-lineup','manager-training','manager-promote','manager-invest','manager-trade','manager-renew'].includes(action?.type))return managerDecision(input,action);
 if(['dynasty-nominate','dynasty-cancel','dynasty-promise'].includes(action?.type))return dynastyDecision(input,action);
 if(action?.type==='club-rival'){
  if(!input.journey||action.id!==null&&!rivalAllowed(input,action.id))throw Error('command');
  const next=copy(input);
  if(action.id===null)delete next.journey.localRival;else next.journey.localRival=action.id;
  next.rev++;validate(next);return next;
 }
 if(action?.type==='club-identity')return changeClubAppearance(input,action);
 let s=prepareCurrent(input,false);let a=action;if(s.unifiedMatchVersion===1&&!domesticActive(s)&&a?.type==='cup-open'&&(a.kind??eligibleCups(s)[0])==='national'&&eligibleCups(s).includes('national')){s=copy(s);s.domesticGovernanceFromSeason=seasonNumber(s);}
 if(s.unifiedMatchVersion!==1&&['start','kickoff','bye','cup-open','cup-kickoff'].includes(a?.type))throw Error('legacyMatchArchive');
 if(s.unifiedMatchVersion===1&&['start','kickoff','cup-kickoff'].includes(a?.type)&&a.assistantMode===undefined)a={...a,assistantMode:'auto'};
 let result=runCommand(s,a,true,decoded,'manager',record);
 if(result.managementBasic?.autoTransfers&&['next','cup-next'].includes(a.type))result=delegatedTransfer(result);
 if(result.managementBasic?.autoListing&&(['next','cup-next','season'].includes(a.type)||a.type==='management-delegate'&&a.task==='transfers')){
  refreshReserveListing(result);
  validate(result);
 }
 if((result.managementBasic?.autoCampus||result.managementBasic?.autoStaff)&&['next','cup-next','season'].includes(a.type))
  result=delegatedInvestment(result);
 const next=prepareCurrent(result,false);
 if(decoded&&next!==result)validate(next);
 // Automatic adoption only on a completed-season boundary. Never touch an old draw.
 if(a?.type==='season'&&domesticActive(s)&&!continentalActive(s)&&D.enabled(next,seasonNumber(s))){next.continentalGovernanceFromSeason=seasonNumber(next);validate(next);}if(a?.type==='season'&&continentalActive(s)&&!globalActive(s)){next.globalGovernanceFromSeason=seasonNumber(next);validate(next);}if(a?.type==='season'&&globalActive(s)&&!B.seededCalendar(s)){next.calendarGovernanceFromSeason=seasonNumber(next);validate(next);}if(a?.type==='season'&&continentalActive(next)&&next.worldCupBerthsFromSeason===undefined){next.worldCupBerthsFromSeason=seasonNumber(next);validate(next);}if(a?.type==='season'&&next.inauguralWorldVersion===1&&next.worldChronologyFromSeason===undefined){next.worldChronologyFromSeason=seasonNumber(next);validate(next);}return next;
}
function chooseAssistant(s,a){
 if(a.assistantMode===undefined||a.assistantMode==='manual')return undefined;
 if(!['auto','semi'].includes(a.assistantMode)||s.matchEvolution!==1||s.unifiedMatchVersion!==1&&s.worldEvolution?.balanceFromDay===undefined)throw Error('assistantMode');
 s.assistantVersion=1;s.tacticalVersion=1;return a.assistantMode;
}
function coachMatch(m,side,a){
 if(a.acceptAssistant!==undefined){if(a.acceptAssistant!==true||a.plan!==undefined||a.changes!==undefined||a.duties!==undefined)throw Error('assistantAdvice');const advice=M.assistantAdvice(m);if(!advice)throw Error('assistantAdvice');return M.coach(m,side,advice.plan,advice.changes,{});}
 return M.coach(m,side,a.plan??m[side].plan,a.changes||[],a.duties||{});
}
// WLIVE-14A: previously founded inaugural careers may adopt the full calendar at a legal season boundary. Preserve historical policies and all existing archives.
const calendarMarkers=['nationalBlockFromSeason','nationalInterleaveFromSeason','continentalInterleaveFromSeason','continentalAIFromSeason','followOnFromSeason'];
function calendarUpgradeAvailable(s){return s?.inauguralWorldVersion===1&&s.unifiedMatchVersion===1&&s.phase==='complete'&&calendarMarkers.every(k=>s[k]===undefined)&&progression(s).action.type==='season';}
function command(input,action,currentPolicy=false){return runCommand(input,action,currentPolicy);}
function runCommand(input,action,currentPolicy,decoded,actor='manager',record=false){
 if(input?.coaching?.live&&!record)throw Error('clock');
 if(input?.unifiedMatchVersion===1)assertCurrentAction(action);
 const owned=decoded&&input===decoded.state;
 if(!owned)validate(input);
 // Only canonical engine output can replace the JSON copy. Imports,
 // upgrades and public commands retain the original normalization.
 const s=owned&&decoded.payload?JSON.parse(decoded.payload):copy(input);
 const a=action?.type==='market-accept'?T.acceptStandardOffer(s,action):action?.type==='market-confirm'?T.confirmEvolution(input,action):action||{};if(a.calendarUpgrade!==undefined&&(!currentPolicy||a.type!=='season'||a.calendarUpgrade!==5||!calendarUpgradeAvailable(s)))throw Error('calendarUpgrade');if((s.world?.current?.kind==='national-super'||inNationalBlock(s)||inContinentalWindow(s))&&['start','kickoff','bye','next','advance','finish','lineup','recommend','formation','plan','season'].includes(a.type))throw Error('cupActive');if(a.assistantMode!==undefined&&!['start','kickoff','cup-kickoff'].includes(a.type)||a.acceptAssistant!==undefined&&!['advance','cup-advance'].includes(a.type))throw Error('assistantMode');
 if(a.marketDays!==undefined&&a.type!=='next'||s.marketDay!==undefined&&['start','kickoff','bye','cup-open'].includes(a.type))throw Error('marketTime');
 if(a.matchRealism!==undefined){
  const league=['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current&&(a.type==='bye'?!fixture(s)&&s.round<s.schedule.length:!!fixture(s));
  const cup=a.type==='cup-kickoff'&&s.phase==='complete'&&s.world?.current?.status==='ready'&&!!cupFixture(s);
  if(a.matchRealism!==1||s.matchEvolution!==1||s.worldEvolution?.balanceFromDay===undefined||!league&&!cup)throw Error('matchRealism');
  s.matchRealismVersion=1;
 }
 if(a.chanceQuality!==undefined){
  const league=['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current&&(a.type==='bye'?!fixture(s)&&s.round<s.schedule.length:!!fixture(s));
  if(a.chanceQuality!==1||s.matchRealismVersion!==1||s.matchEvolution!==1||!league)throw Error('chanceQuality');
  s.chanceQualityVersion=1;
 }
 if(a.progression!==undefined){
  const league=['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current&&(a.type==='bye'?!fixture(s)&&s.round<s.schedule.length:!!fixture(s));
  if(a.progression!==1||s.matchRealismVersion!==1||s.matchEvolution!==1||!league)throw Error('progression');
  s.progressionVersion=1;
 }
 if(a.teamShape!==undefined){
  const league=['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current&&(a.type==='bye'?!fixture(s)&&s.round<s.schedule.length:!!fixture(s));
  if(a.teamShape!==1||s.progressionVersion!==1||s.matchRealismVersion!==1||s.matchEvolution!==1||!league)throw Error('teamShape');
  s.teamShapeVersion=1;
 }
 if(a.keeperSupport!==undefined){
  const league=['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current&&(a.type==='bye'?!fixture(s)&&s.round<s.schedule.length:!!fixture(s));
  if(a.keeperSupport!==1||s.teamShapeVersion!==1||s.matchEvolution!==1||!league)throw Error('keeperSupport');
  s.keeperSupportVersion=1;
 }
 // UAT11/12: league advance or opening national Super Cup; historical post-league cup replay must remain exact.
 if(currentPolicy&&((['start','kickoff','bye'].includes(a.type)&&s.phase==='ready'&&!s.world?.current)||(a.type==='cup-kickoff'&&s.phase==='ready'&&s.round===0&&s.world?.current?.kind==='national-super'&&s.world.current.status==='ready')))H.ensureSponsor(s);
 if(['market-propose','market-counter','market-cancel'].includes(a.type)){T.evolutionCommand(s,a);}else if(a.type==='academy-training'||a.type==='academy-lineup'){youthCommand(s,a);}else if(a.type==='advanced-enable'){activateAdvanced(s);}else if(a.type==='world-enable'){D.enableWorld(s);}else if(['scout-enable','scout-order'].includes(a.type)){T.scoutCommand(s,a);}else if(a.type==='market-advanced-enable'){T.enableNegotiation(s);}else if(a.type==='match-engine-enable'){if(!matchEngineBoundary(s))throw Error('matchEngine');s.matchEngineVersion=1;}else if(['academy-start','academy-promote'].includes(a.type))academyCommand(s,a);else if(a.type==='enable-registration')B.enableRegistration(s);else if(a.type==='registration-set')B.registrationCommand(s,a);else if(a.type==='enable-terms')T.enableTerms(s);else if(a.type==='enable-roster')T.enableRoster(s);else if(a.type==='enable-management'||['management-tactics','management-captain','management-delegate','management-read','management-read-all','management-scout'].includes(a.type))managementCommand(s,a);
 else if(typeof a.type==='string'&&a.type.startsWith('cup-'))cupCommand(s,a);
 else if(a.type==='enable-basic'){B.enable(s);}
 else if(a.type==='enable-finance'){enableFinance(s);}
 else if(a.type==='enable-squad'){Q.enable(s);}
 else if(a.type==='enable-market'){T.enable(s);}
 else if(a.type==='enable-competition'){D.enable(s);}
 else if(a.type==='enable-club'){H.enable(s);}
 else if(['club-advanced-enable','club-invest','club-complete','club-downsize','staff-focus','staff-contract','club-sponsor','club-partners','club-community'].includes(a.type)){H.command(s,a);}
 else if(['market-buy','market-sell','market-free','market-loan','market-watch','market-list-sale','market-decline'].includes(a.type)){T.command(s,a,actor);}
 else if(s.marketBasic&&['market-sign','recruit'].includes(a.type))throw Error('marketOffer');
 else if(['squad-training','player-training','team-intensity','player-intensity','training-week','training-preset','player-talk','renew-contract','renew-expiring'].includes(a.type)){if(s.marketBasic&&a.type==='renew-contract'&&T.activeLoan(s,a.id))throw Error('marketLoan');Q.command(s,a);}
 else if(a.type==='lineup'&&s.phase==='ready'){s.lineup=validXI(s,user(s),a.xi,s.tactics,B.leagueDay(s),'league');}
 else if(a.type==='recommend'&&s.phase==='ready'){s.lineup=recommended(s,user(s),s.tactics,[], B.leagueDay(s),'league');}
 else if(a.type==='formation'&&s.phase==='ready'){const f=a.formation;if(!Object.hasOwn(M.formations,f))throw Error('formation');s.tactics=M.checkPlan({...s.tactics,formation:f});s.lineup=recommended(s,user(s),s.tactics,s.lineup,B.leagueDay(s),'league');s.tacticalVersion=1;}
 else if(a.type==='plan'&&s.phase==='ready'){s.tactics=selectedPlan(s,s.tactics,a.plan);}
 else if(a.type==='start'&&s.phase==='ready'&&fixture(s)){const mode=chooseAssistant(s,a);s.match=M.playHalf(setupMatch(s,fixture(s),matchBalance(s),1,s.matchEvolution===1,mode));s.phase='half';}
 else if(a.type==='kickoff'&&s.phase==='ready'&&fixture(s)){s.sportVersion=3;
 const live=s.coaching?.live;
 if(live&&[live.home.id,live.away.id].includes(USER)){
  M.rand(s);
  s.coaching.duel={club:s.coaching.current.club,season:seasonNumber(s),round:s.round+1};
  finalizeRound(s,live);
 }else{
 const m=M.advance(setupMatch(s,fixture(s),matchBalance(s),1,s.matchEvolution===1,chooseAssistant(s,a)),a.mode??'step');if(M.minute(m)===90)finalizeRound(s,m);else{s.match=m;s.phase=M.minute(m)===45?'half':'live';}}}
 else if(a.type==='advance'&&['live','half'].includes(s.phase)){const side=userSide(s);s.sportVersion=3;let m=coachMatch(s.match,side,a);if(m.spatialVersion===1&&M.shapeOf(m[side].plan)!=='4-3-3')s.tacticalVersion=1;m=M.advance(m,a.mode??'step');if(M.minute(m)===90)finalizeRound(s,m);else{s.match=m;s.phase=M.minute(m)===45?'half':'live';}}
 else if(a.type==='finish'&&s.phase==='half'){const side=userSide(s);let m=s.match.spatialVersion===1?M.coach(s.match,side,a.plan,a.changes||[],a.duties||{}):M.intervene(s.match,side,a.plan,a.changes||[]);if(m.spatialVersion===1&&M.shapeOf(m[side].plan)!=='4-3-3')s.tacticalVersion=1;m=M.playHalf(m);finalizeRound(s,m);}
 else if(a.type==='bye'&&s.phase==='ready'&&!fixture(s)&&s.round<s.schedule.length){finalizeRound(s,null);}
 else if(a.type==='next'&&a.marketDays!==undefined){
  moveMarketTime(input,s,a.marketDays);
  s.phase='ready';s.match=null;
 }
 else if(a.type==='next'&&s.phase==='report'){const due=nationalBlockDue(s);s.phase=s.round===s.schedule.length?'complete':'ready';s.match=null;if(due)enterNationalWindow(s);if(!s.basicEdition)T.aiWindow(s);}
 else if(a.type==='world-next'&&followOnActive(s)){advanceFollowOn(s);}
 else if(a.type==='season'&&s.phase==='complete'){preseason(s);resumeAppointment(s);if(a.calendarUpgrade===5)for(const k of calendarMarkers)s[k]=seasonNumber(s);B.newSeason(s);}
 else if(a.type==='recruit'){recruit(s,a);}
 else if(a.type==='market-sign'){marketSign(s,a);}
 else throw Error('command');if(['next','cup-next'].includes(a.type))enterContinentalWindows(s);if(s.basic){if(a.type==='market-sign'||a.type==='recruit')delete s.basic.availability[a.out];if(a.type==='season'&&superParticipants(s)){B.syncRegistration(input,s);}else{B.prune(s);B.syncRegistration(input,s);if(s.registrationBasic&&['next','season','cup-next','cup-open'].includes(a.type))B.serviceDeferred(s);syncLineup(s);}}H.advance(input,s,currentPolicy,(home,away,cup)=>matchInterest(input,home,away,cup?input.world?.current:null).boost);academyAdvance(input,s);if(a.type==='season'&&domesticActive(s)&&superParticipants(s)){openDomesticSuper(s);B.prune(s);B.serviceDeferred(s);syncLineup(s);}Q.advance(input,s,a);if(s.academyEvolution&&a.type==='academy-promote')graduateTraining(s);F.advance(input,s,a,Q);T.billHosts(input,s,D.worldMembership);T.advanceAccounts(input,s);if(s.basicEdition&&a.type==='next'&&s.marketDay===undefined){T.aiWindow(s);T.syncContracts(s);}T.advanceEvolution(input,s);T.syncHostBooks(s);hostKnockouts(input,s);advanceHost(s,record&&record!==true?record:null);settleContinentalAI(s);if(a.type==='next'&&s.phase==='complete'&&B.nationalBlockActive(s)){sealContinentalBackground(s);sealGlobalBackground(s);}if(a.type==='cup-next'&&s.world?.current?.status==='complete'){if(s.world.current.kind==='national')sealContinentalBackground(s);else if(continentalKind(s.world.current.kind))sealEuropeanSuper(s);sealGlobalBackground(s);}if(s.dynasty)dynastyAdvance(input,s);s.rev++;managementAdvance(input,s,a);Q.syncAIPreparation(s);validate(s);return s;}
function checkRegistrationMatch(s,m,live,comp,day){for(const k of ['home','away']){const side=m[k];if(side.absentRoles!==undefined&&(!s.registrationBasic||side.id!==USER))bad();if(s.registrationBasic&&live&&side.id===USER){const base=B.matchRoster(s,user(s),comp),expected=B.restriction(s,base,day,comp).absentRoles||[];if(JSON.stringify(side.absentRoles||[])!==JSON.stringify(expected))bad();}}}
function validate(s){const previous=validationScope;validationScope={state:s,values:new Map()};try{return validateState(s);}finally{validationScope=previous;}}
function validateState(s){
 if(s?.leagueStrengthVersion!==undefined&&(s.leagueStrengthVersion!==1||s.pyramidVersion!==1))bad();
 if(s?.promotionPlanVersion!==undefined&&(s.promotionPlanVersion!==1||s.retentionVersion!==1))bad();
 if(s?.academyPathVersion!==undefined&&(s.academyPathVersion!==1||s.leagueStrengthVersion!==1||s.recruitmentVersion!==1||!s.academyEvolution||!s.worldEvolution))bad();
 if(s?.starterTalksVersion!==undefined&&(s.starterTalksVersion!==1||s.retentionVersion!==1))bad();
 if(s?.retentionVersion!==undefined&&(s.retentionVersion!==1||s.recruitmentVersion!==1))bad();
 if(s?.recruitmentVersion!==undefined&&(s.recruitmentVersion!==1||s.pyramidVersion!==1||
    s.inauguralWorldVersion!==1||s.followOnFromSeason!==1||s.globalEconomyVersion!==1))bad();
 if(s?.pyramidVersion!==undefined&&(s.pyramidVersion!==1||s.basicEdition!==1||!s.journey))bad();
 if(s?.rivalIntakeVersion!==undefined&&(![1,2].includes(s.rivalIntakeVersion)||s.backgroundD1Version!==1||s.academyPathVersion!==1))bad();
 if(s?.backgroundD1Version!==undefined&&(s.backgroundD1Version!==1||s.tacticalShapeVersion!==1||s.leagueStrengthVersion!==1||s.inauguralWorldVersion!==1))bad();
 if(s?.tacticalShapeVersion!==undefined&&(s.tacticalShapeVersion!==1||s.tacticalContextVersion!==1))bad();
 if(s?.tacticalContextVersion!==undefined&&(s.tacticalContextVersion!==1||s.balanceCD!==1||s.unifiedMatchVersion!==1))bad();
 if(s?.balanceCD!==undefined&&(s.balanceCD!==1||s.tacticDepthVersion!==1))bad();
 if(s?.journey?.localRival!==undefined&&!rivalAllowed(s,s.journey.localRival))bad();
 validateCoaching(s);
 if(s.marketDay!==undefined&&(!Number.isSafeInteger(s.marketDay)||s.phase!=='ready'||!marketTime(s)||s.marketDay<=B.leagueDay(s,s.round-1)))bad();
 if(s?.followOnFromSeason!==undefined&&(!Number.isSafeInteger(s.followOnFromSeason)||s.followOnFromSeason!==s.continentalAIFromSeason))bad();if(s?.continentalAIFromSeason!==undefined&&(!Number.isSafeInteger(s.continentalAIFromSeason)||s.continentalAIFromSeason!==s.continentalInterleaveFromSeason))bad();if(s?.continentalInterleaveFromSeason!==undefined&&(!Number.isSafeInteger(s.continentalInterleaveFromSeason)||s.continentalInterleaveFromSeason!==s.nationalInterleaveFromSeason))bad();if(s?.nationalInterleaveFromSeason!==undefined&&(!Number.isSafeInteger(s.nationalInterleaveFromSeason)||s.nationalInterleaveFromSeason!==s.nationalBlockFromSeason))bad();if(s?.nationalBlockFromSeason!==undefined&&(s.inauguralWorldVersion!==1||!Number.isSafeInteger(s.nationalBlockFromSeason)||s.nationalBlockFromSeason<1||s.nationalBlockFromSeason>seasonNumber(s)||!B.nationalBlockActive(s)))bad();if(s?.worldChronologyFromSeason!==undefined&&(s.inauguralWorldVersion!==1||!Number.isSafeInteger(s.worldChronologyFromSeason)||s.worldChronologyFromSeason<1||s.worldChronologyFromSeason>seasonNumber(s)))bad();if(s?.inauguralWorldVersion!==undefined&&(s.inauguralWorldVersion!==1||s.domesticGovernanceFromSeason!==1||s.continentalGovernanceFromSeason!==1||s.globalGovernanceFromSeason!==1||s.calendarGovernanceFromSeason!==1||s.worldCupBerthsFromSeason!==2||s.unifiedMatchVersion!==1||!D.enabled(s,1)||seasonNumber(s)>1&&!s.world))bad();if(s?.worldCupBerthsFromSeason!==undefined&&(!Number.isSafeInteger(s.worldCupBerthsFromSeason)||!continentalActive(s,s.worldCupBerthsFromSeason)||s.worldCupBerthsFromSeason>seasonNumber(s)&&!inauguralEdition(s,1)))bad();if(s?.globalEconomyVersion!==undefined&&(s.globalEconomyVersion!==1||s.globalCapitalVersion!==1))bad();if(s?.globalCapitalVersion!==undefined&&(s.globalCapitalVersion!==1||s.basicEdition!==1||s.finance?.openingDay!==1||s.marketBasic?.openingDay!==1||s.finance.openingCash!==T.globalOpeningCapital(s.country,null,s)))bad();if(s?.calendarGovernanceFromSeason!==undefined&&!inauguralEdition(s,1)&&(!Number.isSafeInteger(s.calendarGovernanceFromSeason)||!globalActive(s,s.calendarGovernanceFromSeason-1)||s.calendarGovernanceFromSeason>seasonNumber(s)))bad();if(s?.globalGovernanceFromSeason!==undefined&&!inauguralEdition(s,1)&&(!Number.isSafeInteger(s.globalGovernanceFromSeason)||!continentalActive(s,s.globalGovernanceFromSeason-1)||s.globalGovernanceFromSeason>seasonNumber(s)))bad();if(s?.continentalGovernanceFromSeason!==undefined&&!inauguralEdition(s,1)&&(!Number.isSafeInteger(s.continentalGovernanceFromSeason)||s.continentalGovernanceFromSeason<=s.domesticGovernanceFromSeason||!domesticActive(s,s.continentalGovernanceFromSeason-1)||s.continentalGovernanceFromSeason>seasonNumber(s)||!D.enabled(s,s.continentalGovernanceFromSeason-1)))bad();if(s?.domesticGovernanceFromSeason!==undefined&&(!Number.isSafeInteger(s.domesticGovernanceFromSeason)||s.domesticGovernanceFromSeason<1||s.domesticGovernanceFromSeason>seasonNumber(s)||s.unifiedMatchVersion!==1||!D.enabled(s,s.domesticGovernanceFromSeason)))bad();if(s?.unifiedMatchVersion!==undefined&&(s.unifiedMatchVersion!==1||s.basicEdition!==1||s.matchRealismVersion!==1||s.chanceQualityVersion!==1||s.progressionVersion!==1||s.teamShapeVersion!==1||s.keeperSupportVersion!==1))bad();for(const m of [s?.match,s?.world?.current?.match].filter(Boolean))if(m.unifiedMatchVersion!==s.unifiedMatchVersion)bad();if(s?.keeperSupportVersion!==undefined&&(s.keeperSupportVersion!==1||s.teamShapeVersion!==1))bad();if(s?.match&&s.match.keeperSupportVersion!==s.keeperSupportVersion)bad();if(s?.world?.current?.match&&s.world.current.match.keeperSupportVersion!==(s.unifiedMatchVersion===1?s.keeperSupportVersion:undefined))bad();if(s?.teamShapeVersion!==undefined&&(s.teamShapeVersion!==1||s.progressionVersion!==1||s.matchRealismVersion!==1))bad();if(s?.match&&s.match.teamShapeVersion!==s.teamShapeVersion)bad();if(s?.world?.current?.match&&s.world.current.match.teamShapeVersion!==(s.unifiedMatchVersion===1?s.teamShapeVersion:undefined))bad();if(s?.progressionVersion!==undefined&&(s.progressionVersion!==1||s.matchRealismVersion!==1))bad();if(s?.match&&s.match.progressionVersion!==s.progressionVersion)bad();if(s?.world?.current?.match&&s.world.current.match.progressionVersion!==(s.unifiedMatchVersion===1?s.progressionVersion:undefined))bad();if(s?.chanceQualityVersion!==undefined&&(s.chanceQualityVersion!==1||s.matchRealismVersion!==1))bad();if(s?.match&&s.match.chanceQualityVersion!==s.chanceQualityVersion)bad();if(s?.world?.current?.match&&s.world.current.match.chanceQualityVersion!==(s.unifiedMatchVersion===1?s.chanceQualityVersion:undefined))bad();if(s?.matchRealismVersion!==undefined&&(s.matchRealismVersion!==1||s.matchEvolution!==1||s.unifiedMatchVersion!==1&&s.worldEvolution?.balanceFromDay===undefined))bad();for(const [m,venue] of [[s?.match,'league'],[s?.world?.current?.match,'neutral']])if(m?.realismVersion!==undefined&&(m.realismVersion!==1||s.matchRealismVersion!==1||m.spatialVersion!==1||m.venue!==venue))bad();if(s?.assistantVersion!==undefined&&(s.assistantVersion!==1||s.matchEvolution!==1||s.unifiedMatchVersion!==1&&s.worldEvolution?.balanceFromDay===undefined))bad();for(const m of [s?.match,s?.world?.current?.match].filter(Boolean))if(m.assistantMode!==undefined&&(s.assistantVersion!==1||m.spatialVersion!==1))bad();if(s?.matchEvolution!==undefined&&(s.matchEvolution!==1||s.matchEngineVersion!==1||s.advancedTacticsVersion!==1||s.basicEdition!==1))bad();if(s?.matchEngineVersion!==undefined&&(s.matchEngineVersion!==1||s.basicEdition!==1))bad();if(s?.advancedTacticsVersion!==undefined&&(s.advancedTacticsVersion!==1||s.basicEdition!==1))bad();const tacticalPlans=[s?.tactics,s?.world?.current?.plan];for(const m of [s?.match,s?.world?.current?.match].filter(Boolean))for(const k of ['home','away']){const side=m[k];if((m.spatialVersion===1)!==(s.matchEvolution===1)||m.spatialVersion!==undefined&&m.spatialVersion!==1)bad();if(m.engineVersion!==undefined&&(m.engineVersion!==1||s.matchEngineVersion!==1||JSON.stringify(m.aiSides)!==JSON.stringify(['home','away'].filter(x=>m[x]?.id!==reportOwner(s,m))))||m.engineVersion===undefined&&(m.aiSides!==undefined||s.matchEngineVersion===1))bad();if(side?.id!==USER){if(side?.plan?.advancedVersion!==undefined&&m.engineVersion!==1)bad();}else tacticalPlans.push(side?.plan);}for(const p of tacticalPlans.filter(Boolean)){M.checkPlan(p);if(p.advancedVersion!==undefined&&s.advancedTacticsVersion!==1)bad();}if(s?.identity!==undefined&&!validClubIdentity(s.identity))bad();if(s?.basicEdition!==undefined&&(s.basicEdition!==1||s.balanceVersion!==1||!s.managementBasic||!s.registrationBasic||!s.marketBasic?.aiAccounts))bad();if(s?.marketTerms!==undefined&&(!s.marketTerms||!s.rosterBasic))bad();if(s?.rosterBasic!==undefined&&(!s.rosterBasic||!s.marketBasic||!s.clubBasic))bad();if(s?.balanceVersion!==undefined&&(s.balanceVersion!==1||!s.clubBasic))bad();if(s?.tacticalVersion!==undefined&&s.tacticalVersion!==1)bad();const plans=[s?.tactics,s?.world?.current?.plan,...[s?.match,s?.world?.current?.match].filter(Boolean).flatMap(m=>['home','away'].filter(k=>m.balanceVersion!==2||m[k]?.id===USER).map(k=>m[k]?.plan))];if(plans.some(p=>p?.formation!==undefined)&&s?.tacticalVersion!==1)bad();if(!s||s.schema!==schema||s.clubId!==USER||!Number.isInteger(s.rev)||s.rev<0||!Number.isInteger(s.rng)||s.rng<1||s.rng>4294967295||!Array.isArray(s.teams)||s.teams.length<3||!Array.isArray(s.schedule)||!Array.isArray(s.results)||!Number.isInteger(s.round)||s.round<0||s.round>s.schedule.length||s.results.length!==s.round||!['ready','live','half','report','complete'].includes(s.phase)||!/^#[0-9a-f]{6}$/i.test(s.color)||typeof s.manager!=='string'||!s.manager.trim()||s.manager.length>40||!Catalog.forCareer(s).some(c=>c.code===s.country&&c.divisions.some(d=>d.tier===s.tier)))bad();const ids=new Set(),pids=new Set();for(const t of s.teams){if(typeof t.id!=='string'||!t.id||ids.has(t.id)||typeof t.name!=='string'||!t.name||!Number.isFinite(t.rating)||!Array.isArray(t.players)||(s.rosterBasic&&t.id===USER?!T.rosterOk(t.players):t.players.length!==clubSizeAt(s,t)))bad();ids.add(t.id);for(const p of t.players){if(!p.id||pids.has(p.id)||!M.roles.includes(p.role)||typeof p.name!=='string'||!Number.isInteger(p.age)||p.age<17||p.age>36||attributes.some(k=>!Number.isInteger(p[k])||p[k]<15||p[k]>95)||!Number.isFinite(p.energy)||p.energy<0||p.energy>100||['pace','pass','defend','finish','save','stamina','minutes','apps','goals'].some(k=>!Number.isFinite(p[k])||p[k]<0))bad();pids.add(p.id);}rosterXI(t);}if(!ids.has(USER))bad();M.checkXI(user(s).players,s.lineup,s.tactics);M.checkPlan(s.tactics);const n=s.teams.length;const expected=(n+(n%2)-1)*2;if(s.schedule.length!==expected)bad();for(let i=0;i<s.schedule.length;i++){const seen=new Set(),r=s.schedule[i];if(!Array.isArray(r)||r.length!==Math.floor(n/2))bad();for(const f of r){if(!ids.has(f.home)||!ids.has(f.away)||f.home===f.away||seen.has(f.home)||seen.has(f.away))bad();seen.add(f.home);seen.add(f.away);}if(i<s.round){const rs=s.results[i];if(!Array.isArray(rs)||rs.length!==r.length||rs.some((f,j)=>f.home!==r[j].home||f.away!==r[j].away||(![f.h,f.a].every(v=>Number.isInteger(v)&&v>=0)||!validMinutes(f))))bad();}}if(s.sportVersion!==undefined&&s.sportVersion!==3)bad();if(s.phase==='live'||s.phase==='half'){const f=fixture(s);if(!f||!s.match||s.match.home.id!==f.home||s.match.away.id!==f.away)bad();const t=M.minute(s.match);if(s.phase==='half'?t!==45:!((s.match.spatialVersion===1?t>=5&&t<90&&t%5===0&&t!==45:[15,30,60,75].includes(t))&&s.sportVersion===3&&s.match.minute===t))bad();}if(s.phase==='ready'&&(s.match||s.round>=s.schedule.length))bad();if(s.basic&&s.phase==='ready')validXI(s,user(s),s.lineup,s.tactics,B.leagueDay(s),'league');if(s.phase==='complete'&&(s.match||s.round!==s.schedule.length))bad();if(s.phase==='report'){const f=s.schedule[s.round-1]?.find(f=>f.home===USER||f.away===USER);if(!!f!==!!s.match||f&&(s.match.half!==2||s.match.home.id!==f.home||s.match.away.id!==f.away))bad();}if(s.match){const t=M.minute(s.match);if(!(s.match.spatialVersion===1?t>=5&&t<=90&&t%5===0:[15,30,45,60,75,90].includes(t))||s.match.half!==Math.floor(t/45)||s.match.minute!==undefined&&s.sportVersion!==3)bad();for(const k of ['home','away']){const side=s.match[k];if(!Array.isArray(side.players)||side.players.length!==B.matchRoster(s,team(s,side.id),'league').players.length||new Set(side.players.map(p=>p.id)).size!==side.players.length||side.players.some(p=>!B.matchRoster(s,team(s,side.id),'league').players.some(x=>x.id===p.id)))bad();M.checkXI(side.players,side.xi,side.plan);M.checkPlan(side.plan);}if(!Array.isArray(s.match.events)||s.match.events.some(e=>!e||!['home','away'].includes(e.side)||!Number.isInteger(e.minute)||e.minute<1||e.minute>M.minute(s.match)||!['shot','turnover','sub','tactic',...(s.match.spatialVersion===1?['possession','reform','keeper-switch','duty']:[]),...(s.match.basic?['foul','card','injury']:[])].includes(e.type)||e.type==='shot'&&(!['goal','save','miss'].includes(e.outcome)||!Number.isFinite(e.xg)||e.xg<0||e.xg>1)||e.type==='tactic'&&(!Object.hasOwn(M.activeOptions(s.match[e.side].plan),e.key)||!M.activeOptions(s.match[e.side].plan)[e.key].includes(e.from)||!M.activeOptions(s.match[e.side].plan)[e.key].includes(e.to))))bad();}if(s.match){if(!!s.match.basic!==!!s.basic||!validMatchBalance(s,s.match))bad();checkRegistrationMatch(s,s.match,['live','half'].includes(s.phase),'league',B.leagueDay(s));const actualMinutes=M.validateBasic(s.match);if(s.phase==='report'&&actualMinutes){const row=s.results.at(-1).find(f=>f.home===s.match.home.id&&f.away===s.match.away.id);if(!row||JSON.stringify(row.minutes)!==JSON.stringify(actualMinutes)||M.score(s.match).some((n,i)=>n!==[row.h,row.a][i]))bad();}}B.validate(s);if(s.journey){const j=s.journey,c=countryFor(s);if(!Number.isInteger(j.season)||j.season<(s.basicEdition?1:2)||!Array.isArray(j.history)||j.history.length!==j.season-1||!Array.isArray(j.divisions)||j.divisions.length!==c.divisions.length||!Array.isArray(j.inactive)||!Number.isInteger(j.serial)||j.serial<0||!Array.isArray(j.development)||!Number.isInteger(j.budget)||j.budget<0||!Array.isArray(j.offers))bad();const expected=new Set([...c.divisions.flatMap(d=>d.clubs.map(t=>t.id)),USER]);const membership=new Set();for(const d of j.divisions){const orig=c.divisions.find(x=>x.tier===d.tier);if(!orig||!Array.isArray(d.ids)||d.ids.length!==orig.clubs.length+(d.tier===c.divisions.at(-1).tier?1:0))bad();for(const id of d.ids){if(!expected.has(id)||membership.has(id))bad();membership.add(id);}}if(membership.size!==expected.size||new Set(j.divisions.map(d=>d.tier)).size!==c.divisions.length||j.divisions.some((d,i)=>d.tier!==i+1))bad();const active=j.divisions.find(d=>d.tier===s.tier)?.ids;if(!active||active.length!==ids.size||active.some(id=>!ids.has(id)))bad();const inactive=new Set();for(const t of j.inactive){if(ids.has(t.id)||!expected.has(t.id)||inactive.has(t.id)||!t.name||!Number.isFinite(t.rating))bad();inactive.add(t.id);if(t.players){if(!Array.isArray(t.players)||t.players.length!==clubSizeAt(s,t))bad();for(const p of t.players){if(!p.id||pids.has(p.id)||!M.roles.includes(p.role)||!Number.isFinite(p.age)||p.age<17||p.age>=37||!Number.isFinite(p.energy)||p.energy<0||p.energy>100||attributes.some(k=>!Number.isFinite(p[k])||p[k]<15||p[k]>95))bad();pids.add(p.id);}rosterXI(t);}}if(inactive.size+ids.size!==expected.size)bad();for(let i=0;i<j.history.length;i++){const h=j.history[i];if(!h||['season','tier','rank','clubs','played','points','wins','draws','losses','gf','ga','to','promotionPlaces','relegationPlaces'].some(k=>!Number.isInteger(h[k])||h[k]<0)||h.season!==i+1||!Number.isInteger(h.rank)||h.rank<1||h.rank>h.clubs||h.to!==(j.history[i+1]?.tier??s.tier)||Math.abs(h.to-h.tier)>1)bad();validateMarketHistory(h);}for(const o of j.offers){const p=o.player;if(!p?.id||typeof p.name!=='string'||!Number.isInteger(p.age)||p.age<17||p.age>36||pids.has(p.id)||!M.roles.includes(p.role)||!Number.isInteger(o.cost)||o.cost<1||attributes.some(k=>!Number.isFinite(p[k])||p[k]<15||p[k]>95))bad();pids.add(p.id);}}else if(s.tier!==countryFor(s).divisions.at(-1).tier)bad();if(s.market!==undefined)validateMarket(s,pids);validateAcademy(s,pids);validateYouth(s,pids);validateForeignDomesticArchive(s);if(s.world!==undefined)validateWorld(s);validateNationalBlock(s);validateManagedContinental(s);validateContinentalAI(s);validateFollowOn(s);Q.validate(s);Q.validateNegotiation(s);if(s.marketBasic!==undefined){if(!s.marketBasic)bad();T.validateWorldEvolution(s);T.validate(s,pids);}D.validate(s);H.validate(s);T.validateScouting(s);T.validateEvolution(s);F.validate(s);validateManagement(s);validateDynasty(s);return s;}
// Checksum detects accidental corruption, not an authenticity/security signature.
function checksum(text){let n=2166136261;for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);return (n>>>0).toString(16).padStart(8,'0');}
function formatOf(s){return s.managementBasic?.autoListing||s.marketBasic?.saleVeto?'mf-r25.10.60-listing1':s.journey?.history?.some(h=>h.vacancies)?'mf-r25.10.59-vacancies1':s.managementBasic?.autoTransfers||s.marketBasic?.deals.some(d=>d.delegated)?'mf-r25.10.58-delegated1':s.marketBasic?.deals.some(d=>d.abroad)?'mf-r25.10.57-global1':s.marketEvolution?.declined!==undefined?'mf-r25.10.56-bids1':s.managementBasic?.autoAcademy!==undefined?'mf-r25.10.55-academy1':s.clubBasic?.medicalStart!==undefined?'mf-r25.10.54-medical1':s.squad?.trainingBonusVersion!==undefined?'mf-r25.10.53-training1':s.clubBasic?.pricingStart!==undefined?'mf-r25.10.52-pricing1':s.clubBasic?.stadiumStart!==undefined?'mf-r25.10.51-stadium1':s.clubBasic?.commercialStart!==undefined?'mf-r25.10.50-commercial2':s.clubBasic?.fanStart!==undefined?'mf-r25.10.49-fans1':s.followOnFromSeason!==undefined?'mf-r25.10.48-followon1':s.continentalAIFromSeason!==undefined?'mf-r25.10.47-continentalai1':s.continentalInterleaveFromSeason!==undefined?'mf-r25.10.46-continentalinterleave1':s.nationalInterleaveFromSeason!==undefined?'mf-r25.10.45-nationalinterleave2':s.nationalBlockFromSeason!==undefined?'mf-r25.10.44-nationalblock1':s.marketBasic?.saleList!==undefined?'mf-r25.10.43-trx04':s.globalEconomyVersion===1?'mf-r25.10.42-gscm-eco1':s.globalCapitalVersion===1?'mf-r25.10.41-gscm-capital1':H.attendanceEdition(s)?'mf-r25.10.40-commercial1':H.ruleOf3Edition(s)?'mf-r25.10.39-rule3':H.servicesEdition(s)?'mf-r25.10.38-campus1':B.medicalEdition(s)?'mf-r25.10.37-staff1':B.seededCalendar(s)?'mf-r25.10.33':globalActive(s)?'mf-r25.10.32':continentalActive(s)?'mf-r25.10.31':domesticActive(s)?'mf-r25.10.30':s.unifiedMatchVersion===1?'mf-r25.10.25':s.keeperSupportVersion===1?'mf-r25.10.24':s.teamShapeVersion===1?'mf-r25.10.23':s.progressionVersion===1?'mf-r25.10.22':s.chanceQualityVersion===1?'mf-r25.10.18':s.matchRealismVersion===1?'mf-r25.10.16':s.assistantVersion===1?'mf-r25.10.15':s.worldEvolution?.balanceFromDay!==undefined?'mf-r25.10.14':s.worldEvolution?'mf-r25.10.13':s.marketEvolution?'mf-r25.10.12':s.academyEvolution?'mf-r25.10.11':s.squad?.trainingEvolution?'mf-r25.10.10':s.matchEvolution===1?'mf-r25.10.9':s.marketBasic?.aiAccounts?.unifiedFromDay!==undefined?'mf-r25.10.4.1':s.finance?.economyStartDay!==undefined?'mf-r25.10.4':s.match?.calibration===1||s.world?.current?.match?.calibration===1?'mf-r25.10.2':s.clubAdvanced?'mf-r25.9':s.worldAdvanced?'mf-r25.8':s.scoutingAdvanced?'mf-r25.7':s.marketAdvanced?'mf-r25.6':s.matchEngineVersion===1?'mf-r25.5':s.advancedTacticsVersion===1?'mf-r25.4':s.squad?.dynamics?'mf-r25.3':s.academy?'mf-r25.2':s.squad?.developmentVersion===1?'mf-r25.1':s.basicEdition?'mf-r24.8.3':s.registrationBasic?'mf-r24.7d4':s.marketTerms?'mf-r24.7d3':s.rosterBasic?'mf-r24.7d2':s.managementBasic?'mf-r24.7d':s.balanceVersion===1?'mf-r24.7c':s.clubBasic?'mf-r24.6':s.competitionBasic?'mf-r24.5':s.marketBasic?'mf-r24.4':s.squad?'mf-r24.3b':s.finance?'mf-r24.3a':s.basic?'mf-r24.2b':s.tacticalVersion===1?'mf-r24.1':s.world?.current?.poolVersion===1||s.world?.history.some(h=>h.poolVersion===1)?'mf-r23.6.1':s.world?.version===2?'mf-r23.5.1':s.world?'mf-r23.5':s.market?'mf-r23.4':s.sportVersion===3?'mf-r23.3':s.journey?'mf-r23.2':'mf-r23.1';}
function pack(s){validate(s);return encodeValidated(s);}
function encodeValidated(s,payload=JSON.stringify(s)){return JSON.stringify({format:formatOf(s),checksum:checksum(payload),payload});}
function unpack(raw){const e=JSON.parse(raw);if(!e||!['mf-r23.1','mf-r23.2','mf-r23.3','mf-r23.4','mf-r23.5','mf-r23.5.1','mf-r23.6.1','mf-r24.1','mf-r24.2b','mf-r24.3a','mf-r24.3b','mf-r24.4','mf-r24.5','mf-r24.6','mf-r24.7c','mf-r24.7d','mf-r24.7d2','mf-r24.7d3','mf-r24.7d4','mf-r24.8.3','mf-r25.1','mf-r25.2','mf-r25.3','mf-r25.4','mf-r25.5','mf-r25.6','mf-r25.7','mf-r25.8','mf-r25.9','mf-r25.10.2','mf-r25.10.4','mf-r25.10.4.1','mf-r25.10.9','mf-r25.10.10','mf-r25.10.11','mf-r25.10.12','mf-r25.10.13','mf-r25.10.14','mf-r25.10.15','mf-r25.10.16','mf-r25.10.18','mf-r25.10.22','mf-r25.10.23','mf-r25.10.24','mf-r25.10.25','mf-r25.10.30','mf-r25.10.31','mf-r25.10.32','mf-r25.10.33','mf-r25.10.37-staff1','mf-r25.10.38-campus1','mf-r25.10.39-rule3','mf-r25.10.40-commercial1','mf-r25.10.41-gscm-capital1','mf-r25.10.42-gscm-eco1','mf-r25.10.43-trx04','mf-r25.10.44-nationalblock1','mf-r25.10.45-nationalinterleave2','mf-r25.10.46-continentalinterleave1','mf-r25.10.47-continentalai1','mf-r25.10.48-followon1','mf-r25.10.49-fans1','mf-r25.10.50-commercial2','mf-r25.10.51-stadium1','mf-r25.10.52-pricing1','mf-r25.10.53-training1','mf-r25.10.54-medical1','mf-r25.10.55-academy1','mf-r25.10.56-bids1','mf-r25.10.57-global1','mf-r25.10.58-delegated1','mf-r25.10.59-vacancies1','mf-r25.10.60-listing1'].includes(e.format)||typeof e.payload!=='string'||checksum(e.payload)!==e.checksum)throw Error('save');const s=validate(JSON.parse(e.payload));if(e.format!==formatOf(s))throw Error('save');return s;}
function storage(adapter){return {read(){const raw=adapter.getItem(KEY);return {raw,state:raw===null?null:unpack(raw)};},commit(expected,s){const raw=pack(s);if(adapter.getItem(KEY)!==expected)throw Error('conflict');adapter.setItem(KEY,raw);return {raw,state:s};},restore(raw){if(typeof raw!=='string'||raw.length>8*1024*1024)throw Error('save');const s=unpack(raw);if(adapter.getItem(KEY)!==null)throw Error('conflict');adapter.setItem(KEY,raw);return {raw,state:s};}};}
return Object.freeze({USER,KEY,matchCrowd,directRecord,rivalAllowed,clubAppeal:T.clubAppeal,clubVenueName,aiClubIdentity,dynastyView,managerProfile,managerJobs,managerSquad,managerDevelopment,managerCampus:T.appointmentCampus,managerMarket:T.appointmentMarket,playerDisplayName,create,command,prepareAdvanced,createCurrent,commandCurrent,simulationAction,openSimulation,prepareCurrent,assertCurrentAction,advancedIntegration,unchangedSelection,validate,worldBoundary:D.worldBoundary,worldAdvanced:D.worldSummary,scoutBoundary:T.scoutBoundary,negotiationBoundary:T.negotiationBoundary,matchEngineBoundary,academy:academyView,academyIntake,academyRecruitment,academyReport,academyPlan,seasonBudget,investmentPlan,promotionAdvice,management:managementView,staffRecommendation,staffCharacter,contractPlan,transferPlan,managementBoundary,trainingRecommendation,user,team,fixture,userSide,opponent,aiPlan,opponentPlan,opponentForecast,schedule,table,form,summary,overview,clubJourney,seasonNumber,seasonPlayers,market,marketStatus,transferWindows:B.transferWindows,worldView,worldNavigation,progression,simulationStep,marketTime,calendarUpgradeAvailable,cupFixture,qualificationSlots,clubHistory,pack,unpack,storage,calendar:competitionCalendar,calendarClock:B.clock,availability:B.matchStatus,registration:B.registrationView,registrationBoundary:B.registrationBoundary,finance:F.view,financeOutlook:(s,withPending=false)=>advancedIntegration(s)?.some(x=>x.active)?F.outlook(s,withPending):null,financeBoundary:F.boundary,squad:Q.view,squadBoundary:Q.boundary,squadFocuses:Q.focuses,clubBasic:H.view,clubBasicBoundary:H.boundary,competitionBasicBoundary:D.boundary,competitionBasic:s=>D.view(s,divisions(s)),leagueView,competitionLeague,competitionWorldLeague,competitionWorldLeagueDates,competitionWorldClock,nationalBlockDue,openContinentalCheckpoint,advanceContinentalCheckpoint,competitionCups,competitionWorldCups,competitionTimeline,domesticBerths,continentalBerths,continentalPool,editionCount,globalQualification,competitionWorldQualification,globalQuotas,worldEdition:B.worldEdition,globalActive,superParticipants,competitionRegion:region,clubTrophies,clubView,marketBasicBoundary:T.boundary,rosterBoundary:T.rosterBoundary,termsBoundary:T.termsBoundary,marketLoan:(s,id)=>T.activeLoan(s,id)});
});
