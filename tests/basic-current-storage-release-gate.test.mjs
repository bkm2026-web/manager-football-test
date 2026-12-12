import test from 'node:test';
import assert from 'node:assert/strict';
import V from '../js/r25-career-storage.js';
import S from '../js/r23-slots.js';
import Model from '../scripts/lib/r25-10-34-idb-model.cjs';
function local(initial=[]){const m=new Map(initial);return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}

test('Repeated startup notifications cannot turn a failed migration into a successful boot',async()=>{
 const raw='legacy bytes kept even if damaged';const l=local([[S.key(1),raw]]),model=Model.create();model.control.failOpen=true;
 const vault=V.create({local:l,idb:model.idb});
 const first=vault.start(),second=vault.start();await Promise.all([assert.rejects(first,/open injected/),assert.rejects(second,/open injected/)]);
 model.control.failOpen=false;
 await assert.rejects(vault.start(),/open injected/);
 assert.equal(vault.mode(),'blocked');assert.equal(l.getItem(V.MARK),null);assert.equal(l.getItem(S.key(1)),raw);
 assert.throws(()=>vault.adapter.getItem(S.key(1)),/storageUnavailable/);
 const fresh=V.create({local:l,idb:model.idb});assert.equal(await fresh.start(),'indexeddb');assert.equal(fresh.adapter.getItem(S.key(1)),raw);
});

test('A failed post-migration startup never falls back to empty legacy slots even on repeated notifications',async()=>{
 const l=local([[V.MARK,V.FINAL],...S.ids.map(id=>[S.key(id),V.POINTER])]);const m=Model.create();const vault=V.create({local:l,idb:m.idb});
 await assert.rejects(vault.start(),/storageDamaged/);await assert.rejects(vault.start(),/storageDamaged/);
 assert.equal(vault.mode(),'blocked');assert.equal(m.control.records.size,0);assert.equal(l.getItem(V.MARK),V.FINAL);
 for(const id of S.ids)assert.equal(l.getItem(S.key(id)),V.POINTER);
});

test('A late IndexedDB upgrade after a blocked open is aborted and the late connection is closed',async()=>{
 const req={};let aborted=0,created=0,closed=0;
 const pending=V.nativeDriver({open:()=>req});req.onblocked();await assert.rejects(pending,/storageUnavailable/);
 req.result={objectStoreNames:{contains:()=>false},createObjectStore:()=>created++,close:()=>closed++};req.transaction={abort:()=>aborted++};
 req.onupgradeneeded();assert.equal(aborted,1);assert.equal(created,0);
 req.onsuccess();assert.equal(closed,1);
});
