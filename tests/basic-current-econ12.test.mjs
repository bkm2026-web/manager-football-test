import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import H from '../js/r24-club.js';

function make(version=5){
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
  globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
 return C.commandCurrent(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
}
const localBid=(s,id,club)=>C.market(s).sales.find(o=>o.player.id===id)?.competitors.find(b=>b.clubId===club);
const player='r23:club:p10',club='ROU:4:5';
const sell=b=>({type:'market-accept',proposal:{type:'market-sell',mode:'reduce',out:player,id:null,
 clubId:b.clubId,quote:b.quote,negotiation:{version:1,feePercent:b.bidPercent,wagePercent:null}}});

test('ECON-12 domestic projection reconciles every account and does not change saves or cash',()=>{
 const s=make(),raw=C.pack(s),budgets=T.aiBudgets(s);
 for(const d of s.journey.divisions)for(const id of d.ids){
  if(id===s.clubId)continue;
  const q=T.accountView(s,id),baseline=H.commercialBaseline(s,d.tier);
  assert.equal(q.annualNet,12*(q.income+baseline.sponsor-q.expenses)+(d.ids.length-1)*baseline.gate);
  assert.equal(q.marketBudget,budgets[id]);
  assert.ok(q.reserve>=2*q.expenses);
  assert.equal(q.marketBudget,Math.max(0,q.balance-q.reserve));
 }
 assert.equal(C.pack(s),raw);
 assert.deepEqual(T.aiBudgets(C.unpack(raw)),budgets);
 assert.equal(T.accountView(s,'ESP:1:1'),null);
});
test('ECON-12 operating and payroll debt each pause new bids even with high cash',()=>{
 const s=make(),b=localBid(s,player,club);assert.ok(b);
 for(const k of ['arrears','operatingArrears']){
  // Read-only planning scenarios do not enter the persistent ledger.
  const x=structuredClone(s);
  x.marketBasic.aiFunds[club].balance=1e6;
  x.marketBasic.aiAccounts[k][club]=1;
  assert.equal(T.aiBudgets(x)[club],0);
  assert.equal(localBid(x,player,club),undefined);
  assert.ok(!C.market(x).outboundOffers.some(o=>o.clubId===club));
 }
});
test('ECON-12 protects the annual operating gap, without treating cash receipts as new income',()=>{
 const s=make(),x=s.marketBasic;
 s.worldEvolution.aiAcademies[club]=5;
 for(const c of Object.values(x.aiAccounts.contracts))if(c.clubId===club)c.wage=48;
 const q=T.accountView(s,club);
 assert.ok(q.annualNet<0);
 assert.equal(q.reserve,Math.max(2*q.expenses+3*Math.max(0,48-q.net),q.expenses-q.annualNet));
 assert.ok(q.reserve>2*q.expenses+3*Math.max(0,48-q.net));
 x.aiFunds[club].balance=q.reserve;
 assert.equal(T.aiBudgets(s)[club],0);
 x.aiFunds[club].balance+=4000;
 assert.equal(T.aiBudgets(s)[club],4000);
 assert.equal(T.accountView(s,club).annualNet,q.annualNet);
});
test('ECON-12 quoted domestic price funds the incremental salary, then settles once',()=>{
 const s=make(),b=localBid(s,player,club),q=T.accountView(s,club);
 const sold=C.commandCurrent(s,sell(b)),after=T.accountView(sold,club);
 const diff=after.payroll-q.payroll;
 assert.ok(diff>0);
 assert.equal(after.balance,q.balance-b.price);
 assert.equal(after.annualNet,q.annualNet-12*diff);
 assert.deepEqual(T.accountView(C.unpack(C.pack(sold)),club),after);
 const x=structuredClone(s);
 // Isolate the affordability boundary from ranking among competing domestic bids.
 for(const [id,f] of Object.entries(x.marketBasic.aiFunds))if(id!==club)f.balance=0;
 x.marketBasic.aiFunds[club].balance=q.reserve+b.basePrice+12*diff-1;
 assert.equal(localBid(x,player,club),undefined);
 x.marketBasic.aiFunds[club].balance++;
 const exact=localBid(x,player,club);
 assert.equal(exact.ceiling,100);
 assert.equal(exact.price,b.basePrice);
});
test('ECON-12 loan costs include the full remaining wage schedule in addition to the fee',()=>{
 const s=make(),o=C.market(s).outboundOffers[0],id=o.clubId,q=T.accountView(s,id);
 const offers=()=>C.market(s).outboundOffers.some(v=>v.player.id===o.player.id&&v.clubId===id);
 const cash=s.marketBasic.aiFunds[id];
 cash.balance=q.reserve+o.fee+12*s.squad.players[o.player.id].wage-1;
 assert.equal(offers(),false);
 cash.balance++;
 assert.equal(offers(),true);
});
test('ECON-12 legacy markets retain previous strategy and the explorer shows only persistent accounts',()=>{
 const old=make(4),s=make(),q=T.accountView(old,club);
 assert.equal(q.marketBudget,undefined);
 assert.equal(T.aiBudgets(old)[club],q.balance-2*q.expenses-3*Math.max(0,48-q.net));
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function fr01ClubDetails('),src.indexOf(' function ax11ClubProfile('));
 for(const en of [true,false]){
  const render=new Function('tr','esc','euro','notice','tierText','root',code+';return fr01ClubDetails')((a,b)=>en?b:a,String,String,String,String,{MFWClub:H});
  const html=render(s,C.clubView(s,'ROU',club));
  const label=en?'Transfer budget':'Buget de transferuri';
  assert.ok(html.includes(label)&&html.includes(String(T.aiBudgets(s)[club])));
  assert.ok(!render(s,{economy:{source:'projectedBaseline',net:400}}).includes(label));
 }
});
