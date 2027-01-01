'use strict';
// Run separately per target with the same seed. No changes to player saves.
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(process.argv[5]||path.join(__dirname,'../js'));
const load=name=>require(path.join(root,name+'.js'));
const C=load('r23-career'),L=load('r24-local-session'),M=load('r23-match');
const target=process.argv[2]||'academy',seed=Number(process.argv[3]||42),years=Number(process.argv[4]||3);
assert.ok(['none','training','medical','academy'].includes(target));
const sum=(list,fn)=>list.reduce((n,x)=>n+fn(x),0);
let s=C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
s=C.commandCurrent(s,{type:'management-delegate',task:'contracts',mode:'auto'});
for(let year=1;year<=years;year++){
 const start=s.finance.balance,first=s.finance.entries.length,batch={},orders=[],completed=[];
 let text=C.pack(s),low=start;
 const session=L.forCurrentSlot({getItem:()=>text,setItem:(k,v)=>{text=v}},1);
 const go=a=>{s=session.apply(text,a,batch).state;low=Math.min(low,s.finance.balance);};
 for(let i=0;i<300;i++){
  if(target!=='none'&&s.phase==='ready'&&!s.world?.current&&s.clubBasic.levels[target]<5){
   const work=C.clubBasic(s).advanced.projects.find(p=>p.target===target);
   if(work?.ready){go({type:'club-complete',project:work.id});completed.push(C.calendarClock(s).day);}
   const x=C.clubBasic(s).investments.find(v=>v.target===target);
   if(!x.busy&&x.cost!==null&&s.finance.balance>=x.cost+3*(C.finance(s).periodExpense+x.extraUpkeep)){
    go({type:'club-invest',target});orders.push([C.calendarClock(s).day,x.cost,x.days]);
   }
  }
  const action=C.simulationStep(s).action||C.progression(s).action;
  if(action.type==='season')break;
  go(action);
 }
 assert.equal(C.progression(s).action.type,'season');
 const gains=sum(C.user(s).players,p=>s.squad.players[p.id].gains),youth=sum(s.academy.players,v=>v.youth.gains);
 const rank=C.table(s).findIndex(r=>r.id===C.USER)+1;
 s=C.commandCurrent(s,{type:'season'});
 const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);
 assert.equal(s.finance.balance-start,sum(s.finance.entries.slice(first),e=>e.amount));
 const f=C.finance(s),intake=s.academy.players.filter(v=>v.joinedSeason===year+1);
 console.log(JSON.stringify({seed,target,year,orders,completed,level:s.clubBasic.levels[target],low,end:f.balance,debt:f.wageArrears+f.operationsArrears,rank,gains,youth,intake:intake.length,quality:sum(intake,v=>M.quality(v.player)),potential:sum(intake,v=>v.potential)}));
}
