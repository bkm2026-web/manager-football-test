import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../css/mfw-cx-live.css',import.meta.url),'utf8');
const src=ui.slice(ui.indexOf('// CPX-06: presentation-only back stack'),ui.indexOf('function openContext('));
const {push,source}=new Function(src+';return {push:cpxNavPush,source:cpxNavSource};')();
test('CPX-06: bounded history preserves independent caller frames and LIFO order',()=>{
 const stack=[];for(let i=0;i<30;i++)push(stack,{tab:'squad',modal:'squad:overview',squadFilter:'MID',value:i});
 assert.equal(stack.length,24);assert.equal(stack[0].value,6);assert.equal(stack.pop().value,29);assert.equal(stack.at(-1).squadFilter,'MID');
});
test('CPX-06: source identity uses stable existing attributes, not DOM references',()=>{
 const attrs=new Map([['data-r24121-context','academy-player'],['data-r24121-id','r23:club:a12']]);
 const button={matches:s=>s==='button',hasAttribute:k=>attrs.has(k),getAttribute:k=>attrs.get(k)??null};
 assert.deepEqual(source(button),[...attrs]);assert.equal(source(null),null);
 assert.ok(ui.includes('cpxRememberOrigin(options.origin||document.activeElement)'));
 assert.ok(ui.includes("if(a==='native-back'){cpxReturnOrigin();return;}"));
 assert.ok(src.includes('previous.modalScroll'));assert.ok(src.includes('squadFilter,squadSort,marketView,marketFilter'));
 assert.ok(src.includes('previous.recruitmentOpen'));assert.ok(!src.includes('C.command'));
});
test('CPX-06: staff merges original live actions into the canonical role records',()=>{
 assert.ok(ui.includes('record.replaceChildren(current,facts,actions);row.remove();'));
 assert.ok(ui.includes("record.dataset.r24121Facility=key"));
 assert.ok(ui.includes("staffLayout.dataset.mfwStaffLayout=''"));
 assert.ok(css.includes('club:r259:staff"][open]>.r24112-dialog-content'));
 assert.ok(css.includes('overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior-y:contain'));
 assert.ok(css.includes('min-block-size:max-content!important'));
});

test('CPX-06C: recruitment remains first in existing analysis; original actions and other dialogs untouched',()=>{
 const workspace=readFileSync(new URL('../js/r25-ui-workspace.js',import.meta.url),'utf8');
 const start=workspace.indexOf('function singleSquadAnalysis('),end=workspace.indexOf('function detailPages(',start);
 assert.ok(start>=0&&end>start);
 const arrange=new Function(workspace.slice(start,end)+';return singleSquadAnalysis;')();
 const link={id:'actual-player'},recommendation={open:false,link},compare={kind:'compare'},info={kind:'info'};
 const nodes=[compare,info,recommendation],classes=new Set(),d={dataset:{r24112Key:'squad:overview'},classList:{add:k=>classes.add(k)}};
 const content={querySelector:q=>q===':scope > [data-cpx-recruitment]'?recommendation:null,prepend:n=>{nodes.splice(nodes.indexOf(n),1);nodes.unshift(n);}};
 assert.equal(arrange(d,content),true);
 assert.deepEqual(nodes,[recommendation,compare,info]);
 assert.equal(nodes[0].link,link);assert.equal(recommendation.open,false);
 assert.ok(classes.has('mfw-cpx-squad-analysis'));
 assert.equal(arrange(d,content),true);assert.equal(nodes.length,3);
 d.dataset.r24112Key='market:overview';assert.equal(arrange(d,content),false);
 d.dataset.r24112Key='squad:overview';assert.equal(arrange(d,{querySelector:()=>null}),false);
 assert.ok(workspace.includes('if(singleIdentity(d,content)||singleSquadAnalysis(d,content))continue;'));
 assert.ok(css.includes('dialog.r24112-dialog.mfw-cpx-squad-analysis[open]>.r24112-dialog-content'));
});
