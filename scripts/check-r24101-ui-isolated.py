"""R24.10.1 visual refinement and navigation smoke; injected assets and synthetic storage."""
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
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact');open_slot(1)
        form=page.locator('#r23-found');assert form.is_visible();assert form.locator('[name=rules]').count()==0
        form.locator('[name=manager]').fill('Manager QA');form.locator('[name=name]').fill('FC Victoria Bucuresti');form.locator('[name=country]').select_option('AND');form.locator('[name=color]').fill('#c52f48');form.locator('button[type=submit]').click()
        page.locator('[data-r2482-dashboard]').wait_for();assert state(1)['basicEdition']==1;saved=raw(1)
        assert page.locator('.r24101-career-head h1').inner_text()=='FC Victoria Bucuresti';assert page.locator('.r24101-career-head .r24101-crest text').text_content()=='VB'
        assert page.locator('.r2482-next .r2482-crest-own svg').evaluate('e=>e.outerHTML')==page.locator('.r24101-career-head .r24101-crest svg').evaluate('e=>e.outerHTML')
        assert page.locator('.r23-top').count()==0;assert page.locator('.r2482-next [data-r23-tab=match]').inner_text() in ['Pregătește meciul','Vezi etapa']
        layout(390);page.screenshot(path=str(out.parent/'career-mobile.png'),animations='disabled');record('Unified founding, compact header, contextual CTA, one club crest')
        close_slot();menu_crest=page.locator('.r249-saved .r24101-crest svg').evaluate('e=>e.outerHTML')
        for theme in themes:
            theme_select.select_option(theme);assert page.locator('.r249-hero h1').inner_text()=='Start small.\nDream big.'
            open_slot(1);layout(390);assert raw(1)==saved;assert page.locator('.r24101-career-head .r24101-crest svg').evaluate('e=>e.outerHTML')==menu_crest;close_slot()
        theme_select.select_option('compact');page.set_viewport_size({'width':320,'height':740});open_slot(1);layout(320);close_slot();page.set_viewport_size({'width':390,'height':844});open_slot(1)
        record('All eight themes on phone; 320px compact smoke; same crest in main menu and career; no save writes')
        page.locator('.r2482-standing [data-r24101-jump=r24101-table]').click();assert page.locator('[data-r2482-screen]').get_attribute('data-r2482-screen')=='table'
        assert page.locator('#r24101-table h2').evaluate('e=>e===document.activeElement')
        assert 'r24101-more-active' in page.locator('.r2482-more').get_attribute('class')
        page.locator('.r2482-more').click();assert page.locator('.r2482-more').get_attribute('aria-expanded')=='true';page.keyboard.press('Escape');assert page.locator('.r2482-more').get_attribute('aria-expanded')=='false'
        page.locator('.r2482-more').click();page.locator('#r24101-table h2').click();assert page.locator('.r2482-more').get_attribute('aria-expanded')=='false'
        for target in ['r24101-calendar','r24101-registration']:
            page.locator(f'.r24101-section-links [data-r24101-jump={target}]').click();assert page.locator(f'#{target} h2').evaluate('e=>e===document.activeElement')
        tab('squad');assert page.locator('#r24101-players .r23-player').count()==18
        for target in ['r24101-training','r24101-tools']:
            page.locator(f'.r24101-section-links [data-r24101-jump={target}]').click();assert page.locator(f'#{target} h2').evaluate('e=>e===document.activeElement')
        assert raw(1)==saved;tab('squad');page.screenshot(path=str(out.parent/'squad-mobile.png'),animations='disabled');record('Direct section shortcuts, accessible focus and More menu; no save writes')
        close_slot();page.set_viewport_size({'width':1440,'height':900});page.locator('#mf-language').select_option('en');open_slot(1);layout(1440)
        assert page.locator('.r24101-career-head [data-r24101-menu-back]').get_attribute('aria-label')=='Main menu';assert raw(1)==saved
        page.screenshot(path=str(out.parent/'career-desktop.png'),animations='disabled')
        for t in ['match','squad','market','finance','table','club','messages','home']:
            tab(t);layout(1440);assert raw(1)==saved
        close_slot();theme_select.select_option('minimal');open_slot(1);layout(1440);assert raw(1)==saved;page.screenshot(path=str(out.parent/'career-desktop-light.png'),animations='disabled')
        record('Desktop EN: all eight sections and light theme, no overflow or save writes')
        page.locator('.r2482-next [data-r23-tab=match]').click();assert raw(1)==saved
        for _ in range(3):
            if page.locator('[data-r23-act=kickoff]').is_visible():break
            page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('[data-r23-act=kickoff]').click();assert state(1)['match']['minute']==15;mid=raw(1);tab('home');assert page.locator('.r2482-next [data-r23-tab=match]').inner_text()=='Resume match';assert raw(1)==mid
        close_slot();page.set_viewport_size({'width':390,'height':844});theme_select.select_option('compact');open_slot(1);assert raw(1)==mid
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert state(1)['match']['minute']==30;assert raw(2) is None and raw(3) is None
        record('Contextual match CTA, resume at 15 and advance to 30; other slots remain empty')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
