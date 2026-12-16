/* MF 2.9.17: one writer per browser, safe save drain, explicit PWA updates. */
(() => {
'use strict';
const RELEASE=document.querySelector('meta[name="mf-release"]')?.content;
const LOCK='manager-fotbal-e12-writer', LEASE='mf-writer2915-lease';
let writer=false, leaseToken=null, updating=false, booted=false, reg=null, banner=null, updateTimer=null;
let watched=null, requestedWorker=null, checking=null, updateFailed=false, statusRevision=0;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// A current career must never hide the lock warning behind the legacy #view.
// A modal keeps navigation and old forms inaccessible, without discarding the
// last confirmed copy held by the current career. Portrait gating still applies.
const words=(ro,en)=>window.MFI18n?.getLanguage()==='en'?en:ro;
function showBlocked(text){
  if(!recoveryMode){
    let node=document.getElementById('mfw-writer-block');
    if(!node){
      node=document.createElement('dialog');node.id='mfw-writer-block';node.className='r25108-lock-dialog';node.setAttribute('aria-labelledby','mfw-writer-title');node.setAttribute('aria-describedby','mfw-writer-message');
      node.addEventListener('cancel',e=>e.preventDefault());
      const h=document.createElement('h2');h.id='mfw-writer-title';h.textContent='MFW - Manager Football World';
      const msg=document.createElement('p');msg.id='mfw-writer-message';msg.setAttribute('role','alert');
      const actions=document.createElement('div');actions.className='r25108-lock-actions';
      const retry=document.createElement('button');retry.type='button';retry.className='r23-btn';retry.textContent=words('Reîncearcă','Retry');retry.onclick=()=>location.reload();actions.append(retry);
      if(window.MFWCareerBackup?.available()){
        const backup=document.createElement('button');backup.type='button';backup.className='r23-btn';backup.textContent=words('Exportă copia deschisă','Export open copy');backup.onclick=()=>{if(!window.MFWCareerBackup.export())msg.textContent=words('Exportul nu a reușit. Nu șterge datele browserului.','Export failed. Do not clear browser data.');};actions.append(backup);
      }
      node.append(h,msg,actions);document.body.append(node);
    }
    node.querySelector('#mfw-writer-message').textContent=text;
    for(const id of ['r23-entry','r23-panel']){const el=document.getElementById(id);if(el)el.inert=true;}
    for(const d of document.querySelectorAll('dialog[open]'))if(d!==node&&d.id!=='mf-landscape-gate')try{d.close();}catch(_){}
    if(!node.open)node.showModal();
    const gate=document.getElementById('mf-landscape-gate');if(gate?.open){gate.close();gate.showModal();}
    return;
  }
  const node=document.createElement('section');node.className='panel';node.setAttribute('role','alert');
  const h=document.createElement('h2');h.textContent='MFW - Manager Football World';const msg=document.createElement('p');msg.textContent=text;
  const retry=document.createElement('button');retry.type='button';retry.className='btn big';retry.textContent=words('Reîncearcă','Retry');retry.onclick=()=>location.reload();node.append(h,msg,retry);
  if(booted&&state){const exportBtn=document.createElement('button');exportBtn.className='btn ghost big';exportBtn.textContent=words('Exportă progresul din această filă','Export progress from this tab');exportBtn.onclick=()=>downloadCareer();node.append(exportBtn);}
  document.getElementById('top').hidden=true;document.getElementById('dock').hidden=true;document.getElementById('view').replaceChildren(node);
  for(const d of document.querySelectorAll('dialog[open]'))try{d.close();}catch(_){}
}
// FR03A: browser-managed installation and optional persistent local storage.
function createDeviceControls({storage,standalone,notify}){
 let promptEvent=null,installed=false,installing=false,installState='idle',storageState=typeof storage?.persisted==='function'?'unknown':'unavailable',storageBusy=false,inspection=0;
 const status=()=>Object.freeze({standalone:standalone(),installed,installAvailable:!!promptEvent&&!installed&&!standalone()&&!installing,installing,installState,storageState,storageBusy,canPersist:typeof storage?.persist==='function'&&storageState!=='granted'&&!storageBusy});
 function offer(event){event.preventDefault();if(!installed){promptEvent=event;installState='idle';notify();}}
 function didInstall(){installed=true;promptEvent=null;installState='accepted';notify();}
 async function install(){
  if(!status().installAvailable)return false;
  const event=promptEvent;promptEvent=null;installing=true;installState='prompting';notify();
  try{
   const result=await event.prompt(),choice=result?.outcome?result:await event.userChoice;
   if(!installed)installState=choice?.outcome==='accepted'?'accepted':choice?.outcome==='dismissed'?'dismissed':'failed';
   return installed||installState==='accepted';
  }catch(_){if(!installed)installState='failed';return installed;}
  finally{installing=false;notify();}
 }
 async function inspect(){
  if(storageBusy||typeof storage?.persisted!=='function')return storageState;
  const rev=++inspection;
  try{const granted=await storage.persisted();if(rev===inspection&&!storageBusy){storageState=granted?'granted':'bestEffort';notify();}}
  catch(_){if(rev===inspection&&!storageBusy){storageState='unavailable';notify();}}
  return storageState;
 }
 async function persist(){
  if(!status().canPersist)return false;
  inspection++;storageBusy=true;notify();
  try{const granted=await storage.persist();storageState=granted?'granted':'denied';return !!granted;}
  catch(_){storageState='unavailable';return false;}
  finally{storageBusy=false;notify();}
 }
 return Object.freeze({status,offer,didInstall,install,inspect,persist});
}
const standaloneMedia=window.matchMedia?.('(display-mode: standalone)');
let deviceStorage;try{deviceStorage=navigator.storage;}catch(_){}
const device=createDeviceControls({storage:deviceStorage,standalone:()=>standaloneMedia?.matches===true||navigator.standalone===true,notify:()=>window.dispatchEvent?.(new Event('mfw-device-status'))});
window.MFWDevice=Object.freeze({status:device.status,install:device.install,inspect:device.inspect,persist:device.persist});
window.addEventListener?.('beforeinstallprompt',device.offer);
window.addEventListener?.('appinstalled',device.didInstall);
const deviceModeChanged=()=>window.dispatchEvent?.(new Event('mfw-device-status'));
if(standaloneMedia?.addEventListener)standaloneMedia.addEventListener('change',deviceModeChanged);else standaloneMedia?.addListener?.(deviceModeChanged);

const otherTab=()=>words('Jocul este deschis în altă filă sau accesul la salvări a expirat. Închide celelalte file și reîncearcă.','MFW is open in another tab or save access has expired. Close other tabs and retry.');
function lose(){if(!writer)return;writer=false;if(recoveryMode)try{pauseAuto23(false);stopReplay();}catch(_){}showBlocked(otherTab());}
function lease(){try{return JSON.parse(localStorage.getItem(LEASE)||'null');}catch(_){return null;}}
function leaseOwn(){if(!leaseToken)return true;const l=lease();return l?.token===leaseToken&&l.until>Date.now();}
window.mfCanPlay2915=()=>{if(writer&&!leaseOwn())lose();return writer&&!updating;};
window.mfAssertWriter2915=()=>{if(!writer||!leaseOwn()){lose();throw Error('Salvarea este blocată în această filă.');}};
const recoveryMode=new URLSearchParams(location.search).get('recovery')==='1';
// Recovery import may open its preview only after the historical slots have loaded.
window.mfRecoveryReady2915=()=>recoveryMode&&booted&&window.mfCanPlay2915();
async function begin(){writer=true;try{if(!recoveryMode&&typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('mfw-writer-ready'));if(recoveryMode){await bootE12();booted=true;if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('mfw-r22-ready'));}}catch(e){writer=false;showBlocked('Jocul nu a putut citi salvările. Nu șterge datele browserului. Reîncearcă.');throw e;}}
window.mfBoot2915=async()=>{
 if(navigator.locks?.request){try{await navigator.locks.request(LOCK,{mode:'exclusive',ifAvailable:true},async lock=>{if(!lock){showBlocked(otherTab());return;}await begin();await new Promise(()=>{});});}catch(e){writer=false;showBlocked(words('Nu am putut obține acces exclusiv la salvări. Reîncearcă.','Could not obtain exclusive save access. Retry.'));}return;}
 // Older browsers: advisory lease. Never silently take over a live lease.
 try{const old=lease();if(old&&old.until>Date.now()){showBlocked(otherTab());return;}leaseToken=(crypto.randomUUID?.()||Date.now()+':'+Math.random());localStorage.setItem(LEASE,JSON.stringify({token:leaseToken,until:Date.now()+120000}));await wait(100);if(!leaseOwn()){showBlocked(otherTab());return;}await begin();
 const refresh=()=>{if(!writer)return;if(!leaseOwn()){lose();return;}try{localStorage.setItem(LEASE,JSON.stringify({token:leaseToken,until:Date.now()+120000}));}catch(_){lose();}};
 setInterval(refresh,20000);window.addEventListener('storage',e=>{if(e.key===LEASE&&!leaseOwn())lose();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});window.addEventListener('pageshow',refresh);window.addEventListener('pagehide',e=>{if(!e.persisted&&writer&&(!recoveryMode&&!window.MFWCareerStorageStatus?.pending()||recoveryMode&&!savePending176.size&&!saveSnapshots177.size&&!saveQueues176.size)&&leaseOwn())try{localStorage.removeItem(LEASE);writer=false;}catch(_){}});
 }catch(_){writer=false;showBlocked(words('Stocarea necesară protecției salvărilor nu este disponibilă. Reîncearcă într-un browser compatibil.','Storage for save protection is unavailable. Retry in a compatible browser.'));}
};
// Flush until quiescent, including new work queued during an earlier snapshot.
window.mfAwaitLocal2915=async(strict=true)=>{window.mfAssertWriter2915();if(!recoveryMode){await window.MFWCareerStorageStatus?.idle();window.mfAssertWriter2915();return;}for(let i=0;i<12;i++){flushCareer176();const q=[...saveQueues176.values()];if(q.length)await Promise.allSettled(q);await wait(0);if(!savePending176.size&&!saveSnapshots177.size&&!saveQueues176.size){if(strict&&saveFailures176.size)throw Error('O salvare locală nu a reușit.');window.mfAssertWriter2915();return;}}throw Error('Salvarea locală este încă în curs.');};
// The current MFW workspace owns its compact help dialog. Keep the legacy
// banner for the explicit recovery interface only. State is presentation-only.
let releaseStatus='preparing';
const notifyRelease=()=>window.dispatchEvent(new Event('mfw-release-status'));
function setReleaseStatus(value){releaseStatus=value;notifyRelease();}
// FR03B: check both before the confirmation and after draining writes.
const updateBusy=()=>!!(seasonWorker176||diagWorker29||window.MFWCareerStorageStatus?.pending()||document.body.classList.contains('r23-active')||document.querySelector('dialog[open]'));
async function applyUpdate(){
 if(updating)return false;
 if(!reg?.waiting){setReleaseStatus('preparing');return false;}
 if(!writer){setReleaseStatus('locked');return false;}
 if(updateBusy()){
  setReleaseStatus('busy');return false;
 }
 const en=window.MFI18n?.getLanguage()==='en';
 const candidate=reg.waiting;
 const message=en?'Close other MFW tabs before updating. Confirmed local progress is preserved. Continue?':'Închide celelalte file MFW înainte de actualizare. Progresul local confirmat este păstrat. Continui?';
 // The archived recovery page does not load the current manager UI.
 if(!(recoveryMode?confirm(message):await window.MFWConfirmUpdate?.(message)))return false;
 if(updating||!writer||reg.waiting!==candidate||updateBusy())return false;
 const waiting=reg.waiting;
 if(!waiting)return false;
 pauseAuto23(false);stopReplay();updating=true;setReleaseStatus('applying');
 try{
  await window.mfAwaitLocal2915();
  if(reg.waiting!==waiting)throw Error('update changed');
  // A new activity may have started while an asynchronous save drained.
  if(updateBusy()){updating=false;setReleaseStatus('busy');return false;}
  window.mfAssertWriter2915();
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

let lastUpdateCheck=-Infinity;
function automaticCheck(){
 const elapsed=Date.now()-lastUpdateCheck;
 if(!reg||updating||document.visibilityState!=='visible'||!navigator.onLine||elapsed>=0&&elapsed<300000)return;
 return checkUpdates();
}
function checkUpdates(){
 if(checking)return checking;
 if(!navigator.onLine)return inspect();
 lastUpdateCheck=Date.now();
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
  addEventListener('online',automaticCheck);
  document.addEventListener('visibilitychange',automaticCheck);
  window.addEventListener('pageshow',automaticCheck);
  setInterval(automaticCheck,300000);
  void inspect();
  if(reg.active)void automaticCheck();
 }catch(_){
  setReleaseStatus('unavailable');
  offlineState298='Accesul offline nu este încă pregătit.';
  offlinePaint298();
 }
};
})();
