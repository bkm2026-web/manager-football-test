"""Owner screenshot defects: landscape match heading and flattened U20 navigation.
Actual injected UI; read-only navigation + real promotion cancel. No Android claim."""
import importlib.util
import json
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'status':'RUNNING','checks':[],'errors':[]}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def raw(p):return p.evaluate('keys=>keys.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def visible(p,selector):return p.locator(selector+':visible')
def nav(p,tab):
 p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').tap()
def check_match(p,tag):
 room=visible(p,'.mfw-rule3-prematch');room.wait_for()
 title=room.locator('.mfw-rule3-match-title > span')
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
   try:
    # Generate a league and an actual eligible cup fixture via the real commands.
    p.evaluate("""keys=>{const C=MFR23Career,make=()=>C.createCurrent({country:'ROU',manager:'QA',name:'Q',seed:42,color:'#15803d'}),go=(s,type,p={})=>C.commandCurrent(s,{type,...p});let s=make();while(!C.fixture(s))s=go(go(s,'bye'),'next');let cup=s;while(cup.phase==='ready'){cup=go(C.fixture(cup)?go(cup,'kickoff',{mode:'full'}):go(cup,'bye'),'next');}const kind=C.worldNavigation(cup).next[0];if(!kind)throw Error('Missing actual cup');cup=go(cup,'cup-open',{kind});if(!C.cupFixture(cup))throw Error('Missing user cup fixture');localStorage.setItem(keys[0],C.pack(s));localStorage.setItem(keys[1],C.pack(cup));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",h.SLOT_KEYS)
    before=raw(p)
    p.locator('#r23-entry [data-r23-slot="1"]').tap();nav(p,'match');check_match(p,lang+'-league')
    nav(p,'club');host=p.locator('[data-r251032-pages="club:workspace"]')
    host.locator('[data-r251032-page-button="club:section:r252-academy"]').tap()
    academy=visible(p,'#r252-academy');academy.wait_for()
    assert host.evaluate('e=>e.classList.contains("mfw-rule3-academy-active")')
    assert p.locator('.r251032-career-rail:visible').count()==1
    assert host.locator('.r251032-section-rail:visible').count()==0
    tabs=academy.locator('[data-r251032-pages="academy:workspace"] > nav')
    assert tabs.get_attribute('aria-orientation')=='horizontal'
    assert tabs.locator('button').count()==3
    rects=[h.geometry(b) for b in tabs.locator('button').all()]
    for g in rects:h.in_view(g,'academy tab');assert g['height']>=43.9
    assert max(g['top'] for g in rects)-min(g['top'] for g in rects)<=2
    assert academy.locator('.mfw111-youth-list [data-r252-player]').count()==18
    tabs.locator('[data-r251032-page-button="league"]').tap()
    academy.locator('.mfw111-youth-standings:visible').wait_for()
    tabs.locator('[data-r251032-page-button="history"]').tap()
    academy.locator('[data-r251032-page="history"]:visible').wait_for()
    tabs.locator('[data-r251032-page-button="roster"]').tap()
    p.screenshot(path=str(out.parent/(lang+'-academy.png')))
    target=academy.locator('[data-r23-act="academy-promote"]:enabled').first
    target.scroll_into_view_if_needed()
    p.once('dialog',lambda q:q.dismiss());target.tap()
    assert raw(p)==before
    academy.locator('[data-mfw-rule3-club-back]').tap()
    assert host.locator(':scope > .r251032-section-rail:visible').count()==1
    host.locator('[data-r251032-page-button="club:section:r246-sponsors"]').tap()
    visible(p,'#r246-sponsors').wait_for()
    assert raw(p)==before
    report['checks'].append({'screen':lang+'-academy','tabs':rects,'readOnly':True,'backAndSponsors':True})
    # Return through the existing main-menu action (no new route).
    p.locator('.r251032-rail-footer [data-r23-act="close"]').tap()
    p.locator('#r23-entry [data-r23-slot="2"]').tap();nav(p,'match');check_match(p,lang+'-cup')
    assert raw(p)==before
   finally:ctx.close()
  browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as error:
 report['status']='FAIL';report['failure']=str(error);raise
finally:save()
