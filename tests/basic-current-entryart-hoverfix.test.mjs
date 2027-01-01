import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('ENTRYART hoverfix eliminates the old welcome fallback and pins the same 3D image across interactive states',()=>{
 const base=read('css/r23-manager.css').split('/* R24.9 - visual signature')[1].split('#r23-entry .r249-hero::before')[0];
 assert.ok(base.includes("url('../assets/mfw-match-tunnel-3d.webp')"));
 assert.ok(!base.includes('mfw-tunnel.svg'));
 const entry=read('css/mfw-career-cx.css').split('/* ENTRYART-01-HOVERFIX:')[1];
 assert.ok(entry.includes('[data-mfw-game-identity]:is(:hover,:focus-visible,:focus-within,:active)'));
 assert.ok(entry.includes("background-image:url('../assets/mfw-match-tunnel-3d.webp')!important;"));
 const home=read('css/mfw-home-cx.css');
 assert.ok(home.includes('[data-mfw-home-tile=match]:not(:disabled):hover {\n  background-color:'));
 assert.ok(home.includes('[data-mfw-home-match-art=true]:is(:hover,:focus-visible,:focus-within,:active)'));
 assert.ok(read('scripts/check-mfw-cx-final.py').includes("assert_art_hover(p,hero"));
 /* STAB-01: release IDs no longer chain patch tags; the page release must match the service worker. */{const rel=read('index.html').match(/name="mf-release" content="([a-z0-9.-]+)"/)[1];assert.ok(read('sw.js').includes('const RELEASE = '+JSON.stringify(rel)+';'));}
 assert.equal(read('index.html'),read('start.html'));
});
