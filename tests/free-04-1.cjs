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
const M=require('../js/r23-match'),ui=require('node:fs').readFileSync(__dirname+'/../js/r23-manager-ui.js','utf8');
const {jobRoster,changeJobXI}=Function('M','button','tr','esc',ui.slice(ui.indexOf('function jobRoster'),ui.indexOf('function managerDesk'))+';return {jobRoster,changeJobXI}')(M,a=>a,a=>a,String);
const club=first.id,action='manager-lineup';
assert.equal(C.managerSquad(s),null);
assert.throws(()=>apply(action,{club,auto:true}));
const signed=apply('manager-sign',{club});
const d={...C.managerSquad(signed),slot:0};
for(let i=0;i<Object.keys(d.shapes).length;i++){
 changeJobXI(d,'job-shape');
 M.checkXI(d.players,d.xi,d.shape);
}
const sub=d.players.findIndex(p=>p.eligible&&p.role==='GK'&&!d.xi.includes(p.id));
assert.ok(sub>=0);
changeJobXI(d,'job-swap',sub);
assert.equal(d.xi[0],d.players[sub].id);
assert.match(jobRoster(d),/job-save/);
assert.throws(()=>apply(action,{club,shape:d.shape,xi:d.xi.map(()=>d.xi[0])}));
assert.throws(()=>apply(action,{club:C.USER,shape:d.shape,xi:d.xi}));
const save=()=>apply(action,{club,shape:d.shape,xi:d.xi});
const edited=save();
assert.deepEqual(C.managerSquad(slot().read().state).xi,d.xi);
assert.deepEqual(edited.teams,signed.teams);
assert.deepEqual(edited.lineup,signed.lineup);
for(const status of [{until:999},{league:1}]){
 const injured=structuredClone(edited);
 injured.basic.availability[d.xi[0]]=status;
 const replacement=C.managerSquad(injured);
 assert.deepEqual(replacement.changed,[d.xi[0]]);
 assert.deepEqual(replacement.xi.slice(1),d.xi.slice(1));
 assert.equal(replacement.players[sub].eligible,false);
 assert.deepEqual(injured.coaching.current.lineup.xi,d.xi);
}
assert.equal(C.managerSquad(apply(action,{club,auto:true})).custom,false);
save();
const duel=s.schedule.findIndex(row=>row.some(f=>[f.home,f.away].includes(club)&&[f.home,f.away].includes(C.USER)));
for(let i=0;i<2*duel;i++)v=store.apply(v.raw,C.simulationStep(v.state).action);
const before=C.managerSquad(v.state);
v=store.apply(v.raw,C.simulationStep(v.state).action);
const match=v.state.match,side=match.home.id===club?match.home:match.away;
assert.equal(side.id,club);
assert.deepEqual(side.used.slice(0,11),before.xi);
assert.deepEqual(C.managerSquad(slot().read().state).custom,true);
assert.equal(C.managerSquad(apply('manager-resign')),null);
console.log('FREE-04.1: manual XI, availability, persistence and kickoff OK');
