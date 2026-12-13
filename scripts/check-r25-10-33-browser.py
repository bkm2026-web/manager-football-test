"""Calendar governance, actual Chromium DOM navigation. No real PWA/device claim.
Usage: python3 scripts/check-r25-10-32-browser.py ROOT REPORT [COMPAT_FIXTURES]
Generate fixtures with check-r25-10-30-career.cjs.
"""
import sys,json,importlib.util,os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
fixtures=Path(sys.argv[3] if len(sys.argv)>3 else str(root/'docs/r25-10-33-qa/fixtures'))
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
def boot(b,lang,theme,w,he,fixture='season-10',expanded=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=w<1000,is_mobile=w<1000,service_workers='block',reduced_motion='reduce');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':theme,**({'mf.interface.sidebar.v1':'expanded'} if expanded else {})});p.set_default_timeout(10000);p.on('dialog',lambda dialog:dialog.accept())
 p.evaluate('''([ks,raw])=>{const packed=window.MFWLocalCodec.compress(raw);if(window.MFWLocalCodec.expand(packed)!==raw||JSON.parse(packed).format!=='mfw-local-deflate1')throw Error('codec');for(let i=0;i<3;i++)localStorage.setItem(ks[i],packed);window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS,(fixtures/(fixture+'.json')).read_text()]);base=raw(p);tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));tap(p,p.locator('.r251032-career-rail [data-r23-tab="table"]'));p.locator('[data-mfw129-center]').wait_for(state='visible');act(p,'section','competitions');assert raw(p)==base;return ctx,p,base
def check_geometry(p,lang,theme,w,he,base):
 items=p.locator('.mfw-cc1-primary button,.mfw129-levels button,.mfw129-views button,[data-mfw129-choose]');assert items.count()==11
 for l in items.all():
  g=h.geometry(l);h.in_view(g,'main competition control');assert g['height']>=43.5,g;assert l.evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}'),g
 g=h.geometry(p.locator('[data-mfw129-content]'));assert g['height']>=42,g;assert g['overflowX']<=2,g
 d=chooser(p);h.in_view(h.geometry(d),'chooser');assert d.locator('[data-mfw129-action="kind"]').count()==4;assert d.locator('[data-mfw129-action="kind"]').evaluate_all('els=>els.every(e=>e.getBoundingClientRect().height>=43.5)');p.keyboard.press('Escape');d.wait_for(state='hidden');assert raw(p)==base
 r['geometry'].append({'lang':lang,'theme':theme,'viewport':[w,he],'controls':11,'content':g});ok(f'{lang} {theme} {w}x{he}: 11 primary and secondary controls, chooser, no horizontal overflow')
def shot(p,name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for theme in h.THEMES:
   for lang,w,he,expanded in [('ro',732,292,False),('en',844,390,False)]:
    ctx,p,base=boot(b,lang,theme,w,he,expanded=expanded)
    act(p,'section','calendar');act(p,'view','timeline');t=p.locator('[data-mfw133-timeline]');t.wait_for(state='visible');act(p,'calendar-full','1');assert t.locator('[data-mfw133-status="reserved"]').count()>0
    controls=p.locator('.mfw-cc1-primary button,.mfw129-secondary button');assert controls.count()==6
    for l in controls.all():
     g=h.geometry(l);h.in_view(g,'calendar control');assert g['height']>=43.5,g;assert l.evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}'),g
    g=h.geometry(t);assert g['width']>0 and g['overflowX']<=2,g
    act(p,'timeline-year','10');act(p,'timeline-year','9');assert t.locator('[data-mfw133-kind="club-world"][data-mfw133-status="played"]').count()==7;assert t.locator('[data-mfw133-kind="youth"]').count()==18
    assert t.locator('[data-mfw133-kind="club-world"] .r24106-score b').all_inner_texts()==['16','16','16','8','4','2','1'];assert raw(p)==base
    if theme=='compact':shot(p,'calendar-'+lang)
    r['geometry'].append({'lang':lang,'theme':theme,'viewport':[w,he],'controls':6,'content':g});ok(lang+' '+theme+' timeline navigation, exact group/knockout counts, compact codec and slot preservation');ctx.close()
  for lang,w,he,expanded in [('en',667,280,True),('ro',1366,768,True)]:
   ctx,p,base=boot(b,lang,'compact',w,he,expanded=expanded);act(p,'section','calendar');act(p,'view','timeline');t=p.locator('[data-mfw133-timeline]');t.wait_for(state='visible');controls=p.locator('.mfw-cc1-primary button,.mfw129-secondary button');assert controls.count()==6
   for l in controls.all():h.in_view(h.geometry(l),'calendar control')
   act(p,'timeline-year','10');act(p,'timeline-year','9');assert t.locator('[data-mfw133-kind="club-world"]').count()==7;assert raw(p)==base;shot(p,'edge-'+lang);r['geometry'].append({'lang':lang,'theme':'compact','viewport':[w,he],'controls':6,'content':h.geometry(t)});ok(lang+' '+str(w)+'x'+str(he)+' expanded rail, no save mutation');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
