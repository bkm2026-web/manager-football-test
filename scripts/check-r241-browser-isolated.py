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
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['Injected fixture; CSP removed; no real HTTP/PWA verification','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation']}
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
        page=boot();page.locator('#mf-language').select_option('ro')
        page.locator('#r23-entry [data-r23-slot="1"]').click()
        page.locator('[name=manager]').fill('Manager R241');page.locator('[name=name]').fill('FC Visul Meu');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for()
        key='mf.r23.1.preview.career'
        def raw():return page.evaluate('k=>localStorage.getItem(k)',key)
        def state():return json.loads(json.loads(raw())['payload'])
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        before=state();page.locator('[data-r23-act=prepare-shape]').click();assert page.evaluate('document.activeElement.hasAttribute("data-r23-formation")');record('Starting XI shortcut focuses formation selector')
        for f,counts in [('4-4-2',[2,4,4,1]),('4-5-1',[1,5,4,1]),('3-5-2',[2,5,3,1]),('5-3-2',[2,3,5,1]),('4-3-3',[3,3,4,1])]:
            page.locator('[data-r23-formation]').select_option(f);v=state();assert v['tactics'].get('formation','4-3-3')==f;assert len(set(v['lineup']))==11;assert v['rng']==before['rng'] and v['teams']==before['teams'];assert page.locator('.r24-shape>div').evaluate_all('(rows)=>rows.map(r=>r.children.length)')==counts
        record('All five formations show correct starters, no change to squad data or RNG')
        page.locator('[data-r23-formation]').select_option('3-5-2');page.locator('#r24-formation').scroll_into_view_if_needed();page.locator('#r24-formation').screenshot(path=str(out.parent/'r241-formation-mobile.png'));record('Mobile formation diagram rendered')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
        page.set_viewport_size({'width':390,'height':844});page.locator('#mf-language').select_option('en');assert 'Starting XI' in page.locator('#r24-formation').inner_text();assert state()['tactics']['formation']=='3-5-2';record('Responsive widths and English presentation preserve formation')
        page.locator('[data-r23-act=kickoff]').click();m=state()['match'];side='home' if m['home']['id']=='r23:club' else 'away';assert m[side]['plan']['formation']=='3-5-2';assert not page.locator('[data-r23-formation]').count();assert '3-5-2' in page.locator('.r23-match-score').inner_text();record('Selected shape is used and shown in live match; no mid-match shape change')
        snap=page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})');saved=raw();page.close();page=boot(snap);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==saved and page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('Live match restored byte-for-byte in a fresh page')
        page.locator('[data-r23-act=coach-panel]').click();page.locator('[data-r23-plan=press]').select_option('high');page.locator('[data-r23-act=coach-step]').click();v=state();assert v['match'][side]['plan']['formation']=='3-5-2' and v['match'][side]['plan']['press']=='high';record('Live pressing adjustment preserves formation')
        while state()['phase'] in ['live','half']:
            page.locator('[data-r23-act=advance][data-r23-mode=step]').click()
        page.locator('[data-r23-act=next]').click();assert state()['tactics']['formation']=='3-5-2' and state()['tactics']['press']=='balanced';record('Next fixture retains planned formation but not match-only pressing')
        assert not report['pageErrors'],report['pageErrors'];ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
