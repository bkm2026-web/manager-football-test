import test from 'node:test';
import assert from 'node:assert/strict';
import {C,newCareer,nextAction} from '../scripts/bal-lib.mjs';
import {opening} from '../scripts/bal-promoted.mjs';
import {annualEngine} from '../scripts/bal-annual.mjs';
import Slots from '../js/r23-slots.js';
import Codec from '../js/r24-save-codec.js';

const delegate=(s,task,enabled=true)=>C.commandCurrent(s,{type:'management-delegate',task,enabled});
const orders=s=>s.clubBasic.events.filter(e=>e.kind==='project'||e.kind==='staff-contract');
const current=()=>newCareer(11,'ENG',true,true,true);

test('BAL-08c · profilul se păstrează la export și restart, fără activare pe salvările vechi',()=>{
  if(process.env.BAL_LEGACY==='1')return assert.equal(current().promotionPlanVersion,undefined);
  assert.throws(()=>C.createCurrent({promotionPlanVersion:1}),/promotionPlanVersion/);
  const old=newCareer(11,'ENG',true,true,false);
  assert.equal(old.promotionPlanVersion,undefined);
  assert.throws(()=>C.validate({...old,promotionPlanVersion:2}));
  assert.throws(()=>C.validate({...old,retentionVersion:undefined,promotionPlanVersion:1}));
  for(const s of [old,current()]){
    const raw=C.pack(s),map=new Map();
    const slot=Slots.forSlot({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},1);
    assert.equal(C.promotionAdvice(s),null);
    assert.equal(C.pack(Slots.decode(Codec.compress(raw))),raw);
    const saved=slot.commit(null,s).raw;
    assert.equal(slot.restart(saved,true,true).state.promotionPlanVersion,s.promotionPlanVersion);
  }
  assert.equal(current().promotionPlanVersion,1);
});

test('BAL-08c · la promovare lotul are prioritate numai cu transferuri delegate, o singură fereastră',()=>{
  if(process.env.BAL_LEGACY==='1')return assert.throws(()=>opening('ENG',11,true));
  const play=annualEngine(),start=opening('ENG',11,true,play);
  assert.equal(C.promotionAdvice(start),null);
  const enabled=delegate(delegate(start,'campus'),'staff');
  const {promotionPlanVersion,...legacy}=enabled;
  const old=C.commandCurrent(legacy,{type:'season'});
  assert.equal(C.promotionAdvice(old),null);
  assert.equal(orders(old).length,orders(start).length+1);
  const promoted=C.commandCurrent(enabled,{type:'season'});
  const raw=C.pack(promoted);
  assert.deepEqual(C.promotionAdvice(promoted),{role:'DEF',gap:12,own:44,median:56,tier:4});
  assert.equal(C.investmentPlan(promoted).reason,'reinforce');
  assert.equal(orders(promoted).length,orders(start).length);
  assert.equal(C.pack(promoted),raw);
  const manual=delegate(promoted,'transfers',false);
  assert.equal(C.investmentPlan(manual).reason,'planned');
  assert.equal(C.finance(manual).balance,C.finance(promoted).balance);
  assert.equal(C.investmentPlan(delegate(manual,'transfers')).reason,'reinforce');
  let s=C.unpack(raw);
  const arrivals=x=>x.marketBasic.deals.filter(d=>d.season===2&&d.in);
  while(s.round<6&&!arrivals(s).length)s=play(s,nextAction(s));
  assert.equal(arrivals(s).length,1);
  assert.equal(arrivals(s)[0].in.role,'DEF');
  assert.equal(arrivals(s)[0].in.ability,59);
  assert.notEqual(C.investmentPlan(s).reason,'reinforce');
  C.validate(s);
  // Even with no new arrival, a delegated manager can resume projects
  // once the window has closed. Manual recruitment remains available.
  let noBid=delegate(delegate(manual,'campus',false),'staff',false);
  while(noBid.round<6||noBid.phase!=='ready')noBid=play(noBid,nextAction(noBid));
  assert.equal(arrivals(noBid).length,0);
  assert.notEqual(C.investmentPlan(delegate(delegate(noBid,'staff'),'transfers')).reason,'reinforce');
});
