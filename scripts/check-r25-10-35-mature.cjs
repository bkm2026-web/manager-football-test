/* CPU measurements on exact S10/S25/S50 fixtures. Not phone benchmarks.
 * Usage: node --expose-gc scripts/check-r25-10-35-mature.cjs REPORT
 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks'),{createHash}=require('node:crypto');
const C=require('../js/r23-career.js'),Z=require('../js/r24-save-codec.js'),S=require('../js/r23-slots.js');
const out=process.argv[2];if(!out)throw Error('REPORT required');const root=path.resolve(__dirname,'..'),r={status:'RUNNING',runtime:process.version,iterations:5,limits:'Node CPU timings in this container; no native IndexedDB IO, phone FPS or battery claims.',fixtures:[]};
const sha=x=>createHash('sha256').update(x).digest('hex');
function measure(fn,check){const values=[];for(let i=0;i<r.iterations;i++){global.gc?.();const t=performance.now(),value=fn();values.push(performance.now()-t);check(value);}values.sort((a,b)=>a-b);return {medianMs:+values[2].toFixed(2),minMs:+values[0].toFixed(2),maxMs:+values[4].toFixed(2),samplesMs:values.map(x=>+x.toFixed(2))};}
for(const year of [10,25,50]){
 const raw=fs.readFileSync(path.join(root,`docs/r25-10-33-qa/fixtures/season-${year}.json`),'utf8'),compact=Z.compress(raw),s=C.unpack(raw);assert.equal(C.seasonNumber(s),year+1);assert.equal(Z.expand(compact),raw);assert.equal(s.phase,'ready');assert.equal(C.fixture(s),null);
 const expected=C.pack(C.commandCurrent(s,{type:'bye'})),expectedHash=sha(expected);const adapter={getItem:k=>k===S.key(1)?compact:null},project=x=>({rev:x.rev,season:C.seasonNumber(x)}),timeline=C.competitionTimeline(s,year);
 const row={completedSeasons:year,sha256:sha(raw),portableBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(compact),nextCommand:'bye',nextSha256:expectedHash,timelineRows:timeline.length,measurements:{
  unpack:measure(()=>C.unpack(raw),x=>assert.equal(C.seasonNumber(x),year+1)),
  compactDecode:measure(()=>S.decode(compact),x=>assert.equal(C.seasonNumber(x),year+1)),
  coldSummary:measure(()=>S.summaryList({getItem:adapter.getItem},'ro',project),x=>assert.equal(x[0].summary.season,year+1)),
  timeline:measure(()=>C.competitionTimeline(s,year),x=>assert.deepEqual(x,timeline)),
  commandAndPack:measure(()=>C.pack(C.commandCurrent(s,{type:'bye'})),x=>assert.equal(sha(x),expectedHash)),
  compressNext:measure(()=>Z.compress(expected),x=>assert.equal(Z.expand(x),expected))
 }};r.fixtures.push(row);console.log(JSON.stringify({year,...Object.fromEntries(Object.entries(row.measurements).map(([k,v])=>[k,v.medianMs]))}));
}
assert.equal(r.fixtures.length,3);r.status='PASS';fs.writeFileSync(out,JSON.stringify(r,null,2)+'\n');
