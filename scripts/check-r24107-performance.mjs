// Scoped A/B benchmark: same natural checkpoints, same process, alternating order.
// This is an optional performance probe, not a release gate or an historical suite.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
const [baseDir,candidateDir,shortPath,longPath,output]=process.argv.slice(2);
assert.ok(output,'Usage: node --expose-gc scripts/check-r24107-performance.mjs BASE CANDIDATE SHORT_SAVE LONG_SAVE REPORT');
function load(dir){const r=createRequire(resolve(dir,'package.json'));return {C:r('./js/r23-career.js'),K:r('./js/r24-core.js'),T:r('./js/r24-market.js'),Z:r('./js/r24-save-codec.js'),S:r('./js/r24-local-session.js')};}
const base=load(baseDir),next=load(candidateDir);
const result={node:process.version,scope:'Natural checkpoints from current Basic; median of 7 alternating samples, warm-up, explicit GC outside measured interval when available; in-memory storage, not browser/device performance',fixtures:{}};
function timedPair(a,b,n){for(let i=0;i<8;i++){a();b();}const samples=[[],[]];for(let i=0;i<7;i++){for(const k of i%2?[1,0]:[0,1]){global.gc?.();const fn=k?b:a,t=performance.now();for(let j=0;j<n;j++)fn();samples[k].push((performance.now()-t)/n);}}const med=v=>v.slice().sort((x,y)=>x-y)[3],old=med(samples[0]),current=med(samples[1]);return {baseMs:old,candidateMs:current,reductionPct:100*(1-current/old),samplesBase:samples[0],samplesCandidate:samples[1],iterationsPerSample:n};}
function ops(api,text){const {C,K,T,Z,S}=api,s=C.unpack(text),compact=Z.compress(text),authority=K.legacyAuthority('local:slot:1').context(K.FOUNDER),query=()=>K.query(s,{worldId:'local:slot:1',view:'club'},authority);const mem=new Map(),adapter={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};const apply=()=>{mem.set(C.KEY,compact);return S.forSlot(adapter,1).apply(compact,{type:'recommend'});};
 const registrations=s.world.history.flatMap(h=>h.entrants.flatMap(t=>t.country===s.country?(t.squadIds||[]).map(id=>[t.id,id,h.season]):[]));
 const history=()=>{const lookup=T.registrationLookup?T.registrationLookup(s):(...args)=>T.registeredFor(s,...args);return registrations.map(args=>lookup(...args));};
 return {s,compact,registrations,validate:()=>C.validate(s),pack:()=>C.pack(s),unpack:()=>C.unpack(text),clubQuery:query,compress:()=>Z.compress(text),expand:()=>Z.expand(compact),compactCommand:apply,history};}
for(const [name,path] of [['oneSeason',shortPath],['fiveSeasons',longPath]]){const text=readFileSync(path,'utf8'),a=ops(base,text),b=ops(next,text);assert.equal(a.pack(),text);assert.equal(b.pack(),text);assert.equal(a.compact,b.compact);assert.equal(a.expand(),text);assert.equal(b.expand(),text);assert.deepEqual(a.clubQuery(),b.clubQuery());assert.deepEqual(a.history(),b.history());assert.ok(b.history().every(Boolean));assert.deepEqual(a.compactCommand(),b.compactCommand());const report={seasons:a.s.journey.season-1,bytes:Buffer.byteLength(text),compactBytes:Buffer.byteLength(a.compact),registrationLookups:a.registrations.length,parity:'PASS'};for(const [op,n] of [['history',30],['validate',12],['clubQuery',10],['pack',10],['unpack',10],['compress',8],['expand',12],['compactCommand',5]]){report[op]=timedPair(a[op],b[op],n);console.log(name,op,report[op].baseMs.toFixed(2),report[op].candidateMs.toFixed(2));}result.fixtures[name]=report;writeFileSync(output,JSON.stringify(result,null,2)+'\n');}
