// AX15: measured long-career read-only projections, no speed promise or writes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import C from '../js/r23-career.js';
const source=readFileSync(new URL('../js/r23-manager-ui.js',import.meta.url),'utf8');
const start=source.indexOf('function ax13LegacyData('),end=source.indexOf('function ax13LegacyModel(',start);
assert.ok(start>=0&&end>start);
const {build,compare}=new Function(source.slice(start,end)+'return {build:ax13LegacyData,compare:ax13Compare};')();
const results=[];
for(const year of [10,25,50]){
 const raw=readFileSync(new URL('../docs/r25-10-33-qa/fixtures/season-'+year+'.json',import.meta.url),'utf8');
 const begin=performance.now(),s=C.unpack(raw),decodeMs=performance.now()-begin;
 const before=C.pack(s),r=C.summary(s),args=[s.journey?.history||[],r,s.phase==='complete',s.world?.history||[],s.world?.current,s.clubId,s.clubBasic?.events||[],s.academy?.promotions||[]];
 const samples=[];let data;
 for(let i=0;i<7;i++){const t=performance.now();data=build(...args);compare(data,r.season);samples.push(performance.now()-t);}
 assert.equal(C.pack(s),before);
 assert.ok(data.seasons.length>0);
 const value={fixture:year,season:r.season,bytes:Buffer.byteLength(raw),decodeMs:Math.round(decodeMs*10)/10,legacyMedianMs:Math.round(samples.slice().sort((a,b)=>a-b)[3]*100)/100,events:data.timeline.length,trophies:data.trophies.length,unchanged:true};
 results.push(value);console.log(JSON.stringify(value));
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({status:'PASS',node:process.version,limits:'Node runner; projection only, not Android or end-to-end rendering.',results},null,2)+'\n');
