const RULES={accesibil:{growth:1.18,board:.65,reserve:.8},realist:{growth:.92,board:1,reserve:1},expert:{growth:.82,board:1.2,reserve:1.25}};
function difficultyRules(){return RULES[state?.difficulty||chosenDifficulty]||RULES.realist;}
const baseClubStart=clubStart;
clubStart=function(div,str){const c=baseClubStart(div,str);if(activeCode()==='ROU')return c;const avg=DIVS[div].avg,fac=Math.exp((avg-RO_ECON[div].avg)*.155);return {...c,budget:(function roundOpeningCash20C(raw){
 if(!Number.isFinite(raw)||raw<=0)throw Error('Invalid opening budget');
 const old=Math.round(raw/100000)*100000;
 return old>0?old:Math.max(1000,Math.round(raw/1000)*1000);
})((div===1?(Math.max(c.budget,2e6)*fac*.54):(900000*(1+Math.max(0,str-(DIVS[2].avg-6))*.17)*fac))),fans:Math.round(clamp(7000+Math.max(0,str-55)*1100,7000,52000)),capacity:Math.round(clamp(12000+Math.max(0,str-55)*1450,12000,70000)/1000)*1000,ticketPrice:DIVS[div].ref,trainingLvl:str>=82?4:str>=74?3:2,academyLvl:str>=82?3:2,scoutLvl:str>=82?3:2};};
const baseSquadAt=squadAt;
squadAt=function(level){const sq=baseSquadAt(level),a=aiXI(sq),diff=Math.round(level-(a.att+a.def)/2);sq.forEach(p=>{p.ovr=clamp(p.ovr+diff,40,94);p.pot=Math.max(p.ovr,p.pot+Math.max(0,diff));p.pot=Math.min(96,p.pot);delete p.wage;reprice(p);});return sq;};
const baseMakePlayer=makePlayer;
function stableExtra(p,nation){if(!p.nation)p.nation=nation||activeCode();if(!p.foot)p.foot=hashHue(p.id)%5===0?'Stâng':'Drept';if(!p.role)p.role=defaultRole(p.pos);if(!p.extra)p.extra=Object.fromEntries(['DEC','CAL','REZ','FOR','VIZ','LID','AGR','CTR','DRI','JOC','SUT','PLS'].map((k,i)=>[k,(hashHue(p.id+k)%19)-9]));if(!p.career)p.career={apps:0,goals:0,ast:0,clubs:[]};return p;}
makePlayer=function(pos,ovr,age,cc){return stableExtra(baseMakePlayer(pos,ovr,age,cc||activeCode()),cc||activeCode());};
// AI finance and facilities, with annual operating income and payroll instead of unlimited cash injection.
const oldAiInit=aiInit;
aiInit=function(t){oldAiInit(t);if(!t.id)return;t.academy??=t.str>=80?3:t.str>=65?2:1;t.training??=t.academy;t.capacity??=Math.round(clamp((t.str-40)*1100,2500,68000)/1000)*1000;t.rep??=t.str;t.debt??=0;};
const oldForeignIncome=aiForeignIncome;
function uncalibratedForeignIncome(){for(const t of state.foreign){aiInit(t);const l=WORLD.find(x=>x[1]===t.cc),avg=t.div===2&&l?.[5]?(l[5][0]+l[5][1])/2:((l?.[2]||65)+(l?.[3]||50))/2;const scale=Math.exp((avg-62)*.15);const rev=(t.div===2?3e6:7e6)*scale+Math.max(0,t.str-avg)*500000*scale+t.capacity*18*20;const pay=(t.sq||[]).reduce((s,p)=>s+marketWage(p),0)*42;const net=rev-pay*.72-t.capacity*40;t.money=Math.max(0,Math.round(t.money+net));if(net<0&&t.money===0)t.debt=Math.min(rev,Math.round((t.debt||0)-net*.25));if(t.money>rev*.8&&t.academy<5&&rng()<.35){const cost=facCost(t.academy+1);if(t.money>cost*2){t.money-=cost;t.academy++;}}if(t.money>rev&&t.training<5&&rng()<.35){const cost=facCost(t.training+1);if(t.money>cost*2){t.money-=cost;t.training++;}}if(t.money>rev*1.5&&t.capacity<85000&&rng()<.15){const cost=5e6;if(t.money>cost*2){t.money-=cost;t.capacity+=2000;}}if(t.debt>0&&t.money>rev*.25){const n=Math.min(t.debt,Math.round(t.money*.1));t.money-=n;t.debt-=n;}}};
const baseAiModifiers=aiModifiers;
aiModifiers=function(t){const m=baseAiModifiers(t),bonus=Math.max(0,(t.training||1)-2)*.35+Math.max(0,((t.rep||t.anchor||t.str)-67)*.055);return {att:m.att+bonus,def:m.def+bonus};};
function fillFullSquad(t){if(!t.id)return;aiInit(t);if(!t.sq?.length){genAISquad(t);return;}f4Complete(t,state.season,false);}
function upgradeE12(S){if(S.edition===12){S.country=activeCountry;return;}S.edition=12;S.country=activeCountry;S.difficulty||='realist';S.managerCareer||={name:'Manager',rep:30,clubs:[{club:teamName(0),country:activeCountry,from:1}],honours:[],dismissals:0};S.teams.forEach(t=>{t.country=activeCountry;t.cc=activeCode();});for(const t of [...S.teams,...S.foreign])fillFullSquad(t);[...S.squad,...S.youth,...S.market,...S.loans.map(l=>l.p)].forEach(p=>stableExtra(p));S.cashJournal=0;S.loanNet=0;S.club.debt??=0;S.club.instructions??={};S.club.roles??={};S.namesFixed=true;inbox(GAME_VERSION+': loturi complete și carieră de manager, tactici avansate și motor pe minute.','board');}
function createCareerCountry177(name,takeover,country=chosenCountry,difficulty=chosenDifficulty,foundDivision=2){configureCountry(country);chosenDifficulty=RULES[difficulty]?difficulty:'realist';state=null;const d=!takeover&&selectedChallenge==='zero'?domesticDivs().at(-1):domesticDivs().includes(+foundDivision)?+foundDivision:domesticDivs().at(-1);if(!takeover&&activeCode()!=='ROU'&&d===2){// preserve league size and start at a local second-tier level
    createCareerBase177(name,false);const s=state;const c=clubStart(2,DIVS[2].avg-6);Object.assign(s.club,c,{seasonStart:c.budget,fanbase:c.fans});s.squad=squadAt(DIVS[2].avg-6);s.market=genMarket(2);s.board.obj=makeObjective();
  }else createCareerBase177(name,takeover,d);state.club.debt=0;state.club.instructions={};state.club.roles={};state.cashJournal=0;state.loanNet=0;save();};
function defaultRole(pos){return {P:'portar',F:'marcaj',M:'creator',A:'varf'}[pos]||'creator';}
const ROLES={P:[['portar','Portar clasic'],['libero','Portar libero']],F:[['marcaj','Fundaș marcator'],['constructie','Fundaș constructor']],M:[['creator','Creator de joc'],['recuperator','Recuperator'],['box','Box-to-box']],A:[['varf','Vârf finalizator'],['mobil','Atacant mobil']]};
const EX_NAMES={DEC:'Decizii',CAL:'Calm',REZ:'Rezistență',FOR:'Forță',VIZ:'Viziune',LID:'Leadership',AGR:'Agresivitate',CTR:'Control',DRI:'Dribling',JOC:'Joc aerian',SUT:'Șut',PLS:'Plasament'};
const exAttr=(p,k)=>clamp(p.ovr+(p.extra?.[k]||0),20,99);
const instr=()=>({press:0,tempo:0,width:0,line:0,...state.club.instructions});
function advancedPower(xi){return tacticalEffects22(xi);}
function priorCards(){return partSummary29(state?.live?.parts).cards;}
function e12Lineup(seg){if(state?.live?.mode23)return liveXI23();const prior=priorCards(),red=new Set(prior.filter(c=>c.us&&c.type==='red').map(c=>c.pid)),hurt=new Set(prior.filter(c=>c.us&&c.type==='injury').map(c=>c.pid));if(seg===1)return u1MatchXI();const {used,out,last}=subState(),desired=Object.values(u1MatchXI()).flat().map(x=>x.p).filter(p=>!red.has(p.id)&&!hurt.has(p.id)&&!out.has(p.id));const kept=desired.filter(p=>last.has(p.id)),incoming=desired.filter(p=>!last.has(p.id)).slice(0,Math.max(0,5-used)),extras=u1MatchPool().filter(p=>last.has(p.id)&&!kept.includes(p)&&!red.has(p.id)&&!hurt.has(p.id)&&!p.inj&&!p.ban);const selected=[...kept,...incoming,...extras].slice(0,11-red.size);return arrange22(selected,false);}
function selectScorer(list){const w={P:.02,F:.4,M:1.5,A:4};return pickW(list.map(p=>[p,(w[p.pos]||1)*Math.max(.5,attr(p,'FIN')/75)*(p.role==='varf'?1.15:1)]),null);}
// 2.9: stronger attacks create better opportunities as well as more shots. Set pieces remain separate.
function openChance29(rate){const quality=clamp(.115+.018*(rate-1.3),.09,.185);return {quality,prob:clamp(Math.max(.035,rate-.16)/(90*quality),.005,.46)};}
// xG generated by actual chances; one simulation loop per minute for the controlled team.
function playHalf(m,seg,start,range23=null,xi23=null,op23=null){
 const [from,to,frac]=range23||SEGS[seg-1],xi=xi23||e12Lineup(seg),pwr=teamPower(state.squad,state.club.tactic,xi),op=op23||power(m.opp,m.type==='eu'),opTeam=T(m.opp),home=m.h===0,control=pwr.tactical.control,scale=m.type==='eu'?EU_GOAL_SCALE:GOAL_SCALE,load22=pwr.tactical.load;
 if(from===1){rememberKickoff29(xi);s1BPrepare(opTeam,s1BFixtureDay(m));}
 const starters=Object.values(xi).flat().map(x=>x.p),active=starters.slice(),previous=priorCards(),cards=[],goals=[],lines=[],minutes={},score=start.slice(),trace=[],shotMap=[],stats={poss:[0,0],xg:[0,0],shots:[0,0],on:[0,0],corners:[0,0]};let opReds=previous.filter(c=>!c.us&&c.type==='red').length,opHurt=previous.filter(c=>!c.us&&c.type==='injury').length,myReds=previous.filter(c=>c.us&&c.type==='red').length;
 const yellow=new Map();for(const c of previous)if(c.type==='yellow')yellow.set(c.pid,(yellow.get(c.pid)||0)+1);const opUnavailable=new Set(previous.filter(c=>!c.us&&c.type!=='yellow').map(c=>c.pid));const expected=(a,d,h)=>e23ExpectedGoals(a,d,h,scale);
 const nominal24=aiStartingXI(opTeam),nominalLevel24=nominal24.length?nominal24.reduce((n,p)=>n+p.ovr,0)/nominal24.length:opTeam.str,ownStrength24=starters.length?starters.reduce((n,p)=>n+p.ovr,0)/starters.length:50,ai=aiStart24(opTeam,control,ownStrength24,from,previous),reds24=new Set(previous.filter(c=>!c.us&&c.type==='red').map(c=>c.pid)),injured24=new Set(previous.filter(c=>!c.us&&c.type==='injury').map(c=>c.pid));const s1OppMinutes={},s1OppStarts=ai.roster.slice();let oppXI=aiActive24(opTeam,ai,opUnavailable),matchup=matchup22(xi,opTeam,control,PRESETS22[ai.profile][1],oppXI);let seenActions=0;
 for(let min=from;min<=to;min++){
   const lineStart29=lines.length;
   aiReview24(opTeam,ai,min,score,home,control,ownStrength24,opUnavailable,reds24,injured24,yellow,active);oppXI=aiActive24(opTeam,ai,opUnavailable);for(const d of ai.actions.slice(seenActions))lines.push(`${min}′ Adversar: ${d.text}.`);seenActions=ai.actions.length;
   const ap=aiPower24(opTeam,ai,oppXI,op,xi,control,ownStrength24,nominalLevel24);matchup=matchup22(xi,opTeam,control,PRESETS22[ai.profile][1],oppXI);const miss=Math.max(0,11-active.length),loss=miss*3.4,fat=(min/90)*Math.max(0,load22)*.72;
   const marking=marking23(active,oppXI,opUnavailable),myA=pwr.att+matchup.att-loss-fat,myD=pwr.def+matchup.def-loss-fat-(marking?.cost||0),oppA=ap.att,oppD=ap.def;
   const x1=expected(myA,oppD,m.home),x2=expected(oppA,myD,awayOf(m.home)),poss=clamp(50+(avgEff(xi.M)-avgEff(ap.xi.M))*.9+(tc22().profile?0:(TACTICS[state.club.tactic].poss||0))+pwr.tactical.poss-ap.poss-miss*3+Math.max(0,11-oppXI.length)*3,25,75);const frame=makeBallFrame(m,min,poss,control,trace.at(-1)||state?.live?.parts?.at(-1)?.trace?.at(-1),x1,x2,active,oppXI,opUnavailable);trace.push(frame);
   for(const p of active)minutes[p.id]=(minutes[p.id]||0)+1;for(const p of oppXI)if(!opUnavailable.has(p.id))s1OppMinutes[p.id]=(s1OppMinutes[p.id]||0)+1;
   for(const side of [0,1]){const us=side===0,rate=us?x1:x2,sideList=us?active:oppXI.filter(p=>!opUnavailable.has(p.id));if(!sideList.length)continue;
     // Shots from open play and corners use the same event/statistics pipeline.
     const shoot22=(shooter,quality,assist,source)=>{if(!shooter)return;if(!us&&source==='open'&&marking?.target===shooter.id)quality*=1-marking.reduction;stats.shots[side]++;stats.xg[side]+=quality;const goal=rng()<quality,on=goal||rng()<(source==='penalty'?.82:.32);const shot=recordShot(frame,side,quality,goal,on,shooter,home,source);shotMap.push(shot);if(on)stats.on[side]++;if(goal){const g={min,us,s:us?shooter.id:null,a:us&&assist?assist.id:null,sName:shooter.name,aName:us&&assist?assist.name:null};goals.push(g);score[us===home?0:1]++;frame.stadium295.push({kind:'goal',min,side,name:shooter.name,score:score.join('–')});lines.push(`${min}′ ${us?'GOL!':'Gol '+teamName(m.opp)+','} ${shooter.name}${source==='corner'?' din corner':source==='freekick'?' din lovitură liberă':source==='penalty'?' din penalty':''}${assist&&us?' după pasa lui '+assist.name:''}. ${score[0]}–${score[1]}`);}else{frame.stadium295.push({kind:on?'shot':'miss',min,side,name:shooter.name});if(on||quality>.15)lines.push(`${min}′ ${us?'Ocazie':'Atac advers'}: ${shooter.name} ${on?'șutează pe poartă, fără gol':'trimite pe lângă poartă'}.`);}};
     const chance29=openChance29(rate);if(rng()<chance29.prob){const shooter=(us?scorer22(sideList,xi):scorer22(sideList,ap.xi))||pick(sideList),quality=clamp(chance29.quality+rf(-.055,.055)+((shooter.extra?.CAL||0)*.0008),.025,.30),others=sideList.filter(p=>p!==shooter);shoot22(shooter,quality,others.length&&rng()<.72?pick(others):null,'open');}
     if(rng()<(us?poss:100-poss)*.00082){stats.corners[side]++;frame.stadium295.push({kind:'corner',min,side});lines.push(`${min}′ Corner: ${teamName(us?0:m.opp)}.`);const set=cornerChance22(sideList,us?control.setpiece:ap.control.setpiece,us?tc22().corner:'');if(set&&rng()<set.prob)shoot22(set.target,set.quality,set.taker,'corner');}
     if(rng()<.024){const taker=chooseTaker23(sideList,'freekick',us?tc22().freekick23:'');if(taker){frame.stadium295.push({kind:'fault',min,side,name:taker.name});lines.push(`${min}′ Fault · lovitură liberă: ${taker.name}.`);if(rng()<.60)shoot22(taker,setQuality23(taker,'freekick'),null,'freekick');}}
     if(rng()<.001){const taker=chooseTaker23(sideList,'penalty',us?tc22().penalty23:'');if(taker){frame.stadium295.push({kind:'penalty',min,side,name:taker.name});lines.push(`${min}′ Penalty: ${taker.name}.`);shoot22(taker,setQuality23(taker,'penalty'),null,'penalty');}}
     const aggression=us?Math.max(0,control.press+control.counterpress*.35):Math.max(0,ap.control.press+ap.control.counterpress*.35);
     if(rng()<.021+Math.max(0,aggression)*.007){const unbooked=sideList.filter(p=>!yellow.has(p.id)),p=pick(unbooked.length&&rng()<.62?unbooked:sideList),count=yellow.get(p.id)||0;yellow.set(p.id,count+1);frame.stadium295.push({kind:'fault',min,side,name:p.name},{kind:'yellow',min,side,name:p.name});cards.push({pid:p.id,name:p.name,us,type:'yellow',min});lines.push(`${min}′ 🟨 Galben: ${p.name}.`);if(count>=1||rng()<.015){frame.stadium295.push({kind:'red',min,side,name:p.name});cards.push({pid:p.id,name:p.name,us,type:'red',min});lines.push(`${min}′ 🟥 Eliminare: ${p.name}.`);if(us){active.splice(active.indexOf(p),1);myReds++;}else{opUnavailable.add(p.id);reds24.add(p.id);opReds++;}}}
     if(rng()<.00115+Math.max(0,aggression)*.00025+(us?Math.max(0,load22)*.00013:Math.max(0,ap.load)*.00013)){const candidates=us?active:sideList.filter(p=>!opUnavailable.has(p.id));if(candidates.length){const p=pick(candidates);frame.stadium295.push({kind:'injury',min,side,name:p.name});cards.push({pid:p.id,name:p.name,us,type:'injury',min});lines.push(`${min}′ Accidentare: ${p.name} părăsește terenul.`);if(us)active.splice(active.indexOf(p),1);else{opUnavailable.add(p.id);injured24.add(p.id);opHurt++;}}}
   }
   aiAfterMinute24(ai,oppXI,ap,frame.shots||[],min,control);frame.ai24={formation:ai.formation,profile:ai.profile};frame.score=score.slice();frame.pressure=Math.round(100*x1/(x1+x2));frame.active=[active.map(p=>[p.id,p.pos]),oppXI.filter(p=>!opUnavailable.has(p.id)).map(p=>[p.id,p.pos])];frame.text=lines.length>lineStart29?lines.at(-1):'';
 }
 stats.poss=[0,0];for(const f of trace)for(const t of f.ticks)stats.poss[t[0]]+=100/(90*12);return {goals,lines,score,part:{stats,ids:starters.map(p=>p.id),playerMinutes:minutes,minutes:to-from+1,cards,trace,shotMap,load22,ai24:ai,s1OppMinutes,s1OppStarts,tactical22:{formation:state.club.formation,style:tacticLabel22(),positions:Object.values(xi).flat().map(x=>({id:x.p.id,name:x.p.name,slot:x.slot,pos:x.position,role:x.role,duty:x.duty})),marking:marking23(starters,oppXI,opUnavailable)?.target||null,att:Math.round((pwr.att+matchup.att)*10)/10,def:Math.round((pwr.def+matchup.def)*10)/10,control:{...control}}}};
}
function runStep(){const S=state;if(!S||S.seasonOver||(S.fired&&!S.liveResult))return;if(S.liveResult){legacyRunStep();return;}if(S.live){for(let i=0;i<4&&S.live;i++){const before=liveMinute23(S.live);onPlay();if(S.live&&liveMinute23(S.live)===before)throw Error("Meci live fără progres");}if(S.live)throw Error("Meci live neterminat");return;}s1BPrepareUser(nextFixture());reviewStaff241('pre');if(needsLiveDeleg241()){startLive23();advanceLive23(90,false);return;}const m=nextFixture();let score=[0,0],parts=[],goals=[],comm=[`1′ Fluier de start: ${teamName(m.h)} – ${teamName(m.a)}.`];for(let seg=1;seg<=3;seg++){const r=playHalf(m,seg,score);score=r.score;parts.push(r.part);goals.push(...r.goals);comm.push(...r.lines,`${SEGS[seg-1][1]}′ ${seg===3?'Final':seg===1?'Pauză':'Minutul 65'}. ${score.join('–')}`);S.live={seg,parts,score,goals,comm};}S.live=null;S.liveResult={parts,gh:score[0],ga:score[1],goals,comm};try{legacyRunStep();}finally{S.liveResult=null;}save();}
function applyDisciplineBase177(m){for(const p of state.squad){if(p.ban>0)p.ban--;if(!p.career)stableExtra(p);if(m.xiIds.includes(p.id)){p.career.apps++;p.career.goals+=m.events.filter(e=>e.us&&e.pid===p.id).length;p.career.ast+=m.events.filter(e=>e.us&&e.aid===p.id).length;}}for(const c of m.cards||[]){if(!c.us)continue;const p=state.squad.find(x=>x.id===c.pid);if(!p)continue;if(c.type==='yellow'){p.yellows=(p.yellows||0)+1;if(p.yellows%5===0)p.ban=Math.max(p.ban||0,1);}if(c.type==='red'){p.ban=Math.max(p.ban||0,2);inbox(`${p.name} este suspendat două meciuri.`,'med');}if(c.type==='injury'){p.inj=Math.max(p.inj||0,ri(1,4));m.injured.push(p.name);inbox(`${p.name} s-a accidentat în timpul meciului.`,'med');}}}
// Career management: season-boundary club moves with stable remapping of the world.
function updateManagerCareer(pos,n,won){const S=state,M=S.managerCareer;if(!M)return;M.rep=clamp(Math.round(M.rep+(n/2-pos)/n*9+won.length*4+(S.fired?-8:0)),0,100);for(const trophy of won)M.honours.push({season:S.season,club:teamName(0),country:activeCountry,trophy});if(S.fired)M.dismissals++;}
function eligibleJobs(){const S=state,M=S.managerCareer;if(!S.seasonOver)return [];return [...S.teams,...S.foreign].filter(t=>t.id!==0&&PLAYABLE.some(l=>l[0]===(t.country||activeCountry))&&(S.fired?t.str<=Math.max(61,squadLevel()-2):t.str<=55+M.rep*.4)).sort((a,b)=>b.str-a.str).slice(0,12);}
function changeClub(id){const S=state;if(!S.seasonOver||!eligibleJobs().some(t=>t.id===id))return false;ownedClubLW31(S);const wasFired=S.fired;const oldCountry=activeCountry,target=T(id),M=S.managerCareer;const departure=teamName(0);const oldClub=S.teams[0];teamKey176(oldClub);teamKey176(target);captureLegacy27();S.fired=false;newSeason();captureLegacy27();const qualifiers=Object.fromEntries(EU_KEYS.map(k=>[k,S.euro.comps[k].teams.slice()]));const oldEnt=[...S.teams,...S.foreign],oldId=new Map(oldEnt.map(t=>[t,t.id]));const former=oldClub;former.str=squadLevel();former.base=former.str;former.anchor??=former.str;former.money=Math.max(0,S.club.budget);former.debt=(S.club.debt||0)+Math.max(0,-S.club.budget);former.recovery27=S.club.recovery27||null;former.projects178=S.projects||[];former.stadiumDebt178=S.club.stadiumDebt178||0;former.ownerType178=S.club.ownerType178||'business';former.ffpLevel178=S.club.ffpLevel178||0;former.commercialGrowth178=S.club.commercialGrowth178||0;former.parachute178=S.club.parachute178;former.sq=S.squad.filter(p=>!p.loanIn);former.sq.forEach(p=>{p.rel=p.ovr-former.base;});former.country=oldCountry;former.cc=ccOf(oldCountry);former.manager=null;former.academy=S.club.academyLvl;former.training=S.club.trainingLvl;former.capacity=S.club.capacity;former.id=-2;aiInit(former);fillFullSquad(former);
 const newCountry=target.country||oldCountry;configureCountry(newCountry);const local=[target,...oldEnt.filter(t=>t!==target&&(t.country||oldCountry)===newCountry)],rest=oldEnt.filter(t=>!local.includes(t));const map=new Map();local.forEach((t,i)=>{map.set(oldId.get(t),i);t.id=i;});rest.forEach((t,i)=>{map.set(oldId.get(t),100+i);t.id=100+i;});S.teams=local;S.foreign=rest;S.country=newCountry;for(const x of S.f2Free||[]){if(map.has(x.from))x.from=map.get(x.from);}f2IndexState=null;const cs=clubStart(target.div,target.str),userSq=target.sq;S.projects=target.projects178||[];delete target.projects178;S.club={...cs,stadiumDebt178:target.stadiumDebt178||0,ownerType178:target.ownerType178||'business',ffpLevel178:target.ffpLevel178||0,lastRevenue178:target.revenue||0,commercialGrowth178:target.commercialGrowth178||0,parachute178:target.parachute178,budget:Math.max(0,target.money),debt:target.debt||0,recovery27:target.recovery27||null,capacity:target.capacity||cs.capacity,trainingLvl:target.training||cs.trainingLvl,academyLvl:target.academy||cs.academyLvl,stadiumLvl:1,staff:{secund:0,fizic:0,portari:0,psiholog:0,contracte:0,finante:0,media:0},tactic:'echilibrat',formation:'4-4-2',focus:'echilibrat',instructions:{},roles:{},manual:false,lineup:[],sponsor:null,vip:0,shop:0,seasonTix:false,stN:0,fanbase:cs.fans};S.club.seasonStart=S.club.budget;S.squad=userSq;S.squad.forEach(p=>{delete p.rel;p.inj=0;p.ban=0;p.fit=100;p.mor=70;p.st={apps:0,goals:0,ast:0,rsum:0};});target.sq=undefined;delete target.recovery27;target.str=null;target.manager=null;S.youth=[];S.loans=[];S.offers=[];S.finLog=[];S.cashJournal=0;S.trophies=[];S.history=[];S.honours=[];S.rec=emptyRec();S.ach={};S.lastSeason=null;S.board={conf:60,obj:ownerObjective178(makeObjective())};S.takeover=true;ensureBoard25();S.board.start25=boardSnapshot25();setAIExpectations178();S.flg=buildForeignLeagues();S.fixtures=makeAllFixtures();S.table=emptyTable();S.euro=buildEuro(Object.fromEntries(EU_KEYS.map(k=>[k,qualifiers[k].map(x=>map.get(x))])));S.cup=buildCup();S.market=genMarket(myDiv());S.inbox=[];S.press=null;S.rival=undefined;pickRival();S.aiTransfers=(S.aiTransfers||[]).map(x=>({...x,from:map.get(x.from),to:map.get(x.to)}));M.clubs.push({club:teamName(0),country:newCountry,from:S.season,previous:departure,dismissed:wasFired});initCareer26(S);initLegacy27();/* Target already received participation prize. */inbox(`Ai semnat cu ${teamName(0)}. Cariera ta continuă în ${newCountry}.`,'board');save();return true;}
// Financial tools: borrow within an annual revenue-based limit, repay and track interest.
const travelCost=()=>Math.round((2000*localCost007()+Math.round(DIVS[myDiv()].tv*masterTVFactor21())*.018)*(1-.04*clamp(state.club.assetLogistics298||0,0,5)));
function creditLimit(){const f=projectedFinance(),c=state.club,net=.8*f.rev-f.annual-f.ops-c1UserService();return Math.max(0,Math.floor(Math.min(f.rev*.28,(c.debt||0)+Math.max(0,net)*3)/1000)*1000);}
function bankAction(repay){const c=state.club;if(state.live||(!repay&&recoveryActive27()))return;const amt=repay?Math.min(c.debt||0,Math.max(0,c.budget-weeklyWages()*4),Math.max(10000,Math.round(creditLimit()*.25/1000)*1000)):Math.min(Math.max(0,creditLimit()-(c.debt||0)),Math.max(10000,Math.round(creditLimit()*.25/1000)*1000));if(amt<=0)return;c.debt=(c.debt||0)+(repay?-amt:amt);c.stadiumDebt178=Math.min(c.debt,c.stadiumDebt178||0);c.c1StadiumArrears=Math.min(c.stadiumDebt178,c.c1StadiumArrears||0);logFin(repay?'Rambursare credit':'Credit bancar',{loan:repay?-amt:amt});save();}
// IndexedDB three slots; compact localStorage fallback; raw JSON file backup.

// 2.3 - interactive matches. No future minutes are generated until advanceLive23.
const liveMinute23=l=>l?.mode23?l.minute23:(l?.parts?.at(-1)?.trace?.at(-1)?.min??(l?.seg===1?45:l?.seg===2?65:0));
function liveLabel23(l){const n=liveMinute23(l);return n===0?'Înainte de fluier':n===45?'Pauză · 45′':`Minutul ${n}′`;}
function canConvertLive23(l){if(!l||l.mode23)return true;const n=liveMinute23(l),frames=framesOf(l.parts);return frames.length===n&&frames.every((f,i)=>f.min===i+1);}
function startLive23(){
 const S=state;if(!S||S.seasonOver||S.fired)return false;if(S.live?.mode23)return true;
 const m=nextFixture();if(!m)return false;
 if(S.live){const l=S.live;if(!canConvertLive23(l))return false;const minute=liveMinute23(l),subs=subState();l.minute23=minute;l.roster23=[...subs.last];l.out23=[...subs.out];l.used23=subs.used;l.interventions23=[];l.mode23=true;l.op23=null;l.phase23=0;}
 else{s1BPrepareUser(m);reviewStaff241('pre');const roster=Object.values(u1MatchXI()).flat().map(x=>x.p.id);S.live={mode23:true,minute23:0,seg:0,parts:[],goals:[],score:[0,0],comm:[`0′ ${teamName(m.h)} – ${teamName(m.a)}. Echipele sunt pregătite.`],roster23:roster,out23:[],used23:0,interventions23:[],phase23:0,op23:null};}
 save();return true;
}
function liveActive23(){const l=state.live;if(!l?.mode23)return [];if(l.minute23===0)return Object.values(u1MatchXI()).flat().map(x=>x.p.id);const bad=new Set(priorCards().filter(c=>c.us&&c.type!=='yellow').map(c=>c.pid));return l.roster23.filter(id=>!bad.has(id)&&state.squad.some(p=>p.id===id&&!p.inj&&!p.ban));}
function energy23(id){const p=state.squad.find(x=>x.id===id);if(!p)return 0;const spent=partSummary29(state?.live?.parts).spent[id]||0;return clamp(Math.round((p.fit??100)-spent*clamp(1+(75-skill22(p,['REZ']))*.007+(p.age>=31?.1:0),.7,1.35)),15,100);}
function liveXI23(){
 const allowed=state.live?.minute23===0 ? null : new Set(liveActive23());
 const xi=allowed ? arrange22(state.squad.filter(p=>allowed.has(p.id)),false) : u1MatchXI();
 for(const x of flatten24(xi))x.eff+=fatigueMod({fit:energy23(x.p.id)})-fatigueMod(x.p);
 return xi;
}
function liveBench23(){const l=state.live;if(!l?.mode23)return [];const bad=new Set([...l.roster23,...l.out23,...priorCards().filter(c=>c.us&&c.type!=='yellow').map(c=>c.pid)]);return u1MatchPool().filter(p=>!p.inj&&!p.ban&&!bad.has(p.id));}
function liveReplaceable23(){const l=state.live;if(!l?.mode23)return [];const red=new Set(priorCards().filter(c=>c.us&&c.type==='red').map(c=>c.pid));return l.roster23.filter(id=>!red.has(id)&&state.squad.some(p=>p.id===id));}
function substitute23(out,incoming){const l=state.live;if(!l?.mode23||l.minute23<=0||l.minute23>=90||l.used23>=5||!liveReplaceable23().includes(out)||!liveBench23().some(p=>p.id===incoming))return false;
 const i=l.roster23.indexOf(out),a=state.squad.find(p=>p.id===out),b=state.squad.find(p=>p.id===incoming);l.roster23[i]=incoming;l.out23.push(out);l.used23++;const text=`${a.name} → ${b.name}`;l.interventions23.push({min:l.minute23,type:'sub',out,in:incoming,text});l.comm.push(`${l.minute23}′ Schimbare: ${text}.`);save();return true;
}
function markOpponent23(id){const l=state.live;if(!l?.mode23||l.minute23>=90)return false;const m=nextFixture(),available=opponents24(T(m.opp)).filter(p=>!priorCards().some(c=>!c.us&&c.pid===p.id&&c.type!=='yellow'));if(id&&!available.some(p=>p.id===id&&p.pos!=='P'))return false;if((l.mark23||'')===id)return false;l.mark23=id;const text=id?`Marcaj special: ${available.find(p=>p.id===id).name}`:'Marcaj special anulat';const previous=l.interventions23.findIndex(x=>x.type==='mark'&&x.min===l.minute23);if(previous>=0)l.interventions23.splice(previous,1);l.interventions23.push({min:l.minute23,type:'mark',text});save();return true;}
function marking23(active,opp,unavailable){const id=state?.live?.mode23&&state.live.mark23;if(!id||unavailable.has(id)||!opp.some(p=>p.id===id))return null;const markers=active.filter(p=>p.pos==='F'||p.pos==='M');if(!markers.length)return null;const skill=Math.max(...markers.map(p=>skill22(p,['MAR','DEC','FIZ'])));return {target:id,reduction:clamp(.15+(skill-65)*.003,.08,.23),cost:.45};}
function liveTalk23(kind){const l=state.live;if(!l?.mode23||l.minute23!==45||l.talked||!['calm','motivate'].includes(kind))return false;l.talked=true;const ids=new Set(liveActive23());for(const p of state.squad)if(ids.has(p.id))p.mor=clamp(p.mor+(kind==='calm'?2:3),20,100);const text=kind==='calm'?'Discurs: calmează echipa':'Discurs: motivează echipa';l.interventions23.push({min:45,type:'talk',text});l.comm.push('45′ '+text+'.');save();return true;}
function finishLive23(){const S=state,l=S.live;if(!l?.mode23||l.minute23!==90)return false;S.liveResult={parts:l.parts,gh:l.score[0],ga:l.score[1],goals:l.goals,comm:l.comm,mode23:true,interventions23:l.interventions23};S.live=null;try{legacyRunStep();}finally{S.liveResult=null;}save();return true;}
function advanceLive23(count=1,stopAtEvents=true,persist=true){const S=state,l=S?.live;if(!l?.mode23||!Number.isInteger(count)||count<=0)return {advanced:0,stopped:true};let advanced=0,stopped=false,reason='';const m=nextFixture();if(!m)return {advanced,stopped:true};if(l.minute23===0)l.roster23=liveActive23();
 while(advanced<Math.min(90,count)&&l.minute23<90){const n=l.minute23+1,seg=n<=45?1:n<=65?2:3;if(l.phase23!==seg||!l.op23){l.phase23=seg;l.op23=power(m.opp,m.type==='eu');}
  const r=playHalf(m,seg,l.score,[n,n,1/90],liveXI23(),l.op23);l.parts.push(r.part);l.goals.push(...r.goals);l.score=r.score;l.comm.push(...r.lines);l.minute23=n;l.seg=seg;advanced++;reviewStaff241('live');
  if(n===45||n===90)l.comm.push(`${n}′ ${n===45?'Pauză':'Final'}. ${l.score.join('–')}.`);
  if(n===90){finishLive23();return {advanced,stopped:true,reason:'Final'};}
  if(stopAtEvents&&delegation241().pending.some(q=>q.minute===n)){stopped=true;reason='Decizie staff de aprobat';break;}
  if(stopAtEvents&&(n===45||r.part.cards.some(c=>c.us&&(c.type==='injury'||c.type==='red')))){stopped=true;reason=n===45?'Pauză':r.part.cards.some(c=>c.us&&c.type==='red')?'Eliminare':'Accidentare';break;}
 }
 if(advanced&&persist)save();return {advanced,stopped,reason};
}
function validateLive23(s){const l=s.live,ids=new Set(s.squad?.map(p=>p.id)||[]),validIds=a=>Array.isArray(a)&&a.length<=24&&new Set(a).size===a.length&&a.every(id=>ids.has(id));if(!Number.isInteger(l.minute23)||l.minute23<0||l.minute23>89||!Number.isInteger(l.used23)||l.used23<0||l.used23>5||!validIds(l.roster23)||l.roster23.length>11||!validIds(l.out23)||l.roster23.some(id=>l.out23.includes(id))||!Array.isArray(l.parts)||l.parts.length>90||l.parts.reduce((n,p)=>n+(p.minutes||0),0)!==l.minute23||!Array.isArray(l.interventions23)||l.interventions23.length>1000||!Array.isArray(l.goals)||!Array.isArray(l.comm)||!Array.isArray(l.score)||l.score.length!==2||l.score.some(n=>!Number.isInteger(n)||n<0)||l.score[0]+l.score[1]!==l.goals.length)throw Error('Salvare de meci live invalidă');const frames=framesOf(l.parts);if(frames.length!==l.minute23||frames.some((f,i)=>f.min!==i+1))throw Error('Minute live inconsistente');for(const part of l.parts)validateAI24(part);}
function setTaker23(key,id){if(!['freekick23','penalty23'].includes(key)||id&&!eligible22().some(p=>p.id===id&&p.pos!=='P'))return false;const t=ensureTactics22();if((t[key]||'')===id)return false;t[key]=id;return true;}
function takerSkill23(p,kind){return kind==='penalty'?skill22(p,['FIN','CAL','DEC']):skill22(p,['TEH','SUT','CAL']);}
function chooseTaker23(list,kind,id=''){const pool=list.filter(p=>p.pos!=='P');if(!pool.length)return list[0]||null;return pool.find(p=>p.id===id)||pool.slice().sort((a,b)=>takerSkill23(b,kind)-takerSkill23(a,kind))[0];}
function setQuality23(p,kind){const s=takerSkill23(p,kind);return kind==='penalty'?clamp(.75+(s-70)*.003,.57,.88):clamp(.065+(s-65)*.0018,.025,.135);}
// Controlled knockout ties: five kicks each, early clinch, then sudden death. Use eligible players at full time.
function shootout23(lr,h,a){const mineHome=h===0,op=T(mineHome?a:h),last=lr.parts.at(-1),bad=new Set(lr.parts.flatMap(p=>p.cards||[]).filter(c=>c.type!=='yellow').map(c=>c.pid));const mine=state.squad.filter(p=>last?.ids.includes(p.id)&&!bad.has(p.id));const away=(last?.ai24?aiActive24(op,last.ai24,bad):aiStartingXI(op).filter(p=>!bad.has(p.id)));if(!mine.length||!away.length)return null;
 const size=Math.min(mine.length,away.length);const order=(ps,id)=>{const sorted=ps.slice().sort((x,y)=>Number(y.id===id)-Number(x.id===id)||(y.pos!=='P')-(x.pos!=='P')||takerSkill23(y,'penalty')-takerSkill23(x,'penalty'));const a=sorted.slice(0,size),g=sorted.find(p=>p.pos==='P');if(g&&!a.includes(g)&&size>1)a[size-1]=g;return a;};const us=order(mine,tc22().penalty23),them=order(away,''),players=mineHome?[us,them]:[them,us],score=[0,0],attempts=[0,0],kicks=[];let winner=null;
 const kick=side=>{const taker=players[side][attempts[side]%players[side].length],keeper=players[1-side].find(p=>p.pos==='P'),quality=clamp(setQuality23(taker,'penalty')-(keeper?(skill22(keeper,['REF','POZ'])-70)*.0015:0),.5,.9),goal=rng()<quality;attempts[side]++;if(goal)score[side]++;kicks.push({side,name:taker.name,pid:taker.id,goal,score:score.slice()});};
 for(let n=0;n<5&&winner===null;n++)for(const side of [0,1]){kick(side);if(score[0]>score[1]+5-attempts[1]){winner=h;break;}if(score[1]>score[0]+5-attempts[0]){winner=a;break;}}
 for(let n=0;winner===null;n++){if(score[0]!==score[1]){winner=score[0]>score[1]?h:a;break;}kick(0);kick(1);if(n>=99&&score[0]===score[1]){ // bounded guard: in practice probability is negligible
   // Continue with deterministic legal resolution, never an infinite loop.
   const side=rng()<.5?0:1;score[side]++;kicks.push({side,name:players[side][attempts[side]%players[side].length].name,goal:true,score:score.slice(),fallback:true});winner=side===0?h:a;
  }}
 return {winner,score,kicks};
}
// E17.6 lossless persistence. Legacy JSON/code saves remain readable. A compressed save contains the entire state.
const cacheSlots=new Map();let saveDB=null;
const savePending176=new Map(), saveRevisions176=new Map(), saveQueues176=new Map(), saveSizes176=new Map();let flushTimer176=null;
const STORAGE_PREFIX176='gz176:';const MAX_RAW176=96*1024*1024;
const confirmedSaves176=new Map(), recoveredSaves176=new Set();
const backupKey176=n=>'mf001-backup:'+n;
function saveStatus176(){
 if(saveError)return saveFailureLabel176();
 if(savePending176.size||saveQueues176.size)return 'Se salvează…';
 return recoveredSaves176.has(slot)?'Copie anterioară recuperată':'Salvat';
}
function reportError176(reason){if(typeof captureError221==='function')captureError221(reason);try{let l=JSON.parse(localStorage.getItem('mf-errors')||'[]');if(!Array.isArray(l))l=[];l.push({time:new Date().toISOString(),version:GAME_VERSION,text:String(reason?.message||reason).slice(0,350)});localStorage.setItem('mf-errors',JSON.stringify(l.slice(-40)));}catch(_){} }
function getErrors176(){try{const a=JSON.parse(localStorage.getItem('mf-errors')||'[]');return Array.isArray(a)?a.slice(-40).reverse():[];}catch(_){return [];}}
function saveIndicator176(){const nodes=typeof document!=='undefined'&&document.querySelectorAll?document.querySelectorAll('#save176,.save176status'):[];for(const n of nodes){const label=saveStatus176();if(n.textContent!==label)n.textContent=label;n.classList.toggle('neg-v',saveError);}for(const button of document.querySelectorAll?.('[data-action="retrySave176"]')||[])button.hidden=!saveFailedRefs176.has(slot)||saveQueues176.has(slot);}
const saveSnapshots177=new Map(), saveFailedRefs176=new Map(), saveFailures176=new Map(), saveDeleting2915=new Set();
function markSaveFailure176(n,error){saveFailures176.set(n,String(error?.message||error||'Eroare de stocare'));saveError=true;}
function clearSaveFailure176(n){saveFailures176.delete(n);saveFailedRefs176.delete(n);saveError=saveFailures176.size>0;}
function saveFailureLabel176(){return 'Salvare eșuată'+(saveFailures176.size?' · '+[...saveFailures176.keys()].sort().map(n=>'slot '+n).join(', '):'');}
function readSlot(n){const p=savePending176.get(n)||saveSnapshots177.get(n)||saveFailedRefs176.get(n);if(p)return JSON.stringify(p.ref);if(cacheSlots.has(n))return cacheSlots.get(n);try{const v=localStorage.getItem(slotKey(n));return v?.startsWith(STORAGE_PREFIX176)?null:v;}catch(_){return null;}}
// Deterministic omission of *existing*, exactly equal defaults. Never guess modified attributes.
// BEGIN GENERATED MF177 CODEC
const CODEC_FIELDS177=['extra','foot','role','nation','st','career','mor','fit','inj'];
function codecHash177(str){let h=0;for(const ch of str)h=(h*31+ch.charCodeAt(0))>>>0;return h;}
// Every extra key is three ASCII code units. Horner's hash is composable modulo 2^32.
const CODEC_EXTRA177=Object.freeze(['DEC','CAL','REZ','FOR','VIZ','LID','AGR','CTR','DRI','JOC','SUT','PLS'].map(x=>Object.freeze([x,codecHash177(x)])));
function codecDefault177(p,nation,k){switch(k){case 'extra':{
 const result={};
 if(typeof p.id==='string'){
  const prefix=Math.imul(codecHash177(p.id),29791); // 31^3
  for(const [key,suffix] of CODEC_EXTRA177)result[key]=((prefix+suffix)>>>0)%19-9;
 }else for(const [key] of CODEC_EXTRA177)result[key]=codecHash177(p.id+key)%19-9;
 return result;
 }case 'foot':return codecHash177(p.id)%5===0?'Stâng':'Drept';case 'role':return {P:'portar',F:'marcaj',M:'creator',A:'varf'}[p.pos]||'creator';case 'nation':return nation;case 'st':return {apps:0,goals:0,ast:0,rsum:0};case 'career':return {apps:0,goals:0,ast:0,clubs:[]};case 'mor':return 70;case 'fit':return 100;case 'inj':return 0;}}
function packState177(S,nation){
 const team=t=>{
  if(t.id===0||!Array.isArray(t.sq))return t;
  const code=t.cc||nation;
  return {...t,sq:t.sq.map(p=>{
   const o={...p};
   let mask=0;
   for(let i=0;i<CODEC_FIELDS177.length;i++){
    const k=CODEC_FIELDS177[i];
    if(!Object.prototype.hasOwnProperty.call(p,k))continue;
    const fallback=codecDefault177(p,code,k);
    const same=typeof fallback==='object'?JSON.stringify(p[k])===JSON.stringify(fallback):p[k]===fallback;
    if(same){delete o[k];mask|=1<<i;}
   }
   return [mask,o];
  })};
 };
 return {format:'MF177',nation,data:{...S,teams:S.teams.map(team),foreign:S.foreign.map(team)}};
}
// Expanded domestic pyramids can exceed 90 clubs, including a founded club.
const MAX_DOMESTIC_CLUBS177=120;
function unpackState177(wrapper){const modern=wrapper?.format==='MF177';const S=modern?wrapper.data:wrapper;if(!modern&&!S?.packed18)return S;const nation=modern?wrapper.nation:(WORLD.find(l=>l[0]===S.country)?.[1]||'ROU');if(!S||!Array.isArray(S.teams)||!Array.isArray(S.foreign)||S.teams.length>MAX_DOMESTIC_CLUBS177||S.foreign.length>3200)throw Error('Structură de salvare invalidă');for(const t of [...S.teams,...S.foreign]){if(t.id===0||!t.sq)continue;if(!Array.isArray(t.sq)||t.sq.length>100)throw Error('Lot împachetat invalid');if(modern)t.sq=t.sq.map(row=>{if(!Array.isArray(row)||row.length!==2||!Number.isInteger(row[0])||row[0]<0||row[0]>=512||!row[1]||typeof row[1].id!=='string')throw Error('Jucător împachetat invalid');const [mask,p]=row;for(let i=0;i<CODEC_FIELDS177.length;i++)if(mask&(1<<i)){const k=CODEC_FIELDS177[i];if(Object.prototype.hasOwnProperty.call(p,k))throw Error('Câmp duplicat');p[k]=codecDefault177(p,t.cc||nation,k);}return p;});else for(const p of t.sq){if(!p.z)continue;delete p.z;for(const k of CODEC_FIELDS177)if(p[k]==null)p[k]=codecDefault177(p,t.cc||nation,k);}}if(!modern)delete S.packed18;return S;}
// END GENERATED MF177 CODEC
function parseCareer177(raw){
 if(typeof raw!=='string'||raw.length>MAX_RAW176||(raw.length>MAX_RAW176/3&&new TextEncoder().encode(raw).byteLength>MAX_RAW176))throw Error('Salvare prea mare');
 return unpackState177(JSON.parse(raw));
}
function nationFor177(s){return WORLD.find(l=>l[0]===s.country)?.[1]||'ROU';}
async function snapshotBody177(S,nation){const start=performance.now();const rawSize=new Blob([JSON.stringify(S)]).size;if(rawSize>MAX_RAW176)throw Error('Salvare prea mare');const compact=JSON.stringify(packState177(S,nation)),compactBlob=new Blob([compact]),compactSize=compactBlob.size;if(compactSize>MAX_RAW176)throw Error('Salvare prea mare');let packed=compact;if(typeof CompressionStream==='function'&&typeof DecompressionStream==='function')packed=await new Response(compactBlob.stream().pipeThrough(new CompressionStream('gzip'))).blob();return {compact,packed,rawSize,compactSize,ms:Math.round(performance.now()-start)};}
async function snapshot177(s){const nation=nationFor177(s);if(typeof Worker!=='function')return snapshotBody177(s,nation);const source=`const MAX_RAW176=${MAX_RAW176};const CODEC_FIELDS177=${JSON.stringify(CODEC_FIELDS177)};${codecHash177.toString()}\nconst CODEC_EXTRA177=${JSON.stringify(CODEC_EXTRA177)};\n${codecDefault177.toString()}\n${packState177.toString()}\n${snapshotBody177.toString()}\nself.onmessage=async e=>{try{self.postMessage(await snapshotBody177(e.data.s,e.data.nation));}catch(x){self.postMessage({error:String(x.message||x)})}};`;const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));let worker;try{worker=new Worker(url);}catch(e){URL.revokeObjectURL(url);return snapshotBody177(s,nation);}URL.revokeObjectURL(url);try{return await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Timp de salvare depășit')),30000);worker.onmessage=e=>{clearTimeout(timer);e.data.error?reject(Error(e.data.error)):resolve(e.data)};worker.onerror=e=>{clearTimeout(timer);reject(Error(e.message||'Worker salvare'))};try{worker.postMessage({s,nation});}catch(e){clearTimeout(timer);reject(e);}});}finally{worker.terminate();}}
function bytesB64176(a){let s='';for(let i=0;i<a.length;i+=0x6000)s+=String.fromCharCode(...a.subarray(i,i+0x6000));return btoa(s);}
function fromB64176(s){const str=atob(s),a=new Uint8Array(str.length);for(let i=0;i<str.length;i++)a[i]=str.charCodeAt(i);return a;}
async function bounded176(stream,max=MAX_RAW176){const reader=stream.getReader(),parts=[];let total=0;try{for(;;){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>max){try{await reader.cancel();}catch(_){}throw Error('Salvare decomprimată prea mare');}parts.push(value);}return new Blob(parts);}finally{reader.releaseLock();}}
async function packCareer176(raw){return (await snapshot177(parseCareer177(raw))).packed;}
async function rawCareer177(value){
 if(value==null)return null;
 if(typeof value==='string'&&!value.startsWith(STORAGE_PREFIX176)){
  if(value.length>MAX_RAW176||(value.length>MAX_RAW176/3&&new Blob([value]).size>MAX_RAW176))throw Error('Salvare prea mare');
  return value;
 }
 if(typeof value==='string'&&value.length>STORAGE_PREFIX176.length+4*Math.ceil(MAX_RAW176/3))throw Error('Salvare prea mare');
 if(!(typeof value==='string'||value instanceof Blob||ArrayBuffer.isView(value)||value instanceof ArrayBuffer))throw Error('Format de salvare invalid');
 const blob=typeof value==='string'?new Blob([fromB64176(value.slice(STORAGE_PREFIX176.length))]):value instanceof Blob?value:new Blob([value]);
 if(blob.size>MAX_RAW176)throw Error('Salvare prea mare');
 const magic=new Uint8Array(await blob.slice(0,2).arrayBuffer());
 if(magic[0]!==31||magic[1]!==139)return new TextDecoder('utf-8',{fatal:true}).decode(await blob.arrayBuffer());
 if(typeof DecompressionStream==='undefined')throw Error('Browserul nu poate decomprima salvarea');
 const expanded=await bounded176(blob.stream().pipeThrough(new DecompressionStream('gzip')));
 return new TextDecoder('utf-8',{fatal:true}).decode(await expanded.arrayBuffer());
}
async function unpackCareer176(value){const raw=await rawCareer177(value);return raw===null?null:JSON.stringify(parseCareer177(raw));}
async function exportCode177(){const {packed,compact}=await snapshot177(state);if(typeof packed==='string')return bytesB64176(new TextEncoder().encode(compact));return 'MFZ1:'+bytesB64176(new Uint8Array(await packed.arrayBuffer()));}
async function decodeCode177(code){if(code.length>MAX_RAW176*1.4)throw Error('Cod prea mare');code=code.trim().replace(/\s+/g,'');if(code.length>MAX_RAW176*1.4)throw Error('Cod prea mare');const raw=code.startsWith('MFZ1:')?await rawCareer177(STORAGE_PREFIX176+code.slice(5)):new TextDecoder('utf-8',{fatal:true}).decode(fromB64176(code));const s=parseCareer177(raw);validateSave(s);return s;}
function transaction176(mode,fn){if(mode==='readwrite')assertWriter2915();return new Promise((resolve,reject)=>{const tx=saveDB.transaction('careers',mode,mode==='readwrite'?{durability:'strict'}:undefined);let req;try{req=fn(tx.objectStore('careers'));}catch(e){try{tx.abort();}catch(_){}reject(e);return;}tx.oncomplete=()=>resolve(req?.result);tx.onerror=()=>reject(tx.error||Error('Eroare IndexedDB'));tx.onabort=()=>reject(tx.error||Error('Tranzacție anulată'));});}
function enqueue176(n,task){const prev=saveQueues176.get(n)||Promise.resolve(),p=prev.catch(()=>{}).then(task);saveQueues176.set(n,p);p.catch(e=>{markSaveFailure176(n,e);reportError176(e);}).finally(()=>{if(saveQueues176.get(n)===p)saveQueues176.delete(n);saveIndicator176();});return p;}
function flushCareer176(){if(flushTimer176!==null){clearTimeout(flushTimer176);flushTimer176=null;}for(const [n,p] of savePending176){savePending176.delete(n);saveSnapshots177.set(n,p);enqueue176(n,async()=>{try{if(saveRevisions176.get(n)!==p.rev)return;validateSave(p.ref);const data=await snapshot177(p.ref);if(saveRevisions176.get(n)!==p.rev)return;const packed=data.packed;saveSizes176.set(n,{raw:data.rawSize,compact:data.compactSize,packed:typeof packed==='string'?new Blob([packed]).size:packed.size,ms:data.ms});assertWriter2915();await writeImported2912(n,data);cacheSlots.set(n,data.compact);slotSummaries176.delete(n);clearSaveFailure176(n);globalThis.MFProfile06?.recordRaw(data.compact);}catch(err){if(saveRevisions176.get(n)===p.rev)saveFailedRefs176.set(n,p);throw err;}finally{if(saveSnapshots177.get(n)===p)saveSnapshots177.delete(n);}});}saveIndicator176();}
function persistCareer(){try{assertWriter2915();globalThis.MFProfile06?.ensure(state);}catch(e){markSaveFailure176(slot,e);saveIndicator176();return;}const n=slot,rev=(saveRevisions176.get(n)||0)+1;saveRevisions176.set(n,rev);savePending176.set(n,{ref:state,rev});try{localStorage.setItem(SLOT_KEY,String(n));}catch(_){}if(flushTimer176===null)flushTimer176=setTimeout(flushCareer176,250);saveIndicator176();}
function deleteSlot(n){assertWriter2915();if(saveDeleting2915.has(n))return saveQueues176.get(n);saveDeleting2915.add(n);saveRevisions176.set(n,(saveRevisions176.get(n)||0)+1);savePending176.delete(n);saveSnapshots177.delete(n);saveFailedRefs176.delete(n);const revision=saveRevisions176.get(n);return enqueue176(n,async()=>{if(saveRevisions176.get(n)!==revision)return;assertWriter2915();if(saveDB)await transaction176('readwrite',st=>{st.delete(backupKey176(n));return st.delete(n);});assertWriter2915();localStorage.removeItem(slotKey(n));localStorage.removeItem(slotKey(n)+'-fallback176');cacheSlots.set(n,null);confirmedSaves176.delete(n);recoveredSaves176.delete(n);clearSaveFailure176(n);}).finally(()=>{saveDeleting2915.delete(n);if(typeof render==='function')render();});}
async function bootE12(){
 let dbOpenError=null;
 const launch=career=>{state=prepareLoadedCareer176(career);if(state){try{migrate();}catch(e){reportError176(e);markSaveFailure176(slot,e);state=null;}}render();};
 try{if(typeof indexedDB!=='undefined')saveDB=await new Promise((resolve,reject)=>{let settled=false;const req=indexedDB.open('manager-fotbal-e12',1),finish=(err,value)=>{if(settled){if(value)value.close();return;}settled=true;clearTimeout(timer);err?reject(err):resolve(value);},timer=setTimeout(()=>finish(Error('Deschiderea IndexedDB a durat prea mult')),8000);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('careers'))req.result.createObjectStore('careers');};req.onsuccess=()=>finish(null,req.result);req.onerror=()=>finish(req.error||Error('IndexedDB indisponibil'));req.onblocked=()=>finish(Error('IndexedDB blocat de altă filă'));});}catch(e){dbOpenError=e;reportError176(e);saveDB=null;}
 const selected=slot;
 const careers=await Promise.all(CAREER_SLOTS_MON03.map(n=>loadDurableSlot176(n,dbOpenError,n===selected)));
 launch(careers[selected-1]);
}
async function loadDurableSlot176(n,readError=null,keepCareer=false){
 let preferred=false, local=null;
 try{
  local=localStorage.getItem(slotKey(n));
  preferred=localStorage.getItem(slotKey(n)+'-fallback176')==='1';
 }catch(error){readError=error;}
 const fromDB=key=>saveDB?transaction176('readonly',store=>store.get(key)):null;
 const candidates=preferred
  ?[()=>local,()=>fromDB(n),()=>fromDB(backupKey176(n))]
  :[()=>fromDB(n),()=>fromDB(backupKey176(n)),()=>local];
 for(let i=0;i<candidates.length;i++){
  try{
   const value=await candidates[i]();
   if(value==null)continue;
   const raw=await rawCareer177(value), expanded=parseCareer177(raw);
   validateSave(expanded);
   cacheSlots.set(n,raw);
   confirmedSaves176.set(n,value);
   slotSummaries176.set(n,{raw,summary:summarizeSlot176(expanded)});
   saveSizes176.set(n,{packed:typeof value==='string'?new Blob([value]).size:value.byteLength??value.size});
   if(readError||(i===1&&!preferred)||(preferred&&i>0))recoveredSaves176.add(n);
   return keepCareer?expanded:null;
  }catch(error){readError=error;reportError176(error);}
 }
 if(readError)markSaveFailure176(n,readError);
}

function retrySave176(n){
 assertWriter2915();
 const failed=saveFailedRefs176.get(n);
 if(!failed||saveQueues176.has(n)||saveDeleting2915.has(n))return;
 const revision=(saveRevisions176.get(n)||0)+1;
 saveRevisions176.set(n,revision);
 savePending176.set(n,{ref:failed.ref,rev:revision});
 flushCareer176();
}
async function downloadCareer(){try{const s=state.season,{packed}=await snapshot177(state),gzip=typeof packed!=='string',a=document.createElement('a'),url=URL.createObjectURL(gzip?packed:new Blob([packed],{type:'application/json'}));a.href=url;a.download='Manager_Fotbal_S'+s+(gzip?'.json.gz':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}catch(e){reportError176(e);alert('Exportul a eșuat. Încearcă din nou.');}}
let offlineState298='';
function offlineHint298(){return offlineState298||(location.protocol==='file:'?'Accesul offline nu poate fi pregătit în acest mod.':'Se pregătește accesul offline.');}
function offlinePaint298(){for(const e of document.querySelectorAll('[data-offline298]'))e.textContent=offlineHint298();}
async function setupOffline298(){if(typeof window.mfSetupOffline2915==='function')return window.mfSetupOffline2915();}
function diagnosticSaveSize176(n){
 const size=saveSizes176.get(n),raw=cacheSlots.get(n);
 if(size&&size.raw===undefined&&raw){
  try{size.raw=new Blob([JSON.stringify(parseCareer177(raw))]).size;}catch(_){return null;}
 }
 return size?.raw===undefined?null:size;
}
function storagePanel176(){if(!developerUI2913)return `<section class="panel"><h2 data-mf-static>Salvare și acces offline</h2><p class="note" id="save176">${esc(saveStatus176())}</p><button class="btn ghost" data-action="retrySave176" ${saveFailedRefs176.has(slot)?'':'hidden'} data-mf-static>Reîncearcă salvarea</button><p class="note" data-offline298>${esc(offlineHint298())}</p><button type="button" class="btn ghost" data-pwa-check data-mf-static>Verifică actualizările</button><p class="note" data-mf-static>Așteaptă mesajul „Salvat” înainte de a închide jocul. Păstrează periodic o copie a carierei.</p></section>`;const size=diagnosticSaveSize176(slot),errors=getErrors176();return `<section class="panel"><div class="row"><h2 data-mf-static>Stocare și diagnostic</h2></div><p class="note" data-offline298>${esc(offlineHint298())}</p><button type="button" class="btn ghost" data-pwa-check data-mf-static>Verifică actualizările</button><p class="note" id="save176">${esc(saveStatus176())}</p><button class="btn ghost" data-action="retrySave176" ${saveFailedRefs176.has(slot)?'':'hidden'} data-mf-static>Reîncearcă salvarea</button>${size?`<div class="stats"><div><b class="num">${(size.raw/1e6).toFixed(2)} MB</b><span data-mf-static>JSON inițial</span></div><div><b class="num">${(size.packed/1e6).toFixed(2)} MB</b><span data-mf-static>Stocare</span></div><div><b class="num">${Math.round(100*(1-size.packed/Math.max(1,size.raw)))}%</b><span data-mf-static>Reducere</span></div></div>`:''}<p class="note" data-mf-static>Salvarea elimină numai valorile identice cu cele reconstructibile; restul rămâne intact. Împachetarea și gzip rulează în fundal dacă browserul permite. Așteaptă mesajul „Salvat” înainte de a închide jocul. Exportă periodic o copie.</p><details><summary>Jurnal local de erori (${errors.length})</summary>${errors.map(e=>`<div class="hrow"><small>${esc(e.time)} · ${esc(e.version)}</small><p>${esc(e.text)}</p></div>`).join('')||'<p class="note" data-mf-static>Nicio eroare înregistrată.</p>'}<button class="btn ghost small" data-action="clearerrors176" data-mf-static>Golește jurnalul</button></details></section>`;}

function validateSave(s){globalThis.MFChallenges?.validate(s);validateWorld05(s);if(s?.mfProfileId06!==undefined&&!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(s.mfProfileId06))throw Error("Identificator profil invalid");if(s?.live?.mode23)validateLive23(s);if(!s||s.v!==2||!s.club||!Array.isArray(s.squad)||!Array.isArray(s.teams)||!Array.isArray(s.foreign)||s.teams.length<8||s.teams.length>99||s.foreign.length>3200||!Number.isFinite(s.club.budget)||!s.teams[0]||s.teams[0].id!==0||!s.fixtures||!s.table)throw Error('Salvare invalidă');if(s.teams.some((t,i)=>t.id!==i)||s.foreign.some((t,i)=>t.id!==100+i)||s.squad.some(p=>!p.id||!Number.isFinite(p.ovr)||!Number.isFinite(p.wage)))throw Error('Date invalide');const scan=[s];let count=0;while(scan.length){const x=scan.pop();if(++count>5000000)throw Error('Salvare prea complexa');if(x&&typeof x==='object'){for(const k of Object.keys(x)){if((k.length===9&&(k==='__proto__'||k==='prototype'))||(k.length===11&&k==='constructor'))throw Error('Cheie interzisa');const v=x[k],type=typeof v;if(type==='number'){if(!Number.isFinite(v))throw Error('Valoare invalida');}else if(type==='string'){if(v.length>1000000)throw Error('Text prea lung');}else if(type==='object'&&v)scan.push(v);}}}validateDomain2915(s);}
function assertWriter2915(){if(typeof window!=='undefined'&&typeof window.mfAssertWriter2915==='function')window.mfAssertWriter2915();}
function validateDomain2915(s){
 const bad=m=>{throw Error('Salvare invalidă: '+m);};
 const version=v=>String(v||'').match(/^\d+(?:\.\d+){1,3}/)?.[0].split('.').map(Number);
 const a=version(s.release),b=version(EXPANSION_SAVE_VERSION);if(s.release!=null&&!a)bad('versiune necunoscută');if(a)for(let i=0;i<Math.max(a.length,b.length);i++){if((a[i]||0)>(b[i]||0))bad('versiune mai nouă; actualizează jocul');if((a[i]||0)<(b[i]||0))break;}
 if(s.competitionRulesVersion!=null&&s.competitionRulesVersion!==1)bad('regulament necunoscut; actualizează jocul');
 if(s.expansionRulesVersion!=null&&s.expansionRulesVersion!==1)bad('regulament de expansiune necunoscut');
 if(s.expansionRulesVersion===1&&(s.competitionRulesVersion!==1||s.release!==EXPANSION_SAVE_VERSION))bad('versiunea regulamentului de expansiune');
 if(s.competitionRulesVersion===1&&s.expansionRulesVersion!==1&&s.release!==RULES_SAVE_VERSION006)bad('versiunea regulamentului');
 if(!Number.isInteger(s.season)||s.season<1)bad('sezon');
 const validId=x=>typeof x==='string'&&/^p[0-9a-z]{1,24}$/i.test(x)&&Number.isSafeInteger(parseInt(x.slice(1),36));
 const ids=new Set();
 function roster(list,seen,kind){if(list==null)return;if(!Array.isArray(list))bad('lot '+kind);for(const q of list){if(!q||!validId(q.id)||seen.has(q.id))bad('identificator jucător invalid sau duplicat');seen.add(q.id);if(!Number.isFinite(q.ovr)||q.ovr<1||q.ovr>99)bad('rating');if(q.pot!=null&&(!Number.isFinite(q.pot)||q.pot<1||q.pot>99))bad('potențial');if(!Number.isFinite(q.wage)||q.wage<0)bad('salariu');if(q.value!=null&&(!Number.isFinite(q.value)||q.value<0))bad('valoare');if(!['P','F','M','A'].includes(q.pos))bad('post');if(!Number.isSafeInteger(q.age)||q.age<14)bad('vârstă');if(q.cy!=null&&(!Number.isInteger(q.cy)||q.cy<0||q.cy>100))bad('contract');if(q.pot!=null&&q.pot<q.ovr)bad('potențial sub rating');if(typeof q.name!=='string'||q.name.length>200||/<\/?[a-z][^>]*>|[\x00-\x1f]/i.test(q.name))bad('nume jucător');}}
 roster(s.squad,ids,'propriu');roster(s.youth,ids,'academie');
 const domesticIds=new Set(s.teams.map(t=>t.id)), squadIds=new Set(s.squad.map(p=>p.id));
 if(s.club.lineup!=null&&(!Array.isArray(s.club.lineup)||s.club.lineup.some(id=>!squadIds.has(id))||new Set(s.club.lineup).size!==s.club.lineup.length))bad('titulari invalizi');
 if(Array.isArray(s.fixtures)||typeof s.fixtures!=='object'||!Array.isArray(s.fixtures[s.teams[0].div]))bad('calendar');
 for(const rounds of Object.values(s.fixtures)){
  if(!Array.isArray(rounds))bad('calendar');
  for(const matches of rounds){
   if(!Array.isArray(matches)||matches.some(match=>!Array.isArray(match)||match.length!==2||match[0]===match[1]||match.some(id=>id!==-1&&!domesticIds.has(id))))bad('referință invalidă în calendar');
  }
 }
 if(Array.isArray(s.table)||Object.keys(s.table).some(id=>!domesticIds.has(Number(id))))bad('referință invalidă în clasament');
 if(s.competitionRulesVersion===1){
  const checkSplit=(groups,ids,tier)=>{
   if(!groups)return;
   const arrays=tier===1?[groups.top,groups.bottom]:[groups.top,groups.bottom,groups.groupB];
   const expected=tier===1?[6,10]:[6,8,8];
   if(arrays.some((list,i)=>!Array.isArray(list)||list.length!==expected[i]))bad('grupe de campionat');
   const members=new Set(arrays.flat());
   if(members.size!==ids.length||ids.some(id=>!members.has(id)))bad('club duplicat sau absent din grupe');
   if(tier===1&&(!Array.isArray(groups.rounded)||groups.rounded.some(id=>!members.has(id))||new Set(groups.rounded).size!==groups.rounded.length))bad('punctaj rotunjit');
  };
  if(s.country==='România'){
   checkSplit(s.split,s.teams.filter(t=>t.div===1).map(t=>t.id),1);
   checkSplit(s.split2,s.teams.filter(t=>t.div===2).map(t=>t.id),2);
  }else if(s.flg){
   for(const tier of [1,2]){
    const league=s.flg[flgKey('România',tier)];
    if(league)checkSplit(league.split,league.ids,tier);
   }
  }
 }
 for(const t of [...s.teams,...s.foreign]){if(typeof t.name!=='string'||t.name.length>200||/<\/?[a-z][^>]*>|[\x00-\x1f]/i.test(t.name))bad('nume club');if(t.id!==0)roster(t.sq,ids,'AI');}
 roster(s.market,new Set(),'piață');if(s.world2917!=null&&![0,1].includes(s.world2917))bad('modelul universului');if(s.loans!=null){if(!Array.isArray(s.loans))bad('împrumuturi');roster(s.loans.map(l=>l?.p),ids,'împrumuturi');}if(s.f2Free!=null)roster(s.f2Free.map(x=>x?.p),ids,'liberi');
 for(const table of [s.table,...Object.values(s.flg||{}).map(l=>l.table)]){if(!table||typeof table!=='object')bad('clasament');for(const r of Object.values(table)){for(const k of ['w','d','l','gf','ga'])if(r[k]!=null&&(!Number.isInteger(r[k])||r[k]<0))bad('statistici clasament');if(!Number.isInteger(r.pts)||r.pts>3*r.w+r.d)bad('punctaj');}}
 // Legacy entries can contain apostrophes, but player identifiers never contain markup.
 if(s.masterStaffMarket21!==undefined&&!masterStaffMarketValid21(s))bad('staff market invalid');
 if(s.masterCountry21!==undefined&&!masterCountryValid21(s.masterCountry21,s.season))bad("indici Master invalidi");
 if(s.masterTV21!==undefined&&!masterTVValid21(s.masterTV21,s.season))bad("contrat TV Master invalid");
 if(s.masterSeason21!==undefined&&!masterSeasonHistoryValid21(s.masterSeason21,s.season))bad("istoric Master invalid");
 if(s.masterProfile21!==undefined&&!(['master','rc8'].includes(s.masterProfile21)))bad('profil Master invalid');
 if(s.masterCash21!==undefined&&!masterCashValid21(s.masterCash21))bad('jurnal de numerar Master invalid');
 if(s.club.financeYear?.masterDomestic21!==undefined&&!masterUserDomesticValid21(s.club.financeYear.masterDomestic21))bad('venit domestic Master invalid');
 if([...s.teams,...s.foreign].some(t=>t.masterOperating21!==undefined&&!masterOperatingValid21(t.masterOperating21)))bad('decontare operationala AI Master invalida');
 if(s.masterJournal21!==undefined&&!masterJournalValid21(s.masterJournal21))bad('jurnal Master invalid');
 if(s.club.masterStrategy21!==undefined&&!Object.hasOwn(MASTER_STRATEGIES21,s.club.masterStrategy21))bad('strategie Master necunoscută');
 const stack=[s];while(stack.length){const x=stack.pop();for(const k of Object.keys(x)){const v=x[k];if(v&&typeof v==='object')stack.push(v);else if(typeof v==='string'&&(k.length===2||k.length===3||k.length===8)&&/^(id|pid|playerId)$/i.test(k)&&/[<>"'`\x00-\x1f]/.test(v))bad('identificator nesigur');}}
}

function careerSetupHTML(){return `<section class="panel e12setup"><div class="eyebrow" data-mf-static>NOUA CARIERĂ</div><label data-mf-static>Țară<select id="e12country">${PLAYABLE.map(l=>`<option ${chosenCountry===l[0]?'selected':''}>${esc(l[0])}</option>`).join('')}</select></label><label data-mf-static>Nivel<select id="e12difficulty">${Object.keys(RULES).map(k=>`<option value="${esc(k)}" ${chosenDifficulty===k?'selected':''}>${k[0].toUpperCase()+k.slice(1)}</option>`).join('')}</select></label><label data-mf-static>Numele managerului<input id="e12manager" type="text" maxlength="36" value="${esc(chosenManager)}"></label><p class="note" data-mf-static>Accesibil: progres și toleranță mai mari. Expert: disciplină financiară și obiective stricte. Rezultatele nu sunt trucate.</p></section>`;}
function advancedTacticsHTML(){const i=instr(),c=state.club,opts=[['press','Presing'],['tempo','Ritm'],['width','Lățime'],['line','Linie defensivă']];const x=bestXI(state.squad),cols=['P','F','M','A'];return `<details class="e12tactics"><summary data-mf-static>⚙ Tactică avansată și primul 11</summary><div class="e12pitch">${cols.map(k=>`<div class="e12line">${x[k].map(a=>`<button data-action="pcard" data-id="${esc(a.p.id)}"><b>${a.p.ovr}</b><small>${esc(a.p.name.split(' ').at(-1))}</small></button>`).join('')}</div>`).join('')}</div>${opts.map(([k,label])=>`<div class="row"><b>${label}</b><div class="seg e12seg">${[-1,0,1].map(n=>`<button data-action="instr" data-v="${k}:${n}" aria-pressed="${i[k]===n}">${n===-1?'−':n===0?'Med':'+'}</button>`).join('')}</div></div>`).join('')}<label data-mf-static>Viteză reluare <select id="e12speed">${[[600,'1x'],[300,'2x'],[150,'4x'],[80,'8x']].map(([v,l])=>`<option value="${esc(v)}" ${c.replaySpeed===v||(![600,300,150,80].includes(c.replaySpeed)&&v===300)?'selected':''}>${l}</option>`).join('')}</select></label>${state.live?'<div class="seg"><button data-action="talk" data-v="calm" data-mf-static>Calmează</button><button data-action="talk" data-v="motivate" data-mf-static>Motivează</button></div>':''}<p class="note" data-mf-static>Presingul și ritmul ridicat cresc consumul de energie; adversarii reacționează la scor după minutul 58.</p></details>`;}
function liveDisciplineHTML(L){const cards=(L.parts||[]).flatMap(p=>p.cards||[]);return `<p class="meta">🟨 ${cards.filter(c=>c.us&&c.type==='yellow').length} · 🟥 ${cards.filter(c=>c.us&&c.type==='red').length} · Accidentări ${cards.filter(c=>c.us&&c.type==='injury').length}</p>`;}
function playerExtraHTML(p,inSquad){stableExtra(p);return `<h3 data-mf-static>Profil tactic</h3><p class="note">Poziții potrivite (calculate din atribute): ${naturalPositions22(p).map(x=>esc(x.pos)).join(" · ")}. Rolurile de poziție și sarcinile se configurează în Meci → Tactică → Primul 11.</p><div class="stats"><div><b class="num">${esc(p.nation)}</b><span data-mf-static>Țară</span></div><div><b class="num">${esc(p.foot)}</b><span data-mf-static>Picior</span></div><div><b class="num">${p.career.apps}</b><span data-mf-static>Meciuri în carieră</span></div></div>${Object.entries(EX_NAMES).map(([k,l])=>`<div class="attrbar"><span>${l}</span><div><i style="width:${exAttr(p,k)}%"></i></div><b>${exAttr(p,k)}</b></div>`).join('')}${inSquad?`<h3 data-mf-static>Rol individual</h3><div class="seg">${ROLES[p.pos].map(([k,l])=>`<button data-action="role" data-id="${esc(p.id)}" data-v="${esc(k)}" aria-pressed="${p.role===k}">${l}</button>`).join('')}</div><p class="note">${p.ban?`Suspendat ${p.ban} meciuri. `:''}Galbene în sezon: ${p.yellows||0}.</p>`:''}`;}
function careerHTML(){const S=state,M=S.managerCareer;if(!M)return '';const offers=eligibleJobs();return `<section class="panel"><div class="eyebrow" data-mf-static>CARIERA MANAGERULUI</div><div class="row"><h2>${esc(M.name)}</h2><span class="divtag">Rep. ${M.rep}/100</span></div><div class="stats"><div><b class="num">${M.clubs.length}</b><span data-mf-static>Cluburi</span></div><div><b class="num">${M.honours.length}</b><span data-mf-static>Trofee</span></div><div><b class="num">${M.dismissals}</b><span data-mf-static>Demiteri</span></div></div>${M.clubs.slice(-5).reverse().map(x=>`<div class="hrow"><b>${esc(x.club)}</b><div class="pmeta">${esc(x.country)} · din S${x.from}</div></div>`).join('')}${S.seasonOver?`<h3>${S.fired?'Caută un nou contract':'Piața managerilor'}</h3>${offers.length?offers.map(t=>`<div class="offer"><div><b>${esc(t.name)}</b><div class="pmeta">${esc(t.country||activeCountry)} · Liga ${t.div} · ${t.str}</div></div><button class="btn small ${pending==='job:'+t.id?'danger':'ghost'}" data-action="job" data-id="${esc(t.id)}">${pending==='job:'+t.id?'Confirmă':'Preia'}</button></div>`).join(''):'<p class="note" data-mf-static>Nicio ofertă potrivită reputației.</p>'}`:'<p class="note" data-mf-static>Ofertele de angajare apar la final de sezon. Trofeele managerului te urmează.</p>'}</section>`;}
function financeExtraHTML(){const c=state.club;return `<section class="panel"><h2 data-mf-static>Creditele clubului</h2><div class="stats"><div><b class="num">${money(weeklyWages())}</b><span data-mf-static>Salarii / săpt.</span></div><div><b class="num">${money(totalDebt27(c))}</b><span data-mf-static>Datorie totală</span></div></div><p class="note">Limită credit ${money(creditLimit())}, dobândă ${Math.round(clubDebtRate178(c)*1000)/10}% pe sezon, contabilizată separat.</p><div class="seg"><button data-action="credit" ${recoveryActive27()?'disabled':''} data-mf-static>Împrumut bancar</button><button data-action="repay" ${(c.debt||0)<=0?'disabled':''}>Rambursează</button></div><button class="btn ghost small" data-action="fileexport" data-mf-static>Exportă fișier comprimat</button><label class="note" data-mf-static>Importă o salvare în slotul curent<input type="file" id="e12file" accept=".json,.gz,application/json,application/gzip"></label></section>`;}
function handleE12(a,t){if(a==='instr'){const [k,v]=t.dataset.v.split(':');state.club.instructions||={};state.club.instructions[k]=+v;save();render();return true;}if(a==='role'){const p=state.squad.find(x=>x.id===t.dataset.id);if(p&&ROLES[p.pos].some(r=>r[0]===t.dataset.v)){p.role=t.dataset.v;save();render();}return true;}if(a==='talk'){if(state.live&&!state.live.talked){state.live.talked=true;state.squad.forEach(p=>p.mor=clamp(p.mor+(t.dataset.v==='motivate'?3:1),20,100));save();render();}return true;}if(a==='credit'||a==='repay'){bankAction(a==='repay');render();return true;}if(a==='fileexport'){downloadCareer();return true;}if(a==='jobmarket'){tab='club';clubSub='general';render();window.scrollTo(0,0);return true;}if(a==='job'){const id=+t.dataset.id;if(pending!=='job:'+id){pending='job:'+id;render();return true;}pending=null;if(changeClub(id)){resetNavigation172();render();window.scrollTo(0,0);}return true;}return false;}
function handleE12Change(el){if(!el)return false;if(el.id==='e12country'){chosenCountry=el.value;configureCountry(chosenCountry);render();return true;}if(el.id==='e12difficulty'){chosenDifficulty=el.value;return true;}if(el.id==='e12manager'){chosenManager=el.value.trim().slice(0,36)||'Manager';return true;}if(el.id==='e12speed'){state.club.replaySpeed=+el.value;save();return true;}if(el.id==='e12file'||el.id==='startFile177'){const f=el.files?.[0];if(!f)return true;const n=el.id==='startFile177'?Number(document.getElementById('importSlot177')?.value||1):slot;if(!confirm('Înlocuiești cariera din slotul '+n+'?')){el.value='';return true;}importCareer177(async()=>parseCareer177(await rawCareer177(f)),n).catch(e=>{reportError176(e);alert('Importul a eșuat. Cariera existentă nu a fost înlocuită.');});return true;}return false;}

// 2.9.12: stage, validate and persist the imported career before replacing the active state.
async function sameStoredSave176(expected, actual){
 if(typeof expected==='string')return expected===actual;
 if(!(actual instanceof Blob)||expected.size!==actual.size)return false;
 const [left,right]=await Promise.all([expected.arrayBuffer(),actual.arrayBuffer()]);
 const bytes=new Uint8Array(left), readback=new Uint8Array(right);
 return bytes.every((byte,i)=>byte===readback[i]);
}

async function writeImported2912(n,data){
 assertWriter2915();
 const key=slotKey(n),flag=key+'-fallback176';
 let previousFlag=null,previousLocal=null,localReadable=true;
 try{
  previousFlag=localStorage.getItem(flag);
  previousLocal=localStorage.getItem(key);
 }catch(_){localReadable=false;}

 if(saveDB&&!(previousFlag==='1'&&previousLocal)){
  const previous=confirmedSaves176.get(n);
  let committed=false;
  try{
   await transaction176('readwrite',store=>{
    if(previous!=null)store.put(previous,backupKey176(n));
    return store.put(data.packed,n);
   });
   committed=true;
   const stored=await transaction176('readonly',store=>store.get(n));
   if(!await sameStoredSave176(data.packed,stored))throw Error('Salvarea nu a trecut verificarea după scriere');
   confirmedSaves176.set(n,stored);
   try{localStorage.removeItem(flag);localStorage.removeItem(key);}catch(_){}
   return 'IndexedDB';
  }catch(error){
   reportError176(error);
   if(committed){
    try{
     await transaction176('readwrite',store=>previous==null?store.delete(n):store.put(previous,n));
    }catch(rollbackError){reportError176(rollbackError);}
    throw error;
   }
   if(!localReadable)throw error;
  }
 }

 if(!localReadable)throw Error('Stocarea locală nu este accesibilă');
 const value=typeof data.packed==='string'?data.packed:STORAGE_PREFIX176+bytesB64176(new Uint8Array(await data.packed.arrayBuffer()));
 let wrote=false;
 try{
  assertWriter2915();
  localStorage.setItem(flag,'1');
  localStorage.setItem(key,value);
  wrote=true;
  if(localStorage.getItem(key)!==value||localStorage.getItem(flag)!=='1')throw Error('Salvarea nu a trecut verificarea după scriere');
 }catch(error){
  if(wrote)try{if(previousLocal===null)localStorage.removeItem(key);else localStorage.setItem(key,previousLocal);}catch(rollbackError){reportError176(rollbackError);}
  try{if(previousFlag===null)localStorage.removeItem(flag);else localStorage.setItem(flag,previousFlag);}catch(rollbackError){reportError176(rollbackError);}
  throw error;
 }
 confirmedSaves176.set(n,value);
 return 'localStorage';
}
