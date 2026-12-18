import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import M from '../js/r23-match.js';
import cat from '../js/r23-catalog.js';
import Z from '../js/r24-save-codec.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
const step=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
const local=id=>id.startsWith('ROU:');
function players(s,id,year=C.seasonNumber(s)){
 if(!id)return s.marketBasic.free;
 if(local(id))return [...s.teams,...s.journey.inactive].find(t=>t.id===id).players;
 const c=cat.countries.find(c=>c.code===id.split(':')[0]);
 return T.projectedRoster(s,c.divisions.flatMap(d=>d.clubs).find(t=>t.id===id),c,year);
}
const cash=(s,id)=>local(id)?s.marketBasic.aiFunds[id].balance:T.foreignFunds(s,id);
const contains=(s,id,pid,year)=>players(s,id,year).some(p=>p.id===pid);
let first;
function opening(){
 if(!first){
  let s=make();
  for(let i=0;i<10;i++)s=step(s);
  first=C.pack(s);
 }
 return C.unpack(first);
}

test('MGMT17 import, export, foreign-to-foreign exchange and free signing preserve identity and settle once',()=>{
 let s=make();
 const seen=new Set(),moved=new Set(),used=new Set();
 const snapshots=[];
 for(let i=0;i<140&&C.seasonNumber(s)===1;i++){
  const before=s;s=step(s);
  if(before.rosterBasic.aiDeals.length===s.rosterBasic.aiDeals.length)continue;
  const d=s.rosterBasic.aiDeals.at(-1);
  for(const id of [d.buyer,d.seller].filter(Boolean)){
   assert.notEqual(id,s.clubId);
   assert.ok(!used.has(d.window+id));used.add(d.window+id);
  }
  for(const p of [d.in,d.out]){
   assert.ok(!moved.has(p.id));moved.add(p.id);
  }
  if(d.recruitment!==2)continue;
  const mode=!d.seller?'free':local(d.buyer)?'import':local(d.seller)?'export':'world';
  seen.add(mode);
  assert.equal(d.in.role,d.out.role);
  assert.ok(d.bidders>=1);
  if(d.bidders>=2)seen.add('competition');
  // A match acknowledgement can also post monthly wages and operating
  // receipts. Replay those first and measure only the transfer delta.
  const settled=structuredClone(s);
  for(const key of ['marketBasic','rosterBasic','teams','worldEvolution'])settled[key]=structuredClone(before[key]);
  T.advanceAccounts(before,settled);
  assert.equal(cash(settled,d.buyer)-cash(s,d.buyer),d.amount);
  assert.ok(cash(s,d.buyer)>=0);
  const userCash=settled.finance.balance;
  const priorCash=d.seller&&cash(settled,d.seller);
  T.aiWindow(settled);
  assert.deepEqual(settled.rosterBasic.aiDeals.at(-1),d);
  assert.equal(settled.finance.balance,userCash);
  if(d.seller){
   assert.notEqual(d.buyer.split(':')[0],d.seller.split(':')[0]);
   assert.equal(cash(s,d.seller)-priorCash,d.amount);
   assert.equal(d.amount,T.value(d.in,s)-T.value(d.out,s));
  }else{
   assert.equal(d.amount,0);
   assert.equal(players(s,null).length,players(before,null).length);
   assert.equal(s.marketBasic.aiAccounts.contracts[d.out.id],undefined);
  }
  for(const [id,p,q] of [[d.buyer,d.in,d.out],[d.seller,d.out,d.in]]){
   assert.ok(contains(before,id,q.id)&&!contains(before,id,p.id));
   assert.ok(contains(s,id,p.id)&&!contains(s,id,q.id));
   if(!id)continue;
   const roster=players(before,id);
   assert.ok(!T.coreAI({players:roster}).has(q.id));
   if(id===d.buyer){
    const line=roster.filter(r=>r.role===p.role).map(M.quality).sort((a,b)=>b-a);
    assert.ok(p.ability>=line[M.roles.filter(r=>r===p.role).length-1]+2);
   }
   assert.equal(T.registeredFor(s,id,p.id,1),true);
   assert.equal(T.registeredFor(s,id,q.id,1),false);
   if(local(id))assert.equal(s.marketBasic.aiAccounts.contracts[p.id].clubId,id);
   else snapshots.push([id,p.id,q.id]);
  }
  const raw=C.pack(s);
  assert.equal(C.pack(reload(s)),raw);
  T.aiWindow(s);
  assert.equal(C.pack(s),raw);
 }
 assert.equal(C.seasonNumber(s),2);
 assert.deepEqual(seen,new Set(['import','export','world','free','competition']));
 const n=reload(s);
 for(const [id,p,q] of snapshots){
  assert.ok(contains(n,id,p,1)&&!contains(n,id,q,1));
  assert.ok(contains(n,id,p)&&!contains(n,id,q));
 }
});
test('MGMT17 falsified foreign and free receipts fail even after the projected roster has been cached',()=>{
 const s=opening();
 for(const edit of [
  d=>{d[2].sellerArrival.id='forged';},d=>{delete d[2].sellerArrival;},
  d=>{d[2].amount++;},d=>{d[2].bidders=0;},d=>{d[2].seller='missing';},
  d=>{d[3].amount=1;},d=>{d[3].seller=d[0].seller;},d=>{d[3].out.id='missing';},
  d=>{d[4].buyerArrival.age++;},d=>{d[4].source='free';},d=>{d[4].out.name='forged';}
 ]){
  const n=structuredClone(s);
  edit(n.rosterBasic.aiDeals);
  assert.throws(()=>C.validate(n));
 }
 const id=s.rosterBasic.aiDeals[2].seller;
 const p=players(s,id)[0];p.name='mutated';
 assert.notEqual(players(s,id)[0].name,p.name);
});
test('MGMT17 no cross-border import on credit, during negotiations, with locked clubs or after closure',()=>{
 let s=make();
 for(let i=0;i<4;i++)s=step(s);
 for(const alter of [
  x=>{for(const t of Object.values(x.marketBasic.aiFunds))t.balance=0;},
  x=>{x.marketEvolution.threads=[{}];},
  x=>{x.world={pendingNational:{}};},
  x=>{x.round=6;}
 ]){
  const copy=structuredClone(s);copy.round=3;alter(copy);
  const raw=JSON.stringify(copy);T.aiWindow(copy);
  assert.ok(JSON.stringify(copy)===raw);
 }
});
test('MGMT17 compact history shows real club names, competition and free agents in both languages',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8'),s=opening();
 const source=ui.slice(ui.indexOf('function aiClubName('),ui.indexOf('function basicMarketPanel('));
 for(const lang of [0,1]){
  const render=new Function('C','cat','tr','esc','euro','trxSortData','trxDealDate','trxDealDateLabel',source+';return aiDealRow;')(
   C,cat,(...args)=>args[lang],String,String,()=>'',()=>0,()=>'');
  const foreign=render(s,s.rosterBasic.aiDeals[2]),free=render(s,s.rosterBasic.aiDeals[3]);
  assert.match(foreign,/TUR · /);
  assert.ok(foreign.includes(['ofertanți','bidders'][lang]));
  assert.ok(free.includes(['Liber de contract','Free agent'][lang]));
  assert.ok(!/undefined|null|TUR:2:17/.test(foreign+free));
 }
});
