import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
function memory(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
test('FR02D: standard JSON import remains possible beyond 16 MiB, compact limit remains enforced',()=>{
 const raw=C.pack(C.createCurrent({country:'AND',manager:'QA',name:'Size QA',seed:42,color:'#15803d'}));
 const large=raw+' '.repeat(Z.MAX_BYTES+1-Buffer.byteLength(raw));
 const adapter=memory();assert.equal(S.MAX_PORTABLE_BYTES,32*1024*1024);
 assert.equal(S.forSlot(adapter,1).restore(large,false).raw,large);
 assert.throws(()=>S.forSlot(adapter,2).restore(large,true),/storageLimit/);
 assert.equal(adapter.getItem(S.key(2)),null);
 const oversized=raw+' '.repeat(S.MAX_PORTABLE_BYTES+1-Buffer.byteLength(raw));
 assert.throws(()=>S.forSlot(adapter,3).restore(oversized,false),/save/);
 assert.equal(adapter.getItem(S.key(3)),null);
 assert.equal(adapter.getItem(S.key(1)),large);
});
test('FR02D: compact growth beyond codec boundary saves standard, other compression errors still block',()=>{
 const src=readFileSync(new URL('../js/r23-slots.js',import.meta.url),'utf8');
 let code='storageLimit';
 const c={KEY:'test',pack:s=>s,unpack:s=>s},z={MAX_BYTES:8,isCompact:x=>typeof x==='string'&&x.startsWith('zip:'),expand:x=>x.slice(4),compress:()=>{throw Error(code);}};
 const api=new Function('module','require',src+';return module.exports;')({exports:{}},p=>p.includes('career')?c:z);
 const a=memory(),slot=api.forSlot(a,1);slot.restore('zip:1234');
 assert.equal(slot.commit('zip:1234','123456789').raw,'123456789');
 slot.remove(slot.raw());slot.restore('zip:1234');code='storageCodec';
 assert.throws(()=>slot.commit('zip:1234','123456789'),/storageCodec/);assert.equal(slot.raw(),'zip:1234');
});
