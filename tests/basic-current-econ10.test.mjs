import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';

function setup(){
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
 return C.commandCurrent(s,{type:'academy-promote',id:C.academy(s).players.find(v=>v.canPromote).player.id});
}
test('ECON-10 public estimates cannot create receipts or change a save',()=>{
 const s=setup(),raw=C.pack(s),v=s.academy.promotions[0];
 const r=C.academyReport(s),g=r.graduates[v.id];
 assert.deepEqual(g.valuation,{initial:T.value(v.player,s),current:T.value(v.player,s),base:T.salePrice(v.player,s)});
 assert.equal(r.receipts,0);
 assert.equal(r.expiring,0);
 assert.equal(C.pack(s),raw);
 const p=C.user(s).players.find(x=>x.id===v.id);
 p.age=31;
 const next=C.academyReport(s).graduates[v.id].valuation;
 assert.equal(next.initial,g.valuation.initial);
 assert.equal(next.current,T.value(p,s));
 assert.ok(next.current<next.initial);
});
test('ECON-10 only delegated expiring contracts get a forecast based on the actual plan',()=>{
 const s=setup(),id=s.academy.promotions[0].id;
 s.squad.players[id].expires=1;
 assert.equal(C.academyReport(s).expiring,1);
 for(const mode of ['manual','review','auto']){
  s.managementBasic.contractMode=mode;
  const c=C.academyReport(s).graduates[id].contract;
  const {approve,reason}=C.contractPlan(s).rows.find(r=>r.id===id);
  assert.deepEqual(c.forecast,mode==='auto'?{approve,reason}:undefined);
 }
 s.marketAdvanced.renewals.push({id},{id:'other'});
 s.squad.players[id].expires=3;
 const r=C.academyReport(s);
 assert.equal(r.expiring,0);
 assert.deepEqual(r.graduates[id].contract,{expires:3,due:false,renewals:1});
});
test('ECON-10 first sales cover billed academy costs only once, without loans or buybacks',()=>{
 const s=setup(),id=s.academy.promotions[0].id;
 s.clubBasic.events.push({kind:'investment',target:'academy',day:1,level:3,cost:8992});
 s.finance.entries.push({kind:'operations',day:30});
 const sale={kind:'sale',out:{id},season:2,amount:9000};
 s.marketBasic.deals.push({...sale,kind:'loan',season:1,mode:'outbound'});
 assert.equal(C.academyReport(s).graduates[id].away,true);
 s.journey.season=3;
 s.marketBasic.deals.push(sale,{...sale,amount:12000});
 const r=C.academyReport(s);
 assert.equal(r.receipts,9000);
 assert.equal(r.coverage,9000-8992-r.upkeep);
 assert.ok(r.upkeep>0);
 assert.equal(r.graduates[id].valuation,undefined);
 assert.equal(r.graduates[id].away,undefined);
});
