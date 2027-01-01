#!/usr/bin/env python3
"""R25.10.3.2 Start/presentation-control browser acceptance.

Run from the repository root with Python Playwright installed:
  MF_CHROMIUM=/absolute/path/to/chromium python scripts/check-r25-10-3-2-start-browser.py

The actual entry-page assets are inlined with local artwork and network requests
blocked. A synthetic browser storage fixture contains two saved careers and one
empty slot. This complements career/modal QA; it does not exercise HTTP/PWA.
Evidence is written to docs/r25-10-3-2-qa (or MF_START_QA_OUT).
"""

import base64
import json
import mimetypes
import os
import re
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
OUT = Path(os.environ.get("MF_START_QA_OUT", str(ROOT / "docs/r25-10-3-2-qa")))
THEMES = ["classic", "modern", "mobile", "elite", "minimal", "retro", "stadium", "compact"]
SIZES = [(732, 292), (844, 390), (1366, 768)]


def inline_css(file):
    def asset(match):
        path = (file.parent / match[1]).resolve()
        if ROOT not in path.parents or not path.is_file():
            return match[0]
        mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
        return 'url("data:' + mime + ';base64,' + base64.b64encode(path.read_bytes()).decode() + '")'

    return re.sub(r'url\(\s*[\'\"]?([^)\'\"]+)[\'\"]?\s*\)', asset, file.read_text())


def entry_fixture():
    html = (ROOT / "index.html").read_text()
    scripts = re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"', html)
    assert "js/r25-start-workspace.js" in scripts, "Start module is not wired"
    assert 'href="./css/r25-start-workspace.css?' in html, "Start stylesheet is not wired"
    html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S)
    html = re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>', '', html, flags=re.I)
    html = re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',
                  lambda match: '<style>' + inline_css(ROOT / match[1]) + '</style>', html)
    html = re.sub(r'<link\b[^>]*>', '', html)
    html += '<script type="application/json" id="mf-engine" src="./js/engine.js"></script>'
    return html, scripts


def career_bytes(page):
    return page.evaluate("""() => Object.fromEntries(
        Array.from({length:localStorage.length}, (_,i) => localStorage.key(i))
        .filter(k => k.startsWith('mf.r23.1.preview.career')).sort()
        .map(k => [k, localStorage.getItem(k)]))""")


def choose(page, select_id, value):
    page.locator('[data-r251032-global-select="' + select_id + '"]').click()
    page.locator('.r251032-global-option[data-r251032-value="' + value + '"]').click()
    page.wait_for_timeout(30)


def geometry(page):
    return page.evaluate("""() => {
        const entry=document.querySelector('#r23-entry');
        const rect=e=>{const r=e.getBoundingClientRect();return {
            x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom,
            text:e.textContent,overflow:e.scrollWidth-e.clientWidth};};
        return {width:innerWidth,height:innerHeight,
            bodyOverflow:document.documentElement.scrollHeight-innerHeight,
            entryBottom:entry.getBoundingClientRect().bottom,
            footerBottom:entry.querySelector('.r24114-entry-footer').getBoundingClientRect().bottom,
            cardOver:[...entry.querySelectorAll('.r23-slot-card')].map(e=>e.scrollHeight-e.clientHeight),
            buttons:[...entry.querySelectorAll('.r249-slot-actions button')].map(rect),
            settings:[...document.querySelectorAll('.r251032-global-trigger')].map(rect)};
    }""")


def assert_layout(result, context):
    width, height = result["width"], result["height"]
    assert result["bodyOverflow"] <= 1, (context, result)
    assert result["entryBottom"] <= height + 1 and result["footerBottom"] <= height + 1, (context, result)
    assert len(result["cardOver"]) == 3 and max(result["cardOver"]) <= 2, (context, result)
    assert len(result["buttons"]) == 6 and all(
        button["h"] >= 43.5 and button["bottom"] <= height + 1
        and button["right"] <= width + 1 and button["overflow"] <= 1
        for button in result["buttons"]), (context, result)
    assert len(result["settings"]) == 3 and all(
        control["w"] > 0 and control["h"] > 0 and control["x"] >= 0
        and control["right"] <= width + 1 and control["bottom"] <= height
        for control in result["settings"]), (context, result)


def assert_picker(page):
    result = page.locator('.r251032-global-picker').evaluate("""e=>{
        const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,
            width:innerWidth,height:innerHeight,open:e.open,
            choices:[...e.querySelectorAll('.r251032-global-option')].map(b=>{
                const r=b.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};})};
    }""")
    assert result["open"] and result["left"] >= 0 and result["top"] >= 0, result
    assert result["right"] <= result["width"] + 1 and result["bottom"] <= result["height"] + 1, result
    assert len(result["choices"]) == 8 and all(
        choice["left"] >= result["left"] and choice["right"] <= result["right"]
        and choice["top"] >= result["top"] and choice["bottom"] <= result["bottom"]
        for choice in result["choices"]), result
    return result


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    html, scripts = entry_fixture()
    with sync_playwright() as playwright:
        launch = {"headless": True, "args": ["--no-sandbox"]}
        if os.environ.get("MF_CHROMIUM"):
            launch["executable_path"] = os.environ["MF_CHROMIUM"]
        browser = playwright.chromium.launch(**launch)
        context = browser.new_context(viewport={"width": 732, "height": 292}, service_workers="block")
        context.route('**/*', lambda route: route.abort())
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.set_content(html)
        page.evaluate("""() => {
            for(const key of ['localStorage','sessionStorage']) {
                const values=new Map();Object.defineProperty(window,key,{value:{
                    getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),
                    removeItem:k=>values.delete(k),clear:()=>values.clear(),
                    key:i=>[...values.keys()][i],get length(){return values.size;}}});
            }
            localStorage.setItem('mf.global.language.v1','ro');
            localStorage.setItem('mf.interface.theme.v1','compact');
        }""")
        for script in scripts:
            if script not in ['js/stability.js', 'js/cloud-save.js', 'js/drive-config.js']:
                page.add_script_tag(content=(ROOT / script).read_text())
        page.evaluate('() => {noSave=true;state=null;resetNavigation172();render();}')
        page.evaluate("""() => {
            const C=MFR23Career, options={country:'ROU',manager:'QA Manager',name:'BKM Football',
                seed:42,color:'#b6f34c',clubBasic:true,managementVersion:1,rosterVersion:1,
                termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true};
            for(const key of ['mf.r23.1.preview.career','mf.r23.1.preview.career.2'])
                localStorage.setItem(key,C.pack(C.create(options)));
            dispatchEvent(new StorageEvent('storage',{key:null}));
        }""")
        page.wait_for_timeout(150)
        before = career_bytes(page)
        rows = []
        for language in ['ro', 'en']:
            choose(page, 'mf-language', language)
            for width, height in SIZES:
                page.set_viewport_size({"width": width, "height": height})
                for theme in THEMES:
                    page.evaluate('theme=>MFInterface.set(theme)', theme)
                    page.wait_for_timeout(30)
                    result = {"lang": language, "theme": theme, **geometry(page)}
                    assert_layout(result, (language, theme, width, height))
                    rows.append(result)
                    if theme == 'compact' and width == 732:
                        page.screenshot(path=str(OUT / ('start-matrix-' + language + '-732.png')))

        functional = []
        for select_id, storage_key, count in [
            ('mf-language', 'mf.global.language.v1', 2),
            ('mf-currency', 'mf.global.currency.v1', 6),
            ('mf-interface-theme', 'mf.interface.theme.v1', 8),
        ]:
            values = page.locator('#' + select_id + ' option').evaluate_all('(options)=>options.map(o=>o.value)')
            assert len(values) == count, (select_id, values)
            for value in values:
                prior_value = page.locator('#' + select_id).input_value()
                prior_preference = page.evaluate('key=>localStorage.getItem(key)', storage_key)
                choose(page, select_id, value)
                assert page.locator('#' + select_id).input_value() == value, (select_id, value)
                expected = prior_preference if prior_value == value else value
                assert page.evaluate('key=>localStorage.getItem(key)', storage_key) == expected, (select_id, value)
                trigger = page.locator('[data-r251032-global-select="' + select_id + '"]')
                assert trigger.get_attribute('aria-expanded') == 'false', (select_id, value)
                assert trigger.evaluate('(e)=>document.activeElement===e'), (select_id, value)
                assert not page.locator('.r251032-global-picker').count(), (select_id, value)
                assert career_bytes(page) == before, (select_id, value, 'career bytes changed')
                functional.append({"select": select_id, "value": value, "preferenceSynchronized": True,
                                   "focusRestored": True, "careerUnchanged": True})
        page.evaluate('()=>{for(let i=0;i<5;i++)MFWStartWorkspace.refresh();}')
        assert page.locator('[data-r251032-global-select]').count() == 3, 'Duplicated controls'

        resize = []
        for language in ['ro', 'en']:
            choose(page, 'mf-language', language)
            for width, height in [(732, 292), (1366, 768), (732, 292)]:
                page.set_viewport_size({"width": width, "height": height})
                page.wait_for_timeout(50)
                result = geometry(page)
                assert_layout(result, ('resize', language, width, height))
                resize.append({"lang": language, "pickerOpen": False, **result})
            trigger = page.locator('[data-r251032-global-select="mf-interface-theme"]')
            trigger.click()
            focused = page.locator(':focus').get_attribute('data-r251032-value')
            for width, height in [(732, 292), (1366, 768), (732, 292)]:
                page.set_viewport_size({"width": width, "height": height})
                page.wait_for_timeout(50)
                result = geometry(page)
                assert_layout(result, ('resize-open', language, width, height))
                picker = assert_picker(page)
                assert page.locator(':focus').get_attribute('data-r251032-value') == focused, 'Resize lost focus'
                resize.append({"lang": language, "pickerOpen": True, **result, "picker": picker})
            if language == 'en':
                page.screenshot(path=str(OUT / 'start-matrix-theme-picker-732.png'))
            page.keyboard.press('Escape')
            assert not page.locator('.r251032-global-picker').count(), 'Escape did not close picker'
            assert trigger.evaluate('(e)=>document.activeElement===e'), 'Escape did not restore focus'
        trigger.click()
        page.keyboard.press('Home')
        page.keyboard.press('Enter')
        assert page.locator('#mf-interface-theme').input_value() == THEMES[0], 'Home/Enter did not select first theme'
        assert career_bytes(page) == before, 'Presentation changes mutated career bytes'
        assert not errors, errors
        output = {"cases": len(rows), "errors": errors, "rows": rows, "functionalChoices": functional,
                  "resize": resize, "idempotentRefresh": True, "escapeFocus": True,
                  "keyboardHomeEnter": True, "careerBytesUnchanged": True,
                  "scope": "Actual entry assets with synthetic storage; network blocked; HTTP/PWA not exercised"}
        (OUT / 'start-matrix-results.json').write_text(json.dumps(output, ensure_ascii=False, indent=2))
        print(json.dumps({"layoutCases": len(rows), "functionalChoices": len(functional),
                          "resizeStates": len(resize), "errors": errors, "evidence": str(OUT)}, ensure_ascii=False))
        browser.close()


if __name__ == '__main__':
    main()
