// node scripts/audit-mgmt18.mjs [--run] ../mfw17 ../traces18
// Save files are read-only. Only aggregate observations go to stdout.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {matrix,seeds} from './audit-mgmt14.mjs';

const sum=(items,f)=>items.reduce((n,x)=>n+f(x),0);
const ratio=(a,b)=>b?+(a/b).toFixed(3):null;
const mean=(xs,f)=>ratio(sum(xs,f),xs.length);
const tally=(xs,f)=>xs.filter(f).length;
const pct=(n,total)=>ratio(100*n,total);
const starters=t=>t.players.filter(p=>p.start);
const xi=t=>sum(starters(t),p=>p.ovr)/11;
const points=(a,b)=>a>b?3:a===b?1:0;

// A transaction after round r cannot count minutes already played for
// another club. A bye is not an appearance opportunity.
export function usage(rounds,club,id,round){
 const sides=rounds.slice(round).flat().flatMap(g=>g.sides.filter(t=>t.id===club));
 const players=sides.map(t=>t.players.find(p=>p.id===id)).filter(Boolean);
 const games=sides.length,starts=tally(players,p=>p.start);
 return {games,starts,minutes:sum(players,p=>p.minutes),blocked:tally(players,p=>p.blocked),
  missing:games-players.length,first:!!sides[0]?.players.some(p=>p.id===id&&p.start),
  regular:games>0&&2*starts>=games,ever:starts>0};
}
export function rankReplay(d,scenario){
 const teams=new Map(d.table.map(t=>[t.id,{id:t.id,pts:0,gf:0,ga:0}]));
 for(const g of d.rounds.flat()){
  const [a,b]=g.sides.map(t=>teams.get(t.id));
  const [x,y]=scenario>=0&&g.paired?g.paired[scenario]:g.score;
  a.pts+=points(x,y);b.pts+=points(y,x);a.gf+=x;a.ga+=y;b.gf+=y;b.ga+=x;
 }
 const list=[...teams.values()].sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id));
 if(scenario<0)assert.deepEqual(list,d.table.map(({id,pts,gf,ga})=>({id,pts,gf,ga})));
 return {rank:1+list.findIndex(t=>t.id===d.manager),points:teams.get(d.manager).pts};
}
export function season(d){
 const games=d.rounds.flat(),sides=games.flatMap(g=>g.sides);
 const own=sides.filter(t=>t.id===d.manager),ai=sides.filter(t=>t.id!==d.manager);
 assert.equal(own.length,d.result.played);
 assert.equal(tally(games,g=>!!g.paired),own.length);
 const active=new Set(ai.map(t=>t.id));
 assert.equal(active.size,d.table.length-1);
 const grads=new Map(d.homegrown);
 for(const id of d.managerYouth)grads.set(id,d.manager);
 const arrivals=[];
 function add(kind,club,p,round){
  if(club!==d.manager&&!active.has(club))return;
  const u=usage(d.rounds,club,p.id,round);
  if(club!==d.manager)assert.equal(u.missing,0);
  arrivals.push({kind,role:p.role,...u});
 }
 for(const t of d.trades){
  add(t.source==='free'?'free':t.source==='global'?'import':'domestic',t.buyer,t.in,t.round);
  if(t.seller)add('return',t.seller,t.out,t.round);
 }
 for(const t of d.deals){
  assert.ok(t.delegated);
  if(t.in)add('manager',d.manager,t.in,t.round);
  if(t.kind==='purchase')add('cover',t.clubId,t.aiReplacement,t.round);
  if(t.kind==='sale')add('sale',t.clubId,t.out,t.round);
 }
 const clubs=[...active].map(id=>ai.filter(t=>t.id===id));
 const best=Math.max(...clubs.map(rows=>sum(rows,xi)/rows.length));
 function profile(rows){
  const starts=rows.flatMap(t=>starters(t).map(p=>({...p,club:t.id})));
  const byClub=new Map();
  for(const t of rows){
   if(!byClub.has(t.id))byClub.set(t.id,[]);
   byClub.get(t.id).push(t);
  }
  const growth=[];
  for(const ts of byClub.values())for(const p of ts[0].players){
   const q=ts.at(-1).players.find(v=>v.id===p.id);
   if(q)growth.push(q.ovr-p.ovr);
  }
  return {starts:starts.length,ovr:sum(starts,p=>p.ovr),energy:sum(starts,p=>p.energy),
   condition:sum(starts,p=>p.condition),sharpness:sum(starts,p=>p.sharpness),
   youth:tally(starts,p=>grads.get(p.id)===p.club),u23:tally(starts,p=>p.age<=23),
   retained:growth.length,change:sum(growth,x=>x),improved:tally(growth,x=>x>0)};
 }
 const actual=rankReplay(d,-1);
 assert.equal(actual.rank,d.result.rank);assert.equal(actual.points,d.result.points);
 const avg=xs=>sum(xs,xi)/xs.length;
 const margin=avg(own)-avg(ai);
 const firstGap=avg(own.slice(0,3))-avg(clubs.flatMap(ts=>ts.slice(0,3)));
 const lastGap=avg(own.slice(-3))-avg(clubs.flatMap(ts=>ts.slice(-3)));
 const vsBest=avg(own)-best;
 const levels=[...active].map(id=>d.endAcademies[id]);
 return {key:d.key,year:d.year,tier:d.tier,rank:actual.rank,points:actual.points,
  games:own.length,fixtures:games.length,margin,firstGap,lastGap,vsBest,manager:profile(own),ai:profile(ai),
  academy:levels,upgrades:sum([...active],id=>d.endAcademies[id]-d.academies[id]),
  levels:d.levels,endLevels:d.endLevels,arrivals,trades:d.trades.length,
  scenarios:[0,1,2].map(n=>rankReplay(d,n))};
}
export function adoption(rows){
 const a=rows.filter(t=>t.games>0);
 const total=k=>sum(a,t=>Number(t[k]));
 const games=total('games'),starts=total('starts'),blocked=total('blocked'),missing=total('missing');
 return {n:rows.length,observed:a.length,first:total('first'),ever:total('ever'),regular:total('regular'),
  games,starts,minutes:total('minutes'),blocked,missing,startPct:pct(starts,games),
  eligiblePct:pct(starts,games-blocked-missing),minutePct:pct(total('minutes'),90*games)};
}
const target=t=>['import','domestic','free'].includes(t.kind);
function summary(rows){
 const signings=rows.flatMap(r=>r.arrivals),ai=signings.filter(target);
 const count=k=>sum(rows,r=>r[k]);
 function profile(key){
  const total=k=>sum(rows,r=>r[key][k]);
  const avg=k=>ratio(total(k),total('starts'));
  return {ovr:avg('ovr'),energy:avg('energy'),condition:avg('condition'),sharpness:avg('sharpness'),
   homegrownPct:pct(total('youth'),total('starts')),u23Pct:pct(total('u23'),total('starts')),
   retained:total('retained'),improved:total('improved'),meanGain:ratio(total('change'),total('retained'))};
 }
 const academy=rows.flatMap(r=>r.academy);
 return {seasons:rows.length,fixtures:count('fixtures'),games:count('games'),points:count('points'),
  titles:tally(rows,r=>r.tier===1&&r.rank===1),trades:count('trades'),
  scenarios:[0,1,2].map(i=>({points:sum(rows,r=>r.scenarios[i].points),titles:tally(rows,r=>r.tier===1&&r.scenarios[i].rank===1)})),
  manager:profile('manager'),ai:profile('ai'),gap:mean(rows,r=>r.margin),gapVsBest:mean(rows,r=>r.vsBest),
  firstGap:mean(rows,r=>r.firstGap),lastGap:mean(rows,r=>r.lastGap),
  strongest:tally(rows,r=>r.vsBest>0),topWithBest:tally(rows,r=>r.vsBest>0&&r.rank===1&&r.tier===1),academy:{clubs:academy.length,upgrades:count('upgrades'),atCap:tally(academy,x=>x===5)},
  targets:adoption(ai),categories:Object.fromEntries(['domestic','import','free','return','cover','sale','manager'].map(k=>[k,adoption(signings.filter(t=>t.kind===k))])),
  roles:Object.fromEntries(['GK','DEF','MID','FWD'].map(k=>[k,adoption(ai.filter(t=>t.role===k))]))};
}
export function report(rows){
 const top=rows.filter(r=>r.tier===1);
 const breakdown=rs=>({seasons:rs.length,games:sum(rs,r=>r.games),titles:tally(rs,r=>r.tier===1&&r.rank===1),
  gap:mean(rs,r=>r.margin),gapVsBest:mean(rs,r=>r.vsBest),targets:adoption(rs.flatMap(r=>r.arrivals.filter(target))),
  scenarios:[0,1,2].map(i=>tally(rs,r=>r.tier===1&&r.scenarios[i].rank===1))});
 return {all:summary(rows),d1:summary(top),byCountry:Object.fromEntries(Object.keys(matrix).map(code=>{
  const rs=rows.filter(r=>r.key.startsWith(code));return [code,{all:breakdown(rs),d1:breakdown(rs.filter(r=>r.tier===1))}];
 })),byYear:Object.fromEntries([11,12,13,14,15].map(y=>[y,breakdown(top.filter(r=>r.year===y))])),
  managerLevels:[...new Set(rows.flatMap(r=>[r.levels,r.endLevels]).map(x=>JSON.stringify(x)))].map(x=>JSON.parse(x)),
  seasons:rows.map(r=>({key:r.key,year:r.year,tier:r.tier,rank:r.rank,points:r.points,
   gap:+r.margin.toFixed(2),firstGap:+r.firstGap.toFixed(2),lastGap:+r.lastGap.toFixed(2),gapVsBest:+r.vsBest.toFixed(2),targets:adoption(r.arrivals.filter(target)),scenarios:r.scenarios}))};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const run=process.argv[2]==='--run',[base,out]=process.argv.slice(run?3:2);
 assert.ok(base&&out&&resolve(base)!==resolve(out));
 const rows=[];
 for(const country of Object.keys(matrix))for(const seed of seeds){
  const key=country+seed;
  if(run)execFileSync(process.execPath,[fileURLToPath(new URL('./trace-mgmt18.cjs',import.meta.url)),base,out,key],{stdio:['ignore',2,2]});
  const hash=y=>createHash('sha256').update(readFileSync(join(base,key,'save-'+y+'.json'))).digest('hex');
  let expected=hash(10);
  for(let y=11;y<=15;y++){
   const d=JSON.parse(readFileSync(join(out,key,y+'.json'),'utf8'));
   assert.equal(d.key,key);assert.equal(d.year,y);assert.equal(d.opening,expected);
   expected=hash(y);assert.equal(d.closing,expected);
   rows.push(season(d));
  }
 }
 console.log(JSON.stringify(report(rows),null,2));
}
