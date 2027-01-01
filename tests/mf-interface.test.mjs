import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const src=readFileSync(new URL('../js/mf-interface.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../css/mf-interface.css',import.meta.url),'utf8');
function fixture(value=null,blocked=false){
 const writes=[];const document={readyState:'loading',documentElement:{dataset:{},style:{}},addEventListener(){},querySelectorAll(){return []}};
 const window={document,localStorage:{getItem(){if(blocked)throw Error('blocked');return value;},setItem(k,v){if(blocked)throw Error('blocked');writes.push([k,v]);}},requestAnimationFrame(){}};
 runInNewContext(src,{window});return {window,writes,api:window.MFInterface};
}
test('eight themes retain all seven approved IDs and default',()=>{const {api,window}=fixture();assert.deepEqual([...api.themes],['classic','modern','mobile','elite','minimal','retro','stadium','compact']);assert.equal(api.names[7],'Compact Manager');assert.equal(api.get(),'modern');assert.equal(window.document.documentElement.dataset.mfInterface,'modern');for(const theme of api.themes)assert.ok(css.includes(`data-mf-interface="${theme}"`));});
test('each theme persists only its own preference, independently of saves',()=>{const {api,window,writes}=fixture();for(const theme of api.themes){assert.equal(api.set(theme),theme);assert.equal(window.document.documentElement.dataset.mfInterface,theme);assert.deepEqual(writes.at(-1),['mf.interface.theme.v1',theme]);assert.equal(fixture(theme).api.get(),theme);}});
test('invalid saved or requested theme falls back to modern',()=>{const {api}=fixture('bad');assert.equal(api.get(),'modern');assert.equal(api.set('bad'),'modern');});
test('storage failure keeps selection in memory',()=>{const {api,writes}=fixture(null,true);assert.equal(api.set('elite'),'elite');assert.equal(api.get(),'elite');assert.equal(writes.length,0);});
test('both assets are offline and loaded by both active pages',()=>{for(const asset of ['js/mf-interface.js','css/mf-interface.css']){assert.ok(pwaAssets.includes(asset));for(const page of ['index.html','start.html'])assert.ok(readFileSync(new URL('../'+page,import.meta.url),'utf8').includes(asset));}});
