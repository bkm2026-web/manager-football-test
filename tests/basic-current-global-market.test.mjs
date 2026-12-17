import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';

function start(){
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
 return C.commandCurrent(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
}
const accept=(s,proposal)=>C.commandCurrent(s,{type:'market-accept',proposal});
const has=(s,id,pid)=>(s.teams.find(t=>t.id===id)||C.clubView(s,id.split(':')[0],id)).players.some(p=>p.id===pid);

test('current market covers all countries and shows competing domestic and international bids',()=>{
 const s=start(),v=C.market(s);
 assert.deepEqual(new Set(v.offers.filter(o=>o.clubId).map(o=>o.country)),new Set(Catalog.countries.map(c=>c.code)));
 assert.ok(v.sales.some(x=>new Set(x.competitors.map(b=>b.scope)).size===2));
 assert.ok(v.offers.filter(o=>o.permanentOnly).every(o=>!o.canLoanIn));
 assert.deepEqual(C.market(C.unpack(C.pack(s))).offers.map(o=>o.quote),v.offers.map(o=>o.quote));
});

for(const scope of ['national','global'])test(scope+' transfers change both squads and survive a reload',()=>{
 let s=start();
 const v=C.market(s),o=v.offers.find(o=>o.scope===scope&&o.permanentOnly&&o.cost<=v.budget);
 assert.ok(has(s,o.clubId,o.player.id));
 s=accept(s,{type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}});
 const eligible=b=>b.scope===scope&&!s.teams.some(t=>t.id===b.clubId);
 const x=C.market(s).sales.find(x=>x.canReduce&&x.competitors.some(eligible));
 const b=x.competitors.find(eligible);
 s=accept(s,{type:'market-sell',mode:'reduce',id:null,out:x.player.id,clubId:b.clubId,quote:b.quote,negotiation:{version:1,feePercent:b.bidPercent,wagePercent:null}});
 s=C.unpack(C.pack(s));
 assert.ok(!has(s,o.clubId,o.player.id)&&has(s,s.clubId,o.player.id));
 assert.ok(has(s,b.clubId,x.player.id)&&!has(s,s.clubId,x.player.id));
 if(scope==='global'){
  const bad=structuredClone(s);
  bad.marketBasic.deals.at(-1).abroad.id='other';
  assert.throws(()=>C.unpack(C.pack(bad)));
  for(let i=0;i<120&&C.seasonNumber(s)===1;i++)s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
  assert.equal(C.seasonNumber(s),2);
  s=C.unpack(C.pack(s));
  assert.ok(!has(s,o.clubId,o.player.id)&&has(s,b.clubId,x.player.id));
 }
});
