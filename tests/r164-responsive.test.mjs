import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('Slot metadata translation is reversible and does not change club names or identifiers',()=>{
 const c=vm.createContext({});vm.runInContext(src('js/mf-i18n.js'),c);const a=c.MFI18n;
 for(const [ro,en] of [['România · Liga 4 · Sezon 1','Romania · Division 4 · Season 1'],['Canada · Liga 2 · Sezon 125','Canada · Division 2 · Season 125'],['Bosnia și Herțegovina · Liga 1 · Sezon 42',a.translate('Bosnia și Herțegovina','en')+' · Division 1 · Season 42']]){assert.equal(a.slotSummary(ro,'en'),en);assert.equal(a.slotSummary(ro,'ro'),ro);}
 assert.equal(a.slotSummary('FC BKM Academy','en'),'FC BKM Academy');assert.equal(a.slotSummary('Începe propria poveste.','en'),'Începe propria poveste.');
});
test('Slot and full-width navigation controls have scoped responsive constraints',()=>{
 const css=src('css/game.css');assert.match(css,/\.w171slot \.w171nav\s*\{[^}]*display:grid[^}]*minmax\(0,1fr\)/);assert.match(css,/\.w171slot \.w171nav > \.btn:only-child\s*\{grid-column:1\/-1/);assert.match(css,/a\[data-info-route\]\.btn\s*\{box-sizing:border-box/);assert.match(css,/#playbar \.pbt small,#playbar \.pbt b\s*\{white-space:normal/);
});
