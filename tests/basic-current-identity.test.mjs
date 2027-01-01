import test from 'node:test';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import L from '../js/r24-local-session.js';
const args={country:'AND',seed:42,manager:'QA',name:'FC Identity',color:'#b6f34c',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
const identity={version:1,shape:'hex',symbol:'star',text:'FC Identity & Friends',secondary:'#102820',accent:'#ffffff',home:{pattern:'sash',base:'primary'},away:{pattern:'vertical',base:'accent'}};
const withoutIdentity=s=>{const x=JSON.parse(JSON.stringify(s));delete x.identity;return x;};
const mem=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('visual identity is optional, copied, validated and has no sporting or economic effect',()=>{
 const s=C.create({...args,identity}),plain=C.create(args);assert.deepEqual(withoutIdentity(s),plain);assert.deepEqual(s.identity,identity);assert.notEqual(s.identity,identity);
 const a={type:C.fixture(s)?'start':'bye'},n=C.command(s,a),old=C.command(plain,a);assert.deepEqual(n.identity,identity);assert.deepEqual(withoutIdentity(n),old);assert.equal(C.pack(C.unpack(C.pack(n))),C.pack(n));
});
test('identity survives standard/compact import, local commands and restart; other slots remain untouched',()=>{
 const a=mem(),s=C.create({...args,identity}),l=L.forSlot(a,1),other=S.forSlot(a,2).commit(null,C.create({...args,name:'FC Other'}));let x=l.restore(C.pack(s),true);assert.ok(S.isCompact(x.raw));assert.deepEqual(x.state.identity,identity);x=l.apply(x.raw,{type:C.fixture(s)?'start':'bye'});assert.deepEqual(x.state.identity,identity);x=l.restart(x.raw);assert.deepEqual(x.state.identity,identity);assert.equal(x.state.rev,0);assert.equal(a.getItem(S.key(2)),other.raw);const restored=S.forSlot(a,3).restore(S.portable(x.raw),false);assert.deepEqual(restored.state.identity,identity);assert.ok(!S.isCompact(restored.raw));
});
test('invalid cosmetic enums, colours, version and unexpected data are rejected',()=>{
 const s=C.create({...args,identity});for(const patch of [{shape:'<script>'},{symbol:'unknown'},{secondary:'red'},{text:'x'.repeat(49)},{text:'bad\nline'},{version:2},{home:{pattern:'unknown',base:'primary'}},{away:{pattern:'plain',base:'unknown'}},{extra:1}]){assert.throws(()=>C.create({...args,identity:{...identity,...patch}}),/identity/);assert.throws(()=>C.validate({...s,identity:{...identity,...patch}}),/state/);}
});

test('current cosmetic edit is a durable owner command; no game progress, finance, RNG or other slot changes',()=>{
 const s=C.createCurrent({...args,identity}),a=mem(),l=L.forCurrentSlot(a,1);
 const first=l.commit(null,s),other=S.forSlot(a,2).commit(null,C.createCurrent({...args,name:'FC Other'}));
 const edited={...identity,shape:'round',symbol:'crown',text:'QA New Badge',secondary:'#224466',home:{pattern:'chevron',base:'secondary'}};
 const color='#33aa55',action={type:'club-identity',color,identity:edited};
 const next=l.apply(first.raw,action);
 assert.deepEqual(next.state,{...s,rev:s.rev+1,color,identity:edited});
 assert.deepEqual(C.unpack(C.pack(next.state)),next.state);
 assert.deepEqual(l.read().state,next.state);assert.equal(a.getItem(S.key(2)),other.raw);
 assert.ok(next.facts.some(f=>f.type==='club.identity.changed'));
 assert.throws(()=>l.apply(first.raw,action),/conflict/);
 for(const bad of [{...action,color:'red'},{...action,identity:{...edited,text:'x'.repeat(49)}},{...action,budget:1000000},{...action,identity:{...edited,away:{pattern:'hack',base:'primary'}}}]){
  assert.throws(()=>l.apply(next.raw,bad),/clubIdentity/);assert.equal(l.read().raw,next.raw);
 }
 assert.equal(a.getItem(S.key(2)),other.raw);
});
