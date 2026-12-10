"""R24.12 native game shell: real clicks and geometry, isolated Chromium."""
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
        def visit(tab):
            page.locator('[data-r24120-menu]').click()
            page.locator(f'.r24120-drawer [data-r23-tab={tab}]').click()
            assert not page.locator('.r24120-drawer').is_visible()
        def shot(name):page.screenshot(path=str(out.parent/(name+'.png')))
        def geometry(tab,w,h,lang,theme):
            m=page.evaluate("""()=>{const r=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom,sh:e.scrollHeight,ch:e.clientHeight}};let s=document.querySelector('.r2482-screen'),header=document.querySelector('.r24120-header');const controls=[...s.querySelectorAll('button,select')].filter(e=>e.getBoundingClientRect().width>0&&!e.closest('dialog,.r24114-player-table,.r23-table-wrap,.r24114-message-list')).map(e=>({label:e.textContent.trim().slice(0,40),...r(e)}));return {doc:document.documentElement.scrollHeight,docWidth:document.documentElement.scrollWidth,screen:r(s),header:r(header),controls}}""");report['layout'].append(dict(tab=tab,w=w,h=h,language=lang,theme=theme,**m));return m
        assert raw(1)==original
        shot('home')
        page.locator('[data-r24120-menu]').click();shot('drawer');assert page.locator('.r24120-drawer [data-r23-tab=club]').is_visible();page.keyboard.press('Escape');assert not page.locator('.r24120-drawer').is_visible();assert raw(1)==original
        visit('squad');page.locator('[data-r24120-home]').click();assert page.locator('[data-r2482-dashboard]').is_visible();visit('squad');shot('squad');page.locator('.r24114-player-line').first.click();d=page.locator('.r24114-profile-dialog[open]');assert d.is_visible();shot('player');d.locator('.r24112-dialog-head button').click();assert raw(1)==original
        page.locator('.r24120-team-actions > button').click();assert page.locator('.r24112-dialog[open] .r24112-strip').is_visible();page.locator('.r24112-dialog[open] > .r24112-dialog-head button').click();visit('market');shot('market');page.locator('.r24114-player-line').first.click();d=page.locator('.r24114-profile-dialog[open]');assert d.is_visible();d.locator('.r24112-dialog-head button').click();assert raw(1)==original
        visit('match');shot('match');page.locator('[data-r23-act=prepare-shape]').click();d=page.locator('.r24112-dialog[open]').last;assert d.locator('.r24120-pitch-player').count()==11;shot('tactics');d.locator('.r24120-pitch-player').first.click();assert page.locator('[data-r23-xi]:focus').count()==1;d.locator('.r24112-dialog-head button').click();page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();assert raw(1)==original
        visit('club');page.locator('[data-r246-club] > .r24112-open').click();assert page.locator('.r24120-campus').is_visible();assert page.locator('.r24120-campus-object').count()==4;shot('campus');page.locator('.r24120-campus-stadium > button').click();d=page.locator('.r24112-dialog[open]').last;assert d.locator('[data-r246-target=stadium]').is_visible();shot('stadium');d.locator('.r24112-dialog-head button').click();page.locator('[data-r246-club] > .r24112-dialog > .r24112-dialog-head button').click();assert raw(1)==original
        visit('finance');assert page.locator('.r24120-finance-layout').is_visible();shot('finance');assert raw(1)==original
        record('Drawer, back, team tools, profile, offer, pitch, campus and finance: real click routes, no save changes')
        page.locator('.r24120-continue').click();assert page.locator('[data-r2482-screen=match]').is_visible();page.locator('[data-r23-act=kickoff]').click();shot('live');page.locator('[data-r23-act=advance][data-r23-mode=step]').click();page.locator('[data-r23-act=advance][data-r23-mode=step]').click();page.locator('[data-r23-act=finish]').click();shot('final');record('Existing kickoff, step and finish commands')
        import os
        quick=os.environ.get('MFW_QUICK')=='1'
        for w,h in ([(732,292)] if quick else [(732,292),(844,390),(1366,768)]):
            page.set_viewport_size({'width':w,'height':h})
            for lang in (['ro'] if quick else ['en','ro']):
                page.locator('[data-r24120-menu]').click();page.locator('.r24120-drawer [data-r23-act=close]').click();language.select_option(lang);open_slot(1)
                for t in (['compact'] if quick else themes):
                    page.evaluate('t=>MFInterface.set(t)',t)
                    for tab in ['home','squad','market','match','finance','table','club','messages']:
                        visit(tab);geometry(tab,w,h,lang,t)
                        if lang=='ro' and t=='compact':shot(f'ro-{w}-{tab}')
                out.write_text(json.dumps(report,indent=2))
        report['failures']=[]
        for m in report['layout']:
            if m['doc']>m['h']+1 or m['docWidth']>m['w']+1 or m['screen']['sh']>m['screen']['ch']+2:report['failures'].append([m['tab'],m['theme'],m['language'],m['w'],m['h'],'viewport overflow'])
            for i,a in enumerate(m['controls']):
                if a['x']<m['screen']['x']-1 or a['y']<m['screen']['y']-1 or a['right']>m['screen']['right']+1 or a['bottom']>m['screen']['bottom']+1:report['failures'].append([m['tab'],m['theme'],m['language'],m['w'],m['h'],'control outside screen',a['label']])
                for b in m['controls'][i+1:]:
                    if min(a['right'],b['right'])-max(a['x'],b['x'])>1 and min(a['bottom'],b['bottom'])-max(a['y'],b['y'])>1:report['failures'].append([m['tab'],m['theme'],m['language'],m['w'],m['h'],'overlap',a['label'],b['label']])
        page.set_viewport_size({'width':390,'height':844});visit('squad');shot('portrait');assert page.locator('.r24114-player-line').first.is_visible();assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1');record('Portrait fallback, accessible squad list')
        assert not report['pageErrors'],report['pageErrors'];out.write_text(json.dumps(report,indent=2));assert not report['failures'],report['failures'];browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2));raise
