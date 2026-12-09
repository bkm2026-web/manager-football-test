/* R23.3: deterministic sporting kernel with optional 15-minute breaks. */
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MFR23Match=api;})(globalThis,function(){
'use strict';
const roles=['GK','DEF','DEF','DEF','DEF','MID','MID','MID','FWD','FWD','FWD'];
const formations=Object.freeze(Object.fromEntries(['4-3-3','4-4-2','4-5-1','3-5-2','5-3-2'].map(f=>{const [d,m,a]=f.split('-').map(Number);return [f,Object.freeze(['GK',...Array(d).fill('DEF'),...Array(m).fill('MID'),...Array(a).fill('FWD')])];})));
const shapeOf=plan=>plan?.formation===undefined?'4-3-3':plan.formation;
function shapeRoles(formation='4-3-3'){if(!Object.hasOwn(formations,formation))throw Error('formation');return formations[formation];}
const options={build:['short','mixed','direct'],press:['low','balanced','high'],line:['low','mid','high']};
const defaults={build:'mixed',press:'balanced',line:'mid'};
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function rand(o){let x=o.rng>>>0;if(!x)x=0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;o.rng=x>>>0;return o.rng/4294967296;}
function pick(o,a){return a[Math.floor(rand(o)*a.length)];}
function checkPlan(t){if(!t||Object.keys(options).some(k=>!options[k].includes(t[k])))throw Error('plan');const p=Object.fromEntries(Object.keys(options).map(k=>[k,t[k]]));const f=shapeOf(t);shapeRoles(f);if(f!=='4-3-3')p.formation=f;return p;}
function checkXI(players,xi,formation='4-3-3'){const required=shapeRoles(formation);if(!Array.isArray(xi)||xi.length!==11||new Set(xi).size!==11||xi.some((id,i)=>!players.some(p=>p.id===id&&p.role===required[i])))throw Error('lineup');return xi.slice();}
function quality(p){const v={GK:p.save,DEF:(p.defend*2+p.pace)/3,MID:(p.pass*2+p.defend)/3,FWD:(p.finish*2+p.pace)/3}[p.role];return Math.round(v);}
function recommend(players,formation='4-3-3',preferred=[]){const used=new Set();return shapeRoles(formation).map(role=>{const p=players.filter(p=>p.role===role&&!used.has(p.id)).sort((a,b)=>Number(preferred.includes(b.id))-Number(preferred.includes(a.id))||(quality(b)*(0.65+0.35*b.energy/100))-(quality(a)*(0.65+0.35*a.energy/100))||a.id.localeCompare(b.id))[0];if(!p)throw Error('lineup');used.add(p.id);return p.id;});}
function makeSide(team,xi,plan){return {id:team.id,name:team.name,players:clone(team.players),xi:checkXI(team.players,xi,shapeOf(plan)),plan:checkPlan(plan),used:xi.slice(),subs:0};}
function create(home,away,homeXI,awayXI,homePlan,awayPlan,seed,basic,balanceVersion){if(balanceVersion!==undefined&&(balanceVersion!==1||!basic))throw Error('balanceVersion');if(home.id===away.id)throw Error('teams');const m={rng:seed>>>0||1,home:makeSide(home,homeXI,homePlan),away:makeSide(away,awayXI,awayPlan),half:0,events:[]};if(balanceVersion===1)m.balanceVersion=1;if(basic){m.basic=1;for(const k of ['home','away']){const t=m[k];t.blocked=basic[k].blocked.slice();t.restricted=basic[k].restricted.slice();if(basic[k].absentRoles?.length)t.absentRoles=basic[k].absentRoles.slice();t.inactive=[];if(t.xi.some(id=>t.blocked.includes(id)))throw Error('eligibility');}}return m;}
function on(s){return s.xi.filter(id=>!s.inactive?.includes(id)).map(id=>s.players.find(p=>p.id===id));}
function effective(p,k){return p[k]*(0.7+0.3*p.energy/100)*(k==='energy'?1:(p.conditionFactor??1));}
function avg(ps,k){return ps.length?ps.reduce((n,p)=>n+effective(p,k),0)/ps.length:0;}
function profile(s){const ps=on(s),mid=ps.filter(p=>p.role==='MID'),def=ps.filter(p=>p.role==='DEF'),fwd=ps.filter(p=>p.role==='FWD');const keeper=ps.find(p=>p.role==='GK')||ps[0];return {mid:avg(mid,'pass')+4*(mid.length-3)-(11-ps.length)*3,def:avg(def,'defend')+5*(def.length-4)-(11-ps.length)*3,support:(fwd.length-3)*.016,pace:avg(fwd,'pace'),gk:keeper.role==='GK'?effective(keeper,'save'):Math.min(20,effective(keeper,'save')),keeper:keeper.id,energy:avg(ps,'energy'),players:ps};}
function score(m){let h=0,a=0;for(const e of m.events)if(e.type==='shot'&&e.outcome==='goal'){if(e.side==='home')h++;else a++;}return [h,a];}
function stats(m){return Object.fromEntries(['home','away'].map(k=>{const e=m.events.filter(e=>e.side===k&&e.type==='shot');return [k,{shots:e.length,onTarget:e.filter(v=>v.outcome!=='miss').length,goals:e.filter(v=>v.outcome==='goal').length,xg:Number(e.reduce((n,v)=>n+v.xg,0).toFixed(2)),...(m.basic?{yellow:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='yellow').length,red:m.events.filter(v=>v.side===k&&v.type==='card'&&v.card==='red').length,injuries:m.events.filter(v=>v.side===k&&v.type==='injury').length,setPieces:e.filter(v=>v.source).length}: {})}];}));}
function chance(m,minute){const calibrated=m.balanceVersion===1,h=profile(m.home),a=profile(m.away);const hp=m.home.plan,ap=m.away.plan;const pressing=t=>t.press==='high'?5:t.press==='low'?-3:0;const territory=t=>t.line==='high'?4:t.line==='low'?-3:0;const side=rand(m)<clamp(.52+(h.mid-a.mid+pressing(hp)-pressing(ap)+territory(hp)-territory(ap))/(calibrated?210:180),.22,.78)?'home':'away';const other=side==='home'?'away':'home',s=m[side],opp=m[other],sp=side==='home'?h:a,op=side==='home'?a:h;
 const direct=s.plan.build==='direct',short=s.plan.build==='short';const paceSpace=opp.plan.line==='high'&&direct?clamp((sp.pace-35)/8,0,9):0;
 const pressure=pressing(opp.plan);const build=short?(sp.mid-45)/8:direct?paceSpace-2:0;
 const likelihood=clamp(.56+(sp.mid-op.def+build-pressure*(short?1.4:0.6))/(calibrated?140:110),.23,.8);
 if(rand(m)>=likelihood){m.events.push({type:'turnover',minute,side});return;}
 const r=rand(m),pool=sp.players.filter(p=>p.role===(r<.7?'FWD':r<.94?'MID':'DEF'));const shooter=pick(m,pool.length?pool:sp.players.filter(p=>p.role!=='GK')),passes=sp.players.filter(p=>p.role==='MID'&&p.id!==shooter.id),passer=pick(m,passes.length?passes:sp.players.filter(p=>p.id!==shooter.id));
 const qualityChance=clamp((calibrated?.13:.14)+(effective(shooter,'finish')-op.def)/(calibrated?520:420)+(effective(passer,'pass')-50)/(calibrated?750:650)+paceSpace/130+sp.support+(opp.plan.line==='low'?-.025:0),.035,.38);
 const target=clamp(.52+(effective(shooter,'finish')-50)/130,.28,.83);
 const goal=clamp(qualityChance*(1+(50-op.gk)/(calibrated?150:120)),.01,.5);const xg=Number((calibrated?goal:qualityChance).toFixed(3));const v=rand(m);const outcome=v<goal?'goal':v<Math.max(goal,target)?'save':'miss';
 m.events.push({type:'shot',minute,side,player:shooter.id,passer:passer.id,keeper:op.keeper,outcome,xg});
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
  if(rand(m)<.012){const pool=on(s).filter(p=>!limited.has(p.role)&&on(s).length>7);if(pool.length){const p=pick(m,pool),days=pick(m,[14,21,28]);m.events.push({type:'injury',minute,side:k,player:p.id,days});s.inactive.push(p.id);s.restricted.push(p.id);const slot=s.xi.indexOf(p.id),bench=s.players.filter(q=>q.role===p.role&&!s.used.includes(q.id)&&!s.blocked.includes(q.id)).sort((a,b)=>quality(b)*b.energy-quality(a)*a.energy||a.id.localeCompare(b.id));if(s.subs<5&&bench.length){const q=bench[0];s.xi[slot]=q.id;s.used.push(q.id);s.subs++;m.events.push({type:'sub',minute,side:k,out:p.id,in:q.id,reason:'injury'});}}}
 }
 if(rand(m)<.20)setPiece(m,minute,rand(m)<.52?'home':'away','corner');
}
function setPiece(m,minute,side,source){const s=m[side],opp=m[side==='home'?'away':'home'],ps=on(s),pool=ps.filter(p=>p.role!=='GK'),shooter=pool.slice().sort((a,b)=>effective(b,'finish')-effective(a,'finish')||a.id.localeCompare(b.id))[0],passer=pool.filter(p=>p.id!==shooter.id).sort((a,b)=>effective(b,'pass')-effective(a,'pass')||a.id.localeCompare(b.id))[0],op=profile(opp);const xg=Number(clamp(source==='penalty'?.74+(effective(shooter,'finish')-50)/300:source==='corner'?.065+(effective(passer,'pass')-50)/500:.075+(effective(shooter,'finish')-50)/450,.025,.90).toFixed(3));const g=clamp(xg*(1+(50-op.gk)/150),.015,.95),v=rand(m);m.events.push({type:'shot',minute,side,player:shooter.id,passer:source==='penalty'?null:passer.id,keeper:op.keeper,outcome:v<g?'goal':v<Math.max(g,.52)?'save':'miss',xg:m.balanceVersion===1?Number(g.toFixed(3)):xg,source});}
function validateBasic(m){
 if(m.balanceVersion!==undefined&&(m.balanceVersion!==1||m.basic!==1))throw Error('state');if(m.basic===undefined)return null;if(m.basic!==1)throw Error('state');
 const bad=()=>{throw Error('state');},keys=['home','away'],active={},xi={},used={},ended={},yellow={},minutes={home:0,away:0};let last=0;
 for(const k of keys){const s=m[k],ids=new Set(s.players.map(p=>p.id));if(s.absentRoles!==undefined&&(!Array.isArray(s.absentRoles)||!s.absentRoles.length||new Set(s.absentRoles).size!==s.absentRoles.length||s.absentRoles.some(r=>!roles.includes(r))||m.events.some(e=>e.side===k&&(e.type==='injury'||e.type==='card'&&e.card==='red')&&s.absentRoles.includes(s.players.find(p=>p.id===e.player)?.role))))bad();if(s.players.some(p=>p.conditionFactor!==undefined&&(!Number.isFinite(p.conditionFactor)||p.conditionFactor<.94||p.conditionFactor>1.06)))bad();for(const key of ['blocked','restricted','inactive','used'])if(!Array.isArray(s[key])||new Set(s[key]).size!==s[key].length||s[key].some(id=>!ids.has(id)))bad();if(s.blocked.some(id=>!s.restricted.includes(id)||s.used.includes(id))||s.inactive.some(id=>!s.used.includes(id)||!s.restricted.includes(id))||on(s).length<7||!Number.isInteger(s.subs)||s.subs<0||s.subs>5||s.used.length!==11+s.subs)bad();xi[k]=checkXI(s.players,s.used.slice(0,11),shapeOf(s.plan));used[k]=xi[k].slice();active[k]=new Set(xi[k]);ended[k]=new Map();yellow[k]=new Set();}
 for(const e of m.events){const k=e.side,op=k==='home'?'away':'home',s=m[k];if(!keys.includes(k)||!Number.isInteger(e.minute)||e.minute<last||e.minute>minute(m))bad();for(const key of keys)minutes[key]+=active[key].size*(e.minute-last);last=e.minute;
  if(e.type==='shot'){if(!active[k].has(e.player)||!active[op].has(e.keeper)||e.passer!==null&&!active[k].has(e.passer)||e.passer===null&&e.source!=='penalty'||e.source!==undefined&&!['corner','free-kick','penalty'].includes(e.source))bad();}
  else if(e.type==='foul'){if(!active[k].has(e.player))bad();}
  else if(e.type==='card'){if(!active[k].has(e.player)||!['yellow','red'].includes(e.card))bad();if(e.card==='yellow'){if(yellow[k].has(e.player))bad();yellow[k].add(e.player);}else{if(!['direct','second-yellow'].includes(e.reason)||e.reason==='second-yellow'&&!yellow[k].has(e.player))bad();active[k].delete(e.player);ended[k].set(e.player,'red');}}
  else if(e.type==='injury'){if(!active[k].has(e.player)||![14,21,28].includes(e.days))bad();active[k].delete(e.player);ended[k].set(e.player,'injury');}
  else if(e.type==='sub'){const i=xi[k].indexOf(e.out),p=s.players.find(p=>p.id===e.in);if(i<0||!p||p.role!==shapeRoles(shapeOf(s.plan))[i]||used[k].includes(e.in)||s.blocked.includes(e.in)||ended[k].get(e.out)==='red'||(!active[k].has(e.out)&&(ended[k].get(e.out)!=='injury'||e.reason!=='injury'))||e.reason==='injury'&&ended[k].get(e.out)!=='injury')bad();active[k].delete(e.out);active[k].add(e.in);xi[k][i]=e.in;used[k].push(e.in);}
  else if(!['turnover','tactic'].includes(e.type))bad();
  if(active[k].size<7)bad();
 }
 for(const k of keys){const s=m[k];minutes[k]+=active[k].size*(minute(m)-last);if(JSON.stringify(xi[k])!==JSON.stringify(s.xi)||JSON.stringify(used[k])!==JSON.stringify(s.used)||ended[k].size!==s.inactive.length||s.inactive.some(id=>!ended[k].has(id)))bad();}
 return keys.map(k=>minutes[k]);
}
// A single clock and RNG drive fast and interactive play. Existing half-time
// states have no minute property; reading them does not mutate or migrate them.
function minute(m){return m.minute??m.half*45;}
function runTo(input,target,markClock){const m=clone(input),begin=minute(m);if(![0,15,30,45,60,75].includes(begin)||!Number.isInteger(target)||target<=begin||target>90||target%15)throw Error('clock');for(let t=begin+5;t<=target;t+=5){for(const side of ['home','away']){const s=m[side];for(const p of on(s)){p.energy=Math.max(0,Number((p.energy-(s.plan.press==='high'?1.45:s.plan.press==='low'?.75:1.05)*(1+(65-p.stamina)/140)).toFixed(2)));p.minutes=(p.minutes||0)+5;}}for(let j=0;j<2;j++)chance(m,t);if(m.basic&&t<90)incident(m,t);}m.half=Math.floor(target/45);if(markClock||m.minute!==undefined)m.minute=target;return m;}
function playHalf(input){const t=minute(input);if(t!==0&&t!==45)throw Error('half');return runTo(input,t+45,false);}
function advance(input,mode='step'){const t=minute(input);if(!['step','period'].includes(mode))throw Error('clock');return runTo(input,mode==='step'?t+15:t<45?45:90,true);}
function coach(input,side,plan,changes=[]){const m=clone(input),t=minute(m);if(![15,30,45,60,75].includes(t)||!['home','away'].includes(side)||!Array.isArray(changes))throw Error('intervention');const s=m[side],p=checkPlan(plan);if(shapeOf(p)!==shapeOf(s.plan))throw Error('formation');const required=shapeRoles(shapeOf(s.plan));if(changes.length+s.subs>5)throw Error('substitutions');const usedSlots=new Set();for(const c of changes){const i=c.slot;if(!Number.isInteger(i)||i<0||i>10||usedSlots.has(i)||s.used.includes(c.in)||s.blocked?.includes(c.in)||s.inactive?.includes(s.xi[i])||!s.players.some(p=>p.id===c.in&&p.role===required[i]))throw Error('substitution');usedSlots.add(i);const out=s.xi[i];s.xi[i]=c.in;s.used.push(c.in);s.subs++;m.events.push({type:'sub',minute:t,side,out,in:c.in});}for(const k of Object.keys(options))if(p[k]!==s.plan[k])m.events.push({type:'tactic',minute:t,side,key:k,from:s.plan[k],to:p[k]});s.plan=p;return m;}
function intervene(input,side,plan,changes=[]){if(minute(input)!==45)throw Error('intervention');return coach(input,side,plan,changes);}
// All values are observed from the journal, not a counterfactual or a claim
// that a particular intervention caused the subsequent result.
function interval(m,from=0,to=minute(m)){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>minute(m))throw Error('interval');return stats({basic:m.basic,events:m.events.filter(e=>e.minute>from&&e.minute<=to)});}
function contributors(m,side){const s=m[side],op=side==='home'?'away':'home';return s.players.map(p=>{const shots=m.events.filter(e=>e.type==='shot'&&e.side===side&&e.player===p.id);return {id:p.id,name:p.name,goals:shots.filter(e=>e.outcome==='goal').length,shots:shots.length,created:m.events.filter(e=>e.type==='shot'&&e.side===side&&e.passer===p.id).length,saves:m.events.filter(e=>e.type==='shot'&&e.side===op&&e.keeper===p.id&&e.outcome==='save').length};}).filter(p=>p.shots||p.created||p.saves);}
function shapeProfile(players,xi,plan){const p=profile(makeSide({id:'preview',name:'preview',players},xi,plan));return {mid:Number(p.mid.toFixed(1)),def:Number(p.def.toFixed(1)),pace:Number(p.pace.toFixed(1)),support:Number((100*p.support).toFixed(1))};}
return Object.freeze({roles,formations,shapeRoles,shapeOf,shapeProfile,options,defaults,clone,clamp,rand,pick,checkPlan,checkXI,quality,recommend,create,minute,playHalf,advance,coach,intervene,score,stats,interval,contributors,validateBasic,on});
});
