/* Presentation only: a browser may decline orientation lock. Never block play. */
(()=>{
 const hint=document.getElementById('mf-rotate-copy'), action=document.getElementById('mf-rotate-action'), language=document.getElementById('mf-language');
 if(!hint||!action)return;
 const update=()=>{const ro=language?.value==='ro';hint.textContent=ro?'Rotește telefonul pentru o experiență mai bună.':'Rotate your phone for the best experience.';action.textContent=ro?'Mod peisaj':'Landscape';};
 language?.addEventListener('change',update);update();
 const lock=async()=>{try{if(screen.orientation?.lock)await screen.orientation.lock('landscape');}catch{/* Portrait remains usable. */}};
 if(matchMedia('(display-mode: standalone)').matches && matchMedia('(pointer: coarse)').matches)void lock();
 action.addEventListener('click',async()=>{try{if(!document.fullscreenElement && document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();}catch{}await lock();});
})();
