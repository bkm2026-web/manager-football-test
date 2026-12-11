// Interleaved same-input tests, deterministic bytes and output equality; times are local, not device promises.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import vm from 'node:vm';
const require=createRequire(import.meta.url),[baseline,candidate='.',fixture=join(candidate,'docs/r25-10-5-qa/fixtures/and-50-input.json')]=process.argv.slice(2);
const raw=readFileSync(fixture,'utf8');
function load(path){const r=resolve(path),C=require(join(r,'js/r23-career.js')),S=require(join(r,'js/r23-slots.js')),Z=require(join(r,'js/r24-save-codec.js')),L=require(join(r,'js/r24-local-session.js'));const context=vm.createContext({MFI18n:{getLanguage:()=> 'en'},Intl});vm.runInContext(readFileSync(join(r,'js/mf-money.js'),'utf8'),context);return {C,S,Z,L,money:context.MFMoney,state:C.unpack(raw),compact:Z.compress(raw)};}
const a=load(baseline),b=load(candidate);assert.equal(a.compact,b.compact);assert.equal(a.C.pack(a.state),b.C.pack(b.state));
const apply=(v,compressed)=>{let stored=compressed?v.compact:raw;const s=v.L.forSlot({getItem:()=>stored,setItem:(k,x)=>{stored=x;},removeItem:()=>{stored=null;}},1);const q=s.apply(stored,{type:v.C.fixture(v.state)?'kickoff':'bye'});return {raw:q.raw,facts:q.facts};};
const display=v=>Array.from({length:300},(_,i)=>v.money.display(100+i*7213,`${100+i*7213} EUR`,['EUR','GBP','USD','BRL','JPY','RON'][i%6])).join('|');
const tests=[['full validation',v=>{v.C.validate(v.state);return true;},8],['compact decode',v=>v.Z.expand(v.compact),5],['compact encode',v=>v.Z.compress(raw),2],['compact command',v=>apply(v,true),2],['standard command',v=>apply(v,false),2],['300 currency labels',display,10]];
console.log(JSON.stringify({country:a.state.country,season:a.C.seasonNumber(a.state),rawBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(a.compact),node:process.version,nativeBase64:typeof Uint8Array.prototype.toBase64==='function'}));
for(const [name,fn,n] of tests){assert.deepEqual(fn(a),fn(b));for(let i=0;i<2;i++){fn(a);fn(b);}const samples=[[],[]],vs=[a,b];for(let j=0;j<7;j++)for(const k of j%2?[1,0]:[0,1]){const t=performance.now();for(let i=0;i<n;i++)fn(vs[k]);samples[k].push((performance.now()-t)/n);}const med=v=>v.slice().sort((x,y)=>x-y)[3];console.log(JSON.stringify({benchmark:name,iterations:n,batches:7,oldMedianMs:med(samples[0]),newMedianMs:med(samples[1]),samples,identical:true}));}
// Check actual historical decoder and encoder against candidate on edge lengths,
// overlapping references, international names and mixed deterministic strings.
let seed=2026;for(let i=0;i<120;i++){const n=[1,4,32,127,128,131,65535,65536][i%8];let text='';for(let j=0;j<n;j++){seed=Math.imul(seed,1664525)+1013904223|0;text+=i%3===0?'x':i%3===1?'AB'[j%2]:String.fromCharCode(32+(seed>>>0)%95);}if(i%7===0)text+=' Știința ⚽ 日本語';const x=a.Z.compress(text),y=b.Z.compress(text);assert.equal(y,x);assert.equal(b.Z.expand(x),text);assert.equal(a.Z.expand(y),text);}
// Compare rejection of invalid historical foreign tables with the exact base.
const mutations=[s=>{const r=s.competitionBasic.seasons[0].foreign.ENG;r[1][0]=r[0][0];},s=>{s.competitionBasic.seasons[0].foreign.ENG[0][3]++;},s=>{s.competitionBasic.seasons[0].foreign.ENG[0][1]=1000;},s=>{const r=s.worldAdvanced.seasons[0].lower.ENG[0];r[0][0]=s.competitionBasic.seasons[0].foreign.ENG[0][0];},s=>{s.worldAdvanced.seasons[0].lower.ENG[0].pop();},s=>{const r=s.competitionBasic.seasons.at(-1).foreign.ENG;r[0][0]='unknown';},s=>{const r=s.competitionBasic.seasons.at(-1).foreign.ENG;[r[0],r[r.length-1]]=[r[r.length-1],r[0]];},s=>{s.worldAdvanced.seasons.at(-1).lower.ENG[0][0][2]=-1;}];
for(const alter of mutations){const x=JSON.parse(JSON.stringify(a.state));alter(x);assert.throws(()=>a.C.validate(x));assert.throws(()=>b.C.validate(x));}
console.log(JSON.stringify({status:'PASS',checks:tests.length,codecCases:120,rejectedTampering:mutations.length}));
