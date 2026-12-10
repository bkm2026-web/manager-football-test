"""R25.6 negotiated market, contracts, restoration and geometry. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.6", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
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
            const normal=C.create(options), alerts=C.create({...options,name:'FC Context QA'});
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
            d.get_by_role('button',name=re.compile('Ofertă și contract|Offer & contract')).click()
            return d
        def open_contract(id):
            page.locator('[data-r24104-squad-player="'+id+'"] > .r24114-player-line').click()
            d=page.locator('dialog.r24114-profile-dialog[open]')
            d.get_by_role('button',name='Contract',exact=True).click()
            return d
        open_slot(1)
        visit('market')
        before=raw()
        activation=page.locator('[data-r23-act=market-advanced-enable]')
        if not activation.is_visible():
            page.locator('[data-r256-market] > .r24112-open').click()
        activation.click()
        assert state()['marketAdvanced']['version']==1 and raw()!=before
        passed('Opt-in activation via UI, new save format')
        market_tab('club')
        o=next(x for x in market()['offers'] if x['clubId'] and x['canBuy'] and x['cost']<=market()['budget'] and x['negotiationFloor']>85)
        pid=o['player']['id']
        d=open_offer(pid)
        saved=raw()
        assert d.locator('[data-r256-negotiation]').is_visible()
        d.locator('[data-r256-fee]').select_option('85')
        d.locator('[data-r23-act=market-buy][data-r247d2-mode=expand]').click()
        assert raw()==saved and state()['marketBasic']['deals']==[]
        assert d.locator('[data-r256-error]').is_visible() and 'refuză' in d.locator('[data-r256-error]').inner_text()
        passed('Rejected club offer does not write or debit cash')
        if not d.is_visible():d=open_offer(pid)
        d.locator('[data-r247d3-years]').select_option('3')
        d.locator('[data-r256-fee]').select_option(str(o['negotiationFloor']))
        d.locator('[data-r256-wage]').select_option('90')
        shot('offer-732')
        d.locator('[data-r23-act=market-buy][data-r247d2-mode=expand]').click()
        after=state();deal=after['marketBasic']['deals'][-1]
        assert deal['in']['id']==pid and deal['negotiation']=={'version':1,'feePercent':o['negotiationFloor'],'wagePercent':90}
        assert after['squad']['players'][pid]['wage']==deal['terms']['wage'] and deal['terms']['years']==3
        assert raw()!=saved
        passed('Real UI negotiated purchase, salary and duration saved')
        visit('squad')
        p=page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return MFR23Career.user(s).players.find(p=>p.age<36&&s.squad.players[p.id].expires<3)}',keys[0])
        d=open_contract(p['id'])
        section=d.locator('[data-r256-renew]:has([data-r24-years="3"])')
        assert section.is_visible()
        section.locator('[data-r256-renew-wage]').select_option('90')
        shot('renewal-732')
        section.locator('[data-r23-act=renew-contract]').click()
        r=state()['marketAdvanced']['renewals'][-1]
        assert r['id']==p['id'] and r['wagePercent']==90 and r['expires']==3
        passed('Individual contract renewal via UI')
        stable=raw()
        def fast_click(loc):
            loc.evaluate('e=>e.click()')
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate('''e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog'),c=d.querySelector('.r24112-dialog-content');return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth}}''')
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and v['scrollWidth']<=v['contentWidth']+2,v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def check(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            dismiss_cards();fast_click(page.locator('[data-r24120-menu]'));fast_click(page.locator('.r24120-drawer [data-r23-tab=market]'))
            if not page.locator('[data-r24-target]').count():market_tab('club')
            o=next(x for x in market()['offers'] if x['clubId'] and x['canBuy'])
            fast_click(page.locator('[data-r24-target="'+o['player']['id']+'"] > .r24114-player-line'));d=page.locator('dialog.r24114-profile-dialog[open]');fast_click(d.get_by_role('button',name=re.compile('Ofertă și contract|Offer & contract')))
            measure(d.locator('[data-r256-fee]'),'fee',language,theme)
            measure(d.locator('[data-r256-wage]'),'wage',language,theme)
            if not theme:shot('offer-'+str(width))
            dismiss_cards();fast_click(page.locator('[data-r24120-menu]'));fast_click(page.locator('.r24120-drawer [data-r23-tab=squad]'))
            q=page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return MFR23Career.user(s).players.find(p=>p.age<36&&s.squad.players[p.id].expires<3)}',keys[0])
            fast_click(page.locator('[data-r24104-squad-player="'+q['id']+'"] > .r24114-player-line'));d=page.locator('dialog.r24114-profile-dialog[open]');fast_click(d.get_by_role('button',name='Contract',exact=True))
            measure(d.locator('[data-r256-renew-wage]').last,'renewal',language,theme)
            if not theme:shot('renewal-'+str(width))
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
        visit('market');market_tab('history')
        assert re.search('Negotiated|Negociat', page.locator('[data-r24-deal]').first.inner_text())
        close_slot();open_slot(1);assert raw()==stable
        assert not report['pageErrors'], report['pageErrors']
        passed('Deal history, close/reopen and persisted salary')
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error);persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
