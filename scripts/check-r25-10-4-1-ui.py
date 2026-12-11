"""Isolated Chromium touch/geometry regression for R25.10.4.1 (no production storage)."""
from pathlib import Path
import argparse, importlib.util, json, os, time
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('root',type=Path);parser.add_argument('report',type=Path);parser.add_argument('--smoke',action='store_true');args=parser.parse_args();root=args.root.resolve();out=args.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'gestures':[],'errors':[]}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2))
def ok(name):r['checks'].append(name);print(name,flush=True);persist()
def geom(loc):return h.geometry(loc)
def inspect(loc,name):g=geom(loc);h.in_view(g,name);assert g['overflowX']<=2,(name,g);return g
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  c=b.new_context(viewport={'width':732,'height':292},has_touch=True,is_mobile=True,device_scale_factor=2,service_workers='block');c.route('**/*',lambda route:route.abort());p=h.boot(c,root,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'})
  raw=p.evaluate('''k=>{const s=MFR23Career.create({country:'ROU',manager:'QA',name:'Test QA',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const raw=MFR23Career.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS[0]);cdp=c.new_cdp_session(p)
  def unchanged():assert p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==raw,'navigation changed save'
  def dismiss():
   for _ in range(12):
    if not p.locator('dialog[open]').count():return
    p.keyboard.press('Escape')
   raise AssertionError('dialog stack did not close')
  def visit(tab):
   dismiss();p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').tap();p.locator(f'[data-r2482-screen="{tab}"]').wait_for(state='visible');p.wait_for_timeout(40)
  def snap(name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
  def pick(key,value):
   p.locator(f'[data-r251032-global-select="{key}"]').tap();d=p.locator('dialog.r251032-global-picker[open]');inspect(d,key);d.locator(f'[data-r251032-value="{value}"]').tap()
  def swipe(loc,down=True):
   box=loc.bounding_box();x=box['x']+box['width']*.60;top=box['y']+12;bottom=box['y']+box['height']-12;assert bottom-top>25,(box,loc);a,z=(bottom,top) if down else (top,bottom)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':a}]})
   for i in range(1,11):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':a+(z-a)*i/10}]});p.wait_for_timeout(18)
   cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});p.wait_for_timeout(170)
  def scroll(loc,name):
   inspect(loc,name);read=lambda:loc.evaluate('e=>[e.scrollTop,e.scrollHeight-e.clientHeight]');loc.evaluate('e=>e.scrollTop=0');initial,limit=read();assert limit>15,(name,limit);swipe(loc);first,limit=read();assert first>0,(name,'no actual touch scroll',first,limit)
   for _ in range(20):
    pos,limit=read()
    if pos>=limit-2:break
    swipe(loc)
   end,limit=read();assert end>=limit-2,(name,'end unreachable',end,limit)
   for _ in range(20):
    if read()[0]<=2:break
    swipe(loc,False)
   top,_=read();assert top<=2,(name,'top unreachable',top);r['gestures'].append({'name':name,'first':first,'end':end,'limit':limit,'backToTop':top});ok('Touch reaches both ends: '+name)
  p.locator('[data-r251032-global-select="mf-interface-theme"]').tap();d=p.locator('dialog.r251032-global-picker[open]');assert d.locator('.r251032-global-option').count()==8;g=inspect(d,'theme selector');snap('theme-732');d.locator('[data-r251032-value="compact"]').tap();ok('All eight theme options in the compact selector')
  p.locator('#r23-entry [data-r23-manage-slot="1"]').tap();manage=p.locator('[data-r251032-pages="manage"]');assert manage.locator('[data-r251032-page-button]').count()==3;assert not manage.locator('[data-r251032-page="advanced"], [data-r2510-integration]').count();assert 'active modules' not in manage.inner_text();inspect(manage,'Manage career');snap('manage-732');unchanged();ok('Technical Advanced modules removed; 3 management pages remain')
  p.locator('#r23-panel .r23-top [data-r23-act="close"]').tap();p.locator('#r23-entry [data-r23-slot="1"]').tap()
  visit('market');market=p.locator('.r251032-market-body .r23-player-list');scroll(market,'Market player list');rail=p.locator('.r251032-market-rail');scroll(rail,'Market navigation');assert rail.locator('.r251041-rail-action').count()>=2;main=p.locator('.r251032-career-rail');width=geom(main)['width'];before=geom(market)['width'];rail.locator(':scope > [data-r251032-toggle]').tap();assert geom(main)['width']==width;assert geom(market)['width']>=before+50;rail.locator(':scope > [data-r251032-toggle]').tap();snap('market-732');ok('Market commands in left rail; independent toggle reallocates table space')
  # The eight actual market views must remain reachable, including non-table panes.
  for item in rail.locator('[data-r24-view]').all():
   key=item.get_attribute('data-r24-view');item.tap();body=p.locator('.r251032-market-body');inspect(body,'Market '+key);assert body.locator('.r24114-list-toolbar:visible,.r23-player-list:visible,.r24112-main:visible,.r23-card:visible,.r24112-list-panel:visible').count()>0 or body.inner_text().strip(),key
   unchanged()
  ok('All Market views remain reachable')
  visit('squad');ls=p.locator('[data-r2482-screen="squad"] .r23-player-list');scroll(ls,'Squad player list');assert p.locator('.r251041-inline-toolbar .r251032-filter-trigger').count()>=2;assert not p.locator('.r251032-squad-rail:visible').count();p.locator('.r251041-inline-toolbar .r251032-filter-trigger').first.tap();picker=p.locator('dialog.r251031-picker[open]');assert picker.is_visible();picker.locator('.r251031-option').nth(1).tap();unchanged();p.locator('.r251041-inline-toolbar .r251032-filter-trigger').first.tap();p.locator('dialog.r251031-picker[open] .r251031-option').first.tap();snap('squad-732');ok('Squad filters in compact toolbar; actual filtering does not write save')
  visit('table');scroll(p.locator('[data-r2482-screen="table"] .r23-table-wrap'),'League table');snap('table-732');scroll(p.locator('.r251032-career-rail'),'Main navigation');unchanged()
  def pages(host,name):
   inspect(host,name);buttons=host.locator(':scope > .r251032-section-rail > .r251032-page-nav > [data-r251032-page-button]');n=buttons.count();assert n>=2,(name,n)
   for i in range(n):
    button=buttons.nth(i);key=button.get_attribute('data-r251032-page-button');button.tap();selected=host.locator(f'[data-r251032-page="{key}"]:visible').first;assert selected.is_visible(),(name,key);inspect(host.locator(':scope > .r251032-pages-body'),name+' content');unchanged()
   buttons.first.tap();ok(name+': '+str(n)+' working pages')
  visit('club');host=p.locator('[data-r251032-pages="club:workspace"]');pages(host,'Club workspace');snap('club-732');host.locator('[data-r246-club] > .r24112-open').tap();campus=p.locator('dialog[open]').last;assert campus.locator('.r24120-campus').is_visible();dismiss();unchanged();ok('Campus full-screen artwork retained')
  visit('match');p.locator('.r24114-match-more > .r24112-open').tap();host=p.locator('[data-r251032-pages="sections:match:more"]');pages(host,'Analysis & preparation');snap('match-preparation-732');dismiss()
  visit('table');p.locator('[data-r24112-key="table:sections"]').locator('xpath=preceding-sibling::button[1]').tap();host=p.locator('[data-r251032-pages="sections:table:sections"]');pages(host,'League calendar & competitions');dismiss()
  visit('squad');p.locator('[data-r24112-key="squad:team-actions"]').locator('xpath=preceding-sibling::button[1]').tap();host=p.locator('[data-r251032-pages="sections:squad:team-actions"]');pages(host,'Squad team actions');dismiss();unchanged()
  # Check the patched screen geometry across both languages and all themes.
  p.locator('.r251032-career-rail [data-r23-act="close"]').tap()
  for lang in (['en'] if args.smoke else ['ro','en']):
   pick('mf-language',lang)
   p.locator('#r23-entry [data-r23-slot="1"]').tap()
   for w,he in ([(732,292)] if args.smoke else [(732,292),(844,390),(1366,768)]):
    p.set_viewport_size({'width':w,'height':he})
    for theme in (['compact'] if args.smoke else h.THEMES):
     p.evaluate('t=>MFInterface.set(t)',theme)
     for tab,sel in [('market','.r251032-market-body'),('squad','.r23-player-list'),('table','.r23-table-wrap'),('club','[data-r251032-pages="club:workspace"]')]:
      visit(tab);screen=p.locator(f'[data-r2482-screen="{tab}"]');g=inspect(screen,tab);body=screen if tab=='club' else screen.locator(sel).first;z=inspect(body,tab+' body');assert p.evaluate('document.scrollingElement.scrollTop===0 && document.scrollingElement.scrollHeight<=innerHeight+2'),(tab,theme,w,he);r['geometry'].append({'language':lang,'theme':theme,'viewport':[w,he],'tab':tab,'screen':g,'body':z});unchanged()
    ok(f'{lang} {w}x{he}: all tested theme layouts')
   p.locator('.r251032-career-rail [data-r23-act="close"]').tap()
  assert not r['errors'],r['errors'];r['status']='PASS';b.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
