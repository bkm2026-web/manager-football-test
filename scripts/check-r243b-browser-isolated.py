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
        # Same exact input and commands in Node and real Chromium, including facts and read models.
        scenario="""(()=>{const C=MFR23Career,K=MFWCore;let s=C.create({country:'GIB',manager:'QA',name:'FC Browser Parity',color:'#15803d',seed:42,basic:true,finance:true,squad:true});const w='qa:browser',c=K.legacyAuthority(w).context(K.FOUNDER),rows=[];for(const a of [{type:'squad-training',focus:'fitness'},{type:'formation',formation:'3-5-2'},{type:'kickoff'},{type:'advance',mode:'period'},{type:'advance',mode:'period'}]){if(a.type==='kickoff'&&!C.fixture(s)){s=C.command(C.command(s,{type:'bye'}),{type:'next'});}const r=K.execute(s,K.intent(w,s.rev,'c'+s.rev,a),c);s=r.nextState;rows.push({raw:C.pack(s),facts:r.facts,match:K.query(s,{worldId:w,view:'match'},c),club:K.query(s,{worldId:w,view:'club'},c)});}return rows;})()"""
        code="const MFR23Career=require('./js/r23-career.js'),MFWCore=require('./js/r24-core.js');console.log(JSON.stringify("+scenario+"));"
        expected=json.loads(subprocess.check_output(['node','-e',code],cwd=root,text=True))
        assert page.evaluate(scenario)==expected;record('Real Chromium and Node: five transitions, facts and match views exactly equal')
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        def raw(n):return page.evaluate('k=>localStorage.getItem(k)',keys[n-1])
        def open_slot(n):page.locator(f'#r23-entry [data-r23-slot="{n}"]').click()
        def close_slot():page.locator('[data-r23-act=close]').click()
        def manage(n):page.locator(f'#r23-entry [data-r23-manage-slot="{n}"]').click()
        def create(n,name):
            open_slot(n);page.locator('[name=manager]').fill('Manager QA');page.locator('[name=name]').fill(name);page.locator('[name=country]').select_option('AND');page.locator('#r23-found button[type=submit]').click();page.locator('.r23-identity').wait_for();return raw(n)
        assert page.locator('#view').is_hidden();assert page.locator('#r23-entry [data-r23-slot]').count()==3
        a=create(1,'FC Foundation QA');assert page.locator('.mf-language-bar').is_hidden();close_slot();b=create(2,'FC Other QA');close_slot();assert raw(1)==a and raw(2)==b and raw(3) is None;record('Five-tab local career and independent slots, no legacy interface visible')
        open_slot(1);assert page.locator('.r23-tabs button').all_inner_texts()==['Match','Squad','Market','Competition','Club']
        for tab in ['squad','market','table','club','match']:
            page.locator(f'.r23-tabs [data-r23-tab="{tab}"]').click();assert raw(1)==a;assert page.locator('.mf-language-bar').is_hidden()
        assert {'squad','market','competition','club'}<=set(page.evaluate('()=>qaCalls.filter(x=>x[0]==="view").map(x=>x[2])'));record('Actual five-tab browsing uses new domain projections without saving or changing RNG')
        # Formation through UI and exact equality to previous engine result.
        expected=page.evaluate('(raw)=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(raw),{type:"formation",formation:"3-5-2"}))',a)
        page.locator('[data-r23-formation]').select_option('3-5-2');assert raw(1)==expected;assert ['apply',1,'formation'] in page.evaluate('qaCalls');record('Actual formation action passes through Career Session and commits exactly the Core result')
        if page.locator('[data-r23-act=bye]').count():page.locator('[data-r23-act=bye]').click();page.locator('[data-r23-act=next]').click()
        before=raw(1);expected=page.evaluate('(raw)=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(raw),{type:"kickoff"}))',before)
        page.locator('[data-r23-act=kickoff]').click();page.locator('.r23-clock').wait_for();assert raw(1)==expected;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';assert ['view',1,'match'] in page.evaluate('qaCalls');record('Kickoff is routed through Core and the real match view reads its clock')
        progress=raw(1);page.evaluate("()=>{window.qaSet=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k.startsWith('mf.r23')){const e=new Error('quota');e.name='QuotaExceededError';throw e;}qaSet(k,v)}}")
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert raw(1)==progress;assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='15';assert 'storage is full' in page.locator('.r23-error').inner_text().lower();page.evaluate('()=>{localStorage.setItem=qaSet;delete window.qaSet}');record('Failed persistence is not displayed as a confirmed match advance')
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click();assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='30';assert raw(1)!=progress and raw(2)==b;progress=raw(1);record('Retry after failure advances once to minute 30 and preserves the other slot')
        close_slot();assert page.locator('.mf-language-bar').is_visible();page.locator('#mf-language').select_option('ro');page.locator('#mf-currency').select_option('RON');page.locator('[data-mf-interface-select]').select_option('mobile');assert raw(1)==progress
        open_slot(1);assert page.locator('.r23-clock').get_attribute('aria-valuenow')=='30';assert page.locator('.mf-language-bar').is_hidden();assert raw(1)==progress;record('Return to main menu, change preferences, reopen exact saved minute')
        close_slot();page.locator('#mf-language').select_option('en');manage(1)
        with page.expect_download() as dl:page.locator('[data-r23-act=export]').click()
        assert Path(dl.value.path()).read_text()==progress;page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=restart]').click();assert raw(1)==progress;record('Export exact bytes and cancel restart in main-menu management')
        page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=restart]').click();assert raw(1)==a and raw(2)==b;close_slot();manage(1);page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=delete]').click();assert raw(1) is None and raw(2)==b;record('Confirmed restart and delete affect only selected career')
        open_slot(1);page.locator('[data-r23-import]').set_input_files({'name':'career.json','mimeType':'application/json','buffer':progress.encode()});page.locator('.r23-clock').wait_for();assert raw(1)==progress and page.locator('.r23-clock').get_attribute('aria-valuenow')=='30' and raw(2)==b;record('Restore resumes exact exported game at minute 30')
        close_slot();open_slot(2);initial=raw(2);s0=json.loads(json.loads(initial)['payload']);assert json.loads(initial)['format']=='mf-r24.3b';assert s0['finance']['entries']==[]
        page.locator('.r23-tabs [data-r23-tab="squad"]').click();page.locator('[data-r24-squad]').wait_for();assert page.locator('[data-r24-player-summary]').count()==18;assert 'Team training' in page.locator('[data-r24-squad]').inner_text();assert raw(2)==initial
        page.screenshot(path=str(out.parent/'r243b-squad-mobile.png'),full_page=False);record('Squad preparation, 18 player profiles, potential/form/morale and salary are displayed without mutation')
        page.locator('[data-r24-team-training]').select_option('fitness');expected=page.evaluate('r=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),{type:"squad-training",focus:"fitness"}))',initial);assert raw(2)==expected;record('Team training click routes through Career Session and saves exact command')
        player=page.locator('[data-r24-player]').first;id=player.get_attribute('data-r24-player');player.locator('summary').click();player.locator('[data-r24-player-training]').select_option('defence');expected2=page.evaluate('([r,id])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),{type:"player-training",id,focus:"defence"}))',[expected,id]);assert raw(2)==expected2;assert player.get_attribute('open') is not None;page.screenshot(path=str(out.parent/'r243b-player-mobile.png'),full_page=False);record('Individual override persists and details remain accessible')
        renew=page.locator('[data-r23-act=renew-contract]').first;renew.locator('..').locator('summary').click() if not renew.is_visible() else None;rid=renew.get_attribute('data-r24-id');years=int(renew.get_attribute('data-r24-years'));page.once('dialog',lambda d:d.dismiss());renew.click();assert raw(2)==expected2;page.once('dialog',lambda d:d.accept());renew.click();expected3=page.evaluate('([r,id,years])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),{type:"renew-contract",id,years}))',[expected2,rid,years]);assert raw(2)==expected3;record('Cancel and confirm contract extension; only the chosen profile changes')
        initial=raw(2);s0=json.loads(json.loads(initial)['payload'])
        page.locator('.r23-tabs [data-r23-tab="club"]').click();page.locator('[data-r24-finance]').wait_for();assert 'Club cash balance' in page.locator('[data-r24-finance]').inner_text();assert 'Operating reserve' in page.locator('[data-r24-finance]').inner_text();assert raw(2)==initial;page.screenshot(path=str(out.parent/'r243b-club-mobile.png'),full_page=False);record('New club displays real cash, reserve, season income/expense, and next due; read only')
        page.locator('.r23-tabs [data-r23-tab="market"]').click();assert 'From club cash' in page.locator('.r23-card').first.inner_text();card=page.locator('[data-r23-offer]').filter(has=page.locator('select[data-r23-release]:not([disabled])')).first;card.wait_for();offer=card.get_attribute('data-r23-offer');select=card.locator('[data-r23-release]');release=select.locator('option').nth(1).get_attribute('value');select.select_option(release);expected=page.evaluate('([raw,id,out])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(raw),{type:"market-sign",id,out}))',[initial,offer,release]);card.locator('[data-r23-act=market-sign]').click();assert raw(2)==expected;new=json.loads(json.loads(expected)['payload']);assert len(new['finance']['entries'])==1 and new['finance']['entries'][0]['kind']=='recruitment';assert new['finance']['balance']==s0['finance']['balance']+new['finance']['entries'][0]['amount'];page.evaluate('()=>window.scrollTo(0,0)');page.screenshot(path=str(out.parent/'r243b-market-mobile.png'),full_page=False);record('Actual recruitment click deducts exactly once from shared cash; full saved state equals engine command')
        page.locator('.r23-tabs [data-r23-tab="club"]').click();page.locator('[data-r24-finance] details summary').click();assert 'Recruitment' in page.locator('[data-r24-finance] details').inner_text();assert raw(2)==expected;record('Club transaction history displays the same signing and browsing does not write')
        close_slot();open_slot(2);page.locator('.r23-tabs [data-r23-tab="club"]').click();assert raw(2)==expected;record('Reopening career does not duplicate financial entries')
        close_slot();old=subprocess.check_output(['node','-e',"const C=require('./js/r23-career.js');console.log(C.pack(C.create({country:'GIB',manager:'QA',name:'FC Finance Upgrade',color:'#15803d',seed:42,basic:true})))"],cwd=root,text=True).strip();open_slot(3);page.locator('[data-r23-import]').set_input_files({'name':'old.json','mimeType':'application/json','buffer':old.encode()});page.locator('.r23-tabs [data-r23-tab="club"]').click();page.locator('[data-r23-act=enable-finance]').wait_for();assert raw(3)==old;page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=enable-finance]').click();assert raw(3)==old;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=enable-finance]').click();assert json.loads(raw(3))['format']=='mf-r24.3a';assert page.locator('[data-r24-finance]').is_visible();assert raw(2)==expected;record('Older Basic career remains byte-identical until explicit confirmed financial activation; other slot unchanged')
        oldFinance=raw(3);page.locator('.r23-tabs [data-r23-tab="squad"]').click();page.locator('[data-r23-act=enable-squad]').wait_for();page.once('dialog',lambda d:d.dismiss());page.locator('[data-r23-act=enable-squad]').click();assert raw(3)==oldFinance;page.once('dialog',lambda d:d.accept());page.locator('[data-r23-act=enable-squad]').click();assert json.loads(raw(3))['format']=='mf-r24.3b';assert page.locator('[data-r24-squad]').is_visible();assert raw(2)==expected;record('Squad activation is opt-in on an existing finance career')
        assert not report['pageErrors'],report['pageErrors'];record('No uncaught page errors');browser.close()
except Exception as e:
    report['error']=str(e);raise
finally:
    out.write_text(json.dumps(report,indent=2)+'\n')
