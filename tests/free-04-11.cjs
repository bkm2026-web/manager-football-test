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
const abroad=process.argv.includes('--abroad');
const club=jobs().offers.find(o=>!!o.country===abroad).id;
apply('manager-sign',{club});
const sq=C.managerSquad(v.state);
apply('manager-lineup',{club,shape:sq.shape,xi:sq.xi});
apply('manager-plan',{plan:'attack'});
for(let season=1;season<=2;season++){
 for(let i=0;i<150;i++){const stop=step();if(stop){assert.equal(stop,'season');break;}}
 const e=v.state.coaching.extension;
 console.log(club,season,e?.tier,e?.through,e?.w,e?.l);
 assert.equal(e.club,club);
 v=slot().read();
 assert.deepEqual(v.state.coaching.extension,e);
 const payload={club,season,years:2};
 if(season===1){
  assert.match(desk(v.state),/manager-extend/);
  assert.throws(()=>apply('manager-extend',{...payload,years:4}));
  assert.throws(()=>apply('manager-extend',{...payload,club:C.USER}));
  for(const years of [1,3]){
   const trial=C.commandCurrent(v.state,{type:'manager-extend',...payload,years});
   assert.equal(trial.coaching.extension.through,season+years);
  }
  const free=C.commandCurrent(v.state,{type:'manager-extend',...payload,years:0});
  assert.equal(free.coaching.extension,undefined);
  assert.match(desk(free),/manager-season/);
  const next=C.commandCurrent(free,{type:'season'});
  assert.ok(C.managerJobs(next).offers.length);
  apply('manager-extend',payload);
 }
 assert.match(desk(v.state),/manager-season/);
 assert.throws(()=>apply('manager-extend',payload));
 v=slot().read();
 const played=jobs().played;
 apply('season');
 v=slot().read();
 assert.equal(jobs().played,played);
 assert.equal(jobs().current.club,club);
 assert.equal(jobs().current.plan,'attack');
 assert.equal(jobs().current.through,3);
 assert.equal(C.managerSquad(v.state).xi.length,11);
 assert.ok(C.managerMarket(v.state));
 assert.ok(C.managerCampus(v.state));
 assert.match(desk(v.state),/job-open/);
 if(season===1){
  const job=jobs().current;
  assert.equal(job.country,abroad?'MLT':'ROU');
  const first=C.commandCurrent(v.state,{type:'manager-live',step:'start'});
  assert.ok(first.coaching.live);
 }
 console.log('next',jobs().current.tier,v.state.tier);
}
apply('manager-resign');
apply('manager-return');
assert.equal(jobs().current.club,C.USER);
