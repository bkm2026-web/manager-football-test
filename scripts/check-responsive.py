"""Responsive audit in isolated Chromium, using shipped CSS/fonts, synthetic career.
Usage: python scripts/check-responsive.py . /tmp/mf-layout.json [--quick]
Requires Python playwright and Chromium (MF_CHROMIUM override).
No production network, user saves, OAuth or service-worker testing.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, unquote
import re, json, sys, os, mimetypes, base64
root=Path(sys.argv[1]).resolve(); out=Path(sys.argv[2]); out.parent.mkdir(parents=True,exist_ok=True)
quick='--quick' in sys.argv
html=(root/'index.html').read_text(); scripts=re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S)
html=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',html,flags=re.I)
SCAN=r'''() => {
 const W=document.documentElement.clientWidth, H=innerHeight;
 const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&![...parents(e)].some(p=>p.matches('details:not([open])')&&!p.querySelector(':scope > summary')?.contains(e));
 function* parents(e){for(let p=e.parentElement;p;p=p.parentElement)yield p;}
 const describe=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?' '+e.className.split(/\s+/).slice(0,4).join('.'):'')+(e.dataset.action?' [action='+e.dataset.action+']':'');
 const text=e=>(e.innerText||e.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,100);
 const inScroll=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement)if(['auto','scroll'].includes(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+2)return true;return false;};
 const issues=[];
 const push=(kind,e,extra)=>issues.push({kind,element:describe(e),text:text(e),...extra});
 for(const e of document.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,summary')){
  if(!visible(e)||inScroll(e)||e.closest('svg')||e.matches('.skipGameContent'))continue;
  const r=e.getBoundingClientRect(), style=getComputedStyle(e);
  if(r.left< -2||r.right>W+2)push('outside-viewport',e,{left:Math.round(r.left),right:Math.round(r.right),W});
  const panel=e.closest('.panel,.w171slot,.wizard171,dialog,.hq-tile,.ux173tile');
  if(panel&&panel!==e){const pr=panel.getBoundingClientRect();if(r.left<pr.left-2||r.right>pr.right+2)push('outside-panel',e,{panel:describe(panel),left:Math.round(r.left-pr.left),right:Math.round(r.right-pr.right)});}
  if(e.matches('button,a,summary')&&e.scrollWidth>e.clientWidth+3&&style.overflowX!=='auto'&&style.textOverflow!=='ellipsis')push('control-overflow',e,{width:e.clientWidth,content:e.scrollWidth});
  if(e.matches('button,a,summary')&&!e.querySelector('svg, img')&&style.textOverflow!=='ellipsis'){
   const tw=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;
   while(n=tw.nextNode())if(n.textContent.trim()&&visible(n.parentElement)){
    const cs=getComputedStyle(n.parentElement);if(cs.textOverflow==='ellipsis'||cs.webkitLineClamp!=='none'&&cs.webkitLineClamp!=='')continue;
    const range=document.createRange();range.selectNodeContents(n);
    if([...range.getClientRects()].some(t=>t.width>0&&(t.left<r.left-3||t.right>r.right+3))) {push('text-outside-control',e,{fragment:n.textContent.trim().slice(0,70)});break;}
   }
  }
 }
 const play=document.querySelector('#playbar .pb');if(play&&visible(play)){
  const a=play.querySelector('.pbt'),b=play.querySelector('.pbo');if(a&&b&&visible(a)&&visible(b)){
   const br=b.getBoundingClientRect();const range=document.createRange();range.selectNodeContents(a);
   if([...range.getClientRects()].some(t=>t.width>0&&t.right>br.left+2&&t.left<br.right-2&&t.bottom>br.top+2&&t.top<br.bottom-2))push('playbar-overlap',play,{});
  }
 }
 const slots=[...document.querySelectorAll('.w171slot .w171nav')].map(e=>({width:e.clientWidth,scrollWidth:e.scrollWidth,buttons:[...e.querySelectorAll('button')].map(b=>({action:b.dataset.action,width:Math.round(b.getBoundingClientRect().width),height:Math.round(b.getBoundingClientRect().height),text:text(b)}))}));
 return {W,H,docWidth:document.documentElement.scrollWidth,issues,slots};
}'''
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
 print('loaded CSS',page.evaluate('()=>[...document.styleSheets].length'),'font',page.evaluate("()=>document.fonts.check('16px Barlow')"),flush=True)
 results=[];failed=[]
 def sample(label,w,h,lang='en',theme='modern',shot=False):
  page.set_viewport_size({'width':w,'height':h});page.evaluate('() => {window.scrollTo(0,0);updateViewport172()}');page.wait_for_timeout(35)
  x=page.evaluate(SCAN);x.update(label=label,lang=lang,theme=theme);results.append(x)
  if shot:
   if label=='start':page.locator('.w171slot').first.scroll_into_view_if_needed()
   page.screenshot(path=str(out.parent/f'{out.stem}-{label}-{w}-{lang}.png'),full_page=False)

  if '--assert' in sys.argv and label in ('start','delete-confirm','start-long'):
   for slotrow in x['slots']:
    assert slotrow['scrollWidth']<=slotrow['width']+2,(label,w,lang,slotrow)
    for btn in slotrow['buttons']:assert btn['width']>=44 and btn['height']>=44,(label,w,lang,btn)
   assert not x['issues'] and x['docWidth']<=w+2,(label,w,lang,x['issues'])
  if x['issues'] or x['docWidth']>w+2:print(label,w,lang,theme,'overflow',x['docWidth'],'issues',len(x['issues']),[(a['kind'],a['element'],a['text'][:40]) for a in x['issues'][:6]],flush=True)
 def setlang(lang):
  page.locator('#mf-language').select_option(lang,force=True);page.wait_for_timeout(20)
 page.evaluate('''() => {window.__layoutSlotInfo=slotInfo;slotInfo=n=>n===1?{name:'FC BKM Academy',country:'România',div:4,season:1,budget:180000}:null;render();}''')
 for lang in ['en','ro']:
  setlang(lang)
  assert page.locator('.w171slot .w171top small').first.inner_text()==('Romania · Division 4 · Season 1' if lang=='en' else 'România · Liga 4 · Sezon 1')
  assert page.locator('.w171slot .w171top small').nth(1).inner_text()==('Start your own story.' if lang=='en' else 'Începe propria poveste.')
  for w,h in [(320,640),(390,844),(768,1024),(1024,768),(1100,800),(1440,900),(1920,1080),(844,390)]:sample('start',w,h,lang,shot=lang=='en' and w in (390,1440))
  page.evaluate("() => {pending='del:1';render()}")
  for w,h in [(320,640),(390,844),(1100,800),(1440,900)]:sample('delete-confirm',w,h,lang)
  page.evaluate('()=>{pending=null;render()}')
 page.evaluate('''() => {slotInfo=n=>n===1?{name:'FC International Academy of Football and Sporting Development',country:'Bosnia și Herțegovina',div:2,season:125,budget:180000}:null;render()}''')
 for w,h in [(320,640),(390,844),(1100,800),(1440,900)]:sample('start-long',w,h,'ro')
 setlang('en');page.evaluate('''() => {slotInfo=window.__layoutSlotInfo;setup171=newDraft171(2);setup171.country='România';setup171.path='zero';}''')
 for step in range(6):
  page.evaluate('(i)=>{setup171.step=i;render()}',step)
  for w,h in [(320,640),(390,844),(1440,900)]:sample('wizard-'+str(step),w,h)
 page.evaluate('''() => {setup171=null;noSave=true;selectedChallenge='zero';newGame('FC Ambiția',false,'România','accesibil');render();}''')
 routes=page.evaluate('''() => Object.keys(nav173).flatMap(t=>[[t,'home'],...items173(t).map(x=>[t,x[0]])])''')
 if quick:routes=[r for r in routes if r[1]=='home' or r==['liga','world']]
 for t,v in routes:
  try:
   page.evaluate('''([t,v])=>{route173(t,v);render();}''',[t,v]);
   for w,h in [(390,844),(1440,900)]:sample(t+'-'+v,w,h,shot=v=='home' and t in ('meci','lot','piata','liga','club'))
  except Exception as e:failed.append([t,v,str(e)]);print('FAIL',t,v,str(e)[:200],flush=True)
 page.evaluate('''()=>{route173('liga','world');render();for(const d of document.querySelectorAll('#view details.ux173profile'))if(d.querySelector('a.btn.big'))d.open=true;}''')
 for w,h in [(320,640),(390,844),(1100,800),(1440,900)]:sample('world-national-expanded',w,h)
 for section in ['plan','xi','possession','transition','defence','setpieces']:
  page.evaluate('(s)=>{route173("meci","tactica");tacticPage22=s;render()}',section)
  for w,h in [(390,844),(1440,900)]:sample('tactics-'+section,w,h)
 for lang in ['en','ro']:
  setlang(lang)
  for t in ['meci','lot','piata','liga','club','joc']:
   page.evaluate('(t)=>{route173(t,"home");render()}',t)
   for w,h in [(320,640),(768,1024),(1024,768),(1100,800)]:sample(t+'-home',w,h,lang)
 # Live and Master state variants using the same actual rendering functions.
 setlang('en')
 for label,setup in [('live-start',"()=>{route173('meci','raport');if(!startLive23())throw Error('Live start failed');render()}"),('live-15',"()=>{advanceLive23(15,false,false);render()}"),('live-substitutions',"()=>{route173('meci','schimbari');render()}"),('live-analysis',"()=>{route173('meci','analiza');render()}"),('live-halftime',"()=>{advanceLive23(30,false,false);route173('meci','raport');render()}"),('post-match',"()=>{advanceLive23(45,false,false);if(state.live?.minute23===90)finishLive23();route173('meci','raport');render()}")]:
  try:
   page.evaluate(setup)
   for w,h in [(390,844),(1440,900)]:sample(label,w,h)
  except Exception as e:failed.append([label,str(e)]);print('FAIL',label,str(e)[:200],flush=True)
 page.evaluate("()=>{noSave=true;selectedChallenge='zero';newGame('FC Ambiția',false,'România','accesibil');state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';if(!masterFullActive21())throw Error('Master not active');render()}")
 for t,v in [('meci','home'),('club','staff'),('club','responsabilitati'),('club','finante'),('club','finante-detaliate'),('club','redresare'),('club','facilitati'),('lot','contracte'),('piata','oferte'),('liga','world')]:
  page.evaluate('([t,v])=>{route173(t,v);render()}',[t,v])
  for w,h in [(390,844),(1440,900)]:sample('master-'+t+'-'+v,w,h)
 setlang('ro')
 for theme in ['classic','mobile','elite','minimal','retro','stadium']:
  page.evaluate('(t)=>MFInterface.set(t)',theme);page.evaluate('()=>{route173("piata","home");render()}')
  for w,h in [(390,844),(1440,900)]:sample('piata-home',w,h,'ro',theme)
 out.write_text(json.dumps({'samples':results,'errors':errors,'failed':failed,'scripts':scripts},ensure_ascii=False,indent=2));print('SUMMARY',len(results),'samples',sum(len(x['issues']) for x in results),'issues',len(errors),'errors',len(failed),'failed',flush=True);b.close()
 assert not failed and not errors,(failed,errors)
 if '--assert' in sys.argv:
  unexpected=[(x['label'],x['W'],x['issues']) for x in results if x['docWidth']>x['W']+2 or x['issues']]
  assert not unexpected,unexpected[:10]
