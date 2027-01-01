"""Measure the Continue → 10 rounds path with actual Chromium and IndexedDB.
Use a synthetic synchronized Romanian career. All network traffic stays on loopback.
"""
import argparse, functools, http.server, json, os, subprocess, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('root',type=Path)
parser.add_argument('--runs',type=int,default=3)
parser.add_argument('--compact',action='store_true')
parser.add_argument('--after-rest',action='store_true',help='Start at the first fixture after the rest round to measure ten played matches')
args=parser.parse_args()
root=args.root.resolve()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
fixture=json.loads(subprocess.check_output(['node','-e',"""
const C=require('./js/r23-career.js'),Z=require('./js/r24-save-codec.js');
let s=C.createCurrent({country:'ROU',manager:'QA',name:'Perf QA',seed:42,color:'#15803d',inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1});
if(process.argv[2]==='after-rest'){
 let rested=false;
 for(let i=0;i<64;i++){
  const p=C.simulationStep(s);
  if(!p.action)throw Error('Missing fixture');
  if(rested&&p.count)break;
  if(p.action.type==='bye')rested=true;
  s=C.commandCurrent(s,p.action);
 }
 if(!rested)throw Error('No rest round');
}
let raw=C.pack(s);if(process.argv[1]==='compact')raw=Z.compress(raw);
let rounds=0,played=0;
for(let i=0;i<64&&rounds<10;i++){
 const p=C.simulationStep(s);
 if(!p.action)throw Error('Unexpected stop');
 if(['kickoff','cup-kickoff'].includes(p.action.type))played++;
 s=C.commandCurrent(s,p.action);rounds+=p.count;
}
if(rounds!==10||(process.argv[2]==='after-rest'&&played!==10))throw Error('Fixture drift');
const expected=require('node:crypto').createHash('sha256').update(C.pack(s)).digest('hex');
process.stdout.write(JSON.stringify({key:C.KEY,raw,expected,played}));
""",'compact' if args.compact else 'standard','after-rest' if args.after_rest else 'new'],cwd=root))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  for run in range(args.runs):
   ctx=b.new_context(viewport={'width':1366,'height':768},service_workers='block',reduced_motion='reduce')
   ctx.add_init_script('if(!localStorage.getItem("qa.seeded")){localStorage.setItem("qa.seeded","1");localStorage.setItem('+json.dumps(fixture['key'])+','+json.dumps(fixture['raw'])+');}')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
   p=ctx.new_page();p.set_default_timeout(120000)
   errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(origin+'/index.html',wait_until='domcontentloaded')
   p.wait_for_function("()=>window.MFWCareerStorageStatus?.mode()==='indexeddb' && window.mfCanPlay2915?.() && document.querySelectorAll('#r23-entry [data-r23-slot]').length===3")
   p.locator('#r23-entry [data-r23-slot="1"]').click()
   p.locator('.r24120-continue[data-mfw-flow-open]').click()
   p.locator('[data-mfw-flow-count-select]').select_option('10')
   p.evaluate("""()=>{document.addEventListener('click',()=>{window.perfStart=performance.now();const tick=()=>{if(document.querySelector('[data-mfw-flow-receipt]')&&!MFWCareerStorageStatus.pending())window.perfMs=performance.now()-perfStart;else requestAnimationFrame(tick)};requestAnimationFrame(tick)},{capture:true,once:true});}""")
   p.locator('[data-mfw-flow-count="many"]').click()
   p.wait_for_function("()=>!!window.perfMs")
   result=p.evaluate("""async key=>{
     const db=await new Promise((ok,fail)=>{const r=indexedDB.open(MFWCareerStorage.DB,1);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});
     const rec=await new Promise((ok,fail)=>{const r=db.transaction(MFWCareerStorage.STORE,'readonly').objectStore(MFWCareerStorage.STORE).get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error)});db.close();
     const text=MFR23Slots.portable(rec.raw),s=MFR23Career.unpack(text),prev=MFR23Slots.decode(rec.previous);
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
     return {ms:Math.round(perfMs),receipt:document.querySelector('[data-mfw-flow-receipt]').textContent,rev:s.rev,previous:prev.rev,sha256:hash,compact:MFR23Slots.isCompact(rec.raw)};
   }""",fixture['key'])
   result.update(matches=fixture['played'],browser=b.version,run=run+1)
   print(json.dumps(result),flush=True)
   assert result['sha256']==fixture['expected'] and result['compact']==args.compact
   assert not errors and result['receipt'].startswith('10/10') and result['previous']==result['rev']-1,errors
   ctx.close()
  b.close()
finally:server.shutdown()
