"""Local Chromium, real UI interactions with injected assets and synthetic storage."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw113/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium, local injected assets, synthetic storage; not installed PWA or physical device'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
def state(p):return p.evaluate('k=>MFR23Career.unpack(localStorage.getItem(k))',h.SLOT_KEYS[0])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(10000)
   p.evaluate('''k=>{const C=MFR23Career,go=(s,type,p={})=>C.command(s,{type,...p});let s=C.create({country:'AND',manager:'QA Manager',name:'MFW World Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});s=go(s,'club-invest',{target:'coach'});const p=C.clubBasic(s).advanced.projects[0];while(C.calendarClock(s).day<p.dueDay)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');s=go(s,'club-complete',{project:p.id});localStorage.setItem(k,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',h.SLOT_KEYS[0]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="club"]').click();base=raw(p)
   p.locator('[data-r246-club] > .r24112-open').click();campus=p.locator('dialog[open]').last;campus.locator('[data-r251032-pages="campus:sections"] [data-r251032-page-button]').nth(1).click();campus.locator('[data-r259-open="staff"]').click();staff=p.locator('dialog[data-r24112-key="club:r259:staff"][open]');staff.wait_for(state='visible');assert staff.locator('[data-mfw113-staff] button[data-r23-act="staff-contract"]').count()==3
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);staff=p.locator('dialog[data-r24112-key="club:r259:staff"][open]');staff.wait_for(state='visible');g=h.geometry(staff);h.in_view(g,lang+' '+theme);assert g['overflowX']<=2;r['geometry'].append({'language':lang,'theme':theme,**g});assert raw(p)==base
   ok(lang+': three candidates, eight themes and no save writes');button=staff.locator('[data-mfw113-staff] button[data-r23-act="staff-contract"]').nth(1);button.evaluate('e=>MFWWorkspace.reveal(e)');button.scroll_into_view_if_needed();p.screenshot(path=str(out.parent/('staff-'+lang+'.png')),animations='disabled');p.once('dialog',lambda d:d.dismiss());button.click();assert raw(p)==base;ok(lang+': cancellation is byte-identical');p.once('dialog',lambda d:d.accept());button.click();n=state(p);old=json.loads(json.loads(base)['payload']);c=n['clubBasic']['events'][-1];assert c['kind']=='staff-contract' and c['focus']=='youth';assert n['finance']['balance']==old['finance']['balance']-c['fee'];assert len(n['finance']['entries'])==len(old['finance']['entries'])+1;assert n['teams']==old['teams'];ok(lang+': confirmed specialist, one fee, unchanged roster');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:save()
