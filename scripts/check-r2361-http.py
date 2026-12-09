"""Loopback Chromium smoke using real browser origin, localStorage and service worker if available.
No external accounts/network. Report blocked navigation separately from actual pass/failure.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve()
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
thread=Thread(target=server.serve_forever,daemon=True);thread.start()
report={'scope':'real loopback HTTP in headless Chromium; not a physical phone, live origin or Drive test','checks':[],'status':'not-tested'}
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);ctx=browser.new_context(viewport={'width':390,'height':844});page=ctx.new_page();page.set_default_timeout(10000)
        url=f'http://127.0.0.1:{server.server_port}/index.html'
        try:page.goto(url,wait_until='domcontentloaded',timeout=12000)
        except Exception as e:
            report.update(status='blocked' if 'ERR_BLOCKED_BY_ADMINISTRATOR' in str(e) else 'failed',error=str(e));print(report['status'],report['error'])
        else:
            try:
                page.locator('#r23-entry [data-r23-slot="1"]').wait_for();report['checks'].append('Actual HTTP entry loaded under site CSP')
                page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[name=manager]').fill('Manager HTTP QA');page.locator('[name=name]').fill('FC HTTP QA');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();raw=page.evaluate('()=>localStorage.getItem(MFR23Career.KEY)');assert raw and 'FC HTTP QA' in raw;report['checks'].append('Real localStorage career created')
                page.reload(wait_until='domcontentloaded');page.locator('#r23-entry [data-r23-slot="1"]').wait_for();assert page.evaluate('()=>localStorage.getItem(MFR23Career.KEY)')==raw;report['checks'].append('Real localStorage survives reload')
                page.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=15000);report['checks'].append('Real service worker controls the page')
                ctx.set_offline(True);page.reload(wait_until='domcontentloaded');page.locator('#r23-entry [data-r23-slot="1"]').wait_for();assert page.evaluate('()=>localStorage.getItem(MFR23Career.KEY)')==raw;report['checks'].append('Offline reload with actual service worker and career bytes');report['status']='pass'
            except Exception as e:report.update(status='failed',error=str(e));print('FAIL',str(e))
        ctx.close();browser.close()
finally:
    server.shutdown();server.server_close();thread.join(timeout=3);out.write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
