import test from 'node:test';
import assert from 'node:assert/strict';
import {C,newCareer,nextAction} from '../scripts/bal-lib.mjs';
import {annualEngine} from '../scripts/bal-annual.mjs';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';
import impact from '../js/mfw-campus-impact.js';

const make=active=>newCareer(7,'ROU',true,true,true,true,active);

test('BAL-17b · aceleași loturi inițiale, reguli păstrate la import și repornire',()=>{
 const old=make(false),current=make(true);
 assert.equal(C.academyRecruitment(old),null);
 assert.deepEqual(current.academy,old.academy);
 assert.deepEqual(current.academyEvolution,old.academyEvolution);
 assert.equal(current.rng,old.rng);
 assert.throws(()=>C.createCurrent({academyPathVersion:1}),/academyPathVersion/);
 assert.throws(()=>C.validate({...current,academyPathVersion:2}));
 for(const s of [old,current]){
  const raw=C.pack(s),db=new Map();
  assert.equal(C.pack(Slots.decode(Codec.compress(raw))),raw);
  const slot=Slots.forSlot({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},1);
  const saved=slot.commit(null,s).raw;
  assert.equal(slot.restart(saved,true,true).state.academyPathVersion,s.academyPathVersion);
 }
});

test('BAL-17b · nivelul activ și divizia decid recrutarea, inclusiv după retrogradare',()=>{
 const s=make(true),id=C.USER,divs=s.journey.divisions;
 const move=tier=>{
  for(const d of divs)d.ids=d.ids.filter(t=>t!==id);
  divs.find(d=>d.tier===tier).ids.push(id);
 };
 assert.equal(C.academyRecruitment(s).boost,0);
 move(3);
 const basic=C.academyRecruitment(s);
 assert.equal(basic.tier,3);
 assert.equal(basic.boost,11);
 s.clubBasic.levels.academy=3;
 const medium=C.academyRecruitment(s);
 assert.equal(medium.boost,basic.next);
 assert.equal(medium.boost,16);
 s.clubBasic.levels.academy=5;
 const advanced=C.academyRecruitment(s);
 assert.equal(advanced.boost,medium.next);
 assert.equal(advanced.boost,22);
 assert.equal(advanced.next,null);
 move(4);
 assert.ok(C.academyRecruitment(s).boost<advanced.boost);
 move(5);
 assert.equal(C.academyRecruitment(s).boost,0);
});

test('BAL-17b · prima promovare schimbă doar recrutarea viitoare a cluburilor promovate',()=>{
 const play=annualEngine();
 let s=newCareer(7,'GIB',true,true,true,true,true);
 for(const task of ['lineup','training','contracts','transfers','academy'])
  s=C.commandCurrent(s,{type:'management-delegate',task,...(task==='contracts'?{mode:'auto'}:{enabled:true})});
 for(let steps=0;C.seasonNumber(s)===1;steps++){
  assert.ok(steps<6000);
  const action=nextAction(s);
  if(action.type==='season')break;
  s=play(s,action);
 }
 // EVO-01b depends on BAL-17b. Isolate promotion recruitment in both profiles.
 delete s.rivalIntakeVersion;
 const old={...s};delete old.academyPathVersion;
 const next=play(s,{type:'season'}),control=play(old,{type:'season'});
 C.validate(next);C.validate(control);
 assert.equal(next.tier,4);
 assert.equal(next.rng,control.rng);
 const profile=C.academyRecruitment(next);
 assert.deepEqual(impact.compare(next,C.clubBasic(next))[0].recruitment,profile);
 assert.ok(profile.boost>0);
 const arrivals=next.academy.players.filter(v=>v.joinedSeason===2);
 assert.ok(arrivals.length>0);
 for(const row of next.academy.players){
  const before=control.academy.players.find(v=>v.player.id===row.player.id);
  if(row.joinedSeason===1)assert.deepEqual(row,before);
  else{
   assert.equal(row.player.name,before.player.name);
   assert.equal(row.player.stamina,before.player.stamina+profile.boost);
  }
 }
 const rival=next.journey.divisions.find(d=>d.tier===4).ids.find(id=>id.startsWith('GIB:5:'));
 assert.ok(rival&&C.academyRecruitment(next,rival).boost>0);
 const stayed=next.journey.divisions.find(d=>d.tier===5).ids.find(id=>id.startsWith('GIB:5:'));
 assert.equal(C.academyRecruitment(next,stayed).boost,0);
 assert.equal(C.pack(C.unpack(C.pack(next))),C.pack(next));
});
