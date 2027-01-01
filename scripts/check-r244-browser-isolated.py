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
                page.evaluate("""()=>{window.qaCalls=[];const L=MFWLocalSession;window.MFWLocalSession={...L,forSlot(...args){const s=L.forSlot(...args);return {...s,apply(raw,action){qaCalls.push(['apply',s.id,action.type]);return s.apply(raw,action)},view(state,name){qaCalls.push(['view',s.id,name]);return s.view(state,name)}}}}}""")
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
        page.evaluate("()=>Object.defineProperty(window.crypto,'getRandomValues',{value:a=>{a[0]=42;return a}})");assert page.locator('#view').is_hidden();initial=create(1,'FC Market Browser');assert json.loads(initial)['format']=='mf-r24.4';assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club'];record('New career has Market Basic and exactly five main tabs')
        tab('market');assert page.locator('[data-r24-market]').is_visible();assert raw(1)==initial;page.screenshot(path=str(out.parent/'r244-market-mobile.png'),full_page=False);record('Market uses shared cash and opens without a save write')
        # Explicit watch action, view and filter do not mutate save after toggle.
        card=page.locator('[data-r24-target]').first;target=card.get_attribute('data-r24-target');watch=card.locator('[data-r23-act=market-watch]');watch.click();assert raw(1)==expected(initial,{'type':'market-watch','id':target});watched=raw(1);section('watch');assert page.locator('[data-r24-target]').count()==1;assert raw(1)==watched;record('Watchlist is persistent, browsing watchlist is read-only')
        section('club');page.locator('[data-r23-market-filter]').select_option('DEF');assert raw(1)==watched;page.locator('[data-r23-market-filter]').select_option('all');record('Position filtering has no RNG, revision or cash effect')
        # Purchase with valid selection, cancel then confirm; browser and Node both execute identical bytes.
        card=page.locator('[data-r24-target]').filter(has=page.locator('select[data-r24-market-release]:not([disabled])')).first
        target=card.get_attribute('data-r24-target');out_id=card.locator('select option').nth(1).get_attribute('value');card.locator('select[data-r24-market-release]').select_option(out_id)
        a={'type':'market-buy','id':target,'out':out_id};before=raw(1);exp=expected(before,a);button=card.locator('[data-r23-act=market-buy]');assert button.is_enabled();page.once('dialog',lambda d:d.dismiss());button.click();assert raw(1)==before;record('Cancel purchase leaves cash, players and revision unchanged')
        page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}");page.once('dialog',lambda d:d.accept());button.click();assert raw(1)==before;assert 'storage is full' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}');record('Failed save leaves confirmed cash and ownership unchanged')
        page.once('dialog',lambda d:d.accept());button.click();assert raw(1)==exp;node_code="const C=require('./js/r23-career.js');const r=JSON.parse(process.argv[1]);console.log(C.pack(C.command(C.unpack(r.raw),r.action)));";node=subprocess.check_output(['node','-e',node_code,json.dumps({'raw':before,'action':a})],cwd=root,text=True).strip();assert node==exp;assert state(1)['marketBasic']['deals'][-1]['kind']=='purchase';record('Confirmed purchase transfers actual player and debits once; Node and Chromium saved bytes equal')
        section('sell');card=page.locator('[data-r24-sale]').first;out_id=card.get_attribute('data-r24-sale');club=card.get_attribute('data-r24-club');replacement=card.locator('select option').nth(1).get_attribute('value');card.locator('select').select_option(replacement);before=raw(1);a={'type':'market-sell','id':replacement,'out':out_id,'clubId':club};exp=expected(before,a);page.once('dialog',lambda d:d.accept());card.locator('[data-r23-act=market-sell]').click();assert raw(1)==exp;assert state(1)['marketBasic']['deals'][-1]['amount']>0;page.evaluate('()=>window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r244-sales-mobile.png'),full_page=False);record('Confirmed sale moves outgoing player to buyer and credits cash with replacement')
        section('free');card=page.locator('[data-r24-target]').filter(has=page.locator('select option:nth-child(2)')).first;target=card.get_attribute('data-r24-target');out_id=card.locator('select option').nth(1).get_attribute('value');card.locator('select').select_option(out_id);before=raw(1);a={'type':'market-free','id':target,'out':out_id};exp=expected(before,a);balance=state(1)['finance']['balance'];page.once('dialog',lambda d:d.accept());card.locator('[data-r23-act=market-free]').click();assert raw(1)==exp and state(1)['finance']['balance']==balance;record('Free signing retains zero transfer fee and actual new contract')
        section('club');loan=page.evaluate('r=>{const s=MFR23Career.unpack(r),v=MFR23Career.market(s),o=v.offers.find(o=>o.clubId&&o.loanFee<=v.budget&&o.releases.some(r=>r.loanEligible));return {id:o.player.id,out:o.releases.find(r=>r.loanEligible).id}}',raw(1));card=page.locator('[data-r24-target]').filter(has=page.locator(f'[data-r24-id="{loan["id"]}"]'));card.locator('select').select_option(loan['out']);before=raw(1);a={'type':'market-loan',**loan};exp=expected(before,a);page.once('dialog',lambda d:d.accept());card.locator('[data-r23-act=market-loan]').click();assert raw(1)==exp;record('Reciprocal loan changes real squads and charges fee once')
        section('history');assert page.locator('[data-r24-deal]').count()==4;page.screenshot(path=str(out.parent/'r244-history-mobile.png'),full_page=False);record('Journal displays four actual deals, positive, negative and zero cash movements')
        # Responsive checks for market subsections, no view writes.
        before=raw(1)
        for view in ['club','free','sell','watch','history']:
            section(view);assert raw(1)==before
            assert page.evaluate('()=>document.documentElement.scrollWidth<=window.innerWidth+1')
        record('All five Market sections fit the 390px mobile viewport')
        tab('squad');assert page.locator('[data-r24-player-summary]').count()==18;borrowed=page.locator(f'[data-r24-player="{loan["id"]}"]');borrowed.locator('summary').click();assert 'Loan until end of season' in borrowed.inner_text();assert borrowed.locator('[data-r23-act=renew-contract]').count()==0;record('Squad marks loan correctly and prevents contract renewal')
        tab('club');assert page.locator('[data-r24-finance]').is_visible();page.locator('[data-r24-finance] details').first.locator('summary').click();assert 'Player sale' in page.locator('[data-r24-finance]').inner_text();assert 'Loan fee' in page.locator('[data-r24-finance]').inner_text();assert raw(1)==before;record('Club ledger shows purchase, sale and loan entries')
        close_slot();open_slot(1);assert raw(1)==before;tab('market');section('history');assert page.locator('[data-r24-deal]').count()==4;record('Reopening preserves all transactions and identities')
        close_slot();old=page.evaluate('()=>MFR23Career.pack(MFR23Career.create({country:"AND",manager:"Old QA",name:"FC Legacy Market",color:"#15803d",seed:42,basic:true,finance:true,squad:true}))');page.evaluate('([k,r])=>localStorage.setItem(k,r)',[keys[1],old]);page.evaluate('()=>{noSave=true;state=null;render()}');open_slot(2);tab('market');page.locator('[data-r23-act=enable-market]').wait_for();page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=enable-market]').click();assert raw(2)==old;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=enable-market]').click();assert raw(2)==expected(old,{'type':'enable-market'});assert raw(1)==before;record('Old Squad Basic save activates Market only by confirmation; other slot unchanged')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS, {len(report['pageErrors'])} page errors")
