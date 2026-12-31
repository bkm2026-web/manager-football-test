// AUD-01. Use generated QA careers only. Run from the repository root.
// One new Chromium context per viewport. No upload or write to the source file.
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {existsSync,mkdirSync,writeFileSync}=require('node:fs');
const {join,resolve}=require('node:path');
const assert=require('node:assert/strict');
const routes=['match','league','squad','finance','market','inbox','campus','academy','staff','registration','contracts'];
const expected={
 home:'Următorul meci',match:'ÎNAINTE DE MECI',league:'Campionat seniori',squad:'Selecție',
 finance:'Sold disponibil',market:'Cumpără',inbox:'Necitite',campus:'Campus MFW',
 academy:'Academie U20',staff:'MFW RPG · STAFF',registration:'Înscriere competițională',contracts:'Contracte scadente'
};
const widths=[[640,360],[844,390],[1440,900]];
const waitPaint=page=>page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(()=>res()))));
async function startServer(){
 // Bind an ephemeral loopback port. Serve only this checkout.
 const server=spawn('python3',['-u','-m','http.server','0','--bind','127.0.0.1'],{stdio:['ignore','pipe','ignore']});
 try{
  const port=await new Promise((ok,fail)=>{
   server.once('error',fail);server.once('exit',()=>fail(Error('server stopped')));
   server.stdout.on('data',data=>{const m=String(data).match(/port (\d+)/);if(m)ok(m[1])});
  });
  return {server,url:'http://127.0.0.1:'+port+'/'};
 }catch(e){server.kill();throw e}
}
async function inspect(page,width,key,out){
 await waitPaint(page);
 const info=await page.evaluate(()=>{
  const buttons=[...document.querySelectorAll('button:enabled')].filter(e=>{
   const r=e.getBoundingClientRect();
   return r.width>0&&r.height>0&&r.bottom>0&&r.right>0&&r.left<innerWidth&&r.top<innerHeight&&getComputedStyle(e).visibility==='visible';
  });
  const small=buttons.filter(e=>e.offsetHeight<44||e.offsetWidth<44);
  const clipped=buttons.filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).textOverflow==='ellipsis');
  const label=e=>(e.getAttribute('aria-label')||e.innerText).trim().replace(/\s+/g,' ').slice(0,42);
  return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),buttons:buttons.length,
   small:small.length,clipped:clipped.length,examples:small.map(e=>[label(e),e.offsetWidth,e.offsetHeight]),
   truncated:clipped.map(label),body:document.body.innerText};
 });
 const {body,examples,truncated,...metrics}=info;
 assert.ok(body.includes(expected[key]),'Unexpected destination for '+key+' at '+width);
 writeFileSync(join(out,width+'-'+key+'.txt'),[body,JSON.stringify({examples,truncated})].join('\n'));
 await page.screenshot({path:join(out,width+'-'+key+'.png')});
 console.log(width,key,JSON.stringify(metrics),body.replace(/\s+/g,' ').slice(70,137));
 return {width,key,...metrics};
}
async function audit(browser,url,file,out,width,height){
 const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:'ro-RO'});
 const errors=[],rows=[];
 page.setDefaultTimeout(30000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 await page.addInitScript(()=>localStorage.setItem('mf.global.language.v1','ro'));
 try{
  await page.goto(url);
  await page.locator('#r23-entry [data-r23-manage-slot="1"]').click();
  await page.locator('input[data-r23-import]').setInputFiles(file);
  const home=page.locator('[data-mfw-home-tile=match]:visible');
  await home.waitFor();
  await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
  const read=()=>page.evaluate(async()=>{
   const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
   const db=await value(indexedDB.open('mfw-current-careers'));
   try{return (await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)))).raw}
   finally{db.close()}
  });
  const before=await read();
  assert.ok(before);
  rows.push(await inspect(page,width,'home',out));
  // Reopen offline. Each independent route starts on the same saved day.
  await page.context().setOffline(true);
  for(const key of routes){
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#r23-entry .r249-saved [data-r23-slot="1"]').click();
   await home.waitFor();
   const action=page.locator('[data-mfw-home-tile="'+key+'"]:visible,[data-r24121-context="'+key+'"]:visible').first();
   assert.ok(await action.count(),'Missing action '+key+' at '+width);
   await action.click();
   await home.waitFor({state:'hidden',timeout:5000});
   await page.waitForTimeout(300);
   rows.push(await inspect(page,width,key,out));
   await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
   assert.ok(before===await read(),'Unexpected change after '+key);
  }
  assert.deepEqual(errors,[]);
  return rows;
 }finally{await page.close()}
}
module.exports={startServer,waitPaint};
if(require.main===module)(async()=>{
 const [file,output]=process.argv.slice(2);
 assert(file&&existsSync(file)&&output,'node scripts/audit-01.cjs career.json.gz output-folder');
 const out=resolve(output);
 mkdirSync(out,{recursive:true});
 const {server,url}=await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  const rows=[];
  for(const size of widths)rows.push(...await audit(browser,url,file,out,...size));
  const keys=['width','key','buttons','small','clipped','overflow'];
  writeFileSync(join(out,'routes.csv'),[keys.join(','),...rows.map(r=>keys.map(k=>r[k]).join(','))].join('\n')+'\n');
  console.log('Verified',rows.length,'views with',browser.version());
 }finally{server.kill();await browser?.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
