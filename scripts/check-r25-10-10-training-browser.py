"""Isolated Chromium test of real training controls; no real PWA/device claims."""
from pathlib import Path
import sys, json, os, importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve(); out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw110/browser.json');out.parent.mkdir(parents=True,exist_ok=True)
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
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(10000)
   p.evaluate('''k=>{let s=MFR23Career.create({country:'ROU',manager:'QA Manager',name:'MFW Training Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});while(!MFR23Career.fixture(s)){s=MFR23Career.command(s,{type:'bye'});s=MFR23Career.command(s,{type:'next'});}localStorage.setItem(k,MFR23Career.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',h.SLOT_KEYS[0]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="squad"]').click()
   base=raw(p);p.locator('[data-r24112-key="squad:team-actions"]').locator('xpath=preceding-sibling::button[1]').click();host=p.locator('[data-r251032-pages="sections:squad:team-actions"]');print('NAV',host.locator('[data-r251032-page-button]').all_text_contents(),flush=True)
   # Select the actual page containing team training.
   training=host.locator('[data-mfw110-week]');pg=training.locator('xpath=ancestor::*[@data-r251032-page][1]').get_attribute('data-r251032-page');host.locator(f'[data-r251032-page-button="{pg}"]').click();training.wait_for(state='visible');training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open=true');assert training.locator('[data-mfw110-day]').count()==7;assert training.locator('.mfw110-day-label:visible').count()==7;assert raw(p)==base
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);training=p.locator('[data-mfw110-week]:visible');training.wait_for(state='visible');training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open=true');g=h.geometry(training);assert g['width']>0 and g['overflowX']<=2,g;r['geometry'].append({'theme':theme,'language':lang,'viewport':[w,he],'training':g});assert raw(p)==base
   p.evaluate("()=>MFInterface.set('compact')");training=p.locator('[data-mfw110-week]:visible');training.locator('[data-mfw-rule3-custom]').evaluate('e=>e.open=true');training.locator('[data-mfw110-day="0"] + .r251031-picker-trigger').scroll_into_view_if_needed();p.screenshot(path=str(out.parent/f'week-{lang}-{w}.png'));ok(f'{lang}: seven sessions; all eight themes, no save mutation on navigation')
   s=state(p);picker(p,'[data-mfw110-day="0"]','Technical' if lang=='en' else 'Tehnică');n=state(p);assert n['squad']['trainingEvolution']['week'][0]=='technical' and n['rev']==s['rev']+1 and n['rng']==s['rng'],(n['squad']['trainingEvolution'],s['rev'],n['rev'],s['rng'],n['rng'],p.locator('#r23-panel').inner_text()[:1000],r['errors']);ok(f'{lang}: actual weekly session change writes one revision')
   # Close modal, then use full player profile (desktop has explicit profile action).
   p.keyboard.press('Escape');p.locator('[data-r2482-screen="squad"] .r24114-player-line:visible').first.click();
   if not p.locator('dialog.r24114-profile-dialog[open]').count():
    p.locator('.mfw-adaptive-player-pane button:visible').first.click(timeout=3000)
   profile=p.locator('dialog.r24114-profile-dialog[open]');print('PROFILE',profile.locator('button').all_text_contents()[:12],flush=True);ind=profile.locator('[data-mfw110-player]');pageid=ind.locator('xpath=ancestor::*[@data-r251032-page][1]').get_attribute('data-r251032-page');profile.locator(f'[data-r251032-page-button="{pageid}"]').click();ind=profile.locator('[data-mfw110-player]:visible');ind.wait_for(state='visible');pid=ind.get_attribute('data-mfw110-player');before=state(p);ind.locator('[data-mfw110-talk] + .r251031-picker-trigger').scroll_into_view_if_needed();p.screenshot(path=str(out.parent/f'player-{lang}-{w}.png'));picker(p,'[data-mfw110-talk]','Encourage' if lang=='en' else 'Încurajează');after=state(p);assert after['rev']==before['rev']+1;assert after['squad']['players'][pid]['training']['lastTalk']=='support';assert after['rng']==before['rng'];assert profile.locator('[data-mfw110-talk]').is_disabled();ok(f'{lang}: individual conversation commits once; cooldown enforced');ctx.close()
  b.close();assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:save()
