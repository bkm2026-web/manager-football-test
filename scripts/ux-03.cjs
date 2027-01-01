// Use the S8 cup export from OPT-02 only, in a fresh browser context.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve}=require('node:path');
const assert=require('node:assert/strict');
// Sample computed solid foregrounds and the sRGB backgrounds stacked behind them.
function measure(row){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const luminance=()=>{
  const [r,g,b]=Array.from(ctx.getImageData(0,0,1,1).data).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
  return .2126*r+.7152*g+.0722*b;
 };
 const paint=color=>{ctx.fillStyle=color;ctx.fillRect(0,0,1,1)};
 const ratio=(el,color)=>{
  const stack=[];
  for(let parent=el;parent;parent=parent.parentElement)stack.unshift(getComputedStyle(parent).backgroundColor);
  paint('white');stack.forEach(paint);
  const a=luminance();paint(color);const b=luminance();
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 };
 const fields=[...row.querySelectorAll('[data-field],:scope > b,:scope > span')].filter(el=>el.clientWidth&&el.innerText.trim());
 return {focus:ratio(row,getComputedStyle(row).outlineColor),text:fields.map(el=>[el.dataset.field||el.innerText.slice(0,20),ratio(el,getComputedStyle(el).color)])};
}
// Sort controls and their data cells must share both edges, including at the split breakpoint.
function columns(row){
 const head=row.parentElement.parentElement.querySelector(':scope > .r24114-list-heading,:scope > .mfw-inbox-heading');
 return [...head.querySelectorAll('[data-field]:has(button)')].filter(cell=>cell.offsetWidth).map(cell=>{
  const field=cell.dataset.field,header=cell.getBoundingClientRect();
  const data=row.querySelector('[data-field="'+field+'"]').getBoundingClientRect();
  return {field,delta:Math.max(Math.abs(header.left-data.left),Math.abs(header.right-data.right))};
 });
}
async function check(browser,url,file,width,height,lang){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:lang==='ro'?'ro-RO':'en-GB'});
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(20000);p.setDefaultNavigationTimeout(120000);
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
  await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:120000});
  await p.context().setOffline(true);
  await v('#r23-entry [data-r23-manage-slot="1"]').click();
  await p.locator('input[data-r23-import]').setInputFiles(file);
  const tile=v('[data-mfw-home-tile=finance]');
  await tile.waitFor();
  await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  const before=await read();
  const card=key=>v('[data-mfw-home-tile="'+key+'"]');
  assert.ok(before);
  const press=key=>p.keyboard.press(key);
  const focus=async (el,key)=>{
   if(key)await press(key);
   await waitPaint(p);
   const report=await el.evaluate(e=>{
    const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    const hit=y=>e.contains(document.elementFromPoint(r.left+r.width/2,y));
    return {active:e===document.activeElement,ring:s.outlineWidth,hits:[hit(r.top+2),hit(r.bottom-2)],top:r.top,bottom:r.bottom};
   });
   assert.ok(report.active&&report.ring==='3px'&&report.hits.every(Boolean),JSON.stringify({key,...report}));
  };
  let minText=Infinity,minFocus=Infinity;const contrastErrors=[];
  for(const key of ['staff','squad','market','inbox']){
   if(key!=='staff'){
    await p.reload();await v('#r23-entry .r249-saved [data-r23-slot="1"]').click();
   }
   await card(key).click();
   const staff=key==='staff',players=key==='market'||key==='squad';
   const rows=p.locator((staff?'[data-staff-position]':players?'.r24114-player-line':'.r24114-message-line')+':visible');
   const first=rows.first(),second=rows.nth(1);
   await first.waitFor();
   if(!staff){
    const offsets=await first.evaluate(columns);
    assert.ok(offsets.length>=3&&offsets.every(c=>c.delta<=2),JSON.stringify({width,key,offsets}));
   }
   await first.focus();
   await focus(second,staff?'ArrowRight':'ArrowDown');
   await focus(first,'Shift+Tab');
   await focus(second,'Tab');
   await focus(rows.last(),'End');
   await focus(rows.nth(await rows.count()-2),staff?'ArrowLeft':'ArrowUp');
   await focus(first,'Home');
   for(const name of ['classic','modern','mobile','elite','minimal','retro','stadium','compact']){
    await p.evaluate(name=>MFInterface.set(name),name);
    await waitPaint(p);
    assert.equal(await p.locator('html').getAttribute('data-mf-interface'),name);
    await focus(second,staff?'ArrowRight':'ArrowDown');
    for(const row of [first,second]){
     const result=await row.evaluate(measure);
     assert.ok(result.text.length>=2);
     for(const [field,r] of result.text){
      minText=Math.min(minText,r);
      if(r<4.5)contrastErrors.push({width,name,key,field,r});
     }
     if(row===second){
      minFocus=Math.min(minFocus,result.focus);
      assert.ok(result.focus>=3,JSON.stringify({width,name,key,focus:result.focus}));
     }
    }
    if(['retro','compact'].includes(name))await snap(key+'-'+name);
    await focus(first,'Home');
   }
   await focus(second,'Tab');
   await press('Enter');
   if(players&&width>=1280){
    assert.equal(await second.getAttribute('aria-pressed'),'true');
    const full=v('.mfw-adaptive-player-pane .mfw-adaptive-open');
    await focus(full,'ArrowRight');
    await focus(second,'ArrowLeft');
    await focus(full,'ArrowRight');
    await press('Enter');
   }
   const detail=v(staff?'[data-mfw-cx3-staff-role=physio]':players?'dialog.r24114-profile-dialog[open]':'dialog[open]');
   await detail.waitFor();
   await press('Escape');
   await detail.waitFor({state:'hidden'});
   await second.waitFor();
   await focus(second);
   await p.waitForFunction(()=>!MFWCareerStorageStatus.pending());
   assert.ok(await read()===before,'Career changed on '+key);
   console.log(width,key,'OK');
  }
  assert.deepEqual(errors,[]);assert.deepEqual(contrastErrors,[]);
  console.log(width,height,lang,'offline OK, minimum text',minText,'focus',minFocus);
 }catch(e){await snap('error');throw e}
 finally{await p.close()}
}
(async()=>{
 const file=process.argv[2];assert.ok(file,'node scripts/ux-03.cjs 8-cup-kickoff.gz');
 const {server,url}=process.env.QA_SITE?{url:process.env.QA_SITE}:await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  for(const size of [[1366,768,'en'],[1440,900,'ro'],[1024,640,'en']])await check(browser,url,file,...size);
 }finally{server?.kill();await browser?.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
