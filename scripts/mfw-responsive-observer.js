/* CPX-07B: diagnostic-only browser observer for existing real UI journeys.
 * Not included in the game bundle; never clicks, scrolls, writes a career,
 * changes CSS, or opens a hidden route. Record stable observed surfaces.
 */
(function(){
 'use strict';
 if(window.__mfwResponsiveAudit)return;
 const seen=new Set(),clipModes=new Set(['hidden','clip','auto','scroll']),scrollModes=new Set(['auto','scroll']);
 let pending=false;
 // Closed details can retain descendant rectangles in Chromium. Check actual
 // visibility and sample the route again when a disclosure is opened.
 const visible=e=>!!e&&e.checkVisibility?.()!==false&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden';
 const num=n=>Math.round(n*10)/10;
 const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {left:num(r.left),top:num(r.top),right:num(r.right),bottom:num(r.bottom),width:num(r.width),height:num(r.height),overflowX:Math.max(0,e.scrollWidth-e.clientWidth),overflowY:Math.max(0,e.scrollHeight-e.clientHeight)};};
 const name=e=>e?.dataset?.r24112Key||e?.dataset?.r251032Page||e?.id||String(e?.className||e?.tagName||'').slice(0,100);
 function surfaceState(){
  const open=[...document.querySelectorAll('dialog[open]')],dialogs=open.filter(visible);
  const focused=document.activeElement?.closest('dialog[open]');
  const dialog=focused&&visible(focused)?focused:dialogs.at(-1);
  const screen=document.querySelector('#r23-panel .r2482-screen'),founder=document.querySelector('#r23-found'),manage=document.querySelector('[data-r251032-pages="manage"]'),entry=document.querySelector('#r23-entry');
  const scope=dialog||(visible(founder)?founder:visible(manage)?manage:visible(screen)?screen:visible(entry)?entry:null);
  if(!scope)return null;
  const route=dialog?'dialog:'+(name(dialog)||dialog.getAttribute('aria-label')||'native'):scope===founder?'founder:'+founder.dataset.step:scope===manage?'manage':scope===screen?'screen:'+screen.dataset.r2482Screen:'entry:'+(entry.dataset.mfwEntryMode||'start');
  const selected=[...scope.querySelectorAll('[data-r251032-page-button][aria-selected="true"],[data-r24-view][aria-pressed="true"],[data-mfw129-value][aria-pressed="true"]')].filter(e=>!e.closest('dialog:not([open])')&&visible(e)).map(e=>e.dataset.r251032PageButton||e.dataset.r24View||e.dataset.mfw129Value).slice(0,12);
  const editing=!!scope.querySelector('[data-mfw-identity-form]:not([hidden])');
  const hiddenDialogs=open.filter(e=>!visible(e)).map(name);
  return {scope,dialog,screen,route,selected,editing,hiddenDialogs};
 }
 function collect(label='observed'){
  try{
   const state=surfaceState();if(!state)return null;
   const {scope,dialog,screen,route,selected,editing,hiddenDialogs}=state;
   const viewport=[innerWidth,innerHeight],theme=window.MFInterface?.get?.()||document.documentElement.dataset.mfInterface||'',language=window.MFI18n?.getLanguage?.()||'',profile=document.documentElement.dataset.mfwLayout||'';
   const disclosures=[...scope.querySelectorAll('details[open]')].filter(visible).map(e=>e.querySelector(':scope > summary')?.textContent.trim().slice(0,80));
   const key=JSON.stringify([disclosures,viewport,theme,language,profile,route,selected,editing,hiddenDialogs,label]);
   if(seen.has(key)||seen.size>=450)return null;seen.add(key);
   const body=dialog?.querySelector(':scope > .r24112-dialog-content, :scope > .r24114-profile-layout')||scope;
   const head=dialog?.querySelector(':scope > header');
   const surface=box(scope),content=box(body),header=box(head),issues=[];
   if(surface.width<=0||surface.height<=0)issues.push('collapsed-surface');
   if(surface.left<-2||surface.top<-2||surface.right>innerWidth+2||surface.bottom>innerHeight+2)issues.push('surface-outside-viewport');
   // Native pickers have no separate body. Never compare their entire dialog to its own header.
   if(dialog&&body!==dialog&&head&&header&&content&&(content.height<24||content.top<header.bottom-2||content.bottom>surface.bottom+2))issues.push('dialog-header-body-geometry');
   if(hiddenDialogs.length)issues.push('hidden-open-dialog');
   let available=null;
   if(!dialog&&scope===screen){
    const shell=screen.closest('.r251032-shell'),rail=shell?.querySelector(':scope > .r251032-career-rail'),top=shell?.querySelector(':scope > .r24120-header');
    if(shell&&visible(shell)){
     const a=box(shell),h=visible(top)?box(top):null,r=visible(rail)?box(rail):null;
     const width=Math.max(1,a.right-Math.max(a.left,r?.right||a.left)),height=Math.max(1,a.bottom-Math.max(a.top,h?.bottom||a.top));
     available={width:num(width),height:num(height),widthShare:num(100*surface.width/width),heightShare:num(100*surface.height/height)};
     if(available.widthShare<90||available.heightShare<85)issues.push('workspace-underfill-candidate');
    }
   }
   const scrollOwners=[],clipping=[];
   for(const node of [body,...body.querySelectorAll('*')]){
    if(node!==body&&node.closest('dialog')!==body.closest('dialog'))continue;
    if(!visible(node))continue;
    if(node.scrollWidth<=node.clientWidth+2&&node.scrollHeight<=node.clientHeight+2)continue;
    const c=getComputedStyle(node),x=scrollModes.has(c.overflowX)&&node.scrollWidth>node.clientWidth+2,y=scrollModes.has(c.overflowY)&&node.scrollHeight>node.clientHeight+2;
    if((x||y)&&scrollOwners.length<30)scrollOwners.push({node:name(node),x,y,width:node.clientWidth,height:node.clientHeight});
   }
   let controls=0,scrollManaged=0;
   for(const b of body.querySelectorAll('button:not(:disabled),a[href],input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled),summary')){
    if(!visible(b)||b.closest('dialog')!==body.closest('dialog')||b.closest('[aria-hidden="true"],[hidden]'))continue;
    if(++controls>400)break;
    const r=b.getBoundingClientRect();let managedX=false,managedY=false,blockedX=false,blockedY=false;
    for(let a=b.parentElement;a&&a!==scope.parentElement;a=a.parentElement){
     const c=getComputedStyle(a),q=a.getBoundingClientRect(),left=q.left+a.clientLeft,top=q.top+a.clientTop,right=left+a.clientWidth,bottom=top+a.clientHeight;
     const outX=r.left<left-2||r.right>right+2,outY=r.top<top-2||r.bottom>bottom+2;
     if(outX&&clipModes.has(c.overflowX)){
      if(scrollModes.has(c.overflowX)&&a.scrollWidth>a.clientWidth+2)managedX=true;
      else if(!managedX&&['hidden','clip'].includes(c.overflowX)&&r.width<=a.clientWidth+2)blockedX=true;
     }
     if(outY&&clipModes.has(c.overflowY)){
      if(scrollModes.has(c.overflowY)&&a.scrollHeight>a.clientHeight+2)managedY=true;
      else if(!managedY&&['hidden','clip'].includes(c.overflowY)&&r.height<=a.clientHeight+2)blockedY=true;
     }
    }
    if(managedX||managedY)scrollManaged++;
    if((blockedX||blockedY)&&clipping.length<12)clipping.push({label:(b.getAttribute('aria-label')||b.title||b.textContent.trim()||b.name||'').slice(0,90),x:blockedX,y:blockedY});
   }
   if(clipping.length)issues.push('clipped-control-candidates');
   const result={label,route,selected,editing,viewport,theme,language,profile,touch:matchMedia('(pointer:coarse)').matches,surface,content,header,available,controls,scrollManaged,scrollOwners,clipping,issues,hiddenDialogs};
   console.log('MFW_RESPONSIVE '+JSON.stringify(result));return result;
  }catch(error){console.warn('MFW_RESPONSIVE_ERROR '+String(error));return null;}
 }
 function schedule(){if(pending)return;pending=true;setTimeout(()=>requestAnimationFrame(()=>{pending=false;collect();}),50);}
 window.__mfwResponsiveAudit={collect};
 new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','aria-selected','aria-pressed','data-step','data-mfw-entry-mode']});
 addEventListener('resize',schedule,{passive:true});addEventListener('click',schedule,true);schedule();
})();