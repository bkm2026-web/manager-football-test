const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
let first=C.managerJobs(s).offers[0];
assert.throws(()=>apply('manager-sign',{club:C.USER}));
const signed=apply('manager-sign',{club:first.id});
const club=first.id,view=()=>C.managerMarket(v.state),ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const panel=Function('tr','button','euro','esc','notice',ui.slice(ui.indexOf('function officePanel'),ui.indexOf('async function officeControl'))+';return officePanel')((a,b)=>b,a=>a,String,String,String);
const T=require('../js/r24-market'),catalog=require('../js/r23-catalog');
const roster=(s,o)=>{
 const country=catalog.countries.find(c=>c.code===o.country);
 const team=country.divisions.flatMap(d=>d.clubs).find(t=>t.id===o.other);
 return T.projectedRoster(s,team,country);
};
const transfers=[];
for(const buy of [false,true]){
 const before=view(),o=before.direct.find(r=>r.international&&r.buy===buy&&r.country!==transfers[0]?.country);
 assert.ok(o);
 transfers.push(o);
 const render=scope=>panel({view:before,mode:buy?'direct-buy':'direct-sell',scope,selected:o.player.id});
 assert.ok(render('abroad').includes(o.country+' · '+o.name));
 assert.ok(!render('local').includes(o.country+' · '+o.name));
 assert.match(render('all'),/office-direct/);
 const cash=T.foreignFunds(v.state,o.other),players=roster(v.state,o);
 const payload={club,direct:true,buy,other:o.other,player:o.player.id,fee:o.fee};
 assert.throws(()=>apply('manager-trade',{...payload,fee:1}));
 apply('manager-trade',payload);
 assert.throws(()=>apply('manager-trade',payload));
 v=slot().read();
 const after=roster(v.state,o);
 assert.equal(after.length,players.length+(buy?-1:1));
 assert.equal(after.some(p=>p.id===o.player.id),!buy);
 assert.equal(T.foreignFunds(v.state,o.other),cash+(buy?o.fee:-o.fee));
 assert.equal(view().balance,before.balance+(buy?-o.fee:o.fee));
 assert.equal(view().contracts.some(c=>c.id===o.player.id),buy);
 console.log(o.country,buy,o.fee);
}
for(let n=0;n<80;n++){
 const {action,stop}=C.simulationStep(v.state);
 if(stop){assert.equal(stop,'season');break}

 apply(action.type,action);
}
apply('season');assert.equal(C.seasonNumber(slot().read().state),2);

for(const o of transfers){
 const players=roster(slot().read().state,o);
 assert.equal(players.length,o.buy?17:19);
 assert.equal(players.some(p=>p.id===o.player.id),!o.buy);
}
console.log('FREE-04.6: international transfers and rollover OK');
