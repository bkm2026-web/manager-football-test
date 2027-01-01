"""R19.1 support interaction audit: actual controls in isolated Chromium.
No external navigation, real user data, GitHub issue creation, OS share or Drive.
The harness records native link/download requests and supplies clipboard/share API doubles.
Usage: python scripts/check-support-r191.py . /tmp/mf-r191.json
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, parse_qs, urljoin
import re, json, sys, os, mimetypes, base64
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
raw=(root/'index.html').read_text();scripts=re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',raw)
html=re.sub(r'<script\b[^>]*>.*?</script>','',raw,flags=re.S)
html=re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',html,flags=re.I)
def css_link(m):
 file=root/m[1];css=file.read_text()
 def resource(n):
  path=(file.parent/n[1]).resolve()
  if root not in path.parents or not path.is_file():return n[0]
  return 'url("data:'+(mimetypes.guess_type(path.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(path.read_bytes()).decode()+'")'
  css=re.sub(r"url\(\s*['\"]?([^)'\"]+)['\"]?\s*\)",resource,css)
 return '<style data-source="'+m[1]+'">'+css+'</style>'
content=re.sub(r'<link rel="stylesheet" href="\./([^"?]+)\?[^"\n]*">',css_link,html)
content=re.sub(r'<link\b[^>]*>','',content)
checks=[]; errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},service_workers='block',accept_downloads=True);page.on('pageerror',lambda e: errors.append(str(e)));page.route('**/*',lambda route:route.abort());page.set_content(content+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
 page.evaluate('''() => {for(const key of ['localStorage','sessionStorage']) {const m=new Map();Object.defineProperty(window,key,{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear(),key:i=>[...m.keys()][i],get length(){return m.size;}}});}localStorage.setItem('mf.global.language.v1','en');localStorage.setItem('mf.interface.theme.v1','modern');window.__qa={online:true,share:'file',clipboard:'ok',copy:null,shares:[],downloads:[],links:[],blobs:new Map()};Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>__qa.online});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{if(__qa.clipboard!=='ok')throw Error('blocked');__qa.copy=t}}});Object.defineProperty(navigator,'canShare',{configurable:true,value:x=>['file','cancel'].includes(__qa.share)||(__qa.share==='text'&&typeof x.text==='string')});Object.defineProperty(navigator,'share',{configurable:true,writable:true,value:async x=>{if(__qa.share==='cancel')throw new DOMException('cancel','AbortError');__qa.shares.push(x.files?{kind:'file',name:x.files[0].name,text:await x.files[0].text()}:{kind:'text',text:x.text})}});const real=URL.createObjectURL.bind(URL);URL.createObjectURL=x=>{const u=real(x);__qa.blobs.set(u,x);return u};document.execCommand=()=>false;}''')
 for script in scripts:
  if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
  page.add_script_tag(content=(root/script).read_text())
 page.evaluate(r'''() => {noSave=true;render();document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a)return;if(a.download&&__qa.blobs.has(a.href)){if(!__qa.allowDownload)e.preventDefault();const record={name:a.download,text:null};__qa.downloads.push(record);__qa.blobs.get(a.href).text().then(t=>record.text=t);return;}if(a.matches('[data-report-mode="github"],[data-report-fallback]')||/^(\.\/)?(privacy|terms)\.html/.test(a.getAttribute('href'))){__qa.links.push({href:a.getAttribute('href'),target:a.target,allowed:!e.defaultPrevented,rel:a.rel});e.preventDefault();}})}''')
 page.evaluate('document.fonts.ready')
 def record(name):
  checks.append(name);print('PASS',name,flush=True)
 def click(sel):
  page.locator(sel).click(timeout=12000);page.wait_for_timeout(70)
 def text(sel):return page.locator(sel).inner_text().strip()
 def preview():return json.loads(page.locator('#report221preview').input_value())
 def status(expected):
  page.wait_for_function('(s)=>document.querySelector("#report221status").textContent.includes(s)',arg=expected,timeout=5000)
 def setlang(lang):
  page.locator('#mf-language').select_option(lang,force=True);page.wait_for_timeout(40)
 def legal(expected,scope):
  for file in ('privacy','terms'):
   selector=f'{scope} a[href^="./{file}.html"]';click(selector)
   nav=page.evaluate('()=>__qa.links.at(-1)');assert nav['allowed'],nav
   assert urljoin('https://example.test/game/index.html',nav['href'])=='https://example.test/game/'+file+'.html'+expected,nav
 setlang('en');legal('#en','.r18-services');record('Start screen legal links resolve within the deployment directory and open English section')
 setlang('ro');legal('','.r18-services');record('Romanian start legal links retain the local destination')
 setlang('en');click('[data-launch-action=start-support]');assert text('.launch-metrics > div:nth-child(2) b')=='Choose a career'
 legal('#en','.launch-panel');click('.launch-panel details summary');assert page.locator('.launch-panel details').get_attribute('open') is not None
 record('Help and backup reaches About / Help and diagnostics, legal links and disclosure work')
 page.evaluate("()=>{reportEvents221=[{kind:'click',action:'qa'},{kind:'error',message:'synthetic'}];localStorage.setItem('mf-errors',JSON.stringify([{text:'synthetic',time:'2026-01-01'}]));localStorage.setItem('qa-career-sentinel','unchanged')}")
 click('.launch-panel [data-report-open]');assert page.locator('#report221dialog').is_visible();assert '2 recent events · 1 error' in text('#report221count')
 assert preview()['description']=='' and len(preview()['recentEvents'])==2
 click('[data-report-mode=github]');assert page.locator('#report221desc').get_attribute('aria-invalid')=='true';assert 'Describe what happened' in text('#report221error');assert not page.evaluate('()=>__qa.links.at(-1).allowed')
 record('Blank public report blocked with English inline explanation and no navigation')
 click('[data-report-mode=download]');page.wait_for_function('()=>__qa.downloads.at(-1)?.text!==null',timeout=5000);d=page.evaluate('()=>__qa.downloads.at(-1)');assert d['name'].endswith('.json') and json.loads(d['text'])==preview();status('Download requested')
 record('Download click creates named JSON file with exact preview even without description')
 page.evaluate('()=>__qa.allowDownload=true')
 with page.expect_download(timeout=8000) as pending_download:click('[data-report-mode=download]')
 download=pending_download.value;assert download.failure() is None and download.suggested_filename.endswith('.json') and json.loads(download.path().read_text())==preview();page.evaluate('()=>__qa.allowDownload=false');record('Native Chromium download completes and downloaded file matches JSON preview')
 click('[data-report-mode=copy]');status('Report copied');assert json.loads(page.evaluate('()=>__qa.copy'))==preview();record('Clipboard path receives exact preview with empty description')
 click('[data-report-mode=share]');status('Report handed');d=page.evaluate('()=>__qa.shares.at(-1)');assert d['kind']=='file' and json.loads(d['text'])==preview();record('Share invokes file payload with exact JSON')
 page.evaluate("()=>__qa.share='text'");click('[data-report-mode=share]');status('Report handed');d=page.evaluate('()=>__qa.shares.at(-1)');assert d['kind']=='text' and json.loads(d['text'])==preview();record('Share text fallback when file sharing is unsupported')
 page.evaluate("()=>__qa.share='cancel'");click('[data-report-mode=share]');status('Sharing cancelled');assert page.locator('#report221dialog').is_visible();record('Native share cancellation leaves the report available')
 page.evaluate("()=>__qa.share='unsupported'");click('[data-report-mode=share]');status('The browser cannot share this report');record('Unsupported share payload reports the limitation and offers Download or Copy')
 page.evaluate("()=>__qa.clipboard='blocked'");click('[data-report-mode=copy]');status('Automatic copying is unavailable');assert page.evaluate('()=>{const p=document.querySelector("#report221preview");return document.querySelector("#report221details").open&&p.selectionStart===0&&p.selectionEnd===p.value.length}')
 record('Clipboard refusal opens preview and selects the full text for manual copy')
 page.locator('#report221include').uncheck();assert all(k not in preview() for k in ('recentEvents','context','environment','previousErrors'));page.locator('#report221include').check()
 page.locator('#report221desc').fill('Synthetic issue\n@qa');page.locator('#report221expected').fill('Expected QA only');page.locator('#report221kind').select_option('suggestion');click('[data-report-mode=github]')
 nav=page.evaluate('()=>__qa.links.at(-1)');u=urlparse(nav['href']);params=parse_qs(u.query);assert nav['allowed'] and nav['target']=='_blank' and 'noopener' in nav['rel'];assert u.netloc=='github.com' and u.path=='/bkm2026-web/manager-football/issues/new';body=params['body'][0];assert ':suggestion:' in body and '\n    @qa' in body and 'Expected QA only' in body;assert not any(k in body for k in ('recentEvents','previousErrors','userAgent','"context"','synthetic\n'));assert 'What happened' in body
 click('[data-report-fallback]');same=page.evaluate('()=>__qa.links.at(-1)');assert same['allowed'] and same['target']=='' and same['href']==nav['href']
 record('Public issue link and same-window fallback use correct prefilled URL, no technical JSON, no automatic publication')
 page.evaluate('()=>__qa.online=false');click('[data-report-mode=github]');status('GitHub requires internet access');assert not page.evaluate('()=>__qa.links.at(-1).allowed');assert page.locator('[data-report-fallback]').is_hidden();click('[data-report-mode=download]');status('Download requested');record('Offline public action explains limitation; diagnostic export remains available')
 page.evaluate('()=>__qa.online=true');page.locator('#report221desc').fill('ă'*3000);click('[data-report-mode=github]');status('The text is too long');assert not page.evaluate('()=>__qa.links.at(-1).allowed');record('Oversized public URL is rejected with a localized alternative')
 page.locator('#report221desc').fill('QA only');page.locator('#report221details').evaluate('e=>e.open=true');page.once('dialog',lambda d:d.dismiss());click('[data-report-clear]');assert len(preview()['recentEvents'])==2;page.once('dialog',lambda d:d.accept());click('[data-report-clear]');status('Diagnostic history cleared');assert preview()['recentEvents']==[] and preview()['previousErrors']==[] and '0 recent events' in text('#report221count');assert page.evaluate("()=>localStorage.getItem('qa-career-sentinel')==='unchanged'&&JSON.parse(localStorage.getItem(REPORT_KEY221)).length===0&&!localStorage.getItem('mf-errors')")
 record('Confirmed diagnostic clear updates preview and preserves unrelated local data')
 click('[data-report-close]');assert page.locator('#report221dialog').is_hidden();assert page.evaluate('()=>document.activeElement.matches("[data-report-open]")');record('Close returns focus to original control')
 # Responsive dialog & reversible translation at four widths; no actual native sharing.
 for lang in ('ro','en'):
  setlang(lang);click('.launch-panel [data-report-open]');page.locator('#report221details').evaluate('e=>e.open=true')
  assert ('evenimente recente' if lang=='ro' else 'recent events') in text('#report221count')
  for w,h in ((320,640),(390,844),(1024,768),(1440,900)):
   page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(30)
   assert page.evaluate('''()=>{const d=document.querySelector('#report221dialog'),r=d.getBoundingClientRect();return [...d.querySelectorAll('button,a[href],textarea,select')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().width>0).every(e=>{const x=e.getBoundingClientRect();return x.left>=r.left-2&&x.right<=r.right+2})&&r.width<=innerWidth+2&&d.scrollWidth<=d.clientWidth+2}'''),(lang,w)
  click('[data-report-close]')
 record('RO/EN report and eight responsive combinations at 320/390/1024/1440 px')
 page.evaluate('''()=>{noSave=true;uidCounter=1700000000000;let seed=2917;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};selectedChallenge='zero';newGame('FC R191 QA',false,'Canada','accesibil');validateSave(state);cacheSlots.set(1,JSON.stringify(packState177(state,nationFor177(state))));window.__backupQA={slot:cacheSlots.get(1),budget:state.club.budget,season:state.season,step:state.stepN};route173('joc','despre');render()}''')
 click('.launch-panel [data-report-open]');assert page.locator('[data-launch-backup]').is_visible();click('[data-launch-backup]');assert page.locator('#mfTransfer2912').is_visible() and page.locator('#report221dialog').is_hidden();assert page.locator('#mfTransferSlot2912').input_value()=='1';click('#mfTransferClose2912');assert page.evaluate('()=>{const f=window.__backupQA;return state.club.budget===f.budget&&state.season===f.season&&state.stepN===f.step&&cacheSlots.get(1)===f.slot}');record('Separate backup opens the actual career export dialog with correct slot; no progress changed')
 click('.gameMenuHeading a');assert page.evaluate("()=>tab==='joc'&&current173('joc')==='home'");record('Game menu return reaches the game menu rather than another section')
 assert not errors,errors
 # Static legal documents are actual local assets. The environment blocks HTTP navigation;
 # use their shipped HTML to verify headings, language anchors, and relative return paths.
 legal_page=b.new_page(service_workers='block');legal_page.on('pageerror',lambda e: errors.append(str(e)));legal_page.route('**/*',lambda route:route.abort())
 for file in ('privacy.html','terms.html'):
  legal_page.set_content((root/file).read_text());assert legal_page.locator('section#en[lang=en]').count()==1 and legal_page.locator('section#ro[lang=ro]').count()==1
  assert legal_page.locator('a',has_text='Joc / Game').get_attribute('href')=='./index.html'
 assert not errors,errors
 record('Both shipped legal documents contain RO/EN sections and a relative game return link')
 out.write_text(json.dumps({'status':'PASS','checks':checks,'errors':errors,'browser':b.version,'network':'blocked; external navigation captured, clipboard/share mocked, native Chromium download completed'},ensure_ascii=False,indent=2));print('SUMMARY',len(checks),'checks',len(errors),'errors',flush=True);b.close()
