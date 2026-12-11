"""Real local HTTP/Chromium PWA smoke; no public network, no deployment."""
import http.server, threading, functools, pathlib, sys, json, re
from playwright.sync_api import sync_playwright
root=pathlib.Path(sys.argv[1]).resolve();out=pathlib.Path(sys.argv[2]).resolve();r={'status':'RUNNING','checks':[],'errors':[]}
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
try:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)));threading.Thread(target=server.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{server.server_port}/index.html';r['origin']=url.rsplit('/',1)[0]
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']);ctx=b.new_context(viewport={'width':1366,'height':768},service_workers='allow');p=ctx.new_page();p.on('pageerror',lambda e:r['errors'].append(str(e)));p.goto(url,wait_until='domcontentloaded',timeout=12000);p.wait_for_function('()=>typeof MFR23Career!=="undefined"&&typeof MFR23Career.createCurrent==="function"',timeout=12000);ok('Actual HTTP entry loads current scripts')
  p.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=20000);ok('Service worker installed and controls actual browser page');r['caches']=p.evaluate('()=>caches.keys()');assert any(re.search(r'name="mf-release" content="([^"]+)"',(root/'index.html').read_text()).group(1) in x for x in r['caches']),r['caches'];p.evaluate('()=>localStorage.setItem("mfw125-qa","persisted")');ctx.set_offline(True);p.reload(wait_until='domcontentloaded',timeout=15000);p.wait_for_function('()=>typeof MFR23Career!=="undefined"&&typeof MFR23Career.createCurrent==="function"',timeout=12000);assert p.evaluate('()=>localStorage.getItem("mfw125-qa")')=='persisted';assert p.evaluate('()=>!!navigator.serviceWorker.controller');ok('Offline reload through real service worker preserves real localStorage');ctx.close();b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:
 r['status']='BLOCKED_OR_FAIL';r['failure']=str(e);print(str(e),flush=True)
finally:
 out.write_text(json.dumps(r,indent=2)+'\n')
 if 'server' in globals():server.shutdown()
