/* Extend the renderer's own product marks, without touching action handlers.
 * Restore the native identity artwork alongside its name and colour swatches
 * when the workspace has split a single identity preview into two pages. */
(()=>{
 'use strict';
 const panel=document.getElementById('r23-panel');
 if(!panel)return;
 const full='MFW \u00b7 Manager Football World';
 const markSelector='.r24120-brand .r251042-brand-mark, .r24112-dialog-head .r251042-dialog-brand, .r251042-match-brand > .r251042-brand-mark';
 let copySerial=0;
 const enhance=()=>{
  for(const node of panel.querySelectorAll(markSelector)){
   if(node.textContent!==full)node.textContent=full;
   if(node.title!==full)node.title=full;
   if(node.getAttribute('aria-label')!==full)node.setAttribute('aria-label',full);
  }
  // The actual club-identity launcher retains a native dialog. Its semantic
  // grouping may put the crest/kits and club name/swatches in separate tabs.
  // Move neither original content nor handlers: show a read-only copy of the
  // original artwork in the visible name/colours tab, with duplicate IDs removed.
  for(const dialog of panel.querySelectorAll('.r24112-identity-tile dialog.r24112-dialog')){
   const content=dialog.querySelector(':scope > .r24112-dialog-content');
   const art=content?.querySelector('.r2411-identity-art:not([data-mfw-cx-identity-copy])');
   const swatches=content?.querySelector('.r2411-swatches');
   const artPage=art?.closest('.r251032-page'),colourPage=swatches?.closest('.r251032-page');
   if(!artPage||!colourPage||artPage===colourPage||colourPage.querySelector('.r2411-identity-art'))continue;
   const copy=art.cloneNode(true);
   copy.setAttribute('data-mfw-cx-identity-copy','');copy.removeAttribute('id');
   // The renderer's art is SVG, not an interactive form. Never duplicate controls.
   if(copy.querySelector('button,input,select,textarea,a,[tabindex],[contenteditable]'))continue;
   // SVG internal references may rely on IDs. Prefix them and update local references.
   const ids=new Map(), prefix='mfw-cx-identity-'+(++copySerial)+'-';let n=0;
   for(const el of copy.querySelectorAll('[id]')){const old=el.id;const next=prefix+(++n);ids.set(old,next);el.id=next;}
   for(const el of [copy,...copy.querySelectorAll('*')])for(const attr of [...el.attributes]){
    if(attr.name==='id')continue;
    let value=attr.value;
    value=value.replace(/url\(#([^\)]+)\)/g,(m,id)=>ids.has(id)?'url(#'+ids.get(id)+')':m);
    if((attr.name==='href'||attr.name==='xlink:href')&&value[0]==='#'&&ids.has(value.slice(1)))value='#'+ids.get(value.slice(1));
    if(value!==attr.value)el.setAttribute(attr.name,value);
   }
   copy.setAttribute('aria-hidden','true');colourPage.prepend(copy);
  }
 };
 let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;enhance();});};
 new MutationObserver(schedule).observe(panel,{childList:true,subtree:true});
 enhance();
})();
