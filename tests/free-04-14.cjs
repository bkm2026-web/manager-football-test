const assert=require('node:assert/strict'),C=require('../js/r23-career'),L=require('../js/r24-local-session');
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
const slot=()=>L.forCurrentSlot(storage,1);
const store=slot();
const initial=C.createCurrent({country:'ROU',manager:'Test',name:'Test Club',color:'#114433',seed:42,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
let v=store.commit(null,initial);
function apply(type,payload={}){v=store.apply(v.raw,{type,...payload});return v.state}
const s=apply('management-read-all');
assert.equal(C.management(s).unread,0);
const club=process.argv[2]||'ROU:4:4',dev=()=>C.managerDevelopment(v.state);
apply('manager-sign',{club});
const start=dev(),player=start.juniors[0].player.id;
const ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const render=Function('M','tr','button','esc','notice',ui.slice(ui.indexOf('function jobDevelopmentPanel'),ui.indexOf('function jobCampusPanel'))+';return jobDevelopmentPanel')(require('../js/r23-match'),(a,b)=>a,a=>a,String,String);
assert.match(render({development:start,index:1,selected:0,name:club}),/office-promote/);
assert.match(render({development:start,index:2,selected:-1,name:club}),/office-plan/);
assert.throws(()=>apply('manager-training',{club,plan:'other'}));
assert.throws(()=>apply('manager-promote',{club:C.USER,player}));
apply('manager-promote',{club,player});
assert.ok(C.managerMarket(v.state,true).contracts.find(p=>p.id===player).wage>0);
assert.throws(()=>apply('manager-promote',{club,player}));
assert.equal(dev().players.length,start.players.length+1);
apply('manager-training',{club,plan:'intensive'});
apply('manager-training',{club,player,plan:'recovery'});
for(let i=0;i<130;i++){
 if(C.simulationStep(v.state).stop==="season")break;
 if(v.state.coaching.cupSession){apply('manager-live',{step:'full',minute:5});apply('manager-live',{step:'record'});}
 else apply('manager-calendar');
}
v=slot().read();
const stats=v.state.coaching.training[club].players;
assert.ok(stats[player].load<0);
assert.ok(Object.values(stats).some(p=>p.gain>0&&p.load>0));
apply('manager-extend',{club,season:1,years:2});apply('manager-calendar');
assert.ok(dev().players.some(p=>p.id===player));
