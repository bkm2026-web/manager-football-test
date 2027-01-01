import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('national aliases preserve original keys and locality provenance',()=>{
 const s=read('js/world-editor.js');
 const aliases=JSON.parse(s.match(/const nationalIdentity = new Map\((\[[\s\S]*?\])\);/)[1]);
 const rows=new Map(read('catalog/geonames-v1.tsv').trimEnd().split('\n').slice(1).map(l=>{const x=l.split('\t');return [x[4],x]}));
 const labels=new Set([...rows.values()].map(x=>x[5].toLowerCase()));
 assert.equal(aliases.length,405);assert.equal(new Set(aliases.map(x=>x[0])).size,405);
 for(const [key,label] of aliases){const r=rows.get(key);assert.ok(r);assert.notEqual(r[0],'ROU');assert.ok(label.includes(r[6]));assert.ok(label.length<=48);assert.ok(!labels.has(label.toLowerCase()));labels.add(label.toLowerCase());}
});
test('expanded national player pools are unique and usable',()=>{
 const ctx=createEngineContext(read('js/engine.js'));
 const result=vm.runInContext(`JSON.stringify(['ENG','GER','ESP','ITA','FRA','BRA','ARG','JPN','POR','NED'].map(code=>[code,NAMES[code].map(a=>[a.length,new Set(a).size]),randName(code)]))`,ctx);
 for(const [code,pools,name] of JSON.parse(result)){for(const [n,u] of pools){assert.ok(n>=15,code);assert.equal(n,u);}assert.ok(name.includes(' '));}
});
