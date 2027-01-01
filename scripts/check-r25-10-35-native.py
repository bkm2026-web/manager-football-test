"""Real-origin release gate on a disposable Chromium profile. No public deploy.
python3 scripts/check-r25-10-35-native.py ROOT ZIP33 ZIP34 REPORT
Exit 0 = local native pass; 1 = fail; 2 = environment blocked. Android/HTTPS
installation still requires operator acceptance. Never use a personal profile.
"""
import argparse, functools, hashlib, http.server, json, os, re, subprocess, tempfile, threading, time, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('root',type=Path);ap.add_argument('zip33',type=Path);ap.add_argument('zip34',type=Path);ap.add_argument('report',type=Path)
ap.add_argument('--chromium',default=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'))
a=ap.parse_args();root=a.root.resolve();out=a.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
r={'status':'RUNNING','checks':[],'errors':[],'limits':'Disposable local Chromium, real loopback HTTP and native APIs; no public origin, no Android/PWA install UI acceptance.','physicalReleaseGate':'HOLD'}
keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
sha=lambda b:hashlib.sha256(b).hexdigest()
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);persist();print('PASS '+s,flush=True)
def stage_archive(src,dest,suffix):
 with zipfile.ZipFile(src) as z:
  worker=z.read('sw.js');code=worker.decode();release=json.loads(re.search(r'const RELEASE = ("[^"]+");',code)[1]);assert release.endswith(suffix),release
  inventory=json.loads(re.search(r'const ASSET_HASHES = (\{[\s\S]*?\});',code)[1]);dest.mkdir()
  for name,digest in inventory.items():
   assert not Path(name).is_absolute() and '..' not in Path(name).parts;data=z.read(name);assert sha(data)==digest,name
   target=dest/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
  (dest/'sw.js').write_bytes(worker)
  for name in ['start2917p1.html','fonts/Barlow/OFL.txt','fonts/BigShoulders/OFL.txt']:
   if name in z.namelist():target=dest/name;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(z.read(name))
  return {'release':release,'cacheAssets':len(inventory), 'files':len([x for x in dest.rglob('*') if x.is_file()])}

def close_panel(p):
 for _ in range(10):
  if not p.locator('dialog[open]').count():break
  p.keyboard.press('Escape')
 loc=p.locator('.r251032-career-rail [data-r23-act="close"]')
 if not loc.count():loc=p.locator('#r23-panel .r23-top [data-r23-act="close"]')
 loc.click();p.locator('#r23-entry').wait_for(state='visible')

def ready(p,suffix,db=False):
 p.wait_for_function('s=>document.querySelector(\'meta[name="mf-release"]\')?.content.endsWith(s)',arg=suffix,timeout=60000)
 p.wait_for_function('()=>window.mfCanPlay2915?.() && document.querySelector(\'#r23-entry [data-r23-manage-slot="1"]\')',timeout=60000)
 if db:p.wait_for_function('()=>window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()',timeout=60000)
 p.wait_for_function('()=>!!navigator.serviceWorker.controller && MFWRelease.status().state==="ready"',timeout=60000)

def records(p):
 # Read actual committed records, not the in-memory vault adapter.
 return p.evaluate('''ks=>new Promise((resolve,reject)=>{const q=indexedDB.open(MFWCareerStorage.DB,1);q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.transaction.abort();q.onsuccess=()=>{const db=q.result,tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),rows=[];for(const k of ks){const x=os.get(k);x.onsuccess=()=>rows.push([k,x.result]);}tx.oncomplete=()=>{db.close();resolve(ks.map(k=>rows.find(x=>x[0]===k)?.[1]));};tx.onabort=()=>{db.close();reject(tx.error);};};})''',keys)

def check_portable(p,rows,expected):
 # Hash the actual portable content after reading native committed storage.
 actual=p.evaluate('''async rows=>Promise.all(rows.map(async x=>x?.raw==null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(x.raw))))).map(b=>b.toString(16).padStart(2,'0')).join('')))''',rows)
 assert actual==expected,(actual,expected)

def setup_page(ctx):
 p=ctx.new_page();p.set_default_timeout(60000);p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept());return p

def activate(p,suffix):
 p.evaluate('()=>MFWRelease.check()');p.wait_for_function('()=>MFWRelease.status().waiting',timeout=90000)
 # Actual application's explicit update path, including writer/idle checks.
 assert p.evaluate('()=>MFWRelease.apply()') is True
 ready(p,suffix,True)

try:
 with tempfile.TemporaryDirectory(prefix='mfw-native-gate-') as tmp:
  work=Path(tmp);stages=[work/f'r{i}' for i in [33,34,35]]
  r['staging']=[stage_archive(a.zip33,stages[0],'r25.10.33'),stage_archive(a.zip34,stages[1],'r25.10.34')]
  build=subprocess.run(['node',str(root/'scripts/build-r25-10-27-staging.mjs'),str(root),str(stages[2])],check=True,capture_output=True,text=True);meta=json.loads(build.stdout);assert meta['release'].endswith('r25.10.35');r['staging'].append({'release':meta['release'],'cacheAssets':len(json.loads(re.search(r'const ASSET_HASHES = (\{[\s\S]*?\});',(stages[2]/'sw.js').read_text())[1])), 'files':meta['files']})
  # Staging dirs contain only the app. QA fixtures never served by the HTTP server.
  fixtures=[root/f'docs/r25-10-33-qa/fixtures/season-{i}.json' for i in [10,25,50]];expected=[sha(x.read_bytes()) for x in fixtures]
  compact=[]
  for f in fixtures:
   c=subprocess.run(['node','-e',"const fs=require('fs'),Z=require(process.argv[1]);process.stdout.write(Z.compress(fs.readFileSync(process.argv[2],'utf8')));",str(root/'js/r24-save-codec.js'),str(f)],check=True,capture_output=True,text=True).stdout;compact.append(c)
  current=[stages[0]]
  class Handler(http.server.SimpleHTTPRequestHandler):
   def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(current[0]),**kwargs)
   def log_message(self,*args):pass
   def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}';r['origin']=origin
  try:
   with sync_playwright() as pw:
    def launch():
     ctx=pw.chromium.launch_persistent_context(str(work/'profile'),headless=True,executable_path=a.chromium,viewport={'width':1366,'height':768},accept_downloads=True,service_workers='allow',args=['--no-sandbox','--disable-background-networking']);ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort());return ctx
    ctx=launch();p=setup_page(ctx);r['browser']=p.evaluate('navigator.userAgent');persist()
    p.goto(origin+'/privacy.html',wait_until='domcontentloaded',timeout=15000)
    t=time.perf_counter();seeded=p.evaluate('''([ks,raws])=>{let n=0;for(let i=0;i<ks.length;i++){try{localStorage.setItem(ks[i],raws[i]);n++;}catch(e){if(i!==2||e.name!=="QuotaExceededError")throw e;break;}}return n;}''',[keys,compact]);assert seeded in [2,3];r['seededLegacySlots']=seeded
    p.goto(origin+'/index.html',wait_until='domcontentloaded',timeout=30000);ready(p,'r25.10.33');r['boot33Ms']=round((time.perf_counter()-t)*1000);assert p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',keys)==compact[:seeded]+[None]*(3-seeded);ok('Native .33 legacy storage and Service Worker ready, exact compact inputs')
    current[0]=stages[1];t=time.perf_counter();activate(p,'r25.10.34');r['migrationUpdateMs']=round((time.perf_counter()-t)*1000);rows=records(p);assert [x['raw'] for x in rows]==compact[:seeded]+[None]*(3-seeded);assert all(x['previous'] is None for x in rows);assert p.evaluate('ks=>ks.every(k=>localStorage.getItem(k)===MFWCareerStorage.POINTER)',keys);ok('Actual .33 to .34 update and atomic native migration, no byte changes')
    if seeded==2:
     p.locator('#r23-entry [data-r23-manage-slot="3"]').click();p.locator('[data-r23-import]').set_input_files(str(fixtures[2]));p.wait_for_function('()=>!MFWCareerStorageStatus.pending() && MFWCareerBackup.available()');close_panel(p)
    check_portable(p,records(p),expected);ok('Three mature careers confirmed in native IndexedDB (10/25/50 seasons)')
    before=records(p);current[0]=stages[2];activate(p,'r25.10.35');assert records(p)==before;ok('Actual .34 to .35 explicit PWA update retains all active and prior records')
    other=setup_page(ctx);other.goto(origin+'/index.html',wait_until='domcontentloaded');other.locator('#mfw-writer-block[open]').wait_for(state='visible');assert not other.evaluate('()=>mfCanPlay2915()');assert records(p)==before;other.close();ok('Native second-tab writer exclusion')
    p.locator('#r23-entry [data-r23-slot="3"]').click();p.locator('.r2482-screen').wait_for(state='visible');p.locator('.r251032-career-rail [data-r23-tab="table"]').click();p.locator('[data-r2482-screen="table"]').wait_for(state='visible');close_panel(p);assert records(p)==before;ok('Mature 50-season navigation is read-only')
    ctx.set_offline(True);p.reload(wait_until='domcontentloaded',timeout=60000);ready(p,'r25.10.35',True);assert records(p)==before;ok('Real offline reload via native Service Worker and IndexedDB')
    p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="match"]').click();p.locator('[data-r23-act="bye"]:visible').first.wait_for(state='visible');expected_next=p.evaluate('r=>MFR23Career.pack(MFR23Career.commandCurrent(MFR23Slots.decode(r),{type:"bye"}))',before[0]['raw']);p.locator('[data-r23-act="bye"]:visible').first.click();p.wait_for_function('()=>!MFWCareerStorageStatus.pending()');after=records(p);assert after[0]['previous']==before[0]['raw'];assert after[1:]==before[1:];check_portable(p,after,[sha(expected_next.encode()),*expected[1:]]);close_panel(p);ok('Offline sporting command committed, previous copy retained and other slots untouched')
    ctx.close();ctx=launch();ctx.set_offline(True);p=setup_page(ctx);p.goto(origin+'/index.html',wait_until='domcontentloaded',timeout=60000);ready(p,'r25.10.35',True);assert records(p)==after;ok('Native browser process/profile restart retains offline progress')
    p.locator('#r23-entry [data-r23-manage-slot="1"]').click();p.locator('[data-r251032-page-button="restore"]').click()
    with p.expect_download(timeout=60000) as ev:p.locator('[data-r23-act="backup-previous"]:visible').click()
    assert sha(Path(ev.value.path()).read_bytes())==expected[0];ok('Actual download of prior confirmed portable JSON')
    p.locator('[data-r23-act="recover-previous"]:visible').click();p.wait_for_function('()=>!MFWCareerStorageStatus.pending()');restored=records(p);assert restored[0]=={'raw':before[0]['raw'],'previous':after[0]['raw']};assert restored[1:]==before[1:];check_portable(p,restored,expected);ok('Confirmed native recovery preserves all three careers')
    assert not r['errors'],r['errors'];r['estimate']=p.evaluate('()=>navigator.storage.estimate()');ctx.close();r['status']='PASS'
  finally:server.shutdown();server.server_close()
except Exception as e:
 r['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL';r['failure']=str(e);print(str(e),flush=True)
finally:persist()
raise SystemExit({'PASS':0,'BLOCKED':2}.get(r['status'],1))
