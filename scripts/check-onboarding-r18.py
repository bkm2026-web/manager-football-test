"""R18 actual-click onboarding smoke test in isolated Chromium.
Usage: python scripts/check-onboarding-r18.py . /tmp/mf-r18.json
Synthetic in-memory saves, no production network, Google Drive or PWA testing.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, unquote
import re, json, sys, os, mimetypes, base64
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]); out.parent.mkdir(parents=True,exist_ok=True)
html=(root/'index.html').read_text(); scripts=re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',html,flags=re.I)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},service_workers='block');errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 # Browser policy may disallow even intercepted navigation. Inline shipped CSS and
 # embed local font resources; all external requests stay blocked.
 def css_link(m):
  file=root/m[1];css=file.read_text()
  def resource(n):
   path=(file.parent/n[1]).resolve()
   if root not in path.parents or not path.is_file():return n[0]
   return 'url("data:'+ (mimetypes.guess_type(path.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(path.read_bytes()).decode()+'")'
  css=re.sub(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)",resource,css)
  return '<style data-source="'+m[1]+'">'+css+'</style>'
 content=re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',css_link,html)
 content=re.sub(r'<link\b[^>]*>','',content)
 page.route('**/*',lambda route:route.abort())
 page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
 page.evaluate("""() => {for(const key of ['localStorage','sessionStorage']) {const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}localStorage.setItem('mf.global.language.v1','en');localStorage.setItem('mf.interface.theme.v1','modern');}""")
 for script in scripts:
  if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
  page.add_script_tag(content=(root/script).read_text())
 page.evaluate('''() => {noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};render();}''')
 page.evaluate('document.fonts.ready')
 # Actual local image bytes for evidence screenshots; the runtime fallback also works if absent.
 page.evaluate("data=>{window.__r18Icon=data;const native=HTMLImageElement.prototype;const descriptor=Object.getOwnPropertyDescriptor(native,'src');Object.defineProperty(native,'src',{...descriptor,set(value){descriptor.set.call(this,typeof value==='string'&&value.startsWith('./icon-192.png?')?data:value)}});render()}",'data:image/png;base64,'+base64.b64encode((root/'icon-192.png').read_bytes()).decode())
 print('loaded CSS',page.evaluate('()=>[...document.styleSheets].length'),'font',page.evaluate("()=>document.fonts.check('16px Barlow')"),flush=True)
 checks=[]
 def record(name):
  checks.append(name);print('PASS',name,flush=True)
 def click(sel):
  page.locator(sel).click(timeout=15000);page.wait_for_timeout(30)
 def draft():return page.evaluate('()=>setup171?JSON.parse(JSON.stringify(setup171)):null')
 def stage(i):
  assert draft()['step']==i,draft()
  assert page.locator('.w171steps').get_attribute('aria-valuenow')==str(i+1)
 def setlang(lang):
  page.locator('#mf-language').select_option(lang,force=True);page.wait_for_timeout(40)
 def shot(name,w,h):
  page.set_viewport_size({'width':w,'height':h});page.evaluate('()=>{window.scrollTo(0,0);updateViewport172()}');page.wait_for_timeout(80);page.screenshot(path=str(out.parent/f'{out.stem}-{name}.png'),full_page=False)
 # Isolated injection loads theme code before localization; synchronize the actual selector.
 setlang('en');assert page.locator('[data-mf-interface-label]').first.inner_text()=='Interface theme'
 # Seed only slot 2 so that occupied-first ordering is a genuine test.
 page.evaluate("""()=>{noSave=true;selectedChallenge='zero';newGame('FC R18 Existing',false,'România','accesibil');validateSave(state);cacheSlots.set(2,JSON.stringify(packState177(state,nationFor177(state))));window.__existing=cacheSlots.get(2);window.__existingFields={name:teamName(0),season:state.season,step:state.stepN,budget:state.club.budget,ids:state.squad.map(p=>p.id)};state=null;resetNavigation172();render()}""")
 assert page.locator('.r18-slot-grid .w171slot').count()==3
 assert page.locator('.r18-slot-grid .w171slot').first.locator('[data-action=slotplay]').get_attribute('data-slot')=='2'
 assert page.locator('.r18-catalog').get_attribute('open') is None
 assert page.evaluate("()=>document.querySelector('.r18-careers').getBoundingClientRect().top<document.querySelector('.r18-services').getBoundingClientRect().top")
 assert page.locator('#r18-careers-title').inner_text()=='Your careers'
 record('Saved career first, all three slot cards and secondary catalog')
 shot('start-mobile-en',390,844);shot('start-desktop-en',1440,900);page.set_viewport_size({'width':390,'height':844})
 click('.r18-catalog summary');assert 'suspended' in page.locator('.r18-catalog p').first.inner_text();click('.r18-catalog summary')
 click('[data-action=slotdel][data-slot="2"]');assert page.evaluate('()=>pending==="del:2"&&cacheSlots.get(2)===window.__existing')
 click('[data-action=slotplay][data-slot="2"]')
 assert page.evaluate("""()=>{const f=window.__existingFields;return slot===2&&teamName(0)===f.name&&state.season===f.season&&state.stepN===f.step&&state.club.budget===f.budget&&JSON.stringify(state.squad.map(p=>p.id))===JSON.stringify(f.ids)}""")
 record('Delete confirmation does not delete; Continue opens the exact synthetic career')
 page.evaluate("()=>{route173('joc','salvari');render()}");click('[data-action=slots]');assert page.evaluate('()=>!state&&cacheSlots.get(2)===window.__existing')
 # Exercise cancellation before navigating hash routes. The isolated about:blank
 # origin rejects History.replaceState with an empty URL when clearing a hash.
 click('[data-action=w171open][data-slot="3"]');stage(0)
 click('[data-action=w171path][data-v=zero]');click('[data-action=w171next]');stage(1);assert draft()['path']=='zero'
 click('[data-action=w171level][data-v=expert]');click('[data-action=w171next]');stage(2);assert draft()['difficulty']=='expert'
 click('[data-action=w171cancel]');assert page.evaluate('()=>!state&&!setup171&&!cacheSlots.has(3)&&cacheSlots.get(2)===window.__existing')
 record('Original custom path and cancellation remain available without touching saved slots')
 click('[data-action=w171open][data-slot="1"]');stage(0)
 assert page.locator('.r18-quick b').inner_text()=='Quick setup';shot('wizard-mobile-en',390,844)
 click('[data-action=w171path][data-v=rescue]');stage(0);assert draft()['path']=='rescue'
 click('[data-launch-action=quick-start]');stage(2);assert draft()['path']=='normal' and draft()['difficulty']=='accesibil'
 assert page.evaluate('()=>state===null&&cacheSlots.get(2)===window.__existing')
 assert page.locator('#r18-step-title').evaluate('e=>document.activeElement===e')
 assert page.locator('[data-action=w171next]').is_disabled()
 record('Explicit quick setup preselects only career/difficulty; country required; focus and progress correct')
 click('[data-action=w171back]');stage(1);assert draft()['difficulty']=='accesibil'
 click('[data-action=w171level][data-v=realist]');assert draft()['difficulty']=='realist'
 click('[data-action=w171next]');stage(2)
 page.locator('#w171country').select_option('Canada');page.wait_for_timeout(40)
 click('[data-action=w171next]');stage(3)
 click('[data-action=w171kind][data-v=found]');page.locator('#w171name').fill('FC R18 Test')
 click('[data-action=w171next]');stage(4)
 page.locator('#w171manager').fill('Manager R18');setlang('ro');assert page.locator('#w171manager').input_value()=='Manager R18';assert page.locator('.r18-step-name').inner_text()=='Manager'
 setlang('en');assert page.locator('#w171manager').input_value()=='Manager R18'
 click('[data-action=w171next]');stage(5)
 assert draft()['country']=='Canada' and draft()['name']=='FC R18 Test' and draft()['manager']=='Manager R18' and draft()['difficulty']=='realist'
 assert page.evaluate('()=>state===null&&cacheSlots.get(2)===window.__existing&&!cacheSlots.has(1)')
 record('Back, custom difficulty, founding and RO/EN retain draft; no career created before confirmation')
 shot('confirm-mobile-en',390,844)
 click('[data-action=w171start]')
 assert page.evaluate("()=>{validateSave(state);return slot===1&&state.country==='Canada'&&teamName(0)==='FC R18 Test'&&state.difficulty==='realist'&&state.challenge==='normal'&&state.stepN===0}")
 assert page.locator('.r18-first-match').count()==1
 assert page.locator('.r18-first-match b').inner_text()=='Prepare for your first match'
 assert page.locator('.hq-match [data-action=play]').is_visible() and page.locator('.hq-match [data-action=simone]').is_visible()
 record('Real final confirmation creates selected career; first-match guidance and original controls')
 shot('centre-mobile-en',390,844);shot('centre-desktop-en',1440,900);page.set_viewport_size({'width':390,'height':844})
 click('.r18-first-match a[href="#mf/lot/jucatori"]');assert page.evaluate("()=>tab==='lot'&&current173('lot')==='jucatori'&&state.stepN===0")
 page.evaluate("()=>{route173('meci','home');render()}")
 click('.r18-first-match a[href="#mf/club/sponsor"]');assert page.evaluate("()=>tab==='club'&&current173('club')==='sponsor'&&state.stepN===0")
 page.evaluate("()=>{route173('meci','home');render()}")
 click('.r18-first-match [data-launch-action=guide-open]');assert page.evaluate("()=>tab==='ghid'&&current173('ghid')==='primii-pasi'&&state.stepN===0")
 record('All three optional first-match routes lead to real pages')
 page.evaluate("()=>{route173('meci','home');render()}")
 click('.hq-match [data-action=simone]');assert page.evaluate('()=>{validateSave(state);return state.stepN===1&&cacheSlots.get(2)===window.__existing}')
 page.evaluate("()=>{route173('meci','home');render()}");assert page.locator('.r18-first-match').count()==0
 record('First match simulated through real control without tutorial; guide strip retires; other slot unchanged')
 assert not errors,errors
 out.write_text(json.dumps({'checks':checks,'errors':errors,'seed':2917,'viewport':[390,844],'synthetic':True},ensure_ascii=False,indent=2));print('SUMMARY',len(checks),'checks',len(errors),'errors',flush=True);b.close()
