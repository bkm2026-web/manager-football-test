import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import G from '../js/r25-current-google.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
import C from '../js/r23-career.js';
import V from '../js/r25-career-storage.js';
import Model from '../scripts/lib/r25-10-34-idb-model.cjs';
const valid={access_token:'qa',scope:G.SCOPE,expires_in:3600};
const bytes=s=>Buffer.byteLength(s),hash=async s=>createHash('sha256').update(s).digest('hex');
const create=seed=>C.createCurrent({country:'AND',manager:'QA',name:'Cloud QA',seed,color:'#15803d'});
function fixture(){
 const data=new Map();let seq=0,deny=false,inject=null;
 const response=(body,status=200)=>({status,ok:status===200,json:async()=>body,text:async()=>body});
 const g=G.create({codec:{prepare:raw=>G.snapshot(raw,S,Z),validate:raw=>G.validatedPayload(raw,S,Z),compare:(a,b)=>G.compareCopies(a,b,S)},hash,bytes,readText:r=>r.text(),fetcher:async(url,o)=>{
  if(url===G.ABOUT)return response({user:{permissionId:'qa'}});
  if(url===G.CHECK)return response({files:[]});
  if(url===G.UPLOAD){
   if(deny)return response({},403);
   const p=o.body.split('\r\n\r\n'),meta=JSON.parse(p[1].split('\r\n--')[0]),payload=p[2].split('\r\n--')[0],id='qa_'+(++seq),row={...meta,id,size:String(bytes(payload)),createdTime:'2026-12-13T10:00:00Z'};
   data.set(id,{row,payload});if(inject)await inject();return response(row);
  }
  if(url.includes('?alt=media'))return response(data.get(url.split('/').at(-1).split('?')[0]).payload);
  if(url.includes('spaces=appDataFolder'))return response({files:[...data.values()].map(x=>x.row)});
  throw Error('unexpected request');
 }});
 return {g,data,deny:v=>deny=v,inject:v=>inject=v};
}
test('FR02C: whole portable bytes, not timestamps or revisions, define equality',()=>{
 const a=create(42),raw=C.pack(a),b=structuredClone(a);b.rev++;
 const next=C.pack(b);
 assert.equal(G.compareCopies(raw,Z.compress(raw),S).relation,'identical');
 const r=G.compareCopies(raw,next,S);assert.equal(r.relation,'different');assert.equal(r.revisionOrder,1);
 const fork=structuredClone(a);fork.color='#abcdef';
 assert.equal(G.compareCopies(raw,C.pack(fork),S).revisionOrder,0);
 assert.equal(G.compareCopies(raw,C.pack(fork),S).relation,'different');
 assert.equal(G.compareCopies(raw,C.pack(create(43)),S).relation,'otherClub');
});
test('FR02C: outgoing copy is verified before replacement, previous IndexedDB copy retained, stale plans fail',async()=>{
 const state=create(42),original=C.pack(state),next=structuredClone(state);next.rev++;const incoming=C.pack(next);
 const model=Model.create(),m=new Map(),local={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 const v=V.create({local,idb:model.idb});await v.start();const store=S.forSlot(v.adapter,1);
 await v.perform(()=>store.restore(original));await v.perform(()=>S.forSlot(v.adapter,2).restore(original));
 const q=fixture();await q.g.connect(valid);const remote=await q.g.upload(incoming,1);await q.g.copies();
 const bridge={read:()=>v.verify(1),canReplace:()=>true,replace:(id,expected,payload)=>v.perform(()=>S.forSlot(v.adapter,id).replace(expected,payload))};
 let plan=await q.g.compare(1,remote.id,bridge);q.deny(true);
 await assert.rejects(q.g.reconcile(plan,bridge),/cloudPermission/);assert.equal(await v.verify(1),original);q.deny(false);
 plan=await q.g.compare(1,remote.id,bridge);q.inject(()=>v.perform(()=>store.reencode(original,true)));
 await assert.rejects(q.g.reconcile(plan,bridge),/cloudSlot/);assert.equal(S.portable(await v.verify(1)),original);q.inject(null);
 plan=await q.g.compare(1,remote.id,bridge);const backup=await q.g.reconcile(plan,bridge);
 assert.equal(S.portable(await v.verify(1)),incoming);assert.equal(await v.backup(1),original);
 assert.equal(S.portable(q.data.get(backup.id).payload),original);assert.equal(await v.verify(2),original);
 await assert.rejects(q.g.reconcile(plan,bridge),/cloudCompare/);
 plan=await q.g.compare(1,remote.id,bridge);assert.equal(plan.relation,'identical');await assert.rejects(q.g.reconcile(plan,bridge),/cloudCompare/);
 plan=await q.g.compare(1,backup.id,bridge);q.g.disconnect();await q.g.connect(valid);await q.g.copies();await assert.rejects(q.g.reconcile(plan,bridge),/cloudCompare/);
});
