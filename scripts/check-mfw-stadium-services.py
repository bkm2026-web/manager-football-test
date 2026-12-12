"""Stage 2B: actual stadium decision, no forced controls; two representative profiles."""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Injected real UI and isolated storage; not Android or installed PWA'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def ok(label,**kw):report['checks'].append({'label':label,**kw});print('PASS '+label,flush=True);save()
def stadium(p):
 p.locator('.r251032-career-rail [data-r23-tab="club"]').tap()
 p.locator('[data-r246-club] > .r24112-open:visible').tap()
 p.locator('.r24120-campus-stadium > button:visible').tap()
 d=p.locator('dialog[data-r24112-key="club:facility:stadium"][open]');d.wait_for();return d
def close_all(p):
 for _ in range(6):
  active=p.locator('dialog[open]')
  if not active.count():break
  active.last.locator(':scope > .r24112-dialog-head > button').tap()
 assert p.locator('dialog[open]').count()==0
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=b.version
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Campus QA',seed:42,color:'#15803d'}),go=(s,type,p={})=>C.commandCurrent(s,{type,...p});let s=go(make(),'club-invest',{target:'services'});while(!C.clubBasic(s).services.pending.ready)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');localStorage.setItem(keys[0],C.pack(make()));localStorage.setItem(keys[1],C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    d=stadium(p);panel=d.locator('[data-mfw-stadium-services="available"]');panel.wait_for()
    target=panel.locator('[data-r23-act="club-invest"]');target.scroll_into_view_if_needed()
    assert target.bounding_box()['height']>=43.9
    p.screenshot(path=str(out.parent/f'stadium-options-{lang}.png'))
    questions=[]
    def dismiss(q):questions.append(q.message);q.dismiss()
    p.once('dialog',dismiss);target.tap()
    assert raw(p)==before and questions
    assert ('formatul' if lang=='ro' else 'save format') in questions[0]
    old=state(p);p.once('dialog',lambda q:q.accept());target.tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=state(p);assert new['rev']==old['rev']+1 and new['finance']['balance']==old['finance']['balance']-900
    assert json.loads(raw(p)[0])['format']=='mf-r25.10.38-campus1' and raw(p)[1:]==before[1:]
    panel=d.locator('[data-mfw-stadium-services="building"]');panel.wait_for()
    assert panel.locator('[data-r23-act="club-complete"]').is_disabled()
    close_all(p)
    p.locator('#r23-panel .r251032-career-rail .r251032-rail-footer [data-r23-act="close"]').tap()
    p.locator('#r23-entry [data-r23-slot="2"]:visible').tap()
    d=stadium(p);panel=d.locator('[data-mfw-stadium-services="building"]');panel.wait_for()
    target=panel.locator('[data-r23-act="club-complete"]');target.scroll_into_view_if_needed()
    assert target.is_enabled() and target.bounding_box()['height']>=43.9
    before_complete=raw(p)
    p.on('dialog',lambda q:q.accept());target.tap()
    panel=d.locator('[data-mfw-stadium-services="active"]');panel.wait_for()
    after_complete=raw(p);assert after_complete[0]==before_complete[0] and after_complete[2]==before_complete[2]
    completed=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[1])
    prior=p.evaluate('raw=>MFR23Career.unpack(raw)',before_complete[1]);assert completed['finance']['balance']==prior['finance']['balance']
    target=panel.locator('[data-r23-act="club-downsize"]');target.scroll_into_view_if_needed()
    p.screenshot(path=str(out.parent/f'stadium-active-{lang}.png'))
    target.tap();d.locator('[data-mfw-stadium-services="available"]').wait_for()
    closed=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[1]);assert closed['clubBasic']['levels']['services']==0 and closed['finance']['balance']==completed['finance']['balance']
    assert raw(p)[0]==before_complete[0] and raw(p)[2]==before_complete[2]
    close_all(p)
    p.locator('.r251032-career-rail [data-r23-tab="match"]').tap()
    p.locator('[data-r2482-screen="match"]:visible').wait_for()
    ok(lang+' stadium services: compare, cancel, order, construction, complete, close, return to match; other slots unchanged',fee=900,viewport=[w,he])
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
