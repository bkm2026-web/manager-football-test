import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import B from '../js/r24-calendar.js';
import M from '../js/r23-match.js';
import Z from '../js/r24-save-codec.js';

const make=(version=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
 globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
const ai=s=>s.teams.filter(t=>t.id!==s.clubId);
const primary={GK:'save',DEF:'defend',MID:'pass',FWD:'finish'};
const attrs=['save','finish','pass','defend','pace','stamina'];
function fixture(version){
 const s=make(version);
 s.round=B.transferWindows(s)[1][1]+1;
 const ps=ai(s)[0].players;
 for(const p of ps)Object.assign(p,{minutes:900,age:22,pace:65,pass:65,defend:65,finish:65,save:65});
 return [s,ps];
}
test('MGMT20 the last window must close first, and only the primary skill receives one point',()=>{
 const [s,ps]=fixture(),original=structuredClone(s);
 s.round--;
 Q.advanceAISeniors(s);
 assert.equal(s.squad.aiGrowth,undefined);
 s.round++;
 Q.advanceAISeniors(s);
 assert.deepEqual(new Set(ps.map(p=>p.role)),new Set(Object.keys(primary)));
 for(const p of ps){
  assert.equal(p[primary[p.role]],66);
  assert.equal(s.squad.aiGrowth[p.id],65);
  assert.equal(M.quality(p),66);
 }
 const earned=structuredClone(s);
 Q.advanceAISeniors(s);Q.reconcileAISeniors(s);
 assert.deepEqual(s,earned);
 Q.reconcileAISeniors(s,true);
 assert.deepEqual(s,original);
 const [legacy]=fixture(4);
 Q.advanceAISeniors(legacy);assert.equal(legacy.squad.aiGrowth,undefined);
});

test('MGMT20 age and league minutes, hard caps, market potential and returning manager loans',()=>{
 const [s,ps]=fixture();
 const cases=[[23,899,false],[23,900,true],[24,1349,false],[24,1350,true],[27,1350,true],[28,2700,false],[33,2700,false]];
 cases.forEach(([age,minutes],i)=>Object.assign(ps[i],{age,minutes}));
 const [blocked,room,loan,max]=ps.slice(cases.length);
 s.marketBasic.potential[blocked.id]=65;
 s.marketBasic.potential[room.id]=66;
 s.marketBasic.deals.push({season:1,kind:'loan',out:{id:loan.id}});
 max[primary[max.role]]=95;
 Q.advanceAISeniors(s);
 cases.forEach(([, ,eligible],i)=>assert.equal(Object.hasOwn(s.squad.aiGrowth,ps[i].id),eligible));
 assert.equal(M.quality(room),66);
 for(const p of [blocked,loan,max])assert.ok(!Object.hasOwn(s.squad.aiGrowth,p.id));
});

test('MGMT20 inconsistent growth records fail validation without touching the parent state',()=>{
 const [s,ps]=fixture();Q.advanceAISeniors(s);
 const id=ps[0].id;
 for(const edit of [
  n=>n.squad.aiGrowth[id]--,n=>n.squad.aiGrowth[id]=95,n=>n.squad.aiGrowth[id]=null,
  n=>n.squad.aiGrowth.unknown=65,n=>n.squad.aiGrowth[C.user(n).players[0].id]=65,
  n=>n.round--,n=>ai(n)[0].players[0].minutes=899,n=>n.marketBasic.potential[id]=65
 ]){
  const n=structuredClone(s);edit(n);
  assert.throws(()=>Q.reconcileAISeniors(n),/squadState/);
 }
 assert.equal(s.squad.aiGrowth[id],65);
});

test('MGMT20 real delegated season: save and resume, same annual roster as a single payment',()=>{
 let s=make();
 for(const task of ['lineup','training','contracts','transfers','academy'])
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:
   task==='transfers'?{enabled:true,listReserves:true}:{enabled:true})});
 let count=0,previous;
 for(let i=0;i<200;i++){
  const a=C.simulationStep(s).action||C.progression(s).action;
  if(a.type==='season')break;
  const before=s;s=C.commandCurrent(s,a);
  if(!s.squad.aiGrowth)continue;
  if(!count){
   assert.equal(s.round,B.transferWindows(s)[1][1]+1);
   const raw=C.pack(s);s=C.unpack(Z.expand(Z.compress(raw)));assert.equal(C.pack(s),raw);
   assert.equal(C.pack(C.commandCurrent(C.unpack(C.pack(before)),a)),raw);
   previous=ai(before).flatMap(t=>t.players);
   const invalid=structuredClone(s);
   invalid.squad.aiGrowth[Object.keys(invalid.squad.aiGrowth)[0]]++;
   assert.throws(()=>C.validate(invalid),/squadState/);
  }
  count++;
 }
 assert.ok(count>1);assert.equal(C.progression(s).action.type,'season');
 const base=structuredClone(s),earned=base.squad.aiGrowth;
 assert.ok(Object.keys(earned).length>0);
 for(const t of ai(base))for(const p of t.players){
  const q=previous.find(v=>v.id===p.id);
  for(const k of attrs){
   const credit=Object.hasOwn(earned,p.id)&&k===primary[p.role];
   assert.equal(p[k],q[k]+Number(credit));
   p[k]=q[k];
  }
 }
 delete base.squad.aiGrowth;
 const roll=x=>C.commandCurrent(x,{type:'season'});
 const n=roll(s),control=roll(base);
 assert.equal(n.squad.aiGrowth,undefined);
 assert.equal(C.pack(n),C.pack(control));
 for(const t of [...n.teams,...n.journey.inactive])for(const p of t.players){
  if(!Object.hasOwn(earned,p.id))continue;
  const q=previous.find(v=>v.id===p.id);
  const step=p.age<=23?2:1;
  for(const k of attrs)assert.equal(p[k],Math.min(95,q[k]+step));
 }
});
