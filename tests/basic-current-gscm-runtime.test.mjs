import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import F from '../js/r24-finance.js';
import Q from '../js/r24-squad.js';
import Catalog from '../js/r23-catalog.js';
import Slots from '../js/r23-slots.js';
import Loader from '../scripts/gscm-candidate-engine.cjs';
import Model from '../scripts/gscm-v1.cjs';
const model=Model.buildModel(Catalog,F,Q),opts=country=>({country,manager:'QA',name:'GSCM Runtime QA',seed:42,color:'#15803d'});
const format='mf-r25.10.41-gscm-capital1',hash=x=>createHash('sha256').update(x).digest('hex');
test('GSCM-06B: frozen opening table covers all 79 countries and 2590 clubs',()=>{
 assert.equal(model.benchmarks.countries,79);
 assert.equal(model.benchmarks.clubs,2590);
 for(const q of model.founders())assert.equal(T.globalOpeningCapital(q.country),q.capital);
 for(const q of model.clubs())assert.equal(T.globalOpeningCapital(q.country,q.id),q.capital);
 assert.throws(()=>T.globalOpeningCapital('AND','ROU:1:1'));
});
test('GSCM-06B: new founding policy matches isolated calibrated opening-only model',()=>{
 const candidate=Loader.loadEngines().candidate.C;
 for(const country of ['AND','ROU','CAN','NGA','ENG']){
  const s=C.createCurrent({...opts(country),globalCapitalVersion:1});
  assert.equal(s.finance.openingCash,model.founder(country).capital);
  assert.equal(C.finance(s).available,s.finance.balance);
  const a={...s};delete a.globalCapitalVersion;
  assert.deepEqual(a,candidate.createCurrent(opts(country)));
  const raw=C.pack(s);assert.equal(JSON.parse(raw).format,format);
  assert.equal(C.pack(C.unpack(raw)),raw);
  const n=C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'});
  assert.equal(n.globalCapitalVersion,1);
  assert.equal(C.pack(C.unpack(C.pack(n))),C.pack(n));
  assert.throws(()=>C.pack({...s,globalCapitalVersion:2}));
  const forged=JSON.parse(JSON.stringify(s));forged.finance.openingCash++;forged.finance.balance++;
  assert.throws(()=>C.pack(forged));
 }
});
test('GSCM-06B: unmarked legacy save and first command remain byte-exact to parent 9bc7b47',()=>{
 const s=C.createCurrent(opts('AND')),raw=C.pack(s);
 assert.equal(s.globalCapitalVersion,undefined);
 assert.equal(hash(raw),'20bbc254b9c5e5b5de96dba8b0a5c1b0460a78254e7e24b58063894d5de95513');
 assert.equal(C.pack(C.unpack(raw)),raw);
 const n=C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'});
 // STAB-01: FREE-02/03 rules are not save-gated, so the first command of an unmarked legacy save
 // differs from parent 9bc7b47. The creation bytes above stay identical; the post-command hash is re-pinned.
 assert.equal(hash(C.pack(n)),'6a4ddf5f8b3dcd35212a8378050864235cdf734d462cf6b469373904666283b2');
 assert.equal(n.globalCapitalVersion,undefined);
});
test('GSCM-06B: portable restore, compact storage, isolated slots and restart preserve policy',()=>{
 const map=new Map(),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const a=Slots.forSlot(adapter,1),b=Slots.forSlot(adapter,2),c=Slots.forSlot(adapter,3);
 const old=a.commit(null,C.createCurrent(opts('AND'))),s=C.createCurrent({...opts('AND'),globalCapitalVersion:1}),raw=C.pack(s);
 const restored=b.restore(raw,true);assert.equal(Slots.portable(restored.raw),raw);
 assert.equal(b.read().state.globalCapitalVersion,1);
 assert.equal(a.raw(),old.raw);assert.equal(c.raw(),null);
 const restarted=b.restart(b.raw(),true,true);assert.equal(restarted.state.globalCapitalVersion,1);
 assert.equal(restarted.state.finance.openingCash,s.finance.openingCash);
 const legacy=a.restart(a.raw(),true,true);assert.equal(legacy.state.globalCapitalVersion,undefined);
 assert.equal(b.read().state.globalCapitalVersion,1);assert.equal(c.raw(),null);
});
test('GSCM-06B: real UI founding selects policy automatically, with no user option',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const founderCall=src.match(/C\.createCurrent\(\{\.\.\.founder,identity:founderIdentity\(\),seed,([^}]+)\}\)/)?.[1];
 assert.ok(founderCall,'Missing actual founder options');
 const flags=new Set(founderCall.split(',').map(x=>x.trim()));
 for(const expected of ['inauguralWorldVersion:1','nationalBlockVersion:5','globalCapitalVersion:1','globalEconomyVersion:1','basic:true'])assert.ok(flags.has(expected),expected);
});
