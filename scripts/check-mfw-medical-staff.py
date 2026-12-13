"""Stage 2A: actual staff decision, no forced controls; two representative profiles."""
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
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Injected real UI and isolated storage; not Android or installed PWA'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def ok(label,**kw):report['checks'].append({'label':label,**kw});print('PASS '+label,flush=True);save()
def staff(p):
 navigate(p,'club','tap')
 section(p,p.locator('[data-r246-club] > .r24112-open'),'tap')
 campus=p.locator('dialog[open]:has([data-r251032-pages="campus:sections"])')
 campus.locator('[data-r251032-pages="campus:sections"] > .r251032-section-rail > nav > button').nth(1).tap()
 campus.locator('[data-r259-open="staff"]:visible').tap()
 d=p.locator('dialog[data-r24112-key="club:r259:staff"][open]');d.wait_for();return d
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
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Medical QA',seed:42,color:'#15803d'}),go=(s,type,p={})=>C.commandCurrent(s,{type,...p});let s=go(make(),'club-invest',{target:'physio'}),q=C.clubBasic(s).advanced.projects[0];while(C.calendarClock(s).day<q.dueDay)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');s=go(s,'club-complete',{project:q.id});localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="2"]').tap()
    d=staff(p);assert d.locator('[data-mfw-staff-medical]').count()==1
    assert d.locator('[data-mfw-medical-candidate]').count()==0 and raw(p)==before
    close_all(p)
    navigate(p,'close','tap')
    p.locator('#r23-entry [data-r23-slot="1"]:visible').tap()
    d=staff(p);med=d.locator('[data-mfw-staff-medical]');med.wait_for()
    candidates=med.locator('[data-mfw-medical-candidate]');assert candidates.count()==2
    assert d.locator('[data-mfw-cx3-staff-register] [data-mfw-cx3-staff-role]').count()==3
    assert candidates.locator('.mfw-cx3-facts').count()==2
    # AX08: actual quote duration and staff upkeep, read-only.
    expected=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.clubBasic(s),a=v.advanced;return {base:a.staff.reduce((n,r)=>n+r.level*v.investments.find(x=>x.target===r.target).downUpkeep,0),quotes:a.medicalCandidates.map(c=>({id:c.id,dues:Math.max(0,Math.floor(c.endDay/30)-Math.floor(a.day/30)),total:c.fee+Math.max(0,Math.floor(c.endDay/30)-Math.floor(a.day/30))*c.wage}))};}""",h.SLOT_KEYS[0])
    register=d.locator('[data-ax08-staff]')
    assert int(register.locator('.mfw-ax08-summary [data-ax08-base]').get_attribute('data-ax08-base'))==expected['base']
    for quote in expected['quotes']:
     row=d.locator('[data-ax08-candidate="'+quote['id']+'"]')
     assert int(row.get_attribute('data-dues'))==quote['dues'] and int(row.get_attribute('data-total'))==quote['total']
    assert raw(p)==before
    p.screenshot(path=str(out.parent/f'ax08-staff-{lang}.png'))
    for row in candidates.all():
     target=row.locator('button');assert target.bounding_box()['height']>=43.9
     assert row.locator(':scope > div').inner_text().strip()
     assert row.locator('.mfw-cx3-facts > div').count()==6
    target=candidates.nth(1).locator('button');target.scroll_into_view_if_needed()
    p.screenshot(path=str(out.parent/f'medical-options-{lang}.png'))
    old=state(p);questions=[]
    def dismiss(q):questions.append(q.message);q.dismiss()
    p.once('dialog',dismiss);target.tap()
    assert raw(p)==before and questions
    assert ('formatul' if lang=='ro' else 'save format') in questions[0]
    p.once('dialog',lambda q:q.accept());target.tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=state(p);assert new['rev']==old['rev']+1
    assert new['finance']['balance']==old['finance']['balance']-750
    assert new['basic']['availability']==old['basic']['availability']
    assert json.loads(raw(p)[0])['format']=='mf-r25.10.37-staff1'
    assert raw(p)[1:]==before[1:]
    active=d.locator('[data-mfw-medical-active]');active.wait_for();active.scroll_into_view_if_needed()
    assert d.locator('[data-mfw-medical-candidate]').count()==0
    assert d.locator('[data-mfw-cx3-staff-role="physio"]').get_attribute('data-ax08-wage')=='30'
    assert d.locator('.mfw-ax08-summary [data-ax08-wages]').get_attribute('data-ax08-wages')=='30'
    p.screenshot(path=str(out.parent/f'medical-signed-{lang}.png'))
    close_all(p)
    confirmed=raw(p);d=staff(p);d.locator('[data-mfw-medical-active]').wait_for()
    assert raw(p)==confirmed
    close_all(p)
    navigate(p,'match','tap')
    p.locator('[data-r2482-screen="match"]:visible').wait_for()
    ok(lang+' optional medical specialist: compare, cancel, sign, reopen, return to match; other slots unchanged',fee=750,viewport=[w,he])
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
