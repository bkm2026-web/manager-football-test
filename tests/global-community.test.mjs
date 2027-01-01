import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../js/mf-community.js',import.meta.url),'utf8');
const ctx=vm.createContext({});vm.runInContext(src,ctx);const api=ctx.MFCommunity7;
test('public summary excludes private identifiers and balances',()=>{const r=api.build({teams:[{name:'Village FC',div:6}],country:'Anglia',season:2,club:{budget:123},mfProfileId06:'secret',managerCareer:{name:'Private name',honours:[{}]},journal171:{count:{matches:10,wins:5,promotions:1}}});assert.equal(r.trophies,1);assert.equal(r.wins,5);assert.doesNotMatch(JSON.stringify(r),/secret|Private name|budget/);assert.match(api.text(r,true),/Not verified/);});
test('sandbox and incomplete history are labelled',()=>{const r=api.build({teams:[{name:'Test',div:1}],worldEditor2913:{simulation:true}});assert.equal(r.partial,true);assert.equal(r.sandbox,true);assert.match(api.text(r,false),/Istoric parțial/);assert.match(api.text(r,true),/Sandbox/);assert.equal(api.build(null),null);});
test('career panel escapes club name and offers both actions',()=>{const c=vm.createContext({document:{addEventListener(){}},state:{teams:[{name:'<script>',div:1}]},careerHTML:()=> 'base',esc:s=>s.replaceAll('<','&lt;').replaceAll('>','&gt;')});vm.runInContext(src,c);const h=c.careerHTML();assert.match(h,/&lt;script&gt;/);assert.match(h,/data-community7="share"/);assert.match(h,/data-community7="export"/);});
