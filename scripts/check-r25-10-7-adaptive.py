"""Adaptive workspace: actual local runtime in isolated Chromium, synthetic storage.
No physical device, real HTTP/PWA, or production saves. Run --smoke for iteration.
"""
from pathlib import Path
import argparse, importlib.util, json, os, time
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('root',type=Path);parser.add_argument('report',type=Path);parser.add_argument('--smoke',action='store_true');parser.add_argument('--matrix-only',action='store_true');parser.add_argument('--shard',type=int,choices=range(4));parser.add_argument('--viewport',help='Restrict matrix to WIDTHxHEIGHT');args=parser.parse_args();root=args.root.resolve();out=args.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'interaction':[],'errors':[],'limits':'Local runtime injection, synthetic storage, Chromium mouse and touch emulation. No HTTP, real PWA installation or physical hardware.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(text):r['checks'].append(text);print('PASS '+text,flush=True);persist()
def inspect(loc,label,overflow=True):
 g=h.geometry(loc);h.in_view(g,label)
 if overflow:assert g['overflowX']<=3,(label,'horizontal overflow',g)
 return g
def make_context(browser,touch,w,he,lang):
 ctx=browser.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,device_scale_factor=2 if touch else 1,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(6000)
 raw=p.evaluate('''ks=>{const make=(name,seed)=>MFR23Career.pack(MFR23Career.create({country:'ROU',manager:'QA Manager',name,seed,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true}));const raw=ks.map((k,i)=>make('MFW Test '+(i+1),42+i));ks.forEach((k,i)=>localStorage.setItem(k,raw[i]));window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS)
 return ctx,p,raw
def dismiss(p):
 for _ in range(10):
  if not p.locator('dialog[open]').count():return
  p.keyboard.press('Escape')
 raise AssertionError('open dialog stack')
def visit(p,tab):
 dismiss(p);p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').click();p.locator(f'[data-r2482-screen="{tab}"]').wait_for(state='visible');p.wait_for_timeout(12)
def resize(p,w,he,profile,split):
 p.set_viewport_size({'width':w,'height':he});p.wait_for_function('''([profile,split])=>document.documentElement.dataset.mfwLayout===profile&&document.documentElement.dataset.mfwSplit===String(split)''',arg=[profile,split]);p.wait_for_timeout(25)
def unchanged(p,raw):assert p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)==raw,'navigation/resize changed saved bytes'
def open_career(p):p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r2482-screen').wait_for(state='visible')
def close_career(p):dismiss(p);p.locator('.r251032-career-rail [data-r23-act="close"]').click();assert p.locator('#r23-panel *').count()==0
def snap(p,name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  if not args.matrix_only:
   ctx,p,raw=make_context(b,False,1366,768,'en');resize(p,1366,768,'desktop',True)
   start=p.locator('#r23-entry');inspect(start,'Desktop Start');open_career(p);visit(p,'squad');pane=p.locator('.mfw-adaptive-player-pane');inspect(pane,'desktop player context');ls=p.locator('.r24114-player-table:visible');inspect(ls,'desktop player list',False);buttons=ls.locator('.r24114-player-line');assert buttons.count()>=18
   buttons.nth(1).click();name=buttons.nth(1).locator('[data-field="name"]').inner_text();assert pane.locator('.mfw-adaptive-player-name').inner_text()==name;assert buttons.nth(1).get_attribute('aria-pressed')=='true';assert not p.locator('dialog[open]').count();snap(p,'squad-desktop-1366');ok('Desktop selection displays original player facts without opening dialog')
   pane.locator('button').click();d=p.locator('.r24114-profile-dialog[open]');assert d.is_visible() and d.get_attribute('aria-label')==name;d.locator('.r24112-dialog-head button').click();unchanged(p,raw);ok('Full profile uses existing dialog and returns to selected row')
   resize(p,732,292,'mobile-compact',False);assert not pane.count();assert buttons.nth(1).get_attribute('aria-haspopup')=='dialog';buttons.nth(1).click();assert p.locator('.r24114-profile-dialog[open]').is_visible();dismiss(p);snap(p,'squad-compact-732');resize(p,1366,768,'desktop',True);assert pane.locator('.mfw-adaptive-player-name').inner_text()==name;unchanged(p,raw);ok('Live resize removes desktop pane and restores selection on return')
   visit(p,'market');ls=p.locator('.r24114-player-table:visible');pane=p.locator('.mfw-adaptive-player-pane');inspect(pane,'market desktop context');ls.locator('.r24114-player-line').nth(1).click();pane.locator('button').click();assert p.locator('.r24114-profile-dialog[open]').is_visible();dismiss(p);snap(p,'market-desktop-1366');unchanged(p,raw);ok('Market list and existing offer dialog reachable in split mode')
   visit(p,'finance');pages=p.locator('[data-r251032-pages="finance:main"]');assert pages.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==(1 if pages.get_attribute('data-mfw-center-rail') else 2);inspect(pages.locator(':scope > .r251032-pages-body'),'desktop finances');snap(p,'finance-desktop-1366');resize(p,844,390,'mobile-extended',False);assert pages.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==1;pages.locator('[data-r251032-page-button]').nth(1).click();assert pages.locator('.r24120-finance-ledger').is_visible();resize(p,1366,768,'desktop',True);assert pages.locator('.r24120-finance-ledger' if pages.get_attribute('data-mfw-center-rail') else '.r24120-finance-summary').is_visible();unchanged(p,raw);ok('Finance preserves actual selected page across layouts; legacy pairing retained')
   visit(p,'club');host=p.locator('[data-r251032-pages="club:workspace"]');assert host.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==(1 if host.get_attribute('data-mfw-center-rail') else 2);host.locator(':scope > .r251032-section-rail > .r251032-page-nav > [data-r251032-page-button]').last.click();assert host.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==(1 if host.get_attribute('data-mfw-center-rail') else 2);snap(p,'club-desktop-1366');visit(p,'table');assert p.locator('.mfw-adaptive-league-split .mfw-adaptive-context').is_visible();snap(p,'leagues-desktop-1366');unchanged(p,raw);ok('Club overview and selected section, league standings and target are simultaneous')
   visit(p,'match');assert not p.locator('.mfw-adaptive-match-split').count()
   p.locator('[data-r2482-screen="match"] [data-r23-act="start"]:visible').click();p.wait_for_timeout(100)
   assert p.locator('.mfw-adaptive-match-split .mfw-adaptive-context').is_visible(),'live match context missing';assert p.locator('.mfw-adaptive-events li').first.inner_text().count(' · ')>=2;snap(p,'match-desktop-1366');ok('Live match scoreboard, controls and statistics visible simultaneously')
   close_career(p);p.locator('#r23-entry [data-r23-manage-slot="1"]').click();manage=p.locator('[data-r251032-pages="manage"]');assert manage.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==2;snap(p,'manage-desktop-1366');resize(p,732,292,'mobile-compact',False);assert manage.locator(':scope > .r251032-pages-body > .r251032-page:visible').count()==1;snap(p,'manage-compact-732');p.locator('#r23-panel .r23-top [data-r23-act="close"]').click();resize(p,1920,1080,'desktop',True);snap(p,'start-desktop-1920');ok('Manage paired layout adapts without rebuilding storage controls; wide Start')
   ctx.close()
  # Independent mobile/coarse-pointer and desktop contexts; resize inside each.
  for touch,profiles in [(True,[(640,280,'mobile-compact',False),(732,292,'mobile-compact',False),(844,390,'mobile-extended',False),(932,430,'mobile-extended',False),(1024,600,'tablet',False),(1280,800,'tablet',False)]),(False,[(1024,600,'desktop',False),(1366,768,'desktop',True),(1920,1080,'desktop',True),(2560,1440,'desktop-wide',True),(3440,1440,'desktop-wide',True)])]:
   if args.viewport:profiles=[v for v in profiles if f'{v[0]}x{v[1]}'==args.viewport]
   if not profiles:continue
   for lang in (['en'] if args.smoke else ['ro','en']):
    if args.shard is not None and args.shard!= (0 if touch else 2)+(0 if lang=='ro' else 1):continue
    w,he,profile,split=profiles[0];ctx,p,raw=make_context(b,touch,w,he,lang)
    for w,he,profile,split in (profiles[:2] if args.smoke else profiles):
     resize(p,w,he,profile,split)
     for theme in (['compact'] if args.smoke else h.THEMES):
      p.evaluate('t=>MFInterface.set(t)',theme);start=p.locator('#r23-entry');g=inspect(start,'Start');cards=p.locator('#r23-entry .r23-slot-card');assert cards.count()==3
      for card in cards.all():inspect(card,'Start career slot',False)
      for button in p.locator('#r23-entry .r249-slot-actions .r23-btn:visible').all():inspect(button,'Start action',False)
      r['geometry'].append({'device':profile,'touch':touch,'viewport':[w,he],'lang':lang,'theme':theme,'screen':'start','bounds':g})
      open_career(p)
      # Full coverage of all primary modules in Compact, representative list/finance on all themes.
      tabs=('home','squad','market','table','club','finance','match','messages') if theme=='compact' else ('squad','market','finance')
      for tab in tabs:
       visit(p,tab);screen=p.locator(f'[data-r2482-screen="{tab}"]');g=inspect(screen,tab);assert p.evaluate('document.scrollingElement.scrollHeight<=innerHeight+2'),'body overflow'
       if tab in ('squad','market'):
        ls=screen.locator('.r24114-player-table:visible');assert ls.count()==1;inspect(ls,tab+' list',False);assert ls.evaluate('e=>e.clientHeight>=55'),(tab,w,he,theme);assert screen.locator('.mfw-adaptive-player-pane:visible').count()==int(split)
        if split:inspect(screen.locator('.mfw-adaptive-player-pane'),tab+' pane')
       if tab=='finance':assert screen.locator('[data-r251032-pages="finance:main"] > .r251032-pages-body > .r251032-page:visible').count()==(2 if split and not screen.locator('[data-mfw-center-rail="finance"]').count() else 1)
       r['geometry'].append({'device':profile,'touch':touch,'viewport':[w,he],'lang':lang,'theme':theme,'screen':tab,'bounds':g});unchanged(p,raw)
      close_career(p)
     ok(f'{lang} {w}x{he} {profile}: tested theme/layout matrix')
    ctx.close()
  assert not r['errors'],r['errors'];r['status']='PASS';b.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
