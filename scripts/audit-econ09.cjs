'use strict';
// Synthetic only. Run the same intake with academy delegation and a manual control.
const assert=require('node:assert/strict');
const C=require('../js/r23-career.js'),L=require('../js/r24-local-session.js');
const seed=Number(process.argv[2]||73);
const first=C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
function season(state,invest=false){
 let s=state,text=C.pack(s);
 const session=L.forCurrentSlot({getItem:()=>text,setItem:(k,v)=>{text=v}},1),batch={};
 const go=a=>{s=session.apply(text,a,batch).state;};
 for(let i=0;i<300;i++){
  if(invest&&s.phase==='ready'&&!s.world?.current&&s.clubBasic.levels.academy<5){
   const work=C.clubBasic(s).advanced.projects.find(p=>p.target==='academy');
   if(work?.ready)go({type:'club-complete',project:work.id});
   const x=C.clubBasic(s).investments.find(v=>v.target==='academy');
   if(!x.busy&&x.cost!==null&&s.finance.balance>=x.cost+3*(C.finance(s).periodExpense+x.extraUpkeep))go({type:'club-invest',target:'academy'});
  }
  const action=C.simulationStep(s).action||C.progression(s).action;
  if(action.type==='season')return C.unpack(C.pack(C.commandCurrent(s,action)));
  go(action);
 }
 throw Error('season did not end');
}
let source=C.commandCurrent(first,{type:'management-delegate',task:'contracts',mode:'auto'});
for(let i=0;i<15;i++){
 if(source.clubBasic.levels.academy===5&&source.academy.players.every(v=>v.player.age===19)&&!source.world?.current)break;
 source=season(source,true);
}
assert.equal(source.clubBasic.levels.academy,5);assert.ok(source.academy.players.every(v=>v.player.age===19));
const raw=C.pack(source);
let cohort;
for(const level of [1,3,5]){
 let s=C.unpack(raw);
 while(s.clubBasic.levels.academy>level)s=C.commandCurrent(s,{type:'club-downsize',target:'academy'});
 s=season(s);
 const intake=C.academy(s).players,ids=intake.map(v=>v.player.id);
 assert.equal(intake.length,18);assert.ok(intake.every(v=>v.intakeLevel===level&&v.player.age===17));
 cohort??=ids;assert.deepEqual(ids,cohort);
 const year=C.seasonNumber(s),plan=C.academyPlan(s);
 assert.equal(!!s.managementBasic.autoLineup,false);
 function run(auto){
  let x=s;
  if(auto)x=C.commandCurrent(x,{type:'management-delegate',task:'academy',enabled:true});
  else if(plan.candidate)x=C.commandCurrent(x,{type:'academy-promote',id:plan.candidate.id});
  x=C.commandCurrent(x,{type:'management-delegate',task:'lineup',enabled:true});
  const after=season(x),h=after.journey.history.find(row=>row.season===year);
  const graduates=after.academy.promotions.filter(row=>row.season===year);
  assert.ok(graduates.length<=1);
  if(plan.candidate)assert.equal(graduates[0]?.id,plan.candidate.id);
  return {rank:h.rank,minutes:graduates.map(v=>h.players.find(p=>p.id===v.id)?.minutes??0)};
 }
 console.log(JSON.stringify({seed,year,level,opening:plan.reason,auto:run(true),control:run(false)}));
}
