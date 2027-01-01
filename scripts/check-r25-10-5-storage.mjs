// Simulated quota, not real browser localStorage capacity. Uses actual long-career fixture.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
const raw=readFileSync(process.argv[2],'utf8'),state=C.unpack(raw),compact=Z.compress(raw),limit=5*1024*1024;
const values=new Map(),adapter={getItem:k=>values.get(k)??null,setItem:(k,v)=>{const copy=new Map(values);copy.set(k,v);if([...copy].reduce((n,[k,v])=>n+k.length+v.length,0)>limit)throw new DOMException('QA quota','QuotaExceededError');values.set(k,v);},removeItem:k=>values.delete(k)};
const slots=[1,2,3].map(id=>S.forSlot(adapter,id));let checks=0;const ok=name=>{checks++;console.log('PASS '+name)};
assert.equal(S.portable(compact),raw);assert.equal(C.pack(S.decode(compact)),raw);assert.equal(C.pack(state),raw);ok('Standard and compact long-career bytes round-trip exactly');
slots[0].restore(raw);assert.equal(slots[0].raw(),raw);assert.equal(S.usage(adapter).storedBytes,Buffer.byteLength(raw));ok('Restore standard in empty slot and measure bytes');
slots[0].reencode(raw,true);assert.equal(slots[0].raw(),compact);assert.equal(S.portable(slots[0].raw()),raw);ok('Compact re-encoding preserves exact export');
const small=C.pack(C.create({country:'AND',seed:42,manager:'QA',name:'Second club',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true}));slots[1].restore(small);const snapshot=()=>JSON.stringify([...values]);const before=snapshot();assert.throws(()=>slots[2].restore(compact),e=>e.name==='QuotaExceededError');assert.equal(snapshot(),before);assert.equal(slots[2].raw(),null);ok('Second long compact career rejected atomically under simulated limit');
// Fill remaining synthetic budget so decompression to standard cannot fit.
const fill='x'.repeat(Math.max(0,limit-[...values].reduce((n,[k,v])=>n+k.length+v.length,0)-100));adapter.setItem('qa-fill',fill);const full=snapshot();assert.throws(()=>slots[0].reencode(compact,false),e=>e.name==='QuotaExceededError');assert.equal(snapshot(),full);ok('Failed representation change preserves all confirmed slot bytes');
const current=L.forSlot(adapter,1,{autoAdvanced:true});const active=current.read();assert.equal(active.raw,compact);assert.throws(()=>current.apply('wrong',{type:'bye'}),/conflict/);assert.equal(snapshot(),full);ok('Stale command cannot alter any confirmed slot');
adapter.removeItem('qa-fill');const restored=slots[0].read();assert.equal(C.pack(restored.state),raw);assert.equal(slots[1].raw(),small);assert.equal(slots[2].raw(),null);ok('All slot exports remain intact after quota and conflict errors');
console.log(JSON.stringify({status:'PASS',checks,completedSeasons:C.seasonNumber(state)-1,portableBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),portableUnits:raw.length,compactUnits:compact.length,simulatedQuotaCodeUnits:limit,limits:'Synthetic adapter; real browser quota not measured.'}));
