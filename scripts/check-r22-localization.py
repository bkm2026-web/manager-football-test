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
  page.evaluate('''() => {noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};selectedChallenge='normal';newGame('FC Ambiția',false,'România','accesibil',4);setDelegMode241('auto');delegation241().dynamic26=true;ensureRecovery27().auto=true;render();}''')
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
 def capture(label,setup):
  page.evaluate(setup);page.wait_for_timeout(40)
  for loc in ['en','ro']:
   page.locator('#mf-language').select_option(loc,force=True);page.wait_for_timeout(25)
   texts=page.evaluate('''()=>{let a=[];for(const e of document.querySelectorAll('#view *,#top *,#playbar *,dialog[open] *')){if(!e.getClientRects().length&&!e.closest('details')&&e.tagName!=='OPTION'&&!e.closest('.ux299group'))continue;for(const n of e.childNodes){if(n.nodeType!==3||!n.textContent.trim())continue;a.push({text:n.textContent.trim(),tag:e.tagName,cls:typeof e.className==='string'?e.className:'',id:e.id,html:e.outerHTML.slice(0,320),parent:e.parentElement?.className||'',known:MFI18n.translate(n.textContent.trim(),'en')!==n.textContent.trim()})}}return a}''')
   (out/f'{label}-{loc}.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2))
  print(label,flush=True)
  page.locator('#mf-language').select_option('en',force=True)
 for v in ['home','jucatori','vestiar','antrenament','contracte','academie','imprumuturi']:
  capture('lot-'+v, f"()=>{{route173('lot','{v}');render();}}")
 for v in ['1','2','3','4','cup','eu']:
  for t in (['stat','ist','coef'] if v=='eu' else ['ist','stat'] if v!='cup' else ['tab','ist']):
   capture('liga-'+v+'-'+t, f"()=>{{route173('liga','{v}');ligaView='{t}';render();}}")
 for t in ['CL','EL','ECL']:
  for v in ['stat','ist']:
   try:capture('eu-'+t+'-'+v, f"()=>{{route173('liga','eu');ligaView='{v}';euView='{t}';render();}}")
   except Exception as e: print(e)
 for v in ['staff','responsabilitati','facilitati','realizari','patrimoniu','redresare','finante-detaliate']:
  capture('club-'+v, f"()=>{{route173('club','{v}');render();}}")
 for t in ['forecast','credit','ledger']:
  capture('fin-'+t, f"()=>{{route173('club','finante-detaliate');financeView173='{t}';render();}}")
 for t in ['sport','lot','club','limits','log']:
  try:capture('staff-'+t, f"()=>{{route173('club','responsabilitati');staffTab241='{t}';render();}}")
  except Exception as e: print(e)
 capture('popup-match',"()=>{route173('meci','home');render();openDecisionHelpLW32('Înainte să joci',lw32Advice('match'),document.body);}")
 print('errors',errors,flush=True)
 assert not errors, errors
 expected = {
  'popup-match': [('Before you play','Înainte să joci'), ('Internal staff (level 1) · Automatic','Personal intern (nivel 1) · Automat'), ('Goalkeepers: 3/2 · Defenders: 7/6 · Midfielders: 7/6 · Forwards: 5/4','Portari: 3/2 · Fundași: 7/6 · Mijlocași: 7/6 · Atacanți: 5/4')],
  'lot-antrenament': [('Fitness','Fizic'),('Youth','Tineri'),('Squad development','Progresul lotului')],
  'lot-jucatori': [('All positions','Toate posturile'),('Goalkeepers','Portari'),('Form','Formă')],
  'liga-3-ist': [('History','Istoric')],
  'liga-cup-tab': [('Bracket','Tablou')],
  'eu-CL-stat': [('Highest prize earnings','Cei mai mulți bani câștigați')],
  'staff-limits': [('Mandate','Mandat'),('Maximum per transaction (€)','Maxim pe operațiune (€)')],
  'club-facilitati': [('All facilities','Toate facilitățile')],
  'fin-ledger': [('Transaction ledger','Registrul operațiunilor')],
  'fin-credit': [('Loans','Credite')],
 }
 for label,pairs in expected.items():
  for idx,loc in enumerate(['en','ro']):
   values=[entry['text'] for entry in json.loads((out/f'{label}-{loc}.json').read_text())]
   for pair in pairs: assert pair[idx] in values, (label,loc,pair[idx],values)
 print('R22 targeted bilingual DOM assertions passed',flush=True)
 b.close()
