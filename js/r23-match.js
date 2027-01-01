/* R23.3: deterministic sporting kernel with optional 15-minute breaks. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFR23Match=api;})(globalThis,function(){
'use strict';
const roles=['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'];
const formations=Object.freeze(Object.fromEntries(['4-3-3','4-4-2','4-5-1','3-5-2','5-3-2'].map(f=>{const [d,m,a]=f.split('-').map(Number);return [f,Object.freeze(['GK',...Array(d).fill('DEF'),...Array(m).fill('MID'),...Array(a).fill('FWD')])];})));
const shapeOf=plan=>plan?.formation===undefined?'4-3-3':plan.formation;
function shapeRoles(formation='4-3-3'){if(!Object.hasOwn(formations,formation))throw Error('formation');return formations[formation];}
const options={build:['short','mixed','direct'],press:['low','balanced','high'],line:['low','mid','high']};
const defaults={build:'mixed',press:'balanced',line:'mid'};
// R25.4: optional, versioned user plan. A neutral advanced plan with natural
// positions is numerically identical to the existing sporting kernel.
const advancedOptions=Object.freeze({mentality:Object.freeze(['defensive','balanced','attacking']),width:Object.freeze(['narrow','balanced','wide']),tempo:Object.freeze(['slow','balanced','quick'])});
const advancedDefaults=Object.freeze({advancedVersion:1,mentality:'balanced',width:'balanced',tempo:'balanced'});
const tacticOptions=Object.freeze({...options,...advancedOptions});
const activeOptions=plan=>plan?.advancedVersion===1?tacticOptions:options;
const formationOf=value=>typeof value==='string'?value:shapeOf(value);
const fieldRole=r=>['DEF','MID','FWD'].includes(r);
function classicRole(p,role,plan){return !!p&&(p.role===role||plan?.advancedVersion===1&&fieldRole(p.role)&&fieldRole(role));}
function canPlay(p,role,plan){
 return classicRole(p,role,plan)||!!p&&plan?.advancedVersion===1&&roles.includes(role)&&roles.includes(p.role);
}
function keeperRank(a,b){
 return Number(b.role==='GK')-Number(a.role==='GK')||
  positionQuality(b,'GK')*(.65+.35*b.energy/100)-positionQuality(a,'GK')*(.65+.35*a.energy/100)||a.id.localeCompare(b.id);
}
function matchKeeper(side){
 const p=side.players.find(p=>p.id===side.xi[0]&&!side.inactive?.includes(p.id))??on(side).sort(keeperRank)[0];
 return {...p,save:positionQuality(p,'GK')};
}
const adaptation=(p,role)=>p.role===role?1:.9;
function positionQuality(p,role){return Math.round(roleQuality(p,role)*adaptation(p,role));}

const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rand(o){let x=o.rng>>>0;if(!x)x=0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;o.rng=x>>>0;return o.rng/4294967296;}
function pick(o,a){return a[Math.floor(rand(o)*a.length)];}
function checkPlan(t){if(!t||Object.keys(options).some(k=>!options[k].includes(t[k])))throw Error('plan');const p=Object.fromEntries(Object.keys(options).map(k=>[k,t[k]]));const f=shapeOf(t);shapeRoles(f);if(f!=='4-3-3')p.formation=f;const keys=Object.keys(advancedOptions);if(t.advancedVersion!==undefined){if(t.advancedVersion!==1||keys.some(k=>!advancedOptions[k].includes(t[k])))throw Error('plan');p.advancedVersion=1;for(const k of keys)p[k]=t[k];}else if(keys.some(k=>Object.hasOwn(t,k)))throw Error('plan');return p;}
function checkXI(players,xi,formation='4-3-3'){const required=shapeRoles(formationOf(formation));if(!Array.isArray(xi)||xi.length!==11||new Set(xi).size!==11||xi.some((id,i)=>!players.some(p=>p.id===id&&canPlay(p,required[i],formation))))throw Error('lineup');return xi.slice();}
function roleQuality(p,role){
 switch(role){
  case 'GK':return Math.round(p.save);
  case 'DEF':return Math.round((p.defend*2+p.pace)/3);
  case 'MID':return Math.round((p.pass*2+p.defend)/3);
  case 'FWD':return Math.round((p.finish*2+p.pace)/3);
  default:return NaN;
 }
}
function quality(p){return roleQuality(p,p.role);}
function recommend(players,formation='4-3-3',preferred=[],preserveSlots=false){const used=new Set(),required=shapeRoles(formationOf(formation));
 if(formation?.advancedVersion===1){const xi=Array(11).fill(null),rank=(a,b,r)=>Number(b.role===r)-Number(a.role===r)||Number(preferred.includes(b.id))-Number(preferred.includes(a.id))||positionQuality(b,r)*(.65+.35*b.energy/100)-positionQuality(a,r)*(.65+.35*a.energy/100)||a.id.localeCompare(b.id);
  if(preserveSlots)for(let i=0;i<11;i++){const p=players.find(p=>p.id===preferred[i]);if(canPlay(p,required[i],formation)&&!used.has(p.id)){xi[i]=p.id;used.add(p.id);}}
  // Reserve the best emergency keeper before filling outfield positions.
  if(!xi[0]&&!players.some(p=>p.role==='GK'&&!used.has(p.id))){
   const p=players.filter(p=>!used.has(p.id)).sort(keeperRank)[0];
   if(p){xi[0]=p.id;used.add(p.id);}
  }
  // Fill natural positions first so an emergency secondary assignment cannot
  // consume the last natural player in another line.
  for(const natural of [true,false])for(let i=0;i<11;i++)if(!xi[i]){const r=required[i],p=players.filter(p=>!used.has(p.id)&&(natural?p.role===r:canPlay(p,r,formation))).sort((a,b)=>rank(a,b,r))[0];if(p){xi[i]=p.id;used.add(p.id);}}
  return checkXI(players,xi,formation);
 }
 return required.map(role=>{const p=players.filter(p=>p.role===role&&!used.has(p.id)).sort((a,b)=>Number(preferred.includes(b.id))-Number(preferred.includes(a.id))||(quality(b)*(0.65+0.35*b.energy/100))-(quality(a)*(0.65+0.35*a.energy/100))||a.id.localeCompare(b.id))[0];if(!p)throw Error('lineup');used.add(p.id);return p.id;});}
function makeSide(team,xi,plan){return {id:team.id,name:team.name,players:clone(team.players),xi:checkXI(team.players,xi,plan),plan:checkPlan(plan),used:xi.slice(),subs:0};}
function create(home,away,homeXI,awayXI,homePlan,awayPlan,seed,basic,balanceVersion,engine){if(engine?.unified!==undefined){if(engine.unified!==1||engine.version!==1||engine.spatial!==1||engine.calibration!==1||engine.realism!==1||!['league','neutral'].includes(engine.venue)||['chanceQuality','progression','teamShape','keeperSupport'].some(k=>Object.hasOwn(engine,k)))throw Error('matchPolicy');engine={...engine,chanceQuality:1,progression:1,teamShape:1,keeperSupport:1};}if(engine!==undefined&&(!basic||balanceVersion!==2||engine.version!==1||engine.calibration!==undefined&&engine.calibration!==1||engine.spatial!==undefined&&(engine.spatial!==1||engine.calibration!==1)||typeof engine.managedId!=='string'||!engine.managedId))throw Error('matchEngine');if(balanceVersion!==undefined&&(![1,2].includes(balanceVersion)||!basic))throw Error('balanceVersion');if(home.id===away.id)throw Error('teams');const m={rng:seed>>>0||1,home:makeSide(home,homeXI,homePlan),away:makeSide(away,awayXI,awayPlan),half:0,events:[]};if(balanceVersion!==undefined)m.balanceVersion=balanceVersion;if(engine){m.engineVersion=1;if(engine.calibration===1)m.calibration=1;m.aiSides=['home','away'].filter(k=>m[k].id!==engine.managedId);for(const k of m.aiSides)m[k].plan=checkPlan(engine.realism===1?{...advancedDefaults,...m[k].plan}:{...m[k].plan,...advancedDefaults});}if(basic){m.basic=1;for(const k of ['home','away']){const t=m[k];t.blocked=basic[k].blocked.slice();t.restricted=basic[k].restricted.slice();if(basic[k].absentRoles?.length)t.absentRoles=basic[k].absentRoles.slice();t.inactive=[];if(t.xi.some(id=>t.blocked.includes(id)))throw Error('eligibility');}}if(engine?.assistantMode!==undefined){if(engine.spatial!==1||!['auto','semi'].includes(engine.assistantMode)||m.aiSides.length!==1)throw Error('assistantMode');m.assistantMode=engine.assistantMode;}if(engine?.realism!==undefined||engine?.venue!==undefined){if(engine.realism!==1||engine.spatial!==1||!['league','neutral'].includes(engine.venue))throw Error('matchRealism');m.realismVersion=1;m.venue=engine.venue;}if(engine?.chanceQuality!==undefined){if(engine.chanceQuality!==1||m.realismVersion!==1||(m.venue!=='league'&&engine.unified!==1)||engine.spatial!==1)throw Error('chanceQuality');m.chanceQualityVersion=1;}if(engine?.progression!==undefined){if(engine.progression!==1||m.realismVersion!==1||(m.venue!=='league'&&engine.unified!==1)||engine.spatial!==1)throw Error('progression');m.progressionVersion=1;}if(engine?.teamShape!==undefined){if(engine.teamShape!==1||m.progressionVersion!==1||m.realismVersion!==1||(m.venue!=='league'&&engine.unified!==1)||engine.spatial!==1)throw Error('teamShape');m.teamShapeVersion=1;}if(engine?.keeperSupport!==undefined){if(engine.keeperSupport!==1||m.teamShapeVersion!==1||m.progressionVersion!==1||m.realismVersion!==1||(m.venue!=='league'&&engine.unified!==1)||engine.spatial!==1)throw Error('keeperSupport');m.keeperSupportVersion=1;}if(engine?.tacticDepth!==undefined){if(engine.tacticDepth!==1||engine.spatial!==1)throw Error('tacticDepth');m.tacticDepthVersion=1;}
if(engine?.balanceCD!==undefined){if(engine.balanceCD!==1||m.tacticDepthVersion!==1)throw Error('balanceCD');m.balanceCD=1;}
if(engine?.tacticalContextVersion!==undefined){
 if(engine.tacticalContextVersion!==1||m.balanceCD!==1||engine.unified!==1||m.aiSides.length!==1)throw Error('tacticalContextVersion');
 m.tacticalContextVersion=1;
}
if(engine?.tacticalShapeVersion!==undefined){
 if(engine.tacticalShapeVersion!==1||m.tacticalContextVersion!==1)throw Error('tacticalShapeVersion');
 m.tacticalShapeVersion=1;
}
if(engine?.unified===1)m.unifiedMatchVersion=1;if(engine?.spatial===1){if(m.home.plan.advancedVersion!==1||m.away.plan.advancedVersion!==1)throw Error('matchEngine');spatialInit(m);}return m;}
function on(s){return s.xi.filter(id=>!s.inactive?.includes(id)).map(id=>s.players.find(p=>p.id===id));}
function effective(p,k){const base=p[k]*(0.7+0.3*p.energy/100)*(k==='energy'?1:(p.conditionFactor??1)),x=p.preparation;if(!x||k==='energy')return base;const skill=k==='pass'?(x.technique+x.decisions)/2:k==='defend'?x.decisions:k==='finish'||k==='save'?x.composure:k==='pace'?x.technique:50;return base*clamp(1+(skill-50)/420+(x.sharpness-70)/600-Math.max(0,x.load-45)/420,.80,1.18);}
function validPreparation(x){return !!x&&Object.keys(x).length===5&&['technique','decisions','composure'].every(k=>Number.isInteger(x[k])&&x[k]>=15&&x[k]<=95)&&['sharpness','load'].every(k=>Number.isInteger(x[k])&&x[k]>=0&&x[k]<=100);}
function injuryWeight(p){return 1+Math.max(0,(p.preparation?.load??0)-35)/45+Math.max(0,65-p.energy)/50;}
function injuryPlayer(m,pool){if(!pool[0]?.preparation)return pick(m,pool);let r=rand(m)*pool.reduce((n,p)=>n+injuryWeight(p),0);for(const p of pool){r-=injuryWeight(p);if(r<0)return p;}return pool.at(-1);}

function avg(ps,k){return ps.length?ps.reduce((n,p)=>n+effective(p,k),0)/ps.length:0;}
// Match roles are assigned by the XI slot, never by rewriting the player's
// identity. The adaptation penalty applies to sporting attributes only.
function positioned(s){if(s.plan.advancedVersion!==1)return on(s);const slots=shapeRoles(shapeOf(s.plan));return s.xi.flatMap((id,i)=>{if(s.inactive?.includes(id))return [];const p=s.players.find(p=>p.id===id),r=slots[i];return [p.role===r?p:{...p,role:r,conditionFactor:(p.conditionFactor??1)*adaptation(p,r)}];});}
function profile(s,version){const ps=positioned(s),mid=ps.filter(p=>p.role==='MID'),def=ps.filter(p=>p.role==='DEF'),fwd=ps.filter(p=>p.role==='FWD');const keeper=ps.find(p=>p.role==='GK')||ps[0];return {mid:avg(mid,'pass')+(version===2?3.5:4)*(mid.length-3)-(11-ps.length)*3,def:avg(def,'defend')+(version===2?4.5:5)*(def.length-4)-(11-ps.length)*3,support:(fwd.length-3)*(version===2?.020:.016),pace:avg(fwd,'pace'),gk:keeper.role==='GK'?effective(keeper,'save'):Math.min(20,effective(keeper,'save')),keeper:keeper.id,energy:avg(ps,'energy'),players:ps,...(version===2?{freshness:ps.reduce((n,p)=>n+p.energy,0)/ps.length}: {})};}
function score(m){let h=0,a=0;for(const e of m.events)if(e.type==='shot'&&e.outcome==='goal'){if(e.side==='home')h++;else a++;}return [h,a];}
function stats(m){return Object.fromEntries(['home','away'].map(k=>{const e=m.events.filter(e=>e.side===k&&e.type==='shot');return [k,{...(m.spatialVersion===1?spatialStats(m,k):m.engineVersion===1?attackStats(m,k):{}),shots:e.length,onTarget:e.filter(v=>v.outcome!=='miss').length,goals:e.filter(v=>v.outcome==='goal').length,xg:Number(e.reduce((n,v)=>n+v.xg,0).toFixed(2)),...(m.basic?{yellow:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='yellow').length,red:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='red').length,injuries:m.events.filter(v=>v.side===k&&v.type==='injury').length,setPieces:e.filter(v=>v.source).length}: {})}];}));}
function chance(m,minute){if(m.engineVersion===1)return advancedChance(m,minute);const refined=m.balanceVersion===2,calibrated=m.balanceVersion>=1,h=profile(m.home,m.balanceVersion),a=profile(m.away,m.balanceVersion);const hp=m.home.plan,ap=m.away.plan;const initiative=t=>t.mentality==='attacking'?3:t.mentality==='defensive'?-3:0;const widthControl=t=>t.width==='narrow'?3:t.width==='wide'?-2:0;const pressing=(t,p)=>t.press==='high'?(refined?9*clamp((p.freshness-50)/50,0,1):5):t.press==='low'?-3:0;const territory=t=>t.line==='high'?4:t.line==='low'?-3:0;const side=rand(m)<clamp((refined?.535:.52)+(h.mid-a.mid+pressing(hp,h)-pressing(ap,a)+territory(hp)-territory(ap)+initiative(hp)-initiative(ap)+widthControl(hp)-widthControl(ap))/(calibrated?210:180),.22,.78)?'home':'away';const other=side==='home'?'away':'home',s=m[side],opp=m[other],sp=side==='home'?h:a,op=side==='home'?a:h;
 const direct=s.plan.build==='direct',short=s.plan.build==='short';const paceSpace=opp.plan.line==='high'&&direct?clamp((sp.pace-35)/8,0,9):0;
 const pressure=pressing(opp.plan,op);const build=short?(sp.mid-(refined?55:45))/(refined?5:8):direct?paceSpace-2:0;
 const tempo=s.plan.tempo==='quick'?.035:s.plan.tempo==='slow'?-.035:0;const flank=s.plan.width==='wide'?(opp.plan.width==='narrow'?.018:opp.plan.width==='wide'?.004:.010):0;const likelihood=clamp(.56+(sp.mid-op.def+build-pressure*(short?1.4:0.6))/(calibrated?140:110)+tempo,.23,.8);
 if(rand(m)>=likelihood){m.events.push({type:'turnover',minute,side});return;}
 const r=rand(m),pool=sp.players.filter(p=>p.role===(r<.7?'FWD':r<.94?'MID':'DEF'));const shooter=pick(m,pool.length?pool:sp.players.filter(p=>p.role!=='GK')),passes=sp.players.filter(p=>p.role==='MID'&&p.id!==shooter.id),passer=pick(m,passes.length?passes:sp.players.filter(p=>p.id!==shooter.id));
 const qualityChance=clamp((calibrated?.13:.14)+(effective(shooter,'finish')-op.def)/(calibrated?520:420)+(effective(passer,'pass')-50)/(calibrated?750:650)+paceSpace/130+sp.support+flank+(initiative(s.plan)+initiative(opp.plan))*.004+(s.plan.tempo==='quick'?-.010:s.plan.tempo==='slow'?.010:0)+(opp.plan.line==='low'?-.025:refined&&opp.plan.line==='high'?.010:0),.035,.38);
 const target=clamp(.52+(effective(shooter,'finish')-50)/130,.28,.83);
 const goal=clamp(qualityChance*(1+(50-op.gk)/(calibrated?150:120)),.01,.5);const xg=Number((calibrated?goal:qualityChance).toFixed(3));const v=rand(m);const outcome=v<goal?'goal':v<Math.max(goal,target)?'save':'miss';
 m.events.push({type:'shot',minute,side,player:shooter.id,passer:passer.id,keeper:op.keeper,outcome,xg});
}
// R25.5: each five-minute block still contains two sampled open-play attacks.
// A sequence is simulated, not inferred from a finished shot. All successful
// passes, interceptions and stops are journaled against the actual on-pitch IDs.
const attackRoutes=['short','direct','wide','central'];
function routeFor(t){return t.width==='wide'?'wide':t.build==='direct'?'direct':t.build==='short'?'short':'central';}
function fromRole(m,ps,role,exclude=[]){const pool=ps.filter(p=>p.role===role&&!exclude.includes(p.id));return pick(m,pool.length?pool:ps.filter(p=>p.role!=='GK'&&!exclude.includes(p.id)));}
function attackStats(m,k){const own=m.events.filter(e=>e.attack&&e.side===k).map(e=>e.attack),opp=m.events.filter(e=>e.attack&&e.side!==k).map(e=>e.attack),passes=own.flatMap(a=>a.passes);return {attacks:own.length,passes:passes.length,completed:passes.filter(p=>p.completed).length,entries:own.filter(a=>a.passes.length===2&&a.passes.every(p=>p.completed)).length,interceptions:opp.filter(a=>a.end==='interception').length,stops:opp.filter(a=>a.end==='stopped').length};}
function advancedChance(m,minute){
 const h=profile(m.home,2),a=profile(m.away,2),hp=m.home.plan,ap=m.away.plan;
 const initiative=t=>t.mentality==='attacking'?3:t.mentality==='defensive'?-3:0;
 const widthControl=t=>t.width==='narrow'?3:t.width==='wide'?-2:0;
 const pressing=(t,p)=>t.press==='high'?9*clamp((p.freshness-50)/50,0,1):t.press==='low'?-3:0;
 const territory=t=>t.line==='high'?4:t.line==='low'?-3:0;
 const side=rand(m)<clamp(.535+(h.mid-a.mid+pressing(hp,h)-pressing(ap,a)+territory(hp)-territory(ap)+initiative(hp)-initiative(ap)+widthControl(hp)-widthControl(ap))/210,.22,.78)?'home':'away';
 const other=side==='home'?'away':'home',s=m[side],opp=m[other],sp=side==='home'?h:a,op=side==='home'?a:h;
 const route=routeFor(s.plan),attack={route,passes:[],end:'interception'};
 const wide=s.plan.width==='wide',direct=s.plan.build==='direct',short=s.plan.build==='short';
 const tempo=s.plan.tempo==='quick'?1:s.plan.tempo==='slow'?-1:0;
 const pressure=pressing(opp.plan,op),space=direct&&opp.plan.line==='high'?clamp((sp.pace-35)/8,0,9):0;
 // R25.10.2: recover the existing Basic v2 coverage/manpower terms in the
 // advanced attacking sequence. Old matches without calibration retain their RNG path.
 const cover=m.calibration===1?4.5*(op.players.filter(p=>p.role==='DEF').length-4)-3*(11-op.players.length):0;
 const flank=wide?(opp.plan.width==='narrow'?.018:opp.plan.width==='wide'?.004:.010):0;
 const start=fromRole(m,sp.players,'DEF'),link=fromRole(m,sp.players,direct?'FWD':'MID',[start.id]);
 const finisher=fromRole(m,sp.players,rand(m)<.75?'FWD':'MID',[start.id,link.id]);
 const stop=()=>m.events.push({type:'turnover',minute,side,attack});
 for(const [i,[from,to]] of [[start,link],[link,finisher]].entries()){
  const defender=fromRole(m,op.players,i===0?'MID':'DEF');
  // Faster progression creates an execution trade-off. High pressing targets short passes.
  const p=clamp((i===0?.85:.83)+(effective(from,'pass')-effective(defender,'defend')-(i===1?cover:0))/245+(effective(to,'pace')-effective(defender,'pace'))/550-pressure*(short?.009:.004)+space/170+(wide&&opp.plan.width==='narrow'?.025:0)-tempo*.012-(direct&&i===0?.035:0),.40,.96);
  const completed=rand(m)<p;attack.passes.push({from:from.id,to:to.id,defender:defender.id,completed});if(!completed){stop();return;}
 }
 const marker=fromRole(m,op.players,'DEF');
 const finishProb=clamp(.76+(effective(finisher,'pace')-effective(marker,'defend')-cover)/280+space/120+initiative(s.plan)*.008+tempo*.055+(wide?.018:0)-(opp.plan.line==='low'?.035:0),.35,.96);
 if(rand(m)>=finishProb){attack.end='stopped';attack.defender=marker.id;stop();return;}
 attack.end='shot';attack.defender=marker.id;
 const qualityChance=clamp(.145+(effective(finisher,'finish')-effective(marker,'defend')-cover)/470+(effective(link,'pass')-50)/720+space/130+sp.support+flank+(initiative(s.plan)+initiative(opp.plan))*.004-tempo*.010+(opp.plan.line==='low'?-.025:opp.plan.line==='high'?.010:0),.035,.38);
 const target=clamp(.52+(effective(finisher,'finish')-50)/130,.28,.83),goal=clamp(qualityChance*(1+(50-op.gk)/150),.01,.5),v=rand(m);
 m.events.push({type:'shot',minute,side,player:finisher.id,passer:link.id,keeper:op.keeper,outcome:v<goal?'goal':v<Math.max(goal,target)?'save':'miss',xg:Number(goal.toFixed(3)),attack});
}
// AI changes only at the half-time boundary, independently of UI speed.
// All decisions use the observed score/energy and existing legal substitution rules.
function aiHalfTime(m){const result=score(m),before={home:{...m.home.plan},away:{...m.away.plan}};for(const k of m.aiSides){const s=m[k],other=k==='home'?'away':'home',diff=result[k==='home'?0:1]-result[k==='home'?1:0],ps=on(s),energy=ps.reduce((n,p)=>n+p.energy,0)/ps.length;
 const next=checkPlan({...s.plan,mentality:diff<0?'attacking':diff>0?'defensive':'balanced',tempo:energy<68?'slow':diff<0?'quick':diff>0?'slow':'balanced',press:energy<68?'low':diff<0?'high':s.plan.press,line:diff>0?'low':s.plan.line,build:before[other].line==='high'?'direct':before[other].press==='high'?'mixed':s.plan.build});
 for(const key of Object.keys(activeOptions(next)))if(next[key]!==s.plan[key])m.events.push({type:'tactic',minute:45,side:k,key,from:s.plan[key],to:next[key]});s.plan=next;
 if(s.subs>=5)continue;
 const slots=shapeRoles(shapeOf(s.plan)),candidates=ps.filter(p=>p.role!=='GK'&&p.energy<75).sort((a,b)=>a.energy-b.energy||a.id.localeCompare(b.id));
 for(const out of candidates){const slot=s.xi.indexOf(out.id),role=slots[slot],fresh=s.players.filter(p=>p.role===role&&!s.used.includes(p.id)&&!s.blocked.includes(p.id)&&p.energy>=out.energy+10&&positionQuality(p,role)*(.7+.3*p.energy/100)>=positionQuality(out,role)*(.7+.3*out.energy/100)-3).sort((a,b)=>positionQuality(b,role)*b.energy-positionQuality(a,role)*a.energy||a.id.localeCompare(b.id))[0];if(!fresh)continue;s.xi[slot]=fresh.id;s.used.push(fresh.id);s.subs++;m.events.push({type:'sub',minute:45,side:k,out:out.id,in:fresh.id,reason:'ai'});break;}
 }}
function validateAttack(e,active,opActive){const bad=()=>{throw Error('state');},a=e.attack;if(!a||!attackRoutes.includes(a.route)||!Array.isArray(a.passes)||a.passes.length<1||a.passes.length>2||!['interception','stopped','shot'].includes(a.end))bad();
 for(let i=0;i<a.passes.length;i++){const p=a.passes[i];if(!p||Object.keys(p).length!==4||!active.has(p.from)||!active.has(p.to)||p.from===p.to||!opActive.has(p.defender)||typeof p.completed!=='boolean'||i>0&&(!a.passes[i-1].completed||a.passes[i-1].to!==p.from||a.passes[0].from===p.to))bad();}
 const last=a.passes.at(-1),complete=a.passes.length===2&&a.passes.every(p=>p.completed);
 if(a.end==='interception'){if(last.completed||e.type!=='turnover'||a.defender!==undefined||Object.keys(a).length!==3)bad();}
 else if(!complete||!opActive.has(a.defender)||Object.keys(a).length!==4||a.end==='shot'&&(e.type!=='shot'||e.player!==last.to||e.passer!==last.from)||a.end==='stopped'&&e.type!=='turnover')bad();
}
// Versioned Basic rules. A sparse incident budget (one restricted player per role)
// protects the next XI. A small senior squad may run out of outfield
// cover before reaching the usual one-incident-per-role limit.
function swapKeeper(m,k,id,t){
 const s=m[k],i=s.xi.indexOf(id);
 if(i<=0||s.inactive.includes(id))throw Error('substitution');
 [s.xi[0],s.xi[i]]=[s.xi[i],s.xi[0]];
 if(s.duties)delete s.duties[id];
 m.events.push({type:'keeper-switch',minute:t,side:k,player:id,xi:s.xi.slice()});
}
function coverGoal(m,k,t){
 const s=m[k];
 if(m.flexKeeperVersion!==1||s.id!=='r23:club'||!s.inactive.includes(s.xi[0]))return;
 swapKeeper(m,k,on(s).sort(keeperRank)[0].id,t);
}
function incident(m,minute){
 for(const k of ['home','away']){const s=m[k],active=on(s),other=k==='home'?'away':'home';const limited=new Set([...s.restricted.map(id=>s.players.find(p=>p.id===id)?.role),...(s.absentRoles||[])]);
  const canRemove=p=>active.length>7&&!limited.has(p.role)&&(
   s.id!=='r23:club'||(m.flexKeeperVersion===1?
    s.players.length-s.restricted.length>11:
    p.role==='GK'||s.players.filter(q=>q.role!=='GK'&&!s.restricted.includes(q.id)).length>10));
  const foul=rand(m)<(s.plan.press==='high'?.20:s.plan.press==='low'?.10:.15);
  if(foul){const p=pick(m,active),yellow=m.events.some(e=>e.type==='card'&&e.side===k&&e.player===p.id&&e.card==='yellow');m.events.push({type:'foul',minute,side:k,player:p.id});
   const v=rand(m);if(canRemove(p)&&(v<.035||yellow&&v<.40)){m.events.push({type:'card',minute,side:k,player:p.id,card:'red',reason:v<.035?'direct':'second-yellow'});s.inactive.push(p.id);s.restricted.push(p.id);limited.add(p.role);coverGoal(m,k,minute);}else if(!yellow&&v<.48)m.events.push({type:'card',minute,side:k,player:p.id,card:'yellow'});
   if(rand(m)<.27)setPiece(m,minute,other,rand(m)<.09?'penalty':'free-kick');
  }
  if(rand(m)<.012*(active[0]?.preparation?Math.min(2.5,active.reduce((n,p)=>n+injuryWeight(p),0)/active.length):1)){const pool=on(s).filter(p=>canRemove(p)&&on(s).length>7);if(pool.length){const p=injuryPlayer(m,pool),days=pick(m,[14,21,28]);m.events.push({type:'injury',minute,side:k,player:p.id,days});s.inactive.push(p.id);s.restricted.push(p.id);const slot=s.xi.indexOf(p.id),flex=m.flexKeeperVersion===1&&s.id==='r23:club',bench=s.players.filter(q=>(flex?canPlay:classicRole)(q,shapeRoles(shapeOf(s.plan))[slot],s.plan)&&!s.used.includes(q.id)&&!s.blocked.includes(q.id)).sort((a,b)=>flex&&slot===0?keeperRank(a,b):positionQuality(b,shapeRoles(shapeOf(s.plan))[slot])*b.energy-positionQuality(a,shapeRoles(shapeOf(s.plan))[slot])*a.energy||a.id.localeCompare(b.id));if(s.subs<5&&bench.length){const q=bench[0];s.xi[slot]=q.id;s.used.push(q.id);s.subs++;m.events.push({type:'sub',minute,side:k,out:p.id,in:q.id,reason:'injury'});}coverGoal(m,k,minute);}}
 }
 if(rand(m)<.20)setPiece(m,minute,rand(m)<(m.balanceVersion===2?.535:.52)?'home':'away','corner');
}
function setPiece(m,minute,side,source){const s=m[side],opp=m[side==='home'?'away':'home'],ps=positioned(s),pool=ps.filter(p=>p.role!=='GK'),shooter=pool.slice().sort((a,b)=>effective(b,'finish')-effective(a,'finish')||a.id.localeCompare(b.id))[0],passer=pool.filter(p=>p.id!==shooter.id).sort((a,b)=>effective(b,'pass')-effective(a,'pass')||a.id.localeCompare(b.id))[0],op=profile(opp);const xg=Number(clamp(source==='penalty'?.74+(effective(shooter,'finish')-50)/300:source==='corner'?.065+(effective(passer,'pass')-50)/500:.075+(effective(shooter,'finish')-50)/450,.025,.90).toFixed(3));const g=clamp(xg*(1+(50-op.gk)/150),.015,.95),v=rand(m);const outcome=v<g?'goal':v<Math.max(g,.52)?'save':'miss';const event={type:'shot',minute,side,player:shooter.id,passer:source==='penalty'?null:passer.id,keeper:op.keeper,outcome,xg:m.balanceVersion>=1?Number(g.toFixed(3)):xg,source};if(m.spatialVersion===1){const from=toWorld(side,source==='penalty'?890:source==='corner'?930:760,source==='corner'?170:300),dest=outcome==='miss'?toWorld(side,988,425):outcome==='save'?toWorld(side,945,300):toWorld(side,988,300);event.pitchSet={kind:'shot',actor:shooter.id,defender:op.keeper,from,to:dest,ok:outcome==='goal'};spatialKick(m,otherSide(side),outcome==='goal');}m.events.push(event);}
// R25.10.9: deterministic zone/coordinate simulation. The viewer reads these
// exact actions; it has no RNG and cannot advance the sporting clock itself.
const otherSide=k=>k==='home'?'away':'home';
const fieldWidth=1000,fieldHeight=600,duties=Object.freeze(['balanced','support','attack','defend']);
const point=(x,y)=>[Math.round(clamp(x,12,988)),Math.round(clamp(y,12,588))];
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const progress=(k,x)=>k==='home'?x:1000-x;
const toWorld=(k,x,y)=>point(k==='home'?x:1000-x,y);
const copyPlan=p=>checkPlan(p);
// PERF-01: formation geometry is constant. Positions, possession, duty,
// pressing and substitutions are still recomputed for each decision.
const slotGeometry=Object.fromEntries(Object.entries(formations).map(([name,roles])=>{
 const index={},counts={};
 for(const r of roles)counts[r]=(counts[r]||0)+1;
 return [name,roles.map(r=>{
  const j=index[r]||0;index[r]=j+1;
  const lateral=((j+.5)/counts[r]-.5)*2,edge=Math.abs(lateral);
  const base={GK:55,DEF:260,MID:490,FWD:740}[r];
  const stagger=r==='MID'?(j%2?34:-25)+edge*14:r==='FWD'?(1-edge)*45-20:0;
  return {r,j,count:counts[r],base,lateral,attack:r==='DEF'?edge*48:stagger,defence:r==='DEF'?edge*19:stagger};
 })];
}));
function spatialPositions(s,k,ball,owner,possessing){
 const slots=slotGeometry[shapeOf(s.plan)],p=s.plan,shift=(progress(k,ball[0])-500)*.20,td=tacticDepthActive,depth=p.line==='high'?(td?TD.depth:45):p.line==='low'?-(td?TD.depth:45):0,ment=p.mentality==='attacking'?(td?TD.ment:28):p.mentality==='defensive'?-(td?TD.ment:28):0,wide=p.width==='wide'?1.16:p.width==='narrow'?.77:1;
 const positions=[];
 let first=null,second=null,d1=Infinity,d2=Infinity;
 for(let i=0;i<s.xi.length;i++){
  const id=s.xi[i];if(s.inactive.includes(id))continue;
  const {r,base,attack,defence}=slots[i];
  // BAL-01c: two strikers occupy the inside channels when attacking.
  const lateral=pairedForwards&&r==='FWD'&&slots[i].count===2?slots[i].lateral*2/3:slots[i].lateral;
  const duty=s.duties?.[id]||'balanced',dutyShift=duty==='attack'?58:duty==='defend'?-58:duty==='support'?16:0;
  const stagger=possessing?attack:defence;
  const x=r==='GK'?base+shift*.16:base+shift+depth+ment+(possessing?22:-20)+dutyShift+stagger;
  const y=r==='GK'?300+(ball[1]-300)*.12:300+lateral*240*wide+(ball[1]-300)*(possessing?.16:.26);
  const q={id,slot:i,role:r,duty,at:id===owner?ball.slice():toWorld(k,x,y)};
  positions.push(q);
  if(r==='GK'||(possessing&&(id===owner||duty==='defend')))continue;
  // Slot order breaks ties exactly like the previous stable distance sort.
  const d=distance(q.at,ball);
  if(d<d1){second=first;d2=d1;first=q;d1=d;}
  else if(d<d2){second=q;d2=d;}
 }
 for(let i=0;i<2;i++){
  const q=i?second:first;if(!q)break;
  const dest=possessing?toWorld(k,progress(k,ball[0])+(i?95:-85),ball[1]+(q.at[1]<ball[1]?-100:100)):ball;
  const d=possessing?distance(q.at,dest):(i?d2:d1);
  const step=possessing?Math.min(q.duty==='support'?75:45,d*.30):Math.min(i?42:95,d*(i?.19:p.press==='high'?.44:p.press==='low'?.19:.31));
  if(d>0)q.at=point(q.at[0]+(dest[0]-q.at[0])*step/d,q.at[1]+(dest[1]-q.at[1])*step/d);
 }
 return positions;
}
// R25.10.23: versioned support geometry. Neither historical positions nor the
// original RNG stream are modified when the rule is absent.
// R25.10.24: versioned GK-only build support.
function keeperBuildSupport(ps,s,k,ball,owner){
 const b=progress(k,ball[0]),carrier=ps.find(q=>q.id===owner);
 if(!carrier)return ps;
 const move=(q,x,y,dx,dy)=>{if(q.id!==owner)q.at=toWorld(k,progress(k,q.at[0])+clamp(x-progress(k,q.at[0]),-dx,dx),q.at[1]+clamp(y-q.at[1],-dy,dy));};
 if(carrier.role==='GK'&&b<175&&s.plan.build!=='direct'){
  // One non-attacking defender shows for a short/medium outlet. Selection
  // remains the .22 policy. The remaining defenders keep their assignments.
  const back=ps.filter(q=>q.role==='DEF'&&q.duty!=='attack').sort((a,z)=>distance(a.at,ball)-distance(z.at,ball)||a.slot-z.slot)[0];
  if(back){const lateral=back.at[1]<300?-1:1;move(back,b+115,clamp(ball[1]+lateral*112,45,555),105,55);}
 }
 return ps;
}
function teamPositions(m,s,k,ball,owner,possessing,transition=false){
 pairedForwards=m.balanceCD===1&&possessing;
 tacticDepthActive=m.tacticDepthVersion===1;
 if(m.keeperSupportVersion===1&&possessing)return keeperBuildSupport(spatialPositions(s,k,ball,owner,possessing,transition),s,k,ball,owner);
 const ps=spatialPositions(s,k,ball,owner,possessing,transition);if(m.teamShapeVersion!==1||possessing)return ps;
 const b=progress(k,ball[0]),closest=spatialNearest(ps.filter(q=>q.role!=='GK'),ball);
 for(const q of ps){if(q===closest||q.role==='GK'||q.duty==='attack'&&q.role==='FWD')continue;const x=progress(k,q.at[0]);
  const delta=q.role==='DEF'?clamp((b-260)*.10,0,24):q.role==='MID'?-clamp((450-b)*.06,0,22):q.role==='FWD'?-30:0;
  if(q.id!==owner)q.at=toWorld(k,x+delta,q.at[1]+(300-q.at[1])*.04);
 }
 return ps;
}
function spatialNearest(ps,at){
 // The pitch uses bounded integer coordinates. Keep the original hypot
 // comparison on equal squares to preserve even floating-point tie breaks.
 let best=null,minimum=Infinity;
 for(const p of ps){
  const dx=p.at[0]-at[0],dy=p.at[1]-at[1],squared=dx*dx+dy*dy;
  if(squared<minimum||squared===minimum&&distance(p.at,at)<distance(best.at,at)){
   best=p;minimum=squared;
  }
 }
 return best;
}
function spatialPlayer(s,id,slot){const p=s.players.find(x=>x.id===id),r=shapeRoles(shapeOf(s.plan))[slot];return p.role===r?p:{...p,conditionFactor:(p.conditionFactor??1)*.9};}
function spatialKick(m,k,center=false){const s=m[k],a=teamPositions(m,s,k,[500,300],null,true),target=center?[500,300]:toWorld(k,60,300),p=center?spatialNearest(a.filter(x=>x.role!=='GK'),target):a.find(x=>x.role==='GK')||spatialNearest(a,target);m.flow={side:k,player:p.id,at:target};}
function spatialInit(m){m.spatialVersion=1;if([m.home,m.away].some(s=>s.id==='r23:club'))m.flexKeeperVersion=1;m.origin={rng:m.rng,sides:Object.fromEntries(['home','away'].map(k=>{const s=m[k];return [k,{xi:s.xi.slice(),plan:copyPlan(s.plan),restricted:s.restricted.slice(),energy:s.players.map(p=>p.energy),minutes:s.players.map(p=>p.minutes||0)}];}))};m.orders=[];spatialKick(m,'home',true);}
// R25.10.18 experimental league calibration: initial XI strength contextualizes
// finishing at lower levels; local defender skill moderates pressure. No score,
// country, tier, manager ownership or random draw is used in this adjustment.
function contextualChance(m,def,gap){
 if(m.chanceQualityVersion!==1)return 0;
 const strength=k=>{const side=m[k],xi=m.origin.sides[k].xi;return xi.reduce((sum,id)=>sum+quality(side.players.find(p=>p.id===id)),0)/11;};
 const hq=strength('home'),aq=strength('away');
 return .028*clamp((65-Math.max(hq,aq))/20,0,1)*clamp(1-Math.abs(hq-aq)/12,0,1)+.012*clamp((55-def.defend)/30,-1,1)*clamp((170-gap)/120,0,1);
}
// BAL-01b: mentality is a trade-off against the opponent's strength, not a free bonus.
// d = own XI quality minus the opponent's (same measure as contextualChance).
// Attacking pays against weaker sides and opens counters for stronger ones;
// a deep block blunts a stronger side but wastes possession against a weaker one.
let pairedForwards=false;
let tacticDepthActive=false; // set by teamPositions for the match being positioned (BAL-01b)
const TD=Object.freeze({xg:.6,depth:18,ment:10,atk:[.004,.008,-.03,.06],exp:[.024,.010,0,.09],own:[.014,.006,0,.05],blk:[.008,.010,0,.08],hiExp:[.02,.012,0,.10],loBlk:[.012,.010,0,.08]});
function xiStrength(m,k){const side=m[k],xi=m.origin.sides[k].xi;return xi.reduce((sum,id)=>sum+quality(side.players.find(p=>p.id===id)),0)/11;}
// BAL-02. Both sides use the same rule. A high attacking block can sustain
// pressure with a stronger XI. A deep block can counter into space against
// superior opponents, especially if their line is high. Neither is free:
// the original exposure and lost initiative still apply.
function coordinatedEdge(plan,opponent,d){
 if(plan.mentality==='attacking'&&plan.line==='high')
  return clamp((d-1)/5,0,1)*.055*(opponent.line==='low'?.65:1);
 if(plan.mentality==='defensive'&&plan.line==='low')
  return clamp((-d-1)/5,0,1)*.055*(opponent.line==='low'?.35:opponent.line==='high'?1:.75);
 return 0;
}
// BAL-19. Apply the same final-third rules to either side. Use active roles
// so a substitution, dismissal or change of formation takes effect immediately.
function shapeEdge(plan,opponent,d,attack,defence,carrier){
 let edge=0;
 const backs=defence.filter(p=>p.role==='DEF');
 if(carrier.role==='FWD'&&attack.filter(p=>p.role==='FWD').length===1&&
    backs.filter(p=>distance(p.at,carrier.at)<155).length>=2){
  // Spare defenders can double up on a lone target. A runner from
  // midfield or space behind the line makes that harder.
  const runner=attack.some(p=>p.role==='MID'&&p.duty==='attack');
  edge-=.032*(runner?.5:1)*(opponent.line==='high'?.5:1);
 }
 if(backs.length===3&&shapeRoles(shapeOf(opponent)).filter(r=>r==='DEF').length===3&&
    defence.filter(p=>p.role==='MID'&&p.duty!=='attack').length>=5){
  // Wide midfield cover behind the ball, less effective in a high block.
  edge-=opponent.line==='high'?.014:.032;
 }
 // Retreating without dropping the line leaves fewer passing options.
 if(plan.mentality==='defensive'&&plan.line!=='low')edge-=.014;
 if(plan.mentality==='attacking'&&plan.line==='high'){
  // Rushing play with no clear XI advantage costs shot quality.
  edge-=.022*clamp(1-Math.abs(d)/4,0,1);
 }
 if(opponent.mentality==='attacking'&&opponent.line==='high'){
  // An exposed high line and an attacking mentality share the same space.
  // Limit double counting against a superior XI, keeping counterplay risky.
  edge-=.05*clamp((d-2)/4,0,1);
 }
 return clamp(edge,-.075,0);
}
function tacticEdge(m,k,attack,defence,carrier){
 const op=otherSide(k),d=xiStrength(m,k)-xiStrength(m,op),f=([a,b,lo,hi],x)=>clamp(a+b*x,lo,hi),own=m[k].plan.mentality,their=m[op].plan.mentality;
 const line=m[op].plan.line;
 const coordination=m.tacticalContextVersion===1?coordinatedEdge(m[k].plan,m[op].plan,d):0;
 const shape=m.tacticalShapeVersion===1?shapeEdge(m[k].plan,m[op].plan,d,attack,defence,carrier):0;
 return shape+coordination+(own==='attacking'?f(TD.atk,d):own==='defensive'?-f(TD.own,d):0)+(their==='attacking'?f(TD.exp,d):their==='defensive'?-f(TD.blk,d):0)+(line==='high'?f(TD.hiExp,d):line==='low'?-f(TD.loBlk,d):0);
}
// Contextual outlet selection. Existing RNG chooses a candidate first; only
// override when the geometry/estimated execution offers a clear advantage.
function progressiveOutlet(m,k,s,opp,carrier,actor,ball,p,gap,candidates,opposition,best,flags){
 const gk=carrier.role==='GK';
 if(gk?!flags.gk:!flags[carrier.role.toLowerCase()])return best;
 const clearTo=at=>{const dx=at[0]-ball[0],dy=at[1]-ball[1],l=dx*dx+dy*dy;if(l<1)return 100;let clear=100;for(const z of opposition){if(z.role==='GK')continue;const u=((z.at[0]-ball[0])*dx+(z.at[1]-ball[1])*dy)/l;if(u>.12&&u<.88)clear=Math.min(clear,Math.hypot(z.at[0]-ball[0]-u*dx,z.at[1]-ball[1]-u*dy));}return clear;};
 const direct=s.plan.build==='direct',short=s.plan.build==='short';
 const score=q=>{const d=distance(ball,q.at),forward=progress(k,q.at[0])-p,near=q.marker,space=q.space,receiver=spatialPlayer(s,q.id,q.slot),marker=spatialPlayer(opp,near.id,near.slot),clear=clearTo(q.at);
  const expected=clamp(.90+(effective(actor,'pass')-effective(marker,'defend'))/240+(effective(receiver,'pace')-effective(marker,'pace'))/450-(d-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0)+(m.realismVersion===1&&m.venue==='league'?(k==='home'?.018:-.018):0),.38,.98);
  if(gk){const band=d<=180?0:d<=360?1:2,preference=(direct?[-16,2,18]:short?[20,13,-8]:[7,17,0])[band];return expected*160+forward*(direct||gap<95?.27:.22)+clear*.18+preference-(gap<95&&band===0&&space<95?30:0);}
  const ideal=direct?240:short?105:170;
  const base=forward*.53-Math.abs(d-ideal)*.37+space*.33 + (q.duty==='support'?18:0) + (q.duty==='attack'?12:0) + (s.plan.width==='wide'?Math.abs(q.at[1]-300)*.12:0);
  const connection=carrier.role==='DEF'&&q.role==='MID'&&forward>=35&&clear>=35?24:carrier.role==='MID'&&q.role==='FWD'&&forward>=35&&clear>=35?16:carrier.role==='FWD'&&p>=620&&q.role==='MID'&&forward>=-90&&space>=85?14:0;
  return base+expected*45+clear*.28+connection-(forward< -110&&p>=600?18:0);
 };
 let chosen=best,rank=score(best)+(gk?9:13);for(const q of candidates){if(q===best)continue;const v=score(q);if(v>rank){rank=v;chosen=q;}}return chosen;
}
const progressionFlags=Object.freeze({"gk":true,"def":true,"mid":true,"fwd":true});
// Select an alternative only when it is a clearly safer forward outlet.
function keeperDistribution(m,k,s,opp,carrier,actor,ball,p,candidates,opposition,best){
 if(carrier.role!=='GK'||p>=175||s.plan.build==='direct')return best;
 const evaluate=q=>{const travel=distance(ball,q.at),forward=progress(k,q.at[0])-p,near=q.marker,space=q.space,marker=spatialPlayer(opp,near.id,near.slot),receiver=spatialPlayer(s,q.id,q.slot),dx=q.at[0]-ball[0],dy=q.at[1]-ball[1],l=dx*dx+dy*dy;let clear=100;
  if(l>0)for(const z of opposition){if(z.role==='GK')continue;const u=((z.at[0]-ball[0])*dx+(z.at[1]-ball[1])*dy)/l;if(u>.12&&u<.88)clear=Math.min(clear,Math.hypot(z.at[0]-ball[0]-u*dx,z.at[1]-ball[1]-u*dy));}
  const expected=clamp(.90+(effective(actor,'pass')-effective(marker,'defend'))/240+(effective(receiver,'pace')-effective(marker,'pace'))/450-(travel-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0)+(m.realismVersion===1&&m.venue==='league'?(k==='home'?.018:-.018):0),.38,.98);
  return {travel,forward,space,clear,expected};};
 const before=evaluate(best);let chosen=best,rank=-Infinity;
 if(before.travel<=360)return best;
 for(const q of candidates){if(q===best)continue;const a=evaluate(q);
  if(q.role!=='DEF'&&q.role!=='MID'||a.travel>360||a.forward<65||a.clear<45||a.space<80||a.expected<.80||a.expected-before.expected<(s.plan.build==='short'?.10:.17))continue;
  const v=a.expected*180+a.forward*.12+a.clear*.35-a.travel*.05;if(v>rank){rank=v;chosen=q;}
 }
 return chosen;
}
function spatialPossession(m,t){
 const k=m.flow.side,op=otherSide(k),s=m[k],opp=m[op];let ball=m.flow.at.slice();
 let own=teamPositions(m,s,k,ball,m.flow.player,true);let carrier=own.find(p=>p.id===m.flow.player)||spatialNearest(own,ball);const pitch={start:ball.slice(),owner:carrier.id,steps:[],end:'retained'};let passer=null;
 const limit=s.plan.tempo==='quick'?5:s.plan.tempo==='slow'?3:4;
 const regain=(who,at)=>{m.flow={side:op,player:who.id,at:at.slice()};pitch.end='interception';};
 for(let i=0;i<limit;i++){
  if(i||carrier.id!==m.flow.player)own=teamPositions(m,s,k,ball,carrier.id,true);
  const opposition=teamPositions(m,opp,op,ball,null,false);carrier=own.find(p=>p.id===carrier.id);const actor=spatialPlayer(s,carrier.id,carrier.slot),p=progress(k,ball[0]),nearest=spatialNearest(opposition,ball),def=spatialPlayer(opp,nearest.id,nearest.slot),gap=distance(nearest.at,ball),goalPoint=toWorld(k,988,300);
  // The actual shot location, angle, pressure and goalkeeper quality govern xG.
  const edge=m.tacticDepthVersion===1&&p>725?tacticEdge(m,k,own,opposition,carrier):0;
  const shotProb=p>725?clamp(.075+(p-725)/760+(effective(actor,'finish')-50)/520+(m.tacticDepthVersion===1?edge:s.plan.mentality==='attacking'?.045:s.plan.mentality==='defensive'?-.025:0),.045,.56):p>660?.012:0;
  if(carrier.role!=='GK'&&rand(m)<shotProb){
   const keeper=opposition.find(x=>x.role==='GK')||opposition[0],gk=spatialPlayer(opp,keeper.id,keeper.slot),cover=opposition.filter(x=>x.role==='DEF'&&distance(x.at,ball)<170).length;
   const xg=Number(clamp(.043+contextualChance(m,def,gap)+(p-650)/1180-Math.abs(ball[1]-300)/2400+(effective(actor,'finish')-50)/540-(effective(gk,'save')-50)/620+(gap-80)/1300-cover*.014+edge*TD.xg,.018,.55).toFixed(3));
   const v=rand(m),outcome=v<xg?'goal':v<clamp(.50+(effective(actor,'finish')-50)/150,.25,.83)?'save':'miss';
   const dest=outcome==='miss'?toWorld(k,988,ball[1]<300?177:423):outcome==='save'?keeper.at:goalPoint;
   pitch.steps.push({kind:'shot',actor:carrier.id,defender:keeper.id,from:ball.slice(),to:dest.slice(),ok:outcome==='goal'});pitch.end='shot';
   const assist=passer&&passer!==carrier.id?passer:null;
   m.events.push({type:'shot',minute:t,side:k,player:carrier.id,passer:assist,keeper:keeper.id,outcome,xg,pitch});
   spatialKick(m,op,outcome==='goal');return;
  }
  const carryChance=carrier.role==='GK'?0:clamp(.13+(effective(actor,'pace')-effective(def,'pace'))/260+(s.plan.build==='direct'?.07:0)+(carrier.duty==='attack'?.06:0),.07,.35);
  if(rand(m)<carryChance){const next=toWorld(k,Math.min(970,p+45+effective(actor,'pace')*.95),ball[1]+(300-ball[1])*.16),marker=spatialNearest(opposition,next),d=spatialPlayer(opp,marker.id,marker.slot),success=rand(m)<clamp(.76+(effective(actor,'pace')-effective(d,'defend'))/170+(distance(marker.at,next)-70)/600-(opp.plan.press==='high'?.055:0),.32,.96);
   pitch.steps.push({kind:'dribble',actor:carrier.id,defender:marker.id,from:ball.slice(),to:next,ok:success});if(!success){regain(marker,next);break;}ball=next;continue;
  }
  const candidates=own.filter(x=>x.id!==carrier.id&&x.role!=='GK');
  // All candidate positions are the ones displayed by the renderer. Select a
  // receiver by progress, open passing lane, tactical preference and duty.
  let best=null,rank=-Infinity;
  for(const q of candidates){const d=distance(ball,q.at),forward=progress(k,q.at[0])-p,near=spatialNearest(opposition,q.at),space=distance(near.at,q.at),ideal=s.plan.build==='direct'?240:s.plan.build==='short'?105:170;
   q.marker=near;q.space=space;
   const v=forward*.53-Math.abs(d-ideal)*.37+space*.33+(q.duty==='support'?18:0)+(q.duty==='attack'?12:0)+(s.plan.width==='wide'?Math.abs(q.at[1]-300)*.12:0)+rand(m)*55;if(v>rank){rank=v;best=q;}}
  if(m.progressionVersion===1)best=progressiveOutlet(m,k,s,opp,carrier,actor,ball,p,gap,candidates,opposition,best,progressionFlags);
  if(m.keeperSupportVersion===1)best=keeperDistribution(m,k,s,opp,carrier,actor,ball,p,candidates,opposition,best);
  const q=best,marker=q.marker,receiver=spatialPlayer(s,q.id,q.slot),d=spatialPlayer(opp,marker.id,marker.slot),travel=distance(ball,q.at),space=q.space;
  const prob=clamp(.90+(effective(actor,'pass')-effective(d,'defend'))/240+(effective(receiver,'pace')-effective(d,'pace'))/450-(travel-130)/1500+(space-55)/780-(opp.plan.press==='high'?.07:opp.plan.press==='low'?-.025:0)-(s.plan.tempo==='quick'?.025:0)+(m.realismVersion===1&&m.venue==='league'?(k==='home'?.018:-.018):0),.38,.98);
  const ok=rand(m)<prob;pitch.steps.push({kind:'pass',actor:carrier.id,target:q.id,defender:marker.id,from:ball.slice(),to:q.at.slice(),ok});if(!ok){regain(marker,q.at);break;}passer=carrier.id;carrier=q;ball=q.at.slice();
 }
 if(pitch.end==='retained')m.flow={side:k,player:carrier.id,at:ball.slice()};m.events.push({type:pitch.end==='retained'?'possession':'turnover',minute:t,side:k,pitch});
}
function spatialReform(s,k,t,m,p){const from=shapeOf(s.plan),to=shapeOf(p);if(from===to)return;const players=s.xi.map(id=>s.players.find(x=>x.id===id)),xi=recommend(players,p,s.xi,true);m.events.push({type:'reform',minute:t,side:k,from,to,xi:xi.slice()});s.xi=xi;}
function spatialCoach(m,k,plan,changes=[],orders={}){
 const t=minute(m),s=m[k];if(!s||t<5||t>=90||t%5||!Array.isArray(changes)||!orders||typeof orders!=='object'||Array.isArray(orders))throw Error('intervention');
 // FREE-03.2C3.2. Move the entire XI, including vacancy markers, before bench entries.
 if(changes[0]?.positions){
  const xi=changes[0].positions;
  if(m.flexKeeperVersion!==1||s.id!=='r23:club'||!Array.isArray(xi)||xi.length!==11||
     new Set(xi).size!==11||!xi.every(id=>s.xi.includes(id))||s.inactive.includes(xi[0]))throw Error('positions');
  if(xi[0]!==s.xi[0])swapKeeper(m,k,xi[0],t);
  if(xi.some((id,i)=>s.xi[i]!==id)){
   const shape=shapeOf(s.plan);
   s.xi=xi.slice();
   m.events.push({type:'reform',minute:t,side:k,from:shape,to:shape,xi:xi.slice(),reposition:true});
  }
  changes=changes.slice(1);
 }
 const swaps=changes.filter(c=>c.slot===0&&s.xi.includes(c.in));
 if(swaps.length){
  if(m.flexKeeperVersion!==1||s.id!=='r23:club'||swaps.length!==1||
    changes.some(c=>c!==swaps[0]&&(c.slot===0||s.xi[c.slot]===swaps[0].in)))throw Error('substitution');
  swapKeeper(m,k,swaps[0].in,t);
  changes=changes.filter(c=>c!==swaps[0]);
 }
 const p=checkPlan(plan);if(p.advancedVersion!==s.plan.advancedVersion||changes.length+s.subs>5)throw Error('plan');const slots=shapeRoles(shapeOf(s.plan)),usedSlots=new Set();
 // Substitution indices refer to the current XI; formation is applied after substitutions.
 for(const c of changes){const i=c.slot;if(!Number.isInteger(i)||i<0||i>10||usedSlots.has(i)||s.used.includes(c.in)||s.blocked.includes(c.in)||s.inactive.includes(s.xi[i])||!s.players.some(q=>q.id===c.in&&canPlay(q,slots[i],s.plan)))throw Error('substitution');usedSlots.add(i);const out=s.xi[i];s.xi[i]=c.in;s.used.push(c.in);s.subs++;m.events.push({type:'sub',minute:t,side:k,out,in:c.in});}
 spatialReform(s,k,t,m,p);
 for(const key of Object.keys(activeOptions(p)))if(p[key]!==s.plan[key])m.events.push({type:'tactic',minute:t,side:k,key,from:s.plan[key],to:p[key]});s.plan=p;
 for(const id of Object.keys(orders).sort()){const duty=orders[id];if(!duties.includes(duty)||!s.used.includes(id)||!s.players.some(q=>q.id===id&&(m.flexKeeperVersion===1||q.role!=='GK')))throw Error('duty');if(!s.xi.includes(id)||s.inactive.includes(id)||m.flexKeeperVersion===1&&s.xi[0]===id)continue;const from=s.duties?.[id]||'balanced';if(from===duty)continue;if(!s.duties)s.duties={};if(duty==='balanced')delete s.duties[id];else s.duties[id]=duty;m.events.push({type:'duty',minute:t,side:k,player:id,from,to:duty});}
}
// Same deterministic policy for the opposing AI and the delegated manager.
// A proposal never advances time, changes state, or consumes RNG.
// R25.10.16: a style is inferred from the initial tactical mandate, not
// manager identity, score RNG, or an assigned difficulty. Both sides use it.
function spatialStyle(p){
 if(p.mentality==='attacking'||p.press==='high'||p.tempo==='quick')return 'initiative';
 if(p.mentality==='defensive'||p.press==='low'||p.tempo==='slow')return 'cautious';
 if(p.build==='direct'||p.line==='low')return 'counter';
 return 'balanced';
}
function spatialRealismPlan(m,k,t,before,diff,energy){
 const s=m[k],op=otherSide(k),base=m.origin.sides[k].plan,style=spatialStyle(base);
 // Maintain formation, width and individual instructions; the pre-match
 // mandate sets the reaction thresholds. Score changes never modify xG.
 const next={...s.plan,mentality:base.mentality,tempo:base.tempo,press:base.press,line:base.line,build:base.build};
 const chase={initiative:45,balanced:60,counter:60,cautious:75}[style];
 if(diff<0&&t>=chase-(diff<=-2?15:0)){
  next.mentality='attacking';
  if(style==='initiative'||t>=75&&style!=='cautious')next.tempo='quick';
  if(t>=75&&diff<=-2&&energy>=76&&style==='initiative')next.press='high';
  if(t>=75&&diff<=-2&&['4-5-1','5-3-2'].includes(shapeOf(s.plan)))next.formation='4-3-3';
 }else if(diff>0&&t>=75){
  // Retain attacking identity; cautious managers protect territory,
  // balanced managers prefer retaining possession over dropping deep.
  if(style==='cautious'){next.line='low';next.mentality='defensive';}
  if(style==='balanced'&&diff>=2){next.tempo='slow';}
  if(style==='counter'&&before[op].line==='high')next.build='direct';
 }
 if(before[op].line==='high'&&style==='counter')next.build='direct';
 if(energy<66){next.press='low';next.tempo='slow';}
 else if(energy<78&&next.press==='high')next.press='balanced';
 return checkPlan(next);
}
function spatialProposal(m,k,t,before){
 const result=score(m),s=m[k],op=otherSide(k),diff=result[k==='home'?0:1]-result[k==='home'?1:0],ps=on(s),energy=ps.reduce((a,p)=>a+p.energy,0)/ps.length;
 const plan=m.realismVersion===1?spatialRealismPlan(m,k,t,before,diff,energy):checkPlan({...s.plan,mentality:diff<0?'attacking':diff>0&&t>=60?'defensive':'balanced',tempo:energy<65?'slow':diff<0?'quick':'balanced',press:energy<66?'low':diff<0?'high':'balanced',line:diff>0&&t>=60?'low':diff<0?'high':'mid',build:before[op].line==='high'?'direct':before[op].press==='high'?'mixed':s.plan.build,...(t>=60&&diff<0?{formation:'4-3-3'}:t>=75&&diff>0?{formation:'4-5-1'}:{})});
 const changes=[];
 if(t>=45&&s.subs<5){const slots=shapeRoles(shapeOf(s.plan)),pool=ps.filter(p=>(m.flexKeeperVersion===1&&s.id==='r23:club'?s.xi[0]!==p.id:p.role!=='GK')&&p.energy<(t===45?78:t===60?84:90)).sort((a,b)=>a.energy-b.energy||a.id.localeCompare(b.id));
  for(const out of pool){const slot=s.xi.indexOf(out.id),r=slots[slot],fresh=s.players.filter(q=>q.role===r&&!s.used.includes(q.id)&&!s.blocked.includes(q.id)&&q.energy>=out.energy+7&&positionQuality(q,r)*(.7+.3*q.energy/100)>=positionQuality(out,r)*(.7+.3*out.energy/100)-5).sort((a,b)=>positionQuality(b,r)*b.energy-positionQuality(a,r)*a.energy||a.id.localeCompare(b.id))[0];if(!fresh)continue;changes.push({slot,in:fresh.id});break;}}
 return {plan,changes};
}
function spatialAI(m,t){
 const before={home:{...m.home.plan},away:{...m.away.plan}},sides=m.assistantMode==='auto'?['home','away']:m.aiSides;
 for(const k of sides){const s=m[k],{plan:next,changes}=spatialProposal(m,k,t,before);
  for(const c of changes){const out=s.xi[c.slot];s.xi[c.slot]=c.in;s.used.push(c.in);s.subs++;m.events.push({type:'sub',minute:t,side:k,out,in:c.in,reason:'ai'});}
  spatialReform(s,k,t,m,next);for(const key of Object.keys(activeOptions(next)))if(next[key]!==s.plan[key])m.events.push({type:'tactic',minute:t,side:k,key,from:s.plan[key],to:next[key]});s.plan=next;
 }
}
function assistantAdvice(m){
 const t=minute(m);if(m.spatialVersion!==1||m.assistantMode!=='semi'||![15,30,45,60,75].includes(t))return null;
 const k=['home','away'].find(k=>!m.aiSides.includes(k));if(!k||m.orders.some(o=>o.minute===t))return null;
 const before={home:{...m.home.plan},away:{...m.away.plan}};
 // Recover the opponent's pre-checkpoint plan: both managers decide from the same observation.
 for(let i=m.events.length-1;i>=0&&m.events[i].minute===t;i--){const e=m.events[i];if(e.side!==k&&e.type==='tactic')before[e.side][e.key]=e.from;}
 const a=spatialProposal(m,k,t,before);
 return a.changes.length||JSON.stringify(a.plan)!==JSON.stringify(m[k].plan)?a:null;
}
function spatialRun(m,target,markClock=true){const begin=minute(m);if(!Number.isInteger(target)||target<=begin||target>90||target%5||begin%5)throw Error('clock');
 for(let t=begin+1;t<=target;t++){
  for(const k of ['home','away']){const s=m[k];for(const p of on(s)){const duty=s.duties?.[p.id],cost=(s.plan.press==='high'?1.65:s.plan.press==='low'?.75:1.05)*(1+(65-p.stamina)/140)+(s.plan.tempo==='quick'?.25:s.plan.tempo==='slow'?-.20:0)+(duty==='attack'?.12:0);p.energy=Math.max(0,Number((p.energy-cost/5).toFixed(2)));p.minutes=(p.minutes||0)+1;}}
  spatialPossession(m,t);if(t%5===0&&t<90)incident(m,t);if(t%15===0&&t<90)spatialAI(m,t);if(t===45)spatialKick(m,'away',true);
 }
 m.half=Math.floor(target/45);if(markClock||m.minute!==undefined)m.minute=target;return m;
}
function spatialStats(m,k){const events=m.events.filter(e=>e.pitch&&e.side===k),opp=m.events.filter(e=>e.pitch&&e.side!==k),steps=events.flatMap(e=>e.pitch.steps),passes=steps.filter(x=>x.kind==='pass');return {attacks:events.length,passes:passes.length,completed:passes.filter(x=>x.ok).length,entries:events.filter(e=>progress(k,e.pitch.start[0])<667&&e.pitch.steps.some(x=>x.ok&&progress(k,x.to[0])>=667)).length,interceptions:opp.filter(e=>e.pitch.end==='interception').length,stops:opp.filter(e=>e.pitch.end==='interception').length,dribbles:steps.filter(x=>x.kind==='dribble'&&x.ok).length,possession:events.length+opp.length?(k==='home'?Math.round(events.length*100/(events.length+opp.length)):100-Math.round(opp.length*100/(events.length+opp.length))):0};}
// Validate the full new journal by deterministic replay from the saved initial
// roster/clock/RNG and recorded decisions. The old validator is left intact.
// The finished journal is normally checked again at pack, reload and
// report acknowledgement. Keep only the last private deterministic replay.
// Compare the whole structure on every hit, never the ID, seed or revision.
let completedReplay=null;
// Compare structural content, independent of JSON property ordering.
const sameReplay=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&sameReplay(a[k],b[k]));
function validateSpatial(m){
 const bad=()=>{throw Error('state');};if(m.spatialVersion!==1||m.engineVersion!==1||m.basic!==1||m.balanceVersion!==2||m.calibration!==1||!m.origin||!Array.isArray(m.orders)||m.orders.length>17||!Number.isInteger(m.origin.rng)||m.origin.rng<1||m.origin.rng>4294967295||!Array.isArray(m.aiSides)||m.aiSides.length<1||m.aiSides.length>2||new Set(m.aiSides).size!==m.aiSides.length||m.aiSides.some(k=>!['home','away'].includes(k)))bad();
 if(m.realismVersion!==undefined&&(m.realismVersion!==1||!['league','neutral'].includes(m.venue))||m.realismVersion===undefined&&m.venue!==undefined)bad();
 if(m.chanceQualityVersion!==undefined&&(m.chanceQualityVersion!==1||m.realismVersion!==1||(m.venue!=='league'&&m.unifiedMatchVersion!==1)))bad();
 if(m.progressionVersion!==undefined&&(m.progressionVersion!==1||m.realismVersion!==1||(m.venue!=='league'&&m.unifiedMatchVersion!==1)))bad();
 if(m.teamShapeVersion!==undefined&&(m.teamShapeVersion!==1||m.progressionVersion!==1||m.realismVersion!==1||(m.venue!=='league'&&m.unifiedMatchVersion!==1)))bad();
 if(m.tacticalShapeVersion!==undefined&&(m.tacticalShapeVersion!==1||m.tacticalContextVersion!==1))bad();
 if(m.tacticalContextVersion!==undefined&&(m.tacticalContextVersion!==1||m.balanceCD!==1||m.unifiedMatchVersion!==1||m.aiSides.length!==1))bad();
 if(m.balanceCD!==undefined&&(m.balanceCD!==1||m.tacticDepthVersion!==1))bad();
 if(m.tacticDepthVersion!==undefined&&(m.tacticDepthVersion!==1||m.spatialVersion!==1))bad();
 if(m.keeperSupportVersion!==undefined&&(m.keeperSupportVersion!==1||m.teamShapeVersion!==1||(m.venue!=='league'&&m.unifiedMatchVersion!==1)))bad();
 if(m.unifiedMatchVersion!==undefined&&(m.unifiedMatchVersion!==1||m.realismVersion!==1||m.chanceQualityVersion!==1||m.progressionVersion!==1||m.teamShapeVersion!==1||m.keeperSupportVersion!==1))bad();
 const t=minute(m);if(!Number.isInteger(t)||t<0||t>90||t%5||m.half!==Math.floor(t/45)||!Array.isArray(m.events)||m.events.length>900)bad();
 const allPlayers=[...(m.home?.players||[]),...(m.away?.players||[])],prepared=allPlayers.some(p=>p.preparation!==undefined);if(prepared&&allPlayers.some(p=>!validPreparation(p.preparation)))bad();
 const teams={},o=m.origin.sides;for(const k of ['home','away']){const s=m[k],z=o?.[k];if(!s||!Array.isArray(s.players)||!z||!Array.isArray(z.energy)||!Array.isArray(z.minutes)||z.energy.length!==s.players.length||z.minutes.length!==s.players.length||z.energy.some(v=>!Number.isFinite(v)||v<0||v>100)||z.minutes.some(v=>!Number.isSafeInteger(v)||v<0)||!Array.isArray(z.restricted)||!Array.isArray(s.blocked)||s.players.some(p=>p.conditionFactor!==undefined&&(!Number.isFinite(p.conditionFactor)||p.conditionFactor<.94||p.conditionFactor>1.06)))bad();const ids=new Set(s.players.map(p=>p.id));if(ids.size!==s.players.length||new Set(z.restricted).size!==z.restricted.length||new Set(s.blocked).size!==s.blocked.length||z.restricted.some(id=>!ids.has(id))||s.blocked.some(id=>!ids.has(id)||!z.restricted.includes(id)))bad();teams[k]={id:s.id,name:s.name,players:s.players.map((p,i)=>({...p,energy:z.energy[i],minutes:z.minutes[i]}))};}
 const managed=['home','away'].find(k=>!m.aiSides.includes(k));if(m.assistantMode!==undefined&&(!managed||!['auto','semi'].includes(m.assistantMode)))bad();const basic=Object.fromEntries(['home','away'].map(k=>[k,{blocked:m[k].blocked,restricted:o[k].restricted,absentRoles:m[k].absentRoles}]));
 if(t===90&&completedReplay&&sameReplay(completedReplay.match,m))return completedReplay.minutes.slice();
 const r=create(teams.home,teams.away,o.home.xi,o.away.xi,o.home.plan,o.away.plan,m.origin.rng,basic,2,{version:1,calibration:1,spatial:1,managedId:managed?m[managed].id:'__ai__',...(m.assistantMode?{assistantMode:m.assistantMode}:{}),...(m.realismVersion===1?{realism:1,venue:m.venue}:{}),...(m.unifiedMatchVersion===1?{unified:1}:{...(m.chanceQualityVersion===1?{chanceQuality:1}:{}),...(m.progressionVersion===1?{progression:1}:{}),...(m.teamShapeVersion===1?{teamShape:1}:{}),...(m.keeperSupportVersion===1?{keeperSupport:1}:{})}),...(m.tacticDepthVersion===1?{tacticDepth:1,...(m.balanceCD===1?{balanceCD:1}:{}),...(m.tacticalContextVersion===1?{tacticalContextVersion:1}:{}),...(m.tacticalShapeVersion===1?{tacticalShapeVersion:1}:{})}:{})});
 // Pre-FREE-03.2B journals must replay with their original incident rules.
 if(m.flexKeeperVersion===undefined)delete r.flexKeeperVersion;
 let last=0;for(const order of m.orders){if(!managed||order.side!==managed||!Number.isInteger(order.minute)||order.minute<=last||order.minute>t||order.minute%5)bad();spatialRun(r,order.minute,true);spatialCoach(r,order.side,order.plan,order.changes,order.duties);r.orders.push(clone(order));last=order.minute;}
 if(t>last)spatialRun(r,t,m.minute!==undefined);if(m.minute===undefined)delete r.minute;
 if(!sameReplay(r,m))bad();
 const minutes=['home','away'].map(k=>m[k].players.reduce((sum,p,i)=>sum+p.minutes-o[k].minutes[i],0));
 if(t===90)completedReplay={match:r,minutes:minutes.slice()};
 return minutes;
}
// Read-only visualization: reconstruct XI, tactical shape and individual duty
// at each actual journal event, then generate the same positions used by physics.
function spatialFrames(m,{from=0,highlights=false}={}){if(m.spatialVersion!==1)return [];const sides={};for(const k of ['home','away'])sides[k]={xi:m.origin.sides[k].xi.slice(),plan:copyPlan(m.origin.sides[k].plan),inactive:[],duties:{}};const frames=[],goals=[0,0];
 for(const e of m.events){const s=sides[e.side],op=otherSide(e.side);
  if((e.pitch||e.pitchSet)&&e.minute>from&&(!highlights||e.type==='shot'))for(const step of (e.pitch?e.pitch.steps:[e.pitchSet])){const positions={};for(const k of ['home','away'])positions[k]=teamPositions(m,sides[k],k,step.from,k===e.side?step.actor:null,k===e.side);frames.push({minute:e.minute,side:e.side,kind:step.kind,actor:step.actor,target:step.target??null,defender:step.defender,from:step.from,to:step.to,ok:step.ok,outcome:step.kind==='shot'?e.outcome:null,source:e.source||null,score:goals.slice(),positions});}
  if(e.type==='shot'&&e.outcome==='goal')goals[e.side==='home'?0:1]++;
  if(e.type==='keeper-switch'){s.xi=e.xi.slice();delete s.duties[e.player];}else if(e.type==='sub'){s.xi[s.xi.indexOf(e.out)]=e.in;}else if(e.type==='injury'||e.type==='card'&&e.card==='red')s.inactive.push(e.player);else if(e.type==='reform'){s.xi=e.xi.slice();s.plan=checkPlan({...s.plan,formation:e.to});}else if(e.type==='tactic')s.plan[e.key]=e.to;else if(e.type==='duty')s.duties[e.player]=e.to;
 }
 return frames;
}

function validateBasic(m){
 if(m.spatialVersion!==undefined)return validateSpatial(m);if(m.unifiedMatchVersion!==undefined||m.keeperSupportVersion!==undefined||m.teamShapeVersion!==undefined||m.progressionVersion!==undefined||m.chanceQualityVersion!==undefined||m.realismVersion!==undefined||m.venue!==undefined||m.assistantMode!==undefined||m.origin!==undefined||m.orders!==undefined||m.flow!==undefined||['home','away'].some(k=>m[k]?.players?.some(p=>p.preparation!==undefined)))throw Error('state');
 if(m.calibration!==undefined&&(m.engineVersion!==1||m.calibration!==1))throw Error('state');
 if(m.balanceVersion!==undefined&&(![1,2].includes(m.balanceVersion)||m.basic!==1))throw Error('state');if(m.engineVersion!==undefined&&(m.engineVersion!==1||m.basic!==1||m.balanceVersion!==2||!Array.isArray(m.aiSides)||m.aiSides.length<1||new Set(m.aiSides).size!==m.aiSides.length||m.aiSides.some(k=>!['home','away'].includes(k)||m[k]?.plan?.advancedVersion!==1))||m.engineVersion===undefined&&m.aiSides!==undefined)throw Error('state');if(m.basic===undefined)return null;if(m.basic!==1)throw Error('state');
 const bad=()=>{throw Error('state');},keys=['home','away'],active={},xi={},used={},ended={},yellow={},minutes={home:0,away:0};let last=0;const attacks=new Map(),aiSubs=new Set(),initial={};
 if(m.engineVersion===1)for(const k of keys){const plan={...m[k].plan};for(const e of m.events.slice().reverse())if(e.type==='tactic'&&e.side===k){const allowed=activeOptions(plan);if(!Object.hasOwn(allowed,e.key)||!allowed[e.key].includes(e.from)||plan[e.key]!==e.to||e.from===e.to||![15,30,45,60,75].includes(e.minute)||m.aiSides.includes(k)&&e.minute!==45)bad();plan[e.key]=e.from;}initial[k]=plan;}
 for(const k of keys){const s=m[k],ids=new Set(s.players.map(p=>p.id));if(s.absentRoles!==undefined&&(!Array.isArray(s.absentRoles)||!s.absentRoles.length||new Set(s.absentRoles).size!==s.absentRoles.length||s.absentRoles.some(r=>!roles.includes(r))||m.events.some(e=>e.side===k&&(e.type==='injury'||e.type==='card'&&e.card==='red')&&s.absentRoles.includes(s.players.find(p=>p.id===e.player)?.role))))bad();if(s.players.some(p=>p.conditionFactor!==undefined&&(!Number.isFinite(p.conditionFactor)||p.conditionFactor<.94||p.conditionFactor>1.06)))bad();for(const key of ['blocked','restricted','inactive','used'])if(!Array.isArray(s[key])||new Set(s[key]).size!==s[key].length||s[key].some(id=>!ids.has(id)))bad();if(s.blocked.some(id=>!s.restricted.includes(id)||s.used.includes(id))||s.inactive.some(id=>!s.used.includes(id)||!s.restricted.includes(id))||on(s).length<7||!Number.isInteger(s.subs)||s.subs<0||s.subs>5||s.used.length!==11+s.subs)bad();xi[k]=checkXI(s.players,s.used.slice(0,11),s.plan);used[k]=xi[k].slice();active[k]=new Set(xi[k]);ended[k]=new Map();yellow[k]=new Set();}
 for(const e of m.events){const k=e.side,op=k==='home'?'away':'home',s=m[k];if(!keys.includes(k)||!Number.isInteger(e.minute)||e.minute<last||e.minute>minute(m))bad();for(const key of keys)minutes[key]+=active[key].size*(e.minute-last);last=e.minute;
  const openPlay=e.type==='turnover'||e.type==='shot'&&e.source===undefined;if(m.engineVersion===1&&openPlay){if(e.minute<5||e.minute%5)bad();validateAttack(e,active[k],active[op]);if(e.attack.route!==routeFor(initial[k]))bad();attacks.set(e.minute,(attacks.get(e.minute)||0)+1);}else if(e.attack!==undefined)bad();
  if(e.type==='shot'){if(!active[k].has(e.player)||!active[op].has(e.keeper)||e.passer!==null&&!active[k].has(e.passer)||e.passer===null&&e.source!=='penalty'||e.source!==undefined&&!['corner','free-kick','penalty'].includes(e.source))bad();}
  else if(e.type==='foul'){if(!active[k].has(e.player))bad();}
  else if(e.type==='card'){if(!active[k].has(e.player)||!['yellow','red'].includes(e.card))bad();if(e.card==='yellow'){if(yellow[k].has(e.player))bad();yellow[k].add(e.player);}else{if(!['direct','second-yellow'].includes(e.reason)||e.reason==='second-yellow'&&!yellow[k].has(e.player))bad();active[k].delete(e.player);ended[k].set(e.player,'red');}}
  else if(e.type==='injury'){if(!active[k].has(e.player)||![14,21,28].includes(e.days))bad();active[k].delete(e.player);ended[k].set(e.player,'injury');}
  else if(e.type==='sub'){if(e.reason==='ai'){if(m.engineVersion!==1||!m.aiSides.includes(k)||e.minute!==45||aiSubs.has(k))bad();aiSubs.add(k);}else if(e.reason!==undefined&&e.reason!=='injury')bad();const i=xi[k].indexOf(e.out),p=s.players.find(p=>p.id===e.in);if(i<0||!p||!canPlay(p,shapeRoles(shapeOf(s.plan))[i],s.plan)||used[k].includes(e.in)||s.blocked.includes(e.in)||ended[k].get(e.out)==='red'||(!active[k].has(e.out)&&(ended[k].get(e.out)!=='injury'||e.reason!=='injury'))||e.reason==='injury'&&ended[k].get(e.out)!=='injury')bad();active[k].delete(e.out);active[k].add(e.in);xi[k][i]=e.in;used[k].push(e.in);}
  else if(e.type==='tactic'){const allowed=activeOptions(s.plan);if(!Object.hasOwn(allowed,e.key)||!allowed[e.key].includes(e.from)||!allowed[e.key].includes(e.to))bad();if(m.engineVersion===1){if(initial[k][e.key]!==e.from||attacks.get(e.minute)!==2)bad();initial[k][e.key]=e.to;}}else if(e.type!=='turnover')bad();
  if(active[k].size<7)bad();
 }
 if(m.engineVersion===1)for(let t=5;t<=minute(m);t+=5)if(attacks.get(t)!==2)bad();
 for(const k of keys){const s=m[k];if(s.plan.advancedVersion===1){const plan={...s.plan};for(const e of m.events.slice().reverse())if(e.type==='tactic'&&e.side===k){if(plan[e.key]!==e.to||e.from===e.to||![15,30,45,60,75].includes(e.minute))bad();plan[e.key]=e.from;}}minutes[k]+=active[k].size*(minute(m)-last);if(JSON.stringify(xi[k])!==JSON.stringify(s.xi)||JSON.stringify(used[k])!==JSON.stringify(s.used)||ended[k].size!==s.inactive.length||s.inactive.some(id=>!ended[k].has(id)))bad();}
 return keys.map(k=>minutes[k]);
}
// A single clock and RNG drive fast and interactive play. Existing half-time
// states have no minute property; reading them does not mutate or migrate them.
function minute(m){return m.minute??m.half*45;}
function runTo(input,target,markClock){const m=clone(input),begin=minute(m);if(m.spatialVersion===1)return spatialRun(m,target,markClock);if(![0,15,30,45,60,75].includes(begin)||!Number.isInteger(target)||target<=begin||target>90||target%15)throw Error('clock');for(let t=begin+5;t<=target;t+=5){for(const side of ['home','away']){const s=m[side];for(const p of on(s)){p.energy=Math.max(0,Number((p.energy-(s.plan.press==='high'?(m.balanceVersion===2?1.65:1.45):s.plan.press==='low'?.75:1.05)*(1+(65-p.stamina)/140)-(s.plan.tempo==='quick'?.25:s.plan.tempo==='slow'?-.20:0)).toFixed(2)));p.minutes=(p.minutes||0)+5;}}for(let j=0;j<2;j++)chance(m,t);if(m.basic&&t<90)incident(m,t);if(m.engineVersion===1&&t===45)aiHalfTime(m);}m.half=Math.floor(target/45);if(markClock||m.minute!==undefined)m.minute=target;return m;}
function playHalf(input){const t=minute(input);if(t!==0&&t!==45)throw Error('half');return runTo(input,t+45,false);}
function advance(input,mode='step'){const t=minute(input);if(!['step','period','full',...(input.spatialVersion===1?['live']:[])].includes(mode))throw Error('clock');if(mode==='full'&&input.spatialVersion!==1){let m=input;while(minute(m)<90)m=advance(m,'period');return m;}return runTo(input,mode==='full'?90:mode==='live'?Math.min(90,t+5):mode==='step'?Math.min(t<45?45:90,t+15):t<45?45:90,true);}
function coach(input,side,plan,changes=[],individual={}){const m=clone(input),t=minute(m);if(m.spatialVersion===1){if(m.aiSides.includes(side))throw Error('intervention');const order={minute:t,side,plan:checkPlan(plan),changes:clone(changes),duties:clone(individual)};const before=m.events.length;spatialCoach(m,side,order.plan,order.changes,order.duties);if(m.events.length!==before)m.orders.push(order);return m;}if(![15,30,45,60,75].includes(t)||!['home','away'].includes(side)||!Array.isArray(changes))throw Error('intervention');const s=m[side],p=checkPlan(plan);if(shapeOf(p)!==shapeOf(s.plan))throw Error('formation');if(p.advancedVersion!==s.plan.advancedVersion)throw Error('plan');const required=shapeRoles(shapeOf(s.plan));if(changes.length+s.subs>5)throw Error('substitutions');const usedSlots=new Set();for(const c of changes){const i=c.slot;if(!Number.isInteger(i)||i<0||i>10||usedSlots.has(i)||s.used.includes(c.in)||s.blocked?.includes(c.in)||s.inactive?.includes(s.xi[i])||!s.players.some(p=>p.id===c.in&&canPlay(p,required[i],s.plan)))throw Error('substitution');usedSlots.add(i);const out=s.xi[i];s.xi[i]=c.in;s.used.push(c.in);s.subs++;m.events.push({type:'sub',minute:t,side,out,in:c.in});}for(const k of Object.keys(activeOptions(p)))if(p[k]!==s.plan[k])m.events.push({type:'tactic',minute:t,side,key:k,from:s.plan[k],to:p[k]});s.plan=p;return m;}
function intervene(input,side,plan,changes=[]){if(minute(input)!==45)throw Error('intervention');return coach(input,side,plan,changes);}
// All values are observed from the journal, not a counterfactual or a claim
// that a particular intervention caused the subsequent result.
function interval(m,from=0,to=minute(m)){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>minute(m))throw Error('interval');return stats({basic:m.basic,engineVersion:m.engineVersion,spatialVersion:m.spatialVersion,events:m.events.filter(e=>e.minute>from&&e.minute<=to)});}
function contributors(m,side){const s=m[side],op=side==='home'?'away':'home';return s.players.map(p=>{const shots=m.events.filter(e=>e.type==='shot'&&e.side===side&&e.player===p.id);return {id:p.id,name:p.name,goals:shots.filter(e=>e.outcome==='goal').length,shots:shots.length,created:m.events.filter(e=>e.type==='shot'&&e.side===side&&e.passer===p.id).length,saves:m.events.filter(e=>e.type==='shot'&&e.side===op&&e.keeper===p.id&&e.outcome==='save').length};}).filter(p=>p.shots||p.created||p.saves);}
function shapeProfile(players,xi,plan,version){const p=profile(makeSide({id:'preview',name:'preview',players},xi,plan),version);return {mid:Number(p.mid.toFixed(1)),def:Number(p.def.toFixed(1)),pace:Number(p.pace.toFixed(1)),support:Number((100*p.support).toFixed(1))};}
return Object.freeze({roles,formations,shapeRoles,shapeOf,shapeProfile,options,advancedOptions,advancedDefaults,tacticOptions,activeOptions,canPlay,matchKeeper,positionQuality,positioned,defaults,clone,clamp,rand,pick,checkPlan,checkXI,quality,recommend,create,minute,playHalf,advance,coach,intervene,score,stats,interval,contributors,validateBasic,on,spatialFrames,duties,assistantAdvice,spatialStyle});
});
