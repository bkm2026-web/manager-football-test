// R23.5.1 -> R23.6 actual worker source and actual asset bytes in Node VM.
// CacheStorage, fetch, events and clients are simulated; no browser installation claim.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash,webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {readPwaRelease,pwaAssets} from './pwa-release.mjs';
const base=resolve(process.argv[2]),root=resolve('.'),out=process.argv[3];
const scope='https://example.test/manager-football/',prefix='mf-cache-'+encodeURIComponent(scope)+'-';
const release=readPwaRelease(root),previous=readPwaRelease(base);
assert.ok(previous.endsWith('r23.5.1')&&release.endsWith('r23.6'));
const newCache=prefix+release,oldCache=prefix+previous;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const oldHashes=JSON.parse(readFileSync(resolve(base,'sw.js'),'utf8').match(/const ASSET_HASHES = (\{[\s\S]*?\});/)[1]);
const stores=new Map(),checks=[];let offline=false,corrupt=null,activeRoot=base,claims=0,skipWaiting=0;
const record=(name)=>{checks.push(name);console.log('PASS',name);};
const caches={async has(n){return stores.has(n)},async keys(){return [...stores.keys()]},async delete(n){return stores.delete(n)},async open(n){if(!stores.has(n))stores.set(n,new Map());const m=stores.get(n);return {async match(k){const b=m.get(String(k));return b?new Response(b):undefined},async put(k,r){m.set(String(k),Buffer.from(await r.arrayBuffer()))}}},async match(k,o){const b=stores.get(o.cacheName)?.get(String(k));return b?new Response(b):undefined}};
function worker(dir){const listeners=new Map();const ctx=vm.createContext({URL,Response,AbortController,setTimeout,clearTimeout,crypto:webcrypto,caches,fetch:async u=>{if(offline)throw Error('offline');const file=u.pathname.slice(new URL(scope).pathname.length);return new Response(file===corrupt?'bad resource':readFileSync(resolve(activeRoot,file)))},self:{registration:{scope},clients:{async claim(){claims++}},async skipWaiting(){skipWaiting++},addEventListener(n,f){listeners.set(n,f)}}});vm.runInContext(readFileSync(resolve(dir,'sw.js'),'utf8'),ctx);return async(n,props={})=>{let response;const waits=[];listeners.get(n)({...props,waitUntil(p){waits.push(p)},respondWith(p){response=p}});const r=await response;await Promise.all(waits);return r;};}
const nav=(run,file='',id='tab')=>run('fetch',{request:{method:'GET',mode:'navigate',url:scope+file},resultingClientId:id});
const asset=(run,file,v,id='tab')=>run('fetch',{request:{method:'GET',mode:'cors',url:scope+file+'?v='+v},clientId:id});
const exact=async(r,file,dir)=>{assert.equal(r.status,200);assert.equal(sha(Buffer.from(await r.arrayBuffer())),sha(readFileSync(resolve(dir,file))));};
const old=worker(base);await old('install');await old('activate');assert.equal(stores.get(oldCache).size,Object.keys(oldHashes).length+2);for(const [file,hash] of Object.entries(oldHashes))assert.equal(sha(stores.get(oldCache).get(scope+file)),hash);record('Installed exact R23.5.1 inventory, every asset hash verified');
const oldSnapshot=[...stores.get(oldCache)].map(([k,b])=>[k,sha(b)]);activeRoot=root;const next=worker(root);corrupt='js/r23-slots.js';await assert.rejects(next('install'),/Versiune/);assert.ok(!stores.has(newCache));assert.deepEqual([...stores.get(oldCache)].map(([k,b])=>[k,sha(b)]),oldSnapshot);record('Corrupt new slot module rejects update and retains all old cached bytes');
corrupt=null;await next('install');assert.equal(stores.get(newCache).size,pwaAssets.length+2);assert.deepEqual([...stores.get(oldCache)].map(([k,b])=>[k,sha(b)]),oldSnapshot);await exact(await nav(old),'index.html',base);record('Complete candidate staged; old worker still serves the old home before activation');
let status;await next('message',{source:{url:scope},data:{type:'MF_CACHE_STATUS'},ports:[{postMessage(v){status=v;}}]});assert.equal(status.release,release);assert.equal(status.ready,true);await next('message',{source:{url:scope},data:{type:'MF_ACTIVATE_UPDATE'},ports:[]});assert.equal(skipWaiting,1);await next('activate');assert.equal(claims,2);assert.ok(stores.has(oldCache)&&stores.has(newCache));record('Explicit activation of a verified candidate retains the actual previous release');
offline=true;await exact(await nav(next),'index.html',root);await exact(await nav(next,'start.html'),'start.html',root);await exact(await nav(next,'start2917p1.html'),'index.html',root);for(const file of pwaAssets)await exact(await asset(next,file,release),file,root);record('Offline navigation, aliases and every new-release asset served with exact bytes');
for(const file of Object.keys(oldHashes))await exact(await asset(next,file,previous),file,base);assert.equal((await asset(next,'js/r23-slots.js',previous)).type,'error');assert.equal((await asset(next,'js/r23-manager-ui.js','unknown')).type,'error');record('Old tab receives exact preceding assets; unknown versions and new-only asset rejected');
stores.get(newCache).delete(scope+'js/r23-slots.js');await exact(await nav(next,'','fallback'),'index.html',base);await exact(await asset(next,'js/r23-manager-ui.js',previous,'fallback'),'js/r23-manager-ui.js',base);record('Missing new asset while offline falls back to actual preceding HTML and script');
offline=false;await exact(await nav(next),'index.html',base);await exact(await nav(next),'index.html',root);await exact(await asset(next,'js/r23-slots.js',release),'js/r23-slots.js',root);record('Reconnection repairs verified missing resource and restores new release');
assert.deepEqual([...stores.get(oldCache)].map(([k,b])=>[k,sha(b)]),oldSnapshot);
writeFileSync(out,JSON.stringify({scope:'Node VM with mocked CacheStorage/fetch/events; actual worker code and asset bytes from both releases',previous,release,oldAssetCount:Object.keys(oldHashes).length,newAssetCount:pwaAssets.length,checks,limits:['Not a real service worker registration, CSP, browser cache, IndexedDB, PWA installation or phone test','No cloud services or live repository touched']},null,2)+'\n');
