// node scripts/audit-mgmt21.mjs [--run] /outside/repo/mgmt21 > results.json
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import C from '../js/r23-career.js';
import {benchmark,verifyDelegation} from './audit-mgmt14.mjs';

export const config=JSON.parse(readFileSync(new URL('./mgmt21-clubs.json',import.meta.url)));
const up=r=>r.to<r.tier, down=r=>r.to>r.tier;
const count=(rows,p)=>rows.filter(p).length;
const round=x=>Number(x.toFixed(2));
const sum=(rows,f)=>rows.reduce((n,r)=>n+f(r),0);

export function checkTable(r,table){
 assert.equal(table.length,r.clubs);
 assert.ok(r.rank>=1&&r.rank<=r.clubs);
 assert.equal(new Set(table.map(t=>t.id)).size,r.clubs);
 assert.equal(r.tier>1,r.promotionPlaces>0);
 const t=table[r.rank-1];
 assert.equal(t.id,C.USER);
 assert.deepEqual([t.pts,t.w,t.d,t.l,t.gf,t.ga,t.p],[r.points,r.wins,r.draws,r.losses,r.gf,r.ga,r.played]);
 assert.equal(t.pts,3*t.w+t.d);
 assert.equal(t.p,t.w+t.d+t.l);
 assert.ok(table.every((v,i)=>v.p===t.p&&(!i||table[i-1].pts>=v.pts)));
 assert.equal(r.to,r.tier+(r.rank<=r.promotionPlaces?-1:r.rank>r.clubs-r.relegationPlaces?1:0));
 // The official table resolves ties. A zero margin alone does not mean promotion.
 return r.promotionPlaces?r.points-table[r.promotionPlaces-1].pts:null;
}

export function summarize(rows){
 assert.ok(rows.length&&rows[0].tier>1);
 const first=p=>rows.find(p)?.season??null;
 let best=rows[0].tier,streak=0,stalled=0,repeats=0;
 for(const [i,r] of rows.entries()){
  assert.equal(r.season,i+1);
  if(i)assert.equal(r.tier,rows[i-1].to);
  if(up(r)&&r.to>=best)repeats++;
  best=Math.min(best,r.to);
  streak=r.tier>1&&r.tier===r.to?streak+1:0;
  stalled=Math.max(stalled,streak);
 }
 const eligible=rows.filter(r=>r.tier>1);
 const follow=rows.slice(1).filter((_,i)=>up(rows[i]));
 return {
  start:rows[0].tier,finish:rows.at(-1).to,best,firstUp:first(up),earnedD1:first(r=>up(r)&&r.to===1),
  playedD1:first(r=>r.tier===1),eligible:eligible.length,ups:count(rows,up),repeats,downs:count(rows,down),
  stalled,close:count(eligible,r=>!up(r)&&r.margin>=-3),ties:count(eligible,r=>!up(r)&&r.margin===0),
  followed:follow.length,bounced:count(follow,down),double:count(follow,up),
  games:sum(rows,r=>r.played),maxDebt:Math.max(...rows.map(r=>r.debt))
 };
}

function openingState(country,seed,name){
 let s=C.createCurrent({country,manager:'QA',name,seed,color:'#15803d',inauguralWorldVersion:1,
  nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
 // Delegation can move players before round one.
 for(const task of ['lineup','training','contracts','transfers','academy']){
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 }
 verifyDelegation(s);
 assert.equal(s.tier,Math.max(...s.journey.divisions.map(d=>d.tier)));
 return s;
}

const division=(s,id)=>{
 const found=s.journey.divisions.filter(d=>d.ids.includes(id));
 assert.equal(found.length,1);
 return found[0].tier;
};

export function readRun(dir,country,seed,name,years=config.seasons){
 const read=k=>readFileSync(join(dir,k+'.json'),'utf8');
 const audit=JSON.parse(read('audit'));
 assert.equal(audit.length,years,dir);
 let opening=openingState(country,seed,name);
 const levels=opening.clubBasic.levels;
 const rows=[];
 for(const [i,y] of audit.entries()){
  const r=y.result;
  assert.equal(r.season,i+1);
  assert.equal(y.season,r.season);
  assert.equal(r.tier,opening.tier);
  if(i)assert.deepEqual(y.opening,audit[i-1].next);
  assert.deepEqual(y.opening.players.map(p=>p.id),C.user(opening).players.map(p=>p.id));
  assert.equal(y.opening.cash,opening.finance.balance);
  assert.equal(y.actions.season,1);
  assert.equal(r.played,y.actions.kickoff);
  assert.equal(y.matches.length,r.played);
  assert.ok(y.deals.every(d=>d.delegated===true));
  const margin=checkTable(r,y.table);
  const own=benchmark(C.user(opening).players);
  assert.equal(own,benchmark(y.opening.players));
  const peers=opening.teams.filter(t=>t.id!==C.USER).map(t=>benchmark(t.players)).sort((a,b)=>a-b);
  assert.equal(peers.length,r.clubs-1);
  const m=(peers.length-1)/2;
  const median=(peers[Math.floor(m)]+peers[Math.ceil(m)])/2;
  const raw=read('save-'+r.season),s=C.unpack(raw);
  assert.ok(C.pack(s)===raw,'round trip mismatch');
  verifyDelegation(s);
  assert.deepEqual([s.country,s.seed,C.user(s).name,C.seasonNumber(s)],[country,seed,name,r.season+1]);
  assert.equal(s.finance.balance,y.next.cash);
  for(const snapshot of [y.opening,y.end,y.next,s.clubBasic])assert.deepEqual(snapshot.levels,levels);
  const history=s.journey.history.at(-1);
  for(const k of Object.keys(r))assert.equal(history[k],r[k],k);
  const archive=s.competitionBasic.seasons.at(-1);
  assert.equal(archive.season,r.season);
  assert.deepEqual(archive.divisions.find(d=>d.tier===r.tier).table,y.table);
  assert.equal(s.tier,r.to);
  assert.equal(division(s,C.USER),r.to);
  // Compare to AI clubs promoted from this very table, only when we also went up.
  // Read next year's actual destination, retaining the final year as unobserved.
  if(i&&up(rows[i-1])){
   const prev=rows[i-1];
   const others=audit[i-1].table.slice(0,prev.slots).filter(t=>t.id!==C.USER);
   for(const t of others)assert.equal(division(opening,t.id),r.tier);
   prev.aiPeers=others.length;
   prev.aiDropped=count(others,t=>division(s,t.id)>r.tier);
  }
  opening=s;
  rows.push({season:r.season,tier:r.tier,clubs:r.clubs,slots:r.promotionPlaces,rank:r.rank,points:r.points,
   played:r.played,to:r.to,margin,xi:round(own),gap:round(own-median),strengthRank:1+count(peers,x=>x>own),
   gapSecond:r.promotionPlaces?round(own-peers.at(-r.promotionPlaces)):null,
   deals:y.deals.length,arrivals:count(y.deals,d=>d.in),cups:y.actions['cup-kickoff']??0,debt:y.peakDebt});
 }
 return {country,seed,name,...summarize(rows),rows};
}

export const extend=r=>r.country==='ROU'||r.firstUp===null;

function simulate(dir,{country,seed,name},years,source){
 const file=join(dir,'audit.json');
 const done=existsSync(file)?JSON.parse(readFileSync(file)).length:0;
 if(done>=years)return;
 const resume=done?dir:source;
 execFileSync(process.execPath,[
  fileURLToPath(new URL('./audit-mgmt09.mjs',import.meta.url)),dir,String(seed),'listing',country,
  String(years),name,...(resume?[resume]:[])
 ],{stdio:['ignore',2,2]});
}

function format(runs){
 return '[\n'+runs.map(({rows,...meta})=>JSON.stringify(meta).slice(0,-1)+',"rows":[\n'+
  rows.map(row=>JSON.stringify(row)).join(',\n')+'\n]}').join(',\n')+'\n]';
}

if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2);
 const generate=args[0]==='--run';
 if(generate)args.shift();
 assert.equal(args.length,1,'expected [--run] <working directory>');
 const runs=[],followUp=[];
 for(const [country,names] of Object.entries(config.clubs)){
  assert.equal(names.length,config.seeds.length);
  for(const [i,name] of names.entries()){
   const seed=config.seeds[i],dir=join(args[0],'runs',country+seed);
   if(generate)simulate(dir,{country,seed,name},config.seasons);
   const main=readRun(dir,country,seed,name);
   runs.push(main);
  }
 }
 for(const main of runs.filter(extend)){
  const {country,seed,name}=main,dir=join(args[0],'runs',country+seed);
  const dest=join(args[0],'follow',country+seed);
  if(generate)simulate(dest,main,config.followSeasons,dir);
  const extra=readRun(dest,country,seed,name,config.followSeasons);
  // Compare the entire checkpoint, not just the league position.
  const last='save-'+config.seasons+'.json';
  assert.ok(readFileSync(join(dir,last)).equals(readFileSync(join(dest,last))));
  followUp.push(extra);
 }
 console.log('{"runs":'+format(runs)+',\n"followUp":'+format(followUp)+'}');
}
