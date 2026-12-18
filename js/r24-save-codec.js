/* R24.7B: lossless local storage envelope, independent of the career format.
 * Byte LZ: token 0..127 = 1..128 literal bytes; token 128..255 = 4..131
 * copied bytes followed by a little-endian 16-bit backward distance.
 * No dependency, no asynchronous API or gameplay state. Bounds precede allocation.
 */
(function(root,factory){const node=typeof module!=='undefined'&&module.exports;const api=factory(node?require('./vendor/pako-1.0.11.min.js'):root.pako);if(node)module.exports=api;else root.MFWLocalCodec=api;})(globalThis,function(Deflate){
'use strict';
const FORMAT='mfw-local-lz1', DEFLATE_FORMAT='mfw-local-deflate1', MAX_BYTES=16*1024*1024, MAX_DEFLATE_BYTES=32*1024*1024;
// Current production save formats share the already-supported portable limit.
// Legacy codecs and save formats keep their previous 16 MiB boundary.
const largeFormats=['mf-r25.10.41-gscm-capital1','mf-r25.10.42-gscm-eco1','mf-r25.10.43-trx04','mf-r25.10.44-nationalblock1','mf-r25.10.45-nationalinterleave2','mf-r25.10.46-continentalinterleave1','mf-r25.10.47-continentalai1','mf-r25.10.48-followon1','mf-r25.10.49-fans1','mf-r25.10.50-commercial2','mf-r25.10.51-stadium1','mf-r25.10.52-pricing1','mf-r25.10.53-training1','mf-r25.10.54-medical1','mf-r25.10.55-academy1','mf-r25.10.56-bids1','mf-r25.10.57-global1','mf-r25.10.58-delegated1','mf-r25.10.59-vacancies1','mf-r25.10.60-listing1'];
const deflateFormats=['mf-r25.10.33','mf-r25.10.37-staff1','mf-r25.10.38-campus1','mf-r25.10.39-rule3','mf-r25.10.40-commercial1',...largeFormats];
const hasFormat=(raw,formats)=>typeof raw==='string'&&formats.some(format=>raw.startsWith('{"format":"'+format+'",'));
const limitFor=raw=>hasFormat(raw,largeFormats)?MAX_DEFLATE_BYTES:MAX_BYTES;
const prefix='{"format":"'+FORMAT+'",';
const isCompact=raw=>typeof raw==='string'&&(raw.startsWith(prefix)||raw.startsWith('{"format":"'+DEFLATE_FORMAT+'",'));
const fail=()=>{throw Error('save');};
function checksum(bytes){let h=2166136261;for(let i=0;i<bytes.length;i++)h=Math.imul(h^bytes[i],16777619);return (h>>>0).toString(16).padStart(8,'0');}
// Use native byte/base64 conversion where available; keep legacy browsers lossless.
function base64(bytes){if(typeof bytes.toBase64==='function')return bytes.toBase64();let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);}
function from64(text,length){
  if(typeof text!=='string'||text.length%4||text.length>Math.ceil((length+Math.ceil(length/128))/3)*4)fail();
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(text))fail();
  // The lexical and length checks above apply to both decoders. Native loose
  // mode has the same padding behavior as atob (including unused pad bits).
  if(typeof Uint8Array.fromBase64==='function'){try{return Uint8Array.fromBase64(text);}catch(e){fail();}}
  let binary;try{binary=atob(text);}catch(e){fail();}
  const out=new Uint8Array(binary.length);for(let i=0;i<out.length;i++)out[i]=binary.charCodeAt(i);return out;
}
function compress(raw){
  // New career editions only: portable JSON and its checksum are unchanged.
  // Legacy saves retain their exact prior encoder and both envelopes decode.
  if(hasFormat(raw,deflateFormats))return compressDeflate(raw);
  return compressLegacy(raw);
}
function compressDeflate(raw){
  const limit=limitFor(raw);
  if(typeof raw!=='string'||raw.length>limit)throw Error('storageLimit');
  const bytes=new TextEncoder().encode(raw),n=bytes.length;if(!n||n>limit)throw Error('storageLimit');
  if(!Deflate?.deflate)throw Error('storageCodec');
  const compressed=Deflate.deflate(bytes,{level:3});
  // The old decoder is available if an incompressible payload exceeds the bound.
  if(compressed.length>n+Math.ceil(n/128)){if(n<=MAX_BYTES)return compressLegacy(raw);throw Error('storageLimit');}
  return JSON.stringify({format:DEFLATE_FORMAT,length:n,checksum:checksum(bytes),data:base64(compressed)});
}
function compressLegacy(raw){
  if(typeof raw!=='string'||raw.length>MAX_BYTES)throw Error('storageLimit');
  const bytes=new TextEncoder().encode(raw),n=bytes.length;if(!n||n>MAX_BYTES)throw Error('storageLimit');
  // Worst case: one literal token per 128 bytes. Short literal blocks caused by matches
  // can cost at most one byte per match, compensated by the >=4 byte match in 3 bytes.
  const output=new Uint8Array(n+Math.ceil(n/128)),last=new Int32Array(65536);last.fill(-1);
  let w=0,i=0,start=0;
  const hash=j=>Math.imul((bytes[j]|bytes[j+1]<<8|bytes[j+2]<<16|bytes[j+3]<<24),0x9e3779b1)>>>16;
  function literals(end){while(start<end){const size=Math.min(128,end-start);output[w++]=size-1;output.set(bytes.subarray(start,start+size),w);w+=size;start+=size;}}
  while(i+3<n){
    const h=hash(i),p=last[h];last[h]=i;let len=0;
    if(p>=0&&i-p<=65535&&bytes[p]===bytes[i]&&bytes[p+1]===bytes[i+1]&&bytes[p+2]===bytes[i+2]&&bytes[p+3]===bytes[i+3]){
      len=4;while(len<131&&i+len<n&&bytes[p+len]===bytes[i+len])len++;
    }
    if(!len){i++;continue;}
    literals(i);const d=i-p;output[w++]=128+len-4;output[w++]=d&255;output[w++]=d>>>8;
    const end=i+len;for(let j=i+1;j<end&&j+3<n;j++)last[hash(j)]=j;i=end;start=end;
  }
  literals(n);if(w>output.length)throw Error('storageCodec');
  return JSON.stringify({format:FORMAT,length:n,checksum:checksum(bytes),data:base64(output.subarray(0,w))});
}
function expandInfo(raw){
  if(!isCompact(raw)||raw.length>Math.ceil((MAX_DEFLATE_BYTES+Math.ceil(MAX_DEFLATE_BYTES/128))/3)*4+256)fail();
  let e;try{e=JSON.parse(raw);}catch(err){fail();}
  if(!e||![FORMAT,DEFLATE_FORMAT].includes(e.format)||!Number.isSafeInteger(e.length)||e.length<1||e.length>(e.format===DEFLATE_FORMAT?MAX_DEFLATE_BYTES:MAX_BYTES)||typeof e.checksum!=='string'||!/^([0-9a-f]{8})$/.test(e.checksum))fail();
  const src=from64(e.data,e.length),out=new Uint8Array(e.length);if(e.format===DEFLATE_FORMAT){const info=expandDeflate(e,src,out);if(info.bytes>limitFor(info.text))fail();return info;}let i=0,w=0;
  while(i<src.length){const token=src[i++];if(token<128){const n=token+1;if(i+n>src.length||w+n>out.length)fail();out.set(src.subarray(i,i+n),w);w+=n;i+=n;}else{
    const n=token-128+4;if(i+2>src.length||w+n>out.length)fail();const d=src[i]|src[i+1]<<8;i+=2;if(!d||d>w)fail();// Long non-overlapping copies can use a native bulk operation. For
    // overlapping LZ references expand the pattern progressively; a single
    // copyWithin would incorrectly read unwritten bytes.
    if(n>=32&&d>=n){out.copyWithin(w,w-d,w-d+n);w+=n;}else if(n>=32&&d===1){out.fill(out[w-1],w,w+n);w+=n;}else{const end=w+n;while(w<end){out[w]=out[w-d];w++;}}
  }}
  if(w!==out.length||checksum(out)!==e.checksum)fail();
  try{return {text:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(out),bytes:out.length};}catch(err){fail();}
}
// Inflate incrementally into the declared bounded output. Reject trailing,
// incomplete and corrupt streams, including oversized expansion attempts.
function expandDeflate(e,src,out){let w=0;try{if(!Deflate?.Inflate)fail();const inf=new Deflate.Inflate({windowBits:15,chunkSize:32768});inf.onData=chunk=>{if(w+chunk.length>out.length)fail();out.set(chunk,w);w+=chunk.length;};if(!inf.push(src,false)||!inf.ended||inf.err!==0||inf.strm.avail_in!==0||w!==out.length||checksum(out)!==e.checksum)fail();return {text:new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(out),bytes:w};}catch(err){fail();}}
function expand(raw){return expandInfo(raw).text;}

return Object.freeze({FORMAT,DEFLATE_FORMAT,MAX_BYTES,MAX_DEFLATE_BYTES,limitFor,isCompact,compress,expand,expandInfo});
});
