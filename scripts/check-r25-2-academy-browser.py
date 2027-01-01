"""R25.2 actual academy intake and promotion browser test. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.2", "status": "NOT_RUN", "checks": [], "layout": [],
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

        page.on('dialog', lambda d: d.accept())
        open_slot(1)
        before=raw()
        visit('club')
        academy=page.locator('[data-r252-academy] > .r24112-open')
        academy.click()
        dialog=page.locator('[data-r252-academy] > dialog[open]')
        assert dialog.is_visible() and raw()==before
        shot('academy-empty-732')
        dialog.locator('[data-r23-act=academy-start]').click()
        assert dialog.is_visible() and dialog.locator('[data-r252-player]').count()==8
        started=raw()
        assert started!=before
        assert page.evaluate('key=>JSON.parse(MFR23Career.pack(MFR23Slots.decode(localStorage.getItem(key)))).format',keys[0])=='mf-r25.2'
        first=dialog.locator('[data-r252-player]').first
        pid=first.get_attribute('data-r252-player')
        first.locator('summary').click()
        assert raw()==started
        shot('academy-intake-732')
        first.locator('[data-r23-act=academy-promote]').click()
        assert dialog.is_visible() and dialog.locator('[data-r252-player]').count()==7
        assert dialog.locator('[data-r252-history]').is_visible()
        after=raw()
        assert after!=started
        saved=page.evaluate("""([key,id])=>{const s=MFR23Slots.decode(localStorage.getItem(key)),p=MFR23Career.user(s).players.find(p=>p.id===id);return {senior:!!p,youth:s.academy.players.length,contract:s.squad.players[id].expires,history:s.academy.promotions.length,registered:s.registrationBasic.lists.league.includes(id)};}""",[keys[0],pid])
        assert saved=={'senior':True,'youth':7,'contract':2,'history':1,'registered':True},saved
        visit('squad')
        row=page.locator('[data-r24104-squad-player="'+pid+'"] > .r24114-player-line')
        row.click()
        profile=page.locator('dialog.r24114-profile-dialog[open]')
        assert profile.is_visible()
        profile.get_by_role('button',name='Contract',exact=True).click()
        assert profile.locator('[data-r251-contract]').is_visible() and raw()==after
        passed('Explicit activation, 8 youth, attribute read no write, real promotion to senior roster and contract; archive persisted')
        dismiss_cards()
        def measure(width,height):
            value=dialog.evaluate("""e=>{const r=e.getBoundingClientRect(),c=e.querySelector('.r24112-dialog-content'),t=e.querySelector('.r252-academy-table'),b=t.getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth,tableWidth:t.clientWidth,tableScroll:t.scrollWidth,tableRight:b.right};}""")
            assert value['left']>=-1 and value['top']>=-1 and value['right']<=width+1 and value['bottom']<=height+1,value
            assert value['scrollWidth']<=value['contentWidth']+2,value
            assert value['tableScroll']<=value['tableWidth']+2,value
            assert value['tableRight']<=width+1,value
            return value
        for width,height in [(732,292),(844,390),(1366,768)]:
            page.set_viewport_size({'width':width,'height':height})
            visit('club')
            academy.click()
            assert dialog.locator('[data-r252-player]').count()==7
            report['layout'].append(measure(width,height))
            assert raw()==after
            shot('academy-'+str(width))
            dismiss_cards()
        passed('Three landscape and desktop layouts; no horizontal clipping or navigation writes')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        for language in ('ro','en'):
            close_slot()
            page.locator('#mf-language').select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                page.set_viewport_size({'width':width,'height':height})
                for theme in themes:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    visit('club')
                    academy.click()
                    assert dialog.locator('[data-r252-player]').count()==7
                    assert dialog.locator('[data-r252-history]').is_visible() and raw()==after
                    report['layout'].append({'theme':theme,'language':language,**measure(width,height)})
                    if language=='en' and theme=='compact' and width==1366:shot('academy-en-desktop')
                    dismiss_cards()
            passed(f'{language}: academy roster in eight themes at 732x292 and 1366x768, persistence unchanged')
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
