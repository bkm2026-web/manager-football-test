/* Extend the renderer's own product marks, without touching action handlers.
 * FR03C: inspect only inserted subtrees or changed marks, not the entire panel
 * on every dialog, list filter, animation, or unrelated child mutation. */
(()=>{
 'use strict';
 const panel=document.getElementById('r23-panel');
 if(!panel)return;
 const full='MFW \u00b7 Manager Football World';
 const markSelector='.r24120-brand .r251042-brand-mark, .r24112-dialog-head .r251042-dialog-brand, .r251042-match-brand > .r251042-brand-mark';
 const needs=n=>n.textContent!==full||n.title!==full||n.getAttribute('aria-label')!==full;
 const enhance=node=>{
  if(node.textContent!==full)node.textContent=full;
  if(node.title!==full)node.title=full;
  if(node.getAttribute('aria-label')!==full)node.setAttribute('aria-label',full);
 };
 let frame=0;const pending=new Set();
 const add=node=>{if(node&&panel.contains(node)&&needs(node))pending.add(node);};
 const flush=()=>{frame=0;const batch=[...pending];pending.clear();for(const n of batch)if(panel.contains(n)&&n.matches(markSelector))enhance(n);};
 new MutationObserver(records=>{
  for(const record of records){
   add(record.target.closest?.(markSelector));
   for(const node of record.addedNodes){
    if(node.nodeType!==1)continue;
    if(node.matches(markSelector))add(node);
    for(const mark of node.querySelectorAll(markSelector))add(mark);
   }
  }
  if(pending.size&&!frame)frame=requestAnimationFrame(flush);
 }).observe(panel,{childList:true,subtree:true});
 for(const node of panel.querySelectorAll(markSelector))enhance(node);
})();
