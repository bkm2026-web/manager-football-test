"""Local injected Chromium app, synthetic storage, no actual PWA installation."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw112/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium, local injected resources, synthetic storage; no installed PWA or physical device'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
def pick(p,select,value):
 select.locator('xpath=following-sibling::button[1]').click();d=p.locator('dialog.r251031-picker[open]');i=select.locator('option').evaluate_all('(rows,v)=>rows.findIndex(o=>o.value===v)',str(value));assert i>=0;d.locator('.r251031-option').nth(i).click()
def market_tab(p,key):p.locator(f'[data-r23-act="market-view"][data-r24-view="{key}"]:visible').first.click()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(10000);p.on('dialog',lambda d:d.accept())
   p.evaluate('''k=>{const s=MFR23Career.create({country:'AND',manager:'QA Manager',name:'MFW Market Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});localStorage.setItem(k,MFR23Career.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',h.SLOT_KEYS[0]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="market"]').click();market_tab(p,'free');base=raw(p)
   p.locator('.r24114-player-line:visible').first.click();
   if not touch:p.locator('.mfw-adaptive-player-pane button').first.click()
   d=p.locator('dialog.r24114-profile-dialog[open]').last;d.locator('[data-r251032-page-button]').nth(2).click();sel=d.locator('[data-r247d3-years]');pick(p,sel,'1');d=p.locator('dialog.r24114-profile-dialog[open]').last;pick(p,d.locator('[data-r256-wage]'),'90');assert raw(p)==base
   d=p.locator('dialog.r24114-profile-dialog[open]').last;d.locator('[data-r23-act="market-free"][data-r247d2-mode="expand"]').click();desk=p.locator('[data-mfw112-desk]');desk.wait_for(state='visible');n=state(p);assert n['marketEvolution']['threads'] and n['finance']==json.loads(json.loads(base)['payload'])['finance'];assert n['marketBasic']['deals']==[];ok(f'{lang}: actual profile picker submits persistent proposal without finance or ownership change')
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);g=h.geometry(desk);assert g['width']>0 and g['height']>0 and g['overflowX']<=2,(theme,g);r['geometry'].append({'theme':theme,'language':lang,'viewport':[w,he],'geometry':g});assert state(p)['marketEvolution']['threads']
   p.evaluate("()=>MFInterface.set('compact')");p.screenshot(path=str(out.parent/f'desk-{lang}-{w}.png'));count=0
   while desk.locator('[data-r23-act="market-counter"]').count():desk.locator('[data-r23-act="market-counter"]').click();count+=1;assert count<=5
   assert count>=1;desk.locator('[data-r23-act="market-confirm"]').click();after=state(p);assert len(after['marketBasic']['deals'])==1 and after['marketBasic']['deals'][0]['evolution']['rounds']==count+1;assert after['marketEvolution']['threads']==[];ok(f'{lang}: {count+1} rounds confirmed once; all eight themes render')
   market_tab(p,'sell');bsel=p.locator('[data-mfw112-buyer]').first;assert bsel.count() and bsel.locator('option').count()>=2;ok(f'{lang}: sale competitor selector exposes real alternatives')
   market_tab(p,'scouting');assert p.locator('[data-r257-discovered]').count()>0;sel=p.locator('[data-r257-club]');assert sel.locator('option[value="talents"]').count()==1;ok(f'{lang}: uncertainty and talent filter available');ctx.close()
  b.close();assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:save()
