"""Repeated career sessions and resize storms; isolated Chromium, simulated CPU throttle."""
from pathlib import Path
import argparse, importlib.util, json, os, time
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('root',type=Path);parser.add_argument('previous',type=Path);parser.add_argument('report',type=Path);parser.add_argument('--platform',choices=['mobile','desktop','both'],default='both');parser.add_argument('--cycles',type=int,default=3);a=parser.parse_args();root=a.root.resolve();base=a.previous.resolve();out=a.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'errors':[],'resizeComparison':{},'sessions':[],'limits':'Chromium local injection, synthetic storage and CDP CPU throttle. Timing is local, not Android physical performance, FPS, battery or total memory.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(name):r['checks'].append(name);print('PASS '+name,flush=True);persist()
def new(b,source,touch,w,he):
 c=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,device_scale_factor=1,service_workers='block');c.route('**/*',lambda route:route.abort());p=h.boot(c,source,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact'});p.set_default_timeout(12000)
 raw=p.evaluate('''k=>{const s=MFR23Career.create({country:'ROU',manager:'QA',name:'MFW Session Test',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const raw=MFR23Career.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS[0]);return c,p,raw
def unchanged(p,raw):assert p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==raw
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for label,source in [('R25.10.7',base),('R25.10.8',root)]:
   c,p,raw=new(b,source,True,732,292);p.wait_for_timeout(100)
   counts=p.evaluate('''async()=>{const count={gate:0,style:0};const gate=new MutationObserver(records=>count.gate+=records.length);gate.observe(document.querySelector('#mf-landscape-gate'),{subtree:true,childList:true,characterData:true});const style=new MutationObserver(records=>count.style+=records.length);style.observe(document.documentElement,{attributes:true,attributeFilter:['style']});const start=performance.now();for(let i=0;i<80;i++)window.dispatchEvent(new Event('resize'));const synchronousMs=performance.now()-start;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));gate.disconnect();style.disconnect();return {...count,events:80,synchronousMs};}''');r['resizeComparison'][label]=counts;unchanged(p,raw);c.close()
  assert r['resizeComparison']['R25.10.7']['gate']>0 and r['resizeComparison']['R25.10.8']['gate']==0 and r['resizeComparison']['R25.10.8']['style']==0;ok('Exact previous/current runtime comparison of 80 unchanged resize events')
  for touch,w,he in [(True,732,292),(False,1366,768)]:
   if a.platform!='both' and a.platform!=('mobile' if touch else 'desktop'):continue
   cycles=a.cycles
   c,p,raw=new(b,root,touch,w,he);cdp=c.new_cdp_session(p);cdp.send('Emulation.setCPUThrottlingRate',{'rate':4});p.wait_for_timeout(100)
   for i in range(cycles):
    start=time.perf_counter();p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r2482-screen').wait_for(state='visible');open_ms=round((time.perf_counter()-start)*1000,1)
    screen_times={}
    for tab in ['squad','market','finance','club']:
     start=time.perf_counter();p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').click();p.locator(f'[data-r2482-screen="{tab}"]').wait_for(state='visible');screen_times[tab]=round((time.perf_counter()-start)*1000,1)
    # Close from the actual rail. The panel must release every DOM node.
    p.locator('.r251032-career-rail [data-r23-act="close"]').click();assert p.locator('#r23-panel *').count()==0;assert not p.locator('dialog[open]').count();unchanged(p,raw)
    r['sessions'].append({'platform':'mobile-touch' if touch else 'desktop','viewport':[w,he],'cycle':i+1,'cpuThrottle':4,'openMs':open_ms,'navigationMs':screen_times,'panelNodesAfterClose':0});persist()
   c.close();ok(f'{cycles} repeated sessions with 4x CPU throttle, {w}x{he}: 4 screens/session, no remaining panel DOM or save changes')
  assert not r['errors'],r['errors'];r['status']='PASS';b.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
