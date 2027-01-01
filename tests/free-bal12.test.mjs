import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

const base={country:'ROU',manager:'Ana',name:'FC Demo',seed:7,color:'#15803d',globalCapitalVersion:1,
  globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5,pyramidVersion:1,leagueStrengthVersion:1,
  recruitmentVersion:1,retentionVersion:1,promotionPlanVersion:1,clubAppealVersion:1,tacticDepthVersion:1,
  balanceCD:1,tacticalContextVersion:1};
const current=()=>C.createCurrent({...base,starterTalksVersion:1});
const bid=(t,feePercent=90)=>({type:'market-buy',mode:'expand',id:t.id,out:null,quote:t.quote,
  years:2,negotiation:{version:1,wagePercent:100,feePercent}});
const propose=(s,t,pct)=>C.commandCurrent(s,{type:'market-propose',proposal:bid(t,pct)});
const next=(s,type)=>C.commandCurrent(s,{type,threadId:1});
const get=s=>T.starterTargets(s).find(t=>t.id==='ROU:5:1:p3');

test('BAL-12 · regulă opțională, piață standard neschimbată, import și repornire',()=>{
  const old=C.createCurrent(base),s=current();
  assert.throws(()=>C.createCurrent({...base,starterTalksVersion:2}),/starterTalksVersion/);
  assert.throws(()=>C.validate({...s,retentionVersion:undefined,promotionPlanVersion:undefined}));
  assert.equal(get(old).reason,'legacy');
  assert.equal(get(s).reason,null);
  assert.deepEqual(T.view(s).offers,T.view(old).offers);
  assert.throws(()=>propose(old,get(s),100),/marketOffer/);
  for(const state of [s,old]){
    const raw=C.pack(state),db=new Map();
    assert.equal(C.pack(Slots.decode(Codec.compress(raw))),raw);
    const slot=Slots.forSlot({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},1);
    const saved=slot.commit(null,state).raw;
    assert.equal(slot.restart(saved,true,true).state.starterTalksVersion,state.starterTalksVersion);
  }
});

test('BAL-12 · contraoferta crește până la prețul integral, fără debit înainte de confirmare',()=>{
  const s=current(),raw=C.pack(s),t=get(s),balance=C.finance(s).balance;
  assert.equal(C.pack(s),raw);
  assert.ok(!T.view(s).offers.some(o=>o.player.id===t.id));
  const first=propose(s,t);
  assert.equal(first.marketEvolution.threads[0].target[0],100);
  assert.equal(T.view(first).evolution.threads[0].counter.feePercent,95);
  assert.throws(()=>next(first,'market-confirm'),/negotiationThread/);
  const mid=next(first,'market-counter'),ready=next(C.unpack(C.pack(mid)),'market-counter');
  assert.equal(C.finance(ready).balance,balance);
  assert.equal(ready.marketBasic.deals.length,0);
  const done=next(ready,'market-confirm'),deal=done.marketBasic.deals.at(-1);
  assert.equal(deal.evolution.rounds,3);
  assert.equal(deal.amount,-t.cost);
  assert.equal(C.finance(done).balance,balance-t.cost);
  assert.ok(C.user(done).players.some(p=>p.id===t.id));
  assert.ok(done.teams.find(c=>c.id===t.clubId).players.some(p=>p.id===deal.aiReplacement.id));
  assert.equal(C.pack(C.unpack(C.pack(done))),C.pack(done));
  assert.throws(()=>next(done,'market-confirm'),/negotiationThread/);
  assert.equal(C.pack(s),raw);
});

test('BAL-12 · refuz sportiv, fără scurtătură prin monitorizare, ofertă sau împrumut',()=>{
  const s=current(),t=T.starterTargets(s).find(t=>t.id==='ROU:5:1:p2');
  assert.equal(t.reason,'noCover');
  assert.equal(t.quote,null);
  const watched=C.commandCurrent(s,{type:'market-watch',id:t.id});
  for(const state of [s,watched]){
    const raw=C.pack(state);
    const fake={...t,quote:get(s).quote};
    assert.throws(()=>propose(state,fake,100),/marketOffer/);
    assert.throws(()=>C.commandCurrent(state,{...bid(get(s)),type:'market-loan',negotiation:undefined}),/marketOffer/);
    assert.equal(C.pack(state),raw);
  }
});

test('BAL-12 · refuz la cotație expirată, anulare și redeschidere la preț integral',()=>{
  const s=current(),t=get(s);
  assert.throws(()=>propose(s,{...t,quote:'expired'},95),/offerExpired/);
  assert.throws(()=>C.commandCurrent(s,bid(t,95)),/negotiationFee/);
  const cancel=next(propose(s,t,95),'market-cancel');
  assert.equal(cancel.marketEvolution.threads.length,0);
  assert.equal(C.finance(cancel).balance,C.finance(s).balance);
  assert.equal(T.view(propose(cancel,t,100)).evolution.threads[0].agreed,true);
});

test('BAL-12 · la diferența de patru puncte o contraofertă de 95% încheie negocierea',()=>{
  const s=current(),t=T.starterTargets(s).find(t=>t.id==='ROU:5:1:p8');
  assert.equal(t.starterFloor,95);
  const proposal=propose(s,t);
  const ready=next(proposal,'market-counter');
  assert.equal(T.view(ready).evolution.threads[0].agreed,true);
  const done=next(ready,'market-confirm');
  assert.equal(done.marketBasic.deals.at(-1).amount,-Math.round(t.cost*.95));
  C.validate(done);
});

test('BAL-12 · transferul semnat recalculează acoperirea și bugetul următoarei oferte',()=>{
  const s=current(),t=get(s);
  const done=next(propose(s,t,100),'market-confirm');
  const second=T.starterTargets(done).find(o=>o.id==='ROU:5:1:p4');
  assert.equal(second.starterFloor,95);
  assert.ok(!T.starterTargets(s).some(o=>o.id===second.id));
  const raw=C.pack(done);
  assert.throws(()=>propose(done,second,90),/budget/);
  assert.equal(C.pack(done),raw);
  const noFree=structuredClone(s);
  noFree.marketBasic.free=noFree.marketBasic.free.filter(p=>p.role!==t.role);
  assert.equal(get(noFree).reason,'noAgent');
  assert.equal(get(noFree).quote,null);
});
