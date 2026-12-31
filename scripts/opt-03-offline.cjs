// Only use a synthetic QA career. A new Chromium profile keeps all writes isolated.
const {chromium}=require('playwright');
const {startServer}=require('./audit-01.cjs');
const {mkdtempSync,readFileSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');
const {gunzipSync}=require('node:zlib');
const assert=require('node:assert/strict');
const Z=require('../js/r24-save-codec.js');

async function run(browser,url,dir,src){
 const raw=gunzipSync(readFileSync(src)).toString('utf8');
 const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ro-RO'});
 const page=await ctx.newPage(),errors=[];
 page.setDefaultTimeout(90000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',async d=>{
  if(d.type()==='confirm'&&/^(Revii la formatul standard|Restaurezi această copie confirmată)/.test(d.message()))await d.accept();
  else{errors.push(d.message());await d.dismiss()}
 });
 await page.addInitScript(()=>localStorage.setItem('mf.global.language.v1','ro'));
 const read=()=>page.evaluate(async()=>{
  const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const db=await value(indexedDB.open('mfw-current-careers'));
  try{return (await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)))).raw}
  finally{db.close()}
 });
 const idle=()=>page.waitForFunction(()=>MFWCareerStorageStatus.mode()==='indexeddb'&&!MFWCareerStorageStatus.pending());
 const manage=id=>page.locator('#r23-entry [data-r23-manage-slot="'+id+'"]').click();
 const click=key=>page.locator('[data-r23-act="'+key+'"]:visible').first().click();
 const tab=key=>page.locator('[data-r251032-page-button="'+key+'"]:visible').first().click();
 async function upload(file){
  await page.locator('input[data-r23-import]').setInputFiles(file);
  await page.locator('[data-mfw-home-tile=match]:visible').waitFor();
  await idle();
 }
 async function download(key){
  const [file]=await Promise.all([page.waitForEvent('download'),click(key)]);
  const path=join(dir,file.suggestedFilename());
  await file.saveAs(path);
  assert.ok(readFileSync(path).equals(Buffer.from(raw)),'Export mismatch for '+key);
  return path;
 }
 await page.goto(url);
 await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:300000});
 await ctx.setOffline(true);
 await manage(1);
 await page.locator('[data-r247b-import-compact] + button').click();
 await page.locator('dialog[open] .r251031-option').filter({hasText:'Compact'}).click();
 await upload(src);
 const compact=await read();
 assert.ok(Z.isCompact(compact)&&Z.expand(compact)===raw);
 await page.reload();await manage(1);
 const current=await download('export');
 await tab('storage');await click('storage-standard');await idle();
 assert.ok(await read()===raw);
 await page.reload();await manage(1);
 await tab('restore');await download('backup-previous');
 await click('recover-previous');await idle();
 assert.ok(await read()===compact);
 await page.reload();await manage(2);await upload(current);
 await page.reload();await manage(2);await download('export');
 assert.ok(await read()===compact);
 assert.deepEqual(errors,[]);
 console.log('Offline OK ·',Buffer.byteLength(raw),'bytes · current, previous, recovery, second slot');
}
async function main(){
 assert.ok(process.argv[2],'Expected a generated .json.gz career');
 const dir=mkdtempSync(join(tmpdir(),'opt03-browser-'));
 let browser,server;
 try{
  const site=await startServer();
  server=site.server;
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  await run(browser,site.url,dir,resolve(process.argv[2]));
 }finally{
  await browser?.close();
  server?.kill();
  rmSync(dir,{recursive:true,force:true});
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
