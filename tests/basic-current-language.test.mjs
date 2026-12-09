// Current unified Basic checks; adapted from global-i18n.test.mjs. Original evidence remains intact.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../js/mf-i18n.js',import.meta.url),'utf8');
function load(stored,language){const values=new Map([['mf.global.language.v1',stored],['career','unchanged']]);const c=vm.createContext({navigator:{language},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}});vm.runInContext(source,c);return [c.MFI18n,values];}
test('locale preference and browser defaults',()=>{assert.equal(load(null,'ro-RO')[0].getLanguage(),'ro');assert.equal(load(null,'en-GB')[0].getLanguage(),'en');assert.equal(load('ro','en-GB')[0].getLanguage(),'ro');assert.equal(load('invalid','fr-FR')[0].getLanguage(),'en');});
test('language changes are separate from save storage',()=>{const [a,v]=load('ro','ro');assert.equal(a.translate('Carieră nouă'),'Carieră nouă');a.setLanguage('en');assert.equal(a.translate('Carieră nouă'),'New career');assert.equal(a.translate('79 asociații'),'79 associations');assert.equal(a.translate('FC Example'),'FC Example');assert.equal(v.get('career'),'unchanged');assert.equal(v.get(a.key),'en');a.setLanguage('ro');assert.equal(a.translate('Carieră nouă'),'Carieră nouă');});
