import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import B from '../js/r24-calendar.js';
import M from '../js/r23-match.js';
import L from '../js/r24-local-session.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const flow=ui.slice(ui.indexOf('let flowBusy=false,flowReceipt=null'),ui.indexOf('\nfunction cupActions(s){'));
const prog=ui.slice(ui.indexOf('function careerProgress(s){'),ui.indexOf('// FLOW-02: one compact chooser'));
const ctx=ui.slice(ui.indexOf('function homeMatchContext(s){'),ui.indexOf('function cx2HomeRow('));
const seasonEnd=ui.slice(ui.indexOf('function seasonEnd(s){'),ui.indexOf('function focusLabel('));
const adapter=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
const base={country:'AND',manager:'QA',name:'Flow QA',color:'#15803d',seed:42,inauguralWorldVersion:1,globalCapitalVersion:1,globalEconomyVersion:1};
const harness=new Function('C','B','M','initial','store','failureAt','conflictAt',`
 let current=initial,session=1,storageBusy=false,compactOpen=null,draftPlan=null,draftSubs={},draftDuties={},draftMarket={},draftYears={},tab='home',error='',renderCount=0,commands=0,stale=false,statusHistory=[];
 const status={set textContent(v){statusHistory.push(v)}};
 const domNode=()=>{const n={className:'',innerHTML:'',textContent:'',value:0,disabled:false,scrollTop:0,children:[],append(c){n.children.push(c)},prepend(c){n.children.unshift(c)},addEventListener(){},focus(){},querySelector(){return n.kids||(n.kids=domNode())}};return n;}; const document={createElement:()=>domNode()}; const dialog={open:true,dataset:{},append(){},querySelector(q){return q==='[data-mfw-flow-status]'?status:null},querySelectorAll(){return this.buttons},buttons:[{disabled:false},{disabled:false},{disabled:false}],addEventListener(){},removeEventListener(){},close(){this.open=false}};
 const panel={inert:false,querySelector(){return null}};
 const root={MFWCalendar:B,setTimeout:fn=>fn(),scrollTo(){}};
 const tr=(ro,en)=>en,esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'),button=(a,l,p,attrs='')=>'<button data-r23-act="'+a+'" '+attrs+'>'+esc(l)+'</button>',sportingDate=day=>'Day '+day,cupName=(kind)=>kind,cupActive=s=>s.world?.current;
 const errorLabel=e=>e.message,assertWritable=()=>{if(stale)throw Error('conflict')},stopSpatialPlayback=()=>{},render=()=>{renderCount++};
 async function durable(fn){commands++;if(commands===failureAt)throw Error('quota');if(commands===conflictAt){const p=C.simulationStep(current.state);store.apply(current.raw,p.action);}return fn();}
 ${prog}
 ${ctx}
 ${flow}
 ${seasonEnd}
 return {markup:()=>careerFlowMarkup(current.state),progress:()=>careerProgress(current.state),required:()=>careerCupRequired(current.state),endActions:()=>careerEndActions(current.state),summary:()=>seasonEnd(current.state),run:async n=>{const ok=await runCareerFlow(n,dialog);await flowIdle;return {ok,current,commands,renderCount,tab,error:error?error():'',receipt:flowReceiptText(current.state),inert:panel.inert,busy:flowBusy,stale,statusHistory};}};
`);
function expected(s,target){let count=0,commands=0,kinds=new Set();while(count<target&&commands<64){const p=C.simulationStep(s);if(p.stop)break;s=C.commandCurrent(s,p.action);if(p.count)kinds.add(p.kind);count+=p.count;commands++;}return {s,count,commands,kinds:[...kinds]};}
test('FLOW-02B: all four speeds on normal and opt-in saves, exact persisted action parity',async()=>{
 for(const version of [0,5]){
  const s=C.createCurrent({...base,...(version?{nationalBlockVersion:version}:{})});
  for(const n of [1,3,5,10]){
   const slot=L.forCurrentSlot(adapter(),1),initial=slot.commit(null,s),h=harness(C,B,M,initial,slot,0,0);
   assert.equal((h.markup().match(/data-r23-act="career-flow-(play|sim)"/g)||[]).length,3);
   const v=await h.run(n),want=expected(s,n);
   assert.ok(v.ok,v.error);assert.equal(v.commands,want.commands);assert.equal(v.renderCount,1);assert.equal(v.receipt,n+'/'+n+' rounds saved');
   assert.equal(v.current.raw,C.pack(want.s));assert.equal(slot.read().raw,v.current.raw);assert.ok(!v.inert&&!v.busy);
  }
  const slot=L.forCurrentSlot(adapter(),1),h=harness(C,B,M,slot.commit(null,s),slot,4,0),v=await h.run(5);
  assert.ok(!v.ok);assert.equal(v.receipt,'2/5 rounds saved');assert.equal(slot.read().raw,v.current.raw);assert.ok(!v.inert&&!v.busy);
  const cslot=L.forCurrentSlot(adapter(),1),ch=harness(C,B,M,cslot.commit(null,s),cslot,0,4),cv=await ch.run(5);
  assert.ok(!cv.ok&&cv.stale);assert.equal(cv.receipt,'2/5 rounds saved');assert.notEqual(cslot.read().raw,cv.current.raw);assert.ok(!cv.inert&&!cv.busy);
 }
});
test('FLOW-02B: chronological cup and AI final windows, no automatic rollover, one start button',async()=>{
 let s=C.createCurrent({...base,nationalBlockVersion:5}),commands=0,seen=new Set();
 const initialYear=C.seasonNumber(s);
 while(C.progression(s).action.type!=='world-next'&&commands<120){const p=C.simulationStep(s);assert.ok(p.action);s=C.commandCurrent(s,p.action);if(p.count)seen.add(p.kind);commands++;}
 assert.ok(seen.has('national')&&seen.has('league'));assert.equal(C.progression(s).action.type,'world-next');
 const slot=L.forCurrentSlot(adapter(),1),h=harness(C,B,M,slot.commit(null,s),slot,0,0);
 assert.equal((h.markup().match(/data-r23-act="career-flow-sim"/g)||[]).length,2);assert.ok(!h.markup().includes('data-r23-act="career-flow-play"'));
 assert.ok(h.required());assert.equal(h.progress().type,'world-next');
 const want=expected(s,10),r=await h.run(10);assert.ok(r.ok,r.error);assert.equal(want.count,4);
 assert.equal(r.receipt,'4/10 rounds saved · Season end');assert.equal(r.current.raw,C.pack(want.s));assert.equal(slot.read().raw,r.current.raw);
 assert.equal(C.seasonNumber(r.current.state),initialYear);assert.equal(C.simulationStep(r.current.state).stop,'season');
 assert.equal(h.progress().type,'season');assert.ok(!h.required());assert.ok(h.summary().includes('data-mfw-flow-season="complete"'));
 assert.equal((h.endActions().match(/<button /g)||[]).length,1);assert.ok(h.endActions().includes('data-r23-act="season"'));
 const next=slot.apply(r.current.raw,{type:'season'});assert.equal(C.seasonNumber(next.state),initialYear+1);
});
test('FLOW-02B: never fast-forward a live match',()=>{
 let s=C.createCurrent(base);while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});
 s=C.commandCurrent(s,{type:'kickoff',mode:'live'});assert.equal(C.simulationStep(s).stop,'live');
});
