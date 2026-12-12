"""G05/G06 generated-page census adapted from AEII-01, not device acceptance.

Uses real current UI, a disposable synthetic career and the existing injection
harness. Main routes, generated tabs and the existing compact-dialog navigation
API are exercised. Sporting and destructive commands are never clicked.
Dialog reachability here is not a physical trigger-tap test. Semantic usefulness
requires manual review.
"""
import argparse
import importlib.util
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("root",type=Path)
ap.add_argument("out",type=Path)
ap.add_argument("--chromium",default=os.environ.get("MF_CHROMIUM"))
a=ap.parse_args()
root=a.root.resolve()
out=a.out.resolve()
out.parent.mkdir(parents=True,exist_ok=True)
spec=importlib.util.spec_from_file_location("helpers",root/"scripts/check-r25-10-3-2-ui-browser.py")
helpers=importlib.util.module_from_spec(spec)
spec.loader.exec_module(helpers)
routes=("home","match","squad","market","finance","table","club","messages")
report={"status":"RUNNING","scope":"Rendered DOM census, RO/EN compact 844x390, synthetic storage; generated tabs and compact-dialog open/back",
        "sourceHarness":"advanced-evolution-ii e139315ebd61dbf8ce5006f213219f6b82f970d7; final profile wrapper and ARIA target checks",
        "semanticGate":"OPEN_MANUAL_REVIEW","samples":[],"errors":[],"pageErrors":[]}

def persist():
    out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")

audit="""() => {
 const screen=document.querySelector('#r23-panel .r251032-shell>.r2482-screen');
 if(!screen)throw Error('Missing career screen');
 const clean=x=>(x||'').replace(/\\s+/g,' ').trim();
 const label=e=>clean(e.getAttribute('aria-label')||e.title||e.textContent);
 const describe=node=>{
  const c=node.cloneNode(true);
  c.querySelectorAll('dialog,script,style,template,[hidden],.r251032-section-rail,nav,[aria-hidden=true]').forEach(x=>x.remove());
  const controls=[...c.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')];
  const actions=controls.filter(x=>!x.matches(':disabled,[aria-disabled=true]')).map(label).filter(Boolean);
  const disabled=controls.filter(x=>x.matches(':disabled,[aria-disabled=true]')).map(label).filter(Boolean);
  const visuals=c.querySelectorAll('canvas,img[alt]:not([alt=""]),svg[aria-label],video,audio,progress,meter').length;
  const rows=c.querySelectorAll('tbody tr,.r23-event,.r24114-list-row').length;
  c.querySelectorAll('h1,h2,h3,h4,summary,button,a[href],input,select,textarea,svg,img,canvas').forEach(x=>x.remove());
  const info=clean(c.textContent);
  return {info:info.slice(0,450),infoLength:info.length,actions:[...new Set(actions)].slice(0,30),disabled:[...new Set(disabled)].slice(0,20),visuals,rows};
 };
 const hosts=[...screen.querySelectorAll('[data-r251032-pages]')];
 const tabButtons=h=>[...h.querySelectorAll(':scope > .r251032-section-rail > .r251032-page-nav > button[data-r251032-page-button]')];
 const scopeName=h=>h.dataset.r251032Pages||'(unnamed)';
 const pageTargets=[],broken=[],review=[],transitions=[],dialogTransitions=[],dialogSkipped=[],profileTabs=[],seen=new Set();
 // Match the final DOM after profileTabs(), not the intermediate player layout.
 const dialogBody=d=>d.querySelector(':scope > .r24112-dialog-content,:scope > .r24114-profile-layout > .r24114-profile-details > .r24112-dialog-content,:scope > .r24114-profile-layout > .r24114-profile-details > .r251032-profile-sections > .r24112-dialog-content');
 const profileNav=d=>d.querySelector(':scope > .r24114-profile-layout > .r24114-profile-details > .r251032-profile-sections > .r251032-section-rail > .r24112-card-tabs,:scope > .r24114-profile-layout > .r24114-profile-details > .r24112-card-tabs');
 for(const h of hosts){
  const key=scopeName(h),names=new Set(),contents=new Map();
  for(const b of tabButtons(h)){
   const id=b.getAttribute('aria-controls'),p=id&&document.getElementById(id),name=label(b);
   if(!p||p.closest('[data-r251032-pages]')!==h){broken.push({key,name,reason:'invalid target',id});continue;}
   const q=describe(p);
   const item={key,id:p.dataset.r251032Page,label:name,closedDialog:!!h.closest('dialog:not([open])'),...q};
   pageTargets.push(item);
   if(names.has(name))review.push({key,label:name,reason:'duplicate tab label in same host'});
   names.add(name);
   if(!q.infoLength&&!q.actions.length&&!q.visuals&&!q.rows)review.push({key,label:name,reason:'no detected non-heading information or enabled labeled action'});
   const signature=JSON.stringify([q.info,q.infoLength,q.actions,q.rows,q.visuals]);
   if((q.infoLength||q.actions.length)&&contents.has(signature))review.push({key,label:name,other:contents.get(signature),reason:'same sampled content'});
   contents.set(signature,name);
  }
 }
 const shown=e=>!!e.getClientRects().length&&!e.closest('[hidden],dialog:not([open])')&&getComputedStyle(e).visibility!=='hidden';
 function visit(h){
  if(seen.has(h)||!shown(h))return;
  seen.add(h);
  const buttons=tabButtons(h),original=buttons.find(b=>b.getAttribute('aria-selected')==='true');
  for(const b of buttons){
   const p=document.getElementById(b.getAttribute('aria-controls')||'');
   if(!p||p.closest('[data-r251032-pages]')!==h||b.disabled)continue;
   // This is a generated tab handler, never a domain action. DOM activation
   // allows census of collapsed rails; physical tap geometry is separate.
   b.click();
   const selected=b.getAttribute('aria-selected')==='true',revealed=!p.hidden&&!p.closest('[hidden]');
   const content=describe(p);
   transitions.push({key:scopeName(h),label:label(b),selected,revealed,content});
   if(!selected||!revealed)broken.push({key:scopeName(h),label:label(b),reason:'tab failed to reveal its target'});
   if(revealed)for(const child of p.querySelectorAll('[data-r251032-pages]'))visit(child);
  }
  if(original)original.click();
 }
 for(const h of hosts)visit(h);
 const dialogNodes=[...screen.querySelectorAll('dialog.r24112-dialog:not(.r251041-inline-stub)')];
 const dialogs=dialogNodes.map(d=>{
  const body=dialogBody(d);
  return {key:d.dataset.r24112Key||null,label:label(d),opened:d.open,...(body?describe(body):{missingContent:true})};
 });
 // This method is installed by compactDialog itself, and only performs
 // navigation. Do not dispatch arbitrary buttons inside a dialog.
 for(const d of dialogNodes){
  const key=d.dataset.r24112Key||null,name=label(d);
  if(!d.isConnected||typeof d._mfwOpen!=='function'||d._mfwInlineReveal){
   dialogSkipped.push({key,label:name,reason:'no direct compact-dialog navigation method'});continue;
  }
  if(d.closest('[hidden]')===d){
   dialogSkipped.push({key,label:name,reason:'hidden dialog'});continue;
  }
  const initiallyOpen=new Set(screen.querySelectorAll('dialog[open]'));
  try{
   d._mfwOpen();
   const body=dialogBody(d);
   const opened=d.open&&shown(d),rect=d.getBoundingClientRect();
   const content=body?describe(body):null;
   const fits=rect.width>0&&rect.height>0&&rect.left>=-1&&rect.top>=-1&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1;
   const nested=body?[...body.querySelectorAll('[data-r251032-pages]')]:[];
   for(const h of nested)visit(h);
   if(d.classList.contains('r24114-profile-dialog')&&opened&&body){
    const nav=profileNav(d);
    const tabs=nav?[...nav.querySelectorAll(':scope > button')]:[];
    const pages=[...body.querySelectorAll(':scope > .r24112-card-page')];
    if(!tabs.length||tabs.length!==pages.length)broken.push({key,label:name,reason:'profile tabs missing or mismatched',tabs:tabs.length,pages:pages.length,wrapped:!!body.closest('.r251032-profile-sections')});
    const original=tabs.find(b=>b.getAttribute('aria-selected')==='true');
    const targets=new Set(),signatures=new Map();
    for(const b of tabs){
     const id=b.getAttribute('aria-controls'),page=id&&document.getElementById(id);
     if(!page||!pages.includes(page)||page.closest('dialog')!==d||targets.has(id)){
      broken.push({key,label:label(b),reason:'profile tab invalid or duplicate ARIA target',id});continue;
     }
     targets.add(id);
     if(page.getAttribute('aria-labelledby')!==b.id||page.getAttribute('role')!=='tabpanel'||b.getAttribute('role')!=='tab')
      broken.push({key,label:label(b),reason:'profile ARIA relation inconsistent',id});
     b.click();
     const selected=b.getAttribute('aria-pressed')==='true'&&b.getAttribute('aria-selected')==='true',revealed=shown(page)&&!page.hidden;
     const q=describe(page);
     profileTabs.push({key,player:name,label:label(b),target:id,selected,revealed,content:q});
     if(!selected||!revealed||tabs.filter(x=>x.getAttribute('aria-selected')==='true').length!==1||
        tabs.filter(x=>x.getAttribute('aria-pressed')==='true').length!==1||pages.filter(x=>!x.hidden).length!==1)
      broken.push({key,label:label(b),reason:'profile tab failed to reveal its own page',id});
     if(!q.infoLength&&!q.actions.length&&!q.visuals&&!q.rows)
      review.push({key,label:label(b),reason:'profile page has no detected information or enabled labeled action; inspect legitimate empty state'});
     const sig=JSON.stringify([q.info,q.infoLength,q.actions,q.rows,q.visuals]);
     if((q.infoLength||q.actions.length)&&signatures.has(sig))
      review.push({key,label:label(b),other:signatures.get(sig),reason:'same sampled profile content'});
     signatures.set(sig,label(b));
    }
    if(original){
     original.click();
     if(original.getAttribute('aria-selected')!=='true')broken.push({key,label:name,reason:'original profile tab not restored'});
    }
   }
   dialogTransitions.push({key,label:name,opened,fits,content,generatedHosts:nested.length});
   if(!opened||!body)broken.push({key,label:name,reason:'dialog did not open with content',opened,bodyFound:!!body,layout:!!d.querySelector('.r24114-profile-layout'),wrapped:!!d.querySelector('.r251032-profile-sections')});
   if(opened&&!fits)review.push({key,label:name,reason:'dialog extends outside viewport'});
   if(content&&!content.infoLength&&!content.actions.length&&!content.visuals&&!content.rows&&!nested.length)review.push({key,label:name,reason:'opened dialog has no detected information or enabled labeled action'});
  }catch(e){broken.push({key,label:name,reason:'dialog navigation error',error:String(e)});}
  finally{
   // Close child before parent, preserving dialogs that were already open.
   const opened=[...screen.querySelectorAll('dialog[open]')].filter(x=>!initiallyOpen.has(x)).reverse();
   for(const x of opened){
    const back=x.querySelector(':scope > .r24112-dialog-head > button');
    if(back)back.click();
    else x.close();
    if(x.open)broken.push({key:x.dataset.r24112Key||null,label:label(x),reason:'back did not close dialog'});
   }
  }
 }
 const otherMenus=[...screen.querySelectorAll('.r251032-page-nav,.r251032-market-nav,.mfw129-levels,.mfw129-views')].map(nav=>({
  className:nav.className,labels:[...nav.querySelectorAll(':scope > button')].filter(b=>!b.hasAttribute('data-r251032-page-button')).map(label).filter(Boolean)
 })).filter(x=>x.labels.length);
 return {pageTargets,transitions,dialogs,dialogTransitions,dialogSkipped,profileTabs,otherMenus,broken,review};
}"""

def slots(p):
    return p.evaluate("keys=>keys.map(key=>localStorage.getItem(key))",helpers.SLOT_KEYS)

try:
    with sync_playwright() as pw:
        kw={"args":["--no-sandbox"]}
        if a.chromium:kw["executable_path"]=a.chromium
        browser=pw.chromium.launch(**kw)
        report["browser"]=browser.version
        for lang in ("ro","en"):
            ctx=browser.new_context(viewport={"width":844,"height":390},is_mobile=True,has_touch=True,service_workers="block",reduced_motion="reduce")
            ctx.route("**/*",lambda route:route.abort())
            try:
                p=helpers.boot(ctx,root,report["pageErrors"],{"mf.global.language.v1":lang,"mf.interface.theme.v1":"compact"})
                p.evaluate("""keys=>{const s=MFR23Career.createCurrent({country:'ROU',manager:'QA',name:'MFW Page Census',seed:42,color:'#b6f34c'});localStorage.setItem(keys[0],MFR23Career.pack(s));window.dispatchEvent(new StorageEvent('storage',{key:null}));}""",helpers.SLOT_KEYS)
                base=slots(p)
                p.locator('#r23-entry [data-r23-slot="1"]').click()
                for route in routes:
                    try:
                        p.locator('.r251032-career-rail [data-r23-tab="'+route+'"]').click()
                        p.locator('.r251032-shell > [data-r2482-screen="'+route+'"]').wait_for(state="visible")
                        sample=p.evaluate(audit)
                        report["samples"].append(dict(lang=lang,route=route,**sample))
                        assert slots(p)==base,"Navigation changed career bytes"
                    except Exception as e:
                        report["errors"].append(dict(lang=lang,route=route,error=str(e)))
                    persist()
            except Exception as e:
                report["errors"].append(dict(lang=lang,error=str(e)))
            finally:
                ctx.close()
        browser.close()
    report["summary"]={k:sum(len(x[k]) for x in report["samples"]) for k in ("pageTargets","transitions","dialogs","dialogTransitions","dialogSkipped","profileTabs","otherMenus","broken","review")}
    report["profileDialogsExercised"]=sum(sum(1 for d in x["dialogTransitions"] if d.get("key") and ":player:" in d["key"] and d["opened"]) for x in report["samples"])
    report["status"]="PASS_STRUCTURAL" if report["profileDialogsExercised"]>0 and len(report["samples"])==16 and not report["errors"] and not report["pageErrors"] and not report["summary"]["broken"] and report["summary"]["transitions"]>0 and report["summary"]["dialogTransitions"]>0 and report["summary"]["profileTabs"]>0 else "FAIL"
    print(json.dumps({"status":report["status"],"semanticGate":report["semanticGate"],"samples":len(report["samples"]),"summary":report["summary"],"errors":len(report["errors"]),"pageErrors":len(report["pageErrors"])}),flush=True)
    for sample in report["samples"]:
        print(json.dumps({"lang":sample["lang"],"route":sample["route"],"dialogLabels":[x["label"] for x in sample["dialogTransitions"]],"skipped":sample["dialogSkipped"],"profileTabs":len(sample["profileTabs"]),"review":sample["review"],"broken":sample["broken"]},ensure_ascii=False),flush=True)
except Exception as e:
    report["status"]="FAIL"
    report["failure"]=str(e)
finally:
    persist()
raise SystemExit(0 if report["status"]=="PASS_STRUCTURAL" else 1)
