/* Extend the renderer's own product marks, without touching action handlers.
 * Club identity is now kept as a single native page in MFWWorkspace. */
(()=>{
 'use strict';
 const panel=document.getElementById('r23-panel');
 if(!panel)return;
 const full='MFW \u00b7 Manager Football World';
 const markSelector='.r24120-brand .r251042-brand-mark, .r24112-dialog-head .r251042-dialog-brand, .r251042-match-brand > .r251042-brand-mark';
 const enhance=()=>{
  for(const node of panel.querySelectorAll(markSelector)){
   if(node.textContent!==full)node.textContent=full;
   if(node.title!==full)node.title=full;
   if(node.getAttribute('aria-label')!==full)node.setAttribute('aria-label',full);
  }

 };
 let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;enhance();});};
 new MutationObserver(schedule).observe(panel,{childList:true,subtree:true});
 enhance();
})();
