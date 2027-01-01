// Archived real S10/S25/S50 (.33) + current codec and slot APIs. Memory adapter, not native quota.
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import S from '../js/r23-slots.js';
import L from '../js/r24-local-session.js';
const out=process.argv[2]||'/tmp/mfw-rule3-archive';mkdirSync(out,{recursive:true});
const values=new Map(),adapter={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
const report={status:'RUNNING',fixtures:[],limits:'Archived actual careers; in-memory slot adapter; physical quota and installed PWA not tested.'};
const persist=()=>writeFileSync(join(out,'archive.json'),JSON.stringify(report,null,2)+'\n');persist();
try{
 for(const [i,y] of [10,25,50].entries()){
  const raw=readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-'+y+'.json',import.meta.url),'utf8').trim();
  const t=performance.now(),s=C.unpack(raw);assert.equal(C.seasonNumber(s)-1,y);assert.equal(C.pack(s),raw);const restoreMs=Math.round(performance.now()-t);
  const slot=L.forCurrentSlot(adapter,i+1),start=performance.now(),r=slot.restore(raw,true);
  assert.equal(S.portable(r.raw),raw);assert.equal(C.pack(slot.read().state),raw);
  assert.equal(JSON.parse(r.raw).format,Z.DEFLATE_FORMAT);
  report.fixtures.push({year:y,portableBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(r.raw),restoreMs,slotMs:Math.round(performance.now()-start),byteExact:true});persist();
 }
 const snapshot=JSON.stringify([...values]);assert.equal(S.list(adapter).filter(x=>x.status==='occupied').length,3);
 assert.throws(()=>L.forCurrentSlot(adapter,1).apply('stale',{type:'bye'}),/conflict/);assert.equal(JSON.stringify([...values]),snapshot);
 const broken=JSON.parse(values.get(S.key(3)));broken.checksum='deadbeef';const blank=new Map(),empty={getItem:k=>blank.get(k)??null,setItem:(k,v)=>blank.set(k,v),removeItem:k=>blank.delete(k)};
 assert.throws(()=>S.forSlot(empty,1).restore(JSON.stringify(broken)));assert.equal(blank.size,0);
 report.usage=S.usage(adapter);report.status='PASS';persist();console.log(JSON.stringify(report));
}catch(e){report.status='FAIL';report.error=String(e);persist();throw e;}
