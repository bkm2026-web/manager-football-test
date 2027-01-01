"""R24.9 main menu visual smoke; injected assets and synthetic storage."""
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
        theme_select=page.locator('.mf-language-bar [data-mf-interface-select]')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        assert theme_select.locator('option').evaluate_all('els=>els.map(e=>e.value)')==themes
        def layout(width):
            d=page.evaluate("""()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,hero:document.querySelector('.r249-hero')?.getBoundingClientRect().width,actions:[...document.querySelectorAll('#r23-entry .r249-slot-actions button')].map(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height])})""")
            assert d['scrollWidth']<=width+1,d
            assert d['hero']>0 and all(w>=44 and h>=44 for w,h in d['actions']),d
            assert 'url(' in page.locator('.r249-hero').evaluate('e=>getComputedStyle(e).backgroundImage')
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact');layout(390)
        assert page.locator('.r249-hero h1').inner_text()=='Start small.\nDream big.'
        assert page.locator('.r249-featured [data-r23-slot]').get_attribute('data-r23-slot')=='1'
        assert all(raw(n) is None for n in (1,2,3))
        page.screenshot(path=str(out.parent/'main-menu-mobile.png'),animations='disabled')
        record('Empty main menu RO: memorable brand, three career slots, first founding prominent; no writes')
        for theme in themes:
            theme_select.select_option(theme);layout(390)
            assert page.locator('.r249-hero h1').inner_text()=='Start small.\nDream big.'
        page.set_viewport_size({'width':320,'height':740});layout(320);page.set_viewport_size({'width':390,'height':844})
        record('Eight themes preserve the same brand, illustration, selector and usable mobile buttons; 320px smoke')
        theme_select.select_option('compact');open_slot(2)
        form=page.locator('#r23-found');assert form.is_visible();assert form.locator('[name=rules]').count()==0
        form.locator('[name=manager]').fill('Manager QA');form.locator('[name=name]').fill('FC Victoria');form.locator('[name=country]').select_option('AND');form.locator('button[type=submit]').click()
        page.locator('[data-r2482-dashboard]').wait_for();assert state(2)['basicEdition']==1;saved=raw(2);close_slot()
        assert page.locator('#r23-entry [data-r23-slot]').evaluate_all('els=>els.map(e=>e.dataset.r23Slot)')==['2','1','3']
        assert raw(1) is None and raw(3) is None
        layout(390);page.screenshot(path=str(out.parent/'main-menu-mobile-career.png'),animations='disabled');record('Founding unchanged; occupied slot appears first, other slots unaffected')
        page.set_viewport_size({'width':1440,'height':900});page.locator('#mf-language').select_option('en');layout(1440)
        assert page.locator('#r23-careers-title').inner_text()=='Your careers';assert page.locator('[data-r23-slot="2"]').inner_text()=='Continue career'
        page.screenshot(path=str(out.parent/'main-menu-desktop.png'),animations='disabled')
        theme_select.select_option('minimal');layout(1440);assert raw(2)==saved
        manage(2);assert page.locator('.r241-career-controls').is_visible();close_slot();assert raw(2)==saved
        open_slot(2);assert page.locator('[data-r2482-dashboard]').is_visible();assert raw(2)==saved
        record('Desktop EN: theme switch, career management and resume leave save bytes intact')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
