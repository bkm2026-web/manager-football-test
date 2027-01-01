"""Actual Chromium DOM clicks with locally injected assets and simulated storage.
Fallback when HTTP navigation is blocked. Not a PWA/Drive/real storage test.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, sys, os, re, base64, mimetypes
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
    css=re.sub(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)",resource,css)
    return '<style data-source="'+m[1]+'">'+css+'</style>'
content=re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',css_link,html)
content=re.sub(r'<link\b[^>]*>','',content)
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['Injected fixture; CSP removed; no real HTTP/PWA verification','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation','Recovery URL navigation not attempted; archived UI exercised using equivalent DOM state']}
def record(name):report['checks'].append(name);print('PASS',name,flush=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='en-GB',service_workers='block',accept_downloads=True)
        ctx.route('**/*',lambda route:route.abort())
        def boot(snapshot=None,legacy=None,recovery=False):
            page=ctx.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
            page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
            page.evaluate("""snapshot=>{for(const key of ['localStorage','sessionStorage']){const m=new Map(key==='localStorage'?snapshot:[]);Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}if(!localStorage.getItem('mf.global.language.v1'))localStorage.setItem('mf.global.language.v1','en');if(!localStorage.getItem('mf.interface.theme.v1'))localStorage.setItem('mf.interface.theme.v1','modern');}""",snapshot or [])
            for script in scripts:
                if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
                if recovery and script=='js/r23-manager-ui.js':
                    # Equivalent DOM state after recovery route; URL navigation is blocked in this environment.
                    page.evaluate("()=>{document.body.classList.remove('mf-manager-only');document.getElementById('r23-entry').hidden=true}");continue
                page.add_script_tag(content=(root/script).read_text())
            page.evaluate('''legacy=>{noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};if(legacy)cacheSlots.set(2,legacy);state=null;resetNavigation172();render();}''',legacy)
            page.evaluate('document.fonts.ready');page.locator('#view' if recovery else '#r23-entry [data-r23-slot="1"]').wait_for(state='visible');return page
        page=boot()
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def state(n):return json.loads(json.loads(raw(n))['payload'])
        def snap():return page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})')
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def club():page.locator('.r23-tabs [data-r23-tab=club]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def make(n,name):
            open_slot(n);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        def no_old():
            assert page.locator('#view').is_hidden() and page.locator('#top').is_hidden() and page.locator('#dock').is_hidden() and page.locator('#gameMenuHome').is_hidden()
            assert not page.locator('[data-r23-act=classic]').count()
            assert not re.search(r'Classic mode|Mod clasic|R22|Cariere arhivate|Archived careers',page.locator('body').inner_text(),re.I)
        page.locator('#mf-language').select_option('ro')
        page.evaluate('''()=>{noSave=true;selectedChallenge='zero';newGame('FC Archived QA',false,'România','accesibil',4);validateSave(state);cacheSlots.set(2,JSON.stringify(packState177(state,nationFor177(state))));state=null;resetNavigation172();render()}''')
        legacy=page.evaluate('()=>cacheSlots.get(2)');assert legacy and 'FC Archived QA' in legacy
        no_old();assert page.locator('#r23-entry [data-r23-slot]').count()==3;record('Normal home shows only three current slots, even with archived career data')
        a=make(1,'FC Visul Meu');close_slot();b=make(2,'FC Al Doilea Vis');close_slot();assert raw(1)==a and raw(2)==b and raw(3) is None;assert page.evaluate('()=>cacheSlots.get(2)')==legacy;record('Two new careers and archived data remain isolated')
        prefs=page.locator('.mf-language-bar'); theme=prefs.locator('[data-mf-interface-select]')
        def visible_prefs(expected):
            for ctrl in [prefs,page.locator('#mf-language'),page.locator('#mf-currency'),theme]:assert ctrl.is_visible()==expected
        visible_prefs(True);open_slot(3);visible_prefs(False);close_slot();visible_prefs(True);assert raw(3) is None;record('Settings available on home, hidden during career creation; closing leaves empty slot untouched')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});open_slot(1);visible_prefs(False)
            for tab in ['match','squad','market','table','club']:
                page.locator(f'.r23-tabs [data-r23-tab="{tab}"]').click();visible_prefs(False);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,tab)
            close_slot();visible_prefs(True);assert raw(1)==a and raw(2)==b
        page.set_viewport_size({'width':390,'height':844});record('Settings hidden in all five career tabs at four viewport widths; home settings restored with both saves unchanged')

        open_slot(1);club();assert 'FC Visul Meu' in page.locator('.r23-identity').inner_text();assert 'Palmaresul clubului' in page.locator('.r241-club').inner_text();assert 'FC Visul Meu' not in page.locator('.r241-club').inner_text();assert 'Bugetul clubului' in page.locator('#r23-panel').inner_text();assert page.locator('.r23-tabs button').count()==5;assert raw(1)==a
        assert page.locator('.r241-career-controls, .r23-journey, [data-r23-act=manage-in-club], [data-r23-act=restart], [data-r23-act=delete]').count()==0
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
        page.set_viewport_size({'width':390,'height':844});close_slot();page.locator('#mf-language').select_option('en');open_slot(1);club();assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];assert raw(1)==a;no_old();assert 'Club budget' in page.locator('#r23-panel').inner_text() and 'Club record' in page.locator('.r241-club').inner_text()
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r2413-club-mobile.png'));record('Club in RO and EN keeps identity only in the common header, with club record and budget; no management or journey block; four widths')
        page.locator('.r23-tabs [data-r23-tab=match]').click();assert page.locator('.r23-journey').count()==1;assert page.locator('.r23-journey h2').inner_text()=='Your journey';assert 'International qualification' not in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r2413-match-mobile.png'))
        for tab in ['squad','market','table','club']:
            page.locator(f'.r23-tabs [data-r23-tab="{tab}"]').click();assert page.locator('.r23-journey,.r241-career-controls').count()==0
        assert raw(1)==a;record('Your journey belongs only to Match; no career management controls in the five sporting tabs')
        close_slot();manage(1);assert page.locator('.r241-career-controls').count()==1 and page.locator('.r23-tabs,.r241-club,.r23-journey').count()==0;assert raw(1)==a
        page.screenshot(path=str(out.parent/'r2413-controls-mobile.png'))
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        assert Path(dl.value.path()).read_text()==a;record('Manage career from main menu is a dedicated view, with exact export and no sporting tabs')
        close_slot();open_slot(1)
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('[data-r23-formation]').select_option('3-5-2');page.locator('[data-r23-act=kickoff]').click();page.locator('.r23-clock').wait_for();progress=raw(1);assert progress!=a and raw(2)==b
        visible_prefs(False);page.locator('[data-r23-act=close]').click();visible_prefs(True);assert page.evaluate('window.scrollY')<=1
        page.locator('#mf-language').select_option('ro');page.locator('#mf-currency').select_option('RON');theme.select_option('mobile');assert raw(1)==progress and raw(2)==b
        page.screenshot(path=str(out.parent/'r2413-menu-settings-mobile.png'))
        open_slot(1);visible_prefs(False);assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';assert 'Meniu principal' in page.locator('[data-r23-act=close]').inner_text();assert page.locator('html').get_attribute('data-mf-interface')=='mobile';assert raw(1)==progress
        page.screenshot(path=str(out.parent/'r2413-match-mobile.png'));club();assert 'RON' in page.locator('.r23-budget').inner_text();assert raw(1)==progress;record('Main menu changes RO/RON/mobile; resumes exact minute-15 match and applies new presentation, without changing save bytes')
        saved_prefs=snap();page.close();page=boot(saved_prefs,legacy);prefs=page.locator('.mf-language-bar');theme=prefs.locator('[data-mf-interface-select]');visible_prefs(True);assert page.locator('#mf-language').input_value()=='ro' and page.locator('#mf-currency').input_value()=='RON' and theme.input_value()=='mobile';assert raw(1)==progress and raw(2)==b
        open_slot(1);visible_prefs(False);assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';assert raw(1)==progress;close_slot();record('Preferences persist across isolated browser reinitialization and exact match restoration')
        page.locator('#mf-language').select_option('en');page.locator('#mf-currency').select_option('EUR');theme.select_option('modern');manage(1);assert raw(1)==progress
        page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=restart]').click();assert raw(1)==progress;record('Cancelled restart during a match leaves save byte-identical')
        page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=delete]').click();assert raw(1)==progress;record('Cancelled deletion leaves save byte-identical')
        page.evaluate('()=>{window.mfCanPlay2915=()=>false}');page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=restart]').click();assert raw(1)==progress;assert 'locked' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>delete window.mfCanPlay2915');record('Restart respects writer lock')
        page.evaluate('()=>{window._setItemQA=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith("mf.r23")){const e=new Error("quota");e.name="QuotaExceededError";throw e;}window._setItemQA(k,v)}}');page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=restart]').click();assert raw(1)==progress;assert 'storage is full' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>{localStorage.setItem=window._setItemQA;delete window._setItemQA}');record('Restart fails safely on simulated quota failure')
        page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=restart]').click();assert raw(1)==a and raw(2)==b;assert state(1)['round']==0 and state(1)['match'] is None;assert page.locator('.r23-tabs [data-r23-tab=match]').get_attribute('aria-current')=='page';record('Confirmed restart recreates exact founding state, including formation reset, without touching other slots')
        close_slot();manage(1);page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=delete]').click();assert raw(1) is None and raw(2)==b and raw(3) is None;assert page.locator('#r23-entry [data-r23-slot="1"]').inner_text()=='New career';record('Confirmed deletion frees only selected slot')
        open_slot(1);page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':progress.encode()});page.locator('.r23-clock').wait_for();assert raw(1)==progress and raw(2)==b;close_slot();record('Exported pre-restart career can be restored into deleted slot')
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r2413-home-mobile.png'))
        page.locator('#r23-entry [data-r23-manage-slot="2"]').click();page.evaluate('k=>dispatchEvent(new StorageEvent("storage",{key:k}))',keys[1]);page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=restart]').click();assert raw(2)==b;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=delete]').click();assert raw(2)==b;close_slot();record('Cross-tab change prevents both destructive actions')
        # Third synthetic career: verify actual history rendering after a completed season.
        third=page.evaluate("""()=>{const C=MFR23Career;let s=C.create({country:'AND',manager:'History QA',name:'FC History QA',color:'#15803d',seed:2026});const cmd=(type,extra={})=>s=C.command(s,{type,...extra});while(s.phase!=='complete'){if(C.fixture(s)){cmd('start');cmd('finish',{plan:s.tactics});}else cmd('bye');cmd('next');}return C.pack(s)}""")
        open_slot(3);page.locator('[data-r23-import]').set_input_files({'name':'history.json','mimeType':'application/json','buffer':third.encode()});page.locator('.r23-identity').wait_for();assert raw(3)==third
        assert page.locator('.r23-journey,.r2413-league-history,.r2413-cup-history').count()==0;assert 'SEASON REVIEW' in page.locator('#r23-panel').inner_text();record('Completed-season Match has only the season review, no repeated journey or history')
        page.locator('[data-r23-act=season]').click();season2=raw(3);assert state(3)['journey']['season']==2;assert page.locator('.r23-journey').count()==1
        page.locator('.r23-tabs [data-r23-tab=table]').click();assert page.locator('.r2413-league-history').count()==1;assert 'Season 1' in page.locator('.r2413-league-history').inner_text();assert 'International qualification' in page.locator('#r23-panel').inner_text();assert page.locator('.r23-journey').count()==0
        page.screenshot(path=str(out.parent/'r2413-competition-mobile.png'));club();assert page.locator('.r2413-league-history,.r2413-cup-history,.r23-journey,.r241-career-controls').count()==0;assert raw(3)==season2 and raw(1)==progress and raw(2)==b;record('Season 2 preserves actual season history in Competition only; Club and Match do not duplicate it')
        close_slot()
        # A controlled domestic ranking qualifies a fourth fixture; the cup itself uses the actual match engine.
        continental=page.evaluate("""()=>{const C=MFR23Career;let s=C.create({country:'CAN',manager:'Continental QA',name:'FC Cup QA',color:'#15803d',seed:2026});const ids=[C.USER,...s.teams.filter(t=>t.id!==C.USER).map(t=>t.id)];s.results=s.schedule.map(rs=>rs.map(f=>({...f,h:ids.indexOf(f.home)<ids.indexOf(f.away)?2:0,a:ids.indexOf(f.away)<ids.indexOf(f.home)?2:0})));s.round=s.schedule.length;s.phase='complete';s=C.validate(s);s=C.command(s,{type:'cup-open'});let steps=0;while(s.world.current.status!=='complete'){const k=s.world.current.status;s=C.command(s,{type:k==='ready'?'cup-kickoff':k==='live'?'cup-advance':'cup-next',mode:'period'});if(++steps>30)throw Error('cup steps');}return C.pack(C.command(s,{type:'season'}));}""")
        manage(3);page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=delete]').click();assert raw(3) is None and raw(1)==progress and raw(2)==b
        open_slot(3);page.locator('[data-r23-import]').set_input_files({'name':'continental.json','mimeType':'application/json','buffer':continental.encode()});page.locator('.r23-identity').wait_for();assert raw(3)==continental and page.locator('.r23-journey').count()==1;assert page.locator('.r2413-cup-history').count()==0
        page.locator('.r23-tabs [data-r23-tab=table]').click();assert page.locator('.r2413-cup-history').count()==1;assert 'International results' in page.locator('.r2413-cup-history').inner_text();assert 'North American Champions Cup' in page.locator('.r2413-cup-history').inner_text();assert page.locator('.r2413-league-history').count()==1
        page.locator('.r2413-cup-history').scroll_into_view_if_needed();page.locator('.r2413-cup-history summary').click();assert 'Matches and scorers' in page.locator('.r2413-cup-history').inner_text();page.screenshot(path=str(out.parent/'r2413-history-mobile.png'))
        club();assert page.locator('.r2413-cup-history,.r2413-league-history,.r23-journey').count()==0 and raw(3)==continental;close_slot();record('Completed international results and scorers are kept once, in Competition, without changing save bytes')
        assert page.evaluate('()=>cacheSlots.get(2)')==legacy
        saved=snap();page.close();page=boot(saved,legacy,recovery=True);assert page.locator('#r23-entry').is_hidden();assert page.locator('#r18-careers-title').is_visible();assert 'Archived careers' in page.locator('#r18-careers-title').inner_text();page.locator('[data-action=slotplay][data-slot="2"]').click();page.locator('#top').wait_for(state='visible');assert 'FC Archived QA' in page.locator('#clubName').inner_text();assert raw(1)==progress and raw(2)==b;record('Simulated recovery presentation opens archived career; current slots stay untouched')
        assert not report['pageErrors'],report['pageErrors'];ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
