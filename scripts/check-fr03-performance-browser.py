"""FR03C: real localhost UI and IndexedDB, bounded long-career benchmark.
CPU throttling is synthetic; report timings/heap, not physical Android FPS or battery.
"""
import functools
import http.server
import json
import os
import subprocess
import sys
import threading
import time
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','checks':[],'profiles':[],'errors':[],'limits':'Chromium localhost, 4x CPU throttle, retained 25-season fixture migrated to current rules; no physical Android or before/after timing claim.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
init="""(() => {
 if(!localStorage.getItem('qa.fr03c.seeded')){
  for(const [k,v] of Object.entries(INITIAL))localStorage.setItem(k,v);
  localStorage.setItem('qa.fr03c.seeded','1');
 }
 window.qaRecords=async()=>{
  const keys=MFR23Slots.ids.map(i=>MFR23Slots.key(i));
  const db=await new Promise((ok,err)=>{const r=indexedDB.open(MFWCareerStorage.DB,1);r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error);});
  let records;
  try{
   records=await new Promise((ok,err)=>{
    const tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),values=[];
    keys.forEach((key,i)=>{const r=os.get(key);r.onsuccess=()=>values[i]=r.result;});
    tx.oncomplete=()=>ok(values);tx.onerror=()=>err(tx.error);tx.onabort=()=>err(tx.error);
   });
  }finally{db.close();}
  const hash=async raw=>raw===null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
  return Promise.all(records.map(async r=>({raw:await hash(r.raw),previous:await hash(r.previous)})));
 };
})();"""
storm="""async()=>{
 const panel=document.querySelector('#r23-panel'),bar=document.querySelector('.mf-language-bar'),html=document.documentElement;
 const frames=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 await frames();
 MFWWorkspace.sync();await frames();
 let measures=0,layoutWrites=0,railWrites=0,fullScans=0;
 const oldRect=bar.getBoundingClientRect,oldQuery=panel.querySelectorAll;
 bar.getBoundingClientRect=function(...args){if((new Error()).stack.includes('r25-start-workspace.js'))measures++;return oldRect.apply(this,args);};
 panel.querySelectorAll=function(s){if(s.includes('.r251042-brand-mark')&&s.includes('.r251042-dialog-brand'))fullScans++;return oldQuery.call(this,s);};
 const layout=new MutationObserver(rs=>layoutWrites+=rs.length);layout.observe(html,{attributes:true,attributeFilter:['data-mfw-layout','data-mfw-split']});
 const rail=new MutationObserver(rs=>{for(const r of rs){const t=r.target;if(t.matches?.('[data-r251032-toggle],[data-r251032-collapsible],.r251032-nav-label')&&(r.type==='childList'||['aria-label','aria-haspopup','aria-expanded','title','class'].includes(r.attributeName)))railWrites++;}});
 rail.observe(panel,{subtree:true,attributes:true,childList:true});
 let host=null;
 try{
  const t=performance.now();for(let i=0;i<80;i++)window.dispatchEvent(new Event('resize'));const synchronousMs=performance.now()-t;
  await frames();
  // Unrelated insertion must not scan the whole career panel for brand marks.
  host=document.createElement('div');host.hidden=true;panel.append(host);
  for(let i=0;i<20;i++)host.append(document.createElement('span'));
  await frames();
  const unrelatedScans=fullScans;
  // Newly inserted branding and subsequent changed text must still be enhanced.
  host.className='r24120-brand';
  const brand=document.createElement('span');brand.className='r251042-brand-mark';brand.textContent='old';host.append(brand);await frames();
  const correct=brand.textContent==='MFW - Manager Football World'&&brand.title===brand.textContent&&brand.getAttribute('aria-label')===brand.textContent;
  brand.textContent='changed';await frames();
  return {events:80,measures,layoutWrites,railWrites,unrelatedScans,fullScans,brandCorrect:correct&&brand.textContent==='MFW - Manager Football World',synchronousMs};
 }finally{layout.disconnect();rail.disconnect();host?.remove();bar.getBoundingClientRect=oldRect;panel.querySelectorAll=oldQuery;}
}"""
try:
 code="""const C=require('./js/r23-career.js'),S=require('./js/r23-slots.js'),Z=require('./js/r24-save-codec.js'),fs=require('fs');const s=C.prepareCurrent(C.unpack(fs.readFileSync('docs/r25-10-33-qa/fixtures/season-25.json','utf8')));const raw=Z.compress(C.pack(s));process.stdout.write(JSON.stringify({key:S.key(1),raw,season:C.seasonNumber(s),bytes:Buffer.byteLength(raw)}));"""
 fixture=json.loads(subprocess.check_output(['node','-e',code],cwd=root))
 report['fixture']={'season':fixture['season'],'compactBytes':fixture['bytes']}
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  for lang,w,h,mobile in [('ro',812,369,True),('en',1366,768,False)]:
   ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,service_workers='block',reduced_motion='reduce')
   try:
    ctx.add_init_script(init.replace('INITIAL',json.dumps({fixture['key']:fixture['raw'],'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'},ensure_ascii=False)))
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
    p=ctx.new_page();p.set_default_timeout(45000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
    cdp=ctx.new_cdp_session(p);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
    started=time.perf_counter();p.goto(origin+'/index.html',wait_until='domcontentloaded')
    p.wait_for_function("()=>window.MFWCareerStorageStatus?.mode()==='indexeddb' && window.mfCanPlay2915?.() && document.querySelectorAll('#r23-entry [data-r23-slot]').length===3",timeout=60000)
    p.locator('#r23-entry [data-r23-slot="1"]').wait_for()
    case={'language':lang,'viewport':[w,h],'cpuThrottle':4,'startupMs':round((time.perf_counter()-started)*1000,1),'sessions':[]};report['profiles'].append(case)
    before=p.evaluate('()=>qaRecords()');assert before[0]['raw'] is not None
    method='tap' if mobile else 'click'
    for cycle in range(2):
     started=time.perf_counter();getattr(p.locator('#r23-entry [data-r23-slot="1"]'),method)();p.locator('.r2482-screen').wait_for()
     session={'cycle':cycle+1,'openMs':round((time.perf_counter()-started)*1000,1),'screens':[]}
     for key in ['home','squad','market','finance','club']:
      started=time.perf_counter();navigate(p,key,method)
      screen=p.locator(f'[data-r2482-screen="{key}"]');screen.wait_for(state='visible')
      g=screen.evaluate("e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,nodes:e.querySelectorAll('*').length}}")
      assert g['width']>0 and g['height']>0
      assert p.evaluate('()=>document.scrollingElement.scrollWidth<=innerWidth+2')
      session['screens'].append({'screen':key,'ms':round((time.perf_counter()-started)*1000,1),**g})
     if cycle==0:
      q=p.evaluate(storm);case['storm']=q
      assert 1<=q['measures']<=3,q
      assert q['layoutWrites']==0 and q['railWrites']==0 and q['unrelatedScans']==0 and q['fullScans']==0 and q['brandCorrect'],q
      p.screenshot(path=str(out.parent/f'{lang}-25-season.png'))
     navigate(p,'close',method);assert p.locator('#r23-panel *').count()==0
     assert p.locator('dialog[open]').count()==0 and p.evaluate('()=>qaRecords()')==before
     cdp.send('HeapProfiler.collectGarbage')
     session['heapAfterCloseBytes']=cdp.send('Runtime.getHeapUsage')['usedSize']
     session['panelNodesAfterClose']=0;case['sessions'].append(session);save()
    # Keep raw profile evidence visible in CI logs as well as the ZIP artifact.
    # This adds no browser work or hardware-specific timing assertion.
    print('FR04E_PROFILE '+json.dumps(case,ensure_ascii=False,separators=(',',':')),flush=True)
    ok(lang+' '+('mobile landscape' if mobile else 'desktop')+': 25-season fixture, repeated navigation at 4x CPU throttle, coalesced resize, scoped brand updates, closed DOM released, confirmed bytes unchanged')
   finally:ctx.close()
  browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:
 save()
 if 'server' in globals():server.shutdown()
