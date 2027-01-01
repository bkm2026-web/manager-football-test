"""Compact pre-match UI, exact runtime assets injected locally. No real device/PWA."""
from pathlib import Path
import sys,json,os,importlib.util
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1] if len(sys.argv)>1 else '.').resolve();out=Path(sys.argv[2] if len(sys.argv)>2 else '/tmp/mfw126/browser/report.json');out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',root/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'geometry':[],'errors':[],'limits':'Chromium local injected resources, synthetic storage, no installed PWA or hardware'}
resume='--resume-actions' in sys.argv
edge='--edge' in sys.argv
if resume:
 r=json.loads(out.read_text());assert r['status']=='RUNNING' and len(r['geometry'])==48 and not r['errors']
def save():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(s):r['checks'].append(s);print('PASS '+s,flush=True);save()
def raw(p):return p.evaluate('ks=>ks.map(k=>localStorage.getItem(k))',h.SLOT_KEYS)
def command(p,k):return p.locator(f'.mfw126-commands > [data-mfw126-command="{k}"]')
def modal(p,k):return p.locator(f'dialog[data-r24112-key="match:{k}"]')
def tap(p,l):
 if p.evaluate('() => navigator.maxTouchPoints > 0'):l.tap()
 else:l.click()
def snap(p,name):p.screenshot(path=str(out.parent/(name+'.png')),animations='disabled')
def boot(b,lang,w,he,touch,cup=False,edge=False):
 ctx=b.new_context(viewport={'width':w,'height':he},has_touch=touch,is_mobile=touch,service_workers='block',reduced_motion='reduce');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':lang,'mf.interface.theme.v1':'compact',**({'mf.interface.sidebar.v1':'expanded'} if edge else {})});p.set_default_timeout(10000);p.on('dialog',lambda dialog:dialog.dismiss() if getattr(p,'cancel_confirm',False) else dialog.accept());p.cancel_confirm=False
 p.evaluate('''([ks,cup,edge])=>{const C=MFR23Career,go=(s,type,p={})=>C.commandCurrent(s,{type,...p});let s=C.createCurrent({country:cup?'AND':'ROU',manager:'QA Manager',name:edge?'ACS Football Academy International':'Test',seed:42,color:'#b7ef45',...(edge?{identity:{version:1,shape:'shield',symbol:'ball',text:'ACS',secondary:'#102820',accent:'#ffffff',home:{pattern:'vertical',base:'primary'},away:{pattern:'sash',base:'accent'}}}:{})});while(!C.fixture(s)){s=go(s,'bye');s=go(s,'next');}if(cup){while(s.phase!=='complete'){s=go(s,s.phase==='ready'?(C.fixture(s)?'kickoff':'bye'):'next',{mode:'full'});}s=go(s,'cup-open',{kind:'national'});while(s.world.current?.status==='report')s=go(s,'cup-next');}localStorage.setItem(ks[0],C.pack(s));for(let i=1;i<3;i++)localStorage.setItem(ks[i],C.pack(C.createCurrent({country:'AND',manager:'QA Manager',name:'Other slot '+i,seed:42+i,color:'#b7ef45'})));window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS,cup,edge]);base=raw(p)
 tap(p,p.locator('#r23-entry [data-r23-slot="1"]'));tap(p,p.locator('.r251032-career-rail [data-r23-tab="match"]'));p.locator('.mfw126-commands').wait_for(state='visible');assert raw(p)==base;return ctx,p

def expected(p,a,mode,assistant):return p.evaluate('''([k,a,mode,assistant])=>{const C=MFR23Career,s=C.unpack(localStorage.getItem(k));return C.pack(C.commandCurrent(s,{type:a,...(mode?{mode}:{}),assistantMode:assistant}));}''',[h.SLOT_KEYS[0],a,mode,assistant])
def geometry(p,lang,w,he,theme):
 grid=p.locator('.mfw126-commands');g=h.geometry(grid);h.in_view(g,'command grid');assert g['overflowX']<=1 and g['overflowY']<=1,g
 control=p.locator('.mfw126-prematch > .r24114-match-controls');cg=h.geometry(control);h.in_view(cg,'control panel');assert cg['overflowY']<=2 and cg['overflowX']<=2,cg
 board=p.locator('.mfw126-prematch > .r24102-board');bg=h.geometry(board);h.in_view(bg,'score board');assert bg['overflowY']<=2 and bg['overflowX']<=2,bg
 elements=[]
 for k in ['play','simulate','prepare','assistant','info']:
  loc=command(p,k);assert loc.count()==1;z=h.geometry(loc);h.in_view(z,k);assert z['height']>=43 and z['width']>=39,(k,z);assert loc.evaluate('e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}'),(k,z);elements.append({'command':k,**z})
 assert p.locator('.mfw126-commands > button').count()==5;assert p.locator('[data-mfw115-picker]:visible').count()==0
 assert p.locator('[data-r23-act="kickoff"][data-r23-mode="full"]:visible,[data-r23-act="start"]:visible').count()==0
 r['geometry'].append({'language':lang,'viewport':[w,he],'theme':theme,'controls':cg,'board':bg,'buttons':elements})

def close(p):p.keyboard.press('Escape');assert p.locator('dialog[open]').count()==0
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);r['browser']=b.version
  for lang,w,he,touch in ([] if resume or edge else [('ro',732,292,True),('en',732,292,True),('ro',844,390,True),('en',1024,600,True),('ro',1366,768,False),('en',1920,1080,False)]):
   ctx,p=boot(b,lang,w,he,touch);base=raw(p)
   for theme in h.THEMES:
    p.evaluate('t=>MFInterface.set(t)',theme);p.wait_for_timeout(60);geometry(p,lang,w,he,theme);assert raw(p)==base
   p.evaluate('()=>MFInterface.set("compact")');p.wait_for_timeout(60);snap(p,f'centre-{lang}-{w}');ok(f'{lang} {w}x{he}: 8 themes, all four main buttons + help reachable, no command/board scroll, 3 slots unchanged')
   tap(p,command(p,'simulate'));d=modal(p,'simulate');assert d.is_visible();assert d.locator(':scope > .r24112-dialog-content > [data-r23-act]').count()==3;snap(p,f'simulation-{lang}-{w}');close(p);assert raw(p)==base
   tap(p,command(p,'info'));d=modal(p,'help');assert d.is_visible() and 'MFW Match Engine 2D' in d.inner_text();close(p);assert raw(p)==base
   tap(p,command(p,'assistant'));d=modal(p,'assistant');assert d.is_visible();assert d.locator('[data-mfw126-mode]').count()==3;snap(p,f'assistant-{lang}-{w}');tap(p,d.locator('[data-mfw126-mode="semi"]'));assert not d.is_visible() and 'Semi' in command(p,'assistant').inner_text();assert raw(p)==base
   tap(p,command(p,'prepare'));d=modal(p,'more');assert d.is_visible();host=d.locator('[data-r251032-pages="sections:match:more"]');assert host.count()==1;assert host.locator('[role="tab"]').count()>=3;formation=host.locator('.r251041-rail-action > button').filter(has_text='Primul 11' if lang=='ro' else 'Starting XI');assert formation.count()==1;tap(p,formation);assert p.locator('dialog[open] .r24120-tactics-layout:visible').count()==1;snap(p,f'preparation-{lang}-{w}');p.keyboard.press('Escape');close(p);assert raw(p)==base;ok(f'{lang} {w}: simulation, help, assistant, preparation and starting XI accessible; no write')
   tap(p,command(p,'simulate'));p.cancel_confirm=True;tap(p,modal(p,'simulate').locator('[data-r23-mode="full"]'));assert raw(p)==base and modal(p,'simulate').is_visible();p.cancel_confirm=False;want=expected(p,'kickoff','full','semi');tap(p,modal(p,'simulate').locator('[data-r23-mode="full"]'));assert raw(p)==[want,*base[1:]];assert p.locator('[data-mfw109-pitch]').count()==1;ok(f'{lang} {w}: cancel confirmation is read-only, semiautomatic full match equals authoritative command');ctx.close()
  if edge:
   for lang,w,he in [('ro',667,280),('en',732,292)]:
    ctx,p=boot(b,lang,w,he,True,edge=True);base=raw(p);assert p.locator('[data-r2411-match-kit]').count()==1
    for theme in h.THEMES:
     p.evaluate('t=>MFInterface.set(t)',theme);p.wait_for_timeout(60);geometry(p,lang,w,he,theme);assert raw(p)==base
    p.evaluate('()=>MFInterface.set("compact")');snap(p,f'edge-{lang}-{w}');ok(f'{lang} {w}x{he}: long club name, custom kit, expanded navigation, all eight themes');ctx.close()
  for choice,action,mode,selector,cup in ([] if edge else [('auto','kickoff','live','play',False),('manual','kickoff','live','highlights',False),('auto','start',None,'half',False),('auto','cup-kickoff','full','full',True),('auto','cup-kickoff','period','half',True)]):
   label=f'{action} {mode} {choice}: {selector} equals authoritative command'
   if label in r['checks']:continue
   ctx,p=boot(b,'ro',844,390,True,cup);base=raw(p)
   if choice!='auto':tap(p,command(p,'assistant'));tap(p,modal(p,'assistant').locator(f'[data-mfw126-mode="{choice}"]'))
   want=expected(p,action,mode,choice)
   if selector=='play':tap(p,command(p,'play'))
   else:
    tap(p,command(p,'simulate'));d=modal(p,'simulate');loc=d.locator('[data-mfw109-auto="highlights"]' if selector=='highlights' else '[data-r23-mode="full"]' if selector=='full' else '[data-r23-mode="period"]' if cup else '[data-r23-act="start"]');tap(p,loc)
   assert raw(p)==[want,*base[1:]],(choice,action,mode);assert p.locator('[data-mfw109-pitch]').count()==1;ok(f'{action} {mode} {choice}: {selector} equals authoritative command');ctx.close()
  b.close()
 assert not r['errors'],r['errors'];r['status']='PASS'
except Exception as e:r['status']='FAIL';r['failure']=str(e);raise
finally:save()
