// Interleaved same-state benchmark; no elapsed-time assertions or device claim.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
const require=createRequire(import.meta.url),[baseline,candidate='.',fixture]=process.argv.slice(2),raw=readFileSync(fixture,'utf8');
const load=root=>{const r=resolve(root),C=require(join(r,'js/r23-career.js')),S=require(join(r,'js/r23-slots.js')),L=require(join(r,'js/r24-local-session.js')),Z=require(join(r,'js/r24-save-codec.js')),K=require(join(r,'js/r24-core.js')),s=C.unpack(raw),compact=Z.compress(raw),worldId='local:slot:1',context=K.legacyAuthority(worldId).context(K.FOUNDER);return {C,S,L,Z,K,s,compact,worldId,context};};
const a=load(baseline),b=load(candidate);assert.equal(a.compact,b.compact);assert.equal(a.C.pack(a.s),b.C.pack(b.s));
const nav=v=>v.C.worldNavigation?v.C.worldNavigation(v.s):(({qualified,next,region})=>({qualified,next,region}))(v.C.worldView(v.s));
const action={type:a.C.fixture(a.s)?'start':'bye'},query=(v,name,params={})=>v.K.query(v.s,{worldId:v.worldId,view:name,...params},v.context);
const apply=(v,compact)=>{const expected=compact?v.compact:raw;let stored=expected;const session=v.L.forSlot({getItem:()=>stored,setItem:(k,x)=>{stored=x;},removeItem:()=>{stored=null;}},1);const result=session.apply(expected,action);return {raw:result.raw,facts:result.facts};};
const tests=[['validate',v=>{v.C.validate(v.s);return true;},10],['world navigation',nav,120],['world summary',v=>v.C.worldAdvanced(v.s),10],['league read model',v=>query(v,'league',{country:'ENG',season:v.C.seasonNumber(v.s),tier:1}),8],['standard full command',v=>apply(v,false),3],['compact full command',v=>apply(v,true),3],['compact size information',v=>v.S.info(v.compact),8]];
console.log(JSON.stringify({country:a.s.country,season:a.C.seasonNumber(a.s),rawBytes:Buffer.byteLength(raw),compactBytes:Buffer.byteLength(a.compact),node:process.version}));
for(const [name,fn,n] of tests){assert.deepEqual(fn(a),fn(b));for(let i=0;i<3;i++){fn(a);fn(b);}const samples=[[],[]],vs=[a,b];for(let j=0;j<7;j++)for(const k of j%2?[1,0]:[0,1]){const t=performance.now();for(let i=0;i<n;i++)fn(vs[k]);samples[k].push((performance.now()-t)/n);}const med=v=>v.slice().sort((x,y)=>x-y)[3];console.log(JSON.stringify({benchmark:name,iterations:n,batches:7,oldMedianMs:med(samples[0]),newMedianMs:med(samples[1]),samples,identical:true}));}
console.log(JSON.stringify({status:'PASS',checks:tests.length}));
