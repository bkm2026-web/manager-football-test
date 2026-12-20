import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import F from '../js/r24-finance.js';
import T from '../js/r24-market.js';
function setup(){
 const initial=C.createCurrent({country:'ROU',manager:'Ana',name:'Test Club',color:'#208060',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
 const s=C.commandCurrent(initial,{type:'management-delegate',task:'transfers',enabled:true});
 const o=C.market(s).offers.find(v=>!v.clubId&&v.canBuy);
 return {s,o,proposal:{type:'market-free',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:2,negotiation:{version:1,wagePercent:100,feePercent:100}}};
}
test('Authority is independent from delegation preferences',()=>{
 for(const actor of ['manager','staff','opponent']){
  assert.equal(F.wageDecision(actor,12,12).status,'available');
  assert.equal(F.wageDecision(actor,0,-1).status,'available');
  assert.equal(F.wageDecision(actor,12,13).status,actor==='manager'?'risk':'blocked');
 }
 assert.throws(()=>F.wageDecision('unknown',10,5),/authority/);
});
test('Manual signing during delegation survives reload and leaves staff enabled',()=>{
 const {s,o,proposal}=setup(),before=C.pack(s);
 const n=C.commandCurrent(s,{type:'market-accept',proposal});
 const saved=C.unpack(C.pack(n));
 assert.equal(C.pack(s),before);
 assert.equal(saved.managementBasic.autoTransfers,true);
 assert.equal(saved.squad.players[o.player.id].wage,o.wage);
 assert.equal(saved.marketBasic.deals.length,1);
 assert.equal(C.finance(saved).periodWages,C.finance(s).periodWages+o.wage);
});
test('Synthetic tight payroll: staff stops, manual direct and negotiated signings succeed',()=>{
 const {s,o,proposal}=setup();
 Object.values(s.squad.players)[0].wage+=C.finance(s).fairPlay.room-o.wage+1;
 const before=JSON.stringify(s);
 assert.throws(()=>T.command(s,proposal,'staff'),/fairPlay/);
 assert.equal(JSON.stringify(s),before);
 const copy=structuredClone(s);
 T.command(copy,T.acceptStandardOffer(copy,{type:'market-accept',proposal}));
 assert.equal(copy.marketBasic.deals.length,1);
 T.evolutionCommand(s,{type:'market-propose',proposal});
 const a=T.confirmEvolution(s,{type:'market-confirm',threadId:s.marketEvolution.threads[0].id});
 T.command(s,a);
 assert.equal(s.marketBasic.deals.at(-1).terms.wage,o.wage);
});
test('Insufficient funds and expired quotes still block a manual signing',()=>{
 const {s,proposal}=setup();
 const o=C.market(s).offers.find(v=>v.clubId&&v.canBuy&&v.cost>0);
 s.finance.balance=0;
 assert.throws(()=>T.command(s,{...proposal,quote:o.quote,id:o.player.id,type:'market-buy'}),/budget/);
 assert.throws(()=>T.command(s,{...proposal,quote:'expired'}),/offerExpired/);
 assert.equal(s.marketBasic.deals.length,0);
});
test('Inline RO/EN risk reflects net wage and no additional control',()=>{
 const src=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 for(const en of [false,true]){
  const render=new Function('root','tr','euro',src.slice(src.indexOf('function transferRisk('),src.indexOf('function negotiationDesk('))+';return transferRisk')({MFWFinance:F},(a,b)=>en?b:a,String);
  const v={finance:{fairPlay:F.fairPlay(1000,690)}};
  assert.equal(render(v,20,10),'');
  assert.match(render(v,20,5),en?/5 above.*can sign/:/5 peste.*Poți semna/);
  assert.doesNotMatch(render(v,20),/dialog|button/);
 }
});
test('A manually confirmed XI takes priority at kickoff without disabling transfer delegation',()=>{
 const {s}=setup();
 const auto=C.commandCurrent(s,{type:'management-delegate',task:'lineup',enabled:true});
 const xi=auto.lineup.slice();
 [xi[1],xi[2]]=[xi[2],xi[1]];
 const manual=C.commandCurrent(auto,{type:'lineup',xi});
 const started=C.commandCurrent(manual,{type:'kickoff',assistantMode:'manual'});
 const m=started.match;
 assert.deepEqual((m.home.id===s.clubId?m.home:m.away).xi,xi);
 assert.equal(started.managementBasic.autoTransfers,true);
});
