import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
const fresh=()=>C.createCurrent({country:'ROU',manager:'Ana',name:'Club Test',color:'#208060',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const act=C.commandCurrent,restore=s=>C.unpack(C.pack(s));
const offer=(o,out=null)=>({type:o.clubId?'market-buy':'market-free',id:o.player.id,out,...(!out?{mode:'expand'}:{}),quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}});
test('15 replacements in one window, including after reload at 8',()=>{
 let s=fresh();
 for(let i=0;i<15;i++){
  const m=C.market(s);
  assert.equal(m.open,true);
  assert.equal(m.windowDeals,i);
  if(i<4){
   const o=m.offers.find(o=>o.clubId&&o.player.role===['DEF','MID','DEF','MID'][i]&&o.releases.some(v=>v.loanEligible));
   s=act(s,{type:'market-loan',id:o.player.id,out:o.releases.find(v=>v.loanEligible).id,quote:o.quote});
   continue;
  }
  const o=m.offers.filter(o=>o.canBuy&&o.releases.length&&o.cost<=m.budget).sort((a,b)=>a.cost-b.cost)[0];
  assert.ok(o,'missing replacement '+i);
  s=act(s,offer(o,o.releases[0].id));
  if(i===7)s=restore(s);
 }
 const m=C.market(restore(s));
 assert.equal(m.windowDeals,15);
 assert.equal(m.open,true);
 assert.equal(m.rosterSize,18);
 assert.equal(m.window,0);
});
test('12 independent talks, duplicate rejected, cancellation affects only chosen proposal',()=>{
 let s=fresh();
 const proposals=C.market(s).offers.filter(o=>!o.clubId).slice(0,12).map(o=>({type:'market-propose',proposal:offer(o)}));
 for(const a of proposals)s=act(s,a);
 s=restore(s);
 const ids=C.market(s).evolution.threads.map(t=>t.id);
 assert.equal(ids.length,12);
 assert.throws(()=>act(s,proposals[0]),/negotiationCapacity/);
 s=act(s,{type:'market-cancel',threadId:ids[8]});
 assert.deepEqual(C.market(restore(s)).evolution.threads.map(t=>t.id),ids.filter(i=>i!==ids[8]));
});
test('100 watched players survive reload and can be individually removed',()=>{
 let s=fresh();
 const ids=C.market(s).offers.slice(0,100).map(o=>o.player.id);
 assert.equal(new Set(ids).size,100);
 for(const id of ids)s=act(s,{type:'market-watch',id});
 s=restore(s);
 assert.deepEqual(C.market(s).watch,ids);
 s=act(s,{type:'market-watch',id:ids[32]});
 assert.deepEqual(C.market(restore(s)).watch,ids.filter(id=>id!==ids[32]));
});
test('13 paid scouting assignments in season one, simultaneous capacity enforced',()=>{
 let s=act(fresh(),{type:'club-invest',target:'scout'});
 const order=id=>({type:'scout-order',id,mode:'initial'});
 for(let step=0;step<80&&s.scoutingAdvanced.assignments.length<13;step++){
  if(s.phase==='ready'&&!s.world?.current){
   const project=s.clubBasic.events.findIndex(e=>e.kind==='project'&&e.target==='scout');
   if(!s.clubBasic.levels.scout&&s.clubBasic.events[project].dueDay<=C.calendarClock(s).day)
    s=act(s,{type:'club-complete',project:project+1});
   const q=C.market(s).scouting;
   const targets=C.market(s).offers.filter(o=>!s.scoutingAdvanced.assignments.some(a=>a.playerId===o.player.id));
   for(let i=0;i<q.capacity-q.pending&&s.scoutingAdvanced.assignments.length<13;i++){
    s=act(s,order(targets[i].player.id));
   }
   if(!step)assert.throws(()=>act(s,order(targets[1].player.id)),/scoutCapacity/);
  }
  if(s.scoutingAdvanced.assignments.length<13)s=act(s,C.progression(s).action);
 }
 const rows=restore(s).scoutingAdvanced.assignments;
 assert.equal(rows.length,13);
 assert.ok(rows.every(a=>a.season===1&&a.cost>0));
});
