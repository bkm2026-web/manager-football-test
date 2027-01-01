// Same seed, same rules, alternative optional spending policies. Not a balance calibration.
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
const [country='AND',seedText='42',yearsText='3',policy='guarded']=process.argv.slice(2),seed=Number(seedText),years=Number(yearsText);
assert.ok(['guarded','aggressive'].includes(policy));
let s=C.create({country,seed,manager:'QA',name:'FC Audit finance',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
const go=(type,p={})=>{s=C.command(s,{type,...p});};go('advanced-enable');
for(let y=1;y<=years;y++){
 let approved=0,refused=0,notFeasible=0,spend=0,played=0,projectCount=0,min=s.finance.balance;
 function consider(action){let n;try{n=C.command(s,action);}catch(e){notFeasible++;return false;}
  const estimate=C.financeOutlook(n),reserve=C.finance(n).reserve;
  if(policy==='guarded'&&estimate.low<reserve){refused++;return false;}
  spend+=Math.max(0,s.finance.balance-n.finance.balance);s=n;approved++;min=Math.min(min,s.finance.balance);return true;
 }
 if(!C.clubBasic(s).sponsor)go('club-sponsor',{plan:'local'});
 const start=C.financeOutlook(s);
 for(const target of ['training','coach']){const p=C.clubBasic(s).investments.find(x=>x.target===target);if(p?.affordable&&!p.busy)consider({type:'club-invest',target});}
 // One expensive feasible acquisition per season, no injected cash or players.
 const offers=C.market(s).offers.filter(o=>o.clubId&&o.canBuy).sort((a,b)=>b.cost-a.cost);
 for(const o of offers){if(o.cost>C.finance(s).available)continue;const done=consider({type:'market-buy',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:o.negotiationFloor,wagePercent:90}});if(done||policy==='guarded')break;}
 const after=C.financeOutlook(s);
 while(s.phase!=='complete'){
  for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready)){go('club-complete',{project:p.id});projectCount++;}
  if(C.fixture(s)){go('start');while(['live','half'].includes(s.phase))go('advance',{mode:'period'});played++;}else go('bye');go('next');min=Math.min(min,s.finance.balance);
 }
 while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;go(phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});if(phase==='ready')played++;min=Math.min(min,s.finance.balance);}}
 const rank=C.table(s).findIndex(x=>x.id===C.USER)+1;go('season');C.validate(s);const raw=C.pack(s);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);
 assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));
 console.log(JSON.stringify({country,seed,policy,season:y,approved,refused,notFeasible,spend,projectCount,played,rank,start,after,min,closingCash:s.finance.balance,wageArrears:C.finance(s).wageArrears,operationsArrears:C.finance(s).operationsArrears}));
}
console.log(JSON.stringify({country,seed,policy,years,status:'PASS'}));
