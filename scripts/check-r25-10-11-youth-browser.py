"""Real application markup in isolated Chromium, synthetic localStorage, no HTTP/PWA claims."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve(); out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw111/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium injected local resources, synthetic storage, no HTTP/PWA/physical hardware'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def picker(p,sel,value):
 p.locator(sel+' + .r251031-picker-trigger:visible').first.click();d=p.locator('dialog.r251031-picker[open]');d.locator('.r251031-option').filter(has_text=value).first.click()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(12000)
   p.evaluate('''k=>{let s=MFR23Career.create({country:'ROU',manager:'QA Manager',name:'MFW Youth Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});s=MFR23Career.command(s,MFR23Career.fixture(s)?{type:'kickoff',mode:'full'}:{type:'bye'});s=MFR23Career.command(s,{type:'next'});localStorage.setItem(k,MFR23Career.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',h.SLOT_KEYS[0]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="club"]').click();host=p.locator('[data-r251032-pages="academy:workspace"]');parent=host.locator('xpath=ancestor::*[@data-r251032-page][1]');key=parent.get_attribute('data-r251032-page');p.locator(f'[data-r251032-pages="club:workspace"] [data-r251032-page-button="{key}"]').first.click();host.wait_for(state='visible');print('HOST',host.locator('[data-r251032-page-button]').all_text_contents(),flush=True)
   base=raw(p);assert host.locator('[data-r252-player]').count()==18
   def page(key):
    host.locator(f':scope > .r251032-section-rail [data-r251032-page-button="{key}"]').click();loc=host.locator(f':scope > .r251032-pages-body > [data-r251032-page="{key}"]');loc.wait_for(state='visible');return loc
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme)
    for key in ['roster','league','history']:
     loc=page(key);g=h.geometry(loc);body=host.locator(':scope > .r251032-pages-body');bg=h.geometry(body);h.in_view(bg,'Academy page body');assert g['width']>0 and g['height']>0 and g['overflowX']<=2 and bg['overflowX']<=2,(theme,key,g,bg);r['geometry'].append({'theme':theme,'language':lang,'viewport':[w,he],'page':key,'geometry':g});assert raw(p)==base
   p.evaluate("()=>MFInterface.set('compact')");page('league');p.screenshot(path=str(out.parent/f'league-{lang}-{w}.png'));page('roster');p.screenshot(path=str(out.parent/f'roster-{lang}-{w}.png'));ok(f'{lang}: 18 players, all three pages, eight themes and no write on navigation')
   sel='[data-mfw111-selection]';old=state(p);picker(p,sel,'Rotation / development' if lang=='en' else 'Rotație / dezvoltare');n=state(p);assert n['academyEvolution']['selection']=='development' and n['rev']==old['rev']+1 and n['rng']==old['rng'];ok(f'{lang}: change rotation commits once')
   row=host.locator('[data-r252-player]').first;pid=row.get_attribute('data-r252-player');sel=f'[data-mfw111-focus="{pid}"]';old=state(p);picker(p,sel,'Technical' if lang=='en' else 'Tehnică');n=state(p);assert n['rev']==old['rev']+1;assert next(v for v in n['academy']['players'] if v['player']['id']==pid)['youth']['focus']=='technical';assert n['rng']==old['rng'];ok(f'{lang}: individual youth plan commits once')
   page('roster');body=host.locator(':scope > .r251032-pages-body');g=h.geometry(body);print('SCROLL',g,flush=True);h.in_view(g,'Youth body');before=raw(p);assert g['overflowY']>0;last=host.locator('[data-r252-player]').last;last.scroll_into_view_if_needed();box=last.bounding_box();assert box and box['y']<he and box['y']+box['height']>g['top'],(g,box);assert body.evaluate('e=>e.scrollTop')>0;assert raw(p)==before;ok(f'{lang}: last youth row reachable in fixed scroll body');ctx.close()
  b.close();assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:save()
