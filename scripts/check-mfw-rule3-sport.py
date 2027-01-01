"""Rule of 3 sports: real weekly shortcut, compact touch and no unintended writes."""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, section
from mfw_responsive_audit import attach_responsive_audit, capture_responsive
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
   attach_responsive_audit(p,root,report)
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
    summary=host.locator('[data-uat08-summary]:visible')
    actual=summary.locator('[data-uat08-metric]').evaluate_all("rows=>Object.fromEntries(rows.map(r=>[r.dataset.uat08Metric,r.dataset.value]))")
    expected=p.evaluate("""k=>{const q=MFWSquad.view(MFR23Career.unpack(localStorage.getItem(k))),ps=Object.values(q.dynamics.players);return {cohesion:q.cohesion+'%',morale:Math.round(ps.reduce((n,p)=>n+p.morale,0)/ps.length)+'%',sharpness:q.trainingEvolution.sharpness+'%',energy:ps.filter(p=>p.energy<60).length+'/'+ps.length};}""",h.SLOT_KEYS[0])
    assert actual==expected,(actual,expected)
    assert host.locator('[data-r24-team-training]').count()==1
    assert host.locator('[data-r253-team-intensity]').count()==1
    tools=host.locator('[data-r247d-tools]')
    tp=tools.locator('xpath=ancestor::*[@data-r251032-page][1]').get_attribute('data-r251032-page')
    host.locator(f'[data-r251032-page-button="{tp}"]').tap()
    tasks=tools.locator('[data-ax12-task]')
    assert [r.get_attribute('data-ax12-task') for r in tasks.all()]==['lineup','training','contracts']
    assert tools.locator('[data-r247d-captain]').count()==1
    expected=p.evaluate("k=>{const q=MFR23Career.management(MFR23Career.unpack(localStorage.getItem(k)));return [String(q.autoLineup),String(q.autoTraining),String(q.contractMode==='auto')];}",h.SLOT_KEYS[0])
    assert [r.get_attribute('data-delegated') for r in tasks.all()]==expected
    assert raw(p)==before
    p.screenshot(path=str(out.parent/('uat08-delegation-'+lang+'.png')))
    toggle=tools.locator('[data-r247d-task="contracts"]')
    initial=state(p)
    for enabled in (True,False):
     label=('Deleagă' if lang=='ro' else 'Delegate') if enabled else ('Preia manual' if lang=='ro' else 'Take back control')
     assert toggle.inner_text()==label
     toggle.tap()
     tools.locator('[data-ax12-task="contracts"][data-delegated="'+str(enabled).lower()+'"]').wait_for()
     assert not p.locator('dialog[open] dialog[open],dialog[data-del-desk][open],dialog[data-mfw-decision][open]').count()
     saved=state(p)
     assert saved['managementBasic'].get('contractMode','manual')==('auto' if enabled else 'manual')
     assert saved['rev']==initial['rev']+(1 if enabled else 2)
     for key in ('autoLineup','autoTraining'):
      assert saved['managementBasic'][key]==initial['managementBasic'][key]
     assert saved['marketAdvanced']['renewals']==initial['marketAdvanced']['renewals']
     assert raw(p)[1:]==before[1:]
    before=raw(p)
    host.locator(f'[data-r251032-page-button="{pg}"]').tap()
    training.wait_for(state='visible')
    p.screenshot(path=str(out.parent/('uat08-preparation-'+lang+'.png')))
    # AX04: model schedule, real squad gains and readiness, no state writes.
    def verify_calendar():
     expected=p.evaluate("k=>MFWSquad.view(MFR23Career.unpack(localStorage.getItem(k))).trainingEvolution.next",h.SLOT_KEYS[0])
     actual=training.locator('[data-ax04-day]').evaluate_all("rows=>rows.map(r=>({day:Number(r.dataset.ax04Day),session:r.dataset.session}))")
     assert len(actual)==7 and actual==expected,(actual,expected)
    verify_calendar()
    review=training.locator('[data-ax04-review]')
    review.locator('summary').tap()
    expected=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),q=MFWSquad.view(s);return C.user(s).players.map(p=>{const v=q.players[p.id],x=v.training;return {id:p.id,energy:p.energy,load:x.load,attention:!!(C.availability(s,p.id).injuryDays||x.load>=70||p.energy<55),base:q.development?.[p.id]?.gains??v.gains??0,mental:x.gains};});}""",h.SLOT_KEYS[0])
    actual=review.locator('[data-ax04-player]').evaluate_all("rows=>rows.map(r=>({id:r.dataset.ax04Player,energy:Number(r.dataset.energy),load:Number(r.dataset.load),attention:r.dataset.attention==='true',base:Number(r.dataset.base),mental:Number(r.dataset.mental)}))")
    assert sorted(actual,key=lambda r:r['id'])==sorted(expected,key=lambda r:r['id'])
    assert int(review.locator('[data-ax04-totals]').get_attribute('data-base'))==sum(r['base'] for r in expected)
    assert int(review.locator('[data-ax04-totals]').get_attribute('data-mental'))==sum(r['mental'] for r in expected)
    for key,count in [('attention',sum(r['attention'] for r in expected)),('gains',sum(r['base']+r['mental']>0 for r in expected)),('all',len(expected))]:
     review.locator(f'[data-ax04-filter="{key}"]').tap()
     assert review.locator('[data-ax04-count]').inner_text()==f'{count}/{len(expected)}'
     assert review.locator('[data-ax04-player]:visible').count()==count
    assert raw(p)==before
    p.screenshot(path=str(out.parent/('ax04-readiness-'+lang+'.png')))
    review.locator('summary').tap()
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
    verify_calendar()
    training.locator('[data-ax04-calendar]').scroll_into_view_if_needed()
    p.screenshot(path=str(out.parent/('ax04-calendar-'+lang+'.png')))
    training.locator('[data-mfw-rule3-custom] > summary').tap()
    assert training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open')
    assert training.locator('[data-mfw110-day]').count()==7
    # CPX-07D: the original seven controls reflow by actual available width.
    geometry=training.locator('.mfw110-days').evaluate("""e=>{const s=getComputedStyle(e),w=e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),columns=s.gridTemplateColumns.split(' ').filter(x=>parseFloat(x)>0).length;return {width:w,columns,overflow:e.scrollWidth-e.clientWidth,fields:e.children.length,expected:Math.min(3,Math.max(1,Math.floor((w+6+.5)/216)))};}""")
    assert geometry['width']>w/2,geometry
    assert geometry['fields']==7 and geometry['overflow']<=2 and geometry['columns']==geometry['expected'],geometry
    capture_responsive(p,'training:custom-grid')
    p.screenshot(path=str(out.parent/('rule3-sport-'+lang+'.png')))
    report['checks'].append(lang+' 3 actual choices, one revision, customization reachable, other slots unchanged')
    after_preset=raw(p)
    review=training.locator('[data-ax04-review]')
    review.locator('summary').tap()
    # The final readiness row must be reachable through the actual page
    # scroller, not only the first row in a nested fixed-height roster.
    player=review.locator('[data-ax04-player]:visible').last
    pid=player.get_attribute('data-ax04-player')
    player.locator('[data-r24121-context="player"]').tap()
    profile=p.locator(f'dialog[data-r24112-key="squad:player:{pid}"][open]')
    profile.wait_for()
    assert raw(p)==after_preset
    profile.locator(':scope > header > button').tap()
    report['checks'].append(lang+' AX04 model calendar, real readiness/gains, filters, preset refresh, profile link, read-only')
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
