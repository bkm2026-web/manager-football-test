"""FR02D: two independent Chromium profiles with native IndexedDB.
Shared mocked Google account/Drive, actual localhost app and UI actions.
Not real OAuth or physical Android certification.
"""
import functools
import hashlib
import http.server
import json
import os
import subprocess
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Independent browser profiles, native IndexedDB, simulated Google SDK and Drive.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
sdk="""window.google={accounts:{oauth2:{initTokenClient(o){return {requestAccessToken(){o.callback({access_token:'qa-device-only',scope:o.scope,expires_in:3600});}};}}}};"""
init="""(() => {
 if(!localStorage.getItem('qa.fr02d.seeded')){
  for(const [k,v] of Object.entries(INITIAL))localStorage.setItem(k,v);
  localStorage.setItem('qa.fr02d.seeded','1');
 }
 const real=window.fetch.bind(window);
 window.fetch=async(url,options={})=>{
  const u=String(url);
  if(!u.startsWith('https://www.googleapis.com/drive/v3/')&&!u.startsWith('https://www.googleapis.com/upload/drive/v3/'))return real(url,options);
  const x=await window.qaDrive({url:u,method:options.method,authorization:options.headers?.Authorization,body:options.body||''});
  return new Response(x.body,{status:x.status,headers:{'Content-Type':x.type}});
 };
 window.qaRecords=async()=>{
  const keys=MFR23Slots.ids.map(i=>MFR23Slots.key(i));
  const db=await new Promise((ok,err)=>{const r=indexedDB.open(MFWCareerStorage.DB,1);r.onsuccess=()=>ok(r.result);r.onerror=()=>err(r.error);});
  let records;
  try{
   records=await new Promise((ok,err)=>{
    const tx=db.transaction(MFWCareerStorage.STORE,'readonly'),os=tx.objectStore(MFWCareerStorage.STORE),values=[];
    keys.forEach((key,i)=>{const r=os.get(key);r.onsuccess=()=>values[i]=r.result;});
    tx.oncomplete=()=>ok(values);tx.onerror=()=>err(tx.error);tx.onabort=()=>err(tx.error);
   });
  }finally{db.close();}
  const hash=async raw=>raw===null?null:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(MFR23Slots.portable(raw)))),x=>x.toString(16).padStart(2,'0')).join('');
  return Promise.all(records.map(async r=>({raw:await hash(r.raw),previous:await hash(r.previous)})));
 };
})();"""
cloud={};calls=[];flags={'corrupt':None,'deny':False,'badMetadata':False};counter=0
def response(value,status=200,media=False):
 return {'status':status,'body':value if media else json.dumps(value,ensure_ascii=False),'type':'text/plain;charset=utf-8' if media else 'application/json;charset=utf-8'}
def drive(source,req):
 global counter
 u=req['url'];method=req['method'];calls.append({'method':method,'path':u.split('?')[0]})
 assert req['authorization']=='Bearer qa-device-only'
 if method=='POST':
  assert '/upload/drive/v3/files?' in u
  if flags['deny']:return response({},403)
  parts=req['body'].split('\r\n\r\n');assert len(parts)==3
  meta=json.loads(parts[1].split('\r\n--')[0]);payload=parts[2].rsplit('\r\n--',1)[0]
  assert meta['parents']==['appDataFolder'] and meta['appProperties']['mf']=='mfw-current-snapshot-v1'
  assert hashlib.sha256(payload.encode()).hexdigest()==meta['appProperties']['digest']
  counter+=1;key='qa_'+str(counter);row={**meta,'id':key,'size':str(len(payload.encode())),'createdTime':f'2026-12-13T10:00:{counter:02d}Z'}
  cloud[key]={'row':row,'payload':payload};return response(row)
 assert method=='GET'
 if '/about?' in u:return response({'user':{'permissionId':'qa-account','emailAddress':'qa@example.invalid'}})
 if 'alt=media' in u:
  key=u.split('/')[-1].split('?')[0];payload=cloud[key]['payload']
  return response(payload+('x' if flags['corrupt']==key else ''),media=True)
 if 'spaces=appDataFolder' in u:
  rows=[x['row'] for x in cloud.values()] if 'appProperties' in u else []
  if 'appProperties' in u and flags['badMetadata'] and rows:
   rows.append({**rows[0],'id':'qa_invalid','size':'0'})
  return response({'files':rows,'incompleteSearch':False})
 raise AssertionError('unexpected Drive path')
def fixture():
 code="""const C=require('./js/r23-career.js'),S=require('./js/r23-slots.js');
 const make=(seed,name)=>C.createCurrent({country:'AND',manager:'QA',name,seed,color:'#15803d'});
 const initial=make(42,'Cloud QA'),advanced=C.commandCurrent(initial,{type:'management-delegate',task:'training',enabled:!C.management(initial).autoTraining});
 process.stdout.write(JSON.stringify({keys:S.ids.map(S.key),original:C.pack(initial),advanced:C.pack(advanced),other:C.pack(make(43,'Other QA'))}));"""
 return json.loads(subprocess.check_output(['node','-e',code],cwd=root))
def h(s):return hashlib.sha256(s.encode()).hexdigest()
def ready(p):
 p.locator('#r23-entry .r24112-entry-help').wait_for(state='visible')
 p.wait_for_function("()=>MFWCareerStorageStatus.mode()==='indexeddb' && document.querySelectorAll('#r23-entry [data-r23-slot]').length===3 && !document.querySelector('#r23-entry').inert")
def boot(browser,origin,initial,mobile):
 ctx=browser.new_context(viewport={'width':812 if mobile else 1366,'height':369 if mobile else 768},has_touch=mobile,is_mobile=mobile,service_workers='block',reduced_motion='reduce')
 ctx.expose_binding('qaDrive',drive);ctx.add_init_script(init.replace('INITIAL',json.dumps(initial,ensure_ascii=False)))
 def route(r):
  u=r.request.url
  if u.startswith(origin+'/'):r.continue_()
  elif u=='https://accounts.google.com/gsi/client':r.fulfill(status=200,content_type='application/javascript',body=sdk)
  else:r.abort()
 ctx.route('**/*',route)
 p=ctx.new_page();p.set_default_timeout(16000);p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('dialog',lambda d:d.accept())
 p.goto(origin+'/index.html',wait_until='domcontentloaded');ready(p)
 return ctx,p
def open_cloud(p,mobile=False):
 click=lambda loc:loc.tap() if mobile else loc.click()
 click(p.locator('#r23-entry [data-fr02-google-entry]'))
 d=p.locator('dialog[data-fr02-google][open]');d.wait_for()
 click(d.locator('[data-fr02-google-action="connect"]'));d.locator('[data-state="connected"]').wait_for()
 return d
def action(d,key,state):
 d.locator('[data-fr02-google-action="'+key+'"]').click()
 d.locator('[data-state="'+state+'"]').wait_for()
def select(d,kind,value):
 if kind=='local':
  grid=d.locator('[data-fr02-local-slot]')
  assert grid.locator('[data-fr02-slot-choice]').count()==3
  choice=grid.locator('[data-fr02-slot-choice="'+str(value)+'"]')
  choice.click()
  assert choice.get_attribute('aria-pressed')=='true'
 else:
  selector='[data-fr02-remote-copy]'
  d.locator(selector).select_option(str(value));assert d.locator(selector).input_value()==str(value)
def records(p):return p.evaluate('()=>qaRecords()')
try:
 f=fixture();key=f['keys'];original=h(f['original']);advanced=h(f['advanced']);other=h(f['other'])
 assert original!=advanced
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start();origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  ca,a=boot(browser,origin,{key[0]:f['original'],key[1]:f['advanced'],'mf.global.language.v1':'en'},False)
  cb,b=boot(browser,origin,{key[1]:f['other'],'mf.global.language.v1':'ro'},True)
  try:
   ra=records(a);rb=records(b);assert [x['raw'] for x in ra]==[original,advanced,None];assert [x['raw'] for x in rb]==[None,other,None]
   da=open_cloud(a);db=open_cloud(b,True)
   select(da,'local',1);action(da,'upload','uploaded');assert len(cloud)==1 and records(a)==ra
   flags['badMetadata']=True
   select(db,'local',1);action(db,'list','listed')
   assert db.locator('[data-fr04c-skipped="1"]').count()==1
   assert db.locator('[data-fr02-remote-copy] option[value="qa_invalid"]').count()==0
   select(db,'remote','qa_1');flags['badMetadata']=False
   flags['corrupt']='qa_1';action(db,'restore','error');assert records(b)==rb
   flags['corrupt']=None;action(db,'restore','restored');assert [x['raw'] for x in records(b)]==[original,other,None]
   action(db,'compare','compared');assert db.locator('[data-fr02-comparison="identical"]').count()==1
   assert db.locator('[data-fr02-google-action="reconcile"]').count()==0
   ok('Two native IndexedDB profiles: verified upload, corrupt download blocked, exact empty-slot restore, identical comparison')
   select(da,'local',2);action(da,'upload','uploaded');assert len(cloud)==2 and records(a)==ra
   action(db,'list','listed');assert db.locator('[data-fr04c-skipped]').count()==0
   select(db,'remote','qa_2');action(db,'compare','compared')
   assert db.locator('[data-fr02-comparison="different"]').count()==1
   flags['deny']=True;action(db,'reconcile','error');assert [x['raw'] for x in records(b)]==[original,other,None]
   flags['deny']=False;action(db,'compare','compared');action(db,'reconcile','reconciled')
   expected=[{'raw':advanced,'previous':original},{'raw':other,'previous':None},{'raw':None,'previous':None}]
   assert records(b)==expected and len(cloud)==3
   b.screenshot(path=str(out.parent/'mobile-reconciled.png'))
   db.locator('[data-fr02-google-back]').click();db.wait_for(state='hidden')
   b.reload(wait_until='domcontentloaded');ready(b);assert records(b)==expected
   assert records(a)==ra and all(x['method'] in ('GET','POST') for x in calls)
   ok('Divergent progress: denied backup blocks overwrite; verified outgoing copy and previous local bytes retained after reload; unrelated slots unchanged')
  finally:ca.close();cb.close();browser.close()
 assert not report['errors'],report['errors']
 report['status']='PASS';report['driveCalls']=calls
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:
 save()
 if 'server' in globals():server.shutdown()
