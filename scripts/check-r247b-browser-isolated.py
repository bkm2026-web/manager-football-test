"""R24.7B browser UI: actual DOM and codec; injected assets and synthetic localStorage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, re, base64, mimetypes, subprocess
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();long_raw=Path(sys.argv[3]).read_text();out.parent.mkdir(parents=True,exist_ok=True)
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
        open_slot(1);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill('FC Storage Browser');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();initial=raw(1);assert json.loads(initial)['format']=='mf-r24.6';assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('New career remains standard; exactly five tabs')
        close_slot();manage(1);assert page.locator('[data-r247b-storage]').is_visible();assert 'Standard' in page.locator('[data-r247b-storage]').inner_text();assert page.locator('.r23-tabs').count()==0;confirm('storage-compact',False);assert raw(1)==initial;record('Storage controls only in Manage career; cancel preserves original bytes')
        fail_writes();confirm('storage-compact');assert raw(1)==initial;assert page.locator('.r23-error').is_visible();allow_writes();confirm('storage-compact');compressed=raw(1);assert json.loads(compressed)['format']=='mfw-local-lz1';assert portable(1)==initial;assert len(compressed)<len(initial);record('Explicit compression; simulated quota failure then successful retry')
        page.locator('[data-r247b-storage]').evaluate("e=>e.scrollIntoView({block:'center'})");page.screenshot(path=str(out.parent/'r247b-storage-mobile.png'));assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');record('Compact storage controls fit mobile viewport')
        # Capture actual Blob offered for download (not a filesystem permission test).
        page.evaluate("()=>{const original=URL.createObjectURL;URL.createObjectURL=function(b){window.qaExport=b.text();return original.call(URL,b)}}")
        page.locator('[data-r23-act=export]').click();downloaded=page.evaluate('()=>window.qaExport');assert downloaded==initial;record('Export action emits exact compatible JSON, not the local compact envelope')
        close_slot();open_slot(1);page.locator('[data-r23-act=kickoff]').click();assert portable(1)==expected(initial,{'type':'kickoff'});live=portable(1);assert page.locator('[data-r23-act=advance]').count()>0
        # Kickoff advances to minute 15. Reopen, then advance once to 30.
        saved=portable(1);assert state(1)['match']['minute']==15;assert json.loads(raw(1))['format']=='mfw-local-lz1';close_slot();open_slot(1);assert portable(1)==saved;assert state(1)['match']['minute']==15;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();saved=portable(1);assert state(1)['match']['minute']==30;record('Compact save resumes exact live match at minute 15, then advances once to 30')
        close_slot();manage(1);fail_writes();old=raw(1);confirm('storage-standard');assert raw(1)==old;assert page.locator('.r23-error').is_visible();allow_writes();confirm('storage-standard');assert raw(1)==saved;record('Failed rollback retains compact bytes; successful rollback restores portable bytes')
        close_slot();open_slot(2);page.locator('[data-r247b-import-compact]').select_option('compact');page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':saved.encode()});page.locator('.r23-identity').wait_for();assert json.loads(raw(2))['format']=='mfw-local-lz1';assert portable(2)==saved;assert raw(1)==saved;record('Restore portable backup directly as compact, second slot independent')
        close_slot();report['longCareer']=page.evaluate("r=>{const t=performance.now(),c=MFWLocalCodec.compress(r),enc=performance.now()-t,t2=performance.now(),p=MFWLocalCodec.expand(c),dec=performance.now()-t2;return {exact:p===r,portableBytes:new TextEncoder().encode(r).length,compactBytes:c.length,compressMs:enc,expandMs:dec,revision:MFR23Slots.decode(c).rev}}",long_raw);assert report['longCareer']['exact'];assert report['longCareer']['compactBytes']<report['longCareer']['portableBytes'];record('Actual browser codec round-trip of 25-season career')
        page.evaluate('([k,r])=>{localStorage.setItem(k,MFWLocalCodec.compress(r));dispatchEvent(new StorageEvent("storage",{key:k}));}',[keys[2],long_raw]);manage(3);assert 'Compact' in page.locator('[data-r247b-storage]').inner_text();assert portable(3)==long_raw;page.locator('[data-r247b-storage]').evaluate("e=>e.scrollIntoView({block:'center'})");page.screenshot(path=str(out.parent/'r247b-long-mobile.png'));close_slot();assert portable(2)==saved;record('Long career displayed in independent third slot')
        page.locator('#mf-language').select_option('ro');manage(3);assert 'Spațiu de stocare' in page.locator('[data-r247b-storage]').inner_text();assert portable(3)==long_raw;record('Romanian storage controls; changing preferences preserves save')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
