"""R24.10.8.1 menu preference regression; injected assets and synthetic storage."""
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
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def portable(n):return page.evaluate('r=>MFR23Slots.portable(r)',raw(n))
        def state(n):return json.loads(json.loads(portable(n))['payload'])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        bar=page.locator('.mf-language-bar')
        language=page.locator('#mf-language');currency=page.locator('#mf-currency')
        theme=bar.locator('[data-mf-interface-select]')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        assert theme.locator('option').evaluate_all('els=>els.map(e=>e.value)')==themes
        assert language.locator('option').evaluate_all('els=>els.map(e=>e.value)')==['en','ro']
        assert currency.locator('option').evaluate_all('els=>els.map(e=>e.value)')==['EUR','GBP','USD','BRL','JPY','RON']
        def set_legacy_header(hidden):
            page.evaluate('(hidden)=>{document.getElementById("top").hidden=hidden}',hidden)
        def assert_menu():
            assert bar.is_visible() and all(el.is_visible() for el in (language,currency,theme))
            d=page.evaluate("""()=>{const b=document.querySelector('.mf-language-bar'), box=b.getBoundingClientRect();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bar:[box.left,box.right,box.top,box.bottom],selects:[...b.querySelectorAll('select')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right,r.top,r.bottom,r.width,r.height]}),legacyHeader:getComputedStyle(document.getElementById('top')).display}}""")
            assert d['scrollWidth']<=d['width']+1,d
            assert d['legacyHeader']=='none',d
            assert len(d['selects'])==3,d
            for l,r,t,b,w,h in d['selects']:
                assert l>=-1 and r<=d['width']+1 and w>=44 and h>=44 and t>=d['bar'][2]-1 and b<=d['bar'][3]+1,d
            return d
        # Reproduce the forgotten state: classic header is CSS-hidden, but its hidden attribute is false.
        set_legacy_header(False)
        report['legacyHeaderFalse']={'computedBarDisplay':bar.evaluate('e=>getComputedStyle(e).display'),'computedHeaderDisplay':page.locator('#top').evaluate('e=>getComputedStyle(e).display')}
        if '--repro' in sys.argv:
            assert report['legacyHeaderFalse']=={'computedBarDisplay':'none','computedHeaderDisplay':'none'},report
            record('Regression reproduced on original archive: hidden classic header suppresses all three menu preferences')
            browser.close()
            sys.exit(0)
        assert_menu();set_legacy_header(True);assert_menu();set_legacy_header(False);assert_menu()
        record('All three selectors remain visible regardless of classic header hidden attribute')
        language.select_option('ro');currency.select_option('RON');theme.select_option('compact');assert_menu()
        assert page.evaluate('()=>[MFI18n.getLanguage(),MFMoney.getCurrency(),MFInterface.get()]')==['ro','RON','compact']
        assert page.evaluate('()=>[localStorage.getItem("mf.global.language.v1"),localStorage.getItem("mf.global.currency.v1"),localStorage.getItem("mf.interface.theme.v1")]')==['ro','RON','compact']
        assert all(raw(n) is None for n in (1,2,3))
        page.screenshot(path=str(out.parent/'menu-mobile.png'),animations='disabled')
        # Exercise each theme at representative widths; also check both languages on narrow mobile.
        for width in (320,390,1440):
            page.set_viewport_size({'width':width,'height':900 if width>700 else 844})
            for lang in ('ro','en'):
                language.select_option(lang)
                for name in themes:
                    theme.select_option(name);set_legacy_header(False);assert_menu()
                    assert page.evaluate('()=>document.documentElement.dataset.mfInterface')==name
        assert all(raw(n) is None for n in (1,2,3))
        theme.select_option('compact');language.select_option('ro');currency.select_option('EUR');assert_menu()
        page.screenshot(path=str(out.parent/'menu-desktop.png'),animations='disabled')
        record('48 theme/language/width combinations, selectors accessible; local preferences work without career writes')
        page.set_viewport_size({'width':390,'height':844});open_slot(2)
        form=page.locator('#r23-found');assert form.is_visible();assert not bar.is_visible()
        form.locator('[name=manager]').fill('Manager QA');form.locator('[name=name]').fill('FC Victoria');form.locator('[name=country]').select_option('AND');form.locator('button[type=submit]').click()
        page.locator('[data-r2482-dashboard]').wait_for();assert not bar.is_visible();saved=raw(2);assert saved
        close_slot();set_legacy_header(False);assert_menu();assert raw(2)==saved
        language.select_option('en');currency.select_option('USD');theme.select_option('minimal');assert_menu();assert raw(2)==saved
        manage(2);assert not bar.is_visible();close_slot();assert_menu();assert raw(2)==saved
        open_slot(2);assert page.locator('[data-r2482-dashboard]').is_visible();assert not bar.is_visible();close_slot();set_legacy_header(False);assert_menu()
        assert raw(2)==saved and raw(1) is None and raw(3) is None
        assert page.evaluate('()=>[MFI18n.getLanguage(),MFMoney.getCurrency(),MFInterface.get()]')==['en','USD','minimal']
        record('Founding, saved-career resume and management return restore preferences; unchanged career bytes')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
