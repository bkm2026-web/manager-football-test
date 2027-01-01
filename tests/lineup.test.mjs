import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { before, test } from 'node:test';
import vm from 'node:vm';
import { createEngineContext } from '../scripts/engine-harness.mjs';

// 2.9.3 · Primul 11: selecția manuală e respectată, posturile rămân stabile, delegarea nu șterge fixările.
let engine;
const evaluate = expression => vm.runInContext(expression, engine, { timeout: 60_000 });

before(async () => {
  const source = await readFile(new URL('../js/engine.js', import.meta.url), 'utf8');
  engine = createEngineContext(source);
  evaluate(`
    startSyntheticCareer({ name: RO_DRAFT_2917[0][0][0], country: 'România', difficulty: 'accesibil', seed: 2917 });
    var flat29 = xi => Object.values(xi).flat();
    var fit29 = () => state.squad.filter(p => !p.inj && !p.ban);
    var top29 = g => fit29().filter(p => p.pos === g).sort((a, b) => b.ovr - a.ovr);
  `);
});

test('manual: every available selected player starts, even when the selection does not match the formation', () => {
  const r = JSON.parse(evaluate(`(() => {
    state.club.formation = '4-4-2'; state.club.manual = true;
    const pick = [...top29('P').slice(0, 1), ...top29('F').slice(0, 5), ...top29('M').slice(0, 3), ...top29('A').slice(0, 2)];
    state.club.lineup = pick.map(p => p.id);
    const xi = flat29(bestXI(state.squad)), ids = new Set(xi.map(x => x.p.id));
    return JSON.stringify({ size: xi.length, missing: pick.filter(p => !ids.has(p.id)).length,
      intruders: xi.filter(x => !state.club.lineup.includes(x.p.id)).length, off: xi.filter(x => x.off).length });
  })()`));
  assert.equal(r.size, 11);
  assert.equal(r.missing, 0, 'un jucător ales a rămas pe bancă');
  assert.equal(r.intruders, 0, 'un jucător neales a luat un loc');
  assert.equal(r.off, 1, 'fundașul în plus trebuie marcat în afara postului');
});

test('manual: fewer than 11 selected players are completed automatically, without duplicates', () => {
  const r = JSON.parse(evaluate(`(() => {
    state.club.manual = true;
    state.club.lineup = [...top29('P').slice(0, 1), ...top29('F').slice(0, 2), ...top29('M').slice(0, 2)].map(p => p.id);
    const xi = flat29(bestXI(state.squad)), ids = xi.map(x => x.p.id);
    return JSON.stringify({ size: xi.length, unique: new Set(ids).size, kept: state.club.lineup.every(id => ids.includes(id)) });
  })()`));
  assert.deepEqual(r, { size: 11, unique: 11, kept: true });
});

test('positions are deterministic and stable across matchdays for the same starters', () => {
  const r = JSON.parse(evaluate(`(() => {
    state.club.manual = true;
    state.club.lineup = flat29(bestXI(state.squad)).map(x => x.p.id);
    const where = () => Object.fromEntries(flat29(bestXI(state.squad)).map(x => [x.p.id, x.slot]));
    const a = where(), b = where();
    const same = Object.keys(a).every(id => a[id] === b[id]);
    let moved = 0, compared = 0, prev = where();
    for (let k = 0; k < 10; k++) {
      simulate(false);
      const now = where();
      for (const id in now) if (id in prev) { compared++; if (prev[id] !== now[id]) moved++; }
      prev = now;
    }
    return JSON.stringify({ same, moved, compared });
  })()`));
  assert.equal(r.same, true, 'două calcule la rând dau posturi diferite');
  assert.ok(r.compared > 50, 'prea puține comparații pentru un test relevant');
  assert.equal(r.moved, 0, 'un titular și-a schimbat postul între etape');
});

test('automatic mode: 11 unique, available starters', () => {
  const r = JSON.parse(evaluate(`(() => {
    state.club.manual = false;
    const xi = flat29(bestXI(state.squad)), ids = xi.map(x => x.p.id);
    return JSON.stringify({ size: xi.length, unique: new Set(ids).size, unavailable: xi.filter(x => x.p.inj || x.p.ban).length });
  })()`));
  assert.deepEqual(r, { size: 11, unique: 11, unavailable: 0 });
});

test('delegated selection preserves pins and does not propose the same starters again', () => {
  const result = JSON.parse(evaluate(`JSON.stringify((() => {
    const club = state.club, delegation = delegation241();
    club.manual = false;
    const slot = slots22().find(slot => slot.group === 'F');
    const original = new Set(flat29(bestXI(state.squad)).map(x => x.p.id));
    const bench = top29('F').find(p => !original.has(p.id));
    setSlot22(slot.id, 'player', bench.id);
    club.manual = true;
    club.lineup = [bench.id, ...top29('P').slice(0, 2).map(p => p.id), ...top29('F').map(p => p.id)].slice(0, 11);
    delegation.modes.lineup = 'auto';
    const proposal = staffCandidate241('lineup');
    const applied = proposal && executeStaff241(proposal);
    const xi = flat29(bestXI(state.squad));
    const result = {
      applied,
      pinKept: slotConfig22(slot).player === bench.id,
      playsThere: xi.some(x => x.p.id === bench.id && x.slot === slot.id),
      noRepeat: staffCandidate241('lineup') === null,
    };
    delegation.modes.lineup = 'manual';
    setSlot22(slot.id, 'player', '');
    return result;
  })())`));
  assert.deepEqual(result, { applied: true, pinKept: true, playsThere: true, noRepeat: true });
});

test('formation previews leave memory alone and the first minute saves the actual lineup', () => {
  const result = JSON.parse(evaluate(`JSON.stringify((() => {
    const club = state.club;
    delete club.slotMem29;
    club.manual = false;
    const lineup = flat29(bestXI(state.squad));
    startLive23();
    const untouchedBeforeKickoff = !club.slotMem29;
    const expected = Object.fromEntries(lineup.filter(x => !x.off).map(x => [x.p.id, x.slot]));
    advanceLive23(1, false, false);
    const saved = club.slotMem29[club.formation];
    return { untouchedBeforeKickoff, expected, saved, minute: state.live.minute23 };
  })())`));
  assert.equal(result.untouchedBeforeKickoff, true);
  assert.equal(result.minute, 1);
  assert.ok(Object.keys(result.expected).length > 0);
  assert.deepEqual(result.saved, result.expected);
});

test('saves stay compatible with and without the position memory', () => {
  assert.doesNotThrow(() => evaluate('validateSave(state)'));
  assert.doesNotThrow(() => evaluate(`(() => {
    const copy = JSON.parse(JSON.stringify(state)); delete copy.club.slotMem29; validateSave(copy);
  })()`));
});
