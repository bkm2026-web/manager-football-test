import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import M from '../js/r23-match.js';
import Z from '../js/r24-save-codec.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
const step=s=>C.commandCurrent(s,C.simulationStep(s).action);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const team=(s,id)=>s.teams.find(t=>t.id===id);
const players=s=>s.teams.flatMap(t=>t.players.map(p=>p.id)).sort();
const ranked=(t,role)=>t.players.filter(p=>p.role===role).map(M.quality).sort((a,b)=>b-a);
const opener=()=>step(step(make()));
test('MGMT15 staggered same-role deals improve natural starters and protect the seller, accounts and identity',()=>{
 let s=make();
 const busy=new Set(),moved=new Set();
 for(let i=0;i<5;i++){
  const report=step(s);
  s=step(report);
  const deals=s.rosterBasic.aiDeals;
  if(deals.length===report.rosterBasic.aiDeals.length)continue;
  const d=deals.at(-1),role=d.in.role,n=M.roles.filter(r=>r===role).length;
  if(d.recruitment===2)continue; // Cross-border and free deals have separate MGMT-17 coverage.
  assert.equal(d.recruitment,1);
  assert.equal(d.window,0);
  assert.equal(d.out.role,role);
  assert.ok(d.amount>0&&d.in.ability-d.out.ability<=10);
  assert.equal(d.round,i+1);
  for(const id of [d.buyer,d.seller]){
   assert.ok(id!==s.clubId&&!busy.has(id));
   busy.add(id);
  }
  for(const p of [d.in,d.out]){
   assert.ok(!moved.has(p.id)&&p.minutes<=s.round*45);
   moved.add(p.id);
  }
  assert.deepEqual(players(s),players(report));
  const buyer=team(report,d.buyer),seller=team(report,d.seller);
  assert.ok(d.in.ability>=ranked(buyer,role)[n-1]+2);
  assert.deepEqual(ranked(team(s,d.seller),role).slice(0,n),ranked(seller,role).slice(0,n));
  for(const [id,p] of [[d.buyer,d.in],[d.seller,d.out]]){
   const signed=team(s,id).players.find(v=>v.id===p.id);
   assert.equal(signed.minutes,p.minutes);
   assert.equal(s.marketBasic.aiAccounts.contracts[p.id].clubId,id);
   assert.ok(s.marketBasic.aiFunds[id].balance>=0);
  }
  assert.equal(C.pack(reload(s)),C.pack(s));
 }
 assert.ok(busy.size>=4);
 assert.equal(s.marketBasic.deals.length,0);
});
test('MGMT15 uses neither match RNG nor manager funds and cannot double settle a round',()=>{
 const s=opener(),raw=C.pack(s);
 assert.equal(C.pack(opener()),raw);
 T.aiWindow(s);
 assert.equal(C.pack(s),raw);
 // Probe a later checkpoint on a detached copy without a match or any payroll tick.
 const x=structuredClone(s);x.round=2;
 const cash=x.finance.balance,rng=x.rng,user=structuredClone(C.user(x));
 const before=structuredClone(x.marketBasic.aiFunds);
 T.aiWindow(x);
 assert.equal(x.rosterBasic.aiDeals.length,2);
 const d=x.rosterBasic.aiDeals.at(-1);
 assert.equal(before[d.buyer].balance-x.marketBasic.aiFunds[d.buyer].balance,d.amount);
 assert.equal(x.marketBasic.aiFunds[d.seller].balance-before[d.seller].balance,d.amount);
 assert.equal(x.finance.balance,cash);assert.equal(x.rng,rng);assert.deepEqual(C.user(x),user);
});
test('MGMT15 cannot spend reserves, displace negotiations, trade during a paused cup or reopen an old window',()=>{
 for(const restrict of [
  s=>{for(const t of Object.values(s.marketBasic.aiFunds))t.balance=1;},
  s=>{for(const k in s.marketBasic.aiAccounts.arrears)s.marketBasic.aiAccounts.arrears[k]=1;},
  s=>{s.world={pendingNational:{}};},s=>{s.world={pendingContinental:{}};},
  s=>{s.marketEvolution.threads=[{}];},s=>{s.marketDay=1;},
  s=>{delete s.rosterBasic.aiDeals[0].recruitment;}
 ]){
  const s=opener();s.round=2;restrict(s);
  const before=JSON.stringify(s);
  T.aiWindow(s);
  assert.equal(JSON.stringify(s)===before,true);
 }
});
test('MGMT15 detects forged version, duplicate club in a window, invalid fee or owner, and reads legacy receipts',()=>{
 const s=step(step(opener()));
 for(const alter of [
  d=>{d[1].recruitment=2;},d=>{delete d[1].recruitment;},d=>{d[1].buyer=d[0].seller;},
  d=>{d[0].amount++;},d=>{d[1].window=1;},d=>{d[1].in.id=d[0].out.id;}
 ]){
  const x=structuredClone(s);alter(x.rosterBasic.aiDeals);assert.throws(()=>C.validate(x));
 }
 let old=make(4);
 for(let i=0;i<10;i++)old=step(old);
 assert.equal(old.rosterBasic.aiDeals.length,1);
 assert.equal(old.rosterBasic.aiDeals[0].recruitment,undefined);
 assert.equal(C.pack(reload(old)),C.pack(old));
});
