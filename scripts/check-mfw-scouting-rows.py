"""Reported scouting row compression: real geometry, navigation, watch/offer actions.
Two representative landscape configurations, injected runtime and isolated careers.
"""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import navigate, section
from mfw_trx_journeys import run_transfer_journeys
from mfw_trx_listing import run_listing_journeys
from mfw_trx_sort import run_sort_journeys

root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve()
out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Chromium injected real UI; isolated synthetic storage; not Android or installed PWA'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def ok(label,**kw):
 report['checks'].append({'label':label,**kw});print('PASS '+label,flush=True);save()
def market(p,view):
 source=p.locator(f'.r251032-market-nav [data-r24-view="{view}"]')
 section(p,source,'tap')
 assert source.get_attribute('aria-pressed')=='true'
 group='sell' if view in ('sell','loans') else 'activity' if view in ('negotiations','history','reports') else 'buy'
 assert p.locator('[data-mfw-trx-primary]:visible').count()==3
 assert p.locator(f'[data-mfw-trx-primary="{group}"][aria-pressed="true"]:visible').count()==1
def measure(p):
 return p.locator('[data-r257-discovery] .r23-player-list').evaluate("""list=>{
 const rc=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
 const rows=[...list.querySelectorAll(':scope > [data-r257-discovered]')];
 let overlap=0,outside=0,under44=0,buttonsUnder44=0,buttons=0,minHeight=Infinity,maxHeight=0;
 for(let i=0;i<rows.length;i++){
  const row=rows[i],r=rc(row),c=rc(row.querySelector('p')),bs=[...row.querySelectorAll('button')].map(rc);
  if(i&&r.y<rc(rows[i-1]).bottom-.5)overlap++;
  if([c,...bs].some(b=>b.y<r.y-.5||b.bottom>r.bottom+.5||b.x<r.x-.5||b.right>r.right+.5))outside++;
  if(r.h<43.9)under44++;
  buttonsUnder44+=bs.filter(b=>b.h<43.9||b.w<43.9).length;buttons+=bs.length;
  minHeight=Math.min(minHeight,r.h);maxHeight=Math.max(maxHeight,r.h);
 }
 return {count:rows.length,viewportHeight:list.clientHeight,scrollHeight:list.scrollHeight,overflowX:list.scrollWidth-list.clientWidth,overlap,outside,under44,buttons,buttonsUnder44,minHeight,maxHeight};
 }""")
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=b.version
  for lang,w,he,theme,menus in [('en',732,292,'compact','expanded'),('ro',800,360,'classic','collapsed')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,'mf.interface.sidebar.v1':menus,'mf.interface.section-sidebar.v1':menus})
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Scouting QA',seed:42,color:'#15803d'});let s=make();for(const o of C.market(s).offers.filter(x=>x.clubId&&x.canBuy).slice(0,8)){s=C.commandCurrent(s,{type:'market-propose',proposal:{type:'market-buy',mode:'expand',id:o.player.id,out:null,quote:o.quote,years:1,negotiation:{version:1,feePercent:85,wagePercent:100}}});}if(C.market(s).evolution.threads.length!==8)throw Error('Missing real negotiation fixtures');localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(make()));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    navigate(p,'market','tap')
    before=raw(p)
    # TRX: Buy defaults to all published club and free-agent offers.
    assert p.locator('[data-r24-view="all"][aria-pressed="true"]').count()==1
    assert p.locator('[data-mfw-trx-primary="buy"][aria-pressed="true"]:visible').count()==1
    # AX05: recruitment goal uses quoted fee, OVR improvement or age only.
    goal=p.locator('[data-r24104-market-goal]')
    goal.wait_for(state='attached')
    assert goal.locator('option').count()==4
    expected=p.evaluate("""k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k)),v=C.market(s);return v.offers.filter(o=>o.player.age<=23).map(o=>o.player.id).sort();}""",h.SLOT_KEYS[0])
    # Choose through the real filter menu if compact landscape hides the trigger.
    shortcut=p.locator('[data-mfw128-shortcut="filters"]:visible')
    if shortcut.count():
     shortcut.tap()
     filt=p.locator('dialog[data-mfw-cx1-menu="filters"][open]')
     filt.wait_for()
     trigger=filt.locator('[data-r24104-market-goal] + .r251031-picker-trigger:visible')
     if not trigger.count():
      # Menu copies the native filter's labelled route rather than the select.
      trigger=filt.get_by_role('button',name='Recruitment goal' if lang=='en' else 'Obiectiv recrutare',exact=False)
     trigger.first.tap()
    else:
     p.locator('[data-r24104-market-goal] + .r251031-picker-trigger:visible').tap()
    picker=p.locator('dialog.r251031-picker[open]')
    picker.get_by_role('button',name='U23',exact=True).tap()
    assert sorted(p.locator('[data-r24-target]').evaluate_all('es=>es.map(e=>e.dataset.r24Target)'))==expected
    assert raw(p)==before
    # Return to all offers via the same filter route for subsequent existing tests.
    shortcut=p.locator('[data-mfw128-shortcut="filters"]:visible')
    if shortcut.count():
     shortcut.tap()
     filt=p.locator('dialog[data-mfw-cx1-menu="filters"][open]')
     trigger=filt.locator('[data-r24104-market-goal] + .r251031-picker-trigger:visible')
     if not trigger.count():trigger=filt.get_by_role('button',name='Recruitment goal' if lang=='en' else 'Obiectiv recrutare',exact=False)
     trigger.first.tap()
    else:
     p.locator('[data-r24104-market-goal] + .r251031-picker-trigger:visible').tap()
    p.locator('dialog.r251031-picker[open]').get_by_role('button',name='All offers' if lang=='en' else 'Toate ofertele',exact=True).tap()
    assert raw(p)==before
    ok(lang+' AX05 U23 actual offers, no career write')
    for view in ('all','club','negotiations','free','sell','loans','watch','history','reports','scouting'):
     market(p,view)
     if view=='sell':
      own=p.evaluate("k=>MFR23Career.user(MFR23Career.unpack(localStorage.getItem(k))).players.map(p=>p.id).sort()",h.SLOT_KEYS[0])
      assert p.locator('[data-mfw-trx-own]').evaluate_all('es=>es.map(e=>e.dataset.mfwTrxOwn).sort()')==own
     if view=='negotiations':
      rows=p.locator('[data-mfw112-thread]:visible')
      assert rows.count()==8
      assert rows.evaluate_all("""es=>es.every(e=>{const r=e.getBoundingClientRect();return r.height>=44&&[...e.children].filter(c=>c.getClientRects().length).every(c=>{const q=c.getBoundingClientRect();return q.top>=r.top-1&&q.bottom<=r.bottom+1})})""")
     if view=='history':
      history=p.locator('.r251032-market-body > #r24121-market-history')
      history.wait_for()
      assert history.evaluate("e=>!e.closest('dialog')&&!e.classList.contains('r24112-launcher')")
      assert p.locator('.r251032-market-body > [data-r247d2-ai-history]').count()==1
      assert p.locator('#r23-panel dialog[open]').count()==0
     if view=='watch':
      empty=p.locator('[data-mfw-market-empty="watch"]:visible')
      empty.wait_for()
      assert p.locator('[data-ax05-watch]:visible').count()==0
      empty.locator('[data-r24121-context="market"]').tap()
      assert p.locator('.r251032-market-nav [data-r24-view="all"]').get_attribute('aria-pressed')=='true'
     if view=='reports' and not p.locator('[data-r247d-report]').count():
      empty=p.locator('[data-mfw-market-empty="reports"]:visible')
      empty.wait_for()
      empty.locator('[data-r24121-context="market"]').tap()
      assert p.locator('.r251032-market-nav [data-r24-view="all"]').get_attribute('aria-pressed')=='true'
     assert raw(p)==before
    ok(lang+' empty watchlist and available report routes, no career write')
    g=measure(p)
    assert g['count']>=10 and g['scrollHeight']>g['viewportHeight'],g
    assert g['overlap']==g['outside']==g['under44']==g['buttonsUnder44']==0 and g['overflowX']<=2,g
    p.screenshot(path=str(out.parent/f'scouting-{lang}.png'))
    ok(lang+' all ten Market views via three destinations, populated negotiations, no clipped scouting rows',viewport=[w,he],menus=menus,**g)
    row=p.locator('[data-r257-discovered]').first;ident=row.get_attribute('data-r257-discovered')
    old=state(p)
    row.locator('[data-r23-act="market-watch"]').tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=state(p)
    assert new['rev']==old['rev']+1 and new['finance']==old['finance']
    assert raw(p)[1:]==before[1:]
    assert ident in p.evaluate('k=>MFR23Career.market(MFR23Career.unpack(localStorage.getItem(k))).watch',h.SLOT_KEYS[0])
    watched=raw(p)
    row=p.locator(f'[data-r257-discovered="{ident}"]')
    row.locator('[data-r24121-context="offer"]').tap()
    d=p.locator('dialog[open]').last;d.wait_for()
    assert d.get_attribute('aria-label')
    assert raw(p)==watched
    d.locator(':scope > header > button').tap();d.wait_for(state='hidden')
    market(p,'scouting')
    row=p.locator(f'[data-r257-discovered="{ident}"]');old=state(p)
    row.locator('[data-r23-act="market-watch"]').tap()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=state(p)
    assert new['rev']==old['rev']+1 and new['finance']==old['finance']
    assert ident not in p.evaluate('k=>MFR23Career.market(MFR23Career.unpack(localStorage.getItem(k))).watch',h.SLOT_KEYS[0])
    assert raw(p)[1:]==before[1:]
    listing=p.locator('[data-r257-discovery] .r23-player-list')
    last=listing.locator('[data-r257-discovered]').last
    last.scroll_into_view_if_needed()
    box=last.bounding_box();lb=listing.bounding_box()
    assert box['y']>=lb['y']-1 and box['y']+box['height']<=lb['y']+lb['height']+1
    assert listing.evaluate('e=>e.scrollTop')>0
    ok(lang+' watch, real offer, remove, last row reachable; finance and other slots unchanged')
   finally:ctx.close()
  run_sort_journeys(b,root,h,report,ok)
  run_listing_journeys(b,root,h,report,ok)
  run_transfer_journeys(b,root,h,report,ok)
  b.close()
 assert not report['errors'],report['errors']
 report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
