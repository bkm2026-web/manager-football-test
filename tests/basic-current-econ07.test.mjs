import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import H from '../js/r24-club.js';
import B from '../js/r24-calendar.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';

const make=(weekly=false)=>C.createCurrent({country:'ROU',manager:'QA',name:'Economy QA',color:'#15803d',seed:42,globalCapitalVersion:1,globalEconomyVersion:1,...(weekly?{}:{inauguralWorldVersion:1,nationalBlockVersion:5})});
const item=s=>C.clubBasic(s).investments.find(x=>x.target==='medical');
const quote=s=>H.facilityPreview(s,item(s),C.clubBasic(s).advanced.projects.find(p=>p.target==='medical'));
const durations=s=>[14,21,28].map(days=>B.injuryDuration(s,s.clubId,days));

test('ECON-07 changes long injuries only at Advanced, preserving historical levels and opponents',()=>{
 const s=make(),expected=[[14,21,28],[13,20,27],[12,19,26],[11,18,25],[10,14,19]];
 for(const [i,row] of expected.entries()){
  s.clubBasic.levels.medical=i+1;
  assert.deepEqual(durations(s),row);
  assert.equal(B.injuryDuration(s,'other',28),28);
 }
 s.clubBasic.levels.physio=3;
 assert.deepEqual(durations(s),[4,8,13]);
 s.clubBasic.events.push({kind:'staff-contract',id:'physio:1:2',day:2,endDay:8,skill:2});
 assert.deepEqual([1,2,8,9].map(day=>B.injuryDuration(s,s.clubId,28,day)),[13,11,11,13]);
 delete s.globalEconomyVersion;
 assert.deepEqual(durations(s),[4,11,18]);
});

test('ECON-07 preview excludes the injury match, byes, the return date and unknown future fixtures',()=>{
 const s=make(true),x={...item(s),level:3,delta:2};
 const preview=()=>H.facilityPreview(s,x);
 const raw=C.pack(s),q=preview();
 assert.equal(q.current.missed,3);assert.equal(q.next.missed,2);
 assert.equal(C.pack(s),raw);
 s.clubBasic.levels.physio=1;
 assert.equal(preview().current.missed,3);
 s.clubBasic.levels.physio=0;
 s.schedule[1]=[];
 assert.equal(preview().current.missed,2);
 s.round=s.schedule.length-1;
 assert.equal(preview().next.missed,undefined);
 const a=make(true);
 a.clubBasic.levels.medical=5;
 a.clubBasic.levels.physio=2;
 a.clubBasic.events.push({kind:'staff-contract',id:'physio:1:1',day:1,endDay:30,skill:1});
 const b=H.facilityPreview(a,{...x,level:5,cost:null});
 assert.equal(b.current.long,14);assert.equal(b.current.missed,1);
});

test('ECON-07 existing injury deadlines remain intact, return is inclusive and bans are independent',()=>{
 const s=make(),p=C.user(s).players[0],day=1;
 const m={basic:1,home:{id:s.clubId},away:{id:'other',players:[]},events:[{side:'home',player:p.id,type:'injury',days:28}]};
 B.settle(s,m,day,'league');
 s.clubBasic.levels.medical=5;
 assert.equal(s.basic.availability[p.id].until,29);
 B.settle(s,m,day,'league');
 assert.equal(s.basic.availability[p.id].until,29);
 delete s.basic.availability[p.id];
 B.settle(s,m,day,'league');
 assert.equal(B.status(s,p.id,19,'league').eligible,false);
 assert.equal(B.status(s,p.id,20,'league').eligible,true);
 s.basic.availability[p.id].league=1;
 assert.equal(B.status(s,p.id,20,'league').eligible,false);
});

test('ECON-07 pricing starts with a new Advanced order, preserves the ledger and survives restart',()=>{
 let s=C.commandCurrent(make(),{type:'management-delegate',task:'contracts',mode:'auto'});
 assert.equal(item(s).cost,6594);
 s=C.commandCurrent(s,{type:'club-invest',target:'medical'});
 const batch={};let text=C.pack(s);
 const session=L.forCurrentSlot({getItem:()=>text,setItem:(k,v)=>{text=v}},1);
 const go=a=>{s=session.apply(text,a,batch).state;};
 for(let i=0;i<180;i++){
  const v=C.clubBasic(s),work=v.advanced.projects.find(p=>p.target==='medical');
  if(v.canManage&&work?.ready){go({type:'club-complete',project:work.id});continue;}
  if(s.journey.season===2&&s.phase==='ready'&&v.canManage&&!s.world?.current)break;
  go(C.simulationStep(s).action||C.progression(s).action);
 }
 assert.equal(s.clubBasic.levels.medical,3);
 assert.equal(s.clubBasic.medicalStart,undefined);
 const raw=C.pack(s),cash=s.finance.balance,x=item(s),q=quote(s);
 assert.equal(x.cost,16485);assert.equal(x.days,91);
 assert.equal(q.investmentAndDues,16965);
 assert.deepEqual([q.current.missed,q.next.missed],[2,1]);
 assert.equal(C.pack(C.unpack(raw)),raw);
 go({type:'club-invest',target:'medical'});
 assert.equal(s.finance.balance,cash-x.cost);
 assert.equal(s.clubBasic.medicalStart,s.clubBasic.events.length);
 assert.equal(quote(s).paid,true);
 assert.deepEqual(durations(s),[12,19,26]);
 const packed=C.pack(s);
 assert.equal(JSON.parse(packed).format,'mf-r25.10.54-medical1');
 assert.equal(C.pack(C.unpack(Z.expand(Z.compress(packed)))),packed);
 const bad=structuredClone(s);bad.clubBasic.medicalStart=1;
 assert.throws(()=>H.validate(bad));
 delete bad.clubBasic.medicalStart;
 assert.throws(()=>H.validate(bad));
});
