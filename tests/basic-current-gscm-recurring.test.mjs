import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import F from '../js/r24-finance.js';
import H from '../js/r24-club.js';
import Q from '../js/r24-squad.js';
import Catalog from '../js/r23-catalog.js';
import Model from '../scripts/gscm-v1.cjs';
import Extension from '../scripts/gscm-ecosystem.cjs';
import Slots from '../js/r23-slots.js';
const model=Model.buildModel(Catalog,F,Q),policy=Extension.buildPolicy({Catalog,model}),opts=country=>({country,manager:'QA',name:'GSCM Recurring QA',color:'#15803d',seed:42});
const version={globalCapitalVersion:1,globalEconomyVersion:1};
const golden={"AND":{"legacy":"f1cafface009654aab6ed7aece9c14ebcffb8d92228ec0b874f9a386eac701a7","capital":"36f9ca0933883b8b491868f8390985c0de85705f2214394bf52af346f9f39470"},"ROU":{"legacy":"6315917e5d8b7985a83cc9f5f5fde4c099267f378d6153946331ba2df390d443","capital":"2f847d8edbcca7c44aed2965dbd6d75dba29f79cd795cddb3edf23c7dd33319d"},"CAN":{"legacy":"9931fe11c85842f97fece8f485d834bc91a08ab311be68a7816114bdb843a26a","capital":"8821773b07dbca7cb5031f16f358b1e238e91d1f7d60a1088bb41cdaffc34494"}};
test('GSCM-06C: all frozen factors and reserve quotes agree with calibration',()=>{
 for(const n of policy.nations())for(const amount of [0,1,29,1000,12345]){
  const s={country:n.country,basicEdition:1,...version};
  for(const key of ['commercial','cost','transfer']){
   assert.equal(H.globalEconomy[key](amount,s),policy[key](amount,n.country));
   assert.equal(H.globalEconomy[key](amount,{country:n.country}),amount);
  }
 }
 for(const l of policy.leagues())assert.equal(H.globalEconomy.central(12345,{country:l.country,...version},l.tier),policy.central(12345,l.country,l.tier));
 for(const q of [...model.founders(),...model.clubs()]){
  const s={country:q.country,basicEdition:1,...version};
  const d=Catalog.countries.find(c=>c.code===q.country).divisions.find(d=>d.tier===q.tier);
  const due=F.leagueTerms(q.tier,d.clubs.length+(q.founder?1:0),0,s).operating+18*Q.wage({ability:q.rating},s);
  assert.ok(q.capital>6*due);
 }
});
test('GSCM-06C: legacy and capital-only formats keep exact parent bytes',()=>{
 for(const [country,expected] of Object.entries(golden)){
  const a=C.createCurrent(opts(country)),b=C.createCurrent({...opts(country),globalCapitalVersion:1});
  for(const [s,key] of [[a,'legacy'],[b,'capital']]){
   const raw=C.pack(s);assert.equal(createHash('sha256').update(raw).digest('hex'),expected[key]);assert.equal(C.pack(C.unpack(raw)),raw);
  }
 }
});
test('GSCM-06C: marked founding and actual league/sponsor/investment commands preserve format and ledger',()=>{
 for(const country of ['AND','ROU','CAN']){
  let s=C.createCurrent({...opts(country),...version});
  assert.equal(JSON.parse(C.pack(s)).format,'mf-r25.10.42-gscm-eco1');
  assert.throws(()=>C.pack({...s,globalEconomyVersion:2}));
  assert.throws(()=>C.pack({...s,globalCapitalVersion:undefined}));
  const step=a=>{s=C.commandCurrent(s,a);assert.equal(s.globalEconomyVersion,1);const raw=C.pack(s);assert.equal(C.pack(C.unpack(raw)),raw);assert.equal(s.finance.balance,s.finance.openingCash+s.finance.entries.reduce((n,e)=>n+e.amount,0));};
  if(!C.clubBasic(s).sponsor)step({type:'club-sponsor',plan:'local'});
  const inv=C.clubBasic(s).investments.find(x=>x.target==='training');
  if(inv.affordable&&!inv.busy)step({type:'club-invest',target:'training'});
  while(C.calendarClock(s).day<31&&s.phase!=='complete'){
   for(const p of C.clubBasic(s).advanced.projects.filter(x=>x.ready))step({type:'club-complete',project:p.id});
   if(s.phase==='ready')step(C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'});
   else step({type:'next'});
  }
  assert.ok(C.calendarClock(s).day>=30);
  assert.equal(C.finance(s).available,s.finance.balance);
 }
});
test('GSCM-06C: slot import and explicit restart retain all three distinct policies',()=>{
 const map=new Map(),a={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 for(const [id,v] of [[1,{}],[2,{globalCapitalVersion:1}],[3,version]]){
  const slot=Slots.forSlot(a,id),s=C.createCurrent({...opts('AND'),...v}),raw=C.pack(s);
  slot.restore(raw,true);assert.equal(Slots.portable(slot.raw()),raw);
  const n=slot.restart(slot.raw(),true,true).state;
  assert.equal(n.globalCapitalVersion,v.globalCapitalVersion);
  assert.equal(n.globalEconomyVersion,v.globalEconomyVersion);
 }
});
test('GSCM-06C: only newly founded UI careers select recurring policy',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const founderCall=src.match(/C\.createCurrent\(\{\.\.\.founder,identity:founderIdentity\(\),seed,([^}]+)\}\)/)?.[1];
 assert.ok(founderCall,'Missing actual founder options');
 const flags=new Set(founderCall.split(',').map(x=>x.trim()));
 for(const expected of ['inauguralWorldVersion:1','nationalBlockVersion:5','globalCapitalVersion:1','globalEconomyVersion:1','basic:true'])assert.ok(flags.has(expected),expected);
});
