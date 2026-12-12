"""Chromium DOM, model IDB. Failed boot and mature career navigation.
Usage: python3 scripts/check-r25-10-35-browser.py ROOT REPORT
"""
from pathlib import Path
import sys,json,os,importlib.util,subprocess,time,hashlib
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'errors':[],'timings':[],'limits':'Chromium DOM with injected local resources, synthetic localStorage, IDB model and writer stub. Timings include model delays; not native storage or Android.'}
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
 tap(p,loc);p.locator('#r23-entry').wait_for(state='visible')

def boot(b,lang,w,he,compact,fail=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=w<1000,is_mobile=w<1000,service_workers='block',accept_downloads=True);ctx.route('**/*',lambda route:route.abort());p=ctx.new_page();p.set_default_timeout(30000);p.on('pageerror',lambda e:r['errors'].append(str(e)));p.on('dialog',lambda d:d.accept());html,scripts=h.injected_app(root);p.set_content(html)
 p.evaluate('''([initial,keys,raws])=>{for(const key of ['localStorage','sessionStorage']){const values=new Map(Object.entries(key==='localStorage'?initial:{}));Object.defineProperty(window,key,{value:{getItem:k=>values.get(String(k))??null,setItem:(k,v)=>values.set(String(k),String(v)),removeItem:k=>values.delete(String(k)),clear:()=>values.clear(),key:i=>[...values.keys()][i],get length(){return values.size;}}});}keys.forEach((k,i)=>localStorage.setItem(k,raws[i]));window.mfCanPlay2915=()=>true;window.mfAssertWriter2915=()=>{};}''',[{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'},h.SLOT_KEYS,compact]);p.add_script_tag(content=(root/'scripts/lib/r25-10-34-idb-model.cjs').read_text());p.evaluate('''fail=>{window.qaModel=MFWIDBTestModel.create();qaModel.control.failOpen=fail;Object.defineProperty(window,'indexedDB',{value:qaModel.idb,configurable:true});}''',fail)
 t=None
 for script in scripts:
  if script=='js/r23-manager-ui.js':t=time.perf_counter()
  if script not in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):p.add_script_tag(content=(root/script).read_text())
 p.evaluate('()=>{noSave=true;state=null;resetNavigation172();render();}');wait(p)
 if not fail:p.locator('[data-r23-manage-slot="1"]').wait_for(state='visible')
 return ctx,p,round((time.perf_counter()-t)*1000,2)

def legacy_keys(p):return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
raws=[(root/f'docs/r25-10-33-qa/fixtures/season-{n}.json').read_text() for n in [10,25,50]]
compacts=[]
for n in [10,25,50]:
 f=root/f'docs/r25-10-33-qa/fixtures/season-{n}.json';compacts.append(subprocess.run(['node','-e',"const fs=require('fs'),Z=require(process.argv[1]);process.stdout.write(Z.compress(fs.readFileSync(process.argv[2],'utf8')));",str(root/'js/r24-save-codec.js'),str(f)],check=True,capture_output=True,text=True).stdout)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he in [('ro',732,292),('en',1366,768)]:
   ctx,p,_=boot(b,lang,w,he,compacts,True);assert p.evaluate('MFWCareerStorageStatus.mode()')=='blocked';assert p.locator('#r23-entry [role="alert"]').count()==1;assert legacy_keys(p)==compacts;assert p.locator('[data-mfw135-legacy-export]').count()==3;assert p.locator('[data-mfw135-retry]').is_visible();ok(f'{lang}: failed boot blocks all three slots and preserves all raw legacy bytes')
   p.evaluate('()=>{qaModel.control.failOpen=false;window.dispatchEvent(new Event("mfw-writer-ready"));}');wait(p);assert p.evaluate('MFWCareerStorageStatus.mode()')=='blocked';assert p.locator('#r23-entry [data-r23-slot]').count()==0;assert p.locator('#r23-entry [role="alert"]').count()==1;assert legacy_keys(p)==compacts;assert recs(p)==[None,None,None];ok(f'{lang}: repeated writer notification remains fail-closed; no empty career cards')
   with p.expect_download() as ev:tap(p,p.locator('[data-mfw135-legacy-export="1"]'))
   assert Path(ev.value.path()).read_text()==compacts[0];ok(f'{lang}: emergency legacy export exactly matches original bytes');
   for loc in p.locator('.r251035-storage-actions button').all():
    h.in_view(h.geometry(loc),'recovery control');assert h.geometry(loc)['height']>=43.5
   ok(f'{lang}: retry and all three export controls are visible, minimum 44px');p.screenshot(path=str(out.parent/f'blocked-{lang}.png'),animations='disabled')
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);p.wait_for_timeout(60)
    for loc in p.locator('.r251035-storage-actions button').all():
     h.in_view(h.geometry(loc),theme+' recovery control');assert h.geometry(loc)['height']>=43.5
   assert legacy_keys(p)==compacts;ok(f'{lang}: all eight themes preserve recovery access and exact source bytes');ctx.close()
   ctx,p,ms=boot(b,lang,w,he,compacts);assert recs(p)==compacts;assert p.evaluate('ks=>ks.every(k=>localStorage.getItem(k)===MFWCareerStorage.POINTER)',h.SLOT_KEYS);ok(f'{lang}: fresh boot migrates all three mature saves without change')
   timing={'lang':lang,'viewport':[w,he],'bootModelMs':ms,'slots':[]}
   for idx,year in enumerate([10,25,50],1):
    t=time.perf_counter();tap(p,p.locator(f'#r23-entry [data-r23-slot="{idx}"]'));p.locator('.r2482-screen').wait_for(state='visible');wait(p);opened=round((time.perf_counter()-t)*1000,2)
    t=time.perf_counter();tap(p,p.locator('.r251032-career-rail [data-r23-tab="table"]'));p.locator('[data-mfw129-center]').wait_for(state='visible');tap(p,p.locator('[data-mfw129-action="level"][data-mfw129-value="calendar"]'));tap(p,p.locator('[data-mfw129-action="view"][data-mfw129-value="timeline"]'));p.locator('[data-mfw133-timeline]').wait_for(state='visible');nav=round((time.perf_counter()-t)*1000,2)
    prior=p.locator(f'[data-mfw129-action="timeline-year"][data-mfw129-value="{year}"]');tap(p,prior);assert p.locator('[data-mfw133-status="played"]').count()>0;assert recs(p)==compacts;ok(f'{lang}: S{year} mature competition calendar opens, historic results visible, no save mutation')
    if year==50:p.screenshot(path=str(out.parent/f'mature-{lang}.png'),animations='disabled')
    timing['slots'].append({'completedSeasons':year,'openMs':opened,'calendarNavigationMs':nav});close(p)
   r['timings'].append(timing);persist();ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
