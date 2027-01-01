const M=require('../js/r23-match.js'),assert=require('node:assert/strict'),fs=require('node:fs');
const plan={...M.defaults,...M.advancedDefaults};
function game(seed,n=13){
 const team=id=>({id,name:id,players:Array.from({length:n},(_,i)=>({id:id+i,name:'P'+i,role:M.roles[i]||'MID',energy:100,minutes:0,defend:60,pass:65,pace:65,finish:60,save:60,stamina:70}))});
 const h=team('r23:club'),a=team('other'),xi=t=>t.players.slice(0,11).map(p=>p.id);
 const basic={blocked:[],restricted:[]};
 return M.advance(M.create(h,a,xi(h),xi(a),plan,plan,seed,{home:basic,away:basic},2,{version:1,calibration:1,spatial:1,managedId:h.id}),'live');
}
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const slice=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b));
const tr=(a,b)=>a;
const step=Function('M','cupActive','tr','esc',slice('function liveHeaderStep','function careerHeader')+'return liveHeaderStep')(M,s=>s.world?.current,tr,x=>x);
let m=game(42);
for(let minute=5;minute<90;minute+=5){
 const league={match:m,phase:minute===45?'half':'live'};
 const cup={phase:'ready',world:{current:{status:'live',match:m}}};
 assert.equal(M.minute(m),minute);
 for(const state of [league,cup]){
  const html=step(state,'match');
  assert.ok(html.includes('data-r23-act="'+(state===cup?'cup-advance':'advance')+'"'));
  assert.ok(html.includes('Continuă '+(minute+5)+'′'));
  assert.match(html,/data-r23-mode="live" data-mfw109-auto="current"/);
  assert.equal(step(state,'home'),'');
 }
 if(minute===5)m=M.coach(m,'home',{...plan,press:'high'},[{slot:1,in:m.home.players[11].id}]);
 m=M.advance(m,'live');
 if(minute===5){assert.equal(m.home.plan.press,'high');assert.equal(m.home.subs,1);}
}
assert.equal(step({phase:'report',match:m},'match'),'');
assert.equal(step({phase:'live',match:m},'match'),'');
assert.equal(step({phase:'live',match:{}},'match'),'');
assert.equal(step({phase:'ready'},'match'),'');
assert.ok(ui.includes('liveHeaderStep(s,tab)||'));
M.validateBasic(JSON.parse(JSON.stringify(m)));
const range=slice;
const element=()=>({children:[],dataset:{},attrs:{},classList:{add(){},contains(){return false}},
 setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},append(...nodes){this.children.push(...nodes)},
 addEventListener(k,f){this[k]=f},after(b){this.trigger=b},replaceChildren(){this.children=[]},querySelector(){return null},
 remove(){},focus(){},showModal(){this.open=true},close(){this.open=false},closest(){return null}});
const document={createElement:element};
const makeCompact=Function('document','tr','panel',range('function compactSelectors','function reopenCompact')+'return compactSelectors');
for(const n of [2,3,4,5,6,7,12,13,35]){
 const panel=element(),select=element();
 select.options=Array.from({length:n},(_,i)=>({...element(),textContent:i===2?'Ștefan Țară':'Player '+i,value:String(i),disabled:i===0}));
 select.selectedOptions=[select.options[1]];panel.querySelectorAll=()=>[select];
 makeCompact(document,tr,panel)(panel);
 assert.ok(select.hidden);select.trigger.click();
 const d=panel.children[0],grid=d.children.at(-1);
 assert.equal(grid.children.length,n);
 assert.ok(grid.children[0].disabled);
 assert.equal(d.className.includes('mfw-choice-list'),n>6);
 assert.equal(d.className.includes('mfw-choice-search'),n>12);
 if(n>12){
  const search=d.children[1];search.value='stefan tara';search.input();
  assert.equal(grid.children.length,1);assert.equal(grid.children[0].textContent,'Ștefan Țară');
  search.value='zzz';search.input();assert.equal(grid.children[0].attrs.role,'status');
  search.value='';search.input();assert.equal(grid.children.length,n);
 }
}
assert.ok(!ui.includes('data-transfer-policy data-r251031-native'));
console.log('OK: 5–90 league/cup header, live orders, replay validation and compact selectors');
const dispatch=Function('M','liveHeaderStep','cupActive',`
 return async (state,b,tab)=>{
  const current={state},a=b.dataset.r23Act,C={USER:'r23:club',userSide:()=> 'home'};
  let paused=false,spatialPending=null,spatialFocus=true;
  const calls=[],pauseSpatialForSuspend=()=>{paused=true},commit=async action=>{calls.push(action);return true};
  const draftPlan=null,draftSubs={1:'r23:club11'},draftXI=null,spatialWatch='highlights';
  const liveDecisions=()=>[],liveDutyOrders=()=>({}),liveApplied=()=>{},root={scrollTo(){}};
  ${slice("if(b.hasAttribute('data-live-forward'))","if(a==='market-time'")}
  ${slice("if(a==='finish'||a==='advance'","else if(a==='market-sign')")}
  return {calls,paused,spatialPending,spatialFocus};
 }`)(M,step,s=>s.world?.current);
(async()=>{
 const match=game(42);
 for(const cup of [false,true]){
  const state=cup?{world:{current:{match,status:'live'}}}:{match,phase:'live'};
  const html=step(state,'match'),attrs=Object.fromEntries([...html.matchAll(/data-([\w-]+)="([^"]+)"/g)].map(([,k,v])=>[k.replace(/-(.)/g,(_,x)=>x.toUpperCase()),v]));
  const b={isConnected:true,hasAttribute:k=>html.includes(k),dataset:attrs};
  const result=await dispatch(state,b,'match');
  assert.equal(result.calls.length,1);
  assert.equal(result.calls[0].type,cup?'cup-advance':'advance');
  assert.equal(result.calls[0].mode,'live');
  assert.deepEqual(result.calls[0].changes,[{slot:1,in:'r23:club11'}]);
  assert.ok(result.paused&&result.spatialFocus);
  assert.equal(result.spatialPending.watch,'highlights');
  assert.equal(await dispatch(state,{...b,isConnected:false},'match'),undefined);
 }
 console.log('OK: focused header invokes one live action and retains highlights');
})().catch(err=>{console.error(err);process.exitCode=1;});
