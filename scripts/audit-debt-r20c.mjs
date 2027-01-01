// R20-C QA-only instrumentation. Never write these hooks into the shipped engine.
// Amounts are EUR; stadium principal and arrears are subsets of bank debt.
export function instrumentDebt20C(source){
 const edits=[
  ['aiInit(t);lw13BrandStart(t);const e=countryEcon(t),row=', 'aiInit(t);debt20C.begin(t);lw13BrandStart(t);const e=countryEcon(t),row='],
  ['t.revenue=revenue;t.payroll=pay;t.operating=net-tax;', 'debt20C.operating(t,{domestic,euro,parachute,revenue,pay,ops,interest:c1AIInterest(t,revenue),agent:t.agentPaid25||0,tax,operating:net-tax});t.revenue=revenue;t.payroll=pay;t.operating=net-tax;'],
  ['if(t.money<0){t.debt=(t.debt||0)-t.money;', 'if(t.money<0){debt20C.flow(t,"shortfall",-t.money);t.debt=(t.debt||0)-t.money;'],
  ['const due=c1AIService(t),paid=Math.min(due,t.money);t.money-=paid;', 'const due=c1AIService(t),paid=Math.min(due,t.money);debt20C.service(t,due,paid);t.money-=paid;'],
  ['const p=recoveryPayment27(r,t.money,reserve);r.interestDue-=p.interest;', 'const p=recoveryPayment27(r,t.money,reserve);debt20C.recovery(t,distressed,r.interestDue,p);r.interestDue-=p.interest;'],
  ['const productive=Math.max(0,paid-other);t.debt-=paid;', 'const productive=Math.max(0,paid-other);debt20C.flow(t,"extraRepayment",paid);t.debt-=paid;'],
  ['const contract=t.recovery27,amount=debt-2*revenue;', 'const contract=t.recovery27,amount=debt-2*revenue;debt20C.flow(t,"writeoff",amount);'],
  ['if(loan){t.debt=(t.debt||0)+loan;t.c1Credit=', 'if(loan){debt20C.flow(t,"newStadiumCredit",loan);t.debt=(t.debt||0)+loan;t.c1Credit='],
  ['if(!masterFullActive21())reinvestAI292(t,revenue,reserve,pay,ops);\n}', 'if(!masterFullActive21())reinvestAI292(t,revenue,reserve,pay,ops);\n debt20C.end(t);\n}']
 ];
 for(const [from,to] of edits){if(source.split(from).length!==2)throw Error('R20-C unsupported hook: '+from);source=source.replace(from,to);}
 return source;
}
// Pure observation: no calls to ensureRecovery27, no RNG, no mutation of club data.
export function debtSnapshot20C(t){
 const val=(v,name)=>{v=v??0;if(!Number.isFinite(v)||v<0)throw Error('Invalid debt field '+name);return v;};
 const bank=val(t.debt,'bank'),stadium=val(t.c1Credit?.principal,'stadium'),arrears=val(t.c1Credit?.arrears,'arrears'),annual=val(t.c1Credit?.annual,'annual'),recovery=val(t.recovery27?.principal,'recovery'),interest=val(t.recovery27?.interestDue,'interest');
 if(stadium>bank+.005||arrears>stadium+.005)throw Error('Stadium principal/arrears outside debt '+t.id);
 const total=bank+recovery+interest;
 if(!Number.isFinite(total)||!Number.isFinite(t.money))throw Error('Nonfinite debt/cash '+t.id);
 return {bank,stadium,other:bank-stadium,arrears,annual,recovery,interest,total,cash:t.money};
}
export function debtResidual20C(r){const f=r.flows;return r.closing.total-r.opening.total-(f.shortfall+f.newStadiumCredit+f.recoveryInterest-f.stadiumPaid-f.extraRepayment-f.recoveryPrincipalPaid-f.recoveryInterestPaid-f.writeoff);}
export function createDebtObserver20C(){
 let records=new Map(),opening=new Map(),reviews=[],active=false;
 const clubs=S=>[...S.teams,...S.foreign].filter(t=>t.id!==0);
 const key=t=>t.cc+'|'+t.div;
 const fresh=()=>({shortfall:0,newStadiumCredit:0,recoveryInterest:0,stadiumDue:0,stadiumPaid:0,extraRepayment:0,recoveryPrincipalPaid:0,recoveryInterestPaid:0,convertedToRecovery:0,writeoff:0});
 const find=t=>{const r=records.get(t.id);if(!r||r.closing)throw Error('Unmatched debt event '+t.id);return r;};
 const check=(v,msg)=>{if(!v)throw Error(msg);};
 return {
  reset(){records=new Map();opening=new Map();reviews=[];active=false;},
  open(S){for(const t of clubs(S)){check(!opening.has(t.id),'Duplicate opening club');opening.set(t.id,debtSnapshot20C(t));}active=true;},
  begin(t){if(!active)return;check(!records.has(t.id),'Duplicate settlement '+t.id);records.set(t.id,{id:t.id,key:key(t),name:t.name,opening:debtSnapshot20C(t),flows:fresh()});},
  operating(t,op){if(active)find(t).op=op;},
  flow(t,k,n){if(!active)return;check(Number.isFinite(n)&&n>=0,'Invalid debt flow '+k);const f=find(t).flows;check(Object.hasOwn(f,k),'Unknown flow '+k);f[k]+=n;},
  service(t,due,paid){this.flow(t,'stadiumDue',due);this.flow(t,'stadiumPaid',paid);},
  recovery(t,converted,interestBeforePayment,p){if(!active)return;this.flow(t,'convertedToRecovery',converted);this.flow(t,'recoveryInterest',interestBeforePayment-find(t).opening.interest);this.flow(t,'recoveryPrincipalPaid',p.principal);this.flow(t,'recoveryInterestPaid',p.interest);},
  end(t){if(!active)return;const r=find(t);r.closing=debtSnapshot20C(t);check(r.op&&Object.values(r.op).every(Number.isFinite),'Missing operating flows');r.residual=debtResidual20C(r);},
  review(t,before,after){check(Math.abs(before.total-after.total)<.005,'Q2 changed total debt '+t.id);if(before.arrears||before.annual!==after.annual)reviews.push({id:t.id,key:key(t),before,after});},
  close(S){
   active=false;const all=clubs(S),groups={},totals=debtTotals20C(),affected=[];
   check(all.length===opening.size&&records.size===all.length,'Missing AI settlement coverage '+records.size+'/'+all.length);
   for(const t of all){const r=records.get(t.id),start=opening.get(t.id),end=debtSnapshot20C(t);check(r?.closing&&start,'Missing opening/closing club '+t.id);r.seasonOpening=start;r.seasonClosing=end;r.outsideDelta=(r.opening.total-start.total)+(end.total-r.closing.total);r.endKey=key(t);
    for(const g of [totals,groups[r.endKey]??=debtTotals20C()])addDebt20C(g,r);
    if(start.total>0||end.total>0||r.opening.total>0||r.closing.total>0||r.op.operating<0||Object.values(r.flows).some(v=>v>0)||Math.abs(r.residual)>.005||Math.abs(r.outsideDelta)>.005)affected.push(r);
   }
   const user=debtSnapshot20C({...S.club,money:S.club.budget});return {schema:1,scope:'AI settlements; user closing liability only',season:S.season,totals,groups,affected,transitionReviews:reviews,userDebt:user.total};
  }
 };
}
export function debtTotals20C(){return {clubs:0,indebted:0,stadiumClubs:0,otherBankClubs:0,recoveryClubs:0,arrearsClubs:0,negativeOperating:0,negativeRecurringProxy:0,indebtedNegativeOperating:0,indebtedRecurringNegative:0,debtOverRevenue:0,shortfallClubs:0,newCreditClubs:0,writeoffClubs:0,repaymentClubs:0,openingDebt:0,closingDebt:0,stadiumDebt:0,otherBankDebt:0,recoveryPrincipal:0,recoveryInterestDue:0,arrears:0,revenue:0,domestic:0,euro:0,parachute:0,bookedOperating:0,domesticMarginProxy:0,interestExpense:0,shortfall:0,newStadiumCredit:0,recoveryInterest:0,stadiumDue:0,stadiumPaid:0,extraRepayment:0,recoveryPrincipalPaid:0,recoveryInterestPaid:0,convertedToRecovery:0,writeoff:0,unreconciled:0,outsideSettlementClubs:0,residualAbs:0,outsideAbs:0};}
export function addDebt20C(g,r){
 const s=r.seasonOpening,e=r.seasonClosing,o=r.op,f=r.flows,proxy=o.domestic-o.pay-o.ops; // before tax/agent fees; includes booked interest; not an audited recurring forecast
 g.clubs++;g.indebted+=+(e.total>0);g.stadiumClubs+=+(e.stadium>0);g.otherBankClubs+=+(e.other>0);g.recoveryClubs+=+(e.recovery+e.interest>0);g.arrearsClubs+=+(e.arrears>0);g.negativeOperating+=+(o.operating<0);g.negativeRecurringProxy+=+(proxy<0);g.indebtedNegativeOperating+=+(e.total>0&&o.operating<0);g.indebtedRecurringNegative+=+(e.total>0&&proxy<0);g.debtOverRevenue+=+(e.total>o.revenue);g.shortfallClubs+=+(f.shortfall>0);g.newCreditClubs+=+(f.newStadiumCredit>0);g.writeoffClubs+=+(f.writeoff>0);g.repaymentClubs+=+(f.stadiumPaid+f.extraRepayment+f.recoveryPrincipalPaid+f.recoveryInterestPaid>0);
 for(const [k,v] of Object.entries({openingDebt:s.total,closingDebt:e.total,stadiumDebt:e.stadium,otherBankDebt:e.other,recoveryPrincipal:e.recovery,recoveryInterestDue:e.interest,arrears:e.arrears,revenue:o.revenue,domestic:o.domestic,euro:o.euro,parachute:o.parachute,bookedOperating:o.operating,domesticMarginProxy:proxy,interestExpense:o.interest,...f}))g[k]+=v;
 g.unreconciled+=+(Math.abs(r.residual)>.005);g.outsideSettlementClubs+=+(Math.abs(r.outsideDelta)>.005);g.residualAbs+=Math.abs(r.residual);g.outsideAbs+=Math.abs(r.outsideDelta);
}
