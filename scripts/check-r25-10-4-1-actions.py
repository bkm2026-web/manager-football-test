"""Exercise actual relocated action controls in an isolated career."""
from pathlib import Path
import importlib.util, json, sys, os
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]);out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'errors':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);c=b.new_context(viewport={'width':732,'height':292},has_touch=True,is_mobile=True,device_scale_factor=2,service_workers='block');c.route('**/*',lambda route:route.abort());p=h.boot(c,root,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'collapsed','mf.interface.section-sidebar.v1':'expanded'})
  key=h.SLOT_KEYS[0];raw=p.evaluate('''k=>{const s=MFR23Career.create({country:'ROU',manager:'QA',name:'Test QA',seed:42,color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const raw=MFR23Career.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',key)
  read=lambda:p.evaluate('k=>localStorage.getItem(k)',key)
  def visit(tab):p.locator(f'.r251032-career-rail [data-r23-tab="{tab}"]').tap()
  def state():return p.evaluate('k=>{const s=MFR23Career.unpack(localStorage.getItem(k));return {rev:s.rev,balance:s.finance.balance,sponsor:MFR23Career.clubBasic(s).sponsor};}',key)
  p.locator('#r23-entry [data-r23-slot="1"]').tap();visit('club');host=p.locator('[data-r251032-pages="club:workspace"]');sponsor=host.locator(':scope > .r251032-section-rail button[role="tab"]').filter(has_text='Sponsors');sponsor.tap();action=host.locator('[data-r23-act="club-sponsor"][data-r246-plan="local"]:visible');assert action.count()==1
  p.once('dialog',lambda d:d.dismiss());action.tap();assert read()==raw;r['checks'].append('Cancel relocated sponsor action leaves exact save bytes')
  before=state();p.once('dialog',lambda d:d.accept());action.tap();after=state();assert after['rev']==before['rev']+1 and after['sponsor'] is not None,after;assert host.locator(':scope > .r251032-section-rail button[role="tab"]').filter(has_text='Sponsors').get_attribute('aria-selected')=='true';r['checks'].append('Confirm relocated sponsor action commits once and stays on selected page')
  raw=read();visit('market');rail=p.locator('.r251032-market-rail')
  for title in ['Budget & rules','Analysis']:
   control=rail.locator('.r251041-rail-action > button').filter(has_text=title);assert control.count()==1,title;control.tap();d=p.locator('dialog[open]').last;assert d.is_visible();p.keyboard.press('Escape');assert read()==raw;r['checks'].append('Relocated Market '+title+' opens and closes without changing save')
  visit('match');p.locator('.r24114-match-more > .r24112-open').tap();host=p.locator('[data-r251032-pages="sections:match:more"]');starting=host.locator('.r251041-rail-action > button').filter(has_text='Starting XI');assert starting.count()==1;starting.tap();assert p.locator('dialog[open] [data-r23-formation]:visible').count()>=1 or p.locator('dialog[open] .r24120-tactics-layout:visible').count()>=1;assert read()==raw;r['checks'].append('Starting XI opens original tactics tool from new left menu')
  assert not r['errors'],r['errors'];r['status']='PASS';b.close()
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:out.write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False))
