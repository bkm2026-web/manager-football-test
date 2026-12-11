// Actual current slot/session/codec implementation, deliberately synthetic 5 Mi code-unit quota.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import Z from '../js/r24-save-codec.js';
import L from '../js/r24-local-session.js';
import {performance} from 'node:perf_hooks';
const dir=process.argv[2]||'docs/r25-10-27-qa',load=k=>readFileSync(`${dir}/${k}/final.json`,'utf8'),raws=['mature50','mature20','rou'].map(load),limit=5*1024*1024;
const values=new Map(),used=(map=values)=>[...map].reduce((n,[k,v])=>n+k.length+v.length,0),adapter={getItem:k=>values.get(k)??null,setItem:(k,v)=>{const copy=new Map(values);copy.set(k,v);if(used(copy)>limit)throw new DOMException('QA quota','QuotaExceededError');values.set(k,v);},removeItem:k=>values.delete(k)};
const slots=[1,2,3].map(id=>L.forCurrentSlot(adapter,id)),other=L.forCurrentSlot(adapter,3),checks=[],timings=[];
const snapshot=()=>JSON.stringify([...values]),ok=name=>{checks.push(name);console.log('PASS '+name)};
for(let i=0;i<3;i++){const t=performance.now();const r=slots[i].restore(raws[i],true);assert.equal(S.portable(r.raw),raws[i]);assert.equal(C.pack(slots[i].read().state),raws[i]);timings.push({slot:i+1,restoreVerifyMs:performance.now()-t,standardBytes:Buffer.byteLength(raws[i]),compactBytes:Buffer.byteLength(r.raw),completed:C.seasonNumber(r.state)-1});}ok('Three distinct mature and new current careers coexist in compact representation');
const original=slots.map(x=>x.raw());assert.equal(S.usage(adapter).codeUnits,original.reduce((n,r)=>n+r.length,0));const before=snapshot();assert.throws(()=>slots[0].reencode(original[0],false),e=>e.name==='QuotaExceededError');assert.equal(snapshot(),before);ok('Failed expansion cannot alter any of three slots');
assert.throws(()=>slots[0].restore(raws[2]),/conflict/);assert.equal(snapshot(),before);ok('Occupied destination refuses restore');
let a=slots[2].read();let op=C.fixture(a.state)?{type:'kickoff',mode:'live'}:{type:'bye'};const want=C.commandCurrent(a.state,op),t=performance.now(),commit=slots[2].apply(a.raw,op);assert.equal(C.pack(commit.state),C.pack(want));assert.equal(S.portable(commit.raw),C.pack(want));assert.ok(commit.state.rev>a.state.rev);ok('Authoritative current command persists in compact slot');const elapsed=performance.now()-t;const confirmed=snapshot();assert.throws(()=>other.apply(a.raw,op),/conflict/);assert.equal(snapshot(),confirmed);ok('Second session using stale snapshot cannot overwrite confirmed commit');assert.equal(slots[0].raw(),original[0]);assert.equal(slots[1].raw(),original[1]);ok('Other slots remain byte-identical after command and conflict');
// Free a disposable QA slot, then attempt importing damaged bytes and a valid portable backup.
slots[1].remove(original[1]);const empty=snapshot();assert.throws(()=>slots[1].restore('{bad json'),/save/);assert.equal(snapshot(),empty);slots[1].restore(raws[1],true);assert.equal(slots[1].raw(),original[1]);ok('Damaged import rejected; portable backup restores exact bytes');
const free=limit-used()-32;assert.ok(free>0);adapter.setItem('qa-fill','x'.repeat(Math.max(0,free-'qa-fill'.length)));const saturated=snapshot();assert.throws(()=>slots[1].reencode(original[1],false),e=>e.name==='QuotaExceededError');assert.equal(snapshot(),saturated);ok('Near-quota failed write leaves every confirmed slot intact');adapter.removeItem('qa-fill');
for(const slot of slots)assert.equal(C.pack(slot.read().state),S.portable(slot.raw()));ok('All confirmed exports validate after adversarial operations');
console.log(JSON.stringify({status:'PASS',checks:checks.length,details:checks,limit,usedCodeUnits:used(),slots:timings,commandMs:elapsed,scope:'Synthetic adapter, sequential stale-writer conflict; no physical quota or cross-tab Web Locks claim'}));
