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
    "release": "R25.10.2", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Synthetic capped-training and reserve-gap fixture; real UI confirm and kickoff.",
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
        fixture=page.evaluate("""keys => {
            const C=MFR23Career,Q=MFWSquad,options={country:'AND',seed:42,manager:'QA',name:'FC Audit II QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};
            let s=C.command(C.create(options),{type:'advanced-enable'});
            const p=C.user(s).players.find(p=>p.age<25&&p.role!=='GK');
            s=C.command(s,{type:'player-training',id:p.id,focus:'skill-'+Q.development(s,p).aptitude});
            s=C.command(s,{type:'player-intensity',id:p.id,intensity:'intense'});
            s.squad.players[p.id].gains=3;
            const reserve=C.finance(s).reserve,delta=reserve-100-C.financeOutlook(s).low;
            s.finance.openingCash+=delta;s.finance.balance+=delta;C.validate(s);
            const junior=s.academy.players.find(x=>x.player.role!=='GK').player.id;
            const candidate=C.command(s,{type:'academy-promote',id:junior});
            if(!(C.financeOutlook(candidate).shortfall===0&&C.finance(candidate).balance>=C.finance(candidate).reserve&&C.finance(candidate).reserve-C.financeOutlook(candidate).low>reserve-C.financeOutlook(s).low))throw Error('wrong synthetic fixture');
            localStorage.setItem(keys[0],C.pack(s));
            window.dispatchEvent(new StorageEvent('storage',{key:keys[0]}));
            return {id:p.id,junior,gap:reserve-C.financeOutlook(s).low};
        }""",keys)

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
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate('''e=>{const r=e.getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}}''')
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and v['scrollWidth']<=v['clientWidth']+2,v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        original=raw()
        messages=[]
        def reject(d):
            messages.append(d.message);d.dismiss()
        page.on('dialog',reject)
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            page.locator('#mf-language').select_option(language);open_slot(1)
            visit('club');page.locator('[data-r252-academy] > .r24112-open').click()
            row=page.locator('[data-r252-player="'+fixture['junior']+'"]');row.locator('summary').click();row.locator('[data-r23-act=academy-promote]').click()
            assert ('diferență sub rezervă' if language=='ro' else 'gap below reserve') in messages[-1],messages
            assert raw()==original
            passed(language+': projected reserve warning with zero shortfall; cancel leaves save intact')
            for w,h in [(732,292),(1366,768)]:
                page.set_viewport_size({'width':w,'height':h})
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    visit('finance');page.locator('[data-r24-finance] > .r24112-open').click()
                    gap=page.locator('[data-r25102-reserve-gap]');assert gap.is_visible() and gap.get_attribute('data-risk')=='true';assert str(fixture['gap']) in gap.inner_text();measure(gap,'reserve-gap',language,theme)
                    if theme=='compact':shot('finance-'+language+'-'+str(w))
                    visit('squad');page.locator('[data-r24104-squad-player="'+fixture['id']+'"] > .r24114-player-line').click()
                    profile=page.locator('dialog.r24114-profile-dialog[open]');profile.get_by_role('button',name='Dezvoltare' if language=='ro' else 'Development',exact=True).click()
                    note=profile.locator('[data-r25102-training-limit]');assert note.is_visible();measure(note,'training-limit',language,theme)
                    if theme=='compact':shot('training-'+language+'-'+str(w))
                    assert raw()==original
            passed(language+': reserve and training notices in eight themes, two sizes; no save writes')
            visit('match');page.locator('[data-r23-act=kickoff]').click()
            assert page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return s.match.calibration===1&&JSON.parse(MFR23Career.pack(s)).format==="mf-r25.10.2"}',keys[0])
            live=raw();target=page.locator('[data-r25102-calibration="1"]')
            if not target.is_visible():
                launcher=page.locator('.r24112-launcher:has(> dialog [data-r25102-calibration="1"]) > .r24112-open')
                if not launcher.is_visible():page.locator('.r24114-match-more > .r24112-open').click()
                if launcher.is_visible():launcher.click()
            assert target.is_visible();measure(target,'calibrated-match',language,'compact');shot('match-'+language)
            close_slot();open_slot(1);assert raw()==live;close_slot()
            passed(language+': real kickoff, new envelope, match label and restore')
            page.evaluate('([key,value])=>{localStorage.setItem(key,value);window.dispatchEvent(new StorageEvent("storage",{key}));}',[keys[0],original])
        assert not report['pageErrors'],report['pageErrors']
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL';report['error']=str(error);persist();print(report['status']+': '+str(error),file=sys.stderr);sys.exit(2 if browser is None else 1)
