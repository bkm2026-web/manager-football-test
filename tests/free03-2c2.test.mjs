import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=(seed=42)=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
import M from '../js/r23-match.js';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
// Minimal controls for the real preparation panel and its native select bridge.
function element(tag){
 const el={tagName:tag.toUpperCase(),children:[],dataset:{},isConnected:true,style:{setProperty(){}},classList:{add(){}},
  append(...a){this.children.push(...a)},prepend(e){this.children.unshift(e)},replaceChildren(...a){this.children=a},
  setAttribute(k,v){this[k]=v},getAttribute(k){return this[k]},addEventListener(k,f){this[k]=f},querySelector(){return null},querySelectorAll(){return []},
  set textContent(v){this.firstChild={textContent:v}},get textContent(){return [this.firstChild,...this.children].map(x=>x?.textContent??'').join('')}};
 return el;
}
function mount(s,lang='ro'){
 const pitch=element('div'),native=element('div'),host=element('div'),label=element('label');
 const markers=s.lineup.map((id,i)=>Object.assign(element('button'),{dataset:{r24120Xi:i}}));
 const selects=s.lineup.map((id,i)=>({value:id,dataset:{r23Xi:i},isConnected:true,
  options:C.user(s).players.filter(p=>C.availability(s,p.id).eligible).map(p=>({value:p.id})),
  dispatchEvent(){this.applied=this.value}}));
 pitch.parentElement=host;pitch.querySelectorAll=()=>markers;
 host.childNodes=[];host.querySelector=k=>k.includes('label')?label:k.includes('xi-details')?native:null;
 native.querySelectorAll=()=>selects;
 const line=prefix=>ui.split('\n').find(l=>l.startsWith(prefix));
 const part=(a,b)=>ui.slice(ui.indexOf('function '+a+'('),ui.indexOf('function '+b+'('));
 const render=runInNewContext([line('const tr='),line('const role='),line('function playerReadiness('),part('pitchFit','nativePitch'),part('prepReturnImpact','nativeDetails'),'matchPrepRoster'].join('\n'),
 {C,M,lang:()=>lang,document:{createElement:element},Event,nativeTactics:new Map(),slotId:1,storageBusy:false,cupActive:()=>null,nativeTacticsFocus:null,root:{requestAnimationFrame:f=>f()}});
 assert.ok(render(pitch,s));
 const [title,header,list]=host.children[0].children[1].children;
 return {rows:()=>list.children,choose:i=>markers[i].click(),sort:k=>header.children.find(b=>b.dataset.sort===k).click(),selects,clear:()=>title.children[1].click()};
}
test('Both sort directions keep the reference pinned and never mutate the squad',()=>{
 const s=fresh();
 C.user(s).players.forEach((p,i)=>{p.energy=80+i;s.squad.players[p.id].form=75-i});
 const snapshot=JSON.stringify(s),panel=mount(s);
 panel.choose(1);
 for(const key of ['energy','form','ovr']){
  for(const sign of [-1,1]){
   panel.sort(key);
   const [first,...rest]=panel.rows();
   assert.equal(first.dataset.mfwPrepPlayer,s.lineup[1]);
   const vals=rest.map(r=>Number(r.dataset[key]));
   assert.ok(vals.every((v,i)=>!i||sign*(v-vals[i-1])>=0));
  }
 }
 panel.clear();assert.equal(panel.rows().length,18);
 assert.equal(JSON.stringify(s),snapshot);
});
test('Both sides of a swap are measured on assigned slots, including an emergency keeper',()=>{
 const s=fresh(),ps=C.user(s).players,xi=s.lineup.slice();
 [xi[1],xi[10]]=[xi[10],xi[1]];
 const state=C.commandCurrent(s,{type:'lineup',xi}),panel=mount(state,'en');
 panel.choose(0);
 const row=panel.rows().find(r=>r.dataset.mfwPrepPlayer===xi[1]);
 const a=ps.find(p=>p.id===xi[0]),b=ps.find(p=>p.id===xi[1]);
 assert.equal(+row.dataset.mfwOvrDelta,M.positionQuality(b,'GK')-M.positionQuality(a,'GK'));
 assert.equal(+row.dataset.returnDelta,M.positionQuality(a,'DEF')-M.positionQuality(b,'DEF'));
 assert.equal(+row.dataset.naturalOvr,M.quality(b));
 assert.match(row.textContent,/↳ DEF/);
 row.click();assert.equal(panel.selects[0].applied,xi[1]);
 const reserve=panel.rows().find(r=>r.dataset.starter==='false');
 assert.equal(reserve.dataset.returnDelta,undefined);
 reserve.click();assert.equal(panel.selects[0].applied,reserve.dataset.mfwPrepPlayer);
});
test('Missing options remain visible with a concrete reason and no click handler',()=>{
 const s=fresh(),p=C.user(s).players.find(v=>!s.lineup.includes(v.id));
 s.basic.availability[p.id]={until:12,league:0,national:0,international:0};
 for(const lang of ['ro','en']){
  const panel=mount(s,lang);panel.choose(2);
  assert.equal(panel.rows().length,18);
  const out=panel.rows().find(r=>r.dataset.mfwPrepPlayer===p.id);
  assert.match(out.textContent,lang==='ro'?/Accidentat/:/Injured/);
  assert.equal(out.click,undefined);
 }
});
test('Small and large lists retain every player and put unknown form last',()=>{
 const order=runInNewContext(ui.slice(ui.indexOf('function prepOrder('),ui.indexOf('function matchPrepRoster('))+';prepOrder');
 for(const n of [13,30,50]){
  const players=Array.from({length:n},(_,i)=>({id:String(i),form:i||null,energy:100}));
  for(const asc of [false,true]){
   const rows=order(players,players[6],p=>p.form,asc);
   assert.equal(rows[0],players[6]);assert.equal(rows.at(-1),players[0]);assert.equal(new Set(rows).size,n);
  }
 }
});
test('Suspensions and omitted registrations are explained and cannot submit a swap',()=>{
 const s=fresh(),reserves=C.user(s).players.filter(p=>!s.lineup.includes(p.id));
 const [banned,omitted]=reserves;
 s.basic.availability[banned.id]={until:0,league:1,national:0,international:0};
 s.registrationBasic.lists.league=s.registrationBasic.lists.league.filter(id=>id!==omitted.id);
 const panel=mount(s);panel.choose(0);
 for(const [p,reason] of [[banned,/Suspendat/],[omitted,/Neînscris/]]){
  const row=panel.rows().find(r=>r.dataset.mfwPrepPlayer===p.id);
  assert.match(row.textContent,reason);assert.equal(row.click,undefined);
 }
});
