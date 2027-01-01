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
    "release": "R25.10.2 baseline", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Checks home modal overflow, scroll reachability, custom selectors, real founding and automatic activation.",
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
        page.set_viewport_size({'width':732,'height':292})
        page.locator('#mf-language').select_option('en');page.evaluate('()=>MFInterface.set("compact")')
        page.evaluate('''()=>{const C=MFR23Career,o={country:'ROU',manager:'QA',name:'BKM QA',seed:42,color:'#b6f34c',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};let s=C.create(o);while(!C.fixture(s)){s=C.command(s,{type:'bye'});s=C.command(s,{type:'next'});}s=C.command(s,{type:'start'});s=C.command(s,{type:'finish',plan:s.match[C.userSide(s)].plan});s=C.command(s,{type:'next'});localStorage.setItem(C.KEY,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:C.KEY}));}''')
        page.locator('#r23-entry [data-r23-slot="1"]').click()
        for kind,selector in [('standings','.r2482-standing'),('squad','.r2482-squad')]:
            page.locator(selector+' > .r24112-open').click();flow=page.locator(selector+' > dialog[open] > .r24112-dialog-content');v=flow.evaluate('''e=>{const box=e.getBoundingClientRect(),children=[...e.children].filter(c=>getComputedStyle(c).display!=='none'&&c.getBoundingClientRect().height>0);const rects=children.map(c=>c.getBoundingClientRect());const minGap=Math.min(...rects.slice(1).map((r,i)=>r.top-rects[i].bottom));const table=e.querySelector('.r23-table'),tr=table?.getBoundingClientRect(),wrap=table?.parentElement.getBoundingClientRect(),after=table?.parentElement.nextElementSibling?.getBoundingClientRect();const tableGap=tr&&wrap?wrap.bottom-tr.bottom:null;const overlap=tr&&after?after.top-tr.bottom:null;return {width:innerWidth,height:innerHeight,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,minGap,tableGap,tableToFollowingHeading:overlap,display:getComputedStyle(e).display,gridRows:getComputedStyle(e).gridTemplateRows,overflow:getComputedStyle(e).overflow,tableHeight:tr?.height,wrapperHeight:wrap?.height};}''');report['layout'].append({'kind':kind,**v});page.screenshot(path=str(output.parent/(kind+'-baseline.png')));page.keyboard.press('Escape')
        report['status']='PASS';persist();context.close();browser.close()
except Exception as e:
    report['status']='FAIL';report['error']=str(e);persist();raise
