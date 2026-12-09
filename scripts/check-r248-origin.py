"""One direct HTTP loopback navigation to a synthetic origin. If blocked, record it; no policy bypass."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,sys,os
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        body=b'<!doctype html><meta charset=utf-8><title>MFW synthetic origin QA</title><p>QA</p>'
        self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(body)
    def log_message(self,*args):pass
out=Path(sys.argv[1]);report={'scope':'Synthetic HTTP loopback origin, real Chromium localStorage if reachable; not production/PWA/physical devices','status':'NOT RUN','checks':[]};server=ThreadingHTTPServer(('127.0.0.1',0),Handler);Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);ctx=browser.new_context();page=ctx.new_page()
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=8000)
        except Exception as e:
            report['status']='BLOCKED' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'FAIL';report['error']=str(e)
        else:
            assert page.title()=='MFW synthetic origin QA';page.evaluate("()=>localStorage.setItem('mfw.qa','sentinel')");page.reload();assert page.evaluate("()=>localStorage.getItem('mfw.qa')")=='sentinel';report['checks'].append('Real localStorage write survives reload');other=ctx.new_page();other.goto(page.url);assert other.evaluate("()=>localStorage.getItem('mfw.qa')")=='sentinel';report['checks'].append('Second tab reads same origin bytes');report['status']='PASS';report['quota']='NOT RUN'
        browser.close()
except Exception as e:
    report['status']='FAIL';report['error']=repr(e)
finally:
    server.shutdown();server.server_close();out.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
