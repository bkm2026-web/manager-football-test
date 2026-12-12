"""A01 supplementary: import actual prior CI exports into fresh native profiles.
No production data, no .33/.34 historical chain or physical Android claim.
"""
import argparse, hashlib, http.server, json, os, re, subprocess, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('root',type=Path)
ap.add_argument('evidence',type=Path)
ap.add_argument('out',type=Path)
a=ap.parse_args()
root,evidence,out=a.root.resolve(),a.evidence.resolve(),a.out.resolve()
out.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','candidate':'c22e0d93cb6df6c762ab8002096311b057814d18','release':'3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa1','sourceRun':49012238463,'sourceArtifact':16633630552,'scope':'Independent imports from actual CI synthetic portable exports, native loopback Chromium, two clean profiles; physical gate OPEN','checks':[],'slots':[],'pageErrors':[]}
def persist():(out/'report.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label,**kw):
 report['checks'].append(dict(label=label,**kw));persist();print('PASS '+label+' '+json.dumps(kw),flush=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
expected=['84a46135969f76a3f70e0790ba7dfdfd458f8abcc146b4fc99774070c8352495','0574752d65302d15021b7e2f89200b3607d40fc15e3e9550213b37b546523819','ec2c60392b66c9bd3b58daf1dd4d2bdce23e84dc5a447c5815c85245e0d2606e']
files=[evidence/'exports'/f'before-rollback-slot-{i}.json' for i in (1,2,3)]
keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
def records(p):
 return p.evaluate("""ks=>new Promise((resolve,reject)=>{const q=indexedDB.open(MFWCareerStorage.DB,1);
 q.onerror=()=>reject(q.error);q.onupgradeneeded=()=>q.transaction.abort();q.onsuccess=()=>{const db=q.result,tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),rows=[];
 for(const k of ks){const x=os.get(k);x.onsuccess=()=>rows.push([k,x.result]);}tx.oncomplete=()=>{db.close();resolve(ks.map(k=>rows.find(x=>x[0]===k)?.[1]));};tx.onabort=()=>{db.close();reject(tx.error);};};})""",keys)
def digests(p,rows):
 return p.evaluate("""async rows=>Promise.all(rows.map(async x=>x?.raw==null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(x.raw))))).map(b=>b.toString(16).padStart(2,'0')).join('')))""",rows)
def ready(p):
 p.wait_for_function('s=>document.querySelector(\'meta[name="mf-release"]\')?.content===s',arg=report['release'],timeout=60000)
 p.wait_for_function('()=>window.mfCanPlay2915?.() && document.querySelector(\'#r23-entry [data-r23-manage-slot="1"]\')',timeout=60000)
 p.wait_for_function('()=>window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()',timeout=60000)
 p.wait_for_function('()=>!!navigator.serviceWorker.controller && MFWRelease.status().state==="ready"',timeout=60000)
def close(p):
 for _ in range(10):
  if not p.locator('dialog[open]').count():break
  p.keyboard.press('Escape')
 loc=p.locator('.r251032-career-rail [data-r23-act="close"]')
 if not loc.count():loc=p.locator('#r23-panel .r23-top [data-r23-act="close"]')
 loc.click();p.locator('#r23-entry').wait_for(state='visible')
try:
 source=json.loads((evidence/'report.json').read_text())
 assert [e['sha256'] for e in source['exports']]==expected
 assert [sha(f.read_bytes()) for f in files]==expected
 assert subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()==report['candidate']
 ok('Actual exported backups match original CI evidence and fixed candidate SHA')
 with tempfile.TemporaryDirectory(prefix='mfw-independent-import-') as tmp,sync_playwright() as pw:
  work=Path(tmp);stage=work/'stage'
  build=json.loads(subprocess.check_output(['node',str(root/'scripts/build-r25-10-27-staging.mjs'),str(root),str(stage)],text=True))
  assert build['release']==report['release'] and build['files']==82
  class Handler(http.server.SimpleHTTPRequestHandler):
   def __init__(self,*args,**kw):super().__init__(*args,directory=str(stage),**kw)
   def log_message(self,*args):pass
   def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
  server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
  threading.Thread(target=server.serve_forever,daemon=True).start()
  origin=f'http://127.0.0.1:{server.server_port}'
  try:
   for mode in ('standard','compact'):
    profile=work/f'profile-{mode}'
    def launch():
     ctx=pw.chromium.launch_persistent_context(str(profile),headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),viewport={'width':1366,'height':768},accept_downloads=True,service_workers='allow',args=['--no-sandbox','--disable-background-networking'])
     ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
     for old in ctx.pages:old.close()
     p=ctx.new_page();p.set_default_timeout(60000)
     p.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
     p.on('dialog',lambda d:d.accept())
     return ctx,p
    ctx,p=launch()
    try:
     p.goto(origin+'/index.html',wait_until='domcontentloaded');ready(p)
     report['browser']=p.evaluate('navigator.userAgent')
     assert all(x=={'raw':None,'previous':None} for x in records(p))
     ok('Fresh native profile starts empty',mode=mode)
     for i,f in enumerate(files,1):
      before=records(p);t=time.monotonic()
      p.locator(f'#r23-entry [data-r23-manage-slot="{i}"]').click()
      # The application deliberately hides its native select and exposes a
      # real accessible picker. Choose through the user-facing dialog.
      select=p.locator('#r23-panel select[data-r247b-import-compact]')
      option_text=select.locator(f'option[value="{mode}"]').text_content().strip()
      trigger=p.locator('#r23-panel select[data-r247b-import-compact] + button.r251031-picker-trigger')
      trigger.wait_for(state='visible')
      trigger.click()
      picker=p.locator('dialog.r251031-picker[open]')
      picker.wait_for(state='visible')
      options=picker.locator('.r251031-picker-grid > button.r251031-option')
      snapshot=options.evaluate_all("""es=>es.map(e=>({text:e.textContent.trim(),pressed:e.getAttribute('aria-pressed'),disabled:e.disabled,before:getComputedStyle(e,'::before').content,visible:!!e.getClientRects().length}))""")
      report.setdefault('pickerDiagnostics',[]).append({'mode':mode,'slot':i,'requestedText':option_text,'options':snapshot,'aria':picker.aria_snapshot()})
      persist()
      # The selected option may include a generated checkmark in its accessible
      # name. Match its exact real label, then use an ordinary visible click.
      option=options.filter(has_text=re.compile(r'^\s*'+re.escape(option_text)+r'\s*
      assert select.input_value()==mode, 'Visible picker did not select the requested storage representation'
      p.locator('[data-r23-import]').set_input_files(str(f))
      p.locator('.r251032-career-rail').wait_for(state='visible')
      p.wait_for_function('()=>!MFWCareerStorageStatus.pending()')
      after=records(p)
      assert all(after[j]==before[j] for j in range(3) if j!=i-1)
      assert after[i-1]['previous'] is None
      assert digests(p,after)[i-1]==expected[i-1]
      assert p.evaluate('r=>MFR23Slots.isCompact(r)',after[i-1]['raw'])==(mode=='compact')
      close(p);assert records(p)==after
      row={'mode':mode,'slot':i,'sha256':expected[i-1],'bytes':f.stat().st_size,'importMs':round((time.monotonic()-t)*1000)}
      report['slots'].append(row);ok('Independent UI import and exact record isolation',**row)
     rows=records(p);assert digests(p,rows)==expected
     for i in range(1,4):
      p.locator(f'#r23-entry [data-r23-manage-slot="{i}"]').click()
      p.locator('[data-r251032-page-button="overview"]').click()
      with p.expect_download(timeout=60000) as ev:p.locator('[data-r251032-page="overview"] [data-r23-act="export"]:visible').click()
      assert sha(Path(ev.value.path()).read_bytes())==expected[i-1]
      close(p);assert records(p)==rows
     ok('Three real UI re-exports match source bytes',mode=mode)
     ctx.set_offline(True);p.reload(wait_until='domcontentloaded');ready(p);assert records(p)==rows
     ok('Offline reload retains three imported careers',mode=mode)
    finally:ctx.close()
    ctx,p=launch()
    try:
     ctx.set_offline(True);p.goto(origin+'/index.html',wait_until='domcontentloaded');ready(p)
     assert records(p)==rows and digests(p,records(p))==expected
     ok('Offline process/profile restart retains exact imported records',mode=mode)
    finally:ctx.close()
  finally:server.shutdown();server.server_close()
 assert len(report['slots'])==6 and not report['pageErrors'],report['pageErrors']
 report['status']='PASS'
except Exception as e:
 report['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL'
 report['failure']=str(e);print(report['status'],str(e),flush=True)
finally:persist()
raise SystemExit({'PASS':0,'BLOCKED':2}.get(report['status'],1))
))
      assert option.count()==1, (option_text,snapshot)
      assert option.is_visible() and option.is_enabled(),(option_text,snapshot)
      option.click(timeout=10000)
      picker.wait_for(state='hidden')
      assert select.input_value()==mode, 'Visible picker did not select the requested storage representation'
      p.locator('[data-r23-import]').set_input_files(str(f))
      p.locator('.r251032-career-rail').wait_for(state='visible')
      p.wait_for_function('()=>!MFWCareerStorageStatus.pending()')
      after=records(p)
      assert all(after[j]==before[j] for j in range(3) if j!=i-1)
      assert after[i-1]['previous'] is None
      assert digests(p,after)[i-1]==expected[i-1]
      assert p.evaluate('r=>MFR23Slots.isCompact(r)',after[i-1]['raw'])==(mode=='compact')
      close(p);assert records(p)==after
      row={'mode':mode,'slot':i,'sha256':expected[i-1],'bytes':f.stat().st_size,'importMs':round((time.monotonic()-t)*1000)}
      report['slots'].append(row);ok('Independent UI import and exact record isolation',**row)
     rows=records(p);assert digests(p,rows)==expected
     for i in range(1,4):
      p.locator(f'#r23-entry [data-r23-manage-slot="{i}"]').click()
      p.locator('[data-r251032-page-button="overview"]').click()
      with p.expect_download(timeout=60000) as ev:p.locator('[data-r251032-page="overview"] [data-r23-act="export"]:visible').click()
      assert sha(Path(ev.value.path()).read_bytes())==expected[i-1]
      close(p);assert records(p)==rows
     ok('Three real UI re-exports match source bytes',mode=mode)
     ctx.set_offline(True);p.reload(wait_until='domcontentloaded');ready(p);assert records(p)==rows
     ok('Offline reload retains three imported careers',mode=mode)
    finally:ctx.close()
    ctx,p=launch()
    try:
     ctx.set_offline(True);p.goto(origin+'/index.html',wait_until='domcontentloaded');ready(p)
     assert records(p)==rows and digests(p,records(p))==expected
     ok('Offline process/profile restart retains exact imported records',mode=mode)
    finally:ctx.close()
  finally:server.shutdown();server.server_close()
 assert len(report['slots'])==6 and not report['pageErrors'],report['pageErrors']
 report['status']='PASS'
except Exception as e:
 report['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL'
 report['failure']=str(e);print(report['status'],str(e),flush=True)
finally:persist()
raise SystemExit({'PASS':0,'BLOCKED':2}.get(report['status'],1))
