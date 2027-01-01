"""Chromium clicks and Node/browser parity; injected assets and synthetic localStorage, not actual PWA."""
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
            if script=='js/r23-manager-ui.js':
                # Instrument the actual session adapter (no substitute sporting logic).
                page.evaluate("""()=>{window.qaCalls=[];const L=MFWLocalSession;window.MFWLocalSession={...L,forSlot(...args){const s=L.forSlot(...args);return {...s,apply(raw,action){qaCalls.push(['apply',s.id,action.type]);return s.apply(raw,action)},view(state,name,params){qaCalls.push(['view',s.id,name]);return s.view(state,name,params)}}}}}""")
            page.add_script_tag(content=(root/script).read_text())
        page.evaluate('()=>{noSave=true;state=null;resetNavigation172();render()}')
        page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible')
        page.locator('#mf-language').select_option('en')
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def state(n):return json.loads(json.loads(raw(n))['payload'])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def tab(t):page.locator(f'.r23-tabs [data-r23-tab="{t}"]').click()
        def section(v):page.locator(f'[data-r23-act=market-view][data-r24-view="{v}"]').click()
        def expected(r,a):return page.evaluate('([r,a])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),a))',[r,a])
        def create(n,name):
            open_slot(n);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})");initial=create(1,'FC Club Browser');assert json.loads(initial)['format']=='mf-r24.6';assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('New careers use Club Basic and retain exactly five tabs')
        tab('club');assert page.locator('[data-r246-club]').is_visible();assert page.locator('[data-r246-sponsor]').is_visible();assert raw(1)==initial;assert page.locator('[data-r23-act=club-invest]').count()==7;assert page.evaluate('()=>document.documentElement.scrollWidth<=window.innerWidth+1');record('Seven investments and two sponsor choices; read-only rendering at 390px')
        def buy(target):
            prev=raw(1);page.once('dialog',lambda d:d.accept());page.locator(f'[data-r23-act=club-invest][data-r246-target="{target}"]').click();assert raw(1)==expected(prev,{'type':'club-invest','target':target})
        button=page.locator('[data-r23-act=club-invest][data-r246-target=stadium]');page.once('dialog',lambda d:d.dismiss());button.click();assert raw(1)==initial;record('Cancel investment leaves cash and revision intact')
        buy('stadium');assert state(1)['clubBasic']['levels']['stadium']==2;assert state(1)['finance']['balance']==state(1)['finance']['openingCash']-4000
        node_code="const C=require('./js/r23-career.js');const r=JSON.parse(process.argv[1]);console.log(C.pack(C.command(C.unpack(r.raw),r.action)));";node=subprocess.check_output(['node','-e',node_code,json.dumps({'raw':initial,'action':{'type':'club-invest','target':'stadium'}})],cwd=root,text=True).strip();assert node==raw(1);record('Actual stadium button, Node/browser byte parity, shared balance debited once')
        prev=raw(1);page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}");page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=club-invest][data-r246-target=academy]').click();assert raw(1)==prev;assert page.locator('.r23-error').is_visible();page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}');buy('academy');record('Failed investment save does not debit; retry applies exactly once')
        buy('coach');buy('medical');buy('scout');prev=raw(1);page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=club-sponsor][data-r246-plan=performance]').click();assert raw(1)==expected(prev,{'type':'club-sponsor','plan':'performance'});assert page.locator('[data-r23-act=club-sponsor]').count()==0;record('Staff and sponsor actions persist through real controls')
        page.locator('[data-r246-club]').evaluate("e=>e.scrollIntoView({block:'start'})");page.screenshot(path=str(out.parent/'r246-club-mobile.png'),full_page=False);page.locator('[data-r246-sponsor]').scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'r246-sponsor-mobile.png'),full_page=False);assert page.evaluate('()=>document.documentElement.scrollWidth<=window.innerWidth+1');record('Club and sponsorship panels fit mobile viewport')
        saved=raw(1);tab('market');assert raw(1)==saved;tab('squad');assert raw(1)==saved;close_slot();open_slot(1);tab('club');assert raw(1)==saved;assert 'Performance partner' in page.locator('[data-r246-sponsor]').inner_text();record('Reload from menu retains investments and contract, other tabs do not write')
        close_slot();old=page.evaluate('()=>MFR23Career.pack(MFR23Career.create({country:"AND",manager:"Old QA",name:"FC Legacy Club",color:"#15803d",seed:42,competitionBasic:true}))');page.evaluate('([k,r])=>localStorage.setItem(k,r)',[keys[1],old]);page.evaluate('()=>{noSave=true;state=null;render()}');open_slot(2);tab('club');page.locator('[data-r23-act=enable-club]').wait_for();page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=enable-club]').click();assert raw(2)==old;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=enable-club]').click();assert raw(2)==expected(old,{'type':'enable-club'});assert raw(1)==saved;record('Explicit Club Basic opt-in, cancel then confirm, does not alter other slot')
        close_slot();page.locator('#mf-language').select_option('ro');open_slot(2);tab('club');assert 'Dezvoltarea clubului' in page.locator('[data-r246-club]').inner_text();assert 'Sponsori' in page.locator('[data-r246-sponsor]').inner_text();record('Romanian language labels render and global settings remain in main menu')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
