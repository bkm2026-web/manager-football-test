/* R25.10.3.2 — compact careers and global presentation controls.
 * Source selects keep their existing handlers. This module never accesses saves. */
(function (root) {
 'use strict';
 const doc=root.document;
 if (!doc || root.MFWStartWorkspace) return;
 const english=()=>root.MFI18n?.getLanguage()==='en';
 const tr=(ro,en)=>english()?en:ro;
 const proxies=new WeakMap();
 let scheduled=false, activePicker=null, initialized=false, activeSettings=null,measureFrame=0,recoveryImportOpened=false;
 const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
 const setAttr=(node,name,value)=>{if(node.getAttribute(name)!==value)node.setAttribute(name,value);};
 function labelFor(select) {
  if(select.id==='mf-language')return tr('Limbă','Language');
  if(select.id==='mf-currency')return tr('Monedă','Currency');
  return tr('Temă interfață','Interface theme');
 }
 // FR03C: coalesce viewport storms; keep explicit refresh synchronous.
 function scheduleMeasure(){if(!measureFrame)measureFrame=root.requestAnimationFrame(()=>{measureFrame=0;measure();});}
 function measure() {
  if(measureFrame){root.cancelAnimationFrame(measureFrame);measureFrame=0;}
  const bar=doc.querySelector('.mf-language-bar');
  if(bar){const height=Math.ceil(bar.getBoundingClientRect().height);if(height>0){const value=height+'px',style=doc.documentElement.style;if(style.getPropertyValue('--r251032-preferences-height')!==value)style.setProperty('--r251032-preferences-height',value);}}
 }
 function sync(select,button) {
  const label=labelFor(select),selected=select.selectedOptions[0]?.textContent.trim()||'';
  const value=button.querySelector('[data-r251032-value]');
  if(value.textContent!==selected)value.textContent=selected;
  if(button.disabled!==select.disabled)button.disabled=select.disabled;
  setAttr(button,'aria-label',label+': '+selected);
  if(button.title!==label+': '+selected)button.title=label+': '+selected;
  const themeLabel=select.closest('label')?.querySelector('[data-mf-interface-label]');
  if(themeLabel&&themeLabel.textContent!==label)themeLabel.textContent=label;
 }
 function focusSettingsReturn(button){
  const candidates=[button,doc.querySelector('#r23-panel [data-mfw-cx4-career-settings]'),doc.querySelector('#r23-panel [data-mfw128-shortcut="main"]'),doc.querySelector('[data-mfw-cx4-settings-launch]'),...doc.querySelectorAll('.mf-language-bar [data-r251032-global-select]')];
  const target=candidates.find(b=>b?.isConnected&&b.getClientRects().length&&!b.disabled);
  if(target?.getClientRects().length)target.focus({preventScroll:true});
 }
 function closePicker(restore=true) {
  if(!activePicker)return;
  const {dialog,button}=activePicker;
  activePicker=null;
  button.setAttribute('aria-expanded','false');
  if(dialog.open)dialog.close();
  dialog.remove();
  if(restore)focusSettingsReturn(button);
 }
 function openPicker(select,button) {
  closePicker(false);
  const dialog=doc.createElement('dialog');
  dialog.className='r251032-global-picker';dialog.dataset.r251041Select=select.id;
  dialog.dataset.mfLanguage='';
  const header=doc.createElement('header'),title=doc.createElement('h2'),back=doc.createElement('button');
  title.id='r251032-global-picker-title';title.textContent=labelFor(select);
  dialog.setAttribute('aria-labelledby',title.id);
  back.type='button';back.className='r251032-picker-close';back.textContent=tr('Închide','Close');
  back.addEventListener('click',()=>closePicker());header.append(title,back);
  const choices=doc.createElement('div');choices.className='r251032-global-options';
  choices.setAttribute('role','group');choices.setAttribute('aria-label',labelFor(select));
  const buttons=[];
  for(const option of select.options){
   const choice=doc.createElement('button');choice.type='button';choice.className='r251032-global-option';
   choice.dataset.r251032Value=option.value;choice.textContent=option.textContent;
   choice.disabled=option.disabled || !!option.closest('optgroup')?.disabled;
   choice.setAttribute('aria-pressed',String(option.selected));
   if(select.matches('[data-mf-interface-select]'))choice.dataset.themePreview=option.value;
   choice.addEventListener('click',()=>{
    const changed=select.value!==option.value;
    select.value=option.value;
    closePicker(false);
    if(changed){select.dispatchEvent(new root.Event('input',{bubbles:true}));select.dispatchEvent(new root.Event('change',{bubbles:true}));}
    schedule();
    root.queueMicrotask(()=>focusSettingsReturn(button));
   });
   choices.append(choice);buttons.push(choice);
  }
  if(buttons.length>12){
   const search=doc.createElement('input');search.type='search';search.placeholder=tr('Caută opțiunea','Search options');search.setAttribute('aria-label',search.placeholder);
   search.addEventListener('input',()=>{const query=search.value.toLocaleLowerCase();buttons.forEach(b=>b.hidden=!b.textContent.toLocaleLowerCase().includes(query));});
   dialog.append(header,search,choices);
  }else dialog.append(header,choices);
  choices.addEventListener('keydown',event=>{
   const keys=['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(event.key))return;
   const visible=buttons.filter(b=>!b.disabled&&!b.hidden),current=visible.indexOf(doc.activeElement);
   if(!visible.length)return;event.preventDefault();
   const forward=event.key==='ArrowDown'||event.key==='ArrowRight';
   const index=event.key==='Home'?0:event.key==='End'?visible.length-1:(current+(forward?1:-1)+visible.length)%visible.length;
   visible[index].focus();
  });
  dialog.addEventListener('cancel',event=>{event.preventDefault();closePicker();});
  dialog.addEventListener('close',()=>{if(activePicker?.dialog===dialog)closePicker();});
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closePicker();});
  doc.body.append(dialog);activePicker={dialog,button};button.setAttribute('aria-expanded','true');dialog.showModal();
  (buttons.find(b=>b.getAttribute('aria-pressed')==='true'&&!b.disabled)||buttons.find(b=>!b.disabled)||back).focus({preventScroll:true});
 }
 function closeSettings(restore=true){
  if(!activeSettings)return;
  const {dialog,button}=activeSettings;activeSettings=null;
  button?.setAttribute('aria-expanded','false');
  if(dialog.open)dialog.close();dialog.remove();
  if(restore)focusSettingsReturn(button);
 }
 function openSettings(button){
  closePicker(false);closeSettings(false);
  const selects=[...doc.querySelectorAll('.mf-language-bar select')];
  if(!selects.length)return;
  const dialog=doc.createElement('dialog');dialog.className='r251032-global-picker mfw-cx4-settings';dialog.dataset.mfwCx4Settings='';
  dialog.dataset.mfLanguage='';dialog.setAttribute('aria-label',tr('Setări','Settings'));
  const head=doc.createElement('header'),title=doc.createElement('h2'),back=doc.createElement('button');
  title.textContent=tr('Setări','Settings');back.type='button';back.className='r251032-picker-close';back.textContent=tr('Închide','Close');head.append(title,back);
  const list=doc.createElement('div');list.className='r251032-global-options mfw-cx4-settings-list';
  for(const select of selects){
   const row=doc.createElement('button'),label=doc.createElement('span'),value=doc.createElement('b'),end=doc.createElement('i');
   row.type='button';row.className='r251032-global-option';row.dataset.mfwCx4SettingsRow=select.id;row.disabled=select.disabled;label.textContent=labelFor(select);value.textContent=select.selectedOptions[0]?.textContent.trim()||'—';end.textContent='›';end.setAttribute('aria-hidden','true');
   row.append(label,value,end);row.addEventListener('click',()=>{closeSettings(false);openPicker(select,button);});list.append(row);
  }
  dialog.append(head,list);back.addEventListener('click',()=>closeSettings());
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeSettings();});
  dialog.addEventListener('close',()=>{if(activeSettings?.dialog===dialog)closeSettings();});
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSettings();});
  doc.body.append(dialog);activeSettings={dialog,button};button?.setAttribute('aria-expanded','true');dialog.showModal();(list.querySelector('button:not(:disabled)')||back).focus({preventScroll:true});
 }
 function compactPreferences(){
  const bar=doc.querySelector('.mf-language-bar');if(!bar)return;
  let launch=bar.querySelector('[data-mfw-cx4-settings-launch]');
  if(!launch){launch=doc.createElement('button');launch.type='button';launch.className='r251032-global-trigger mfw-cx4-settings-launch';launch.dataset.mfwCx4SettingsLaunch='';launch.setAttribute('aria-haspopup','dialog');launch.setAttribute('aria-expanded','false');launch.addEventListener('click',()=>openSettings(launch));bar.append(launch);}
  const title=tr('Setări','Settings'),language=doc.getElementById('mf-language')?.value?.toUpperCase()||'',currency=doc.getElementById('mf-currency')?.value||'';
  const label=title+' · '+[language,currency].filter(Boolean).join(' / ');
  if(launch.textContent!==label)launch.textContent=label;
  setAttr(launch,'aria-label',title);
 }
 function enhanceSelect(select) {
  let button=proxies.get(select);
  if(button?.isConnected){sync(select,button);return;}
  if(!select.id)select.id='mf-interface-theme';
  select.classList.add('r251032-global-native');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  button=doc.createElement('button');button.type='button';button.className='r251032-global-trigger';
  button.dataset.r251032GlobalSelect=select.id;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
  const value=doc.createElement('span');value.dataset.r251032Value='';
  const arrow=doc.createElement('span');arrow.className='r251032-picker-chevron';arrow.textContent='⌄';arrow.setAttribute('aria-hidden','true');button.append(value,arrow);
  select.after(button);proxies.set(select,button);button.addEventListener('click',()=>openPicker(select,button));select.addEventListener('change',schedule);sync(select,button);
  const label=select.closest('label')||doc.querySelector('label[for="'+select.id+'"]');
  if(label){button.id=select.id+'-picker';if(label.htmlFor)label.htmlFor=button.id;}
 }
 // FR03A: a collapsed optional subsection of the existing help dialog.
 function deviceControls(body){
  const device=root.MFWDevice;if(!device||!body)return;
  let section=body.querySelector('[data-fr03-device]');
  if(!section){
   section=doc.createElement('details');section.dataset.fr03Device='';
   const heading=doc.createElement('summary');heading.dataset.fr03DeviceTitle='';
   const installStatus=doc.createElement('p');installStatus.className='r23-note';installStatus.dataset.fr03InstallStatus='';installStatus.setAttribute('role','status');
   const install=doc.createElement('button');install.type='button';install.className='r23-btn';install.dataset.fr03Install='';install.addEventListener('click',()=>{void device.install();});
   const storageStatus=doc.createElement('p');storageStatus.className='r23-note';storageStatus.dataset.fr03StorageStatus='';storageStatus.setAttribute('role','status');
   const persist=doc.createElement('button');persist.type='button';persist.className='r23-btn';persist.dataset.fr03Persist='';persist.addEventListener('click',()=>{void device.persist();});
   section.append(heading,installStatus,install,storageStatus,persist);body.append(section);
   section.addEventListener('toggle',()=>{if(section.open)void device.inspect();});
  }
  const state=device.status();
  setText(section.querySelector('[data-fr03-device-title]'),tr('Aplicație și stocare','App and storage'));
  const message=state.standalone?tr('MFW rulează ca aplicație instalată.','MFW is running as an installed app.'):state.installed?tr('Instalarea a fost confirmată de browser.','Installation was confirmed by the browser.'):state.installing?tr('Confirmă instalarea în browser.','Confirm installation in the browser.'):state.installState==='accepted'?tr('Cererea de instalare a fost acceptată.','Installation request was accepted.'):state.installState==='dismissed'?tr('Instalarea a fost anulată. Poți continua în browser.','Installation was cancelled. You can continue in the browser.'):state.installState==='failed'?tr('Instalarea nu a fost confirmată. Folosește meniul browserului dacă este disponibilă.','Installation was not confirmed. Use the browser menu if available.'):state.installAvailable?tr('Instalează MFW direct pe acest dispozitiv.','Install MFW directly on this device.'):tr('Pentru instalare, folosește opțiunea Instalare / Adaugă pe ecranul de pornire din meniul browserului, dacă este disponibilă.','To install, use Install / Add to Home Screen in the browser menu, if available.');
  setText(section.querySelector('[data-fr03-install-status]'),message);
  const install=section.querySelector('[data-fr03-install]');setText(install,tr('Instalează MFW','Install MFW'));const hideInstall=!state.installAvailable&&!state.installing;if(install.hidden!==hideInstall)install.hidden=hideInstall;if(install.disabled!==!state.installAvailable)install.disabled=!state.installAvailable;
  const descriptions={unknown:tr('Protecția stocării locale nu a fost verificată.','Local storage protection has not been checked.'),granted:tr('Browserul a acordat stocare persistentă. Păstrează și un backup extern.','Browser granted persistent storage. Keep an external backup too.'),bestEffort:tr('Stocarea locală poate fi eliberată de browser. Păstrează un backup.','The browser may reclaim local storage. Keep a backup.'),denied:tr('Browserul nu a acordat stocare persistentă. Păstrează un backup.','Browser did not grant persistent storage. Keep a backup.'),unavailable:tr('Protecția persistentă nu a putut fi confirmată. Păstrează un backup.','Persistent protection could not be confirmed. Keep a backup.')};
  setText(section.querySelector('[data-fr03-storage-status]'),descriptions[state.storageState]||descriptions.unknown);
  const persist=section.querySelector('[data-fr03-persist]');setText(persist,state.storageBusy?tr('Se verifică…','Checking…'):tr('Protejează stocarea locală','Protect local storage'));const hidePersist=!state.canPersist&&!state.storageBusy;if(persist.hidden!==hidePersist)persist.hidden=hidePersist;if(persist.disabled!==!state.canPersist)persist.disabled=!state.canPersist;
 }
 // R22 continuity: explicit historical recovery, never a new current-career engine.
 function legacyRecoveryControls(body){
  if(!body)return;
  let section=body.querySelector('[data-mfw-r22-recovery]');
  if(!section){
   section=doc.createElement('section');section.dataset.mfwR22Recovery='';
   const heading=doc.createElement('h3');heading.dataset.mfwR22Title='';
   const note=doc.createElement('p');note.className='r23-note';note.dataset.mfwR22Note='';
   const link=doc.createElement('a');link.className='r23-btn';link.dataset.mfwR22Open='';link.href='./index.html?recovery=1';
   section.append(heading,note,link);body.append(section);
  }
  setText(section.querySelector('[data-mfw-r22-title]'),tr('Cariere din versiunile anterioare (R22)','Careers from older versions (R22)'));
  setText(section.querySelector('[data-mfw-r22-note]'),tr('Sloturile noi sunt separate: o carieră R22 nu este convertită automat. Verifică și exportă salvările vechi în modul de recuperare. Deschiderea acestuia poate actualiza salvarea istorică prin rutina existentă; păstrează o copie de siguranță. Poți roti telefonul în portrait pentru export. Nu șterge datele site-ului.','The new slots are separate: an R22 career is not automatically converted. Check and export older saves in recovery mode. Opening it may update a historical save through the existing load routine; keep a backup. You can rotate to portrait for export. Do not clear site data.'));
  setText(section.querySelector('[data-mfw-r22-open]'),tr('Deschide recuperarea R22','Open R22 recovery'));
 }
 function legacyRecoveryReturn(){
  if(new URLSearchParams(root.location.search).get('recovery')!=='1')return;
  // The legacy preferences bar is hidden while #top is active.
  // Keep one return control in whichever header is actually in use.
  const host=doc.querySelector('#top:not([hidden])')||doc.querySelector('.mf-language-bar');if(!host)return;
  let back=doc.querySelector('[data-mfw-r22-return]');
  if(!back){
   back=doc.createElement('button');back.type='button';back.className='r251032-global-trigger';back.dataset.mfwR22Return='';back.dataset.mfStatic='';
   back.addEventListener('click',async()=>{
    if(back.disabled)return;
    if(!root.confirm(tr('Revii la MFW actual? Carierele R22 rămân separate.','Return to current MFW? R22 careers remain separate.')))return;
    back.disabled=true;
    try{
     if(root.mfCanPlay2915?.())await root.mfAwaitLocal2915?.();
     root.location.assign('./index.html');
    }catch(_){back.disabled=false;root.alert(tr('Salvarea R22 nu a fost confirmată. Exportă copia și reîncearcă.','The R22 save could not be confirmed. Export a copy and retry.'));}
   });
  }
  let exportButton=doc.querySelector('[data-mfw-r22-export]');
  if(!exportButton){
   exportButton=doc.createElement('button');exportButton.type='button';
   exportButton.className='r251032-global-trigger';
   exportButton.dataset.mfwR22Export='';exportButton.dataset.mfStatic='';
   // Route through the existing legacy file preparation/download/slot selector.
   exportButton.dataset.transfer2912='export';
  }
  let importButton=doc.querySelector('button[data-mfw-r22-import]');
  if(!importButton){
   importButton=doc.createElement('button');importButton.type='button';
   importButton.className='r251032-global-trigger';
   importButton.dataset.mfwR22Import='';importButton.dataset.mfStatic='';
   // Keep the existing preview, destination and overwrite confirmation flow.
   importButton.dataset.transfer2912='import';
  }
  if(exportButton.parentElement!==host)host.append(exportButton);
  if(importButton.parentElement!==host)host.append(importButton);
  if(back.parentElement!==host)host.append(back);
  const ready=root.mfRecoveryReady2915?.()===true;
  if(importButton.disabled!==!ready)importButton.disabled=!ready;
  if(exportButton.disabled!==!ready)exportButton.disabled=!ready;
  setText(exportButton,tr('Exportă R22','Export R22'));
  const exportLabel=tr('Exportă cariera R22','Export R22 career');
  exportButton.title=exportLabel;setAttr(exportButton,'aria-label',exportLabel);
  setText(importButton,tr('Importă R22','Import R22'));
  const importLabel=tr('Importă cariera R22','Import R22 career');
  importButton.title=importLabel;setAttr(importButton,'aria-label',importLabel);
  setText(back,tr('MFW actual','Current MFW'));
  const label=tr('Revino la MFW actual','Return to current MFW');
  back.title=label;setAttr(back,'aria-label',label);
 }
 function requestedRecoveryImport(){
  if(recoveryImportOpened||!root.mfRecoveryReady2915?.())return;
  const url=new URL(root.location.href);
  if(url.searchParams.get('recovery')!=='1'||url.searchParams.get('transfer')!=='import'||typeof root.openTransfer2912!=='function'||doc.querySelector('dialog[open]'))return;
  const dialog=root.openTransfer2912('import');
  if(!dialog?.open)return;
  recoveryImportOpened=true;
  // The explicit link opens a preview once. Selecting and saving stay manual.
  url.searchParams.delete('transfer');
  root.history.replaceState(root.history.state,'',url.href);
 }
 function compactEntry() {
  const entry=doc.getElementById('r23-entry');if(!entry)return;
  entry.classList.add('r251032-entry');
  for(const card of entry.querySelectorAll('.r23-slot-card')){
   const saved=card.classList.contains('r249-saved'),empty=card.classList.contains('r249-empty');
   const primary=card.querySelector('[data-r23-slot]'),manage=card.querySelector('[data-r23-manage-slot]');
   const name=card.querySelector('h3');
   const kicker=card.querySelector('.r23-kicker');
   if(name && kicker && !card.querySelector('.r251032-slot-heading')){
    const heading=doc.createElement('div');heading.className='r251032-slot-heading';name.before(heading);heading.append(name,kicker);
   }
   if(empty && name){const text=tr('Carieră nouă','New career');if(name.textContent!==text)name.textContent=text;}
   if(primary){const text=saved?tr('Continuă','Continue'):empty?tr('Creează','Create'):tr('Verifică','Check');if(primary.textContent!==text)primary.textContent=text;primary.setAttribute('aria-label',text+' · '+(name?.textContent||''));}
   if(manage){const text=saved?tr('Gestionează','Manage'):tr('Restaurează','Restore');if(manage.textContent!==text)manage.textContent=text;manage.setAttribute('aria-label',text+' · '+(name?.textContent||''));}
   for(const br of card.querySelectorAll('.r23-note br'))br.replaceWith(doc.createTextNode(' · '));
   for(const node of card.querySelectorAll('h3,.r23-note,.r23-slot-next'))node.title=node.textContent.trim();
  }
  const help=entry.querySelector('.r24112-entry-help');
  if(help){
   const release=root.MFWRelease, state=release?.status();
   const text=state?.waiting?tr('Actualizare MFW','MFW update'):tr('Salvări și recuperare','Saves & recovery');
   if(help.textContent!==text)help.textContent=text;
   const dialog=help.closest('.r249-careers')?.querySelector('dialog.r24112-menu-dialog');
   const body=dialog?.querySelector('.r24112-dialog-content');
   if(release){
    if(body){
     let area=body.querySelector('[data-r25105-release]');
     if(!area){area=doc.createElement('section');area.dataset.r25105Release='';const status=doc.createElement('p');status.className='r23-note';status.dataset.r25105Status='';status.setAttribute('role','status');const action=doc.createElement('button');action.type='button';action.className='r23-btn';action.dataset.r25105Update='';action.addEventListener('click',async()=>{const current=release.status();if(current.waiting){dialog.close();await release.apply();}else{await release.check();}schedule();});area.append(status,action);body.append(area);}
     const states={ready:tr('MFW este disponibil offline.','MFW is ready offline.'),preparing:tr('Accesul offline se pregătește.','Offline access is being prepared.'),checking:tr('Se verifică actualizările…','Checking for updates…'),waiting:tr('Versiune MFW nouă disponibilă. Exportă o copie înainte de actualizare.','A new MFW version is available. Export a backup before updating.'),applying:tr('Se actualizează MFW…','Updating MFW…'),failed:tr('Actualizarea nu s-a confirmat. Verifică salvările și reîncearcă.','Update not confirmed. Check backups and retry.'),locked:tr('Închide celelalte file MFW și reîncearcă.','Close other MFW tabs and retry.'),busy:tr('Închide ferestrele deschise și reîncearcă.','Close open dialogs and retry.'),offline:tr('Ești offline. Verifică actualizările când ai internet.','You are offline. Check for updates when connected.'),unavailable:tr('Instalarea offline nu este disponibilă momentan. Salvările locale nu sunt modificate.','Offline installation is currently unavailable. Local saves are unchanged.')};
     setText(area.querySelector('[data-r25105-status]'),states[state.state]||states.preparing);
     const action=area.querySelector('[data-r25105-update]');setText(action,state.waiting?tr('Actualizează MFW','Update MFW'):tr('Verifică actualizări','Check updates'));const disabled=state.updating||state.state==='checking';if(action.disabled!==disabled)action.disabled=disabled;
    }
   }
   legacyRecoveryControls(body);
   deviceControls(body);
  }
 }
 function refresh() {
  scheduled=false;
  doc.body?.classList.add('r251032-start-enabled');
  for(const select of doc.querySelectorAll('.mf-language-bar select'))enhanceSelect(select);
  compactPreferences();compactEntry();legacyRecoveryReturn();requestedRecoveryImport();measure();
 }
 function schedule(){if(!scheduled){scheduled=true;root.queueMicrotask(refresh);}}
 function init(){
  if(initialized)return;initialized=true;refresh();
  const entry=doc.getElementById('r23-entry'),bar=doc.querySelector('.mf-language-bar');
  if(entry)new root.MutationObserver(schedule).observe(entry,{childList:true});
  if(new URLSearchParams(root.location.search).get('recovery')==='1'){
   const top=doc.getElementById('top');
   if(top)new root.MutationObserver(schedule).observe(top,{attributes:true,attributeFilter:['hidden'],childList:true});
  }
  if(bar){
   new root.MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('select,.mf-interface-setting')||n.querySelector('select')))))schedule();}).observe(bar,{childList:true,subtree:true});
   if(root.ResizeObserver)new root.ResizeObserver(scheduleMeasure).observe(bar);
  }
  new root.MutationObserver(schedule).observe(doc.documentElement,{attributes:true,attributeFilter:['lang','data-mf-interface']});
  doc.addEventListener('change',event=>{if(event.target.closest?.('.mf-language-bar'))schedule();});
  root.addEventListener('resize',scheduleMeasure,{passive:true});root.addEventListener('mfw-release-status',schedule);root.addEventListener('mfw-device-status',schedule);root.addEventListener('mfw-r22-ready',schedule);
 }
 root.MFWStartWorkspace=Object.freeze({refresh,closePicker,openSettings,closeSettings});
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
