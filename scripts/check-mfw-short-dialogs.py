"""User-reported collapsed short dialogs: actual taps, not merely DOM presence.
Two representative landscape viewports. Isolated injected application, synthetic
careers; no network, installed PWA or physical-device claim.
"""
import base64
import importlib.util
import json
import os
import subprocess
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from mfw_cx_navigation import decide, navigate, section
from mfw_responsive_audit import attach_responsive_audit, capture_responsive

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
 bounds=d.evaluate("""e=>{const h=e.querySelector(':scope > header').getBoundingClientRect(),c=e.querySelector(':scope > .r24112-dialog-content').getBoundingClientRect(),d=e.getBoundingClientRect();return {headerBottom:h.bottom,contentTop:c.top,contentBottom:c.bottom,dialogBottom:d.bottom};}""")
 assert bounds['contentTop']>=bounds['headerBottom']-1 and bounds['contentBottom']<=bounds['dialogBottom']+1,(key,'header/content overlap',bounds)
 return d,b
def back(d):
 d.locator(':scope > header > button').tap();d.wait_for(state='hidden')
def nav(p,tab):navigate(p,tab,'tap')
def choose_visible(p,select,value):
 # Use the actual picker and its normal change handler, not a synthetic event.
 option=select.locator('option').evaluate_all('es=>es.map(e=>({value:e.value,label:e.textContent,disabled:e.disabled}))')
 target=next(o for o in option if o['value']==value and not o['disabled'])
 trigger=select.locator('xpath=..').locator(':scope > button.r251031-picker-trigger')
 if trigger.count():
  trigger.scroll_into_view_if_needed()
  trigger.tap()
  picker=p.locator('dialog.r251031-picker[open]')
  picker.wait_for()
  search=picker.locator('input[type="search"]')
  if search.count():search.fill(target['label'])
  picker.get_by_role('button',name=target['label'],exact=True).tap()
  picker.wait_for(state='hidden')
 else:
  assert select.is_visible(),'Native selector and picker are both hidden'
  select.select_option(value)
 assert select.input_value()==value
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  report['browser']=b.version
  for lang,w,he,theme in [('en',732,292,'compact'),('ro',800,360,'classic')]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme})
   attach_responsive_audit(p,root,report)
   try:
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Dialog QA',seed:42,color:'#15803d'});let s=make();while(!C.fixture(s))s=C.commandCurrent(C.commandCurrent(s,{type:'bye'}),{type:'next'});localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    p.locator('#r23-entry [data-r23-slot="1"]').tap()
    home=p.locator('[data-mfw-home-studio]:visible');home.wait_for()
    before_home=raw(p)
    home_data=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),u=C.user(s),d=C.clubBasic(s),a=C.academy(s),f=C.finance(s),m=C.management(s);return {rank:C.overview(s).rank??'',available:u.players.filter(p=>C.availability(s,p.id).eligible).length,squad:u.players.length,cash:f?.balance??C.market(s).budget,market:C.marketStatus(s).open,capacity:d?.capacity??'',youth:a?.players.length??'',unread:m?.unread??0,staff:d?['coach','physio','scout'].filter(k=>d.levels[k]>0).length:''}}""",h.SLOT_KEYS[0])
    assert home.locator('[data-mfw-home-tile]').count()==9
    assert home.get_attribute('data-mfw-home-hierarchy') is not None
    for key,icon in [('campus','stadium'),('academy','academy'),('staff','staff')]:
     assert home.locator('[data-mfw-home-tile="'+key+'"] [data-mfw-icon="'+icon+'"]').count()==1
    previews=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),rows=C.table(s);return {leaders:rows.some(t=>t.p>0)?rows.slice(0,3).map(t=>[String(t.id),String(t.pts)]):[],events:(s.managementBasic?.inbox||[]).slice(-3).reverse().map(m=>String(m.id)),deals:(s.marketBasic?.deals||[]).slice(-2).reverse().map(d=>[String(d.id),String(d.amount)]),watch:String(s.marketBasic?.watch?.length??0)}}""",h.SLOT_KEYS[0])
    assert home.locator('[data-home-leader]').evaluate_all('es=>es.map(e=>[e.dataset.homeLeader,e.dataset.homePoints])')==previews['leaders']
    assert home.locator('[data-home-event]').evaluate_all('es=>es.map(e=>e.dataset.homeEvent)')==previews['events']
    assert home.locator('[data-home-deal]').evaluate_all('es=>es.map(e=>[e.dataset.homeDeal,e.dataset.homeAmount])')==previews['deals']
    assert home.locator('[data-home-watch]').get_attribute('data-home-watch')==previews['watch']
    for key,attr,expected in [('league','data-uat13-rank',home_data['rank']),('squad','data-uat13-available',home_data['available']),('finance','data-home-cash',home_data['cash']),('market','data-home-market-open',str(home_data['market']).lower()),('campus','data-home-capacity',home_data['capacity']),('academy','data-home-youth',home_data['youth']),('staff','data-home-staff',home_data['staff']),('inbox','data-home-unread',home_data['unread'])]:
     assert home.locator('[data-mfw-home-tile="'+key+'"]').get_attribute(attr)==str(expected),(key,attr,expected)
    for vw,vh in [(w,he),(812,310),(1366,768)]:
     p.set_viewport_size({'width':vw,'height':vh})
     g=home.evaluate("""e=>{const b=e.getBoundingClientRect(),tiles=[...e.querySelectorAll('[data-mfw-home-tile]')],r=tiles.map(t=>t.getBoundingClientRect()),screen=e.closest('.r2482-screen').getBoundingClientRect(),shell=e.closest('.r251032-shell')?.getBoundingClientRect()||screen,area=r.reduce((n,x)=>n+Math.max(0,Math.min(x.right,b.right)-Math.max(x.left,b.left))*Math.max(0,Math.min(x.bottom,b.bottom)-Math.max(x.top,b.top)),0);return {columns:getComputedStyle(e).gridTemplateColumns.split(' ').length,ratio:area/(shell.width*shell.height),allWidth:r.every(x=>x.width>=44),allHeight:r.every(x=>x.height>=44),horizontal:e.scrollWidth-e.clientWidth,visible:r.filter(x=>x.top>=b.top-1&&x.bottom<=b.bottom+1).length}}""")
     assert g['columns']==15 and g['allWidth'] and g['allHeight'] and g['horizontal']<=2,g
     assert g['visible']==9,g
     hero=home.locator('[data-mfw-home-tile="match"]').bounding_box()
     compact=home.locator('[data-mfw-home-tile="staff"]').bounding_box()
     priority=home.locator('[data-mfw-home-priority-count]').bounding_box()
     assert .64<=hero['width']/(hero['width']+priority['width'])<=.70,(hero,priority)
     assert hero['width']>=compact['width']*3 and hero['height']>=compact['height'],(hero,compact)
     assert home.evaluate('e=>e.scrollHeight<=e.clientHeight+2'),'Home vertical overflow'
     assert abs(hero['y']-priority['y'])<2 and hero['x']+hero['width']<=priority['x']+1
     g['heroAreaRatio']=round(hero['width']*hero['height']/(compact['width']*compact['height']),2)
     assert home.locator('.mfw-home-match-cta').count()==1
     p.screenshot(path=str(out.parent/f'home-club-{lang}-{vw}x{vh}.png'))
     ok(lang+' Club Overview '+str(vw)+'x'+str(vh),visibleTiles=g['visible'],contentAreaPct=round(g['ratio']*100,1),heroAreaRatio=g['heroAreaRatio'])
    p.set_viewport_size({'width':w,'height':he})
    for key,target in [('squad','squad'),('market','market'),('campus','club'),('inbox','messages')]:
     home.locator('[data-mfw-home-tile="'+key+'"]').tap()
     p.locator('.r2482-screen[data-r2482-screen="'+target+'"]:visible').wait_for()
     if key=='market':
      assert p.locator('[data-r24-view="all"][aria-pressed="true"]').count()==1
      assert p.locator('[data-mfw-trx-primary="buy"][aria-pressed="true"]:visible').count()==1
     if key=='campus':
      campus=p.locator('dialog[open]:has(.r24120-campus-side > .mfw-campus-actions)')
      campus.wait_for()
      # Home can open the exact recommended facility inside Campus.
      # Close the actual innermost native detail before the parent.
      for _ in range(6):
       leaf=p.locator('dialog.r24112-dialog[open]:not(:has(dialog[open]))')
       if not leaf.count():break
       assert leaf.count()==1
       key=leaf.get_attribute('data-r24112-key')
       assert key
       current=p.locator('dialog.r24112-dialog[data-r24112-key='+json.dumps(key)+']')
       assert current.count()==1
       current.locator(':scope > header > button').tap()
       current.wait_for(state='hidden')
      assert p.locator('dialog[open]').count()==0
      campus.wait_for(state='hidden')
      p.locator('[data-r23-act="native-back"]').tap()
      home.wait_for()
     else:
      nav(p,'home');home.wait_for()
     assert raw(p)==before_home,(key,'overview navigation wrote career')
    home.locator('[data-mfw-home-tile="match"]').tap()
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
    # AX03: comparison is in the existing squad analysis; selection is not a sporting command.
    nav(p,'squad')
    p.locator('[data-ax03-open]:visible').tap()
    d,g=opened(p,'squad:overview')
    compare=d.locator('[data-ax03-compare]:visible');compare.wait_for()
    picks=compare.locator('[data-ax03-pick]')
    assert picks.count()>=4
    assert compare.locator('[data-uat10-empty]').is_visible()
    assert compare.locator('[data-ax03-count]').inner_text()=='0/3'
    picks.nth(0).locator('xpath=..').tap()
    assert compare.locator('[data-uat10-single]').count()==1
    assert compare.locator('[data-ax03-compared="1"]').count()==1
    first_id=picks.nth(0).get_attribute('data-ax03-pick')
    first_ovr=p.evaluate("""([k,id])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return MFR23Match.quality(C.user(s).players.find(v=>v.id===id));}""",[h.SLOT_KEYS[0],first_id])
    assert int(compare.locator(f'[data-ax03-field="ovr"] [data-ax03-id="{first_id}"]').get_attribute('data-value'))==first_ovr
    for i in range(1,3):
     picks.nth(i).locator('xpath=..').tap()
    assert compare.locator('[data-ax03-count]').inner_text()=='3/3'
    assert picks.nth(3).is_disabled()
    expected=p.evaluate("""k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k));return Object.fromEntries(C.user(s).players.map(v=>[v.id,{ovr:M.quality(v),energy:Math.round(v.energy),minutes:v.minutes,goals:v.goals}]));}""",h.SLOT_KEYS[0])
    selected=[picks.nth(i).get_attribute('data-ax03-pick') for i in range(3)]
    for pid in selected:
     for field in ('ovr','energy','minutes','goals'):
      assert int(compare.locator(f'[data-ax03-field="{field}"] [data-ax03-id="{pid}"]').get_attribute('data-value'))==expected[pid][field]
    p.screenshot(path=str(out.parent/f'ax03-compare-{lang}.png'))
    picks.nth(0).locator('xpath=..').tap()
    assert compare.locator('[data-ax03-count]').inner_text()=='2/3' and picks.nth(3).is_enabled()
    for i in (1,2):
     picks.nth(i).locator('xpath=..').tap()
    assert compare.locator('[data-ax03-count]').inner_text()=='0/3' and compare.locator('[data-uat10-empty]').is_visible()
    assert raw(p)==before
    back(d)
    row=p.locator('.r24114-player-line:visible').first
    pid=row.locator('xpath=..').get_attribute('data-r24104-squad-player')
    row.tap()
    profile=p.locator('dialog.r24114-profile-dialog[open]');profile.wait_for()
    section(p,profile.locator('[data-r251032-page-button]').nth(1))
    history=profile.locator('[data-ax03-history]:visible')
    history.locator('summary').tap()
    assert history.locator('tr[data-current="true"]').get_attribute('data-ovr')==str(expected[pid]['ovr'])
    assert history.locator('tr[data-ax03-season]').count()==1
    assert raw(p)==before
    p.screenshot(path=str(out.parent/f'ax03-history-{lang}.png'))
    back(profile);nav(p,'match')
    ok(lang+' AX03 real squad comparison, max three, actual current history, no writes')
    # AX02: compare the actual plan and estimate, with read-only preparation.
    p.locator('[data-mfw126-command="prepare"]').tap()
    d,g=opened(p,'match:more')
    # CX-MATCH-01: full squad next to the pitch; selecting a position is read-only.
    tabs=d.locator(':scope > .r24112-dialog-head > [data-mfw-prep-nav] > button')
    assert [b.get_attribute('data-r251032-page-button') for b in tabs.all()]==['match:section:r24-formation','match:section:ax02-plan','match:section:ax02-opponent']
    roster=d.locator('[data-mfw-prep-roster]:visible')
    roster.wait_for()
    # Owner screenshot regression: the tab bar must never consume the roster.
    # DESIGN-06: include the owner's 812x369 viewport as well as very short landscape.
    for vw,vh in [(w,he),(812,310),(812,369),(1366,768)]:
     p.set_viewport_size({'width':vw,'height':vh})
     geom=d.evaluate("""e=>{const h=e.querySelector('[data-mfw-match-prep-tabs]'),n=e.querySelector(':scope > .r24112-dialog-head > [data-mfw-prep-nav]'),b=h.querySelector(':scope > .r251032-pages-body'),r=h.querySelector('[data-mfw-prep-roster]'),l=r.querySelector('.mfw-prep-roster-scroll'),pitch=r.querySelector('.r24120-pitch'),row=l.querySelector('[data-mfw-prep-player]');const rect=x=>{const a=x.getBoundingClientRect();return {top:a.top,bottom:a.bottom,left:a.left,right:a.right,height:a.height,width:a.width}};return {host:rect(h),tabs:rect(n),tabButtons:[...n.children].map(rect),body:rect(b),roster:rect(r),list:rect(l),pitch:rect(pitch),row:rect(row),dialog:rect(e),layout:getComputedStyle(h).display,scroll:getComputedStyle(l).overflowY}}""")
     assert geom['layout']=='flex' and 43.9<=geom['tabs']['height']<=44.5 and all(43.9<=v['height']<=44.5 for v in geom['tabButtons']),geom
     assert geom['body']['height']>=85 and geom['body']['top']>=geom['tabs']['bottom']-1 and geom['body']['bottom']<=geom['dialog']['bottom']+1,geom
     assert geom['list']['height']>=44 and geom['row']['top']>=geom['list']['top']-1 and geom['row']['bottom']<=geom['list']['bottom']+1 and geom['scroll']=='auto',geom
     assert geom['pitch']['width']>80 and geom['list']['width']>100 and geom['pitch']['left']<geom['list']['left'],geom
     # 70/30 is an area budget, not the width split between pitch and table.
     # Count the visible pitch and the real squad table (including its data headings),
     # exclude toolbar/clear-selection controls and the dialog's safe padding.
     budget=d.evaluate("""e=>{const box=x=>x.getBoundingClientRect(),a=box(e),s=getComputedStyle(e),inner={left:a.left+parseFloat(s.paddingLeft),right:a.right-parseFloat(s.paddingRight),top:a.top+parseFloat(s.paddingTop),bottom:a.bottom-parseFloat(s.paddingBottom)},area=r=>Math.max(0,Math.min(r.right,inner.right)-Math.max(r.left,inner.left))*Math.max(0,Math.min(r.bottom,inner.bottom)-Math.max(r.top,inner.top)),pitch=e.querySelector('.mfw-prep-horizontal-pitch'),table=e.querySelector('.mfw-prep-roster-pane'),clear=table.querySelector('[data-mfw-prep-clear]'),head=e.querySelector(':scope > header'),nav=head.querySelector('[data-mfw-prep-nav]'),usable=area(inner),content=area(box(pitch))+area(box(table))-(clear.hidden?0:area(box(clear))),controls=[...head.querySelectorAll('button')].map(b=>{const r=box(b);return {width:r.width,height:r.height,inside:r.left>=box(head).left-1&&r.right<=box(head).right+1&&r.top>=box(head).top-1&&r.bottom<=box(head).bottom+1}});return {content,usable,ratio:content/usable,headerHeight:box(head).height,navHeight:box(nav).height,controls}}""")
     assert budget['ratio']>=.70 and budget['headerHeight']<=48.5 and all(v['inside'] and v['width']>=43.9 and v['height']>=43.9 for v in budget['controls']),budget
     ok(lang+' CX 70/30 '+str(vw)+'x'+str(vh),primaryContentPct=round(budget['ratio']*100,1),controlsAndSpacingPct=round((1-budget['ratio'])*100,1))
     # Physical Android report: all eleven pitch tokens must stay inside
     # their own column, without overlapping or wrapping the OVR number.
     pitch_check=roster.locator('.mfw-prep-horizontal-pitch').evaluate("""e=>{const box=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};const pitch=box(e),pane=box(e.parentElement),markers=[...e.querySelectorAll('[data-r24120-xi]')],rects=markers.map(box),inside=rects.every(r=>r.left>=pitch.left-1&&r.right<=pitch.right+1&&r.top>=pitch.top-1&&r.bottom<=pitch.bottom+1),overlap=rects.some((r,i)=>rects.slice(i+1).some(q=>Math.min(r.right,q.right)-Math.max(r.left,q.left)>1&&Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)>1)),nowrap=markers.every(m=>getComputedStyle(m.querySelector('.r24120-pitch-number')).whiteSpace==='nowrap'),positions=[...e.children].map(c=>c.querySelector('[data-r254-position]')?.dataset.r254Position);return {count:markers.length,inside,overlap,nowrap,positions,pitch,pane}}""")
     assert pitch_check['count']==11 and pitch_check['inside'] and not pitch_check['overlap'] and pitch_check['nowrap'],pitch_check
     assert pitch_check['positions']==['GK','DEF','MID','FWD'],pitch_check
     assert pitch_check['pitch']['bottom']<=pitch_check['pane']['bottom']+1,pitch_check
     # DESIGN-03: verify the rendered shirt glyph, not merely a CSS source match.
     shirts=roster.locator('.mfw-prep-horizontal-pitch').evaluate("""e=>{const markers=[...e.querySelectorAll('[data-r24120-xi]')];return markers.map(m=>{const v=m.querySelector('.r24130-pitch-metrics'),n=m.querySelector('.r24120-pitch-number'),s=getComputedStyle(v,'::before'),r=n.getBoundingClientRect(),b=m.getBoundingClientRect();return {role:m.dataset.r254Position,shirt:s.content!=='none'&&s.content!=='normal'&&s.clipPath.startsWith('polygon(')&&parseFloat(s.width)>0,ovr:n.textContent,visible:r.width>0&&r.height>0&&r.left>=b.left-1&&r.right<=b.right+1&&r.top>=b.top-1&&r.bottom<=b.bottom+1};});}""")
     assert len(shirts)==11 and all(x['shirt'] and x['visible'] and x['ovr'].strip() for x in shirts),(vw,vh,shirts)
     ok(lang+' DESIGN-03 pitch glyph and OVR '+str(vw)+'x'+str(vh),shirts=len(shirts),visibleOVR=sum(x['visible'] for x in shirts))
     p.screenshot(path=str(out.parent/f'cxmatch-layout-{lang}-{vw}x{vh}.png'))
    p.set_viewport_size({'width':w,'height':he})
    expected_roster=p.evaluate("""k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k));return Object.fromEntries(C.user(s).players.map(v=>[v.id,{ovr:M.quality(v),energy:Math.round(v.energy)}]));}""",h.SLOT_KEYS[0])
    rows=roster.locator('[data-mfw-prep-player]')
    assert rows.count()==len(expected_roster)
    for row in rows.all():
     pid=row.get_attribute('data-mfw-prep-player')
     assert int(row.get_attribute('data-ovr'))==expected_roster[pid]['ovr'] and int(row.get_attribute('data-energy'))==expected_roster[pid]['energy']
    assert roster.locator('.mfw-prep-roster-scroll').evaluate("e=>e.clientHeight>0&&getComputedStyle(e).overflowY==='auto'")
    studio=roster.evaluate("""e=>{const rows=[...e.querySelectorAll('[data-mfw-prep-player]')],markers=[...e.querySelectorAll('[data-mfw-pitch-player]')];return {rows:rows.every(r=>{const energy=r.querySelector('.mfw-studio-energy');return !!r.dataset.mfwRosterPosition&&!!r.querySelector('.mfw-studio-position')&&!!r.querySelector('.mfw-prep-player-status[data-kind]')&&energy.style.getPropertyValue('--mfw-energy')===r.dataset.energy+'%'}),markers:markers.length,field:getComputedStyle(e.querySelector('.mfw-prep-horizontal-pitch'),'::before').backgroundImage.startsWith('url(')}}""")
    assert studio['rows'] and studio['markers']==11 and studio['field'],studio
    roster.locator('[data-mfw-prep-starter]').first.tap()
    assert roster.locator('[data-current="true"]').count()==1
    comparison=roster.evaluate("""e=>{const a=e.querySelector('[data-current=true]'),rows=[...e.querySelectorAll('[data-mfw-ovr-delta]')];return {count:rows.length,correct:rows.every(r=>{const d=Number(r.dataset.ovr)-Number(a.dataset.ovr),label=(d>0?'+':'')+d;return Number(r.dataset.mfwOvrDelta)===d&&r.querySelector('.mfw-studio-delta').textContent===label})}}""")
    assert comparison['count']>0 and comparison['correct'],comparison
    swap_cx=roster.evaluate("""e=>{const ref=e.querySelector('[data-current=true]'),rows=[...e.querySelectorAll('[data-mfw-prep-player]')],candidates=rows.filter(r=>r.hasAttribute('data-mfw-prep-replacement'));return {marked:candidates.length,selected:e.querySelectorAll('[data-r24120-xi][aria-pressed=true]').length,icons:rows.every(r=>!!r.querySelector('.mfw-swap-glyph')===r.hasAttribute('data-mfw-prep-replacement')),energy:rows.filter(r=>r.hasAttribute('data-mfw-ovr-delta')).every(r=>Number(r.dataset.mfwEnergyDelta)===Number(r.dataset.energy)-Number(ref.dataset.energy)),form:rows.filter(r=>r.hasAttribute('data-mfw-ovr-delta')&&r.dataset.form!==undefined&&ref.dataset.form!==undefined).every(r=>Number(r.dataset.mfwFormDelta)===Number(r.dataset.form)-Number(ref.dataset.form)),buttons:candidates.every(r=>r.tagName==='BUTTON'&&r.dataset.mfwSwapReady==='true'&&r.getBoundingClientRect().height>=43.9)}}""")
    assert swap_cx['marked']>0 and swap_cx['selected']==1 and swap_cx['icons'] and swap_cx['energy'] and swap_cx['form'] and swap_cx['buttons'],swap_cx
    comparison_ratio=d.evaluate("""e=>{const r=x=>x.getBoundingClientRect(),s=getComputedStyle(e),a=r(e),w=a.width-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),h=a.height-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom),p=r(e.querySelector('.mfw-prep-horizontal-pitch')),t=r(e.querySelector('.mfw-prep-roster-pane')),c=r(e.querySelector('[data-mfw-prep-clear]'));return (p.width*p.height+t.width*t.height-c.width*c.height)/(w*h)}""")
    assert comparison_ratio>=.70,comparison_ratio
    assert raw(p)==before
    roster.locator('[data-mfw-prep-clear]').tap()
    assert rows.count()==len(expected_roster)
    assert raw(p)==before
    p.screenshot(path=str(out.parent/f'cxmatch-roster-{lang}.png'))
    ok(lang+' CX-MATCH direct team roster and contextual comparison without writes')
    section(p,d.locator('[data-r251032-page-button="match:section:ax02-opponent"]'))
    scout=d.locator('[data-ax02-opponent]:visible');scout.wait_for()
    # UAT07: return to a detail section at its start, not a stale scroll offset.
    host=d.locator('[data-r251032-pages="sections:match:more"]')
    if host.count():
     body=host.locator(':scope > .r251032-pages-body')
     body.evaluate('e=>{e.scrollTop=e.scrollHeight}')
     controls=d.locator(':scope > .r24112-dialog-head > [data-mfw-prep-nav] [data-r251032-page-button]')
     alternate=controls.locator('xpath=self::button[@data-r251032-page-button!="match:section:ax02-opponent"]').first
     if alternate.count():
      section(p,alternate)
      section(p,d.locator(':scope > .r24112-dialog-head > [data-mfw-prep-nav] [data-r251032-page-button="match:section:ax02-opponent"]'))
      assert body.evaluate('e=>e.scrollTop')<=1
    expected=p.evaluate("""k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k)),q=C.opponentPlan(s,C.opponent(s));return {formation:[M.shapeOf(s.tactics),M.shapeOf(q)],build:[s.tactics.build,q.build],press:[s.tactics.press,q.press],line:[s.tactics.line,q.line]};}""",h.SLOT_KEYS[0])
    for key,pair in expected.items():
     row=scout.locator(f'[data-ax02-tactic="{key}"]')
     assert [row.get_attribute('data-own'),row.get_attribute('data-opponent')]==pair
     expected_diff='unknown' if any(not isinstance(v,str) or not v or v=='—' for v in pair) else 'same' if pair[0]==pair[1] else 'different'
     assert row.get_attribute('data-mfw-tactic-diff')==expected_diff,(key,pair,expected_diff)
    proposal=scout.locator('[data-r23-act="ax02-apply"]')
    if proposal.count():
     proposal.tap();decide(p,False)
     assert raw(p)==before
    p.screenshot(path=str(out.parent/f'ax02-opponent-{lang}.png'))
    assert raw(p)==before
    back(d)
    ok(lang+' AX02 actual opponent comparison and read-only/cancel preparation')

    # Match Studio: two actual taps replace a starter with an eligible reserve.
    p.locator('[data-mfw126-command="prepare"]').tap()
    d,_=opened(p,'match:more')
    section(p,d.locator('[data-r251032-page-button="match:section:r24-formation"]'))
    roster=d.locator('[data-mfw-prep-roster]:visible')
    choice=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),d=document.querySelector('dialog[data-r24112-key="match:more"][open]');for(const sel of d.querySelectorAll('select[data-r23-xi]')){const opt=[...sel.options].find(o=>!o.disabled&&!s.lineup.includes(o.value));if(opt)return {slot:Number(sel.dataset.r23Xi),player:opt.value,xi:s.lineup.slice()};}return null;}""",h.SLOT_KEYS[0])
    assert choice is not None,'QA roster has no eligible reserve'
    roster.locator('[data-r24120-xi="'+str(choice['slot'])+'"]').tap()
    assert raw(p)==before
    candidate=roster.locator('[data-mfw-prep-player="'+choice['player']+'"][data-mfw-swap-ready="true"]')
    assert candidate.locator('.mfw-swap-glyph').inner_text()=='⇄'
    p.screenshot(path=str(out.parent/f'cxmatch-swap-before-{lang}.png'))
    candidate.tap()
    p.wait_for_function("([k,i,id])=>MFR23Career.unpack(localStorage.getItem(k)).lineup[i]===id",arg=[h.SLOT_KEYS[0],choice['slot'],choice['player']])
    d=p.locator('dialog[data-r24112-key="match:more"][open]')
    roster=d.locator('[data-mfw-prep-roster]:visible')
    roster.locator('[data-mfw-swap-result="success"]').wait_for()
    expected_xi=choice['xi'][:];expected_xi[choice['slot']]=choice['player']
    actual_xi=p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k)).lineup',h.SLOT_KEYS[0])
    assert actual_xi==expected_xi and raw(p)[1:]==before[1:],(actual_xi,expected_xi)
    assert roster.locator('[data-r24120-xi="'+str(choice['slot'])+'"]').get_attribute('data-mfw-pitch-player')==choice['player']
    assert roster.locator('[data-current="true"]').get_attribute('data-mfw-prep-player')==choice['player']
    p.screenshot(path=str(out.parent/f'cxmatch-swap-after-{lang}.png'))
    before=raw(p)
    back(d)
    ok(lang+' Match Studio two taps persisted exact XI and preserved other slots')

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
    # MATCHART-03: replay is optional and cannot change the saved result.
    saved=raw(p)
    scene=p.locator('[data-final-scene] .mfw-final-scene')
    scene.wait_for()
    # The isolated browser embeds local CSS images as data URLs. Check the actual
    # asset bytes in the visible scene instead of a filename erased by inlining.
    tunnel = base64.b64encode((root / 'assets/mfw-match-tunnel-3d.webp').read_bytes()).decode('ascii')
    background = scene.evaluate("e => getComputedStyle(e).backgroundImage")
    assert tunnel and (';base64,' + tunnel + '"') in background
    scene.locator('[data-final-replay]').tap()
    p.locator('[data-mfw109-pitch]').wait_for(state='visible')
    p.locator('[data-final-return]').tap()
    scene.wait_for()
    assert raw(p)==saved
    ok(lang+' full simulation and other slots untouched',bodyHeight=g['height'])
    # CX-IMMERSION-01: inspect actual completed fixture and current player records,
    # then use the real Home / Inbox / News UI without writing either career.
    played=raw(p)
    evidence=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),players=C.user(s).players.filter(p=>p.minutes>0&&Number.isFinite(p.goals));return {rounds:s.results.map(rs=>rs.filter(f=>f.home!==C.USER&&f.away!==C.USER&&Number.isInteger(f.h)&&Number.isInteger(f.a)).map(f=>[f.home+'|'+f.away,f.h+'-'+f.a])),players:players.map(p=>[p.id,p.goals,p.minutes]),season:C.seasonNumber(s)}}""",h.SLOT_KEYS[0])
    nav(p,'home');home.wait_for()
    assert home.locator('[data-mfw-home-tile]').count()==9
    home.locator('[data-mfw-home-tile="inbox"]').tap()
    launcher=p.locator('#mfw-immersion-news > button.r24112-open:visible')
    launcher.wait_for()
    launcher.tap()
    news=p.locator('#mfw-immersion-news > dialog[open]');news.wait_for()
    g=h.geometry(news);h.in_view(g,'Football news')
    assert news.locator('.mfw-news-group').count()<=3
    assert news.locator('[data-mfw-news-item]').count()<=7
    league=news.locator('[data-mfw-news-item="league"]')
    rounds=[(i+1,rows) for i,rows in enumerate(evidence['rounds']) if rows]
    if rounds:
     assert league.count()==1
     round_no,rows=rounds[-1]
     assert int(league.get_attribute('data-news-round'))==round_no
     assert [league.get_attribute('data-news-source'),league.get_attribute('data-news-score')] in rows
     assert int(league.get_attribute('data-news-season'))==evidence['season']
    else:assert league.count()==0
    spotlight=news.locator('[data-mfw-news-item="player"]')
    if evidence['players']:
     assert spotlight.count()==1
     source=spotlight.get_attribute('data-news-source')
     goals=int(spotlight.get_attribute('data-news-goals'));minutes=int(spotlight.get_attribute('data-news-minutes'))
     assert [source,goals,minutes] in evidence['players']
     assert (goals,minutes)==max((row[1],row[2]) for row in evidence['players'])
    else:assert spotlight.count()==0
    assert raw(p)==played,'News wrote a career'
    p.screenshot(path=str(out.parent/f'immersion-news-{lang}.png'))
    if league.count():
     league.locator('[data-r24121-context="competition"]').tap()
     p.locator('.r2482-screen[data-r2482-screen="table"]:visible').wait_for()
    else:back(news)
    assert raw(p)==played,'News navigation wrote a career'
    ok(lang+' actual football news and spotlight, read-only')
    # AX01: a separate identical fixture exercises native live actions.
    nav(p,'close');p.locator('#r23-entry [data-r23-slot="2"]').tap();nav(p,'match')
    p.locator('[data-mfw126-command="prepare"]').tap()
    d,g=opened(p,'match:more')
    section(p,d.locator('[data-r251032-page-button="match:section:ax02-opponent"]'))
    scout=d.locator('[data-ax02-opponent]:visible')
    proposal=scout.locator('[data-r23-act="ax02-apply"]')
    if proposal.count():
     value=proposal.get_attribute('data-ax02-value')
     prior=raw(p)
     proposal.tap();decide(p,True)
     p.wait_for_function("([k,v])=>MFR23Career.unpack(localStorage.getItem(k)).tactics.build===v",arg=[h.SLOT_KEYS[1],value])
     assert raw(p)[0]==prior[0] and raw(p)[2:]==prior[2:]
     ok(lang+' AX02 native plan acceptance and slot isolation')
    d=p.locator('dialog[data-r24112-key="match:more"][open]');back(d)
    p.locator('[data-mfw126-command="play"]').tap()
    p.wait_for_function("k=>['live','half'].includes(MFR23Career.unpack(localStorage.getItem(k)).phase)",arg=h.SLOT_KEYS[1])
    live=p.locator('[data-ax01-workspace]:visible');live.wait_for()
    def verify_ax01():
     result=p.evaluate("""k=>{const s=MFR23Career.unpack(localStorage.getItem(k)),m=s.match,M=MFR23Match,q=M.stats(m),t=M.minute(m),snap=document.querySelector('[data-ax01-snapshot]'),rows=[...document.querySelectorAll('[data-ax01-from]')];return {minute:t,snapshot:Number(snap.dataset.minute),shots:snap.querySelector('[data-ax01-metric="shots"]').dataset.home===String(q.home.shots)&&snap.querySelector('[data-ax01-metric="shots"]').dataset.away===String(q.away.shots),intervals:rows.length===Math.ceil(t/15)&&rows.every((r,i)=>{const a=Number(r.dataset.ax01From),b=Number(r.dataset.ax01To),v=M.interval(m,a,b);return a===15*i&&b===Math.min(a+15,t)&&Number(r.dataset.home)===v.home.shots&&Number(r.dataset.away)===v.away.shots&&Number(r.dataset.homeGoals)===v.home.goals&&Number(r.dataset.awayGoals)===v.away.goals})};}""",h.SLOT_KEYS[1])
     assert result['minute']==result['snapshot'] and result['shots'] and result['intervals'],result
     return result['minute']
    t=verify_ax01()
    current=raw(p)
    assert live.locator('.mfw-ax01-live-actions > button').count()==3
    # DESIGN-04: read the actual saved checkpoint and derived visual bars.
    expected_live=p.evaluate("""k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k)),m=s.match;return {minute:M.minute(m),score:M.score(m),own:C.userSide(s),stats:M.stats(m)};}""",h.SLOT_KEYS[1])
    for vw,vh in [(w,he),(812,369),(1366,768)]:
     p.set_viewport_size({'width':vw,'height':vh})
     p.wait_for_function("""()=>{const c=document.querySelector('[data-mfw109-pitch]');return !!c&&c.getBoundingClientRect().width>0&&c.getBoundingClientRect().height>0&&c.getContext('2d').getImageData(0,0,1,1).data[3]>0;}""")
     board=live.locator('[data-mfw109-board]')
     score=board.locator('.mfw109-score')
     assert score.get_attribute('data-mfw-saved-minute')==str(expected_live['minute'])
     assert score.locator('.r24102-score-value').inner_text()==' – '.join(map(str,expected_live['score']))
     assert score.locator('[data-mfw-score-own="true"]').get_attribute('data-mfw-score-team')==expected_live['own']
     assert abs(score.evaluate("e=>parseFloat(e.style.getPropertyValue('--mfw-saved-progress'))")-100*expected_live['minute']/90)<.001
     assert board.locator('.mfw109-replay-tag').inner_text()==('Redare' if lang=='ro' else 'Replay')
     assert board.locator('[data-mfw109-result]').count()==1
     for metric in ('shots','onTarget','possession'):
      home_value,away_value=expected_live['stats']['home'].get(metric),expected_live['stats']['away'].get(metric)
      row=live.locator('[data-ax01-metric="'+metric+'"]')
      comparable=isinstance(home_value,(int,float)) and isinstance(away_value,(int,float)) and home_value>=0 and away_value>=0 and home_value+away_value>0 and (metric!='possession' or expected_live['minute']>0)
      assert row.get_attribute('data-mfw-comparable')==str(comparable).lower(),(metric,home_value,away_value)
      if comparable:
       assert abs(row.evaluate("e=>parseFloat(e.style.getPropertyValue('--mfw-home-share'))")-100*home_value/(home_value+away_value))<.001
       assert row.evaluate("e=>getComputedStyle(e).backgroundImage.startsWith('linear-gradient(')")
      else:assert row.evaluate("e=>!e.style.getPropertyValue('--mfw-home-share')")
     assert raw(p)==current,'Replay or viewport resize wrote career bytes'
     p.screenshot(path=str(out.parent/f'design04-live-{lang}-{vw}x{vh}.png'))
     ok(lang+' DESIGN-04 actual scoreboard, bars and canvas '+str(vw)+'x'+str(vh),minute=expected_live['minute'],own=expected_live['own'])
    p.set_viewport_size({'width':w,'height':he})
    # DESIGN-05: edit then revert the formation and one instruction via visible controls.
    live.locator('[data-r23-act="coach-panel"]').tap()
    decisions=p.locator('#r23-decisions > dialog[open]')
    decisions.wait_for()
    # FREE-03.2C: live decisions open on Subs; formation and instructions live on the Plan tab.
    plan_tab=decisions.locator('[data-lb-tab="plan"]')
    if plan_tab.count() and plan_tab.get_attribute('aria-pressed')!='true':
     plan_tab.tap();decisions.locator('.mfw-lb-plan:not([hidden])').wait_for()
    formation=decisions.locator('[data-mfw109-formation]')
    original=formation.input_value()
    alternative=formation.locator('option').evaluate_all('es=>es.find(e=>!e.disabled&&!e.selected)?.value')
    assert alternative and alternative!=original
    preview=decisions.locator('[data-mfw-formation-preview]')
    summary=decisions.locator('[data-mfw-decision-summary]')
    assert preview.get_attribute('data-mfw-shape')==original
    assert preview.locator('i').count()==11
    choose_visible(p,formation,alternative)
    assert preview.get_attribute('data-mfw-shape')==alternative
    roles=p.evaluate('f=>MFR23Match.shapeRoles(f)',alternative)
    for role in ('GK','DEF','MID','FWD'):
     assert preview.locator('[data-mfw-shape-role="'+role+'"]').get_attribute('data-count')==str(roles.count(role))
    assert formation.locator('xpath=..').get_attribute('data-mfw-tactic-pending')=='true'
    assert summary.get_attribute('data-mfw-cx-pending')=='true'
    press=decisions.locator('[data-r23-plan="press"]')
    old_press=press.input_value()
    new_press=press.locator('option').evaluate_all('es=>es.find(e=>!e.disabled&&!e.selected)?.value')
    choose_visible(p,press,new_press)
    assert press.locator('xpath=..').get_attribute('data-mfw-tactic-pending')=='true'
    # FREE-03.2C3: in Live 2D the decision summary is a strip of undoable items; the match-room draft keeps the count.
    items=summary.locator('[data-lb-item]')
    if items.count():
     import re as _re
     edits=_re.search(r'(\d+)',p.locator('[data-r24102-draft]').text_content())
     assert edits and items.count()==int(edits.group(1)),(items.count(),p.locator('[data-r24102-draft]').text_content())
     assert all(items.nth(i).locator('[data-lb-cancel]').count()==1 for i in range(items.count()))
    else:
     assert summary.text_content()==p.locator('[data-r24102-draft]').text_content()
    assert raw(p)==current,'Unconfirmed tactical draft wrote career bytes'
    p.screenshot(path=str(out.parent/f'design05-tactical-draft-{lang}.png'))
    choose_visible(p,press,old_press)
    choose_visible(p,formation,original)
    assert preview.get_attribute('data-mfw-shape')==original
    assert formation.locator('xpath=..').get_attribute('data-mfw-tactic-pending')=='false'
    assert press.locator('xpath=..').get_attribute('data-mfw-tactic-pending')=='false'
    assert summary.get_attribute('data-mfw-cx-pending')=='false'
    assert raw(p)==current,'Reverting tactical draft wrote career bytes'
    back(decisions)
    # A nested dialog may leave its original parent open; close only visible Back controls.
    for _ in range(3):
     parents=p.locator('#r23-panel dialog.r24112-dialog[open]')
     if not parents.count():break
     key=parents.last.get_attribute('data-r24112-key')
     back(p.locator(f'dialog[data-r24112-key="{key}"][open]'))
    assert p.locator('#r23-panel dialog.r24112-dialog[open]').count()==0
    assert raw(p)==current
    ok(lang+' DESIGN-05 actual formation and tactic edit/revert, no save mutation')
    live.locator('[data-ax01-simulation]').tap();d,g=opened(p,'match:live-simulation')
    assert d.locator('[data-r23-mode="full"]').count()==1
    assert d.locator('[data-mfw109-chain]').count()==1
    back(d);assert raw(p)==current
    live.locator('[data-ax01-analysis]').tap();d,g=opened(p,'match:ax01-analysis')
    d.locator('[data-ax01-flow] > summary').tap()
    assert d.locator('[data-ax01-flow]').get_attribute('open') is not None
    assert verify_ax01()==t and raw(p)==current
    p.screenshot(path=str(out.parent/f'ax01-analysis-{lang}.png'))
    back(d)
    live.locator('.mfw-ax01-live-actions > [data-r23-mode="live"]').tap()
    p.wait_for_function("([k,t])=>MFR23Match.minute(MFR23Career.unpack(localStorage.getItem(k)).match)>t",arg=[h.SLOT_KEYS[1],t])
    p.locator('[data-ax01-workspace]:visible').wait_for()
    assert verify_ax01()==t+5 and raw(p)[0]==current[0] and raw(p)[2:]==current[2:]
    p.screenshot(path=str(out.parent/f'ax01-live-{lang}.png'))
    p.locator('[data-ax01-simulation]').tap();d,g=opened(p,'match:live-simulation')
    d.locator('[data-r23-mode="full"]').tap()
    p.wait_for_function("k=>MFR23Career.unpack(localStorage.getItem(k)).phase==='report'",arg=h.SLOT_KEYS[1])
    p.locator('[data-r24102-state="final"]:visible').wait_for()
    assert verify_ax01()==90 and raw(p)[0]==current[0] and raw(p)[2:]==current[2:]
    ok(lang+' AX01 native live step, analysis read-only, real interval statistics, full match and slot isolation')

   finally:ctx.close()
  # Retained naturally simulated S10 archive, prepared with the real current
  # reader. Source evidence is calculated in Node independently of the UI.
  code="""const C=require('./js/r23-career.js'),D=require('./js/r24-competition.js'),fs=require('fs');const s=C.prepareCurrent(C.unpack(fs.readFileSync('docs/r25-10-33-qa/fixtures/season-10.json','utf8')));const last=s.competitionBasic?.seasons.at(-1),foreign=Object.keys(last?.foreign||{}).map(code=>({code,season:last.season,row:D.archivedTable(s,code,last.season,1)?.[0]})).filter(x=>x.row),international=[...(s.world?.globalRecords||[]).map(c=>({c,source:'globalArchive'})),...(s.world?.continentalRecords||[]).map(c=>({c,source:'continentalArchive'}))].map(({c,source})=>({source,kind:c.kind,region:c.region||C.competitionRegion(s.country),season:c.season,round:c.rounds.length,winner:c.winner,final:c.rounds.at(-1)?.[0]})),deals=(s.rosterBasic?.aiDeals||[]).slice(-12),growth=C.clubJourney(s);process.stdout.write(JSON.stringify({raw:C.pack(s),season:C.seasonNumber(s),foreign,international,deals,milestone:growth.milestone,history:s.journey?.history||[]}));"""
  archive=json.loads(subprocess.check_output(['node','-e',code],cwd=root))
  assert archive['foreign'] and archive['international'],'Retained fixture lacks international/foreign archives'
  assert archive['milestone'],'Retained fixture lacks club milestone'
  for lang,w,he,theme in [('en',1366,768,'compact'),('ro',800,360,'classic')]:
   method='tap' if lang=='ro' else 'click'
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=lang=='ro',is_mobile=lang=='ro',service_workers='block',reduced_motion='reduce')
   ctx.route('**/*',lambda route:route.abort())
   p=h.boot(ctx,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,h.SLOT_KEYS[0]:archive['raw']})
   attach_responsive_audit(p,root,report)
   try:
    getattr(p.locator('#r23-entry [data-r23-slot="1"]'),method)()
    before=raw(p)
    def show_news():
     navigate(p,'messages',method)
     launch=p.locator('#mfw-immersion-news > button.r24112-open:visible')
     launch.wait_for()
     getattr(launch,method)()
     d=p.locator('#mfw-immersion-news > dialog[open]');d.wait_for()
     h.in_view(h.geometry(d),'Archived football news')
     assert d.locator('.mfw-news-group').count()<=3
     assert d.locator('[data-mfw-news-item]').count()<=7
     return d
    news=show_news()
    final=news.locator('[data-mfw-news-item="international"]')
    assert final.count()==1
    source=final.get_attribute('data-news-origin')
    region=final.get_attribute('data-news-region')
    kind=final.get_attribute('data-news-competition')
    year=int(final.get_attribute('data-news-season'))
    round_no=int(final.get_attribute('data-news-round'))
    match=final.get_attribute('data-news-source')
    recorded=[r for r in archive['international'] if r['source']==source and r['region']==region and r['kind']==kind and r['season']==year and r['round']==round_no and r['winner']==final.get_attribute('data-news-winner') and r['final'] and r['final']['home']+'|'+r['final']['away']==match]
    assert len(recorded)==1 and final.get_attribute('data-news-score')==str(recorded[0]['final']['h'])+'-'+str(recorded[0]['final']['a'])
    assert year==max(r['season'] for r in archive['international'])
    getattr(final.locator('[data-r24121-context="international-cup"]'),method)()
    p.locator('.r2482-screen[data-r2482-screen="table"]:visible').wait_for()
    rendered=p.locator('[data-mfw129-source="'+source+'"] [data-mfw129-match="'+match+'"]:visible')
    rendered.wait_for()
    assert rendered.locator('b').first.inner_text().strip()==str(recorded[0]['final']['h'])+' – '+str(recorded[0]['final']['a'])
    assert raw(p)==before,'International news navigation wrote a career'
    news=show_news()
    champion=news.locator('[data-mfw-news-item="foreign-champion"]')
    assert champion.count()==1
    country=champion.get_attribute('data-news-country')
    winner=champion.get_attribute('data-news-source')
    year=int(champion.get_attribute('data-news-season'))
    expected=next(r for r in archive['foreign'] if r['code']==country and r['season']==year)
    assert winner==expected['row']['id'] and int(champion.get_attribute('data-news-points'))==expected['row']['pts']
    getattr(champion.locator('[data-r24121-context="foreign-league"]'),method)()
    p.locator('.r2482-screen[data-r2482-screen="table"]:visible').wait_for()
    table=p.locator('.mfw129-table-wrap:visible tbody tr').first
    assert table.get_attribute('data-mfw129-row')==winner
    assert table.locator('td').last.inner_text().strip()==str(expected['row']['pts'])
    assert raw(p)==before,'Foreign championship news wrote a career'
    # CX-FLOW-02: the Home standings shortcut must not retain the foreign
    # association/edition just inspected. Compare every own-league row.
    expected_own=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),v=C.competitionLeague(s,s.country,C.seasonNumber(s),s.tier,false);return v.rows.map(t=>[String(t.id),String(t.pts)]);}""",h.SLOT_KEYS[0])
    navigate(p,'home',method)
    getattr(p.locator('[data-mfw-home-tile="league"]'),method)()
    own_table=p.locator('.mfw129-table-wrap:visible');own_table.wait_for()
    actual_own=own_table.locator('tbody tr').evaluate_all("es=>es.map(e=>[e.dataset.mfw129Row,e.lastElementChild.textContent.trim()])")
    assert actual_own==expected_own,'Home standings retained another competition'
    assert p.locator('[data-mfw129-action="view"][data-mfw129-value="table"]').get_attribute('aria-pressed')=='true'
    assert raw(p)==before,'Own-league navigation wrote a career'
    ok(lang+' direct current own-league standings from archived foreign league',rows=len(actual_own))
    news=show_news()
    deal=news.locator('[data-mfw-news-item="transfer"]')
    covered_ai=bool(deal.count())
    if covered_ai:
     ident=deal.get_attribute('data-news-source')
     expected=next(d for d in archive['deals'] if d['id']==ident)
     assert int(deal.get_attribute('data-news-amount'))==expected['amount']
     getattr(deal.locator('[data-r24121-context="ai-deal"]'),method)()
     exchange=p.locator('[data-mfw-ai-deal="'+ident+'"]:visible')
     exchange.wait_for()
     # Primary History content must stay in the scroll owner, not in a
     # top-layer dialog relocated to the Market rail by compactLayout.
     market_body=p.locator('.r2482-screen[data-r2482-screen="market"] > .r251032-market-body')
     assert market_body.locator(':scope > #r24121-market-history').count()==1
     assert market_body.locator(':scope > [data-r247d2-ai-history]').count()==1
     assert exchange.evaluate("e=>!!e.closest('.r251032-market-body')&&!e.closest('dialog')"),'Archive record is not in the primary Market body'
     assert p.locator('#r23-panel dialog[open]').count()==0,'Archive route opened a modal over career navigation'
     assert exchange.evaluate('e=>e===document.activeElement||e.contains(document.activeElement)')
     placement=exchange.evaluate("""e=>{const body=e.closest('.r251032-market-body'),screen=e.closest('.r2482-screen'),shell=e.closest('.r251032-shell'),rail=shell.querySelector(':scope > .r251032-career-rail');const a=e.getBoundingClientRect(),b=body.getBoundingClientRect(),s=screen.getBoundingClientRect(),q=rail.getBoundingClientRect();return {card:[a.left,a.top,a.right,a.bottom],body:[b.left,b.top,b.right,b.bottom],screen:[s.left,s.top,s.right,s.bottom],rail:[q.left,q.top,q.right,q.bottom],railVisible:!!rail.getClientRects().length,bodyScroll:body.scrollTop,shellScroll:[shell.scrollLeft,shell.scrollTop],screenScroll:[screen.scrollLeft,screen.scrollTop]};}""")
     print('CX-FLOW-06 archive placement',lang,json.dumps(placement),flush=True)
     assert placement['card'][3]>placement['body'][1] and placement['card'][1]<placement['body'][3],placement
     if placement['railVisible']:
      assert placement['rail'][2]<=placement['screen'][0]+1,placement
     assert raw(p)==before,'AI exchange navigation wrote a career'
     news=show_news()
    milestone=news.locator('[data-mfw-news-item="milestone"]')
    assert milestone.count()==1
    assert milestone.get_attribute('data-news-source')==archive['milestone']['kind']
    assert int(milestone.get_attribute('data-news-season'))==archive['milestone']['season']
    eligible=[r for r in archive['history'] if r.get('played',0)>0]
    if eligible:
     best=next(r for r in eligible if r['season']==int(milestone.get_attribute('data-news-best-season')))
     assert int(milestone.get_attribute('data-news-best-points'))==best['points']
     assert int(milestone.get_attribute('data-news-best-played'))==best['played']
     assert best['points']/best['played']==max(r['points']/r['played'] for r in eligible)
    p.screenshot(path=str(out.parent/f'immersion-archive-{lang}.png'))
    getattr(milestone.locator('[data-r24121-context="club-story"]'),method)()
    p.locator('.r2482-screen[data-r2482-screen="club"]:visible').wait_for()
    p.locator('[data-ax13-legacy]:visible').wait_for()
    assert raw(p)==before,'Club milestone navigation wrote a career'
    ok(lang+' archived international final, foreign standings and milestone routes',season=archive['season'],aiExchangeCovered=covered_ai)
    # Enter Finance after the ledger has been selected; the overview is the
    # default entry, but a real calendar due-date link still focuses the due date.
    expected_finance=p.evaluate("""k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k)),f=C.finance(s);return {cash:f.balance,due:f.nextDueDay};}""",h.SLOT_KEYS[0])
    def finance_overview():
     host=p.locator('[data-r251032-pages="finance:main"]')
     host.wait_for()
     assert host.locator('[data-r251032-page-button="0"]').get_attribute('aria-selected')=='true'
     cash=p.locator('[data-uat12-cash]:visible');cash.wait_for()
     assert int(cash.get_attribute('data-uat12-cash'))==expected_finance['cash']
     assert host.locator(':scope > .r251032-pages-body').evaluate('e=>e.scrollTop')<=1
     assert raw(p)==before,'Finance overview changed the career'
     return host
    def exercise_ledger(host):
     ledger=host.locator('[data-ax06-ledger]')
     if host.get_attribute('data-mfw-center-rail'):
      rail=host.locator(':scope > [data-mfw-center-direct]');assert rail.is_visible()
      assert rail.evaluate("""e=>{const r=e.getBoundingClientRect(),a=[...e.querySelector(':scope > nav').children].map(n=>n.matches('button')?n:n.querySelector(':scope > button')).filter(Boolean);return e.scrollHeight<=e.clientHeight+2&&a.every(n=>{const b=n.getBoundingClientRect();return b.height>=20&&b.top>=r.top-1&&b.bottom<=r.bottom+1&&b.right<=r.right+1;});}""")
      getattr(host.locator('[data-r251032-page-button="1"]'),method)()
      assert host.locator('[data-r251032-page-button="1"]').get_attribute('aria-selected')=='true'
     elif host.evaluate("e=>e.classList.contains('mfw-adaptive-paired')"):
      # On split desktop both panes are visible and the redundant rail is
      # intentionally hidden. Exercise actual visible ledger controls instead.
      assert not host.locator(':scope > .r251032-section-rail').is_visible()
      assert host.locator('.r24120-finance-summary').is_visible()
     else:
      section(p,host.locator('[data-r251032-page-button="1"]'),method)
      assert host.locator('[data-r251032-page-button="1"]').get_attribute('aria-selected')=='true'
     ledger.wait_for(state='visible')
     for kind in ('expense','all'):
      control=ledger.locator('[data-mfw-cx3-ledger-filter="'+kind+'"]')
      getattr(control,method)()
      assert control.get_attribute('aria-pressed')=='true'
     if host.get_attribute('data-mfw-center-rail'):
      for field,attr in [('date','data-day'),('amount','data-amount'),('balance','data-balance')]:
       button=ledger.locator('[data-mfw-finance-sort="'+field+'"]')
       for _ in range(2):
        getattr(button,method)()
        direction=button.get_attribute('data-mfw-trx-direction')
        values=ledger.locator('[data-ax06-index]').evaluate_all('(es,a)=>es.map(e=>Number(e.getAttribute(a)))',attr)
        assert values==sorted(values,reverse=direction=='desc'),(field,direction,values)
      assert ledger.locator('[data-mfw-finance-sort="kind"]').is_visible()
     assert raw(p)==before,'Ledger controls changed the career'
    navigate(p,'finance',method)
    host=finance_overview()
    exercise_ledger(host)
    navigate(p,'home',method)
    getattr(p.locator('[data-mfw-home-tile="finance"]'),method)()
    host=finance_overview()
    exercise_ledger(host)
    header=p.locator('.r24120-balance')
    if header.is_visible():
     getattr(header,method)()
     host=finance_overview()
    # On single-pane layouts leave the ledger selected. On paired desktop
    # exercise its visible controls, never a hidden tab or hidden launcher.
    host=p.locator('[data-r251032-pages="finance:main"]')
    exercise_ledger(host)
    navigate(p,'table',method)
    getattr(p.locator('[data-mfw129-action="section"][data-mfw129-value="calendar"]'),method)()
    getattr(p.locator('[data-mfw129-action="view"][data-mfw129-value="deadlines"]'),method)()
    getattr(p.locator('.mfw-cc2-deadlines [data-r24121-context="finance"]'),method)()
    due=p.locator('[data-r24121-due]:visible');due.wait_for()
    assert int(due.get_attribute('data-uat12-due'))==expected_finance['due']
    assert due.evaluate('e=>e===document.activeElement||e.contains(document.activeElement)')
    assert p.locator('[data-r251032-pages="finance:main"] [data-r251032-page-button="0"]').get_attribute('aria-selected')=='true'
    assert raw(p)==before,'Due-date route changed the career'
    ok(lang+' finance overview, retained ledger access and actual calendar due-date route')
   finally:ctx.close()
  b.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
