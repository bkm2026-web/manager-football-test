import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import F from '../js/r24-finance.js';
import T from '../js/r24-market.js';
import Q from '../js/r24-squad.js';
import Cat from '../js/r23-catalog.js';
import Z from '../js/r24-save-codec.js';
const opts={country:'AND',seed:42,manager:'QA',name:'FC Unity QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
const go=(s,type,p={})=>C.command(s,{type,...p});
function step(s){if(C.fixture(s)){s=go(s,'start');s=go(s,'advance',{mode:'period'});}else s=go(s,'bye');return go(s,'next');}
const catalog=s=>Cat.countries.find(c=>c.code===s.country).divisions.flatMap(d=>d.clubs);
const sum=a=>a.reduce((n,x)=>n+x,0);
const due=s=>C.calendarClock(s).day;
function replay(s){const raw=C.pack(s);assert.equal(C.pack(C.unpack(Z.expand(Z.compress(raw)))),raw);}

test('Unified domestic AI monthly settlement: same terms for every tier, explicit operations before payroll, exact cash and debt',()=>{
 let s=C.create(opts);assert.equal(s.marketBasic.aiAccounts.unifiedFromDay,1);const initial=s;const budgets=T.aiBudgets(s);for(const t of catalog(s)){const a=T.accountView(s,t.id);assert.equal(a.balance,s.marketBasic.aiFunds[t.id].balance);const reserve=2*a.expenses+3*Math.max(0,a.expenses+48-a.receipts);assert.equal(budgets[t.id],Math.max(0,a.balance-reserve));}
 while(due(s)<30){const before=s;s=step(s);if(due(s)<30)continue;const payroll=T.aiPayroll(before),a=s.marketBasic.aiAccounts,m=a.months[0];assert.equal(m.day,30);
  for(const [i,t] of catalog(s).entries()){const l=before.journey.divisions.find(d=>d.ids.includes(t.id)),terms=F.clubProjection(before,l.tier,l.ids.length,30,payroll[t.id]),o=F.payObligation(before.marketBasic.aiFunds[t.id].balance+terms.receipts,terms.operating,0),w=F.payObligation(o.balance,payroll[t.id],0);assert.deepEqual(m.rows[i],[payroll[t.id],w.paid,o.paid,0]);assert.equal(a.arrears[t.id],w.arrears);assert.equal(a.operatingArrears[t.id],o.arrears);assert.equal(s.marketBasic.aiFunds[t.id].balance,w.balance);}
 }
 assert.deepEqual(F.payObligation(100,300,50),{paid:100,balance:0,arrears:250});assert.deepEqual(F.payObligation(500,100,250),{paid:350,balance:150,arrears:0});
 for(const corrupt of [b=>b.marketBasic.aiAccounts.months[0].rows[0][2]++,b=>b.marketBasic.aiAccounts.operatingArrears[catalog(b)[0].id]++,b=>b.marketBasic.aiFunds[catalog(b)[0].id].balance++,b=>delete b.marketBasic.aiAccounts.unifiedFromDay]){const bad=structuredClone(s);corrupt(bad);assert.throws(()=>C.validate(bad),/marketState/);}replay(s);assert.equal(initial.marketBasic.aiAccounts.months.length,0);
});
test('Legacy months and balances remain unchanged on safe migration; next months use the unified rules',()=>{
 let s=C.create(opts);delete s.worldEvolution;delete s.marketBasic.aiAccounts.unifiedFromDay;delete s.marketBasic.aiAccounts.operatingArrears;while(due(s)<35)s=step(s);const old=C.pack(s);assert.ok(s.marketBasic.aiAccounts.months[0].rows.every(r=>r.length===2));s=C.prepareAdvanced(s);const before=C.unpack(old);assert.equal(s.marketBasic.aiAccounts.unifiedFromDay,due(before));assert.deepEqual(s.marketBasic.aiFunds,before.marketBasic.aiFunds);assert.deepEqual(s.marketBasic.aiAccounts.months,before.marketBasic.aiAccounts.months);assert.deepEqual(s.marketBasic.aiAccounts.contracts,before.marketBasic.aiAccounts.contracts);assert.equal(s.finance.balance,before.finance.balance);while(due(s)<60)s=step(s);assert.deepEqual(s.marketBasic.aiAccounts.months[0],before.marketBasic.aiAccounts.months[0]);assert.ok(s.marketBasic.aiAccounts.months[1].rows.every(r=>r.length===4));replay(s);
});
test('Rollover uses actual rank prize in each division instead of annual grant, and promotion changes the future terms',()=>{
 let s=C.create(opts);delete s.worldEvolution; // replay the historical .12 policy without new capital costs
 while(s.phase!=='complete')s=step(s);while(C.worldView(s).next.length){s=go(s,'cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete'){const phase=s.world.current.status;s=go(s,phase==='ready'?'cup-kickoff':phase==='live'?'cup-advance':'cup-next',phase==='live'?{mode:'period'}:{});}}const before=s;s=go(s,'season');const oldDay=due(before),newDay=due(s),a=s.marketBasic.aiAccounts,archive=s.competitionBasic.seasons.at(-1),clubs=catalog(s);let changed=0;
 for(const [i,t] of clubs.entries()){const d=archive.divisions.find(d=>d.table.some(r=>r.id===t.id)),rank=d.table.findIndex(r=>r.id===t.id)+1,newLeague=s.journey.divisions.find(d=>d.ids.includes(t.id));let cash=before.marketBasic.aiFunds[t.id].balance,wage=before.marketBasic.aiAccounts.arrears[t.id],ops=before.marketBasic.aiAccounts.operatingArrears[t.id],granted=false;const grant=()=>{cash+=F.prize({rank,clubs:d.table.length},s);granted=true;};for(const m of a.months.filter(m=>m.day>oldDay&&m.day<=newDay)){if(!granted&&m.day>=366)grant();const l=m.day>=366?newLeague:{tier:d.tier,ids:d.table};const terms=F.clubProjection(s,l.tier,l.ids.length,m.day,m.rows[i][0]);cash+=terms.receipts;const o=F.payObligation(cash,terms.operating,ops);const w=F.payObligation(o.balance,m.rows[i][0],wage);assert.equal(o.paid,m.rows[i][2]);assert.equal(w.paid,m.rows[i][1]);cash=w.balance;ops=o.arrears;wage=w.arrears;}if(!granted)grant();assert.equal(s.marketBasic.aiFunds[t.id].balance,cash);assert.equal(a.operatingArrears[t.id],ops);assert.equal(a.arrears[t.id],wage);if(d.tier!==newLeague.tier){changed++;assert.equal(T.accountView(s,t.id).income,F.leagueTerms(newLeague.tier,newLeague.ids.length).income);}}
 assert.ok(changed>0);replay(s);
});
test('Domestic accounts are actual, external clubs use the same read-only projection without fictitious cash',()=>{
 const s=C.create(opts),raw=C.pack(s),actual=C.clubView(s,'AND',s.teams[0].id).economy;assert.equal(actual.source,'domesticAccount');assert.equal(actual.balance,s.marketBasic.aiFunds[s.teams[0].id].balance);assert.equal(actual.receipts-actual.expenses,actual.net);const external=Cat.countries.find(c=>c.code==='ROU').divisions[0].clubs[0];const p=C.clubView(s,'ROU',external.id).economy;assert.equal(p.source,'projectedBaseline');assert.equal('balance' in p,false);assert.equal('wageArrears' in p,false);assert.equal(p.net,p.receipts-p.expenses);assert.equal(C.clubView(s,'AND',s.clubId).economy.source,'userLedger');assert.equal(C.pack(s),raw);
});
