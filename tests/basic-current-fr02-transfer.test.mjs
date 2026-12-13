import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import G from '../js/r25-current-google.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
import C from '../js/r23-career.js';
const valid={access_token:'qa-test',scope:G.SCOPE,expires_in:3600};
const bytes=s=>Buffer.byteLength(s),hash=async s=>createHash('sha256').update(s).digest('hex');
function fixture(){
 const data=new Map(),calls=[];let corrupt=false,seq=0;
 const response=body=>({status:200,ok:true,json:async()=>body,text:async()=>body});
 const g=G.create({codec:{prepare:raw=>G.snapshot(raw,S,Z),validate:raw=>G.validatedPayload(raw,S,Z)},hash,bytes,readText:r=>r.text(),fetcher:async(url,o)=>{
  calls.push(o.method);
  if(url===G.ABOUT)return response({user:{permissionId:'qa'}});
  if(url===G.CHECK)return response({files:[]});
  if(url===G.UPLOAD){
   const parts=o.body.split('\r\n\r\n'),meta=JSON.parse(parts[1].split('\r\n--')[0]),raw=parts[2].split('\r\n--')[0],id='qa_'+(++seq),row={...meta,id,size:String(bytes(raw)),createdTime:'2026-12-13T10:00:00Z'};
   data.set(id,{row,raw});return response(row);
  }
  if(url.includes('?alt=media'))return response(data.get(url.split('/').at(-1).split('?')[0]).raw+(corrupt?'x':''));
  if(url.includes('spaces=appDataFolder'))return response({files:[...data.values()].map(x=>x.row)});
  throw Error('unexpected request');
 }});
 return {g,calls,corrupt:v=>corrupt=v};
}
test('FR02B: exact current career transfers between independent slots, without overwriting an occupied slot',async()=>{
 const raw=C.pack(C.createCurrent({country:'AND',manager:'QA',name:'Cloud QA',seed:42,color:'#15803d'}));
 const q=fixture();await q.g.connect(valid);assert.deepEqual(await q.g.copies(),[]);
 const saved=await q.g.upload(raw,1);assert.equal((await q.g.copies()).length,1);
 const restored=await q.g.download(saved.id);assert.equal(S.portable(restored),raw);
 const map=new Map([[S.key(2),raw]]),a={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.throws(()=>S.forSlot(a,2).restore(restored),/conflict/);
 assert.equal(S.portable(S.forSlot(a,3).restore(restored).raw),raw);
 assert.equal(map.get(S.key(2)),raw);
 q.corrupt(true);await assert.rejects(q.g.download(saved.id),/cloudCorrupt/);q.corrupt(false);
 q.g.disconnect();await assert.rejects(q.g.download(saved.id),/cloudAuth/);
 await q.g.connect(valid);await assert.rejects(q.g.download(saved.id),/cloudList/);
 await q.g.copies();assert.equal(S.portable(await q.g.download(saved.id)),raw);
 assert.ok(q.calls.every(m=>['GET','POST'].includes(m)));
});
test('FR02B: invalid and oversized payloads cannot become cloud copies',()=>{
 assert.throws(()=>G.snapshot('not a career',S,Z),/cloudCorrupt/);
 assert.throws(()=>G.validatedPayload('x'.repeat(G.MAX_CLOUD+1),S,Z),/cloudSize/);
});

test('FR04C: malformed backup metadata is isolated without weakening list integrity',async()=>{
 const good={id:'valid_1',name:'QA',size:'2',createdTime:'2026-12-13T10:00:00Z',appProperties:{mf:G.MARK,slot:'1',digest:'a'.repeat(64)}};
 const other={...good,id:'valid_2'};
 const bad={...good,id:'bad_1',size:'0'};
 let mode='mixed';const calls=[];
 const reply=body=>({status:200,ok:true,json:async()=>body,text:async()=>body});
 const g=G.create({abort:()=>({abort(){},signal:null}),codec:{validate:()=>{}},hash:async()=>good.appProperties.digest,bytes:s=>s.length,readText:r=>r.text(),fetcher:async(url,o)=>{
  calls.push(o.method);
  if(url===G.ABOUT)return reply({user:{permissionId:'qa'}});
  if(url===G.CHECK)return reply({files:[]});
  if(url.endsWith('?alt=media'))return reply('ok');
  if(mode==='incomplete')return reply({files:[good],incompleteSearch:true});
  if(mode==='duplicate')return reply({files:[good,good]});
  if(mode==='only-invalid')return reply({files:[bad]});
  if(url.includes('pageToken=next'))return reply({files:[other]});
  return reply({files:[bad,good],nextPageToken:'next'});
 }});
 await g.connect({access_token:'qa-test',scope:G.SCOPE,expires_in:3600});
 assert.deepEqual((await g.copies()).map(x=>x.id),['valid_1','valid_2']);assert.equal(g.skippedCopies(),1);
 assert.equal(await g.download(good.id),'ok');await assert.rejects(g.download(bad.id),/cloudList/);
 mode='incomplete';await assert.rejects(g.copies(),/cloudList/);
 mode='duplicate';await assert.rejects(g.copies(),/cloudList/);
 mode='only-invalid';assert.deepEqual(await g.copies(),[]);assert.equal(g.skippedCopies(),1);await assert.rejects(g.download(good.id),/cloudList/);
 g.disconnect();assert.equal(g.skippedCopies(),0);assert.ok(calls.every(m=>m==='GET'));
});
