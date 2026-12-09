"""R24.10.6 career and competition smoke; injected assets and synthetic storage."""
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
        page.locator('#mf-language').select_option('en')
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def portable(n):return page.evaluate('r=>MFR23Slots.portable(r)',raw(n))
        def state(n):return json.loads(json.loads(portable(n))['payload'])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def tab(t):
            target=page.locator(f'.r23-tabs [data-r23-tab="{t}"]')
            if not target.is_visible():page.locator('[data-r23-act=more]').click()
            target.click()
            assert page.locator('[data-r2482-screen]').get_attribute('data-r2482-screen')==t
        theme_select=page.locator('.mf-language-bar [data-mf-interface-select]')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        assert theme_select.locator('option').evaluate_all('els=>els.map(e=>e.value)')==themes
        def layout(width):
            d=page.evaluate("""()=>{const nav=document.querySelector('.r2482-nav'),box=nav?.getBoundingClientRect();return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,nav:box?.height?getComputedStyle(nav).position:null,navBottom:box?.bottom,viewportHeight:innerHeight,primary:[...document.querySelectorAll('.r2482-nav-primary button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({label:e.textContent.trim(),w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height}))}}""")
            assert d['scrollWidth']<=width+1,d
            if d['nav']:
                assert d['nav']==('fixed' if width<900 else 'sticky'),d
                if width<900:assert abs(d['navBottom']-d['viewportHeight'])<=1,d
                assert all(x['w']>=44 and x['h']>=44 for x in d['primary']),d
        fixture_path=out.parent/'fixtures.tmp.json'
        try:
            subprocess.run(['node',str(root/'scripts/check-r24106-fixtures.mjs'),str(fixture_path)],cwd=root,check=True)
            fixtures=json.loads(fixture_path.read_text())
        finally:fixture_path.unlink(missing_ok=True)
        report['fixtureCommands']=fixtures['commands']
        def load_fixture(k,section='table'):
            if page.locator('[data-r23-act=close]').is_visible():close_slot()
            page.evaluate('([k,v])=>localStorage.setItem(k,v)',[keys[0],fixtures['snapshots'][k]])
            open_slot(1);tab(section)
            assert raw(1)==fixtures['snapshots'][k]
        def engine(expression):return page.evaluate('(r)=>{const C=MFR23Career,s=C.unpack(r);return '+expression+'}',portable(1))
        def fixture_ids():return page.locator('[data-r24106-schedule] [data-r24106-fixture]').evaluate_all('els=>els.map(e=>e.dataset.r24106Fixture)')
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact')
        load_fixture('founding');saved=raw(1);cal=engine('C.calendar(s)')
        expected=[f['id'] for f in cal if f['fixture'] and f['status']!='played'][:5]
        assert fixture_ids()==expected and len(expected)==5
        assert page.locator('.r24106-possible [data-status=possible]').count()==3
        assert page.locator('#r24101-table tbody td:first-child').all_text_contents()==['—']*len(engine('C.table(s)'))
        assert '1–3' in page.locator('.r24106-deadlines').inner_text()
        page.locator('[data-r23-act=calendar-toggle]').click();assert fixture_ids()==[f['id'] for f in cal]
        page.locator('[data-r23-act=calendar-toggle]').click();assert fixture_ids()==expected;assert raw(1)==saved
        layout(390);page.locator('[data-r23-act=jump][data-r24101-jump=r24101-calendar]').click();page.screenshot(path=str(out.parent/'calendar-mobile.png'),animations='disabled')
        record('Founding: five confirmed fixtures, conditional cup rounds, exact full calendar and no invented standings or browse writes')
        load_fixture('live');live=page.locator('[data-r24106-schedule] [data-status=live]');assert live.count()==1;assert live.locator('.r24106-score b').inner_text()=='15′'
        load_fixture('report');saved=raw(1);cal=engine('C.calendar(s)');past=[f for f in cal if f['fixture'] and f['status']=='played'];future=[f for f in cal if f['fixture'] and f['status']!='played']
        assert fixture_ids()==[f['id'] for f in past[-2:]+future[:5]];assert page.locator('[data-status=live]').count()==0
        f=past[-1];r=f['result'];score=f"{r['h']}–{r['a']}" if r['home']=='r23:club' else f"{r['a']}–{r['h']}"
        assert page.locator(f'[data-r24106-fixture="{f["id"]}"] .r24106-score b').inner_text()==score
        rows=engine('C.table(s)');assert [int(x) for x in page.locator('#r24101-table tbody tr td:last-child b').all_text_contents()]==[r['pts'] for r in rows]
        assert raw(1)==saved;record('Live minute, finished score and table points match engine; next match remains scheduled')
        load_fixture('cupReady');saved=raw(1);cal=engine('C.calendar(s)');f=next(f for f in cal if f['competition']=='national' and f['status']=='current');assert f['id'] in fixture_ids();assert page.locator(f'[data-r24106-fixture="{f["id"]}"]').get_attribute('data-status')=='scheduled';assert raw(1)==saved
        load_fixture('cupReport');saved=raw(1);cal=engine('C.calendar(s)');f=[f for f in cal if f['competition']=='national' and f['fixture'] and f['status']=='played'][-1];r=f['result'];score=f"{r['h']}–{r['a']}" if r['home']=='r23:club' else f"{r['a']}–{r['h']}";item=page.locator(f'[data-r24106-fixture="{f["id"]}"]');assert item.locator('.r24106-score b').inner_text()==score
        if r.get('pen'):assert 'pen.' in item.inner_text()
        if r['winner']!='r23:club':assert page.locator('.r24106-possible').count()==0
        assert raw(1)==saved;record('National Cup confirmed fixture and actual result; no phantom future own rounds after elimination')
        load_fixture('season2','club');saved=raw(1);hist=engine('s.journey.history');overview=engine('C.overview(s)');cups=engine('s.world.history');assert len(hist)==1
        expected={'seasons':len(hist),'wins':overview['wins'],'promotions':sum(r['to']<r['tier'] for r in hist),'titles':sum(r['rank']==1 for r in hist),'cups':sum(r['winner']=='r23:club' for r in cups)}
        for k,v in expected.items():assert int(page.locator(f'[data-r24106-story] [data-stat={k}]').inner_text())==v
        assert page.locator('[data-r24106-milestone="0"]').count()==1
        for i,k in [(1,'wins'),(2,'promotions'),(3,'titles'),(4,'cups')]:assert page.locator(f'[data-r24106-milestone="{i}"]').count()==int(expected[k]>0)
        layout(390);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'story-mobile.png'),animations='disabled')
        page.locator('[data-r24106-story] [data-r24101-jump=r24106-history]').click();row=page.locator('[data-r24106-season="1"]');assert row.count()==1;assert f"{hist[0]['rank']}/{hist[0]['clubs']}" in row.inner_text();row.locator('summary').click();assert row.get_attribute('open') is not None
        assert raw(1)==saved;page.locator('[data-r23-act=jump][data-r24101-jump=r24106-explore]').click();page.locator('[data-r245-country]').select_option('CAN');assert raw(1)==saved;assert 'clasamentul nu este încă finalizat' in page.locator('[data-r245-explore]').inner_text().lower();page.locator('[data-r245-season]').select_option('1');assert 'simula' in page.locator('[data-r245-explore]').inner_text().lower();assert raw(1)==saved
        record('Actual archived season, club totals and earned milestones; explorer labels projected results, no career write')
        for theme in themes:
            close_slot();theme_select.select_option(theme);open_slot(1);tab('table');layout(390);tab('club');layout(390);assert raw(1)==saved
        page.set_viewport_size({'width':320,'height':740});layout(320);tab('table');layout(320)
        close_slot();page.set_viewport_size({'width':1440,'height':900});page.locator('#mf-language').select_option('en');theme_select.select_option('minimal');open_slot(1);tab('table');layout(1440)
        page.locator('[data-r23-act=jump][data-r24101-jump=r24101-calendar]').click();page.screenshot(path=str(out.parent/'calendar-desktop.png'),animations='disabled');tab('club');layout(1440);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'story-desktop.png'),animations='disabled')
        assert raw(1)==saved;assert raw(2) is None and raw(3) is None
        record('Eight themes on club and competitions at 390px, narrow 320px and English light desktop, independent slots and no writes')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
