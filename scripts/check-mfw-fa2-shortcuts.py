"""G03: actual Sections shortcuts and nested Campus tabs; not physical acceptance."""
import argparse
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('root',type=Path)
ap.add_argument('out',type=Path)
a=ap.parse_args()
root,out=a.root.resolve(),a.out.resolve()
out.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)
report={'status':'RUNNING','scope':'Real touch and keyboard Enter; synthetic UI fixture; no size waiver','physicalGate':'OPEN','contrastGate':'OPEN','cases':[],'errors':[],'pageErrors':[]}
routes={
 'club':(':scope > .r251032-section-rail','data-r251032-page-button'),
 'finance':('[data-r251032-pages="finance:main"] > .r251032-section-rail','data-r251032-page-button'),
 'market':(':scope > .r251032-market-rail','data-r24-view')
}
def persist():
 (out/'shortcuts.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def slots(p):
 return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def selected(b):
 return b.get_attribute('aria-selected')=='true' or b.get_attribute('aria-pressed')=='true'
def focus(p,b):
 p.wait_for_function('el=>document.activeElement===el',arg=b.element_handle(),timeout=3000)
def test(p,route,selector,attr,row,before):
 p.locator(f'.r251032-career-rail [data-r23-tab="{route}"]').tap()
 def rail():return p.locator(f'.r251032-shell > [data-r2482-screen="{route}"]').locator(selector).first
 def shortcut():return rail().locator(':scope > [data-mfw128-shortcut="sections"]')
 def dialog():return p.locator('dialog.mfw128-menu[open]')
 def open_menu(method='touch'):
  b=shortcut()
  if method=='touch':b.tap()
  else:
   b.focus()
   p.keyboard.press('Enter')
  d=dialog();d.wait_for(state='visible')
  return d
 def choose(d,key):
  b=d.locator(f'[data-mfw128-option="{key}"]')
  assert b.count()==1,key
  assert b.is_visible() and b.is_enabled(),key
  return b
 def collapse_state():
  return rail().evaluate("r=>r.closest('[data-r251032-collapsible]').classList.contains('r251032-collapsed')")
 # Market's authoritative group is a div, not a nav.
 root_buttons=':scope > :is(.r251032-page-nav,.r251032-market-nav) > button'
 ids=rail().locator(f'{root_buttons}[{attr}]').evaluate_all(f"es=>es.map(e=>e.getAttribute('{attr}'))")
 assert ids and len(ids)==len(set(ids)),ids
 d=open_menu()
 row['rootIDs']=ids
 row['options']=d.locator('[data-mfw128-option]').evaluate_all("es=>es.map(e=>({id:e.dataset.mfw128Option,label:e.textContent.trim(),disabled:e.disabled}))")
 row['rootActions']=rail().evaluate("r=>[...r.querySelectorAll(':scope > .r251041-rail-action > button,:scope > :is(.r251032-page-nav,.r251032-market-nav) > .r251041-rail-action > button')].map(e=>({label:e.getAttribute('aria-label')||e.textContent.trim(),dialog:e.parentElement.querySelector(':scope > dialog')?.dataset.r24112Key||null}))")
 labels={x['label'] for x in row['options']}
 row['missingActionLabels']=[x for x in row['rootActions'] if x['label'] not in labels]
 p.keyboard.press('Escape');d.wait_for(state='hidden');focus(p,shortcut())
 row['escapeFocus']='PASS'
 for collapsed in (False,True):
  if collapse_state()!=collapsed:
   d=open_menu();choose(d,'rail-toggle').tap();d.wait_for(state='hidden')
   assert collapse_state()==collapsed
  for method in ('touch','keyboard'):
   for key in ids:
    d=open_menu(method);b=choose(d,key);b.scroll_into_view_if_needed()
    m=b.evaluate("""e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {width:r.width,height:r.height,centerHits:!!hit&&(hit===e||e.contains(hit))}}""")
    item={'collapsed':collapsed,'method':method,'id':key,'geometry':m,'under44':min(m['width'],m['height'])<43.9}
    row['choices'].append(item);persist()
    if method=='touch':
     assert m['centerHits'],'Shortcut center obstructed'
     b.tap()
    else:
     b.focus();focus(p,b);p.keyboard.press('Enter')
    d.wait_for(state='hidden')
    assert selected(rail().locator(f'{root_buttons}[{attr}="{key}"]')),key
    focus(p,shortcut())
    assert slots(p)==before,'Save changed during shortcut navigation'
    item['status']='PASS'
    persist()
 if route=='club':
  launcher=rail().locator(':scope > nav > [data-r246-club] > button.r24112-open')
  assert launcher.count()==1,'Campus launcher missing or duplicated'
  label=launcher.get_attribute('aria-label') or launcher.inner_text().strip()
  # Require the actual shortcut to expose the same existing Campus action.
  options=[o for o in row['options'] if o['label']==label]
  assert len(options)==1 and not options[0]['disabled'],('Campus shortcut missing',label,options)
  d=open_menu()
  choose(d,options[0]['id']).tap()
  d.wait_for(state='hidden')
  campus=p.locator('dialog[open]:has([data-r251032-pages="campus:sections"])')
  campus.wait_for(state='visible')
  group=campus.locator('[data-r251032-pages="campus:sections"] > .r251032-section-rail > nav')
  ids=group.locator(':scope > button[data-r251032-page-button]').evaluate_all('es=>es.map(e=>e.dataset.r251032PageButton)')
  assert len(ids)==2 and len(set(ids))==2,ids
  for key in ids:
   b=group.locator(f':scope > button[data-r251032-page-button="{key}"]')
   b.tap();assert selected(b)
   assert campus.locator('[id="'+b.get_attribute('aria-controls')+'"]').is_visible()
   assert slots(p)==before
   row['campusTabs'].append({'id':key,'status':'PASS'})
  p.keyboard.press('Escape');campus.wait_for(state='hidden')
  focus(p,shortcut())
  row['campusShortcut']='PASS'
  assert slots(p)==before
 row['status']='PASS_INPUT'
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=browser.version
  for lang in ('ro','en'):
   for theme in h.THEMES:
    for width,height in ((732,292),(800,360)):
     ctx=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,service_workers='block',reduced_motion='reduce')
     ctx.route('**/*',lambda route:route.abort())
     try:
      p=h.boot(ctx,root,report['pageErrors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
      p.evaluate("""key=>{const c=MFR23Career.createCurrent({country:'ROU',manager:'QA',name:'Q',seed:42,color:'#b6f34c'});localStorage.setItem(key,MFR23Career.pack(c));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS[0])
      before=slots(p)
      p.locator('#r23-entry [data-r23-slot="1"]').tap()
      for route,(selector,attr) in routes.items():
       row={'lang':lang,'theme':theme,'viewport':[width,height],'route':route,'status':'RUNNING','choices':[],'campusTabs':[]}
       report['cases'].append(row)
       try:test(p,route,selector,attr,row,before)
       except Exception as error:
        row['status']='FAIL';row['error']=str(error)
        report['errors'].append({k:row[k] for k in ('lang','theme','viewport','route','error')})
        try:p.screenshot(path=str(out/f'FAIL-{lang}-{theme}-{route}-{width}x{height}.png'))
        except Exception as capture:row['captureError']=str(capture)
        for _ in range(10):
         if not p.locator('dialog[open]').count():break
         p.keyboard.press('Escape')
       finally:persist()
     except Exception as error:report['errors'].append({'lang':lang,'theme':theme,'viewport':[width,height],'error':str(error)})
     finally:ctx.close()
    print(f'{lang}/{theme}: {len(report["cases"])} shortcut cases',flush=True)
  browser.close()
 choices=[item for row in report['cases'] for item in row['choices']]
 report['summary']={'cases':len(report['cases']),'passedCases':sum(row['status']=='PASS_INPUT' for row in report['cases']),'choices':len(choices),'passedChoices':sum(x.get('status')=='PASS' for x in choices),'under44':sum(x['under44'] for x in choices),'campusTabs':sum(len(row['campusTabs']) for row in report['cases']),'missingActionObservations':sum(len(row.get('missingActionLabels',[])) for row in report['cases'])}
 assert len(report['cases'])==2*len(h.THEMES)*2*len(routes)
 report['inputGate']='PASS' if not report['errors'] and not report['pageErrors'] else 'FAIL'
 report['status']='PASS' if report['inputGate']=='PASS' and not report['summary']['under44'] and not report['summary']['missingActionObservations'] else 'FAIL'
 print(json.dumps({'status':report['status'],'inputGate':report['inputGate'],'summary':report['summary'],'errors':report['errors'][:8]},ensure_ascii=False),flush=True)
finally:persist()
raise SystemExit(0 if report['status']=='PASS' else 1)
