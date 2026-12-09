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
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['No HTTP navigation attempted; CSP removed for injected fixture','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation']}
def record(name):report['checks'].append(name);print('PASS',name,flush=True)
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
        ctx=browser.new_context(viewport={'width':390,'height':844},locale='en-GB',service_workers='block',accept_downloads=True)
        ctx.route('**/*',lambda route:route.abort())
        def boot(snapshot=None,legacy=None):
            page=ctx.new_page();page.set_default_timeout(10000);page.on('pageerror',lambda e:report['pageErrors'].append(str(e)))
            page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
            page.evaluate("""snapshot=>{for(const key of ['localStorage','sessionStorage']){const m=new Map(key==='localStorage'?snapshot:[]);Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}if(!localStorage.getItem('mf.global.language.v1'))localStorage.setItem('mf.global.language.v1','en');localStorage.setItem('mf.interface.theme.v1','modern');}""",snapshot or [])
            for script in scripts:
                if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
                page.add_script_tag(content=(root/script).read_text())
            page.evaluate('''legacy=>{noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};if(legacy)cacheSlots.set(2,legacy);state=null;resetNavigation172();render();}''',legacy)
            page.evaluate('document.fonts.ready');page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');return page
        # Exact saved state from the scripted, naturally played CAN title journey.
        title=Path(sys.argv[3]).read_text();key='mf.r23.1.preview.career'
        page=boot([[key,title]]);page.locator('#mf-language').select_option('ro');page.locator('#r23-entry [data-r23-slot="1"]').click()
        state=lambda: page.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',key);raw=lambda:page.evaluate('k=>localStorage.getItem(k)',key)
        base=state();assert base['phase']=='complete' and base['tier']==1 and base['journey']['season']==5;assert page.locator('[data-r23-act=cup-open]').count()==1;assert raw()==title;page.screenshot(path=str(out.parent/'r2361-qualified-mobile.png'));record('Actual simulated national title unlocks the tournament; reading keeps the previous format and bytes')
        page.locator('[data-r23-act=cup-open]').click();a=state();assert a['world']['current']['status']=='ready' and a['world']['current']['kind']=='regional' and len(a['world']['current']['teams'])==4;assert json.loads(raw())['format']=='mf-r23.6.1';assert a['teams']==base['teams'] and a['results']==base['results'];record('Regional cup shows four qualified clubs without altering domestic results or players')
        entrants=a['world']['current']['teams'];assert len({t['id'] for t in entrants})==4 and len({t['country'] for t in entrants})<4;assert 'Cunoaște adversarul' in page.locator('.r23-opponent-memory').inner_text();assert 'Prima întâlnire internațională' in page.locator('.r23-opponent-memory').inner_text()
        page.locator('.r23-opponent-memory details summary').first.click();assert page.locator('.r23-opponent-memory .r23-event').count()==18;f=page.evaluate('k=>MFR23Career.cupFixture(MFR23Career.unpack(localStorage.getItem(k)))',key);opp=next(t for t in entrants if t['id']==(f['away'] if f['home']=='r23:club' else f['home']));assert all(p['name'] in page.locator('.r23-opponent-memory').inner_text() for p in opp['players']);page.screenshot(path=str(out.parent/'r2361-opponent-mobile.png'));record('Two clubs from an association and actual opponent roster: all 18 player names visible')
        page.locator('.r23-opponent-memory details summary').first.click();assert raw()!=title
        page.locator('.r23-xi-details summary').click();sel=page.locator('[data-r23-xi="0"]');before=sel.input_value();replacement=next(v for v in sel.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)') if v!=before);sel.select_option(replacement);page.locator('[data-r23-plan=press]').select_option('high');a=state();assert a['world']['current']['lineup'][0]==replacement and a['world']['current']['plan']['press']=='high';assert a['lineup']==base['lineup'] and a['tactics']==base['tactics'];record('Manager controls cup XI and plan separately from the league')
        page.locator('[data-r23-act=cup-kickoff]').click();s15=state();m=s15['world']['current']['match'];side='home' if m['home']['id']=='r23:club' else 'away';assert m['minute']==15 and m[side]['xi'][0]==replacement
        saved=raw();snap=page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})');page.close();page=boot(snap);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==saved and state()==s15;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('Mid-match restore preserves the exact cup state, score, clock and RNG')
        page.locator('[data-r23-plan=press]').select_option('low');page.locator('.r23-sub-details summary').click();sub=page.locator('[data-r23-sub="0"]');ins=sub.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)')[0];sub.select_option(ins);page.locator('#mf-language').select_option('en');assert page.locator('[data-r23-plan=press]').input_value()=='low' and sub.input_value()==ins
        page.locator('[data-r23-act=cup-advance][data-r23-mode=step]').first.click();m=state()['world']['current']['match'];assert m['minute']==30 and m[side]['xi'][0]==ins and m[side]['plan']['press']=='low';assert any(e['type']=='sub' for e in m['events']);assert any(e['type']=='tactic' for e in m['events']);page.screenshot(path=str(out.parent/'r2361-cup-live-mobile.png'));record('RO/EN draft retained; real touchline controls produce logged substitution and tactical intervention')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(40);assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=table]').click();assert 'North American Champions Cup' in page.locator('#r23-panel').inner_text();assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width;page.locator('[data-r23-tab=match]').click()
        page.set_viewport_size({'width':390,'height':844});record('Match and competition at 320/390/768/1440 CSS px without horizontal page overflow')
        actions=0
        while state()['world']['current']['status']!='complete':
            c=state()['world']['current'];status=c['status'];sel={'ready':'cup-kickoff','live':'cup-advance','report':'cup-next'}[status];page.locator('[data-r23-act='+sel+']').first.click();actions+=1;assert actions<25
        done=state();c=done['world']['current'];assert [len(r) for r in c['rounds']]==[2,1];assert done['teams']==base['teams'] and done['results']==base['results'];page.screenshot(path=str(out.parent/'r2361-cup-review-mobile.png'));record('Knockout ends with all three results and an actual tournament winner; domestic state unchanged')
        page.locator('[data-r23-act=season]').click();n=state();assert n['journey']['season']==6 and n['world']['current'] is None;assert n['world']['history'][0]['rounds']==c['rounds'];page.locator('[data-r23-tab=table]').click();assert 'International journey' in page.locator('#r23-panel').inner_text();record('Next season retains completed cup history and club identity')
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        exported=Path(dl.value.path()).read_text();assert exported==raw();page.close();page=boot();page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':exported.encode()});page.locator('.r23-identity').wait_for();assert raw()==exported;record('Native export restores in empty simulated storage, including continental history')
        page.close();elite=Path(sys.argv[4]).read_text();page=boot([[key,elite]]);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==elite
        assert page.locator('[data-r23-act=cup-open][data-r23-kind=super]').count()==1 and page.locator('[data-r23-act=cup-open][data-r23-kind=world]').count()==1
        page.screenshot(path=str(out.parent/'r2361-elite-choices-mobile.png'));record('Controlled Elite winner exposes both Super Cup and World Cup choices')
        page.locator('[data-r23-act=cup-open][data-r23-kind=super]').click();c=state()['world']['current'];assert c['kind']=='super' and len(c['teams'])==2 and c['qualifiers'][0]['kind']=='federation';assert 'European Super Cup' in page.locator('#r23-panel').inner_text();record('Super Cup draw uses simulated Federations Cup winner')
        for _ in range(10):
            c=state()['world']['current'];status=c['status']
            if status=='complete':break
            page.locator('[data-r23-act='+{'ready':'cup-kickoff','live':'cup-advance','report':'cup-next'}[status]+']').first.click()
        assert state()['world']['current']['status']=='complete';assert page.locator('[data-r23-kind=super]').count()==0;assert page.locator('[data-r23-kind=world]').count()==1
        page.locator('[data-r23-act=cup-open][data-r23-kind=world]').click();w=state()['world'];assert w['current']['kind']=='world' and len(w['current']['teams'])==8 and len(w['current']['qualifiers'])==5;assert [h['kind'] for h in w['history']]==['elite','super'];assert 'World Champions Cup' in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r2361-world-mobile.png'));record('World Cup opens only after continental trophy and keeps both prior records')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.locator('[data-r23-tab=table]').click();assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1');page.locator('[data-r23-tab=match]').click()
        record('World Cup and competition tab remain inside viewport at four widths')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r23-act=cup-kickoff]').click();save=raw();page.close();page=boot([[key,save]]);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==save and page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('World Cup mid-match restore preserves the complete new history and exact state')
        page.close();rematch=Path(sys.argv[5]).read_text();page=boot([[key,rematch]]);page.locator('#mf-language').select_option('ro');page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==rematch
        info=page.evaluate('k=>{const s=MFR23Career.unpack(localStorage.getItem(k)),f=MFR23Career.cupFixture(s);return MFR23Career.clubHistory(s,f.home===MFR23Career.USER?f.away:f.home)}',key)
        card=page.locator('.r23-opponent-memory');assert 'Ultima întâlnire internațională: S'+str(info['last']['season']) in card.inner_text();assert str(info['retained'])+'/18' in card.inner_text();assert str(info['last']['gf'])+'–'+str(info['last']['ga']) in card.inner_text();page.screenshot(path=str(out.parent/'r2361-rematch-mobile.png'));record('Returning opponent shows exact last meeting score and retained player count from actual recorded cup history')
        page.locator('#mf-language').select_option('en');assert 'Last international meeting' in card.inner_text() and str(info['retained'])+'/18' in card.inner_text();assert raw()==rematch;record('Switching language and reading opponent memory does not alter career bytes')
        assert not report['pageErrors'],report['pageErrors'];ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
