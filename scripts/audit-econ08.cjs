'use strict';
// Synthetic careers only. Complete Advanced, then replay the same full intake
// with three different facilities. Prior investment is sunk in all branches.
const assert=require('node:assert/strict');
const C=require('../js/r23-career.js'),L=require('../js/r24-local-session.js');
const seed=Number(process.argv[2]||73);
const first=C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const sum=(list,f)=>list.reduce((n,x)=>n+f(x),0);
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
 const year=C.seasonNumber(s),promoted=[];
 const before=C.academyReport(s);
 for(let i=0;i<3;i++){
  const best=C.academy(s).players.filter(v=>v.canPromote).sort((a,b)=>b.ovr-a.ovr||b.potential-a.potential)[0];
  if(!best)break;
  promoted.push(best);
  s=C.commandCurrent(s,{type:'academy-promote',id:best.player.id});
 }
 assert.equal(promoted.length,3);
 s=C.commandCurrent(s,{type:'management-delegate',task:'lineup',enabled:true});
 s=season(s);
 const hist=s.journey.history.find(h=>h.season===year),minutes=promoted.map(v=>hist.players.find(p=>p.id===v.player.id)?.minutes??0);
 let revenue=0,sold=0;
 for(const v of promoted){
  const market=C.market(s),o=market.sales.find(o=>o.player.id===v.player.id);
  if(!market.open||!o?.canReduce)continue;
  const before=s.finance.balance;
  s=C.commandCurrent(s,{type:'market-accept',proposal:{type:'market-sell',mode:'reduce',id:null,out:o.player.id,clubId:o.clubId,quote:o.quote,negotiation:{version:1,feePercent:100,wagePercent:null}}});
  const amount=s.marketBasic.deals.at(-1).amount;
  assert.equal(s.finance.balance-before,amount);
  revenue+=amount;sold++;
 }
 assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
 const report=C.academyReport(s);
 assert.equal(report.receipts-before.receipts,revenue);
 assert.equal(report.sold-before.sold,sold);
 assert.equal(report.inSquad,3-sold);
 console.log(JSON.stringify({seed,year,level,quality:sum(intake,v=>v.ovr),potential:sum(intake,v=>v.potential),top:promoted.map(v=>v.ovr),wages:sum(promoted,v=>v.wage),minutes,sold,revenue}));
}
