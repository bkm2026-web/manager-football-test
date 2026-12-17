'use strict';
// Run with node scripts/audit-econ04.cjs ROU 42 6 ./js expand. No writes to career slots.
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(process.argv[5]||path.join(__dirname,'../js'));
const C=require(path.join(root,'r23-career.js')),L=require(path.join(root,'r24-local-session.js'));
const expand=process.argv[6]==='expand';
const country=process.argv[2]||'ROU',seed=Number(process.argv[3]||42),years=Number(process.argv[4]||6);
let s=C.createCurrent({country,manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
s=C.commandCurrent(s,{type:'management-delegate',task:'contracts',mode:'auto'});
for(let year=1;year<=years;year++){
 const start=s.finance.balance,first=s.finance.entries.length,tier=s.tier,batch={};
 let text=C.pack(s);
 const session=L.forCurrentSlot({getItem:()=>text,setItem:(k,v)=>{text=v}},1);
 for(let i=0;i<300;i++){
  if(expand&&s.phase==='ready'&&!s.world?.current&&s.clubBasic.levels.stadium===1){
   const v=C.clubBasic(s),p=v.advanced.projects.find(p=>p.target==='stadium');
   if(p?.ready)s=session.apply(text,{type:'club-complete',project:p.id},batch).state;
   else if(!p&&v.investments.find(x=>x.target==='stadium').affordable)s=session.apply(text,{type:'club-invest',target:'stadium'},batch).state;
  }
  const a=C.simulationStep(s).action||C.progression(s).action;
  if(a.type==='season')break;
  s=session.apply(text,a,batch).state;
 }
 assert.equal(C.progression(s).action.type,'season');
 const v=C.clubBasic(s),rank=C.table(s).findIndex(r=>r.id===C.USER)+1;
 s=C.commandCurrent(s,{type:'season'});
 assert.equal(C.seasonNumber(s),year+1);
 const raw=C.pack(s);s=C.unpack(raw);assert.equal(C.pack(s),raw);
 const ledger={};for(const e of s.finance.entries.slice(first))ledger[e.kind]=(ledger[e.kind]||0)+e.amount;
 assert.equal(s.finance.balance-start,Object.values(ledger).reduce((a,b)=>a+b,0));
 const f=C.finance(s);
 console.log(JSON.stringify({country,seed,expand,year,tier,rank,next:s.tier,fans:v.supporters,capacity:v.capacity,start,end:s.finance.balance,debt:f.wageArrears+f.operationsArrears,ledger}));
}
