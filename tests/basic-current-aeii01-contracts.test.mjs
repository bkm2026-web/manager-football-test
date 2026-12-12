// AEII-01 cross-domain contracts, exercised against the real current runtime.
import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import K from '../js/r24-core.js';
import L from '../js/r24-local-session.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';

const make=()=>C.createCurrent({country:'AND',seed:42,manager:'QA Baseline',name:'MFW AEII QA',color:'#15803d'});
const world='local:slot:1';
const context=()=>K.legacyAuthority(world).context(K.FOUNDER);
const actionFor=s=>C.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'};
function finance(s){
  const f=s.finance;
  assert.ok(f);
  assert.equal(f.throughDay,C.calendarClock(s).day);
  assert.equal(new Set(f.entries.map(e=>e.id)).size,f.entries.length);
  assert.equal(f.balance,f.openingCash+f.entries.reduce((a,e)=>a+e.amount,0));
  assert.ok(f.balance>=0);
  assert.ok(f.entries.every((e,i)=>e.day<=f.throughDay&&(!i||e.day>=f.entries[i-1].day)));
}
test('AEII: each registered command has a single authoritative domain',()=>{
  const all=Object.values(K.domains).flat();
  assert.equal(new Set(all).size,all.length);
  for(const [domain,commands] of Object.entries(K.domains))
    for(const command of commands)assert.equal(K.commandDomain(command),domain);
  assert.equal(K.commandDomain('nonexistent-aeii-command'),null);
});
test('AEII: current owner views are deterministic, detached and do not advance time or save',()=>{
  const s=make(),raw=C.pack(s),ctx=context(),clock=K.clock(s,world);
  for(const view of ['briefing','management','match','squad','market','academy','competition','club']){
    const request={worldId:world,view};
    const a=K.query(s,request,ctx);
    assert.deepEqual(a,K.query(s,request,ctx),view);
    assert.equal(a.revision,s.rev);
    assert.equal(C.pack(s),raw,view);
  }
  const sq=K.query(s,{worldId:world,view:'squad'},ctx);
  const old=sq.players[0].name;
  sq.players[0].name='Detached QA value';
  assert.equal(K.query(s,{worldId:world,view:'squad'},ctx).players[0].name,old);
  assert.deepEqual(K.clock(s,world),clock);
  assert.equal(C.pack(s),raw);
  const pub=K.legacyAuthority(world).publicContext();
  assert.equal(K.query(s,{worldId:world,view:'public'},pub).revision,s.rev);
  assert.throws(()=>K.query(s,{worldId:world,view:'club'},pub),/authority/);
  assert.throws(()=>K.query(s,{worldId:'local:slot:2',view:'public'},ctx),/scope/);
});
test('AEII: current command pipeline preserves input, deterministic result and ledger',()=>{
  const s=make(),raw=C.pack(s),ctx=context(),action=actionFor(s);
  const intent=K.intent(world,s.rev,'aeii-01-command',action);
  const a=K.executeCurrent(s,intent,ctx),b=K.executeCurrent(C.unpack(raw),intent,ctx);
  assert.equal(a.nextState.rev,s.rev+1);
  assert.equal(C.pack(a.nextState),C.pack(b.nextState));
  assert.deepEqual(a.facts,b.facts);
  assert.equal(C.pack(a.nextState),C.pack(C.commandCurrent(s,action)));
  assert.equal(a.facts.filter(f=>f.type==='command.applied').length,1);
  assert.equal(a.facts.find(f=>f.type==='command.applied').commandId,intent.commandId);
  assert.ok(C.calendarClock(a.nextState).day>=C.calendarClock(s).day);
  assert.equal(C.pack(s),raw);
  finance(s);finance(a.nextState);
  const packed=C.pack(a.nextState);
  assert.equal(C.pack(C.unpack(Z.expand(Z.compress(packed)))),packed);
  assert.throws(()=>K.executeCurrent(a.nextState,intent,ctx),/conflict/);
  assert.throws(()=>K.executeCurrent(s,intent,K.legacyAuthority('local:slot:2').context(K.FOUNDER)),/scope/);
});
test('AEII: latest receipt is idempotent inside a session; a stale writer after restart is rejected',()=>{
  const s=make(),raw=C.pack(s),key=S.key(1),map=new Map([[key,raw]]);
  const adapter={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const session=L.forCurrentSlot(adapter,1);
  const intent=K.intent(session.worldId,s.rev,'aeii-01-retry',actionFor(s));
  const first=session.submit(raw,intent),retry=session.submit(raw,intent);
  assert.equal(first.replayed,false);
  assert.equal(retry.replayed,true);
  assert.equal(retry.raw,first.raw);
  assert.deepEqual(retry.facts,first.facts);
  assert.equal(map.get(key),first.raw);
  assert.throws(()=>L.forCurrentSlot(adapter,1).submit(raw,intent),/conflict/);
  assert.equal(map.get(key),first.raw);
  assert.equal(map.size,1);
  finance(S.decode(first.raw));
});
