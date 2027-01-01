import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import F from '../js/r24-finance.js';
import H from '../js/r24-club.js';

const make=(current=true)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 ...(current?{globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5}:{})});
const go=C.commandCurrent;
const enable=(s,task)=>go(s,{type:'management-delegate',task,enabled:true});

test('ECON-11 forecasts one full sporting year without changing the ledger or older careers',()=>{
 const s=make(),raw=C.pack(s),b=C.seasonBudget(s);
 assert.equal(b.income,b.central+b.gate);
 assert.equal(b.net,b.income-b.operating-b.maintenance-b.wages);
 assert.equal(b.wages,C.finance(s).periodWages*12);
 assert.deepEqual(C.seasonBudget(C.unpack(raw)),b);
 assert.equal(C.pack(s),raw);
 assert.equal(C.seasonBudget(make(false)),null);
 // Year 6 includes day 2190, the thirteenth due date in that season.
 const future=structuredClone(s);future.journey.season=5;
 assert.equal(F.nextSeason(future,4,13).dues,13);
});
test('ECON-11 uses the final destination and its home match count only after the table closes',()=>{
 // Read-only standings fixtures for both directions of movement.
 for(const up of [true,false]){
  const s=make();s.tier=3;
  s.results=[[{home:s.clubId,away:s.teams.find(t=>t.id!==s.clubId).id,h:+up,a:+!up}]];
  assert.equal(C.seasonBudget(s).tier,3);
  s.phase='complete';
  const p=C.seasonBudget(s),tier=up?2:4,clubs=up?22:13,c=H.view(s);
  assert.deepEqual([p.tier,p.clubs],[tier,clubs]);
  assert.equal(p.central,p.dues*F.leagueTerms(tier,clubs,0,s).income);
  assert.equal(p.gate,(clubs-1)*H.ticketRevenue(s,Math.min(c.capacity,c.supporters),H.leagueTicket(s,tier)));
 }
});
test('ECON-11 a sale increases cash once and removes wages without inflating annual revenue',()=>{
 let s=make();
 s=go(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
 const sale=C.market(s).sales.filter(x=>x.canReduce).sort((a,b)=>b.price-a.price)[0];
 const before=C.seasonBudget(s),cash=s.finance.balance,wage=s.squad.players[sale.player.id].wage;
 const sold=go(s,{type:'market-accept',proposal:{type:'market-sell',mode:'reduce',id:null,out:sale.player.id,
  clubId:sale.clubId,quote:sale.quote,negotiation:{version:1,feePercent:sale.bidPercent,wagePercent:null}}});
 const after=C.seasonBudget(sold);
 assert.ok(sold.finance.balance>cash);
 assert.equal(after.income,before.income);
 assert.equal(after.net-before.net,after.dues*wage);
});
test('ECON-11 maintenance survives project completion exactly once, expiring specialist fees do not recur',()=>{
 let s=make();
 const coach=H.view(s).investments.find(x=>x.target==='coach');
 s=go(s,{type:'club-invest',target:'coach'});
 const pending=C.seasonBudget(s);
 assert.equal(pending.maintenance,pending.dues*coach.extraUpkeep);
 for(let i=0;i<12&&!H.view(s).advanced.projects[0].ready;i++)s=go(s,C.simulationStep(s).action);
 s=go(s,{type:'club-complete',project:H.view(s).advanced.projects[0].id});
 const hire=H.view(s).advanced.candidates[0];
 s=go(s,{type:'staff-contract',id:hire.id});
 assert.ok(C.finance(s).upkeep>=hire.wage);
 assert.equal(C.seasonBudget(s).maintenance,pending.maintenance);
});
test('ECON-11 higher fixed wages protect a cash cushion without blocking manual decisions',()=>{
 const s=enable(make(),'campus'),p=C.seasonBudget(s),f=C.finance(s);
 assert.equal(F.planningReserve(p,f.periodExpense,3),3*f.periodExpense);
 assert.ok(C.investmentPlan(s).action);
 assert.ok(C.transferPlan(s));
 // Payroll stress fixture used only for planning.
 Object.values(s.squad.players)[0].wage+=1500;
 const loss=C.seasonBudget(s),expense=C.finance(s).periodExpense;
 assert.ok(s.finance.balance>4*expense);
 assert.ok(F.planningReserve(loss,expense,3)>s.finance.balance);
 assert.equal(C.transferPlan(s),null);
 assert.equal(C.investmentPlan(s).reason,'reserve');
 assert.equal(C.finance(s).available,s.finance.balance);
 assert.ok(H.view(s).investments.some(x=>x.affordable));
 assert.equal(F.planningReserve(loss,expense,3,20),-loss.net+loss.dues*20+expense+20);
});
test('ECON-11 finance details show the same signed forecast in Romanian and English',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function annualBudgetNote('),src.indexOf('function financePanel('));
 const s=make(),b=C.seasonBudget(s);
 for(const en of [true,false]){
  const render=new Function('C','tr','euro','esc',code+';return annualBudgetNote')(C,(a,b)=>en?b:a,String,String);
  assert.ok(render(s).includes(en?'Next season':'Sezonul următor'));
  assert.ok(render(s).includes((b.net<0?'−':'+')+Math.abs(b.net)));
  assert.equal(render(make(false)),'');
 }
});
test('ECON-11 approved delegated raises are included once, review never commits payroll',()=>{
 const s=make();
 // Isolated planning fixture with expiring, underpaid players.
 for(const p of Object.values(s.squad.players)){p.expires=1;p.wage=1;}
 s.managementBasic.contractMode='review';
 const review=C.seasonBudget(s);
 assert.equal(review.raises,0);
 s.managementBasic.contractMode='auto';
 const approved=C.contractPlan(s).rows.filter(r=>r.approve);
 const delta=approved.reduce((n,r)=>n+Math.max(0,r.wage-r.old),0);
 const auto=C.seasonBudget(s);
 assert.ok(delta>0);
 assert.equal(auto.raises,delta);
 assert.equal(review.net-auto.net,auto.dues*delta);
});
