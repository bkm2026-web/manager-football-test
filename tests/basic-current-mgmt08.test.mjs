import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
import M from '../js/r23-match.js';
import {readFileSync} from 'node:fs';

const start=(seed=42)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion:5});
const go=C.commandCurrent;
const toggle=enabled=>({type:'management-delegate',task:'transfers',enabled});
const step=s=>go(s,C.simulationStep(s).action);
const list=(s,id)=>go(s,{type:'market-list-sale',id,listed:true});
const promote=s=>go(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
const reload=s=>C.unpack(C.pack(s));
test('MGMT08 separate opt-in, invalid flags and manual defaults',()=>{
 const s=start(),raw=C.pack(s),n=go(s,toggle(true));
 assert.ok(C.management(n).transferControl&&reload(n).managementBasic.autoTransfers);
 assert.equal(n.marketBasic.deals.length,0);
 assert.equal(n.managementBasic.contractMode,s.managementBasic.contractMode);
 assert.equal(C.pack(s),raw);
 assert.throws(()=>go(s,toggle(1)));
 const off=go(n,toggle(false));
 assert.equal(step(step(off)).marketBasic.deals.length,0);
 const bad=structuredClone(n);bad.managementBasic.autoTransfers='yes';
 assert.throws(()=>C.validate(bad));
});
test('MGMT08 local simulation saves one decision in one revision and keeps three periods of cash',()=>{
 const m=new Map(),l=L.forCurrentSlot({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)},1);
 const r=step(go(start(),toggle(true)));
 const initial=l.restore(C.pack(r),true);
 const n=l.apply(initial.raw,{type:'next'}),s=l.read().state;
 assert.equal(s.rev,r.rev+1);
 assert.equal(n.facts.filter(f=>f.type==='market.deal').length,1);
 const d=s.marketBasic.deals.at(-1),f=C.finance(s);
 assert.ok(d.delegated&&d.in&&!d.out);
 assert.ok(f.available>=3*f.periodExpense);
 assert.equal(s.finance.balance,step(step(start())).finance.balance+d.amount);
 assert.ok(C.user(s).players.some(p=>p.id===d.in.id));
 assert.equal(C.transferPlan(s),null);
 assert.equal(reload(step(step(s))).marketBasic.deals.length,1);
 const bad=structuredClone(s);bad.marketBasic.deals[0].delegated='yes';
 assert.throws(()=>C.validate(bad));
});
test('MGMT08 protects starters, captain and young prospects and can sell a listed reserve',()=>{
 const s=promote(start()),reserve='r23:club:p11';
 assert.ok(s.lineup.includes('r23:club:p10'));
 for(const [team,id] of [[s,'r23:club:p10'],[promote(start(47)),'r23:club:p14']]){
  const n=list(team,id);
  assert.ok(C.market(n).sales.some(o=>o.player.id===id&&o.canReduce));
  assert.notEqual(C.transferPlan(n)?.out,id);
 }
 const n=list(s,reserve);
 assert.equal(C.transferPlan(n)?.out,reserve);
 const captain=go(n,{type:'management-captain',id:reserve});
 assert.notEqual(C.transferPlan(captain)?.out,reserve);
 const signed=reload(step(step(go(n,toggle(true)))));
 const d=signed.marketBasic.deals[0];
 assert.ok(d.delegated&&d.kind==='sale'&&d.out.id===reserve);
 assert.equal(C.user(signed).players.length,18);
 assert.ok(s.lineup.every(id=>C.user(signed).players.some(p=>p.id===id)));
});
test('MGMT08 no spending when short of cash, waiting for talks or between rounds',()=>{
 const s=start(),poor=structuredClone(s);
 poor.finance.openingCash=poor.finance.balance=10;
 assert.equal(C.transferPlan(poor),null);
 const proposal=C.transferPlan(s);
 assert.equal(C.transferPlan(go(s,{type:'market-propose',proposal})),null);
 const day=go(step(go(s,toggle(true))),{type:'next',marketDays:1});
 assert.equal(day.marketBasic.deals.length,0);
 assert.equal(C.transferPlan(day),null);
});
test('MGMT08 simulated season honours both windows, role upgrades, and reload',()=>{
 let s=go(start(),toggle(true));
 for(let i=0;i<180&&C.seasonNumber(s)===1;i++){
  const before=s;
  s=go(s,C.simulationStep(s).action||C.progression(s).action);
  if(s.marketBasic.deals.length>before.marketBasic.deals.length){
   const d=s.marketBasic.deals.at(-1);
   const count=M.shapeRoles(M.shapeOf(s.tactics)).filter(role=>role===d.in.role).length;
   const ranked=C.user(before).players.filter(p=>p.role===d.in.role).map(M.quality).sort((a,b)=>b-a);
   assert.ok(d.delegated&&d.in.ability>=ranked[count-1]+3);
   s=reload(s);
  }
 }
 assert.equal(C.seasonNumber(s),2);
 assert.ok(s.marketBasic.deals.length>0);
 assert.equal(new Set(s.marketBasic.deals.map(d=>d.window)).size,s.marketBasic.deals.length);
});
test('MGMT08 delegation counter includes transfers only on compatible careers',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const mode=new Function(ui.slice(ui.indexOf('function ax12DelegationMode('),ui.indexOf('function ax12InboxFilter('))+';return ax12DelegationMode')();
 const q={autoLineup:true,autoTraining:true,contractMode:'auto'};
 assert.equal(mode(q,true).total,3);
 assert.equal(mode({...q,transferControl:true},true).mode,'mixed');
 assert.deepEqual(mode({...q,transferControl:true,autoTransfers:true},true),{mode:'auto',count:4,total:4});
});
