import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';
import Catalog from '../js/r23-catalog.js';

const make=(country='ROU')=>C.createCurrent({country,manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
const quote=(s,target)=>{
 const v=C.clubBasic(s);
 return H.facilityPreview(s,v.investments.find(x=>x.target===target),v.advanced.projects.find(p=>p.target===target));
};
const order=(s,target)=>C.commandCurrent(s,{type:'club-invest',target});
function finish(s,target){
 for(let i=0;i<100;i++){
  const v=C.clubBasic(s),p=v.advanced.projects.find(p=>p.target===target);
  if(p?.ready&&v.canManage)return C.commandCurrent(s,{type:'club-complete',project:p.id});
  s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
 }
 throw Error('project not ready');
}
test('ECON-05 offers use local costs and 12 incremental upkeep dues in every market without writes',()=>{
 for(const a of Catalog.countries){
  const s=make(a.code),raw=C.pack(s),v=C.clubBasic(s);
  for(const x of v.investments){
   const q=H.facilityPreview(s,x);
   if(!['medical','training','academy'].includes(x.target)){assert.equal(q,null);continue;}
   assert.equal(q.upkeep,0);assert.equal(x.days,63);
   assert.equal(q.investmentAndDues,x.cost+12*x.extraUpkeep);
   assert.equal(q.balanceAfter,s.finance.balance-x.cost);
   assert.equal(q.extra,x.extraUpkeep);assert.equal(x.visibleMax,3);
  }
  assert.equal(C.pack(s),raw);
 }
});
test('ECON-05 academy preview reflects intake and U20 growth, pending payments and an unaffordable upgrade',()=>{
 const s=make(),q=quote(s,'academy');
 assert.deepEqual(q.next,{attributes:4,intakePotential:4,youthXP:1});
 assert.deepEqual([q.balanceAfter,q.investmentAndDues],[11508,9472]);
 const p=order(s,'academy'),paid=quote(p,'academy');
 assert.equal(p.finance.balance,q.balanceAfter);assert.equal(paid.balanceAfter,null);
 assert.equal(paid.paid,true);assert.deepEqual(paid.current,q.current);
 assert.equal(paid.investmentAndDues,q.investmentAndDues);
 const done=finish(p,'academy'),n=quote(done,'academy');
 assert.deepEqual(n.current,q.next);assert.deepEqual(n.next,{attributes:8,intakePotential:8,youthXP:2});
 assert.equal(n.upkeep,40);assert.ok(n.balanceAfter<0);assert.throws(()=>order(done,'academy'),/budget/);
 assert.equal(C.clubBasic(done).investments.find(x=>x.target==='academy').days,91);
 assert.deepEqual(quote(C.unpack(C.pack(done)),'academy'),n);
});
test('ECON-05 medical example uses actual physio and active specialist, without changing injury history',()=>{
 let s=finish(order(make(),'physio'),'physio');
 const specialist=C.clubBasic(s).advanced.medicalCandidates[0];
 s=C.commandCurrent(s,{type:'staff-contract',id:specialist.id});
 const raw=C.pack(s),q=quote(s,'medical');
 assert.equal(q.current.days,B.injuryDuration(s,s.clubId,14));
 assert.equal(q.current.days,12-specialist.skill);assert.equal(q.next.days,10-specialist.skill);
 assert.equal(C.pack(s),raw);
});
test('ECON-05 training bonus is expressed in points, with exact partial work and maximum level',()=>{
 const s=make(),v=C.clubBasic(s),x=v.investments.find(x=>x.target==='training');
 assert.deepEqual(quote(s,'training').next,{points:4});
 const legacy=H.facilityPreview(s,x,{target:'training',level:2,cost:2498});
 assert.deepEqual(legacy.next,{points:2});assert.equal(legacy.extra,20);assert.equal(legacy.investmentAndDues,2738);
 const max=H.facilityPreview(s,{...x,level:5,cost:null,delta:0});
 assert.deepEqual(max,{current:{points:8},upkeep:80,next:null});
});
