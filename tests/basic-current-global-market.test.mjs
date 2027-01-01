import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import Catalog from '../js/r23-catalog.js';
import F from '../js/r24-finance.js';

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

test('discovery covers the active global offers and paid reports survive rotation',()=>{
 let s=start();
 const v=C.market(s),rows=v.scouting.candidates;
 assert.equal(new Set(rows.map(p=>p.id)).size,rows.length);
 const index=new Map(rows.map(p=>[p.id,p]));
 for(const o of v.offers.filter(o=>o.permanentOnly)){
  const p=index.get(o.player.id);
  assert.equal(p?.country,o.country);
  assert.equal(p.scope,o.scope);
  assert.equal(p.clubId,o.clubId);
 }
 const o=v.offers.find(o=>o.scope==='global'&&o.cost<v.budget/2);
 const id=o.player.id;
 s=C.commandCurrent(s,{type:'market-watch',id});
 assert.ok(C.market(s).scouting.candidates.find(p=>p.id===id).watch);
 s=C.commandCurrent(s,{type:'market-watch',id});
 for(const mode of ['initial','detailed']){
  s=C.commandCurrent(s,{type:'scout-order',id,mode});
  const due=s.scoutingAdvanced.assignments.at(-1).dueDay;
  for(let i=0;i<20&&C.calendarClock(s).day<due;i++)s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
  s=C.unpack(C.pack(s));
  const p=C.market(s).scouting.candidates.find(p=>p.id===id);
  assert.ok(p&&!p.watch);
  assert.ok(p.abilityRange[1]-p.abilityRange[0]<=(mode==='initial'?5:2));
 }
 const current=C.market(s).offers.find(x=>x.player.id===id);
 assert.ok(current.scouting.last.mode==='detailed'&&current.quote);
 s=accept(s,{type:'market-buy',mode:'expand',id,out:null,quote:current.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}});
 assert.ok(has(s,s.clubId,id)&&!C.market(s).scouting.candidates.some(p=>p.id===id));
});

test('discovery filters market and position together in RO and EN',()=>{
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const source=ui.slice(ui.indexOf('function scoutingDiscovery('),ui.indexOf('function scoutingNetwork('))
  +ui.match(/function marketClubLabel[^\n]+/)[0];
 const render=new Function('v','scoutClub','scoutRole','tr','C',`
  const esc=String,notice=String,role=String,button=()=>'',contextLink=()=>'',trxSortData=()=>'';
  ${source}
  return scoutingDiscovery({},v);`);
 const v=C.market(start());
 for(const scope of ['national','global'])for(const lang of [0,1]){
  const html=render(v,scope,'MID',(...args)=>args[lang],C);
  assert.ok(html.includes(['Piața internațională','International market'][lang]));
  const expected=v.scouting.candidates.filter(p=>p.scope===scope&&p.role==='MID');
  assert.ok(expected.length&&html.includes(expected[0].country+' · '+expected[0].clubName));
  assert.deepEqual(new Set([...html.matchAll(/data-r257-discovered="([^"]+)"/g)].map(m=>m[1])),new Set(expected.map(p=>p.id)));
 }
});

test('a paid foreign target survives the midseason club rotation without a watch slot',()=>{
 let s=start();
 const target=C.market(s).offers.find(o=>o.scope==='global');
 s=C.commandCurrent(s,{type:'scout-order',id:target.player.id,mode:'initial'});
 const mid=Math.floor(s.schedule.length/2);
 for(let i=0;i<100&&s.round<mid;i++)
  s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
 assert.equal(s.round,mid);
 const v=C.market(C.unpack(C.pack(s)));
 assert.ok(v.offers.some(o=>o.country===target.country&&o.clubId!==target.clubId));
 assert.ok(v.scouting.candidates.some(p=>p.id===target.player.id&&!p.watch));
 assert.ok(v.offers.some(o=>o.player.id===target.player.id&&o.scouting.last?.mode==='initial'));
});

const buyProposal=o=>({type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:2,negotiation:{version:1,feePercent:100,wagePercent:100}});
for(const quick of [false,true])test('independent agreement remains executable after '+(quick?'direct acceptance':'confirming a later thread'),()=>{
 let s=start();
 const v=C.market(s);
 const [one,two]=['national','global'].map(scope=>buyProposal(v.offers.filter(o=>o.scope===scope).sort((a,b)=>a.cost-b.cost)[0]));
 s=C.commandCurrent(s,{type:'market-propose',proposal:one});
 if(quick)s=accept(s,two);
 else{
  s=C.commandCurrent(s,{type:'market-propose',proposal:two});
  s=C.commandCurrent(s,{type:'market-confirm',threadId:2});
 }
 s=C.unpack(C.pack(s));
 const [remaining]=C.market(s).evolution.threads;
 assert.equal(s.marketEvolution.threads.length,1);
 assert.equal(s.marketEvolution.threads[0].proposal.id,one.id);
 assert.ok(remaining.agreed);
 assert.throws(()=>C.commandCurrent(s,{type:'market-confirm',threadId:2}));
 s=C.unpack(C.pack(C.commandCurrent(s,{type:'market-confirm',threadId:remaining.id})));
 assert.ok([one,two].every(p=>has(s,s.clubId,p.id)));
 assert.equal(s.marketEvolution.threads.length,0);
});

test('desk distinguishes pending decisions, club origin and deadline in both languages',()=>{
 let s=start();
 const o=C.market(s).offers.filter(o=>o.scope==='global').sort((a,b)=>a.cost-b.cost)[0];
 s=C.commandCurrent(s,{type:'market-propose',proposal:buyProposal(o)});
 const v=C.market(s);
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const source=ui.slice(ui.indexOf('function negotiationDesk('),ui.indexOf('// AX05:',ui.indexOf('function negotiationDesk(')))
  +ui.match(/function marketClubLabel[^\n]+/)[0]+ui.match(/function sportingDate\(day\)[^\n]+/)[0]
  +ui.slice(ui.indexOf('function transferRisk('),ui.indexOf('function negotiationDesk('));
 const render=new Function('v','tr','C','F',`
  const root={MFWFinance:F},esc=String,notice=String,euro=String,button=(_,label)=>label,trxSortData=()=>'';
  ${source}
  return negotiationDesk(v);`);
 for(const lang of [0,1]){
  const html=render(v,(...args)=>args[lang],C,F);
  assert.ok(html.includes(o.country+' · '+o.clubName));
  assert.ok(html.includes(['De confirmat · 1','Ready to sign · 1'][lang]));
  assert.ok(html.includes(['Termen S1 · Ziua ','Deadline S1 · Day '][lang]+v.evolution.threads[0].day));
 }
 s=accept(s,buyProposal(o));
 assert.equal(C.market(C.unpack(C.pack(s))).evolution.threads.length,0);
});
