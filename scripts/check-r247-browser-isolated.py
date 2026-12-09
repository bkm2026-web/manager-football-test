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
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})");initial=create(1,'FC Integration Browser');assert json.loads(initial)['format']=='mf-r24.6';assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('New careers retain R24.6 save format and exactly five tabs')
        briefing=page.locator('[data-r247-briefing]');assert briefing.is_visible();briefing.locator('summary').click();assert 'The transfer window is open.' in briefing.inner_text();assert 'No sponsor signed' in briefing.inner_text();assert raw(1)==initial;assert page.locator('.r23-journey').count()==1;record('Read-only manager briefing and unique Your journey')
        briefing.locator('[data-r23-tab=club]').click();assert page.locator('[data-r246-club]').is_visible();assert raw(1)==initial;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=club-sponsor][data-r246-plan=local]').click();signed=raw(1);tab('match');briefing.locator('summary').click();assert 'No sponsor signed' not in briefing.inner_text();assert 'The transfer window is open.' in briefing.inner_text();assert raw(1)==signed;record('Contextual link reaches Club; signed sponsor clears alert')
        briefing.locator('[data-r23-tab=market]').click();assert raw(1)==signed;assert page.locator('[data-r23-act=market-view]').count()>0;record('Market link opens existing tab without writing')
        tab('match');briefing.locator('summary').click();briefing.evaluate("e=>e.scrollIntoView({block:'start'})");page.screenshot(path=str(out.parent/'r247-briefing-mobile.png'),full_page=False);assert page.evaluate('()=>document.documentElement.scrollWidth<=window.innerWidth+1');record('Briefing fits 390px mobile viewport')
        close_slot();# Controlled legal test fixture for low energy, expiring contract and injury.
        fixture=page.evaluate("()=>{const C=MFR23Career,s=C.create({country:'AND',seed:42,manager:'QA',name:'FC Fatigue',color:'#15803d',clubBasic:true});const players=C.user(s).players;for(const p of players)p.energy=65;const injured=players.find(p=>!s.lineup.includes(p.id));s.basic.availability[injured.id]={until:15,league:0,international:0};s.squad.players[injured.id].expires=1;return C.pack(s)}")
        page.evaluate('([k,r])=>localStorage.setItem(k,r)',[keys[1],fixture]);page.evaluate('()=>{noSave=true;state=null;render()}');open_slot(2);briefing.locator('summary').click();assert 'injured (14 days)' in briefing.inner_text();assert '1 contracts expire' in briefing.inner_text();assert raw(2)==fixture;briefing.locator('[data-r23-tab=squad]').first.click();assert page.locator('[data-r247-training]').is_visible();assert raw(2)==fixture;record('Injury and expiring contract lead to Squad; assistant suggestion is read-only')
        advice=page.locator('[data-r23-act=training-advice]');page.once('dialog',lambda d:d.dismiss());advice.click();assert raw(2)==fixture;record('Cancel recommendation does not change career')
        page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}");page.once('dialog',lambda d:d.accept());advice.click();assert raw(2)==fixture;assert page.locator('.r23-error').is_visible();page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}');page.once('dialog',lambda d:d.accept());advice.click();assert raw(2)==expected(fixture,{'type':'squad-training','focus':'recovery'});assert state(2)['rev']==1;assert state(2)['squad']['teamFocus']=='recovery';assert raw(1)==signed;record('Quota failure and retry: recovery plan committed once, other slot untouched')
        page.locator('[data-r24-team-training]').select_option('defence');assert state(2)['squad']['teamFocus']=='defence';assert page.locator('[data-r247-training]').is_visible();saved=raw(2);page.locator('[data-r247-training]').evaluate("e=>e.scrollIntoView({block:'center'})");page.screenshot(path=str(out.parent/'r247-training-mobile.png'),full_page=False);close_slot();open_slot(2);tab('squad');assert raw(2)==saved;assert state(2)['squad']['teamFocus']=='defence';record('Manual override persists; assistant never changes it automatically')
        close_slot();page.locator('#mf-language').select_option('ro');open_slot(2);briefing.locator('summary').click();assert 'Informare manager' in briefing.inner_text();assert 'contracte expiră' in briefing.inner_text();assert raw(2)==saved;record('Romanian briefing; changing language does not alter career')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
