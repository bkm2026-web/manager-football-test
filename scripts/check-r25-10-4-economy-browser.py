"""Isolated UI integration with genuine command-generated saves; no live storage or network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import importlib.util, json, sys, os
root, output = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve()
output.parent.mkdir(parents=True, exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py')
h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
report={'release':'R25.10.4','status':'RUNNING','checks':[],'errors':[], 'limitations':'Injected runtime, synthetic localStorage, blocked network, emulated landscape; not physical Android or installed PWA.'}
def persist(): output.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
def passed(name): report['checks'].append(name);persist();print('PASS',name,flush=True)
try:
 with sync_playwright() as pw:
  options={'headless':True,'args':['--no-sandbox']}
  if Path('/usr/lib/chromium/chromium').is_file(): options['executable_path']='/usr/lib/chromium/chromium'
  browser=pw.chromium.launch(**options);report['browser']=browser.version
  for lang in ('ro','en'):
   context=browser.new_context(viewport={'width':732,'height':292},service_workers='block',has_touch=True)
   context.route('**/*',lambda route:route.abort())
   page=h.boot(context,root,report['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'expanded'})
   fixture=page.evaluate('''key=>{const C=MFR23Career;let s=C.create({country:'ROU',seed:42,manager:'QA',name:'FC Economy QA',color:'#15803d',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});const go=(type,p={})=>s=C.command(s,{type,...p});go('club-sponsor',{plan:'local'});go('club-invest',{target:'scout'});while(!C.clubBasic(s).advanced.projects[0].ready){if(C.fixture(s)){go('start');go('advance',{mode:'period'});}else go('bye');go('next');}go('club-complete',{project:C.clubBasic(s).advanced.projects[0].id});const raw=C.pack(s);localStorage.setItem(key,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return {raw,finance:C.finance(s)};}''',h.SLOT_KEYS[0])
   assert fixture['finance']['upkeep']==25
   page.locator('#r23-entry [data-r23-slot="1"]').tap()
   page.locator('.r251032-career-rail [data-r23-tab="finance"]').tap()
   for theme in h.THEMES:
    page.evaluate('t=>MFInterface.set(t)',theme)
    page.locator('.r24120-finance-main > .r24112-open').tap()
    dialog=page.locator('dialog[data-r24112-key="finance:detail"][open]');assert dialog.is_visible();h.in_view(h.geometry(dialog),lang+' '+theme+' finance detail')
    breakdown=dialog.locator('[data-r25104-economy]');assert breakdown.count()==1
    dialog.get_by_role('tab',name='Structură periodică' if lang=='ro' else 'Recurring breakdown').tap();breakdown.wait_for(state='visible');assert breakdown.locator('dd').count()==5
    text=breakdown.inner_text();assert '25' in text and str(fixture['finance']['centralIncome']) in ''.join(c for c in text if c.isdigit()), text
    assert breakdown.evaluate('e=>e.scrollWidth<=e.clientWidth+2');h.in_view(h.geometry(breakdown.locator('dd').last),'net recurring amount')
    if theme=='compact': page.screenshot(path=str(output.parent/('finance-'+lang+'-732.png')),animations='disabled')
    page.keyboard.press('Escape');assert page.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==fixture['raw']
    passed(lang+' '+theme+' five recurring amounts, themed dialog and no save writes')
   page.locator('.r251032-career-rail [data-r23-tab="club"]').tap()
   page.locator('[data-r246-club] > .r24112-open').tap()
   campus=page.locator('dialog[open]').last;campus.locator('[data-r251032-pages="campus:sections"] [data-r251032-page-button]').nth(1).tap();campus.locator('[data-r259-open="staff"]').tap()
   staff=page.locator('dialog[data-r24112-key="club:r259:staff"][open]');reduce=staff.locator('[data-r23-act="club-downsize"][data-r246-target="scout"]');reduce.evaluate('e=>MFWWorkspace.reveal(e)');reduce.scroll_into_view_if_needed();assert reduce.is_visible();h.in_view(h.geometry(staff),'staff dialog')
   page.screenshot(path=str(output.parent/('reduce-'+lang+'-732.png')),animations='disabled')
   confirmations=[]
   def cancel(d): confirmations.append(d.message);d.dismiss()
   page.once('dialog',cancel);reduce.tap();assert len(confirmations)==1;assert page.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==fixture['raw'];passed(lang+' cancel reduction: byte-identical save')
   page.once('dialog',lambda d:d.accept());reduce.tap()
   result=page.evaluate('k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return {finance:C.finance(s),level:C.clubBasic(s).levels.scout,entries:s.finance.entries};}',h.SLOT_KEYS[0]);assert result['level']==0;assert result['finance']['upkeep']==0;assert result['finance']['balance']==fixture['finance']['balance'];assert result['finance']['periodOperatingCost']==fixture['finance']['periodOperatingCost']-25
   assert page.evaluate('([k,raw])=>JSON.stringify(MFR23Career.unpack(localStorage.getItem(k)).finance.entries)===JSON.stringify(MFR23Career.unpack(raw).finance.entries)',[h.SLOT_KEYS[0],fixture['raw']]);passed(lang+' actual confirmed reduction: upkeep -25, no refund, history intact')
   context.close()
  browser.close()
 assert not report['errors'],report['errors'];report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally: persist()
