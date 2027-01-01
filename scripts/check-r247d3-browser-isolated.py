"""R24.7D.3 browser UI: expiring offers, contracts, inbound loans and persistence; injected assets and synthetic localStorage."""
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
report={'browser':'Chromium, injected runtime assets; Node parity plus actual DOM clicks', 'checks':[], 'pageErrors':[], 'limits':['Synthetic localStorage, CSP removed, network blocked','Stability/Drive/Cloud scripts excluded, no HTTP/PWA registration or physical phone test']}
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
        def tab(t):page.locator(f'.r23-tabs [data-r23-tab="{t}"]').click()
        def confirm(action,accept=True):
            page.once('dialog',lambda d:d.accept() if accept else d.dismiss());page.locator(f'[data-r23-act={action}]').click()
        def refresh_menu():page.evaluate('()=>{noSave=true;state=null;render()}')
        def expected(r,a):
            browser_raw=page.evaluate('([r,a])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),a))',[r,a])
            node="const C=require('./js/r23-career.js');const [r,a]=JSON.parse(require('fs').readFileSync(0,'utf8'));process.stdout.write(C.pack(C.command(C.unpack(r),a)));"
            node_raw=subprocess.check_output(['node','-e',node],input=json.dumps([r,a]).encode(),cwd=root).decode()
            assert browser_raw==node_raw
            return node_raw
        def fail_writes():page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}")
        def allow_writes():page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}')
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})")
        def found(n,name,edition='standard'):
            open_slot(n);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');assert page.locator('[name=rules]').input_value()=='standard';page.locator('[name=rules]').select_option(edition);page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        standard=found(1,'FC Standard Browser');assert json.loads(standard)['format']=='mf-r24.6';close_slot()
        initial=found(2,'FC Terms Browser','calibrated');tab('market');confirm('enable-roster');legacy=raw(2);assert json.loads(legacy)['format']=='mf-r24.7d2'
        confirm('enable-terms',False);assert raw(2)==legacy;fail_writes();confirm('enable-terms');assert raw(2)==legacy;allow_writes();confirm('enable-terms');assert json.loads(raw(2))['format']=='mf-r24.7d3';assert raw(1)==standard;record('Opt-in, cancellation, quota failure and retry; other slot unchanged')
        page.locator('[data-r24-view=free]').click();card=page.locator('[data-r24-target]').first;ident=card.get_attribute('data-r24-target');quote=card.get_attribute('data-r247d3-quote');before=portable(2);assert 'expires on day 2' in card.inner_text();card.locator('[data-r247d3-years]').select_option('3');card.evaluate("el=>el.dataset.r247d3Quote='stale'");page.once('dialog',lambda d:d.accept());card.locator('[data-r247d2-mode=expand]').click();assert portable(2)==before;assert 'offer expired or changed' in page.locator('#r23-panel').inner_text().lower();record('Stale offer rejected through actual button; no save mutation')
        card=page.locator(f'[data-r24-target="{ident}"]');card.locator('[data-r247d3-years]').select_option('3');page.once('dialog',lambda d:d.accept());card.locator('[data-r247d2-mode=expand]').click();assert portable(2)==expected(before,{'type':'market-free','id':ident,'out':None,'mode':'expand','quote':quote,'years':3});assert state(2)['squad']['players'][ident]['expires']==3;assert '19/24' in page.locator('[data-r247d2-roster]').inner_text();record('Three-season free signing, price and quote, exact command parity')
        page.locator('[data-r24-view=sell]').click();assert '0/900' in page.locator('[data-r247d3-resale]').inner_text();record('Resale restriction visible with completed-season minutes')
        page.locator('[data-r24-view=club]').click();card=page.locator('[data-r24-target]').filter(has=page.locator('[data-r23-act=market-loan][data-r247d2-mode=expand]:enabled')).first;ident=card.get_attribute('data-r24-target');quote=card.get_attribute('data-r247d3-quote');before=portable(2);page.once('dialog',lambda d:d.accept());card.locator('[data-r23-act=market-loan][data-r247d2-mode=expand]').click();assert portable(2)==expected(before,{'type':'market-loan','id':ident,'out':None,'mode':'expand','quote':quote});assert state(2)['squad']['players'][ident]['expires']==1;assert '20/24' in page.locator('[data-r247d2-roster]').inner_text();assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');page.screenshot(path=str(out.parent/'r247d3-market-mobile.png'));record('Inbound loan without exchange, exact command parity and mobile width')
        saved=portable(2);close_slot();manage(2);assert 'requires R24.7D.3' in page.locator('.r241-career-controls').inner_text();confirm('storage-compact');assert portable(2)==saved;close_slot();open_slot(2);tab('match');page.locator('[data-r23-act=kickoff]').click();mid=portable(2);assert state(2)['match']['minute']==15;close_slot();open_slot(2);assert portable(2)==mid;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert state(2)['match']['minute']==30;record('Compact career with both deal types restored at minute 15 and advanced once')
        while state(2)['phase'] in ['live','half']:
            page.locator('[data-r23-act=advance][data-r23-mode=step]').click()
        page.locator('[data-r23-act=next]').click();tab('market');page.locator('[data-r24-view=free]').click();card=page.locator('[data-r24-target]').first;assert 'expires on day 9' in card.inner_text();assert int(state(2)['marketTerms']['openingDay'])==1;record('Next-round sporting expiry changes independently of activation date')
        saved=portable(2);close_slot();page.locator('#mf-language').select_option('ro');open_slot(2);tab('market');assert 'Oferte, contracte și eligibilitate' in page.locator('[data-r247d3-terms]').inner_text();assert portable(2)==saved;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');record('RO/EN, mobile width and no save rewrite')
        close_slot();manage(2);confirm('restart');assert state(2)['marketTerms']['version']==1;assert not state(2)['marketBasic']['deals'];assert len(next(t for t in state(2)['teams'] if t['id']=='r23:club')['players'])==18;assert raw(1)==standard;record('Restart retains terms opt-in, clears only restarted career history')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
