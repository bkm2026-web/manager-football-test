import test from 'node:test';
import assert from 'node:assert/strict';
import V from '../js/r25-career-storage.js';
import S from '../js/r23-slots.js';
import C from '../js/r23-career.js';
import L from '../js/r24-local-session.js';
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

test('AX14: validated portable career transfer between independent vaults, with previous-copy checks',async()=>{
 const make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Continuity QA',seed:3434,color:'#15803d'});
 const a=Model.create(),b=Model.create(),la=local(),lb=local();
 const source=V.create({local:la,idb:a.idb}),dest=V.create({local:lb,idb:b.idb});
 await source.start();await dest.start();
 const store=L.forCurrentSlot(source.adapter,1),fresh=await source.perform(()=>store.commit(null,make()));
 const action={type:'management-delegate',task:'training',enabled:!C.management(fresh.state).autoTraining};
 const latest=await source.perform(()=>store.apply(fresh.raw,action));
 const before=a.control.records.get(S.key(1)),check=await source.inspectCopies(1,latest.raw);
 assert.equal(check.current.status,'valid');assert.equal(check.previous.status,'valid');assert.equal(check.current.revision,latest.state.rev);assert.equal(check.previous.revision,fresh.state.rev);
 assert.deepEqual(a.control.records.get(S.key(1)),before);assert.equal(await source.backup(1,latest.raw),fresh.raw);
 const occupied=await dest.perform(()=>L.forCurrentSlot(dest.adapter,2).commit(null,make()));
 const compact=await source.perform(()=>store.reencode(latest.raw,true));
 const portable=S.portable(compact.raw);assert.equal(portable,latest.raw);
 const restored=await dest.perform(()=>L.forCurrentSlot(dest.adapter,3).restore(portable,false));
 assert.equal(restored.raw,latest.raw);assert.deepEqual(restored.state,latest.state);assert.equal(dest.adapter.getItem(S.key(2)),occupied.raw);
 assert.equal((await dest.inspectCopies(3,restored.raw)).previous.status,'empty');
 await assert.rejects(async()=>dest.perform(()=>L.forCurrentSlot(dest.adapter,2).restore(portable,false)),/conflict/);
 assert.equal(dest.adapter.getItem(S.key(2)),occupied.raw);
 await assert.rejects(source.inspectCopies(1,fresh.raw),/conflict/);await assert.rejects(source.backup(1,fresh.raw),/conflict/);
 const rec=a.control.records.get(S.key(1));a.control.records.set(S.key(1),{raw:rec.raw,previous:'broken'});
 const damaged=await source.inspectCopies(1,compact.raw);assert.equal(damaged.current.status,'valid');assert.equal(damaged.previous.status,'invalid');assert.equal(a.control.records.get(S.key(1)).previous,'broken');
 assert.equal(S.describeCopy(null).status,'empty');assert.equal(S.describeCopy('broken').status,'invalid');
});
