import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const src=n=>readFileSync(new URL('../js/'+n,import.meta.url),'utf8');
const ctx=vm.createContext({});vm.runInContext(src('mf-i18n.js'),ctx);const a=ctx.MFI18n;
function translated(s){assert.notEqual(a.translate(s,'en'),s,s);assert.equal(a.translate(s,'ro'),s);}
test('Every manual lesson definition including conditional developer lessons has English text',()=>{
 const s=src('ui.js'),c=vm.createContext({});
 const first=s.match(/^const manual175=(\[.*\]);$/m);assert.ok(first);
 vm.runInContext('var lessons='+first[1],c);
 for(const m of s.matchAll(/manual175\.push\((\[.*?\])\);/g))vm.runInContext('lessons.push('+m[1]+')',c);
 const lessons=c.lessons;assert.ok(lessons.length>=82);let fields=0;
 for(const row of lessons)for(const i of [0,1,4,5,6])if(row[i]){translated(row[i]);fields++;}
 console.log('MANUAL',lessons.length,'lessons,',fields,'fields');
});
test('All tactical instruction labels, options, explanations and role labels are localizable',()=>{
 const c=createEngineContext(src('engine.js'));const data=vm.runInContext('JSON.stringify({phase:PHASE22,roles:ROLE22,presets:PRESETS22})',c);const {phase,roles,presets}=JSON.parse(data);
 const same=new Set(['Box-to-box','Libero','Normal','Standard','Zonal','Tiki-taka','Gegenpressing','Catenaccio']);let count=0;
 for(const rows of Object.values(phase))for(const [,label,opts,description] of rows)for(const s of [label,...opts.map(x=>x[1]),description])if(!same.has(s)){translated(s);count++;}
 for(const [label] of Object.values(roles))if(!same.has(label)){translated(label);count++;}
 for(const [label,,,desc] of Object.values(presets)){if(!same.has(label)){translated(label);count++;}translated(desc);count++;}console.log('TACTICS',count,'translatable fields');
});
test('League rule paragraphs preserve values and translate separate clauses',()=>{
 const ro='Etapa 4 din 22. 12 echipe. 2 echipe promovează direct, 1 retrogradează direct; fără baraj.';
 assert.equal(a.leagueText(ro,'en'),'Matchday 4 of 22. 12 teams. 2 teams promoted directly, 1 relegated directly; no play-off.');
 assert.equal(a.leagueText(ro,'ro'),ro);
});
test('Dynamic achievement, tactical, competition and decision labels retain names and numbers',()=>{
 for(const [r,e] of [['Sprijin pentru decizie LW32','LW32 decision support'],['Estimare vs. FC Ambiția','Estimate vs. FC Ambiția'],['Automat · Ionuț Matei','Automatic · Ionuț Matei'],['FC Ambiția în centrul atenției','FC Ambiția in the spotlight'],['sezonul 4','season 4'],['Urmează: faza ligă, etapa 1, după etapa 1 din campionat. Echipe din România: niciuna.','Next: league phase, matchday 1, after league matchday 1. Teams from Romania: none.']]){assert.equal(a.translate(r,'en'),e);assert.equal(a.translate(r,'ro'),r);}
 for(const name of ['FC Ambiția','Ionuț Matei','Banca Cetății','FC Valea Borcutului'])assert.equal(a.translate(name,'en'),name);
});
