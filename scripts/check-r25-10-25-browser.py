"""Chromium current UI: no selectable engine; explicit tactical controls, historical restore."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw125/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium local injected resources, synthetic storage, no installed PWA or hardware'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
retired='[data-mfw118-quality],[data-mfw122-progression],[data-mfw123-shape],[data-mfw124-keeper],[data-r23-act="match-engine-enable"]'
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
 p.evaluate('''([k,cup])=>{const C=MFR23Career,go=(s,type,p={})=>C.command(s,{type,...p});let s=C.create({country:'AND',manager:'QA Manager',name:'MFW Single Engine Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}if(cup){while(s.phase!=='complete'){s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}s=go(s,'cup-open',{kind:'national'});}localStorage.setItem(k,C.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS[0],cup]);base=raw(p)
 want=p.evaluate('k=>{const C=MFR23Career;return C.pack(C.prepareCurrent(C.unpack(localStorage.getItem(k))));}',h.SLOT_KEYS[0]);assert base!=want
 p.locator('#r23-entry [data-r23-manage-slot="1"]').click();p.locator('[data-r251032-pages="manage"]').wait_for(state='visible');assert raw(p)==base
 rail=p.locator('.r251032-career-rail [data-r23-act="close"]');(rail if rail.count() else p.locator('#r23-panel .r23-top [data-r23-act="close"]')).click();p.locator('#r23-entry').wait_for(state='visible')
 p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r251032-career-rail [data-r23-tab="match"]').click();p.locator('[data-mfw115-picker]').wait_for(state='visible');assert raw(p)==want;assert json.loads(raw(p))['format']=='mf-r25.10.25';assert p.locator(retired).count()==0;assert p.locator('[data-mfw115-mode] option').evaluate_all('os=>os.map(o=>o.value)')==['auto','semi','manual'];return ctx,p

def expected(p,a,mode,assistant):return p.evaluate('''([k,a,mode,assistant])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return C.pack(C.commandCurrent(s,{type:a,mode,assistantMode:assistant}));}''',[h.SLOT_KEYS[0],a,mode,assistant])
def verify(p,cup=False):
 assert p.evaluate('''([k,cup])=>{const s=MFR23Career.unpack(localStorage.getItem(k)),m=cup?s.world.current.match:s.match;return m.unifiedMatchVersion===1&&m.realismVersion===1&&['chanceQualityVersion','progressionVersion','teamShapeVersion','keeperSupportVersion'].every(k=>m[k]===1)&&m.venue===(cup?'neutral':'league');}''',[h.SLOT_KEYS[0],cup]);assert p.locator(retired).count()==0
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx,p=boot(b,lang,w,he,touch);base=raw(p);ok(lang+': Manage preserves historical bytes; open automatically adopts the sole policy; retired selectors absent')
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);picker=p.locator('[data-mfw115-picker]');reveal(picker);g=h.geometry(picker);assert g['width']>0 and g['left']>=-1 and g['right']<=g['viewportWidth']+2 and g['overflowX']<=2,(lang,theme,g);assert raw(p)==base;assert p.locator(retired).count()==0;r['geometry'].append({'language':lang,'theme':theme,'kind':'picker',**g})
   p.evaluate('()=>MFInterface.set("compact")');reveal(p.locator('[data-mfw115-picker]'));p.screenshot(path=str(out.parent/('picker-'+lang+'.png')),animations='disabled');want=expected(p,'kickoff','full','auto');action(p,'kickoff','full').click();assert raw(p)==want;verify(p);ok(lang+': default automatic full match equals authoritative current command');ctx.close()
   ctx,p=boot(b,lang,w,he,touch);choose(p,'semi');want=expected(p,'kickoff','full','semi');action(p,'kickoff','full').click();assert raw(p)==want;verify(p);ok(lang+': semiautomatic control retains the same match rules');ctx.close()
  ctx,p=boot(b,'ro',1366,768,False,cup=True);want=expected(p,'cup-kickoff','full','auto');action(p,'cup-kickoff','full').click();assert raw(p)==want;verify(p,True);ok('Cup: same engine, neutral venue, no selector');ctx.close();b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:save()
