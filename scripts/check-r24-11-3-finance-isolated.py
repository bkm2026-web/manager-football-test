"""R24.11.3 financial freedom smoke test: isolated Chromium, synthetic local storage."""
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
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def portable(n):return page.evaluate('r=>MFR23Slots.portable(r)',raw(n))
        def state(n):return json.loads(json.loads(portable(n))['payload'])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        # Synthetic opening balances, real career commands thereafter. Use three independent local slots.
        fixture=page.evaluate("""keys=>{const C=MFR23Career,opts={country:'GIB',seed:2026,manager:'QA',name:'FC Pricing QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};const make=()=>C.create(opts);let a=make(),b=make(),c=make();a.finance.openingCash=a.finance.balance=4000;const o=C.market(b).offers.find(o=>o.clubId&&o.canBuy&&o.canLoanIn);b.finance.openingCash=b.finance.balance=o.cost;c.finance.openingCash=c.finance.balance=616;const round=()=>{if(C.fixture(c)){c=C.command(c,{type:'start'});c=C.command(c,{type:'finish',plan:c.match[C.userSide(c)].plan});}else c=C.command(c,{type:'bye'});c=C.command(c,{type:'next'});};while(C.calendarClock(c).day<29)round();c=C.command(c,{type:'club-invest',target:'medical'});while(C.calendarClock(c).day<92)round();[a,b,c].forEach((s,i)=>localStorage.setItem(keys[i],C.pack(s)));window.dispatchEvent(new StorageEvent('storage',{key:keys[0]}));return {target:o.player.id,cost:o.cost};}""",keys)
        language=page.locator('#mf-language');theme=page.locator('[data-mf-interface-select]');themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        page.set_viewport_size({'width':844,'height':390});theme.select_option('compact');language.select_option('ro')
        def pick_tab(tab):page.locator(f'[data-r23-tab={tab}]').first.click()
        messages=[];decision={'accept':False}
        def handle(dialog):
            messages.append(dialog.message)
            if decision['accept']:dialog.accept()
            else:dialog.dismiss()
        page.on('dialog',handle)
        open_slot(1);pick_tab('club')
        page.locator('[data-r246-club] > .r24112-open').click()
        invest=page.locator('.r24112-dialog[open] [data-r246-target=stadium]');assert invest.is_enabled()
        before=raw(1);invest.click();assert raw(1)==before;assert len(messages)==1 and 'Risc financiar' in messages[-1] and 'Rezervă recomandată' in messages[-1],messages
        decision['accept']=True;invest.click();assert len(messages)==2 and 'Risc financiar' in messages[-1],messages;assert state(1)['finance']['balance']==0
        record('RO investment: one risk confirmation, cancel preserves exact save, accept can spend to zero')
        page.locator('.r24112-dialog[open] > .r24112-dialog-head > button').click();pick_tab('finance');assert page.locator('[data-r24113-financial-risk]').is_visible();assert 'neobligatorie' in page.locator('[data-r24113-financial-risk]').inner_text();close_slot()
        language.select_option('en');open_slot(2);pick_tab('market')
        target=page.locator('[data-r24-target="'+fixture['target']+'"]');target.locator(':scope > .r24112-open').click();d=page.locator('.r24112-dialog[open]');d.locator('.r24112-card-tabs button').last.click();buy=d.locator('[data-r23-act=market-buy][data-r247d2-mode=expand]');assert buy.is_enabled()
        decision['accept']=False;before=raw(2);buy.click();assert raw(2)==before;assert len(messages)==3 and 'Financial risk' in messages[-1],messages
        decision['accept']=True;buy.click();assert len(messages)==4 and 'Financial risk' in messages[-1],messages;assert state(2)['finance']['balance']==0
        record('EN transfer: quote at exact cash, cancel preserves save, accept debits to zero')
        assert not page.locator('.r24112-dialog[open]').count();close_slot()
        # Financial distress must remain visible and not push the main page outside the screen.
        report['layout']=[]
        for lang in ['ro','en']:
            language.select_option(lang);open_slot(3);pick_tab('finance')
            for w,h in [(740,360),(1366,768)]:
                page.set_viewport_size({'width':w,'height':h})
                for t in themes:
                    page.evaluate('t=>MFInterface.set(t)',t)
                    line=page.locator('[data-r24113-financial-risk]');assert line.is_visible();txt=line.inner_text();assert ('Restanțe operaționale' in txt and 'Salarii restante' in txt) if lang=='ro' else ('Operating arrears' in txt and 'Unpaid wages' in txt),txt
                    m=page.evaluate("""()=>{const screen=document.querySelector('.r2482-screen'),line=document.querySelector('[data-r24113-financial-risk]'),b=line.getBoundingClientRect();return {doc:document.documentElement.scrollHeight,w:innerWidth,h:innerHeight,bottom:Math.round(screen.getBoundingClientRect().bottom),scroll:screen.scrollHeight,client:screen.clientHeight,noticeBottom:Math.round(b.bottom),noticeScroll:line.scrollHeight,noticeClient:line.clientHeight}}""")
                    report['layout'].append(dict(language=lang,theme=t,**m));assert m['doc']<=h+1 and m['bottom']<=h+1 and m['scroll']<=m['client']+2 and m['noticeBottom']<=h+1 and m['noticeScroll']<=m['noticeClient']+1,m
                    if lang=='ro' and t=='compact' and w==740:page.screenshot(path=str(out.parent/'finance-arrears.png'))
            close_slot()
        report['confirmations']=messages;assert not report['pageErrors'],report['pageErrors'];record('Financial distress visible in 32 combinations (8 themes, RO/EN, small landscape and laptop)')
        browser.close()
except Exception as exc:
    report['error']=str(exc);out.write_text(json.dumps(report,indent=2));raise
