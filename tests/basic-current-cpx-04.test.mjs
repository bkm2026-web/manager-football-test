import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import M from '../js/r23-match.js';
import Q from '../js/r24-squad.js';
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const src=ui.slice(ui.indexOf('// CPX-04: immediate feedback'),ui.indexOf('function financialDecisionText('));
const {cpxDecisionSnapshot:snap,cpxDecisionEffects:diff}=new Function('C','M',src+';return {cpxDecisionSnapshot,cpxDecisionEffects};')(C,M);
const opts=country=>({country,manager:'QA',name:'CPX QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
test('CPX-04: actual project orders across five markets and no premature completion',()=>{
 for(const country of ['AND','ROU','CAN','NGA','ENG']){
  const s=C.createCurrent(opts(country)),raw=C.pack(s),q=C.clubBasic(s).investments.find(x=>x.target==='training'),a={type:'club-invest',target:'training'};
  assert.ok(q.affordable&&!q.busy);
  const n=C.commandCurrent(s,a),e=diff(snap(s,a),snap(n,a));
  assert.ok(e.some(x=>x.kind==='ordered'&&x.target==='training'));
  assert.ok(e.some(x=>x.kind==='cash'&&x.delta===-q.cost));
  assert.ok(!e.some(x=>x.kind==='completed'));assert.equal(C.pack(s),raw);
 }
});
test('CPX-04: actual completion and no duplicate debit',()=>{
 let s=C.commandCurrent(C.createCurrent(opts('AND')),{type:'club-invest',target:'training'});
 const p=C.clubBasic(s).advanced.projects[0];let steps=0;
 while(C.calendarClock(s).day<p.dueDay){assert.ok(++steps<=40);s=C.commandCurrent(C.commandCurrent(s,C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'}),{type:'next'});}
 const a={type:'club-complete',project:p.id},raw=C.pack(s),n=C.commandCurrent(s,a),e=diff(snap(s,a),snap(n,a));
 assert.ok(e.some(x=>x.kind==='completed'&&x.target==='training'));
 assert.ok(!e.some(x=>x.kind==='cash'));
 assert.ok(e.some(x=>x.kind==='net'&&x.delta<0));assert.equal(C.pack(s),raw);
});
test('CPX-04: free agent and promotion show real roster and recurring cost without invented fees',()=>{
 let s=C.createCurrent(opts('AND')),o=C.market(s).offers.find(o=>!o.clubId&&o.quote&&o.canBuy);
 const actions=[{type:'market-free',id:o.player.id,out:null,mode:'expand',quote:o.quote,years:3,negotiation:{version:1,feePercent:100,wagePercent:90}},{type:'academy-promote',id:C.academy(s).players.find(x=>x.canPromote).player.id}];
 for(const a of actions){
  s=C.createCurrent(opts('AND'));const raw=C.pack(s),n=C.commandCurrent(s,a),e=diff(snap(s,a),snap(n,a));
  assert.ok(e.some(x=>x.kind==='roster'&&x.arrived.some(p=>p.id===a.id)));assert.ok(!e.some(x=>x.kind==='cash'));assert.ok(e.some(x=>x.kind==='net'&&x.delta<0));assert.equal(C.pack(s),raw);
 }
});
test('CPX-04: no effects on no-op, failed snapshot, no preview receipt, max three visible effects',()=>{
 const s={cash:100,net:10,players:[],capacity:1000,levels:{stadium:1},projects:[],completed:[],morale:null,training:null};
 assert.deepEqual(diff(s,s),[]);assert.deepEqual(diff(null,s),[]);
 const e=diff(s,{...s,cash:80,net:7,projects:[{id:1,target:'stadium',remaining:10}]});
 assert.deepEqual(e.map(x=>x.kind),['ordered','cash','net']);
 assert.ok(ui.includes("current=await durable(()=>store.apply(current.raw,action));cpxCaptureDecision(decisionBefore,action);"));
 assert.ok(ui.includes("lines.slice(0,3)"));assert.ok(ui.includes("r.state!==current?.state||r.session!==session||r.tab!==tab"));
});

test('CPX-06: actual same-wage extension produces a contract effect without fictitious cash movement',()=>{
 const s=C.createCurrent(opts('AND')),p=C.user(s).players.find(p=>p.age<36&&s.squad.players[p.id].expires<3),v=s.squad.players[p.id];
 const a={type:'renew-contract',id:p.id,years:3,wagePercent:100,quote:Q.renewalQuote(C.calendarClock(s).day,p,v)},raw=C.pack(s),n=C.commandCurrent(s,a),e=diff(snap(s,a),snap(n,a));
 assert.equal(n.squad.players[p.id].wage,v.wage);
 assert.deepEqual(e,[{kind:'contract',name:p.name,from:v.expires,to:n.squad.players[p.id].expires}]);
 assert.equal(C.pack(s),raw);
});
