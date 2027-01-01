const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const opponent=s.teams[0].id;
const state=apply('club-rival',{id:opponent});
assert.ok(C.directRecord(slot().read().state,C.USER,opponent).local);
assert.throws(()=>apply('club-rival',{id:'ENG:1:1'}));
assert.ok(C.directRecord(state,'ROU:2:5','ROU:2:6').local);
assert.equal(C.directRecord(state,C.USER,opponent).games.length,0);
apply('club-rival',{id:null});
function runSeason(external){
 for(let i=0;i<150;i++){
  if(v.state.coaching?.cupSession){
   apply('manager-live',{step:'full',minute:5});
   apply('manager-live',{step:'record'});
  }else{
   const step=C.simulationStep(v.state);
   if(step.stop==='season')return;
   if(external)apply('manager-calendar');else apply(step.action.type,step.action);
  }
 }
 assert.fail('season');
}
runSeason(false);
const before=C.directRecord(v.state,C.USER,opponent);
assert.equal(before.games.filter(g=>g.kind==='league').length,2);
apply('season');
assert.deepEqual(C.directRecord(slot().read().state,C.USER,opponent),before);
console.log('FREE-04.21 rollover OK');
const sample=structuredClone(s);
sample.results=[[{home:C.USER,away:opponent,h:1,a:0}],[{home:opponent,away:C.USER,h:2,a:1}]];
sample.coaching={hostRounds:{'1|ROU|4':sample.results},cupLog:[{year:1,kind:'national',home:C.USER,away:opponent,h:0,a:0,pen:[4,3],winner:C.USER}]};
const r=C.directRecord(sample,C.USER,opponent);
assert.deepEqual([r.w,r.d,r.l],[1,1,1]);
assert.ok(r.rivalry&&!r.local);
assert.equal(r.games.find(g=>g.pen).pen,'W');
assert.equal(C.directRecord(sample,opponent,C.USER).games.find(g=>g.pen).pen,'L');
console.log('FREE-04.21 rivalry OK');
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
for(const en of [false,true]){
 const select={},dialog={style:{},setAttribute(){},querySelector:()=>select,showModal(){},close(){}};
 const doc={createElement:()=>dialog,body:{append(){}}};
 let action;
 const render=Function('C','tr','esc','document','current','commit','render',ui.split('\n').find(l=>l.startsWith('const button='))+ui.slice(ui.indexOf('function fixtureLocation('),ui.indexOf('function matchVenue('))+ui.slice(ui.indexOf('function rivalryLabel'),ui.indexOf('function managerDesk'))+';return directDialog')(C,(a,b)=>en?b:a,String,doc,{state:s},a=>{action=a},()=>{});
 render({...s,results:sample.results,world:{...s.world,history:[{kind:'national',season:1,entrants:s.teams.slice(0,8),rounds:[sample.coaching.cupLog]}]}},opponent);
 assert.ok(dialog.innerHTML.includes(en?'Cup · Neutral venue':'Cupă · Teren neutru'));
 assert.ok(dialog.innerHTML.includes(en?'League · 1 · Home':'Campionat · 1 · Acasă'));
 assert.ok(dialog.innerHTML.includes(en?'League · 2 · Away':'Campionat · 2 · Deplasare'));
 render(s,opponent);
 assert.ok(dialog.innerHTML.includes(en?'Set local rival':'Alege ca rival local'));
 select.onchange({target:{value:s.teams[1].id}});
 dialog.onclick({target:{closest:()=>({dataset:{r23Act:'direct-local'}})}});
 assert.equal(action.id,s.teams[1].id);
}
console.log('FREE-04.21 dialog RO/EN OK');
