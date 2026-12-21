const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const jobs=()=>C.managerJobs(v.state);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const desk=Function('C','tr','button','esc','notice',ui.slice(ui.indexOf('let abroadOffers'),ui.indexOf('function managerPath'))+';abroadOffers=true;return managerDesk')(C,(a,b)=>b,a=>a,String,String);
const step=()=>{const {action,stop}=C.simulationStep(v.state);if(stop)return stop;apply(action.type,action);};
const offers=jobs().offers.filter(r=>r.country);
assert.equal(new Set(offers.map(o=>o.country)).size,3);
assert.equal(jobs().offers.filter(o=>!o.country).length,3);
const offer=offers[0],club=offer.id;
assert.match(desk(s),/jobs-abroad/);
assert.ok(desk(s).includes(offer.name));
assert.throws(()=>apply('manager-sign',{club:'FAKE'}));
apply('manager-sign',{club});
assert.equal(v.state.country,s.country);
assert.deepEqual(C.user(v.state),C.user(s));
assert.match(desk(v.state),/job-open/);
assert.doesNotMatch(desk(v.state),/office-open/);
const M=require('../js/r23-match');
const live=(step,data={})=>apply('manager-live',{step,...data}).coaching.live;
assert.match(desk(v.state),/job-live-start/);
for(let n=0;n<offer.total;n++){
 let m=live('start');
 const side=m.home.id===club?'home':'away',t=m[side];
 assert.throws(()=>apply('manager-resign'));
 if(!n){
 const sub=t.players.find(p=>!t.xi.includes(p.id)&&p.role===t.players.find(q=>q.id===t.xi[1]).role);
 const plan={...t.plan,press:t.plan.press==='high'?'low':'high'};
 m=live('live',{minute:M.minute(m),plan,changes:[{slot:1,in:sub.id}]});
 v=slot().read();
 assert.equal(v.state.coaching.live[side].xi[1],sub.id);
 assert.equal(m[side].plan.press,plan.press);
 }
 m=live('full',{minute:M.minute(m)});
 const score=M.score(m);
 live('record');
 v=slot().read();
 const rows=v.state.coaching.hostRounds['1|'+offer.country+'|'+offer.tier];
 assert.equal(rows.length,n+1);
 const f=rows[n].find(f=>f.home===club||f.away===club);
 assert.deepEqual([f.h,f.a],score);
 assert.throws(()=>live('record'));
}
console.log('Live OK')
