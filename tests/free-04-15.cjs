const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const profile=()=>C.managerProfile(v.state),club='LUX:2:4';
assert.equal(profile().reputation,15);
assert.deepEqual(profile().honours,[]);
function runSeason(external){
 for(let i=0;i<150;i++){
  if(v.state.coaching?.cupSession){
   apply('manager-live',{step:'full',minute:5});
   apply('manager-live',{step:'record'});
  }else{
   const step=C.simulationStep(v.state);
   if(step.stop==='season')return;
   if(external)apply('manager-calendar');else apply(step.action.type,step.action);
  }
 }
 assert.fail('season');
}
if(process.argv.includes('--founder')){
 runSeason(false);
 const before=profile();
 apply('season');
 assert.equal(profile().entries.length,2);
 assert.equal(profile().entries[0].after,before.reputation);
 assert.equal(profile().entries[1].before,before.reputation);
 apply('manager-resign');
 assert.deepEqual(profile().cups,before.cups);
 assert.deepEqual(profile().honours,before.honours);
 apply('manager-return');
 assert.deepEqual(profile().totals,before.totals);
}else{
 apply('manager-sign',{club});
 apply('manager-plan',{plan:'attack'});
 runSeason(true);
 const first=profile();
 assert.equal(first.honours.filter(h=>h.kind==='national'&&h.club===club).length,1);
 assert.equal(first.moves.length,1);
 assert.equal(first.moves[0].to,1);
 assert.equal(first.cups.w+first.cups.d+first.cups.l,3);
 const old=structuredClone(v.state);
 old.coaching.cupLog.forEach(r=>delete r.final);
 assert.deepEqual(C.managerProfile(old).honours,first.honours);
 apply('manager-extend',{club,season:1,years:2});apply('manager-calendar');
 runSeason(true);
 const p=profile();
 assert.equal(p.clubs,1);
 assert.equal(p.entries[1].before,first.reputation);
 assert.equal(p.cups.w+p.cups.d+p.cups.l,6);
 assert.ok(p.honours.every(h=>h.club===club));
 assert.equal(p.honours.filter(h=>h.kind==='national').length,1);
 assert.equal(p.totals.w+p.totals.d+p.totals.l,C.managerJobs(v.state).played);
 v=slot().read();assert.deepEqual(profile(),p);
}
assert.equal(profile().reputation,C.managerJobs(v.state).reputation);
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const render=Function('C','tr','esc','button','notice','cupName',ui.slice(ui.indexOf('function managerProfilePanel'),ui.indexOf('let abroadOffers'))+';return managerProfilePanel')(C,(a,b)=>a,String,String,String,String);
const html=render(v.state);
assert.match(html,/Trofee/);
assert.doesNotMatch(html,/undefined|NaN/);
console.log('FREE-04.15 OK',profile().moves,profile().honours);
const result=profile();
assert.equal(result.byClub.length,1);
assert.deepEqual(result.byClub[0].league,result.totals);
assert.deepEqual(result.byClub[0].cups,result.cups);
assert.equal(result.byClub[0].titles,result.honours.length);
assert.match(html,/Bilanț pe club/);
