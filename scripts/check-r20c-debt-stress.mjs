// Isolated synthetic stress probes for real settlement hooks, not full seasons.
import fs from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from './engine-harness.mjs';
import {instrumentDebt20C,debtSnapshot20C,debtResidual20C,createDebtObserver20C,debtTotals20C,addDebt20C} from './audit-debt-r20c.mjs';
const src=fs.readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'),ctx=createEngineContext(instrumentDebt20C(src));
vm.runInContext([debtSnapshot20C,debtResidual20C,createDebtObserver20C,debtTotals20C,addDebt20C].map(f=>f.toString()).join('\n')+'\nconst debt20C=createDebtObserver20C();',ctx);
const report=JSON.parse(vm.runInContext(`JSON.stringify((()=>{
 startSyntheticCareer({name:'FC QA',country:'Canada',difficulty:'accesibil',seed:42,takeover:false});
 state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';
 const team=state.foreign.find(t=>t.cc==='AND'&&t.div===1);if(!team)throw Error('Missing fixture club');
 const outcomes=[];
 for(const fixture of ['distressed','cash-rich-repayment']){
  const t=JSON.parse(JSON.stringify(team)),rev=q1Recurring(t);t.money=fixture==='distressed'?0:Math.ceil(rev*20);t.debt=Math.ceil(rev*6);t.c1Credit={principal:Math.ceil(rev),annual:Math.ceil(rev*.2),arrears:Math.ceil(rev*.1),paid:0,issued:Math.ceil(rev),season:0};t.recovery27={principal:Math.ceil(rev*4),interestDue:Math.ceil(rev*.2),active:true};
  for(const p of t.sq)p.wage=fixture==='distressed'?Math.ceil(rev/52/t.sq.length*2):Math.ceil(rev/52/t.sq.length*.1);
  const S={season:state.season,teams:[t],foreign:[],club:{budget:0,debt:0}};debt20C.reset();debt20C.open(S);settleAI(t,7,10,0,false);const audit=debt20C.close(S),r=audit.affected[0];if(!r||Math.abs(r.residual)>.005||audit.totals.unreconciled)throw Error('Debt fixture failed');
  if(fixture==='distressed'&&!(r.flows.shortfall>0&&r.flows.writeoff>0&&r.flows.convertedToRecovery>0&&r.seasonClosing.arrears>0))throw Error('Missing distress flows');
  if(fixture==='cash-rich-repayment'&&!(r.flows.stadiumPaid>0&&r.flows.recoveryPrincipalPaid>0&&r.flows.recoveryInterestPaid>0))throw Error('Missing repayment flows');
  outcomes.push({fixture,record:r,penalty:t.pointsPenalty178||0});
 }
 return outcomes;
})())`,ctx,{timeout:30000}));
console.log(JSON.stringify(report,null,2));
