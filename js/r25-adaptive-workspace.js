/* R25.10.7 — adaptive presentation only; never owns a career or a game command. */
(function(root){
 'use strict';
 function classify(width,height,coarse=false){
  if(height>width)return 'portrait';
  if(height<=320||width<700)return 'mobile-compact';
  if(height<=500||width<1000)return 'mobile-extended';
  if(coarse||height<600||width<1024)return 'tablet';
  return width>=2560||width/height>=2.2&&width>=1920?'desktop-wide':'desktop';
 }
 function canSplit(profile,w,h){return (profile==='desktop'||profile==='desktop-wide')&&w>=1280&&h>=640;}
 if(typeof module==='object'&&module.exports){module.exports={classify,canSplit};return;}
 const tr=(ro,en)=>root.MFI18n?.getLanguage()==='en'?en:ro;
 const selections=new Map();let frame=0,last='',split=false,profile='';
 const coarse=root.matchMedia('(pointer: coarse)');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const tidy=n=>n?.textContent?.trim().replace(/\s+/g,' ')||'';
 function heading(p,text){p.append(el('h3','mfw-adaptive-heading',text));}
 function fact(dl,label,value){if(!label||!value)return;const row=el('div');row.append(el('dt','',label),el('dd','',value));dl.append(row);}
 function pane(cls,label){const a=el('aside','mfw-adaptive-pane '+cls);a.setAttribute('aria-label',label);return a;}
 function launch(p,d,label){if(!d?._mfwOpen)return;const b=el('button','r23-btn mfw-adaptive-open',label+' ›');b.type='button';b.setAttribute('aria-haspopup','dialog');b.addEventListener('click',()=>d._mfwOpen());p.append(b);}
 function visibleList(screen){return [...screen.querySelectorAll('.r24114-list-view > .r24114-player-table')].find(l=>!l.closest('dialog')&&l.querySelector(':scope > .r24114-list-row'));}
 function rowKey(row){return row.querySelector(':scope > dialog')?.dataset.r24112Key||'';}
 function rows(list){return [...list.querySelectorAll(':scope > .r24114-list-row')];}
 function originalLabel(b){if(!b.dataset.mfwOriginalLabel)b.dataset.mfwOriginalLabel=b.getAttribute('aria-label')||b.textContent.trim();return b.dataset.mfwOriginalLabel;}
 function clearPlayer(screen){for(const host of screen.querySelectorAll('.mfw-adaptive-player-split')){host.classList.remove('mfw-adaptive-player-split');host.querySelector(':scope > .mfw-adaptive-player-pane')?.remove();for(const b of host.querySelectorAll('.r24114-player-line[data-mfw-original-label]')){b.removeAttribute('aria-pressed');b.setAttribute('aria-label',b.dataset.mfwOriginalLabel);b.setAttribute('aria-haspopup','dialog');delete b.dataset.mfwOriginalLabel;}}}
 function paintPlayer(list,row){
  const host=list.parentElement,side=host.querySelector(':scope > .mfw-adaptive-player-pane');if(!side||!row)return false;
  const dialog=row.querySelector(':scope > .r24114-profile-dialog'),trigger=row.querySelector(':scope > .r24114-player-line');if(!dialog||!trigger)return false;
  selections.set(host.dataset.mfwAdaptiveKey,rowKey(row));
  for(const item of rows(list)){const b=item.querySelector(':scope > .r24114-player-line');if(!b)continue;const label=originalLabel(b).replace(/ · (Deschide profilul|Open profile)$/,'');b.setAttribute('aria-label',label+' · '+tr('Selectează jucătorul','Select player'));b.setAttribute('aria-pressed',String(item===row));b.removeAttribute('aria-haspopup');}
  side.replaceChildren();heading(side,tr('Profil selectat','Selected player'));const name=tidy(trigger.querySelector('[data-field=name]'))||dialog.getAttribute('aria-label');side.append(el('h2','mfw-adaptive-player-name',name));
  const dl=el('dl','mfw-adaptive-facts'),seen=new Set();
  const add=(l,v)=>{if(!l||!v||seen.has(l))return;seen.add(l);fact(dl,l,v);};
  const headers=list.querySelector(':scope > .r24114-list-heading');for(const cell of trigger.querySelectorAll('[data-field]:not([data-field=name])')){const field=cell.dataset.field;add(tidy(headers?.querySelector('[data-field="'+field+'"]')),tidy(cell));}
  // Use only existing, disclosed profile values. No additional read-model query,
  // hidden scouting attributes, cloned controls, IDs or duplicated forms.
  const overview=dialog.querySelector('.r24112-card-page');const status=overview?.querySelector('.r24121-player-readiness');if(status)side.append(el('p','mfw-adaptive-note',[tidy(status.querySelector('small')),tidy(status.querySelector('strong'))].filter(Boolean).join(' · ')));
  const identity=dialog.querySelector('.r24104-player-head');if(identity?.dataset.age)add(tr('Vârstă','Age'),identity.dataset.age);
  for(const cost of overview?.querySelectorAll('.r24104-offer-money > div')||[])add(tidy(cost.querySelector('small')),tidy(cost.querySelector('b')));
  const comparison=overview?.querySelector('.r24104-comparison');if(comparison){const parts=[...comparison.children].map(tidy).filter(Boolean);if(parts.length)side.append(el('p','mfw-adaptive-note',parts.join(' · ')));}
  const budget=overview?.querySelector('[data-r24104-budget]');if(budget)side.append(el('p','mfw-adaptive-note',tidy(budget)));
  for(const kpi of overview?.querySelectorAll('.r24104-player-kpis > div')||[])add(tidy(kpi.querySelector('small')),tidy(kpi.querySelector('b,strong')));
  for(const dt of overview?.querySelectorAll('.r24121-profile-facts dt')||[])if(dt.nextElementSibling?.matches('dd'))add(tidy(dt),tidy(dt.nextElementSibling));
  side.append(dl);launch(side,dialog,tr('Profil complet','Full profile'));return true;
 }
 function setupPlayer(screen){const list=visibleList(screen);if(!list)return;const host=list.parentElement,items=rows(list);const key=screen.dataset.r2482Screen;host.dataset.mfwAdaptiveKey=key;host.classList.add('mfw-adaptive-player-split');if(!host.querySelector(':scope > .mfw-adaptive-player-pane')){const p=pane('mfw-adaptive-player-pane',tr('Profilul jucătorului','Player profile'));p.setAttribute('aria-live','polite');host.append(p);}paintPlayer(list,items.find(r=>rowKey(r)===selections.get(key))||items[0]);}
 function selectPlayer(trigger,d){if(!split||!d.classList.contains('r24114-profile-dialog'))return false;const list=trigger.closest('.r24114-player-table'),row=trigger.closest('.r24114-list-row');if(!list?.parentElement.classList.contains('mfw-adaptive-player-split'))return false;return paintPlayer(list,row);}
 function league(screen){const host=screen.querySelector('.r24114-league-view'),d=host?.querySelector('dialog[data-r24112-key="table:position"]');if(!host||!d||host.querySelector(':scope > .mfw-adaptive-context'))return;const p=pane('mfw-adaptive-context',tr('Situație și obiectiv','Position & target'));heading(p,tr('Situația campionatului','League position'));const dl=el('dl','mfw-adaptive-facts');for(const item of d.querySelectorAll('.r24106-league-summary > div'))fact(dl,tidy(item.querySelector('small,span')),tidy(item.querySelector('b,strong')));p.append(dl);const zones=d.querySelector('.r24106-zones');if(zones)p.append(el('p','mfw-adaptive-note',tidy(zones)));host.classList.add('mfw-adaptive-league-split');host.append(p);}
 function match(screen){const host=screen.querySelector('.r24114-match-layout'),analysis=host?.querySelector('.r24102-analysis');if(!host||!analysis||host.hasAttribute('data-ax01-workspace')||host.querySelector(':scope > .mfw-adaptive-context'))return;const p=pane('mfw-adaptive-context',tr('Statistici și evenimente','Stats & events'));heading(p,tr('Statistici meci','Match stats'));const dl=el('dl','mfw-adaptive-facts');for(const metric of analysis.querySelectorAll('.r24102-metric')){const r=metric.firstElementChild,values=r?.querySelectorAll('b');if(values?.length===2)fact(dl,tidy(r.querySelector('span')),tidy(values[0])+' – '+tidy(values[1]));}p.append(dl);const timeline=analysis.querySelector('.r24102-timeline');if(timeline){heading(p,tidy(timeline.querySelector('h2')));const feed=el('ul','mfw-adaptive-events');for(const item of [...timeline.querySelectorAll(':scope > .r24102-event')].slice(0,3))feed.append(el('li','',[tidy(item.querySelector('time')),tidy(item.lastElementChild?.querySelector(':scope > small')),tidy(item.lastElementChild?.querySelector(':scope > span'))].filter(Boolean).join(' · ')));if(feed.children.length)p.append(feed);else p.append(el('p','mfw-adaptive-note',tidy(timeline.querySelector(':scope > .r23-note'))));}const d=host.querySelector('dialog[data-r24112-key="match:more"]');launch(p,d,tr('Analiză completă','Full analysis'));host.classList.add('mfw-adaptive-match-split');host.append(p);}
 function finance(screen){const host=screen.querySelector('.r24120-finance-summary'),source=screen.querySelector('[data-r2510-outlook]');if(!host||!source||host.querySelector('.mfw-adaptive-forecast'))return;const p=el('section','mfw-adaptive-forecast');heading(p,tidy(source.querySelector('h3')));const dl=el('dl','mfw-adaptive-facts');for(const dt of source.querySelectorAll('dt'))fact(dl,tidy(dt),tidy(dt.nextElementSibling));p.append(dl);for(const n of source.querySelectorAll('.r23-note'))p.append(el('p','mfw-adaptive-note',tidy(n)));host.append(p);}
 function applyPanel(panel){if(!panel)return;for(const h of panel.querySelectorAll('[data-r251032-pages]'))h._mfwAdaptiveLayout?.(split);
  const screen=panel.querySelector('.r2482-screen');if(!screen)return;
  if(!split){clearPlayer(screen);screen.querySelector('.mfw-adaptive-forecast')?.remove();for(const n of screen.querySelectorAll('.mfw-adaptive-context')){n.parentElement.classList.remove('mfw-adaptive-league-split','mfw-adaptive-match-split');n.remove();}return;}
  if(['squad','market'].includes(screen.dataset.r2482Screen))setupPlayer(screen);
  else if(screen.dataset.r2482Screen==='table')league(screen);
  else if(screen.dataset.r2482Screen==='match')match(screen);
  else if(screen.dataset.r2482Screen==='finance')screen.querySelector('.mfw-adaptive-forecast')?.remove();
 }
 function sync(){frame=0;const w=root.innerWidth,h=root.innerHeight,p=classify(w,h,coarse.matches),s=canSplit(p,w,h);const key=p+':'+s;profile=p;split=s;const html=document.documentElement;if(html.dataset.mfwLayout!==p)html.dataset.mfwLayout=p;if(html.dataset.mfwSplit!==String(s))html.dataset.mfwSplit=String(s);if(key===last)return;last=key;applyPanel(document.getElementById('r23-panel'));root.MFWWorkspace?.sync?.();}
 function schedule(){if(!frame)frame=root.requestAnimationFrame(sync);}
 root.addEventListener('resize',schedule,{passive:true});coarse.addEventListener?.('change',schedule);sync();
 root.MFWAdaptive=Object.freeze({classify,canSplit,profile:()=>profile,split:()=>split,applyPanel,selectPlayer,reset:()=>selections.clear()});
})(globalThis);
