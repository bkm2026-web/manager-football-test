import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('css/mfw-uds.css');
test('UDS-01 loads after live CX in both entry pages and is cached',()=>{
 const index=read('index.html'),start=read('start.html');
 assert.equal(index,start);
 for(const page of [index,start]){assert.ok(page.indexOf('css/mfw-uds.css?v=')>page.indexOf('css/mfw-cx-live.css?v='));}
 assert.ok(pwaAssets.includes('css/mfw-uds.css'));
 assert.ok(read('sw.js').includes(createHash('sha256').update(css).digest('hex')));
});
test('UDS-01 uses theme tokens and scopes management controls without match layout mutation',()=>{
 for(const token of ['bg','surface','text','muted','line','accent','on-accent','good','bad','warning','panel-radius','control-radius'])assert.ok(css.includes('--mfw-uds-'+token+':'));
 for(const marker of ['.r251032-market-rail','[data-mfw-sqx]','[data-mfw-center-direct]','[data-mfw-comp-cx]','[data-mfw-inbox-cx]','[data-mfw-academy-cx]','[data-mfw-campus-cx]','[data-mfw-staff-sorted]'])assert.ok(css.includes(marker));
 assert.ok(css.includes('[aria-selected=true]')&&css.includes('[aria-pressed=true]')&&css.includes(':focus-visible'));
 assert.doesNotMatch(css,/#[0-9a-f]{3,8}\b/i);
 assert.doesNotMatch(css,/^\s*(?:display|grid-template[^:]*|height|min-height|width|overflow|position|padding|margin):/m);
 assert.doesNotMatch(css.split('/* UDS-02')[0],/mfw-match-prep|mfw109-room|r24120-tactics|match-centre/);
});
