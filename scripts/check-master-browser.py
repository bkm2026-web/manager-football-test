"""Local Chromium smoke: real onboarding, Master selector, match, IndexedDB and offline reload.
Requires Python playwright and a local Chromium executable. No network, OAuth or actual user saves.
"""
import argparse
import functools
import http.server
import json
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright

p=argparse.ArgumentParser();p.add_argument('--chromium',default='/usr/bin/chromium');args=p.parse_args()
root=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=args.chromium,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='ro-RO',service_workers='allow')
        ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page=ctx.new_page();page.set_default_timeout(30000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(origin+'/?error=isolated-test',wait_until='domcontentloaded')
        page.wait_for_function('() => Boolean(navigator.serviceWorker.controller)',timeout=45000)
        print('PASS local service worker controls the page',flush=True)
        page.locator('[data-action="w171open"][data-slot="2"]').click()
        for step in range(1,6):
            page.locator(f'.w171steps[aria-label="Pas {step} din 6"]').wait_for()
            if step==3: page.locator('#w171country').select_option('Canada')
            page.get_by_role('button',name='Continuă',exact=True).click()
        page.get_by_role('button',name='Începe cariera',exact=True).click()
        page.locator('#clubName > span:not([aria-hidden])').wait_for(timeout=60000)
        page.evaluate('() => window.mfAwaitLocal2915()')
        page.evaluate("() => { route173('club','facilitati'); render(); }")
        selector=page.locator('#masterprofile21')
        if not selector.is_visible():
            page.locator('#view summary').filter(has_text='Planul de investiții și condițiile strategice').click()
        selector.wait_for();assert selector.input_value()=='rc8'
        selector.select_option('master');page.wait_for_function('() => masterFullActive21()')
        print('PASS Master opt-in from actual club interface',flush=True)
        # A match in the real Chromium runtime produces the actual finance log.
        page.evaluate('() => {runStep();validateSave(state);return window.mfAwaitLocal2915();}')
        fp=page.evaluate('() => ({country:state.country,slot,season:state.season,step:state.stepN,profile:state.masterProfile21,budget:state.club.budget,ids:state.squad.map(p=>p.id),cash:state.masterCash21?.count||0,active:masterFullActive21(),db:Boolean(saveDB)})')
        assert fp['profile']=='master' and fp['active'] and fp['db'] and fp['cash']>0,fp
        print('PASS real match, finance journal and IndexedDB durable save',flush=True)
        ctx.set_offline(True)
        page.reload(wait_until='domcontentloaded');page.locator('#clubName > span:not([aria-hidden])').wait_for(timeout=60000)
        after=page.evaluate('() => ({country:state.country,slot,season:state.season,step:state.stepN,profile:state.masterProfile21,budget:state.club.budget,ids:state.squad.map(p=>p.id),cash:state.masterCash21?.count||0,active:masterFullActive21(),db:Boolean(saveDB)})')
        assert fp==after,(fp,after)
        page.evaluate('() => validateSave(state)')
        assert not errors,errors
        print(json.dumps({'pass':True,'chromium':browser.version,'country':after['country'],'slot':after['slot'],'season':after['season'],'step':after['step'],'master':after['active'],'playerCount':len(after['ids']),'cashEvents':after['cash'],'indexedDB':after['db'],'offlineReload':True,'pageErrors':errors},ensure_ascii=False),flush=True)
        ctx.close();browser.close()
finally:
    server.shutdown();server.server_close()
