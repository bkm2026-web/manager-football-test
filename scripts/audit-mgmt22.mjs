// Isolated match replays. Only the original career contributes to standings.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import {collect,runs} from './mgmt22-replay.mjs';

export const variants=['base','select','energy','preparation','keepers','high','low','short','direct','442'];
export const offsets=[0,104729,2147483648];
const sides=['home','away'];
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const round=n=>Number(n.toFixed(3));
const points=(a,b)=>a>b?3:a===b?1:0;

export function stalled(rows){
 const set=new Set();
 let span=[];
 for(const r of rows){
  if(r.tier>1&&r.to===r.tier)span.push(r.season);
  else span=[];
  if(span.length>=5)for(const y of span)set.add(y);
 }
 return set;
}

export function kickoff(m){
 assert.equal(m.assistantMode,'auto');
 assert.equal(m.unifiedMatchVersion,1);
 assert.equal(m.venue,'league');
 assert.equal(m.minute,90);
 assert.deepEqual(m.orders,[]);
 const opp=m.aiSides[0],own=opp==='home'?'away':'home';
 assert.deepEqual(m.aiSides,[opp]);
 assert.equal(m[own].id,C.USER);
 const input={own,opp,basic:{},rng:m.origin.rng};
 for(const k of sides){
  const z=m.origin.sides[k],s=m[k];
  const players=s.players.map((p,i)=>({...p,minutes:z.minutes[i],energy:z.energy[i]}));
  input[k]={id:s.id,name:s.name,players,xi:z.xi.slice(),plan:{...z.plan}};
  input.basic[k]={blocked:s.blocked.slice(),restricted:z.restricted.slice(),absentRoles:s.absentRoles};
 }
 return input;
}

function selected(s){return s.xi.map(id=>s.players.find(p=>p.id===id));}
function reselect(s,blocked){
 s.xi=M.recommend(s.players.filter(p=>!blocked.includes(p.id)),s.plan);
}
export function change(input,variant){
 assert.ok(variants.includes(variant));
 const a=structuredClone(input),s=a[a.own];
 if(variant==='442')s.plan.formation='4-4-2';
 if(variant==='select'||variant==='442')reselect(s,a.basic[a.own].blocked);
 if(['high','low'].includes(variant))s.plan.press=variant;
 if(['short','direct'].includes(variant))s.plan.build=variant;
 if(variant==='energy'||variant==='preparation'){
  for(const k of sides)for(const p of a[k].players){
   if(variant==='energy')p.energy=100;
   else p.preparation={technique:50,decisions:50,composure:50,sharpness:70,load:0};
  }
 }
 if(variant==='keepers'){
  const keepers=sides.map(k=>selected(a[k])[0]);
  const level=Math.round(avg(keepers.map(p=>p.save)));
  for(const p of keepers)p.save=level;
 }
 return a;
}
export function play(a,offset=0){
 const {home:h,away:b}=a;
 const m=M.create(h,b,h.xi,b.xi,h.plan,b.plan,((a.rng+offset)>>>0)||1,a.basic,2,
  {version:1,calibration:1,spatial:1,managedId:C.USER,assistantMode:'auto',realism:1,venue:'league',unified:1});
 return M.advance(m,'full');
}
function profile(s){
 const ps=selected(s),roles=M.shapeRoles(M.shapeOf(s.plan));
 return {ovr:avg(ps.map((p,i)=>M.positionQuality(p,roles[i]))),energy:avg(ps.map(p=>p.energy)),
  keeper:ps[0].save,pace:avg(ps.slice(1).map(p=>p.pace)),pass:avg(ps.slice(1).map(p=>p.pass)),
  finish:avg(ps.filter((_,i)=>roles[i]==='FWD').map(p=>p.finish)),
  technique:avg(ps.map(p=>p.preparation.technique)),load:avg(ps.map(p=>p.preparation.load)),
  condition:avg(ps.map(p=>p.conditionFactor??1)),offPosition:ps.filter((p,i)=>p.role!==roles[i]).length};
}
function outcome(m,k,o){
 const stats=M.stats(m),x=stats[k],y=stats[o];
 return {points:points(x.goals,y.goals),gd:x.goals-y.goals,xgd:x.xg-y.xg};
}
// Cost is the energy of the same original XI at full time, including anyone
// substituted, before recovery. The two sides can still adapt during play.
function pressCost(a,paired){
 const k=a.own;
 const end=team=>avg(team.players.filter(p=>a[k].xi.includes(p.id)).map(p=>p.energy));
 const pairs=offsets.slice(1).map((_,i)=>{
  const base=paired.base[i+1],high=paired.high[i+1];
  return {end:end(base[k]),highEnd:end(high[k]),subDelta:high[k].subs-base[k].subs,
   basePoints:outcome(base,k,a.opp).points,highPoints:outcome(high,k,a.opp).points};
 });
 return Object.fromEntries(Object.keys(pairs[0]).map(key=>[key,avg(pairs.map(p=>p[key]))]));
}

// Confirm the exploratory preparation result on fresh paired draws, then
// neutralize one field at a time on both teams. No changes survive the match.
export const checkOffsets=[2718281,31415926];
const neutral={technique:50,decisions:50,composure:50,sharpness:70,load:0};
export function isolate(m){
 const a=kickoff(m),out={};
 for(const key of ['base','all',...Object.keys(neutral)]){
  const b=key==='all'?change(a,'preparation'):structuredClone(a);
  if(key in neutral)for(const k of sides)for(const p of b[k].players)p.preparation[key]=neutral[key];
  out[key]=checkOffsets.map(offset=>outcome(play(b,offset),b.own,b.opp));
 }
 return out;
}

export function measure(m){
 const a=kickoff(m),k=a.own,o=a.opp,s=a[k],x=profile(s),y=profile(a[o]);
 const stats=M.stats(m),u=stats[k],v=stats[o],pick=change(a,'select')[k];
 const real={...outcome(m,k,o),home:Number(k==='home'),gf:u.goals,ga:v.goals,
  shots:u.shots,against:v.shots,onTarget:u.onTarget,onTargetAgainst:v.onTarget,xg:u.xg,xga:v.xg,
  subs:m[k].subs,aiSubs:m[o].subs,
  blocked:a.basic[k].blocked.length,swaps:pick.xi.filter(id=>!s.xi.includes(id)).length,
  selectGain:profile(pick).ovr-x.ovr,energy:x.energy,aiEnergy:y.energy,offRole:x.offPosition,
  highAI:Number(a[o].plan.press==='high'),lowAI:Number(a[o].plan.press==='low'),
  mixed433:Number(M.shapeOf(s.plan)==='4-3-3'&&s.plan.build==='mixed'&&s.plan.press==='balanced'&&s.plan.line==='mid')};
 for(const key of Object.keys(x))real[key+'Diff']=x[key]-y[key];
 const baseline=play(a);
 assert.ok(JSON.stringify(baseline.events)===JSON.stringify(m.events),'event replay');
 assert.equal(baseline.rng,m.rng);
 assert.deepEqual(M.score(baseline),M.score(m));
 const trials={},paired={};
 for(const variant of variants){
  const b=variant==='base'?a:change(a,variant);
  const same=variant==='select'&&b[k].xi.every((id,i)=>id===s.xi[i]);
  if(same){trials.select=trials.base;continue;}
  const fixtures=offsets.map(offset=>variant==='base'&&!offset?baseline:play(b,offset));
  if(variant==='base'||variant==='high')paired[variant]=fixtures;
  trials[variant]=fixtures.map(f=>outcome(f,k,o));
 }
 return {real,trials,cost:pressCost(a,paired)};
}

// Classify only the first ten seasons. No look-ahead from the selected extension.
export function group(run,r){
 if(r.season>10)return 'extension';
 if(r.tier===1)return 'top';
 return stalled(run.rows.slice(0,10)).has(r.season)?'stalled':'other';
}
export function summarize(matches){
 assert.ok(matches.length);
 const real={};
 for(const key of Object.keys(matches[0].real)){
  const values=matches.map(m=>m.real[key]);
  assert.ok(values.every(Number.isFinite));
  real[key]=round(avg(values));
 }
 const trials={};
 for(const v of variants){
  // Offset 0 is the recorded draw. Estimate effects only on two fresh draws,
  // paired within fixture, so the draw that defined the cohort is held out.
  const metrics=['points','gd','xgd'];
  const bySeed=offsets.map((_,i)=>metrics.map(key=>avg(matches.map(m=>m.trials[v][i][key]))));
  const means=metrics.map((_,j)=>avg(bySeed.slice(1).map(a=>a[j])));
  trials[v]=[...means,...bySeed.map(a=>a[0])].map(round);
 }
 const cost={};
 for(const k of ['end','highEnd','subDelta','basePoints','highPoints']){
  cost[k]=round(avg(matches.map(m=>m.cost[k])));
 }
 assert.equal(trials.base[0],cost.basePoints);
 assert.equal(trials.high[0],cost.highPoints);
 assert.equal(trials.base[3],real.points);
 return {cost,games:matches.length,changes:matches.filter(m=>m.real.swaps>0).length,
  better:matches.filter(m=>m.real.ovrDiff>=0).length,real,trials};
}

export function confirmation(matches){
 const result={};
 for(const key of ['base','all',...Object.keys(neutral)]){
  const values=checkOffsets.map((_,i)=>matches.map(m=>m.check[key][i]));
  const means=values.map(ms=>avg(ms.map(s=>s.points)));
  result[key]=[avg(means),avg(values.flat().map(s=>s.xgd)),...means].map(round);
 }
 return result;
}

export function report(data){
 const rows=[],groups={all:[],stalled:[],other:[],top:[],extension:[]};
 for(const run of runs){
  const id=run.country+run.seed,records=data.get(id);
  assert.equal(records.length,run.games,id);
  let i=0;
  for(const r of run.rows){
   const label=group(run,r);
   const batch=records.slice(i,i+r.played).map(([year,m])=>{
    assert.equal(year,r.season);
    return m;
   });
   i+=r.played;
   assert.equal(batch.length,r.played);
   assert.equal(batch.reduce((n,m)=>n+m.real.points,0),r.points);
   assert.equal(batch.reduce((n,m)=>n+m.real.home,0),r.played/2);
   groups.all.push(...batch);
   groups[label].push(...batch);
   if(label==='stalled'||label==='extension'){
    (groups[label+'-'+id]??=[]).push(...batch);
   }
   const {real,trials,games,changes,better}=summarize(batch);
   const {points,gd,xgd,ovrDiff,energyDiff,keeperDiff,passDiff,finishDiff,techniqueDiff}=real;
   rows.push({id,season:r.season,group:label,tier:r.tier,rank:r.rank,games,changes,better,
    points,gd,xgd,ovrDiff,energyDiff,keeperDiff,passDiff,finishDiff,techniqueDiff,
    ppg:variants.map(v=>trials[v][0])});
  }
 }
 const summary={};
 for(const [key,list] of Object.entries(groups)){
  summary[key]=summarize(list);
  if(key.startsWith('stalled')||key==='other')summary[key].confirmation=confirmation(list);
 }
 return {variants,offsets,checkOffsets,summary,rows};
}
export function format({variants,offsets,checkOffsets,summary,rows}){
 return JSON.stringify({variants,offsets,checkOffsets,summary},null,2).slice(0,-2)+',\n  "rows": [\n'+
  rows.map(row=>'    '+JSON.stringify(row)).join(',\n')+'\n  ]\n}\n';
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const data=new Map();
 for(const run of runs){
  const id=run.country+run.seed;
  console.error(id);
  const records=[];
  collect(run,(r,m)=>{
   const metrics=measure(m);
   if(r.season<=10&&r.tier>1)metrics.check=isolate(m);
   records.push([r.season,metrics]);
  });
  data.set(id,records);
 }
 process.stdout.write(format(report(data)));
}
