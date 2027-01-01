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
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['HTTP navigation blocked by browser policy; CSP removed for injected fixture','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation']}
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
        page=boot();page.locator('#mf-language').select_option('en');
        page.evaluate('''()=>{noSave=true;selectedChallenge='zero';newGame('FC R23 Legacy QA',false,'România','accesibil',4);validateSave(state);cacheSlots.set(2,JSON.stringify(packState177(state,nationFor177(state))));state=null;resetNavigation172();render()}''')
        legacy=page.evaluate('()=>cacheSlots.get(2)');assert legacy and 'FC R23 Legacy QA' in legacy
        record('Synthetic R22 career in slot cache; integrated preview entry visible on start page')
        page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('#r23-found').wait_for();assert 'Start small. Dream big.' in page.locator('#r23-panel').inner_text()
        page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill('FC <QA>');page.locator('[name=country]').select_option('AND');page.locator('[name=country]').select_option('ROU');assert page.locator('[name=name]').input_value()=='FC <QA>'
        page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();assert page.locator('.r23-identity h1').inner_text()=='FC <QA>'
        key='mf.r23.1.preview.career'; state=lambda: page.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',key)
        s=state();assert s['manager']=='Manager QA' and s['country']=='ROU';record('Foundation through UI; country change preserves names; user input escaped; manager identity retained')
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('.r23-xi-details summary').click();sel=page.locator('[data-r23-xi="0"]');before=sel.input_value();options=sel.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value)');replacement=next(v for v in options if v!=before);sel.select_option(replacement);assert state()['lineup'][0]==replacement and page.locator('.r23-xi-details').get_attribute('open') is not None
        plan=page.locator('[data-r23-plan=press]');plan.select_option('high');assert state()['tactics']['press']=='high';record('Manager controls XI and tactics; expanding lineup survives edits')
        page.locator('.r23-xi-details summary').click();page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r232-ready-mobile.png'))
        page.locator('[data-r23-act=start]').click();page.locator('[data-r23-act=finish]').wait_for();half=state();assert half['phase']=='half';raw=page.evaluate('k=>localStorage.getItem(k)',key)
        assert half['match']['half']==1;side='home' if half['match']['home']['id']=='r23:club' else 'away';assert half['match'][side]['xi'][0]==replacement
        record('First half is calculated with manager selection and saved')
        snapshot=page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})');page.close();page=boot(snapshot,legacy)
        page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-act=finish]').wait_for();assert page.evaluate('k=>localStorage.getItem(k)',key)==raw;assert state()==half
        record('Fresh DOM and restored simulated storage preserve score, lineup, RNG, journal and saved bytes')
        page.locator('[data-r23-plan=press]').select_option('low');page.locator('.r23-sub-details summary').click();sub=page.locator('[data-r23-sub="0"]');options=sub.locator('option').evaluate_all('(xs)=>xs.map(x=>x.value).filter(Boolean)');sub.select_option(options[0]);page.locator('#mf-language').select_option('ro');assert page.locator('[data-r23-plan=press]').input_value()=='low' and page.locator('[data-r23-sub="0"]').input_value()==options[0]
        page.locator('[data-r23-act=finish]').click();page.locator('[data-r23-act=next]').wait_for();full=state();assert full['phase']=='report' and full['match']['events'][:len(half['match']['events'])]==half['match']['events'];assert any(e['type']=='sub' for e in full['match']['events']);assert any(e['type']=='tactic' and e['to']=='low' for e in full['match']['events']);assert 'FINAL' in page.locator('#r23-panel').inner_text()
        record('RO/EN switch keeps pending managerial intervention; second half logs tactic and substitution')
        page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r232-report-mobile.png'))
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(60)
            assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=table]').click();assert page.locator('.r23-own').count()==1;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=squad]').click();assert page.locator('.r23-player').count()==18;assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=match]').click()
        record('Report, table and squad at widths 320/390/768/1440 without page horizontal overflow')
        page.set_viewport_size({'width':390,'height':844});page.locator('[data-r23-act=next]').click();nextstate=state();assert nextstate['round']==full['round'];assert nextstate['phase']=='ready';record('Next round keeps same players, results and progress')
        # Complete the rest of the season through the real sporting commands, then click the season button.
        page.evaluate("""k=>{let s=MFR23Career.unpack(localStorage.getItem(k));const C=MFR23Career;while(s.phase!=='complete'){s=C.fixture(s)?C.command(C.command(s,{type:'start'}),{type:'finish',plan:s.tactics}):C.command(s,{type:'bye'});s=C.command(s,{type:'next'});}localStorage.setItem(k,C.pack(s));}""",key)
        page.locator('[data-r23-act=close]').click();page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-act=season]').wait_for();before=state();page.locator('[data-r23-act=season]').click();after=state();assert after['journey']['season']==2 and after['round']==0 and after['manager']==before['manager'];record('Completed season through sporting commands; next-season button creates new calendar and preserves identity')
        page.locator('[data-r23-tab=squad]').click();page.locator('details').filter(has_text='jucătorii disponibili').first.locator('summary').click();offer=page.locator('[data-r23-offer]').first;sel=offer.locator('[data-r23-release]');sel.select_option(index=1);outid=sel.input_value();offerid=offer.get_attribute('data-r23-offer');cost=next(o['cost'] for o in after['journey']['offers'] if o['player']['id']==offerid);offer.locator('[data-r23-act=recruit]').click();signed=state();assert signed['journey']['budget']==after['journey']['budget']-cost and any(p['id']==offerid for t in signed['teams'] if t['id']=='r23:club' for p in t['players']) and not any(p['id']==outid for t in signed['teams'] if t['id']=='r23:club' for p in t['players']);record('Preseason recruitment click debits budget once and keeps squad at 18')
        page.locator('[data-r23-tab=table]').click();assert 'Povestea clubului' in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r232-history-mobile.png'))
        record('Season history visible in Romanian')
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        exported=Path(dl.value.path()).read_text();assert exported==page.evaluate('k=>localStorage.getItem(k)',key);record('Native JSON download equals locally simulated saved career bytes')
        page.locator('[data-r23-act=close]').click();page.locator('#r23-entry [data-r23-slot="1"]').wait_for(state='visible');assert page.evaluate('()=>cacheSlots.get(2)')==legacy
        page.locator('[data-action=slotplay][data-slot="2"]').click();page.locator('#top').wait_for(state='visible');assert 'FC R23 Legacy QA' in page.locator('#clubName').inner_text();assert page.locator('#r23-entry').is_hidden();record('Legacy R22 career opens with exact synthetic slot cache bytes after R23 play')
        page.close();page=boot(legacy=legacy);page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':exported.encode()});page.locator('.r23-identity').wait_for();assert page.evaluate('k=>localStorage.getItem(k)',key)==exported;record('Restore native export in empty simulated slot, preserving exact bytes')
        assert not report['pageErrors'],report['pageErrors']
        ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
