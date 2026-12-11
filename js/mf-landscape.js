/* Strict landscape presentation. Never change career state or force a reload. */
(()=>{
 const gate=document.getElementById('mf-landscape-gate'),action=document.getElementById('mf-rotate-action'),language=document.getElementById('mf-language');
 if(!gate||!action)return;
 const portrait=matchMedia('(orientation: portrait)');
 let priorFocus=null,lastLanguage=null,frame=0;
 const text=()=>{const ro=language?.value==='ro';if(lastLanguage===ro)return;lastLanguage=ro;document.getElementById('mf-rotate-title').textContent=ro?'Doar în Landscape':'Landscape only';document.getElementById('mf-rotate-copy').textContent=ro?'Rotește dispozitivul sau lărgește fereastra pentru a continua.':'Rotate your device or widen the window to continue.';action.textContent=ro?'Încearcă Landscape':'Try landscape';document.getElementById('mf-rotate-help').textContent=ro?'Cariera rămâne deschisă.':'Your career stays open.';};
 const sync=()=>{text();if(portrait.matches){if(!gate.open){priorFocus=document.activeElement;gate.showModal();}if(document.documentElement.dataset.mfOrientation!=='blocked')document.documentElement.dataset.mfOrientation='blocked';}else{if(document.documentElement.hasAttribute('data-mf-orientation'))delete document.documentElement.dataset.mfOrientation;if(gate.open){gate.close();if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});}priorFocus=null;}};
 const lock=async()=>{try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch{/* Browser may refuse; the portrait gate remains. */}sync();};
 gate.addEventListener('cancel',e=>e.preventDefault());
 gate.addEventListener('close',()=>{if(portrait.matches)sync();});
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});};
 language?.addEventListener('change',text);portrait.addEventListener('change',sync);window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('pageshow',sync);
 action.addEventListener('click',async()=>{try{if(!document.fullscreenElement && document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch{}await lock();});
 sync();if(matchMedia('(display-mode: standalone)').matches&&matchMedia('(pointer: coarse)').matches)void lock();
})();
