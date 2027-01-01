// FR02D: actual existing 10/25/50-season fixtures; no new seasons are simulated.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import G from '../js/r25-current-google.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
const results=[];
for(const year of [10,25,50]){
 const raw=readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-'+year+'.json',import.meta.url),'utf8'),start=performance.now();
 const d=S.describeCopy(raw);assert.equal(d.status,'valid');
 const {payload}=G.snapshot(raw,S,Z),verified=G.validatedPayload(payload,S,Z);
 assert.equal(verified.text,raw);
 const map=new Map(),a={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.equal(S.forSlot(a,1).restore(raw,false).raw,raw);
 assert.equal(S.portable(S.forSlot(a,2).restore(payload).raw),raw);
 let uploaded=null,wire=0;
 const response=value=>({status:200,ok:true,json:async()=>value,text:async()=>value});
 const g=G.create({codec:{prepare:raw=>G.snapshot(raw,S,Z),validate:raw=>G.validatedPayload(raw,S,Z)},hash:async s=>createHash('sha256').update(s).digest('hex'),readText:r=>r.text(),fetcher:async(url,o)=>{
  if(url===G.ABOUT)return response({user:{permissionId:'qa'}});
  if(url===G.CHECK)return response({files:[]});
  if(url===G.UPLOAD){wire=Buffer.byteLength(o.body);const p=o.body.split('\r\n\r\n'),meta=JSON.parse(p[1].split('\r\n--')[0]);uploaded=p[2].split('\r\n--')[0];return response({...meta,id:'qa',size:String(Buffer.byteLength(uploaded)),createdTime:'2026-12-13T10:00:00Z'});}
  if(url.endsWith('/qa?alt=media'))return response(uploaded);
  throw Error('unexpected request');
 }});
 await g.connect({access_token:'qa',scope:G.SCOPE,expires_in:3600});
 await g.upload(raw,1);assert.equal(uploaded,payload);assert.ok(wire<=G.MAX_CLOUD);
 const result={fixture:year,season:d.season,portableBytes:Buffer.byteLength(raw),cloudBytes:Buffer.byteLength(payload),multipartBytes:wire,sha256:createHash('sha256').update(raw).digest('hex'),ms:Math.round(performance.now()-start)};
 results.push(result);console.log(JSON.stringify(result));
}
writeFileSync(process.argv[2],JSON.stringify({status:'PASS',limits:'Historical fixtures and mock transport; not actual Google upload, physical device or new season simulation.',results},null,2)+'\n');
