// Use a synthetic mid-cup export. The editable career is generated in memory.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
async function check(browser,url,file,width,height,scenario){
 const editable=scenario==='editable';
 const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:'ro-RO'});
 const errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.addInitScript(()=>localStorage.setItem('mf.global.language.v1','ro'));
 const visible=q=>page.locator(q+':visible').first();
 const priority=visible('[data-ax12-priority=availability]');
 const home=async()=>{
  if(!await visible('[data-r23-tab=home]').count())await visible('[data-r24120-menu]').click();
  await page.locator('[data-r23-tab=home]:visible,dialog[open] [data-mfw128-option=home]:visible').first().click();
  await visible('[data-mfw-home-tile=match]').waitFor();
  await waitPaint(page);
 };
 const capture=async name=>{
  await waitPaint(page);
  if(process.env.QA_SHOTS)await page.screenshot({path:resolve(process.env.QA_SHOTS,width+'-'+name+'.png')});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 };
 try{
  await page.goto(url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  await page.context().setOffline(true);
  await visible('#r23-entry [data-r23-manage-slot="1"]').click();
  await page.locator('input[data-r23-import]').setInputFiles(file);
  await visible('.r24120-balance').waitFor();
  if(scenario==='injury')await home();
  await priority.waitFor();
  await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  await capture(scenario+'-home');
  console.log(width,await priority.innerText());
  if(scenario==='injury'){
   assert.match(await priority.innerText(),/Vlad Crăciun[\s\S]*Refacere S28 · Ziua 30/);
   assert.match(await visible('[data-ax12-priority=contracts]').innerText(),/15 contracte · final S28[\s\S]*Negocieri după raport/);
   await priority.locator('[data-r24121-context=player]').click();
   await capture('injury');
   assert.match(await page.locator('body').innerText(),/Vlad Crăciun[\s\S]*Accidentat · 24 zile/);
   // UX-01: leaving a player opened from a priority goes back to that alert.
   const close=visible('dialog[open]:not(:has(dialog[open])) > header > button');
   if(await close.count())await close.click();
   else await visible('[data-r23-act=native-back]').click();
   await priority.waitFor();
   assert.ok(await priority.locator('[data-r24121-context=player]').evaluate(el=>el===document.activeElement));
   assert.deepEqual(errors,[]);
   console.log(width,'injury offline OK');
   return;
  }
  assert.match(await priority.innerText(),editable?/17\/24[\s\S]*1 neînscris.*E6/:/22\/22[\s\S]*2 neînscriși.*S9/);
  const link=priority.locator('[data-r24121-context=registration]');
  const id=await link.getAttribute('data-r24121-id');
  await link.click();
  const list=visible('[data-r247d4-list][open]');
  await list.waitFor();
  await capture('list');
  const first=list.locator('[data-r247d4-player]').first();
  assert.equal(await first.getAttribute('data-r247d4-player'),id);
  assert.equal(await first.isDisabled(),!editable);
  assert.equal(await list.locator('[data-r247d4-player]:not(:checked)').count(),editable?1:2);
  assert.ok(await first.evaluate(e=>{const b=e.getBoundingClientRect();return b.top>=0&&b.bottom<=innerHeight&&document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===e}));
  if(!editable){
   assert.match(await list.innerText(),/Emil Pavel[\s\S]*Denis Badea/);
   assert.match(await visible('[data-r247d4-registration]').innerText(),/Liste blocate.*S9/);
  }
  const save=list.locator('[data-r23-act=registration-set]');
  if(editable){
   const others=await list.locator('[data-r247d4-player]:checked').all();
   const subset=await Promise.all(others.slice(0,5).map(e=>e.getAttribute('data-r247d4-player')));
   for(const value of subset)await list.locator('[data-r247d4-player="'+value+'"]').uncheck();
   assert.ok(await save.isDisabled());
   assert.equal(await list.locator('[data-registration-count]').innerText(),'12');
   for(const value of subset)await list.locator('[data-r247d4-player="'+value+'"]').check();
   await first.check();
   assert.equal(await list.locator('[data-registration-count]').innerText(),'18');
   await save.click();
   await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
   await home();
   await capture('resolved');
   assert.equal(await priority.count(),0);
   assert.match(await visible('[data-mfw-home-tile=squad]').innerText(),/18\/18/);
   await page.reload();
   await page.locator('#r23-entry [data-r23-slot="1"]').click();
   await visible('[data-mfw-home-tile=match]').waitFor();
   assert.equal(await priority.count(),0);
   assert.match(await visible('[data-mfw-home-tile=squad]').innerText(),/18\/18/);
  }else{
   assert.equal(await save.count(),0);
   await home();
   assert.match(await priority.innerText(),/2 neînscriși/);
  }
  assert.deepEqual(errors,[]);
  console.log(width,'offline OK');
 }catch(e){console.error(errors,(await page.locator('body').innerText()).slice(0,480));throw e}
 finally{await page.close()}
}
async function main(){
 const {C,newCareer}=await import('./bal-lib.mjs');
 const s=newCareer(7,'ROU'),ids=C.registration(s).lists.league.slice(0,-1);
 const raw=C.pack(C.commandCurrent(s,{type:'registration-set',competition:'league',ids}));
 const fixture={name:'qa.json',mimeType:'application/json',buffer:Buffer.from(raw)};
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  const cup=resolve(process.argv[2]);
  await check(browser,url,cup,640,360,'locked');
  await check(browser,url,fixture,844,390,'editable');
  await check(browser,url,cup,1440,900,'locked');
  if(process.argv[3])await check(browser,url,resolve(process.argv[3]),844,390,'injury');
 }finally{server?.kill();await browser?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
