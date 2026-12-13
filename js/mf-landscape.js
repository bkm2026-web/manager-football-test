/* MFW CX5: portrait is a rotation-only gate on all phone widths.
 * Never change career state, local storage, or reload the page. */
(()=>{
 'use strict';
 const gate=document.getElementById('mf-landscape-gate'),action=document.getElementById('mf-rotate-action'),language=document.getElementById('mf-language');
 if(!gate||!action)return;
 // R22 is an explicit legacy support route, not a current playable workspace.
 // The installed manifest is orientation-neutral; Advanced alone locks landscape.
 if(new URLSearchParams(location.search).get('recovery')==='1'){
  const releaseOrientation=()=>{
   delete document.documentElement.dataset.mfOrientation;
   if(gate.open)gate.close();
   try{screen.orientation?.unlock?.();}catch{/* Platform owns the physical lock. */}
  };
  releaseOrientation();
  window.addEventListener('pageshow',releaseOrientation);
  return;
 }
 const portrait=matchMedia('(orientation: portrait)');
 let priorFocus=null,lastLanguage=null,frame=0,locking=false;
 const restorable=el=>el instanceof HTMLElement&&el!==document.body&&el!==document.documentElement&&!gate.contains(el);
 // CSS may hide the landscape workspace before the media-query callback runs.
 // Retain the actual control from focusout rather than replacing it with BODY.
 document.addEventListener('focusout',e=>{
  if(portrait.matches&&!gate.open&&restorable(e.target))priorFocus=e.target;
 },true);
 const text=()=>{const ro=language?.value==='ro';if(lastLanguage===ro)return;lastLanguage=ro;document.getElementById('mf-rotate-title').textContent=ro?'Doar \u00een Landscape':'Landscape only';document.getElementById('mf-rotate-copy').textContent=ro?'Rote\u0219te telefonul pentru a continua.':'Rotate your device to continue.';action.textContent=ro?'\u00cencearc\u0103 Landscape':'Try landscape';document.getElementById('mf-rotate-help').textContent=ro?'Cariera r\u0103m\u00e2ne deschis\u0103.':'Your career stays open.';};
 const sync=()=>{
  text();
  if(portrait.matches){
   document.documentElement.dataset.mfOrientation='blocked';
   if(!gate.open){
    const active=document.activeElement;
    if(restorable(active))priorFocus=active;
    try{gate.showModal();}catch{gate.setAttribute('open','');}
   }
  }else{
   delete document.documentElement.dataset.mfOrientation;
   if(gate.open){gate.close();if(priorFocus?.isConnected&&restorable(priorFocus))priorFocus.focus({preventScroll:true});}
   priorFocus=null;
  }
 };
 const lock=async()=>{if(locking)return;locking=true;try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch{/* Platform may require a gesture or reject locking. */}finally{locking=false;sync();}};
 const tryInstalledLock=()=>{if(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||document.fullscreenElement)void lock();};
 gate.addEventListener('cancel',e=>e.preventDefault());
 gate.addEventListener('close',()=>{if(portrait.matches)sync();});
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});};
 language?.addEventListener('change',text);
 if(portrait.addEventListener)portrait.addEventListener('change',sync);else portrait.addListener(sync);
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',()=>{sync();tryInstalledLock();});
 document.addEventListener('fullscreenchange',sync);
 action.addEventListener('click',async()=>{try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch{}await lock();});
 sync();tryInstalledLock();
})();
