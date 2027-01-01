import test from 'node:test';
import assert from 'node:assert/strict';
import {webcrypto} from 'node:crypto';
import {C,newCareer} from '../scripts/bal-lib.mjs';
import S from '../js/r23-slots.js';
import L from '../js/r24-local-session.js';
import K from '../js/r24-core.js';
import Z from '../js/r24-save-codec.js';

const career=newCareer(7,'ROU');
const raw=C.pack(career);
const replacement=C.pack(C.createCurrent({country:'ROU',manager:'Ana',name:'FC Test',seed:19,color:'#15803d'}));
const memory=()=>{const data=new Map();return {
 data,getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)
}};
const project=s=>({name:C.user(s).name,season:C.seasonNumber(s)});
const accept=x=>typeof x?.name==='string'&&Number.isSafeInteger(x?.season);
function setup(){
 const adapter=memory(),sessionStorage=memory();
 adapter.setItem(S.key(1),raw);
 let inspections=0,expire;
 const env={sessionStorage,crypto:webcrypto,setTimeout:fn=>{expire=fn;return 1},clearTimeout:()=>{expire=null}};
 const make=(release='opt01')=>S.menuPreviews(adapter,env,project,accept,release,id=>{
  inspections++;
  return L.forCurrentSlot(adapter,id).inspectForHome();
 });
 return {adapter,env,make,inspections:()=>inspections,expire:()=>expire()};
}

test('OPT-01 · prima inspecție servește o singură deschidere, numai pentru aceiași octeți și același slot',()=>{
 const x=setup(),cache=x.make();
 const rows=cache.list('ro');
 rows[0].summary.name='mutat';
 assert.deepEqual(cache.list('ro')[0].summary,project(career));
 assert.equal(x.inspections(),1);
 const first=cache.take(1);
 assert.equal(C.pack(first.state),raw);
 assert.deepEqual(first.initial,L.forCurrentSlot(x.adapter,1).view(career,'briefing'));
 assert.equal(cache.take(1),null);
 cache.list('en');
 assert.equal(cache.take(2),null);
 assert.equal(cache.take(1),null);
 cache.list('ro');x.expire();assert.equal(cache.take(1),null);
 cache.list('en');
 x.adapter.setItem(S.key(1),replacement);
 assert.equal(cache.take(1),null);
 assert.equal(cache.list('en')[0].summary.name,'FC Test');
 x.adapter.removeItem(S.key(1));
 assert.equal(cache.list('en')[0].status,'empty');
 assert.equal(cache.take(1),null);
});

test('OPT-01 · reîncărcarea folosește doar rezumatul și respinge versiuni, limbi și conținut diferite',async()=>{
 const x=setup(),memo=x.env.sessionStorage.data;
 const store=async()=>x.make().remember(1,raw,'ro',project(career));
 await store();
 assert.equal(memo.size,1);
 const [key]=memo.keys();
 assert.ok(memo.get(key).length<500);
 const warm=x.make();await warm.warm('ro');
 assert.deepEqual(warm.list('ro')[0].summary,project(career));
 assert.equal(x.inspections(),0);
 assert.equal(warm.take(1),null);
 const changed=x.make('new');await changed.warm('ro');changed.list('ro');
 assert.equal(x.inspections(),1);
 await store();const en=x.make();await en.warm('en');en.list('en');
 assert.equal(x.inspections(),2);
 await store();memo.set(key,memo.get(key).replace(project(career).name,'fals'));
 const altered=x.make();await altered.warm('ro');
 assert.deepEqual(altered.list('ro')[0].summary,project(career));
 assert.equal(x.inspections(),3);
 await store();assert.equal(C.unpack(replacement).rev,career.rev);
 x.adapter.setItem(S.key(1),replacement);
 const newer=x.make();await newer.warm('ro');
 assert.equal(newer.list('ro')[0].summary.name,'FC Test');
 assert.equal(x.inspections(),4);
});

test('OPT-01 · salvări compacte, date deteriorate, acces refuzat și dispariția slotului',async()=>{
 const x=setup(),cache=x.make(),compact=Z.compress(raw);
 x.adapter.setItem(S.key(1),compact);
 x.env.sessionStorage={getItem(){throw Error()},removeItem(){throw Error()},setItem(){throw Error()}};
 await cache.warm('ro');
 assert.equal(cache.list('ro')[0].status,'occupied');
 assert.equal(C.pack(cache.take(1).state),raw);
 x.adapter.setItem(S.key(1),'corupt');
 assert.equal(cache.list('ro')[0].status,'damaged');
 assert.equal(cache.take(1),null);
 assert.equal(L.forCurrentSlot(x.adapter,1).inspectForHome().status,'damaged');
 x.adapter.getItem=()=>{throw Error('denied')};
 assert.equal(cache.list('ro')[0].status,'unavailable');
 assert.equal(cache.take(1),null);
});

test('OPT-01 · o citire asincronă întârziată nu înlocuiește rezumatul unei alte cariere',async()=>{
 const x=setup(),cache=x.make();
 const pending=cache.remember(1,raw,'ro',project(career));
 x.adapter.setItem(S.key(1),replacement);
 await pending;
 assert.equal(x.env.sessionStorage.data.size,0);
 assert.equal(cache.list('ro')[0].summary.name,'FC Test');
});

test('OPT-01 · rezumatul inițial păstrează validarea și controlul accesului',()=>{
 const k='local:slot:1',a=K.legacyAuthority(k);
 assert.throws(()=>K.openLocal(raw,k,a.publicContext()),/authority/);
 assert.throws(()=>K.openLocal(raw,k+'x',a.context(K.FOUNDER)),/scope/);
 assert.throws(()=>K.openLocal('bad',k,a.context(K.FOUNDER)));
 const {state,initial}=K.openLocal(raw,k,a.context(K.FOUNDER));
 initial.messages.length=0;
 assert.equal(C.pack(state),raw);
 state.rev=-1;
 assert.throws(()=>K.query(state,{worldId:k,view:'briefing'},a.context(K.FOUNDER)));
});
