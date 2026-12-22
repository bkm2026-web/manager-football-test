import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('ROUTECX-01 uses real management route ownership, never Match or save mutations',()=>{
 const js=read('js/r25-ui-workspace.js'),sheet=read('css/mfw-route-cx.css');
 // MATCHART-03 and delegation share a stylesheet with the management routes.
 // Keep the route isolation checks and verify the separate scopes explicitly.
 const [css,scene]=sheet.split('/* MATCHART-03:');
 assert.ok(scene);
 assert.doesNotMatch(scene,/\[data-mfw-route-cx|\[data-mfw-visual-section=match\]/);
 const selectors=scene.split('\n').map(l=>l.trim()).filter(l=>l.startsWith('html:root'));
 for(const line of selectors){
  assert.ok(line.startsWith('html:root body.mf-manager-only #r23-panel '));
  assert.match(line,/\[data-final-scene\]|\[data-r24102-state=final\]|\.mfw-final-scene \[data-final-replay\]|#r24101-tools \.mfw-(?:uat08-delegation-tasks|ax12-delegation-row)/);
 }
 assert.equal(scene.match(/\[data-r2482-screen=match\]/g)?.length,1);
 assert.ok(scene.includes('[data-r2482-screen=match] [data-r24102-state=final]>.r24102-board:not(.mfw109-board)'));
 new Function(js);
 assert.ok(js.includes("if(!['squad','market','finance','table','club','messages'].includes(key))return;"));
 assert.ok(js.includes('d.dataset.mfwRouteCx=key'));
 assert.ok(js.includes('compactShortcuts(panel);markRouteCX(panel);'));
 // The world chronology is also isolated by an explicit, unique component marker.
 assert.ok(css.split('\n').filter(l=>l.startsWith('html:root')).every(l=>l.includes('[data-mfw-route-cx]')||/^html:root body\.mf-manager-only #r23-panel \.mfw-cc2-panel\[data-mfw-world-chronology\]>\.mfw-cc2-filters(?:>label(?::last-child)?| select(?::focus-visible)?)?\{$/.test(l)));
 assert.ok(css.includes('var(--mfw-uds-panel-radius)'));
 assert.ok(css.includes('var(--mfw-uds-dialog-radius)'));
 assert.ok(css.includes('table-layout:fixed!important'));
 assert.ok(css.includes('(max-height:500px)'));
 assert.ok(css.includes('(min-width:1024px)'));
 assert.doesNotMatch(css,/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]/);
 for(const id of ['due','recurring','reserve'])assert.ok(js.includes("id:'"+id+"'"));
});
test('ROUTECX-01 PWA loads the new shared route contract after desktop and inventories it',()=>{
 const html=read('index.html'),css=read('css/mfw-route-cx.css');
 assert.equal(html,read('start.html'));
 assert.ok(html.indexOf('css/mfw-route-cx.css?v=')>html.indexOf('css/mfw-desktop-cx.css?v='));
 /* STAB-01: release IDs no longer chain patch tags; the page release must match the service worker. */{const rel=read('index.html').match(/name="mf-release" content="([a-z0-9.-]+)"/)[1];assert.ok(read('sw.js').includes('const RELEASE = '+JSON.stringify(rel)+';'));}
 assert.ok(pwaAssets.includes('css/mfw-route-cx.css'));
 assert.ok(read('sw.js').includes(createHash('sha256').update(css).digest('hex')));
 const audit=read('scripts/check-mfw-cx-final.py');
 assert.ok(audit.includes("expected={'match':'match','league':'table','squad':'squad','finance':'finance','market':'market','inbox':'messages','campus':'club','academy':'club','staff':'squad'}"));
 assert.ok(audit.includes("home_route_audit(p,method,case)"));
});
