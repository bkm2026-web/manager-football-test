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
for(const k of ['teams','finance','schedule','marketBasic','results','rng'])assert.deepEqual(signed[k],s[k]);
assert.equal(slot().read().state.coaching.current.club,first.id);
assert.throws(()=>apply('manager-plan',{plan:'invalid'}));
assert.equal(apply('manager-plan',{plan:'attack'}).coaching.current.plan,'attack');
assert.equal(apply('manager-resign').coaching.current,null);
assert.equal(apply('manager-return').coaching.current.club,C.USER);
assert.ok(!C.managerJobs(v.state).offers.some(r=>r.id===first.id));first=C.managerJobs(v.state).offers[0];
apply('manager-sign',{club:first.id});
apply('manager-plan',{plan:'protect'});
let duel=false;
for(let i=0;i<80&&v.state.coaching.current;i++){
 const a=C.simulationStep(v.state).action;
 assert.ok(a);
 v=store.apply(v.raw,a);
 const m=v.state.match;
 if(m)for(const t of [m.home,m.away])if(t.id===first.id){duel=true;assert.equal(t.plan.press,'low')}
}
assert.ok(duel);
const end=slot().read().state;
assert.equal(end.coaching.current,null);
const row=C.table(end).find(t=>t.id===first.id),r=end.coaching.history.at(-1);
assert.deepEqual([r.club,r.w,r.d,r.l],[first.id,row.w,row.d,row.l]);
assert.equal(C.managerJobs(end).played,row.p);
assert.equal(apply('manager-return').round,end.round);
console.log('FREE-04 OK',first.name,row.p,r.w,r.d,r.l);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const desk=Function('C','tr','button','notice','esc','let abroadOffers=false;'+ui.slice(ui.indexOf('function crowdText('),ui.indexOf('function directDialog('))+ui.slice(ui.indexOf('function managerDesk'),ui.indexOf('function managerPath'))+';return managerDesk')(C,a=>a,a=>a,String,String);
// FREE-04.18: the desk lists offers; signing moved into the offer detail panel (covered by free-04-18).
assert.match(desk(initial),/offer-view/);
assert.match(desk(signed),/manager-step/);
assert.match(desk(end),/manager-return/);
// FREE-04.x: at season end the desk offers an extension before the manager becomes a free agent.
assert.match(desk(end),/manager-extend/);
