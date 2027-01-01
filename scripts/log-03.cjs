// Use the S8 mid-cup QA export from OPT-02 only, in a fresh browser context.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const C=require('../js/r23-career.js');

function shortfallCareer(){
 const s=C.create({country:'ROU',seed:2026,manager:'QA',name:'FC Context',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});
 s.finance.openingCash=s.finance.balance=0;
 const current=C.prepareCurrent(s);
 const f=C.finance(current);
 assert.equal(f.reserve-f.periodIncome-f.balance,424);
 return {name:'shortfall.json',mimeType:'application/json',buffer:Buffer.from(C.pack(current))};
}

async function check(browser,url,file,width,height,lang='ro',risk=false){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:lang==='ro'?'ro-RO':'en-GB'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(30000);
 await p.addInitScript(lang=>localStorage.setItem('mf.global.language.v1',lang),lang);
 const v=q=>p.locator(q+':visible').first();
 const snap=async key=>{
  await waitPaint(p);
  if(process.env.QA_SHOTS)await p.screenshot({path:resolve(process.env.QA_SHOTS,width+'-'+lang+'-'+key+'.png')});
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 };
 const read=()=>p.evaluate(async()=>{
  const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const db=await value(indexedDB.open('mfw-current-careers'));
  try{return (await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)))).raw}
  finally{db.close()}
 });
 const amount=async sel=>Number((await v(sel).innerText()).replace(/\D/g,''));
 try{
  await p.goto(url);
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  await p.context().setOffline(true);
  await v('#r23-entry [data-r23-manage-slot="1"]').click();
  await p.locator('input[data-r23-import]').setInputFiles(file);
  const tile=v('[data-mfw-home-tile=finance]');
  await tile.waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  const before=await read();
  if(risk){
   const alert=v('[data-ax12-priority=finance]');
   assert.match(await alert.innerText(),/424/);
   assert.equal((await tile.innerText()).match(/EUR/g).length,1);
   await alert.locator('button').click();
   await v('[data-due-calculation][open]').waitFor();
   await snap('shortfall');
   assert.equal(await amount('[data-uat12-income] strong'),1450);
   assert.equal(await amount('[data-uat12-expense] strong'),1874);
   assert.match(await v('[data-uat12-shortfall]').innerText(),/424/);
   assert.equal(await amount('[data-ax06-due-after] b'),0);
   assert.equal(await read()===before,true);
   assert.deepEqual(errors,[]);
   console.log(width,height,lang,'shortfall OK');
   return;
  }
  await snap('home');
  const league=await v('[data-mfw-home-tile=league]').innerText();
  assert.match(league,/Top 2/);
  assert.doesNotMatch(league,/132|200/);
  assert.match(await tile.innerText(),/265/);
  assert.equal((await tile.innerText()).match(/EUR|€/g).length,1);
  assert.equal(await amount('[data-mfw-home-tile=finance] strong'),25425);
  await tile.click();
  const due=v('[data-due-calculation]'),forecast=v('[data-uat12-forecast]');
  await due.waitFor();await snap('cash');
  assert.equal(await amount('[data-r24-cash]'),25425);
  assert.equal(await v('[data-ax06-due-after]').count(),0);
  assert.equal(await v('[data-uat12-closing]').count(),0);
  assert.equal((await v('[data-finance-overview]').innerText()).match(/EUR|€/g).length,1);
  await due.locator('summary').click();await snap('due');
  assert.equal(await amount('[data-uat12-income] strong'),1904);
  assert.equal(await amount('[data-uat12-expense] strong'),2308);
  assert.equal(await amount('[data-ax06-due-after] b'),25425+1904-2308);
  await due.locator('summary').click();
  await forecast.locator('summary').click();await snap('forecast');
  assert.equal(await amount('[data-uat12-closing]'),29113);
  assert.equal(await amount('[data-uat12-receipts]'),12920);
  assert.equal(await amount('[data-uat12-costs]'),9232);
  assert.equal(await read()===before,true);
  await p.reload();
  await v('#r23-entry [data-r23-slot="1"]').click();
  await tile.waitFor();
  if(!await v('[data-r23-tab=club]:not([data-mfw-home-tile])').count())await v('[data-r24120-menu]').click();
  await p.locator('[data-r23-tab=club]:not([data-mfw-home-tile]):visible,dialog[open] [data-mfw128-option=club]:visible').first().click();
  await snap("club-entry");
  await v('[data-mfw-cx1-option="club:story"]').click();
  const milestones=v('[data-cpx-progress-tracks]');
  await milestones.waitFor();
  await snap('club');
  await milestones.locator('summary').click();await snap('milestones');
  assert.equal(await p.locator('[data-cpx-progress-track]:visible').count(),3);
  assert.match(await v('[data-cpx-progress-track=wins]').innerText(),/132.*100.*200/s);
  assert.equal(await read()===before,true);
  assert.deepEqual(errors,[]);
  console.log(width,height,lang,'offline OK');
 }catch(e){console.error(errors,(await p.locator('body').innerText()).slice(0,630));throw e}
 finally{await p.close()}
}
async function main(){
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  await check(browser,url,shortfallCareer(),844,390,'ro',true);
  for(const size of [[640,360],[844,390],[1440,900],[844,390,'en']])await check(browser,url,resolve(process.argv[2]),...size);
 }finally{server?.kill();await browser?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
