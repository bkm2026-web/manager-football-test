// Isolated Chromium profiles. Use generated QA exports only, never a real player's data.
const {chromium}=require('playwright');
const {startServer}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');

async function simulate(browser,url,C,file,width,height){
 const ctx=await browser.newContext({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:'ro-RO'});
 try{
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(90000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('dialog',d=>d.accept());
  await p.addInitScript(()=>localStorage.setItem('mf.global.language.v1','ro'));
  const read=()=>p.evaluate(async()=>{
   const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
   const db=await value(indexedDB.open('mfw-current-careers'));
   try{
    const row=await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)));
    return MFR23Slots.portable(row.raw);
   }finally{db.close()}
  });
  await p.goto(url);
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  await p.locator('#r23-entry [data-r23-manage-slot="1"]').click();
  await p.locator('input[data-r23-import]').setInputFiles(file);
  await p.locator('[data-mfw-home-tile=match]:visible').waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  const state=C.unpack(await read());
  const action=C.simulationStep(state).action;
  assert.match(action.type,/^(cup-)?kickoff$/);
  const expected=C.pack(C.commandCurrent(state,action));
  await ctx.setOffline(true);
  await p.locator('[data-r23-act=career-flow]:visible').first().click();
  await p.locator('[data-mfw-flow-count="1"]:visible').click();
  await p.waitForFunction(()=>!document.querySelector('[data-mfw-flow-dialog][open]')&&!MFWCareerStorageStatus.pending());
  assert.ok(expected===await read(),'Different result after simulation');
  await p.reload();
  await p.locator('#r23-entry [data-r23-slot="1"]').click();
  await p.locator('.r2482-screen').waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  assert.equal(await p.evaluate(()=>navigator.onLine),false);
  assert.ok(expected===await read(),'Changed after offline reload');
  assert.deepEqual(errors,[]);
  console.log(width,height,'S'+C.seasonNumber(state),action.type,'offline and reload OK');
 }finally{await ctx.close()}
}
(async()=>{
 const [base,...files]=process.argv.slice(2);
 assert.ok(base&&files.length,'node scripts/opt-02-offline.cjs BASE QA.json.gz ...');
 const C=require(resolve(base,'js/r23-career.js'));
 const {server,url}=await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  for(const file of files)for(const [w,h] of [[844,390],[1440,900]])
   await simulate(browser,url,C,file,w,h);
 }finally{server.kill();await browser?.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
