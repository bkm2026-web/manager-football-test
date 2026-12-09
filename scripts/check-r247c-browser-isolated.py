"""R24.7C browser UI: rules selection and persistence; injected assets and synthetic localStorage."""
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
        def expected(r,a):return page.evaluate('([r,a])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),a))',[r,a])
        def fail_writes():page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}")
        def allow_writes():page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}')
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})")
        def found(n,name,edition='standard'):
            open_slot(n);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');assert page.locator('[name=rules]').input_value()=='standard';page.locator('[name=rules]').select_option(edition);page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        standard=found(1,'FC Standard Browser');assert json.loads(standard)['format']=='mf-r24.6';assert 'balanceVersion' not in state(1);record('Default founding remains Standard Basic')
        close_slot();initial=found(2,'FC Balance Browser','calibrated');assert json.loads(initial)['format']=='mf-r24.7c';assert state(2)['balanceVersion']==1;assert 'Experimental balance' in page.locator('.r23-identity').inner_text();assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('Experimental edition explicitly selected, five tabs unchanged')
        tab('club');assert page.evaluate('r=>MFR23Career.finance(MFR23Career.unpack(r)).periodIncome',initial)==1500;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');page.screenshot(path=str(out.parent/'r247c-club-mobile.png'));record('Club financial forecast in actual browser; 390px layout')
        close_slot();manage(2);assert 'requires R24.7C' in page.locator('.r241-career-controls').inner_text();confirm('storage-compact',False);assert raw(2)==initial;fail_writes();confirm('storage-compact');assert raw(2)==initial;allow_writes();confirm('storage-compact');assert portable(2)==initial;assert raw(1)==standard;record('Rule-version downgrade warning, opt-in compression and write failure protection')
        close_slot();open_slot(2);page.locator('[data-r23-act=kickoff]').click();saved=portable(2);assert state(2)['match']['minute']==15;assert state(2)['match']['balanceVersion']==1
        node="const C=require('./js/r23-career.js');let r=require('fs').readFileSync(0,'utf8');process.stdout.write(C.pack(C.command(C.unpack(r),{type:'kickoff'})));"
        assert subprocess.check_output(['node','-e',node],input=initial.encode(),cwd=root).decode()==saved;record('Exact Node/browser parity for calibrated kickoff, compact local state')
        close_slot();open_slot(2);assert portable(2)==saved;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();saved=portable(2);assert state(2)['match']['minute']==30;assert raw(1)==standard;record('Resume minute 15 and advance once to 30 without altering old slot')
        close_slot();manage(2);page.evaluate("()=>{const original=URL.createObjectURL;URL.createObjectURL=function(b){window.qaExport=b.text();return original.call(URL,b)}}");page.locator('[data-r23-act=export]').click();assert page.evaluate('()=>window.qaExport')==saved;confirm('storage-standard');assert raw(2)==saved;record('Portable export retains new rules; reverting storage is not a rules downgrade')
        close_slot();open_slot(3);page.locator('[data-r247b-import-compact]').select_option('compact');page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':saved.encode()});page.locator('.r23-identity').wait_for();assert portable(3)==saved;assert state(3)['balanceVersion']==1;assert raw(2)==saved;record('New-edition restore into independent compact slot')
        close_slot();manage(2);confirm('restart');assert raw(2)==initial;assert portable(3)==saved;record('Restart preserves rules edition and exact founding')
        close_slot();page.locator('#mf-language').select_option('ro');open_slot(2);assert 'Echilibrare experimentală' in page.locator('.r23-identity').inner_text();assert raw(2)==initial;assert raw(1)==standard;close_slot();manage(2);assert 'necesită R24.7C' in page.locator('.r241-career-controls').inner_text();record('RO edition and compatibility warning, preferences do not rewrite careers')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
