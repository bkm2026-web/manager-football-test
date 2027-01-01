const assert=require('node:assert/strict'),fs=require('node:fs');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const parts=ui.slice(ui.indexOf('function decisionStripSnapshot'),ui.indexOf('function liveApplied'));
const list=['a','b','c','d','e','f'];
const geometry=keys=>keys.map((key,i)=>({key,x:i*110,width:105}));
const label='Marin → Ene';
const {offset,snapshot,render}=Function('liveDecisions','esc','tr',parts+
 'return {offset:decisionStripOffset,snapshot:decisionStripSnapshot,render:renderLiveDecisions}')(
 ()=>[{kind:'plan',key:'press',label}],s=>s.replaceAll('"','&quot;'),a=>a);
const viewport={scrollLeft:230,clientWidth:210,getBoundingClientRect:()=>({left:35}),
 querySelectorAll:()=>geometry(list).map(({key,x,width})=>({dataset:{lbItem:key},getBoundingClientRect:()=>({left:35+x-230,right:35+x-230+width})}))};
const before=snapshot(viewport);
assert.deepEqual(before.cards.filter(c=>c.visible).map(c=>c.key),['c','d']);
assert.equal(offset(before,geometry(list),210,445,false),230);
assert.equal(offset(before,geometry(list.slice(1)),210,335,true),120);
assert.equal(offset(before,geometry(['a','b','c','e','f']),210,335,true),230);
assert.equal(offset(before,geometry([...list,'g']),210,555,false),555);
assert.equal(offset(before,geometry(['g',...list]),210,555,false),0);
assert.equal(offset(before,geometry(['a']),210,0,true),0);
const hidden={clientWidth:0};
render({}, {},hidden,before,false);
assert.ok(hidden.innerHTML.includes('<span>'+label+'</span><button'));
assert.match(hidden.innerHTML,/aria-label="Anulează Marin → Ene">×<\/button>/);
let wheel;
const handler=ui.slice(ui.indexOf("panel.addEventListener('wheel',e=>"),ui.indexOf('function subs(s)'));
Function('panel',handler)({addEventListener:(type,fn)=>wheel=fn});
let stopped=false;
const e={target:{closest:()=>viewport},deltaY:2,deltaMode:1,preventDefault:()=>stopped=true};
viewport.scrollWidth=655;wheel(e);assert.equal(viewport.scrollLeft,262);assert.ok(stopped);
wheel({...e,ctrlKey:true});wheel({...e,deltaX:3});assert.equal(viewport.scrollLeft,262);
console.log('OK: strip anchor, inserts, removals, separate undo, wheel and zoom');
