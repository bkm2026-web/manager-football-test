"""Measure the real UI on synthetic careers in isolated Chromium.

Usage: python3 scripts/check-r25-10-36-ui.py ROOT OUT [--baseline] [--quick]
The application scripts and styles are loaded by the existing isolated-browser harness.
"""
import argparse
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from lib.mfw_acceptance_orientation import rotation_gate

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("root", type=Path)
parser.add_argument("out", type=Path)
parser.add_argument("--baseline", action="store_true")
parser.add_argument("--quick", action="store_true")
parser.add_argument("--landscape-only", action="store_true", help="Test portrait as a rotation gate, not a playable workspace")
args = parser.parse_args()
root, out = args.root.resolve(), args.out.resolve()
out.mkdir(parents=True, exist_ok=True)
spec = importlib.util.spec_from_file_location("helpers", root / "scripts/check-r25-10-3-2-ui-browser.py")
helpers = importlib.util.module_from_spec(spec)
spec.loader.exec_module(helpers)

viewports = [(360, 800), (390, 844), (732, 292), (800, 360), (844, 390),
             (1024, 768), (1366, 768), (1920, 1080)]
routes = ("table", "home", "match", "squad", "market", "finance", "club", "messages")
report = {"mode": "baseline" if args.baseline else "candidate",
          "fixture": {"country": "ROU", "club": "Q", "season": 1, "seed": 42},
          "measurements": [], "interactions": [], "orientation": [], "pageErrors": [],
          "landscapeOnly": args.landscape_only, "touchTargetPolicy": "44px historical minimum; compact exceptions require physical acceptance"}

geometry = """() => {
 const screen=document.querySelector('#r23-panel .r251032-shell>.r2482-screen');
 const header=document.querySelector('#r23-panel .r251032-shell>.r24120-header');
 const rail=document.querySelector('#r23-panel .r251032-career-rail');
 const area=document.querySelector('.mfw129-content')?.getBoundingClientRect();
 const fixtures=[...document.querySelectorAll('[data-mfw129-match]')];
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};
 const tabs=[...document.querySelectorAll('.mfw129-levels, .mfw129-views')];
 const controls=[...document.querySelectorAll('.r251032-career-rail button, .mfw129-levels button, .mfw129-views button, .mfw129-more button, .mfw129-secondary button, [data-mfw129-choose], .mfw129-round button')].filter(e=>e.getClientRects().length);
 const undersized=controls.filter(e=>{const r=e.getBoundingClientRect();return r.width<43.5||r.height<43.5}).map(e=>[e.textContent.trim(),...rect(e)]);
 return {header:rect(header),rail:rect(rail),screen:rect(screen),
  overflow:document.documentElement.scrollWidth-innerWidth, undersized, fixtures:fixtures.length,
  tabOverflow:tabs.map(e=>e.scrollWidth-e.clientWidth),
  complete:area?fixtures.filter(e=>{const r=e.getBoundingClientRect();return r.top>=area.top-.5&&r.bottom<=Math.min(area.bottom,innerHeight)+.5}).length:0};
}"""


def tab(page, name, actual=False):
    button = page.locator(f'.r251032-career-rail [data-r23-tab="{name}"]')
    if actual:
        button.click()
    else:
        button.evaluate("button => button.click()")
    page.locator(f'.r251032-shell > [data-r2482-screen="{name}"]').wait_for()


def competition(page, action, value, actual=False):
    button = page.locator(f'[data-mfw129-action="{action}"][data-mfw129-value="{value}"]:visible').first
    if actual:
        button.click()
    else:
        button.evaluate("button => button.click()")


def slots(page):
    return page.evaluate("keys=>keys.map(key=>localStorage.getItem(key))", helpers.SLOT_KEYS)


def sample(page, width, height, lang, theme, route):
    value = page.evaluate(geometry)
    head, rail, screen = (value[x] for x in ("header", "rail", "screen"))
    issues = []
    if value["overflow"] > 1:
        issues.append("document overflow")
    if min(screen[2:]) < 1:
        issues.append("empty workspace")
    if head[1] + head[3] > screen[1] + 1:
        issues.append("header overlaps workspace")
    if rail[1] < screen[1] + screen[3] - 1 and rail[0] + rail[2] > screen[0] + 1:
        issues.append("navigation overlaps workspace")
    if value["undersized"]:
        issues.append("undersized scoped controls")
    if width == 732 and height == 292 and route == "table" and value["complete"] < 4:
        issues.append("fewer than four complete fixtures")
    if route == "table" and width in {390, 732} and any(x > 1 for x in value["tabOverflow"]):
        issues.append("competition tabs do not fit at the reference viewport")
    report["measurements"].append(dict(width=width, height=height, lang=lang, theme=theme,
                                       route=route, issues=issues, **value))
    if theme == "compact" and ((width, height) in {(732, 292), (390, 844), (1366, 768)}) and route in ("table","squad"):
        page.screenshot(path=str(out / f"{route}-{lang}-{width}x{height}.png"), animations="disabled")


def interaction(page, base):
    tab(page, "table", True)
    competition(page, "view", "matches", True)
    matches = page.locator('[data-mfw129-match]').count()
    assert matches > 0
    competition(page, "round", "2", True)
    assert page.locator(".mfw129-round").get_by_text("2/", exact=False).is_visible()
    page.locator("[data-mfw129-choose]").click()
    chooser = page.locator('dialog[data-r24112-key="competition:choose"][open]')
    chooser.wait_for()
    page.keyboard.press("Escape")
    chooser.wait_for(state="hidden")
    competition(page, "view", "more", True)
    competition(page, "more", "history", True)
    competition(page, "level", "calendar", True)
    competition(page, "view", "timeline", True)
    assert page.locator("[data-mfw133-timeline]").is_visible()
    assert slots(page) == base
    report["interactions"].append("Fixtures, step selector, chooser, history and calendar; save bytes unchanged")
    viewport = {"width": 732, "height": 292} if args.landscape_only else {"width": 390, "height": 844}
    page.set_viewport_size(viewport)
    competition(page, "level", "national", True)
    standings = page.locator(".mfw129-table-wrap")
    assert standings.locator("th").count() == 10
    standings.focus()
    overflow = standings.evaluate("e=>e.scrollWidth>e.clientWidth+1")
    if overflow or not args.landscape_only:
        page.keyboard.press("ArrowRight")
        page.wait_for_function("() => document.activeElement.matches('.mfw129-table-wrap') && document.activeElement.scrollLeft > 0")
    else:
        assert standings.evaluate("e=>document.activeElement===e")
    assert slots(page) == base
    report["interactions"].append(f"All ten standings columns accessible at {viewport['width']}px; keyboard scroll when needed; save bytes unchanged")


try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("MF_CHROMIUM", "/usr/bin/chromium"),
                                     args=["--no-sandbox"])
        report["browser"] = browser.version
        cases = [("en", "compact")] if args.baseline or args.quick else [
            (lang, theme) for lang in ("ro", "en") for theme in helpers.THEMES]
        for lang, theme in cases:
            context = browser.new_context(viewport={"width": 732, "height": 292}, is_mobile=True,
                                          has_touch=True, service_workers="block", reduced_motion="reduce")
            context.route("**/*", lambda route: route.abort())
            page = helpers.boot(context, root, report["pageErrors"],
                                {"mf.global.language.v1": lang, "mf.interface.theme.v1": theme})
            page.evaluate("""keys=>{
                const state=MFR23Career.createCurrent({country:'ROU',manager:'QA Manager',name:'Q',seed:42,color:'#b6f34c'});
                localStorage.setItem(keys[0],MFR23Career.pack(state));
                window.dispatchEvent(new StorageEvent('storage',{key:null}));
            }""", helpers.SLOT_KEYS)
            base = slots(page)
            page.locator('#r23-entry [data-r23-slot="1"]').click()
            for width, height in ([(732, 292)] if args.baseline else viewports):
                if args.landscape_only and height > width:
                    tab(page, "home", True)
                    report["orientation"].append(dict(theme=theme, **rotation_gate(
                        page, (width, height), (732, 292), lang, "home", slots, base, out / f"{lang}-{theme}")))
                    continue
                page.set_viewport_size({"width": width, "height": height})
                for route in (("table",) if args.baseline else routes):
                    tab(page, route)
                    if route == "table":
                        competition(page, "view", "matches")
                    sample(page, width, height, lang, theme, route)
                assert slots(page) == base
            if theme == "compact" and not args.baseline:
                page.set_viewport_size({"width": 732, "height": 292})
                interaction(page, base)
            context.close()
            print(f"{lang}/{theme}: {len(report['measurements'])} samples", flush=True)
        browser.close()
    failures = sum(bool(x["issues"]) for x in report["measurements"])
    failures += sum(x["status"] != "PASS" for x in report["orientation"])
    if args.landscape_only and not args.baseline:
        assert len(report["orientation"]) == len(cases) * 2
        assert len(report["measurements"]) == len(cases) * 6 * len(routes)
    report["status"] = "BASELINE" if args.baseline else ("FAIL" if failures or report["pageErrors"] else "PASS")
except Exception as error:
    report["status"] = "FAIL"
    report["failure"] = str(error)
    raise
finally:
    (out / "matrix.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")

raise SystemExit(1 if report["status"] == "FAIL" else 0)
