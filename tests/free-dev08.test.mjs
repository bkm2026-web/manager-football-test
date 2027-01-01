import test from 'node:test';
import assert from 'node:assert/strict';
import {newCareer,C,nextAction} from '../scripts/bal-lib.mjs';
import H from '../js/r24-club.js';
import F from '../js/r24-finance.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';

const decide=(s,type,payload={})=>C.commandCurrent(s,{type,revision:s.rev,...payload});
const nominate=(s,role='director',name='Ana')=>decide(s,'dynasty-nominate',{role,name});
const promise=(s,kind,player)=>decide(s,'dynasty-promise',{kind,...(player?{player}:{})});
const reload=s=>C.unpack(Z.expand(Z.compress(C.pack(s))));
function slot(){
 const data=new Map();
 return L.forCurrentSlot({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)},1);
}

test('DEV-08 · consultarea unei cariere fără marcaj, anulare, import și comenzi expirate',()=>{
 const s=newCareer(7),raw=C.pack(s),v=C.dynastyView(s);
 assert.equal(v.people[0].name,s.manager);
 v.people[0].name='Edit';
 assert.equal(s.dynasty,undefined);
 assert.equal(C.pack(s),raw);
 const store=slot(),first=store.restore(raw);
 const action={type:'dynasty-nominate',role:'family',name:'Ana',revision:s.rev};
 const planned=store.apply(first.raw,action).state;
 assert.throws(()=>C.commandCurrent(planned,action),/command/);
 assert.throws(()=>nominate(planned),/command/);
 assert.throws(()=>nominate(s,'other'),/command/);
 assert.throws(()=>nominate(s,'director','   '),/command/);
 assert.throws(()=>decide(s,'dynasty-nominate',{role:'director',name:'Ana',cash:1}),/command/);
 const restored=slot().restore(C.pack(planned)).state;
 assert.deepEqual(restored.dynasty,planned.dynasty);
 const cancelled=decide(restored,'dynasty-cancel');
 assert.equal(C.dynastyView(cancelled).pending,null);
 assert.equal(cancelled.manager,s.manager);
 assert.deepEqual(cancelled.finance,s.finance);
 assert.throws(()=>decide(cancelled,'dynasty-cancel'),/command/);
});

test('DEV-08 · schimbarea clubului este separată de succesiune',()=>{
 let s=newCareer(7);
 const id=C.dynastyView(s).players[0].id;
 assert.throws(()=>promise(s,'minutes','invalid'),/command/);
 s=promise(s,'minutes',id);
 assert.throws(()=>promise(s,'minutes',id),/command/);
 s=nominate(promise(s,'academy'));
 const club=C.managerJobs(s).offers[0].id;
 s=C.commandCurrent(s,{type:'manager-sign',club});
 const v=C.dynastyView(s);
 assert.equal(v.people.length,1);
 assert.equal(v.promises[0].status,'departure');
 assert.equal(v.promises[1].status,'open');
 assert.equal(v.trust.minutes.level,0);
 assert.equal(v.pending,null);
 assert.throws(()=>nominate(s),/command/);
 const back=C.commandCurrent(C.commandCurrent(s,{type:'manager-resign'}),{type:'manager-return'});
 assert.equal(C.dynastyView(reload(back)).promises[0].status,'departure');
 assert.equal(back.manager,'QA');
});

test('DEV-08 · trei succesori, o singură lume, palmarese separate și credit activ la predare',()=>{
 let s=newCareer(7);
 s=promise(promise(s,'minutes',C.dynastyView(s).players[0].id),'academy');
 for(let i=0;i<200&&C.simulationStep(s).stop!=='season';i++){
  if(s.finance.throughDay>=300&&H.view(s).canManage&&!H.fundingSchedule(s).length)
   s=decide(s,'club-invest',{target:'stadium',funding:'credit'});
  else s=C.commandCurrent(s,nextAction(s));
 }
 assert.equal(C.simulationStep(s).stop,'season');
 assert.equal(C.dynastyView(s).trust.minutes.kept,1);
 assert.equal(C.dynastyView(s).canManage,true);
 const previous=C.managerProfile(s),baseline=C.commandCurrent(s,{type:'season'});
 assert.ok(F.view(baseline).creditDue>0);
 for(const role of ['captain','director','family']){
  const next=reload(C.commandCurrent(nominate(s,role),{type:'season'}));
  const view=C.dynastyView(next),profile=C.managerProfile(next),old=C.managerProfile(next,0);
  assert.equal(next.manager,'Ana');
  assert.equal(view.people[1].role,role);
  assert.equal(view.people[1].season,2);
  assert.equal(view.pending,null);
  assert.equal(profile.reputation,15);
  assert.equal(C.managerJobs(next).played,0);
  assert.deepEqual(profile.honours,[]);
  assert.deepEqual(old.totals,previous.totals);
  assert.deepEqual(old.honours,previous.honours);
  assert.deepEqual(old.cups,previous.cups);
  assert.equal(view.trust.minutes.level,0);
  assert.equal(view.promises[1].author,0);
  assert.equal(view.promises[1].responsible,1);
  assert.equal(view.promises[1].due,2);
  assert.deepEqual(next.finance,baseline.finance);
  assert.deepEqual(next.clubBasic,baseline.clubBasic);
  assert.deepEqual(next.journey.history,baseline.journey.history);
  assert.deepEqual(C.user(next).players,C.user(baseline).players);
  assert.equal(next.rng,baseline.rng);
  assert.throws(()=>C.commandCurrent(next,{type:'season'}));
 }
});

test('DEV-08 · identificatori și termene verificate la încărcare',()=>{
 const s=nominate(promise(newCareer(7),'academy'));
 for(const forge of [
  d=>d.version++,d=>d.pending.role='invalid',d=>d.people[0].name='alt nume',
  d=>d.promises[0].author++,d=>d.promises[0].season++,d=>d.promises.push(d.promises[0]),
  d=>d.promises[0].responsible=0
 ]){
  const copy=structuredClone(s);
  forge(copy.dynasty);
  assert.throws(()=>reload(copy));
 }
});

test('DEV-08 · transferul închide promisiunea personală fără sancțiune, academia are termen separat',()=>{
 const first=newCareer(7),player=C.dynastyView(first).players[0].id;
 let s=promise(promise(first,'minutes',player),'academy');
 const b=C.market(s).sales.find(x=>x.player.id===player&&x.canReduce).competitors[0];
 s=C.commandCurrent(s,{type:'market-accept',proposal:{type:'market-sell',mode:'reduce',out:player,
  id:null,clubId:b.clubId,quote:b.quote,negotiation:{version:1,feePercent:b.bidPercent,wagePercent:null}}});
 const v=C.dynastyView(reload(s));
 assert.equal(v.promises[0].status,'transfer');
 assert.equal(v.promises[0].actual,0);
 assert.equal(v.trust.minutes.level,0);
 s=C.commandCurrent(s,{type:'academy-promote',id:C.academyPlan(s).candidate.id});
 assert.equal(C.dynastyView(s).promises[1].actual,0);
});
