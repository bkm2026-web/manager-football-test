"""User-reported collapsed short dialogs: actual taps, not merely DOM presence.
Two representative landscape viewports. Isolated injected application, synthetic
careers; no network, installed PWA or physical-device claim.
"""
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
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Injected real UI and synthetic local storage; not Android or installed PWA'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def ok(label,**kw):report['checks'].append({'label':label,**kw});print('PASS '+label,flush=True);save()
def opened(p,key):
 d=p.locator(f'dialog[data-r24112-key="{key}"][open]');d.wait_for()
 g=h.geometry(d);h.in_view(g,key)
 body=d.locator(':scope > .r24112-dialog-content');b=h.geometry(body)
 assert b['height']>=44 and b['width']>=100,(key,'collapsed body',b)
 assert b['overflowX']<=2,(key,'horizontal overflow',b)
 return d,b
def back(d):
 d.locator(':scope > header > button').tap();d.wait_for(state='hidden')
def nav(p,tab):navigate(p,tab,'tap')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=b.version
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Dialog QA',seed:42,color:'#15803d'});let s=make();while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    p.locator('#r23-entry [data-r23-slot="1"]').tap();nav(p,'match')
    before=raw(p)
    room=p.locator('.mfw-rule3-prematch:visible');room.wait_for()
    commands=room.locator('.mfw126-commands > [data-mfw126-command]')
    assert [b.get_attribute('data-mfw126-command') for b in commands.all()]==['play','simulate','prepare']
    assert room.locator('.mfw-rule3-match-title > .r251042-brand-mark').count()==0
    assert room.locator('.mfw-rule3-match-tools > button').count()==2
    for target in commands.all()+room.locator('.mfw-rule3-match-tools > button').all():
     h.in_view(h.geometry(target),'pre-match button')
     assert target.bounding_box()['height']>=43.9
    p.screenshot(path=str(out.parent/f'prematch-{lang}.png'))
    for mode in ('manual','semi','auto'):
     p.locator('[data-mfw126-command="assistant"]').tap()
     d,g=opened(p,'match:assistant')
     assert d.locator('[data-mfw126-mode]').count()==3
     assert all(d.locator(f'[data-mfw126-mode="{key}"]').inner_text().startswith(label) for key,label in [('auto','Basic'),('semi','Medium'),('manual','Advanced')])
     d.locator(f'[data-mfw126-mode="{mode}"]').tap();d.wait_for(state='hidden')
     assert p.locator('[data-mfw115-mode]').input_value()==mode
     assert raw(p)==before
     ok(lang+' assistant '+mode,bodyHeight=g['height'],viewport=[w,he])
    p.locator('[data-mfw126-command="info"]').tap()
    d,g=opened(p,'match:help');assert d.locator('.r24112-dialog-content').inner_text().strip()
    back(d);assert raw(p)==before
    ok(lang+' match help',bodyHeight=g['height'])
    nav(p,'table');p.locator('.mfw-cc1-primary [data-mfw129-value="competitions"]').tap();p.locator('[data-mfw129-choose]').tap()
    d,g=opened(p,'competition:choose')
    d.locator('[data-mfw129-action="kind"][data-mfw129-value="youth"]').tap()
    d,_=opened(p,'competition:choose')
    d.locator('[data-mfw129-action="apply"]').tap();d.wait_for(state='hidden')
    assert 'U20' in p.locator('[data-mfw129-choose]').inner_text()
    assert raw(p)==before
    ok(lang+' competition chooser',bodyHeight=g['height'])
    nav(p,'match');p.locator('[data-mfw126-command="simulate"]').tap()
    d,g=opened(p,'match:simulate')
    assert d.locator('button[data-r23-act]').count()==3
    for target in d.locator('button[data-r23-act]').all():
     assert target.bounding_box()['height']>=43.9
    p.screenshot(path=str(out.parent/f'simulation-{lang}.png'))
    d.locator('[data-r23-mode="full"]').tap()
    p.wait_for_function("k=>MFR23Career.unpack(localStorage.getItem(k)).phase==='report'",arg=h.SLOT_KEYS[0])
    state=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
    assert state['match']['assistantMode']=='auto'
    assert raw(p)[1:]==before[1:]
    p.locator('[data-r24102-state="final"]:visible').wait_for()
    ok(lang+' full simulation and other slots untouched',bodyHeight=g['height'])
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
