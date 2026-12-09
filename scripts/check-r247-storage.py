"""Actual Chromium localStorage at an isolated synthetic origin; no live app/PWA/network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,os
raw=Path(sys.argv[1]).read_text();out=Path(sys.argv[2]);result={'scope':'Actual Chromium localStorage for synthetic origin, 25-season synthetic career copied into three isolated keys; no production origin, physical phone or PWA test','rawBytes':len(raw.encode('utf-8')),'utf16Bytes':len(raw.encode('utf-16-le')),'slots':[]}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('MF_CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox'])
    ctx=browser.new_context(service_workers='block');page=ctx.new_page()
    ctx.route('**/*',lambda route:route.fulfill(status=200,content_type='text/html',body='<html><title>Local quota QA</title></html>') if route.request.url=='https://mfw-qa.invalid/' else route.abort())
    try:
        page.goto('https://mfw-qa.invalid/',timeout=6000)
        result['origin']=page.evaluate('location.origin')
        assert result['origin']=='https://mfw-qa.invalid'
        result['slots']=page.evaluate('''raw=>{const out=[];for(let i=1;i<=3;i++){const key='qa.slot.'+i;try{localStorage.setItem(key,raw);out.push({slot:i,status:localStorage.getItem(key)===raw?'PASS':'FAIL'});}catch(e){out.push({slot:i,status:'FAIL',error:e.name});}}return out}''',raw)
        result['verifiedAfterAttempts']=page.evaluate('''raw=>[1,2,3].map(i=>({slot:i,exact:localStorage.getItem('qa.slot.'+i)===raw,present:localStorage.getItem('qa.slot.'+i)!==null}))''',raw)
        page.reload(timeout=6000);result['verifiedAfterReload']=page.evaluate('''raw=>[1,2,3].map(i=>({slot:i,exact:localStorage.getItem('qa.slot.'+i)===raw,present:localStorage.getItem('qa.slot.'+i)!==null}))''',raw)
        result['status']='PASS' if all(x['status']=='PASS' for x in result['slots']) else 'CAPACITY_LIMIT'
        page.evaluate('localStorage.clear()')
    except Exception as e:
        result['status']='BLOCKED';result['error']=str(e)
    finally:ctx.close();browser.close()
out.write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result))
