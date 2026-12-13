"""Rule of 3: actual order/cancel and compact campus display in RO/EN."""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, section
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'status':'RUNNING','checks':[],'errors':[]}
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Rule 3 QA',seed:42,color:'#15803d'});localStorage.setItem(keys[0],C.pack(make()));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    navigate(p,'club','tap')
    section(p,p.locator('[data-r246-club] > .r24112-open'),'tap')
    art=p.locator('dialog[open] .mfw-cx3-campus-art');art.wait_for()
    # Campus2 keeps the illustration visible on short landscape too. It is a
    # figure, with the original facility rows retained for keyboard/list use.
    assert art.is_visible()
    assert art.locator('.r24121-campus-scene').is_visible()
    rows=p.locator('dialog[open] .mfw-cx3-campus-row:visible')
    assert rows.count()==4
    assert all(r.bounding_box()['height']>=43.9 for r in rows.all())
    p.screenshot(path=str(out.parent/('cx3-campus-'+lang+'.png')))
    p.locator('.r24120-campus-stadium > button:visible').tap()
    d=p.locator('dialog[data-r24112-key="club:facility:stadium"][open]');d.wait_for()
    row=d.locator('[data-r24121-facility="stadium"]');level=row.locator('.r24121-level')
    assert level.inner_text()=='Basic → Medium',level.inner_text()
    assert row.locator('[data-mfw-rule3-current] b').inner_text() in ('500 seats','500 locuri')
    order=row.locator('[data-r23-act="club-invest"]');order.scroll_into_view_if_needed()
    assert order.is_enabled()
    assert row.evaluate('e=>{const s=e.parentElement.querySelector("[data-mfw-stadium-services]");return !s||e.getBoundingClientRect().bottom<=s.getBoundingClientRect().top+1}')
    questions=[]
    def dismiss(q):questions.append(q.message);q.dismiss()
    p.once('dialog',dismiss);order.tap()
    assert raw(p)==before and questions and 'Rule of 3' in questions[0]
    assert ('Întreținere suplimentară' if lang=='ro' else 'Extra upkeep for pending projects') in questions[0]
    assert ('Risc financiar:' if lang=='ro' else 'Financial risk:') in questions[0]
    p.once('dialog',lambda q:q.accept());order.tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).clubBasic.events.some(e=>e.ruleOf3===1)',arg=h.SLOT_KEYS[0])
    after=raw(p);assert after[1:]==before[1:]
    s=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
    e=s['clubBasic']['events'][-1];assert e['level']==3 and e['cost']==12000 and e['ruleOf3']==1
    assert json.loads(after[0])['format']=='mf-r25.10.39-rule3'
    p.screenshot(path=str(out.parent/('rule3-'+lang+'.png')))
    report['checks'].append(lang+' Basic → Medium, cancelled action unchanged, actual bundled order, other slots unchanged')
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
