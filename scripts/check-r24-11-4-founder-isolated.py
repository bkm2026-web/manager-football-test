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
        report['layout']=[]
        for w,h in [(732,292),(740,360),(1366,768)]:
            page.set_viewport_size({'width':w,'height':h})
            for lang in ['ro','en']:
                language.select_option(lang)
                for t in themes:
                    theme.select_option(t)
                    prefs_visible()
                    menu=page.evaluate("""()=>{const el=document.querySelector('#r23-entry');return {h:innerHeight,bottom:el.getBoundingClientRect().bottom,doc:document.documentElement.scrollHeight,scroll:el.scrollHeight,client:el.clientHeight}}""");report['layout'].append(dict(w=w,theme=t,lang=lang,step='menu',**menu));
                    if lang=='ro' and t=='compact':page.screenshot(path=str(out.parent/f'menu-{w}.png'))
                    open_slot(1);form=page.locator('#r23-found')
                    for step in ['identity','badge','colors','kits']:
                        form.locator('[data-r2411-step='+step+']').click();info=page.evaluate("""()=>{const el=document.querySelector('#r23-found'),submit=el.querySelector('button[type=submit]');return {h:innerHeight,bottom:el.getBoundingClientRect().bottom,doc:document.documentElement.scrollHeight,scroll:el.scrollHeight,client:el.clientHeight,submit:submit.getBoundingClientRect().bottom,fieldsOverflow:[...el.querySelectorAll('.r2411-block')].filter(e=>e.getBoundingClientRect().height>0).map(e=>e.scrollHeight-e.clientHeight)}}""");report['layout'].append(dict(w=w,theme=t,lang=lang,step=step,**info));
                        if lang=='ro' and t=='compact':page.screenshot(path=str(out.parent/f'found-{w}-{step}.png'))
                    close_slot()
                out.write_text(json.dumps(report,indent=2));print('done',w,lang,flush=True)
        report['failures']=[m for m in report['layout'] if m['doc']>m['h']+1 or m['bottom']>m['h']+1 or m.get('submit',0)>m['h']+1 or max(m.get('fieldsOverflow',[]) or [0])>2]
        out.write_text(json.dumps(report,indent=2));assert not report['failures'],report['failures'];assert not report['pageErrors'];browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2));raise
