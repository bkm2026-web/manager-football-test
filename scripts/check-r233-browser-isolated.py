"""Actual Chromium DOM clicks with locally injected assets and simulated storage.
Fallback when HTTP navigation is blocked. Not a PWA/Drive/real storage test.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, re, base64, mimetypes
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
html=(root/'index.html').read_text();scripts=re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',html,flags=re.I)
def css_link(m):
    file=root/m[1];css=file.read_text()
    def resource(n):
        path=(file.parent/n[1]).resolve()
        if root not in path.parents or not path.is_file():return n[0]
        return 'url("data:'+(mimetypes.guess_type(path.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(path.read_bytes()).decode()+'")'
    css=re.sub(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)",resource,css)
    return '<style data-source="'+m[1]+'">'+css+'</style>'
content=re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',css_link,html)
content=re.sub(r'<link\b[^>]*>','',content)
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['HTTP navigation blocked by browser policy; CSP removed for injected fixture','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation']}
def record(name):report['checks'].append(name);print('PASS',name,flush=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='en-GB',service_workers='block',accept_downloads=True)
        ctx.route('**/*',lambda route:route.abort())
        def boot(snapshot=None,legacy=None):
            page=ctx.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
            page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
            page.evaluate("""snapshot=>{for(const key of ['localStorage','sessionStorage']){const m=new Map(key==='localStorage'?snapshot:[]);Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}if(!localStorage.getItem('mf.global.language.v1'))localStorage.setItem('mf.global.language.v1','en');localStorage.setItem('mf.interface.theme.v1','modern');}""",snapshot or [])
            for script in scripts:
                if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
                page.add_script_tag(content=(root/script).read_text())
            page.evaluate('''legacy=>{noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};if(legacy)cacheSlots.set(2,legacy);state=null;resetNavigation172();render();}''',legacy)
            page.evaluate('document.fonts.ready');page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');return page
        page=boot();page.locator('#mf-language').select_option('en');page.locator('#r23-entry [data-r23-slot="1"]').click()
        page.evaluate("Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=2026;return a;}})")
        page.locator('[name=manager]').fill('Manager R23.3');page.locator('[name=name]').fill('FC Visul Meu');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click()
        key='mf.r23.1.preview.career'; state=lambda: page.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',key);raw=lambda:page.evaluate('k=>localStorage.getItem(k)',key)
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        base=state();assert base['phase']=='ready';assert 'NEXT OPPONENT' in page.locator('#r23-panel').inner_text();assert 'YOUR JOURNEY' in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r233-ready-mobile.png'))
        record('Manager identity, next opponent, and journey context visible; deterministic seed 2026')
        page.locator('[data-r23-act=kickoff]').click();s15=state();assert s15['phase']=='live' and s15['match']['minute']==15;assert s15['round']==base['round'] and s15['results']==base['results'];assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('Kickoff reaches 15 minutes without committing round')
        snap=page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})');saved=raw();page.close();page=boot(snap);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==saved and state()==s15;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('Close and reopen at 15 minutes retains exact saved bytes, clock and state')
        side='home' if s15['match']['home']['id']=='r23:club' else 'away';page.locator('[data-r23-act=coach-panel]').click();assert page.evaluate("document.activeElement.dataset.r23Plan==='build'");page.locator('[data-r23-plan=press]').select_option('high');page.locator('.r23-sub-details summary').click();sub=page.locator('[data-r23-sub="0"]');inside=sub.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)')[0];sub.select_option(inside);assert state()==s15
        page.locator('#mf-language').select_option('ro');assert page.locator('[data-r23-plan=press]').input_value()=='high';assert page.locator('[data-r23-sub="0"]').input_value()==inside;assert state()==s15;record('Draft tactic and substitution remain uncommitted and survive RO/EN switch')
        page.locator('[data-r23-act=coach-step]').click();s30=state();assert s30['match']['minute']==30 and s30['match'][side]['plan']['press']=='high';assert s30['match'][side]['xi'][0]==inside;assert s30['match']['events'][:len(s15['match']['events'])]==s15['match']['events'];assert any(e['type']=='sub' and e['minute']==15 for e in s30['match']['events']);assert any(e['type']=='tactic' and e['minute']==15 for e in s30['match']['events']);assert 'După ultima intervenție' in page.locator('#r23-panel').inner_text();record('Jump to decisions and apply from bottom control: intervention at 15 affects only future play, with observed before/after feedback')
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r233-live-mobile.png'));page.locator('.r23-feedback').first.scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'r233-feedback-mobile.png'))
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();s45=state();assert s45['phase']=='half' and s45['match']['minute']==45;assert page.locator('[data-r23-plan=press]').input_value()=='high';assert page.locator('[data-r23-act=finish]').is_visible();record('Half-time and current match tactic retained without reapplying pre-match plan')
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();s60=state();assert s60['phase']=='live' and s60['match']['minute']==60;page.locator('[data-r23-plan=press]').select_option('low');page.locator('[data-r23-act=advance][data-r23-mode=period]').click();full=state();assert full['phase']=='report' and full['round']==base['round']+1 and full['match']['minute']==90;assert any(e['type']=='tactic' and e['minute']==60 and e['to']=='low' for e in full['match']['events']);assert full['match']['events'][:len(s60['match']['events'])]==s60['match']['events'];assert full['tactics']==base['tactics'] and full['lineup']==base['lineup'];record('At 60 minutes use rapid advance to final with tactic change; exactly one settlement and unchanged next-match plan')
        assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='90';assert 'Contribuții ale jucătorilor tăi' in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r233-report-mobile.png'));record('Full-time report shows named contributions from actual match journal')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(50);assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            for tab in ['squad','table','match']:
                page.locator('[data-r23-tab='+tab+']').click();assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
        record('Report, squad and competition views fit 320/390/768/1440 CSS pixels')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r23-act=next]').click();n=state();assert n['phase']=='ready' and n['round']==full['round'];assert 'Ultimul meci' in page.locator('#r23-panel').inner_text();assert n['tactics']==base['tactics'];page.screenshot(path=str(out.parent/'r233-return-mobile.png'));record('Next round shows last result and target without rewriting manager selection')
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        exported=Path(dl.value.path()).read_text();assert exported==raw();assert json.loads(exported)['format']=='mf-r23.3';page.close();page=boot();page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':exported.encode()});page.locator('.r23-identity').wait_for();assert raw()==exported;record('R23.3 native export and empty-slot restoration preserve exact bytes')
        assert not report['pageErrors'],report['pageErrors']
        ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
