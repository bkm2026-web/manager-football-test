import test from 'node:test';
import assert from 'node:assert/strict';
import Loader from '../scripts/gscm-candidate-engine.cjs';
const {baseline,candidate}=Loader.loadEngines(),G=candidate.model;
test('GSCM covers every catalogue association, division and club; all capital is positive, finite and reconciled',()=>{
 assert.equal(G.benchmarks.countries,79);assert.equal(G.benchmarks.known,78);assert.equal(G.benchmarks.divisions,174);
 assert.equal(G.clubs().length,G.benchmarks.clubs);
 assert.equal(G.founder('GIB').pppSource,'neutral-missing');assert.equal(G.founder('GIB').economy,1);
 for(const q of [...G.founders(),...G.clubs()]){
  assert.ok(Number.isSafeInteger(q.capital)&&q.capital%500===0&&q.capital===q.reserve+q.development&&q.development>0);
  assert.equal(q.reserve,6*q.expense);assert.ok(q.economy>=.75&&q.economy<=1.3);
 }
 for(const c of candidate.Catalog.countries)for(const d of c.divisions){
  const rows=G.league(c.code,d.tier).slice().sort((a,b)=>a.rating-b.rating);
  assert.ok(rows.every((r,i)=>!i||r.capital>=rows[i-1].capital),c.code);
  const f=G.founder(c.code);if(f.tier===d.tier)assert.ok(f.capital<=rows[0].capital,c.code);
 }
 assert.throws(()=>G.founder('XXX'),/gscmCountry/);
});
test('Isolated real current-career engine: identical sporting start, new opening ledger and AI accounts, exact candidate save replay',()=>{
 for(const country of ['ENG','ROU','GER','AND','SMR','CAN','BRA','NGA','GIB','SOL']){
  const opts={country,seed:42,manager:'Audit',name:'QA GSCM Opening',color:'#15803d'};
  const a=baseline.C.createCurrent(opts),b=candidate.C.createCurrent(opts),f=candidate.C.finance(b),q=G.founder(country);
  assert.equal(b.finance.openingCash,q.capital);assert.equal(f.balance,q.capital);assert.equal(f.available,q.capital);
  assert.equal(a.rng,b.rng);assert.deepEqual(a.teams,b.teams);assert.deepEqual(a.lineup,b.lineup);assert.deepEqual(a.schedule,b.schedule);
  for(const [id,x] of Object.entries(b.marketBasic.aiFunds)){assert.equal(x.opening,G.existing(country,id).capital);assert.equal(x.balance,x.opening);assert.equal(x.annualGrant,a.marketBasic.aiFunds[id].annualGrant);}
  assert.equal(baseline.C.pack(baseline.C.unpack(baseline.C.pack(a))),baseline.C.pack(a));
  const raw=candidate.C.pack(b);assert.equal(candidate.C.pack(candidate.C.unpack(raw)),raw);
  assert.ok(q.capital>=6*f.periodExpense,country);
 }
});
