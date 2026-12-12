"""Chromium DOM + actual application scripts, synthetic localStorage and IDB API test model.
No native IndexedDB/PWA/device claim. Network disabled; no real user data."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw134-browser/report.json').resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'errors':[],'limits':'Chromium DOM; injected resources, synthetic localStorage and IndexedDB API model; writer stub; no native IndexedDB or PWA or physical device.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);persist()
def tap(p,l):l.tap() if p.evaluate('navigator.maxTouchPoints>0') else l.click()
def recs(p):return p.evaluate('ks=>ks.map(k=>qaModel.control.records.get(k)?.raw??null)',h.SLOT_KEYS)
def wait(p):p.wait_for_function('!MFWCareerStorageStatus.pending()');p.wait_for_timeout(30)
def close(p):
 for _ in range(10):
  if not p.locator('dialog[open]').count():break
  p.keyboard.press('Escape')
 loc=p.locator('.r251032-career-rail [data-r23-act="close"]')
 if not loc.count():loc=p.locator('#r23-panel .r23-top [data-r23-act="close"]')
 tap(p,loc);p.locator('#r23-entry').wait_for(state='visible');assert not p.locator('#r23-panel *').count()
def boot(ctx,lang):
 p=ctx.new_page();p.set_default_timeout(20000);p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept());html,scripts=h.injected_app(root);p.set_content(html)
 fixture=(root/'docs/r25-10-33-qa/fixtures/season-10.json').read_text();p.evaluate('''([initial,keys,raw])=>{for(const key of ['localStorage','sessionStorage']){const values=new Map(Object.entries(key==='localStorage'?initial:{}));Object.defineProperty(window,key,{value:{getItem:k=>values.get(String(k))??null,setItem:(k,v)=>values.set(String(k),String(v)),removeItem:k=>values.delete(String(k)),clear:()=>values.clear(),key:i=>[...values.keys()][i],get length(){return values.size;}}});}localStorage.setItem(keys[0],raw);window.mfCanPlay2915=()=>true;window.mfAssertWriter2915=()=>{};}''',[{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'},h.SLOT_KEYS,fixture]);p.add_script_tag(content=(root/'scripts/lib/r25-10-34-idb-model.cjs').read_text());p.evaluate('''()=>{window.qaModel=MFWIDBTestModel.create();Object.defineProperty(window,'indexedDB',{value:qaModel.idb,configurable:true});}''')
 for script in scripts:
  if script not in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):p.add_script_tag(content=(root/script).read_text())
 p.evaluate('()=>{noSave=true;state=null;resetNavigation172();render();}');p.wait_for_function('window.MFWCareerStorageStatus?.mode()==="indexeddb" && !MFWCareerStorageStatus.pending()');p.locator('[data-r23-manage-slot="1"]').wait_for(state='visible');return p,fixture
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('ro',732,292,True),('en',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',accept_downloads=True);ctx.route('**/*',lambda route:route.abort());p,raw=boot(ctx,lang);assert recs(p)==[raw,None,None];assert p.evaluate('ks=>ks.every(k=>localStorage.getItem(k)===MFWCareerStorage.POINTER)',h.SLOT_KEYS);ok(f'{lang}: automatic migration of existing career; three pointer keys; exact bytes')
   tap(p,p.locator('#r23-entry [data-r23-manage-slot="1"]'));manage=p.locator('[data-r251032-pages="manage"]');manage.wait_for(state='visible');tap(p,manage.locator('[data-r251032-page-button="storage"]'));p.locator('[data-r247b-storage]').wait_for(state='visible');assert 'IndexedDB' in p.locator('[data-r247b-storage]').inner_text();p.screenshot(path=str(out.parent/f'storage-{lang}.png'),animations='disabled');ok(f'{lang}: storage details identify IndexedDB backend')
   p.evaluate('()=>{qaModel.control.delay=200;qaModel.control.failNext=true;}');tap(p,p.locator('[data-r23-act="storage-compact"]:visible'));p.wait_for_function('MFWCareerStorageStatus.pending()');assert recs(p)==[raw,None,None];assert p.locator('#r23-panel').get_attribute('aria-busy')=='true';wait(p);assert recs(p)==[raw,None,None];assert p.locator('.r23-error').count();ok(f'{lang}: quota-aborted transaction never publishes compact copy')
   p.evaluate('()=>{qaModel.control.delay=1;}');loc=p.locator('[data-r251032-page-button="storage"]');tap(p,loc) if p.locator('[data-r23-act="storage-compact"]:visible').count()==0 else None;tap(p,p.locator('[data-r23-act="storage-compact"]:visible'));wait(p);compact=recs(p)[0];assert compact!=raw and p.evaluate('r=>MFR23Slots.portable(r)',compact)==raw;assert recs(p)[1:]==[None,None];ok(f'{lang}: successful retry after quota failure, exact codec roundtrip')
   tap(p,p.locator('[data-r251032-page-button="restore"]'));p.locator('[data-mfw134-backup]').wait_for(state='visible');p.screenshot(path=str(out.parent/f'recovery-{lang}.png'),animations='disabled');with_download=p.expect_download(timeout=20000)
   with with_download as ev:tap(p,p.locator('[data-r23-act="backup-previous"]:visible'))
   path=out.parent/f'previous-{lang}.json';ev.value.save_as(path);assert path.read_text()==raw;ok(f'{lang}: previous confirmed copy exported as exact portable JSON');path.unlink()
   tap(p,p.locator('[data-r23-act="recover-previous"]:visible'));wait(p);assert recs(p)==[raw,None,None];ok(f'{lang}: explicit restore swaps confirmed copy, leaves other slots intact');close(p)
   tap(p,p.locator('#r23-entry [data-r23-manage-slot="2"]'));inp=p.locator('[data-r23-import]');inp.wait_for(state='visible');inp.set_input_files({'name':'damaged.json','mimeType':'application/json','buffer':b'{bad json'});p.wait_for_timeout(100);assert recs(p)==[raw,None,None];inp=p.locator('[data-r23-import]');inp.set_input_files(str(root/'docs/r25-10-33-qa/fixtures/season-25.json'));wait(p);p.wait_for_function('qaModel.control.records.get(MFR23Slots.key(2)).raw!==null');wait(p);r25=(root/'docs/r25-10-33-qa/fixtures/season-25.json').read_text();assert recs(p)==[raw,r25,None];ok(f'{lang}: invalid import rejected, mature 25-season backup restored via actual file input');close(p)
   tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));p.locator('.r2482-screen').wait_for(state='visible');tap(p,p.locator('.r251032-career-rail [data-r23-tab="match"]'));p.locator('[data-r2482-screen="match"]').wait_for(state='visible');action=p.locator('[data-r23-act="bye"]:visible');action.wait_for(state='visible');expected=p.evaluate('r=>MFR23Career.pack(MFR23Career.commandCurrent(MFR23Career.unpack(r),{type:"bye"}))',raw);tap(p,action.first);wait(p);assert recs(p)==[expected,r25,None];assert p.evaluate('k=>qaModel.control.records.get(k).previous',h.SLOT_KEYS[0])==raw;ok(f'{lang}: real sporting bye command commits exact state; previous revision retained');close(p)
   tap(p,p.locator('#r23-entry [data-r23-manage-slot="2"]'));p.locator('[data-r251032-pages="manage"]').wait_for(state='visible');tap(p,p.locator('[data-r23-act="delete"]:visible'));wait(p);p.locator('#r23-entry').wait_for(state='visible');assert recs(p)==[expected,None,None];assert p.evaluate('k=>qaModel.control.records.get(k).previous===null',h.SLOT_KEYS[1]);ok(f'{lang}: explicit delete clears active and previous copies only in chosen slot');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
