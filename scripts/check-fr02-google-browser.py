"""FR02A: actual localhost MFW entry and trusted UI clicks; mock Google SDK/API.
No real account, credentials, Google Cloud project, or public HTTPS certification.
"""
import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve();out=Path(sys.argv[2]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
report={'status':'RUNNING','checks':[],'errors':[],'limits':'Google SDK and API mocked. Real account authorization on the deployed HTTPS origin is a separate manual gate.'}
def save():out.write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
def ok(label):report['checks'].append(label);print('PASS '+label,flush=True);save()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
sdk="window.google={accounts:{oauth2:{initTokenClient(o){\n const qa=window.__mfwGoogleQA;\n qa.scope=o.scope;qa.configured=/^[0-9]+-/.test(o.client_id);qa.include=o.include_granted_scopes;\n return {requestAccessToken(p){\n  qa.popup++;qa.prompt=p.prompt;qa.hint=p.login_hint||'';\n  if(qa.mode==='deny')o.callback({error:'access_denied'});\n  else if(qa.mode==='popup')o.error_callback({type:'popup_failed_to_open'});\n  else o.callback({access_token:'qa-test-only',scope:qa.mode==='scope'?'other':o.scope,expires_in:3600});\n }};\n}}}};"
init="(() => {\n localStorage.setItem('mf.global.language.v1',LANG);\n const qa=window.__mfwGoogleQA={mode:'ok',popup:0,calls:[],code:200};\n const real=window.fetch.bind(window);\n window.fetch=(url,options={})=>{\n  const s=String(url);\n  if(!s.startsWith('https://www.googleapis.com/drive/v3/'))return real(url,options);\n  qa.calls.push({kind:s.includes('/about?')?'about':'files',method:options.method,scope:s.includes('spaces=appDataFolder'),authorized:options.headers?.Authorization==='Bearer qa-test-only'});\n  const data=s.includes('/about?')?{user:{permissionId:'qa-id',emailAddress:'qa@example.invalid',displayName:'QA account'}}:{files:[],incompleteSearch:false};\n  return Promise.resolve(new Response(JSON.stringify(data),{status:qa.code,headers:{'Content-Type':'application/json'}}));\n };\n})();"
try:
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 origin=f'http://127.0.0.1:{server.server_port}'
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-background-networking'])
  for lang,w,h,mobile in [('ro',812,369,True),('en',1366,768,False)]:
   ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,service_workers='block',reduced_motion='reduce')
   try:
    ctx.add_init_script(init.replace('LANG',json.dumps(lang)))
    sdk_calls=[]
    def route(r):
     u=r.request.url
     if u.startswith(origin+'/'):r.continue_()
     elif u=='https://accounts.google.com/gsi/client':
      sdk_calls.append(u);r.fulfill(status=200,content_type='application/javascript',body=sdk)
     else:r.abort()
    ctx.route('**/*',route)
    p=ctx.new_page();p.set_default_timeout(12000)
    p.on('pageerror',lambda e:report['errors'].append(str(e)))
    p.goto(origin+'/index.html',wait_until='domcontentloaded')
    entry=p.locator('#r23-entry [data-fr02-google-entry]');entry.wait_for(state='visible')
    assert entry.inner_text()==('Conectare Google' if lang=='ro' else 'Connect Google')
    assert entry.bounding_box()['height']>=43.9
    assert p.locator('#r23-entry [data-fr02-google-launch]').count()==1
    assert p.locator('#r23-entry .r249-careers dialog [data-fr02-google-launch]').count()==0
    p.wait_for_function("()=>MFWCareerStorageStatus.mode()!=='blocked' && document.querySelectorAll('#r23-entry [data-r23-slot]').length===3")
    assert p.evaluate("()=>isSecureContext")
    assert p.evaluate("()=>__mfwGoogleQA.calls.length")==0 and not sdk_calls
    before=p.evaluate("()=>MFR23Slots.ids.map(i=>localStorage.getItem(MFR23Slots.key(i)))")
    click=lambda loc:loc.tap() if mobile else loc.click()
    click(entry)
    d=p.locator('dialog[data-fr02-google][open]');d.wait_for()
    assert p.locator('#r23-entry dialog[open]').count()==1
    status=d.locator('[data-fr02-google-status]')
    d.locator('[data-fr02-google-action="connect"]').wait_for()
    assert len(sdk_calls)==1
    click(d.locator('[data-fr02-google-action="connect"]'))
    d.locator('[data-state="connected"]').wait_for()
    assert d.locator('[data-fr02-google-identity]').inner_text()=='qa@example.invalid'
    assert entry.get_attribute('data-google-state')=='connected'
    assert p.evaluate("()=>MFWCurrentGoogle.rememberedAccount()")=='qa@example.invalid'
    assert d.locator('[data-fr02-local-slot] [data-fr02-slot-choice]').count()==3
    # Drive UAT: verify the actual connected dialog at compact landscape sizes.
    if mobile:
     for width,height in [(812,369),(732,292)]:
      p.set_viewport_size({'width':width,'height':height})
      geom=d.evaluate("""e=>{const b=e.querySelector('.r24112-dialog-content'),t=e.querySelector('[data-fr02-transfer]'),g=e.querySelector('.mfw-google-slot-grid'),h=e.querySelector('.r24112-dialog-head');const r=x=>x.getBoundingClientRect();return {width:r(b).width,transferWidth:r(t).width,gridWidth:r(g).width,bodyHeight:b.clientHeight,overflow:getComputedStyle(b).overflowY,touch:getComputedStyle(b).touchAction,headerTop:r(h).top}}""")
      assert geom['bodyHeight']>0 and geom['overflow']=='auto' and geom['touch']=='pan-y',geom
      assert geom['transferWidth']>=geom['width']*.9 and geom['gridWidth']>=geom['transferWidth']*.95,geom
      for key in ['upload','list']:
       target=d.locator('[data-fr02-google-action="'+key+'"]')
       target.scroll_into_view_if_needed()
       hit=target.evaluate("""e=>{const r=e.getBoundingClientRect(),b=e.closest('.r24112-dialog-content').getBoundingClientRect(),h=e.closest('dialog').querySelector('.r24112-dialog-head').getBoundingClientRect();return {height:r.height,fullyVisible:r.top>=b.top-1&&r.bottom<=b.bottom+1&&r.top>=h.bottom-1&&r.bottom<=innerHeight+1,headerTop:h.top}}""")
       assert hit['height']>=43.9 and hit['fullyVisible'] and abs(hit['headerTop']-geom['headerTop'])<1,hit
      d.locator('.r24112-dialog-content').evaluate('e=>e.scrollTop=0')
      p.screenshot(path=str(out.parent/f'{lang}-drive-{width}x{height}.png'))
     p.set_viewport_size({'width':w,'height':h})
    q=p.evaluate("()=>__mfwGoogleQA")
    assert q['configured'] and q['scope']=='https://www.googleapis.com/auth/drive.appdata' and q['include'] is False and q['prompt']=='select_account'
    assert [c['kind'] for c in q['calls']]==['about','files'] and all(c['method']=='GET' and c['authorized'] for c in q['calls']) and q['calls'][1]['scope']
    p.screenshot(path=str(out.parent/f'{lang}-connected.png'))
    click(d.locator('[data-fr02-google-back]'));d.wait_for(state='hidden')
    assert entry.is_visible() and entry.evaluate('e=>document.activeElement===e')
    p.screenshot(path=str(out.parent/f'{lang}-entry-google.png'))
    click(entry);d.wait_for()
    d.locator('[data-state="connected"]').wait_for()
    assert p.evaluate("()=>__mfwGoogleQA.calls.length")==2
    click(d.locator('[data-fr02-google-action="verify"]'));d.locator('[data-state="connected"]').wait_for()
    assert p.evaluate("()=>__mfwGoogleQA.calls.length")==3
    click(d.locator('[data-fr02-google-action="disconnect"]'));d.locator('[data-state="disconnected"]').wait_for()
    assert d.locator('[data-fr02-google-identity]').is_hidden()
    assert p.evaluate("()=>MFWCurrentGoogle.rememberedAccount()")==''
    assert entry.get_attribute('data-google-state')=='disconnected'
    for mode in ['deny','scope','popup']:
     p.evaluate("m=>__mfwGoogleQA.mode=m",mode);click(d.locator('[data-fr02-google-action="connect"]'));d.locator('[data-state="error"]').wait_for()
     assert d.locator('[data-fr02-google-identity]').is_hidden()
     assert p.evaluate("()=>__mfwGoogleQA.calls.length")==3
    p.evaluate("()=>{__mfwGoogleQA.mode='ok';__mfwGoogleQA.code=403;}")
    click(d.locator('[data-fr02-google-action="connect"]'));d.locator('[data-state="error"]').wait_for()
    assert d.locator('[data-fr02-google-identity]').is_hidden()
    p.evaluate("()=>{__mfwGoogleQA.code=200;}")
    click(d.locator('[data-fr02-google-action="connect"]'));d.locator('[data-state="connected"]').wait_for()
    p.evaluate("()=>{__mfwGoogleQA.code=401;}")
    click(d.locator('[data-fr02-google-action="verify"]'));d.locator('[data-state="error"]').wait_for()
    assert d.locator('[data-fr02-google-identity]').is_hidden()
    assert p.evaluate("()=>MFR23Slots.ids.map(i=>localStorage.getItem(MFR23Slots.key(i)))")==before
    assert not p.evaluate("()=>[localStorage,sessionStorage].some(s=>Array.from({length:s.length},(_,i)=>s.getItem(s.key(i))).some(v=>v?.includes('qa-test-only')))")
    click(d.locator('[data-fr02-google-back]'));d.wait_for(state='hidden')
    assert entry.is_visible() and entry.evaluate('e=>document.activeElement===e')
    assert p.locator('#r23-entry dialog[open]').count()==0
    assert p.locator('#r23-entry [data-r23-slot]').count()==3
    # Full reload loses the bearer token, not the optional remembered account.
    p.reload(wait_until='domcontentloaded')
    entry.wait_for(state='visible')
    assert entry.get_attribute('data-google-state')=='remembered'
    assert p.evaluate("()=>__mfwGoogleQA.calls.length")==0
    click(entry);d.wait_for()
    d.locator('[data-state="remembered"]').wait_for()
    assert d.locator('[data-fr02-google-identity]').is_hidden()
    click(d.locator('[data-fr02-google-action="connect"]'))
    d.locator('[data-state="connected"]').wait_for()
    q=p.evaluate("()=>__mfwGoogleQA")
    assert q['prompt']=='' and q['hint']=='qa@example.invalid'
    assert [c['kind'] for c in q['calls']]==['about','files']
    click(d.locator('[data-fr02-google-action="disconnect"]'))
    d.locator('[data-state="disconnected"]').wait_for()
    assert p.evaluate("()=>MFWCurrentGoogle.rememberedAccount()")==''
    assert p.evaluate("()=>MFR23Slots.ids.map(i=>localStorage.getItem(MFR23Slots.key(i)))")==before
    assert not p.evaluate("()=>[localStorage,sessionStorage].some(s=>Array.from({length:s.length},(_,i)=>s.getItem(s.key(i))).some(v=>v?.includes('qa-test-only')))")
    ok(lang+' '+('mobile landscape' if mobile else 'desktop')+': direct entry connect, identity, reopened session, Drive scope, verify, disconnect, denial, blocked popup, revoked token, reload and remembered reconnection, three visible slots; local markers unchanged')
   finally:ctx.close()
  browser.close()
 assert not report['errors'],report['errors']
 report['status']='PASS'
except Exception as e:
 report['status']='FAIL';report['failure']=str(e);raise
finally:
 save()
 if 'server' in globals():server.shutdown()
