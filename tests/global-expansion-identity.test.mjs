import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const records=JSON.parse(read('catalog/expansion-identity.json'));
const editor=read('js/world-editor.js');
const norm=s=>s.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
test('all expansion aliases preserve engine keys and have attributed shared locality',()=>{
 const ctx=createEngineContext(read('js/engine.js'));
 const clubs=JSON.parse(vm.runInContext('JSON.stringify(globalExpansionInventory().flatMap(l=>l.clubs))',ctx));
 const rows=new Map(read('catalog/geonames-v1.tsv').trimEnd().split('\n').slice(1).map(l=>{const r=l.split('\t');return [r[4],r]}));
 const reserved=new Set([...rows.values()].flatMap(r=>[norm(r[4]),norm(r[5])]));
 for(const [,label] of JSON.parse(editor.match(/const nationalIdentity = new Map\((\[[\s\S]*?\])\);/)[1]))reserved.add(norm(label));
 const map=new Map(JSON.parse(editor.match(/const expansionIdentity = (\[[\s\S]*?\]);/)[1]));
 assert.equal(records.length,228);assert.equal(map.size,228);
 assert.deepEqual(new Set(records.map(r=>r.key)),new Set(clubs.map(c=>c.key)));
 for(const r of records){const src=rows.get(r.source_engine_name);assert.equal(src[0],r.association);assert.equal(src[6],r.locality);assert.equal(src[7],r.geonames_id);assert.equal(src[15],'small_populated_place');assert.equal(r.status,'shared_locality');assert.equal(clubs.find(c=>c.key===r.key).name,r.engine_name);assert.equal(map.get(r.engine_name),r.display_name);assert.ok(!reserved.has(norm(r.display_name)));reserved.add(norm(r.display_name));assert.ok(r.display_name.length<=48);}
});
