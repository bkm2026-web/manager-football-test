"""Synthetic Chromium codec worker and save/restore test; no user data, real cloud or PWA update."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, sys, re
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=b.new_page(service_workers='block');errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.route('**/*',lambda route:route.abort());page.set_content(re.sub(r'<link\b[^>]*>','',re.sub(r'<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*>','',re.sub(r'<script\b[^>]*>.*?</script>','',(root/'index.html').read_text(),flags=re.S),flags=re.I))+'<script type="application/json" id="mf-engine" src="./js/engine.js"></script>')
 page.evaluate("""()=>{const m=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}})}""")
 for script in re.findall(r'<script[^>]+src="\./([^"?]+)\?[^"\n]*"',(root/'index.html').read_text()):
  if script in ('js/stability.js','js/cloud-save.js','js/drive-config.js'):continue
  page.add_script_tag(content=(root/script).read_text())
 assert not errors,errors
 data=page.evaluate("""async()=>{
  render=()=>{};noSave=true;uidCounter=1700000000000;let rng=2917;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
  newGame('FC R19 QA',false,'Canada','accesibil');validateSave(state);
  const NativeWorker=window.Worker;let constructed=0,received=0,terminated=0;
  window.Worker=class extends NativeWorker {constructor(...a){super(...a);constructed++;this.addEventListener('message',()=>received++)}terminate(){terminated++;super.terminate()}};
  const direct=await snapshotBody177(state,nationFor177(state));
  const started=performance.now(),worker=await snapshot177(state),elapsed=performance.now()-started;
  if(constructed!==1||received!==1||terminated!==1)throw Error('Real Worker path not confirmed: '+[constructed,received,terminated]);
  if(direct.compact!==worker.compact)throw Error('Worker codec mismatch');
  const raw=await rawCareer177(worker.packed);if(raw!==worker.compact)throw Error('Worker gzip mismatch');const restored=parseCareer177(raw);validateSave(restored);
  if(restored.club.budget!==state.club.budget||restored.season!==state.season||restored.squad.map(p=>p.id).join()!==state.squad.map(p=>p.id).join())throw Error('Progress mismatch');
  return {constructed,received,terminated,elapsedMs:Math.round(elapsed),rawBytes:worker.rawSize,compactBytes:worker.compactSize,gzipBytes:worker.packed.size,clubs:state.teams.length+state.foreign.length,exactCompact:true,roundTrip:true};
 }""")
 assert not errors,errors
 out.write_text(json.dumps({'status':'PASS','browser':b.version,'data':data,'errors':errors},indent=2));print(json.dumps(data),flush=True);b.close()
