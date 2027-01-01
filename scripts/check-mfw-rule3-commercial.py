"""Three sponsor offers, real sign/cancel, isolated slots and RO/EN touch."""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import decide, navigate, section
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
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Commercial QA',seed:42,color:'#15803d'});localStorage.setItem(keys[0],C.pack(make()));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    navigate(p,'club','tap')
    # Sponsors is an inline page in the current Club workspace, not a modal.
    host=p.locator('[data-r251032-pages="club:workspace"]')
    section(p,host.locator('[data-r251032-page-button="club:section:r246-sponsors"]'),'tap')
    panel=p.locator('#r246-sponsors:visible')
    panel.wait_for();offers=panel.locator('[data-mfw-commercial-offer]')
    assert offers.count()==3
    assert panel.locator('[data-uat11-policy]').is_visible()
    assert panel.locator('.mfw-uat11-offers').count()==1
    assert all(o.locator('[data-r23-act="club-sponsor"]').is_enabled() for o in offers.all())
    assert panel.locator('[data-mfw-commercial-offer] .mfw-cx3-facts').count()==3
    assert panel.locator('.mfw-cx3-info:not([open])').count()>=1
    assert [o.get_attribute('data-mfw-commercial-offer') for o in offers.all()]==['local','attendance','performance']
    assert [o.locator('b').first.inner_text().split(' · ')[0] for o in offers.all()]==['Basic','Medium','Advanced']
    assert raw(p)==before
    assert panel.locator('[data-ax10-revenue]').get_attribute('data-total')=='0'
    assert panel.locator('[data-ax10-source]').count()==3
    assert panel.locator('[data-mfw-commercial-context]').get_attribute('data-supporters-delta')=='0'
    expected=p.evaluate("k=>MFR23Career.clubBasic(MFR23Career.unpack(localStorage.getItem(k))).commercial.offers.map(x=>[x.floor,x.example])",h.SLOT_KEYS[0])
    actual=offers.locator('[data-ax10-fixed]').evaluate_all("es=>es.map(e=>[Number(e.dataset.ax10Fixed),Number(e.dataset.ax10Example)])")
    assert actual==expected
    history=panel.locator('details:has([data-ax10-history])')
    history.locator('summary').tap()
    assert history.get_attribute('open') is not None
    assert history.locator('[data-ax10-home]').count()==0
    history.locator('summary').tap()
    assert raw(p)==before
    order=panel.locator('[data-r246-plan="attendance"]');order.scroll_into_view_if_needed();assert order.bounding_box()['height']>=43.9
    order.tap();questions=[decide(p,False,'tap',out.parent/f'decision-{lang}.png')]
    assert raw(p)==before and questions
    assert ('formatul' if lang=='ro' else 'save format') in questions[0]
    assert ('Risc financiar:' if lang=='ro' else 'Financial risk:') in questions[0]
    old=state(p);order.tap();assert decide(p,True,'tap')==questions[0]
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).clubBasic.events.some(e=>e.kind==="sponsor"&&e.plan==="attendance")',arg=h.SLOT_KEYS[0])
    new=state(p);assert new['rev']==old['rev']+1 and new['finance']==old['finance']
    assert raw(p)[1:]==before[1:] and json.loads(raw(p)[0])['format']=='mf-r25.10.40-commercial1'
    panel=p.locator('#r246-sponsors:visible');panel.wait_for()
    panel.locator('[data-mfw-commercial-active]').wait_for()
    assert panel.locator('[data-uat11-policy]').count()==0
    assert panel.locator('[data-mfw-commercial-received]').count()==1
    assert panel.locator('[data-ax10-revenue]').get_attribute('data-total')=='0'
    assert panel.locator('[data-ax10-fixed]').count()==1
    assert panel.locator('[data-r23-act="club-sponsor"]').count()==0
    p.screenshot(path=str(out.parent/('rule3-commercial-'+lang+'.png')))
    report['checks'].append(lang+' three offers, cancel, actual contract, no cash on signing, other slots unchanged')
    # AX06: read-only ledger uses recorded posting order and actual balance.
    saved=raw(p)
    navigate(p,'finance','tap')
    host=p.locator('[data-r251032-pages="finance:main"]')
    section(p,host.locator('[data-r251032-page-button]').first,'tap')
    overview=p.locator('[data-r24-finance]')
    model=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),f=C.finance(s),q=C.financeOutlook(s);return {'cash':f.balance,'closing':q.closing,'arrears':(f.operationsArrears||0)+(f.wageArrears||0),'due':f.nextDueDay,'income':f.periodIncome,'expense':f.reserve,'shortfall':Math.max(0,f.reserve-f.balance-f.periodIncome),'receipts':q.receipts,'costs':q.costs,'peak':q.shortfall};}""",h.SLOT_KEYS[0])
    # LOG-03: current cash stays visible. Check each estimate inside its disclosure.
    due=overview.locator('[data-due-calculation]')
    forecast=overview.locator('[data-uat12-forecast]')
    for scope,keys in [(None,('cash','due','shortfall')),(due,('income','expense','arrears')),(forecast,('closing','receipts','costs','peak'))]:
     if scope is not None:
      assert scope.get_attribute('open') is None
      assert not overview.locator('[data-uat12-'+keys[0]+']').is_visible()
      scope.locator(':scope > summary').tap()
     for key in keys:
      attr='data-uat12-'+key
      metric=overview.locator(f'[{attr}]')
      assert metric.is_visible() and int(metric.get_attribute(attr))==model[key]
     if scope is not None:scope.locator(':scope > summary').tap()
    assert raw(p)==saved
    section(p,host.locator('[data-r251032-page-button]').nth(1),'tap')
    ledger=p.locator('[data-ax06-ledger]:visible');ledger.wait_for()
    expected=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),f=s.finance;let b=f.openingCash;const es=f.entries.map((e,i)=>{b+=e.amount;return {index:i,amount:e.amount,balance:b,season:Math.floor((e.day-1)/365)+1};}).filter(e=>e.season===C.seasonNumber(s));return {rows:es.slice().reverse().slice(0,12).map(({season,...e})=>e),income:es.reduce((n,e)=>n+Math.max(0,e.amount),0),expense:es.reduce((n,e)=>n+Math.max(0,-e.amount),0)};}""",h.SLOT_KEYS[0])
    actual=ledger.locator('[data-ax06-index]').evaluate_all("es=>es.map(e=>({index:Number(e.dataset.ax06Index),amount:Number(e.dataset.amount),balance:Number(e.dataset.balance)}))")
    assert actual==expected['rows']
    assert int(ledger.locator('[data-ax06-total="income"]').get_attribute('data-value'))==expected['income']
    assert int(ledger.locator('[data-ax06-total="expense"]').get_attribute('data-value'))==expected['expense']
    for kind in ('income','expense','all'):
     ledger.locator(f'[data-mfw-cx3-ledger-filter="{kind}"]').tap()
     assert ledger.locator('[data-ax06-index]').count()<=12
     assert raw(p)==saved
    p.screenshot(path=str(out.parent/('ax06-ledger-'+lang+'.png')))
    report['checks'].append(lang+' AX06 current season actual postings, totals, direction filters, no writes')
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
