/* DEV-04 · Founding club. Previews never post to the ledger. */
(function(root){
'use strict';
const H=root.MFWClub;
function ground(q,services){
 const tier=q.seats>=8000?3:q.seats>=2000?2:1,rows=tier+2;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const stand=(x,y,n,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
  <rect x="-2" y="${-rows*5-3}" width="${n+4}" height="${rows*5+5}" rx="3" fill="#192c30"/>
  ${repeat(rows,i=>`<path d="M0 ${-i*5-3}h${n}" stroke="${i%2?'#73ac9c':'#96cdbc'}" stroke-width="3" stroke-dasharray="4 1"/>`)}
  ${repeat(Math.floor(n/40),i=>`<path d="M${20+40*i} 0v${-rows*5-2}" stroke="#3b5756" stroke-width="4"/>`)}
  ${q.partners&&angle===0?`<rect x="${n*.36}" y="${-rows*5}" width="${n*.28}" height="${rows*5}" fill="#f1bf59"/><path d="M${n*.5} 0v${-rows*5}" stroke="#725722" stroke-width="2"/>`:''}
  ${tier===3||tier===2&&angle%180===0?`<path d="M-5 ${-rows*5-8}h${n+10}l-4 9H0Z" fill="#e1e2c7"/>`:''}
 </g>`;
 const light=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M0 0v-30" stroke="#7ea69f" stroke-width="2"/><rect x="-8" y="-35" width="16" height="7" rx="2" fill="#e4ecdb"/><path d="M-6 -31h13" stroke="white" stroke-width="4" stroke-dasharray="2 2"/></g>`;
 return `<svg viewBox="-32 -4 430 224" role="presentation" aria-hidden="true">
  <ellipse cx="180" cy="112" rx="153" ry="76" fill="#0c251f"/>
  ${tier>1?light(132,49)+light(317,107):''}
  <g transform="matrix(.96 .34 -.82 .53 135 45)">
   <rect x="-42" y="-41" width="276" height="204" rx="34" fill="#3c6357"/>
   <rect x="-42" y="-48" width="276" height="204" rx="34" fill="#80998a"/>
   <rect x="-36" y="-42" width="264" height="192" rx="30" fill="#1e4542"/>
   <rect x="-8" y="-8" width="208" height="124" rx="6" fill="#247950"/>
   ${repeat(6,i=>`<rect x="${32*i}" width="16" height="108" fill="#329862"/>`)}
   <g stroke="#ebf6e5" stroke-width="1.5" fill="none">
    <path d="M0 0H192V108H0ZM96 0V108M0 22H30V86H0M192 22H162V86H192M0 40H10V68H0M192 40H182V68H192"/>
    <circle cx="96" cy="54" r="16"/><circle cx="96" cy="54" r="1" fill="white"/>
    <path d="M-5 47H0V61H-5ZM192 47H197V61H192Z" stroke-width="3"/>
   </g>
   ${stand(0,-10,192,0)}${stand(192,118,192,180)}
   ${tier>1?stand(-10,108,108,-90)+stand(202,0,108,90):''}
   ${services?'<rect x="60" y="146" width="72" height="9" rx="2" fill="#f6ead3"/><path d="M60 150h72" stroke="#e3774e" stroke-width="9" stroke-dasharray="6 6"/>':''}
  </g>
  ${tier>1?light(44,103)+light(225,181):''}
 </svg>`;
}

function mount(dialog,s,v,{tr,esc,euro,commit,section,remember}){
 const report=H.stadiumTerms(s,v);
 if(!report)return;
 const body=dialog.querySelector(':scope > .r24112-dialog-content');
 const stadium=body.querySelector('[data-r24121-facility="stadium"]'),services=body.querySelector('[data-mfw-stadium-services]');
 if(!stadium||!services)return;
 const {current,options,expanded,serviceChange,home,dues}=report;
 const x=v.investments.find(r=>r.target==='stadium'),work=v.advanced.projects.find(p=>p.target==='stadium'),service=v.services;
 const signed=n=>(n<0?'−':n>0?'+':'')+euro(Math.abs(n));
 const text=(ro,en)=>esc(tr(ro,en));
 const stat=(label,value)=>`<div><small>${esc(label)}</small><b>${esc(value)}</b></div>`;
 const days=n=>n+' '+(n===1?tr('zi','day'):tr('zile','days'));
 const names={stands:tr('Tribune','Stands'),expand:tr('Extindere','Expansion'),services:tr('Servicii','Services')};
 const title=dialog.querySelector('header h2');title.textContent=tr('MFW RPG · Stadion','MFW RPG · Stadium');
 const wrap=document.createElement('div');wrap.className='mfw-dev04';wrap.dataset.mfwDensitySkip='';
 wrap.innerHTML=`<div class="dev04-nav" role="group" aria-label="${text('Stadion','Stadium')}">${Object.entries(names).map(([k,name])=>`<button type="button" data-dev04-tab="${k}">${esc(name)}</button>`).join('')}</div>
  <div class="dev04-scroll"><div class="dev04-body"><div class="dev04-visual"></div><div class="dev04-plan"></div></div>
  <div><details class="dev04-notes"><summary>${text('Detalii și calcule','Details and calculations')}</summary><div class="dev04-explain"></div><div class="dev04-existing"></div></details></div></div>`;
 const get=sel=>wrap.querySelector(sel);
 const scroll=get('.dev04-scroll'),visual=get('.dev04-visual'),plan=get('.dev04-plan'),notes=get('.dev04-notes'),more=get('.dev04-existing');
 const expandActions=stadium.querySelector('.r25104-invest-actions'),serviceActions=services.querySelector('.mfw-stadium-services-action');
 const follow=stadium.querySelector('[data-campus-project] button');
 body.replaceChildren(wrap);
 function show(q,enabled,preview){
  const pct=q.attendance===q.seats?100:Math.min(99,Math.round(100*q.attendance/q.seats));
  visual.innerHTML=`<div class="dev04-heading"><strong>${text(preview?'Previzualizare':'Stadionul meu',preview?'Preview':'My stadium')}</strong><span>${pct}% · ${q.attendance} / ${q.seats}</span></div>
   ${ground(q,enabled)}
   <div class="dev04-stats">${stat(tr('Public','Public'),q.publicSeats)}${stat(tr('Parteneri','Partners'),q.partners)}${stat(tr('Locuri libere','Free seats'),q.seats-q.attendance)}</div>`;
 }
 const summary=(r,other)=>`<div class="dev04-stats">${stat(tr('Bilete / meci','Tickets / game'),euro(r.income))}${stat(tr('Servicii / meci','Services / game'),euro(r.receipts))}${stat(tr('Întreținere / 30 zile','Upkeep / 30 days'),euro(r.maintenance))}</div>
  <div class="dev04-net"><span>${text('Net estimat / sezon','Est. net / season')}</span><b>${esc(euro(r.net))}</b>${other?'<span class="dev04-change">'+esc(signed(r.net-current.net))+'</span>':''}</div>`;
 const season=q=>tr('Campionat','League')+' · '+home+' × '+euro(q.gross)+' − '+dues+' × '+euro(q.maintenance)+' = '+euro(q.net)+'. '+
  tr('Sezon complet la cererea de azi, fără cupe, sponsorizări sau costul inițial al lucrării.','Full season at current demand, excluding cups, sponsorship and the upfront investment.');
 const actual=()=>{
  const last=v.lastAttendance,revenue=v.commercial.revenue;
  return `<div class="dev04-stats">${stat(tr('Bilete în sezon','Ticket income this season'),euro(revenue.tickets))}${stat(tr('Servicii în sezon','Season services'),euro(revenue.services))}${stat(tr('Ultimul meci acasă','Last home game'),last?(last.attendance+' / '+last.capacity+' · '+(last.partners||0)+' '+tr('parteneri','partners')):'—')}</div>`;
 };
 function explain(q,copy){
  get('.dev04-explain').innerHTML='<p>'+esc(copy)+'</p><p>'+esc(season(q))+'</p>'+actual();
 }
 let previewRate=current.percent;
 function stands(){
  plan.innerHTML=`<div class="dev04-heading"><strong>${text('Locuri pentru parteneri','Partner seats')}</strong><small>${text('Activ','Active')} · ${current.percent}%</small></div>
   <div class="dev04-rates" role="group" aria-label="${text('Procent rezervat','Reserved share')}">${options.map(o=>`<button type="button" data-dev04-rate="${o.percent}">${o.percent}% · ${o.partners} ${text('locuri','seats')}</button>`).join('')}</div>
   <div class="dev04-estimate" aria-live="polite"></div><button type="button" data-dev04-apply></button>`;
  const apply=get('[data-dev04-apply]');
  const help=tr('Rezervarea se aplică la fiecare meci acasă, inclusiv în cupe, până o schimbi. Partenerii ocupă maximum 100 de locuri, la jumătate din prețul mediu. Dacă stadionul e plin, iau locul suporterilor care ar plăti tariful obișnuit.','The block applies at every home game, including cups, until changed. Partners fill up to 100 seats at half the average price. At capacity, they replace ordinary ticket sales.');
  function preview(o){
   previewRate=o.percent;
   const changed=o.percent!==current.percent;
   for(const b of wrap.querySelectorAll('[data-dev04-rate]'))b.setAttribute('aria-pressed',String(Number(b.dataset.dev04Rate)===o.percent));
   show(o,!!service.level,changed);
   get('.dev04-estimate').innerHTML=summary(o,changed);
   apply.disabled=!v.canManage||!changed;
   apply.textContent=!v.canManage?tr('Indisponibil în această fază','Unavailable in this phase'):!changed?tr('Opțiune activă','Current selection'):o.percent?tr('Rezervă','Reserve')+' · '+o.partners+' '+tr('locuri','seats'):tr('Eliberează locurile','Release seats');
   apply.onclick=()=>{
    const first=!s.clubBasic.events.some(e=>e.kind==='partners');
    const warning=first?tr('Exportă o copie înainte de prima rezervare. Versiunile anterioare nu pot deschide această salvare.','Export a backup before the first reservation. Earlier versions cannot open this save.')+'\n':'';
    commit({type:'club-partners',percent:o.percent,revision:s.rev},warning+help+'\n'+current.percent+'% → '+o.percent+'% · '+tr('Diferență estimată pe sezon','Estimated season change')+' '+signed(o.net-current.net));
   };
   explain(o,help);
  }
  for(const b of wrap.querySelectorAll('[data-dev04-rate]'))b.onclick=()=>preview(options.find(o=>o.percent===Number(b.dataset.dev04Rate)));
  preview(options.find(o=>o.percent===previewRate));
 }
 function project(isService){
  const p=isService?service.pending:work,active=isService&&!!service.level;
  const quote=isService?service:x,after=(isService?serviceChange:expanded)||current;
  const heading=isService?(active?tr('După închiderea serviciilor','After closing services'):tr('Servicii pentru spectatori','Matchday services')):expanded?current.seats+' → '+after.seats+' '+tr('locuri','seats'):tr('Capacitate maximă','Maximum capacity');
  const status=p?(p.ready?tr('Gata de finalizare','Ready to finish'):days(p.remaining)+' · '+tr('în lucru','in progress')):active?tr('Servicii active','Services active'):quote.cost!==null?days(quote.days):'';
  show(after,isService?!active:!!service.level,after!==current);
  const delta=after.net-current.net;
  const payback=delta>0?Math.ceil(10*quote.cost/delta)/10:null;
  const recovery=payback?tr('Amortizare estimată','Est. payback')+' · '+payback.toLocaleString(tr('ro-RO','en-GB'))+' '+(payback===1?tr('sezon','season'):tr('sezoane','seasons')):tr('Nu se amortizează la cererea actuală.','No payback at current demand.');
  const caption=p?tr('Achitat','Paid')+' · '+euro(p.cost):active?tr('Investiția nu se rambursează.','No refund on closure.'):quote.cost===null?'':recovery;
  plan.innerHTML=`<div class="dev04-heading"><strong>${esc(heading)}</strong><small>${esc(status)}</small></div>
    ${summary(after,after!==current)}<div class="dev04-price">${esc(caption)}</div><div class="dev04-actions"></div>`;
  const actions=get('.dev04-actions');
  if(isService){
   actions.append(serviceActions);
   if(active)actions.dataset.closing='';
  }
  else if(p&&follow)actions.append(follow);
  else {actions.append(expandActions);if(!expanded)actions.dataset.closing='';}
  if(isService&&!p&&!active&&!service.canOrder)actions.prepend(document.createTextNode(!v.canManage?tr('Indisponibil momentan','Currently unavailable'):service.busy?tr('Alt proiect în curs','Another project in progress'):tr('Sold insuficient','Insufficient cash')));
  explain(after,tr('Diferența se referă la un sezon după schimbare. Oferta folosește procentul activ pentru parteneri.','Change shown for a season after the decision. Estimates use the active partner share.'));
  more.append(isService?services:stadium);
 }
 function select(k){
  remember(k);
  for(const b of wrap.querySelectorAll('[data-dev04-tab]'))b.setAttribute('aria-pressed',String(b.dataset.dev04Tab===k));
  notes.open=false;more.replaceChildren();scroll.scrollTop=0;
  if(k==='stands')stands();else project(k==='services');
 }
 for(const b of wrap.querySelectorAll('[data-dev04-tab]'))b.onclick=()=>select(b.dataset.dev04Tab);
 notes.addEventListener('toggle',()=>{
  if(notes.open)scroll.scrollTop+=notes.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
  else scroll.scrollTop=0;
 });
 select(section||'stands');
 dialog._mfwStadium=select;
}
root.MFWStadium=Object.freeze({mount});
})(globalThis);
