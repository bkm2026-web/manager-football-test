"""R25.9 Club Development & Staff, project activation, real completion and geometry. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.9", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Sporting clock advanced by real career commands in synthetic browser storage; club activation and project actions exercised via UI.",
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
        def campus():
            dismiss_cards()
            visit('club')
            page.locator('[data-r246-club] > .r24112-open').click()
            loc=page.locator('dialog[open]:has(>.r24112-dialog-content>.r24120-campus-layout)')
            assert loc.count()==1
            return loc
        def facility(target):
            page.locator(f'.r24120-campus-{target} > button').click()
            loc=page.locator(f'dialog[open] [data-r24121-facility="{target}"]')
            assert loc.is_visible()
            return loc
        def section(name):
            campus();page.locator('[data-r259-open='+name+']').click()
            return page.locator('dialog[open][data-r24112-key="club:r259:'+name+'"]')
        open_slot(1);campus();saved=raw();before=state()
        page.locator('[data-r23-act=club-advanced-enable]').click()
        assert state()['clubAdvanced']['version']==1 and raw()!=saved
        assert json.loads(raw())['format']=='mf-r25.9'
        assert state()['rng']==before['rng'] and state()['finance']==before['finance']
        if not page.locator('[data-r259-projects]').is_visible():section('projects')
        passed('Explicit activation, no cash or RNG change')
        campus();before=state();facility('stadium').locator('[data-r23-act=club-invest]').click()
        assert state()['clubBasic']['levels']['stadium']==1
        assert state()['finance']['balance']==before['finance']['balance']-4000
        section('staff');page.locator('[data-r23-act=club-invest][data-r246-target=coach]').click()
        assert state()['clubBasic']['levels']['coach']==0
        if not page.locator('[data-r259-projects]').is_visible():section('projects')
        assert page.locator('[data-r259-project]').count()==2
        assert page.locator('[data-r23-act=club-complete]').first.is_disabled()
        section('staff');assert page.locator('[data-r23-act=club-invest][data-r246-target=scout]').is_disabled();section('projects')
        assert state()['finance']['balance']==before['finance']['balance']-6000
        shot('projects-732')
        passed('Real stadium and coach orders, two queues, cash deducted once, early completion disabled')
        stable=raw();close_slot();open_slot(1);assert raw()==stable
        close_slot()
        page.evaluate("""key=>{const C=MFR23Career;let s=MFR23Slots.decode(localStorage.getItem(key));const go=(type,p={})=>s=C.command(s,{type,...p});while(C.calendarClock(s).day<29){go(C.fixture(s)?'start':'bye');while(['live','half'].includes(s.phase))go('advance',{mode:'period'});go('next');}localStorage.setItem(key,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key}));}""",keys[0])
        open_slot(1);section('projects');assert page.locator('[data-r259-project]').count()==2
        before=state();coach=page.locator('[data-r259-project]').filter(has_text='Antrenor asistent')
        coach.locator('[data-r23-act=club-complete]').click()
        assert state()['clubBasic']['levels']['coach']==1
        if not page.locator('[data-r259-projects]').is_visible():section('projects')
        page.locator('[data-r259-project]').filter(has_text='Stadion').locator('[data-r23-act=club-complete]').click()
        assert state()['clubBasic']['levels']['stadium']==2
        assert state()['finance']==before['finance']
        if not page.locator('[data-r259-staff]').is_visible():section('staff')
        page.locator('[data-r23-act=staff-focus][data-r259-priority=youth]').click()
        assert state()['clubBasic']['events'][-1]['priority']=='youth'
        assert state()['finance']==before['finance']
        if not page.locator('[data-r259-staff]').is_visible():section('staff')
        assert page.locator('[data-r259-history]').count()==1
        assert page.locator('[data-r23-act=staff-focus][data-r259-priority=youth]').get_attribute('aria-pressed')=='true'
        passed('Real calendar advancement, both completions and youth coaching priority; no second payment')
        # Leave one new pending project to exercise status and staff control geometry.
        page.locator('[data-r23-act=club-invest][data-r246-target=scout]').click()
        stable=raw()
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate("""e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog'),c=d?.querySelector('.r24112-dialog-content');return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,contentWidth:c?.clientWidth??null,scrollWidth:c?.scrollWidth??null}}""")
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and (v['contentWidth'] is None or v['scrollWidth']<=v['contentWidth']+2),v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def fast_click(loc):loc.evaluate('e=>e.click()')
        def check(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            dismiss_cards();fast_click(page.locator('[data-r24120-menu]'));fast_click(page.locator('.r24120-drawer [data-r23-tab=club]'));fast_click(page.locator('[data-r246-club] > .r24112-open'))
            measure(page.locator('.r24121-campus-scene'),'campus-art',language,theme)
            if not theme:shot('campus-'+str(width))
            fast_click(page.locator('[data-r259-open=projects]'))
            for selector,kind in [('[data-r259-projects]','projects'),('[data-r259-project]','project-row'),('[data-r259-history]','history')]:measure(page.locator(selector).first,kind,language,theme)
            if not theme:shot('projects-'+str(width))
            page.keyboard.press('Escape')
            fast_click(page.locator('[data-r259-open=staff]'))
            for selector,kind in [('[data-r259-staff]','staff'),('.r259-priorities','priorities')]:measure(page.locator(selector).first,kind,language,theme)
            if not theme:shot('staff-'+str(width))
            page.keyboard.press('Escape')
            fast_click(page.locator('.r24120-campus-stadium > button'))
            measure(page.locator('dialog[open] [data-r24121-facility=stadium]'),'facility',language,theme)
            page.keyboard.press('Escape')
            assert raw()==stable
        for width,height in [(732,292),(844,390),(1366,768)]:check(width,height,'ro')
        passed('Three screen sizes, project/staff/facility geometry and no save writes')
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            close_slot();page.locator('#mf-language').select_option(language);open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme);check(width,height,language,theme)
            passed(f'{language}: all eight themes at 732x292 and 1366x768; no save writes')
        close_slot();open_slot(1);assert raw()==stable
        assert not report['pageErrors'], report['pageErrors']
        passed('Close/reopen, club projects and coaching priority retained; no JavaScript errors')
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error);persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
