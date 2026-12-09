"""R24.11 founding editor smoke test: isolated Chromium, synthetic local storage."""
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
        def fit():
            info=page.evaluate('''()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,formBottom:document.querySelector('#r23-found')?.getBoundingClientRect().bottom,scrollHeight:document.documentElement.scrollHeight})''')
            assert info['scrollWidth']<=info['width']+1,info
            return info
        def prefs_visible():
            assert bar.is_visible() and language.is_visible() and currency.is_visible() and theme.is_visible()
        page.evaluate('()=>{document.getElementById("top").hidden=false}')
        prefs_visible();assert len(theme.locator('option').all())==8;assert len(currency.locator('option').all())==6
        open_slot(1);form=page.locator('#r23-found');assert form.is_visible();prefs_visible();assert not page.locator('[data-r23-import]').count();assert not form.locator('[name=balanceVersion]').count()
        page.locator('[data-r2411-step=kits]').click();form.locator('button[type=submit]').click();assert form.locator('[name=manager]').is_visible() and raw(1) is None
        form.locator('[name=manager]').fill('QA Manager');form.locator('[name=name]').fill('FC Aurora');form.locator('[name=country]').select_option('ROU')
        page.locator('[data-r2411-step=badge]').click();form.locator('[name=text]').fill('FC AURORA');form.locator('label.r2411-choice:has(input[name=shape][value=hex])').click();form.locator('[name=symbol]').select_option('star')
        for k,c in [('color','#e55242'),('secondary','#173c42'),('accent','#f8e6ab')]:
            form.locator('[name='+k+']').evaluate('(el,c)=>{el.value=c;el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));}',c)
        preview=page.locator('[data-r2411-preview]');assert 'FC AURORA' in preview.inner_text();assert '#e55242' in preview.inner_html();assert '#173c42' in preview.inner_html()
        page.locator('[data-r2411-step=kits]').click();form.locator('[name=homeBase]').select_option('primary');form.locator('label.r2411-choice:has(input[name=homePattern][value=chevron])').click();page.locator('[data-r2411-kit=away]').click();form.locator('[name=awayBase]').select_option('accent');form.locator('label.r2411-choice:has(input[name=awayPattern][value=horizontal])').click();assert raw(1) is None
        record('Mobile editor: live crest, custom text, three colours, separate home/away kit choices, no save before founding; restore absent')
        for width,height in [(390,844),(844,390),(740,360),(1366,768),(1920,1080)]:
            page.set_viewport_size({'width':width,'height':height})
            for t in themes:
                theme.select_option(t);prefs_visible();fit()
            theme.select_option('compact');fit()
        page.set_viewport_size({'width':1366,'height':768});report['desktopLayout']=fit()
        # The complete desktop form is visible in a normal desktop viewport.
        assert report['desktopLayout']['formBottom']<=768+1,report['desktopLayout']
        page.set_viewport_size({'width':1280,'height':720});report['laptopLayout']=fit();assert report['laptopLayout']['formBottom']<=720+1,report['laptopLayout'];page.set_viewport_size({'width':1366,'height':768})
        record('All eight themes on 390/844/740/1366/1920 px; preferences visible; Compact Manager form fits 1366x768 and 1280x720')
        language.select_option('ro');assert form.locator('[name=manager]').input_value()=='QA Manager';assert form.locator('[name=text]').input_value()=='FC AURORA';assert form.locator('[name=homePattern]:checked').input_value()=='chevron';assert form.locator('[name=awayPattern]:checked').input_value()=='horizontal';assert form.locator('[name=country]').input_value()=='ROU';currency.select_option('RON');assert form.locator('[name=name]').input_value()=='FC Aurora'
        page.set_viewport_size({'width':844,'height':390});fit();page.screenshot(path=str(out.parent/'founder-landscape.png'));page.set_viewport_size({'width':1366,'height':768});page.locator('[data-r2411-kit=home]').click();page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'founder-desktop.png'),animations='disabled')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r2411-step=badge]').click();page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'founder-mobile.png'),animations='disabled',full_page=True)
        page.locator('[data-r2411-step=kits]').click();page.locator('[data-r2411-kit=away]').click();page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'kits-mobile.png'),animations='disabled',full_page=True)
        record('Language/currency/theme switching retains entire unsaved draft and both kit selections')
        form.locator('button[type=submit]').click();page.locator('[data-r2482-dashboard]').wait_for();s=state(1);expected={'version':1,'shape':'hex','symbol':'star','text':'FC AURORA','secondary':'#173c42','accent':'#f8e6ab','home':{'pattern':'chevron','base':'primary'},'away':{'pattern':'horizontal','base':'accent'}};assert s['identity']==expected,s.get('identity');assert s['color']=='#e55242' and s['country']=='ROU';assert 'FC AURORA' in page.locator('.r24101-career-head').inner_html();assert not bar.is_visible();original=raw(1);assert raw(2) is None
        page.set_viewport_size({'width':844,'height':390});fit();assert page.locator('.r2482-nav').evaluate('(e)=>getComputedStyle(e).position')=='sticky';assert page.locator('.r2482-nav-secondary').is_visible();page.screenshot(path=str(out.parent/'career-landscape.png'));assert raw(1)==original;page.set_viewport_size({'width':1920,'height':1080});fit();assert page.locator('#r23-panel').evaluate('(e)=>e.getBoundingClientRect().width')>=1900;page.set_viewport_size({'width':1366,'height':768});page.locator('[data-r23-tab=club]').first.click();page.locator('.r2411-club-identity').wait_for();assert 'FC AURORA' in page.locator('.r2411-club-identity').inner_html();page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'club-identity-desktop.png'),animations='disabled');assert raw(1)==original
        page.locator('[data-r23-tab=match]').first.click();kit=page.locator('[data-r2411-match-kit]');assert kit.count()==1;assert kit.get_attribute('data-r2411-match-kit') in ('home','away');assert '#e55242' in kit.inner_html();assert raw(1)==original;page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'match-identity-desktop.png'),animations='disabled');page.locator('[data-r24101-menu-back]').click();prefs_visible();assert 'FC AURORA' in page.locator('#r23-entry').inner_html();manage(2);assert page.locator('[data-r23-import]').is_visible() and not form.count();page.locator('[data-r247b-import-compact]').select_option('compact');page.locator('[data-r23-import]').set_input_files({'name':'test.json','mimeType':'application/json','buffer':portable(1).encode()});page.locator('[data-r2482-dashboard]').wait_for();assert state(2)['identity']==expected and raw(1)==original;assert json.loads(raw(2))['format']=='mfw-local-lz1'
        record('Founded identity persisted in career header, Club, match kit and menu; compact JSON restored via separate empty-slot management; original slot unchanged')
        page.set_viewport_size({'width':844,'height':390});fit()
        for tab in ['home','match','squad','market','finance','table','club','messages']:
            page.locator(f'[data-r23-tab={tab}]').first.click();fit()
        assert state(2)['identity']==expected
        page.locator('[data-r23-tab=match]').first.click()
        page.locator('[data-r23-act=kickoff]').click();mid=raw(2)
        for width,height in [(390,844),(740,360),(844,390),(1920,1080)]:
            page.set_viewport_size({'width':width,'height':height});fit();assert raw(2)==mid
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert raw(2)!=mid
        record('All eight career sections fit landscape width; active match survives rotation and continues')
        page.locator('[data-r24101-menu-back]').click();page.set_viewport_size({'width':844,'height':390});prefs_visible();fit();page.evaluate('()=>scrollTo(0,0)');page.screenshot(path=str(out.parent/'menu-landscape.png'))
        record('Landscape menu retains preferences and career slots')
        assert not report['pageErrors'],report['pageErrors']
        record('Zero page errors')
        browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2)+'\n');raise
