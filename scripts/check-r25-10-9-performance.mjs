// Local Node timings; no claim about physical Android or FPS.
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),[previous,current='.']=process.argv.slice(2);if(!previous)throw Error('Usage: node script OLD_ROOT CURRENT_ROOT');
const runtimes=[previous,current].map(root=>({C:require(join(resolve(root),'js/r23-career.js')),Z:require(join(resolve(root),'js/r24-save-codec.js'))}));
const opts={country:'ROU',seed:42,manager:'QA',name:'MFW Bench',color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
for(const r of runtimes){let s=r.C.create(opts);while(!r.C.fixture(s)){s=r.C.command(s,{type:'bye'});s=r.C.command(s,{type:'next'});}r.s=s;r.times=[];r.fullTimes=[];}
for(let i=0;i<9;i++)for(const r of (i%2?runtimes.slice().reverse():runtimes)){let t=performance.now();let f;if(r===runtimes[0]){const h=r.C.command(r.s,{type:'start'});f=r.C.command(h,{type:'finish',plan:h.match[r.C.userSide(h)].plan});}else f=r.C.command(r.s,{type:'kickoff',mode:'full'});let dur=performance.now()-t;assert.equal(f.phase,'report');if(i>1)r.fullTimes.push(dur);t=performance.now();const raw=r.C.pack(f),compact=r.Z.compress(raw);assert.equal(r.Z.expand(compact),raw);if(i>1)r.times.push(performance.now()-t);r.bytes=Buffer.byteLength(raw);r.compact=Buffer.byteLength(compact);}
for(let i=0;i<runtimes.length;i++){const r=runtimes[i],med=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)];console.log(JSON.stringify({version:i?'R25.10.9':'R25.10.8',sample:r.fullTimes.length,fullMedianMs:med(r.fullTimes),packCompressVerifyMedianMs:med(r.times),rawBytes:r.bytes,compactBytes:r.compact,fullSamples:r.fullTimes,packSamples:r.times}));}
