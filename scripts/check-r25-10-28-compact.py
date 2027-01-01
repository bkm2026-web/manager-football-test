"""Short-landscape secondary navigation and filters, actual DOM actions.
No physical device or PWA claim. All network blocked; synthetic storage.
Usage: python3 scripts/check-r25-10-28-compact.py ROOT OUTPUT_JSON [--actions|--matrix]
"""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium with injected exact local JS/CSS, simulated storage, touch emulation; physical Android and real PWA not tested'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);persist()
def raw(p):return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def tap(p,l):l.tap() if p.evaluate('navigator.maxTouchPoints>0') else l.click()
def tab(p,name):tap(p,p.locator(f'.r251032-career-rail [data-r23-tab="{name}"]'));p.locator(f'.r2482-screen[data-r2482-screen="{name}"]').wait_for(state='visible')
def shortcut(p,key):return p.locator(f'.r2482-screen [data-mfw128-shortcut="{key}"]:visible')
def menu(p,key):tap(p,shortcut(p,key));d=p.locator('dialog.mfw128-menu[open]');d.wait_for(state='visible');return d
def select_menu(p,key,option):d=menu(p,key);tap(p,d.locator(f'[data-mfw128-option="{option}"]'));assert not p.locator('dialog.mfw128-menu[open]').count()
def visible_geometry(p,l,name):
 g=h.geometry(l);h.in_view(g,name);assert g['height']>=43.5,(name,g);assert l.evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}'),(name,g);return g
def boot(b,lang,theme,w,he,expanded=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=True,is_mobile=True,service_workers='block',reduced_motion='reduce');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,**({'mf.interface.sidebar.v1':'expanded','mf.interface.section-sidebar.v1':'expanded'} if expanded else {})});p.set_default_timeout(10000)
 p.evaluate('''ks=>{const C=MFR23Career;for(let i=0;i<3;i++){let s=C.createCurrent({country:i?'AND':'ROU',manager:'QA Manager',name:i?'Other '+i:'ACS Football Academy International',seed:42+i,color:'#b7ef45'});while(!C.fixture(s)){s=C.commandCurrent(s,{type:'bye'});s=C.commandCurrent(s,{type:'next'});}localStorage.setItem(ks[i],C.pack(s));}window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',h.SLOT_KEYS);base=raw(p);tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));p.locator('.r2482-screen').wait_for(state='visible');assert raw(p)==base;return ctx,p,base

def picker(p,index,attr,value):
 select_menu(p,'filters','filter-'+str(index));d=p.locator('dialog.r251031-picker[open]');d.wait_for(state='visible');target=p.locator(f'select[{attr}]');txt=target.locator(f'option[value="{value}"]').inner_text();tap(p,d.locator('.r251031-option').filter(has_text=txt).first);p.wait_for_function(f'()=>document.querySelector("select[{attr}]")?.value==={json.dumps(value)}');assert not p.locator('dialog[open]').count();p.wait_for_timeout(80);assert shortcut(p,'filters').evaluate('e=>e===document.activeElement')

def geometry_check(p,lang,theme,w,he,base):
 for name,key in [('squad','filters'),('market','sections'),('club','sections'),('finance','sections')]:
  tab(p,name);g=visible_geometry(p,shortcut(p,key),name+' launcher');d=menu(p,key);h.in_view(h.geometry(d),name+' dialog');options=d.locator('.mfw128-option');assert options.count()>=2;assert options.evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=43.5&&e.textContent.trim().length>0)');assert len(set(options.evaluate_all('els=>els.map(e=>e.dataset.mfw128Option)')))==options.count();assert h.geometry(d)['overflowX']<=2
  if name=='market':assert options.count()>=10
  if name=='squad':assert p.locator('[data-mfw128-filter-source]').count()==1 and not p.locator('[data-mfw128-filter-source]').is_visible();assert options.count()==2
  if name=='squad' and theme=='compact':p.screenshot(path=str(out.parent/f'filters-{lang}-{w}.png'),animations='disabled')
  if name=='market' and theme=='compact':p.screenshot(path=str(out.parent/f'sections-{lang}-{w}.png'),animations='disabled')
  count=options.count();p.keyboard.press('Escape');d.wait_for(state='detached');assert shortcut(p,key).evaluate('e=>e===document.activeElement');assert raw(p)==base;r['geometry'].append({'lang':lang,'theme':theme,'viewport':[w,he],'tab':name,'launcher':g,'options':count});persist()
 ok(f'{lang} {theme} {w}x{he}: 4 compact entry points, menus, targets, cancel/focus, three exact saves')

def actions(p,lang,base):
 tab(p,'squad');picker(p,0,'data-r24104-squad-filter','GK');assert p.locator('.r24114-player-line[data-position="GK"]').count()==2;assert p.locator('.r24114-player-line').count()==2;assert shortcut(p,'filters').get_attribute('data-mfw128-active')=='true';picker(p,1,'data-r24104-squad-sort','quality');picker(p,0,'data-r24104-squad-filter','all');assert p.locator('.r24114-player-line').count()==18;ok(lang+' squad: actual filter and sort, restored full roster, focus')
 tab(p,'market');picker(p,0,'data-r23-market-filter','MID');assert p.locator('.r24114-player-line').count()>0;assert p.locator('.r24114-player-line').evaluate_all('els=>els.every(e=>e.dataset.position==="MID")');picker(p,1,'data-r24104-market-sort','cost');picker(p,0,'data-r23-market-filter','all');ok(lang+' market: actual filter and sort')
 # Exercise every market destination, not merely those visible in the rail.
 tabs=p.locator('.r251032-market-rail [data-r24-view]').evaluate_all('els=>els.map(e=>e.dataset.r24View)');assert len(tabs)>=8
 for v in tabs:
  select_menu(p,'sections',v);assert p.locator(f'.r251032-market-rail [data-r24-view="{v}"][aria-pressed="true"]').count()==1,(v,lang);assert not p.locator('dialog[open]').count();assert raw(p)==base
 select_menu(p,'sections','club');d=menu(p,'sections');label= d.locator('.mfw128-option').evaluate_all('els=>els.map(e=>({id:e.dataset.mfw128Option,t:e.textContent.trim()}))');print(lang,label,flush=True);d.locator('header button:not([data-mfw128-option])').click();d.wait_for(state='detached');
 budget=next(x['id'] for x in label if x['t'] in ['Buget și reguli','Budget & rules']);select_menu(p,'sections',budget);dlg=p.locator('dialog[data-r24112-key="market:overview"][open]');dlg.wait_for(state='visible');p.keyboard.press('Escape');dlg.wait_for(state='hidden');p.wait_for_timeout(100);assert shortcut(p,'sections').evaluate('e=>e===document.activeElement');ok(lang+' market: all '+str(len(tabs))+' destinations and original budget dialog, focus')
 tab(p,'club');d=menu(p,'sections');entries=d.locator('.mfw128-option').evaluate_all('els=>els.map(e=>({id:e.dataset.mfw128Option,t:e.textContent.trim()}))');p.keyboard.press('Escape');d.wait_for(state='detached');
 for title in ['Sponsori','Sponsors','MFW · Academie U20','MFW · U20 academy','MFW Campus']:
  item=next((x for x in entries if x['t']==title),None)
  if not item:continue
  select_menu(p,'sections',item['id']);
  if p.locator('dialog[open]').count():p.keyboard.press('Escape');p.wait_for_timeout(100)
  else:assert p.locator(f'[data-r251032-pages="club:workspace"] > .r251032-section-rail [data-r251032-page-button="{item["id"]}"][aria-selected="true"]').count()==1
 select_menu(p,'sections','overview');before=p.locator('[data-r251032-pages="club:workspace"]').evaluate('e=>e.classList.contains("r251032-collapsed")');select_menu(p,'sections','rail-toggle');assert p.locator('[data-r251032-pages="club:workspace"]').evaluate('e=>e.classList.contains("r251032-collapsed")')!=before;select_menu(p,'sections','rail-toggle');ok(lang+' club: actual pages, campus, rail preference toggle')
 tab(p,'finance');pages=p.locator('[data-r251032-pages="finance:main"] > .r251032-section-rail [data-r251032-page-button]').evaluate_all('els=>els.map(e=>e.dataset.r251032PageButton)');assert len(pages)==2
 for value in pages:
  select_menu(p,'sections',value);assert p.locator(f'[data-r251032-pages="finance:main"] [data-r251032-page-button="{value}"][aria-selected="true"]').count()==1
 assert raw(p)==base;ok(lang+' finances: both actual pages, all three saves byte-identical')

try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  if '--matrix' not in sys.argv:
   for lang,w,he,expanded in [('ro',732,292,False),('en',667,280,True)]:
    ctx,p,base=boot(b,lang,'compact',w,he,expanded);geometry_check(p,lang,'compact',w,he,base);actions(p,lang,base)
    p.set_viewport_size({'width':1366,'height':768});tab(p,'squad');assert not shortcut(p,'filters').count();assert p.locator('[data-mfw128-filter-source] .r251031-picker-trigger:visible').count()==2;tab(p,'market');assert not shortcut(p,'sections').count();assert p.locator('.r251032-market-rail > [data-r251032-toggle]').is_visible();assert raw(p)==base;ok(lang+' desktop resize: original direct controls preserved');ctx.close()
  else:
   for theme in h.THEMES:
    for lang,w,he in [('ro',732,292),('en',844,390)]:
     ctx,p,base=boot(b,lang,theme,w,he);geometry_check(p,lang,theme,w,he,base);ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
