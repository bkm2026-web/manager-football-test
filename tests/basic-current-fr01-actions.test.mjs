import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
test('FR01B: explicit career actions have a dispatch path',()=>{
 const start=ui.indexOf("panel.addEventListener('click',async e=>{const b=e.target.closest('[data-r23-act]')");
 assert.ok(start>=0);
 const dispatch=ui.slice(start,ui.indexOf("panel.addEventListener('pointerdown'",start));
 const entry=ui.slice(ui.indexOf("entry.addEventListener('click'"),start);
 const actions=new Set([...ui.matchAll(/\bbutton\('([a-z][a-z0-9-]*)'/g),...ui.matchAll(/data-r23-act="([a-z][a-z0-9-]*)"/g)].map(m=>m[1]));
 assert.ok(actions.size>=60);
 assert.deepEqual([...actions].filter(a=>!dispatch.includes("'"+a+"'")&&!entry.includes("'"+a+"'")),[]);
});
test('FR01B: historic cup links always open competition data, not a match',()=>{
 const start=ui.indexOf('function fr01ContextDestination('),end=ui.indexOf('function fr01RevealFocus(',start);
 const route=new Function(ui.slice(start,end)+';return fr01ContextDestination;')();
 assert.equal(route('cup'),'table');assert.equal(route('finance'),'finance');assert.equal(route('captain'),'squad');assert.equal(route('sponsor'),'club');assert.equal(route('unknown'),null);
 assert.doesNotMatch(ui,/if\(sameCup\)destination='match'/);
 assert.match(ui,/history\?\.find\(h=>h.season===options.season\)/);
 assert.match(ui,/country:s.country,region:C.competitionRegion\(s.country\),year:options.season\?\?null,view:'matches'/);
});
test('FR01B: context focus reveals workspace and maps compact select to visible trigger',()=>{
 const start=ui.indexOf('function fr01RevealFocus('),end=ui.indexOf('function openContext(',start);
 const trace=[];
 const target={classList:{contains:()=>false},closest:()=>null,getClientRects:()=>[1],matches:()=>true,focus:()=>trace.push('focus'),scrollIntoView:()=>trace.push('scroll')};
 const el={matches:q=>q.includes('select'),closest:()=>null,classList:{contains:k=>k==='r251031-native-select'},nextElementSibling:target,disabled:false};
 const focus=new Function('root',ui.slice(start,end)+';return fr01RevealFocus;')({MFWWorkspace:{reveal:e=>trace.push(e===el?'reveal-select':'reveal-target')}});
 assert.equal(focus(el),true);assert.deepEqual(trace,['reveal-select','reveal-target','focus','scroll']);
 target.getClientRects=()=>[];el.getClientRects=()=>[];assert.equal(focus(el),false);
});
