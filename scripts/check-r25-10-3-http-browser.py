"""Disposable localhost origin and real Chromium localStorage/SW. No live user data or cloud credentials."""
import argparse, functools, json, os, sys, threading, time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('root',type=Path);p.add_argument('fixture',type=Path);p.add_argument('report',type=Path);p.add_argument('--baseline',type=Path);p.add_argument('--chromium',default=os.getenv('MF_CHROMIUM','/usr/lib/chromium/chromium'));a=p.parse_args();a.report.parent.mkdir(parents=True,exist_ok=True)
raw=a.fixture.read_text();r={'release':'R25.10.3','status':'RUNNING','checks':[],'layout':[],'pageErrors':[],'memory':[],'limits':['Headless desktop Chromium, disposable localhost origins; no actual phone, installed app or Drive account.','JS heap after forced garbage collection is diagnostic, not total browser/device memory.','Quota result is specific to this browser and origin.']}
def persist():a.report.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def passed(name):r['checks'].append(name);persist();print('PASS',name,flush=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
servers=[]
def serve(root):
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root.resolve())));servers.append(server);threading.Thread(target=server.serve_forever,daemon=True).start();return f'http://127.0.0.1:{server.server_port}'
keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox']);r['browser']=browser.version
  def setup(root):
   origin=serve(root);context=browser.new_context(viewport={'width':1366,'height':768},locale='ro-RO');context.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort());page=context.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda e:r['pageErrors'].append(str(e)));page.goto(origin+'/index.html',wait_until='load');page.wait_for_function('()=>!!window.MFR23Slots && !!document.querySelector("#r23-entry [data-r23-slot]")');page.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=30000);return origin,context,page
  def seed(page,compact):
   return page.evaluate('''([keys,raw,compact])=>{const C=MFR23Career,S=MFR23Slots,Z=MFWLocalCodec,s=C.unpack(raw),packed=Z.compress(raw),value=compact?packed:raw;for(const k of keys)localStorage.removeItem(k);const results=[];for(const k of keys){try{localStorage.setItem(k,value);results.push('ok');}catch(e){results.push(e.name);}}window.dispatchEvent(new StorageEvent('storage',{key:null}));return {results,keys:keys.map(k=>localStorage.getItem(k)?.length??0),standardUnits:raw.length,compactUnits:packed.length,season:C.seasonNumber(s)};}''',[keys,raw,compact])
  def manage(page,slot=1):
   page.locator(f'#r23-entry [data-r23-manage-slot="{slot}"]').click();page.locator('[data-r247b-storage]').wait_for(state='visible')
  def close(page):
   page.locator('#r23-panel .r23-top [data-r23-act=close]').click();assert page.locator('#r23-panel').is_hidden()
  def mem(page,context,label):
   cdp=context.new_cdp_session(page);cdp.send('HeapProfiler.collectGarbage');heap=cdp.send('Runtime.getHeapUsage');dom=cdp.send('Memory.getDOMCounters');cdp.detach();row={'label':label,'usedSize':heap['usedSize'],'totalSize':heap['totalSize'],'documents':dom['documents'],'nodes':dom['nodes'],'panelNodes':page.locator('#r23-panel *').count()};r['memory'].append(row);persist();return row
  if a.baseline:
   _,ctx,pg=setup(a.baseline);q=seed(pg,True);assert q['results']==['ok']*3;mem(pg,ctx,'baseline menu');manage(pg);mem(pg,ctx,'baseline open');close(pg);mem(pg,ctx,'baseline closed');ctx.close();passed('baseline real browser close sample')
  origin,context,page=setup(a.root);q=seed(page,False);r['standardQuota']=q;assert q['results'][0]=='ok' and q['results'][1]=='ok';assert all(x in ['ok','QuotaExceededError'] for x in q['results']);q2=seed(page,True);r['compactQuota']=q2;assert q2['results']==['ok']*3;assert q2['season']==21;packed=page.evaluate('k=>localStorage.getItem(k)',keys[0]);assert page.evaluate('([k,raw])=>MFR23Slots.portable(localStorage.getItem(k))===raw',[keys[0],raw]);passed('real localStorage: standard and three compact 20-season saves; exact portable bytes')
  mem(page,context,'candidate menu');manage(page);mem(page,context,'candidate open');close(page);closed=mem(page,context,'candidate closed');assert closed['panelNodes']==0;passed('close releases hidden career DOM; slot bytes preserved')
  for language in ['ro','en']:
   page.locator('#mf-language').select_option(language)
   for w,h in [(732,292),(1366,768)]:
    page.set_viewport_size({'width':w,'height':h})
    for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
     page.evaluate('t=>MFInterface.set(t)',theme);manage(page);loc=page.locator('[data-r25103-storage-usage]');loc.scroll_into_view_if_needed();v=loc.evaluate('e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,width:innerWidth,clientWidth:e.clientWidth,scrollWidth:e.scrollWidth}}');assert v['left']>=-1 and v['right']<=w+1 and v['clientWidth']>0 and v['scrollWidth']<=v['clientWidth']+2,v;expected=f'{3*len(packed.encode())/1024:.1f} KiB';assert page.locator('[data-r25103-total]').inner_text()==expected;r['layout'].append({'language':language,'theme':theme,'viewport':[w,h],**v});assert page.evaluate('([keys,v])=>keys.every(k=>localStorage.getItem(k)===v)',[keys,packed]);
     if theme=='compact':page.screenshot(path=str(a.report.parent/f'storage-{language}-{w}.png'))
     close(page);assert page.locator('#r23-panel *').count()==0
   passed(language+': all eight themes, two sizes; exact aggregate, read-only')
  # Real quota failure on a standard restore of a compact career while other slots remain untouched.
  quota=page.evaluate('''([keys,packed])=>{const S=MFR23Slots,ad={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v),removeItem:k=>localStorage.removeItem(k)},slot=S.forSlot(ad,1);let filled=[];try{for(let i=0;i<32;i++){const k='qa-fill-'+i;try{localStorage.setItem(k,'x'.repeat(131072));filled.push(k);}catch(e){break;}}let error=null;try{slot.reencode(packed,false);}catch(e){error=e.name;}return {error,intact:keys.every(k=>localStorage.getItem(k)===packed),filled:filled.length};}finally{for(const k of filled)localStorage.removeItem(k);}}''',[keys,packed]);r['quotaFailure']=quota;assert quota['error']=='QuotaExceededError' and quota['intact'];passed('real quota rejection preserves all three confirmed saves')
  # A real service worker-controlled reload offline; then open and continue the saved career.
  page.set_viewport_size({'width':1366,'height':768});r['cache']=page.evaluate('async()=>({controller:navigator.serviceWorker.controller.scriptURL,caches:await caches.keys()})');context.set_offline(True);page.reload(wait_until='load');page.wait_for_function('()=>!!MFR23Slots && !!document.querySelector("#r23-entry [data-r23-slot]")');assert page.evaluate('([keys,v])=>keys.every(k=>localStorage.getItem(k)===v)',[keys,packed]);page.locator('#r23-entry [data-r23-slot="1"]').click();assert page.locator('#r23-panel').is_visible();before=page.evaluate('k=>MFR23Slots.decode(localStorage.getItem(k)).rev',keys[0]);page.locator('[data-r24120-menu]').click();page.locator('.r24120-drawer [data-r23-tab="match"]').click();kick=page.locator('[data-r23-act=kickoff]');bye=page.locator('[data-r23-act=bye]');
  if kick.is_visible():kick.click()
  elif bye.is_visible():bye.click()
  else:raise AssertionError('no league command available')
  assert page.evaluate('([keys,v,before])=>MFR23Slots.decode(localStorage.getItem(keys[0])).rev===before+1 && keys.slice(1).every(k=>localStorage.getItem(k)===v)',[keys,packed,before]);passed('service worker offline reload and real career command; other slots unchanged')
  assert not r['pageErrors'],r['pageErrors'];r['status']='PASS';persist();context.close();browser.close()
except Exception as e:
 r['status']='FAIL';r['error']=str(e);persist();print('FAIL',str(e),file=sys.stderr);sys.exit(1)
finally:
 for server in servers:server.shutdown();server.server_close()
