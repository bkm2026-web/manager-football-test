"""Real localhost navigation probe, isolated browser profile, no account or external requests."""
import argparse, functools, json, os, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('root',type=Path);p.add_argument('report',type=Path);p.add_argument('--chromium',default=os.getenv('MF_CHROMIUM','/usr/lib/chromium/chromium'));a=p.parse_args()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=srv.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{srv.server_port}';r={'status':'FAIL','checks':[],'errors':[]}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=a.chromium,headless=True,args=['--no-sandbox']);r['browser']=browser.version;ctx=browser.new_context(viewport={'width':1366,'height':768});ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort());page=ctx.new_page();page.on('pageerror',lambda e:r['errors'].append(str(e)));page.goto(origin+'/index.html',wait_until='load',timeout=8000);r['checks'].append('HTTP loaded');page.wait_for_function('()=>!!window.MFR23Slots',timeout=10000);page.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=20000);r['checks'].append('SW controls origin');ctx.set_offline(True);page.reload(wait_until='load',timeout=10000);page.wait_for_function('()=>!!window.MFR23Slots',timeout=10000);r['checks'].append('offline reload boots');assert not r['errors'];r['status']='PASS';ctx.close();browser.close()
except Exception as e:
 r['error']=str(e);r['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL'
finally:
 srv.shutdown();srv.server_close();a.report.parent.mkdir(parents=True,exist_ok=True);a.report.write_text(json.dumps(r,indent=2)+'\n');print(json.dumps(r));
