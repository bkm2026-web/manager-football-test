import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('DSK-01 desktop-only stylesheet loads after approved shared design and is cached',()=>{
 const css=read('css/mfw-desktop-cx.css'),html=read('index.html');
 assert.equal(html,read('start.html'));
 assert.ok(html.indexOf('css/mfw-desktop-cx.css?v=')>html.indexOf('css/mfw-career-cx.css?v='));
 assert.ok(pwaAssets.includes('css/mfw-desktop-cx.css'));
 assert.ok(read('sw.js').includes(createHash('sha256').update(css).digest('hex')));
 assert.ok(css.split('\n').filter(l=>l.startsWith('html:root')).every(l=>l.startsWith('html:root:is([data-mfw-layout=desktop],[data-mfw-layout=desktop-wide])')));
 assert.doesNotMatch(css,/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]|\.mfw-home-tile|#[0-9a-f]{3,8}\b/i);
 assert.ok(css.includes('--mfw-dsk-command-width:clamp(112px,8.5vw,144px)'));
 for(const marker of ['--mfw-trx-rail:var(--mfw-dsk-command-width)','--mfw-sqx-rail:var(--mfw-dsk-command-width)','--r251032-rail:var(--mfw-dsk-command-width)','--mfw-comp-rail:var(--mfw-dsk-command-width)','--mfw-inbox-rail:var(--mfw-dsk-command-width)','--mfw-academy-rail:var(--mfw-dsk-command-width)','.mfw-adaptive-player-pane','--mfw-uds-surface','--mfw-uds-control-radius'])assert.ok(css.includes(marker),marker);
});

test('DSK-NAV01: main navigation uses the unchanged Match selected style, not the solid primary fill',()=>{
 const css=read('css/mfw-desktop-cx.css'),live=read('css/mfw-cx-live.css');
 const line=css.split('\n').find(l=>l.endsWith('>.r251032-career-rail .r251032-rail-item:is([aria-selected=true],[aria-pressed=true],[aria-current=page]) {'));
 assert.ok(line);
 const block=css.slice(css.indexOf(line)+line.length).split('}')[0];
 for(const prop of ['background:var(--mfw-modern-selected)','color:var(--ink)','box-shadow:inset 0 0 0 1px var(--mfw-modern-ring)','font-weight:650']){
  assert.ok(block.includes(prop+' !important;'),prop);
  assert.ok(live.includes(prop+'!important;'),prop+' Match reference');
 }
 assert.doesNotMatch(block,/background:var\(--mfw-uds-accent\)|color:var\(--mfw-uds-on-accent\)/);
 assert.ok(read('css/r25-adaptive-workspace.css').includes('box-shadow: inset 0 -2px var(--r2482-accent);'));
});
