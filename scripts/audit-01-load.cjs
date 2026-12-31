// AUD-01. Local read-only benchmark for QA files. No persistent browser profile.
// The first file is the career we resume. Extra files fill slots 2 and 3.
const {chromium}=require('playwright');
const {startServer}=require('./audit-01.cjs');
const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const files=process.argv.slice(2);
assert(files.length&&files.length<=3&&files.every(f=>existsSync(f)),'Provide 1 to 3 QA exports');
const median=values=>values.slice().sort((a,b)=>a-b)[Math.floor(values.length/2)];
async function sample(browser,url){
 const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'ro-RO'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('dialog',d=>d.accept());
 page.setDefaultTimeout(60000);
 await page.addInitScript(()=>{
  localStorage.setItem('mf.global.language.v1','ro');
  window.blocks=[];
  new PerformanceObserver(l=>blocks.push(...l.getEntries().map(e=>Math.round(e.duration)))).observe({type:'longtask',buffered:true});
 });
 const ready=async()=>{
  await page.waitForFunction(()=>window.mfCanPlay2915?.() && window.MFWCareerStorageStatus?.mode()==='indexeddb'
   && !MFWCareerStorageStatus.pending() && document.querySelector('#r23-entry [data-r23-slot="1"]')?.offsetWidth>0);
  return page.evaluate(()=>Math.round(performance.now()));
 };
 const visible=page.locator('[data-r23-tab=club]:visible').first();
 await page.goto(url);
 await ready();
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 for(const [i,file] of files.entries()){
  if(i){await page.reload();await ready()}
  await page.locator('#r23-entry [data-r23-manage-slot="'+(i+1)+'"]').click();
  await page.locator('input[data-r23-import]').setInputFiles(file);
  await visible.waitFor();
  await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
 }
 const session=await page.context().newCDPSession(page);
 for(const cpu of [1,4]){
  await session.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  const rows=[];
  for(let trial=1;trial<=3;trial++){
   await page.reload({waitUntil:'domcontentloaded'});
   const menu=await ready();
   assert.equal(await page.locator('#r23-entry .r249-saved').count(),files.length);
   const begin=await page.evaluate(()=>{
    const start=performance.now();
    document.querySelector('#r23-entry [data-r23-slot="1"]').click();
    return start;
   });
   await visible.waitFor();
   const open=await page.evaluate(t=>Math.round(performance.now()-t),begin);
   await page.waitForTimeout(300);
   const longest=await page.evaluate(()=>Math.max(...blocks,0));
   assert.ok(await page.evaluate(()=>!!navigator.serviceWorker.controller));
   rows.push({menu,open,total:menu+open,longest});
  }
  const metrics=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,median(rows.map(r=>r[k]))]));
  console.log(JSON.stringify({slots:files.length,cpu,rows,metrics}));
 }
 await session.send('Emulation.setCPUThrottlingRate',{rate:1});
 // Separate microbenchmark. Use a fresh in-memory adapter for each cold summary.
 const details=await page.evaluate(async count=>{
  const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
  const db=await value(indexedDB.open('mfw-current-careers')),S=MFR23Slots;
  const raw=new Map();
  try{
   for(let i=1;i<=count;i++){
    const key=S.key(i),row=await value(db.transaction('confirmed').objectStore('confirmed').get(key));
    raw.set(key,row.raw);
   }
  }finally{db.close()}
  const project=s=>({season:MFR23Career.seasonNumber(s)});
  const rows=[];
  for(let i=0;i<3;i++){
   const adapter={getItem:k=>raw.get(k)??null};
   const a=performance.now();
   const summaries=S.summaryList(adapter,'ro',project);
   const b=performance.now();
   S.summaryList(adapter,'ro',project);
   const c=performance.now();
   const slot=S.forSlot(adapter,1).inspect();
   const d=performance.now();
   if(!slot.state||summaries.filter(s=>s.summary).length!==count)throw Error('Missing career');
   rows.push({cold:b-a,cached:c-b,inspect:d-c});
  }
  return {season:project(S.decode(raw.get(S.key(1)))).season,bytes:[...raw.values()].map(s=>new Blob([s]).size),rows};
 },files.length);
 const {season,bytes,rows}=details;
 const metrics=Object.fromEntries(Object.keys(rows[0]).map(k=>[k,+median(rows.map(r=>r[k])).toFixed(2)]));
 console.log(JSON.stringify({season,bytes,metrics,browser:browser.version()}));
 assert.deepEqual(errors,[]);
 await page.close();
}
(async()=>{
 const {server,url}=await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
  await sample(browser,url);
 }finally{server.kill();await browser?.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
