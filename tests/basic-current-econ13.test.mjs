import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import F from '../js/r24-finance.js';

function make(version=5){
 const s=C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',
  globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:version});
 return C.commandCurrent(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
}
test('ECON-13 warning, exact limit and integer rounding',()=>{
 assert.equal(F.fairPlay(100,59).status,'ok');
 assert.equal(F.fairPlay(100,60).status,'warning');
 assert.equal(F.fairPlay(101,70).room,0);
 assert.equal(F.fairPlay(101,70).status,'warning');
 assert.equal(F.fairPlay(101,71).status,'over');
});
test('ECON-13 manager and domestic accounts use guaranteed distributions only',()=>{
 const s=make(),raw=C.pack(s),f=C.finance(s),a=T.accountView(s,'ROU:4:5');
 assert.deepEqual(f.fairPlay,F.fairPlay(f.centralIncome,f.periodWages));
 assert.equal(a.fairPlay.cap,f.fairPlay.cap);
 assert.equal(a.fairPlay.income,a.income);
 assert.ok(C.seasonBudget(s).gate>0);
 assert.deepEqual(C.finance(C.unpack(raw)).fairPlay,f.fairPlay);
 assert.equal(C.pack(s),raw);
});
test('ECON-13 a free signing uses negotiated wages and respects the last unit of room',()=>{
 const s=make(),o=C.market(s).offers.find(o=>!o.clubId&&o.canBuy);
 const act={type:'market-free',id:o.player.id,mode:'expand',out:null,years:2,quote:o.quote,
  negotiation:{version:1,wagePercent:100,feePercent:100}};
 const next=C.commandCurrent(s,{type:'market-accept',proposal:act});
 assert.equal(C.finance(next).periodWages,C.finance(s).periodWages+o.wage);
 const contract=Object.values(s.squad.players)[0];
 contract.wage+=C.finance(s).fairPlay.room-o.wage+1;
 const before=JSON.stringify(s);
 assert.throws(()=>T.command(s,act),/fairPlay/);
 assert.equal(JSON.stringify(s),before);
 contract.wage--;
 T.command(s,act);
 assert.equal(s.marketBasic.deals.at(-1).terms.wage,o.wage);
});
test('ECON-13 domestic borrower must have wage room regardless of cash',()=>{
 const s=make(),o=C.market(s).outboundOffers[0],id=o.clubId;
 const q=T.accountView(s,id),c=Object.values(s.marketBasic.aiAccounts.contracts).find(v=>v.clubId===id);
 s.marketBasic.aiFunds[id].balance=1e7;
 c.wage+=q.fairPlay.room;
 assert.ok(T.aiBudgets(s)[id]>0);
 assert.ok(!C.market(s).outboundOffers.some(v=>v.clubId===id));
});
test('ECON-13 finance notice shows remaining room in both languages',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function fairPlayNote('),src.indexOf('function annualBudgetNote('));
 for(const en of [true,false]){
  const render=new Function('tr','euro','notice',code+';return fairPlayNote')((a,b)=>en?b:a,String,String);
  assert.match(render(F.fairPlay(1000,654)),en?/Warning.*46/:/Atenție.*46/);
  assert.equal(render(null),'');
 }
});
test('ECON-13 a replacement that cuts wages stays available above the cap',()=>{
 const s=make(),o=C.market(s).offers.find(o=>!o.clubId&&o.releases.length);
 const out=o.releases[0].id;
 s.squad.players[out].wage+=C.finance(s).fairPlay.room+1;
 assert.equal(C.finance(s).fairPlay.status,'over');
 T.command(s,{type:'market-free',id:o.player.id,out,years:2,quote:o.quote,
  negotiation:{version:1,wagePercent:100,feePercent:100}});
 assert.equal(s.marketBasic.deals.at(-1).out.id,out);
});
