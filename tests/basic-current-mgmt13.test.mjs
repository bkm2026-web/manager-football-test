import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';

const make=(seed=2)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const transfers=(s,auto)=>C.commandCurrent(s,{type:'management-delegate',task:'transfers',enabled:true,listReserves:auto});
const offer=s=>{
 const plan=C.transferPlan(s);
 return C.market(s).offers.find(o=>o.player.id===plan?.id);
};
// Synthetic league ratings are only used for read-only planning. The manager
// can sign the same available free agent in the original, unmodified career.
function keepers(s,rating,limit=Infinity){
 const x=structuredClone(s);
 for(const t of x.teams.filter(t=>t.id!==x.clubId).slice(0,limit))
  for(const p of t.players.filter(p=>p.role==='GK'))p.save=rating;
 return x;
}
test('MGMT13 prioritizes a severe league-relative shortfall without requiring a star or changing ratings',()=>{
 const s=transfers(make(),true),raw=C.pack(s),normal=offer(s);
 assert.equal(normal.player.role,'MID');
 const gk=Math.max(...C.user(s).players.filter(p=>p.role==='GK').map(M.quality));
 assert.equal(offer(keepers(s,gk+10)).player.id,normal.player.id);
 assert.equal(offer(keepers(s,95,1)).player.id,normal.player.id);
 assert.equal(offer(keepers(transfers(make(),false),gk+22)).player.id,normal.player.id);
 const x=keepers(s,gk+22),before=JSON.stringify(x),target=offer(x);
 assert.equal(target.player.role,'GK');
 assert.equal(target.cost,0);
 assert.ok(M.quality(target.player)>gk);
 assert.ok(M.quality(target.player)<gk+22);
 assert.equal(JSON.stringify(x),before);
 assert.equal(C.pack(s),raw);
 assert.ok(C.market(s).offers.some(o=>o.player.id===target.player.id&&o.canBuy));
});
test('MGMT13 a deficit cannot override payroll, open negotiations or market limits',()=>{
 const x=keepers(transfers(make(),true),95);
 assert.equal(offer(x).player.role,'GK');
 const poor=structuredClone(x);
 poor.finance.balance=3*C.finance(poor).periodExpense;
 assert.equal(C.transferPlan(poor),null);
 const busy=structuredClone(x);
 busy.marketEvolution.threads=[{}];
 assert.equal(C.transferPlan(busy),null);
 const closed=structuredClone(x);
 closed.round=7;
 assert.equal(C.transferPlan(closed),null);
});
test('MGMT13 deterministic planning survives reload, leaving manual play unchanged',()=>{
 const s=make(),n=C.unpack(C.pack(s));
 assert.deepEqual(C.transferPlan(s),C.transferPlan(n));
 const auto=transfers(s,true);
 assert.deepEqual(C.transferPlan(auto),C.transferPlan(C.unpack(C.pack(auto))));
 const step=s=>C.commandCurrent(s,C.simulationStep(s).action);
 const after=step(step(s));
 assert.equal(after.marketBasic.deals.length,0);
 assert.ok(!after.managementBasic.autoTransfers);
});
test('MGMT13 compares the third or fifth midfielder according to the formation',()=>{
 const s=transfers(make(1),true);
 // Opponents have three strong midfielders but no comparable fourth or fifth.
 // Keep these synthetic players out of the eligible transfer pool.
 for(const t of s.teams.filter(t=>t.id!==s.clubId)){
  for(const [i,p] of t.players.filter(p=>p.role==='MID').entries()){
   p.pass=p.defend=i<3?78:42;
   p.age=34;
  }
 }
 assert.equal(offer(s).player.role,'MID');
 s.tactics.formation='4-5-1';
 assert.equal(offer(s).player.role,'DEF');
});
