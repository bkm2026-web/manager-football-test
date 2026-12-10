// Real cumulative careers: no fabricated seasons or injected budget.
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Q from '../js/r24-squad.js';
import T from '../js/r24-market.js';
import D from '../js/r24-competition.js';
import Cat from '../js/r23-catalog.js';
import Z from '../js/r24-save-codec.js';
import {performance} from 'node:perf_hooks';
const [country='AND',seedText='42',seasonsText='10',variant='advanced']=process.argv.slice(2);
const seed=Number(seedText),seasons=Number(seasonsText),advanced=variant==='advanced';
assert.ok(Number.isInteger(seed)&&Number.isInteger(seasons)&&seasons>0&&['basic','advanced'].includes(variant));
const opts={country,seed,manager:'QA',name:'FC Integration QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
let s=C.create(opts),commands=0,tracked=null,scoutId=null;
const go=(type,p={})=>{try{s=C.command(s,{type,...p});commands++;}catch(e){console.error(JSON.stringify({country,seed,variant,season:C.seasonNumber(s),round:s.round,phase:s.phase,type,p,error:e.message}));throw e;}};
const day=()=>C.calendarClock(s).day,own=()=>C.user(s).players,start=performance.now();
const totals={matches:0,leagueGoalsFor:0,leagueGoalsAgainst:0,shots:0,onTarget:0,xg:0,passes:0,completedPasses:0,attacks:0,cupMatches:0,cups:0,foreignDivisionSeasons:0,promotions:0,relegations:0};
if(advanced){
 go('advanced-enable');assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,8);
 const junior=C.academy(s).players.find(x=>x.player.role!=='GK');tracked=junior.player.id;go('academy-promote',{id:tracked});const p=own().find(p=>p.id===tracked);
 go('player-training',{id:tracked,focus:'skill-'+Q.development(s,p).aptitude});go('player-intensity',{id:tracked,intensity:'intense'});
 go('plan',{plan:{...s.tactics,tempo:'quick',width:'wide'}});go('club-invest',{target:'training'});go('club-invest',{target:'scout'});
 const o=C.market(s).offers.find(o=>o.clubId&&o.canBuy&&o.cost<C.market(s).budget&&o.scouting.canInitial);assert.ok(o);scoutId=o.player.id;go('scout-order',{id:scoutId,mode:'initial'});
 go('market-buy',{id:scoutId,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent:90}});
 assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,9);
}
function prepare(year){
 const club=C.clubBasic(s);if(club.canManage&&!club.sponsor)go('club-sponsor',{plan:'local'});if(!advanced)return;
 for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready))go('club-complete',{project:p.id});
 const v=C.clubBasic(s);if(year===1&&v.levels.scout===1&&!v.advanced.projects.some(p=>['coach','physio','scout'].includes(p.target))&&v.investments.find(x=>x.target==='coach')?.affordable&&v.levels.coach===0)go('club-invest',{target:'coach'});
 if(C.clubBasic(s).levels.coach>0&&C.clubBasic(s).advanced.priority==='balanced')go('staff-focus',{priority:'youth'});
 if(year===1&&day()>=45&&own().some(p=>p.id===tracked)&&s.squad.players[tracked].intensity==='intense')go('player-intensity',{id:tracked,intensity:'normal'});
 const q=T.scouting(s);if(q.canManage&&q.pending<q.capacity&&q.used<2){const o=C.market(s).offers.find(o=>o.scouting?.canInitial);if(o&&q.modes.initial.cost<=C.finance(s).available)go('scout-order',{id:o.player.id,mode:'initial'});}
}
function portable(){const raw=C.pack(s),compact=Z.compress(raw);assert.equal(C.pack(C.unpack(Z.expand(compact))),raw);return [Buffer.byteLength(raw),Buffer.byteLength(compact)];}
function recordMatch(m,league,r){const side=m.home.id===C.USER?'home':'away',v=M.stats(m)[side],opp=M.stats(m)[side==='home'?'away':'home'];if(league){r.matches++;r.leagueGoalsFor+=v.goals;r.leagueGoalsAgainst+=opp.goals;r.shots+=v.shots;r.onTarget+=v.onTarget;r.xg+=v.xg;}else r.cupMatches++;if(advanced){assert.equal(m.engineVersion,1);const seq=m.events.filter(e=>e.attack);assert.equal(seq.length,36);r.attacks+=seq.length;for(const x of Object.values(M.stats(m))){r.passes+=x.passes;r.completedPasses+=x.completed;}}}
for(let year=1;year<=seasons;year++){
 const t=performance.now(),r=Object.fromEntries(Object.keys(totals).map(k=>[k,0]));let restored=false,minEnergy=100,minCash=s.finance.balance;
 while(s.phase!=='complete'){
  prepare(year);
  if(C.fixture(s)){go('kickoff');while(['live','half'].includes(s.phase)){if(!restored&&s.phase==='half'){const raw=C.pack(s);s=C.unpack(Z.expand(Z.compress(raw)));assert.equal(C.pack(s),raw);restored=true;}go('advance',{mode:'period'});}recordMatch(s.match,true,r);}else go('bye');
  go('next');minCash=Math.min(minCash,s.finance.balance);minEnergy=Math.min(minEnergy,...own().map(p=>p.energy));
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;if(phase==='report'&&s.world.current.match)recordMatch(s.world.current.match,false,r);go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});}r.cups++;}
 const rank=C.table(s).findIndex(x=>x.id===C.USER)+1,tier=s.tier;go('season');assert.equal(C.seasonNumber(s),year+1);C.validate(s);
 if(advanced){const q=C.worldAdvanced(s);assert.equal(q.completedSeasons,year);assert.equal(q.lastPromotions,q.lastRelegations);r.foreignDivisionSeasons=Cat.countries.filter(x=>x.code!==country).reduce((n,c)=>n+c.divisions.length,0);r.promotions=q.lastPromotions;r.relegations=q.lastRelegations;
  for(const c of Cat.countries.filter(x=>x.code!==country)){const divs=D.worldMembership(s,c),ids=divs.flatMap(x=>x.ids);assert.equal(new Set(ids).size,c.divisions.reduce((n,x)=>n+x.clubs.length,0));assert.ok(divs.every((x,i)=>x.ids.length===c.divisions[i].clubs.length));}
  assert.equal(C.advancedIntegration(s).filter(x=>x.active).length,9);assert.equal(s.academy.players.length,8);assert.ok(s.scoutingAdvanced.assignments.some(x=>x.playerId===scoutId));assert.ok(s.marketBasic.deals.length>0);
 }
 const [portableBytes,compactBytes]=portable();assert.equal(new Set(s.finance.entries.map(e=>e.id)).size,s.finance.entries.length);assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));
 for(const k of Object.keys(totals))totals[k]+=r[k];console.log(JSON.stringify({country,seed,variant,season:year,tier,rank,nextTier:s.tier,...r,minCash,minEnergy,closingCash:s.finance.balance,wageArrears:C.finance(s).wageArrears,operationsArrears:C.finance(s).operationsArrears,portableBytes,compactBytes,ms:Math.round(performance.now()-t),activeModules:advanced?9:0,completedProjects:advanced?C.clubBasic(s).advanced.completed:0,scoutAssignments:advanced?s.scoutingAdvanced.assignments.length:0}));
}
console.log(JSON.stringify({status:'PASS',country,seed,variant,seasons,commands,...totals,elapsedMs:Math.round(performance.now()-start),lastDay:day()}));
