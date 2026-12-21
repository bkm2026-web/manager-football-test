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
assert.doesNotMatch(desk(v.state),/job-live-start|office-open/);
const sq=C.managerSquad(v.state);
apply('manager-lineup',{club,shape:sq.shape,xi:sq.xi});
apply('manager-plan',{plan:'attack'});
for(let i=0;i<80;i++){
 if(step())break;
 if(i===2){
  v=slot().read();
  assert.equal(jobs().current.plan,'attack');
  assert.deepEqual(jobs().current.lineup.xi,sq.xi);
  const bad=structuredClone(v.state);
  bad.coaching.current.w++;
  assert.throws(()=>C.validate(bad));
 }
}
const record=jobs().history.at(-1);
assert.equal(jobs().current,null);
assert.equal(record.endRound,offer.total);
function verify(){
 const league=C.competitionWorldLeague(v.state,offer.country,1,offer.tier);
 const row=league.rows.find(r=>r.id===club);
 for(const k of ['w','d','l'])assert.equal(record[k],row[k]);
 assert.equal(row.pts,3*record.w+record.d);
}
verify();
apply('season');v=slot().read();verify();
assert.equal(C.seasonNumber(v.state),2);
assert.ok(jobs().reputation>15);
db.clear();v=slot().commit(null,s);
for(let n=0;n<4;n++)step();
const mid=jobs().offers.find(o=>o.country&&o.played>0);
assert.ok(mid);
const league=()=>C.competitionWorldLeague(v.state,mid.country,1,mid.tier);
const previous=league().rounds.slice(0,mid.played);
apply('manager-sign',{club:mid.id});
assert.equal(jobs().current.w,0);
for(let n=0;n<4;n++)step();
assert.deepEqual(league().rounds.slice(0,mid.played),previous);
const games=jobs().current.cursor-mid.played;
apply('manager-resign');
assert.ok(!jobs().offers.some(o=>o.id===mid.id));
const r=jobs().history.at(-1);
assert.equal(r.w+r.d+r.l,games);
apply('manager-return');
assert.equal(C.managerJobs(slot().read().state).current.club,C.USER);
console.log('FREE-04.8: offers, XI, host calendar, standings, archive, resignation OK');
