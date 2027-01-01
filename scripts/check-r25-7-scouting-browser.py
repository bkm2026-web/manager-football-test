"""R25.7 scouting network, real UI orders, restoration and geometry. Local injected resources and synthetic saves, no network or publication."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse
import base64
import json
import mimetypes
import os
import re
import sys

parser = argparse.ArgumentParser()
parser.add_argument("root", type=Path)
parser.add_argument("report", type=Path)
parser.add_argument('--language', choices=['ro','en','both'], default='both')
parser.add_argument("--chromium", default=os.environ.get("MF_CHROMIUM"))
args = parser.parse_args()
root, output = args.root.resolve(), args.report.resolve()
output.parent.mkdir(parents=True, exist_ok=True)
report = {
    "release": "R25.7", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Sporting clock advanced by real career commands in synthetic browser storage; scouting commands exercised via UI.",
    ],
}
browser = None


def persist():
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")


def passed(name):
    report["checks"].append(name)
    persist()
    print("PASS", name, flush=True)


def injected_app():
    html = (root / "index.html").read_text()
    scripts = re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"', html)
    html = re.sub(r"<script\b[^>]*>.*?</script>", "", html, flags=re.S)
    html = re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>', "", html, flags=re.I)

    def css_link(match):
        file = root / match[1]

        def asset(resource):
            path = (file.parent / resource[1]).resolve()
            if root not in path.parents or not path.is_file():
                return resource[0]
            mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
            return 'url("data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode() + '")'

        css = re.sub(r"url\(\s*['\"]?([^)\'\"]+)['\"]?\s*\)", asset, file.read_text())
        return '<style data-source="' + match[1] + '">' + css + '</style>'

    html = re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">', css_link, html)
    html = re.sub(r"<link\b[^>]*>", "", html)
    return html + '<script type="application/json" id="mf-engine" src="./js/engine.js"></script>', scripts


try:
    with sync_playwright() as playwright:
        options = dict(headless=True, args=["--no-sandbox"])
        if args.chromium:
            options["executable_path"] = args.chromium
        elif Path("/usr/lib/chromium/chromium").is_file():
            options["executable_path"] = "/usr/lib/chromium/chromium"
        browser = playwright.chromium.launch(**options)
        report["browser"] = browser.version
        report["status"] = "RUNNING"
        context = browser.new_context(viewport={"width": 732, "height": 292}, locale="ro-RO", service_workers="block")
        context.route("**/*", lambda route: route.abort())
        page = context.new_page()
        page.set_default_timeout(5000)
        page.on("pageerror", lambda error: report["pageErrors"].append(str(error)))
        html, scripts = injected_app()
        page.set_content(html)
        page.evaluate("""() => {
            for (const key of ['localStorage','sessionStorage']) {
                const values = new Map();
                Object.defineProperty(window, key, {value: {
                    getItem: k => values.get(k) ?? null,
                    setItem: (k,v) => values.set(k,String(v)),
                    removeItem: k => values.delete(k), clear: () => values.clear(),
                    key: i => [...values.keys()][i], get length() { return values.size; }
                }});
            }
            localStorage.setItem('mf.global.language.v1','ro');
            localStorage.setItem('mf.interface.theme.v1','compact');
        }""")
        for script in scripts:
            if script not in ("js/stability.js", "js/cloud-save.js", "js/drive-config.js"):
                page.add_script_tag(content=(root / script).read_text())
        page.evaluate("() => {noSave=true;state=null;resetNavigation172();render();}")
        keys = ["mf.r23.1.preview.career", "mf.r23.1.preview.career.2"]
        page.evaluate("""keys => {
            const C=MFR23Career, options={country:'AND',seed:42,manager:'QA',name:'FC Audit QA',
                color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,
                termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
            const normal=C.command(C.create(options),{type:'market-advanced-enable'}), alerts=C.create({...options,name:'FC Context QA'});
            alerts.finance.openingCash=alerts.finance.balance=0;
            alerts.squad.players[C.user(alerts).players[0].id].expires=1;
            [normal,alerts].forEach((state,i)=>{C.validate(state);localStorage.setItem(keys[i],C.pack(state));});
            window.dispatchEvent(new StorageEvent('storage',{key:keys[0]}));
        }""", keys)

        def raw(slot=1):
            return page.evaluate("key => localStorage.getItem(key)", keys[slot - 1])

        def open_slot(slot):
            page.locator(f'#r23-entry [data-r23-slot="{slot}"]').click()

        def dismiss_cards():
            for _ in range(8):
                if not page.locator("dialog[open]").count():
                    return
                page.keyboard.press("Escape")
            raise AssertionError("Dialog stack did not close")

        def visit(section):
            dismiss_cards()
            page.locator("[data-r24120-menu]").click()
            page.locator(f'.r24120-drawer [data-r23-tab="{section}"]').click()
            assert page.locator(f'[data-r2482-screen="{section}"]').is_visible()

        def close_slot():
            dismiss_cards()
            page.locator("[data-r24120-menu]").click()
            page.locator(".r24120-drawer [data-r23-act=close]").click()

        def shot(name):
            page.screenshot(path=str(output.parent / (name + ".png")))

        page.on('dialog', lambda d: d.accept())
        def state():
            return page.evaluate('key=>MFR23Slots.decode(localStorage.getItem(key))',keys[0])
        def market():
            return page.evaluate('key=>MFWMarket.view(MFR23Slots.decode(localStorage.getItem(key)))',keys[0])
        def market_tab(name):
            dismiss_cards()
            selector=page.locator('.r24114-market-select')
            if selector.is_visible():selector.select_option(name)
            else:page.locator('[data-r24-view="'+name+'"]').click()
        def open_offer(id):
            page.locator('[data-r24-target="'+id+'"] > .r24114-player-line').click()
            d=page.locator('dialog.r24114-profile-dialog[open]')
            d.get_by_role('button',name=re.compile('^Profil$|^Overview$')).click()
            return d
        def open_contract(id):
            page.locator('[data-r24104-squad-player="'+id+'"] > .r24114-player-line').click()
            d=page.locator('dialog.r24114-profile-dialog[open]')
            d.get_by_role('button',name='Contract',exact=True).click()
            return d
        def show_network():
            dismiss_cards()
            page.locator('[data-r257-network] > .r24112-open').click()
            assert page.locator('[data-r257-capacity]').is_visible()
        open_slot(1)
        visit('market')
        saved=raw()
        activation=page.locator('[data-r23-act=scout-enable]')
        if not activation.is_visible():
            page.locator('[data-r257-activate] > .r24112-open').click()
        activation.click()
        assert state()['scoutingAdvanced']['version']==1 and raw()!=saved
        assert json.loads(raw())['format']=='mf-r25.7'
        assert market()['scouting']['pending']==0
        passed('Explicit activation, no charge, new version')
        market_tab('scouting')
        v=market();known={o['player']['id'] for o in v['offers']}
        p=next(x for x in v['scouting']['candidates'] if x['id'] not in known and x['clubId'])
        pid=p['id']
        saved=raw();cash=state()['finance']['balance']
        page.locator('[data-r257-club]').select_option(p['clubId'])
        page.locator('[data-r257-role]').select_option(p['role'])
        assert raw()==saved
        row=page.locator('[data-r257-discovered="'+pid+'"]')
        row.locator('[data-r23-act=market-watch]').click()
        assert pid in state()['marketBasic']['watch'] and any(o['player']['id']==pid for o in market()['offers'])
        assert state()['finance']['balance']==cash
        passed('Real discovery filters and shortlist command expose additional eligible offer')
        market_tab('watch')
        d=open_offer(pid)
        saved=raw();balance=state()['finance']['balance']
        assert d.locator('[data-r257-target]').is_visible()
        assert re.search('Necunoscut|necunoscut',d.locator('[data-r257-target]').inner_text())
        assert d.locator('[data-r23-act=management-scout]').count()==0
        shot('offer-before-732')
        d.locator('[data-r257-mode=initial]').click()
        st=state();r=st['scoutingAdvanced']['assignments'][0]
        assert r['playerId']==pid and r['mode']=='initial' and st['finance']['balance']==balance-200
        assert st['finance']['entries'][-1]=={'id':r['id'],'day':r['day'],'kind':'scouting','amount':-200}
        assert raw()!=saved
        assert not any('potential' in x for x in market()['scouting']['assignments'])
        passed('Paid initial assignment via profile, pending estimate concealed and exact ledger posting')
        market_tab('scouting');show_network()
        assert page.locator('[data-r257-report]').count()==1
        assert page.locator('[data-r257-potential]').count()==0
        assert re.search('În lucru', page.locator('[data-r257-report]').inner_text())
        shot('pending-732')
        pending_raw=raw()
        close_slot();open_slot(1);assert raw()==pending_raw
        # Progress real sporting commands in the engine, using synthetic state only.
        close_slot()
        page.evaluate('''key=>{const C=MFR23Career;let s=MFR23Slots.decode(localStorage.getItem(key));const due=s.scoutingAdvanced.assignments[0].dueDay;while(C.calendarClock(s).day<due){s=C.fixture(s)?C.command(s,{type:'start'}):C.command(s,{type:'bye'});while(['live','half'].includes(s.phase))s=C.command(s,{type:'advance',mode:'period'});s=C.command(s,{type:'next'});}localStorage.setItem(key,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key}));}''',keys[0])
        open_slot(1);visit('market');market_tab('scouting');show_network()
        assert page.locator('[data-r257-potential]').is_visible()
        assert 'Finalizat' in page.locator('[data-r257-report]').inner_text()
        assert market()['scouting']['assignments'][0]['status']=='complete'
        shot('report-732')
        # Real contextual offer link from historical report.
        page.locator('[data-r257-report] [data-r24121-context=offer]').click()
        d=page.locator('dialog.r24114-profile-dialog[open]')
        assert d.locator('[data-r257-mode=detailed]').is_visible()
        saved=raw();balance=state()['finance']['balance']
        d.locator('[data-r257-mode=detailed]').click()
        st=state();assert st['scoutingAdvanced']['assignments'][-1]['mode']=='detailed' and st['finance']['balance']==balance-450
        assert raw()!=saved
        passed('Restored pending state; sporting clock reveals report; contextual link and detailed UI order')
        stable=raw()
        def fast_click(loc):
            loc.evaluate('e=>e.click()')
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate('''e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog'),c=d?.querySelector('.r24112-dialog-content');return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,contentWidth:c?.clientWidth??null,scrollWidth:c?.scrollWidth??null}}''')
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and (v['contentWidth'] is None or v['scrollWidth']<=v['contentWidth']+2),v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def check(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            dismiss_cards();fast_click(page.locator('[data-r24120-menu]'));fast_click(page.locator('.r24120-drawer [data-r23-tab=market]'))
            market_tab('scouting')
            measure(page.locator('[data-r257-club]'),'club-filter',language,theme)
            measure(page.locator('[data-r257-role]'),'role-filter',language,theme)
            measure(page.locator('[data-r257-discovered]').first,'discovery-row',language,theme)
            measure(page.locator('.r257-discovery-actions').first,'discovery-actions',language,theme)
            if not theme:shot('discovery-'+str(width))
            fast_click(page.locator('[data-r257-network] > .r24112-open'))
            measure(page.locator('[data-r257-capacity]'),'report-capacity',language,theme)
            measure(page.locator('[data-r257-report]').first,'report-row',language,theme)
            if not theme:shot('network-'+str(width))
            assert raw()==stable
        for width,height in [(732,292),(844,390),(1366,768)]:check(width,height,'ro')
        passed('Three screen sizes; no horizontal clipping or navigation writes')
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            close_slot()
            page.locator('#mf-language').select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    check(width,height,language,theme)
            passed(f'{language}: all eight themes at 732x292 and 1366x768; no save writes')
        close_slot();open_slot(1);assert raw()==stable
        assert not report['pageErrors'], report['pageErrors']
        passed('Close/reopen, both paid assignments retained, no JavaScript errors')
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error);persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
