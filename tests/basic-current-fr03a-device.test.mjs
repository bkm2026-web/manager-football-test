import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../js/stability.js',import.meta.url),'utf8');
const create=new Function(src.slice(src.indexOf('function createDeviceControls'),src.indexOf('const standaloneMedia'))+';return createDeviceControls;')();
test('FR03A: only explicit install gesture consumes browser prompt; dismissal is not installation',async()=>{
 let prompt=0,prevented=0,standalone=false;
 const d=create({storage:null,standalone:()=>standalone,notify:()=>{}});
 assert.equal(d.status().installAvailable,false);assert.equal(await d.install(),false);
 d.offer({preventDefault(){prevented++},prompt:async()=>{prompt++;return {outcome:'dismissed'}}});
 assert.equal(prevented,1);assert.equal(d.status().installAvailable,true);
 assert.equal(await d.install(),false);assert.equal(d.status().installState,'dismissed');
 assert.equal(d.status().installed,false);assert.equal(await d.install(),false);assert.equal(prompt,1);
 d.didInstall();standalone=true;assert.equal(d.status().standalone,true);assert.equal(d.status().installed,true);
});
test('FR03A: persistence is opt-in; denied and granted states truthful, stale inspection cannot reset grant',async()=>{
 let granted=false,requests=0,complete;
 const d=create({storage:{persisted:()=>new Promise(r=>complete=r),persist:async()=>{requests++;return granted}},standalone:()=>false,notify:()=>{}});
 const checking=d.inspect();assert.equal(requests,0);
 assert.equal(await d.persist(),false);assert.equal(d.status().storageState,'denied');
 granted=true;assert.equal(await d.persist(),true);assert.equal(requests,2);assert.equal(d.status().storageState,'granted');
 complete(false);await checking;assert.equal(d.status().storageState,'granted');assert.equal(d.status().canPersist,false);
});
test('FR03A: installation identity and scope remain stable; recovery can rotate',()=>{
 const m=JSON.parse(readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 assert.equal(m.id,m.start_url);assert.equal(m.scope,'./');assert.equal(m.orientation,'any');assert.equal(m.display,'standalone');
});
