import test from 'node:test';
import assert from 'node:assert/strict';
import Loader from '../scripts/gscm-candidate-engine.cjs';
import Extension from '../scripts/gscm-ecosystem.cjs';
import Runner from '../scripts/gscm-long-runner.cjs';
const {candidate,ecosystem,policy}=Loader.loadEngines(undefined,{extension:Extension.extension});
test('GSCM-03: 79 nations and 174 tiers have bounded frozen factors',()=>{
 assert.equal(policy.nations().length,79);assert.equal(policy.leagues().length,174);
 for(const p of policy.leagues()){assert.ok(Object.isFrozen(p));assert.ok(p.central>=.85&&p.central<=1.4);assert.ok(p.cost>=.90&&p.cost<=1.11);assert.ok(p.transfer>=.8&&p.transfer<=1.4);assert.ok(p.commercial>=.78&&p.commercial<=1.30);}
 assert.throws(()=>policy.profile('XXX',1),/gscmTier/);
});
test('GSCM-03: same starting capital and sporting generation, correct domestic and foreign context',()=>{
 for(const country of ['AND','ROU','CAN','ENG','NGA','GIB','SMR','SOL']){
  const opts={country,seed:42,manager:'QA',name:'GSCM Paired Career',color:'#15803d'},a=candidate.C.createCurrent(opts),b=ecosystem.C.createCurrent(opts),C=ecosystem.C,F=ecosystem.F;
  assert.equal(a.finance.openingCash,b.finance.openingCash);assert.deepEqual(a.marketBasic.aiFunds,b.marketBasic.aiFunds);assert.equal(a.rng,b.rng);assert.deepEqual(a.teams,b.teams);
  const f=C.finance(b),domestic=b.teams.find(t=>t.id!==C.USER),account=C.clubView(b,country,domestic.id).economy;
  assert.equal(account.income,f.centralIncome);assert.equal(account.base,f.operatingBase);
  const foreign=ecosystem.Catalog.countries.find(c=>c.code!==country),fc=foreign.divisions[0].clubs[0],fp=C.clubView(b,foreign.code,fc.id).economy;
  assert.equal(fp.income,F.leagueTerms(1,foreign.divisions[0].clubs.length,0,{country:foreign.code}).income);assert.equal('balance' in fp,false);
  const raw=C.pack(b);assert.equal(C.pack(C.unpack(raw)),raw);
 }
});
test('GSCM-03: actual prudent first-period action and ledger replay',()=>{
 for(const country of ['AND','ROU','CAN']){
  const p=Runner.pair({baseline:candidate,candidate:ecosystem},country,42,'prudent'),a=p.baseline.firstPeriod(),b=p.candidate.firstPeriod();
  assert.equal(a.day,b.day);assert.ok(b.day>=30);assert.equal(a.peakArrears,0);assert.equal(b.peakArrears,0);assert.equal(b.aiDebt,0);
 }
});
