import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Q from '../js/r24-squad.js';
import K from '../js/r24-core.js';
import M from '../js/r23-match.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Rule 3 Sport',seed:42,color:'#15803d'});
const go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
test('Rule of 3: three real weekly programmes, one atomic command, equivalent to individual edits',()=>{
 const s=make(),raw=C.pack(s);assert.deepEqual(Object.keys(Q.trainingPresets),['basic','medium','advanced']);
 assert.equal(C.squad(s).trainingEvolution.preset,'medium');
 for(const [preset,week] of Object.entries(Q.trainingPresets)){
  const a=go(s,'training-preset',{preset});assert.deepEqual(a.squad.trainingEvolution.week,week);
  assert.equal(week.filter(k=>!['rest','recovery'].includes(k)).length,{basic:3,medium:4,advanced:5}[preset]);
  assert.equal(a.rev,s.rev+1);assert.equal(a.rng,s.rng);assert.deepEqual(a.teams,s.teams);assert.deepEqual(a.finance,s.finance);
  assert.deepEqual(a.squad.players,s.squad.players);assert.equal(JSON.parse(C.pack(a)).format,JSON.parse(raw).format);
  let b=s;for(let day=0;day<7;day++)b=go(b,'training-week',{day,session:week[day]});b.rev=a.rev;assert.equal(C.pack(a),C.pack(b));
  assert.equal(C.pack(C.unpack(C.pack(a))),C.pack(a));assert.equal(C.squad(a).trainingEvolution.preset,preset);
  const x=K.executeCurrent(s,K.intent('qa',s.rev,'cmd-'+preset,{type:'training-preset',preset}),K.legacyAuthority('qa').context(K.FOUNDER));
  assert.ok(x.facts.some(f=>f.type==='training.programme.changed'&&f.preset===preset));
 }
 assert.throws(()=>go(s,'training-preset',{preset:'fourth'}),/training/);
 assert.equal(C.pack(s),raw);assert.equal(C.squad(go(s,'training-week',{day:0,session:'rest'})).trainingEvolution.preset,null);
 assert.ok(Object.values(M.tacticOptions).every(v=>v.length===3));assert.equal(Q.intensities.length,3);
});
test('Rule of 3: session no-op, one actual revision and isolated slots',()=>{
 const raw=C.pack(make()),map=new Map([[S.key(2),raw],[S.key(3),raw]]),adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const slot=L.forCurrentSlot(adapter,1),base=slot.restore(raw,false);
 assert.equal(slot.apply(base.raw,{type:'training-preset',preset:'medium'}).raw,base.raw);
 const changed=slot.apply(base.raw,{type:'training-preset',preset:'basic'});
 assert.equal(C.squad(changed.state).trainingEvolution.preset,'basic');assert.equal(changed.state.rev,base.state.rev+1);
 assert.equal(slot.apply(changed.raw,{type:'training-preset',preset:'basic'}).raw,changed.raw);
 assert.throws(()=>slot.apply(base.raw,{type:'training-preset',preset:'advanced'}),/conflict/);
 assert.equal(map.get(S.key(2)),raw);assert.equal(map.get(S.key(3)),raw);
});
