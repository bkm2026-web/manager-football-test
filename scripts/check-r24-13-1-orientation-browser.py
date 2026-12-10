"""Focused R24.13 UI scenarios. Reports BLOCKED when Chromium is unavailable.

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
    "release": "R24.13.1", "status": "NOT_RUN", "checks": [], "layout": [],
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
        context = browser.new_context(viewport={"width": 390, "height": 844}, locale="ro-RO", service_workers="block")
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

        def geometry(section, language, theme):
            measured = page.evaluate("""() => {
                const screen=document.querySelector('.r2482-screen'), b=screen.getBoundingClientRect();
                const visible=e=>e.getBoundingClientRect().width>0;
                const controls=[...screen.querySelectorAll('button,select')].filter(e=>visible(e)&&
                    !e.closest('dialog,.r24114-player-table,.r23-table-wrap,.r24114-message-list,.r24120-ledger-list'))
                    .map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent.trim().slice(0,60),
                        left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};});
                return {width:innerWidth,height:innerHeight,documentWidth:document.documentElement.scrollWidth,
                    documentHeight:document.documentElement.scrollHeight,screen:{left:b.left,top:b.top,
                    right:b.right,bottom:b.bottom,scrollHeight:screen.scrollHeight,clientHeight:screen.clientHeight},controls};
            }""")
            report["layout"].append(dict(section=section, language=language, theme=theme, **measured))
            assert measured["documentWidth"] <= measured["width"] + 1, measured
            assert measured["documentHeight"] <= measured["height"] + 1, measured
            s = measured["screen"]
            assert s["scrollHeight"] <= s["clientHeight"] + 2, measured
            for control in measured["controls"]:
                assert control["left"] >= s["left"] - 1 and control["right"] <= s["right"] + 1, control
                assert control["top"] >= s["top"] - 1 and control["bottom"] <= s["bottom"] + 1, control

        # Cold portrait launch blocks the entire menu even when orientation lock is refused.
        page.set_viewport_size({"width":390,"height":844})
        page.locator('#mf-landscape-gate[open]').wait_for(state='visible')
        page.evaluate("""() => {Object.defineProperty(document.documentElement,'requestFullscreen',{value:()=>Promise.reject(Error('denied'))});if(screen.orientation)Object.defineProperty(screen.orientation,'lock',{value:()=>Promise.reject(Error('denied'))});}""")
        page.locator('#mf-rotate-action').click()
        assert page.locator('#mf-landscape-gate[open]').is_visible() and not page.locator('#r23-entry').is_visible()
        shot('portrait-ro')
        page.set_viewport_size({"width":1366,"height":768})
        assert page.locator('#r23-entry').is_visible()
        assert page.locator('#mf-language').is_visible() and page.locator('#mf-currency').is_visible()
        shot('menu-desktop')
        open_slot(3)
        assert page.locator('#r23-found').is_visible()
        shot('founder-desktop')
        before=page.evaluate("() => localStorage.getItem('mf.r23.1.preview.career.3')")
        page.set_viewport_size({"width":390,"height":844})
        assert page.locator('#mf-landscape-gate[open]').is_visible() and not page.locator('#r23-found').is_visible()
        page.set_viewport_size({"width":844,"height":390})
        assert page.locator('#r23-found').is_visible() and page.evaluate("() => localStorage.getItem('mf.r23.1.preview.career.3')")==before
        passed('Mandatory gate after rejected orientation request and in founder; no career created by rotation')
        page.locator('#r23-panel > .r23-top [data-r23-act=close]').click()
        open_slot(1)
        visit('match')
        page.locator('[data-r23-act=kickoff]').click()
        page.locator('[data-r23-act=advance][data-r23-mode=step]').click()
        save=raw()
        page.set_viewport_size({"width":390,"height":844})
        assert page.locator('#mf-landscape-gate[open]').is_visible()
        page.set_viewport_size({"width":844,"height":390})
        assert page.locator('[data-r24102-state=live]').is_visible() and raw()==save
        passed('Live match state unchanged by portrait lock and landscape resume')
        assert not report['pageErrors'],report['pageErrors']
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL';report['error']=str(error);persist();print(report['status']+': '+str(error),file=sys.stderr);sys.exit(1)
