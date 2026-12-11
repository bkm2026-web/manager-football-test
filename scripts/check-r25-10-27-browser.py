"""Consolidated current UI smoke, actual DOM actions with injected resources and simulated storage."""
from pathlib import Path
import sys,json,time,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw127/browser/report.json').resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'errors':[],'navigation':[],'sessions':[],'limits':'Chromium DOM, injected actual local resources, synthetic storage and 4x CDP CPU throttle; no physical device or PWA.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);persist()
def raw(p):return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def tap(p,l):
 if p.evaluate('()=>navigator.maxTouchPoints>0'):l.tap()
 else:l.click()
def close(p):
 for _ in range(10):
  if not p.locator('dialog[open]').count():break
  p.keyboard.press('Escape')
 loc=p.locator('.r251032-career-rail [data-r23-act="close"]')
 if not loc.count():loc=p.locator('#r23-panel .r23-top [data-r23-act="close"]')
 tap(p,loc);p.locator('#r23-entry').wait_for(state='visible');assert not p.locator('#r23-panel *').count();assert not p.locator('dialog[open]').count()
def pick(p,k,value,n):
 trigger=p.locator(f'[data-r251032-global-select="{k}"]');tap(p,trigger);d=p.locator('dialog.r251032-global-picker[open]');assert d.locator('.r251032-global-option').count()==n;h.in_view(h.geometry(d),k);tap(p,d.locator(f'[data-r251032-value="{value}"]'));assert not d.count();assert trigger.evaluate('e=>document.activeElement===e')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('ro',732,292,True),('en',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',accept_downloads=True);ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(10000);p.on('dialog',lambda d:d.accept() if getattr(p,'approve',False) else d.dismiss());p.approve=False
   base=p.evaluate('''ks=>{const C=MFR23Career;for(let i=0;i<2;i++){let s=C.createCurrent({country:i?'AND':'ROU',manager:'QA',name:'Acceptance '+i,seed:27007+i,color:'#15803d'});while(!C.fixture(s)){s=C.commandCurrent(s,{type:'bye'});s=C.commandCurrent(s,{type:'next'});}localStorage.setItem(ks[i],C.pack(s));}window.dispatchEvent(new StorageEvent('storage',{key:null}));return ks.map(k=>localStorage.getItem(k));}''',h.SLOT_KEYS)
   pick(p,'mf-language','en' if lang=='ro' else 'ro',2);pick(p,'mf-language',lang,2);pick(p,'mf-currency','GBP',6);pick(p,'mf-currency','EUR',6);pick(p,'mf-interface-theme','classic',8);pick(p,'mf-interface-theme','compact',8);assert raw(p)==base;ok(f'{lang}: actual language/currency/theme selection; save isolation')
   # Export actual portable JSON; then re-encode and verify that the export remains exact.
   tap(p,p.locator('#r23-entry [data-r23-manage-slot="1"]'));manage=p.locator('[data-r251032-pages="manage"]');manage.wait_for(state='visible')
   with p.expect_download(timeout=10000) as ev:tap(p,manage.locator('[data-r23-act="export"]:visible'))
   download=ev.value;backup=out.parent/f'backup-{lang}.json';download.save_as(backup);assert backup.read_text()==base[0];ok(f'{lang}: actual exported file is exact portable JSON')
   for action in ['restart','delete']:
    tap(p,manage.locator(f'[data-r23-act="{action}"]:visible'));assert raw(p)==base
   ok(f'{lang}: cancelled restart and delete preserve both careers')
   tap(p,manage.locator('[data-r251032-page-button][data-r251032-page-button="storage"]'));p.approve=True;tap(p,manage.locator('[data-r23-act="storage-compact"]:visible'));p.approve=False;assert p.evaluate('k=>MFR23Slots.isCompact(localStorage.getItem(k))',h.SLOT_KEYS[0]);assert p.evaluate('k=>MFR23Slots.portable(localStorage.getItem(k))',h.SLOT_KEYS[0])==base[0];assert raw(p)[1:]==base[1:];compact=raw(p)[0];close(p)
   ok(f'{lang}: compact conversion preserves JSON and other slots')
   tap(p,p.locator('#r23-entry [data-r23-manage-slot="3"]'));inp=p.locator('[data-r23-import]');inp.wait_for(state='visible');inp.set_input_files({'name':'damaged.json','mimeType':'application/json','buffer':b'{bad json'});p.wait_for_timeout(150);assert raw(p)==[compact,base[1],None];inp=p.locator('[data-r23-import]');inp.set_input_files(str(backup));p.wait_for_function('k=>localStorage.getItem(k)!==null',arg=h.SLOT_KEYS[2]);assert raw(p)==[compact,base[1],base[0]];ok(f'{lang}: corrupt file rejected; actual backup restored into empty slot 3');close(p)
   baseline=raw(p);cdp=ctx.new_cdp_session(p);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4})
   for cycle in range(2):
    start=time.perf_counter();tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));p.locator('.r2482-screen').wait_for(state='visible');open_ms=round((time.perf_counter()-start)*1000,1)
    for tab in ['home','match','squad','market','finance','table','club','messages']:
     start=time.perf_counter();tap(p,p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]'));screen=p.locator(f'[data-r2482-screen="{tab}"]');screen.wait_for(state='visible');g=h.geometry(screen);h.in_view(g,tab);assert g['overflowX']<=2,(tab,g);assert p.evaluate('document.scrollingElement.scrollTop===0 && document.scrollingElement.scrollHeight<=innerHeight+2'),tab;assert raw(p)==baseline;r['navigation'].append({'lang':lang,'cycle':cycle+1,'tab':tab,'ms':round((time.perf_counter()-start)*1000,1),'geometry':g})
     if tab=='match':
      assert p.locator('.mfw126-commands > button').count()==5
      for key in ['play','simulate','prepare','assistant','info']:
       btn=p.locator(f'.mfw126-commands > [data-mfw126-command="{key}"]');h.in_view(h.geometry(btn),key);assert btn.evaluate('e=>{const q=e.getBoundingClientRect();return e.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2));}'),key
      if cycle==0:p.screenshot(path=str(out.parent/f'match-{lang}.png'),animations='disabled')
    close(p);assert raw(p)==baseline;r['sessions'].append({'lang':lang,'viewport':[w,he],'cycle':cycle+1,'openMs':open_ms,'panelNodesAfterClose':0});persist()
   ok(f'{lang}: 2 full sessions, 8 sections each, 4x CPU throttle, no write, no leftover panel DOM');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
