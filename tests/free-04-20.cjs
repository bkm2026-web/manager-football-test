const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,clubAppealVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const section=(a,b)=>ui.slice(ui.indexOf(a),ui.indexOf(b,ui.indexOf(a)));
const panel=Function('C','tr','button','esc','euro',section('function stadiumName','function matchVenue')+section('function jobCampusName','function jobDevelopmentPanel')+section('function offerPanel','let abroadOffers')+';return offerPanel')(C,(a,b)=>b,a=>a,String,n=>'EUR '+n);
const T=require('../js/r24-market');
const id=C.managerJobs(s).offers[0].id;
const old=structuredClone(s);
delete old.worldEvolution.clubAppealVersion;
assert.equal(T.clubAppeal(old,id),0);
assert.ok(T.clubAppeal(s,id)>0);
const a=T.accountView(s,id),b=T.accountView(old,id);
console.log(a.sponsorBonus,a.sponsor,b.sponsor);
assert.ok(a.sponsorBonus>0&&a.sponsorBonus<=.03*b.sponsor);
assert.equal(a.net-b.net,a.sponsorBonus);
assert.equal(a.receipts-b.receipts,a.sponsorBonus);
assert.equal(T.clubAppeal(s,C.USER),0);
assert.deepEqual(T.accountView(slot().read().state,id),a);
const away=C.managerJobs(s).offers.find(o=>o.country);
for(const o of C.managerJobs(s).offers)assert.match(panel(s,o),/Sponsor bonus/);
const signed=apply('manager-sign',{club:away.id});
const h=T.hostAccount(signed,away.id,away.tier,C.managerJobs(signed).rows.length);
assert.ok(h.sponsorBonus>=0&&h.sponsorBonus<=.03*(h.sponsor-h.sponsorBonus));
for(let i=0;i<150;i++){
 if(v.state.coaching?.cupSession){
  apply('manager-live',{step:'full',minute:5});
  apply('manager-live',{step:'record'});
 }else{
  if(C.simulationStep(v.state).stop==='season')break;
  apply('manager-calendar');
 }
}
assert.equal(C.simulationStep(v.state).stop,'season');
assert.equal(slot().read().state.worldEvolution.clubAppealVersion,1);
console.log('FREE-04.20 OK');
