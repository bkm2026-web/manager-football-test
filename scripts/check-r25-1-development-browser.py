"""R25.1 actual player profile and individual focus browser test. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.1", "status": "NOT_RUN", "checks": [], "layout": [],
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
        before=raw()
        visit('squad')
        # Choose a young player in the real generated squad; no manual attribute edits.
        info=page.evaluate("""key=>{const s=MFR23Slots.decode(localStorage.getItem(key));const p=MFR23Career.user(s).players.find(p=>p.age<25);return {id:p.id,apt:MFWSquad.development(s,p).aptitude,role:p.role};}""",keys[0])
        row=page.locator('[data-r24104-squad-player="'+info['id']+'"] > .r24114-player-line')
        row.click()
        dialog=page.locator('dialog.r24114-profile-dialog[open]')
        assert dialog.count()==1
        dialog.get_by_role('button',name='Atribute',exact=True).click()
        assert dialog.locator('[data-r251-profile]').is_visible()
        assert raw()==before
        shot('attributes-732')
        dialog.get_by_role('button',name='Dezvoltare',exact=True).click()
        select=dialog.locator('[data-r24-player-training]')
        assert select.is_visible()
        assert dialog.locator('[data-r251-development]').is_visible()
        assert select.locator('optgroup').count()==1
        assert raw()==before
        select.select_option('skill-'+info['apt'])
        assert raw()!=before
        after=raw()
        saved=page.evaluate("""([key,id])=>{const s=MFR23Slots.decode(localStorage.getItem(key));return {focus:s.squad.players[id].focus,format:JSON.parse(MFR23Career.pack(s)).format,progress:s.squad.players[id].progress,bonus:MFWSquad.development(s,MFR23Career.user(s).players.find(p=>p.id===id)).bonus};}""",[keys[0],info['id']])
        assert saved=={'focus':'skill-'+info['apt'],'format':'mf-r25.1','progress':0,'bonus':25},saved
        assert dialog.get_by_role('button',name='Dezvoltare',exact=True).get_attribute('aria-pressed')=='true'
        assert dialog.locator('[data-r251-development]').is_visible()
        assert '+25%' in dialog.locator('[data-r251-development]').inner_text()
        shot('development-732')
        dialog.get_by_role('button',name='Contract',exact=True).click()
        assert dialog.locator('[data-r251-contract]').is_visible()
        assert raw()==after
        passed('Real profile, attributes, specialized focus commit, stable tab, contract separate, no browse writes')
        dismiss_cards()
        # Reopen through actual row and check saved focus at three viewports.
        for width,height in [(732,292),(844,390),(1366,768)]:
            page.set_viewport_size({'width':width,'height':height})
            visit('squad')
            row.click()
            assert dialog.count()==1
            dialog.get_by_role('button',name='Dezvoltare',exact=True).click()
            assert select.input_value()=='skill-'+info['apt']
            measured=dialog.evaluate("""e=>{const r=e.getBoundingClientRect(),c=e.querySelector('.r24112-dialog-content'),b=c.getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth,contentHeight:b.height};}""")
            assert measured['left']>=-1 and measured['top']>=-1 and measured['right']<=width+1 and measured['bottom']<=height+1,measured
            assert measured['scrollWidth']<=measured['contentWidth']+2,measured
            report['layout'].append(measured)
            if width==1366:shot('development-desktop')
            assert raw()==after
            dismiss_cards()
        passed('Saved specialization, dialog fits at three landscape/desktop dimensions')
        visit('market')
        page.locator('.r24114-player-line').first.click()
        market=page.locator('dialog.r24114-profile-dialog[open]')
        market.get_by_role('button',name='Atribute și evoluție',exact=True).click()
        assert market.locator('[data-r251-profile]').is_visible()
        assert market.locator('[data-r251-development]').count()==0
        assert raw()==after
        passed('Market profile exposes only attribute-derived sport information; no aptitude or hidden potential added')
        dismiss_cards()
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        for language in ('ro','en'):
            close_slot()
            page.locator('#mf-language').select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                page.set_viewport_size({'width':width,'height':height})
                for theme in themes:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    visit('squad')
                    row.click()
                    dialog.get_by_role('button',name='Dezvoltare' if language=='ro' else 'Development',exact=True).click()
                    assert select.input_value()=='skill-'+info['apt']
                    measure=dialog.evaluate("""e=>{let b=e.getBoundingClientRect(),c=e.querySelector('.r24112-dialog-content'),d=e.querySelector('[data-r251-development]').getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:b.left,top:b.top,right:b.right,bottom:b.bottom,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth,panelLeft:d.left,panelRight:d.right};}""")
                    assert measure['left']>=-1 and measure['top']>=-1 and measure['right']<=width+1 and measure['bottom']<=height+1,measure
                    assert measure['scrollWidth']<=measure['contentWidth']+2,measure
                    assert measure['panelRight']<=width+1,measure
                    targets=dialog.locator('.r251-targets')
                    if not targets.locator('table').is_visible():targets.locator('summary').click()
                    assert targets.locator('tbody tr').count()>=2
                    assert raw()==after
                    report['layout'].append({'theme':theme,'language':language,**measure})
                    if language=='en' and theme=='compact' and width==1366:shot('development-en-desktop')
                    dismiss_cards()
            passed(f'{language}: specialization panel in eight themes at 732x292 and 1366x768, comparisons accessible, save unchanged')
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
