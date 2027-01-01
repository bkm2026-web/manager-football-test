// Run the actual service worker in a deterministic CacheStorage/Fetch VM.
// This does not claim browser installation, networking or CacheStorage quota.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {webcrypto} from 'node:crypto';
const [oldRoot,newRoot='.']=process.argv.slice(2).map(x=>resolve(x));
if(!oldRoot)throw Error('Usage: node scripts/check-r25-10-5-worker.mjs PREVIOUS_ROOT CURRENT_ROOT');
const scope='https://qa.invalid/mfw/',prefix='mf-cache-'+encodeURIComponent(scope)+'-', marker=scope+'.mf-release-cache';
const release=root=>readFileSync(join(root,'index.html'),'utf8').match(/name="mf-release"\s+content="([^"]+)"/)[1];
const old=release(oldRoot),next=release(newRoot);assert.notEqual(old,next);
const db=new Map();const key=r=>typeof r==='string'?r:r.url??r.href;let deployment=oldRoot,offline=false,corrupt=null,network=0;
const response=x=>x?new Response(x.bytes,{status:x.status,headers:x.headers}):undefined;
const caches={async has(n){return db.has(n)},async open(n){if(!db.has(n))db.set(n,new Map());const d=db.get(n);return {async match(k){return response(d.get(key(k)))},async put(k,r){d.set(key(k),{bytes:await r.arrayBuffer(),status:r.status,headers:[...r.headers]})},async delete(k){return d.delete(key(k))}}},async keys(){return [...db.keys()]},async delete(n){return db.delete(n)},async match(k,{cacheName}={}){if(cacheName)return response(db.get(cacheName)?.get(key(k)));for(const d of db.values()){if(d.has(key(k)))return response(d.get(key(k)));}}};
async function fetcher(r){network++;if(offline)throw Error('offline');const u=new URL(key(r));assert.equal(u.origin,'https://qa.invalid');const f=u.pathname.slice('/mfw/'.length);let b=readFileSync(join(deployment,f));if(f===corrupt)b=Buffer.from('bad release');return new Response(b,{status:200});}
function worker(root){const listeners={},calls={claimed:0,skipped:0};const self={registration:{scope},clients:{async claim(){calls.claimed++}},async skipWaiting(){calls.skipped++},addEventListener:(type,fn)=>listeners[type]=fn};vm.runInNewContext(readFileSync(join(root,'sw.js'),'utf8'),{self,caches,fetch:fetcher,crypto:webcrypto,Response,URL,AbortController,setTimeout,clearTimeout,console});
 async function event(type,extra={}){const tasks=[];let response;listeners[type]({...extra,waitUntil:p=>tasks.push(p),respondWith:p=>response=p});const result=response?await response:undefined;await Promise.all(tasks);return result;}
 const asset=(f,v,clientId='new')=>event('fetch',{request:{method:'GET',mode:'cors',url:scope+f+(v?'?v='+v:'')},clientId});
 const navigate=(f='index.html',id='new')=>event('fetch',{request:{method:'GET',mode:'navigate',url:scope+f},resultingClientId:id});
 const status=async()=>{let response;await event('message',{source:{url:scope+'index.html'},data:{type:'MF_CACHE_STATUS'},ports:[{postMessage:r=>response=r}]});return response;};
 const activate=()=>event('message',{source:{url:scope+'index.html'},data:{type:'MF_ACTIVATE_UPDATE'},ports:[]});
 return {event,asset,navigate,status,activate,calls};}
let checks=0;const ok=name=>{checks++;console.log('PASS '+name)};
const a=worker(oldRoot);await a.event('install');await a.event('activate');assert.equal((await a.status()).ready,true);assert.equal(a.calls.claimed,1);ok('exact previous archive installs and activates');
const oldCache=prefix+old,newCache=prefix+next;offline=true;const net=network;assert.equal(await (await a.navigate()).text(),readFileSync(join(oldRoot,'index.html'),'utf8'));assert.equal(network,net);ok('previous navigation works offline without fetching');
offline=false;deployment=newRoot;corrupt='js/r23-career.js';const rejected=worker(newRoot);await assert.rejects(rejected.event('install'),/Versiune/);assert.equal(await caches.has(newCache),false);assert.equal((await a.status()).ready,true);ok('mixed deployment rejected; old cache intact');
corrupt=null;const b=worker(newRoot);await b.event('install');assert.equal((await b.status()).ready,true);assert.equal(b.calls.skipped,0);await b.activate();assert.equal(b.calls.skipped,1);await b.event('activate');assert.equal(await caches.has(oldCache),true);assert.equal(b.calls.claimed,1);ok('verified candidate waits for explicit activation; previous cache retained');
offline=true;assert.equal(await (await b.navigate('start2917p1.html')).text(),readFileSync(join(newRoot,'index.html'),'utf8'));const same=await (await b.asset('js/stability.js',old)).text();assert.equal(same,readFileSync(join(oldRoot,'js/stability.js'),'utf8'));assert.equal(await (await b.asset('js/stability.js',next)).text(),readFileSync(join(newRoot,'js/stability.js'),'utf8'));assert.equal((await b.asset('js/stability.js','unknown')).type,'error');ok('offline legacy alias and versioned assets do not mix');
const cache=await caches.open(newCache);await cache.delete(marker);await cache.put(scope+'js/stability.js',new Response('unverified cached bytes')); assert.equal((await b.status()).ready,false);assert.equal((await b.asset('js/stability.js',next)).type,'error');await b.activate();assert.equal(b.calls.skipped,1);assert.equal(await (await b.navigate('index.html','fallback')).text(),readFileSync(join(oldRoot,'index.html'),'utf8'));assert.equal((await b.status()).ready,false);ok('missing completion marker blocks activation and uses previous verified release');
offline=false;await b.navigate();assert.equal((await b.status()).ready,true);assert.equal(await (await b.asset('js/stability.js',next)).text(),readFileSync(join(newRoot,'js/stability.js'),'utf8'));ok('online repair reverifies unconfirmed bytes before restoring marker');
await cache.delete(scope+'js/stability.js');offline=true;assert.equal((await b.status()).ready,false);assert.equal(await (await b.navigate('index.html','fallback2')).text(),readFileSync(join(oldRoot,'index.html'),'utf8'));assert.equal(await (await b.asset('js/stability.js',undefined,'fallback2')).text(),same);ok('missing resource falls back to coherent previous assets');
offline=false;await b.navigate();assert.equal((await b.status()).ready,true);assert.equal(await (await b.asset('js/stability.js',next)).text(),readFileSync(join(newRoot,'js/stability.js'),'utf8'));ok('verified missing asset repair restores current release');
const unrelated='other-scope';await caches.open(unrelated);await b.event('activate');assert.equal(await caches.has(unrelated),true);ok('activation does not delete unrelated caches');
console.log(JSON.stringify({status:'PASS',checks,previous:old,current:next,networkCalls:network,limits:'VM with simulated CacheStorage/fetch; not a physical browser installation'}));
