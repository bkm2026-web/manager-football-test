'use strict';
// Reproducible, generated clubs only. Compare six completed seasons with or
// without accepting the first feasible graduate sale at each new season.
const assert=require('node:assert/strict');
const C=require('../js/r23-career'),L=require('../js/r24-local-session'),T=require('../js/r24-market');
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
const seed=Number(process.argv[2]);
let s=C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
for(const task of ['lineup','training','contracts','academy'])s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});

const strategy=process.argv[3]||'retain';
assert.ok(['retain','sell'].includes(strategy));
function inspect(s){
 const year=C.seasonNumber(s),players=C.user(s).players;
 const graduates=s.academy.promotions.filter(v=>v.season<year);
 const report=C.academyReport(s);
 const rows=graduates.map(v=>{
  const id=v.id,p=players.find(p=>p.id===id),g=report.graduates[id];
  return {season:v.season,initial:T.value(v.player,s),current:p?T.value(p,s):null,
   renewals:s.marketAdvanced.renewals.filter(r=>r.id===id).length,expires:p?s.squad.players[id].expires:null,
   minutes:g.progress?.archived,sale:g.sale?.amount};
 });
 const {works,upkeep,receipts}=report;
 console.log(JSON.stringify({seed,strategy,year,works,upkeep,receipts,rank:s.journey.history.at(-1).rank,rows}));
}
function acceptSale(s){
 const offers=C.market(s);
 if(!offers.open)return s;
 const o=offers.sales.find(o=>o.canReduce&&s.academy.promotions.some(v=>v.id===o.player.id)&&!s.marketBasic.deals.some(d=>d.kind==='sale'&&d.out?.id===o.player.id));
 if(!o)return s;
 const next=C.commandCurrent(s,{type:'market-accept',proposal:{type:'market-sell',mode:'reduce',id:null,out:o.player.id,clubId:o.clubId,quote:o.quote,negotiation:{version:1,feePercent:100,wagePercent:null}}});
 const fee=next.marketBasic.deals.at(-1).amount;
 assert.equal(next.finance.balance-s.finance.balance,fee);
 assert.equal(C.academyReport(next).receipts-C.academyReport(s).receipts,fee);
 return next;
}
for(let i=1;i<=6;i++){
 s=season(s,true);
 if(strategy==='sell')s=acceptSale(s);
 assert.equal(C.pack(C.unpack(C.pack(s))),C.pack(s));
 inspect(s);
}
