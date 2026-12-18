import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import T from '../js/r24-market.js';
import Z from '../js/r24-save-codec.js';

const make=(nationalBlockVersion=5)=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1,inauguralWorldVersion:1,nationalBlockVersion});
const delegate=(s,task)=>C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
const advance=s=>C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);
const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
test('MGMT10 skips only actual departures above role floors and never takes a contracted player',()=>{
 const s=delegate(make(),'transfers');
 const players=structuredClone(C.user(s).players);
 for(const p of players){p.age=36;s.squad.players[p.id].expires=2;}
 assert.deepEqual(T.rolloverVacancies(s,players),[]);
 for(let i=0;i<6;i++){
  const id='reserve:'+i;
  players.push({...players[0],id,role:'MID',age:26,minutes:i});
  s.squad.players[id]={expires:i===0?2:0};
 }
 // Minimum-role retirements must still be covered.
 assert.equal(T.rolloverVacancies(s,players).length,2);
 for(const p of players)p.age=26;
 assert.deepEqual(T.rolloverVacancies(s,players),['reserve:1','reserve:2']);
 assert.deepEqual(T.rolloverVacancies(s,players.slice(0,23)),['reserve:1']);
 assert.deepEqual(T.rolloverVacancies(s,players.slice(0,22)),[]);
 s.managementBasic.autoTransfers=false;
 assert.deepEqual(T.rolloverVacancies(s,players),[]);
});
// Preserve the original calendar and also exercise the current AI recruitment policy.
for(const version of [4,5])test('MGMT10 full squad, archive replay and vacancies on calendar '+version,()=>{
 let s=make(version);
 for(const task of ['lineup','training','contracts','transfers','academy'])s=delegate(s,task);
 const endOfThird=input=>{
  let cur=input;
  for(let i=0;i<450&&!(C.seasonNumber(cur)===3&&C.progression(cur).action.type==='season');i++)cur=advance(cur);
  return cur;
 };
 if(version===5){
  // MGMT-19 changes results and subsequent recruitment. Seed 42 now
  // naturally reaches 23. Verify it and branch from the same S3 opening
  // to exercise the full 24-player case through a real academy command.
  for(let i=0;i<400&&C.seasonNumber(s)<3;i++)s=advance(s);
  assert.equal(C.seasonNumber(s),3);
  const natural=endOfThird(s);
  assert.equal(C.user(natural).players.length,23);
  const rolled=advance(natural);
  assert.deepEqual(rolled.journey.history.at(-1).vacancies,['r23:club:p13']);
  assert.equal(T.sizeAt(rolled,4,true),22);
  assert.equal(C.pack(C.unpack(C.pack(rolled))),C.pack(rolled));
  const mid=C.academy(s).players.find(p=>p.canPromote&&p.player.role==='MID');
  assert.ok(mid);
  s=C.commandCurrent(s,{type:'academy-promote',id:mid.player.id});
 }
 s=endOfThird(s);
 assert.equal(C.user(s).players.length,24);
 const raw=C.pack(s);
 assert.match(raw,/58-delegated1/);
 const n=advance(C.unpack(raw));
 const h=n.journey.history.at(-1),v=h.vacancies;
 assert.equal(v.length,2);
 assert.equal(T.sizeAt(n,3),24);
 assert.equal(T.sizeAt(n,4,true),22);
 // Compare with a separate run paused before automatic selection. Two
 // vacancies are guaranteed, a promotion depends on the available intake.
 const paused=C.commandCurrent(s,{type:'management-delegate',task:'academy',enabled:false});
 const waiting=advance(paused);
 assert.equal(T.sizeAt(waiting,4),22);
 const plan=C.academyPlan(waiting);
 const graduates=n.academy.promotions.filter(p=>p.season===4);
 if(plan.candidate)assert.deepEqual(graduates.map(p=>p.id),[plan.candidate.id]);
 else{
  assert.equal(plan.reason,'quality');
  assert.equal(graduates.length,0);
 }
 const expected=plan.candidate?23:22;
 assert.equal(T.sizeAt(n,4),expected);
 assert.equal(C.user(n).players.length,expected);
 assert.ok(T.rosterOk(C.user(n).players)&&T.canExpand(n));
 if(version===5){
  // Separate the two freed slots from the assistant's assessment of this
  // particular intake. Make the quality shortfall explicit and repeatable.
  for(const {player} of waiting.academy.players)
   for(const k of ['pass','pace','defend','save','finish','stamina'])player[k]=15;
  const held=delegate(C.unpack(C.pack(waiting)),'academy');
  assert.equal(C.academyPlan(held).reason,'quality');
  assert.equal(T.sizeAt(held,4),22);
  assert.equal(C.user(held).players.length,22);
  const id=C.academy(held).players.find(p=>p.canPromote).player.id;
  const promoted=C.commandCurrent(held,{type:'academy-promote',id});
  assert.equal(T.sizeAt(promoted,4),23);
  assert.ok(T.canExpand(promoted));
  assert.ok(promoted.academy.promotions.some(p=>p.season===4&&p.id===id));
 }
 assert.ok(v.every(id=>s.squad.players[id].expires===3&&!n.squad.players[id]));
 assert.ok(C.user(s).players.filter(p=>s.squad.players[p.id].expires>3&&p.age<36).every(p=>n.squad.players[p.id]));
 const packed=C.pack(n);
 assert.match(packed,/59-vacancies1/);
 assert.equal(C.pack(C.unpack(Z.expand(Z.compress(packed)))),packed);
 for(const ids of [[v[0],v[0]],['absent',v[1]],[],[...v,'third']]){
  const altered=structuredClone(n);altered.journey.history.at(-1).vacancies=ids;
  assert.throws(()=>C.validate(altered));
 }
 for(const lang of [0,1]){
  const render=new Function('C','tr','esc','signed','euro',ui.slice(ui.indexOf('function development(s){'),ui.indexOf('function history(s){'))+';return development;')(C,(...labels)=>labels[lang],String,String,String);
  const html=render(n);
  assert.equal(html.split(['Loc eliberat','Slot opened'][lang]).length-1,2);
  assert.ok(!html.includes('undefined'));
 }
 const off=C.commandCurrent(s,{type:'management-delegate',task:'transfers',enabled:false});
 const manual=advance(off);
 assert.equal(C.user(manual).players.length,24);
 assert.equal(manual.journey.history.at(-1).vacancies,undefined);
 assert.ok(!C.pack(manual).includes('59-vacancies1'));
 // The AI market can exhaust useful offers. A vacant position must
 // allow a real signing, without obliging the assistant to buy.
 let next=n;
 for(let i=0;i<100&&C.seasonNumber(next)===4;i++){
  const action=C.simulationStep(next).action||C.progression(next).action;
  next=advance(next);
  if(C.seasonNumber(next)===4&&action.type==='next'&&!next.marketBasic.deals.some(d=>d.season===4&&d.delegated))
   assert.equal(C.transferPlan(next),null);
 }
 assert.equal(C.seasonNumber(next),5);
 if(version===4)assert.ok(next.marketBasic.deals.some(d=>d.season===4&&d.delegated));
 else{
  // Exercise an affordable improvement in an independent S4 copy.
  let offer=C.unpack(packed);
  const target=offer.marketBasic.free.find(p=>p.role==='GK'&&!v.includes(p.id));
  target.age=23;target.save=94;
  for(let i=0;i<10&&!offer.marketBasic.deals.some(d=>d.season===4&&d.delegated);i++)offer=advance(offer);
  assert.ok(offer.marketBasic.deals.some(d=>d.season===4&&d.delegated&&d.in?.id===target.id));
  assert.ok(T.rosterOk(C.user(offer).players));
  assert.equal(C.pack(C.unpack(C.pack(offer))),C.pack(offer));
 }
 assert.equal(C.pack(s),raw);
});
