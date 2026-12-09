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
        page.set_viewport_size({'width':844,'height':390});theme.select_option('compact');prefs_visible()
        report['layout']=[]
        def measure(label,selector,strict=True):
            info=page.evaluate("""sel=>{let e=document.querySelector(sel);let r=e.getBoundingClientRect();return {doc:document.documentElement.scrollHeight,w:innerWidth,h:innerHeight,bottom:Math.round(r.bottom),scroll:e.scrollHeight,client:e.clientHeight,overflow:[...e.children].filter(x=>x.getBoundingClientRect().height>0&&x.scrollHeight>x.clientHeight+2).map(x=>[x.className,x.scrollHeight-x.clientHeight])}}""",selector)
            report['layout'].append(dict(label=label,theme=page.evaluate('MFInterface.get()'),**info));out.write_text(json.dumps(report,indent=2)+'\n');print(label,page.evaluate('MFInterface.get()'),info,flush=True)
            return info
        for w,h in [(844,390),(740,360),(1366,768),(1920,1080)]:
            page.set_viewport_size({'width':w,'height':h})
            for t in themes:
                page.evaluate('t=>MFInterface.set(t)',t);prefs_visible();measure('menu','#r23-entry')
        page.set_viewport_size({'width':844,'height':390});theme.select_option('compact');page.screenshot(path=str(out.parent/'menu.png'));page.locator('.r24112-entry-help').click();assert page.locator('.r24112-menu-dialog[open]').is_visible();page.locator('.r24112-menu-dialog[open] header button').click();open_slot(1);form=page.locator('#r23-found');form.locator('[name=manager]').fill('QA Manager');form.locator('[name=name]').fill('FC Aurora');form.locator('[name=country]').select_option('ROU')
        form.locator('[data-r2411-step=badge]').click();form.locator('[name=text]').fill('AURORA');form.locator('label.r2411-choice:has(input[name=shape][value=hex])').click()
        form.locator('[data-r2411-step=colors]').click();form.locator('[name=color]').evaluate('(e)=>{e.value="#e55242";e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));}')
        form.locator('[data-r2411-step=kits]').click();form.locator('label.r2411-choice:has(input[name=homePattern][value=chevron])').click();form.locator('[data-r2411-kit=away]').click();form.locator('label.r2411-choice:has(input[name=awayPattern][value=horizontal])').click()
        assert '#e55242' in page.locator('[data-r2411-preview]').inner_html();assert 'AURORA' in page.locator('[data-r2411-preview]').inner_text();assert raw(1) is None
        for w,h in [(844,390),(740,360),(1366,768),(1920,1080)]:
            page.set_viewport_size({'width':w,'height':h})
            for t in themes:
                page.evaluate('t=>MFInterface.set(t)',t);prefs_visible()
                for step in ['identity','badge','colors','kits']:
                    form.locator('[data-r2411-step='+step+']').evaluate('e=>e.click()');measure('found '+step,'#r23-found')
                    if t=='compact' and w==844:page.screenshot(path=str(out.parent/('found-'+step+'.png')))
        page.set_viewport_size({'width':844,'height':390});theme.select_option('compact');form.locator('[data-r2411-step=identity]').click();form.locator('button[type=submit]').click();page.locator('[data-r2482-dashboard]').wait_for();original=raw(1);identity=state(1)['identity'];assert identity['text']=='AURORA' and identity['shape']=='hex' and identity['home']['pattern']=='chevron' and identity['away']['pattern']=='horizontal';record('Founder custom identity persisted across four tabs')
        for w,h in [(844,390),(740,360),(1366,768),(1920,1080)]:
            page.set_viewport_size({'width':w,'height':h})
            for t in themes:
                page.evaluate('t=>MFInterface.set(t)',t)
                for tab in ['home','match','squad','market','finance','table','club','messages']:
                    page.locator(f'[data-r23-tab={tab}]').first.evaluate('e=>e.click()');measure(tab,'.r2482-screen')
                    if t=='compact' and w==844:page.screenshot(path=str(out.parent/(tab+'.png')))
        page.set_viewport_size({'width':844,'height':390});page.evaluate('MFInterface.set("compact")')
        page.locator('[data-r23-tab=squad]').first.click();row=page.locator('.r24112-player-row').first;row.locator(':scope > .r24112-open').click();d=page.locator('.r24112-dialog[open]');assert d.is_visible();d.locator('.r24112-card-tabs button').nth(1).click();assert d.locator('[data-r24-player-summary]').is_visible();page.screenshot(path=str(out.parent/'player.png'));d.locator('.r24112-dialog-head button').click();assert not d.count();assert raw(1)==original
        page.locator('[data-r23-tab=market]').first.click();page.locator('.r24112-player-row').first.locator(':scope > .r24112-open').click();d=page.locator('.r24112-dialog[open]');assert d.is_visible();d.locator('.r24112-card-tabs button').last.click();assert d.locator('[data-r247d3-years]').is_visible();d.locator('[data-r247d3-years]').select_option('3');assert page.locator('.r24112-dialog[open] [data-r247d3-years]').input_value()=='3';page.screenshot(path=str(out.parent/'offer.png'));page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();assert raw(1)==original
        # Verify that grid rows really fit their own content; a fixed outer height is not sufficient.
        for tab in ['squad','market']:
            page.locator(f'[data-r23-tab={tab}]').first.click()
            rows=page.locator('.r24112-list-panel > .r23-player-list > .r24112-player-row')
            geometry=rows.evaluate_all("""els=>els.map(e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,scroll:e.scrollHeight,client:e.clientHeight}})""")
            for i,a in enumerate(geometry):
                assert a['scroll']<=a['client']+2,(tab,a)
                for b in geometry[i+1:]:
                    assert not (min(a['right'],b['right'])-max(a['x'],b['x'])>1 and min(a['bottom'],b['bottom'])-max(a['y'],b['y'])>1),(tab,a,b)
            if tab=='market':page.screenshot(path=str(out.parent/'market.png'))
            else:page.screenshot(path=str(out.parent/'squad.png'))
        record('List rows do not overlap or clip their own contents')
        page.locator('[data-r23-tab=market]').first.click()
        for view in ['free','sell','loans','watch','history','reports','club']:
            btn=page.locator('.r24104-market-tabs button').filter(has_text={'free':'Free agents','sell':'Sales','loans':'Loans out','watch':'Watchlist','history':'History','reports':'Reports','club':'Clubs'}[view]).first
            btn.click();measure('market '+view,'.r2482-screen')
        record('Seven market tabs navigable')
        page.locator('[data-r23-tab=match]').first.click();page.locator('[data-r23-act=prepare-shape]').click();assert page.locator('.r24112-dialog[open] [data-r23-formation]').is_visible();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();page.locator('[data-r23-act=kickoff]').click();page.locator('[data-r23-act=coach-panel]').click();assert page.locator('.r24112-dialog[open] #r23-decisions, #r23-decisions .r24112-dialog[open]').count();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert not report['pageErrors'],report['pageErrors'];measure('live match','.r2482-screen');page.screenshot(path=str(out.parent/'live.png'))
        for w,h in [(740,360),(844,390),(1366,768)]:
            page.set_viewport_size({'width':w,'height':h})
            for t in themes:
                page.evaluate('t=>MFInterface.set(t)',t);measure('live match','.r2482-screen')
        page.set_viewport_size({'width':844,'height':390});page.evaluate('MFInterface.set("compact")')
        # A match advances only on existing match commands, not on opening detail cards.
        snap=raw(1);page.locator('.r24112-strip button').filter(has_text='Stats & events').click();assert page.locator('.r24112-dialog[open] .r24102-stats').is_visible();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();assert raw(1)==snap
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();measure('half time','.r2482-screen')
        page.locator('[data-r23-act=finish]').click();measure('final result','.r2482-screen');page.screenshot(path=str(out.parent/'final.png'))
        page.locator('[data-r23-act=close]').first.click();measure('occupied menu','#r23-entry')
        page.set_viewport_size({'width':740,'height':360});language.select_option('ro')
        for t in themes:
            page.evaluate('t=>MFInterface.set(t)',t);measure('menu RO','#r23-entry')
        theme.select_option('compact');open_slot(2);form=page.locator('#r23-found');form.locator('[name=manager]').fill('Manager de test');form.locator('[name=name]').fill('Clubul Aurora București')
        for t in themes:
            page.evaluate('t=>MFInterface.set(t)',t)
            for step in ['identity','badge','colors','kits']:
                form.locator('[data-r2411-step='+step+']').evaluate('e=>e.click()');measure('found RO '+step,'#r23-found')
        close_slot();theme.select_option('compact');open_slot(1)
        for t in themes:
            page.evaluate('t=>MFInterface.set(t)',t)
            for tab in ['home','match','squad','market','finance','table','club','messages']:
                page.locator(f'[data-r23-tab={tab}]').first.evaluate('e=>e.click()');measure('RO '+tab,'.r2482-screen')
                if t=='compact':page.screenshot(path=str(out.parent/('ro-'+tab+'.png')))
        page.evaluate('MFInterface.set("compact")');page.locator('[data-r23-tab=messages]').first.click();page.locator('.r24112-strip button').filter(has_text='Istoric informări').click();assert page.locator('.r24112-dialog[open] [data-r247d-message]').count()>0
        row=page.locator('.r24112-dialog[open] [data-r247d-message]').first;row.locator(':scope > .r24112-open').click();assert page.locator('.r24112-dialog[open]').count()==2;page.locator('.r24112-dialog[open]').last.locator('.r24112-dialog-head button').click();assert page.locator('.r24112-dialog[open]').count()==1;page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click()
        record('Romanian 740x360, all eight themes; nested message card returns to history')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r23-tab=squad]').first.click();page.locator('.r24112-player-row').first.locator(':scope > .r24112-open').click();assert page.locator('.r24112-dialog[open]').is_visible();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();assert not report['pageErrors'],report['pageErrors']
        record('Compact views, player card, transfer draft, tactical card, live and final match, occupied menu, portrait fallback')
        failures=[m for m in report['layout'] if m['doc']>m['h']+1 or m['bottom']>m['h']+1 or m['scroll']>m['client']+2 or m['overflow']]
        report['layoutFailures']=failures;out.write_text(json.dumps(report,indent=2)+'\n');assert not failures,failures
        browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2));raise
