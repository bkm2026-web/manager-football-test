const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const H=require('../js/r24-club'),opp=s.teams[0].id;
const crowd=(t,c=null)=>C.matchCrowd(t,C.USER,opp,c);
const normal=crowd(s),derby=crowd(apply('club-rival',{id:opp}));
assert.equal(derby.boost,20);
assert.ok(derby.attendance>normal.attendance);
assert.equal(crowd(v.state,{final:true}).boost,40);
assert.equal(H.matchAttendance(475,500,false,40),500);
const late={...s,round:s.schedule.length-1};
assert.ok(crowd(late).decisive);
let checked=0;
for(let n=0;n<150;n++){
 const t=v.state,step=C.simulationStep(t);
 if(step.stop==='season')break;
 const f=t.schedule[t.round]?.find(r=>r.home===C.USER);
 if(f&&t.phase==='ready'&&!t.world?.current&&step.action.type==='kickoff'){
  apply('club-rival',{id:f.away});
  const estimate=C.matchCrowd(v.state,C.USER,f.away);
  apply(step.action.type,step.action);
  if(v.state.phase==='report'){
   const report=C.matchCrowd(v.state,C.USER,f.away);
   assert.equal(report.attendance,estimate.attendance);
   assert.equal(report.attendance,H.view(v.state).lastAttendance.attendance);
   assert.equal(report.estimated,false);checked++;
  }
 }else apply(step.action.type,step.action);
}
assert.ok(checked>0);
apply('season');
assert.equal(slot().read().state.rev,v.state.rev);
console.log('FREE-04.22 OK',checked);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const render=Function('tr','esc',ui.slice(ui.indexOf('function crowdText'),ui.indexOf('function rivalryLabel'))+';return crowdLine')((a,b)=>a,String);
assert.match(render(derby),/Derby local/);
assert.match(render(derby),/Interes \+20%/);
assert.match(render(crowd(s,{final:true})),/Finală/);
const away=C.matchCrowd(s,opp,C.USER);
assert.ok(away.occupancy<=100&&away.attendance<=away.capacity);
const seats=Function(ui.slice(ui.indexOf('function stadiumSeats'),ui.indexOf('\n}',ui.indexOf('function stadiumSeats'))+2)+';return stadiumSeats')();
function count(occupancy){
 let n=0;
 const ctx=new Proxy({ellipse(){n++}},{get:(t,k)=>t[k]??(()=>{})});
 seats(ctx,{occupancy});return n;
}
assert.equal(count(0),0);
assert.ok(count(50)>0&&count(50)<count(100));
console.log('FREE-04.22 crowd renderer OK');
