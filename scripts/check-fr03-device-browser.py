"""FR03A: real MFW help UI, native IndexedDB; mocked install/StorageManager permissions.
No actual OS install or persistent storage grant is asserted.
"""
import functools
import http.server
import json
import os
import subprocess
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Chromium desktop/mobile landscape; install prompt and storage permission responses simulated; native IndexedDB.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
init="""(() => {
 if(!localStorage.getItem('qa.fr03a.seeded')){
  for(const [k,v] of Object.entries(INITIAL))localStorage.setItem(k,v);
  localStorage.setItem('qa.fr03a.seeded','1');
 }
 const qa=window.qaDevice={requests:0,prompts:0,reads:0,grant:false};
 Object.defineProperty(navigator.storage,'persisted',{configurable:true,value:async()=>{qa.reads++;return qa.grant;}});
 Object.defineProperty(navigator.storage,'persist',{configurable:true,value:async()=>{qa.requests++;return qa.grant;}});
 qa.offer=()=>{
  const e=new Event('beforeinstallprompt',{cancelable:true});
  e.prompt=async()=>{qa.prompts++;return {outcome:'dismissed'};};
  window.dispatchEvent(e);return e.defaultPrevented;
 };
 window.qaRecords=async()=>{
  const keys=MFR23Slots.ids.map(i=>MFR23Slots.key(i));
  const db=await new Promise((ok,err)=>{const r=indexedDB.open(MFWCareerStorage.DB,1);r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error);});
  try{
   return await new Promise((ok,err)=>{
    const tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),values=[];
    keys.forEach((key,i)=>{const r=os.get(key);r.onsuccess=()=>values[i]=r.result;});
    tx.oncomplete=()=>ok(values);tx.onerror=()=>err(tx.error);tx.onabort=()=>err(tx.error);
   });
  }finally{db.close();}
 };
})();"""
try:
 code="""const C=require('./js/r23-career.js'),S=require('./js/r23-slots.js');const s=C.createCurrent({country:'AND',manager:'QA',name:'Device QA',seed:42,color:'#15803d'});process.stdout.write(JSON.stringify({key:S.key(1),raw:C.pack(s)}));"""
 fixture=json.loads(subprocess.check_output(['node','-e',code],cwd=root))
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  for lang,w,h,mobile in [('ro',812,369,True),('en',1366,768,False)]:
   ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,service_workers='block',reduced_motion='reduce')
   try:
    ctx.add_init_script(init.replace('INITIAL',json.dumps({fixture['key']:fixture['raw'],'mf.global.language.v1':lang},ensure_ascii=False)))
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
    p=ctx.new_page();p.set_default_timeout(16000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
    p.goto(origin+'/index.html',wait_until='domcontentloaded')
    helpbtn=p.locator('#r23-entry .r24112-entry-help');helpbtn.wait_for(state='visible')
    p.wait_for_function("()=>MFWCareerStorageStatus.mode()==='indexeddb' && !!window.MFWDevice && !!document.querySelector('#r23-entry [data-fr03-device]') && !document.querySelector('#r23-entry').inert")
    before=p.evaluate('()=>qaRecords()');assert before[0]['raw']==fixture['raw']
    assert p.evaluate('()=>qaDevice.requests===0 && qaDevice.prompts===0')
    click=lambda loc:loc.tap() if mobile else loc.click()
    click(helpbtn)
    dialog=p.locator('#r23-entry dialog.r24112-menu-dialog[open]')
    section=dialog.locator('[data-fr03-device]');assert not section.evaluate('e=>e.open')
    assert dialog.locator('[data-fr03-persist]').is_hidden()
    click(section.locator('summary'))
    p.wait_for_function("()=>MFWDevice.status().storageState==='bestEffort'")
    assert p.evaluate('()=>qaDevice.reads>=1 && qaDevice.requests===0')
    assert p.evaluate('()=>qaDevice.offer()')
    install=section.locator('[data-fr03-install]');install.wait_for(state='visible')
    assert install.inner_text()==('Instalează MFW' if lang=='ro' else 'Install MFW')
    click(install);p.wait_for_function("()=>MFWDevice.status().installState==='dismissed'")
    assert p.evaluate('()=>qaDevice.prompts===1 && !MFWDevice.status().installed')
    assert install.is_hidden()
    assert p.evaluate('()=>qaDevice.offer()')
    install.wait_for(state='visible')
    p.evaluate("()=>window.dispatchEvent(new Event('appinstalled'))")
    p.wait_for_function("()=>MFWDevice.status().installed")
    assert install.is_hidden()
    persist=section.locator('[data-fr03-persist]');click(persist)
    p.wait_for_function("()=>MFWDevice.status().storageState==='denied'")
    assert p.evaluate('()=>qaDevice.requests===1')
    p.evaluate('()=>qaDevice.grant=true')
    click(persist);p.wait_for_function("()=>MFWDevice.status().storageState==='granted'")
    assert persist.is_hidden() and p.evaluate('()=>qaDevice.requests===2')
    assert p.evaluate('()=>qaRecords()')==before
    geometry=dialog.evaluate('e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,overflowX:e.scrollWidth-e.clientWidth}}')
    assert geometry['x']>=-2 and geometry['y']>=-2 and geometry['right']<=w+2 and geometry['bottom']<=h+2 and geometry['overflowX']<=2,geometry
    p.screenshot(path=str(out.parent/f'{lang}-device.png'))
    click(dialog.locator(':scope > header > button'));dialog.wait_for(state='hidden')
    assert helpbtn.is_visible()
    ok(lang+' '+('mobile landscape' if mobile else 'desktop')+': compact help, explicit install dismissal, confirmed install event, permission denied/granted, confirmed career unchanged')
   finally:ctx.close()
  browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:
 save()
 if 'server' in globals():server.shutdown()
