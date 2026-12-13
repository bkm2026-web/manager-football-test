import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
test('FR01C: individual duties use one presentation mapping in choices and events',()=>{
 const start=ui.indexOf('const dutyLabel='),end=ui.indexOf('\nfunction eventText',start);
 assert.ok(start>=0&&end>start);
 const load=new Function('tr',ui.slice(start,end)+';return dutyLabel;');
 const ids=['balanced','support','attack','defend','unknown'];
 assert.deepEqual(ids.map(load((ro,en)=>ro)),['Echilibrat','Susținere','Atac','Apărare','Necunoscută']);
 assert.deepEqual(ids.map(load((ro,en)=>en)),['Balanced','Support','Attack','Defend','Unknown']);
 assert.match(ui,/Individual duty'\)\}: \$\{esc\(dutyLabel\(e\.to\)\)\}/);
 assert.match(ui,/\$\{esc\(dutyLabel\(v\)\)\}<\/option>/);
});
test('FR01C: U20 standings header and compact profile use distinct localized information',()=>{
 assert.ok(ui.includes("<th>${tr('Pct','Pts')}</th>"));
 const fragment=ui.match(/<p class="r23-note" data-fr01c-youth-attributes>(.*?)<\/p>/)?.[1];
 assert.ok(fragment);
 assert.ok(fragment.includes('attrsFor(v.player)'));
 assert.ok(!fragment.includes('v.player.name')&&!fragment.includes('v.wage'));
 assert.ok(ui.includes('additional wage / 30 days'));
});
