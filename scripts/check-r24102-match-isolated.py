"""R24.10.2 match experience smoke; injected assets and synthetic storage."""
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
        page.evaluate("""()=>{const C=MFR23Career,s=C.create({country:'AND',seed:2026,manager:'Manager QA',name:'FC Victoria',color:'#c52f48',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});localStorage.setItem(C.KEY,C.pack(s));} """)
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact');open_slot(1);tab('match')
        while page.locator('[data-r23-act=bye]').is_visible():
            page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        saved=raw(1);room=page.locator('.r24102-match-room');assert room.get_attribute('data-r24102-state')=='ready'
        assert room.locator('.r24102-score-value').inner_text()=='VS';assert room.locator('.r24102-team').count()==2
        assert room.locator('.r2482-crest-own svg').evaluate('e=>e.outerHTML')==page.locator('.r24101-career-head .r24101-crest svg').evaluate('e=>e.outerHTML')
        assert raw(1)==saved;layout(390);page.screenshot(path=str(out.parent/'prematch-mobile.png'),animations='disabled')
        record('Pre-match preview, actual teams and crest, no write before kickoff')
        def current_match(n):
            st=state(n);c=(st.get('world') or {}).get('current');return c['match'] if c else st['match']
        def check_match(n,minute):
            m=current_match(n);assert m.get('minute',m['half']*45)==minute
            expected=page.evaluate('m=>({score:MFR23Match.score(m),stats:MFR23Match.stats(m)})',m)
            assert room.locator('.r24102-score-value').inner_text()==' – '.join(map(str,expected['score']))
            assert room.locator('[role=progressbar]').get_attribute('aria-valuenow')==str(minute)
            for k,v in expected['stats']['home'].items():
                if k=='goals':continue
                a,b=room.locator(f'[data-r24102-metric={k}] b').all_text_contents();assert float(a)==v and float(b)==expected['stats']['away'][k],(k,a,b,expected)
            assert room.locator('.r24102-journal .r24102-event').count()==len(m['events'])
            assert room.locator('.r24102-journal time').all_text_contents()==[str(e['minute'])+'′' for e in m['events']]
            return m
        room.locator('[data-r23-act=kickoff]').click();m=check_match(1,15);mid=raw(1)
        assert room.locator('[data-r23-act=advance][data-r23-mode=step]').evaluate('e=>e.getBoundingClientRect().top')<600
        page.set_viewport_size({'width':320,'height':740});layout(320);page.set_viewport_size({'width':390,'height':844});layout(390)
        own=m['home'] if m['home']['id']=='r23:club' else m['away']
        active_players=[p for p in own['players'] if p['id'] in own['xi'] and p['id'] not in own.get('inactive',[])]
        assert room.locator('.r24102-match-kpis b').all_text_contents()==[str(int(sum(p['energy'] for p in active_players)/len(active_players)+.5))+'%',str(5-own['subs'])+'/5']
        for theme in themes:
            close_slot();theme_select.select_option(theme);open_slot(1);layout(390);assert raw(1)==mid
            assert room.locator('.r24102-minute').inner_text()=='15′'
        record('All eight themes on live match, no overflow or save writes, energy and substitution budget from current XI')
        room.locator('[data-r23-act=coach-panel]').click();assert page.locator('#r23-decisions select').first.evaluate('e=>e===document.activeElement')
        plan=page.locator('[data-r23-plan=press]');old=plan.input_value();new='low' if old!='low' else 'high';plan.select_option(new)
        page.locator('.r23-sub-details summary').click();choices=page.locator('[data-r23-sub]:not(:disabled)').evaluate_all('els=>els.map(e=>({slot:Number(e.dataset.r23Sub),ids:[...e.options].map(o=>o.value).filter(Boolean)})).filter(e=>e.ids.length)')
        duplicate=next(((a,b,i) for a in choices for b in choices if a['slot']!=b['slot'] for i in a['ids'] if i in b['ids']),None);assert duplicate
        a,b,i=duplicate;page.locator(f'[data-r23-sub="{a["slot"]}"]').select_option(i);page.locator(f'[data-r23-sub="{b["slot"]}"]').select_option(i)
        assert room.locator('[data-r23-act=advance][data-r23-mode=step]').is_disabled();assert raw(1)==mid
        page.locator(f'[data-r23-sub="{b["slot"]}"]').select_option('');assert room.locator('[data-r23-act=advance][data-r23-mode=step]').is_enabled();assert raw(1)==mid
        page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'live-mobile.png'),animations='disabled')
        expected=page.evaluate('''([r,press,slot,id])=>{const s=MFR23Career.unpack(r),m=s.match,side=m.home.id===MFR23Career.USER?'home':'away';return MFR23Career.pack(MFR23Career.command(s,{type:'advance',mode:'step',plan:{...m[side].plan,press},changes:[{slot,in:id}]}))}''',[portable(1),new,a['slot'],i])
        room.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert portable(1)==expected;check_match(1,30)
        assert page.locator('.r23-feedback').first.inner_text().find('ultima intervenție')>=0
        record('Actual live score/stats/journal, pending tactical edit and substitution, duplicate guard, one confirmed advance')
        mid=raw(1);close_slot();page.locator('#mf-language').select_option('en');theme_select.select_option('minimal');page.set_viewport_size({'width':1440,'height':900});open_slot(1);assert raw(1)==mid;check_match(1,30);layout(1440)
        page.screenshot(path=str(out.parent/'live-desktop-light.png'),animations='disabled')
        room.locator('[data-r23-act=advance][data-r23-mode=step]').click();check_match(1,45);assert 'HALF-TIME' in room.inner_text()
        room.locator('[data-r23-act=finish]').click();check_match(1,90);assert 'FULL-TIME' in room.inner_text();assert state(1)['phase']=='report'
        page.screenshot(path=str(out.parent/'final-desktop.png'),animations='disabled');room.locator('[data-r23-act=next]').click();assert state(1)['phase'] in ['ready','complete'];record('Resume without writing, EN light desktop, half-time and full-time, next round')
        close_slot()
        page.evaluate('''()=>{const C=MFR23Career;let s=C.unpack(localStorage.getItem(C.KEY));while(s.phase!=='complete'){let action;if(s.phase==='ready')action={type:C.fixture(s)?'start':'bye'};else if(s.phase==='half')action={type:'finish',plan:s.match[C.userSide(s)].plan,changes:[]};else if(s.phase==='report')action={type:'next'};else throw Error(s.phase);s=C.command(s,action);}s=C.command(s,{type:'cup-open',kind:'national'});localStorage.setItem(C.KEY+'.2',C.pack(s));}''')
        theme_select.select_option('compact');page.set_viewport_size({'width':390,'height':844});open_slot(2);tab('match');assert room.get_attribute('data-r24102-state')=='ready';assert 'National Cup' in room.inner_text();room.locator('[data-r23-act=cup-kickoff]').click();check_match(2,15);layout(390)
        page.screenshot(path=str(out.parent/'cup-mobile.png'),animations='disabled')
        room.locator('[data-r23-act=cup-advance][data-r23-mode=period]').click();check_match(2,45)
        room.locator('[data-r23-act=cup-advance][data-r23-mode=period]').click();check_match(2,90);assert room.locator('.r24102-outcome').count()==1
        cup=state(2)['world']['current'];r=next(r for r in cup['rounds'][-1] if 'r23:club' in (r['home'],r['away']))
        if r.get('pen'):assert f"{r['pen']['h']}–{r['pen']['a']}" in room.locator('.r24102-outcome').inner_text()
        room.locator('[data-r23-act=cup-next]').click();assert state(2)['world']['current']['status'] in ['ready','complete'];assert raw(3) is None
        record('National Cup ready/live/final/next, result from actual cup state, independent slots')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
