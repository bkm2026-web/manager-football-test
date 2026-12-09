// Real synthetic career from check-r247-long.mjs; simulated UTF-16 quota, not browser quota.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {performance} from 'node:perf_hooks';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import C from '../js/r23-career.js';
import S from '../js/r23-slots.js';
import L from '../js/r24-local-session.js';
import Z from '../js/r24-save-codec.js';
const [source,baseDir,out]=process.argv.slice(2),previous=createRequire(resolve(baseDir,'package.json'))('./js/r23-career.js');
const raw=readFileSync(source,'utf8'),s=C.unpack(raw),sha=createHash('sha256').update(raw).digest('hex');assert.equal(C.pack(s),raw);assert.equal(previous.pack(previous.unpack(raw)),raw);
const report={scope:'Natural R24.7A 25-season synthetic career reused; no actual browser quota or physical device test',country:s.country,seed:s.seed,season:C.seasonNumber(s),rev:s.rev,sourceSha256:sha,checks:[],measurements:{},limits:['5 MiB UTF-16 budget is a test adapter, not actual browser policy','No cloud, no IndexedDB, no physical device or PWA installation']};
function record(name){report.checks.push(name);console.log('PASS',name);}
const time=fn=>{const t=performance.now(),value=fn();return {value,ms:Number((performance.now()-t).toFixed(2))};};
const c=time(()=>Z.compress(raw)),d=time(()=>Z.expand(c.value));assert.equal(d.value,raw);record('Lossless byte-exact compact encoding of 25-season checkpoint');
const compact=c.value,utf8=Buffer.byteLength(raw),compactBytes=Buffer.byteLength(compact);report.measurements={portableUtf8: utf8,compactUtf8:compactBytes,portableUtf16:raw.length*2,compactUtf16:compact.length*2,percentSaved:Number((100*(1-compactBytes/utf8)).toFixed(2)),compressMs:c.ms,expandMs:d.ms,threePortableUtf16:raw.length*6,threeCompactUtf16:compact.length*6};
const quota=5*1024*1024, map=new Map([['qa.legacy','opaque synthetic record']]);const used=()=>[...map].reduce((n,[k,v])=>n+2*(k.length+v.length),0);
const adapter={getItem:k=>map.get(k)??null,setItem(k,v){const n=used()-(map.has(k)?2*(k.length+map.get(k).length):0)+2*(k.length+v.length);if(n>quota){const e=Error('quota');e.name='QuotaExceededError';throw e;}map.set(k,v);},removeItem:k=>map.delete(k)};
const a=L.forSlot(adapter,1),b=L.forSlot(adapter,2),e=L.forSlot(adapter,3);let r=a.restore(raw);assert.throws(()=>b.restore(raw),/quota/);assert.equal(a.raw(),raw);assert.equal(b.raw(),null);record('Second standard copy exceeds modeled 5 MiB quota; confirmed first copy intact');
r=a.reencode(r.raw,true);assert.equal(r.raw,compact);const q=b.restore(raw,true),v=e.restore(raw,true);assert.equal(q.raw,compact);assert.equal(v.raw,compact);assert.ok(used()<quota);report.measurements.quotaBytes=quota;report.measurements.threeCompactWithKeysUtf16=used();record('Three compact copies fit modeled quota with independent keys');
for(const slot of [a,b,e]){const now=slot.read();assert.equal(S.portable(now.raw),raw);assert.equal(previous.pack(previous.unpack(S.portable(now.raw))),raw);assert.equal(now.state.rev,s.rev);}record('All three slots reopen, portable export readable by exact previous engine');
assert.throws(()=>a.reencode(r.raw,false),/quota/);assert.equal(a.raw(),compact);assert.equal(b.raw(),compact);assert.equal(e.raw(),compact);record('Failed rollback to larger standard representation preserves all slots');
const step={type:'recommend'},expected=C.pack(C.command(s,step));const commit=time(()=>a.apply(r.raw,step));r=commit.value;assert.equal(S.portable(r.raw),expected);assert.equal(b.raw(),compact);assert.equal(e.raw(),compact);assert.equal(map.get('qa.legacy'),'opaque synthetic record');assert.equal(previous.pack(previous.unpack(S.portable(r.raw))),expected);report.measurements.compactCommandMs=commit.ms;report.measurements.usedAfterCommand=used();record('Real command on compact slot after 25 seasons retains state parity and isolates other slots');
e.remove(compact);const reverted=a.reencode(r.raw,false);assert.equal(reverted.raw,expected);assert.equal(b.raw(),compact);record('After freeing a slot, explicit rollback writes the same portable bytes');
writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report.measurements));
