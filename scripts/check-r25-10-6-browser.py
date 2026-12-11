"""Local injected Chromium: interleaved render timings, codec equivalence and startup routing.
Uses synthetic storage and no physical Android/network/PWA installation."""
from pathlib import Path
import argparse, importlib.util, json, os, statistics
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser();parser.add_argument('baseline',type=Path);parser.add_argument('candidate',type=Path);parser.add_argument('report',type=Path);args=parser.parse_args();a=args.baseline.resolve();b=args.candidate.resolve();out=args.report.resolve();out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location('helpers',b/'scripts/check-r25-10-3-2-ui-browser.py');h=importlib.util.module_from_spec(spec);spec.loader.exec_module(h)
r={'status':'RUNNING','checks':[],'benchmarks':[],'errors':[],'limits':'Chromium injected local sources, synthetic storage, no network/physical Android. Measures sync event+layout, not FPS.'}
def persist():out.write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
def ok(name):r['checks'].append(name);print('PASS '+name,flush=True);persist()
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/lib/chromium/chromium'),args=['--no-sandbox']);r['browser']=browser.version
  raw=(b/'docs/r25-10-5-qa/fixtures/and-50-input.json').read_text();prepared=None
  def visit(p,tab):return p.evaluate('''tab=>{const e=document.querySelector('.r251032-career-rail [data-r23-tab="'+tab+'"]');const t=performance.now();e.click();const s=document.querySelector('[data-r2482-screen="'+tab+'"]');if(!s)throw Error('wrong screen');s.getBoundingClientRect();return {ms:performance.now()-t,text:s.innerText};}''',tab)
  for viewport,mobile in (([732,292],True),([1366,768],False)):
   pages=[];contexts=[]
   for root in (a,b):
    ctx=browser.new_context(viewport={'width':viewport[0],'height':viewport[1]},has_touch=mobile,is_mobile=mobile,device_scale_factor=2 if mobile else 1,service_workers='block');ctx.route('**/*',lambda route:route.abort());p=h.boot(ctx,root,r['errors'],{'mf.global.language.v1':'en','mf.interface.theme.v1':'compact','mf.interface.sidebar.v1':'collapsed'});pages.append(p);contexts.append(ctx)
   if prepared is None:prepared=pages[0].evaluate('raw=>MFR23Career.pack(MFR23Career.prepareAdvanced(MFR23Career.unpack(raw)))',raw)
   for p in pages:
    p.evaluate('''([key,raw])=>{localStorage.setItem(key,raw);window.dispatchEvent(new StorageEvent('storage',{key:null}));}''',[h.SLOT_KEYS[0],prepared]);p.locator('#r23-entry [data-r23-slot="1"]').click();p.locator('.r2482-screen').wait_for(state='visible')
   for tab in ('club','squad','market','match'):
    def run(p):visit(p,'home');return visit(p,tab)
    results=[run(p) for p in pages];assert results[0]['text']==results[1]['text'],(viewport,tab,'UI text differs');samples=[[],[]]
    for _ in range(2):
     for p in pages:run(p)
    for j in range(7):
     for k in ([0,1] if j%2==0 else [1,0]):samples[k].append(run(pages[k])['ms'])
    row={'viewport':viewport,'mobile':mobile,'tab':tab,'oldMedianMs':statistics.median(samples[0]),'newMedianMs':statistics.median(samples[1]),'samples':samples,'sameText':True};r['benchmarks'].append(row);print(json.dumps(row),flush=True);persist()
   for p in pages:
    assert p.evaluate('k=>localStorage.getItem(k)',h.SLOT_KEYS[0])==prepared;p.locator('.r251032-career-rail [data-r23-act="close"]').click();assert p.locator('#r23-panel *').count()==0
   ok(('Mobile touch' if mobile else 'Desktop')+' matched render benchmarks; identical text and save bytes, closed panel empty')
   if not mobile:
    q=[p.evaluate('''raw=>({compact:MFWLocalCodec.compress(raw),native:typeof Uint8Array.prototype.toBase64==='function'&&typeof Uint8Array.fromBase64==='function'})''',prepared) for p in pages];assert q[0]['compact']==q[1]['compact'];r['nativeBase64']=q[1]['native'];p=pages[1];assert p.evaluate('''([r,c])=>MFWLocalCodec.expand(c)===r''',[prepared,q[0]['compact']]);ok('Native/browser compact bytes match previous runtime')
    for p in pages:p.evaluate('''([raw,compact])=>{window.__perfRaw=raw;window.__perfCompact=compact;}''',[prepared,q[0]['compact']])
    for op in ('expand','compress'):
     samples=[[],[]]
     for j in range(7):
      for k in ([0,1] if j%2==0 else [1,0]):samples[k].append(pages[k].evaluate('''op=>{const t=performance.now();for(let i=0;i<3;i++){if(op==='expand')MFWLocalCodec.expand(__perfCompact);else MFWLocalCodec.compress(__perfRaw);}return (performance.now()-t)/3;}''',op))
     r.setdefault('codecBenchmarks',[]).append({'op':op,'oldMedianMs':statistics.median(samples[0]),'newMedianMs':statistics.median(samples[1]),'samples':samples});persist()
    for root,page in zip((a,b),pages):
     page.evaluate('''()=>{window.__legacyBoots=0;window.bootE12=async()=>{__legacyBoots++;};Object.defineProperty(navigator,'locks',{configurable:true,value:{request:async(n,o,f)=>f({name:n})}});}''');page.add_script_tag(content=(root/'js/stability.js').read_text());page.evaluate('()=>{void mfBoot2915();}');page.wait_for_function('()=>mfCanPlay2915()');
    counts=[p.evaluate('()=>__legacyBoots') for p in pages];assert counts==[1,0],counts;r['legacyBootCalls']=counts;ok('Current startup retains writer lock and skips unrelated legacy storage boot')
   for ctx in contexts:ctx.close()
  assert not r['errors'],r['errors'];r['status']='PASS';browser.close()
except Exception as e:
 r['status']='FAIL';r['failure']=str(e);raise
finally:persist()
