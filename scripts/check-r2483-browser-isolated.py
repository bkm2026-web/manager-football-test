"""R24.8.3 unified founding, theme isolation and contract UI; injected assets and synthetic storage."""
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
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})")
        theme_select.select_option('compact');report['layoutProbes']=[]
        for n,language,width in [(1,'ro',390),(2,'en',1440)]:
            page.set_viewport_size({'width':width,'height':844 if width==390 else 900});page.locator('#mf-language').select_option(language);open_slot(n)
            form=page.locator('#r23-found');assert form.is_visible();assert form.locator('[name=rules]').count()==0;assert 'R24.7C' not in form.inner_text();assert 'R24.6' not in form.inner_text();layout(width)
            if n==1:page.screenshot(path=str(out.parent/'founding-mobile.png'),full_page=True,animations='disabled')
            form.locator('[name=manager]').fill('Manager QA');form.locator('[name=name]').fill('FC Unified QA');form.locator('[name=country]').select_option('AND');form.locator('button[type=submit]').click()
            page.locator('[data-r2482-dashboard]').wait_for();s=state(n);assert s['basicEdition']==1;assert s['balanceVersion']==1
            for k in ['managementBasic','rosterBasic','marketTerms','registrationBasic']:assert s[k],k
            assert json.loads(portable(n))['format']=='mf-r24.8.3';assert not theme_select.is_visible();report['layoutProbes'].append(layout(width));record(f'{language}: unified founding, all Basic extensions enabled, no technical rules selector, {width}px')
            tab('market');txt=page.locator('[data-r24-market]').inner_text();assert page.get_by_text('Contract actual:' if language=='ro' else 'Current contract:',exact=False).count()>0;assert page.get_by_text('Suspendările urmează fotbalistul' if language=='ro' else 'Suspensions follow the player',exact=False).count()==1;layout(width);record(f'{language}: current AI contract and competition sanctions displayed')
            first=raw(1);second=raw(2);close_slot();assert theme_select.is_visible();theme_select.select_option('minimal' if n==1 else 'compact');assert raw(1)==first and raw(2)==second
        page.set_viewport_size({'width':390,'height':844});open_slot(1);tab('match')
        while not page.locator('[data-r23-act=kickoff]').is_visible():
            page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('[data-r23-act=kickoff]').click();assert state(1)['match']['minute']==15;mid=raw(1);close_slot();theme_select.select_option('retro');open_slot(1);assert raw(1)==mid;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert state(1)['match']['minute']==30;assert raw(2)==second;record('Theme switch retains exact save; resume at minute 15 to 30, other slot unchanged')
        close_slot();saved=portable(1);manage(1);confirm('storage-compact');assert portable(1)==saved;assert raw(1)!=saved;close_slot();open_slot(1);assert state(1)['match']['minute']==30;record('Compact save and resumed unified career round-trip')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
