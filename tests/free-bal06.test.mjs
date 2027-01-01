import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

const profile = {country:'ROU', seed:7, name:'BAL QA', manager:'QA', color:'#15803d',
  globalCapitalVersion:1, globalEconomyVersion:1, inauguralWorldVersion:1, nationalBlockVersion:5,
  pyramidVersion:1, clubAppealVersion:1, tacticDepthVersion:1, balanceCD:1, tacticalContextVersion:1};
const make = () => C.createCurrent({...profile, recruitmentVersion:1});
const step = s => C.commandCurrent(s, C.simulationStep(s).action);
const open = s => step(step(s));

test('BAL-06 · doar carierele marcate adoptă recrutarea nouă, inclusiv după restart', () => {
  for (const change of [{recruitmentVersion:2},{pyramidVersion:undefined},{nationalBlockVersion:4},
    {globalEconomyVersion:undefined},{inauguralWorldVersion:undefined}])
    assert.throws(() => C.createCurrent({...profile,recruitmentVersion:1,...change}), /recruitmentVersion/);
  const old = C.createCurrent(profile);
  assert.equal(open(old).rosterBasic.aiDeals.length,1);
  assert.throws(() => C.validate({...old, recruitmentVersion:0}));
  for (const s of [old, make()]) {
    const db = new Map(), slot = Slots.forSlot({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},1);
    const raw = slot.commit(null,s).raw;
    assert.equal(slot.restart(raw,true,true).state.recruitmentVersion,s.recruitmentVersion);
  }
});

test('BAL-06 · același club și același jucător nu participă de două ori în fereastră', () => {
  const initial = make(), first = open(initial);
  assert.equal(first.rosterBasic.aiDeals.length,2);
  assert.equal(C.pack(first),C.pack(open(initial)));
  assert.equal(C.pack(first),C.pack(Slots.decode(Codec.compress(C.pack(first)))));
  const invalid = structuredClone(first);
  invalid.rosterBasic.aiDeals[1].id = invalid.rosterBasic.aiDeals[0].id;
  assert.throws(() => C.validate(invalid),/marketState/);
  const unmarked = structuredClone(first);
  delete unmarked.recruitmentVersion;
  assert.throws(() => C.validate(unmarked),/marketState/);
  let state = first;
  for(let i=1;i<5;i++) state = open(state);
  const clubs = new Set(), players = new Set(), days = new Map();
  for (const d of state.rosterBasic.aiDeals) {
    const pos = (days.get(d.day) || 0) + 1;
    days.set(d.day,pos);
    assert.ok(pos<=2);
    assert.equal(d.id,'ai:1:'+d.round+(pos===1?'':':'+pos));
    assert.equal(d.in.role,d.out.role);
    for(const id of [d.buyer,d.seller].filter(Boolean)){
      assert.notEqual(id,state.clubId);
      assert.ok(!clubs.has(id));
      clubs.add(id);
    }
    for(const id of [d.in.id,d.out.id]){
      assert.ok(!players.has(id));
      players.add(id);
    }
    if(pos>1){
      assert.ok(d.amount>0);
      assert.ok(state.marketBasic.aiFunds[d.buyer].balance>=0);
      assert.ok(d.in.ability-d.out.ability>=5 && d.in.ability-d.out.ability<=10);
    }
  }
});

test('BAL-06 · investițiile folosesc surplusul, protejează rezervele și respectă mandatul', () => {
  // Isolate investment eligibility from match results, using a synthetic desk.
  const s = make();
  s.round = B.transferWindows(s)[0][1]+1;
  const x = s.marketBasic;
  const [rich, poor, debt, managed, early, wages] = Object.keys(x.aiFunds);
  s.coaching = {current:{club:managed}};
  for (const id of [rich,poor,debt,managed,wages]) {
    s.worldEvolution.aiAcademies[id]=3;
    x.aiFunds[id].balance=150000;
  }
  x.aiFunds[poor].balance=8000;
  x.aiAccounts.operatingArrears[debt]=1;
  x.aiAccounts.arrears[wages]=1;
  const quote=H.campusQuote(s,'training',1);
  T.aiWindow(s);
  assert.deepEqual(x.campusEvents.map(e=>e.club),[rich]);
  assert.equal(x.campusEvents[0].cost,quote.cost);
  assert.equal(x.aiFunds[rich].balance,150000-quote.cost);
  assert.equal(H.campusLevels(s,rich).training,quote.to);
  assert.equal(H.campusLevels(s,early).training,1);
  T.aiWindow(s);
  assert.equal(x.campusEvents.length,1);
});
