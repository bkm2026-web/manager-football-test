const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const section=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b,ui.indexOf(a)));
const panel=Function('C','tr','button','esc','euro',section('function stadiumName','function matchVenue')+section('function jobCampusName','function jobDevelopmentPanel')+section('function offerPanel','let abroadOffers')+';return offerPanel')(C,(a,b)=>b,a=>a,String,n=>'EUR '+n);
const before=JSON.stringify(s),raw=v.raw;
for(const o of C.managerJobs(s).offers){
 const html=panel(s,o);
 assert.equal(JSON.stringify(s),before);
 assert.equal(slot().read().raw,raw);
 const signed=C.commandCurrent(s,{type:'manager-sign',club:o.id});
 const m=C.managerMarket(signed,true);
 assert.ok(html.includes('EUR '+m.budget));
 for(const p of C.managerSquad(signed).players)assert.ok(html.includes(p.name));
 for(const item of ['Stadium','Academy','Training ground','Coaching staff','offer-back','manager-sign'])assert.ok(html.includes(item),item);
 assert.doesNotMatch(html,/undefined|NaN/);
}
console.log('FREE-04.18 OK');
