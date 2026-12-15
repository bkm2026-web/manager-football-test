import re
"""Owner screenshot defects: landscape match heading and flattened U20 navigation.
Actual injected UI; read-only navigation + real promotion cancel. No Android claim."""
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
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def visible(p,selector):return p.locator(selector+':visible')
def nav(p,tab):
 navigate(p,tab,'tap')
def touch_swipe(ctx,p,scroll,direction):
 # Trusted Chromium touch input; no scrollTop assignment or scrollIntoView for the scroll test.
 box=scroll.bounding_box();x=box['x']+box['width']*.60
 low=box['y']+30;high=box['y']+box['height']-12
 assert high-low>=35,box
 start,end=(high,low) if direction=='down' else (low,high)
 cdp=ctx.new_cdp_session(p)
 try:
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':start,'id':1}]})
  for i in range(1,9):
   cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':start+(end-start)*i/8,'id':1}]})
   p.wait_for_timeout(25)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 finally:cdp.detach()
 p.wait_for_timeout(200)
def scroll_metrics(scroll):
 return scroll.evaluate("""e=>{const b=e.getBoundingClientRect(),h=e.querySelector('thead th').getBoundingClientRect(),rows=[...e.querySelectorAll('tbody tr')];const academy=e.closest('#r252-academy').getBoundingClientRect();return {top:e.scrollTop,max:e.scrollHeight-e.clientHeight,height:e.clientHeight,academyHeight:academy.height,ratio:e.clientHeight/academy.height,fullyVisible:rows.filter(r=>{const t=r.getBoundingClientRect();return t.top>=b.top+h.height-1&&t.bottom<=b.bottom+1}).length,lastVisible:rows.at(-1).getBoundingClientRect().bottom<=b.bottom+1&&rows.at(-1).getBoundingClientRect().top>=b.top+h.height-1,headerTop:h.top,outer:e.closest('.mfw-rule3-academy-tabs').querySelector(':scope > .r251032-pages-body').scrollTop};}""")
def check_match(p,tag):
 room=visible(p,'.mfw-rule3-prematch');room.wait_for()
 title=room.locator('.mfw-rule3-match-title > .mfw-match-heading-copy > span:first-child')
 assert title.inner_text().strip(),tag
 broken=title.evaluate("""e=>{const t=e.firstChild;if(!t||t.nodeType!==3)return ['missing title text'];const re=/\\S+/g,out=[];for(const m of t.textContent.matchAll(re)){const r=document.createRange();r.setStart(t,m.index);r.setEnd(t,m.index+m[0].length);if(r.getClientRects().length>1)out.push(m[0]);}return out;}""")
 assert not broken,(tag,broken,title.inner_text())
 assert room.locator('.mfw-rule3-match-title > .r251042-brand-mark').count()==0
 buttons=room.locator('.mfw126-commands > button');assert buttons.count()==3
 for b in buttons.all()+room.locator('.mfw-rule3-match-tools > button').all():
  h.in_view(h.geometry(b),tag+' match button');assert b.bounding_box()['height']>=43.9
 g=h.geometry(room.locator(':scope > .r24102-board'));assert g['overflowX']<=2,g
 p.screenshot(path=str(out.parent/(tag+'.png')))
 report['checks'].append({'screen':tag,'title':title.inner_text(),'board':g})
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,'mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'})
   attach_responsive_audit(p,root,report)
   try:
    # Generate a league and an actual eligible cup fixture via the real commands.
    calendar_expected=p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Q',seed:42,color:'#15803d'}),go=(s,type,p={})=>C.commandCurrent(s,{type,...p});let s=make();while(!C.fixture(s))s=go(go(s,'bye'),'next');let cup=s;while(cup.phase==='ready'){cup=go(C.fixture(cup)?go(cup,'kickoff',{mode:'full'}):go(cup,'bye'),'next');}const kind=C.worldNavigation(cup).next[0];if(!kind)throw Error('Missing actual cup');cup=go(cup,'cup-open',{kind});if(!C.cupFixture(cup))throw Error('Missing user cup fixture');localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(cup));window.dispatchEvent(new StorageEvent('storage',{key:null}));return C.calendar(s);}""",h.SLOT_KEYS)
    before=raw(p)
    # R22 entry: visible recovery for local and cloud-only returning users.
    old_keys=['manager-fotbal-v1','manager-fotbal-v2']+['manager-fotbal-v2-s'+str(i) for i in range(2,7)]
    old_before=p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',old_keys)
    help_button=p.locator('#r23-entry .r24112-entry-help')
    help_button.tap()
    help_dialog=p.locator('#r23-entry dialog.r24112-menu-dialog[open]')
    recovery=help_dialog.locator('[data-mfw-r22-recovery]')
    assert recovery.is_visible()
    link=recovery.locator('[data-mfw-r22-open]')
    assert link.get_attribute('href')=='./index.html?recovery=1'
    assert link.inner_text()==('Deschide recuperarea R22' if lang=='ro' else 'Open R22 recovery')
    assert 'nu este convertită automat' in recovery.inner_text() if lang=='ro' else 'not automatically converted' in recovery.inner_text()
    help_dialog.locator('header button').tap()
    help_dialog.wait_for(state='hidden')
    assert raw(p)==before
    assert p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',old_keys)==old_before
    report['checks'].append({'screen':lang+'-r22-recovery-entry','status':'PASS','navigation':'link inspected, not historical boot'})
    # CX4: actual settings, three-step founder, and manage list on the start screen.
    launch=p.locator('[data-mfw-cx4-settings-launch]')
    launch.wait_for()
    launch.tap()
    settings=p.locator('dialog[data-mfw-cx4-settings][open]')
    settings.wait_for()
    assert settings.locator('[data-mfw-cx4-settings-row]').count()==3
    settings.locator('[data-mfw-cx4-settings-row="mf-language"]').tap()
    picker=p.locator('dialog.r251032-global-picker[data-r251041-select="mf-language"][open]')
    picker.wait_for()
    picker.locator(f'[data-r251032-value="{lang}"]').tap()
    picker.wait_for(state='hidden')
    assert raw(p)==before
    hero=p.locator('#r23-entry .mfw-entry-brand');title=hero.locator('h1');h.in_view(h.geometry(title),'MFW brand title')
    ratio=hero.bounding_box()['width']/(hero.bounding_box()['width']+p.locator('#r23-entry .r249-careers').bounding_box()['width'])
    assert .45<=ratio<=.55,ratio
    assert p.locator('#r23-entry [data-r23-slot]').count()==3
    p.screenshot(path=str(out.parent/(lang+'-brand1-entry.png')))
    p.locator('#r23-entry [data-r23-slot="3"]').tap()
    founder=p.locator('#r23-found[data-mfw-cx4-founder]')
    founder.wait_for()
    assert founder.locator('[data-r2411-step]').evaluate_all('els=>els.map(e=>e.dataset.r2411Step)')==['identity','badge','kits']
    founder.locator('[data-r2411-step="badge"]').tap()
    assert founder.locator('[data-r2411-section="badge"]').is_visible()
    assert founder.locator('[data-r2411-section="colors"]').is_visible()
    founder.locator('[data-r2411-step="kits"]').tap()
    assert founder.locator('[data-r2411-section="kits"]').is_visible()
    founder.locator('[data-r2411-step="identity"]').tap()
    h.in_view(h.geometry(founder.locator('button[type="submit"]')),'CX5 create career')
    assert founder.locator('button[type="submit"]').bounding_box()['height']>=43.9
    p.screenshot(path=str(out.parent/(lang+'-cx4-founder.png')))
    p.locator('#r23-panel > .r23-top [data-r23-act="close"]').tap()
    assert raw(p)==before
    p.locator('#r23-entry [data-r23-manage-slot="1"]').tap()
    manage=p.locator('.r251032-manage')
    manage.wait_for()
    assert manage.locator('[data-mfw-cx4-manage-list] > article').count()==4
    assert manage.get_attribute('data-mfw-ucx-career') is not None
    assert manage.locator('[data-mfw-ucx-action]').evaluate_all('es=>es.map(e=>e.dataset.mfwUcxAction)')==['export','cloud','restart','delete']
    assert manage.locator('[data-mfw-ucx-google]').is_visible()
    assert manage.locator('[data-mfw-cx4-manage-list]').evaluate("""e=>{const r=e.closest('.r251032-pages-body').getBoundingClientRect();return [...e.querySelectorAll('article > button')].every(b=>{const q=b.getBoundingClientRect();return q.height>=43.9&&q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.left>=r.left-1&&q.right<=r.right+1;});}"""),'Career actions must fit without scrolling'
    assert manage.locator('.r251032-section-rail').evaluate('e=>e.scrollHeight<=e.clientHeight+2'),'Career rail must fit'
    assert manage.locator('[data-r251032-page-button]').count()<=3
    p.screenshot(path=str(out.parent/(lang+'-cx4-manage.png')))
    p.locator('#r23-panel > .r23-top [data-r23-act="close"]').tap()
    assert raw(p)==before
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    assert p.locator('.r251032-career-rail:visible').count()==0
    p.locator('[data-mfw128-shortcut="main"]').tap()
    menu=p.locator('dialog[data-mfw-cx1-menu="main"][open]');menu.wait_for()
    options=menu.locator('.mfw-cx1-menu-list > button')
    assert menu.evaluate('e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)')>=16
    assert options.evaluate_all('es=>es.every(e=>parseFloat(getComputedStyle(e).borderTopLeftRadius)>=10)')
    keys=options.evaluate_all('els=>els.map(e=>e.dataset.mfw128Option)')
    assert keys==['home','match','squad','table','market','finance','club','messages','export','settings','close'],keys
    assert menu.locator('.mfw-cx5-menu-cue').inner_text().strip().startswith('11')
    assert menu.locator('.mfw-cx2-menu-group').count()==3
    rects=options.evaluate_all("""els=>els.map(e=>{const r=e.getBoundingClientRect(),g=e.parentElement.getBoundingClientRect();return {x:r.x,y:r.y,h:r.height,w:r.width,col:Number(e.dataset.mfwNavColumn),row:Number(e.dataset.mfwNavRow),visible:r.left>=g.left-1&&r.right<=g.right+1&&r.top>=g.top-1&&r.bottom<=g.bottom+1}})""")
    assert all(r['h']>=43.9 and r['w']>=44 and r['visible'] for r in rects),rects
    for col in (1,2,3):
     group=[r for r in rects if r['col']==col]
     assert len(group)==(4 if col<3 else 3),group
     assert all(abs(r['x']-group[0]['x'])<=1 for r in group),group
     assert all(group[i]['y']>=group[i-1]['y']+43 for i in range(1,len(group))),group
    assert rects[4]['x']>=rects[0]['x']+rects[0]['w']-1 and rects[8]['x']>=rects[4]['x']+rects[4]['w']-1,rects
    assert menu.locator('[data-mfw-nav-grouped]').evaluate('e=>getComputedStyle(e).gridTemplateColumns.split(" ").length')==3
    menu.locator('[data-mfw128-option="home"]').focus()
    p.keyboard.press('ArrowRight')
    assert menu.locator('[data-mfw128-option="market"]').evaluate('e=>document.activeElement===e')
    p.screenshot(path=str(out.parent/(lang+'-cx1-main-menu.png')))
    menu.locator('header button').tap();menu.wait_for(state='hidden')
    assert raw(p)==before
    p.locator('[data-mfw128-shortcut="main"]').tap()
    menu=p.locator('dialog[data-mfw-cx1-menu="main"][open]')
    menu.locator('[data-mfw128-option="settings"]').tap()
    settings=p.locator('dialog[data-mfw-cx4-settings][open]');settings.wait_for()
    assert settings.locator('[data-mfw-cx4-settings-row]').count()==3
    settings.locator('header button').tap()
    assert raw(p)==before
    # CX-HOME: nine live destinations, at most three distinct priority actions,
    # no obsolete cards, and a real quiet state when no urgent action exists.
    nav(p,'home');home=p.locator('[data-mfw-home-studio]');home.wait_for()
    assert home.locator('[data-mfw-home-tile="match"][data-r23-tab="match"]:visible').count()==1
    tiles=home.locator(':scope > button[data-mfw-home-tile]')
    assert tiles.count()==9
    assert tiles.evaluate_all('es=>es.map(e=>e.dataset.mfwHomeTile)')==['match','league','squad','finance','market','inbox','campus','academy','staff']
    assert tiles.evaluate_all('es=>es.map(e=>e.dataset.mfwHomeGroup)')==['sport']*3+['business']*3+['development']*3
    assert home.locator('.r24121-priority').count()<=3
    topics=home.locator('[data-ax12-priority]').evaluate_all('es=>es.map(e=>e.dataset.ax12Priority)')
    assert len(topics)<=3 and len(topics)==len(set(topics))
    assert home.locator('[data-mfw-home-tile="staff"][data-ax12-home-mode]').count()==1
    total=int(home.locator('[data-mfw-home-tile="inbox"][data-ax12-priority-total]').get_attribute('data-ax12-priority-total'))
    assert total>=len(topics)
    assert home.locator(':scope > .mfw-home-active-priorities').count()==1
    assert home.locator(':scope > .r23-card').count()==1
    assert int(home.locator('[data-mfw-home-priority-count]').get_attribute('data-mfw-home-priority-count'))==len(topics)
    assert home.locator('.mfw-home-priority-clear').count()==int(total==0)
    assert home.locator('.mfw-cx2-home-row, .r24112-home-card').count()==0
    assert all(t not in ('market','cup-result') for t in topics)
    expected=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),f=C.finance(s),ps=C.user(s).players,o=C.overview(s),own=C.table(s).find(x=>x.id===C.USER);return {rank:o.rank,points:own?.pts??0,available:ps.filter(x=>C.availability(s,x.id).eligible).length,squad:ps.length,after:Math.max(0,f.balance+f.periodIncome-f.reserve),shortfall:Math.max(0,f.reserve-f.balance-f.periodIncome)};}""",h.SLOT_KEYS[0])
    for key,value in expected.items():
     attr='data-uat13-'+key
     actual=home.locator(f'[{attr}]').get_attribute(attr)
     # A newly founded club has no official rank until the first result.
     if key=='rank' and value is None:assert actual==''
     else:assert int(actual)==value
    assert raw(p)==before
    p.screenshot(path=str(out.parent/(lang+'-cx2-home.png')))
    nav(p,'messages')
    inbox=p.locator('[data-mfw-cx2-inbox]');inbox.wait_for()
    rows=inbox.locator('[data-r247d-message]')
    unread=inbox.locator('[data-r247d-message][data-mfw-cx2-read="false"]').count()
    inbox.locator('[data-mfw-cx2-inbox-filter="unread"]').tap()
    assert inbox.locator('[data-r247d-message]:visible').count()==unread
    inbox.locator('[data-mfw-cx2-inbox-filter="read"]').tap()
    assert inbox.locator('[data-r247d-message]:visible').count()==rows.count()-unread
    inbox.locator('[data-mfw-cx2-inbox-filter="all"]').tap()
    assert inbox.locator('[data-r247d-message]:visible').count()==rows.count()
    assert inbox.locator('[data-mfw-cx2-inbox-filter]').count()==3
    if inbox.get_attribute('data-mfw-inbox-cx') is not None:
     rail=inbox.locator('[data-mfw-inbox-rail]')
     assert rail.evaluate("""e=>{const r=e.getBoundingClientRect(),items=[...e.querySelectorAll('button')].filter(b=>b.getClientRects().length&&!b.closest('dialog'));return e.scrollHeight<=e.clientHeight+2&&items.every(b=>{const q=b.getBoundingClientRect();return q.height>=24&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;});}"""),'Inbox rail must fit without scroll'
     assert int(rail.locator('[data-mfw-cx2-inbox-filter="all"] small').inner_text())==rows.count()
     assert int(rail.locator('[data-mfw-cx2-inbox-filter="unread"] small').inner_text())==unread
     assert int(rail.locator('[data-mfw-cx2-inbox-filter="read"] small').inner_text())==rows.count()-unread
     assert inbox.locator('[data-mfw-inbox-sort]').evaluate_all('es=>es.map(e=>e.dataset.mfwInboxSort)')==['date','message','status']
     official=rows.evaluate_all("""es=>Object.fromEntries(es.map(e=>[e.dataset.r247dMessage,[e.dataset.mfwInboxRecord,e.dataset.mfwCx2Read,e.querySelector('[data-r24121-date]')?.dataset.r24121Date]]))""")
     assert rows.evaluate_all("""es=>es.every(e=>{const x=JSON.parse(e.dataset.mfwInboxRecord),day=Number(e.querySelector('[data-r24121-date]').dataset.r24121Date),cell=e.querySelector('.mfw-cx2-message-line [data-field=date]');return x.date===day&&cell.textContent===e.querySelector('[data-r24121-date]').textContent;})"""),'Visible date must match stored sporting date'
     for field in ('date','message','status'):
      b=inbox.locator('[data-mfw-inbox-sort="'+field+'"]')
      for _ in range(2):
       b.tap()
       direction=b.get_attribute('data-mfw-trx-direction')
       assert rows.evaluate_all("""(es,args)=>{const a=es.map(e=>JSON.parse(e.dataset.mfwInboxRecord)[args.field]??null),known=a.filter(v=>v!==null&&v!==''),sign=args.dir==='asc'?1:-1,c=new Intl.Collator(args.lang,{numeric:true,sensitivity:'base'});return a.slice(0,known.length).every((v,i)=>v===known[i])&&known.slice(1).every((v,i)=>sign*(typeof v==='number'?known[i]-v:c.compare(String(known[i]),String(v)))<=0);}""",{'field':field,'dir':direction,'lang':lang}),(field,direction)
     assert rows.evaluate_all("""es=>Object.fromEntries(es.map(e=>[e.dataset.r247dMessage,[e.dataset.mfwInboxRecord,e.dataset.mfwCx2Read,e.querySelector('[data-r24121-date]')?.dataset.r24121Date]]))""")==official
     assert raw(p)==before,'Sorting messages must not mark them read or advance the career'
    p.screenshot(path=str(out.parent/(lang+'-cx2-inbox.png')))
    assert raw(p)==before
    nav(p,'home')
    home.locator('[data-ax12-home-mode]').tap()
    mode=p.locator('[data-ax12-mode]:visible')
    mode.wait_for()
    tools=mode.locator('xpath=ancestor::section[@id="r24101-tools"][1]')
    assert tools.locator('[data-r247d-captain]').count()==1
    captain_info=tools.locator('.mfw-cx3-info').first
    assert captain_info.locator('summary').inner_text()==('Ce rol are căpitanul?' if lang=='ro' else 'What does the captain do?')
    assert not captain_info.evaluate('e=>e.open')
    captain_info.locator('summary').tap()
    assert captain_info.evaluate('e=>e.open')
    assert '106%' in captain_info.inner_text()
    captain_info.locator('summary').tap()
    # FR01D: the details are a real modal. Return through its visible Back,
    # never try tapping the inert main navigation behind a modal.
    for _ in range(3):
     dialogs=p.locator('#r23-panel dialog.r24112-dialog[open]')
     if not dialogs.count():break
     key=dialogs.last.get_attribute('data-r24112-key')
     top=p.locator(f'#r23-panel dialog[data-r24112-key="{key}"]')
     top.locator(':scope > header > button').tap()
     top.locator('xpath=self::dialog[@open]').wait_for(state='hidden')
    assert p.locator('#r23-panel dialog.r24112-dialog[open]').count()==0
    assert raw(p)==before
    nav(p,'finance')
    finance=p.locator('[data-r24-finance]')
    finance.wait_for()
    sections=finance.locator('[data-r251032-pages="finance:main"]')
    section(p,sections.locator('[data-r251032-page-button="1"]'),'tap')
    nav(p,'home')
    # FLOW-02 deliberately separates overview entry from due-date navigation.
    home.locator('[data-mfw-home-tile="finance"][data-r24121-context="finance"][data-r24121-id="summary"]').tap()
    summary=finance.locator('.r24120-finance-summary:visible')
    summary.wait_for()
    assert sections.locator('[data-r251032-page-button="0"]').get_attribute('aria-selected')=='true'
    assert summary.locator('[data-uat12-cash]:visible').count()==1
    assert summary.evaluate('e=>e===document.activeElement||e.contains(document.activeElement)')
    due=p.locator('[data-r24121-due]:visible')
    due.wait_for()
    assert raw(p)==before
    scroll=sections.locator(':scope > .r251032-pages-body')
    assert scroll.evaluate('e=>e.scrollTop')<=1
    breakdown=finance.locator('.mfw-uat12-breakdown').first
    facts=breakdown.locator('dl.r24131-due-breakdown > div')
    assert facts.count()>=2
    assert all(not f.is_visible() for f in facts.all()),'Collapsed finance facts must remain hidden'
    breakdown.locator('summary').tap()
    assert breakdown.get_attribute('open') is not None
    assert all(f.is_visible() for f in facts.all()),'Expanded recurring costs and income must be visible on mobile'
    assert all(f.locator('dt').inner_text().strip() and f.locator('dd').inner_text().strip() for f in facts.all()),'Empty finance fact'
    scroll.evaluate('e=>e.scrollTop=0')
    needs_scroll=scroll.evaluate('e=>e.scrollHeight>e.clientHeight+2')
    if needs_scroll:
     touch_swipe(ctx,p,scroll,'down')
     distance=scroll.evaluate('e=>e.scrollTop')
     assert distance>0,('finance touch scroll',distance)
     facts.last.scroll_into_view_if_needed()
    else:
     distance=0
     assert breakdown.evaluate("""e=>{const b=e.closest('.r251032-pages-body').getBoundingClientRect();return [...e.querySelectorAll('dl > div')].every(n=>{const q=n.getBoundingClientRect();return q.height>0&&q.top>=b.top-1&&q.bottom<=b.bottom+1&&q.left>=b.left-1&&q.right<=b.right+1;});}"""),'Finance facts must be fully visible if no scroll is required'
    assert all(f.is_visible() for f in facts.all())
    breakdown.locator('summary').scroll_into_view_if_needed()
    breakdown.locator('summary').tap()
    assert breakdown.get_attribute('open') is None
    assert all(not f.is_visible() for f in facts.all()),'Closing recurring costs must restore compact summary'
    assert raw(p)==before
    detail=finance.locator('[data-mfw-finance-detail]')
    detail.scroll_into_view_if_needed()
    assert detail.is_visible()
    detail.tap()
    fd=p.locator('dialog[data-r24112-key="finance:detail"][open]')
    fd.wait_for()
    fd.locator(':scope > header > button').tap()
    fd.wait_for(state='hidden')
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-uat-mobile-finance','touchScroll':distance,'neededScroll':needs_scroll,'detailReachable':True,'readOnly':True})
    section(p,sections.locator('[data-r251032-page-button="1"]'),'tap')
    ledger=finance.locator('.r24120-finance-ledger')
    ledger.wait_for()
    entries=ledger.locator('[data-mfw-cx3-ledger-entry]')
    for key in ['income','expense','all']:
     ledger.locator(f'[data-mfw-cx3-ledger-filter="{key}"]').tap()
     expected=entries.count() if key=='all' else ledger.locator(f'[data-mfw-cx3-ledger-entry="{key}"]').count()
     assert ledger.locator('[data-mfw-cx3-ledger-entry]:visible').count()==expected
    p.screenshot(path=str(out.parent/(lang+'-cx3-finance.png')))
    assert raw(p)==before
    nav(p,'match');check_match(p,lang+'-league')
    # CC1 uses real current-career data and exactly three main destinations.
    nav(p,'table');center=visible(p,'.mfw-cc1-center');center.wait_for()
    primary=center.locator('.mfw-cc1-primary > button')
    assert primary.count()==3
    assert primary.evaluate_all('els=>els.map(e=>e.dataset.mfw129Value)')==['season','competitions','calendar']
    assert center.locator('[data-mfw-cc1-season="1"]').count()==1
    assert center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="senior"]').count()==1
    assert center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="national"]').count()==1
    assert center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="youth"]').count()==1
    assert center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="club-world"]').count()==0
    assert center.locator('[data-mfw-cc1-next][data-fixture-id]').count()==1
    for b in primary.all():h.in_view(h.geometry(b),'CC1 primary');assert b.bounding_box()['height']>=(24 if center.get_attribute('data-mfw-comp-cx') is not None else 43.5)
    p.screenshot(path=str(out.parent/(lang+'-cc1-season.png')))
    center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="senior"]').tap()
    center.locator('.mfw129-table-wrap').wait_for()
    assert center.locator('.mfw129-levels > button').count()==3
    assert center.locator('[data-mfw129-row]').count()>0
    if center.get_attribute('data-mfw-comp-cx') is not None:
     navrail=center.locator('.mfw-cc1-navigation')
     assert navrail.evaluate("""e=>{const r=e.getBoundingClientRect(),a=[...e.querySelectorAll('button')];return a.length===6&&e.scrollHeight<=e.clientHeight+2&&a.every(n=>{const b=n.getBoundingClientRect();return b.height>=24&&b.top>=r.top-1&&b.bottom<=r.bottom+1&&b.left>=r.left-1&&b.right<=r.right+1;});}"""),'Competition rail scrolls or clips'
     table=center.locator('table[data-mfw-comp-sorted]')
     assert table.locator('[data-mfw-comp-sort]').evaluate_all('es=>es.map(e=>e.dataset.mfwCompSort)')==['rank','name','p','w','d','l','gf','ga','gd','pts']
     official=table.locator('tbody tr').evaluate_all("""es=>Object.fromEntries(es.map(e=>[e.dataset.mfw129Row,[e.cells[0].textContent,e.dataset.r24106Zone,e.dataset.mfwCompRecord]]))""")
     for field in ('name','p','w','d','l','gf','ga','gd','pts','rank'):
      button=table.locator('[data-mfw-comp-sort="'+field+'"]')
      for _ in range(2):
       button.tap()
       direction=button.get_attribute('data-mfw-trx-direction')
       assert table.locator('tbody tr').evaluate_all("""(es,args)=>{const a=es.map(e=>JSON.parse(e.dataset.mfwCompRecord)[args.field]??null),known=a.filter(v=>v!==null),sign=args.dir==='asc'?1:-1,c=new Intl.Collator(args.lang,{numeric:true,sensitivity:'base'});return a.slice(0,known.length).every((v,i)=>v===known[i])&&known.slice(1).every((v,i)=>sign*(typeof v==='number'?known[i]-v:c.compare(String(known[i]),String(v)))<=0);}""",{'field':field,'dir':direction,'lang':lang}),(field,direction)
     assert table.locator('tbody tr').evaluate_all("""es=>Object.fromEntries(es.map(e=>[e.dataset.mfw129Row,[e.cells[0].textContent,e.dataset.r24106Zone,e.dataset.mfwCompRecord]]))""")==official
     assert raw(p)==before,'Sorting changed the career'
    standings=center.locator('.mfw129-table-wrap')
    density=center.evaluate("""e=>{const full=e.getBoundingClientRect().height,area=e.querySelector('.mfw129-content').getBoundingClientRect().height,table=e.querySelector('.mfw129-table-wrap').getBoundingClientRect().height;return {content:area/full,table:table/full,full,area,tableHeight:table};}""")
    assert density['content']>=.70 and density['table']>=.65,density
    assert standings.evaluate('e=>e.scrollHeight>e.clientHeight')
    touch_swipe(ctx,p,standings,'down')
    assert standings.evaluate('e=>e.scrollTop')>0
    touch_swipe(ctx,p,standings,'up')
    report['checks'].append({'screen':lang+'-uat-mobile-standings','density':density,'touchScroll':True})
    club_link=center.locator('tr[data-mfw129-row] [data-ax11-club]').first
    club_id=club_link.get_attribute('data-ax11-club')
    club_link.tap()
    profile=center.locator('[data-ax11-profile]')
    assert profile.is_visible() and profile.get_attribute('data-ax11-profile')==club_id
    assert profile.get_attribute('data-ax11-season')=='1'
    assert profile.locator('[data-ax11-back]').bounding_box()['height']>=43.9
    assert profile.locator('[data-ax11-result]').count()<=5
    assert profile.locator('[data-ax11-next]').count()<=1
    assert not center.locator('.mfw129-table-wrap').is_visible()
    p.screenshot(path=str(out.parent/(lang+'-ax11-club.png')))
    profile.locator('[data-ax11-back]').tap()
    assert center.locator('.mfw129-table-wrap').is_visible()
    assert club_link.evaluate('e=>document.activeElement===e')
    assert raw(p)==before
    center.locator('[data-mfw129-action="view"][data-mfw129-value="matches"]').tap()
    center.locator('[data-mfw129-match]').first.wait_for()
    center.locator('[data-mfw129-choose]').tap()
    d=p.locator('dialog[data-r24112-key="competition:choose"][open]');d.wait_for()
    assert d.locator('[data-mfw-cc1-explore]').count()==1
    # Owner UAT: two columns for competition choices and adjacent primary actions.
    kinds=d.locator('.mfw129-chooser-kinds > button')
    assert kinds.count()>=2
    r1,r2=[h.geometry(kinds.nth(i)) for i in range(2)]
    assert abs(r1['top']-r2['top'])<=2 and r2['left']>r1['left'],(r1,r2)
    a=h.geometry(d.locator('[data-mfw129-action="apply"]'))
    b=h.geometry(d.locator('[data-mfw-cc1-explore]'))
    assert abs(a['top']-b['top'])<=2 and b['left']>a['left'] and min(a['height'],b['height'])>=43.5,(a,b)
    if he>=360:
     assert d.locator('[data-mfw129-action="apply"]').evaluate('e=>e.getBoundingClientRect().bottom<=e.closest(".r24112-dialog-content").getBoundingClientRect().bottom+2')
    d.locator('[data-mfw-cc1-explore]').tap()
    explorer=center.locator('[data-r245-explore]')
    explorer.wait_for()
    assert explorer.locator('[data-r245-club]').count()==0
    explorer.locator('label:has([data-r245-country]) .r251031-picker-trigger').tap()
    picker=p.locator('dialog.r251031-picker[open]')
    picker.wait_for()
    picker.locator('input[type="search"]').fill('AND')
    picker.get_by_role('button',name=re.compile(r'\(AND\)$')).tap()
    club_link=explorer.locator('[data-r245-row] [data-ax11-club]').first
    club_id=club_link.get_attribute('data-ax11-club')
    club_link.tap()
    profile=center.locator('[data-ax11-profile]')
    assert profile.get_attribute('data-ax11-profile')==club_id
    assert profile.locator('[data-ax11-roster="projectedRoster"]').count()==1
    details=profile.locator('[data-fr01-club-context]')
    details.locator('summary').tap()
    assert details.locator('[data-fr01-economy="projectedBaseline"]').is_visible()
    p.screenshot(path=str(out.parent/(lang+'-fr01-explorer.png')))
    profile.locator('[data-ax11-back]').tap()
    assert club_link.is_visible() and club_link.evaluate('e=>document.activeElement===e')
    assert raw(p)==before
    center.locator('[data-mfw129-action="explore-league"]').tap()
    assert center.locator('.mfw129-toolbar').is_visible()
    center.locator('.mfw-cc1-primary [data-mfw129-value="calendar"]').tap()
    assert center.locator('.mfw129-secondary > button').count()==3
    calendar=center.locator('#r24101-calendar');calendar.wait_for()
    assert center.locator('.mfw129-secondary > button').evaluate_all('els=>els.map(e=>e.dataset.mfw129Value)')==['calendar','timeline','deadlines']
    start,end=map(int,[calendar.get_attribute('data-mfw-cc2-from'),calendar.get_attribute('data-mfw-cc2-to')])
    assert 1<=start<=end<=365 and end-start<30
    assert all(start<=int(d)<=end for d in calendar.locator('.mfw-cc2-row').evaluate_all('els=>els.map(e=>e.dataset.mfwCc2Day)'))
    calendar.locator('[data-mfw129-action="calendar-period"]').last.tap()
    assert int(calendar.get_attribute('data-mfw-cc2-from'))==start+30
    calendar.locator('[data-mfw129-action="calendar-home"]').tap()
    assert int(calendar.get_attribute('data-mfw-cc2-from'))==start
    calendar.locator('[data-mfw129-action="calendar-full"][data-mfw129-value="1"]').tap()
    assert calendar.get_attribute('data-mfw-cc2-full')=='true'
    assert calendar.get_attribute('data-mfw-cc2-to')=='365'
    actual=calendar.locator('[data-mfw-cc2-has-fixture="true"]').evaluate_all('els=>els.map(e=>e.dataset.r24106Fixture)')
    expected=[f['id'] for f in calendar_expected if f.get('fixture')]
    assert actual==expected,(actual,expected)
    assert calendar.locator('[data-mfw-cc2-status="reserved"] .r24106-score b').all_inner_texts()==['—']*calendar.locator('[data-mfw-cc2-status="reserved"]').count()
    scroll=calendar.locator('.mfw-cc2-list')
    geometry=scroll.evaluate('e=>({height:e.clientHeight,range:e.scrollHeight-e.clientHeight,top:e.scrollTop})')
    assert geometry['height']>=44 and geometry['range']>0,geometry
    if geometry['height']>=77:
     touch_swipe(ctx,p,scroll,'down')
     p.wait_for_function('document.querySelector(".mfw-cc2-list").scrollTop>0')
     assert center.locator('[data-mfw129-content]').evaluate('e=>e.scrollTop')==0
    p.screenshot(path=str(out.parent/(lang+'-cc2-own.png')))
    center.locator('.mfw129-secondary [data-mfw129-value="timeline"]').tap()
    globalcal=center.locator('[data-mfw133-timeline]');globalcal.wait_for()
    globalcal.locator('[data-mfw129-action="calendar-full"][data-mfw129-value="1"]').tap()
    assert globalcal.get_attribute('data-mfw-cc2-full')=='true'
    assert globalcal.locator('[data-mfw133-status="reserved"] .r24106-score b').all_inner_texts()==['—']*globalcal.locator('[data-mfw133-status="reserved"]').count()
    center.locator('.mfw129-secondary [data-mfw129-value="deadlines"]').tap()
    center.locator('.mfw-cc2-deadlines .r24106-deadlines').wait_for()
    if center.locator('.mfw-cc2-deadlines [data-mfw129-value="registration"]').count():
     center.locator('.mfw-cc2-deadlines [data-mfw129-value="registration"]').tap()
     center.locator('#r24101-registration').wait_for()
     center.locator('.mfw-cc2-deadlines [data-mfw129-value="deadlines"]').tap()
    # The original due-date focus guarantee is retained at the explicit
    # calendar deadline, with a different previous Finance page (ledger).
    link=center.locator('.mfw-cc2-deadlines [data-r24121-context="finance"]')
    link.wait_for()
    expected_due=p.evaluate("k=>{const C=MFR23Career;return C.finance(C.unpack(localStorage.getItem(k))).nextDueDay}",h.SLOT_KEYS[0])
    link.tap()
    due=p.locator('[data-r24121-due]:visible')
    due.wait_for()
    assert int(due.get_attribute('data-uat12-due'))==expected_due
    assert sections.locator('[data-r251032-page-button="0"]').get_attribute('aria-selected')=='true'
    assert due.evaluate('e=>e===document.activeElement||e.contains(document.activeElement)')
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-finance-destinations','overviewFocus':True,'dueFocus':True,'readOnly':True})
    nav(p,'table')
    center.wait_for()
    center.locator('.mfw-cc2-deadlines .r24106-deadlines').wait_for()
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-cc2','confirmedFixtures':len(actual),'period':True,'readOnly':True})
    center.locator('.mfw-cc1-primary [data-mfw129-value="season"]').tap()
    center.locator('[data-mfw-cc1-season="1"]').wait_for()
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-cc1','primary':3,'readOnly':True})
    nav(p,'club');host=p.locator('[data-r251032-pages="club:workspace"]')
    rail=host.locator(':scope > .r251032-section-rail')
    if host.get_attribute('data-mfw-center-rail'):
     assert rail.locator('.r251032-page-nav:visible').count()==1
     assert rail.locator(':scope > .mfw128-shortcut:visible').count()==0
     source=rail.locator('[data-r251032-page-button="club:section:r252-academy"]')
     assert source.is_visible()
     p.screenshot(path=str(out.parent/(lang+'-cx1-club-menu.png')))
     source.tap()
    else:
     assert rail.locator('.r251032-page-nav:visible').count()==0
     rail.locator(':scope > .mfw128-shortcut').tap()
     menu=p.locator('dialog[data-mfw-cx1-menu="sections"][open]');menu.wait_for()
     assert menu.locator('[data-mfw128-option="club:section:r252-academy"]').count()==1
     p.screenshot(path=str(out.parent/(lang+'-cx1-club-menu.png')))
     menu.locator('[data-mfw128-option="club:section:r252-academy"]').tap()
     menu.wait_for(state='hidden')
    assert host.locator('[data-r251032-page-button="club:section:r2482-finance-link"]').count()==0
    academy=visible(p,'#r252-academy');academy.wait_for()
    assert host.evaluate('e=>e.classList.contains("mfw-rule3-academy-active")')
    assert p.locator('.r251032-career-rail:visible').count()==0
    assert host.locator('.r251032-section-rail:visible').count()==0
    tabs=academy.locator('[data-r251032-pages="academy:workspace"] > nav')
    compact=academy.locator('[data-mfw-academy-cx]').count()>0
    assert tabs.get_attribute('aria-orientation')==('vertical' if compact else 'horizontal')
    assert tabs.locator('button').count()==3
    rects=[h.geometry(b) for b in tabs.locator('button').all()]
    for g in rects:h.in_view(g,'academy tab');assert g['height']>=(24 if compact else 43.9)
    if compact:
     assert max(g['left'] for g in rects)-min(g['left'] for g in rects)<=2
     assert tabs.evaluate("""e=>e.scrollHeight<=e.clientHeight+2&&[...e.children].every(b=>{const r=e.getBoundingClientRect(),q=b.getBoundingClientRect();return q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.right<=r.right+1;})"""),'Academy rail clips'
    else:assert max(g['top'] for g in rects)-min(g['top'] for g in rects)<=2
    assert academy.locator('.mfw111-youth-list [data-r252-player]').count()==18
    tabs.locator('[data-r251032-page-button="league"]').tap()
    league=academy.locator('.mfw111-youth-standings:visible');league.wait_for()
    assert academy.locator('[data-uat01-own-youth]:visible').count()==1
    assert league.get_attribute('tabindex')=='0'
    assert league.locator('thead th').first.evaluate('e=>getComputedStyle(e).position')=='sticky'
    tabs.locator('[data-r251032-page-button="history"]').tap()
    academy.locator('[data-r251032-page="history"]:visible').wait_for()
    tabs.locator('[data-r251032-page-button="roster"]').tap()
    scroll=academy.locator('.mfw-rule3-player-scroll')
    initial=scroll_metrics(scroll)
    assert initial['top']==0 and initial['max']>0 and initial['outer']==0,initial
    assert initial['ratio']>=.70,initial
    assert initial['fullyVisible']>=(3 if he<=292 else 4),initial
    if compact:
     assert scroll.locator('[data-mfw-comp-sort]').evaluate_all('es=>es.map(e=>e.dataset.mfwCompSort)')==['name','role','age','ovr','pot','apps','gains','focus']
     original=scroll.locator('[data-r252-player]').evaluate_all('es=>Object.fromEntries(es.map(e=>[e.dataset.r252Player,e.dataset.mfwCompRecord]))')
     for field in ('age','ovr','pot','apps','gains'):
      b=scroll.locator('[data-mfw-comp-sort="'+field+'"]')
      for _ in range(2):
       b.tap()
       direction=b.get_attribute('data-mfw-trx-direction')
       values=scroll.locator('[data-r252-player]').evaluate_all('(es,k)=>es.map(e=>JSON.parse(e.dataset.mfwCompRecord)[k])',field)
       assert values==sorted(values,reverse=direction=='desc'),(field,direction,values)
     assert scroll.locator('[data-r252-player]').evaluate_all('es=>Object.fromEntries(es.map(e=>[e.dataset.r252Player,e.dataset.mfwCompRecord]))')==original
     assert raw(p)==before
     initial=scroll_metrics(scroll)
    assert academy.locator('.mfw-rule3-player-details[open]').count()==0
    assert academy.locator('[data-r23-act="academy-promote"]:visible').count()==0
    if compact:
     assert academy.locator('.mfw-rule3-academy-head').bounding_box()['y']<rects[0]['top']
    else:assert abs(academy.locator('.mfw-rule3-academy-head').bounding_box()['y']-rects[0]['top'])<=2
    p.screenshot(path=str(out.parent/(lang+'-academy.png')))
    touch_swipe(ctx,p,scroll,'down')
    p.wait_for_function('document.querySelector(".mfw-rule3-player-scroll").scrollTop>0')
    after_touch=scroll_metrics(scroll)
    assert after_touch['outer']==0,after_touch
    assert abs(after_touch['headerTop']-initial['headerTop'])<=2,after_touch
    for _ in range(20):
     if scroll_metrics(scroll)['lastVisible']:break
     touch_swipe(ctx,p,scroll,'down')
    bottom=scroll_metrics(scroll)
    assert bottom['lastVisible'] and bottom['outer']==0,bottom
    p.screenshot(path=str(out.parent/(lang+'-academy-last.png')))
    touch_swipe(ctx,p,scroll,'up')
    assert scroll_metrics(scroll)['top']<bottom['top']
    # Wheel to top also uses actual input, not a JS scroll assignment.
    # Mobile Chromium can suppress the first wheel after a touch fling.
    # Return using real input only, with bounded wheel retries and touch fallback.
    for _ in range(4):
     if scroll_metrics(scroll)['top']<=1:break
     box=scroll.bounding_box();p.mouse.move(box['x']+box['width']*.60,box['y']+box['height']*.60);p.mouse.wheel(0,-5000)
     p.wait_for_timeout(250)
    for _ in range(20):
     if scroll_metrics(scroll)['top']<=1:break
     touch_swipe(ctx,p,scroll,'up')
    assert scroll_metrics(scroll)['top']<=1,scroll_metrics(scroll)
    first=scroll.locator('[data-r252-player]').first
    first.locator('summary').tap()
    assert first.locator('details').evaluate('e=>e.open')
    # AX07: actual junior and senior records; closed roster geometry unchanged.
    ident=first.get_attribute('data-r252-player')
    detail=first.locator('[data-ax07-profile]')
    # FR01C: the expanded player header does not repeat the name or promotion wage.
    attrs=first.locator('[data-fr01c-youth-attributes]')
    assert attrs.count()==1
    assert ('Salariu' if lang=='ro' else 'Wage') not in attrs.inner_text()
    assert first.locator('.mfw-rule3-player-name b').inner_text() not in attrs.inner_text()
    assert ('salariu suplimentar' if lang=='ro' else 'additional wage') in detail.inner_text()
    assert academy.locator('.mfw111-youth-standings thead th').last.text_content()==('Pct' if lang=='ro' else 'Pts')
    expected=p.evaluate("""([k,id])=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k)),a=C.academy(s),v=a.players.find(x=>x.player.id===id),peers=C.user(s).players.filter(x=>x.role===v.player.role).sort((a,b)=>M.quality(a)-M.quality(b)||a.id.localeCompare(b.id));return {ovr:v.ovr,count:peers.length,ref:peers[0]?.id||'',delta:peers.length?v.ovr-M.quality(peers[0]):null,wage:v.wage,expires:v.expires,eligible:v.canPromote};}""",[h.SLOT_KEYS[0],ident])
    assert int(detail.get_attribute('data-ovr'))==expected['ovr']
    assert int(detail.get_attribute('data-senior-count'))==expected['count']
    assert detail.get_attribute('data-reference')==expected['ref']
    assert detail.get_attribute('data-delta')==('' if expected['delta'] is None else str(expected['delta']))
    assert int(detail.get_attribute('data-wage'))==expected['wage']
    assert int(detail.get_attribute('data-expires'))==expected['expires']
    assert detail.get_attribute('data-can-promote')==str(expected['eligible']).lower()
    assert detail.locator('[data-current="true"]').get_attribute('data-ovr')==str(expected['ovr'])
    detail.scroll_into_view_if_needed()
    p.screenshot(path=str(out.parent/(lang+'-ax07-junior.png')))
    assert raw(p)==before
    picker=first.locator('.mfw-rule3-player-actions .r251031-picker-trigger')
    picker.scroll_into_view_if_needed()
    assert picker.bounding_box()['height']>=43.9
    picker.tap()
    p.locator('dialog.r251031-picker[open] header button').tap()
    target=first.locator('[data-r23-act="academy-promote"]:enabled')
    target.scroll_into_view_if_needed()
    assert target.bounding_box()['height']>=43.9
    p.once('dialog',lambda q:q.dismiss());target.tap()
    assert raw(p)==before
    first.locator('summary').scroll_into_view_if_needed();first.locator('summary').tap()
    assert first.locator('details').evaluate('e=>!e.open')
    academy.locator('[data-mfw-rule3-club-back]').tap()
    assert host.locator(':scope > .r251032-section-rail:visible').count()==1
    section(p,host.locator('[data-r251032-page-button="club:section:r246-sponsors"]'),'tap')
    visible(p,'#r246-sponsors').wait_for()
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-academy','tabs':rects,'readOnly':True,'backAndSponsors':True,'initialRoster':initial,'afterTouch':after_touch,'lastPlayer':bottom})
    # Return through the existing main-menu action (no new route).
    navigate(p,'close','tap')
    p.locator('#r23-entry [data-r23-slot="2"]').tap();nav(p,'match');check_match(p,lang+'-cup')
    # Real eligible cup draw, not a synthetic bracket or score.
    nav(p,'table');center=visible(p,'.mfw-cc1-center');center.wait_for()
    center.locator('[data-mfw129-action="my-competition"][data-mfw129-value="national"]').tap()
    bracket=center.locator('[data-mfw-cc3-bracket]');bracket.wait_for()
    assert bracket.locator('[data-status="scheduled"]').count()>0
    assert bracket.locator('[data-status="scheduled"] .mfw-cc3-team b').all_inner_texts()==['—']*bracket.locator('[data-status="scheduled"] .mfw-cc3-team b').count()
    assert bracket.locator('[data-mfw-cc3-edge]').count()==0
    action=center.locator('.mfw-cx1-cup-meta [data-mfw-cx1-cup-action]');assert action.count()==1
    assert action.bounding_box()['width']<center.bounding_box()['width']*.60
    p.screenshot(path=str(out.parent/(lang+'-cc3-bracket.png')))
    center.locator('[data-mfw129-action="view"][data-mfw129-value="matches"]').tap()
    center.locator('[data-mfw129-match][data-status="scheduled"]').first.wait_for()
    assert raw(p)==before
    # Exact current cup fixture from the real calendar must open its actual round.
    center.locator('.mfw-cc1-primary [data-mfw129-value="calendar"]').tap()
    current_calendar=center.locator('#r24101-calendar');current_calendar.wait_for()
    current_calendar.locator('[data-mfw129-action="calendar-full"][data-mfw129-value="1"]').tap()
    draw=current_calendar.locator('[data-mfw129-value="national"][data-mfw-cc2-has-fixture="true"][data-mfw-cc2-status="scheduled"]')
    assert draw.count()==1
    round_number=draw.get_attribute('data-mfw-cc2-round');assert round_number=='1',round_number
    draw.tap()
    assert center.locator(f'[data-mfw131-round="{round_number}"]').count()==1
    assert center.locator('[data-mfw129-match][data-status="scheduled"]').count()>0
    cup_club=center.locator('.mfw129-fixture[data-status="scheduled"] [data-ax11-club]').first
    cup_id=cup_club.get_attribute('data-ax11-club')
    cup_club.tap()
    profile=center.locator('[data-ax11-profile]')
    assert profile.get_attribute('data-ax11-profile')==cup_id
    assert profile.locator('[data-ax11-result]').count()==0
    assert profile.locator('[data-ax11-next]').count()==1
    assert '—' in profile.locator('[data-ax11-next]').inner_text()
    p.screenshot(path=str(out.parent/(lang+'-ax11-cup-club.png')))
    profile.locator('[data-ax11-back]').tap()
    assert center.locator(f'[data-mfw131-round="{round_number}"]').count()==1
    assert cup_club.evaluate('e=>document.activeElement===e')
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-cc3','actualDraw':True,'exactCalendarRound':int(round_number),'readOnly':True})
    # AX07: real native promotion, after all read-only fixture checks.
    nav(p,'close');p.locator('#r23-entry [data-r23-slot="1"]').tap();nav(p,'club')
    host=p.locator('[data-r251032-pages="club:workspace"]')
    section(p,host.locator('[data-r251032-page-button="club:section:r252-academy"]'),'tap')
    academy=visible(p,'#r252-academy')
    academy.locator('[data-r251032-page-button="roster"]').tap()
    row=academy.locator(f'[data-r252-player="{ident}"]')
    if not row.locator('details').evaluate('e=>e.open'):row.locator('summary').tap()
    model=p.evaluate("""([k,id])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),a=C.academy(s),v=a.players.find(x=>x.player.id===id);return {rev:s.rev,youth:a.players.length,senior:a.seniorSize,wage:v.wage,expires:v.expires,finance:s.finance};}""",[h.SLOT_KEYS[0],ident])
    p.once('dialog',lambda q:q.accept())
    row.locator('[data-r23-act="academy-promote"]').tap()
    p.wait_for_function("([k,id])=>MFR23Career.user(MFR23Career.unpack(localStorage.getItem(k))).players.some(x=>x.id===id)",arg=[h.SLOT_KEYS[0],ident])
    promoted=p.evaluate("""([k,id])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),a=C.academy(s);return {rev:s.rev,youth:a.players.length,senior:a.seniorSize,wage:s.squad.players[id].wage,expires:s.squad.players[id].expires,finance:s.finance,history:a.promotions.some(v=>v.player.id===id)};}""",[h.SLOT_KEYS[0],ident])
    assert promoted['rev']==model['rev']+1 and promoted['youth']==model['youth']-1 and promoted['senior']==model['senior']+1
    assert promoted['wage']==model['wage'] and promoted['expires']==model['expires'] and promoted['finance']==model['finance'] and promoted['history']
    assert raw(p)[1:]==before[1:]
    # The promotion receipt must not expand the navigation's auto column.
    receipt=academy.locator('.mfw-cpx-receipt')
    receipt.wait_for(state='attached')
    assert academy.locator('.mfw-rule3-academy-head .mfw-cpx-receipt').count()==0
    history=academy.locator('[data-r251032-page-button="history"]')
    h.in_view(h.geometry(history),'History after promotion')
    assert history.evaluate("e=>{const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return !!h&&e.contains(h)}"),'History hit target after promotion'
    history.tap()
    grad=academy.locator(f'[data-ax07-graduate="{ident}"]');grad.wait_for()
    assert grad.get_attribute('data-in-squad')=='true'
    p.screenshot(path=str(out.parent/(lang+'-ax07-graduate.png')))
    saved=raw(p)
    grad.locator('[data-r24121-context="player"]').tap()
    profile=p.locator(f'dialog[data-r24112-key="squad:player:{ident}"][open]');profile.wait_for()
    assert raw(p)==saved
    report['checks'].append({'screen':lang+'-ax07','actualPromotion':True,'seniorProfile':True,'sameFinance':True,'otherSlotsUnchanged':True})
    # Owner identity screenshot: a real cosmetic save, tested in a separate disposable slot.
    profile.locator(':scope > header > button').tap()
    nav(p,'close')
    initial=p.evaluate("""k=>{const C=MFR23Career,identity={version:1,shape:'shield',symbol:'ball',text:'QA Identity',secondary:'#102820',accent:'#ffffff',home:{pattern:'sash',base:'primary'},away:{pattern:'vertical',base:'accent'}};const s=C.createCurrent({country:'ROU',manager:'QA',name:'FC Identity QA',color:'#b6f34c',identity,seed:42});localStorage.setItem(k,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));return s;}""",h.SLOT_KEYS[2])
    before_identity=raw(p)
    p.locator('#r23-entry [data-r23-slot="3"]').tap()
    nav(p,'club')
    # Identity is a rail action: on mobile it is reached through the actual Sections menu.
    identity_source=p.locator('.r24112-identity-tile > .r24112-open')
    assert identity_source.count()==1
    section(p,identity_source,'tap')
    identity_dialog=p.locator('dialog.mfw-cx-identity-single[open]')
    identity_dialog.wait_for()
    identity_dialog.locator('[data-mfw-identity-edit]').tap()
    form=identity_dialog.locator('[data-mfw-identity-form]')
    # CPX-07A: all ten appearance fields and both actions on one landscape
    # page, with real hit targets. No scrollIntoView, forced action or clipping.
    for iw,ih in [(732,292),(800,360),(812,310),(1366,768)]:
     p.set_viewport_size({'width':iw,'height':ih})
     geometry=form.evaluate("""f=>{const d=f.closest('dialog'),b=d.querySelector(':scope > .r24112-dialog-content'),r=b.getBoundingClientRect();const controls=[...f.querySelectorAll('input,select,.r251031-picker-trigger,.mfw-identity-editor-actions>button')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');const preview=[...d.querySelectorAll('.r2411-big-crest>svg,.r2411-kits>div>svg')];const inside=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&q.left>=r.left-1&&q.right<=r.right+1&&q.top>=r.top-1&&q.bottom<=r.bottom+1;};return {controls:controls.length,preview:preview.length,allVisible:controls.every(inside)&&preview.every(inside),allTouchable:controls.every(e=>{const q=e.getBoundingClientRect(),hit=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.height>=43.9&&q.width>=44-0.1&&!!hit&&e.contains(hit)}),overflowY:b.scrollHeight-b.clientHeight,overflowX:b.scrollWidth-b.clientWidth,formOverflow:f.scrollWidth-f.clientWidth,groups:[...f.querySelectorAll('[data-mfw-identity-group]')].map(e=>e.dataset.mfwIdentityGroup)};}""")
     assert geometry['controls']==12 and geometry['preview']==3 and geometry['groups']==['badge','colours','kits'],geometry
     assert geometry['allVisible'] and geometry['allTouchable'] and geometry['overflowY']<=2 and geometry['overflowX']<=2 and geometry['formOverflow']<=2,(iw,ih,geometry)
     assert raw(p)==before_identity
     p.screenshot(path=str(out.parent/(lang+'-identity-one-page-'+str(iw)+'x'+str(ih)+'.png')))
     report['checks'].append({'screen':lang+'-identity-one-page','viewport':[iw,ih],**geometry})
    p.set_viewport_size({'width':w,'height':he})
    form.locator('input[name="text"]').fill('Cancelled preview')
    assert identity_dialog.locator('.r2411-big-crest svg').get_attribute('aria-label')=='Cancelled preview'
    form.locator('[data-mfw-identity-cancel]').tap()
    assert raw(p)==before_identity
    identity_dialog.locator('[data-mfw-identity-edit]').tap()
    form.locator('input[name="text"]').fill('QA New Badge')
    form.locator('input[name="color"]').fill('#33aa55')
    form.locator('button[type="submit"]').tap()
    p.wait_for_function("k=>MFR23Career.unpack(localStorage.getItem(k)).identity.text==='QA New Badge'",arg=h.SLOT_KEYS[2])
    edited=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[2])
    expected={**initial,'rev':initial['rev']+1,'color':'#33aa55','identity':{**initial['identity'],'text':'QA New Badge'}}
    assert edited==expected
    assert raw(p)[:2]==before_identity[:2]
    p.screenshot(path=str(out.parent/(lang+'-uat-identity.png')))
    report['checks'].append({'screen':lang+'-uat-identity','previewCancel':True,'durableCosmeticSave':True,'otherSlotsUnchanged':True})
   finally:ctx.close()
  browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
