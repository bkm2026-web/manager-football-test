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
    "release": "R25.10.3.1", "status": "NOT_RUN", "checks": [], "layout": [],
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
        keys=['mf.r23.1.preview.career','mf.r23.1.preview.career.2','mf.r23.1.preview.career.3']
        fixture=page.evaluate('''keys=>{const C=MFR23Career,o={country:'ROU',manager:'QA',name:'BKM QA',seed:42,color:'#b6f34c',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1};const s=C.create(o);let after=s;while(!C.fixture(after)){after=C.command(after,{type:'bye'});after=C.command(after,{type:'next'});}let live=C.command(after,{type:'start'});after=C.command(live,{type:'finish',plan:live.match[C.userSide(live)].plan});after=C.command(after,{type:'next'});localStorage.setItem(keys[0],C.pack(after));localStorage.setItem(keys[1],C.pack(live));window.dispatchEvent(new StorageEvent('storage',{key:null}));return {ready:C.pack(after),live:C.pack(live),round:after.round,rev:after.rev};}''',keys)
        def raw(slot=1):return page.evaluate('k=>localStorage.getItem(k)',keys[slot-1])
        def dismiss():
            for i in range(10):
                if not page.locator('dialog[open]').count():return
                page.keyboard.press('Escape')
            raise AssertionError('dialog stack did not close')
        def visit(section):
            dismiss();page.locator('[data-r24120-menu]').click();page.locator(f'.r24120-drawer [data-r23-tab="{section}"]').click();page.locator(f'[data-r2482-screen="{section}"]').wait_for(state='visible')
        def close_slot():
            dismiss();page.locator('[data-r24120-menu]').click();page.locator('.r24120-drawer [data-r23-act=close]').click()
        def snap(name):page.screenshot(path=str(output.parent/(name+'.png')))
        def row(kind,lang,theme,viewport,values):
            report['layout'].append({'kind':kind,'language':lang,'theme':theme,'viewport':viewport,**values});persist()
        def activation_count(slot):return page.evaluate('k=>MFR23Career.advancedIntegration(MFR23Slots.decode(localStorage.getItem(k))).filter(x=>x.active).length',keys[slot-1])
        # Management must stay read-only, before the one-time on-entry upgrade.
        page.locator('#r23-entry [data-r23-manage-slot="1"]').click();assert raw()==fixture['ready'];assert page.locator('[data-r2510-integration] [data-r23-act=advanced-enable]').count()==0;page.locator('#r23-panel .r23-top [data-r23-act=close]').click()
        page.locator('#r23-entry [data-r23-slot="1"]').click();assert activation_count(1)==8;assert raw(2)==fixture['live'];assert page.evaluate('''([k,raw])=>{const C=MFR23Career,b=C.unpack(raw),a=MFR23Slots.decode(localStorage.getItem(k));return a.rev===b.rev+1&&a.rng===b.rng&&JSON.stringify(a.finance)===JSON.stringify(b.finance)&&JSON.stringify(a.results)===JSON.stringify(b.results)}''',[keys[0],fixture['ready']]);passed('existing mid-season career upgraded automatically once; world waits for next season; other slot untouched')
        upgraded=raw();close_slot();page.locator('#r23-entry [data-r23-slot="1"]').click();assert raw()==upgraded;passed('reopen idempotent')
        # Verify the reported summary-card bugs at multiple sizes, and the market picker.
        for language in (('ro','en') if args.language=='both' else (args.language,)):
            close_slot();page.locator('#mf-language').select_option(language);page.locator('#r23-entry [data-r23-slot="1"]').click()
            for w,h in [(732,292),(844,390),(1366,768)]:
                page.set_viewport_size({'width':w,'height':h})
                for theme in ['classic','modern','mobile','elite','minimal','retro','stadium','compact']:
                    page.evaluate('t=>MFInterface.set(t)',theme);visit('home')
                    for kind,selector in [('standings','.r2482-standing'),('squad','.r2482-squad')]:
                        page.locator(selector+' > .r24112-open').click();flow=page.locator(selector+' > dialog[open] > .r251031-flow');flow.wait_for(state='visible')
                        v=flow.evaluate('''e=>{const box=e.getBoundingClientRect(),children=[...e.children].filter(c=>getComputedStyle(c).display!=='none'&&c.getBoundingClientRect().height>0);const rects=children.map(c=>c.getBoundingClientRect());const minGap=Math.min(...rects.slice(1).map((r,i)=>r.top-rects[i].bottom));const table=e.querySelector('.r23-table'),tr=table?.getBoundingClientRect(),wrap=table?.parentElement.getBoundingClientRect();const tableGap=tr&&wrap?wrap.bottom-tr.bottom:null;const start=e.scrollTop;e.scrollTop=e.scrollHeight;const end=e.scrollTop,last=children.at(-1).getBoundingClientRect();return {width:innerWidth,height:innerHeight,left:box.left,right:box.right,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight,minGap,tableGap,scrollTop:end,start,lastBottom:last.bottom,visibleBottom:box.bottom,lastReachable:last.bottom<=box.bottom+2&&last.bottom>=box.top,overflowX:e.scrollWidth-e.clientWidth};}''')
                        assert v['minGap']>=-1 and v['lastReachable'] and v['overflowX']<=2 and v['clientHeight']>0 and (v['tableGap'] is None or v['tableGap']>=-1), (kind,language,theme,w,h,v)
                        row(kind,language,theme,[w,h],v)
                        if theme=='compact':snap(f'{kind}-{language}-{w}-end');flow.evaluate('e=>e.scrollTop=0');snap(f'{kind}-{language}-{w}')
                        page.keyboard.press('Escape')
                    visit('market');trigger=page.locator('.r251031-market-trigger');
                    if h<=500:
                        assert trigger.is_visible(),(language,theme,w,h)
                        trigger.click();d=page.locator('dialog.r251031-picker[open]');assert d.is_visible();opts=d.locator('.r251031-option');assert opts.count()>=8
                        v=d.evaluate('''e=>{const r=e.getBoundingClientRect(),g=e.querySelector('.r251031-picker-grid'),a=[...g.querySelectorAll('button')],rects=a.map(b=>b.getBoundingClientRect());return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:innerWidth,height:innerHeight,columns:getComputedStyle(g).gridTemplateColumns,optionMinHeight:Math.min(...rects.map(r=>r.height)),scrollHeight:g.scrollHeight,clientHeight:g.clientHeight,overflowX:g.scrollWidth-g.clientWidth,pressed:a.filter(b=>b.getAttribute('aria-pressed')==='true').length};}''')
                        assert v['left']>=-1 and v['right']<=v['width']+1 and v['top']>=-1 and v['bottom']<=v['height']+1 and v['optionMinHeight']>=43 and v['overflowX']<=2 and v['pressed']==1,v;row('market-picker',language,theme,[w,h],v)
                        if theme=='compact':snap(f'market-picker-{language}-{w}')
                        text=page.locator('select.r24114-market-select option[value="loans"]').inner_text();target=opts.filter(has_text=re.compile('^'+re.escape(text)+'$'))
                        target.click();assert page.locator('select.r24114-market-select option:checked').inner_text()==page.locator('.r251031-market-trigger span').first.inner_text();assert not d.count()
                    else:
                        assert page.locator('.r24104-market-tabs').is_visible();assert not trigger.is_visible()
                    assert raw()==upgraded
                passed(f'{language} {w}x{h}: eight themes; both home dialogs, market navigation; no writes')
        # General picker used for squad filtering and accessible dismissal; no save write.
        page.set_viewport_size({'width':732,'height':292});visit('squad');select=page.locator('[data-r24104-squad-filter]').first
        if not select.count():select=page.locator('.r24104-filters select').first
        select.locator('xpath=following-sibling::button[1]').click();d=page.locator('dialog.r251031-picker[open]');d.locator('.r251031-option').nth(1).click();assert raw()==upgraded;passed('general squad filter uses themed selector and preserves save')
        visit('match');assert not page.locator('[data-r23-act=match-engine-enable]').count();controls=page.locator('.r24114-match-controls');v=controls.evaluate('''e=>{const r=e.getBoundingClientRect();const start=e.firstElementChild.getBoundingClientRect();e.scrollTop=e.scrollHeight;const last=e.lastElementChild.getBoundingClientRect();return {top:r.top,bottom:r.bottom,firstTop:start.top,lastBottom:last.bottom,scrollTop:e.scrollTop,clientHeight:e.clientHeight,scrollHeight:e.scrollHeight};}''');assert v['firstTop']>=v['top']-1 and v['lastBottom']<=v['bottom']+2,v;row('match-controls','en','compact',[732,292],v);controls.evaluate('e=>e.scrollTop=0');snap('match-controls');passed('pre-match controls scroll and no activation button')
        close_slot();page.locator('#r23-entry [data-r23-slot="2"]').click();assert raw(2)==fixture['live'];assert not page.locator('[data-r23-act=match-engine-enable]').count();passed('actual opening of live legacy career preserves exact save bytes')
        close_slot();page.locator('#r23-entry [data-r23-slot="3"]').click();page.locator('#r23-found input[name=manager]').fill('QA Manager');page.locator('#r23-found input[name=name]').fill('FC Default QA');country=page.locator('#r23-found select[name=country]');country.locator('xpath=following-sibling::button[1]').click();d=page.locator('dialog.r251031-picker[open]');d.locator('input[type=search]').fill('Andorra');d.locator('.r251031-option').first.click();assert country.input_value()=='AND';page.locator('#r23-found button[type=submit]').click();assert activation_count(3)==9;assert page.evaluate('k=>MFR23Slots.decode(localStorage.getItem(k)).rev===0',keys[2]);passed('actual founding form: searchable country selector and all nine modules active at revision zero')
        assert raw(2)==fixture['live'];assert raw()==upgraded;assert not report['pageErrors'],report['pageErrors'];report['status']='PASS';persist();context.close();browser.close()
except Exception as e:
    report['status']='FAIL';report['error']=str(e);persist();print('FAIL',str(e),file=sys.stderr);sys.exit(1)
