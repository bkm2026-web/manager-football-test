import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import vm from 'node:vm';
import {pwaAssets,readPwaRelease} from '../scripts/pwa-release.mjs';
const root=new URL('../',import.meta.url), scope='https://example.test/game/';
const release=readPwaRelease(root.pathname), prefix='mf-cache-'+encodeURIComponent(scope)+'-', name=prefix+release;
function fixture(){
 const stores=new Map(), listeners=new Map(); let offline=false, corrupt=null, claims=0;
 const caches={async has(n){return stores.has(n)},async keys(){return [...stores.keys()]},async delete(n){return stores.delete(n)},async open(n){if(!stores.has(n))stores.set(n,new Map());const m=stores.get(n);return {async match(k){return m.get(String(k))?.clone()},async put(k,r){m.set(String(k),r.clone())}}},async match(k,o){return stores.get(o.cacheName)?.get(String(k))?.clone()}};
 const ctx=vm.createContext({URL,Response,AbortController,setTimeout,clearTimeout,crypto:webcrypto,caches,fetch:async u=>{if(offline)throw Error('offline');const file=u.pathname.slice('/game/'.length);return new Response(file===corrupt?'bad':readFileSync(new URL(file,root)))},self:{registration:{scope},clients:{async claim(){claims++}},async skipWaiting(){},addEventListener(n,f){listeners.set(n,f)}}});
 vm.runInContext(readFileSync(new URL('sw.js',root),'utf8'),ctx);
 const run=async(n,props={})=>{let result;const waits=[];listeners.get(n)({...props,waitUntil(p){waits.push(p)},respondWith(p){result=p}});const response=await result;await Promise.all(waits);return response};
 return {stores,caches,run,offline(v){offline=v},corrupt(v){corrupt=v},claims:()=>claims};
}
const nav=f=>f.run('fetch',{request:{method:'GET',mode:'navigate',url:scope},resultingClientId:'tab'});
test('verified installation and offline navigation and versioned assets',async()=>{const f=fixture();await f.run('install');await f.run('activate');assert.equal(f.claims(),1);assert.equal(f.stores.get(name).size,pwaAssets.length+2);f.offline(true);assert.equal(await (await nav(f)).text(),readFileSync(new URL('index.html',root),'utf8'));const r=await f.run('fetch',{request:{method:'GET',mode:'cors',url:scope+'js/engine.js?v='+release},clientId:'tab'});assert.equal(await r.text(),readFileSync(new URL('js/engine.js',root),'utf8'))});
test('bad resource rejects installation without deleting preceding cache',async()=>{const f=fixture();await f.caches.open(prefix+'old');f.corrupt('js/engine.js');await assert.rejects(f.run('install'),/Versiune/);assert.equal(f.stores.has(name),false);assert.equal(f.stores.has(prefix+'old'),true)});
test('missing asset repaired online; offline missing asset returns recovery message',async()=>{const f=fixture();await f.run('install');f.stores.get(name).delete(scope+'index.html');assert.equal((await nav(f)).status,200);f.stores.get(name).delete(scope+'index.html');f.offline(true);assert.equal((await nav(f)).status,503)});
test('previous complete release remains available during offline recovery',async()=>{const f=fixture();await f.run('install');const old=await f.caches.open(prefix+'old');await old.put(scope+'index.html',new Response('old page'));await old.put(scope+'.mf-release-inventory',new Response(JSON.stringify([scope+'index.html'])));await f.run('activate');f.stores.get(name).delete(scope+'index.html');f.offline(true);assert.equal(await (await nav(f)).text(),'old page')});

test('legal pages are available offline from the verified release',async()=>{const f=fixture();await f.run('install');await f.run('activate');f.offline(true);for(const file of ['privacy.html','terms.html']){const r=await f.run('fetch',{request:{method:'GET',mode:'navigate',url:scope+file},resultingClientId:'legal'});assert.equal(r.status,200);assert.equal(await r.text(),readFileSync(new URL(file,root),'utf8'));}});
test('old version requests never receive current engine bytes',async()=>{const f=fixture();await f.run('install');const old=await f.caches.open(prefix+'old');await old.put(scope+'index.html',new Response('old page'));await old.put(scope+'js/engine.js',new Response('old engine'));await old.put(scope+'.mf-release-inventory',new Response(JSON.stringify([scope+'index.html',scope+'js/engine.js'])));await f.run('activate');f.offline(true);const req=v=>f.run('fetch',{request:{method:'GET',mode:'cors',url:scope+'js/engine.js?v='+v},clientId:'tab'});assert.equal(await (await req('old')).text(),'old engine');assert.equal((await req('unknown')).type,'error');});

test('R14.2 distinct release installs over R11.3 cached signature without deleting old cache',async()=>{
 const f=fixture(), oldRelease='3.1-seven-worlds-rc8-master-integration-r11-3', oldName=prefix+oldRelease;
 assert.notEqual(release,oldRelease);
 const old=await f.caches.open(oldName);
 await old.put(scope+'.mf-release-cache',new Response('23fa0db5ba7ada6915cc18df40eb5a4163a823a392c288c5789ad93deb577274'));
 // The old release remains available even when the new worker is installed.
 await old.put(scope+'index.html',new Response('previous page'));
 await old.put(scope+'.mf-release-inventory',new Response(JSON.stringify([scope+'index.html'])));
 await f.run('install'); await f.run('activate');
 assert.equal(f.stores.has(oldName),true); assert.equal(f.stores.has(name),true);
 f.offline(true); assert.equal(await (await nav(f)).text(),readFileSync(new URL('index.html',root),'utf8'));
});

test('same release with different signature is rejected without deleting its cache',async()=>{
 const f=fixture(), old=await f.caches.open(name);
 await old.put(scope+'.mf-release-cache',new Response('different-signature'));
 await old.put(scope+'index.html',new Response('previous page'));
 await assert.rejects(f.run('install'),/Identificator de versiune reutilizat/);
 assert.equal(f.stores.has(name),true);
 assert.equal(await (await old.match(scope+'index.html')).text(),'previous page');
});
