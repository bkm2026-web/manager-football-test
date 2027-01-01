"""Local Chromium: real assistant UI, RO/EN, quick/live/cup, synthetic storage."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw124/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium local injected resources, synthetic storage, no installed PWA or hardware'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
def state(p):return p.evaluate('''k=>{const C=MFR23Career,M=MFR23Match,s=C.unpack(localStorage.getItem(k)),c=s.world?.current,m=c?.match||s.match;return {phase:c?.status||s.phase,minute:m?M.minute(m):null,mode:m?.assistantMode||'manual',orders:m?.orders?.length||0,advice:m?M.assistantAdvice(m):null,marker:s.assistantVersion||0,realism:s.matchRealismVersion||0,chance:s.keeperSupportVersion||0,matchChance:m?.keeperSupportVersion||0,venue:m?.venue,events:m?.events?.length||0};}''',h.SLOT_KEYS[0])
def reveal(loc):
 loc.evaluate('e=>MFWWorkspace.reveal(e)');loc.scroll_into_view_if_needed();loc.wait_for(state='visible')
def action(p,a,mode=None):return p.locator(f'[data-r2482-screen="match"] [data-r23-act="{a}"]'+(f'[data-r23-mode="{mode}"]' if mode else '')+':visible').first
def choose(p,value):
 sel=p.locator('[data-mfw115-mode]');i=sel.locator('option').evaluate_all('(os,v)=>os.findIndex(o=>o.value===v)',value);assert i>=0
 trigger=p.locator('[data-mfw115-mode] + .r251031-picker-trigger')
 if trigger.count():reveal(trigger);trigger.click();p.locator('dialog.r251031-picker[open] .r251031-option').nth(i).click()
 else:reveal(sel);sel.select_option(value)
 assert sel.evaluate('e=>e.value')==value

def boot(b,lang,w,he,touch,cup=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(12000)
 p.on('dialog',lambda dialog:dialog.accept())
 p.evaluate('''([k,cup])=>{const C=MFR23Career,go=(s,type,p={})=>C.command(s,{type,...p});let s=C.create({country:'AND',manager:'QA Manager',name:'MFW Fair Play Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}s=go(s,'kickoff',{mode:'full',assistantMode:'auto',matchRealism:1,progression:1,teamShape:1});s=go(s,'next');while(!C.fixture(s)&&s.phase==='ready'){s=go(s,'bye');s=go(s,'next');}if(cup){while(s.phase!=='complete'){s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}s=go(s,'cup-open',{kind:'national'});}localStorage.setItem(k,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS[0],cup]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="match"]').click();p.locator('[data-mfw115-picker]').wait_for(state='visible');return ctx,p

def expected(p,a,mode,assistant=None,accept=False):return p.evaluate('''([k,a,mode,assistant,accept])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return C.pack(C.command(s,{type:a,mode,...(assistant?{assistantMode:assistant,matchRealism:1}:{}),...(accept?{acceptAssistant:true}:{})}));}''',[h.SLOT_KEYS[0],a,mode,assistant,accept])
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx,p=boot(b,lang,w,he,touch);base=raw(p);sel=p.locator('[data-mfw124-keeper]');assert sel.evaluate('e=>e.value')=='off';ok(lang+': keeper support explicitly off by default')
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);picker=p.locator('[data-mfw115-picker]');reveal(picker);g=h.geometry(picker);assert g['width']>0 and g['left']>=-1 and g['right']<=g['viewportWidth']+2 and g['overflowX']<=2,(lang,theme,g);assert raw(p)==base;r['geometry'].append({'language':lang,'theme':theme,'kind':'picker',**g})
   p.evaluate('()=>MFInterface.set("compact")');reveal(p.locator('[data-mfw115-picker]'));p.screenshot(path=str(out.parent/('picker-'+lang+'.png')),animations='disabled');want=expected(p,'kickoff','full','auto');action(p,'kickoff','full').click();assert raw(p)==want;assert state(p)['chance']==0;ok(lang+': default full simulation preserves .23 rules');ctx.close()
   ctx,p=boot(b,lang,w,he,touch);base=raw(p);sel=p.locator('[data-mfw124-keeper]');trigger=p.locator('[data-mfw124-keeper] + .r251031-picker-trigger')
   if trigger.count():reveal(trigger);trigger.click();p.locator('dialog.r251031-picker[open] .r251031-option').nth(1).click()
   else:reveal(sel);sel.select_option('on')
   assert sel.evaluate('e=>e.value')=='on' and raw(p)==base;want=p.evaluate('''k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return C.pack(C.command(s,{type:'kickoff',mode:'full',assistantMode:'auto',matchRealism:1,keeperSupport:1}));}''',h.SLOT_KEYS[0]);action(p,'kickoff','full').click();assert raw(p)==want;assert state(p)['chance']==1 and state(p)['matchChance']==1;assert json.loads(raw(p))['format']=='mf-r25.10.24';ok(lang+': explicit activation equals authoritative command, new version persists');ctx.close()
  ctx,p=boot(b,'ro',1366,768,False,cup=True);assert p.locator('[data-mfw124-keeper]').count()==0;ok('Cup: keeper support selection not offered');ctx.close();b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:save()
