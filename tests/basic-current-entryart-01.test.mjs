import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('ENTRYART-01 welcome-only art, responsive landscape rules and existing offline asset',()=>{
 const css=read('css/mfw-career-cx.css').split('/* ENTRYART-01:')[1];
 assert.ok(css);
 assert.ok(css.includes("url('../assets/mfw-match-tunnel-3d.webp')"));
 assert.ok(css.includes('background-size:cover!important'));
 assert.ok(css.includes('align-items:flex-end!important'));
 assert.ok(css.includes('(min-width:1000px) and (min-height:501px)'));
 assert.ok(css.includes('(max-height:500px)'));
 assert.ok(css.split('\n').filter(l=>l.startsWith('html:root')).every(l=>l.includes('#r23-entry.r251032-entry[data-mfw-entry-mode')));
 assert.ok(pwaAssets.includes('assets/mfw-match-tunnel-3d.webp'));
 assert.equal(read('index.html'),read('start.html'));
 /* STAB-01: release IDs no longer chain patch tags; the page release must match the service worker. */{const rel=read('index.html').match(/name="mf-release" content="([a-z0-9.-]+)"/)[1];assert.ok(read('sw.js').includes('const RELEASE = '+JSON.stringify(rel)+';'));}
});
