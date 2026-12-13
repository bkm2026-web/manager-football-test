/* R25.10.34: transactional storage for the existing three career slots.
 * The sync career/session API writes only into a staged map. Confirmation is
 * published after IndexedDB's transaction completes, never on request success.
 */
(function(root,factory){const node=typeof module!=='undefined'&&module.exports;const api=factory(node?require('./r23-slots.js'):root.MFR23Slots);if(node)module.exports=api;else root.MFWCareerStorage=api;})(globalThis,function(S){
'use strict';
const DB='mfw-current-careers',STORE='confirmed',META='schema',MARK='mf.r25.10.34.storage',PENDING='migrating-v1',FINAL='indexeddb-v1',POINTER='{"format":"mfw-indexeddb-pointer-v1"}',keys=S.ids.map(S.key);
const fail=code=>{throw Error(code);};
const record=(raw=null,previous=null)=>({raw,previous});
function valid(r){if(!r||!(r.raw===null||typeof r.raw==='string')||!(r.previous===null||typeof r.previous==='string')||(r.raw===null&&r.previous!==null))fail('storageDamaged');return r;}
function nativeDriver(idb){return new Promise((resolve,reject)=>{
 let done=false,request;const end=(error,db)=>{if(done){db?.close();return;}done=true;clearTimeout(timer);error?reject(error):resolve({run:(names,decide)=>transaction(db,names,decide),close:()=>db.close()});};
 const timer=setTimeout(()=>end(Error('storageUnavailable')),6000);
 try{request=idb.open(DB,1);request.onupgradeneeded=()=>{if(done){try{request.transaction.abort();}catch(_){}return;}if(!request.result.objectStoreNames.contains(STORE))request.result.createObjectStore(STORE);};request.onerror=()=>end(request.error||Error('storageUnavailable'));request.onblocked=()=>end(Error('storageUnavailable'));request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();end(null,db);};}catch(e){end(e);}
});}
function transaction(db,names,decide){return new Promise((resolve,reject)=>{
 let tx,reason,result;try{try{tx=db.transaction(STORE,'readwrite',{durability:'strict'});}catch(e){if(e.name!=='TypeError')throw e;tx=db.transaction(STORE,'readwrite');}}catch(e){reject(e);return;}
 const os=tx.objectStore(STORE),values=new Map();let remaining=names.length;
 const abort=e=>{reason=e;try{tx.abort();}catch(_){};};
 tx.onabort=()=>reject(reason||tx.error||Error('storageUnavailable'));tx.onerror=()=>{};tx.oncomplete=()=>resolve(result);
 function apply(){try{const decision=decide(values);result=decision.result;for(const [k,v] of decision.writes||[]){os.put(v,k);const check=os.get(k);check.onsuccess=()=>{const actual=check.result;if(typeof v==='number'?actual!==v:!actual||actual.raw!==v.raw||actual.previous!==v.previous)abort(Error('readback'));};}}catch(e){abort(e);}}
 for(const k of names){const request=os.get(k);request.onsuccess=()=>{values.set(k,request.result);if(!--remaining)apply();};}
});}
function create({local,idb,openDriver=nativeDriver,assertWriter=()=>{}}){
 let mode='legacy',driver=null,cache=new Map(),previous=new Set(),stage=null,inFlight=null,startup=null;
 const recoveryPlans=new WeakMap();
 const refreshRecord=(k,r)=>{valid(r);cache.set(k,r.raw);if(r.previous!==null)previous.add(k);else previous.delete(k);};
 const adapter={getItem(k){if(!keys.includes(k))fail('slot');if(mode==='legacy')return local.getItem(k);if(mode!=='indexeddb')fail('storageUnavailable');return stage?.has(k)?stage.get(k):cache.get(k)??null;},setItem(k,v){if(!keys.includes(k)||typeof v!=='string')fail('slot');if(mode==='legacy'){local.setItem(k,v);return;}if(mode!=='indexeddb'||!stage)fail('storageUnavailable');stage.set(k,v);},removeItem(k){if(!keys.includes(k))fail('slot');if(mode==='legacy'){local.removeItem(k);return;}if(mode!=='indexeddb'||!stage)fail('storageUnavailable');stage.set(k,null);}};
 async function initialize(){
  mode='blocked';assertWriter();const marker=local.getItem(MARK),source=new Map(keys.map(k=>[k,local.getItem(k)]));
  if(marker!==null&&marker!==PENDING&&marker!==FINAL)fail('storageDamaged');
  if(!idb){if(marker!==null||[...source.values()].includes(POINTER))fail('storageUnavailable');mode='legacy';return mode;}
  driver=await openDriver(idb);assertWriter();
  // Pending is written before the first DB transaction. Never discard local
  // bytes until the complete DB transaction and final marker are confirmed.
  if(marker===null){local.setItem(MARK,PENDING);if(local.getItem(MARK)!==PENDING)fail('readback');}
  const records=await driver.run([META,...keys],values=>{
   assertWriter();const meta=values.get(META);if(meta===undefined){if(marker===FINAL||[...source.values()].includes(POINTER)||keys.some(k=>values.get(k)!==undefined))fail('storageDamaged');const rs=new Map(keys.map(k=>[k,record(source.get(k))]));return {result:rs,writes:new Map([[META,1],...rs])};}
   if(meta!==1)fail('storageDamaged');return {result:new Map(keys.map(k=>[k,valid(values.get(k))]))};
  });
  assertWriter();for(const k of keys){const raw=local.getItem(k);if(raw!==null&&raw!==POINTER&&raw!==records.get(k).raw)fail('conflict');}
  local.setItem(MARK,FINAL);if(local.getItem(MARK)!==FINAL)fail('readback');
  for(const k of keys){assertWriter();const raw=local.getItem(k);if(raw!==null&&raw!==POINTER&&raw!==records.get(k).raw)fail('conflict');if(raw!==POINTER)local.setItem(k,POINTER);if(local.getItem(k)!==POINTER)fail('readback');}
  for(const [k,r] of records)refreshRecord(k,r);mode='indexeddb';return mode;
 }
 function track(p){inFlight=p;return p.finally(()=>{if(inFlight===p)inFlight=null;});}
 // R25.10.35: retain the boot promise, including rejection. Repeated writer
 // notifications must never treat a blocked vault as initialized. Reload is the
 // only retry boundary; startup is independent of later write transactions.
 function start(){if(!startup)startup=track(initialize().catch(e=>{mode='blocked';driver?.close();throw e;}));return startup;}
 function perform(fn){
  if(inFlight)fail('storageBusy');assertWriter();if(mode==='legacy')return fn();if(mode!=='indexeddb')fail('storageUnavailable');
  let result,changes;stage=new Map();try{result=fn();if(result&&typeof result.then==='function')fail('storageAsync');changes=stage;}finally{stage=null;}
  if(!changes.size)return result;
  const expected=new Map([...changes.keys()].map(k=>[k,cache.get(k)]));
  return track(driver.run([META,...changes.keys()],values=>{
   assertWriter();if(values.get(META)!==1)fail('storageDamaged');const writes=new Map();
   for(const [k,raw] of changes){const old=valid(values.get(k));if(old.raw!==expected.get(k))fail('conflict');writes.set(k,raw===null?record():record(raw,old.raw===raw?old.previous:old.raw));}
   return {writes,result:writes};
  }).then(writes=>{for(const [k,r] of writes)refreshRecord(k,r);return result;}));
 }
 async function readConfirmed(id){if(mode==='legacy')return {raw:local.getItem(S.key(id)),previous:null};if(mode!=='indexeddb')fail('storageUnavailable');const k=S.key(id);return driver.run([META,k],v=>{if(v.get(META)!==1)fail('storageDamaged');return {result:valid(v.get(k))};});}
 // Read-only export; recovery requires a separate explicit confirmation.
 async function inspectCopies(id,expected){const r=await readConfirmed(id);if(r.raw!==expected||mode==='indexeddb'&&r.raw!==cache.get(S.key(id)))fail('conflict');return {current:S.describeCopy(r.raw),previous:S.describeCopy(r.previous)};}
 async function backup(id,expected){const r=await readConfirmed(id);if(expected!==undefined&&r.raw!==expected)fail('conflict');if(typeof r.previous!=='string')fail('storageBackup');S.decode(r.previous);return S.portable(r.previous);}
 // FR04F: a user-facing recovery confirmation binds both exact copies.
 async function prepareRecovery(id,expected){
  if(inFlight)fail('storageBusy');assertWriter();if(mode!=='indexeddb')fail('storageUnavailable');
  const r=await readConfirmed(id);assertWriter();
  if(r.raw!==expected||cache.get(S.key(id))!==expected)fail('conflict');
  if(typeof r.previous!=='string')fail('storageBackup');
  const summary=S.describeCopy(r.previous);if(summary.status!=='valid')fail('save');
  const plan=Object.freeze({...summary});recoveryPlans.set(plan,{id,expected,previous:r.previous});return plan;
 }
 function recover(id,expected,plan){if(inFlight)fail('storageBusy');assertWriter();if(mode!=='indexeddb')fail('storageUnavailable');const k=S.key(id);
  // Preserve the internal two-argument API for existing local callers; the UI
  // always uses a one-use preview plan and checks exact previous bytes in CAS.
  let prepared;if(plan!==undefined){prepared=recoveryPlans.get(plan);if(!prepared||prepared.id!==id||prepared.expected!==expected)fail('storageBackupChanged');recoveryPlans.delete(plan);}
  return track(driver.run([META,k],v=>{assertWriter();if(v.get(META)!==1)fail('storageDamaged');const old=valid(v.get(k));if(old.raw!==expected||cache.get(k)!==expected)fail('conflict');if(prepared&&old.previous!==prepared.previous)fail('storageBackupChanged');if(typeof old.previous!=='string')fail('storageBackup');const state=S.decode(old.previous);let keep=old.previous;try{S.decode(old.raw);keep=old.raw;}catch(_){}const next=record(old.previous,keep);return {writes:new Map([[k,next]]),result:{next,state}};}).then(({next,state})=>{refreshRecord(k,next);return {raw:next.raw,state};}));
 }
 async function verify(id){const r=await readConfirmed(id);if(mode==='indexeddb'&&r.raw!==cache.get(S.key(id)))fail('conflict');return r.raw;}
 return Object.freeze({adapter,start,perform,backup,prepareRecovery,recover,verify,inspectCopies,mode:()=>mode,hasBackup:id=>mode==='indexeddb'&&previous.has(S.key(id)),pending:()=>!!inFlight,idle:()=>inFlight||Promise.resolve()});
}
return Object.freeze({create,nativeDriver,DB,STORE,MARK,PENDING,FINAL,POINTER});
});
