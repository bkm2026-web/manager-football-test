import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { createEngineContext } from '../scripts/engine-harness.mjs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const normalize = name => name.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

test('GeoNames catalog covers every standard club using unchanged engine keys', () => {
  const [header, ...lines] = read('catalog/geonames-v1.tsv').trimEnd().split('\n');
  const columns = header.split('\t');
  const records = lines.map(line => Object.fromEntries(line.split('\t').map((value, i) => [columns[i], value])));
  const sources = JSON.parse(read('catalog/geonames-v1-sources.json'));
  const context = createEngineContext(read('js/engine.js'));
  const inventory = JSON.parse(vm.runInContext(`JSON.stringify(WORLD_DRAFT_2917.map(row=>[
    row[1],row[1]==='ROU'?RO_DRAFT_2917.map(d=>d.map(t=>t[0])):[row[4],...(row[5]?[row[5][2]]:[])]
  ]))`, context));
  const overlay = read('js/world-editor.js').match(/\/\/ BEGIN GENERATED GEONAMES ALIASES([\s\S]+?)\/\/ END GENERATED GEONAMES ALIASES/);
  const labels = new Map(overlay[1].trim().split('\n').slice(1, -1).map(line => JSON.parse(line.trim().slice(0, -1))));
  const initialNames = new Set(records.map(r => normalize(r.engine_name)));
  const seen = new Set();
  const ids = new Set();
  const associationCodes = new Set();
  assert.equal(inventory.length, 79);
  assert.equal(records.length, 2362);
  assert.equal(labels.size, records.length);
  for (const row of records) {
    const divisions = inventory.find(([code]) => code === row.association)[1];
    associationCodes.add(row.association);
    assert.equal(divisions[row.division - 1][row.position - 1], row.engine_name);
    assert.equal(labels.get(row.engine_name), row.display_name);
    assert.match(row.geonames_id, /^\d+$/);
    assert.ok(!ids.has(row.geonames_id));
    ids.add(row.geonames_id);
    const label = normalize(row.display_name);
    assert.ok(!seen.has(label) && !initialNames.has(label));
    seen.add(label);
    assert.ok(row.locality && ['FC', 'AFC', 'SC'].some(prefix => row.display_name === prefix + ' ' + row.locality));
    assert.match(sources.sha256[row.source_archive], /^[a-f0-9]{64}$/);
    assert.equal(row.consulted, sources.consulted);
    assert.ok(Number.isFinite(+row.latitude) && Math.abs(+row.latitude) <= 90);
    assert.ok(Number.isFinite(+row.longitude) && Math.abs(+row.longitude) <= 180);
    if (row.status === 'small_populated_place') {
      assert.equal(row.feature_code, 'PPL');
      assert.ok(+row.population >= 1 && +row.population <= 5000);
    } else {
      assert.ok(['microstate_locality', 'rural_status_pending'].includes(row.status));
    }
  }
  assert.equal(associationCodes.size, 79);
  const romania = records.filter(r => r.association === 'ROU');
  assert.deepEqual([1, 2, 3, 4].map(division => romania.filter(r => +r.division === division).length), [16, 22, 12, 12]);
  assert.ok(romania.every(r => r.country === 'RO' && r.status === 'small_populated_place'));
});
