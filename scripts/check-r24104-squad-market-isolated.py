"""R24.10.4 squad and market experience smoke; injected assets and synthetic storage."""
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
        page.on('dialog',lambda d:d.accept())
        page.evaluate("""()=>{const C=MFR23Career,s=C.create({country:'AND',seed:2026,manager:'Manager QA',name:'FC Victoria',color:'#c52f48',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1});localStorage.setItem(C.KEY,C.pack(s));} """)
        page.locator('#mf-language').select_option('ro');theme_select.select_option('compact');open_slot(1);tab('squad')
        def view():return page.evaluate('r=>MFR23Career.market(MFR23Career.unpack(r))',portable(1))
        def own():return next(t['players'] for t in state(1)['teams'] if t['id']==state(1)['clubId'])
        def playercard(id):return page.locator(f'[data-r24104-squad-player="{id}"]')
        def offercard(id):return page.locator(f'[data-r24-target="{id}"]')
        def quality(p):return page.evaluate('p=>MFR23Match.quality(p)',p)
        def market_tab(t):page.locator(f'[data-r24-view="{t}"]').click()
        saved=raw(1);ps=own();assert len(ps)==18
        assert page.locator('[data-r24104-squad-player]').count()==18
        assert [int(x) for x in page.locator('.r24104-roster-summary b').all_text_contents()]==[2,6,6,4]
        for p in ps:
            card=playercard(p['id']);assert card.locator('.r24104-player-name b').inner_text()==p['name'];assert int(card.locator('.r24104-ability strong').inner_text())==quality(p)
        page.locator('[data-r24104-squad-filter]').select_option('MID');assert page.locator('[data-r24104-squad-player]').count()==6
        page.locator('[data-r24104-squad-sort]').select_option('quality');values=[int(x) for x in page.locator('.r24104-ability strong').all_text_contents()];assert values==sorted(values,reverse=True)
        card=page.locator('[data-r24104-squad-player]').first;id=card.get_attribute('data-r24104-squad-player');p=next(x for x in ps if x['id']==id)
        card.locator('.r24104-profile summary').first.click();assert [int(x) for x in card.locator('.r24104-attrs b').all_text_contents()]==[p[k] for k in ['pace','pass','defend','finish','save','stamina']]
        assert raw(1)==saved;layout(390);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'squad-mobile.png'),animations='disabled')
        card.locator('.r24-player-manage summary').click();training=card.locator('[data-r24-player-training]');old=training.input_value();new='fitness' if old!='fitness' else 'recovery';training.select_option(new)
        assert state(1)['squad']['players'][id]['focus']==new and card.locator('.r24104-profile').get_attribute('open') is not None and card.locator('.r24-player-manage').get_attribute('open') is not None
        record('Roster count, OVR, position filter, order, exact attributes, no browse writes, individual training preserves expanded profile')
        tab('market');saved=raw(1);v=view();assert v['open']
        assert page.locator('[data-r24-market]').evaluate('e=>e===document.querySelector("[data-r2482-screen]>.r23-card")')
        assert page.locator('[data-r24104-offer-count]').inner_text().startswith(str(sum(bool(o['clubId']) for o in v['offers'])))
        page.locator('[data-r24104-market-sort]').select_option('cost');ordered=page.locator('[data-r24-target]').evaluate_all('els=>els.map(e=>e.dataset.r24Target)');byid={o['player']['id']:o for o in v['offers']};assert [byid[i]['cost'] for i in ordered]==sorted(byid[i]['cost'] for i in ordered)
        page.locator('[data-r23-act=market-need]').click();role=page.locator('[data-r23-market-filter]').input_value();assert all(byid[i]['player']['role']==role for i in page.locator('[data-r24-target]').evaluate_all('els=>els.map(e=>e.dataset.r24Target)'))
        page.locator('[data-r23-market-filter]').select_option('all');page.locator('[data-r24104-market-sort]').select_option('gain')
        card=page.locator('[data-r24-target]').first;id=card.get_attribute('data-r24-target');o=byid[id];ref=min([p for p in own() if p['role']==o['player']['role'] and p['id'] in state(1)['lineup']],key=lambda p:(quality(p),p['id']))
        assert int(card.locator('[data-gain]').get_attribute('data-gain'))==quality(o['player'])-quality(ref);assert ref['name'] in card.locator('[data-r24104-compare]').inner_text()
        def amount(t):return int(''.join(re.findall(r'\d',t)))
        assert [amount(x) for x in card.locator('.r24104-offer-money b').all_text_contents()]==[o['cost'],o['wage'],o['loanFee']]
        assert amount(card.locator('[data-r24104-budget]').inner_text())==abs(v['budget']-o['cost']);assert raw(1)==saved
        layout(390);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'market-mobile.png'),animations='disabled');card.scroll_into_view_if_needed();page.screenshot(path=str(out.parent/'offer-mobile.png'),animations='disabled')
        record('Market header first, offers counted, cost sort and need filter, true OVR gain, upfront fee, wage, loan fee and available balance; no browsing writes')
        card.locator('.r24104-profile:not(.r24104-deal)>summary').click();card.locator('.r24104-deal>summary').click();card.locator('[data-r247d3-years]').select_option('3');release=o['releases'][0];card.locator('[data-r24-market-release]').select_option(release['id'])
        assert card.locator('[data-r247d3-years]').input_value()=='3';assert card.locator('.r24104-deal').get_attribute('open') is not None
        assert int(card.locator('[data-gain]').get_attribute('data-gain'))==quality(o['player'])-release['ability'];assert raw(1)==saved
        card.locator('[data-r23-act=market-watch]').click();assert id in state(1)['marketBasic']['watch'];assert card.locator('[data-r247d3-years]').input_value()=='3'
        card.locator('[data-r23-act=management-scout]').click();rep=state(1)['managementBasic']['reports'][-1];assert rep['playerId']==id and rep['potential']==o['potentialEstimate'] and rep['fee']==o['cost']
        assert card.locator('[data-r23-act=management-scout]').is_disabled();market_tab('reports');r=page.locator('[data-r247d-report]').first;assert r.locator('.r24104-player-name b').inner_text()==o['player']['name'];assert int(r.locator('.r24104-ability strong').inner_text())==rep['ability'];market_tab('watch');assert offercard(id).count()==1
        record('Draft contract survives comparison/watch rerender, dated report exact, watchlist and duplicate-report guard')
        market_tab('free');v=view();o=next(o for o in v['offers'] if not o['clubId'] and o['canBuy']);id=o['player']['id'];card=offercard(id);card.locator('.r24104-deal>summary').click();card.locator('[data-r247d3-years]').select_option('3');card.locator('[data-r24-market-release]').select_option(o['releases'][0]['id']);assert card.locator('[data-r247d3-years]').input_value()=='3'
        before=portable(1);expected=page.evaluate('''([r,id,quote])=>MFR23Career.pack(MFR23Career.command(MFR23Career.unpack(r),{type:'market-free',id,out:null,mode:'expand',quote,years:3}))''',[before,id,o['quote']]);card.locator('[data-r23-act=market-free][data-r247d2-mode=expand]').click();assert portable(1)==expected
        assert len(own())==19 and state(1)['squad']['players'][id]['expires']==3
        market_tab('sell');assert page.locator('[data-r247d3-resale]').count()==1;market_tab('loans');assert page.locator('[data-r247d4-loan-out]').count()==1
        assert raw(2) is None and raw(3) is None
        record('Confirmed free addition uses displayed three-season contract and exact engine command; resale protection and outgoing loans accessible; slots independent')
        saved=raw(1)
        for theme in themes:
            close_slot();theme_select.select_option(theme);open_slot(1);tab('squad');layout(390);tab('market');layout(390);assert raw(1)==saved
        page.set_viewport_size({'width':320,'height':740});layout(320);tab('squad');layout(320)
        close_slot();page.set_viewport_size({'width':1440,'height':900});page.locator('#mf-language').select_option('en');theme_select.select_option('minimal');open_slot(1);tab('squad');layout(1440);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'squad-desktop-light.png'),animations='disabled');tab('market');layout(1440);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(out.parent/'market-desktop-light.png'),animations='disabled');assert raw(1)==saved
        record('All eight themes on squad and market at 390px, 320px narrow layout and English light desktop, no browse writes')
        tab('club');projection=page.evaluate('r=>MFR23Career.clubBasic(MFR23Career.unpack(r)).stadiumProjection',portable(1));assert projection['leagueGain']==0 and projection['cupGain']==0
        assert 'No league-ticket payback at current demand.' in page.locator('[data-r246-club]').inner_text();assert raw(1)==saved
        record('Stadium cost projection shown in club panel, current demand only; no career write')
        assert not report['pageErrors'],report['pageErrors'];browser.close()
except Exception as e:
    report['error']=repr(e);out.write_text(json.dumps(report,indent=2)+'\n');raise
out.write_text(json.dumps(report,indent=2)+'\n');print(f"Chromium isolated: {len(report['checks'])} PASS; {len(report['pageErrors'])} page errors")
