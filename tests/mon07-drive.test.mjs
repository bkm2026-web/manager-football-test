import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {webcrypto} from 'node:crypto';
const source=fs.readFileSync(new URL('../js/cloud-save.js',import.meta.url),'utf8');
// Execute production Drive protocol against an in-memory implementation of the Drive endpoints.
// This is not a real Google account, OAuth, or browser storage test.
test('six Drive slots: upload, sync in FREE, conflict preservation, restore and account separation',async()=>{
 const files=[],store=new Map(),cache=new Map();let sequence=0,advanced=true;
 const fakeFetch=async(url,opt)=>{const u=new URL(url),account=opt.headers.Authorization.replace('Bearer ','');const owned=files.filter(x=>x.account===account);const json=x=>new Response(JSON.stringify(x),{headers:{'Content-Type':'application/json'}});if(opt.method==='POST'){
  const boundary=opt.headers['Content-Type'].split('boundary=')[1];const [,meta,body]=(await opt.body.text()).split('--'+boundary);const content=x=>x.slice(x.indexOf('\r\n\r\n')+4,-2);const m=JSON.parse(content(meta)),payload=content(body);assert.deepEqual(m.parents,['appDataFolder']);const f={id:'f'+(++sequence),name:m.name,appProperties:m.appProperties,size:Buffer.byteLength(payload),createdTime:new Date().toISOString()};files.push({account,file:f,payload});return json({id:f.id});}
  if(u.pathname.endsWith('/files')){assert.equal(u.searchParams.get('spaces'),'appDataFolder');assert.ok(u.searchParams.get('q').includes('mf2914-drive1')&&u.searchParams.get('q').includes('mf2914-drive2'));return json({files:owned.map(x=>x.file)});}
  const f=owned.find(x=>u.pathname.endsWith('/'+x.file.id));if(!f)return new Response('',{status:404});if(opt.method==='DELETE'){files.splice(files.indexOf(f),1);return new Response(null,{status:204});}return new Response(f.payload);
 };
 const ctx=vm.createContext({console,URL,URLSearchParams,TextEncoder,Blob,Response,AbortController,crypto:webcrypto,setTimeout,clearTimeout,fetch:fakeFetch,navigator:{onLine:true},localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},document:{querySelectorAll:()=>[]},window:{MF_DRIVE_CONFIG:{clientId:'123-test.apps.googleusercontent.com'},mfAwaitLocal2915:async()=>{}},MFStudio:{hasAdvanced:()=>advanced},state:null,slot:1,noSave:false,seasonWorker176:null,diagWorker29:null,liveAuto23:null,savePending176:new Map(),saveSnapshots177:new Map(),saveQueues176:new Map(),saveFailures176:new Map(),cacheSlots:cache,saveRevisions176:new Map(),slotSummaries176:new Map(),newGame:()=>{},deleteSlot:()=>{},render:()=>{},parseCareer177:JSON.parse,validateSave:s=>assert.ok(s.teams?.[0]),slotInfo:n=>cache.has(n)?{name:JSON.parse(cache.get(n)).teams[0].name}:null,transferSlotStamp2912:n=>String(n),confirm:()=>true,rawCareer177:async s=>s,importCareer177:async(get,n)=>{cache.set(n,JSON.stringify(await get()));return {slot:n};},snapshot177:async s=>({compact:JSON.stringify(s)}),enqueue176:async(n,f)=>f(),writeImported2912:async()=>{},clearSaveFailure176:()=>{}});
 ctx.save=()=>cache.set(ctx.slot,JSON.stringify(ctx.state));
 const truncated=source.slice(0,source.indexOf(' document.addEventListener(\'click\''));assert.ok(truncated.includes('async function attach'));
 vm.runInContext(truncated+`\nglobalThis.DriveTest={attach,restore,sync,list,myLink,slotStatus,session(id){setSession({id,email:id+'@example.test',token:id,expires:Date.now()+3600000});ready=true;},rows:()=>rows,unlink,verifyLinks2915};})();`,ctx);
 const D=ctx.DriveTest;D.session('test-a');
 for(let n=1;n<=6;n++){ctx.slot=n;ctx.state={teams:[{name:'FC Test '+n}],country:'Canada',season:1,week:0,club:{budget:n*1000}};ctx.save();await D.attach(n);assert.equal(D.myLink(n).remote,n);}
 assert.equal(files.length,6);assert.deepEqual(files.map(f=>f.file.appProperties.mf),['mf2914-drive1','mf2914-drive1','mf2914-drive1','mf2914-drive2','mf2914-drive2','mf2914-drive2']);
 advanced=false;ctx.slot=6;ctx.state.club.budget=9999;ctx.save();assert.equal(await D.sync(true),true);assert.equal(files.filter(f=>f.file.appProperties.slot==='6').length,2);assert.equal(D.slotStatus(6),'Copie confirmată în Google Drive');assert.equal(await D.sync(true),true);assert.equal(files.length,7);
 const head=D.rows().find(r=>r.slot===6);const f=files.find(x=>x.file.id===head.fileId);const branch=structuredClone(f);branch.file.id='conflict';branch.file.appProperties.revision=webcrypto.randomUUID();branch.file.appProperties.parent=f.file.appProperties.parent;files.push(branch);await D.list();D.verifyLinks2915();assert.equal(D.myLink(6).conflict,true);assert.equal(files.filter(f=>f.file.appProperties.slot==='6').length,3);assert.equal(JSON.parse(cache.get(6)).club.budget,9999);
 D.session('test-b');await D.list();assert.equal(D.rows().length,0);assert.equal(D.myLink(6),null);D.session('test-a');await D.list();assert.equal(D.rows().length,7);
 D.unlink(5);cache.delete(5);await assert.rejects(D.restore(D.rows().find(x=>x.slot===5).revision),/slot local liber/);advanced=true;await D.restore(D.rows().find(x=>x.slot===5).revision);assert.equal(JSON.parse(cache.get(5)).club.budget,5000);assert.equal(D.myLink(5).remote,5);
});
