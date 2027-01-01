// Node codec check only; no real browser quota or device-performance claim.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import C from '../js/r23-career.js';
import Z from '../js/r24-save-codec.js';
import S from '../js/r23-slots.js';
const [file,out]=process.argv.slice(2),raw=readFileSync(file,'utf8'),t=performance.now(),compact=Z.compress(raw),enc=performance.now()-t,t2=performance.now(),decoded=Z.expand(compact),dec=performance.now()-t2;
assert.equal(decoded,raw);assert.equal(C.pack(S.decode(compact)),raw);const s=C.unpack(raw);assert.equal(s.balanceVersion,1);const r={scope:'Calibrated natural AND 2026 after 25 seasons, Node codec only; no real quota',format:JSON.parse(raw).format,sha256:createHash('sha256').update(raw).digest('hex'),season:C.seasonNumber(s),revision:s.rev,rawBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),rawUtf16Bytes:raw.length*2,compactUtf16Bytes:compact.length*2,compressionMs:enc,decompressionMs:dec,exact:true};writeFileSync(out,JSON.stringify(r,null,2)+'\n');console.log(r);
