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
const campus=()=>C.managerCampus(v.state);
const H=require("../js/r24-club"),Q=require("../js/r24-squad");
const render=Function('tr','button','euro','esc','notice',ui.slice(ui.indexOf('function jobCampusName'),ui.indexOf('function officePanel'))+';return jobCampusPanel')((a,b)=>a,a=>a,String,String,String);
for(const index of [0,1,2])assert.match(render({view:campus(),index,name:first.name}),/office-invest/);
for(const target of ['coach','academy','training']){
 const before=campus(),q=before.options.find(o=>o.target===target);
 const data={club,target,to:q.to,cost:q.cost};
 assert.throws(()=>apply('manager-invest',{...data,cost:0}));
 assert.throws(()=>apply('manager-invest',{...data,club:C.USER}));
 apply('manager-invest',data);
 assert.throws(()=>apply('manager-invest',data));
 v=slot().read();
 assert.equal(campus().balance,before.balance-q.cost);
 assert.equal(campus().upkeep,before.upkeep+q.upkeep);
}
const expensive=campus().options.find(q=>q.target==='training');
assert.ok(expensive.cost>campus().balance);
assert.doesNotMatch(render({view:campus(),index:2,name:first.name}),/office-invest/);
assert.throws(()=>apply('manager-invest',{club,...expensive}));
assert.deepEqual(C.user(v.state),C.user(signed));
assert.deepEqual(v.state.finance,signed.finance);
const bad=structuredClone(v.state);bad.marketBasic.campusEvents[0].cost--;
assert.throws(()=>C.validate(bad));
const team=v.state.teams.find(t=>t.id===club),player=team.players[0];
const side={players:[{...player,minutes:player.minutes+90,preparation:{sharpness:50,load:30}}]};
const probe=structuredClone(v.state);
Q.settleAI(probe,team,side,1);
assert.equal(probe.squad.aiPreparation[player.id].sharpness,56);
assert.equal(probe.squad.aiPreparation[player.id].load,43);
const funds=campus().balance;
apply('manager-resign');
assert.equal(campus(),null);
apply('manager-return');
v=slot().read();
assert.equal(v.state.marketBasic.aiFunds[club].balance,funds);
assert.deepEqual(H.campusLevels(v.state,club),{coach:1,training:3});
assert.equal(v.state.worldEvolution.aiAcademies[club],3);
for(let n=0;n<80;n++){
 const {action,stop}=C.simulationStep(v.state);
 if(stop){assert.equal(stop,'season');break}

 apply(action.type,action);
}
apply('season');assert.equal(C.seasonNumber(slot().read().state),2);
assert.deepEqual(H.campusLevels(slot().read().state,club),{coach:1,training:3});
assert.ok(v.state.worldEvolution.aiAcademies[club]>=3);
console.log('FREE-04.7: investments, sporting effects, resignation, ledger and rollover OK');

// A transfer can fund the next investment on the same sporting day.
db.clear();v=slot().commit(null,signed);
function spend(target){
 const q=campus().options.find(o=>o.target===target);
 apply('manager-invest',{club,target,to:q.to,cost:q.cost});
}
spend('coach');
const o=view().direct.find(r=>!r.buy&&r.international);
apply('manager-trade',{club,direct:true,buy:false,other:o.other,player:o.player.id,fee:o.fee});
spend('training');
v=slot().read();
assert.equal(campus().balance,view().balance);
assert.equal(v.state.marketBasic.campusEvents[1].afterDeals,1);
for(let n=0;n<50&&v.state.marketBasic.aiAccounts.months.length<3;n++){
 const {action}=C.simulationStep(v.state);
 apply(action.type,action);
}
const bills=v.state.marketBasic.aiAccounts.months;
assert.ok(bills.length>=3&&bills.every(m=>m.managed===club));
assert.equal(v.state.worldEvolution.aiAcademies[club],1);
apply('manager-resign');
for(let n=0;n<30&&v.state.marketBasic.aiAccounts.months.length===bills.length;n++){
 const {action}=C.simulationStep(v.state);
 apply(action.type,action);
}
assert.equal(slot().read().state.marketBasic.aiAccounts.months.at(-1).managed,undefined);
