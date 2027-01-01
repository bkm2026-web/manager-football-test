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
for(const buy of [false,true]){
 assert.match(panel({mode:buy?'direct-buy':'direct-sell',view:view()}),/office-direct/);

 const before=view(),o=before.direct.find(r=>r.buy===buy);

 assert.ok(o);
 const payload={club,direct:true,buy,other:o.other,player:o.player.id,fee:o.fee};
 assert.throws(()=>apply('manager-trade',{...payload,fee:0}));
 const otherBalance=v.state.marketBasic.aiFunds[o.other].balance;
 const after=apply('manager-trade',payload);
 assert.throws(()=>apply('manager-trade',payload));
 v=slot().read();
 assert.equal(after.marketBasic.aiFunds[o.other].balance,otherBalance+(buy?o.fee:-o.fee));
 assert.equal(view().balance,before.balance+(buy?-o.fee:o.fee));
 assert.equal(view().contracts.length,before.contracts.length+(buy?1:-1));
 assert.equal(view().payroll,before.payroll+o.delta);
 assert.equal(after.marketBasic.aiAccounts.contracts[o.player.id].clubId,buy?club:o.other);
 assert.equal(C.managerSquad(v.state).xi.length,11);
}
apply('manager-resign');
apply('manager-return');
assert.equal(slot().read().state.rosterBasic.aiDeals.filter(d=>d.direct).length,2);
db.clear();v=slot().commit(null,signed);
const xi=C.managerSquad(v.state);
apply('manager-lineup',{club,shape:xi.shape,xi:xi.xi});
for(let n=0;n<5;n++){
 const o=view().direct.find(r=>!r.buy&&r.player.role==='GK')||view().direct.find(r=>!r.buy);
 apply('manager-trade',{club,direct:true,buy:false,other:o.other,player:o.player.id,fee:o.fee});
 assert.equal(view().contracts.length,17-n);
 assert.ok(!C.managerSquad(v.state).xi.includes(o.player.id));
}
assert.ok(!view().direct.some(o=>!o.buy));
for(let n=0;n<80;n++){
 const {action,stop}=C.simulationStep(v.state);
 if(stop){assert.equal(stop,'season');break}

 apply(action.type,action);
}
apply('season');assert.equal(C.seasonNumber(slot().read().state),2);
console.log('FREE-04.5: transfers, reload, floor, cups and rollover OK');
