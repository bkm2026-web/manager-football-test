import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import H from '../js/r24-club.js';
import Codec from '../js/r24-save-codec.js';

const make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Campus QA',seed:42,color:'#15803d',globalCapitalVersion:1,globalEconomyVersion:1});
const first=s=>C.user(s).players[0], record=s=>s.squad.players[first(s).id];
function fixture(level,age=20){
 const s=make();
 s.clubBasic.levels.training=level;
 s.clubBasic.levels.coach=3;
 first(s).age=age;
 record(s).potential=95;
 s.squad.trainingEvolution.week=['team','rest','technical','technical','recovery','team','technical'];
 return s;
}
function advance(s,round){
 const next=structuredClone(s);
 next.round=round;
 Q.advance(s,next,{type:'next'});
 return next;
}
const points=s=>record(s).gains*28+record(s).progress;

test('ECON-06 interrupted weeks deliver the quoted points, independent of coach and batching',()=>{
 for(const level of [1,2,3,4,5]){
  const s=fixture(level),full=advance(s,2),half=advance(advance(s,1),2);
  assert.deepEqual(record(full),record(half));
  assert.equal(points(full)-points(advance(fixture(1),2)),(level-1)*2);
  assert.equal(record(full).training.facilityCredit,level===1?undefined:0);
  assert.equal(full.squad.trainingBonusVersion,level===1?undefined:1);
  assert.deepEqual(record(advance(full,2)),record(full));
 }
 const old=fixture(3);delete old.globalEconomyVersion;
 assert.equal(H.trainingPoints(old),2);
 assert.equal(advance(old,2).squad.trainingBonusVersion,undefined);
 assert.equal(H.trainingLimit(old,20),6);
});
test('ECON-06 injury, recovery, rest and incompatible fitness sessions give no facility credit',()=>{
 const s=fixture(5);
 s.squad.trainingEvolution.week=['team','team','rest','fitness','recovery','rest','team'];
 s.basic.availability[first(s).id]={until:6};
 const a=advance(s,1);
 assert.equal(record(a).training.facilityCredit,6); // days 7 and 8 only
 a.squad.trainingEvolution.week.fill('recovery');
 const b=advance(a,2);
 assert.equal(record(b).training.facilityCredit,6);
 assert.equal(points(a),points(b));
 const c=structuredClone(b);c.journey.season++;c.round=0;
 Q.advance(b,c,{type:'season'});
 assert.equal(record(c).training.facilityCredit,undefined);
 assert.equal(points(c),0);
});
test('ECON-06 age limits stop base growth independently of mental gains and potential',()=>{
 for(const [age,caps] of [[23,[6,7,8]],[24,[4,4,5]],[28,[4,4,5]],[29,[2,2,2]],[35,[2,2,2]],[36,[0,0,0]]]){
  for(const [i,level] of [1,3,5].entries()){
   const s=fixture(level,age),v=record(s);
   v.progress=27;v.gains=Math.max(0,caps[i]-1);
   const a=advance(s,2),d=Q.development(a,first(a));
   assert.equal(d.gainLimit,caps[i]);assert.equal(d.gains,caps[i]);
   assert.equal(d.blocked,age===36?'age':'season-limit');
   assert.ok(record(a).training.gains<=4);
  }
 }
 const s=fixture(5),v=record(s);
 const attr=Q.development(s,first(s)).attribute;
 first(s)[attr]=95;
 assert.equal(points(advance(s,2)),0);
 first(s)[attr]=70;v.potential=15;
 assert.equal(Q.development(s,first(s)).blocked,'potential');
 assert.equal(points(advance(s,2)),0);
});
test('ECON-06 a downgrade preserves earned gains but cannot grant extra growth',()=>{
 const s=fixture(5);record(s).progress=27;record(s).gains=7;
 const a=advance(s,1),p=first(a),v=record(a);
 assert.equal(v.gains,8);assert.ok(Q.validGains(a,p,v));
 a.clubBasic.levels.training=1;
 assert.equal(Q.validGains(a,p,v),false);
 a.clubBasic.events.push({target:'training',kind:'completion',day:2,level:5},{target:'training',kind:'downsizing',day:8,level:1});
 assert.ok(Q.validGains(a,p,v));assert.equal(Q.development(a,p).gainLimit,8);
 assert.equal(points(advance(a,3)),points(a));
 v.gains=9;assert.equal(Q.validGains(a,p,v),false);
});
test('ECON-06 a real project switches format at training only, survives storage and rejects invalid credit',()=>{
 let s=C.commandCurrent(make(),{type:'club-invest',target:'training'});
 const step=()=>{s=C.commandCurrent(s,C.simulationStep(s).action||C.progression(s).action);};
 for(let i=0;i<100;i++){
  const v=C.clubBasic(s),work=v.advanced.projects.find(p=>p.target==='training');
  if(work?.ready&&v.canManage){s=C.commandCurrent(s,{type:'club-complete',project:work.id});break;}
  step();
 }
 assert.equal(s.clubBasic.levels.training,3);
 const old=C.pack(s);assert.equal(C.pack(C.unpack(old)),old);
 assert.equal(s.squad.trainingBonusVersion,undefined);
 for(let i=0;i<15&&!s.squad.trainingBonusVersion;i++)step();
 const raw=C.pack(s);
 assert.equal(JSON.parse(raw).format,'mf-r25.10.53-training1');
 assert.equal(Codec.limitFor(raw),Codec.MAX_DEFLATE_BYTES);
 assert.equal(C.pack(C.unpack(Codec.expand(Codec.compress(raw)))),raw);
 const v=Object.values(s.squad.players).find(x=>x.training.facilityCredit!==undefined);
 for(const bad of [-1,0.5,10,null]){
  v.training.facilityCredit=bad;assert.throws(()=>Q.validate(s));
 }
 v.training.facilityCredit=0;delete s.squad.trainingBonusVersion;
 assert.throws(()=>Q.validate(s));
});
