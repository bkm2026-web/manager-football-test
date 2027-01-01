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
        page=boot();page.locator('#mf-language').select_option('ro')
        page.evaluate('''()=>{noSave=true;selectedChallenge='zero';newGame('FC R234 Legacy QA',false,'România','accesibil',4);validateSave(state);cacheSlots.set(2,JSON.stringify(packState177(state,nationFor177(state))));state=null;resetNavigation172();render()}''')
        legacy=page.evaluate('()=>cacheSlots.get(2)');assert legacy and 'FC R234 Legacy QA' in legacy
        page.locator('#r23-entry [data-r23-slot="1"]').click();page.evaluate("Object.defineProperty(crypto,'getRandomValues',{value:a=>{a[0]=2026;return a;}})")
        page.locator('[name=manager]').fill('Manager R234');page.locator('[name=name]').fill('FC Visul Meu');page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click()
        key='mf.r23.1.preview.career'; state=lambda: page.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',key);raw=lambda:page.evaluate('k=>localStorage.getItem(k)',key)
        view=lambda:page.evaluate('k=>MFR23Career.market(MFR23Career.unpack(localStorage.getItem(k)))',key)
        market=lambda:page.locator('.r23-tabs [data-r23-tab=market]').click()
        before=raw();v=view();market();assert len(v['offers'])==8 and page.locator('[data-r23-offer]').count()==8 and raw()==before
        assert 'Buget de recrutare' in page.locator('#r23-panel').inner_text();page.screenshot(path=str(out.parent/'r234-market-mobile.png'));record('New career market opens in season one with 8 offers and one visible budget; no save write')
        page.locator('[data-r23-market-filter]').select_option('FWD');assert page.locator('[data-r23-offer]').count()==2;assert raw()==before
        page.locator('[data-r23-market-filter]').select_option('all');assert page.locator('[data-r23-offer]').count()==8;record('Optional position filter is read-only')
        def pick_offer(v):
            o=min((x for x in v['offers'] if x['cost']<=v['budget']),key=lambda x:(x['cost'],x['player']['id']))
            card=page.locator('[data-r23-offer="'+o['player']['id']+'"]');sel=card.locator('[data-r23-release]');return o,card,sel
        o,card,sel=pick_offer(v);assert card.locator('[data-r23-act=market-sign]').is_disabled();sel.select_option(index=1);outid=sel.input_value();assert not card.locator('[data-r23-act=market-sign]').is_disabled();assert 'Eliberarea este definitivă' in card.locator('[data-r23-comparison]').inner_text();assert raw()==before
        page.locator('#mf-language').select_option('en');assert sel.input_value()==outid and 'Release is permanent' in card.locator('[data-r23-comparison]').inner_text();assert raw()==before
        page.locator('#mf-language').select_option('ro');card.scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'r234-comparison-mobile.png'));record('Explicit outgoing-player selection, comparison, and RO/EN draft preservation before signing')
        card.locator('[data-r23-act=market-sign]').click();signed=state();assert signed['market']['budget']==v['budget']-o['cost'];assert signed['market']['transfers'][0]['out']['id']==outid;assert signed['market']['transfers'][0]['in']['id']==o['player']['id'];assert page.locator('[data-r23-offer]').count()==7;assert json.loads(raw())['format']=='mf-r23.4';record('One signing deducts its exact cost and removes only selected offer and outgoing player')
        page.locator('[data-r23-tab=squad]').click();assert page.locator('.r23-player').count()==18;assert o['player']['name'] in page.locator('#r23-panel').inner_text();market()
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(40);assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
            page.locator('[data-r23-tab=squad]').click();assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width;market()
        page.set_viewport_size({'width':390,'height':844});record('Market and squad at widths 320/390/768/1440 without page horizontal overflow; squad size stays 18')
        # Complete rounds through real commands, with a saved/reopened UI at each tested boundary.
        def advance_to(n):
            page.evaluate('''([k,n])=>{const C=MFR23Career;let s=C.unpack(localStorage.getItem(k));while(s.round<n){s=C.fixture(s)?C.command(C.command(s,{type:'start'}),{type:'finish',plan:s.tactics}):C.command(s,{type:'bye'});s=C.command(s,{type:'next'});}localStorage.setItem(k,C.pack(s));}''',[key,n])
            page.locator('[data-r23-act=close]').click();page.locator('#r23-entry [data-r23-slot="1"]').click()
        advance_to(3);market();assert 'Piață închisă' in page.locator('#r23-panel').inner_text();assert page.locator('[data-r23-offer]').count()==0;assert state()['market']['budget']==signed['market']['budget'];record('Market closes outside the first three rounds without resetting the budget')
        mid=len(state()['schedule'])//2;advance_to(mid);market();v2=view();assert v2['window']==1 and v2['budget']==signed['market']['budget'];o2,card2,sel2=pick_offer(v2);sel2.select_option(index=1);outid2=sel2.input_value();snapshot=page.evaluate('k=>MFR23Career.seasonPlayers(MFR23Career.unpack(localStorage.getItem(k)))',key);card2.locator('[data-r23-act=market-sign]').click();s2=state();assert s2['market']['budget']==v2['budget']-o2['cost'];assert s2['market']['transfers'][-1]['out']==next(p for p in snapshot if p['id']==outid2);record('Second-window signing uses remaining budget and records exact outgoing season stats')
        saved=raw();snap=page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})');page.close();page=boot(snap,legacy);page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==saved and state()==s2;market();assert view()['budget']==s2['market']['budget'];record('Reopen restores new-format career, remaining budget, offers and transfer history exactly')
        advance_to(len(state()['schedule']));assert state()['phase']=='complete';end=state();page.locator('[data-r23-act=season]').click();n=state();assert n['market']['season']==2 and n['market']['budget']==n['market']['initial'];assert n['journey']['history'][0]['transfers']==end['market']['transfers'];assert n['market']['transfers']==[];page.locator('[data-r23-tab=table]').click();assert 'Povestea clubului' in page.locator('#r23-panel').inner_text();record('Next-season UI renews allocation, archives the transfer journal, and keeps career identity')
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        exported=Path(dl.value.path()).read_text();assert exported==raw();assert json.loads(exported)['format']=='mf-r23.4';record('Native JSON download matches the exact saved R23.4 bytes')
        page.locator('[data-r23-act=close]').click();assert page.evaluate('()=>cacheSlots.get(2)')==legacy;page.locator('[data-action=slotplay][data-slot="2"]').click();page.locator('#top').wait_for(state='visible');assert 'FC R234 Legacy QA' in page.locator('#clubName').inner_text();record('Existing synthetic R22 career remains accessible with exact original slot cache bytes')
        page.close();page=boot(legacy=legacy);page.locator('#r23-entry [data-r23-slot="1"]').click();page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':exported.encode()});page.locator('.r23-identity').wait_for();assert raw()==exported;record('Restore native R23.4 export to empty simulated storage without overwriting R22')
        assert not report['pageErrors'],report['pageErrors'];ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
