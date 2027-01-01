// UX-02 · Isolated synthetic club. Exercise previews only, never confirm a purchase.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
async function check(browser,url,file,width,height,lang,theme){
 const touch=width<1000;
 const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:lang==='ro'?'ro-RO':'en-GB'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(15000);
 await p.addInitScript(({lang,theme})=>{
  localStorage.setItem('mf.global.language.v1',lang);
  localStorage.setItem('mf.interface.theme.v1',theme);
 },{lang,theme});
 const v=q=>p.locator(q+':visible').first();
 const snap=async key=>{
  if(process.env.QA_SHOTS)await p.screenshot({path:resolve(process.env.QA_SHOTS,width+'-'+lang+'-'+key+'.png')});
 };
 const back=dialog=>dialog.locator(':scope > header > button').first().click();
 const arena=v('#mfw-campus-club-facility-stadium');
 const read=()=>p.evaluate(async()=>{
  const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const db=await value(indexedDB.open('mfw-current-careers'));
  try{return (await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)))).raw}
  finally{db.close()}
 });
 const verify=async (dialog,key,card)=>{
  await waitPaint(p);
  await snap(key);
  const issues=await dialog.evaluate((d,card)=>{
   const head=d.querySelector(':scope > header'),body=d.querySelector(':scope > .r24112-dialog-content');
   const bounds=e=>e.getBoundingClientRect();
   const problems=[];
   if(bounds(head).bottom>bounds(body).top+1||body.scrollWidth>body.clientWidth+1||document.documentElement.scrollWidth>innerWidth)problems.push('overflow');
   const buttons=[...d.querySelectorAll('button')].filter(e=>e.closest('dialog')===d&&e.offsetWidth);
   for(const e of buttons){
    const r=bounds(e);
    if(e.offsetWidth<44||e.offsetHeight<44||r.left<0||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1)problems.push([e.innerText,r.width,r.height,e.scrollWidth,e.scrollHeight]);
    if(head.contains(e)&&(r.top<0||r.bottom>bounds(body).top))problems.push('header '+e.innerText);
   }
   if(d.querySelector(':scope > .r24112-dialog-content .dev04-nav')){
    const tabs=bounds(body.querySelector('.dev04-nav')),scroller=bounds(body.querySelector('.dev04-scroll'));
    if(tabs.top<bounds(head).bottom||tabs.bottom>scroller.top+1||scroller.height<90)problems.push('stadium navigation');
   }
   const surface=d.querySelector(card),control=body.querySelector('[aria-pressed=true]');
   const style=getComputedStyle(surface);
   if(style.backgroundColor!==getComputedStyle(head).backgroundColor)problems.push([card,style.backgroundColor,getComputedStyle(head).backgroundColor]);
   const probe=document.createElement('span');
   surface.append(probe);
   for(const [el,token] of [[surface,'text'],[control,'link']]){
    if(!el)continue;
    probe.style.color='var(--mfw-uds-'+token+')';
    if(getComputedStyle(probe).color!==getComputedStyle(el).color)problems.push([token,getComputedStyle(el).color,getComputedStyle(probe).color]);
   }
   probe.remove();
   return problems;
  },card);
  assert.deepEqual(issues,[],width+' '+key+' '+JSON.stringify(issues));
 };
 try{
  await p.goto(url);
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:120000});
  await p.context().setOffline(true);
  await v('#r23-entry [data-r23-manage-slot="1"]').click();
  await p.locator('input[data-r23-import]').setInputFiles(file);
  await v('[data-mfw-home-tile=campus]').waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  const before=await read();
  await v('[data-mfw-home-tile=campus]').click();
  const advice=v('dialog[open]:is([data-r24112-key^="club:facility:"],[data-r24112-key="club:r259:projects"])');
  if(await advice.count())await back(advice);
  await v('[data-campus-launcher=facility-stadium]').click();
  await arena.waitFor();
  for(const name of width===768?await p.evaluate(()=>MFInterface.themes):[theme]){
   await p.evaluate(name=>MFInterface.set(name),name);
   assert.equal(await p.evaluate(()=>MFInterface.get()),name);
   await verify(arena,name+'-stadium','.dev04-plan');
   await v('[data-dev05-open=stadium]').click();
   const community=v('.mfw-community');
   await verify(community,name+'-community','.dev05-settings');
   await community.locator('[data-dev05-choice][value=bus]').click();
   assert.equal(await community.locator('[data-dev05-choice][value=bus]').getAttribute('aria-pressed'),'true');
   await back(community);
   await v('[data-dev03-compare=stadium]').click();
   const campus=v('#mfw-campus-impact');
   await verify(campus,name+'-campus','.dev03-current');
   await campus.locator('[data-dev03-site=medical]').click();
   await campus.locator('[data-dev03-open=medical]').waitFor();
   await back(campus);
   await v('[data-dev06-open=stadium]').click();
   const projects=v('.mfw-portfolio');
   await verify(projects,name+'-projects','.dev06-sheet');
   await back(projects);
   console.log(width,lang,name,'4 views OK');
  }
  await v('[data-dev04-rate="5"]').click();
  const notes=v('.dev04-notes > summary');
  await notes.click();
  await verify(arena,'details','.dev04-plan');
  assert.ok(await v('.dev04-scroll').evaluate(el=>el.scrollTop>0||el.scrollHeight<=el.clientHeight));
  if(touch){
   await p.setViewportSize({width:height,height:width});
   await waitPaint(p);
   await v('#mf-rotate-title').waitFor();
   await snap('portrait');
   await p.setViewportSize({width,height});
   await arena.waitFor();
   await p.locator('#mf-rotate-title').waitFor({state:'hidden'});
   await verify(arena,'rotated','.dev04-plan');
   assert.equal(await v('[data-dev04-rate="5"]').getAttribute('aria-pressed'),'true');
  }
  for(const key of ['expand','services','stands']){
   await v('[data-dev04-tab='+key+']').click();
   await waitPaint(p);
   assert.equal(await v('.dev04-scroll').evaluate(e=>e.scrollTop),0);
   await snap(key);
  }
  assert.ok(await read()===before,'Preview navigation changed career');
  assert.deepEqual(errors,[]);
  console.log(width,height,lang,'offline OK');
 }catch(e){await snap('error');throw e}
 finally{await p.close()}
}
async function main(){
 const {C,newCareer}=await import('./bal-lib.mjs');
 const fixture={name:'qa.json',mimeType:'application/json',buffer:Buffer.from(C.pack(newCareer(7,'ROU')))};
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  for(const profile of [[768,308,'en','compact'],[640,360,'ro','compact'],[732,292,'ro','classic'],[844,390,'en','elite'],[1440,900,'ro','minimal']])
   await check(browser,url,fixture,...profile);
 }finally{server?.kill();await browser?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
