"""R25.10 integrated Advanced activation, slot isolation and geometry. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.10.1", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Integrated activation performed through real UI command; synthetic local storage and local injected resources.",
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

        # Manage career from the real main-menu slot controls.
        def manage(slot):
            page.locator(f'#r23-entry [data-r23-manage-slot="{slot}"]').click()
            assert page.locator('[data-r2510-integration]').is_visible()
        def close_manage():
            page.locator('#r23-panel .r23-top [data-r23-act=close]').click()
        def state(slot):
            return page.evaluate('key=>MFR23Slots.decode(localStorage.getItem(key))',keys[slot-1])
        page.on('dialog',lambda d:d.accept())
        original=raw(1);other=raw(2)
        manage(1);assert raw(1)==original
        loc=page.locator('[data-r2510-integration]')
        assert loc.locator('[data-active=true]').count()==1
        assert loc.locator('[data-r2510-module]').count()==9
        shot('before-732')
        before=state(1);loc.locator('[data-r23-act=advanced-enable]').click()
        after=state(1);assert after['rev']==before['rev']+1
        assert after['finance']==before['finance'] and after['rng']==before['rng']
        assert after['squad']['dynamics']['intensity']=='normal'
        assert 'developmentVersion' not in after['squad']
        assert after['marketAdvanced']==before['marketAdvanced']
        assert loc.locator('[data-active=true]').count()==8
        assert loc.locator('[data-r23-act=advanced-enable]').count()==0
        assert 'Niciun modul' in loc.inner_text()
        assert raw(2)==other
        stable=raw(1)
        passed('Real single-command opt-in, existing negotiation marker retained, no finance/RNG change and second slot untouched')
        close_manage();manage(1);assert raw(1)==stable
        passed('Restore from slot, read-only module inventory')
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate("""e=>{const r=e.getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}}""")
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and v['scrollWidth']<=v['clientWidth']+2,v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def check(w,h,language,theme):
            page.set_viewport_size({'width':w,'height':h})
            loc=page.locator('[data-r2510-integration]')
            measure(loc,'inventory',language,theme)
            measure(loc.locator('.r2510-modules'),'grid',language,theme)
            assert loc.locator('[data-r23-act=advanced-enable]').count()==0
            assert ('Niciun modul' if language=='ro' else 'No additional module') in loc.inner_text()
            measure(loc.get_by_text('Niciun modul suplimentar nu poate fi activat aici în acest moment.' if language=='ro' else 'No additional module can be enabled here right now.', exact=True),'no-action-state',language,theme)
            for row in loc.locator('[data-r2510-module]').all():measure(row,'module',language,theme)
            assert raw(1)==stable
        for w,h in [(732,292),(844,390),(1366,768)]:check(w,h,'ro','compact')
        shot('after-1366')
        passed('Three screen sizes, no horizontal overflow in module list')
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            close_manage();page.locator('#mf-language').select_option(language);manage(1)
            for w,h in [(732,292),(1366,768)]:
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme);check(w,h,language,theme)
            passed(f'{language}: all eight themes at 732x292 and 1366x768; no save writes')
        close_manage();manage(2);assert raw(2)==other and page.locator('[data-r2510-module][data-active=true]').count()==0
        close_manage();manage(1);assert raw(1)==stable
        close_manage()
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            page.locator('#mf-language').select_option(language);open_slot(1);visit('finance')
            page.locator('[data-r24-finance] > .r24112-open').click()
            forecast=page.locator('[data-r2510-outlook]');assert forecast.is_visible()
            assert ('Scenariu' if language=='ro' else 'Scenario') in forecast.inner_text()
            assert forecast.locator('[data-r25101-headroom]').is_visible()
            assert ('Marjă estimată' if language=='ro' else 'Estimated room') in forecast.locator('[data-r25101-headroom]').inner_text()
            for w,h in [(732,292),(1366,768)]:
                page.set_viewport_size({'width':w,'height':h});measure(forecast,'finance-outlook',language,'compact');measure(forecast.locator('[data-r25101-headroom]'),'headroom',language,'compact')
                shot('finance-'+language+'-'+str(w))
            assert raw(1)==stable;close_slot()
            passed(f'{language}: finance scenario, two screen sizes, no save writes')
        assert not report['pageErrors'], report['pageErrors']
        passed('Second slot remains independent; no JavaScript errors')
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error);persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
