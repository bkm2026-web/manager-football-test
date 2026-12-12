"""AEII-01 real runtime injection: Landscape Only, route audit and navigation.

Not native HTTP/PWA/IndexedDB or physical-device acceptance. No sporting commands.
"""
import argparse
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("root",type=Path)
ap.add_argument("out",type=Path)
ap.add_argument("--quick",action="store_true")
ap.add_argument("--chromium",default=os.environ.get("MF_CHROMIUM"))
a=ap.parse_args()
root=a.root.resolve()
out=a.out.resolve()
out.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location("helpers",root/"scripts/check-r25-10-3-2-ui-browser.py")
helpers=importlib.util.module_from_spec(spec)
spec.loader.exec_module(helpers)
report={"status":"RUNNING","scope":"Real repository runtime injected in Chromium; synthetic saves and blocked network, not native PWA",
        "measurements":[],"orientation":[],"errors":[],"pageErrors":[],"manualReview":[]}
routes=("home","match","squad","market","finance","table","club","messages")
sizes=[(732,292),(844,390)] if a.quick else [(667,280),(732,292),(844,390),(1366,768)]
cases=[("ro","compact"),("en","compact")] if a.quick else [(l,t) for l in ("ro","en") for t in helpers.THEMES]

def persist():
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")

def slots(p):
    return p.evaluate("keys=>keys.map(key=>localStorage.getItem(key))",helpers.SLOT_KEYS)

def navigate(p,route):
    p.locator('.r251032-career-rail [data-r23-tab="'+route+'"]').click()
    p.locator('.r251032-shell > [data-r2482-screen="'+route+'"]').wait_for(state="visible")

geometry="""() => {
 const screen=document.querySelector('#r23-panel .r251032-shell>.r2482-screen');
 const header=document.querySelector('#r23-panel .r251032-shell>.r24120-header');
 const rail=document.querySelector('#r23-panel .r251032-career-rail');
 const rect=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]};
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]');
 const short=matchMedia('(orientation: landscape) and (max-height:450px)').matches;
 const policy=[
  ['.r251032-career-rail button',44,'primary navigation'],
  ['.r251032-section-rail :is(button.r251032-rail-item,button.r251032-rail-toggle,button.mfw128-shortcut)',short?32:44,'secondary navigation'],
  ['.r24114-player-table .r24114-list-row>button.r24114-player-line',short?30:36,'player row'],
  ['.mfw109-transport>button',matchMedia('(max-height:430px)').matches?28:44,'playback'],
  ['.r24114-list-toolbar>button,.r24114-league-toolbar>button',short?28:34,'list toolbar']
 ];
 const targets=policy.flatMap(([selector,min,kind])=>[...document.querySelectorAll(selector)].filter(visible).map(e=>{
  const r=e.getBoundingClientRect();return {kind,label:e.getAttribute('aria-label')||e.title||e.textContent.trim(),width:r.width,height:r.height,minimumHeight:min};
 }));
 const pageList=[...screen.querySelectorAll('[data-r251032-page]')].filter(visible).map(e=>{
  const copy=e.cloneNode(true);
  copy.querySelectorAll('h1,h2,h3,h4,svg[aria-hidden=true],[hidden],script,style,.r251032-section-rail').forEach(x=>x.remove());
  const actions=[...e.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled):not([type=hidden]),select:not(:disabled),textarea:not(:disabled)')].filter(visible).length;
  return {id:e.dataset.r251032Page,host:e.closest('[data-r251032-pages]')?.dataset.r251032Pages||null,text:copy.textContent.trim().slice(0,200),actions,media:copy.querySelectorAll('img[alt]:not([alt=""]),svg[aria-label],canvas').length};
 });
 return {screen:rect(screen),header:rect(header),rail:rect(rail),overflow:document.documentElement.scrollWidth-innerWidth,targets,pages:pageList};
}"""

def measure(p,route,lang,theme,w,h):
    v=p.evaluate(geometry)
    issues=[]
    screen,header,rail=[v[x] for x in ("screen","header","rail")]
    if min(screen[2:])<1 or v["overflow"]>1:
        issues.append("empty workspace or document overflow")
    if header[1]+header[3]>screen[1]+1:
        issues.append("header overlap")
    if rail[1]<screen[1]+screen[3]-1 and rail[0]+rail[2]>screen[0]+1:
        issues.append("navigation overlap")
    for t in v["targets"]:
        if t["height"]<t["minimumHeight"]-.5 or t["width"]<24:
            issues.append("target geometry: "+t["kind"]+" / "+t["label"])
    for q in v["pages"]:
        if not(q["text"] or q["actions"] or q["media"]):
            report["manualReview"].append(dict(route=route,lang=lang,theme=theme,width=w,height=h,reason="suspect empty semantic page",**q))
    report["measurements"].append(dict(route=route,lang=lang,theme=theme,width=w,height=h,issues=issues,**v))

def orientation(p,base,lang,theme):
    navigate(p,"squad")
    for w,h in [(360,800),(390,844)]:
        p.set_viewport_size({"width":w,"height":h})
        p.locator("#mf-landscape-gate[open]").wait_for(state="visible")
        assert p.evaluate("()=>document.documentElement.dataset.mfOrientation==='blocked'&&getComputedStyle(document.querySelector('#r23-panel')).visibility==='hidden'")
        p.keyboard.press("Escape")
        assert p.locator("#mf-landscape-gate[open]").is_visible()
        assert slots(p)==base
        report["orientation"].append(dict(lang=lang,theme=theme,width=w,height=h,blocked=True))
    p.set_viewport_size({"width":732,"height":292})
    p.locator("#mf-landscape-gate").wait_for(state="hidden")
    p.locator('.r251032-shell > [data-r2482-screen="squad"]').wait_for(state="visible")
    assert p.evaluate("()=>!document.documentElement.hasAttribute('data-mf-orientation')")
    assert slots(p)==base
    report["orientation"].append(dict(lang=lang,theme=theme,returned=True,saveUnchanged=True))

try:
    with sync_playwright() as pw:
        kw={"args":["--no-sandbox"]}
        if a.chromium: kw["executable_path"]=a.chromium
        browser=pw.chromium.launch(**kw)
        report["browser"]=browser.version
        for lang,theme in cases:
            ctx=browser.new_context(viewport={"width":732,"height":292},is_mobile=True,has_touch=True,service_workers="block",reduced_motion="reduce")
            ctx.route("**/*",lambda route:route.abort())
            try:
                p=helpers.boot(ctx,root,report["pageErrors"],{"mf.global.language.v1":lang,"mf.interface.theme.v1":theme})
                p.evaluate("""keys=>{const s=MFR23Career.createCurrent({country:'ROU',manager:'QA',name:'MFW AEII QA',seed:42,color:'#b6f34c'});localStorage.setItem(keys[0],MFR23Career.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",helpers.SLOT_KEYS)
                base=slots(p)
                p.locator('#r23-entry [data-r23-slot="1"]').click()
                for w,h in sizes:
                    p.set_viewport_size({"width":w,"height":h})
                    for route in routes:
                        try:
                            navigate(p,route)
                            measure(p,route,lang,theme,w,h)
                            assert slots(p)==base,"Navigation changed save"
                        except Exception as e:
                            report["errors"].append(dict(lang=lang,theme=theme,width=w,height=h,route=route,error=str(e)))
                        persist()
                orientation(p,base,lang,theme)
            except Exception as e:
                report["errors"].append(dict(lang=lang,theme=theme,error=str(e)))
            finally:
                ctx.close()
                persist()
        browser.close()
    expected=len(cases)*len(sizes)*len(routes)
    report["expectedMeasurements"]=expected
    report["status"]="FAIL" if len(report["measurements"])!=expected or report["errors"] or report["pageErrors"] or report["manualReview"] or any(x["issues"] for x in report["measurements"]) else "PASS"
except Exception as e:
    report["status"]="BLOCKED" if "ERR_BLOCKED_BY_ADMINISTRATOR" in str(e) else "FAIL"
    report["failure"]=str(e)
finally:
    persist()
raise SystemExit({"PASS":0,"BLOCKED":2}.get(report["status"],1))
