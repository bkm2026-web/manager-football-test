// Run in a separate Node process. Observe the actual XIs supplied by
// setupMatch without changing a match, the RNG or the saved career.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const file=require.resolve('../js/r23-match.js'),M=require(file);
const Q=require('../js/r24-squad.js');
const [base,out,key]=process.argv.slice(2);
assert.ok(base&&out&&/^[A-Z]{3}(42|123)$/.test(key));
let observed=null;
const original=require.cache[file].exports;
require.cache[file].exports={...M,create(...args){
 const engine=args[9];
 if(observed&&engine?.venue==='league'&&engine.managedId==='r23:club'){
  const [h,a]=args;
  const k=h.id+'|'+a.id;
  assert.ok(!observed.has(k),k);
  observed.set(k,structuredClone(args));
 }
 return M.create(...args);
}};
const C=require('../js/r23-career.js');
require.cache[file].exports=original;
const read=y=>fs.readFileSync(path.join(base,key,'save-'+y+'.json'),'utf8');
const digest=text=>createHash('sha256').update(text).digest('hex');
const dir=path.join(out,key);
fs.mkdirSync(dir,{recursive:true});
const sum=xs=>xs.reduce((a,b)=>a+b,0);
function delegated(s){
 const q=s.managementBasic;
 assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoTransfers&&q.autoListing&&q.contractMode==='auto');
}
function score(args,mode){
 const input=structuredClone(args);
 const i=input[0].id==='r23:club'?0:1;
 if(mode)for(const p of input[i].players){
  if(mode&1)delete p.conditionFactor;
  if(mode&2){
   const {technique,decisions,composure,sharpness,load}=Q.trainingProfile(p);
   p.preparation={technique,decisions,composure,sharpness,load};
  }
 }
 return M.score(M.advance(M.create(...input),'full'));
}
function observe(s,next,fixtures){
 const games=next.results.at(-1);
 assert.equal(games.length,fixtures.size);
 return games.map(f=>{
  const args=fixtures.get(f.home+'|'+f.away);
  assert.ok(args);
  const match={score:[f.h,f.a],sides:[]};
  if([f.home,f.away].includes(s.clubId)){
   assert.equal(args[9].assistantMode,'auto');
   assert.deepEqual(score(args,0),match.score);
   match.paired=[1,2,3].map(mode=>score(args,mode));
  }
  for(const i of [0,1]){
   const t=args[i],xi=args[i+2],final=next.teams.find(v=>v.id===t.id);
   assert.equal(new Set(xi).size,11);
   const blocked=args[7][i?'away':'home'].blocked;
   const players=t.players.map(p=>{
    const q=final.players.find(v=>v.id===p.id);
    const minutes=q.minutes-p.minutes;
    assert.ok(minutes>=0&&minutes<=90);
    return {id:p.id,role:p.role,ovr:M.quality(p),age:p.age,minutes,start:xi.includes(p.id),
     blocked:blocked.includes(p.id),energy:p.energy,condition:p.conditionFactor??1,sharpness:p.preparation.sharpness};
   });
   assert.equal(players.filter(p=>p.start).length,11);
   assert.equal(sum(players.map(p=>p.minutes)),f.minutes[i]);
   match.sides.push({id:t.id,formation:M.shapeOf(args[i+4]),players});
  }
  return match;
 });
}
let raw=read(10);
let s=C.unpack(raw);
assert.equal(s.country+String(s.seed),key);
for(let y=11;y<=15;y++){
 const data={key,year:y,tier:s.tier,manager:s.clubId,opening:digest(raw),rounds:[],
  levels:s.clubBasic.levels,academies:s.worldEvolution.aiAcademies,
  homegrown:s.academyEvolution.graduates.map(g=>[g.id,g.club]),
  managerYouth:s.academy.promotions.map(g=>g.id)};
 let n=0;
 while(C.seasonNumber(s)===y){
  assert.ok(++n<=200);
  delegated(s);
  const step=C.simulationStep(s);
  assert.ok(step.action||step.stop==='season');
  const a=step.action||C.progression(s).action;
  if(a.type==='kickoff'||a.type==='cup-kickoff')assert.equal(a.assistantMode,'auto');
  if(a.type==='season'){
   data.result=C.summary(s);data.table=C.table(s);
   data.trades=s.rosterBasic.aiDeals.filter(d=>d.season===y);
   data.deals=s.marketBasic.deals.filter(d=>d.season===y);
   data.managerYouth=s.academy.promotions.map(g=>g.id);
   data.endLevels=s.clubBasic.levels;data.endAcademies=s.worldEvolution.aiAcademies;
   assert.equal(data.rounds.length,s.schedule.length);
  }
  observed=['kickoff','bye'].includes(a.type)?new Map():null;
  const next=C.commandCurrent(s,a);
  if(observed)data.rounds.push(observe(s,next,observed));
  observed=null;
  s=next;
 }
 delegated(s);
 raw=C.pack(s);
 assert.equal(digest(raw),digest(read(y)),key+' S'+y+' divergent replay');
 data.closing=digest(raw);
 fs.writeFileSync(path.join(dir,y+'.json'),JSON.stringify(data));
 console.log(key,y,data.result.tier,data.result.rank,data.rounds.length);
 s=C.unpack(raw);
}
