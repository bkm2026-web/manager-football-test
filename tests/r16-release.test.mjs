import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
test('R16 archive suite includes cloud, offline, Master; strict unit retains historical migrations',()=>{
 const {scripts}=JSON.parse(read('package.json'));
 assert.match(scripts['test:unit:archive'],/r14-3-cloud-resilience\.test\.mjs/);
 assert.match(scripts['test:unit:archive'],/npm run test:offline/);
 assert.match(scripts['test:unit:archive'],/npm run test:master/);
 assert.match(scripts['test:master'],/master-r16-staff\.test\.mjs/);
 assert.match(scripts['test:unit'],/npm run test:migration/);
 assert.match(scripts['test:migration'],/save-compatibility\.test\.mjs/);
 assert.match(scripts.test,/npm run test:browser/);
});
test('R16 first steps and saving/help manual lessons are translated without mutating source text',()=>{
 const source=read('js/ui.js');const a=source.indexOf('const manual175='),b=source.indexOf('function manualCount175',a);
 const definitions=source.slice(a,b).split('\n').filter(l=>l.startsWith('const manual175=')||l.startsWith('manual175.push')).join('\n');
 const rows=vm.runInNewContext(definitions+'\nmanual175');const selected=rows.filter(r=>['Primii pași','Salvări și ajutor'].includes(r[0]));
 assert.equal(selected.length,7);assert.match(selected[0][5],/ultima divizie disponibilă din țara aleasă/);assert.doesNotMatch(selected[0][5],/obligatoriu în Liga 4 România/);
 const c=vm.createContext({navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}}});vm.runInContext(read('js/mf-i18n.js'),c);
 for(const row of selected)for(const i of [0,1,4,5,6]){assert.notEqual(c.MFI18n.translate(row[i],'en'),row[i]);assert.equal(c.MFI18n.translate(row[i],'ro'),row[i]);}
 const html=source.slice(source.indexOf('function manualHTML175'),source.indexOf('// Manual integrated'));
 for(const i of [1,4,5,6])assert.ok(html.includes('manualText175(x['+i+'])'));
});
test('R16 current docs distinguish export from suspended activation and restoration',()=>{
 const text=read('README.md').split('## Arhivă istorică')[0];
 assert.match(text,/Restaurare demo\*\* este suspendat/);assert.match(text,/World Studio Full Control\*\* este suspendat/);assert.match(text,/Activările noi sunt suspendate/);
 for(const f of ['index.html','start.html'])assert.match(read(f),/name="mf-store-mode" content="catalog"/);
});
