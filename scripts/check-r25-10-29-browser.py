"""Competition center, actual Chromium DOM navigation. No real PWA/device claim.
Usage: python3 scripts/check-r25-10-29-browser.py ROOT REPORT [COMPAT_FIXTURES]
First run check-r25-10-29-compat.mjs to generate fixtures.
"""
import sys,json,importlib.util,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
fixtures=Path(sys.argv[3] if len(sys.argv)>3 else '/tmp/mfw129-compat')
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium local injection, synthetic storage, touch emulation; physical Android and PWA not tested'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(name):r['checks'].append(name);print('PASS '+name,flush=True);persist()
def raw(p):return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def tap(p,l):l.tap() if p.evaluate('navigator.maxTouchPoints>0') else l.click()
def button(p,a,v):return p.locator(f'[data-mfw129-action="{a}"][data-mfw129-value="{v}"]:visible')
def act(p,a,v):tap(p,button(p,a,v))
def chooser(p):
 tap(p,p.locator('[data-mfw129-choose]'));d=p.locator('dialog[data-r24112-key="competition:choose"][open]');d.wait_for(state='visible');return d
def pick(p,field,value):
 d=p.locator('dialog[data-r24112-key="competition:choose"][open]');target=d.locator(f'select[data-mfw129-select="{field}"]');txt=target.locator(f'option[value="{value}"]').inner_text();tap(p,target.locator('..').locator('.r251031-picker-trigger'));a=p.locator('dialog.r251031-picker[open]');a.wait_for(state='visible');options=a.locator('.r251031-option');item=next((x for x in options.all() if x.inner_text().strip()==txt.strip()),None);assert item is not None,(field,value,txt);tap(p,item);d.wait_for(state='visible');assert d.locator(f'select[data-mfw129-select="{field}"]').input_value()==str(value)
def choose(p,kind,fields=None):
 d=chooser(p)
 if fields and 'region' in fields:pick(p,'region',fields['region'])
 if kind:act(p,'kind',kind)
 for field,value in (fields or {}).items():
  if field!='region':pick(p,field,value)
 tap(p,d.locator('[data-mfw129-action="apply"]'));d.wait_for(state='hidden')
def boot(b,lang,theme,w,he,fixture='rou-progress',expanded=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=w<1000,is_mobile=w<1000,service_workers='block',reduced_motion='reduce');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,**({'mf.interface.sidebar.v1':'expanded'} if expanded else {})});p.set_default_timeout(10000)
 p.evaluate('''([ks,raw])=>{for(let i=0;i<3;i++)localStorage.setItem(ks[i],raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS,(fixtures/(fixture+'.json')).read_text()]);base=raw(p);tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));tap(p,p.locator('.r251032-career-rail [data-r23-tab="table"]'));p.locator('[data-mfw129-center]').wait_for(state='visible');act(p,'section','competitions');assert raw(p)==base;return ctx,p,base
def check_geometry(p,lang,theme,w,he,base):
 items=p.locator('.mfw-cc1-primary button,.mfw129-levels button,.mfw129-views button,[data-mfw129-choose]');assert items.count()==11
 for l in items.all():
  g=h.geometry(l);h.in_view(g,'main competition control');assert g['height']>=43.5,g;assert l.evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}'),g
 g=h.geometry(p.locator('[data-mfw129-content]'));assert g['height']>=42,g;assert g['overflowX']<=2,g
 d=chooser(p);h.in_view(h.geometry(d),'chooser');assert d.locator('[data-mfw129-action="kind"]').count()==4;assert d.locator('[data-mfw129-action="kind"]').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=43.5)');p.keyboard.press('Escape');d.wait_for(state='hidden');assert raw(p)==base
 r['geometry'].append({'lang':lang,'theme':theme,'viewport':[w,he],'controls':11,'content':g});ok(f'{lang} {theme} {w}x{he}: 11 primary and secondary controls, chooser, no horizontal overflow')
def shot(p,name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
def actions(p,lang,base):
 assert p.locator('[data-mfw129-row]').count()==13;shot(p,'national-'+lang);act(p,'view','matches');assert p.locator('[data-mfw129-match][data-status="scheduled"]').count()==6;act(p,'round','1') if button(p,'round','1').count() else act(p,'round','2');assert p.locator('[data-mfw129-match][data-status="played"]').count()==6;shot(p,'matches-'+lang);ok(lang+' senior standings, completed and future fixtures')
 act(p,'view','qual');assert p.locator('.mfw129-berth').count()>0;act(p,'view','more');act(p,'more','stats');assert p.locator('.mfw129-kpis').count()>0;act(p,'more','rules');ok(lang+' senior qualification, stats and rules')
 choose(p,'youth');assert p.locator('[data-mfw129-row]').count()==13;act(p,'view','matches');assert p.locator('[data-mfw129-match]').count()==6;ok(lang+' U20 standings and fixtures')
 choose(p,'senior',{'country':'ENG','tier':'1'});assert p.locator('[data-mfw129-row]').count()>10;act(p,'view','matches');assert p.locator('[data-mfw129-match]').count()>0;shot(p,'external-'+lang);ok(lang+' external synchronized league with actual round projection')
 act(p,'level','national');choose(p,'national-super');assert ('Supercupa Națională' if lang=='ro' else 'National Super Cup') in p.locator('[data-mfw129-content]').inner_text();assert not p.locator('[data-mfw129-match]').count();act(p,'level','continental');d=chooser(p);assert d.locator('[data-mfw129-action="kind"][data-mfw129-value="super"]').count()==1;shot(p,'chooser-'+lang);p.keyboard.press('Escape');d.wait_for(state='hidden');act(p,'level','world');choose(p,'intercontinental');assert not p.locator('[data-mfw129-match]').count();choose(p,'club-world');assert not p.locator('[data-mfw129-match]').count();ok(lang+' domestic and continental super cups distinguished; planned world formats not playable')
 act(p,'section','calendar');act(p,'view','deadlines');act(p,'view','registration') if button(p,'view','registration').count() else None;act(p,'view','calendar');act(p,'section','competitions');d=chooser(p);tap(p,d.locator('[data-mfw-cc1-explore]'));act(p,'explore-league','open');assert p.locator('.mfw129-toolbar').is_visible();assert raw(p)==base;ok(lang+' calendar, registration, explorer and exact saves')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,expanded in [('ro',732,292,False),('en',667,280,True)]:
   ctx,p,base=boot(b,lang,'compact',w,he,expanded=expanded);check_geometry(p,lang,'compact',w,he,base);actions(p,lang,base);ctx.close()
  for theme in h.THEMES:
   for lang,w,he in [('ro',732,292),('en',844,390)]:
    ctx,p,base=boot(b,lang,theme,w,he);check_geometry(p,lang,theme,w,he,base);ctx.close()
  ctx,p,base=boot(b,'ro','compact',1366,768,fixture='gib-archive');check_geometry(p,'ro','compact',1366,768,base);act(p,'level','national');choose(p,'national',{'year':'1'});assert p.locator('[data-mfw129-source="careerArchive"]').count()>0;assert p.locator('[data-mfw129-match][data-status="played"]').count()==7;shot(p,'national-cup-archive');act(p,'view','qual');shot(p,'cup-qualification');act(p,'view','more');act(p,'more','history');act(p,'history-year','1');assert p.locator('[data-mfw129-match]').count()==7;assert raw(p)==base;ok('Archived national cup, entrants, history link: exact saved results');act(p,'level','world');choose(p,'world',{'year':'1'});assert p.locator('[data-mfw129-source="careerArchive"]').count()>0;assert p.locator('[data-mfw129-match]').count()>=7;shot(p,'world-archive');assert raw(p)==base;ok('Archived world cup, actual qualifier records, exact saved states');ctx.close()
  ctx,p,base=boot(b,'en','compact',844,390,fixture='gib-national-open');choose(p,'national');assert p.locator('[data-mfw129-match][data-status="scheduled"]').count()==4;assert not p.locator('[data-mfw129-match][data-status="played"]').count();shot(p,'national-cup-draw');assert raw(p)==base;ok('Current national cup: confirmed draw without premature scores');ctx.close();b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
