"""R25.4 actual tactical activation, selection and interventions browser test. Local injected resources and synthetic saves, no network or publication."""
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
    "release": "R25.4", "status": "NOT_RUN", "checks": [], "layout": [],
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

        def plan_open():
            dismiss_cards()
            page.locator('.r24114-match-more > .r24112-open').click()
            page.locator('section.r24112-launcher:has(> dialog > .r24112-dialog-content > [data-r254-tactics]) > .r24112-open').click()
            dialog=page.locator('dialog[open]:has(> .r24112-dialog-content > [data-r254-tactics])')
            assert dialog.is_visible()
            return dialog

        def pitch_open():
            dismiss_cards()
            page.locator('[data-r23-act=prepare-shape]').click()
            dialog=page.locator('#r24-formation > dialog[open]')
            assert dialog.is_visible()
            return dialog

        open_slot(1)
        visit('match')
        before=raw()
        plan=plan_open()
        assert raw()==before
        plan.locator('[data-r23-act=advanced-tactics]').click()
        assert plan.locator('[data-r23-plan=mentality]').input_value()=='balanced'
        assert raw()!=before
        for key,value in [('mentality','attacking'),('width','wide'),('tempo','slow')]:
            plan.locator('[data-r23-plan='+key+']').select_option(value)
            assert plan.locator('[data-r23-plan='+key+']').input_value()==value
        saved=page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key));return {plan:s.tactics,format:JSON.parse(MFR23Career.pack(s)).format}}',keys[0])
        assert saved['format']=='mf-r25.4' and saved['plan']['tempo']=='slow' and saved['plan']['width']=='wide' and saved['plan']['mentality']=='attacking',saved
        after_plan=raw()
        plan.locator('[data-r23-plan=tempo]').scroll_into_view_if_needed()
        shot('plan-732')
        passed('Explicit activation, 3 independent instructions persisted, no read-only write')
        pitch=pitch_open()
        info=page.evaluate('key=>{const s=MFR23Slots.decode(localStorage.getItem(key)),p=MFR23Career.user(s).players.find(p=>p.role==="DEF"&&!s.lineup.includes(p.id));return {id:p.id,name:p.name,slot:MFR23Match.shapeRoles(MFR23Match.shapeOf(s.tactics)).indexOf("MID"),ovr:MFR23Match.positionQuality(p,"MID")}}',keys[0])
        pitch.locator('[data-r24120-xi="'+str(info['slot'])+'"]').click()
        candidate=pitch.locator('.r24130-candidate').filter(has_text=info['name'])
        assert candidate.count()==1 and 'secundar' in candidate.inner_text() and str(info['ovr']) in candidate.inner_text()
        candidate.click()
        field=pitch.locator('[data-r24120-xi="'+str(info['slot'])+'"]')
        assert field.get_attribute('data-r254-position')=='MID' and field.get_attribute('data-r254-secondary') is not None
        assert raw()!=after_plan
        assert page.evaluate('([key,id,slot])=>{const s=MFR23Slots.decode(localStorage.getItem(key));return s.lineup[slot]===id&&MFR23Career.user(s).players.find(p=>p.id===id).role==="DEF"}',[keys[0],info['id'],info['slot']])
        assert pitch.locator('[data-r24120-xi]').count()==11
        after=raw()
        shot('pitch-732')
        passed('Real pitch candidate click: defender assigned to midfield with adjusted OVR and identity preserved')

        def measure(d,kind,width,height):
            value=d.evaluate('''(e,kind)=>{const r=e.getBoundingClientRect(),c=e.querySelector('.r24112-dialog-content'),p=e.querySelector(kind==='plan'?'[data-r254-tactics]':'.r24120-pitch'),b=p.getBoundingClientRect(),els=[...p.querySelectorAll(kind==='plan'?'select':'[data-r24120-xi]')];return {width:innerWidth,height:innerHeight,left:r.left,right:r.right,top:r.top,bottom:r.bottom,contentWidth:c.clientWidth,scrollWidth:c.scrollWidth,panelLeft:b.left,panelRight:b.right,controls:els.length,minControlWidth:Math.min(...els.map(x=>x.getBoundingClientRect().width))}}''',kind)
            assert value['left']>=-1 and value['top']>=-1 and value['right']<=width+1 and value['bottom']<=height+1,value
            assert value['scrollWidth']<=value['contentWidth']+2 and value['panelLeft']>=-1 and value['panelRight']<=width+1 and value['minControlWidth']>0,value
            assert value['controls']==(3 if kind=='plan' else 11),value
            return {'kind':kind,**value}
        def check_pair(width,height,language,theme=None):
            page.set_viewport_size({'width':width,'height':height})
            visit('match')
            p=plan_open()
            assert p.locator('[data-r23-plan=tempo]').input_value()=='slow' and p.locator('[data-r23-plan=mentality]').input_value()=='attacking' and raw()==after
            p.locator('[data-r23-plan=tempo]').scroll_into_view_if_needed()
            report['layout'].append({'theme':theme,'language':language,**measure(p,'plan',width,height)})
            if not theme:shot('plan-'+str(width))
            d=pitch_open()
            assert d.locator('[data-r254-secondary]').count()==1 and d.locator('[data-r254-position=MID]').count()==3 and raw()==after
            report['layout'].append({'theme':theme,'language':language,**measure(d,'pitch',width,height)})
            if not theme:shot('pitch-'+str(width))
            dismiss_cards()
        for width,height in [(732,292),(844,390),(1366,768)]:check_pair(width,height,'ro')
        passed('Plan and pitch fit three landscape/desktop dimensions; no read-only writes')
        themes=['classic','modern','mobile','elite','minimal','retro','stadium','compact']
        for language in ('ro','en'):
            close_slot()
            page.locator('#mf-language').select_option(language)
            open_slot(1)
            for width,height in [(732,292),(1366,768)]:
                for theme in themes:
                    page.evaluate('theme=>MFInterface.set(theme)',theme)
                    check_pair(width,height,language,theme)
            passed(f'{language}: both panels in eight themes at 732x292 and 1366x768, persistence unchanged')
        page.set_viewport_size({'width':844,'height':390})
        visit('match')
        page.locator('[data-r23-act=kickoff]').click()
        live_before=raw()
        page.locator('[data-r23-act=coach-panel]').click()
        live=page.locator('#r23-decisions > dialog[open]')
        assert live.is_visible() and live.locator('[data-r23-plan=tempo]').input_value()=='slow'
        live.locator('[data-r23-plan=tempo]').select_option('quick')
        assert raw()==live_before and 'Tactical edits: 1' in page.locator('[data-r24102-draft]').inner_text()
        live.locator('[data-r23-act=coach-step]').click()
        assert raw()!=live_before
        result=page.evaluate('''key=>{const s=MFR23Slots.decode(localStorage.getItem(key)),k=MFR23Career.userSide(s),m=s.match;return {minute:MFR23Match.minute(m),plan:m[k].plan.tempo,prepared:s.tactics.tempo,events:m.events.filter(e=>e.type==='tactic'&&e.key==='tempo'&&e.side===k)}}''',keys[0])
        assert result=={'minute':30,'plan':'quick','prepared':'slow','events':[{'type':'tactic','minute':15,'side':'home','key':'tempo','from':'slow','to':'quick'}]},result
        live_after=raw()
        close_slot()
        open_slot(1)
        assert raw()==live_after
        assert page.locator('.r24102-minute').inner_text()=='30′'
        shot('live-844')
        passed('Live tempo draft applied only at advance, journal at 15 minutes, restored at 30 minutes')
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
