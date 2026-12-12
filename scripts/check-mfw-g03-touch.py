"""G03: actual Playwright touch input and explicit text enlargement stress.
Candidate stays immutable; no physical Android, contrast or touch exception approval.
Uses synthetic current-career fixture and read-only route/tab handlers.
"""
import argparse
import importlib.util
import json
import os
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('root',type=Path)
ap.add_argument('out',type=Path)
ap.add_argument('--focused',action='store_true',help='Compact theme, Club and Market only; diagnostic, not full G03')
a=ap.parse_args()
root,out=a.root.resolve(),a.out.resolve()
out.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
report={'status':'RUNNING','physicalGate':'OPEN','contrastGate':'OPEN_MANUAL','scope':'Emulated touch and targeted 150% text-only stress; not OS text scaling; original 44px rule retained','cases':[],'errors':[],'pageErrors':[]}
routes={
 'club':(':scope > .r251032-section-rail > .r251032-page-nav','data-r251032-page-button'),
 'finance':('[data-r251032-pages="finance:main"] > .r251032-section-rail .r251032-page-nav','data-r251032-page-button'),
 'market':('.r251032-market-rail > .r251032-market-nav','data-r24-view')
}
def persist():
 (out/'touch-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def slots(p):
 return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def scale(group):
 # Explicit QA-only stress: enlarge the computed text sizes inside this menu.
 # Applies to labels/glyph captions, not the physical browser or Android setting.
 group.evaluate("""g=>{
  const list=[...g.querySelectorAll('button,button span,button small')];
  const sizes=list.map(e=>({e,size:parseFloat(getComputedStyle(e).fontSize)}));
  for(const {e,size} of sizes)if(Number.isFinite(size)&&!e.dataset.qaTextScale){
   e.dataset.qaTextScale='150';e.style.setProperty('font-size',size*1.5+'px','important');
  }
 }""")
def describe_target(button):
 return button.evaluate("""e=>{
  const describe=n=>n?{tag:n.tagName,id:n.id,classes:typeof n.className==='string'?n.className:null,label:n.getAttribute('aria-label')||n.textContent.trim().slice(0,100),rect:n.getBoundingClientRect().toJSON()}:null;
  const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  const rail=e.closest('.r251032-section-rail');
  return {target:describe(e),owner:describe(e.closest('.r251032-page-nav,.r251032-market-nav')),dialog:describe(e.closest('dialog')),hiddenBy:describe(e.closest('[hidden]')),center:{x,y},hitStack:document.elementsFromPoint(x,y).slice(0,6).map(describe),rail:rail?{...describe(rail),scrollTop:rail.scrollTop,clientHeight:rail.clientHeight,scrollHeight:rail.scrollHeight}:null};
 }""")
def measure(button):
 return button.evaluate("""e=>{
  const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  return !!hit&&(hit===e||e.contains(hit));
 }""")
def real_swipe_to_reveal(ctx,p,button):
 # Genuine emulated touch drag on the existing scrollable rail, not a forced
 # click or script change of scrollTop. Keep sticky shortcut and save policy.
 cdp=ctx.new_cdp_session(p)
 trace=[]
 try:
  for attempt in range(3):
   before=describe_target(button)
   rail=before['rail']
   if not rail:break
   rect=rail['rect']
   x=round(rect['left']+rect['width']/2)
   y0=round(rect['top']+rect['height']*0.42)
   y1=round(rect['top']+rect['height']*0.83)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y0}]})
   for j in range(1,9):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':round(y0+(y1-y0)*j/8)}]})
    time.sleep(0.035)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   p.wait_for_timeout(250)
   after=describe_target(button)
   trace.append({'attempt':attempt+1,'before':before,'after':after,'centerHits':measure(button)})
   if trace[-1]['centerHits']:break
  return trace
 finally:cdp.detach()

def probe(button,group):
 button.scroll_into_view_if_needed(timeout=7000)
 return button.evaluate("""e=>{
  const r=e.getBoundingClientRect(),c=getComputedStyle(e),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  const scope=e.closest('[data-mfw-density-menu]')||e.parentElement;
  const neighbors=[...scope.querySelectorAll('button')].filter(n=>n!==e&&n.getClientRects().length);
  const distance=n=>{const b=n.getBoundingClientRect();return Math.hypot(Math.max(0,r.left-b.right,b.left-r.right),Math.max(0,r.top-b.bottom,b.top-r.bottom))};
  const label=e.getAttribute('aria-label')||e.title||e.textContent.trim();
  return {label,width:r.width,height:r.height,centerHits:!!hit&&(hit===e||e.contains(hit)),
   nearestGap:neighbors.length?Math.min(...neighbors.map(distance)):null,fontSize:c.fontSize,
   color:c.color,background:c.backgroundColor,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth,
   scrollHeight:e.scrollHeight,clientHeight:e.clientHeight,
   clipping:[...e.querySelectorAll('span,small')].filter(n=>n.getClientRects().length&&n.textContent.trim()&&(n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1)).map(n=>n.textContent.trim()),
   pressed:e.getAttribute('aria-pressed'),selected:e.getAttribute('aria-selected')};
 }""")
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=browser.version
  for lang in ('ro','en'):
   for theme in (['compact'] if a.focused else h.THEMES):
    for width,height in ((732,292),(800,360)):
     ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
     ctx.route('**/*',lambda route:route.abort())
     try:
      p=h.boot(ctx,root,report['pageErrors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
      p.evaluate("""key=>{
       const c=MFR23Career.createCurrent({country:'ROU',manager:'QA',name:'Q',seed:42,color:'#b6f34c'});
       localStorage.setItem(key,MFR23Career.pack(c));window.dispatchEvent(new StorageEvent('storage',{key:null}));
      }""",h.SLOT_KEYS[0])
      before=slots(p)
      p.locator('#r23-entry [data-r23-slot="1"]').tap()
      for route,(selector,attr) in routes.items():
       if a.focused and route=='finance':continue
       for text_scale in (100,150):
        row={'lang':lang,'theme':theme,'viewport':[width,height],'route':route,'textScale':text_scale,'targets':[],'status':'RUNNING'}
        report['cases'].append(row)
        try:
         p.locator(f'.r251032-career-rail [data-r23-tab="{route}"]').tap()
         screen=p.locator(f'.r251032-shell > [data-r2482-screen="{route}"]')
         group=screen.locator(selector).first
         group.wait_for()
         # The root menu may contain a launcher wrapper whose closed dialog
         # owns other tabs. Inventory these, but test root-owned tabs separately.
         candidates=group.locator(f'button[{attr}]:not(:disabled)').evaluate_all("""(es,attr)=>es.map(e=>({id:e.getAttribute(attr),label:e.getAttribute('aria-label')||e.textContent.trim(),direct:e.parentElement.matches('.r251032-page-nav,.r251032-market-nav')&&e.parentElement===e.closest('.r251032-section-rail')?.querySelector(':scope > .r251032-page-nav,:scope > .r251032-market-nav'),dialog:e.closest('dialog')?.getAttribute('data-r24112-key')||null,visible:!!e.getClientRects().length}))""",attr)
         row['descendantInventory']=candidates
         ids=group.locator(f':scope > button[{attr}]:not(:disabled)').evaluate_all(f"es=>es.map(e=>e.getAttribute('{attr}'))")
         row['rootTargets']=ids
         row['nestedTargets']=group.locator(f'button[{attr}]:not(:disabled)').count()-len(ids)
         assert ids and len(ids)==len(set(ids)),ids
         persist()
         for target in ids:
          # Resolve afresh after each tap, because Market can redraw its workspace.
          screen=p.locator(f'.r251032-shell > [data-r2482-screen="{route}"]')
          group=screen.locator(selector).first
          if text_scale==150:scale(group)
          button=group.locator(f':scope > button[{attr}="{target}"]')
          row['attemptedTarget']=target
          row['beforeScroll']=describe_target(button)
          persist()
          m=probe(button,group)
          m['id']=target;m['under44']=min(m['width'],m['height'])<43.9
          m['hitDiagnostic']=describe_target(button)
          row['targets'].append(m)
          persist()
          assert m['label'],'Missing accessible label'
          if not m['centerHits']:
           row['initialObstruction']=True
           p.screenshot(path=str(out/f'OBSTRUCTED-{lang}-{theme}-{route}-{width}x{height}-text{text_scale}.png'))
           m['touchRevealTrace']=real_swipe_to_reveal(ctx,p,button)
           m['centerHitsAfterSwipe']=measure(button)
           persist()
           assert m['centerHitsAfterSwipe'],'Target center remains obstructed after ordinary touch scroll'
           # The recovered tap is real; initial obstruction remains a separate
           # failure signal and never converts the historical size gate to PASS.
           d=describe_target(button)
           p.touchscreen.tap(d['center']['x'],d['center']['y'])
          else:button.tap()
          current=p.locator(f'.r251032-shell > [data-r2482-screen="{route}"]').locator(selector).first.locator(f':scope > button[{attr}="{target}"]')
          current.locator('xpath=.').wait_for()
          assert current.get_attribute('data-mfw-dp-selected')=='true' or current.get_attribute('aria-selected')=='true' or current.get_attribute('aria-pressed')=='true','Tap did not select target'
          assert slots(p)==before,'Touch navigation changed saved bytes'
          m['tap']='PASS'
          m['documentOverflow']=p.evaluate('document.documentElement.scrollWidth-innerWidth')
         if theme=='compact':
          p.screenshot(path=str(out/f'{lang}-{route}-{width}x{height}-text{text_scale}.png'))
         row['status']='PASS_INPUT' if all(m.get('tap')=='PASS' for m in row['targets']) and not row.get('initialObstruction') else 'FAIL'
         if row.get('initialObstruction'):
          row['error']='Initial center obstruction recorded; inspect touch recovery evidence'
          report['errors'].append({k:row[k] for k in ('lang','theme','viewport','route','textScale','error')})
        except Exception as e:
         row['status']='FAIL';row['error']=str(e);report['errors'].append({k:row[k] for k in ('lang','theme','viewport','route','textScale','error')})
         try:p.screenshot(path=str(out/f'FAIL-{lang}-{theme}-{route}-{width}x{height}-text{text_scale}.png'))
         except Exception as screenshot_error:row['screenshotError']=str(screenshot_error)
        finally:persist()
     except Exception as e:report['errors'].append({'lang':lang,'theme':theme,'viewport':[width,height],'error':str(e)})
     finally:ctx.close()
    print(f'{lang}/{theme}: {len(report["cases"])} touch/text cases',flush=True)
  browser.close()
 targets=[m for c in report['cases'] for m in c['targets']]
 report['summary']={'cases':len(report['cases']),'targets':len(targets),'passedTaps':sum(m.get('tap')=='PASS' for m in targets),'under44':sum(m['under44'] for m in targets),'textClipSignals':sum(bool(m['clipping']) for m in targets),'documentOverflowSignals':sum(m.get('documentOverflow',0)>1 for m in targets)}
 assert len(report['cases'])==(2*1*2*2*2 if a.focused else 2*len(h.THEMES)*2*len(routes)*2)
 report['scopeNote']='Focused root tabs only; nested targets inventoried, not exercised; previous full G03 FAIL remains open' if a.focused else 'Root tabs only; nested targets inventoried separately; no size waiver'
 report['summary']['initialObstructions']=sum(c.get('initialObstruction',False) for c in report['cases'])
 report['summary']['recoveredTaps']=sum(m.get('centerHitsAfterSwipe',False) and m.get('tap')=='PASS' for m in targets)
 report['inputGate']='PASS' if not report['errors'] and not report['pageErrors'] else 'FAIL'
 report['status']='PASS' if report['inputGate']=='PASS' and not report['summary']['under44'] and not report['summary']['textClipSignals'] and not report['summary']['documentOverflowSignals'] else 'FAIL'
 print(json.dumps({'status':report['status'],'inputGate':report['inputGate'],'physicalGate':report['physicalGate'],'summary':report['summary'],'errors':report['errors'][:12]},ensure_ascii=False),flush=True)
finally:persist()
raise SystemExit(0 if report['status']=='PASS' else 1)
