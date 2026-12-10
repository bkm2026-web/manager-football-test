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

        open_slot(1)
        before = raw()
        visit("squad")
        page.locator("[data-r24104-squad-sort]").select_option("contract")
        assert page.locator('.r24114-player-table[data-r24121-view="squad-contracts"]').is_visible()
        assert page.locator('.r24114-player-line [data-field="expires"]').first.is_visible()
        row = page.locator(".r24114-player-line").nth(2)
        assert "OVR" in (row.get_attribute("aria-label") or "")
        row.click()
        assert page.locator(".r24114-profile-dialog[open] [data-r24121-player-status]").is_visible()
        shot("profile-landscape")
        dismiss_cards()
        assert page.locator("[data-r24104-squad-sort]").input_value() == "contract"
        visit("market")
        page.locator("[data-r24104-market-sort]").select_option("gain")
        assert page.locator('.r24114-player-table[data-r24121-view="market-gain"]').is_visible()
        assert page.locator('[data-r24121-list-note]').is_visible()
        assert page.locator('.r24114-player-line [data-field="gain"]').first.is_visible()
        assert raw() == before
        passed("Contract sort and market gain show the deciding metric; profiles open without save changes")

        visit("finance")
        due = page.locator("[data-r24121-due]")
        assert due.is_visible()
        assert re.search(r"(?:Ziua|Day)\s+30", due.inner_text(), re.I), due.inner_text()
        shot("finance-landscape")
        assert raw() == before
        passed("Next financial due date visible in the main view without a write")

        visit("match")
        page.locator("[data-r23-act=prepare-shape]").click()
        for role in ("GK", "DEF", "MID"):
            choice = page.evaluate("""role => {
                const C=MFR23Career, s=MFR23Slots.decode(localStorage.getItem(MFR23Slots.key(1))), ps=C.user(s).players;
                const slot=s.lineup.findIndex(id=>ps.find(p=>p.id===id).role===role);
                const candidate=ps.find(p=>p.role===role&&!s.lineup.includes(p.id)&&C.availability(s,p.id).eligible);
                return {slot,id:candidate.id};
            }""", role)
            page.locator(f'[data-r24120-xi="{choice["slot"]}"]').click()
            page.locator(f'[data-r23-xi="{choice["slot"]}"]').select_option(choice["id"])
            active = page.locator('.r24120-tactics-tabs button[aria-pressed="true"]')
            assert active.inner_text() in ("Titulari", "Starting XI"), active.inner_text()
            assert page.locator(f'[data-r23-xi="{choice["slot"]}"]').input_value() == choice["id"]
        page.locator(f'[data-r24120-xi="{choice["slot"]}"]').click()
        assert page.locator("dialog[open] .r24130-selection-head").evaluate("e => e.getBoundingClientRect().top >= e.closest('.r24120-tactics-body').getBoundingClientRect().top - 1")
        shot("tactics-landscape")
        passed("Three successive starting-XI changes preserve the starters tab and selected values")
        # Direct candidate button uses the original select/change command.
        choice = page.evaluate("""() => {
            const sel=[...document.querySelectorAll('dialog[open] [data-r23-xi]')].find(x=>!x.parentElement.hidden);
            const other=[...sel.options].find(x=>!x.disabled&&x.value!==sel.value);
            return {slot:Number(sel.dataset.r23Xi),id:other.value};
        }""")
        page.locator("dialog[open] .r24130-candidate").first.click()
        assert page.locator(f'[data-r23-xi="{choice["slot"]}"]').input_value() == choice["id"]
        assert page.locator(f'[data-r24120-xi="{choice["slot"]}"][aria-pressed="true"]').count()==1
        page.locator("dialog[open] .r24130-selection-head button").click()
        assert page.locator("dialog[open] [data-r23-xi]:visible").count()==11
        passed("Direct replacement through eligible candidate and return to all starting XI")
        dismiss_cards()

        shot("match-preparation-landscape")
        page.locator("[data-r23-act=kickoff]").click()
        page.locator("[data-r23-act=advance][data-r23-mode=step]").click()
        shot("match-live-landscape")
        page.locator("[data-r23-act=advance][data-r23-mode=step]").click()
        page.locator("[data-r23-act=finish]").click()
        expected = page.evaluate("""() => {
            const C=MFR23Career, s=MFR23Slots.decode(localStorage.getItem(MFR23Slots.key(1)));
            const score=MFR23Match.score(s.match);return {side:C.userSide(s),own:C.userSide(s)==='home'?score:score.slice().reverse()};
        }""")
        visit("home")
        score = page.locator("[data-r24121-match-score]")
        assert score.is_visible()
        displayed = [int(value) for value in re.findall(r"\d+", score.inner_text())]
        # Dashboard keeps the user's club first and declares its actual match side.
        side = score.get_attribute("data-r24121-match-score")
        assert side == expected["side"] and displayed == expected["own"], (displayed, expected, side)
        shot("home-result-landscape")
        passed("Home presents the real score after a played match")

        close_slot()
        open_slot(2)
        alert_before = raw(2)

        def briefing():
            visit("messages")
            launcher = page.locator("[data-r247-briefing] > .r24112-open")
            if launcher.count() and launcher.is_visible():
                launcher.click()

        briefing()
        page.locator('[data-r24121-briefing="next-due"] [data-r24121-context="finance"]').click()
        assert page.locator('[data-r2482-screen="finance"] [data-r24121-due]').is_visible()
        briefing()
        page.locator('[data-r24121-briefing="contracts"] [data-r24121-context="contracts"]').click()
        assert page.locator("[data-r24104-squad-filter]").input_value() == "expiring"
        assert page.locator('.r24114-player-line').count() == 1
        briefing()
        page.locator('[data-r24121-briefing="sponsor"] [data-r24121-context="sponsor"]').click()
        assert page.locator('[data-r246-sponsor] .r24112-dialog[open]').is_visible()
        assert raw(2) == alert_before
        passed("Finance, expiring-contract and sponsor alerts route directly without changing the save")

        close_slot()
        open_slot(1)
        sections = ["home", "squad", "market", "match", "finance", "table", "club", "messages"]
        for width, height in [(732,292),(844,390),(1366,768),(1920,1080),(1280,720),(640,360)]:
            page.set_viewport_size({"width": width, "height": height})
            for section in sections:
                visit(section)
                geometry(section, "ro", "compact")
                if width>=1000:
                    assert page.locator('.r24131-desktop-nav').is_visible()
                    if section=='finance':
                        assert page.evaluate("""() => {let a=document.querySelector('.r24120-finance-summary').getBoundingClientRect(),b=document.querySelector('.r24120-finance-ledger').getBoundingClientRect();return b.left>=a.right-1&&Math.abs(a.top-b.top)<2&&b.width>300;}""")
                    if section in ('market','squad'):
                        assert page.evaluate("""() => {let a=document.querySelector('.r24114-player-table').getBoundingClientRect(),b=document.querySelector('.r24114-player-line').getBoundingClientRect();return b.width>a.width*.92;}""")
                if width in (732,1366,1920):
                    shot(f"ro-{width}-{section}")
        themes = ["classic","modern","mobile","elite","minimal","retro","stadium","compact"]
        for language in ("ro", "en"):
            close_slot()
            page.locator("#mf-language").select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                page.set_viewport_size({"width":width,"height":height})
                for theme in themes:
                    page.evaluate("theme => MFInterface.set(theme)", theme)
                    for section in ("home","squad","finance"):
                        visit(section)
                        geometry(section, language, theme)
        passed("Focused viewport coverage: eight main sections at six sizes, key screens across eight themes and RO/EN")
        page.set_viewport_size({"width":1366,"height":768})
        page.evaluate("theme => MFInterface.set(theme)",'compact')
        assert page.locator('.r24131-desktop-nav').is_visible()
        page.locator('.r24131-desktop-nav [data-r23-tab="squad"]').click()
        assert page.locator('[data-r2482-screen="squad"]').is_visible()
        page.locator('.r24114-player-line').first.click()
        shot('profile-desktop')
        save_before=raw()
        page.set_viewport_size({"width":390,"height":844})
        page.locator('#mf-landscape-gate[open]').wait_for(state='visible')
        assert not page.locator('.r24114-profile-dialog[open]').is_visible()
        page.keyboard.press('Escape')
        assert page.locator('#mf-landscape-gate[open]').is_visible()
        shot('portrait-gate-career')
        page.set_viewport_size({"width":844,"height":390})
        page.locator('#mf-landscape-gate').wait_for(state='hidden')
        assert page.locator('.r24114-profile-dialog[open]').is_visible()
        assert not page.locator('.r24131-desktop-nav').is_visible()
        assert raw()==save_before
        dismiss_cards()
        close_slot()
        page.set_viewport_size({"width":390,"height":844})
        assert page.locator('#mf-landscape-gate[open]').is_visible()
        assert not page.locator('#r23-entry').is_visible()
        shot('portrait-gate-menu')
        page.set_viewport_size({"width":844,"height":390})
        assert page.locator('#r23-entry').is_visible()
        shot('menu-landscape')
        passed("Portrait gate blocks menu and profile, Escape cannot bypass, landscape restores context and save; desktop quick navigation works")
        assert not report["pageErrors"], report["pageErrors"]
        report["status"] = "PASS"
        persist()
        browser.close()
except Exception as error:
    report["status"] = "BLOCKED" if browser is None else "FAIL"
    report["error"] = str(error)
    persist()
    print(report["status"] + ": " + str(error), file=sys.stderr)
    sys.exit(2 if browser is None else 1)
