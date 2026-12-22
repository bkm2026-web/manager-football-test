import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import T from '../js/r24-market.js';
import Catalog from '../js/r23-catalog.js';

const make=(country='ROU')=>C.createCurrent({country,manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
function promote(s){
 const v=C.academy(s).players.find(v=>v.canPromote);
 return C.commandCurrent(s,{type:'academy-promote',id:v.player.id});
}
test('ECON-08 next intake tracks vacancies and age, with no preview mutations',()=>{
 const s=make(),raw=C.pack(s);
 assert.deepEqual(C.academyIntake(s),{season:4,places:18,capacity:18});
 assert.equal(C.academyReport(s).works,0);
 assert.equal(C.pack(s),raw);
 const p=promote(s);
 assert.deepEqual(C.academyIntake(p),{season:2,places:1,capacity:18});
 assert.deepEqual(C.academyReport(C.unpack(C.pack(p))),C.academyReport(p));
 const mixed=structuredClone(s);
 mixed.academy.players[0].player.age=19;
 mixed.academy.players[1].player.age=18;
 assert.deepEqual(C.academyIntake(mixed),{season:2,places:1,capacity:18});
 mixed.academy.players.shift();
 assert.deepEqual(C.academyIntake(mixed),{season:2,places:1,capacity:18});
 assert.equal(C.academyIntake({...s,academyEvolution:undefined}),null);
 assert.equal(C.academyReport({...s,academyEvolution:undefined}),null);
});
// FREE-02.2b removed the 900-minute resale threshold: a graduate carries no sale progress,
// while the report keeps the valuation and contract read model.
test('ECON-08 graduates carry no resale threshold; valuation and contract remain in the report',()=>{
 const s=promote(make()),id=s.academy.promotions[0].id,raw=C.pack(s),g=C.academyReport(s).graduates[id];
 assert.equal(g.progress,undefined);assert.equal(g.sale,null);assert.equal(g.owned,true);
 assert.ok(g.valuation.current>0&&g.valuation.initial>0);assert.equal(g.contract.expires,C.seasonNumber(s)+1);
 assert.equal(T.resale,undefined);assert.equal(T.MIN_RESALE_MINUTES,undefined);
 assert.equal(C.pack(s),raw);
});
test('ECON-08 records only first senior sales of actual graduates, including older ledger rows',()=>{
 const s=promote(promote(make())),[a,b]=s.academy.promotions.map(x=>x.id);
 const deal=(id,kind,amount)=>({out:{id},kind,amount,season:2});
 s.marketBasic.deals.push(deal(a,'loan',120),deal(a,'sale',7200),deal(a,'sale',9000),deal(b,'sale',8300));
 for(let i=0;i<30;i++)s.marketBasic.deals.push(deal('other'+i,'sale',1100));
 const r=C.academyReport(s);
 assert.equal(r.receipts,15500);assert.equal(r.sold,2);
 assert.deepEqual(r.graduates[a].sale,{season:2,amount:7200});
 assert.equal(r.graduates[a].progress,undefined);
 assert.equal(C.academyReport(make()).sold,0);
});
test('ECON-08 works count once, upkeep follows actual deadlines, not order or completion day',()=>{
 const s=C.commandCurrent(make(),{type:'club-invest',target:'academy'});
 assert.equal(C.academyReport(s).works,8992);
 assert.equal(C.academyReport(s).upkeep,0);
 s.clubBasic.events.push({kind:'completion',target:'academy',day:90,level:3},
  {kind:'project',target:'medical',day:91,level:3,cost:6594},
  {kind:'downsizing',target:'academy',day:150,level:1});
 for(const day of [30,60,90,120,150,180])s.finance.entries.push({kind:'operations',day,amount:0});
 assert.equal(C.academyReport(s).works,8992);
 assert.equal(C.academyReport(s).upkeep,2*H.academyUpkeep(3,s));
});
test('ECON-08 academy charges match local quotes in every association',()=>{
 for(const a of Catalog.countries){
  const s=make(a.code),quote=C.clubBasic(s).investments.find(x=>x.target==='academy');
  s.clubBasic.events.push({kind:'investment',day:1,level:3,target:'academy',cost:quote.cost});
  s.finance.entries.push({kind:'operations',day:30});
  const r=C.academyReport(s);
  assert.equal(r.works,quote.cost);assert.equal(r.upkeep,quote.extraUpkeep);
 }
});
