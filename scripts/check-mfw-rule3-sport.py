"""Rule of 3 sports: real weekly shortcut, compact touch and no unintended writes."""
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
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Rule 3 Sport',seed:42,color:'#15803d'});localStorage.setItem(keys[0],C.pack(make()));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    navigate(p,'squad','tap')
    p.locator('[data-r24112-key="squad:team-actions"]').locator('xpath=preceding-sibling::button[1]').tap()
    host=p.locator('[data-r251032-pages="sections:squad:team-actions"]')
    training=host.locator('[data-mfw110-week]')
    pg=training.locator('xpath=ancestor::*[@data-r251032-page][1]').get_attribute('data-r251032-page')
    host.locator(f'[data-r251032-page-button="{pg}"]').tap()
    training.wait_for(state='visible')
    choices=training.locator('[data-mfw-rule3-preset]');assert choices.count()==3
    assert training.locator('[data-mfw-rule3-active]').inner_text()=='Medium'
    assert not training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open')
    assert raw(p)==before
    for target in choices.all():
     target.scroll_into_view_if_needed();box=target.bounding_box();assert box['height']>=43.9
    old=state(p)
    training.locator('[data-mfw-rule3-preset="basic"]').tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=state(p);assert new['rev']==old['rev']+1 and new['rng']==old['rng'] and new['finance']==old['finance']
    assert new['squad']['trainingEvolution']['week']==['recovery','team','technical','rest','tactical','recovery','rest']
    assert raw(p)[1:]==before[1:]
    training=p.locator('[data-mfw110-week]:visible');training.wait_for()
    assert training.locator('[data-mfw-rule3-active]').inner_text()=='Basic'
    training.locator('[data-mfw-rule3-custom] > summary').tap()
    assert training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open')
    assert training.locator('[data-mfw110-day]').count()==7
    p.screenshot(path=str(out.parent/('rule3-sport-'+lang+'.png')))
    report['checks'].append(lang+' 3 actual choices, one revision, customization reachable, other slots unchanged')
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
