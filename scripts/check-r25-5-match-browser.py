"""R25.5 advanced match activation, journal, statistics, restoration and geometry. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.5", "status": "NOT_RUN", "checks": [], "layout": [],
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

        open_slot(1)
        visit('match')
        before=raw()
        assert page.locator('[data-r23-act=match-engine-enable]').is_visible()
        page.on('dialog', lambda d: d.accept())
        page.locator('[data-r23-act=match-engine-enable]').click()
        assert page.locator('[data-r255-engine=active]').is_visible()
        activated=raw()
        assert activated!=before
        assert page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return s.matchEngineVersion===1&&JSON.parse(MFR23Career.pack(s)).format==="mf-r25.5"&&!s.match}',keys[0])
        shot('activation-732')
        passed('Explicit activation, new format, no simulation on activation')
        page.locator('[data-r23-act=kickoff]').click()
        live_before=raw()
        assert page.locator('.r24102-minute').inner_text()=='15′'
        assert page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return s.match.engineVersion===1&&s.match.events.filter(e=>e.attack).length===6}',keys[0])
        def open_detail(css):
            target=page.locator(css)
            if not target.is_visible():
                dismiss_cards()
                launcher=page.locator('.r24112-launcher:has(> dialog '+css+') > .r24112-open')
                if not launcher.is_visible():
                    page.locator('.r24114-match-more > .r24112-open').click()
                if launcher.is_visible():launcher.click()
            assert target.is_visible(), page.locator('body').inner_text()[-1500:]
            target.locator('summary').scroll_into_view_if_needed()
            if target.get_attribute('open') is None:target.locator('summary').click()
            return target
        def geometry(loc,kind,language,theme,width):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate('''e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog'),c=d?.querySelector('.r24112-dialog-content')||e.closest('.r24102-stats,.r24102-timeline');return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth}}''')
            assert v['left']>=-1 and v['right']<=width+1 and v['elementWidth']>0 and v['scrollWidth']<=v['contentWidth']+2,v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def check_metrics(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            visit('match')
            metrics=open_detail('.r24102-stat-details')
            expected=page.evaluate('key=>MFR23Match.stats(MFR23Slots.decode(localStorage.getItem(key)).match)',keys[0])
            for k in ['attacks','passes','completed','entries','interceptions','stops']:
                row=metrics.locator('[data-r24102-metric='+k+']')
                assert row.locator('b').all_inner_texts()==[str(expected['home'][k]),str(expected['away'][k])]
            geometry(metrics.locator('[data-r24102-metric=attacks]'),'stats',language,theme,width)
            assert raw()==live_before
            if not theme:shot('stats-'+str(width))
            journal=open_detail('.r24102-journal')
            seq=journal.locator('.r255-sequence')
            assert seq.count()==6
            assert all('→' in t for t in seq.all_inner_texts())
            geometry(seq.first,'journal',language,theme,width)
            assert raw()==live_before
            if not theme:shot('journal-'+str(width))
            dismiss_cards()
        for width,height in [(732,292),(844,390),(1366,768)]:check_metrics(width,height,'ro')
        passed('New stats equal engine journal and six sequences render at three dimensions')
        for language in ('ro','en'):
            close_slot()
            page.locator('#mf-language').select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    check_metrics(width,height,language,theme)
            passed(f'{language}: statistics and journal in all eight themes at 732x292 and 1366x768; no save writes')
        page.set_viewport_size({'width':844,'height':390})
        visit('match')
        page.locator('[data-r23-act=advance][data-r23-mode=period]').click()
        assert page.locator('.r24102-minute').inner_text()=='45′'
        half=raw()
        close_slot()
        open_slot(1)
        assert raw()==half and page.locator('.r24102-minute').inner_text()=='45′'
        page.locator('[data-r23-act=finish]').click()
        assert page.locator('.r24102-minute').inner_text()=='90′'
        assert page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return s.phase==="report"&&s.match.events.filter(e=>e.attack).length===36}',keys[0])
        shot('final-844')
        passed('Half-time save and restore; full-time settlement and 36 sequences')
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
