'use strict';
// node scripts/audit-econ07.cjs 42 4 [engine directory] [weekly]
// Observe settlement dates in a fresh process. Only synthetic careers are used.
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.resolve(process.argv[4]||path.join(__dirname,'../js'));
const load=name=>require(path.join(root,name+'.js'));
const B=load('r24-calendar'),fixtures=new Map();
const weekly=process.argv[5]==='weekly';
const seed=Number(process.argv[2]||42),years=Number(process.argv[3]||4);
assert.ok(Number.isInteger(years)&&years>0);
const cal=require.cache[require.resolve(path.join(root,'r24-calendar.js'))];
cal.exports={...B,settle(s,m,day,competition){
 const side=['home','away'].find(k=>m[k].id===s.clubId);
 if(side){
  const key=[day,competition,m.home.id,m.away.id].join('/'),xi=m.origin.sides[side].xi;
  const injuries=m.events.filter(e=>e.side===side&&e.type==='injury').map(e=>({days:e.days,starter:xi.includes(e.player)}));
  const row={day,competition,injuries};
  if(fixtures.has(key))assert.deepEqual(row,fixtures.get(key));
  fixtures.set(key,row);
 }
 return B.settle(s,m,day,competition);
}};
const C=load('r23-career'),L=load('r24-local-session');
let s=C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed,globalCapitalVersion:1,globalEconomyVersion:1,...(weekly?{}:{inauguralWorldVersion:1,nationalBlockVersion:5})});
s=C.commandCurrent(s,{type:'management-delegate',task:'contracts',mode:'auto'});
for(let year=1;year<=years;year++){
 const batch={};let text=C.pack(s);
 const session=L.forCurrentSlot({getItem:()=>text,setItem:(k,v)=>{text=v}},1);
 for(let i=0;i<300;i++){
  const action=C.simulationStep(s).action||C.progression(s).action;
  if(action.type==='season')break;
  s=session.apply(text,action,batch).state;
 }
 assert.equal(C.progression(s).action.type,'season');
 const rows=[...fixtures.values()].sort((a,b)=>a.day-b.day);
 assert.equal(rows.filter(f=>f.competition==='league').length,s.results.filter(rs=>rs.some(f=>f.home===s.clubId||f.away===s.clubId)).length);
 // Keep fixture dates, staff and injuries fixed. Count absence per injury, not appearances.
 const tally=(medical,legacy=false)=>{
  const clubBasic={...s.clubBasic,levels:{...s.clubBasic.levels,medical,physio:0}};
  const sample={...s,clubBasic};
  let injuries=0,missed=0,starterMissed=0;
  for(const match of rows)for(const e of match.injuries){
   injuries++;
   const days=legacy?e.days-(medical-1):B.injuryDuration(sample,s.clubId,e.days,match.day);
   const count=rows.filter(m=>m.day>match.day&&m.day<match.day+days).length;
   missed+=count;
   if(e.starter)starterMissed+=count;
  }
  return {injuries,missed,starterMissed};
 };
 console.log(JSON.stringify({seed,year,weekly,matches:rows.length,basic:tally(1),medium:tally(3),previousAdvanced:tally(5,true),advanced:tally(5)}));
 fixtures.clear();
 s=C.unpack(C.pack(C.commandCurrent(s,{type:'season'})));
}
