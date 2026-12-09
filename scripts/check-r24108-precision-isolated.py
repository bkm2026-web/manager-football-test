"""R24.10.8 precision smoke; injected assets and synthetic storage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, re, base64, mimetypes, subprocess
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
    css=re.sub(r"url\(\s*['\"]?([^)\'\"]+)['\"]?\s*\)",resource,css)
    return '<style data-source="'+m[1]+'">'+css+'</style>'
content=re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',css_link,html)
content=re.sub(r'<link\b[^>]*>','',content)
report={'browser':'Chromium, injected runtime assets; actual DOM clicks and computed layout', 'checks':[], 'pageErrors':[], 'limits':['Synthetic localStorage, CSP removed, network blocked','Stability/Drive/Cloud scripts excluded, no HTTP/PWA registration or physical phone test']}
def record(name):
    report['checks'].append(name);print('PASS',name,flush=True)
    out.write_text(json.dumps(report,indent=2)+'\n')
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='en-GB',service_workers='block',accept_downloads=True)
        ctx.route('**/*',lambda route:route.abort())
        page=ctx.new_page();page.set_default_timeout(5000);page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
        page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
        page.evaluate("""()=>{for(const key of ['localStorage','sessionStorage']){const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}localStorage.setItem('mf.global.language.v1','en');localStorage.setItem('mf.interface.theme.v1','modern');}""")
        for script in scripts:
            if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
            page.add_script_tag(content=(root/script).read_text())
        page.evaluate('()=>{noSave=true;state=null;resetNavigation172();render()}')
        page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible')
        page.locator('#mf-language').select_option('en')
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def portable(n):return page.evaluate('r=>MFR23Slots.portable(r)',raw(n))
        def state(n):return json.loads(json.loads(portable(n))['payload'])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def tab(t):
            target=page.locator(f'.r23-tabs [data-r23-tab="{t}"]')
            if not target.is_visible():page.locator('[data-r23-act=more]').click()
            target.click()
            assert page.locator('[data-r2482-screen]').get_attribute('data-r2482-screen')==t
        theme_select=page.locator('.mf-language-bar [data-mf-interface-select]')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        assert theme_select.locator('option').evaluate_all('els=>els.map(e=>e.value)')==themes
        def layout(width):
            d=page.evaluate("""()=>{const nav=document.querySelector('.r2482-nav'),box=nav?.getBoundingClientRect();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,nav:box?.height?getComputedStyle(nav).position:null,navBottom:box?.bottom,viewportHeight:innerHeight,primary:[...document.querySelectorAll('.r2482-nav-primary button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))}}""")
            assert d['scrollWidth']<=width+1,d
            if d['nav']:
                assert d['nav']==('fixed' if width<900 else 'sticky'),d
                if width<900:assert abs(d['navBottom']-d['viewportHeight'])<=1,d
                assert all(x['w']>=44 and x['h']>=44 for x in d['primary']),d
        fixtures=json.loads(Path(sys.argv[3]).read_text());page.on('dialog',lambda d:d.accept())
        def put(k,value):page.evaluate('([k,v])=>localStorage.setItem(k,v)',[k,value])
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact')
        put(keys[0],fixtures['warning']['raw']);open_slot(1);tab('home');saved=raw(1)
        card=page.locator('.r2482-messages');notices=card.locator('.r2482-list-row');assert notices.count()<=3
        assert 'Salarii restante' in notices.first.inner_text(),card.inner_text()
        assert '1334' in re.sub(r'[^0-9]','',notices.first.inner_text()),notices.first.inner_text()
        layout(390);card.scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'attention-mobile.png'),animations='disabled');assert raw(1)==saved
        tab('messages');page.locator('[data-r247-briefing] summary').click();txt=page.locator('[data-r247-briefing]').inner_text();assert 'Salarii restante' in txt
        for m in fixtures['warning']['messages']:
            if m['kind']=='availability':assert m['name'] in txt
        assert raw(1)==saved;record('Financial warning first on dashboard; all individual absences retained in briefing; no browsing writes')
        close_slot();put(keys[0],fixtures['transfer']['raw']);open_slot(1);tab('market');page.locator('[data-r24-view="sell"]').click()
        transfer=fixtures['transfer'];sale=page.locator('[data-r24-sale="'+transfer['out']+'"]');assert sale.count()==1
        saved=raw(1);sale.locator('[data-r23-act=market-sell][data-r247d2-mode=reduce]').click();n=state(1);assert raw(1)!=saved
        assert n['lineup'][0]==transfer['extra'] and transfer['extra'] in n['registrationBasic']['lists']['league'];assert n['basic']['availability'][transfer['blocked']]['league']==1
        assert len(next(t['players'] for t in n['teams'] if t['id']==n['clubId']))==18
        assert raw(2) is None and raw(3) is None;record('Actual sale click synchronizes registration and first XI; suspension remains and other slots untouched')
        tab('squad');saved=raw(1);captain=page.locator('[data-r247d-captain]');captain.evaluate("e=>e.dispatchEvent(new Event('change',{bubbles:true}))");assert raw(1)==saved
        training=page.locator('[data-r24-team-training]');training.evaluate("e=>e.dispatchEvent(new Event('change',{bubbles:true}))");assert raw(1)==saved
        record('Same captain and team-training selection cause no save write')
        close_slot();assert 'FC Precision' in page.locator('#r23-entry').inner_text();saved=raw(1)
        for theme in themes:
            theme_select.select_option(theme);assert 'FC Precision' in page.locator('#r23-entry').inner_text();open_slot(1);tab('home');layout(390);assert raw(1)==saved;close_slot()
        # Changed contents (and later corruption) must not reuse stale summary; same-revision replacement covered in unit test.
        put(keys[0],fixtures['warning']['raw']);page.locator('#mf-language').select_option('en');open_slot(1);tab('home');assert 'Unpaid wages' in page.locator('.r2482-messages').inner_text();page.set_viewport_size({'width':1440,'height':900});layout(1440);page.screenshot(path=str(out.parent/'attention-desktop.png'),animations='disabled');close_slot()
        put(keys[0],'invalid raw save');page.evaluate('k=>window.dispatchEvent(new StorageEvent("storage",{key:k}))',keys[0]);assert page.locator('#r23-entry .r249-unavailable').count()==1;assert raw(1)=='invalid raw save'
        record('Eight themes, English desktop, changed storage and corrupt slot reflected in menu without destructive writes')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
