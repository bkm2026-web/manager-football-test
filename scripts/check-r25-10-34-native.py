"""Local-only real-origin IndexedDB/PWA acceptance gate. Never publishes or uses a user profile.
Usage: python3 scripts/check-r25-10-34-native.py ROOT REPORT
"""
import http.server, threading, functools, pathlib, sys, json, os
from playwright.sync_api import sync_playwright
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
r={'status':'RUNNING','checks':[],'errors':[],'limits':'Real loopback HTTP, fresh Chromium profile, no public deployment. Not a physical phone.'}
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
try:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/index.html';r['origin']=url.rsplit('/',1)[0]
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']);ctx=b.new_context(viewport={'width':1366,'height':768},service_workers='allow',accept_downloads=True);p=ctx.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)))
  # Seed the origin before running the new app. No production data.
  p.goto(r['origin']+'/privacy.html',wait_until='domcontentloaded',timeout=12000);raw=(root/'docs/r25-10-33-qa/fixtures/season-10.json').read_text();p.evaluate('r=>localStorage.setItem("mf.r23.1.preview.career",r)',raw)
  p.goto(url,wait_until='domcontentloaded',timeout=12000);p.wait_for_function('window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()',timeout=25000);ok('Native IndexedDB migration completes on real origin')
  get='''()=>new Promise((resolve,reject)=>{const q=indexedDB.open(MFWCareerStorage.DB,1);q.onerror=()=>reject(q.error);q.onsuccess=()=>{const db=q.result,tx=db.transaction(MFWCareerStorage.STORE,"readonly"),read=tx.objectStore(MFWCareerStorage.STORE).get(MFR23Slots.key(1));read.onsuccess=()=>{resolve(read.result);db.close();};read.onerror=()=>reject(read.error);};})'''
  assert p.evaluate(get)=={'raw':raw,'previous':None};assert p.evaluate('()=>MFR23Slots.ids.every(i=>localStorage.getItem(MFR23Slots.key(i))===MFWCareerStorage.POINTER)');ok('Confirmed native record is byte-identical; legacy pointers verified')
  p.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=30000);ok('Real service worker controls the page')
  p.locator('#r23-entry [data-r23-manage-slot="1"]').click();p.locator('[data-r251032-page-button="storage"]').click();p.on('dialog',lambda d:d.accept());p.locator('[data-r23-act="storage-compact"]:visible').click();p.wait_for_function('!MFWCareerStorageStatus.pending()',timeout=30000);record=p.evaluate(get);assert p.evaluate('r=>MFR23Slots.portable(r)',record['raw'])==raw and record['previous']==raw;ok('Native transaction committed compact copy and retained previous revision')
  ctx.set_offline(True);p.reload(wait_until='domcontentloaded',timeout=20000);p.wait_for_function('window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()',timeout=30000);assert p.evaluate(get)==record;ok('Actual offline reload retains native DB bytes')
  assert not r['errors'],r['errors'];r['status']='PASS';ctx.close();b.close()
except Exception as e:
 r['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL';r['failure']=str(e);print(str(e),flush=True)
finally:
 out.write_text(json.dumps(r,indent=2)+'\n')
 if 'server' in globals():server.shutdown()
