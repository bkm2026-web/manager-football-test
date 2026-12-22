import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url));
test('MATCHART-01: dedicated optimized WebP, pre-match only, offline inventory',()=>{
 const path='assets/mfw-match-tunnel-3d.webp',b=read(path);
 assert.equal(b.toString('ascii',0,4),'RIFF');
 assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.ok(b.length<70000);
 assert.ok(pwaAssets.includes(path));
 assert.ok(read('sw.js').toString().includes(createHash('sha256').update(b).digest('hex')));
 // Scope to the MATCHART-01 block only; later patches start with their own /* ... */ header.
 const css=read('css/mfw-cx-live.css').toString().split('/* MATCHART-01:')[1]?.split('\n/* ')[0];
 assert.ok(css);
 assert.match(css,/\[data-r2482-screen=match\] :is\(\.mfw126-prematch,\.mfw-rule3-prematch\) > \.r24102-board:not\(\.mfw109-board\)/);
 assert.ok(css.includes("url('../assets/mfw-match-tunnel-3d.webp')"));
 assert.doesNotMatch(css,/\.r2411-founder|\.mfw109-field-wrap|\.mfw-home-tile/);
});
