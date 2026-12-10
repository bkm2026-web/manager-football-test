"""R25.8 Football World, activation, real rollover, archives and geometry. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.8", "status": "NOT_RUN", "checks": [], "layout": [],
    "pageErrors": [], "limits": [
        "Synthetic localStorage, local assets injected, CSP removed, network blocked.",
        "Stability, Drive and cloud-save scripts excluded; no HTTP/PWA/device claim.",
        "Geometry is not a usability, accessibility conformance or long-career benchmark.",
        "Sporting clock advanced by real career commands in synthetic browser storage; world activation exercised via UI.",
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
        def explorer():
            dismiss_cards()
            loc=page.locator('[data-r245-explore] > .r24112-open')
            if loc.count() and not loc.is_visible():page.get_by_role('button',name=re.compile('Calendar și competiții|Calendar & competitions')).click()
            if loc.count():loc.click()
            assert page.locator('[data-r245-country]').is_visible()
        open_slot(1);visit('table');explorer()
        saved=raw();before=state();page.locator('[data-r23-act=world-enable]').click()
        assert state()['worldAdvanced']['version']==1 and raw()!=saved
        assert json.loads(raw())['format']=='mf-r25.8'
        assert state()['rng']==before['rng'] and state()['finance']==before['finance']
        if not page.locator('[data-r245-country]').is_visible():explorer()
        assert page.locator('[data-r258-summary]').is_visible()
        passed('Explicit activation via Competition explorer, no cash or RNG change')
        saved=raw();page.locator('[data-r245-country]').select_option('ENG')
        assert page.locator('[data-r245-tier] option').count()==6
        page.locator('[data-r245-tier]').select_option('6')
        assert page.locator('[data-r245-row]').count()==12
        pid=page.locator('[data-r245-club] option').nth(1).get_attribute('value')
        page.locator('[data-r245-club]').select_option(pid)
        assert page.locator('[data-r245-profile]').is_visible()
        assert raw()==saved
        shot('foreign-732')
        passed('All six English tiers, club roster and read-only navigation')
        close_slot();open_slot(1);assert raw()==saved
        # Progress real sporting commands in synthetic local storage, not real user data.
        close_slot()
        page.evaluate("""key=>{const C=MFR23Career;let s=MFR23Slots.decode(localStorage.getItem(key));const go=(type,p={})=>s=C.command(s,{type,...p});while(s.phase!=='complete'){go(C.fixture(s)?'start':'bye');while(['live','half'].includes(s.phase))go('advance',{mode:'period'});go('next');}while(C.worldView(s).next.length){go('cup-open',{kind:C.worldView(s).next[0]});while(s.world.current.status!=='complete')go(s.world.current.status==='ready'?'cup-kickoff':s.world.current.status==='live'?'cup-advance':'cup-next',{mode:'period'});}go('season');localStorage.setItem(key,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key}));}""",keys[0])
        stable=raw()
        promoted=page.evaluate("key=>MFR23Career.leagueView(MFR23Slots.decode(localStorage.getItem(key)),'ENG',1,2).rows[0].id",keys[0])
        open_slot(1);visit('table');explorer()
        page.locator('[data-r245-country]').select_option('ENG')
        page.locator('[data-r245-season]').select_option('1')
        page.locator('[data-r245-tier]').select_option('2')
        assert page.locator('[data-r245-row]').first.inner_text().startswith('1.')
        assert page.locator('[data-r245-club]').count()==0
        shot('archive-732')
        page.locator('[data-r245-season]').select_option('2')
        page.locator('[data-r245-tier]').select_option('1')
        assert page.locator('[data-r245-club] option[value="'+promoted+'"]').count()==1
        page.locator('[data-r245-club]').select_option(promoted)
        assert 'Promovat' in page.locator('[data-r258-history]').inner_text()
        assert '188' in page.locator('[data-r258-movements]').inner_text()
        assert raw()==stable
        passed('Real rollover, archive, promoted club in new tier and history; no navigation writes')
        def fast_click(loc):loc.evaluate('e=>e.click()')
        def measure(loc,kind,language,theme):
            loc.scroll_into_view_if_needed()
            v=loc.evaluate("""e=>{const r=e.getBoundingClientRect(),d=e.closest('dialog'),c=d?.querySelector('.r24112-dialog-content');return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,elementWidth:r.width,contentWidth:c?.clientWidth??null,scrollWidth:c?.scrollWidth??null}}""")
            assert v['left']>=-1 and v['right']<=v['width']+1 and v['elementWidth']>0 and (v['contentWidth'] is None or v['scrollWidth']<=v['contentWidth']+2),v
            report['layout'].append({'theme':theme,'language':language,'kind':kind,**v})
        def check(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            dismiss_cards();fast_click(page.locator('[data-r24120-menu]'));fast_click(page.locator('.r24120-drawer [data-r23-tab=table]'))
            loc=page.locator('[data-r245-explore] > .r24112-open')
            if loc.count() and not loc.is_visible():fast_click(page.get_by_role('button',name=re.compile('Calendar și competiții|Calendar & competitions')))
            if loc.count():fast_click(loc)
            if page.locator('[data-r245-country]').input_value()!='ENG':page.locator('[data-r245-country]').select_option('ENG')
            if page.locator('[data-r245-season]').input_value()!='2':page.locator('[data-r245-season]').select_option('2')
            if page.locator('[data-r245-tier]').input_value()!='1':page.locator('[data-r245-tier]').select_option('1')
            if page.locator('[data-r245-club]').input_value()!=promoted:page.locator('[data-r245-club]').select_option(promoted)
            for selector,kind in [('[data-r258-summary]','summary'),('[data-r245-country]','association'),('[data-r245-season]','season'),('[data-r245-tier]','tier'),('[data-r245-row]','row'),('[data-r258-history]','club-history')]:
                measure(page.locator(selector).first,kind,language,theme)
            if not theme:shot('profile-'+str(width))
            assert raw()==stable
        for width,height in [(732,292),(844,390),(1366,768)]:check(width,height,'ro')
        passed('Three screen sizes, no horizontal clipping or navigation writes')
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            close_slot();page.locator('#mf-language').select_option(language);open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('theme=>MFInterface.set(theme)',theme);check(width,height,language,theme)
            passed(f'{language}: all eight themes at 732x292 and 1366x768; no save writes')
        close_slot();open_slot(1);assert raw()==stable
        assert not report['pageErrors'], report['pageErrors']
        passed('Close/reopen, world archive retained, no JavaScript errors')
        report['status']='PASS';persist();browser.close()
except Exception as error:
    report['status']='BLOCKED' if browser is None else 'FAIL'
    report['error']=str(error);persist()
    print(report['status']+': '+str(error),file=sys.stderr)
    sys.exit(2 if browser is None else 1)
