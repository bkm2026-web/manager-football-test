// QA-01 · Only synthetic careers and ephemeral browser contexts. No Drive account.
const {chromium}=require('playwright');
const {startServer}=require('./audit-01.cjs');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {gunzipSync}=require('node:zlib');
const C=require('../js/r23-career.js');

const idle=p=>p.waitForFunction(()=>window.MFWCareerStorageStatus?.mode()==='indexeddb'&&!MFWCareerStorageStatus.pending());
const slot=(p,i)=>p.locator('#r23-entry [data-r23-slot="'+i+'"]');
const manage=(p,i)=>p.locator('#r23-entry [data-r23-manage-slot="'+i+'"]').click();
const input=p=>p.locator('input[data-r23-import]');
const upload=buffer=>({name:'qa-transfer.json',mimeType:'application/json',buffer});
async function read(p,i){
 return p.evaluate(async i=>{
  const result=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const db=await result(indexedDB.open('mfw-current-careers'));
  try{
   const row=await result(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(i)));
   return row?MFR23Slots.portable(row.raw):null;
  }finally{db.close()}
 },i);
}
async function loaded(p,report=false){
 // A finished match reopens in the match report instead of the home hub.
 await p.locator(report?'[data-r2482-screen=match]:visible':'[data-mfw-home-tile=match]:visible').waitFor();
 await idle(p);
 assert.equal(await p.evaluate(()=>navigator.onLine),false);
}
async function reopen(p,i,report=false){
 await p.reload();
 await slot(p,i).press('Enter');
 await loaded(p,report);
}
async function exportSlot(p,i){
 await p.reload();
 await manage(p,i);
 const [download]=await Promise.all([p.waitForEvent('download'),p.locator('[data-r23-act=export]:visible').first().click()]);
 assert.match(download.suggestedFilename(),/\.json$/);
 const buffer=readFileSync(await download.path());
 assert.ok(buffer.toString()===await read(p,i),'Downloaded file differs from confirmed career');
 return buffer;
}
async function install(browser,url,lang,width,height,errors){
 const touch=width<1000;
 const context=await browser.newContext({viewport:{width,height},locale:lang==='ro'?'ro-RO':'en-GB',isMobile:touch,hasTouch:touch});
 const p=await context.newPage();
 p.setDefaultTimeout(60000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('dialog',d=>{errors.push(d.message());return d.dismiss()});
 await p.addInitScript(l=>localStorage.setItem('mf.global.language.v1',l),lang);
 await p.goto(url,{timeout:120000});
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:120000});
 await idle(p);
 await p.context().setOffline(true);
 await p.reload();
 await slot(p,1).waitFor();
 assert.equal(await read(p,1),null);
 return p;
}
async function check(browser,url,previous){
 const errors=[];
 const mobile=await install(browser,url,'ro',844,390,errors);
 const desktop=await install(browser,url,'en',1440,900,errors);
 const version=p=>p.locator('meta[name=mf-release]').getAttribute('content');
 assert.equal(await version(mobile),await version(desktop));
 console.log('Offline',await version(mobile),browser.version());
 await slot(mobile,1).tap();
 const form=mobile.locator('#r23-found');
 await form.locator('[name=manager]').fill('Manager QA');
 await form.locator('[name=name]').fill('FC Dunărea QA');
 await form.locator('[data-r2411-step=kits]').tap();
 await form.locator('button[type=submit]').tap();
 await loaded(mobile);
 const fresh=await exportSlot(mobile,1);
 const first=C.unpack(fresh.toString());
 assert.equal(first.tacticalShapeVersion,1);
 assert.equal(C.seasonNumber(first),1);
 await reopen(mobile,1);
 assert.ok(await read(mobile,1)===fresh.toString());
 console.log('S1 created, exported, reopened on mobile',fresh.length);
 const other=await mobile.context().newPage();
 await other.goto(url);
 await other.locator('#mfw-writer-block').waitFor();
 assert.equal(await other.evaluate(()=>mfCanPlay2915()),false);
 assert.equal(await mobile.evaluate(()=>mfCanPlay2915()),true);
 await other.close();
 console.log('Second tab blocked');
 await manage(desktop,1);
 await input(desktop).setInputFiles(previous);
 await loaded(desktop);
 const original=gunzipSync(readFileSync(previous)).toString();
 const old=C.unpack(original);
 assert.equal(C.seasonNumber(old),28);
 assert.notEqual(old.tacticalShapeVersion,1);
 assert.ok(await read(desktop,1)===original);
 await desktop.reload();
 await manage(desktop,2);
 await input(desktop).setInputFiles(upload(fresh.subarray(0,fresh.length>>1)));
 await desktop.getByText('The file is not a valid MFW backup',{exact:false}).first().waitFor();
 await idle(desktop);
 assert.equal(await read(desktop,2),null);
 assert.ok(await read(desktop,1)===original);
 console.log('Incomplete import rejected, S28 unchanged');
 await input(desktop).setInputFiles(upload(fresh));
 await loaded(desktop);
 assert.ok(await read(desktop,2)===fresh.toString());
 await reopen(desktop,2);
 await desktop.locator('[data-r23-act=career-flow]:visible').first().click();
 await desktop.locator('[data-mfw-flow-count="1"]:visible').click();
 await desktop.waitForFunction(()=>!document.querySelector('[data-mfw-flow-dialog][open]')&&!MFWCareerStorageStatus.pending());
 const advanced=await exportSlot(desktop,2);
 const updated=C.unpack(advanced.toString());
 C.validate(updated);
 assert.equal(first.seed,updated.seed);
 assert.equal(updated.tacticalShapeVersion,1);
 assert.ok(!advanced.equals(fresh)&&updated.round>first.round,'Expected an additional league match');
 await reopen(desktop,1);
 assert.ok(await read(desktop,1)===original);
 await mobile.reload();
 await manage(mobile,2);
 // Abort a real IndexedDB transaction once, only inside this throwaway tab.
 await mobile.evaluate(()=>{
  const original=IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put=function(value,key){
   const request=original.apply(this,arguments);
   if(this.name==='confirmed'&&key===MFR23Slots.key(2)){
    IDBObjectStore.prototype.put=original;
    this.transaction.abort();
    window.qaAborted=true;
   }
   return request;
  };
 });
 await input(mobile).setInputFiles(upload(advanced));
 await mobile.waitForFunction(()=>window.qaAborted);
 await mobile.locator('.r23-error[role=alert]:visible').waitFor();
 await idle(mobile);
 await mobile.reload();
 await manage(mobile,2);
 assert.equal(await read(mobile,2),null);
 assert.ok(await read(mobile,1)===fresh.toString());
 console.log('Interrupted write reported, slot 2 empty after restart, original S1 intact');
 await input(mobile).setInputFiles(upload(advanced));
 assert.equal(updated.phase,'report');
 await loaded(mobile,true);
 await reopen(mobile,2,true);
 assert.ok(await read(mobile,2)===advanced.toString());
 assert.ok(await read(mobile,1)===fresh.toString());
 assert.deepEqual(errors,[]);
 console.log('Mobile → desktop → mobile, rounds',first.round,updated.round,'bytes',advanced.length,'S28 and original S1 intact');
}
(async()=>{
 const file=process.argv[2];
 assert.ok(file,'Expected synthetic AUD-01 S28 .json.gz');
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  await check(browser,url,file);
 }finally{await browser?.close();server?.kill()}
})().catch(err=>{console.error(err);process.exitCode=1});
