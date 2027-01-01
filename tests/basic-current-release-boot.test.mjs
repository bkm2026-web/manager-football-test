import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const stability=readFileSync(new URL('../js/stability.js',import.meta.url),'utf8'),cloud=readFileSync(new URL('../js/cloud-save.js',import.meta.url),'utf8');
function boot(search,granted=true){
 const count={boot:0,flush:0,lock:0,modal:0},node=()=>({hidden:false,open:false,append(){},setAttribute(){},replaceChildren(){},addEventListener(){},querySelector(){return node();},showModal(){this.open=true;count.modal++;}}),c={URLSearchParams,location:{search},navigator:{locks:{request:async(n,o,fn)=>{count.lock++;return fn(granted?{name:n}:null);}}},document:{querySelector:()=>({content:'qa'}),createElement:node,getElementById:id=>id==='mfw-writer-block'?null:node(),body:node(),querySelectorAll:()=>[]},bootE12:async()=>{count.boot++;},flushCareer176:()=>{count.flush++;},saveQueues176:new Map(),savePending176:new Map(),saveSnapshots177:new Map(),saveFailures176:new Map(),setTimeout,clearTimeout,console};c.window=c;vm.createContext(c);vm.runInContext(stability,c);const pending=c.mfBoot2915();return {c,count,pending};
}
test('Normal MFW boot retains exclusive writer but does not open unrelated legacy storage; explicit recovery does',async()=>{
 const normal=boot(''),recovery=boot('?recovery=1');assert.equal(normal.count.lock,1);assert.equal(recovery.count.lock,1);assert.equal(normal.c.mfCanPlay2915(),true);assert.equal(recovery.c.mfCanPlay2915(),true);assert.equal(normal.count.boot,0);assert.equal(recovery.count.boot,1);
 await normal.c.mfAwaitLocal2915();await recovery.c.mfAwaitLocal2915();assert.equal(normal.count.flush,0);assert.equal(recovery.count.flush,1);
});
test('A denied writer lock blocks normal and recovery startup',async()=>{for(const search of ['', '?recovery=1']){const {c,count,pending}=boot(search,false);await pending;assert.equal(c.mfCanPlay2915(),false);assert.equal(count.boot,0);assert.equal(count.modal,search?0:1);await assert.rejects(c.mfAwaitLocal2915(),/locked|blocată/);}});
test('Current cloud wrapper starts writer/PWA setup without reading legacy cloud links or polling',()=>{
 let boot=0,setup=0;const c={URLSearchParams,location:{search:''},document:{readyState:'complete'},mfBoot2915:()=>{boot++;},setupOffline298:()=>{setup++;},localStorage:{getItem(){assert.fail('legacy link read on current boot');}},setInterval(){assert.fail('legacy polling on current boot');}};c.window=c;vm.createContext(c);vm.runInContext(cloud,c);assert.equal(boot,1);assert.equal(setup,1);
});
