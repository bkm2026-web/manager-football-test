import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {pwaAssets} from '../scripts/pwa-release.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const ui=read('js/r23-manager-ui.js'),css=read('css/mfw-home-cx.css');
const dashboard=ui.slice(ui.indexOf('function dashboard(s){'),ui.indexOf('function messagesPanel(s)'));
const choose=new Function(ui.slice(ui.indexOf('function uat13PriorityActions('),ui.indexOf('function uat13CashAfterDue('))+';return uat13PriorityActions;')();
test('UCX-05 preserves all nine routes and actual data',()=>{
 assert.deepEqual([...dashboard.matchAll(/\$\{tile\('([^']+)'/g)].map(m=>m[1]),['match','league','squad','finance','market','inbox','campus','academy','staff']);
 for(const marker of ['data-mfw-ucx-home','data-mfw-home-priority-count','C.table(s)','C.overview(s)','C.finance(s)','C.availability(s,p.id)','M.quality(p)','C.marketStatus(s)','cpxProgressAdvice(s','cpxSquadNote(analysis)','cpxProgressHomeNote(objective,careerTracks)','data-home-ovr','data-home-watch','data-home-unread'])assert.ok(dashboard.includes(marker),marker);
 assert.doesNotMatch(dashboard,/C\.command/);
 assert.ok(dashboard.includes("tr('Nicio acțiune urgentă','No urgent actions')"));
 new Function(ui);
});
test('UCX-05 existing priority ordering, phase and delegation',()=>{
 const groups=['market','sponsor','contracts','training','availability','finance','cup-result'].map(kind=>({kind}));
 assert.deepEqual(choose(groups,false,false).visible.map(x=>x.kind),['finance','availability','contracts']);
 assert.deepEqual(choose(groups,true,true).visible.map(x=>x.kind),['finance','contracts','availability']);
 assert.equal(choose([{kind:'market'}],false,false).visible.length,0);
});
test('UCX-05 final UDS-aware stylesheet is in PWA inventory',()=>{
 const page=read('index.html');
 assert.equal(page,read('start.html'));
 assert.ok(page.indexOf('css/mfw-home-cx.css?v=')>page.indexOf('css/mfw-uds.css?v='));
 assert.ok(pwaAssets.includes('css/mfw-home-cx.css'));
 assert.ok(read('sw.js').includes(createHash('sha256').update(css).digest('hex')));
 assert.ok(css.includes("grid-template-columns:repeat(15,minmax(0,1fr))"));
 assert.ok(css.includes("grid-template-areas:'match match match match match match match match match match priorities priorities priorities priorities priorities' 'league league league league league squad squad squad squad squad finance finance finance finance finance' 'market market market campus campus campus academy academy academy staff staff staff inbox inbox inbox'"));
 assert.ok(css.includes('var(--mfw-uds-surface)'));
 assert.doesNotMatch(css,/\[data-r2482-screen=match\]|\[data-mfw-visual-section=match\]|#[0-9a-f]{3,8}\b/i);
});
