import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';
import Market from '../js/r24-market.js';
import Finance from '../js/r24-finance.js';
import Squad from '../js/r24-squad.js';
import GSCM from '../scripts/gscm-v1.cjs';

const options = {country:'ROU', seed:7, manager:'QA', name:'Club QA', color:'#15803d',
  globalCapitalVersion:1, globalEconomyVersion:1, inauguralWorldVersion:1, nationalBlockVersion:5,
  clubAppealVersion:1, tacticDepthVersion:1, balanceCD:1, tacticalContextVersion:1};
const start = country => C.createCurrent({...options,country,pyramidVersion:1});

test('PYR-01 · 79 associations, 395 divisions and 7900 distinct club IDs including the founder', () => {
  const full = Catalog.forCareer({pyramidVersion:1});
  assert.equal(full.length,79);
  const model = GSCM.buildModel({countries:full}, Finance, Squad);
  const ids = new Set();
  for (const c of full) {
    const names = new Set();
    assert.deepEqual(c.divisions.map(d=>d.tier),[1,2,3,4,5]);
    for (const d of c.divisions) {
      assert.equal(d.clubs.length,20);
      for (const club of d.clubs) {
        ids.add(club.id);
        names.add(club.name.toLowerCase());
        assert.equal(Market.globalOpeningCapital(c.code,club.id,{pyramidVersion:1}),model.existing(c.code,club.id).capital);
      }
    }
    assert.equal(names.size,100);
    const home = Catalog.forCareer({country:c.code,pyramidVersion:1});
    assert.equal(home.filter(x=>x.code!==c.code && full.includes(x)).length,78);
    assert.deepEqual(home.find(x=>x.code===c.code).divisions.map(d=>d.clubs.length),[20,20,20,20,19]);
  }
  assert.equal(ids.size,7900);
});

test('PYR-01 · every association starts in D5 with 38 rounds and no byes', () => {
  for (const {code} of Catalog.countries) {
    const s = start(code);
    assert.equal(s.tier,5,code);
    assert.deepEqual(s.journey.divisions.map(d=>d.ids.length),[20,20,20,20,20],code);
    assert.equal(new Set(s.journey.divisions.flatMap(d=>d.ids)).size,100);
    assert.equal(s.journey.inactive.length,80);
    assert.equal(Object.keys(s.marketBasic.aiFunds).length,99);
    assert.equal(s.schedule.length,38);
    const matches = new Set();
    for (const round of s.schedule) {
      const teams = new Set(round.flatMap(f=>[f.home,f.away]));
      assert.equal(round.length,10);
      assert.equal(teams.size,20);
      assert.ok(teams.has(C.USER));
      for (const f of round) matches.add(f.home+'|'+f.away);
    }
    assert.equal(matches.size,380);
  }
});

test('PYR-01 · old and new careers can be interleaved, compacted and restarted', () => {
  const old = C.createCurrent(options), raw = C.pack(old);
  const modern = start('ROU');
  assert.equal(old.tier,4);
  assert.equal(old.teams.length,13);
  assert.equal(C.worldAdvanced(modern).clubs,7900);
  assert.equal(C.worldAdvanced(modern).divisions,395);
  assert.equal(C.pack(C.unpack(raw)),raw);
  const packed = C.pack(modern);
  assert.equal(C.pack(Slots.decode(Codec.compress(packed))),packed);
  assert.throws(()=>C.validate({...modern,pyramidVersion:2}));
  assert.throws(()=>C.validate({...modern,pyramidVersion:undefined}));
  assert.throws(()=>C.validate({...old,pyramidVersion:1}));
  for (const game of [modern,old]) {
    const db = new Map(), slot = Slots.forSlot({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},1);
    const saved = slot.commit(null,game);
    const reset = slot.restart(saved.raw,true,true).state;
    assert.equal(reset.tier,game.tier);
    assert.equal(reset.teams.length,game.teams.length);
    assert.equal(reset.pyramidVersion,game.pyramidVersion);
  }
});

test('PYR-01 · season rollover exchanges two clubs on each boundary in all 79 countries', () => {
  let s = start('ENG');
  const first = C.pack(s);
  for (let steps=0; C.seasonNumber(s)===1; steps++) {
    assert.ok(steps<200);
    s = C.commandCurrent(s,C.simulationStep(s).action || C.progression(s).action);
  }
  s = C.unpack(C.pack(s));
  assert.equal(C.seasonNumber(s),2);
  assert.equal(C.worldAdvanced(s).lastPromotions,78*4*2);
  const started = C.unpack(first);
  for (const {code} of Catalog.countries) {
    const expected = new Map(), current = new Map();
    for (let tier=1;tier<=5;tier++) {
      const initial = C.competitionWorldLeague(started,code,1,tier);
      const table = C.leagueView(s,code,1,tier).rows;
      const next = C.competitionWorldLeague(s,code,2,tier);
      assert.equal(initial.rounds.length,38);
      assert.equal(next.rounds.length,38);
      assert.equal(next.clubs.length,20);
      assert.equal(next.promotionPlaces,tier===1?0:2);
      assert.equal(next.relegationPlaces,tier===5?0:2);
      assert.deepEqual(new Set(table.map(t=>t.id)),new Set(initial.clubs.map(t=>t.id)));
      table.forEach((t,i)=>{
        assert.equal(t.p,38);
        expected.set(t.id, tier>1 && i<2 ? tier-1 : tier<5 && i>=18 ? tier+1 : tier);
      });
      for (const c of next.clubs) current.set(c.id,tier);
    }
    assert.equal(current.size,100);
    assert.deepEqual(current,expected,code);
  }
});
