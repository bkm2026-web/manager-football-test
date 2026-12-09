"""R24.8.2 themes, responsive manager UI and save isolation; injected assets and synthetic storage."""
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
        def confirm(action,accept=True):
            page.once('dialog',lambda d:d.accept() if accept else d.dismiss());page.locator(f'[data-r23-act={action}]').click()
        def refresh_menu():page.evaluate('()=>{noSave=true;state=null;render()}')
        def dimensions():
            return page.evaluate("""()=>{const nav=document.querySelector('.r2482-nav'),box=nav?.getBoundingClientRect();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,nav:box?.height?getComputedStyle(nav).position:null,navBottom:box?.bottom,navHeight:box?.height,viewportHeight:innerHeight,primary:[...document.querySelectorAll('.r2482-nav-primary button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height})),dashboard:document.querySelector('.r2482-dashboard')?getComputedStyle(document.querySelector('.r2482-dashboard')).gridTemplateColumns:null}}""")
        def layout(width):
            d=dimensions();assert d['scrollWidth']<=width+1,d
            if d['nav']:
                assert d['nav']==('fixed' if width<900 else 'sticky'),d
                if width<900:assert abs(d['navBottom']-d['viewportHeight'])<=1,d
                assert all(x['w']>=44 and x['h']>=44 for x in d['primary']),d
            return d
        theme_select=page.locator('.mf-language-bar [data-mf-interface-select]')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact'];assert theme_select.locator('option').evaluate_all('els=>els.map(e=>e.value)')==themes
        assert theme_select.input_value()=='modern';assert theme_select.locator('option').last.inner_text()=='Compact Manager';record('Main menu contains all original theme IDs and the eighth Compact Manager; modern remains default')
        # Found a real synthetic career using the existing form; dashboard is the default landing.
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})")
        theme_select.select_option('compact');open_slot(1);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill('FC Compact QA');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click()
        page.locator('[data-r2482-dashboard]').wait_for();assert not theme_select.is_visible();assert state(1)['rev']==0;assert 'FC Compact QA' in page.locator('.r2482-next').inner_text();assert '18 players' in page.locator('.r2482-squad').inner_text();layout(390);record('Actual founding lands on Home, real club and 18-player data, no selector in career')
        # Complete-edition synthetic second slot, with existing state and results, untouched by theme changes.
        page.evaluate("""()=>{let C=MFR23Career,s=C.create({country:'ROU',manager:'Manager QA',name:'Academia Football World București',color:'#bc2432',seed:2026,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1});for(let i=0;i<5;i++){if(C.fixture(s)){s=C.command(s,{type:'start'});s=C.command(s,{type:'finish',plan:s.match[C.userSide(s)].plan});}else s=C.command(s,{type:'bye'});s=C.command(s,{type:'next'});}localStorage.setItem('mf.r23.1.preview.career.2',C.pack(s));}""")
        first=raw(1);second=raw(2);close_slot();assert theme_select.is_visible();report['layoutProbes']=[]
        # 8 themes x 2 languages x 5 viewport sizes, with actual menu switches. Main menu and dashboard are checked.
        for language in os.environ.get('MF_QA_LANGUAGES','ro,en').split(','):
            page.locator('#mf-language').select_option(language)
            for theme in os.environ.get('MF_QA_THEMES',','.join(themes)).split(','):
                theme_select.select_option(theme);assert page.locator('html').get_attribute('data-mf-interface')==theme
                assert page.evaluate("()=>localStorage.getItem('mf.interface.theme.v1')")==theme
                assert raw(1)==first and raw(2)==second
                for width,height in [(320,640),(390,844),(768,1024),(1024,768),(1440,900)]:
                    page.set_viewport_size({'width':width,'height':height});layout(width)
                    open_slot(2);page.locator('[data-r2482-dashboard]').wait_for();d=layout(width)
                    report['layoutProbes'].append({'theme':theme,'language':language,**d})
                    assert page.locator('.r2482-next').is_visible();assert page.locator('.r2482-balance').is_visible();assert page.locator('.r2482-mini-table .r23-own').count()==1
                    assert raw(2)==second and raw(1)==first
                    # Inspect actual nav and all section actions on phone and desktop in every theme.
                    if width in (390,1440):
                        for target in ['match','squad','market','finance','table','club','messages','home']:
                            tab(target);layout(width)
                        assert raw(2)==second and raw(1)==first
                    if theme=='compact' and language=='ro' and width in (390,1440):
                        page.screenshot(path=str(out.parent/f'compact-{width}.png'),full_page=True,animations='disabled')
                        page.screenshot(path=str(out.parent/f'compact-{width}-viewport.png'),animations='disabled')
                    close_slot();assert theme_select.input_value()==theme;assert raw(2)==second
                record(f'{theme} / {language}: 5 responsive viewports; 2 complete 8-section navigation cycles; all save bytes unchanged')
        page.set_viewport_size({'width':390,'height':844});page.locator('#mf-language').select_option('ro');theme_select.select_option('compact');open_slot(2)
        more=page.locator('[data-r23-act=more]');more.click();assert more.get_attribute('aria-expanded')=='true';assert page.locator('.r2482-nav-secondary').is_visible();page.keyboard.press('Escape');assert more.get_attribute('aria-expanded')=='false';assert not page.locator('.r2482-nav-secondary').is_visible();record('More opens and closes with Escape; mobile links are not focusable while hidden')
        # CTA routes to Match without changing save; explicit kickoff advances exact engine state.
        page.locator('.r2482-next [data-r23-tab=match]').click();assert raw(2)==second;assert page.locator('[data-r2482-screen=match]').is_visible()
        if not page.locator('[data-r23-act=kickoff]').is_visible():
            page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        before=portable(2);expected=page.evaluate('r=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),{type:"kickoff"}))',before)
        page.locator('[data-r23-act=kickoff]').click();assert portable(2)==expected;assert state(2)['match']['minute']==15
        mid=raw(2);tab('home');assert '15′' in page.locator('.r2482-next').inner_text();assert 'undefined' not in page.locator('.r2482-next').inner_text();assert raw(2)==mid;close_slot();theme_select.select_option('minimal');open_slot(2);assert page.locator('[data-r2482-screen=match]').is_visible();assert raw(2)==mid;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert state(2)['match']['minute']==30;record('Home CTA is read-only; exact kickoff parity, dashboard live score, change theme and resume minute 15 to 30')
        close_slot();saved=portable(2);manage(2);confirm('storage-compact');assert portable(2)==saved;assert raw(2)!=saved;close_slot();open_slot(2);assert state(2)['match']['minute']==30;assert raw(1)==first;record('Compact save and resumed match remain compatible; other slot unchanged')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['layoutProbes'])} dashboard layout combinations; {len(report['pageErrors'])} page errors")
