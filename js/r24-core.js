/* R24.2A: headless domain boundary over the proven R24.1 rules. No save mutation. */
(function(root,factory){
  const node=typeof module!=='undefined'&&module.exports;
  const api=factory(node?require('./r23-career.js'):root.MFR23Career,node?require('./r23-match.js'):root.MFR23Match);
  if(node)module.exports=api;else root.MFWCore=api;
})(globalThis,function(C,M){
'use strict';
const RULES='r24.5-core', PROTOCOL=1;
const FOUNDER='manager:founder';
const clone=M.clone;
const fail=code=>{throw Error(code);};
const nonempty=x=>typeof x==='string'&&x.length>0&&x.length<=512;
const integer=x=>Number.isSafeInteger(x)&&x>=0;
const domains=Object.freeze({
  match:Object.freeze(['match-engine-enable','enable-basic','lineup','recommend','formation','plan','start','kickoff','advance','finish','cup-lineup','cup-recommend','cup-formation','cup-plan','cup-kickoff','cup-advance']),
  squad:Object.freeze(['enable-squad','squad-training','player-training','team-intensity','player-intensity','training-week','training-preset','player-talk','renew-contract','renew-expiring','enable-management','enable-roster','management-captain','management-tactics','management-delegate','management-read','management-read-all','manager-extend','manager-sign','manager-resign','manager-return','manager-plan','manager-lineup','manager-live','manager-calendar','manager-training','manager-promote']),
  market:Object.freeze(['manager-trade','manager-renew','scout-enable','scout-order','market-advanced-enable','recruit','market-sign','enable-market','enable-terms','market-buy','market-sell','market-free','market-loan','market-watch','market-list-sale','market-decline','management-scout','market-propose','market-counter','market-cancel','market-confirm','market-accept']),
  competition:Object.freeze(['world-enable','enable-competition','enable-registration','registration-set','bye','next','season','cup-open','cup-next','world-next']),
  club:Object.freeze(['dynasty-nominate','dynasty-cancel','dynasty-promise','manager-invest','advanced-enable','enable-finance','enable-club','club-advanced-enable','club-invest','club-complete','club-downsize','staff-focus','staff-contract','club-sponsor','club-partners','club-community','club-rival','club-identity','academy-start','academy-promote','academy-training','academy-lineup']) // founding/restart/delete are session lifecycle, not sporting commands
});
const commandDomain=type=>Object.keys(domains).find(k=>domains[k].includes(type))||null;
// The scope is a session namespace, not a global ID or an authenticated account.
function ref(worldId,kind,id){if(![worldId,kind,id].every(nonempty))fail('scope');return {worldId,kind,id};}
function authority(worldId,mandates){
  if(!nonempty(worldId)||!Array.isArray(mandates))fail('scope');
  const actors=new Set(),clubs=new Set();
  const list=mandates.map(m=>{
    if(!m||!nonempty(m.actorId)||!nonempty(m.clubId)||actors.has(m.actorId)||clubs.has(m.clubId))fail('authority');
    actors.add(m.actorId);clubs.add(m.clubId);return {actorId:m.actorId,clubId:m.clubId};
  });
  // Called by the authority, never with an untrusted client identity in online mode.
  return Object.freeze({worldId,context(actorId){
    const m=list.find(x=>x.actorId===actorId);
    if(!m)fail('authority');return Object.freeze({worldId,actorId,clubId:m.clubId,rulesetVersion:RULES});
  },publicContext(){return Object.freeze({worldId,actorId:null,clubId:null,rulesetVersion:RULES});}});
}
function legacyAuthority(worldId){return authority(worldId,[{actorId:FOUNDER,clubId:C.USER}]);}
function scope(worldId,context){if(!nonempty(worldId)||!context||context.worldId!==worldId||context.rulesetVersion!==RULES)fail('scope');}
function owner(s,worldId,context){scope(worldId,context);if(context.actorId!==FOUNDER||context.clubId!==s.clubId)fail('authority');}
function fixtureRef(worldId,season,competition,round,f){return f?ref(worldId,'fixture',JSON.stringify([season,competition,round,f.home,f.away])):null;}
function clock(s,worldId){
  if(!nonempty(worldId))fail('scope');
  const c=s.world?.current, cup=c&&c.status!=='complete'?c:null;
  const competition=cup?'cup:'+(cup.kind||'world'):'league:'+s.country+':'+s.tier;
  const phase=cup?cup.status:s.phase;
  const roundIndex=cup?cup.rounds.length-(cup.status==='report'?1:0):Math.max(0,s.round-(s.phase==='report'?1:0));
  const m=cup?cup.match:s.match;
  const f=m?{home:m.home.id,away:m.away.id}:phase==='ready'?(cup?C.cupFixture(s):C.fixture(s)):null;
  return {...C.calendarClock(s),season:C.seasonNumber(s),competition,roundIndex,phase,minute:m?M.minute(m):null,fixture:fixtureRef(worldId,C.seasonNumber(s),competition,roundIndex,f)};
}
function intent(worldId,revision,commandId,action){
  if(!action||!commandDomain(action.type))fail('command');
  const {type,...payload}=clone(action);
  return {protocol:PROTOCOL,worldId,expectedRevision:revision,commandId,type,payload};
}
function checkIntent(i){
  if(!i||i.protocol!==PROTOCOL||!nonempty(i.commandId)||!nonempty(i.worldId)||!integer(i.expectedRevision)||!commandDomain(i.type)||!i.payload||typeof i.payload!=='object'||Array.isArray(i.payload)||Object.hasOwn(i.payload,'type'))fail('command');
}
// Canonical fingerprint for local retry detection. Not a signature or authentication.
function canonical(x){
  if(x===null||typeof x==='boolean'||typeof x==='string'||typeof x==='number'&&Number.isFinite(x))return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  if(x&&typeof x==='object')return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
  fail('command');
}
function fingerprint(i){checkIntent(i);return canonical(i);}
function facts(before,after,worldId,i){
  const season=C.seasonNumber(before),now=C.seasonNumber(after);
  const out=[{type:'command.applied',domain:commandDomain(i.type),commandId:i.commandId,revision:after.rev}];
  if(['start','kickoff','cup-kickoff'].includes(i.type)&&i.payload.assistantMode!==undefined)out.push({type:'match.assistant.selected',mode:i.payload.assistantMode});if(i.payload.acceptAssistant===true)out.push({type:'match.assistant.accepted',minute:clock(before,worldId).minute});
  if(after.continentalGovernanceFromSeason!==undefined&&before.continentalGovernanceFromSeason===undefined)out.push({type:'competition.continental.governance',season:after.continentalGovernanceFromSeason,sourceSeason:after.continentalGovernanceFromSeason-1});
  if(after.domesticGovernanceFromSeason!==undefined&&before.domesticGovernanceFromSeason===undefined)out.push({type:'competition.domestic.governance',season:after.domesticGovernanceFromSeason});
  for(const q of (after.world?.continentalRecords||[]).slice(before.world?.continentalRecords?.length||0))out.push({type:'competition.continental.completed',season:q.season,region:q.region,kind:q.kind,winner:q.winner,fixtures:q.rounds.flat().length});
  for(const q of (after.world?.globalRecords||[]).slice(before.world?.globalRecords?.length||0))out.push({type:'competition.global.completed',season:q.season,kind:q.kind,winner:q.winner,fixtures:q.rounds.flat().length});
  if(after.followOnFromSeason!==undefined&&before.followOnFromSeason===undefined)out.push({type:'competition.calendar.synchronized',season:after.followOnFromSeason});
  if(after.calendarGovernanceFromSeason!==before.calendarGovernanceFromSeason)out.push({type:'competition.calendar.enabled',season:after.calendarGovernanceFromSeason});
  if(after.globalGovernanceFromSeason!==before.globalGovernanceFromSeason)out.push({type:'competition.global.enabled',season:after.globalGovernanceFromSeason});
  if(after.unifiedMatchVersion===1&&before.unifiedMatchVersion!==1)out.push({type:'match.policy.consolidated',version:1});
  if(after.matchRealismVersion===1&&before.matchRealismVersion!==1)out.push({type:'match.realism.enabled',version:1});
  if(after.chanceQualityVersion===1&&before.chanceQualityVersion!==1)out.push({type:'match.chance-quality.enabled',version:1});
  if(after.progressionVersion===1&&before.progressionVersion!==1)out.push({type:'match.progression.enabled',version:1});
  if(after.teamShapeVersion===1&&before.teamShapeVersion!==1)out.push({type:'match.team-shape.enabled',version:1});
  if(after.keeperSupportVersion===1&&before.keeperSupportVersion!==1)out.push({type:'match.keeper-support.enabled',version:1});
  if(i.type==='advanced-enable')out.push({type:'advanced.enabled',modules:C.advancedIntegration(after).filter(x=>x.active&&!C.advancedIntegration(before).find(b=>b.id===x.id)?.active).map(x=>x.id)});
  const results=(rounds,from,competition)=>{for(let r=from;r<rounds.length;r++)for(const f of rounds[r])out.push({type:'fixture.finalized',fixture:fixtureRef(worldId,season,competition,r,f),result:clone(f)});};
  if(now===season){
    results(after.results,before.results.length,'league:'+before.country+':'+before.tier);
    const a=before.world?.current,b=after.world?.current,split=Number.isSafeInteger(after.nationalInterleaveFromSeason)&&now>=after.nationalInterleaveFromSeason;
    const continentalSplit=Number.isSafeInteger(after.continentalInterleaveFromSeason)&&now>=after.continentalInterleaveFromSeason,isContinental=k=>['elite','federation','horizon','regional'].includes(k);
    if(b&&!(split&&b.kind==='national')&&!(continentalSplit&&isContinental(b.kind)))results(b.rounds,a&&a.kind===b.kind&&a.season===b.season?a.rounds.length:0,'cup:'+(b.kind||'world'));
    if(continentalSplit){const continental=s=>isContinental(s.world?.current?.kind)?s.world.current:s.world?.pendingContinental||s.world?.history?.find(h=>h.season===season&&isContinental(h.kind));const old=continental(before),next=continental(after);if(next)results(next.rounds,old?.rounds.length||0,'cup:'+next.kind);}
    if(Number.isSafeInteger(after.continentalAIFromSeason)&&now>=after.continentalAIFromSeason){
      const aiRows=s=>[...(s.world?.pendingContinentalAI||[]),...(s.world?.continentalRecords||[]).filter(q=>q.season===season&&isContinental(q.kind))];
      const prior=new Map(aiRows(before).map(q=>[q.region+':'+q.kind,q.rounds.length])),fresh=[];
      for(const q of aiRows(after)){const key=q.region+':'+q.kind;for(let round=prior.get(key)||0;round<q.rounds.length;round++)fresh.push({q,key,round});}
      fresh.sort((a,b)=>a.round-b.round||a.key.localeCompare(b.key));
      for(const {q,key,round} of fresh)for(const f of q.rounds[round])out.push({type:'fixture.finalized',fixture:fixtureRef(worldId,season,'cup:'+key,round,f),result:clone(f)});
    }
    if(Number.isSafeInteger(after.followOnFromSeason)&&now>=after.followOnFromSeason){
      const rows=s=>[...(s.world?.pendingFollowOn?[s.world.pendingFollowOn]:[]),...(s.world?.continentalRecords||[]).filter(q=>q.season===season&&q.kind==='super'),...(s.world?.globalRecords||[]).filter(q=>q.season===season)];
      const prior=new Map(rows(before).map(q=>[q.kind,q.rounds.length]));
      for(const q of rows(after))results(q.rounds,prior.get(q.kind)||0,'cup:'+ (q.kind==='super'?'EU:':'GLOBAL:')+q.kind);
    }
    if(split){const national=s=>s.world?.current?.kind==='national'?s.world.current:s.world?.pendingNational||s.world?.history?.find(h=>h.season===season&&h.kind==='national');const old=national(before),next=national(after);if(next)results(next.rounds,old?.rounds.length||0,'cup:national');}
    else if(!b&&a?.kind==='national'&&Number.isSafeInteger(after.nationalBlockFromSeason)&&now>=after.nationalBlockFromSeason&&after.world?.history?.at(-1)?.kind==='national')results(after.world.history.at(-1).rounds,a.rounds.length,'cup:national');
    const previous=before.market?.transfers?.length||0;
    const recruited=(playerInId,playerOutId,cost,roundIndex,source)=>out.push({type:'market.recruited',club:ref(worldId,'club',after.clubId),playerIn:ref(worldId,'player',playerInId),playerOut:ref(worldId,'player',playerOutId),cost,season,roundIndex,source});
    for(const t of (after.market?.transfers||[]).slice(previous))recruited(t.in.id,t.out.id,t.cost,t.round,'window');
    if(i.type==='recruit'){const o=before.journey.offers.find(x=>x.player.id===i.payload.id);recruited(o.player.id,i.payload.out,o.cost,before.round,'legacy-preseason');}
  }else{out.push({type:'season.started',season:now});const supercup=after.world?.current?.kind==='national-super'?after.world.current:after.world?.history.find(h=>h.kind==='national-super'&&h.season===now);if(supercup){const teams=supercup.teams||supercup.entrants;out.push({type:'competition.domestic.supercup.scheduled',season:now,fixture:fixtureRef(worldId,now,'cup:national-super',0,{home:teams[0].id,away:teams[1].id})});for(const f of supercup.rounds.flat())out.push({type:'fixture.finalized',fixture:fixtureRef(worldId,now,'cup:national-super',0,f),result:clone(f)});}}
  if(i.type==='training-preset')out.push({type:'training.programme.changed',preset:i.payload.preset,week:clone(after.squad.trainingEvolution.week)});if(i.type==='training-week')out.push({type:'training.session.changed',day:i.payload.day,session:i.payload.session});if(i.type==='player-talk')out.push({type:'training.conversation',player:ref(worldId,'player',i.payload.id),message:i.payload.message,morale:after.squad.players[i.payload.id].morale});
  if(i.type==='academy-training')out.push({type:'academy.training.changed',player:ref(worldId,'player',i.payload.id),focus:i.payload.focus});if(i.type==='academy-lineup')out.push({type:'academy.selection.changed',mode:i.payload.mode});if(before.academyEvolution&&after.academyEvolution){if(now!==season)out.push({type:'academy.season.archived',season});else if(after.academyEvolution.results.length>before.academyEvolution.results.length)out.push({type:'academy.round.finalized',season,roundIndex:after.round-1});}if(after.academy&&!before.academy)out.push({type:'academy.started'});if(i.type==='academy-promote')out.push({type:'academy.promoted',player:ref(worldId,'player',i.payload.id)});
  if(i.type==='club-identity')out.push({type:'club.identity.changed',club:ref(worldId,'club',after.clubId)});
  if(after.clubAdvanced&&!before.clubAdvanced)out.push({type:'club.advanced.enabled'});if(after.clubBasic){if(!before.clubBasic)out.push({type:'club.enabled'});for(const e of after.clubBasic.events.slice(before.clubBasic?.events.length||0))out.push({type:'club.'+e.kind,club:ref(worldId,'club',after.clubId),event:clone(e)});}
  if(after.worldEvolution&&!before.worldEvolution)out.push({type:'world.evolution.enabled'});if(before.worldEvolution&&after.worldEvolution)for(const [id,level] of Object.entries(after.worldEvolution.aiAcademies)){if(level>before.worldEvolution.aiAcademies[id])out.push({type:'club.ai.academy.invested',club:ref(worldId,'club',id),from:before.worldEvolution.aiAcademies[id],to:level});}if(after.worldAdvanced&&!before.worldAdvanced)out.push({type:'world.enabled'});if(after.worldAdvanced&&now!==season)out.push({type:'world.season.archived',season});
  if(after.competitionBasic){if(!before.competitionBasic)out.push({type:'competition.enabled',season:now});if(now!==season)out.push({type:'competition.season.archived',season,country:after.country,domesticDivisions:after.competitionBasic.seasons.at(-1).divisions.length,foreignLeagues:Object.keys(after.competitionBasic.seasons.at(-1).foreign).length});}
  if(after.registrationBasic&&!before.registrationBasic)out.push({type:'registration.enabled',season:now});if(i.type==='registration-set')out.push({type:'registration.changed',competition:i.payload.competition,ids:clone(i.payload.ids)});
  if(i.type==='market-list-sale')out.push({type:'market.sale-list.changed',player:ref(worldId,'player',i.payload.id),listed:i.payload.listed});
  if(after.marketEvolution&&!before.marketEvolution)out.push({type:'market.evolution.enabled'});if(['market-propose','market-counter','market-cancel'].includes(i.type))out.push({type:'market.negotiation.updated',action:i.type,threads:clone(after.marketEvolution.threads)});if(after.scoutingAdvanced&&!before.scoutingAdvanced)out.push({type:'scouting.enabled'});if(i.type==='scout-order'){const r=after.scoutingAdvanced.assignments.at(-1);out.push({type:'scouting.ordered',id:r.id,player:ref(worldId,'player',r.playerId),dueDay:r.dueDay,cost:r.cost});}
  if(after.marketTerms&&!before.marketTerms)out.push({type:'market.terms.enabled'});if(after.marketAdvanced){if(!before.marketAdvanced)out.push({type:'market.negotiation.enabled'});for(const r of after.marketAdvanced.renewals.slice(before.marketAdvanced?.renewals.length||0))out.push({type:'squad.contract.renewed',player:ref(worldId,'player',r.id),record:clone(r)});}
  if(after.rosterBasic){if(!before.rosterBasic)out.push({type:'roster.enabled'});for(const d of after.rosterBasic.aiDeals.slice(before.rosterBasic?.aiDeals.length||0))out.push({type:'market.ai.exchange',deal:clone(d)});}
  if(after.marketBasic){if(!before.marketBasic)out.push({type:'market.enabled'});for(const d of after.marketBasic.deals.slice(before.marketBasic?.deals.length||0))out.push({type:'market.deal',club:ref(worldId,'club',after.clubId),deal:clone(d)});if(now!==season)for(const d of (before.marketBasic?.deals||[]).filter(d=>d.season===season&&d.kind==='loan'))out.push({type:'market.loan.returned',dealId:d.id,season:now});}
  if(after.basic){const old=C.calendarClock(before),next=C.calendarClock(after);if(next.day!==old.day)out.push({type:'calendar.advanced',fromDay:old.day,toDay:next.day,season:next.season});const a=before.basic?.availability||{},b=after.basic.availability;for(const id of new Set([...Object.keys(a),...Object.keys(b)]))if(JSON.stringify(a[id]||null)!==JSON.stringify(b[id]||null))out.push({type:'player.availability.changed',player:ref(worldId,'player',id),before:a[id]?clone(a[id]):null,after:b[id]?clone(b[id]):null});}
  if(after.finance){if(!before.finance)out.push({type:'finance.enabled',openingCash:after.finance.openingCash});for(const e of after.finance.entries.slice(before.finance?.entries.length||0))out.push({type:'finance.posted',club:ref(worldId,'club',after.clubId),entry:clone(e)});}
  if(after.squad){if(!before.squad)out.push({type:'squad.enabled'});for(const r of after.squad.payroll.slice(before.squad?.payroll.length||0))out.push({type:'squad.payroll',record:clone(r)});}
  return out;
}
function execute(s,i,context){
  checkIntent(i);if(!s)fail('state');owner(s,i.worldId,context);
  if(i.expectedRevision!==s.rev)fail('conflict');
  const next=C.command(s,{...clone(i.payload),type:i.type});
  if(next.rev!==s.rev+1)fail('state');
  return {nextState:next,facts:facts(s,next,i.worldId,i)};
}
// The app uses this authoritative entry; historical execute() remains for legacy fixtures.
function checkCurrent(s,i,context){
 checkIntent(i);if(!s)fail('state');owner(s,i.worldId,context);if(i.expectedRevision!==s.rev)fail('conflict');
}
function executeCurrent(s,i,context){
 checkCurrent(s,i,context);
 return currentResult(s,C.commandCurrent(s,{...clone(i.payload),type:i.type}),i);
}
function executeSimulation(step,i,context){
 checkCurrent(step,i,context);
 const {before,next}=step.run({...clone(i.payload),type:i.type});
 return currentResult(before,next,i);
}
function currentResult(s,next,i){
 if(next.rev!==s.rev+1)fail('state');
 const out=facts(s,next,i.worldId,i);
 const modules=(C.advancedIntegration(next)||[]).filter(x=>x.active&&!(C.advancedIntegration(s)||[]).find(y=>y.id===x.id)?.active).map(x=>x.id);
 if(modules.length&&i.type!=='advanced-enable')out.push({type:'advanced.enabled',modules});
 if(next.worldEvolution?.balanceFromDay!==undefined&&s.worldEvolution?.balanceFromDay===undefined)out.push({type:'world.balance.enabled',day:next.worldEvolution.balanceFromDay});
 if(next.finance?.economyStartDay!==undefined&&s.finance?.economyStartDay===undefined)out.push({type:'finance.policyUpdated',day:next.finance.economyStartDay,version:3});
 if(next.marketBasic?.aiAccounts?.unifiedFromDay!==undefined&&s.marketBasic?.aiAccounts?.unifiedFromDay===undefined)out.push({type:'finance.domesticUnified',day:next.marketBasic.aiAccounts.unifiedFromDay});
 if(['start','kickoff','cup-kickoff'].includes(i.type)&&i.payload.assistantMode===undefined&&(next.match||next.world?.current?.match)?.assistantMode==='auto')out.push({type:'match.assistant.selected',mode:'auto'});
 return {nextState:next,facts:out};
}
// Read-only management briefing. Derived from authoritative facts, never from visits,
// wall-clock time or future RNG. No separate inbox/save schema or hidden auto-actions.
function briefing(s){
  const day=C.calendarClock(s),season=C.seasonNumber(s),players=C.user(s).players;
  const messages=[], add=(key,kind,domain,details)=>messages.push({id:`${season}:${key}`,kind,domain,...details});
  for(const p of players){const a=C.availability(s,p.id);if(!a.eligible)add('availability:'+p.id,'availability','squad',{playerId:p.id,name:p.name,injuryDays:a.injuryDays,suspended:a.suspended,recoveryDay:a.injuryDays?day.day+a.injuryDays:null,...(a.registered===false?{registered:false}:{})});}
  const finance=C.finance(s),q=C.squad(s),club=C.clubBasic(s);
  if(finance){
    if(finance.wageArrears>0)add('wage-arrears','wage-arrears','club',{amount:finance.wageArrears,dueDay:finance.nextDueDay,dueSeason:finance.nextDueSeason,dueSeasonDay:finance.nextDueSeasonDay});
    // Conservative cash warning; expected gate receipts are not guaranteed.
    const shortfall=Math.max(0,finance.reserve-finance.balance-finance.periodIncome);
    if(shortfall||finance.operationsArrears>0)add('next-due','next-due','club',{amount:shortfall,operationsArrears:finance.operationsArrears,dueDay:finance.nextDueDay,dueSeason:finance.nextDueSeason,dueSeasonDay:finance.nextDueSeasonDay});
  }
  if(q){
    const expiring=players.filter(p=>q.players[p.id].expires===season&&!C.marketLoan(s,p.id));
    if(expiring.length)add('contracts','contracts','squad',{count:expiring.length,playerIds:expiring.map(p=>p.id),deadlineSeason:season,deadline:'season-rollover'});
  }
  if(s.phase==='ready'&&!s.world?.current){
    const market=C.marketStatus(s);if(market.open)add('market:'+market.window,'market','market',{window:market.window});
  }
  if(club?.canManage&&!club.sponsor)add('sponsor','sponsor','club',{});
  const cup=s.world?.current;
  if(cup?.status==='complete'){const winner=cup.rounds.at(-1)?.[0]?.winner;if(winner)add('cup:'+String(cup.kind||'world'),'cup-result','competition',{competition:cup.kind||'world',winner,clubName:cup.teams.find(t=>t.id===winner)?.name||winner,won:winner===s.clubId});}
  const training=C.trainingRecommendation(s);
  // Stable ordering: financial distress and deadlines must not be hidden by roster notices.
  const priority={'wage-arrears':0,'next-due':1,contracts:2,availability:3,sponsor:4,market:5,'cup-result':6};
  messages.sort((a,b)=>(priority[a.kind]??99)-(priority[b.kind]??99));
  return {clock:day,messages,training};
}
// Public and owner read models contain no live opponent plan or RNG. The old local
// presentation still has the full save for its legacy match/detail components.
// OPT-01. Only a fresh, fully validated local save can produce the first
// briefing here. No caller-supplied state or reusable validation capability.
function openLocal(text,worldId,context){
 const state=C.unpack(text);
 owner(state,worldId,context);
 const initial=state.basicEdition&&!state.coaching&&!['live','half','report'].includes(state.phase)
  ?queryValidated(state,{worldId,view:'briefing'},context):null;
 return {state,initial};
}
function query(s,request,context){C.validate(s);return queryValidated(s,request,context);}
// One owned snapshot for a synchronous group of reads. Never expose the
// snapshot itself; every result is detached and authority checked as before.
// Public query and every command still validate their own inputs.
function snapshotReader(s,context){const snapshot=clone(s);C.validate(snapshot);return request=>queryValidated(snapshot,request,context);}
function queryValidated(s,request,context){
  scope(request?.worldId,context);
  const worldId=request.worldId, view=request.view;
  if(view==='public')return clone({worldId,revision:s.rev,season:C.seasonNumber(s),country:s.country,tier:s.tier,clubs:s.teams.map(t=>({id:t.id,name:t.name})),table:C.table(s),results:s.results});
  owner(s,worldId,context);
  const c=s.world?.current, cup=c&&c.status!=='complete'?c:null, m=cup?cup.match:s.match;
  let value;
  switch(view){
    case 'briefing':value=briefing(s);break;
    case 'management':value={management:C.management(s)};break;
    case 'match':value={clock:clock(s,worldId),lineup:cup?cup.lineup:s.lineup,plan:m?m[m.home.id===C.USER?'home':'away'].plan:cup?cup.plan:s.tactics,score:m?M.score(m):null};break;
    case 'squad':value={clubId:s.clubId,players:C.user(s).players,lineup:s.lineup,availability:Object.fromEntries(C.user(s).players.map(p=>[p.id,C.availability(s,p.id)])),...(s.squad?{management:C.squad(s)}:{})};break;
    case 'market':value=C.market(s);break;
    case 'academy':value=C.academy(s);break;
    case 'league':value={league:C.leagueView(s,request.country,request.season,request.tier),...(request.season===C.seasonNumber(s)&&request.clubId?{club:C.clubView(s,request.country,request.clubId)}:{})};break;
    case 'competition':value={...(s.registrationBasic?{registration:C.registration(s)}:{}),...(s.competitionBasic?{national:C.competitionBasic(s)}:{}),calendar:C.calendar(s),table:C.table(s),summary:C.summary(s),results:s.results,history:s.journey?.history||[],international:{next:C.worldNavigation(s).next,history:s.world?.history||[],current:c?{kind:c.kind||'world',status:c.status,rounds:c.rounds,teams:c.teams.map(t=>({id:t.id,name:t.name,country:t.country}))}:null}};break;
    case 'club':{const finance=s.finance?C.finance(s):null;const {budget,initial}=s.marketBasic?{budget:finance.available,initial:finance.openingCash}:C.market(s);value={clubId:s.clubId,name:C.user(s).name,manager:s.manager,overview:C.overview(s),summary:C.summary(s),budget:{budget,initial},...(finance?{finance}:{}),...(s.clubBasic?{development:C.clubBasic(s)}:{}),won:(s.world?.history||[]).filter(h=>h.winner===C.USER).length+(s.competitionBasic&&c?.status==='complete'&&c.rounds.at(-1)?.[0]?.winner===C.USER?1:0)};break;}
    default:fail('query');
  }
  return clone({worldId,revision:s.rev,rulesetVersion:s.registrationBasic?'r24.7d4-registration':s.managementBasic?'r24.7d-management':s.clubBasic?'r24.6-basic':s.competitionBasic?'r24.5-basic':s.marketBasic?'r24.4-basic':s.squad?'r24.3b-basic':s.finance?'r24.3a-basic':s.basic?'r24.2b-basic':'r24.1-legacy',...value});
}
return Object.freeze({RULES,PROTOCOL,FOUNDER,domains,commandDomain,ref,authority,legacyAuthority,clock,intent,fingerprint,execute,executeCurrent,executeSimulation,query,snapshotReader,openLocal});
});
