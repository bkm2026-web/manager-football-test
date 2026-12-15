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
