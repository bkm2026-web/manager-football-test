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

test('CPX-06D: academy receipt stays within active content rather than navigation',()=>{
 const start=ui.indexOf('function cpxMountReceipt('),end=ui.indexOf('function cpxShowDecisionReceipt(',start);
 const mount=new Function(ui.slice(start,end)+';return cpxMountReceipt;')();
 const calls=[],note={},scroll={prepend:n=>calls.push(['scroll',n])},active={querySelector:q=>scroll,prepend:n=>calls.push(['page',n])};
 const academy={getClientRects:()=>[1],querySelector:q=>active},screen={querySelector:q=>academy},heading={after:n=>calls.push(['heading',n])},host={prepend:n=>calls.push(['modal',n])};
 assert.equal(mount(screen,null,heading,note),true);assert.deepEqual(calls.pop(),['scroll',note]);
 active.querySelector=()=>null;assert.equal(mount(screen,null,heading,note),true);assert.deepEqual(calls.pop(),['page',note]);
 assert.equal(mount(screen,host,heading,note),true);assert.deepEqual(calls.pop(),['modal',note]);
 academy.getClientRects=()=>[];assert.equal(mount(screen,null,heading,note),true);assert.deepEqual(calls.pop(),['heading',note]);assert.equal(mount(screen,null,null,note),false);
});
test('CPX-06D: facility uses visible parent, actual marker and closes invisible child',()=>{
 const start=ui.indexOf('function cpxOpenCampusFacility('),end=ui.indexOf('function openContext(',start);
 const open=new Function(ui.slice(start,end)+';return cpxOpenCampusFacility;')();
 const calls=[],child={open:false,visible:true,getClientRects(){return this.visible?[1]:[];},close(){this.open=false;calls.push('close');},_mfwOpen(){this.open=true;calls.push('fallback');}};
 const marker={dataset:{campusLauncher:'facility-training'},getClientRects:()=>[1],click(){assert.ok(parent.open);child.open=true;calls.push('marker');}};
 const parent={open:false,visible:true,getClientRects(){return this.visible?[1]:[];},_mfwOpen(){this.open=true;calls.push('parent');},querySelectorAll:()=>[marker]};
 assert.equal(open(parent,child,'training'),true);assert.deepEqual(calls.splice(0),['parent','marker']);
 child.visible=false;assert.equal(open(parent,child,'training'),false);assert.equal(child.open,false);assert.deepEqual(calls.splice(0),['parent','marker','close']);
 parent.visible=false;assert.equal(open(parent,child,'training'),false);assert.deepEqual(calls.splice(0),['parent']);assert.equal(open(null,child,'training'),false);
});

test('CPX-06E: remembered Academy selection reveals the real Club rail before native modal routing',()=>{
 const workspace=readFileSync(new URL('../js/r25-ui-workspace.js',import.meta.url),'utf8');
 const start=workspace.indexOf('function revealClubRailAction('),end=workspace.indexOf('// R25.10.28:',start);
 assert.ok(start>=0&&end>start);
 const {reveal}=new Function(workspace.slice(start,end)+';return {reveal};')();
 const calls=[],railTargets=new Set(),rail={contains:t=>railTargets.has(t)};
 let active=true;
 const club={classList:{contains:k=>k==='mfw-rule3-academy-active'&&active},querySelector:q=>q===':scope > .r251032-section-rail'?rail:null,_mfwSelectPage:id=>{calls.push(id);active=false;}};
 const page={hidden:true,hasAttribute:k=>k==='data-r251032-page',_mfwReveal:()=>calls.push('nested'),parentElement:null};
 const campus={closest:q=>club,hasAttribute:()=>false,parentElement:page};
 const academy={closest:q=>club,hasAttribute:()=>false,parentElement:null};
 railTargets.add(campus);
 reveal(academy);assert.deepEqual(calls,[]);assert.ok(active);
 reveal(campus);assert.deepEqual(calls.splice(0),['overview','nested']);assert.equal(active,false);
 page.hidden=false;reveal(campus);assert.deepEqual(calls,[]);
 active=true;reveal({closest:()=>null,parentElement:null});assert.deepEqual(calls,[]);assert.ok(active);
 assert.ok(workspace.includes('revealClubRailAction(target);'));
});

const staffSource=ui.slice(ui.indexOf('function staffPositions('),ui.indexOf('function staffBoard('));
const staffUI=new Function('tr','esc','dashLink',staffSource+';return {staffPositions,staffPositionsPanel}')(
 ro=>ro,String,(_tab,label,anchor)=>label+' '+anchor);
test('UX-01: staff counts filled jobs independently of delegation and pending hires',()=>{
 const dev={levels:{coach:0,physio:2,scout:0},advanced:{active:true,projects:[{id:18,target:'coach'}]}};
 const snapshot=structuredClone(dev);
 const roles=staffUI.staffPositions(dev);
 assert.deepEqual(roles.map(r=>[r.id,r.filled,r.state]),[
  ['coach',false,'În recrutare'],['physio',true,'Ocupat'],['scout',false,'Vacant']
 ]);
 const html=staffUI.staffPositionsPanel(dev);
 assert.match(html,/1\/3 posturi ocupate/);
 assert.match(html,/data-staff-position="coach" data-r24121-context="campus" data-r24121-id="project:18"/);
 for(const id of ['physio','scout'])assert.ok(html.includes(`data-staff-position="${id}" data-r24121-context="staff-role" data-r24121-id="${id}"`));
 assert.match(html,/dev02-personal/);
 assert.deepEqual(dev,snapshot);
});
test('UX-01: upgrades retain incumbents, completed projects still lead to confirmation',()=>{
 const dev={levels:{coach:1,physio:0,scout:1},advanced:{projects:[{target:'coach',id:4},{target:'physio',id:5,ready:true}]}};
 const html=staffUI.staffPositionsPanel(dev);
 for(const label of ['2/3 posturi ocupate','În dezvoltare','Gata de finalizat','project:5'])assert.ok(html.includes(label));
 assert.equal(staffUI.staffPositionsPanel(null),'');
 assert.equal(staffUI.staffPositions({levels:{}}).length,3);
});
test('UX-01: only an open shortcut dialog takes ownership of its own history frame',()=>{
 const frames=[{tab:'home'},{tab:'squad'}];
 const shortcut=new Function('nativeHistory',src+';return shortcutDialog')(frames);
 const d={open:false,dataset:{r24112Key:'club:r259:staff'}};
 shortcut(d);assert.equal(frames[1].returnDialog,undefined);
 d.open=true;shortcut(d);assert.equal(frames[1].returnDialog,'club:r259:staff');
 assert.deepEqual(frames[0],{tab:'home'});
});
