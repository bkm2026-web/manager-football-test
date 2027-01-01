"""R24.7D browser UI: management tools and persistence; injected assets and synthetic localStorage."""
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
        standard=found(1,'FC Standard Browser');assert json.loads(standard)['format']=='mf-r24.6';assert 'managementBasic' not in state(1);close_slot()
        initial=found(2,'FC Manager Browser','calibrated');assert json.loads(initial)['format']=='mf-r24.7c';assert state(2)['balanceVersion']==1
        tab('squad');assert page.locator('[data-r247d-tools]').is_visible();confirm('enable-management',False);assert raw(2)==initial
        fail_writes();confirm('enable-management');assert raw(2)==initial;allow_writes();confirm('enable-management');assert json.loads(raw(2))['format']=='mf-r24.7d';assert state(2)['balanceVersion']==1;assert raw(1)==standard;record('Opt-in only, canceled and failed activation preserve old saves; calibrated rules retained')
        x=state(2);captain=x['lineup'][0];page.locator('[data-r247d-captain]').select_option(captain);assert state(2)['managementBasic']['captain']==captain;assert state(2)['rng']==x['rng'];assert state(2)['finance']==x['finance'];record('Captain selection is explicit, no RNG or financial movement')
        page.locator('[data-r247d-task=lineup]').click();assert state(2)['managementBasic']['autoLineup'];page.locator('[data-r247d-task=training]').click();assert state(2)['managementBasic']['autoTraining'];page.locator('[data-r24-team-training]').select_option('attack');assert not state(2)['managementBasic']['autoTraining'];assert state(2)['squad']['teamFocus']=='attack';tab('match');page.locator('.r23-xi-details summary').click();page.locator('[data-r23-act=recommend]').first.click();assert not state(2)['managementBasic']['autoLineup'];record('Both delegations persist and manual training/XI disables respective automation')
        saved=raw(2);inbox=page.locator('[data-r247d-inbox] details');inbox.locator('summary').click();assert raw(2)==saved;msg=inbox.locator('[data-r247d-message]').first;msg.locator('[data-r23-act=management-read]').click();assert state(2)['managementBasic']['inbox'][0]['read'];assert inbox.get_attribute('open') is not None;close_slot();open_slot(2);assert state(2)['managementBasic']['inbox'][0]['read'];page.locator('[data-r247d-inbox] summary').click();page.locator('[data-r247d-inbox] [data-r23-act=tab][data-r23-tab=market]').first.click();assert page.locator('[data-r24-market]').is_visible();record('Read/unread survives reopen, browsing pure, contextual link goes to market')
        saved=raw(2);target=page.locator('[data-r24-target]').first;target.locator('[data-r23-act=management-scout]').click();assert state(2)['managementBasic']['reports'][0]['source']=='local-market-estimate';assert state(2)['rng']==json.loads(json.loads(saved)['payload'])['rng'];assert target.locator('[data-r23-act=management-scout]').is_disabled();page.locator('[data-r24-view=reports]').click();assert page.locator('[data-r247d-report]').count()==1;assert 'Estimated potential' in page.locator('[data-r247d-reports]').inner_text();page.screenshot(path=str(out.parent/'r247d-scout-mobile.png'));record('Dated scouting snapshot, explicit save, duplicate disabled and labeled estimate')
        tab('squad');assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');page.screenshot(path=str(out.parent/'r247d-tools-mobile.png'));assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('Five tabs and responsive 390px manager tools')
        saved=raw(2);close_slot();manage(2);assert 'requires R24.7D' in page.locator('.r241-career-controls').inner_text();confirm('storage-compact');assert portable(2)==saved;close_slot();open_slot(2)
        page.locator('[data-r23-act=kickoff]').click();mid=portable(2);assert state(2)['match']['minute']==15;assert state(2)['managementBasic']['captain']==captain
        node="const C=require('./js/r23-career.js');let r=require('fs').readFileSync(0,'utf8');process.stdout.write(C.pack(C.command(C.unpack(r),{type:'kickoff'})));"
        assert subprocess.check_output(['node','-e',node],input=saved.encode(),cwd=root).decode()==mid;tab('squad');assert page.locator('[data-r247d-captain]').is_disabled();assert page.locator('[data-r247d-task=lineup]').is_disabled();record('Compact kickoff is exactly Node equivalent; management settings locked mid-match')
        close_slot();open_slot(2);assert portable(2)==mid;page.locator('[data-r23-act=advance][data-r23-mode=step]').click();mid=portable(2);assert state(2)['match']['minute']==30;assert raw(1)==standard;record('Resume minute 15, advance once and preserve other slot')
        close_slot();manage(2);page.evaluate("()=>{const original=URL.createObjectURL;URL.createObjectURL=function(b){window.qaExport=b.text();return original.call(URL,b)}}");page.locator('[data-r23-act=export]').click();assert page.evaluate('()=>window.qaExport')==mid;close_slot();open_slot(3);page.locator('[data-r247b-import-compact]').select_option('compact');page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':mid.encode()});page.locator('.r23-identity').wait_for();assert portable(3)==mid;record('Portable export and restore retain leadership, messages, reports and edition')
        close_slot();manage(2);confirm('restart');restarted=state(2);assert restarted['balanceVersion']==1;assert restarted['managementBasic']['captain'] is None;assert not restarted['managementBasic']['reports'];assert portable(3)==mid;assert raw(1)==standard;record('Restart retains enabled edition, clears career decisions and history; slots isolated')
        close_slot();page.locator('#mf-language').select_option('ro');open_slot(2);saved=raw(2);tab('squad');assert 'Instrumentele managerului' in page.locator('[data-r247d-tools]').inner_text();assert 'Căpitan' in page.locator('[data-r247d-tools]').inner_text();assert raw(2)==saved;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');record('Romanian language UI without save rewrite')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
