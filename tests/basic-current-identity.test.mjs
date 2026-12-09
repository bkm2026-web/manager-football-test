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
