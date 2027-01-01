import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=(seed=42)=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
import M from '../js/r23-match.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const start=()=>C.commandCurrent(fresh(),{type:'kickoff',mode:'live'});
function mount(s,lang='ro'){
 const draftSubs={},panel={addEventListener(k,f){if(k==='click')this.click=f}};
 const line=prefix=>ui.split('\n').find(l=>l.startsWith(prefix));
 const part=(a,b)=>ui.slice(ui.indexOf('function '+a+'('),ui.indexOf('function '+b+'('));
 const {liveBenchModel:model,liveBench:render}=runInNewContext([
  line('const tr='),line('const esc='),line('const role='),line('const cupActive='),
  part('shortPlayerName','availabilityLabel'),part('pitchFit','nativePitch'),
  part('prepOrder','matchPrepRoster'),part('liveBenchModel','subs'),
  'let draftDuties={},draftPlan=null;const liveMoves=new WeakMap();function refreshLiveDuties(){}function refreshTacticPresentation(){}',part('stageLiveMove','undoLiveMove'),
  '({liveBenchModel,liveBench})'
 ].join('\n'),{M,C,lang:()=>lang,draftSubs,draftXI:null,panel,current:{state:s},storageBusy:false,flowBusy:false,syncMatchDraft(){}});
 const board={dataset:{lbSortby:'ovr'},querySelector:()=>null},left={},plan={hidden:true};
 const host={querySelector:q=>q==='.mfw-lb'?board:q==='.mfw-lb-plan'?plan:left,querySelectorAll:()=>[]};
 function click(dataset){
  const button={dataset,closest:()=>host,getAttribute:()=>null,hasAttribute:k=>k==='data-lb-undo'&&dataset.lbUndo!==undefined};
  panel.click({target:{closest:()=>button}});
 }
 return {model,render,click,board,plan,left,draftSubs};
}
test('Two clicks stage a reserve, only advance changes the XI and clock',()=>{
 const s=start(),m=s.match,side=m[C.userSide(s)],snapshot=C.pack(s);
 const {render,click,board,draftSubs,left}=mount(s);
 assert.equal((render(s).match(/data-lb-slot=/g)||[]).length,11);
 const p=side.players.find(p=>!side.used.includes(p.id)&&!side.blocked.includes(p.id));
 click({lbSlot:'3'});assert.ok(board.innerHTML.includes('data-lb-in="'+p.id+'"'));
 click({lbIn:p.id});
 assert.equal(draftSubs[3],p.id);assert.equal(left.textContent,'4/5');
 assert.ok(render(s).includes('data-lb-left>4/5'));
 assert.equal(C.pack(s),snapshot);
 const updated=C.unpack(C.pack(C.commandCurrent(s,{type:'advance',mode:'live',changes:[{slot:3,in:draftSubs[3]}]})));
 assert.equal(M.minute(updated.match),M.minute(m)+5);
 assert.equal(updated.match[C.userSide(s)].xi[3],p.id);
});
test('Live metrics use match energy and current position. Sorting leaves draft unchanged',()=>{
 const s=start(),m=s.match,side=m[C.userSide(s)],p=side.players.find(x=>x.id===side.xi[0]);
 p.energy=42.2;
 const {model,click,board,draftSubs}=mount(s,'en');
 const view=model(m,side,s.squad.players,0,{});
 assert.equal(view.reference[1],42);assert.equal(view.reference[2],s.squad.players[p.id].form);
 assert.ok(view.options.every(o=>o.values[0]===M.positionQuality(o.p,'GK')));
 click({lbSlot:'0'});click({lbSort:'energy'});click({lbSort:'energy'});
 assert.equal(board.dataset.asc,'true');assert.match(board.innerHTML,/42%/);
 assert.deepEqual(draftSubs,{});
});
test('Reserved, blocked and already used players cannot be used twice. Draft can be undone',()=>{
 const s=start(),m=s.match,side=m[C.userSide(s)],form=s.squad.players;
 const {model,click,board,plan,draftSubs}=mount(s);
 const [p,q,r]=model(m,side,form,2,{}).options.map(o=>o.p);
 side.blocked.push(q.id);side.used.push(r.id);
 click({lbSlot:'2'});click({lbIn:p.id});
 const choices=model(m,side,form,3,draftSubs).options;
 assert.ok(!choices.some(o=>[q.id,r.id].includes(o.p.id)));
 assert.equal(choices.find(o=>o.p.id===p.id).available,false);
 click({lbTab:'plan'});assert.ok(board.hidden&&!plan.hidden);
 click({lbTab:'bench'});assert.equal(draftSubs[2],p.id);
 click({lbUndo:''});assert.deepEqual(draftSubs,{});
});
test('After five substitutions only an active starter can take over in goal',()=>{
 const s=start(),m=s.match,side=m[C.userSide(s)],{model,click,left}=mount(s);
 side.subs=5;side.inactive.push(side.xi[1]);
 const view=model(m,side,s.squad.players,0,{});
 assert.equal(view.remaining,0);assert.equal(view.keepers.length,9);
 assert.ok(!view.options.some(o=>o.available));
 assert.ok(!view.keepers.some(o=>o.p.id===side.xi[1]));
 click({lbSlot:'0'});click({lbIn:side.xi[2]});assert.equal(left.textContent,'0/5');
});
test('A national cup change applies to the actual cup side and survives reload',()=>{
 let s=fresh();
 for(let i=0;i<60;i++){
  const a=C.simulationStep(s).action??C.progression(s).action;
  if(a.type==='cup-kickoff'){s=C.commandCurrent(s,{type:a.type,mode:'live'});break;}
  s=C.commandCurrent(s,a);
 }
 const m=s.world.current.match,k=C.userSide({match:m}),side=m[k];
 const {click,board,draftSubs,render}=mount(s);
 assert.ok(render({...s,match:m}).includes('5′'));
 click({lbSlot:'1'});
 const p=side.players.find(p=>!side.used.includes(p.id)&&!side.blocked.includes(p.id));
 assert.ok(board.innerHTML.includes('data-lb-in="'+p.id+'"'));
 click({lbIn:p.id});
 s=C.unpack(C.pack(C.commandCurrent(s,{type:'cup-advance',mode:'live',changes:[{slot:1,in:draftSubs[1]}]})));
 assert.equal(s.world.current.match[k].xi[1],p.id);
 assert.equal(M.minute(s.world.current.match),10);
});
