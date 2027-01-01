/* Seven Worlds + Compact Manager: device-local presentation preference. Never reads or writes career state. */
(function(root){
 'use strict';
 const key='mf.interface.theme.v1';
 const themes=Object.freeze(['classic','modern','mobile','elite','minimal','retro','stadium','compact']);
 const names=Object.freeze(['Classic Manager','Modern Football','Mobile First','Elite Command','Minimalist Pro','Retro Football','Stadium Experience','Compact Manager']);
 const normalize=value=>themes.includes(value)?value:'modern';
 const html=root.document.documentElement;
 let current='modern',persisted=true;
 try{current=normalize(root.localStorage.getItem(key));}catch(_){persisted=false;}
 html.dataset.mfInterface=current;
 const isEnglish=()=>root.MFI18n?.getLanguage()==='en';
 function refresh(){
  if(typeof syncPrefs==='function')syncPrefs();
  const labelText=isEnglish()?'Interface theme':'Temă interfață';
  for(const select of root.document.querySelectorAll('[data-mf-interface-select]')){
   select.value=current;
   select.setAttribute('aria-label',labelText);
  }
  for(const label of root.document.querySelectorAll('[data-mf-interface-label]'))label.textContent=labelText;
  for(const status of root.document.querySelectorAll('[data-mf-interface-status]'))status.textContent=persisted?'':(isEnglish()?'Theme applied for this session only.':'Tema este aplicată doar pentru această sesiune.');
 }
 function measure(){const dock=root.document.getElementById('dock');const height=dock&&!dock.hidden?Math.ceil(dock.getBoundingClientRect().height)+16:16;html.style.setProperty('--mf-mobile-dock',height+'px');}
 function set(value){current=normalize(value);html.dataset.mfInterface=current;try{root.localStorage.setItem(key,current);persisted=true;}catch(_){persisted=false;}refresh();root.requestAnimationFrame(measure);return current;}
 function mount(host){
  const box=root.document.createElement('div');box.className='mf-interface-setting';box.dataset.mfLanguage='';
  const label=root.document.createElement('label');
  const select=root.document.createElement('select');select.dataset.mfInterfaceSelect='';
  themes.forEach((value,i)=>{const option=root.document.createElement('option');option.value=value;option.textContent=names[i];select.append(option);});
  const text=root.document.createElement('span');text.dataset.mfInterfaceLabel='';label.append(text,select);
  const status=root.document.createElement('small');status.dataset.mfInterfaceStatus='';status.setAttribute('role','status');
  box.append(label,status);host.append(box);select.addEventListener('change',()=>set(select.value));refresh();return box;
 }
 // R21: în carieră, bara de limbă și monedă este ascunsă (css/mf-interface.css), iar alegerile apar în Meniul jocului (butonul din antet).
 // Controalele de aici doar retransmit valoarea către selectoarele originale, care își păstrează logica.
 function mountPrefs(host){
  const box=root.document.createElement('div');box.className='mf-interface-setting mf-pref-proxies';box.dataset.mfLanguage='';box.dataset.mfPrefProxy='';
  for(const [id,ro,en] of [['mf-language','Limbă','Language'],['mf-currency','Monedă','Currency']]){
   const original=root.document.getElementById(id);if(!original)continue;
   const label=root.document.createElement('label');const text=root.document.createElement('span');text.dataset.mfPrefLabel=ro+'|'+en;
   const select=root.document.createElement('select');select.dataset.mfPrefFor=id;
   for(const option of original.options){const copy=root.document.createElement('option');copy.value=option.value;copy.textContent=option.textContent;select.append(copy);}
   select.value=original.value;
   select.addEventListener('change',()=>{original.value=select.value;original.dispatchEvent(new root.Event('change',{bubbles:true}));root.queueMicrotask(syncPrefs);});
   label.append(text,select);box.append(label);
  }
  host.append(box);syncPrefs();return box;
 }
 function syncPrefs(){
  for(const select of root.document.querySelectorAll('[data-mf-pref-for]')){const original=root.document.getElementById(select.dataset.mfPrefFor);if(original&&select.value!==original.value)select.value=original.value;}
  for(const label of root.document.querySelectorAll('[data-mf-pref-label]')){const [ro,en]=label.dataset.mfPrefLabel.split('|');label.textContent=isEnglish()?en:ro;}
 }
 root.MFInterface=Object.freeze({key,themes,names,normalize,get:()=>current,set,mount});
 function init(){const bar=root.document.querySelector('.mf-language-bar');if(bar)mount(bar);root.document.getElementById('mf-language')?.addEventListener('change',()=>root.queueMicrotask(refresh));const view=root.document.getElementById('view');const settings=()=>{const panel=view?.querySelector('.perf29panel');if(panel&&!panel.querySelector('[data-mf-interface-select]'))mount(panel);if(panel&&!panel.querySelector('[data-mf-pref-proxy]'))mountPrefs(panel);};if(view&&root.MutationObserver)new root.MutationObserver(settings).observe(view,{childList:true,subtree:true});settings();const dock=root.document.getElementById('dock');if(dock&&root.ResizeObserver)new root.ResizeObserver(measure).observe(dock);root.addEventListener('resize',measure);measure();}
 if(root.document.readyState==='loading')root.document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
