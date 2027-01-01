"""Stage 1 practical UI, two representative configurations. Injected real assets and isolated storage."""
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
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Chromium injected real UI; synthetic local storage; not Android or installed PWA'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def snapshot(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def nav(p,tab):navigate(p,tab,'click')

# FLOW-02B: use the actual top-bar control, dialog and saved actions at two
# landscape sizes. The synthetic save is isolated; no physical-device claim.
def flow_check(browser, lang, width, height, touch):
 ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
 ctx.route('**/*',lambda route:route.abort())
 p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
 p.set_default_timeout(30000)
 method='tap' if touch else 'click'
 def press(control):getattr(control,method)()
 def choose(n):
  d=p.locator('dialog[data-mfw-flow-dialog][open]')
  d.wait_for()
  g=h.geometry(d);h.in_view(g,'FLOW-02 dialog')
  assert g['overflowX']<=2 and g['overflowY']<=2,g
  for x in d.locator('.mfw-flow-choice > button, .mfw-flow-count select').all():
   bounds=h.geometry(x);h.in_view(bounds,'FLOW-02 choice')
   assert bounds['height']>=28 and bounds['width']>=44,bounds
  if n==1:press(d.locator('[data-mfw-flow-count="1"]'))
  else:
   # The round count is now a 3/5/10 radio group instead of a select.
   d.locator('[data-mfw-flow-count-select][value="'+str(n)+'"]').check()
   press(d.locator('[data-mfw-flow-count="many"]'))
  d.wait_for(state='hidden',timeout=120000)
  # The old receipt became the multi-round results history; a single round shows none.
  if n>1:
   hist=p.locator('.mfw-sim-history:visible');hist.wait_for(timeout=120000)
   assert hist.locator('li').count()>=1
  assert p.locator('#r23-panel .r23-error:visible').count()==0
 try:
  p.evaluate("""keys=>{const C=MFR23Career,make=version=>C.createCurrent({country:'AND',manager:'QA',name:'Flow QA',seed:42,color:'#15803d',inauguralWorldVersion:1,...(version?{nationalBlockVersion:version,globalCapitalVersion:1,globalEconomyVersion:1}:{})});let a=make(0),b=make(5);
   while(!C.fixture(a))a=C.commandCurrent(C.commandCurrent(a,{type:'bye'}),{type:'next'});
   for(let i=0;i<120&&C.progression(b).action.type!=='world-next';i++){const step=C.simulationStep(b);if(!step.action)throw Error('missing AI event');b=C.commandCurrent(b,step.action);}
   if(C.progression(b).action.type!=='world-next')throw Error('missing AI event');
   localStorage.setItem(keys[0],C.pack(a));localStorage.setItem(keys[1],C.pack(b));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
  # Normal careers also get the selector; no automatic calendar migration.
  press(p.locator('#r23-entry [data-r23-slot="1"]'))
  p.locator('[data-mfw-home-studio]:visible').wait_for()
  before=raw(p)
  top=p.locator('.r24120-continue[data-mfw-flow-open]:visible')
  press(top)
  d=p.locator('dialog[data-mfw-flow-dialog][open]');d.wait_for()
  assert d.locator('.mfw-flow-choice').count()==3
  p.screenshot(path=str(out.parent/f'flow02-{lang}-{width}x{height}.png'))
  press(d.locator('[data-r23-act="career-flow-close"]'));d.wait_for(state='hidden')
  assert raw(p)==before
  press(top);d.wait_for()
  press(d.locator('[data-r23-act="career-flow-play"]'))
  p.locator('[data-r2482-screen="match"]:visible').wait_for()
  assert raw(p)==before
  # The same controls work from Match, without altering the approved pitch.
  n=3 if touch else 10
  expected=p.evaluate("""([key,n])=>{const C=MFR23Career;let s=C.unpack(localStorage.getItem(key)),done=0;for(let i=0;i<64&&done<n;i++){const step=C.simulationStep(s);if(!step.action)break;s=C.commandCurrent(s,step.action);done+=step.count;}if(done!==n)throw Error('fixture too short');return C.pack(s);}""",[h.SLOT_KEYS[0],n])
  press(p.locator('.r24120-continue[data-mfw-flow-open]:visible'));choose(n)
  assert raw(p)[0]==expected and raw(p)[1:]==before[1:]
  ok(lang+': FLOW-02 actual '+str(n)+'-round simulation and manual preparation at '+str(width)+'x'+str(height))
  # WLIVE-13B: create a real career in the third slot; the two existing
  # career policies and their packed bytes must survive founding unchanged.
  protected=raw(p)
  navigate(p,'close',method)
  press(p.locator('#r23-entry [data-r23-slot="3"]'))
  founder=p.locator('#r23-found')
  founder.locator('input[name=manager]').fill('Calendar QA')
  founder.locator('input[name=name]').fill('Calendar Founder QA')
  # MGMT-23: exercise the short landscape layout with actual form input.
  if touch:p.set_viewport_size({'width':768,'height':310})
  press(founder.locator('[data-r2411-step=badge]'))
  initials=founder.locator('input[name=text]')
  press(initials)
  initials.fill('BKM')
  assert initials.input_value()=='BKM'
  assert initials.evaluate("""e=>{
   const f=e.closest('.r2411-fields'),b=e.closest('[data-r2411-section=badge]'),
    c=f.querySelector('[data-r2411-section=colors]'),r=e.getBoundingClientRect(),
    box=f.getBoundingClientRect();
   return r.height>=40 && r.top>=box.top-1 && r.bottom<=box.bottom+1 &&
    c.getBoundingClientRect().top>=b.getBoundingClientRect().bottom-1 &&
    document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===e;
  }""")
  assert 'BKM' in founder.locator('.r2411-big-crest').text_content()
  p.screenshot(path=str(out.parent/f'mgmt23-badge-{lang}.png'))
  if touch:p.set_viewport_size({'width':width,'height':height})
  press(founder.locator('[data-r2411-step=identity]'))
  ok(lang+': MGMT-23 badge input reachable and live preview updated')
  press(founder.locator('button[type=submit]'))
  p.locator('[data-mfw-home-studio]:visible').wait_for()
  p.wait_for_function('k=>!!localStorage.getItem(k)&&!MFWCareerStorageStatus.pending()',arg=h.SLOT_KEYS[2])
  founded=p.evaluate("""k=>{const raw=localStorage.getItem(k),C=MFR23Career,s=C.unpack(raw);return {format:JSON.parse(raw).format,day:C.calendarClock(s).day,season:C.seasonNumber(s),block:s.nationalBlockFromSeason,interleave:s.nationalInterleaveFromSeason,continental:s.continentalInterleaveFromSeason,ai:s.continentalAIFromSeason,follow:s.followOnFromSeason};}""",h.SLOT_KEYS[2])
  assert founded=={'format':'mf-r25.10.48-followon1','day':1,'season':1,'block':1,'interleave':1,'continental':1,'ai':1,'follow':1},founded
  assert raw(p)[:2]==protected[:2]
  ok(lang+': WLIVE-13B actual New Career adopts synchronized calendar; existing slots unchanged')
  # Reopen the second fixture in a fresh page using the untouched packed slot.
  ctx.close()
  ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
  ctx.route('**/*',lambda route:route.abort())
  p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact',h.SLOT_KEYS[0]:before[1]})
  p.set_default_timeout(30000)
  press(p.locator('#r23-entry [data-r23-slot="1"]'))
  p.locator('[data-mfw-home-studio]:visible').wait_for()
  press(p.locator('.r24120-continue[data-mfw-flow-open]:visible'))
  d=p.locator('dialog[data-mfw-flow-dialog][open]');d.wait_for()
  assert d.locator('.mfw-flow-choice').count()==2
  assert d.locator('[data-r23-act="career-flow-play"]').count()==0
  choose(10)
  s=snapshot(p);assert s['journey']['season']==1
  end=p.locator('[data-mfw-flow-next-kind="season"]:visible');end.wait_for()
  assert end.locator('[data-mfw-career-progression] button').count()==1
  assert end.locator('[data-r23-act="season"]').count()==1
  p.screenshot(path=str(out.parent/f'flow02-season-{lang}-{width}x{height}.png'))
  press(end.locator('[data-r23-act="season"]'))
  p.wait_for_function('k=>MFR23Career.seasonNumber(MFR23Career.unpack(localStorage.getItem(k)))===2',arg=h.SLOT_KEYS[0],timeout=120000)
  ok(lang+': FLOW-02 AI-only progression stops before rollover and explicit Start season works')
  # WLIVE-14A: use an eligible earlier save, cancel the one-time warning,
  # then confirm via the same Start season button. No migration menu.
  ctx.close()
  ctx=browser.new_context(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
  ctx.route('**/*',lambda route:route.abort())
  p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
  p.set_default_timeout(30000)
  p.evaluate("""keys=>{const C=MFR23Career;let s=C.createCurrent({country:'AND',manager:'QA',name:'Migration QA',color:'#15803d',seed:42,inauguralWorldVersion:1,globalCapitalVersion:1,globalEconomyVersion:1});for(let i=0;i<120&&C.progression(s).action.type!=='season';i++)s=C.commandCurrent(s,C.progression(s).action);if(!C.calendarUpgradeAvailable(s))throw Error('migration fixture');localStorage.setItem(keys[0],C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
  press(p.locator('#r23-entry [data-r23-slot="1"]'))
  p.locator('[data-mfw-home-studio]:visible').wait_for()
  saved=raw(p)
  # A reopened career starts on Home. Exercise its visible season shortcut,
  # then use the full review in Match after cancelling the same migration.
  advance=p.locator('.r24120-continue[data-r23-act="career-continue"]:visible')
  assert advance.get_attribute('aria-label')==('Începe sezonul 2' if lang=='ro' else 'Start season 2')
  press(advance)
  warnings=[decide(p,False,method)]
  assert len(warnings)==1 and raw(p)==saved
  navigate(p,'match',method)
  end=p.locator('[data-mfw-flow-next-kind="season"]:visible');end.wait_for()
  advance=end.locator('[data-r23-act="season"]')
  assert advance.count()==1 and raw(p)==saved
  expected=p.evaluate('k=>MFR23Career.pack(MFR23Career.commandCurrent(MFR23Career.unpack(localStorage.getItem(k)),{type:"season",calendarUpgrade:5}))',h.SLOT_KEYS[0])
  press(advance);warnings.append(decide(p,True,method))
  p.wait_for_function('k=>MFR23Career.seasonNumber(MFR23Career.unpack(localStorage.getItem(k)))===2&&!MFWCareerStorageStatus.pending()',arg=h.SLOT_KEYS[0],timeout=120000)
  assert len(warnings)==2 and warnings[0]==warnings[1] and raw(p)[0]==expected and raw(p)[1:]==saved[1:]
  assert snapshot(p)['followOnFromSeason']==2
  ok(lang+': WLIVE-14A actual season rollover warning cancels safely and confirmed migration is atomic')
 finally:ctx.close()

try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=b.version
  for lang,w,he,touch in [('ro',800,360,True),('en',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'})
   try:
    # Every fixture uses real domain commands, never fabricated progress.
    p.evaluate("""keys=>{
     const C=MFR23Career,make=()=>C.createCurrent({country:'AND',manager:'QA',name:'Growth QA',seed:42,color:'#15803d'}),go=(s,type,p={})=>C.commandCurrent(s,{type,...p});
     const fresh=make();let s=go(fresh,'academy-promote',{id:C.academy(fresh).players.find(v=>v.canPromote).player.id});
     s=go(s,'club-invest',{target:'coach'});const project=C.clubBasic(s).advanced.projects[0];
     while(C.calendarClock(s).day<project.dueDay)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');
     s=go(s,'club-complete',{project:project.id});s=go(s,'squad-training',{focus:'recovery'});
     if(C.trainingRecommendation(s)?.focus!=='balanced')throw Error('Fixture lacks balanced recommendation');
     localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(fresh));window.dispatchEvent(new StorageEvent('storage',{key:null}));
    }""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="2"]').click()
    nav(p,'club')
    growth=p.locator('.mfw-growth-club[data-mfw-growth="none"]:visible')
    growth.wait_for()
    host=p.locator('[data-r251032-pages="club:workspace"]')
    section(p,host.locator('[data-r251032-page-button="club:story"]'),'click')
    legacy=p.locator('[data-ax13-legacy]:visible')
    legacy.wait_for()
    # FREE-03.2D/04.15 added the manager career path as a fourth legacy view.
    assert legacy.locator('[data-ax13-tab]').evaluate_all('es=>es.map(e=>e.dataset.ax13Tab)')==['trophies','records','timeline','path']
    assert legacy.locator('[data-ax13-total]').inner_text()=='0'
    assert legacy.locator('[data-ax13-trophy]').count()==0
    legacy.locator('[data-ax13-tab="records"]').click()
    assert legacy.locator('[data-ax13-record]').count()==3
    assert legacy.locator('[data-ax13-record] > strong').all_inner_texts()==['—']*3
    legacy.locator('[data-ax13-tab="timeline"]').click()
    assert legacy.locator('[data-ax13-event="founding"]').count()==1
    assert legacy.locator('[data-ax13-event]').count()==1
    assert raw(p)==before
    section(p,host.locator('[data-r251032-page-button="overview"]'),'click')
    nav(p,'home')
    assert p.locator('[data-mfw-home-studio] [data-mfw-home-tile="match"][data-r23-tab="match"]:visible').count()==1
    assert raw(p)==before
    navigate(p,'close','click')
    p.locator('#r23-entry [data-r23-slot="1"]:visible').wait_for()
    ok(lang+': new career, no invented milestone, next match directly accessible; all slots unchanged')
    p.locator('#r23-entry [data-r23-slot="1"]').click()
    nav(p,'club')
    p.locator('.mfw-growth-club[data-mfw-growth="project"]:visible').wait_for()
    host=p.locator('[data-r251032-pages="club:workspace"]')
    section(p,host.locator('[data-r251032-page-button="club:story"]'),'click')
    legacy=p.locator('[data-ax13-legacy]:visible')
    legacy.locator('[data-ax13-tab="timeline"]').click()
    assert legacy.locator('[data-ax13-event="youth"][data-day]').count()==1
    assert legacy.locator('[data-ax13-event="project"][data-day]').count()==1
    p.screenshot(path=str(out.parent/('ax13-timeline-'+lang+'.png')))
    legacy.locator('[data-ax13-tab="records"]').click()
    assert legacy.locator('[data-ax13-compare="1"]').count()==1
    assert legacy.locator('[data-ax13-metric]').count()==3
    assert raw(p)==before
    section(p,host.locator('[data-r251032-page-button="overview"]'),'click')
    section(p,p.locator('[data-r246-club] > .r24112-open'),'click')
    campus=p.locator('dialog[open]:has(.r24120-campus-side > .mfw-campus-actions)')
    campus.locator('[data-r259-open="staff"]:visible').click()
    staff=p.locator('dialog[data-r24112-key="club:r259:staff"][open]')
    staff.wait_for()
    contract=staff.locator('[data-mfw113-staff] [data-r23-act="staff-contract"]').first
    row=contract.locator('..')
    assert ('Sold după taxă' if lang=='ro' else 'Cash after fee') in row.inner_text()
    assert ('Până la' if lang=='ro' else 'Until') in row.inner_text()
    assert staff.locator('[data-mfw113-staff] [data-r23-act="staff-contract"]').count()==3
    assert raw(p)==before
    assert p.locator('[data-cpx-receipt]').count()==0
    contract.scroll_into_view_if_needed()
    contract.click();terms=decide(p,False,'escape',out.parent/f'contract-{lang}.png');assert raw(p)==before
    assert ('Taxă de semnare' if lang=='ro' else 'Signing fee') in terms
    old=snapshot(p)
    contract.click();assert decide(p,True,'click')==terms
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=snapshot(p);event=new['clubBasic']['events'][-1]
    assert event['kind']=='staff-contract'
    assert new['finance']['balance']==old['finance']['balance']-event['fee']
    assert len(new['finance']['entries'])==len(old['finance']['entries'])+1
    receipt=p.locator('dialog[data-r24112-key="club:r259:staff"][open] > .r24112-dialog-content > [data-cpx-receipt="saved"]:visible')
    receipt.wait_for()
    assert ('Salvat:' if lang=='ro' else 'Saved:') in receipt.inner_text()
    assert ('Sold:' if lang=='ro' else 'Cash:') in receipt.inner_text()
    assert raw(p)[1:]==before[1:]
    ok(lang+': actual project milestone, clear terms, cancelled contract unchanged, confirmed fee once')
    for _ in range(6):
     if not p.locator('dialog[open]').count():break
     p.keyboard.press('Escape')
    nav(p,'messages')
    launcher=p.locator('[data-r247-briefing] > .r24112-open:visible')
    if launcher.count():launcher.click()
    rec=p.locator('[data-r247-briefing] details:visible')
    if rec.count() and not rec.first.evaluate('e=>e.open'):rec.first.locator('summary').click()
    apply=p.locator('[data-mfw-growth-apply]:visible').first
    apply.wait_for(state='visible')
    old=snapshot(p);apply.click()
    p.wait_for_function('k=>MFR23Career.unpack(localStorage.getItem(k)).rev>'+str(old['rev']),arg=h.SLOT_KEYS[0])
    new=snapshot(p)
    assert new['squad']['teamFocus']=='balanced' and new['rev']==old['rev']+1
    assert raw(p)[1:]==before[1:]
    # The existing briefing stays open after a saved decision; return through
    # its actual Back button rather than clicking through the modal backdrop.
    for _ in range(6):
     active=p.locator('dialog[open]')
     if not active.count():break
     top=active.last
     top.locator(':scope > .r24112-dialog-head > button').click()
    assert p.locator('dialog[open]').count()==0
    nav(p,'home')
    match=p.locator('[data-mfw-home-studio] [data-mfw-home-tile="match"][data-r23-tab="match"]:visible')
    assert match.count()==1
    match.click()
    p.locator('[data-r2482-screen="match"]:visible').wait_for()
    ok(lang+': applied actual training recommendation and returned to match without mandatory tasks')
    p.screenshot(path=str(out.parent/('stage1-'+lang+'.png')))
   finally:ctx.close()
  flow_check(b,'ro',800,360,True)
  flow_check(b,'en',1366,768,False)
  b.close()
 assert not report['errors'],report['errors']
 report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
