import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const src=n=>readFileSync(new URL('../js/'+n,import.meta.url),'utf8');
const ctx=vm.createContext({});vm.runInContext(src('mf-i18n.js'),ctx);const a=ctx.MFI18n;
function pair(ro,en){assert.equal(a.translate(ro,'en'),en);assert.equal(a.translate(ro,'ro'),ro);}
test('R22 screenshot labels are bilingual',()=>{
 for(const [ro,en] of [['Înainte să joci','Before you play'],['Promite 3/5 meciuri','Promise 3/5 matches'],['Toate posturile','All positions'],['Portari','Goalkeepers'],['Fizic','Fitness'],['Tineri','Youth'],['Istoric','History'],['Tablou','Bracket'],['Cele mai bogate cluburi','Richest clubs'],['Cele mai valoroase loturi','Most valuable squads'],['Cei mai mulți bani câștigați','Highest prize earnings'],['Rivali','Rivals'],['În lucru','In progress'],['Obținute','Earned'],['Lot și piață','Squad and market'],['Administrare','Administration'],['Mandat','Mandate'],['Jurnal','Log'],['Maxim pe operațiune (€)','Maximum per transaction (€)'],['Toate facilitățile','All facilities'],['Credite','Loans'],['Registrul operațiunilor','Transaction ledger'],['Redresare automată: Activă','Automatic recovery: On']])pair(ro,en);
});
test('R22 dynamic templates preserve amounts, counts, and identifiers',()=>{
 for(const [ro,en] of [['Personal intern (nivel 1) · level 1 · Automat','Internal staff (level 1) · Automatic'],['Portari: 3/2 · Fundași: 7/6 · Mijlocași: 7/6 · Atacanți: 5/4','Goalkeepers: 3/2 · Defenders: 7/6 · Midfielders: 7/6 · Forwards: 5/4'],['Tur preliminar, after matchday 2','Preliminary round, after matchday 2'],['faza ligă, €3.2m','league phase, €3.2m'],['· 6,5 puncte europene ÷ 3 cluburi = 2,2.','· 6.5 European points ÷ 3 clubs = 2.2.'],['Planul automat de investiții · €34k disponibili','Automatic investment plan · €34k available'],['Datorii totale: €0. Salarii staff anualizate: €0.','Total debt: €0. Annualised staff wages: €0.'],['Limită credit €122k, dobândă 4% pe sezon, contabilizată separat.','Credit limit €122k, interest 4% per season, accounted for separately.'],['€3k/săpt.','€3k/week'],['Cheltuit prin delegare: €0 din €114k. Salariile existente nu sunt schimbate automat de plafon.','Spent through delegation: €0 of €114k. Existing wages are not automatically changed by the cap.']])pair(ro,en);
 for(const name of ['FC BKM Academy','FC Valea Borcutului','FC Ambiția','Ionuț Matei','AFC Viscri','ASD Selvatelle'])pair(name,name);
});
test('All achievement definitions have English titles and descriptions',()=>{
 const c=createEngineContext(src('engine.js'));const defs=JSON.parse(vm.runInContext('JSON.stringify(A171.map(({title,desc})=>({title,desc})))',c));
 assert.equal(defs.length,100);
 for(const {title,desc} of defs)for(const text of [title,desc]){assert.ok(text);if(text==='Centurion')assert.equal(a.translate(text,'en'),text);else assert.notEqual(a.translate(text,'en'),text,text);assert.equal(a.translate(text,'ro'),text);}
});
