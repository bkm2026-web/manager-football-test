/* DEV-05 · Draft options live only inside the open dialog. */
(function(root){
'use strict';
function mount(host,s,v,{tr,esc,euro,commit}){
 const r=root.MFWClub.communityReport(s,v);
 if(!r)return;
 const t=(ro,en)=>esc(tr(ro,en)),find=sel=>host.querySelector(sel);
 const {current,options,local,national,international}=r;
 const fmt=n=>n.toLocaleString(tr('ro-RO','en-GB'));
 const labels={off:tr('Fără','None'),bus:tr('Transport','Bus'),school:tr('Școli','Schools')};
 const groups=[[local,t('Locali','Local'),'var(--mfw-uds-link)'],[national,t('Naționali','National'),'var(--mfw-uds-text)'],[international,t('Internaționali','International'),'var(--mfw-uds-muted)']];
 let offset=0;
 const ring=groups.map(([n,,color])=>{
  const share=100*n/v.supporters;
  const arc=`<circle cx="60" cy="60" r="52" fill="none" stroke="${color}" stroke-width="9" pathLength="100" stroke-dasharray="${share} 100" stroke-dashoffset="${-offset}" />`;
  offset+=share;return arc;
 }).join('');
 const choices=(key,label,list)=>`<div class="dev05-field" role="group" aria-label="${label}"><strong>${label}</strong>
  <div>${list.map(([value,name])=>`<button type="button" data-dev05-choice="${key}" value="${value}">${esc(name)}</button>`).join('')}</div></div>`;
 const last=v.lastAttendance?.community;
 host.innerHTML=`<div class="dev05-grid">
  <div class="dev05-base">
   <div class="dev05-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-90 60 60)">${ring}</g></svg>
    <div><b>${fmt(v.supporters)}</b>${t('Suporteri','Supporters')}</div></div>
   <div>${groups.map(([n,name,color])=>`<div class="dev05-origin" style="--group:${color}">${name}<b>${fmt(n)}</b></div>`).join('')}</div>
   <div class="dev05-progress">${t('Fidelitate','Loyalty')} <b>${current.loyalty} / 100</b>
    <div><div style="width:${current.loyalty}%"></div></div></div>
  </div>
  <div class="dev05-settings">
   ${choices('passes',t('Abonamente flexibile · reducere 20%','Flexible passes · 20% off'),[0,10,20].map(n=>[n,n+'%']))}
   ${choices('outreach',t('Parteneriat local','Local partnership'),Object.entries(labels))}
  </div>
 </div>
 <div class="dev05-summary"><div aria-live="polite"></div><button type="button" data-dev05-apply></button></div>
 <details><summary>${t('Cum funcționează?','How does it work?')}</summary>
  <div class="dev05-explain"></div>
  ${last?`<p>${t('Ultimul meci acasă','Last home game')} · ${last.subscribers} ${t('abonați','pass holders')} · ${last.bus} ${t('cu autocarul','by bus')} · ${last.school} ${t('elevi','students')} · ${last.returning} ${t('reveniți','returning')}</p>`:''}
  <p>${t('Divizia și reputația atrag public național. Reputația și meciurile internaționale cresc ponderea fanilor din străinătate.','Division and reputation attract national fans. Reputation and international games increase the share of fans abroad.')}</p>
  <p>${t('Alegi ce procent din publicul obișnuit primește abonament. Plătesc la intrare, cu 20% reducere. La 10% câștigi un punct de fidelitate, la 20% câștigi două.','Choose the share of regular fans on passes. They pay 20% less at the gate. A 10% share earns one loyalty point, 20% earns two.')}</p>
  <p>${t('Localitățile vecine asigură transportul pentru cel mult 50 de fani la jumătate de tarif (+1). Cu școlile partenere intră gratuit cel mult 30 de elevi (+3). Grupurile primesc doar locuri libere și aduc puncte doar dacă intră.','Neighbouring towns provide buses for up to 50 fans at half price (+1). Partner schools bring up to 30 students for free (+3). Groups only use spare seats and earn points when admitted.')}</p>
  <p>${t('La 100 de puncte revin până la 5% spectatori în plus. Fără puncte câștigate pierzi două. Se aplică la fiecare meci acasă, inclusiv în cupe, până schimbi opțiunile.','At 100 points up to 5% more fans return. If you earn no points you lose two. Applies at every home game, including cups, until changed.')}</p>
 </details>`;
 const apply=find('[data-dev05-apply]');
 const pick=({passes,outreach})=>options.find(o=>o.passes===passes&&o.outreach===outreach);
 const active=pick(current),draft={...current};
 function show(){
  const q=pick(draft),changed=q!==active;
  for(const b of host.querySelectorAll('[data-dev05-choice]')){
   b.setAttribute('aria-pressed',String(b.value===String(draft[b.dataset.dev05Choice])));
  }
  const total=q.income+q.services,delta=total-active.income-active.services;
  const gain=q.nextLoyalty-current.loyalty;
  const group=q.outreach==='off'?'':q.outreach==='bus'?q.bus+' '+t('cu autocarul','by bus'):q.school+' '+t('elevi','students');
  find('.dev05-summary div').innerHTML=`<strong>${t('Estimare acasă','Home estimate')} · ${fmt(q.attendance)} / ${fmt(v.capacity)} · ${esc(euro(total))}${changed?' ('+(delta>0?'+':'')+esc(euro(delta))+')':''}</strong>
   <div>${q.subscribers} ${t('abonați','pass holders')} · ${group?group+' · ':''}${t('Fidelitate','Loyalty')} ${gain>0?'+':''}${gain}</div>`;
  find('.dev05-explain').textContent=tr('Meci de ligă fără bonus de derby','League match without a derby bonus')+' · '+tr('Bilete','Tickets')+' '+euro(q.income)+' · '+tr('Servicii','Services')+' '+euro(q.services)+' · '+q.partners+' '+tr('parteneri','partners')+' · '+q.returning+' '+tr('reveniți','returning');
  apply.disabled=!v.canManage||!changed;
  apply.textContent=!v.canManage?tr('Indisponibil momentan','Currently unavailable'):changed?tr('Aplică programul','Apply programme'):tr('Program actual','Current plan');
  apply.onclick=()=>{
   const warning=v.community?'':tr('Exportă o copie înainte de prima activare. Versiunile anterioare nu pot deschide această salvare.','Export a backup before first activation. Earlier versions cannot open this save.')+'\n';
   const plan=x=>x.passes+'% · '+labels[x.outreach];
   commit({type:'club-community',passes:q.passes,outreach:q.outreach,revision:s.rev},
    warning+plan(active)+' → '+plan(q)+'\n'+tr('Se aplică la următoarele meciuri acasă, inclusiv în cupe. Poți schimba programul ulterior.','Applies to future home games, including cups. You can change the programme later.'));
  };
 }
 for(const b of host.querySelectorAll('[data-dev05-choice]'))b.onclick=()=>{
  const key=b.dataset.dev05Choice;
  draft[key]=key==='passes'?Number(b.value):b.value;
  show();
 };
 const details=find('details');
 details.ontoggle=()=>{if(details.open)details.scrollIntoView({block:'nearest'});};
 show();
}
root.MFWCommunity=Object.freeze({mount});
})(globalThis);
