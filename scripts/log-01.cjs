// Run on synthetic QA exports only, each in its own local Chromium profile.
const {chromium}=require('playwright');
const {startServer,waitPaint}=require('./audit-01.cjs');
const {resolve,basename}=require('node:path');
const {readFileSync}=require('node:fs');
const {gunzipSync}=require('node:zlib');
const assert=require('node:assert/strict');
const C=require('../js/r23-career.js');
const digits=value=>Number(value.replace(/[^0-9-]/g,''));

async function compare(browser,url,file,width,height){
 const raw=gunzipSync(readFileSync(file)).toString('utf8'),s=C.unpack(raw);
 const cup=s.world.current,phase=cup?cup.status:s.phase,report=phase==='report';
 assert.ok(report||phase==='ready');
 const fixture=C.calendar(s).find(f=>f.day===C.calendarClock(s).day&&f.fixture&&
   (cup?f.kind===cup.kind:f.competition==='league'));
 assert.ok(fixture,'Choose a confirmed match day');
 const home=fixture.fixture.home===C.USER,teams=cup?cup.teams:s.teams;
 const stadium=cup?'Teren neutru':C.clubVenueName(teams.find(t=>t.id===fixture.fixture.home).name);
 const side=cup?'Teren neutru':home?'Acasă':'Deplasare';
 const players=C.user(s).players,eligible=players.filter(p=>C.availability(s,p.id).eligible).length;
 const cash=C.finance(s).balance,table=C.table(s),own=table.find(t=>t.id===C.USER);
 const rank=own.p?String(table.indexOf(own)+1):'—';
 const page=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000,locale:'ro-RO'});
 const errors=[];
 page.setDefaultTimeout(30000);
 page.on('pageerror',err=>errors.push(err.message));
 await page.addInitScript(()=>localStorage.setItem('mf.global.language.v1','ro'));
 const visible=selector=>page.locator(selector+':visible').first();
 const text=selector=>visible(selector).innerText();
 const tile=key=>'[data-mfw-home-tile="'+key+'"]';
 const goHome=async()=>{
  if(!await visible('[data-r23-tab=home]').count())await visible('[data-r24120-menu]').click();
  await page.locator('[data-r23-tab=home]:visible,dialog[open] [data-mfw128-option=home]:visible').first().click();
  await visible(tile('match')).waitFor();
 };
 const verify=async()=>{
  await waitPaint(page);
  assert.equal(digits(await text('.r24120-balance b')),cash);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  const copy=await page.evaluate(async()=>{
   const value=q=>new Promise((res,rej)=>{q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});
   const db=await value(indexedDB.open('mfw-current-careers'));
   try{return MFR23Slots.portable((await value(db.transaction('confirmed').objectStore('confirmed').get(MFR23Slots.key(1)))).raw)}
   finally{db.close()}
  });
  assert.ok(copy===raw,'Read-only navigation changed the career');
 };
 try{
  await page.goto(url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated');
  await page.context().setOffline(true);
  await visible('#r23-entry [data-r23-manage-slot="1"]').click();
  await page.locator('input[data-r23-import]').setInputFiles(resolve(file));
  await visible('.r24120-balance').waitFor();
  await page.waitForFunction(()=>!MFWCareerStorageStatus.pending());
  if(report)await goHome();
  const match=await text(tile('match'));
  assert.ok(match.includes(stadium)&&match.includes(side),match);
  if(cup)assert.doesNotMatch(match,/Acasă|Deplasare/);
  const score=report?(home?fixture.result.h+'–'+fixture.result.a:fixture.result.a+'–'+fixture.result.h):null;
  if(report)assert.ok(match.includes(score),match);
  assert.ok((await text(tile('squad'))).includes(eligible+'/'+players.length));
  const league=await text(tile('league'));
  assert.ok(league.includes(rank+'/'+table.length)&&league.includes(own.pts+' pct'),league);
  const balance=await text('.r24120-balance b');
  assert.ok((await text(tile('finance'))).includes(balance));
  await verify();
  console.log(basename(file),width,phase,side,rank,own.pts,eligible+'/'+players.length,cash);
  await visible(tile('match')).click();
  const board=await text(report?'.mfw-final-scene header':'[data-mfw-match-venue]');
  assert.ok(board.includes(stadium),board);
  await verify();await goHome();
  await visible(tile('league')).click();
  const row=visible('[data-mfw129-row="'+C.USER+'"]');
  await row.waitFor();
  const record=JSON.parse(await row.getAttribute('data-mfw-comp-record'));
  assert.equal(String(record.rank??'—'),rank);
  assert.equal(record.pts,own.pts);
  await verify();
  await visible('[data-mfw129-action=section][data-mfw129-value=calendar]').click();
  const event=await text('[data-r24106-fixture="'+fixture.id+'"]');
  assert.ok(event.includes(side),event);
  if(cup)assert.doesNotMatch(event,/Acasă|Deplasare/);
  if(report)assert.ok(event.includes(score),event);
  await verify();await goHome();
  await visible(tile('finance')).click();
  assert.equal(await text('[data-r24-cash]'),balance);
  await verify();await goHome();
  // CPX-02 opens the recommended position when a squad review is available.
  const role=await visible(tile('squad')).getAttribute('data-cpx-squad-role');
  await visible(tile('squad')).click();
  const squad=page.locator('[data-r24104-squad-player][data-r24121-row]');
  await squad.first().waitFor({state:'attached'});
  if(role){
   const filter=page.locator('[data-r24104-squad-filter]');
   assert.equal(await filter.inputValue(),role);
   assert.equal(await squad.count(),players.filter(p=>p.role===role).length);
   await visible('[data-r24104-squad-filter] + button').click();
   await page.locator('dialog[open] .r251031-option').filter({hasText:'Toți jucătorii'}).click();
   assert.equal(await filter.inputValue(),'all');
  }
  const rows=await squad.evaluateAll(nodes=>nodes.map(x=>[x.dataset.r24104SquadPlayer,JSON.parse(x.dataset.r24121Row).eligible]));
  assert.equal(rows.length,players.length);
  const statuses=new Map(rows);
  for(const p of players)assert.equal(statuses.get(p.id),C.availability(s,p.id).eligible,p.id);
  await verify();
  assert.deepEqual(errors,[]);
  console.log('OK',basename(file),width);
 }catch(e){
  console.error(basename(file),errors,(await page.locator('body').innerText()).slice(0,480));
  throw e;
 }finally{await page.close()}
}
async function main(){
 const files=process.argv.slice(2);
 assert.ok(files.length,'See docs/log-01.md');
 const {server,url}=await startServer();
 let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM});
  for(const [i,file] of files.entries())await compare(browser,url,file,...[[844,390],[1440,900],[640,360]][i%3]);
 }finally{server.kill();await browser?.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
