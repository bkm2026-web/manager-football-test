import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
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
 const c={KEY:'test',pack:s=>s,unpack:s=>s},z={MAX_BYTES:8,isCompact:x=>typeof x==='string'&&x.startsWith('zip:'),expand:x=>x.slice(4),expandInfo:x=>({text:x.slice(4),bytes:Buffer.byteLength(x.slice(4))}),compress:()=>{throw Error(code);}};
 const api=new Function('module','require',src+';return module.exports;')({exports:{}},p=>p.includes('career')?c:z);
 const a=memory(),slot=api.forSlot(a,1);slot.restore('zip:1234');
 assert.equal(slot.commit('zip:1234','123456789').raw,'123456789');
 slot.remove(slot.raw());slot.restore('zip:1234');code='storageCodec';
 assert.throws(()=>slot.commit('zip:1234','123456789'),/storageCodec/);assert.equal(slot.raw(),'zip:1234');
});
test('file import detects gzip by bytes and preserves current JSON, representation choice and occupied slots',async()=>{
 const raw=C.pack(C.createCurrent({country:'AND',manager:'QA',name:'FC Știința',seed:42,color:'#15803d'}))+'\n  ';
 const plain=Object.assign(new Blob([raw],{type:'application/gzip'}),{name:'career.json.gz'});
 const gzip=Object.assign(new Blob([gzipSync(raw)],{type:'application/octet-stream'}),{name:'renamed-backup.dat'});
 const a=await S.readImportFile(plain),b=await S.readImportFile(gzip);
 assert.deepEqual(a,{kind:'current',raw});assert.deepEqual(b,a);
 const adapter=memory(),first=S.forSlot(adapter,1),second=S.forSlot(adapter,2),third=S.forSlot(adapter,3);
 first.restore(a.raw,false);second.restore(b.raw,true);third.restore(Z.compress(raw),false);
 assert.equal(first.raw(),raw);assert.equal(second.raw(),Z.compress(raw));assert.equal(third.raw(),raw);
 assert.throws(()=>first.restore(b.raw,true),/conflict/);
 assert.equal(first.raw(),raw);assert.equal(S.portable(second.raw()),raw);assert.equal(third.raw(),raw);
});
test('historical JSON and gzip are identified without a current-slot payload or write',async()=>{
 const data={season:60,week:40,teams:[{id:0,name:'Historical QA'}],squad:[],club:{}};
 const raw=JSON.stringify({format:'MF177',nation:'ROU',data}),adapter=memory();
 adapter.setItem(S.key(1),'existing-current-copy');adapter.setItem('manager-fotbal-v1','existing-historical-copy');
 for(const file of [new Blob([raw]),new Blob([gzipSync(raw)]),new Blob([JSON.stringify(data)])])assert.deepEqual(await S.readImportFile(file),{kind:'legacy'});
 assert.throws(()=>S.forSlot(adapter,2).restore(raw,false),/save/);
 assert.equal(adapter.getItem(S.key(1)),'existing-current-copy');assert.equal(adapter.getItem(S.key(2)),null);assert.equal(adapter.getItem(S.key(3)),null);assert.equal(adapter.getItem('manager-fotbal-v1'),'existing-historical-copy');
});
test('file import rejects corrupt JSON, invalid UTF-8 and truncated gzip, with an explicit unsupported-gzip error',async()=>{
 const packed=gzipSync('{"format":"MF177"}');
 for(const file of [new Blob([]),new Blob(['{"truncated":']),new Blob([new Uint8Array([0xff])]),new Blob([packed.subarray(0,packed.length-8)])])await assert.rejects(S.readImportFile(file),/^Error: importFile$/);
 const original=globalThis.DecompressionStream;
 try{
  globalThis.DecompressionStream=undefined;
  await assert.rejects(S.readImportFile(new Blob([packed])),/importGzipUnsupported/);
  assert.deepEqual(await S.readImportFile(new Blob(['{}'])),{kind:'current',raw:'{}'});
 }finally{globalThis.DecompressionStream=original;}
});
test('file import enforces both current JSON and historical gzip expansion limits before any restore',async()=>{
 await assert.rejects(S.readImportFile({size:S.MAX_LEGACY_IMPORT_BYTES+1,slice(){assert.fail('oversized file must not be read');}}),/importFileTooLarge/);
 const tooLarge='{}'+' '.repeat(S.MAX_PORTABLE_BYTES-1);
 await assert.rejects(S.readImportFile(new Blob([tooLarge])),/importCurrentTooLarge/);
 await assert.rejects(S.readImportFile(new Blob([gzipSync(tooLarge)])),/importCurrentTooLarge/);
 const oversizedGzip=gzipSync(Buffer.alloc(S.MAX_LEGACY_IMPORT_BYTES+1,32));
 await assert.rejects(S.readImportFile(new Blob([oversizedGzip])),/importFileTooLarge/);
});

// UX-03b: current menus no longer offer the historical importer.
test('saves and restore expose only current backup actions',()=>{
 const start=readFileSync(new URL('../js/r25-start-workspace.js',import.meta.url),'utf8');
 const ui=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
 const restore=ui.slice(ui.indexOf('function restoreView()')).split('\n')[0];
 assert.doesNotMatch(start,/mfwR22Recovery|mfwR22Open|legacyRecoveryControls|recovery=1/);
 assert.doesNotMatch(restore,/R22|recovery=1/i);
 assert.match(restore,/data-r23-import/);
 assert.match(restore,/data-fr02-google-launch/);
 assert.match(start,/deviceControls\(body\);/);
});
