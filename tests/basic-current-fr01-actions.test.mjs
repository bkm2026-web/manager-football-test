import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
// FR04A: check exact dispatch cases, not arbitrary mentions of an action in a handler.
function section(start,end){
 const i=ui.indexOf(start),j=ui.indexOf(end,i+start.length);
 assert.ok(i>=0&&j>i,'Missing action handler: '+start);
 return ui.slice(i,j);
}
function cases(source){
 return new Set([...source.matchAll(/\ba==='([a-z][a-z0-9-]*)'/g),...source.matchAll(/\bdataset\.r23Act==='([a-z][a-z0-9-]*)'/g)].map(m=>m[1]).concat([...source.matchAll(/\[((?:'[a-z][a-z0-9-]*',?)+)\]\.includes\(a\)/g)].flatMap(m=>[...m[1].matchAll(/'([^']+)'/g)].map(x=>x[1]))));
}
function actions(helper,attr){
 return new Set([...ui.matchAll(new RegExp('\\b'+helper+"\\('([a-z][a-z0-9-]*)'",'g')),...ui.matchAll(new RegExp(attr+'="([a-z][a-z0-9-]*)"','g'))].map(m=>m[1]));
}
test('FR04A: literal and dynamic career actions have explicit dispatch cases',()=>{
 const dispatch=section("panel.addEventListener('click',async e=>{const b=e.target.closest('[data-r23-act]')","panel.addEventListener('pointerdown'");
 const entry=section("entry.addEventListener('click'","panel.addEventListener('submit'");
 const known=actions('button','data-r23-act');
 // These are the non-literal button expressions used by the current renderers.
 // An unfamiliar expression requires classification; do not silently ignore it.
 const dynamic={
  "t.agreed?'market-confirm':'market-counter'":['market-confirm','market-counter'],
  "o.clubId?'market-buy':'market-free'":['market-buy','market-free'],
  a:['cup-kickoff','kickoff'],
  "cup?a:'start'":['cup-kickoff','start'],
  action:['cup-advance','advance'],
  "cup?'cup-advance':'coach-step'":['cup-advance','coach-step'],
  "q.compact?'storage-standard':'storage-compact'":['storage-standard','storage-compact']
 };
 assert.match(ui,/function spatialKickoff\(cup\)\{const a=cup\?'cup-kickoff':'kickoff';/);
 assert.match(ui,/function matchControls\(s,t,cup\)\{const action=cup\?'cup-advance':'advance',/);
 const expressions=new Set([...ui.matchAll(/\bbutton\((?!')[^,\n]{1,120},/g)].map(m=>m[0].slice(7,-1)));
 for(const expr of expressions){
  assert.ok(Object.hasOwn(dynamic,expr),'Unclassified dynamic action: '+expr);
  for(const name of dynamic[expr])known.add(name);
 }
 const panelCases=cases(dispatch),entryCases=cases(entry);
 assert.ok(known.size>=60,'Unexpectedly small action inventory');
 for(const name of ['open','manage','google-connect'])assert.ok(entryCases.has(name),'Missing entry route '+name);
 assert.deepEqual([...known].filter(name=>name==='open'||name==='manage'?!entryCases.has(name):!panelCases.has(name)),[]);
 console.log('FR04A career action inventory:',known.size,'unique commands,',expressions.size,'dynamic expressions');
});
test('FR04A: Competition Center rendered actions have explicit dispatch cases',()=>{
 const dispatch=section("panel.addEventListener('click',e=>{const b=e.target.closest('[data-mfw129-action]')","panel.addEventListener('click',");
 const known=actions('competitionButton','data-mfw129-action');
 const dynamic=[...ui.matchAll(/\bcompetitionButton\((?!')[^,\n]{1,120},/g)].map(m=>m[0].slice('competitionButton('.length,-1));
 // The only non-literal occurrence is the helper declaration.
 assert.deepEqual(dynamic,['action']);
 assert.ok(known.size>=15);
 const routes=cases(dispatch);
 assert.deepEqual([...known].filter(name=>!routes.has(name)),[]);
 console.log('FR04A competition action inventory:',known.size,'unique commands');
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
