// One delegated S11 career per process. Replay exposed league fixtures from
// the same XI/plan and RNG, with only the in-season credit removed from AI.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const [source,out,key]=process.argv.slice(2);
assert.ok(source&&out&&/^[A-Z]{3}(42|123)$/.test(key));
const slot=require.resolve('../js/r23-match.js'),M=require(slot);
const Q=require('../js/r24-squad.js');
let capture=null;
require.cache[slot].exports={...M,create(...args){
 if(capture&&args[9]?.venue==='league'&&args[9].managedId==='r23:club'&&args.slice(0,2).some(t=>t.id==='r23:club'))
  capture.push(structuredClone(args));
 return M.create(...args);
}};
const C=require('../js/r23-career.js');
require.cache[slot].exports=M;
const read=fs.readFileSync(path.join(source,key,'save-10.json'),'utf8');
const digest=text=>createHash('sha256').update(text).digest('hex');
let s=C.unpack(read);
assert.equal(s.country+s.seed,key);
const result={key,tier:s.tier,opening:digest(read),fixtures:0,changed:0,starters:0,
 replays:0,points:0,control:0,wins:0,controlWins:0,awards:0,improved:0};
const primary={GK:'save',DEF:'defend',MID:'pass',FWD:'finish'};
const points=(a,b)=>a>b?3:a===b?1:0;
const score=args=>M.score(M.advance(M.create(...structuredClone(args)),'full'));
for(let i=0;C.seasonNumber(s)===11;i++){
 assert.ok(i<200);
 const q=s.managementBasic;
 assert.ok(q.autoLineup&&q.autoTraining&&q.autoAcademy&&q.autoTransfers&&q.autoListing&&q.contractMode==='auto');
 const a=C.simulationStep(s).action||C.progression(s).action;
 if(['kickoff','cup-kickoff'].includes(a.type))assert.equal(a.assistantMode,'auto');
 capture=a.type==='kickoff'?[]:null;
 const next=C.commandCurrent(s,a);
 if(capture){
  assert.equal(capture.length,1);
  const [args]=capture,control=structuredClone(args);
  const me=args[0].id===s.clubId?0:1,ai=1-me;
  result.fixtures++;
  assert.deepEqual(score(args),M.score(next.match));
  let exposed=0;
  for(const p of control[ai].players){
   const old=s.squad.aiGrowth?.[p.id];
   if(old===undefined)continue;
   const attr=primary[p.role];
   assert.equal(p[attr],old+1);
   p[attr]=old;
   // Recompute derived mental attributes while retaining sharpness/load.
   const {technique,decisions,composure}=Q.trainingProfile(p);
   Object.assign(p.preparation,{technique,decisions,composure});
   if(control[ai+2].includes(p.id))result.starters++;
   exposed++;
  }
  if(exposed){
   result.changed++;
   // The first seed reproduces the match. The others measure sensitivity
   // of the same situation, not independent careers or league games.
   let seed=args[6];
   for(let j=0;j<16;j++){
    args[6]=control[6]=seed;
    const game=score(args),base=score(control);
    result.points+=points(game[me],game[ai]);
    result.control+=points(base[me],base[ai]);
    result.wins+=Number(game[me]>game[ai]);
    result.controlWins+=Number(base[me]>base[ai]);
    result.replays++;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0||1;
   }
  }
 }
 if(a.type==='season'){
  const base=structuredClone(s);
  for(const t of base.teams)if(t.id!==base.clubId)for(const p of t.players){
   const old=base.squad.aiGrowth?.[p.id];
   if(old===undefined)continue;
   const k=primary[p.role],ovr=M.quality(p);
   assert.equal(p[k],old+1);
   assert.ok(p.age<=27&&p.minutes>=(p.age<=23?900:1350));
   assert.ok(ovr<=(s.marketBasic.potential[p.id]??95));
   p[k]=old;result.awards++;result.improved+=ovr-M.quality(p);
  }
  assert.equal(result.awards,Object.keys(base.squad.aiGrowth??{}).length);
  delete base.squad.aiGrowth;
  assert.ok(!next.squad.aiGrowth);
  result.closing=digest(C.pack(next));
  assert.equal(result.closing,digest(C.pack(C.commandCurrent(base,a))));
 }
 s=next;
}
assert.ok(result.closing&&result.changed>0&&result.replays===result.changed*16);
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,key+'.json'),JSON.stringify(result));
console.log(key,result.changed,result.points,result.control);
