"""R25.10.4.2 real DOM branding checks; isolated local resources, synthetic storage."""
from pathlib import Path
import argparse, importlib.util, json, os
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('root',type=Path);parser.add_argument('report',type=Path);parser.add_argument('--smoke',action='store_true');args=parser.parse_args();root=args.root.resolve();out=args.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'release':'R25.10.4.2','status':'RUNNING','checks':[],'geometry':[],'errors':[], 'limits':'Local HTML/CSS/JS injection, no network, no production storage, no actual PWA install or physical Android.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(name):r['checks'].append(name);print('PASS',name,flush=True);persist()
def inspect(loc,name):g=h.geometry(loc);h.in_view(g,name);assert g['overflowX']<=2,(name,g);return g
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  c=b.new_context(viewport={'width':732,'height':292},has_touch=True,is_mobile=True,device_scale_factor=2,service_workers='block',accept_downloads=True);c.route('**/*',lambda route:route.abort());p=h.boot(c,root,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'})
  raw=p.evaluate('''k=>{const s=MFR23Career.create({country:'ROU',manager:'QA Manager',name:'FC Test',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const raw=MFR23Career.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS[0]);
  def unchanged():assert p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==raw,'navigation changed save'
  def dismiss():
   for _ in range(12):
    if not p.locator('dialog[open]').count():return
    p.keyboard.press('Escape')
   raise AssertionError('dialog stack did not close')
  def visit(tab):
   dismiss();p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').tap();p.locator(f'[data-r2482-screen="{tab}"]').wait_for(state='visible')
  def close():
   dismiss();rail=p.locator('.r251032-career-rail [data-r23-act="close"]');(rail if rail.count() else p.locator('#r23-panel .r23-top [data-r23-act="close"]')).tap();p.locator('#r23-entry').wait_for(state='visible')
  def snap(name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
  def pick(key,value):
   p.locator(f'[data-r251032-global-select="{key}"]').tap();p.locator(f'dialog.r251032-global-picker[open] [data-r251032-value="{value}"]').tap()
  def brand(loc,name):
   assert loc.text_content().strip()=='MFW - Manager Football World',(name,loc.text_content());assert loc.get_attribute('title')=='MFW - Manager Football World';return inspect(loc,name)
  def header(name):
   mark=p.locator('.r24120-header .r251042-brand-mark');g=brand(mark,name);head=inspect(p.locator('.r24120-header'),name+' header');tools=p.locator('.r24120-header-tools').bounding_box();assert g['right']<=tools['x']+1,(name,g,tools);assert head['height']<=100,(name,head);return g
  def board(name):
   loc=p.locator('.r24102-board:visible').first;assert loc.is_visible(),name;g=brand(loc.locator('.r251042-match-brand>.r251042-brand-mark'),name+' board');phase=loc.locator('.r24102-board-meta>strong').bounding_box();assert g['right']<phase['x'],(name,g,phase);assert loc.evaluate("e=>getComputedStyle(e).backgroundImage.includes('image/svg+xml') || getComputedStyle(e).backgroundImage.includes('mfw-stadium-signage')"),name;flow=loc.evaluate('''e=>{const rect=n=>{const q=n.getBoundingClientRect();return {top:q.top,bottom:q.bottom}};return {rows:[...e.children].filter(n=>n.getBoundingClientRect().height>0).map(rect),teams:[...e.querySelectorAll('.r24102-team')].map(rect),score:rect(e.querySelector('.r24102-scoreline')),clientHeight:e.clientHeight,scrollHeight:e.scrollHeight}}''');assert all(a['bottom']<=b['top']+1 for a,b in zip(flow['rows'],flow['rows'][1:])),(name,flow);assert all(t['top']>=flow['score']['top']-1 and t['bottom']<=flow['score']['bottom']+1 for t in flow['teams']),(name,flow);return g
  assert p.title()=='MFW - Manager Football World';assert p.locator('[data-mfw-wordmark]:visible').count()==1;inspect(p.locator('.r249-wordmark'), 'Start wordmark');snap('start-en-732');ok('Start wordmark and browser title')
  p.locator('#r23-entry [data-r23-manage-slot="1"]').tap();assert 'MFW - Manager Football World' in p.locator('.r2482-brand').inner_text();inspect(p.locator('.r251042-full-brand'),'Management wordmark');unchanged();snap('manage-en-732');close();ok('Manage career wordmark; unchanged save')
  p.locator('#r23-entry [data-r23-slot="1"]').tap()
  for tab in ['home','match','squad','market','finance','table','club','messages']:
   visit(tab);header(tab);unchanged()
   if tab=='match':board('pre-match');snap('match-en-732')
   if tab=='market':snap('market-en-732')
  ok('Eight career routes show MFW, no career write')
  visit('market');p.locator('.r24120-header [data-r24120-menu]').tap();header('Collapsed career rail');assert p.locator('.r251032-shell').evaluate("e=>e.classList.contains('r251032-collapsed')");unchanged();p.locator('.r24120-header [data-r24120-menu]').tap();ok('Brand stays visible with independent collapsed navigation')
  visit('match');p.locator('.r24114-match-more > .r24112-open').tap();d=p.locator('dialog[open]').last;brand(d.locator(':scope > .r24112-dialog-head > .r251042-dialog-brand'),'Preparation dialog');snap('preparation-en-732');dismiss();unchanged();ok('Preparation dialog brand in existing header')
  visit('club');host=p.locator('[data-r251032-pages="club:workspace"]');host.locator(':scope > .r251032-section-rail > .r251032-page-nav > [data-r251032-page-button]').filter(has_text='Academy').tap();assert 'MFW' in p.locator('[data-r252-academy]:visible').inner_text();unchanged();ok('Academy label retains actual academy content')
  close()
  for lang in (['en'] if args.smoke else ['ro','en']):
   pick('mf-language',lang)
   for w,he in ([(732,292)] if args.smoke else [(732,292),(844,390),(1366,768)]):
    p.set_viewport_size({'width':w,'height':he})
    for theme in (['compact'] if args.smoke else h.THEMES):
     p.evaluate('t=>MFInterface.set(t)',theme);inspect(p.locator('.r249-wordmark'),'Start '+theme)
     p.locator('#r23-entry [data-r23-manage-slot="1"]').tap();m=inspect(p.locator('.r251042-full-brand'),'Manage '+theme);close()
     p.locator('#r23-entry [data-r23-slot="1"]').tap();visit('match');g=header('Match '+theme);q=board(theme);visit('market');g2=header('Market '+theme);unchanged();r['geometry'].append({'language':lang,'viewport':[w,he],'theme':theme,'management':m,'matchHeader':g,'matchBoard':q,'marketHeader':g2});close()
    ok(f'{lang} {w}x{he}: themes and brand placement')
  # A separate, intentional game action validates the shared scoreboard in the live/report phases.
  p.set_viewport_size({'width':732,'height':292});p.evaluate("MFInterface.set('compact')");p.locator('#r23-entry [data-r23-slot="1"]').tap();visit('match');p.locator('[data-r23-act="start"]:visible').first.tap();board('half-time');snap('half-en-732');p.locator('[data-r23-act="finish"]:visible').first.tap();board('full-time');snap('report-en-732');saved=p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0]);assert saved!=raw;ok('Shared brand survives actual half-time and full-time transitions')
  assert not r['errors'],r['errors'];r['status']='PASS';b.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
