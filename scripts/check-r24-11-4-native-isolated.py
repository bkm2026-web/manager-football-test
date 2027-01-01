"""R24.11.4 native landscape UI: real clicks and geometry, isolated Chromium."""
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
        page.set_viewport_size({'width':732,'height':292});theme.select_option('compact');open_slot(1);form=page.locator('#r23-found');form.locator('[name=manager]').fill('QA Manager');form.locator('[name=name]').fill('FC Aurora');form.locator('[name=country]').select_option('ROU');form.locator('button[type=submit]').click();page.locator('[data-r2482-dashboard]').wait_for();original=raw(1)
        report['layout']=[]
        report['failures']=[]
        def geometry(tab):
            info=page.evaluate("""()=>{const screen=document.querySelector('.r2482-screen'),nav=document.querySelector('.r2482-nav'),r=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom,sh:e.scrollHeight,ch:e.clientHeight}};let controls=[...screen.querySelectorAll('button,select')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('dialog,.r24114-player-table,.r23-table-wrap')).map(e=>({label:e.textContent.trim().slice(0,55),...r(e)}));let rows=[...screen.querySelectorAll('.r24114-player-line')].filter(e=>e.getBoundingClientRect().width>0).slice(0,5).map(r);let list=screen.querySelector('.r24114-player-table');let header=list?.querySelector('.r24114-list-heading');return {width:innerWidth,height:innerHeight,doc:document.documentElement.scrollHeight,screen:r(screen),nav:r(nav),navButtons:[...nav.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent.trim(),...r(e)})),controls,rows,list:list?r(list):null,header:header?r(header):null}}""");report['layout'].append(dict(tab=tab,theme=page.evaluate('MFInterface.get()'),language=language.input_value(),**info));return info
        def visit(tab):page.locator(f'[data-r23-tab={tab}]').first.click()
        for tab in ['squad','market','match','home','club','finance','table','messages']:
            visit(tab);info=geometry(tab);print(tab,info,flush=True);page.screenshot(path=str(out.parent/(tab+'.png')))
        visit('squad');row=page.locator('.r24114-player-line').first;row.click();d=page.locator('.r24114-profile-dialog[open]');assert d.is_visible();page.screenshot(path=str(out.parent/'player.png'));d.locator('.r24112-card-tabs button').nth(1).click();page.screenshot(path=str(out.parent/'attributes.png'));d.locator('.r24112-card-tabs button').last.click();assert d.locator('[data-r24-player-training]').is_visible();d.locator('.r24112-dialog-head button').click();assert raw(1)==original
        visit('market');page.locator('.r24114-player-line').first.click();d=page.locator('.r24114-profile-dialog[open]');d.locator('.r24112-card-tabs button').last.click();assert d.locator('[data-r247d3-years]').is_visible();page.screenshot(path=str(out.parent/'offer.png'));d.locator('.r24112-dialog-head button').click();assert raw(1)==original
        visit('match');page.locator('[data-r23-act=prepare-shape]').click();d=page.locator('.r24112-dialog[open]').last;assert d.locator('[data-r23-formation]').is_visible();d.locator('.r24112-dialog-head button').click();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();page.locator('[data-r23-act=kickoff]').click();geometry('live');page.screenshot(path=str(out.parent/'live.png'));page.locator('[data-r23-act=advance][data-r23-mode=step]').click();geometry('live-step');page.locator('[data-r23-act=advance][data-r23-mode=step]').click();geometry('half');page.screenshot(path=str(out.parent/'half.png'));page.locator('[data-r23-act=finish]').click();geometry('final');page.screenshot(path=str(out.parent/'final.png'))
        record('Actual clicks: player profile, contract, market offer, starting XI, live and final match')
        visit('market');market=page.locator('.r24114-market-select');assert market.is_visible()
        for view in ['free','sell','loans','watch','history','reports','club']:
            market.select_option(view);assert market.input_value()==view;geometry('market '+view)
        visit('squad');page.locator('[data-r24104-squad-filter]').select_option('GK');assert page.locator('.r24114-player-line').count()>=2
        page.locator('[data-r24104-squad-filter]').select_option('all');ls=page.locator('.r24114-player-table');ls.evaluate('e=>e.scrollTop=100');row=page.locator('.r24114-player-line').nth(4);row.click();d=page.locator('.r24114-profile-dialog[open]');d.locator('.r24112-dialog-head button').click();assert ls.evaluate('e=>e.scrollTop')>0
        visit('messages');page.locator('.r24114-message-list .r24114-message-line').first.click();d=page.locator('.r24112-dialog[open]').last;assert d.locator('[data-r23-act=management-read]').is_visible();d.locator('.r24112-dialog-head button').click()
        visit('table');page.locator('.r24114-league-toolbar > .r24112-open').last.click();page.locator('.r24112-dialog[open] .r24112-strip button').filter(has_text='Sporting calendar').click();assert page.locator('.r24112-dialog[open]').count()==2;page.locator('.r24112-dialog[open]').last.locator('.r24112-dialog-head button').click();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click()
        record('Market category selector, squad filters, list scroll return, message and nested calendar cards')

        for w,h in [(732,292),(740,360),(844,390),(1366,768)]:
            page.set_viewport_size({'width':w,'height':h})
            for lang in ['en','ro']:
                close_slot();language.select_option(lang);open_slot(1)
                for t in themes:
                    page.evaluate('t=>MFInterface.set(t)',t)
                    for tab in ['squad','market','match','home','club','finance','table','messages']:
                        visit(tab);geometry(tab)
                        if lang=='ro' and t=='compact' and w in (732,844,1366) and tab in ('squad','market','match','home','club','table','messages','finance'):page.screenshot(path=str(out.parent/f'ro-{w}-{tab}.png'))
                out.write_text(json.dumps(report,indent=2))
        for m in report['layout']:
            ident=[m['tab'],m['theme'],m['language'],m['width'],m['height']];sc=m['screen'];nav=m['nav'];bad=report['failures']
            if m['doc']>m['height']+1 or sc['sh']>sc['ch']+2 or nav['sh']>nav['ch']+2:bad.append([ident,'viewport overflow'])
            for group,area in [(m['controls'],sc),(m['navButtons'],nav)]:
                for i,a in enumerate(group):
                    if a['x']<area['x']-1 or a['y']<area['y']-1 or a['right']>area['right']+1 or a['bottom']>area['bottom']+1:bad.append([ident,'control outside viewport',a['label']])
                    for b in group[i+1:]:
                        if min(a['right'],b['right'])-max(a['x'],b['x'])>1 and min(a['bottom'],b['bottom'])-max(a['y'],b['y'])>1:bad.append([ident,'control overlap',a['label'],b['label']])
            if m['list'] and m['rows']:
                if abs(m['rows'][0]['w']-m['header']['w'])>2 or m['rows'][0]['bottom']>m['list']['bottom']+1:bad.append([ident,'first row not fully visible/aligned'])
        assert not report['failures'],report['failures']
        assert not report['pageErrors'],report['pageErrors'];out.write_text(json.dumps(report,indent=2));browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2));raise
