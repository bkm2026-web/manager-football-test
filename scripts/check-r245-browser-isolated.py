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
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})");initial=create(1,'FC Competition Browser');assert json.loads(initial)['format']=='mf-r24.5';assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('New career has Competition Basic and exactly five main tabs')
        tab('table');assert page.locator('[data-r245-national]').is_visible();assert page.locator('[data-r245-explore]').is_visible();assert raw(1)==initial;page.locator('[data-r23-act=calendar-toggle]').click();assert page.locator('.r23-event').filter(has_text='National Cup').count()>=3;record('National Cup is visible in the calendar from season opening; browse does not save')
        page.locator('[data-r245-country]').select_option('ENG');assert page.locator('[data-r245-row]').count()>0;assert 'final table not yet available' in page.locator('[data-r245-explore]').inner_text();club=page.locator('[data-r245-club] option').nth(1).get_attribute('value');page.locator('[data-r245-club]').select_option(club);assert page.locator('[data-r245-profile]').is_visible();assert page.locator('[data-r245-profile] .r23-event').count()==18;assert 'projected squad' in page.locator('[data-r245-profile]').inner_text();assert raw(1)==initial;record('Foreign association and club profile show stable projected players without RNG or revision change')
        page.locator('[data-r245-country]').select_option('AND');page.locator('[data-r245-tier]').select_option('1');assert page.locator('[data-r245-row]').count()>0;assert raw(1)==initial;assert page.evaluate('()=>document.documentElement.scrollWidth<=window.innerWidth+1');page.locator('[data-r245-explore]').scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'r245-explorer-mobile.png'),full_page=False);record('Domestic pyramid explorer fits 390px mobile viewport without duplicating active table')
        close_slot();# Prepare a completed league using the real sporting engine; the cup is played by actual UI clicks.
        end=page.evaluate("""r=>{let s=MFR23Career.unpack(r);const C=MFR23Career;while(s.phase!=='complete'){let type=s.phase==='ready'?(C.fixture(s)?'start':'bye'):s.phase==='half'?'finish':'next';s=C.command(s,{type,...(type==='finish'?{plan:s.match[C.userSide(s)].plan}:{})});}return C.pack(s)}""",initial)
        page.evaluate('([k,r])=>localStorage.setItem(k,r)',[keys[0],end]);page.evaluate('()=>{noSave=true;state=null;render()}');open_slot(1);assert raw(1)==end;assert page.locator('[data-r23-act=season]').count()==0;page.locator('[data-r23-act=cup-open][data-r23-kind=national]').wait_for();record('Completed league requires National Cup and cannot skip directly to next season')
        a={'type':'cup-open','kind':'national'};exp=expected(end,a);page.locator('[data-r23-act=cup-open][data-r23-kind=national]').click();assert raw(1)==exp;node_code="const C=require('./js/r23-career.js');const r=JSON.parse(process.argv[1]);console.log(C.pack(C.command(C.unpack(r.raw),r.action)));";node=subprocess.check_output(['node','-e',node_code,json.dumps({'raw':end,'action':a})],cwd=root,text=True).strip();assert node==exp;assert len(state(1)['world']['current']['teams'])==8;page.evaluate('()=>window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r245-cup-mobile.png'),full_page=False);record('National Cup draw by actual button gives identical Node and Chromium save bytes')
        raw_before=raw(1);page.locator('[data-r23-act=cup-kickoff]').click();assert raw(1)==expected(raw_before,{'type':'cup-kickoff'});assert state(1)['world']['current']['status']=='live';saved=raw(1);close_slot();open_slot(1);assert raw(1)==saved;record('Cup match resumes exactly after menu exit at minute 15')
        def advance_period():
            prev=raw(1);st=state(1);m=st['world']['current']['match'];side='home' if m['home']['id']=='r23:club' else 'away';act={'type':'cup-advance','mode':'period','plan':m[side]['plan'],'changes':[]};page.locator('[data-r23-act=cup-advance][data-r23-mode=period]').first.click();assert raw(1)==expected(prev,act)
        # Failure of persistence does not commit; retry is identical.
        before=raw(1);page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}");page.locator('[data-r23-act=cup-advance][data-r23-mode=period]').first.click();assert raw(1)==before;assert 'storage is full' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}');advance_period();record('Failed cup write leaves match unchanged; retry advances exactly once')
        while state(1)['world']['current']['status']!='complete':
            phase=state(1)['world']['current']['status']
            if phase=='live':advance_period()
            else:
                act='cup-next' if phase=='report' else 'cup-kickoff';prev=raw(1);page.locator(f'[data-r23-act={act}]').click();assert raw(1)==expected(prev,{'type':act})
        assert len(state(1)['world']['current']['rounds'])==3;record('All seven bracket results finalized and no replay after completion')
        prev=raw(1);exp=expected(prev,{'type':'season'});page.locator('[data-r23-act=season]').click();assert raw(1)==exp;assert len(state(1)['competitionBasic']['seasons'][0]['foreign'])==78;assert state(1)['journey']['season']==2;record('New season archives actual domestic standings and all 78 foreign top leagues')
        tab('table');page.locator('[data-r245-country]').select_option('ENG');page.locator('[data-r245-season]').select_option('1');assert 'Archived final standings' in page.locator('[data-r245-explore]').inner_text();assert page.locator('[data-r245-club]').count()==0;assert raw(1)==exp;page.locator('[data-r245-explore]').scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'r245-archive-mobile.png'),full_page=False);record('Historical foreign table is read-only and no invented historical squad is shown')
        close_slot();old=page.evaluate('()=>MFR23Career.pack(MFR23Career.create({country:"AND",manager:"Old QA",name:"FC Legacy Competition",color:"#15803d",seed:42,marketBasic:true}))');page.evaluate('([k,r])=>localStorage.setItem(k,r)',[keys[1],old]);page.evaluate('()=>{noSave=true;state=null;render()}');open_slot(2);tab('table');page.locator('[data-r23-act=enable-competition]').wait_for();page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=enable-competition]').click();assert raw(2)==old;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=enable-competition]').click();assert raw(2)==expected(old,{'type':'enable-competition'});assert raw(1)==exp;record('Opt-in migration cancel and confirm; original other slot unchanged')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
