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
report={'browser':'Chromium injected local assets, actual clicks, simulated storage', 'checks':[], 'pageErrors':[], 'limits':['HTTP navigation blocked by administrator; CSP removed for injected fixture','Stability/cloud/Drive modules excluded; localStorage and legacy cache simulated','No PWA upgrade, actual storage, phone or user-retention validation']}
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
        page.evaluate('''()=>{noSave=true;selectedChallenge='zero';newGame('FC R22 Continuitate QA',false,'România','accesibil',4);validateSave(state);cacheSlots.set(2,JSON.stringify(packState177(state,nationFor177(state))));state=null;resetNavigation172();render()}''')
        legacy=page.evaluate('()=>cacheSlots.get(2)');assert legacy and 'FC R22 Continuitate QA' in legacy
        keys=["mf.r23.1.preview.career","mf.r23.1.preview.career.2","mf.r23.1.preview.career.3"]
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def snapshot():return page.evaluate('()=>Array.from({length:localStorage.length},(_,i)=>{const k=localStorage.key(i);return [k,localStorage.getItem(k)]})')
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def make(n,name):
            open_slot(n);page.locator('#r23-found').wait_for();page.locator('[name=manager]').fill('Manager R236');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        assert page.locator('#r23-entry [data-r23-slot]').count()==3
        assert 'Start small. Dream big.' in page.locator('#r23-entry').inner_text();assert 'Mod clasic' in page.locator('#r18-careers-title').inner_text();assert page.locator('[data-action=slotplay][data-slot="2"]').is_visible()
        assert page.evaluate('()=>document.querySelector("#r23-entry").getBoundingClientRect().top<document.querySelector("#r18-careers-title").getBoundingClientRect().top');record('New careers precede clearly labelled classic R22 careers; legacy Continue is present')
        page.locator('[data-r23-act=classic]').click();assert page.evaluate('()=>document.activeElement.id')=='r18-careers-title';page.evaluate('window.scrollTo(0,0)');record('Classic shortcut jumps to and focuses the preserved classic career list')
        a=make(1,'FC Povestea Mea');assert raw(2) is None and raw(3) is None;assert page.evaluate('()=>cacheSlots.get(2)')==legacy;close_slot()
        b=make(2,'FC Al Doilea Vis');assert a==raw(1) and raw(3) is None;close_slot();assert 'FC Al Doilea Vis' in page.locator('#r23-entry').inner_text();record('Two independent careers founded by clicks; exact R22 and first-slot bytes unchanged')
        for width in [320,390,768,1440]:
            page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(40);assert page.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'),width
        page.set_viewport_size({'width':390,'height':844});page.locator('#mf-language').select_option('en');assert 'Classic mode · R22 careers' in page.locator('#r18-careers-title').inner_text();assert 'Continue career' in page.locator('#r23-entry').inner_text();assert raw(1)==a and raw(2)==b;page.evaluate('window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r236-home-mobile.png'));record('Combined home fits 320/390/768/1440; RO/EN changes presentation only')
        open_slot(1)
        page.locator('.r23-tabs [data-r23-tab=market]').click();page.locator('#mf-currency').select_option('RON');assert 'RON' in page.locator('.r23-budget').inner_text();assert raw(1)==a;page.locator('#mf-currency').select_option('EUR');assert 'RON' not in page.locator('.r23-budget').inner_text();assert raw(1)==a;page.locator('[data-r23-tab=match]').click();record('Currency selector displays approximate game conversion, without changing EUR budget or saved state')
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        page.locator('[data-r23-act=kickoff]').click();page.locator('.r23-clock').wait_for();a=raw(1);assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15' and raw(2)==b;close_slot();assert '15′' in page.locator('#r23-entry').inner_text();record('Mid-match return card shows real minute; the other slot stays unchanged')
        snap=snapshot();page.close();page=boot(snap,legacy);open_slot(1);assert raw(1)==a and page.locator('.r23-clock').get_attribute('aria-valuenow')=='15'
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        assert Path(dl.value.path()).read_text()==a;assert dl.value.suggested_filename=='MF-R23-slot-1-career.json';close_slot();record('Reopening preserves exact in-match save and native export bytes')
        open_slot(3);page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':a.encode()});page.locator('.r23-identity').wait_for();assert raw(3)==a and raw(1)==a and raw(2)==b;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';record('Restore into the third empty slot preserves bytes, clock and both other slots')
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();c=raw(3);assert c!=a and raw(1)==a and raw(2)==b;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='30';record('Advancing the copied career changes only its own slot')
        page.locator('.r23-footer .r23-save-explain summary').click();page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=delete]').click();assert raw(3)==c
        page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=delete]').click();assert raw(3) is None and raw(1)==a and raw(2)==b;record('Cancel deletion is harmless; explicit confirmation removes only the selected slot')
        open_slot(3);page.locator('[data-r23-import]').set_input_files({'name':'wrong.json','mimeType':'application/json','buffer':b'{"format":"MF177"}'});page.locator('.r23-error').wait_for();assert raw(3) is None and raw(1)==a and raw(2)==b;close_slot();record('Invalid or legacy format cannot overwrite or create a new-engine career')
        page.evaluate('k=>{localStorage.setItem(k,"damaged-qa");dispatchEvent(new StorageEvent("storage",{key:k}))}',keys[2]);open_slot(3);assert not page.locator('#r23-found').count();assert 'damaged' in page.locator('#r23-panel').inner_text().lower() or 'unavailable' in page.locator('#r23-panel').inner_text().lower()
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        assert Path(dl.value.path()).read_text()=='damaged-qa';assert raw(3)=='damaged-qa';close_slot();record('Damaged slot is blocked, but its original raw bytes can be exported')
        open_slot(2);page.evaluate('k=>dispatchEvent(new StorageEvent("storage",{key:k}))',keys[1]);page.locator('.r23-error').wait_for();page.locator('[data-r23-plan=press]').select_option('high');assert raw(2)==b and raw(1)==a;close_slot();record('A storage-change notification freezes writes until the career is reopened')
        open_slot(2);page.evaluate('()=>{window.mfCanPlay2915=()=>false}');page.locator('[data-r23-plan=press]').select_option('high');assert raw(2)==b;assert 'locked' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>delete window.mfCanPlay2915');close_slot();record('Update/writer lock blocks a manager action without changing bytes')
        open_slot(2);page.evaluate('()=>{window._setItemQA=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith("mf.r23")){const e=new Error("quota");e.name="QuotaExceededError";throw e;}window._setItemQA(k,v)}}');page.locator('[data-r23-plan=press]').select_option('high');assert raw(2)==b;assert 'storage is full' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>{localStorage.setItem=window._setItemQA;delete window._setItemQA}');close_slot();record('Simulated quota failure is visible and preserves the previous confirmed career')
        assert page.evaluate('()=>cacheSlots.get(2)')==legacy;page.locator('[data-action=slotplay][data-slot="2"]').click();page.locator('#top').wait_for(state='visible');assert 'FC R22 Continuitate QA' in page.locator('#clubName').inner_text();assert page.locator('#r23-entry').is_hidden();assert raw(1)==a and raw(2)==b and raw(3)=='damaged-qa';record('Classic R22 career remains playable; new-engine slots are untouched')
        assert not report['pageErrors'],report['pageErrors'];ctx.close();browser.close()
except Exception as e:
    report['error']=repr(e);raise
finally:out.write_text(json.dumps(report,ensure_ascii=False,indent=2))
