"""Actual current UI and stability.js with a simulated worker registration.
No network, no production storage, no actual installation or authentication.
"""
from pathlib import Path
import argparse, importlib.util, json, os
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('root',type=Path);parser.add_argument('report',type=Path);args=parser.parse_args();root=args.root.resolve();out=args.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium isolated DOM, mocked serviceWorker registration/messages and writer lock; synthetic storage; not PWA installation.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(name):r['checks'].append(name);print('PASS '+name,flush=True);persist()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  c=b.new_context(viewport={'width':732,'height':292},has_touch=True,is_mobile=True,device_scale_factor=2,service_workers='block');c.route('**/*',lambda route:route.abort());p=h.boot(c,root,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact'})
  raw=p.evaluate('''k=>{const s=MFR23Career.create({country:'ROU',manager:'QA',name:'FC Audit Final',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const raw=MFR23Career.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS[0])
  # The actual stability file is executed. Replace only browser APIs that cannot
  # operate under about:blank and the legacy boot routine unrelated to this UI.
  p.evaluate('''()=>{const NativeURL=URL;window.URL=class extends NativeURL{constructor(a,b){super(a,b==='about:blank'?'https://qa.invalid/mfw/index.html':b)}};Object.defineProperty(window,'isSecureContext',{configurable:true,value:true});let online=true;Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>online});Object.defineProperty(navigator,'locks',{configurable:true,value:{request:async(n,o,f)=>f({name:n})}});window.bootE12=async()=>{};const rel=document.querySelector('meta[name=mf-release]').content;const reg=new EventTarget();reg.scope='https://qa.invalid/mfw/';const active={postMessage:(data,ports)=>{ports?.[0]?.postMessage({release:rel,ready:true})}};reg.active=active;reg.waiting=null;reg.installing=null;reg.update=async()=>{window.__qa.updates++;if(window.__qa.failCheck)throw Error('network')};const sw=new EventTarget();sw.register=async()=>reg;sw.controller=active;Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:sw});window.__qa={updates:0,posts:0,failCheck:false,allow:false,setOnline:v=>online=v,wait:()=>{reg.waiting={postMessage:data=>{if(data.type==='MF_ACTIVATE_UPDATE')window.__qa.posts++}};reg.dispatchEvent(new Event('updatefound'));},reg};window.confirm=()=>window.__qa.allow;}''')
  p.add_script_tag(content=(root/'js/stability.js').read_text());p.evaluate('()=>{void mfBoot2915();void mfSetupOffline2915();}');p.wait_for_function("()=>MFWRelease.status().state==='ready' && mfCanPlay2915()")
  helpbtn=p.locator('.r24112-entry-help');helpbtn.tap();dialog=p.locator('dialog.r24112-menu-dialog[open]');status=dialog.locator('[data-r25105-status]');action=dialog.locator('[data-r25105-update]');assert 'ready offline' in status.inner_text();g=h.geometry(dialog);h.in_view(g,'update help dialog');p.screenshot(path=str(out.parent/'help-en-732.png'));ok('Ready state appears inside existing saves/help dialog')
  p.evaluate('()=>__qa.setOnline(false)');action.tap();p.wait_for_function("()=>MFWRelease.status().state==='offline'");assert 'offline' in status.inner_text().lower();ok('Offline update check does not send network request')
  p.evaluate('()=>{__qa.setOnline(true);__qa.failCheck=true;}');action.tap();p.wait_for_function("()=>MFWRelease.status().state==='failed'");assert 'not confirmed' in status.inner_text();ok('Failed check is visible while confirmed save is intact')
  p.evaluate('()=>{__qa.failCheck=false;__qa.wait();}');p.wait_for_function("()=>MFWRelease.status().state==='waiting'");assert helpbtn.inner_text()=='MFW update';assert 'new MFW version' in status.inner_text();assert 'Update MFW' in action.inner_text();p.screenshot(path=str(out.parent/'waiting-en-732.png'));ok('Waiting update changes existing help button and action, without new cards')
  action.tap();assert not dialog.count();assert p.evaluate('()=>__qa.posts')==0;assert p.evaluate('()=>mfCanPlay2915()');ok('Cancelled update never activates worker or locks the writer')
  helpbtn.tap();p.evaluate('()=>{__qa.allow=true;window.mfAwaitLocal2915=async()=>{throw Error("save failure")};}');action.tap();p.wait_for_function("()=>MFWRelease.status().state==='failed'");assert p.evaluate('()=>__qa.posts')==0;assert p.evaluate('()=>mfCanPlay2915()');ok('Save flush failure blocks activation and preserves writer')
  # Re-render the entry through a real language selection, then test all themes.
  p.locator('[data-r251032-global-select="mf-language"]').tap();p.locator('dialog.r251032-global-picker[open] [data-r251032-value="ro"]').tap();helpbtn=p.locator('.r24112-entry-help');assert helpbtn.inner_text()=='Actualizare MFW';
  for w,he in [(732,292),(844,390),(1366,768)]:
   p.set_viewport_size({'width':w,'height':he})
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);helpbtn.tap();d=p.locator('dialog.r24112-menu-dialog[open]');g=h.geometry(d);h.in_view(g,'release dialog '+theme);assert g['overflowX']<=2;assert 'Actualizează MFW' in d.locator('[data-r25105-update]').inner_text();r['geometry'].append({'theme':theme,'viewport':[w,he],**g});p.keyboard.press('Escape');assert d.count()==0
  ok('RO labels and 24 theme/viewport combinations fit without horizontal overflow')
  p.evaluate('()=>{window.mfAwaitLocal2915=async()=>{};}');helpbtn.tap();p.locator('dialog.r24112-menu-dialog[open] [data-r25105-update]').tap();p.wait_for_function("()=>MFWRelease.status().state==='applying'");assert p.evaluate('()=>__qa.posts')==1;assert not p.evaluate('()=>mfCanPlay2915()');ok('Confirmed update posts exactly once after successful flush and prevents further writes')
  assert p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==raw;assert not r['errors'],r['errors'];ok('Confirmed career bytes unchanged throughout all update scenarios');r['status']='PASS';b.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
