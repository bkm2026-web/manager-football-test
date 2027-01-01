import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const api=new Function(read('js/r25-manage-workspace.js')+';return globalThis.MFWManageWorkspace;')();
const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const button=(act,label,primary=false,attrs='')=>'<button data-r23-act="'+act+'" '+attrs+'>'+esc(label)+'</button>';
const actions=s=>[...s.matchAll(/data-mfw-ucx-action="([^"]+)"/g)].map(m=>m[1]);
const pages=s=>[...s.matchAll(/data-r251032-page="([^"]+)"/g)].map(m=>m[1]);
test('UCX-06 real actions and at most three career pages, RO/EN',()=>{
 for(const lang of ['ro','en']){
  const opts={tr:(ro,en)=>lang==='ro'?ro:en,esc,button,storageHtml:'<div data-storage></div>',summary:{name:'<QA>',slotId:1}};
  const current=api.render(opts);
  assert.deepEqual(actions(current),['export','cloud','restart','delete']);
  assert.deepEqual(pages(current),['overview','storage']);
  assert.ok(current.includes('data-r23-act="google-connect" data-fr02-google-launch data-mfw-ucx-google'));
  assert.ok(current.includes('&lt;QA>'));
  const previous=api.render({...opts,recoveryHtml:'<div data-recovery></div>'});
  assert.deepEqual(pages(previous),['overview','storage','restore']);
  const damaged=api.render({...opts,damaged:true,recoveryHtml:'<div data-recovery></div>'});
  assert.deepEqual(actions(damaged),['restore','delete']);
  assert.deepEqual(pages(damaged),['overview','restore']);
  assert.ok(!damaged.includes('data-mfw-ucx-google'));
 }
});
test('UCX-06 PWA and isolated layout scope',()=>{
 const css=read('css/mfw-career-cx.css'),html=read('index.html');
 assert.equal(html,read('start.html'));
 assert.ok(html.indexOf('css/mfw-career-cx.css?v=')>html.indexOf('css/mfw-home-cx.css?v='));
 assert.ok(pwaAssets.includes('css/mfw-career-cx.css'));
 assert.ok(read('sw.js').includes(createHash('sha256').update(css).digest('hex')));
 assert.ok(css.includes('var(--mfw-uds-surface)'));
 assert.doesNotMatch(css.split('/* ENTRYART-01:')[0],/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]|#[0-9a-f]{3,8}\b/i);
 const workspace=read('js/r25-ui-workspace.js');
 assert.ok(!workspace.includes("||(key==='manage'&&"));
 assert.ok(workspace.includes("key==='finance:main'&&pages.length===2"));
 new Function(workspace);
});
