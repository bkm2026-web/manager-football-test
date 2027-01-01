import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createEngineContext} from '../scripts/engine-harness.mjs';
import {checkCodec} from '../scripts/engine-codec.mjs';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=fileURLToPath(new URL('../',import.meta.url));
const source=readFileSync(new URL('../js/engine.js',import.meta.url),'utf8');
const context=()=>{const c=createEngineContext(source);Object.assign(c,{assert,Blob,Response,CompressionStream,DecompressionStream,atob,btoa});return c;};
const run=(c,s)=>vm.runInContext(s,c,{timeout:60000});
test('authored codec source is synchronized with standalone engine',()=>assert.ok(checkCodec(root)));
test('composed extra defaults exactly match original hash over varied IDs, including Unicode',()=>{
 const c=context();run(c,`{
 const original=(p)=>Object.fromEntries(['DEC','CAL','REZ','FOR','VIZ','LID','AGR','CTR','DRI','JOC','SUT','PLS'].map(x=>[x,codecHash177(p.id+x)%19-9]));
 const ids=['','p1','p\\ud800','p\\udc00','p😀','șțâîé','x'.repeat(1000),0,null,undefined,...Array.from({length:20000},(_,i)=>'p'+(1700000000000+i*1234567).toString(36))];
 for(const id of ids)assert.equal(JSON.stringify(codecDefault177({id},'ROU','extra')),JSON.stringify(original({id})));
 }`);
});
test('MF177 masks, key order, modified and absent attributes preserve old behavior',()=>{
 const c=context();run(c,`{
 const oldExtra=p=>Object.fromEntries(['DEC','CAL','REZ','FOR','VIZ','LID','AGR','CTR','DRI','JOC','SUT','PLS'].map(x=>[x,codecHash177(p.id+x)%19-9]));
 const p={id:'p123',pos:'M'};for(const k of CODEC_FIELDS177)p[k]=codecDefault177(p,'CAN',k);
 const a={...p,extra:{...p.extra,DEC:99}}, b={...p,extra:Object.fromEntries(Object.entries(oldExtra(p)).reverse())}, d={...p};delete d.nation;
 const input={country:'Canada',teams:[{id:0,sq:[p]},{id:1,cc:'CAN',sq:[p,a,b,d]}],foreign:[]};
 const before=JSON.stringify(input);const packed=packState177(input,'CAN');assert.equal(packed.data.teams[1].sq[0][0],511);assert.equal(packed.data.teams[1].sq[1][0],510);assert.equal(packed.data.teams[1].sq[2][0],510);assert.equal(packed.data.teams[1].sq[3][0],503);
 assert.equal(JSON.stringify(input),before);const copy=unpackState177(JSON.parse(JSON.stringify(packed)));assert.deepEqual(copy,input);
 }`);
});
test('legacy packed18 remains readable and corrupt MF177 rows rejected',()=>{
 const c=context();run(c,`{
 const a={country:'Canada',packed18:true,teams:[{id:1,cc:'CAN',sq:[{id:'p1',pos:'M',z:1,mor:25}]}],foreign:[]};const u=unpackState177(a);assert.equal(u.packed18,undefined);assert.equal(u.teams[0].sq[0].mor,25);assert.equal(u.teams[0].sq[0].nation,'CAN');
 const wrap=(row)=>({format:'MF177',nation:'CAN',data:{teams:[{id:1,sq:[row]}],foreign:[]}});
 for(const bad of [[512,{id:'p1'}],[-1,{id:'p1'}],[1,{id:'p1',extra:{}}],[0,{id:5}],null])assert.throws(()=>unpackState177(wrap(bad)));
 }`);
});
test('actual snapshot worker source runs with composed hash, returns same compact bytes and gzip',async()=>{
 const c=context();let captured=null, terminated=false;
 class TestWorker {
  constructor(url){this.url=url;}
  postMessage(data){const self={postMessage:result=>queueMicrotask(()=>this.onmessage({data:result}))};const ctx=vm.createContext({self,Blob,Response,CompressionStream,DecompressionStream,performance});vm.runInContext(captured,ctx);void self.onmessage({data});}
  terminate(){terminated=true;}
 }
 // Intercept the generated Blob source synchronously in a simulated worker, without external browser dependencies.
 class SourceBlob extends Blob{constructor(parts,options){super(parts,options);if(options?.type==='text/javascript')captured=parts.join('');}}
 Object.assign(c,{Blob:SourceBlob,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Worker:TestWorker});
 run(c,`state={country:'Canada',teams:[{id:0,sq:[]},{id:1,cc:'CAN',sq:[{id:'p1',pos:'M',extra:codecDefault177({id:'p1'},'CAN','extra')}]}],foreign:[]};`);
 const direct=await run(c,'snapshotBody177(state,nationFor177(state))');const worker=await run(c,'snapshot177(state)');assert.equal(worker.compact,direct.compact);assert.equal(worker.packed.size,direct.packed.size);assert.deepEqual(new Uint8Array(await worker.packed.arrayBuffer()),new Uint8Array(await direct.packed.arrayBuffer()));assert.ok(terminated);
});
