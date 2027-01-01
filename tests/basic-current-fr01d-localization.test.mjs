import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
test('FR01D: pending UI errors are evaluated in the current locale on repaint',()=>{
 const assignments=[...ui.matchAll(/\berror=(?!'')([^;\n]{0,400})/g)];
 assert.ok(assignments.length>=12);
 assert.ok(assignments.every(m=>m[1].startsWith('()=>')||m[1].startsWith('loadFailed?()=>')));
 const line=ui.split('\n').find(l=>l.startsWith('const errorLabel='));
 let locale='ro';
 const get=new Function('tr',line+';return ()=>errorLabel(Error("budget"));')((ro,en)=>locale==='ro'?ro:en);
 assert.equal(get(),'Fonduri insuficiente în cont.');
 locale='en';
 assert.equal(get(),'Insufficient cash in the club account.');
 locale='ro';
 assert.equal(get(),'Fonduri insuficiente în cont.');
 assert.ok(ui.includes('esc(error())'));
 assert.ok(ui.includes('msg.textContent=error()'));
});
test('FR01D: captain information is optional and the selection is the single name source',()=>{
 const tools=ui.slice(ui.indexOf('function managerTools('),ui.indexOf('function managerInbox('));
 assert.equal((tools.match(/data-r247d-captain/g)||[]).length,1);
 assert.ok(tools.includes('q.captain===p.id'));
 assert.ok(!tools.includes('Selected captain:'));
 assert.ok(tools.includes("cx3Info(tr('Ce rol are căpitanul?','What does the captain do?')"));
 assert.ok(tools.includes('106%'));
});
