from pathlib import Path
from playwright.sync_api import sync_playwright
import re, json, sys
# Isolated rendering probe: no real storage, network, CSP/service-worker or Drive validation.
root=Path(sys.argv[1]); out=Path(sys.argv[2]); out.mkdir(exist_ok=True,parents=True)
html=(root/'index.html').read_text(); scripts=re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',html)
html=re.sub(r'<script\b[^>]*>.*?</script>','',html,flags=re.S);html=re.sub(r'<link\b[^>]*>','',html)
html=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',html,flags=re.I)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844}); errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.route('**/*',lambda route:route.abort())
 page.set_content(html+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
 page.evaluate('''() => {for(const key of ['localStorage','sessionStorage']) {const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}localStorage.setItem('mf.global.language.v1','en');}''')
 for script in scripts:
  if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
  try:page.add_script_tag(content=(root/script).read_text())
  except Exception as e: raise RuntimeError(f'Failed to load {script}') from e
 print('loaded',scripts,'errors',errors[:10],flush=True)
 try:
  page.evaluate('''() => {noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};selectedChallenge='zero';newGame('FC Ambiția',false,'România','accesibil');render();}''')
 except Exception as e: print('CREATE FAIL',e);sys.exit(1)
 print('created',page.locator('#clubName').inner_text(),flush=True)
 page.evaluate("() => {route173('meci','home');render();}")
 page.wait_for_timeout(80)
 snapshot=page.evaluate("() => JSON.stringify([state.season,state.week,state.club.budget,state.squad.map(p=>[p.id,p.name,p.wage]),state.teams[0].name,myDiv()])")
 assert page.evaluate('() => myDiv()')==4, 'Expected lowest Romanian division'
 for locale,expected in [('ro','Necesită atenție'),('en','Needs attention'),('ro','Necesită atenție'),('en','Needs attention')]:
  page.locator('#mf-language').select_option(locale,force=True);page.wait_for_timeout(80)
  assert page.evaluate('() => document.documentElement.lang')==locale
  assert expected in page.locator('#view').inner_text(), (locale,expected)
  assert page.evaluate("() => JSON.stringify([state.season,state.week,state.club.budget,state.squad.map(p=>[p.id,p.name,p.wage]),state.teams[0].name,myDiv()])")==snapshot
  assert 'FC Ambiția' in page.locator('#clubName').inner_text()
 print('RO/EN roundtrip and selected career fields preserved',flush=True)
 routes=page.evaluate('''() => Object.keys(nav173).flatMap(t=>[[t,'home'],...items173(t).map(x=>[t,x[0]])])''')
 if '--home' in sys.argv:routes=[r for r in routes if r[1]=='home']
 expect={
 'meci':['Needs attention','Choose a sponsor for the season','Youth players to assess','Your club','Standings','Play matchday 1','familiarity'],
 'lot':['Contracted squad and registration','players in the squad','National Cup:','eligible'],
 'piata':['The summer transfer window is open until after matchday 2.'],
 'liga':['Division 4 · Romania','Division 4 · your league'],
 'club':['Financial recovery','Coaching and administrative staff','Honours from all careers on this device']}
 forbidden=['mii €','Salvat','CARIERĂ AUTENTICĂ','Fereastra de vară','jucatori in lot','eligibili','Necesită atenție','Joacă etapa','Alege sponsorul','Redresare financiară','Palmaresul tuturor','liga ta']
 failed=[]
 for t,v in routes:
  try:
   page.evaluate('''([t,v])=>{route173(t,v);render();}''',[t,v]);page.wait_for_timeout(20)
   texts=page.evaluate('''()=>{let a=[];for(const e of document.querySelectorAll('#view *,#top *,#playbar *,#gameMenuHome *,dialog[open] *')){if(!e.getClientRects().length&&!e.closest('details'))continue;for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;a.push({text:n.textContent.trim(),tag:e.tagName,cls:typeof e.className==='string'?e.className:'',id:e.id,marked:e.hasAttribute('data-mf-static')||e.hasAttribute('data-mf-text'),html:e.outerHTML.slice(0,320),parent:e.parentElement?.className||'',known:MFI18n.translate(n.textContent.trim(),'en')!==n.textContent.trim()})}}return a}''')
   if v=='home' and t in expect:
    visible=page.locator('#view').inner_text()+' '+page.locator('#top').inner_text()
    for wanted in expect[t]:assert wanted in visible,(t,wanted)
    for raw in forbidden:assert raw not in visible,(t,raw)
   (out/f'{t}-{v}.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2)); print(t,v,len(texts),flush=True)
  except Exception as e: failed.append((t,v,str(e)));print('ROUTE FAIL',t,v,str(e)[:300],flush=True)
 # Additional stateful probes; rendered through the same application functions, no production data.
 def capture(label,setup):
  try:
   page.evaluate(setup);page.wait_for_timeout(40)
   texts=page.evaluate("""()=>{let a=[];for(const e of document.querySelectorAll('#view *,#top *,#playbar *,#gameMenuHome *,dialog[open] *')){if(!e.getClientRects().length&&!e.closest('details'))continue;for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;a.push({text:n.textContent.trim(),tag:e.tagName,cls:typeof e.className==='string'?e.className:'',id:e.id,html:e.outerHTML.slice(0,320),parent:e.parentElement?.className||'',known:MFI18n.translate(n.textContent.trim(),'en')!==n.textContent.trim()})}}return a}""")
   (out/f'{label}.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2)); print(label,len(texts),flush=True)
  except Exception as e: failed.append((label,str(e)));print('STATE FAIL',label,str(e)[:300],flush=True)
 for section in ['plan','xi','possession','transition','defence','setpieces']:
  capture('tactics-'+section,"() => {route173('meci','tactica');tacticPage22="+json.dumps(section)+";render();}")
 capture('context-help',"() => {route173('club','finante');render();openHelp177('club','finante');}")
 capture('live-0',"() => {document.getElementById('help177dialog')?.remove();if(!startLive23())throw Error('Live start failed');route173('meci','raport');render();}")
 capture('live-15',"() => {advanceLive23(15,false,false);render();}")
 capture('live-substitutions',"() => {route173('meci','schimbari');render();}")
 capture('live-analysis',"() => {route173('meci','analiza');render();}")
 capture('live-halftime',"() => {advanceLive23(30,false,false);route173('meci','raport');render();}")
 capture('post-match',"() => {advanceLive23(45,false,false);if(state.live?.minute23===90)finishLive23();route173('meci','raport');render();}")
 capture('master-start',"() => {noSave=true;selectedChallenge='zero';newGame('FC Ambiția',false,'România','accesibil');state.club.deleg241.economyMF31='balanced';state.masterProfile21='master';if(!masterFullActive21())throw Error('Master not active');route173('meci','home');render();}")
 for t,v in [('club','staff'),('club','responsabilitati'),('club','finante'),('club','finante-detaliate'),('club','redresare'),('club','facilitati'),('lot','contracte'),('piata','oferte'),('liga','world')]:
  capture('master-'+t+'-'+v,"() => {route173("+json.dumps(t)+","+json.dumps(v)+");render();}")
 print('PAGE ERRORS',errors[:40],flush=True);b.close();assert not failed and not errors,(failed,errors)
