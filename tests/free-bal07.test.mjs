import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import T from '../js/r24-market.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

const profile = {country:'ROU', seed:7, manager:'QA', name:'BAL QA', color:'#15803d',
  globalCapitalVersion:1, globalEconomyVersion:1, inauguralWorldVersion:1, nationalBlockVersion:5,
  pyramidVersion:1, clubAppealVersion:1, tacticDepthVersion:1, balanceCD:1, tacticalContextVersion:1,
  recruitmentVersion:1};
const current = () => C.createCurrent({...profile,retentionVersion:1});
const purchase = o => ({type:'market-accept',proposal:{type:'market-buy',id:o.player.id,out:null,
  mode:'expand',quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}}});

test('BAL-07 · regula este opțională, dependentă de BAL-06 și păstrată la repornire',()=>{
  for(const change of [{recruitmentVersion:undefined},{retentionVersion:0},{retentionVersion:2}])
    assert.throws(()=>C.createCurrent({...profile,retentionVersion:1,...change}),/retentionVersion/);
  const old=C.createCurrent(profile);
  assert.throws(()=>C.validate({...old,retentionVersion:0}));
  for(const s of [old,current()]){
    const raw=C.pack(s);
    assert.equal(C.pack(Slots.decode(Codec.compress(raw))),raw);
    const db=new Map(), slot=Slots.forSlot({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},1);
    const saved=slot.commit(null,s).raw;
    assert.equal(slot.restart(saved,true,true).state.retentionVersion,s.retentionVersion);
  }
});

test('BAL-07 · un portar fără acoperire rămâne la club și după urmărire sau ofertă directă',()=>{
  const old=C.createCurrent(profile), s=current();
  const o=T.view(old).offers.find(v=>v.player.id==='ROU:5:3:p1');
  const id=o.player.id, team=s.teams.find(t=>t.id===o.clubId);
  const cover=[...team.players,...s.marketBasic.free].filter(p=>p.role==='GK'&&p.id!==id);
  assert.ok(M.quality(o.player)-Math.max(...cover.map(M.quality))>3);
  assert.equal(C.commandCurrent(old,purchase(o)).marketBasic.deals.at(-1).in.id,id);
  const watched=C.commandCurrent(s,{type:'market-watch',id});
  assert.ok(watched.marketBasic.watch.includes(id));
  for(const state of [s,watched]){
    const raw=C.pack(state);
    for(const delegated of [false,true])assert.ok(!T.view(state,delegated).offers.some(v=>v.player.id===id));
    assert.throws(()=>C.commandCurrent(state,purchase(o)),/marketOffer/);
    assert.throws(()=>C.commandCurrent(state,{type:'market-propose',proposal:purchase(o).proposal}),/marketOffer/);
    assert.equal(C.pack(state),raw);
  }
});

test('BAL-07 · o rezervă la trei puncte permite vânzarea, chiar dacă liberul e mai slab',()=>{
  const s=current(),o=T.view(s).offers.find(v=>v.player.id==='ROU:5:6:p2');
  const team=s.teams.find(t=>t.id===o.clubId);
  const second=team.players.find(p=>p.role==='GK'&&p.id!==o.player.id);
  assert.equal(M.quality(o.player)-M.quality(second),3);
  const next=C.commandCurrent(s,purchase(o)), d=next.marketBasic.deals.at(-1);
  assert.ok(d.in.ability-d.aiReplacement.ability>3);
  assert.ok(next.teams.find(t=>t.id===o.clubId).players.some(p=>p.id===second.id));
  assert.equal(C.pack(C.unpack(C.pack(next))),C.pack(next));
});

test('BAL-07 · împrumutul reciproc verifică jucătorul oferit în schimb',()=>{
  const s=current(),o=T.view(s).offers.find(v=>v.loanCover>0&&v.releases.some(r=>r.loanEligible));
  const loan=out=>C.commandCurrent(s,{type:'market-loan',id:o.player.id,out,quote:o.quote});
  const weak=o.releases.find(r=>r.ability<o.loanCover);
  assert.equal(weak.loanEligible,false);
  assert.throws(()=>loan(weak.id),/marketLoan/);
  const next=loan(o.releases.find(r=>r.loanEligible).id);
  assert.equal(next.marketBasic.deals.at(-1).kind,'loan');
  C.validate(next);
});

test('BAL-07 · analiza separă rezerva promovată de jucătorul liber semnat',async()=>{
  const {saleImpact}=await import('../scripts/bal-economy.mjs');
  const s=current(),o=T.view(s).offers.find(v=>v.player.id==='ROU:5:6:p2');
  const next=C.commandCurrent(s,purchase(o)), d=next.marketBasic.deals.at(-1);
  const result=saleImpact(next,d);
  assert.equal(result.cover,46);
  assert.equal(result.loss,3);
  assert.equal(result.free,d.aiReplacement.ability);
  assert.equal(saleImpact(next,{...d,clubId:'CAN:1:1'}).foreign,true);
});
