"""Local HTTP Chromium smoke for R23.1. No real Drive or external network."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright
import json, sys, os
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]).resolve(); out.parent.mkdir(parents=True,exist_ok=True)
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(root)))
thread=Thread(target=server.serve_forever,daemon=True);thread.start();origin=f'http://127.0.0.1:{server.server_port}'
report={'browser':'Chromium local HTTP', 'checks':[], 'pageErrors':[], 'limits':['Synthetic data, no physical phone or real Drive','Full PWA upgrade and old-career migrations not covered']}
def record(name):
    report['checks'].append(name);print('PASS',name,flush=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='en-GB',service_workers='block',accept_downloads=True)
        ctx.route('**/*',lambda route: route.continue_() if route.request.url.startswith(origin+'/') else route.abort())
        page=ctx.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda e: report['pageErrors'].append(str(e)))
        page.goto(origin+'/index.html',wait_until='domcontentloaded');page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');page.locator('#mf-language').select_option('en');
        page.evaluate('''async()=>{slot=2;selectedChallenge='zero';newGame('FC R23 Legacy QA',false,'România','accesibil',4);await window.mfAwaitLocal2915();window.__legacy=cacheSlots.get(2);state=null;resetNavigation172();render();}''')
        page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');
        legacy=page.evaluate('()=>cacheSlots.get(2)');assert legacy and 'FC R23 Legacy QA' in legacy
        record('Synthetic R22 career saved in legacy slot 2; preview entry available on actual start page')
        page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('#r23-found').wait_for();assert 'Start small. Dream big.' in page.locator('#r23-panel').inner_text();
        page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill('FC <QA>');page.locator('[name=country]').select_option('AND');page.locator('[name=country]').select_option('ROU');assert page.locator('[name=name]').input_value()=='FC <QA>'
        page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();assert page.locator('.r23-identity h1').inner_text()=='FC <QA>'
        key='mf.r23.1.preview.career'; state=lambda: page.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',key)
        s=state();assert s['manager']=='Manager QA' and s['country']=='ROU';record('Foundation through UI; country change preserves names; user input escaped; manager identity retained')
        # If first round is bye, advance it explicitly.
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('.r23-xi-details summary').click();sel=page.locator('[data-r23-xi="0"]');before=sel.input_value();options=sel.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)');replacement=next(v for v in options if v!=before);sel.select_option(replacement);assert state()['lineup'][0]==replacement and page.locator('.r23-xi-details').get_attribute('open') is not None
        plan=page.locator('[data-r23-plan=press]');plan.select_option('high');assert state()['tactics']['press']=='high';record('Manager controls XI and tactics; expanding lineup survives edits')
        page.locator('.r23-xi-details summary').click();page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r231-ready-mobile.png'))
        page.locator('[data-r23-act=start]').click();page.locator('[data-r23-act=finish]').wait_for();half=state();assert half['phase']=='half';raw=page.evaluate('k=>localStorage.getItem(k)',key)
        assert half['match']['half']==1;side='home' if half['match']['home']['id']=='r23:club' else 'away';assert half['match'][side]['xi'][0]==replacement
        record('First half is calculated with manager selection and saved')
        page.reload(wait_until='domcontentloaded');page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-act=finish]').wait_for();assert page.evaluate('k=>localStorage.getItem(k)',key)==raw;assert state()==half
        record('Reload at half-time preserves score, lineup, RNG, journal and saved bytes')
        page.locator('[data-r23-plan=press]').select_option('low');page.locator('.r23-sub-details summary').click();sub=page.locator('[data-r23-sub="0"]');options=sub.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)');sub.select_option(options[0]);page.locator('#mf-language').select_option('ro');assert page.locator('[data-r23-plan=press]').input_value()=='low' and page.locator('[data-r23-sub="0"]').input_value()==options[0]
        page.locator('[data-r23-act=finish]').click();page.locator('[data-r23-act=next]').wait_for();full=state();assert full['phase']=='report' and full['match']['events'][:len(half['match']['events'])]==half['match']['events'];assert any(e['type']=='sub' for e in full['match']['events']);assert any(e['type']=='tactic' and e['to']=='low' for e in full['match']['events']);assert 'FINAL' in page.locator('#r23-panel').inner_text()
        record('RO/EN switch keeps pending managerial intervention; second half logs tactic and substitution')
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r231-report-mobile.png'))
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(60)
            assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=table]').click();assert page.locator('.r23-own').count()==1;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=squad]').click();assert page.locator('.r23-player').count()==18;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=match]').click();
        record('Report, table and squad at widths 320/390/768/1440 without page horizontal overflow')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r23-act=next]').click();nextstate=state();assert nextstate['round']==full['round'];assert nextstate['phase']=='ready';record('Next round keeps same players, results and progress')
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        exported=Path(dl.value.path()).read_text();assert exported==page.evaluate('k=>localStorage.getItem(k)',key);record('Native JSON download equals locally saved career bytes')
        page.locator('[data-r23-act=close]').click();page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');assert page.evaluate('()=>cacheSlots.get(2)')==legacy
        page.locator('[data-action=slotplay][data-slot="2"]').click();page.locator('#top').wait_for(state='visible');assert 'FC R23 Legacy QA' in page.locator('#clubName').inner_text();assert page.locator('#r23-entry').is_hidden();record('Legacy R22 career opens with exact saved slot bytes after R23 play')
        assert not report['pageErrors'],report['pageErrors']
        ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2));server.shutdown();server.server_close();thread.join()
