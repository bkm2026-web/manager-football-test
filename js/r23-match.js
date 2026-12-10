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
function canPlay(p,role,plan){return !!p&&(p.role===role||plan?.advancedVersion===1&&fieldRole(p.role)&&fieldRole(role));}
const adaptation=(p,role)=>p.role===role?1:.9;
function positionQuality(p,role){return Math.round(quality({...p,role})*adaptation(p,role));}

const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rand(o){let x=o.rng>>>0;if(!x)x=0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;o.rng=x>>>0;return o.rng/4294967296;}
function pick(o,a){return a[Math.floor(rand(o)*a.length)];}
function checkPlan(t){if(!t||Object.keys(options).some(k=>!options[k].includes(t[k])))throw Error('plan');const p=Object.fromEntries(Object.keys(options).map(k=>[k,t[k]]));const f=shapeOf(t);shapeRoles(f);if(f!=='4-3-3')p.formation=f;const keys=Object.keys(advancedOptions);if(t.advancedVersion!==undefined){if(t.advancedVersion!==1||keys.some(k=>!advancedOptions[k].includes(t[k])))throw Error('plan');p.advancedVersion=1;for(const k of keys)p[k]=t[k];}else if(keys.some(k=>Object.hasOwn(t,k)))throw Error('plan');return p;}
function checkXI(players,xi,formation='4-3-3'){const required=shapeRoles(formationOf(formation));if(!Array.isArray(xi)||xi.length!==11||new Set(xi).size!==11||xi.some((id,i)=>!players.some(p=>p.id===id&&canPlay(p,required[i],formation))))throw Error('lineup');return xi.slice();}
function quality(p){const v={GK:p.save,DEF:(p.defend*2+p.pace)/3,MID:(p.pass*2+p.defend)/3,FWD:(p.finish*2+p.pace)/3}[p.role];return Math.round(v);}
function recommend(players,formation='4-3-3',preferred=[],preserveSlots=false){const used=new Set(),required=shapeRoles(formationOf(formation));
 if(formation?.advancedVersion===1){const xi=Array(11).fill(null),rank=(a,b,r)=>Number(b.role===r)-Number(a.role===r)||Number(preferred.includes(b.id))-Number(preferred.includes(a.id))||positionQuality(b,r)*(.65+.35*b.energy/100)-positionQuality(a,r)*(.65+.35*a.energy/100)||a.id.localeCompare(b.id);
  if(preserveSlots)for(let i=0;i<11;i++){const p=players.find(p=>p.id===preferred[i]);if(canPlay(p,required[i],formation)&&!used.has(p.id)){xi[i]=p.id;used.add(p.id);}}
  // Fill natural positions first so an emergency secondary assignment cannot
  // consume the last natural player in another line.
  for(const natural of [true,false])for(let i=0;i<11;i++)if(!xi[i]){const r=required[i],p=players.filter(p=>!used.has(p.id)&&(natural?p.role===r:canPlay(p,r,formation))).sort((a,b)=>rank(a,b,r))[0];if(p){xi[i]=p.id;used.add(p.id);}}
  return checkXI(players,xi,formation);
 }
 return required.map(role=>{const p=players.filter(p=>p.role===role&&!used.has(p.id)).sort((a,b)=>Number(preferred.includes(b.id))-Number(preferred.includes(a.id))||(quality(b)*(0.65+0.35*b.energy/100))-(quality(a)*(0.65+0.35*a.energy/100))||a.id.localeCompare(b.id))[0];if(!p)throw Error('lineup');used.add(p.id);return p.id;});}
function makeSide(team,xi,plan){return {id:team.id,name:team.name,players:clone(team.players),xi:checkXI(team.players,xi,plan),plan:checkPlan(plan),used:xi.slice(),subs:0};}
function create(home,away,homeXI,awayXI,homePlan,awayPlan,seed,basic,balanceVersion,engine){if(engine!==undefined&&(!basic||balanceVersion!==2||engine.version!==1||engine.calibration!==undefined&&engine.calibration!==1||typeof engine.managedId!=='string'||!engine.managedId))throw Error('matchEngine');if(balanceVersion!==undefined&&(![1,2].includes(balanceVersion)||!basic))throw Error('balanceVersion');if(home.id===away.id)throw Error('teams');const m={rng:seed>>>0||1,home:makeSide(home,homeXI,homePlan),away:makeSide(away,awayXI,awayPlan),half:0,events:[]};if(balanceVersion!==undefined)m.balanceVersion=balanceVersion;if(engine){m.engineVersion=1;if(engine.calibration===1)m.calibration=1;m.aiSides=['home','away'].filter(k=>m[k].id!==engine.managedId);for(const k of m.aiSides)m[k].plan=checkPlan({...m[k].plan,...advancedDefaults});}if(basic){m.basic=1;for(const k of ['home','away']){const t=m[k];t.blocked=basic[k].blocked.slice();t.restricted=basic[k].restricted.slice();if(basic[k].absentRoles?.length)t.absentRoles=basic[k].absentRoles.slice();t.inactive=[];if(t.xi.some(id=>t.blocked.includes(id)))throw Error('eligibility');}}return m;}
function on(s){return s.xi.filter(id=>!s.inactive?.includes(id)).map(id=>s.players.find(p=>p.id===id));}
function effective(p,k){return p[k]*(0.7+0.3*p.energy/100)*(k==='energy'?1:(p.conditionFactor??1));}
function avg(ps,k){return ps.length?ps.reduce((n,p)=>n+effective(p,k),0)/ps.length:0;}
// Match roles are assigned by the XI slot, never by rewriting the player's
// identity. The adaptation penalty applies to sporting attributes only.
function positioned(s){if(s.plan.advancedVersion!==1)return on(s);const slots=shapeRoles(shapeOf(s.plan));return s.xi.flatMap((id,i)=>{if(s.inactive?.includes(id))return [];const p=s.players.find(p=>p.id===id),r=slots[i];return [p.role===r?p:{...p,role:r,conditionFactor:(p.conditionFactor??1)*adaptation(p,r)}];});}
function profile(s,version){const ps=positioned(s),mid=ps.filter(p=>p.role==='MID'),def=ps.filter(p=>p.role==='DEF'),fwd=ps.filter(p=>p.role==='FWD');const keeper=ps.find(p=>p.role==='GK')||ps[0];return {mid:avg(mid,'pass')+(version===2?3.5:4)*(mid.length-3)-(11-ps.length)*3,def:avg(def,'defend')+(version===2?4.5:5)*(def.length-4)-(11-ps.length)*3,support:(fwd.length-3)*(version===2?.020:.016),pace:avg(fwd,'pace'),gk:keeper.role==='GK'?effective(keeper,'save'):Math.min(20,effective(keeper,'save')),keeper:keeper.id,energy:avg(ps,'energy'),players:ps,...(version===2?{freshness:ps.reduce((n,p)=>n+p.energy,0)/ps.length}: {})};}
function score(m){let h=0,a=0;for(const e of m.events)if(e.type==='shot'&&e.outcome==='goal'){if(e.side==='home')h++;else a++;}return [h,a];}
function stats(m){return Object.fromEntries(['home','away'].map(k=>{const e=m.events.filter(e=>e.side===k&&e.type==='shot');return [k,{...(m.engineVersion===1?attackStats(m,k):{}),shots:e.length,onTarget:e.filter(v=>v.outcome!=='miss').length,goals:e.filter(v=>v.outcome==='goal').length,xg:Number(e.reduce((n,v)=>n+v.xg,0).toFixed(2)),...(m.basic?{yellow:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='yellow').length,red:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='red').length,injuries:m.events.filter(v=>v.side===k&&v.type==='injury').length,setPieces:e.filter(v=>v.source).length}: {})}];}));}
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
// guarantees all five shapes remain selectable with the existing fixed 18-player roster.
function incident(m,minute){
 for(const k of ['home','away']){const s=m[k],active=on(s),other=k==='home'?'away':'home';const limited=new Set([...s.restricted.map(id=>s.players.find(p=>p.id===id)?.role),...(s.absentRoles||[])]);
  const canRemove=p=>active.length>7&&!limited.has(p.role);
  const foul=rand(m)<(s.plan.press==='high'?.20:s.plan.press==='low'?.10:.15);
  if(foul){const p=pick(m,active),yellow=m.events.some(e=>e.type==='card'&&e.side===k&&e.player===p.id&&e.card==='yellow');m.events.push({type:'foul',minute,side:k,player:p.id});
   const v=rand(m);if(canRemove(p)&&(v<.035||yellow&&v<.40)){m.events.push({type:'card',minute,side:k,player:p.id,card:'red',reason:v<.035?'direct':'second-yellow'});s.inactive.push(p.id);s.restricted.push(p.id);limited.add(p.role);}else if(!yellow&&v<.48)m.events.push({type:'card',minute,side:k,player:p.id,card:'yellow'});
   if(rand(m)<.27)setPiece(m,minute,other,rand(m)<.09?'penalty':'free-kick');
  }
  if(rand(m)<.012){const pool=on(s).filter(p=>!limited.has(p.role)&&on(s).length>7);if(pool.length){const p=pick(m,pool),days=pick(m,[14,21,28]);m.events.push({type:'injury',minute,side:k,player:p.id,days});s.inactive.push(p.id);s.restricted.push(p.id);const slot=s.xi.indexOf(p.id),bench=s.players.filter(q=>canPlay(q,shapeRoles(shapeOf(s.plan))[slot],s.plan)&&!s.used.includes(q.id)&&!s.blocked.includes(q.id)).sort((a,b)=>positionQuality(b,shapeRoles(shapeOf(s.plan))[slot])*b.energy-positionQuality(a,shapeRoles(shapeOf(s.plan))[slot])*a.energy||a.id.localeCompare(b.id));if(s.subs<5&&bench.length){const q=bench[0];s.xi[slot]=q.id;s.used.push(q.id);s.subs++;m.events.push({type:'sub',minute,side:k,out:p.id,in:q.id,reason:'injury'});}}}
 }
 if(rand(m)<.20)setPiece(m,minute,rand(m)<(m.balanceVersion===2?.535:.52)?'home':'away','corner');
}
function setPiece(m,minute,side,source){const s=m[side],opp=m[side==='home'?'away':'home'],ps=positioned(s),pool=ps.filter(p=>p.role!=='GK'),shooter=pool.slice().sort((a,b)=>effective(b,'finish')-effective(a,'finish')||a.id.localeCompare(b.id))[0],passer=pool.filter(p=>p.id!==shooter.id).sort((a,b)=>effective(b,'pass')-effective(a,'pass')||a.id.localeCompare(b.id))[0],op=profile(opp);const xg=Number(clamp(source==='penalty'?.74+(effective(shooter,'finish')-50)/300:source==='corner'?.065+(effective(passer,'pass')-50)/500:.075+(effective(shooter,'finish')-50)/450,.025,.90).toFixed(3));const g=clamp(xg*(1+(50-op.gk)/150),.015,.95),v=rand(m);m.events.push({type:'shot',minute,side,player:shooter.id,passer:source==='penalty'?null:passer.id,keeper:op.keeper,outcome:v<g?'goal':v<Math.max(g,.52)?'save':'miss',xg:m.balanceVersion>=1?Number(g.toFixed(3)):xg,source});}
function validateBasic(m){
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
function runTo(input,target,markClock){const m=clone(input),begin=minute(m);if(![0,15,30,45,60,75].includes(begin)||!Number.isInteger(target)||target<=begin||target>90||target%15)throw Error('clock');for(let t=begin+5;t<=target;t+=5){for(const side of ['home','away']){const s=m[side];for(const p of on(s)){p.energy=Math.max(0,Number((p.energy-(s.plan.press==='high'?(m.balanceVersion===2?1.65:1.45):s.plan.press==='low'?.75:1.05)*(1+(65-p.stamina)/140)-(s.plan.tempo==='quick'?.25:s.plan.tempo==='slow'?-.20:0)).toFixed(2)));p.minutes=(p.minutes||0)+5;}}for(let j=0;j<2;j++)chance(m,t);if(m.basic&&t<90)incident(m,t);if(m.engineVersion===1&&t===45)aiHalfTime(m);}m.half=Math.floor(target/45);if(markClock||m.minute!==undefined)m.minute=target;return m;}
function playHalf(input){const t=minute(input);if(t!==0&&t!==45)throw Error('half');return runTo(input,t+45,false);}
function advance(input,mode='step'){const t=minute(input);if(!['step','period'].includes(mode))throw Error('clock');return runTo(input,mode==='step'?t+15:t<45?45:90,true);}
function coach(input,side,plan,changes=[]){const m=clone(input),t=minute(m);if(![15,30,45,60,75].includes(t)||!['home','away'].includes(side)||!Array.isArray(changes))throw Error('intervention');const s=m[side],p=checkPlan(plan);if(shapeOf(p)!==shapeOf(s.plan))throw Error('formation');if(p.advancedVersion!==s.plan.advancedVersion)throw Error('plan');const required=shapeRoles(shapeOf(s.plan));if(changes.length+s.subs>5)throw Error('substitutions');const usedSlots=new Set();for(const c of changes){const i=c.slot;if(!Number.isInteger(i)||i<0||i>10||usedSlots.has(i)||s.used.includes(c.in)||s.blocked?.includes(c.in)||s.inactive?.includes(s.xi[i])||!s.players.some(p=>p.id===c.in&&canPlay(p,required[i],s.plan)))throw Error('substitution');usedSlots.add(i);const out=s.xi[i];s.xi[i]=c.in;s.used.push(c.in);s.subs++;m.events.push({type:'sub',minute:t,side,out,in:c.in});}for(const k of Object.keys(activeOptions(p)))if(p[k]!==s.plan[k])m.events.push({type:'tactic',minute:t,side,key:k,from:s.plan[k],to:p[k]});s.plan=p;return m;}
function intervene(input,side,plan,changes=[]){if(minute(input)!==45)throw Error('intervention');return coach(input,side,plan,changes);}
// All values are observed from the journal, not a counterfactual or a claim
// that a particular intervention caused the subsequent result.
function interval(m,from=0,to=minute(m)){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>minute(m))throw Error('interval');return stats({basic:m.basic,engineVersion:m.engineVersion,events:m.events.filter(e=>e.minute>from&&e.minute<=to)});}
function contributors(m,side){const s=m[side],op=side==='home'?'away':'home';return s.players.map(p=>{const shots=m.events.filter(e=>e.type==='shot'&&e.side===side&&e.player===p.id);return {id:p.id,name:p.name,goals:shots.filter(e=>e.outcome==='goal').length,shots:shots.length,created:m.events.filter(e=>e.type==='shot'&&e.side===side&&e.passer===p.id).length,saves:m.events.filter(e=>e.type==='shot'&&e.side===op&&e.keeper===p.id&&e.outcome==='save').length};}).filter(p=>p.shots||p.created||p.saves);}
function shapeProfile(players,xi,plan,version){const p=profile(makeSide({id:'preview',name:'preview',players},xi,plan),version);return {mid:Number(p.mid.toFixed(1)),def:Number(p.def.toFixed(1)),pace:Number(p.pace.toFixed(1)),support:Number((100*p.support).toFixed(1))};}
return Object.freeze({roles,formations,shapeRoles,shapeOf,shapeProfile,options,advancedOptions,advancedDefaults,tacticOptions,activeOptions,canPlay,positionQuality,positioned,defaults,clone,clamp,rand,pick,checkPlan,checkXI,quality,recommend,create,minute,playHalf,advance,coach,intervene,score,stats,interval,contributors,validateBasic,on});
});
