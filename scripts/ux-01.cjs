// Use the S8 cup export from OPT-02 only, in a fresh browser context.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
const C=require('../js/r23-career.js');
async function check(browser,url,file,width,height,lang='ro',founded=false){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:lang==='ro'?'ro-RO':'en-GB'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(15000);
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
  const card=key=>v('[data-mfw-home-tile="'+key+'"]');
  const topBack=()=>v('dialog[open]:not(:has(dialog[open])) > header > button').click();
  const staff=card('staff'),positions=v('[data-staff-positions]');
  assert.equal(await staff.getAttribute('data-home-staff'),'0');
  await staff.click();
  await positions.waitFor();
  await snap('staff');
  assert.match(await positions.innerText(),/0\/3/);
  assert.equal(await p.locator('[data-staff-position]:visible').count(),3);
  assert.ok(await p.locator('[data-staff-position]:visible').evaluateAll(nodes=>nodes.every(el=>el.offsetWidth>=44&&el.offsetHeight>=44)));
  if(!founded)assert.match(await v('[data-ax12-mode]').innerText(),/4\/7/);
  for(const key of ['coach','physio','scout']){
   const target=v('[data-staff-position="'+key+'"]');
   const project=founded&&key==='coach';
   await target.click();
   const row=v(project?'[data-r259-project="1"]':'[data-mfw-cx3-staff-role="'+key+'"]');
   await row.waitFor();await snap(key);
   const report=await row.evaluate(el=>{
    const b=el.getBoundingClientRect();
    return {focus:el===document.activeElement,active:document.activeElement.tagName,top:b.top,bottom:b.bottom,visible:b.bottom>50&&b.top<innerHeight-35};
   });
   assert.ok(report.focus&&report.visible,JSON.stringify({width,key,...report}));
   if(!project){
    assert.equal(await row.getAttribute('data-occupied'),'false');
    assert.equal(await row.locator('[data-r23-act=club-invest]').count(),1);
   }
   await topBack();
   await target.waitFor();
   await snap('back-'+key);
   assert.ok(await target.evaluate(el=>el===document.activeElement));
  }
  const register=v('[data-staff-positions] [data-r24101-jump=dev02-personal]');
  await register.click();
  await v('[data-mfw-cx3-staff-role]').waitFor();
  await topBack();
  await register.waitFor();
  assert.ok(await register.evaluate(el=>el===document.activeElement));
  await topBack();
  await staff.waitFor();
  assert.ok(await staff.evaluate(el=>el===document.activeElement));
  const home=async key=>{
   await v('[data-r23-act=native-back]').click();
   await card(key).waitFor();
   assert.ok(await card(key).evaluate(el=>el===document.activeElement),key);
  };
  if(!founded){
   await card('inbox').click();
   assert.equal(await v('[data-mfw-cx2-inbox-filter=unread]').getAttribute('aria-pressed'),'true');
   await home('inbox');
   for(const kind of ['registration','contracts']){
    const b=v('[data-r24121-context='+kind+']');
    await b.click();
    if(kind==='registration')await v('[data-r247d4-list=national][open]').waitFor();
    else assert.equal(await p.locator('[data-r24104-squad-filter]').first().inputValue(),'expiring');
    await v('[data-r23-act=native-back]').click();await b.waitFor();
    assert.ok(await b.evaluate(el=>el===document.activeElement),kind);
   }
  }else{
   await card('market').click();await snap('watch');
   assert.equal(await p.locator('[data-r24-view=watch]').first().getAttribute('aria-pressed'),'true');
   await home('market');
   const sponsor=v('[data-ax12-priority=sponsor] [data-r24121-context=sponsor]');
   await sponsor.click();await snap('sponsor');
   assert.equal(await p.locator('[data-r23-act=club-sponsor]:visible').count(),3);
   await v('[data-r23-act=native-back]').click();
   await sponsor.waitFor();
   assert.ok(await sponsor.evaluate(el=>el===document.activeElement));
  }
  assert.ok(await read()===before,'Read-only navigation changed career');
  assert.deepEqual(errors,[]);
  console.log(width,height,lang,'offline OK');
 }catch(e){await snap('error');console.error(errors,(await p.locator('body').innerText()).slice(0,480));throw e}
 finally{await p.close()}
}
async function main(){
 const {newCareer}=await import('./bal-lib.mjs');
 let s=C.commandCurrent(newCareer(7,'ROU'),{type:'club-invest',target:'coach'});
 s=C.commandCurrent(s,{type:'market-watch',id:C.market(s).offers.find(o=>o.clubId).player.id});
 const fixture={name:'qa.json',mimeType:'application/json',buffer:Buffer.from(C.pack(s))};
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  for(const size of [[640,360],[844,390],[1440,900]])await check(browser,url,resolve(process.argv[2]),...size);
  await check(browser,url,fixture,844,390,'en',true);
 }finally{server?.kill();await browser?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
