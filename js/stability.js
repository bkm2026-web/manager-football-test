/* MF 2.9.17: one writer per browser, safe save drain, explicit PWA updates. */
(() => {
'use strict';
const RELEASE=document.querySelector('meta[name="mf-release"]')?.content;
const LOCK='manager-fotbal-e12-writer', LEASE='mf-writer2915-lease';
let writer=false, leaseToken=null, updating=false, booted=false, reg=null, banner=null, updateTimer=null;
let watched=null, requestedWorker=null, checking=null, updateFailed=false, statusRevision=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function showBlocked(text){
  const node=document.createElement('section');node.className='panel';node.setAttribute('role','alert');
  const h=document.createElement('h2');h.textContent='MFW – Manager Football World';const msg=document.createElement('p');msg.textContent=text;
  const retry=document.createElement('button');retry.type='button';retry.className='btn big';retry.textContent='Reîncearcă';retry.onclick=()=>location.reload();node.append(h,msg,retry);
  if(booted&&state){const exportBtn=document.createElement('button');exportBtn.className='btn ghost big';exportBtn.textContent='Exportă progresul din această filă';exportBtn.onclick=()=>downloadCareer();node.append(exportBtn);}
  // Invalidate all old controls rather than letting an unlocked page mutate careers.
  document.getElementById('top').hidden=true;document.getElementById('dock').hidden=true;document.getElementById('view').replaceChildren(node);
  for(const d of document.querySelectorAll('dialog[open]'))try{d.close();}catch(_){}
}
function lose(){if(!writer)return;writer=false;try{pauseAuto23(false);stopReplay();}catch(_){}showBlocked('Jocul este deschis în altă filă. Pentru a proteja carierele, închide celelalte file și reîncearcă.');}
function lease(){try{return JSON.parse(localStorage.getItem(LEASE)||'null');}catch(_){return null;}}
function leaseOwn(){if(!leaseToken)return true;const l=lease();return l?.token===leaseToken&&l.until>Date.now();}
window.mfCanPlay2915=()=>writer&&!updating&&leaseOwn();
window.mfAssertWriter2915=()=>{if(!writer||!leaseOwn()){lose();throw Error('Salvarea este blocată în această filă.');}};
const recoveryMode=new URLSearchParams(location.search).get('recovery')==='1';
async function begin(){writer=true;try{if(recoveryMode){await bootE12();booted=true;}}catch(e){writer=false;showBlocked('Jocul nu a putut citi salvările. Nu șterge datele browserului. Reîncearcă.');throw e;}}
window.mfBoot2915=async()=>{
 if(navigator.locks?.request){try{await navigator.locks.request(LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{if(!lock){showBlocked('Jocul este deja deschis în altă filă. Închide acea filă și reîncearcă.');return;}await begin();await new Promise(()=>{});});}catch(e){writer=false;showBlocked('Nu am putut obține acces exclusiv la salvări. Reîncearcă.');}return;}
 // Older browsers: advisory lease. Never silently take over a live lease.
 try{const old=lease();if(old&&old.until>Date.now()){showBlocked('Jocul este deja deschis în altă filă. Închide acea filă și reîncearcă.');return;}leaseToken=(crypto.randomUUID?.()||Date.now()+':'+Math.random());localStorage.setItem(LEASE,JSON.stringify({token:leaseToken,until:Date.now()+120000}));await wait(100);if(!leaseOwn()){showBlocked('Altă filă a deschis jocul. Reîncearcă.');return;}await begin();
 const refresh=()=>{if(!writer)return;if(!leaseOwn()){lose();return;}try{localStorage.setItem(LEASE,JSON.stringify({token:leaseToken,until:Date.now()+120000}));}catch(_){lose();}};
 setInterval(refresh,20000);window.addEventListener('storage',e=>{if(e.key===LEASE&&!leaseOwn())lose();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});window.addEventListener('pagehide',e=>{if(!e.persisted&&!savePending176.size&&!saveSnapshots177.size&&!saveQueues176.size&&leaseOwn())try{localStorage.removeItem(LEASE);}catch(_){}});
 }catch(_){writer=false;showBlocked('Stocarea necesară protecției salvărilor nu este disponibilă. Reîncearcă într-un browser compatibil.');}
};
// Flush until quiescent, including new work queued during an earlier snapshot.
window.mfAwaitLocal2915=async(strict=true)=>{window.mfAssertWriter2915();if(!recoveryMode)return;for(let i=0;i<12;i++){flushCareer176();const q=[...saveQueues176.values()];if(q.length)await Promise.allSettled(q);await wait(0);if(!savePending176.size&&!saveSnapshots177.size&&!saveQueues176.size){if(strict&&saveFailures176.size)throw Error('O salvare locală nu a reușit.');window.mfAssertWriter2915();return;}}throw Error('Salvarea locală este încă în curs.');};
// The current MFW workspace owns its compact help dialog. Keep the legacy
// banner for the explicit recovery interface only. State is presentation-only.
let releaseStatus='preparing';
const notifyRelease=()=>window.dispatchEvent(new Event('mfw-release-status'));
function setReleaseStatus(value){releaseStatus=value;notifyRelease();}
async function applyUpdate(){
 if(updating)return false;
 if(!reg?.waiting){setReleaseStatus('preparing');return false;}
 if(!writer){setReleaseStatus('locked');return false;}
 if(seasonWorker176||diagWorker29||document.body.classList.contains('r23-active')||document.querySelector('dialog[open]')){
  setReleaseStatus('busy');return false;
 }
 const en=window.MFI18n?.getLanguage()==='en';
 if(!confirm(en?'Close other MFW tabs before updating. Confirmed local progress is preserved. Continue?':'Închide celelalte file MFW înainte de actualizare. Progresul local confirmat este păstrat. Continui?'))return false;
 const waiting=reg.waiting;
 if(!waiting)return false;
 pauseAuto23(false);stopReplay();updating=true;setReleaseStatus('applying');
 try{
  await window.mfAwaitLocal2915();
  if(reg.waiting!==waiting)throw Error('update changed');
  requestedWorker=waiting;
  waiting.postMessage({type:'MF_ACTIVATE_UPDATE'});
  updateTimer=setTimeout(()=>{requestedWorker=null;updating=false;setReleaseStatus('failed');},12000);
  return true;
 }catch(_){updating=false;setReleaseStatus('failed');return false;}
}
window.MFWRelease=Object.freeze({
 status:()=>({state:releaseStatus,waiting:!!reg?.waiting,updating,release:RELEASE,online:navigator.onLine}),
 check:async()=>{if(!reg){setReleaseStatus('unavailable');return;}if(!navigator.onLine){setReleaseStatus('offline');return;}setReleaseStatus('checking');await checkUpdates();await inspect();},
 apply:applyUpdate
});
function paintUpdate(){
 if(!reg?.waiting)return;
 if(!updating)setReleaseStatus('waiting');
 if(document.body.classList.contains('mf-manager-only')||banner?.isConnected)return;
 banner=document.createElement('section');banner.className='panel';
 banner.style.cssText='margin:.5rem auto;max-width:65rem;position:relative;z-index:2';
 const text=document.createElement('p');text.setAttribute('role','status');
 const button=document.createElement('button');button.className='btn big';button.type='button';button.textContent='Actualizează MFW';
 const refresh=()=>{button.disabled=updating;text.textContent=({applying:'Se actualizează jocul…',failed:'Actualizarea nu s-a confirmat. Verifică salvările și reîncearcă.',locked:'Închide celelalte file și reîncearcă.',busy:'Încheie simularea sau închide fereastra deschisă.'})[releaseStatus]||'Versiune nouă disponibilă.';};
 button.onclick=applyUpdate;banner.append(text,button);document.body.insertBefore(banner,document.getElementById('view'));refresh();
 const onStatus=()=>{if(!banner?.contains(button)){window.removeEventListener('mfw-release-status',onStatus);return;}refresh();};window.addEventListener('mfw-release-status',onStatus);
}

function cacheStatus(worker){
 if(!worker)return Promise.resolve(null);
 return new Promise(resolve=>{
  const channel=new MessageChannel();
  const finish=status=>{clearTimeout(timer);channel.port1.close();resolve(status);};
  const timer=setTimeout(()=>finish(null),2500);
  channel.port1.onmessage=event=>finish(event.data);
  try{worker.postMessage({type:'MF_CACHE_STATUS'},[channel.port2]);}
  catch(_){finish(null);}
 });
}

async function inspect(){
 if(!reg)return;
 const revision=++statusRevision;
 if(reg.waiting){
  paintUpdate();
  offlineState298='Actualizare disponibilă.';
 }else if(!updating){
  banner?.remove();
  banner=null;
  const result=await cacheStatus(reg.active);
  if(revision!==statusRevision)return;
  const ready=result?.release===RELEASE&&result.ready;
  setReleaseStatus(updateFailed?'failed':ready?'ready':'preparing');
  if(updateFailed){
   offlineState298=ready?'Actualizarea nu s-a descărcat complet. Versiunea curentă rămâne disponibilă offline.':'Descărcarea pentru acces offline nu s-a terminat. Încearcă din nou când ai internet.';
  }else offlineState298=ready?'Jocul este disponibil offline.':'Accesul offline se pregătește.';
 }
 offlinePaint298();
}

function watchInstall(){
 const worker=reg.installing;
 if(!worker||worker===watched)return;
 watched=worker;
 updateFailed=false;
 worker.addEventListener('statechange',()=>{
  if(worker===watched&&worker.state==='redundant'&&!reg.waiting&&!reg.installing)updateFailed=true;
  void inspect();
 });
}

function checkUpdates(){
 if(checking)return checking;
 if(!navigator.onLine)return inspect();
 updateFailed=false;
 checking=reg.update().catch(()=>{updateFailed=true;}).finally(()=>{
  checking=null;
  watchInstall();
  void inspect();
 });
 return checking;
}

window.mfSetupOffline2915=async()=>{
 if(!RELEASE||!('serviceWorker'in navigator)||!window.isSecureContext||location.protocol==='file:'){
  setReleaseStatus('unavailable');
  offlineState298='Instalarea offline nu este disponibilă în acest browser.';
  offlinePaint298();
  return;
 }
 try{
  const script=new URL('./sw.js',location.href);
  reg=await navigator.serviceWorker.register(script,{scope:new URL('./',script).href,updateViaCache:'none'});
  reg.addEventListener('updatefound',()=>{watchInstall();void inspect();});
  watchInstall();

  navigator.serviceWorker.addEventListener('controllerchange',()=>{
   if(updating&&navigator.serviceWorker.controller===requestedWorker){
    clearTimeout(updateTimer);
    const entry=new URL('index.html',reg.scope);
    if(developerUI2913)entry.searchParams.set('dev','1');
    if(new URLSearchParams(location.search).get('recovery')==='1')entry.searchParams.set('recovery','1');
    location.replace(entry.href);
   }else void inspect();
  });
  document.addEventListener('click',async event=>{
   const button=event.target.closest('[data-pwa-check]');
   if(!button||button.disabled)return;
   if(!navigator.onLine){
    offlineState298='Conectează-te la internet ca să verifici actualizările.';
    offlinePaint298();
    return;
   }
   button.disabled=true;
   try{await checkUpdates();}
   finally{button.disabled=false;}
  });
  addEventListener('online',checkUpdates);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')void checkUpdates();});
  setInterval(()=>{if(document.visibilityState==='visible')void checkUpdates();},300000);
  void inspect();
  if(reg.active)void checkUpdates();
 }catch(_){
  setReleaseStatus('unavailable');
  offlineState298='Accesul offline nu este încă pregătit.';
  offlinePaint298();
 }
};
})();
