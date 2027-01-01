"""Local Chromium: exact save migration, external projection vs domestic account, RO/EN and all themes."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw114/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium local injected assets; synthetic storage; not installed PWA or hardware'}
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])
def reveal(loc):
 loc.evaluate('e=>MFWWorkspace.reveal(e)');loc.scroll_into_view_if_needed();loc.wait_for(state='visible')
def open_explorer(p,lang):
 d=p.locator('dialog[data-r24112-key="table:sections"]');
 if not d.evaluate('e=>e.open'):p.locator('.r24114-league-toolbar button').filter(has_text='Calendar & competitions' if lang=='en' else 'Calendar și competiții').click()
 d.wait_for(state='visible')
def choose(p,selector,value,lang):
 open_explorer(p,lang);sel=p.locator(selector);i=sel.locator('option').evaluate_all('(os,v)=>os.findIndex(o=>o.value===v)',value);assert i>=0,(selector,value);trigger=p.locator(selector+' + .r251031-picker-trigger');reveal(trigger);trigger.click();p.locator('dialog.r251031-picker[open] .r251031-option').nth(i).click();assert p.locator(selector).evaluate('e=>e.value')==value

try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in [('en',732,292,True),('ro',1366,768,False)]:
   ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact'});p.set_default_timeout(10000)
   before=p.evaluate('''k=>{const C=MFR23Career,go=(s,type,p={})=>C.command(s,{type,...p});let s=C.create({country:'AND',manager:'QA Manager',name:'MFW Integration Test',seed:42,color:'#b7ef45',clubBasic:true,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,balanceVersion:1,basicEdition:1,advancedDefaults:true});delete s.worldEvolution.balanceFromDay;for(let i=0;i<5;i++)s=go(C.fixture(s)?go(s,'kickoff',{mode:'full'}):go(s,'bye'),'next');const raw=C.pack(s);localStorage.setItem(k,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));return raw;}''',h.SLOT_KEYS[0]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r2482-screen').wait_for(state='visible');base=raw(p)
   def payload(value):return json.loads(json.loads(value)['payload'])
   old=payload(before);new=payload(base);assert json.loads(base)['format']=='mf-r25.10.14';assert new['worldEvolution']['balanceFromDay']>1;del new['worldEvolution']['balanceFromDay'];assert new['rev']==old['rev']+1;new['rev']=old['rev'];assert new==old;ok(lang+': real career open migrates one dated field, no sporting or financial rewrite')
   p.locator('.r251032-career-rail [data-r23-tab="table"]').click();p.locator('[data-r2482-screen="table"]').wait_for(state='visible');choose(p,'[data-r245-country]','ROU',lang);choose(p,'[data-r245-tier]','1',lang);open_explorer(p,lang);explore=p.locator('[data-r245-explore]');text=explore.inner_text();assert ('Simulation synchronized with career rounds' if lang=='en' else 'Simulare sincronizată cu etapele carierei') in text
   model=p.evaluate('k=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return C.leagueView(s,"ROU",C.seasonNumber(s),1)}',h.SLOT_KEYS[0]);assert model['source']=='foreignProgress' and 0<model['playedRounds']<model['totalRounds'];assert explore.locator('[data-r245-row]').count()==len(model['rows']);assert f"{model['playedRounds']}/{model['totalRounds']}" in text
   choose(p,'[data-r245-club]',model['rows'][0]['id'],lang);open_explorer(p,lang);account=p.locator('[data-mfw113-account]');reveal(account);assert ('no persistent balance' if lang=='en' else 'fără sold persistent') in account.inner_text();assert not account.locator('[data-mfw114-policy]').count();assert raw(p)==base;ok(lang+': external table matches domain; foreign account remains projection')
   choose(p,'[data-r245-country]','AND',lang);choose(p,'[data-r245-tier]','2',lang);ids=p.locator('[data-r245-club] option').evaluate_all('os=>os.map(o=>o.value)');selected=next(x for x in ids if x and x!='r23:club');choose(p,'[data-r245-club]',selected,lang);open_explorer(p,lang);account=p.locator('[data-mfw113-account]');reveal(account);assert ('Persistent AI account' if lang=='en' else 'Cont persistent AI') in account.inner_text();assert account.locator('[data-mfw114-policy]').count()==1
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);open_explorer(p,lang);account=p.locator('[data-mfw113-account]');reveal(account);g=h.geometry(account);assert g['width']>0 and g['left']>=-1 and g['right']<=g['viewportWidth']+2 and g['overflowX']<=2,(lang,theme,g);assert raw(p)==base;r['geometry'].append({'language':lang,'theme':theme,**g})
   p.evaluate('()=>MFInterface.set("compact")');open_explorer(p,lang);reveal(p.locator('[data-mfw113-account]'));p.screenshot(path=str(out.parent/('economy-'+lang+'.png')),animations='disabled');ok(lang+': domestic account and policy visible; 8 themes, no navigation writes');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:save()
