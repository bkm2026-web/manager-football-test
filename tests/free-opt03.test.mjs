import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {C,newCareer} from '../scripts/bal-lib.mjs';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
import V from '../js/r25-career-storage.js';

const raw=C.pack(newCareer(7,'ROU')),compact=Z.compress(raw);
const memory=()=>{
 const map=new Map();
 return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
};
test('OPT-03 · exportul păstrează octeții UTF-8 în ambele formate compacte și în JSON',()=>{
 for(const text of [raw,'Știința 🏆','a'.repeat(32767)+'⚽🏆']){
  for(const copy of [text,Z.compress(text)])
   assert.deepEqual(S.portableInfo(copy),{text,bytes:Buffer.byteLength(text)});
 }
 assert.equal(S.validatedPortable(compact),raw);
 assert.throws(()=>S.validatedPortable(Z.compress(compact)),/save/);
 assert.throws(()=>S.validatedPortable(Z.compress('{}')),/save/);
});
test('OPT-03 · importul JSON și gzip respectă modul selectat și lasă slotul intact la eroare',async()=>{
 for(const contents of [raw,gzipSync(raw),compact,gzipSync(compact)]){
  const imported=await S.readImportFile(new Blob([contents]));
  assert.equal(imported.kind,'current');
  for(const compress of [true,false]){
   const slot=S.forSlot(memory(),1);
   slot.restore(imported.raw,compress);
   assert.equal(S.isCompact(slot.raw()),compress);
   assert.equal(S.validatedPortable(slot.raw()),raw);
   assert.throws(()=>slot.restore(raw),/conflict/);
  }
 }
 const broken=JSON.parse(compact);
 broken.length++;
 const slot=S.forSlot(memory(),1);
 assert.throws(()=>slot.restore(JSON.stringify(broken)),/save/);
 assert.throws(()=>slot.restore('ș'.repeat(S.MAX_PORTABLE_BYTES/2+1)),/save/);
 assert.equal(slot.raw(),null);
});
test('OPT-03 · copia precedentă se verifică integral și se recuperează doar după confirmare',async()=>{
 const data=new Map(),local=memory(),key=S.key(1);
 local.setItem(key,compact);
 const vault=V.create({local,idb:{},openDriver:async()=>({run:async(keys,decide)=>{
  const {result,writes}=decide(new Map(keys.map(k=>[k,data.get(k)])));
  for(const [k,v] of writes??[])data.set(k,v);
  return result;
 }})});
 await vault.start();
 const slot=S.forSlot(vault.adapter,1);
 await vault.perform(()=>slot.reencode(compact,false));
 assert.equal(await vault.backup(1,raw),raw);
 const plan=await vault.prepareRecovery(1,raw);
 data.set(key,{raw,previous:Z.compress('{}')});
 await assert.rejects(vault.backup(1,raw),/save/);
 await assert.rejects(vault.prepareRecovery(1,raw),/save/);
 await assert.rejects(vault.recover(1,raw,plan),/storageBackupChanged/);
 assert.equal(slot.raw(),raw);
 data.set(key,{raw,previous:compact});
 await vault.recover(1,raw,await vault.prepareRecovery(1,raw));
 assert.deepEqual(data.get(key),{raw:compact,previous:raw});
});
