"""Focused R24.13.2 campus artwork and facility navigation. Reports BLOCKED when Chromium is unavailable.

Run only against the integrated candidate. Synthetic localStorage, injected local
assets, blocked network; not an HTTP/PWA, physical-device, or cloud-sync test.
No historical seasons or broad legacy suites are executed.
"""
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
parser.add_argument("--chromium", default=os.environ.get("MF_CHROMIUM"))
args = parser.parse_args()
root, output = args.root.resolve(), args.report.resolve()
output.parent.mkdir(parents=True, exist_ok=True)
report = {
    "release": "R24.13.2", "status": "NOT_RUN", "checks": [], "layout": [],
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
            const C=MFR23Career, options={country:'ROU',seed:2026,manager:'QA',name:'FC Audit QA',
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

        open_slot(1)
        before = raw()
        for width, height in ((732,292),(844,390),(1366,768)):
            page.set_viewport_size({"width":width,"height":height})
            visit("club")
            trigger = page.locator('[data-r246-club] > .r24112-open')
            assert trigger.is_visible()
            if width >= 1000:
                preview = page.locator('.r24131-campus-graphic')
                assert preview.is_visible()
                assert 'data:image/webp' in preview.evaluate("e=>getComputedStyle(e).backgroundImage")
                shot("club-desktop")
            trigger.click()
            campus = page.locator('dialog[open]:has(>.r24112-dialog-content>.r24120-campus-layout)')
            assert campus.count()==1
            scene = campus.locator('.r24121-campus-scene')
            assert scene.is_visible()
            measured = scene.evaluate("""async e=>{
                const style=getComputedStyle(e),img=new Image();
                img.src=style.backgroundImage.slice(5,-2);await img.decode();
                const r=e.getBoundingClientRect();return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,assetWidth:img.naturalWidth,assetHeight:img.naturalHeight,fit:style.backgroundSize};
            }""")
            assert measured['assetWidth']>1200 and measured['fit']=='contain', measured
            assert measured['width']>180 and measured['height']>90 and measured['top']>=0 and measured['bottom']<=height, measured
            buttons=campus.locator('.r24121-facilities .r24120-campus-object > button')
            assert buttons.count()==4
            assert all(buttons.nth(i).is_visible() for i in range(4))
            shot(f"campus-{width}")
            for target in ('stadium','academy','training','medical'):
                button=campus.locator(f'.r24120-campus-{target} > button')
                button.click()
                detail=page.locator(f'dialog[data-r24112-key="club:facility:{target}"][open]')
                assert detail.count()==1
                assert detail.locator('.r246-invest-row').is_visible()
                detail.locator('.r24112-dialog-head button').click()
                assert campus.is_visible()
            assert raw()==before
            report['layout'].append({'viewport':[width,height],**measured})
            passed(f"Campus {width}x{height}: image decoded, all four details open and close, save unchanged")
            dismiss_cards()
        assert not report['pageErrors'], report['pageErrors']
        report['status']='PASS'
        persist()
        browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error)
    persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
