"""U07: exact pinned Prod R22 -> staged current release on one disposable HTTP origin.
Real Chromium IndexedDB and service workers, old engine-generated save; no user data or real Drive.
Usage: python scripts/check-r22-transition-browser.py R22_ROOT STAGE_ROOT REPORT
"""
import functools
import gzip
import http.server
import json
import os
import re
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, decide

old, candidate, out = map(lambda x: Path(x).resolve(), sys.argv[1:4])
out.parent.mkdir(parents=True, exist_ok=True)
report = {'status':'RUNNING','checks':[],'errors':[],
          'limits':'Headless loopback Chromium, disposable old career and seeded valid R22-format fallback; no physical device, real Google Drive or public HTTPS.'}
def save():
    out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):
    report['checks'].append(label)
    print('PASS '+label,flush=True)
    save()
def release(root):
    return re.search(r'name="mf-release"\s+content="([^"]+)"',(root/'index.html').read_text()).group(1)
r22, current = release(old), release(candidate)
assert r22.endswith('-r22') and r22 != current
report.update(r22=r22,current=current)
serving = {'root':old}
class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(serving['root']),**kwargs)
    def log_message(self,*args): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

# Read actual records without opening a new DB or modifying any existing bytes.
snapshot_js = """async ([dbName,storeName])=>{
 const names=await indexedDB.databases();
 if(!names.some(x=>x.name===dbName))return null;
 const db=await new Promise((ok,err)=>{const r=indexedDB.open(dbName);r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error);});
 try{
  const [keys,values]=await new Promise((ok,err)=>{
   const tx=db.transaction(storeName,'readonly'),s=tx.objectStore(storeName),k=s.getAllKeys(),v=s.getAll();
   tx.oncomplete=()=>ok([k.result,v.result]);tx.onerror=()=>err(tx.error);tx.onabort=()=>err(tx.error);
  });
  const result=[];
  for(let i=0;i<keys.length;i++){
   const v=values[i],bytes=v instanceof Blob?await v.arrayBuffer():v instanceof ArrayBuffer?v:ArrayBuffer.isView(v)?v:new TextEncoder().encode(typeof v==='string'?v:JSON.stringify(v));
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(x=>x.toString(16).padStart(2,'0')).join('');
   result.push([keys[i],digest,bytes.byteLength]);
  }
  return result;
 }finally{db.close();}
}"""
legacy_keys=['manager-fotbal-v1','manager-fotbal-slot']
for i in range(1,7):
    k='manager-fotbal-v2'+('' if i==1 else '-s'+str(i))
    legacy_keys.extend([k,k+'-fallback176'])
def legacy_local(p):
    return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',legacy_keys)
def legacy_db(p): return p.evaluate(snapshot_js,['manager-fotbal-e12','careers'])
def current_db(p): return p.evaluate(snapshot_js,['mfw-current-careers','confirmed'])
def fingerprint(p):
    return p.evaluate('()=>({name:state.teams[0].name,country:state.country,season:state.season,step:state.stepN,budget:state.club.budget,ids:state.squad.map(x=>x.id),slot})')
def ready_current(p):
    p.wait_for_function("(r)=>document.querySelector('meta[name=mf-release]')?.content===r && window.MFWCareerStorageStatus?.mode()==='indexeddb' && window.mfCanPlay2915?.() && !!navigator.serviceWorker.controller",arg=current,timeout=60000)
    p.locator('#r23-entry .r24112-entry-help').wait_for(state='visible')
def ready_old(p,rel,career=True):
    p.wait_for_function("(r)=>document.querySelector('meta[name=mf-release]')?.content===r && window.mfCanPlay2915?.() && !!navigator.serviceWorker.controller && !!saveDB",arg=rel,timeout=60000)
    if career:
        p.wait_for_function('()=>!!state && Array.isArray(state.squad)',timeout=60000)
def offer_update(p,root):
    serving['root']=root
    p.evaluate('async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();}')
    p.wait_for_function('async()=>!!(await navigator.serviceWorker.getRegistration()).waiting',timeout=60000)

save()
try:
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}'
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
        ctx=browser.new_context(viewport={'width':1366,'height':768},locale='ro-RO',service_workers='allow',reduced_motion='reduce',accept_downloads=True)
        ctx.add_init_script("if(!localStorage.getItem('mf.global.language.v1'))localStorage.setItem('mf.global.language.v1','ro')")
        ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        p=ctx.new_page()
        p.set_default_timeout(30000)
        p.on('pageerror',lambda e:report['errors'].append(str(e)))
        p.on('dialog',lambda d:d.accept())
        p.goto(origin+'/index.html',wait_until='domcontentloaded')
        ready_old(p,r22,False)
        p.evaluate("""async()=>{
         selectedChallenge='normal';slot=1;
         newGame('R22 Transition QA',false,'România','accesibil',4);
         runStep();validateSave(state);await mfAwaitLocal2915();render();
        }""")
        expected=fingerprint(p)
        assert expected['name']=='R22 Transition QA' and expected['slot']==1 and expected['ids']
        # A second, valid old-format copy in the historical local fallback slot.
        fallback_size=p.evaluate("""async()=>{
         const code=await exportCode177(),copy=await decodeCode177(code);
         validateSave(copy);if(!code.startsWith('MFZ1:'))throw Error('Missing compressed legacy export');
         const k=slotKey(2),raw='gz176:'+code.slice(5);
         localStorage.setItem(k+'-fallback176','1');localStorage.setItem(k,raw);
         if(localStorage.getItem(k)!==raw)throw Error('Fallback write not confirmed');
         return raw.length;
        }""")
        old_db,old_local=legacy_db(p),legacy_local(p)
        assert old_db and any(row[0]==1 for row in old_db)
        assert current_db(p) is None
        report.update(legacyFingerprint=expected,legacyFallbackUnits=fallback_size,legacyRecords=old_db)
        ok('Exact R22 runtime creates and confirms actual IndexedDB career and valid old-format fallback export')
        offer_update(p,candidate)
        p.get_by_role('button',name='Actualizează',exact=True).click()
        ready_current(p)
        assert legacy_db(p)==old_db and legacy_local(p)==old_local
        assert p.locator('#r23-entry .r249-empty').count()==3
        ok('Explicit R22 worker update reaches candidate; all legacy storage bytes remain identical and current slots start separate')
        # Create a new current career through the actual founder UI.
        p.locator('#r23-entry [data-r23-slot="1"]').click()
        founder=p.locator('#r23-found')
        founder.locator('input[name=manager]').fill('Transition QA')
        founder.locator('input[name=name]').fill('Advanced Transition QA')
        founder.locator('button[type=submit]').click()
        p.locator('.r2482-screen').wait_for(state='visible')
        p.wait_for_function('()=>!MFWCareerStorageStatus.pending()')
        navigate(p,'close','click')
        ready_current(p)
        saved_current=current_db(p)
        assert p.locator('#r23-entry .r249-saved').count()==1
        assert legacy_db(p)==old_db and legacy_local(p)==old_local
        ok('New Advanced career saved through founder UI without touching any R22 record')
        ctx.set_offline(True)
        p.reload(wait_until='domcontentloaded')
        ready_current(p)
        assert current_db(p)==saved_current and legacy_db(p)==old_db and legacy_local(p)==old_local
        p.locator('#r23-entry .r24112-entry-help').click()
        # UX-03b: existing bookmarks remain separate from the current menus.
        help_dialog=p.locator('#r23-entry dialog.r24112-menu-dialog[open]')
        assert help_dialog.is_visible() and 'R22' not in help_dialog.inner_text()
        assert help_dialog.locator('[data-mfw-r22-open],a[href*="recovery=1"]').count()==0
        p.goto(origin+'/index.html?recovery=1',wait_until='domcontentloaded')
        ready_old(p,current)
        assert p.evaluate("()=>new URLSearchParams(location.search).get('recovery')")== '1'
        assert fingerprint(p)==expected
        p.evaluate('()=>mfAwaitLocal2915()')
        assert current_db(p)==saved_current
        assert legacy_local(p)[4:]==old_local[4:] # unrelated historical fallback and other slots
        exported=p.evaluate("""async()=>{
         const code=await exportCode177(),s=await decodeCode177(code);validateSave(s);
         return {length:code.length,name:s.teams[0].name,season:s.season,step:s.stepN,budget:s.club.budget,ids:s.squad.map(x=>x.id)};
        }""")
        assert exported['length']>0
        assert all(exported[k]==expected[k] for k in ['name','season','step','budget','ids'])
        ok('Offline explicit historical recovery loads the real R22 career, produces a valid export and leaves Advanced data unchanged')
        # Actual visible return control, not a synthetic redirect.
        back=p.locator('#top:not([hidden]) > [data-mfw-r22-return]')
        assert p.locator('[data-mfw-r22-return]').count()==1
        back.wait_for(state='visible')
        export_button=p.locator('#top:not([hidden]) > [data-mfw-r22-export]')
        assert p.locator('[data-mfw-r22-export]').count()==1
        import_button=p.locator('#top:not([hidden]) > button[data-mfw-r22-import]')
        assert p.locator('button[data-mfw-r22-import]').count()==1
        for viewport in [{'width':1366,'height':768},{'width':812,'height':369},{'width':369,'height':812}]:
            p.set_viewport_size(viewport)
            assert not p.locator('#mf-landscape-gate').is_visible()
            for control in [back,export_button,import_button]:
                control.wait_for(state='visible')
                rect=control.bounding_box()
                assert rect and rect['height']>=43.5 and rect['width']>=43.5,rect
                assert rect['x']>=-1 and rect['x']+rect['width']<=viewport['width']+1,rect
                assert rect['y']>=-1 and rect['y']+rect['height']<=viewport['height']+1,rect
        export_button.click()
        dialog=p.locator('#mfTransfer2912[open]')
        dialog.wait_for(state='visible')
        dialog.locator('#mfTransferPrepare2912').click()
        dialog.locator('#mfTransferFormat2912').select_option('json')
        with p.expect_download() as downloaded:
            dialog.locator('#mfTransferLink2912').click()
        file=downloaded.value
        assert file.suggested_filename.endswith('.json')
        raw=Path(file.path()).read_text(encoding='utf-8')
        downloaded_state=p.evaluate("""raw=>{const s=parseCareer177(raw);validateSave(s);return {name:s.teams[0].name,season:s.season,step:s.stepN,budget:s.club.budget,ids:s.squad.map(x=>x.id)};}""",raw)
        assert all(downloaded_state[k]==expected[k] for k in ['name','season','step','budget','ids'])
        dialog.locator('#mfTransferFormat2912').select_option('gzip')
        with p.expect_download() as downloaded_gzip:
            dialog.locator('#mfTransferLink2912').click()
        gzip_file=downloaded_gzip.value
        assert gzip_file.suggested_filename.endswith('.json.gz')
        gzip_bytes=Path(gzip_file.path()).read_bytes()
        assert gzip.decompress(gzip_bytes).decode('utf-8')==raw
        p.screenshot(path=str(out.parent/'r22-portrait-export.png'))
        dialog.locator('#mfTransferClose2912').click()
        assert fingerprint(p)==expected and current_db(p)==saved_current
        ok('R22 import/export/return controls fit portrait and landscape; actual JSON and gzip exports validate with unchanged current records')
        back.click()
        p.locator('#mf-landscape-gate[open]').wait_for(state='visible')
        assert not p.locator('#r23-entry').is_visible()
        p.set_viewport_size({'width':1366,'height':768})
        ready_current(p)
        assert not p.locator('#mf-landscape-gate').is_visible()
        assert p.locator('[data-mfw-r22-export],[data-mfw-r22-return],button[data-mfw-r22-import]').count()==0
        assert current_db(p)==saved_current
        assert p.locator('#r23-entry .r249-saved').count()==1
        ok('Return to current MFW preserves confirmed current career while offline')
        # A current empty slot must explain the separate legacy schema without
        # attempting conversion, storing a partial career, or filtering out gzip.
        import_guard_db,import_guard_local=legacy_db(p),legacy_local(p)
        p.locator('#r23-entry [data-r23-manage-slot="2"]').click()
        restore=p.locator('#r23-panel')
        restore.locator('[data-r23-import]').wait_for(state='visible')
        recovery_link=restore.locator('a[data-mfw-r22-import],a[href*="recovery=1"]')
        assert recovery_link.count()==0 and 'R22' not in restore.inner_text()
        file_accept=restore.locator('[data-r23-import]').get_attribute('accept') or ''
        assert not file_accept or '.gz' in file_accept or 'application/gzip' in file_accept,file_accept
        for name,mime,contents in [('r22-career.json','application/json',raw.encode('utf-8')),
                                   ('r22-career.json.gz','application/gzip',gzip_bytes)]:
            restore.locator('[data-r23-import]').set_input_files({'name':name,'mimeType':mime,'buffer':contents})
            p.wait_for_function("""()=>{
             const input=document.querySelector('#r23-panel [data-r23-import]');
             return input && !input.value && /nu poate fi importată|cannot be imported/.test(document.querySelector('#r23-panel .r23-error')?.textContent);
            }""")
            assert current_db(p)==saved_current
            assert legacy_db(p)==import_guard_db and legacy_local(p)==import_guard_local
            assert recovery_link.count()==0
        ok('Current restore recognises real R22 JSON and gzip, explains incompatibility, and writes neither career store')
        # A historical bookmark opens the legacy import preview once. Previewing an
        # occupied destination still requires its separate explicit confirmation.
        p.goto(origin+'/index.html?recovery=1&transfer=import',wait_until='domcontentloaded')
        ready_old(p,current)
        dialog=p.locator('#mfTransfer2912[open]')
        dialog.wait_for(state='visible')
        assert p.locator('#mfTransfer2912').count()==1
        assert current_db(p)==saved_current
        p.evaluate('()=>mfAwaitLocal2915()')
        preview_db,preview_local=legacy_db(p),legacy_local(p)
        dialog.locator('#mfTransferFile2912').set_input_files({'name':'r22-career.json.gz','mimeType':'application/gzip','buffer':gzip_bytes})
        dialog.locator('#mfTransferConfirm2912').wait_for(state='visible')
        dialog.locator('#mfTransferSlot2912').select_option('1')
        replacement=dialog.locator('#mfTransferReplace2912')
        commit=dialog.locator('#mfTransferCommit2912')
        assert dialog.locator('#mfTransferReplaceLabel2912').is_visible()
        assert not replacement.is_checked() and commit.is_disabled()
        replacement.check()
        assert commit.is_enabled()
        replacement.uncheck()
        assert commit.is_disabled()
        assert current_db(p)==saved_current
        assert legacy_db(p)==preview_db and legacy_local(p)==preview_local
        dialog.locator('#mfTransferClose2912').click()
        dialog.wait_for(state='detached')
        p.set_viewport_size({'width':1280,'height':720})
        p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        assert p.locator('#mfTransfer2912').count()==0
        ok('Historical import bookmark opens one preview; occupied-slot replacement stays explicit and cancellable without writes')
        # Import through the visible recovery header into a genuinely free old
        # slot. Existing old records and every confirmed current record survive.
        p.locator('#top:not([hidden]) > button[data-mfw-r22-import]').click()
        dialog=p.locator('#mfTransfer2912[open]')
        dialog.wait_for(state='visible')
        dialog.locator('#mfTransferFile2912').set_input_files({'name':'r22-career.json.gz','mimeType':'application/gzip','buffer':gzip_bytes})
        dialog.locator('#mfTransferConfirm2912').wait_for(state='visible')
        dialog.locator('#mfTransferSlot2912').select_option('3')
        assert not dialog.locator('#mfTransferReplaceLabel2912').is_visible()
        assert dialog.locator('#mfTransferCommit2912').is_enabled()
        dialog.locator('#mfTransferCommit2912').click()
        p.wait_for_function("()=>slot===3 && document.querySelector('#mfTransferStatus2912')?.textContent.includes('Import reușit')")
        p.evaluate('()=>mfAwaitLocal2915()')
        imported_expected={**expected,'slot':3}
        assert fingerprint(p)==imported_expected
        imported_db=legacy_db(p)
        assert any(row[0]==3 for row in imported_db)
        assert [row for row in imported_db if row[0]!=3]==preview_db
        imported_local=legacy_local(p)
        target_keys={'manager-fotbal-slot','manager-fotbal-v2-s3','manager-fotbal-v2-s3-fallback176'}
        assert all(before==after for key,before,after in zip(legacy_keys,preview_local,imported_local) if key not in target_keys)
        assert current_db(p)==saved_current
        dialog.locator('#mfTransferClose2912').click()
        p.locator('#top:not([hidden]) > [data-mfw-r22-return]').click()
        ready_current(p)
        assert current_db(p)==saved_current and p.locator('#r23-entry .r249-saved').count()==1
        ok('Actual gzip recovery import opens the same R22 career in a free historical slot and preserves all other old and current careers')
        ctx.set_offline(False)
        offer_update(p,old)
        p.wait_for_function('()=>MFWRelease.status().waiting')
        # A blocking evaluate() would wait for the user decision forever.
        # Exercise the actual update button and both choices on the current UI.
        before_update=legacy_db(p)
        for accept in (False, True):
            p.locator('#r23-entry .r24112-entry-help').click()
            p.locator('dialog.r24112-menu-dialog[open] [data-r25105-update]').click()
            decide(p,accept,method='click')
            if not accept:
                assert p.evaluate('()=>MFWRelease.status().waiting && !MFWRelease.status().updating')
                assert current_db(p)==saved_current and legacy_db(p)==before_update
        ready_old(p,r22)
        assert fingerprint(p)==imported_expected and current_db(p)==saved_current
        ok('Exact R22 source rollback restores historical game and retains separate Advanced records')
        ctx.set_offline(True)
        p.reload(wait_until='domcontentloaded')
        ready_old(p,r22)
        assert fingerprint(p)==imported_expected and current_db(p)==saved_current
        ok('Offline R22 restart after rollback preserves both career stores')
        assert not report['errors'],report['errors']
        ctx.close()
        browser.close()
    report['status']='PASS'
except Exception as e:
    report['status']='FAIL'
    report['failure']=str(e)
    print('FAIL '+str(e),flush=True)
    raise
finally:
    save()
    if 'server' in globals():
        server.shutdown()
        server.server_close()
