// UX-04 · Import an isolated S8 cup export, then exercise the installed offline app.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
async function check(browser,url,file,width,height,lang,dayOne=false){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:lang==='ro'?'ro-RO':'en-GB'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(120000);
 await p.addInitScript(lang=>localStorage.setItem('mf.global.language.v1',lang),lang);
 const v=q=>p.locator(q+':visible').first();
 const snap=async key=>{
  await waitPaint(p);
  if(process.env.QA_SHOTS)await p.screenshot({path:resolve(process.env.QA_SHOTS,(dayOne?'s1-':'')+width+'-'+lang+'-'+key+'.png')});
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
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:120000});
  await p.context().setOffline(true);
  await v('#r23-entry [data-r23-manage-slot="1"]').click();
  await p.locator('input[data-r23-import]').setInputFiles(file);
  const tile=v('[data-mfw-home-tile=finance]');
  await tile.waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  await p.evaluate(()=>MFInterface.set('classic'));
  const before=await read();
  const card=key=>v('[data-mfw-home-tile="'+key+'"]');
  assert.ok(before);
  const ro=lang==='ro',compact=height<=500;
  const inbox=ro?'Mesaje':'Inbox';
  assert.equal(await card('inbox').locator('.mfw-home-tile-head b').innerText(),inbox);
  const counts={};
  for(const key of ['league','squad','market','inbox','club']){
   if(dayOne&&key==='inbox')continue; // Only the welcome message is available.
   if(key!=='league'){
    await p.reload();
    await v('#r23-entry .r249-saved [data-r23-slot="1"]').click();
   }
   if(key==='club'){
    if(!await v('[data-r23-tab=club]:not([data-mfw-home-tile])').count())await v('[data-r24120-menu]').click();
    await p.locator('[data-r23-tab=club]:not([data-mfw-home-tile]):visible,dialog[open] [data-mfw128-option=club]:visible').first().click();
    const honours=v('[data-mfw-cx1-option="club:story"]');
    assert.ok((await honours.innerText()).includes(ro?'Palmares':'Honours'));
    await honours.click();
    break;
   }
   await card(key).click();
   if(dayOne&&key==='squad'){
    // The first-day shortcut opens the role highlighted on Home. Request the whole squad.
    await v('[data-mfw-sqx-selection]').click();
    await v('dialog.r251031-picker[open] button.r251031-option').click();
   }
   const league=key==='league',messages=key==='inbox';
   const list=v(league?'.mfw129-table-wrap':messages?'.r24114-message-list':'.r24114-player-table');
   await list.waitFor();
   await snap(key);
   const report=await list.evaluate(list=>{
    const rect=e=>e.getBoundingClientRect();
    const head=list.querySelector('thead,.mfw-inbox-heading,.r24114-list-heading');
    const rows=[...list.querySelectorAll('tr[data-mfw129-row],.r24114-player-line,.r24114-message-line')].filter(e=>e.offsetWidth);
    const visible=rows.filter(row=>{
     const r=rect(row);
     if(r.top<rect(head).bottom-1||r.bottom>Math.min(innerHeight,rect(list).bottom)+1)return false;
     return [r.top+2,r.bottom-2].every(y=>row.contains(document.elementFromPoint(r.left+r.width/2,y)));
    });
    return {visible:visible.length,total:rows.length,min:Math.min(...visible.map(e=>rect(e).height)),overflow:list.scrollWidth-list.clientWidth};
   });
   counts[key]=report.visible;
   const minimum=width===768?(league?6:8):compact?(league?5:7):4;
   assert.ok(report.total>=minimum&&report.visible>=minimum&&report.min>=24&&report.overflow<=2,JSON.stringify({key,width,report}));
   if(league){
    assert.equal(report.total,20);
    const name=v('[data-mfw-comp-sort=name]');
    await name.click();
    assert.equal(await name.getAttribute('aria-pressed'),'true');
   }else if(key==='market'){
    assert.equal(await v('[data-mfw-trx-route=scouting]').innerText(),ro?'Observare':'Scouting');
    assert.equal(await v('.mfw-trx-context').innerText(),ro?'Detalii':'Details');
   }else if(key==='squad'&&compact){
    await v('.r24114-player-line').click();
    await v('dialog.r24114-profile-dialog[open]').waitFor();
    await p.keyboard.press('Escape');
   }
  }
  await snap('honours');
  const links=v('.mfw-honours-links');
  const labels=ro?['Rivalități','Campioane D1','Cupe continentale','Titluri mondiale','Selecționata U20']:
   ['Rivalries','D1 champions','Continental cups','World titles','U20 selection'];
  assert.deepEqual(await links.locator('button').allTextContents(),labels);
  const themes=width===768&&!dayOne?['classic','modern','mobile','elite','minimal','retro','stadium','compact']:['classic'];
  const verify=async (dialog,key)=>{
   for(const name of themes){
    await p.evaluate(name=>MFInterface.set(name),name);
    await waitPaint(p);
    const result=await dialog.evaluate(e=>{
     const probe=document.createElement('span');
     document.querySelector('#r23-panel').append(probe);
     const expected=token=>{
      probe.style.color='var(--mfw-uds-'+token+')';
      return getComputedStyle(probe).color;
     };
     const surface=expected('surface'),text=expected('text'),link=expected('link');
     probe.remove();
     const close=e.querySelector('header button'),r=close.getBoundingClientRect();
     return {surface:[e,e.querySelector('header')].every(el=>getComputedStyle(el).backgroundColor===surface),
      text:getComputedStyle(e).color===text,links:[...e.querySelectorAll('summary')].every(el=>getComputedStyle(el).color===link),
      fits:e.scrollWidth<=e.clientWidth+1&&r.top>=0&&r.bottom<=innerHeight&&r.height>=44};
    });
    assert.ok(Object.values(result).every(Boolean),JSON.stringify({key,width,name,result}));
    if(['classic','minimal','retro'].includes(name))await snap(key+'-'+name);
   }
   await dialog.locator(':scope > header button').click();
   await dialog.waitFor({state:'hidden'});
  };
  for(const [i,label] of labels.entries()){
   const button=links.locator('button').nth(i);
   await button.click();
   const dialog=v('dialog.mfw-rivals[open]:not(.mfw-coefficients)');
   assert.equal(await dialog.getAttribute('aria-label'),label);
   if(i===2){
    await dialog.locator('[data-coefficients]').click();
    await verify(v('dialog.mfw-coefficients[open]'),'coefficients');
   }
   await verify(dialog,await button.getAttribute('data-r23-act'));
  }
  await v('[data-cpx-progress-tracks] summary').click();
  assert.equal(await p.locator('[data-cpx-progress-track]:visible').count(),3);
  for(const key of ['records','timeline','path','trophies']){
   const tab=v('[data-ax13-tab="'+key+'"]');
   await tab.click();
   assert.equal(await tab.getAttribute('aria-pressed'),'true');
  }
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  assert.ok(await read()===before,'Career changed during browsing');
  assert.deepEqual(errors,[]);
  console.log(dayOne?'S1':'S8',width,height,lang,counts,'themes:',themes.length,'offline and save OK');
 }catch(e){await snap('error');throw e}
 finally{await p.close()}
}
(async()=>{
 const file=process.argv[2];assert.ok(file,'node scripts/ux-04.cjs 8-cup-kickoff.gz');
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  if(process.env.QA_DAY_ONE){
   const {C,newCareer}=await import('./bal-lib.mjs');
   const fresh={name:'qa.json',mimeType:'application/json',buffer:Buffer.from(C.pack(newCareer(7,'ROU')))};
   for(const size of [[768,308,'en'],[732,292,'ro']])await check(browser,url,fresh,...size,true);
  }
  const sizes=[[768,308,'en'],[732,292,'ro'],[1440,900,'ro']];
  if(!process.env.QA_SITE)sizes.push([640,360,'ro'],[844,390,'en'],[1366,768,'en']);
  for(const size of sizes)await check(browser,url,file,...size);
 }finally{server?.kill();await browser?.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
