"""FR03B: actual service workers/cache and IndexedDB on local HTTP.
Two coherent releases built from current source, deliberately incomplete update.
No physical installation or public deployment claim.
"""
import functools
import http.server
import json
import os
import subprocess
import sys
import threading
import hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Real Chromium service workers and IndexedDB on loopback; synthetic successor release, not deployed HTTPS or physical Android.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
code="""import {readPwaRelease,pwaAssets,formatPwaWorkerBlock} from './scripts/pwa-release.mjs';
import {readFileSync} from 'node:fs';
const r=readPwaRelease('.'),next=r+'-qa-next',changed={};
for(const p of ['index.html','start.html','manifest.webmanifest'])changed[p]=readFileSync(p,'utf8').replaceAll(r,next);
changed['sw.js']=readFileSync('sw.js','utf8').replace(/\\/\\/ BEGIN GENERATED PWA RELEASE\\n[\\s\\S]*?\\/\\/ END GENERATED PWA RELEASE/,()=>formatPwaWorkerBlock(next,p=>changed[p]??readFileSync(p)));
process.stdout.write(JSON.stringify({r,next,changed}));"""
release=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=root))
mode={'version':'current','broken':False}
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  name=self.path.split('?')[0].lstrip('/') or 'index.html'
  if mode['version']=='next' and mode['broken'] and name=='index.html':
   self.send_error(503);return
  if mode['version']=='next' and name in release['changed']:
   data=release['changed'][name].encode('utf-8')
   self.send_response(200);self.send_header('Content-Type','application/javascript' if name.endswith('.js') else 'application/manifest+json' if name.endswith('.webmanifest') else 'text/html;charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
  super().do_GET()
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
init="""(() => {
 if(!localStorage.getItem('qa.fr03b.seeded')){
  for(const [k,v] of Object.entries(INITIAL))localStorage.setItem(k,v);
  localStorage.setItem('qa.fr03b.seeded','1');
 }
 window.qaRecords=async()=>{
  const keys=MFR23Slots.ids.map(i=>MFR23Slots.key(i));
  const db=await new Promise((ok,err)=>{const r=indexedDB.open(MFWCareerStorage.DB,1);r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error);});
  try{return await new Promise((ok,err)=>{
   const tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),values=[];
   keys.forEach((key,i)=>{const r=os.get(key);r.onsuccess=()=>values[i]=r.result;});
   tx.oncomplete=()=>ok(values);tx.onerror=()=>err(tx.error);tx.onabort=()=>err(tx.error);
  });}finally{db.close();}
 };
})();"""
def ready(p,version,offline=False):
 p.wait_for_function("(r)=>document.querySelector('meta[name=mf-release]')?.content===r && window.MFWCareerStorageStatus?.mode()==='indexeddb' && window.mfCanPlay2915?.() && !!navigator.serviceWorker.controller",arg=version,timeout=60000)
 p.locator('#r23-entry .r24112-entry-help').wait_for(state='visible')
def records(p):return p.evaluate('()=>qaRecords()')
try:
 code2="""const C=require('./js/r23-career.js'),S=require('./js/r23-slots.js');const make=seed=>C.pack(C.createCurrent({country:'AND',manager:'QA',name:'PWA QA '+seed,seed,color:'#15803d'}));process.stdout.write(JSON.stringify(Object.fromEntries(S.ids.map(i=>[S.key(i),make(i+40)]))));"""
 fixture=json.loads(subprocess.check_output(['node','-e',code2],cwd=root))
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  ctx=browser.new_context(viewport={'width':812,'height':369},has_touch=True,is_mobile=True,service_workers='allow',reduced_motion='reduce')
  ctx.add_init_script(init.replace('INITIAL',json.dumps(fixture,ensure_ascii=False)))
  ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
  p=ctx.new_page();p.set_default_timeout(20000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
  p.goto(origin+'/index.html',wait_until='domcontentloaded');ready(p,release['r'])
  p.wait_for_function("()=>MFWRelease.status().state==='ready'",timeout=60000)
  before=records(p);assert [x['raw'] for x in before]==list(fixture.values())
  ctx.set_offline(True);p.reload(wait_until='domcontentloaded');ready(p,release['r'],True)
  assert records(p)==before
  p.locator('#r23-entry [data-r23-slot="1"]').tap();p.locator('.r2482-screen').wait_for()
  assert records(p)==before
  from mfw_cx_navigation import decide, navigate
  navigate(p,'close','tap');assert records(p)==before
  ok('Offline reload and open/close of actual career preserve all three confirmed records')
  ctx.set_offline(False);mode.update(version='next',broken=True)
  # Capture the real installing worker and wait until the rejected install becomes redundant.
  p.evaluate("""async()=>{const r=await navigator.serviceWorker.getRegistration();window.qaRejected=false;r.addEventListener('updatefound',()=>{const w=r.installing;if(w)w.addEventListener('statechange',()=>{if(w.state==='redundant')window.qaRejected=true;});});try{await r.update();}catch(e){window.qaRejected=true;}}""")
  p.wait_for_function('()=>qaRejected',timeout=60000)
  assert p.evaluate("async()=>!(await navigator.serviceWorker.getRegistration()).waiting")
  ctx.set_offline(True);p.reload(wait_until='domcontentloaded');ready(p,release['r'],True);assert records(p)==before
  ok('Incomplete candidate rejected; prior verified release remains offline playable')
  ctx.set_offline(False);mode['broken']=False
  p.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();}")
  p.wait_for_function("async()=>!!(await navigator.serviceWorker.getRegistration()).waiting",timeout=60000)
  p.wait_for_function("()=>MFWRelease.status().waiting")
  p.locator('#r23-entry [data-r23-slot="1"]').tap();p.locator('.r2482-screen').wait_for()
  assert p.evaluate("()=>MFWRelease.apply()")==False
  assert p.evaluate("()=>MFWRelease.status().waiting")
  navigate(p,'close','tap')
  p.locator('#r23-entry .r24112-entry-help').tap()
  p.locator('dialog.r24112-menu-dialog[open] [data-r25105-update]').tap()
  decide(p,False)
  assert records(p)==before and p.evaluate("()=>MFWRelease.status().waiting")
  p.locator('#r23-entry .r24112-entry-help').tap()
  p.locator('dialog.r24112-menu-dialog[open] [data-r25105-update]').tap()
  decide(p,True)
  ready(p,release['next'])
  assert records(p)==before
  ctx.set_offline(True);p.reload(wait_until='domcontentloaded');ready(p,release['next'],True);assert records(p)==before
  ok('Explicit update blocks active career; coherent successor activates from help; all three records survive offline restart')
  p.screenshot(path=str(out.parent/'offline-successor.png'))
  ctx.close();browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:
 save()
 if 'server' in globals():server.shutdown()
