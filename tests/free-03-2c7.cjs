const fs=require('node:fs'),assert=require('node:assert/strict'),M=require('../js/r23-match.js');
const ui=fs.readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const range=(start,end)=>ui.slice(ui.indexOf(start),ui.indexOf(end,ui.indexOf(start)));
const tr=a=>a;
const simulate=Function('M','tr','assert',`
 const cupActive=s=>s.world?.current,esc=x=>x;
 ${range('function savedRoundText','function flowProgress')}
 return async function scenario(target,interrupt,failAt,seasonAt,abortBefore=false){
  let current={state:{},raw:0},storageBusy=false,flowBusy=false,session=1,stale=false,flowIdle,flowReceipt,error,compactOpen,draftPlan,draftSubs,draftXI,draftDuties,draftMarket,draftYears,tab;
  let yields=0,stops=0,stop,history=[],renders=0,attempts=0;
  const panel={inert:false,querySelector:()=>null},dialog={open:true,addEventListener(k,f){this[k]=f},removeEventListener(){},close(){this.open=false},querySelectorAll:()=>[]};
  const flowChoiceAvailable=()=>true,stopSpatialPlayback=()=>{},render=()=>renders++,assertWritable=()=>{},durable=f=>f();
  const root={setTimeout(fn){yields++;if(abortBefore)dialog.cancel({preventDefault(){}});fn()},scrollTo(){}};
  const C={seasonNumber:()=>1,simulationStep:()=>current.raw===seasonAt?{stop:'season'}:{count:current.raw%2?0:1,action:{type:current.raw%2?'next':'kickoff'}}};
  const flowProgress=(d,n,request)=>{stop=request;return {stopping(){stops++},saved(n,text){history.push(text)}}};
  const store={apply:async(raw,action)=>{
   attempts++;
   assert.equal(current.raw,raw);
   if(attempts===failAt)throw Error('conflict');
   if(attempts===interrupt)stop();
   return {raw:raw+1,state:{match:{home:{name:'Home'},away:{name:'Away'},events:[{type:'shot',side:'away',outcome:'goal'}]}}};
  }};
  ${range('function flowHistory','function cupActions')}
  const ok=await runCareerFlow(target,dialog);
  assertDone();
  function assertDone(){if(panel.inert||flowBusy||dialog.open||renders!==1)throw Error('locked')}
  return {ok,stops,attempts,yields,history,stale,flowReceipt,details:flowHistory(current.state),savedRoundText};
 };
`)(M,tr,assert);
(async()=>{
 for(const n of [1,3,5,10]){
  const r=await simulate(n);
  assert.equal(r.attempts,2*n-1);assert.equal(r.history.length,n);
  assert.equal(r.flowReceipt.count,n);assert.match(r.history[0],/Home  0–1  Away/);
  if(n>1)assert.match(r.details,/Home/);
  assert.equal(r.yields,n);
 }
 const stopped=await simulate(10,3);assert.equal(stopped.attempts,3);assert.equal(stopped.flowReceipt.count,2);assert.equal(stopped.flowReceipt.stop,'user');
 const before=await simulate(5,0,0,undefined,true);assert.equal(before.attempts,0);
 const failure=await simulate(5,0,3);assert.ok(!failure.ok&&failure.stale);assert.equal(failure.history.length,1);
 const end=await simulate(10,0,0,5);assert.equal(end.flowReceipt.stop,'season');assert.equal(end.history.length,3);
 const cup={match:{home:{id:1,name:'A'},away:{id:2,name:'B'},events:[]},rounds:[[{home:1,away:2,pen:{h:3,a:4}}]]};
 assert.match(end.savedRoundText({world:{current:cup}},{type:'cup-kickoff'}),/3–4/);
 assert.equal(end.savedRoundText({},{type:'bye'}),'Etapă liberă');
 console.log('OK: 1/3/5/10, stop before and during save, conflict, season, penalty shootout and bye');
})().catch(err=>{console.error(err);process.exitCode=1});
const draw=Function(range('function drawMatchPlayer','function drawSpatial')+'return drawMatchPlayer')();
const colors=[],numbers=[];
let depth=0;
const ctx=new Proxy({save(){depth++},restore(){depth--},stroke(){colors.push(this.strokeStyle)},fillText(v){numbers.push(v)}},{get:(obj,key)=>obj[key]??(()=>{})});
for(const pattern of ['vertical','horizontal','sash','halves','chevron','plain']){
 const p={ctx,kit:{pattern},trim:'#452322',userSide:'home',palette:{home:'#124578',away:'#eeeeee'}};
 for(const k of ['home','away'])for(let slot=0;slot<11;slot++){
  const q=Object.freeze({role:slot?'MID':'GK',slot});
  draw(p,q,k,110,220,.75,k==='home'?1:-1,slot===4,slot===7,1);
 }
 assert.equal(depth,0);
}
assert.equal(numbers.length,132);
assert.ok(colors.includes('#ffdf57')&&colors.includes('#9af3ff'));
console.log('OK: 22 figures, six kit patterns, distinct actor and receiver');
