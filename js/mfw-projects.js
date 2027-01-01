/* DEV-06 · Read-only portfolio. Orders and handovers still use the native club commands. */
(function(root,factory){
 if(typeof module!=='undefined'&&module.exports)module.exports=factory(require('./r24-club.js'),require('./r24-calendar.js'),require('./r24-finance.js'));
 else root.MFWProjects=factory(root.MFWClub,root.MFWCalendar,root.MFWFinance);
})(globalThis,function(H,B,F){
'use strict';
const staff=['coach','physio','scout'];
const group=k=>staff.includes(k)?'staff':'facility';
const lead={training:'coach',medical:'physio',academy:'scout'};
const initial=k=>staff.includes(k)||k==='services'?0:1;
function portfolio(s,v){
 if(!v?.ruleOf3||!v.advanced?.active||!s.clubBasic||!s.finance)return null;
 const {day,projects}=v.advanced;
 const events=s.clubBasic.events,levels={},orders=new Map(),history=[];
 const funding=new Map(H.fundingSchedule(s).map(q=>[q.project,q]));
 let blocks=0;
 // Responsibility is a role at order time. Later hires never rewrite old records.
 const owner=k=>levels[lead[k]]?lead[k]:'manager';
 for(const [index,e] of events.entries()){
  const k=e.target;
  if(e.kind==='project'){
   orders.set(index+1,{...e,id:index+1,...(funding.has(index+1)?{funding:funding.get(index+1)}:{}),from:levels[k]??initial(k),owner:owner(k),block:e.seats?blocks+1:0});
  }else if(['completion','downsizing','investment'].includes(e.kind)){
   if(e.seats)blocks+=Math.sign(e.seats);
   levels[k]=e.level;
   if(e.kind==='completion'){
    const p=orders.get(e.project);
    history.push({...p,completedDay:e.day,index,state:'received'});
   }
  }
 }
 const active=projects.map(p=>({...orders.get(p.id),...p,state:p.ready?'ready':'building'}))
  .sort((a,b)=>a.dueDay-b.dueDay||a.id-b.id);
 const options=v.investments.slice(),service=v.services;
 if(service&&!service.level)options.push({target:'services',level:0,delta:1,cost:service.cost,
  extraUpkeep:service.upkeep,days:service.days,affordable:service.affordable,busy:service.busy});
 const plans=options.filter(x=>x.cost!==null&&!active.some(p=>p.target===x.target)).map(x=>{
  const target=x.target,after=s.finance.balance-x.cost;
  const state=!v.canManage?'locked':x.busy?'busy':!x.affordable?'short':'available';
  return {target,owner:owner(target),from:x.level,level:x.level+x.delta,seats:x.seatGain,
   cost:x.cost,after,upkeep:x.extraUpkeep,day,dueDay:day+x.days,state};
 });
 return {day,plans,active,history:history.reverse()};
}
// Reuse the game's marginal maintenance rate, including standalone stadium blocks.
function upkeep(s,p){
 if(p.upkeep!==undefined)return p.upkeep;
 return H.pendingUpkeep({levels:{[p.target]:p.from},advanced:{projects:[p]}},p.dueDay+1,s);
}
function review(s,p,today){
 if(!p.completedDay)return null;
 const start=p.completedDay,cut=start+B.SEASON_DAYS,end=Math.min(today,cut);
 const period=F.PERIOD;
 let unit=upkeep(s,p),retained=p.level;
 let from=Math.max(start,s.finance.economyStartDay),dues=0,maintenance=0;
 let games=0,wins=0,home=0,receipts=0,closed=null,blocks=p.block;
 const amounts=new Map(s.finance.entries.map(e=>[e.id,e.amount]));
 // A charge on a handover day was already settled. Count the closing due date
 // but stop before fixtures on the anniversary so the first year stays frozen.
 const accrue=through=>{
  const n=Math.max(0,Math.floor(through/period)-Math.floor(from/period));
  dues+=n;maintenance+=unit*n;from=Math.max(from,through);
 };
 const events=s.clubBasic.events;
 for(let i=p.index+1;i<events.length;i++){
  const e=events[i];
  if(e.day>=cut||e.day>end)break;
  if(e.kind==='match'){
   games++;if(e.gf>e.ga)wins++;
   if(e.home){
    home++;
    const key=p.target==='services'?'services:':p.target==='stadium'?'gate:':null;
    if(key)receipts+=amounts.get(key+e.id)??0;
   }
  }
  if(e.target!==p.target)continue;
  if(p.seats&&e.seats&&['completion','downsizing'].includes(e.kind))blocks+=Math.sign(e.seats);
  if(e.kind==='downsizing'&&(p.seats?blocks<p.block:e.level<retained)){
   if(p.seats||e.level<=p.from){closed=e.day;break;}
   // A historic 2 → 5 project can be reduced to 3. Keep its surviving share.
   accrue(e.day);retained=e.level;unit=upkeep(s,{...p,level:retained});
  }
 }
 accrue(closed??end);
 return {start,cut,end,closed,final:today>=cut,dues,maintenance,games,wins,home,receipts,
  cost:p.cost+maintenance+(p.funding?.interest||0),delay:start-p.dueDay};
}
function mount(host,s,v,ui){
 const {tr,esc,euro,sportingDate,tierText,commit,remember,selection}=ui;
 const book=portfolio(s,v);
 if(!book)return;
 const t=(ro,en)=>esc(tr(ro,en)),find=q=>host.querySelector(q);
 const f=F.view(s);
 const sources={budget:tr('Buget','Budget'),sponsor:tr('Sponsor','Sponsor'),credit:tr('Credit','Loan')};
 const labels={stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Antrenament','Training'),
  medical:tr('Centru medical','Medical centre'),coach:tr('Antrenor asistent','Assistant coach'),
  physio:tr('Fizioterapeut','Physiotherapist'),scout:tr('Scouter','Scout'),services:tr('Servicii pe stadion','Stadium services')};
 const leads={...labels,manager:tr('Managerul clubului','Club manager')};
 const benefits={stadium:tr('Mai multe locuri pentru public.','More spectator seats.'),
  academy:tr('Atribute și potențial mai bune la noile generații.','Better attributes and potential for new intakes.'),
  training:tr('Pregătire mai rapidă pentru jucătorii eligibili.','Faster training for eligible players.'),
  medical:tr('Recuperare mai rapidă la accidentări noi.','Faster recovery from new injuries.'),
  coach:tr('Crește ritmul de pregătire al lotului.','Improves squad training pace.'),
  physio:tr('Scurtează recuperarea după accidentări noi.','Shortens recovery after new injuries.'),
  scout:tr('Estimări mai precise ale potențialului.','More precise potential estimates.'),
  services:tr('Încasări suplimentare la meciurile de acasă.','Extra receipts at home games.')};
 const risks={stadium:tr('Locurile neocupate nu aduc bani din bilete.','Empty seats earn no ticket revenue.'),
  services:tr('Încasările depind de public, întreținerea rămâne fixă.','Receipts depend on attendance while upkeep stays fixed.'),
  academy:tr('Beneficiul apare la următoarea generație, după recepție.','Benefits start with the next intake after handover.'),
  training:tr('Accidentările pot limita progresul lotului.','Injuries can limit squad progress.'),
  coach:tr('Jucătorii care au atins plafonul pot progresa mai lent.','Players at their limit may progress more slowly.'),
  scout:tr('Estimarea nu garantează dezvoltarea jucătorului.','An estimate does not guarantee player development.')};
 const names={plans:tr('Planificare','Planning'),active:tr('În lucru','Ongoing'),history:tr('Bilanț','Review')};
 const state={arrears:tr('Restanțe de achitat','Arrears outstanding'),unsigned:tr('Fără contract','No contract'),
  unavailable:tr('Indisponibil','Unavailable'),available:tr('Disponibil','Available'),locked:tr('Așteaptă pauza de joc','Wait for a management window'),
  busy:tr('Alt proiect în curs','Another project in progress'),short:tr('Buget insuficient','Insufficient funds'),
  building:tr('În lucru','In progress'),ready:tr('Gata de recepție','Ready for handover'),received:tr('Recepționat','Delivered')};
 const tier=p=>p.seats?'+'+p.seats+' '+tr('locuri','seats'):p.target==='services'?tr('Deschidere','Opening'):tierText(H.visibleLevel(p.target,p.level));
 const price=n=>esc(euro(n)),days=n=>n+' '+(n===1?t('zi','day'):t('zile','days'));
 const stat=(label,value)=>`<div><span>${label}</span><b>${value}</b></div>`;
 const tabs=Object.keys(names);
 host.innerHTML=`<div class="dev06-tabs" role="group" aria-label="${t('Proiecte','Projects')}">${tabs.map(k=>`<button type="button" data-dev06-tab="${k}">${esc(names[k])} · ${book[k].length}</button>`).join('')}</div>
  <div class="dev06-grid"><div class="dev06-list"></div><div class="dev06-sheet" aria-live="polite"></div></div>`;
 const list=find('.dev06-list'),sheet=find('.dev06-sheet');
 const id=p=>String(p.id??p.target);
 function draw(tab,preferred){
  const rows=book[tab],plan=tab==='plans',active=tab==='active';
  for(const b of host.querySelectorAll('[data-dev06-tab]'))b.setAttribute('aria-pressed',String(b.dataset.dev06Tab===tab));
  list.innerHTML=rows.map(p=>`<button type="button" data-dev06-item="${id(p)}"><b>${esc(labels[p.target])}</b><span>${plan?price(p.cost):active?esc(state[p.state]):esc(sportingDate(p.completedDay))}</span></button>`).join('');
  if(!rows.length){
   remember({tab});list.hidden=true;
   sheet.textContent=plan?tr('Nu mai sunt proiecte disponibile.','No further projects available.'):active?tr('Nicio lucrare în curs. Alege un proiect din Planificare.','No work in progress. Choose a project in Planning.'):tr('După recepție, aici vezi rezultatele primelor 365 de zile.','After handover, review the first 365 days here.');
   return;
  }
  list.hidden=false;
  function select(p,source='budget'){
   remember({tab,id:id(p)});
   for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.dev06Item===id(p)));
   const r=review(s,p,book.day),total=p.dueDay-p.day,fee=upkeep(s,p);
   const elapsed=r?r.end-r.start:active?Math.min(total,book.day-p.day):0;
   const options=plan?F.projectOptions(s,v,p,f):[];
   const q=options.find(o=>o.source===source),terms=q?.terms||p.funding;
   const mode=plan?q.reason||'available':p.state;
   const title=r?(r.final?t('Bilanț anual','Annual review'):t('Bilanț provizoriu','Interim review')):esc(state[mode]);
   const allowed=plan?!q.reason:active&&p.ready&&v.canManage;
   const label=!allowed?active&&p.ready?state.locked:state[mode]:plan?tr('Comandă','Order'):tr('Recepționează','Accept delivery');
   const controls=options.length>1?`<div class="dev07-sources" role="group" aria-label="${t('Finanțare','Funding')}">${options.map(o=>`<button type="button" data-dev07-source="${o.source}" aria-pressed="${source===o.source}">${esc(sources[o.source])}</button>`).join('')}</div>`:'';
   const missing=plan&&source!=='budget'&&!terms;
   let funding='',explain='';
   if(terms){
    const loan=terms.source==='credit',left=H.fundingLeft(terms,book.day);
    const part=H.fundingDue(terms,f.nextDueDay);
    const name=loan?t('Credit','Loan'):t('Avans','Advance');
    const dueLabel=loan?t('Rată','Instalment'):t('Reținere','Deduction');
    funding=`<div class="dev07-funding">${name} ${price(terms.amount)} · ${loan?t('Dobândă totală 8%','Total interest 8%')+' '+price(terms.interest):t('Fără dobândă','Interest free')} · ${part?dueLabel+' '+price(part):t('Grafic încheiat','Schedule ended')}</div>`;
    explain=`<div>${terms.count} ${t('scadențe la 30 de zile','payments at 30-day intervals')} · ${esc(sportingDate(terms.first))} → ${esc(sportingDate(terms.last))}. ${t('Total','Total')} ${price(terms.total)} · ${t('Scadențe viitoare','Future payments')} ${price(left)}.</div>`+
     (loan?t('Rata intră în costurile operaționale înainte de salarii. Restanțele se reportează. Dobânda integrală intră în bilanțul proiectului.','Instalments are billed with operations before wages. Arrears carry forward. The project review includes all contracted interest.'):
     t('Avansul se scade din plățile fixe ale contractului curent. Bonusurile rămân intacte.','The advance is deducted from the fixed payments on the current contract. Bonuses are unchanged.'));
   }else if(missing){
    funding=`<div class="dev07-funding">${source==='credit'?t('Ai deja un credit în derulare.','You already have an active loan.'):v.sponsor?t('Avans utilizat sau fără scadențe rămase în sezon.','Advance already used or no payments left this season.'):t('Semnează un contract pentru a cere un avans.','Sign a sponsor contract to request an advance.')}</div>`;
   }
   if(plan){
    const due=q.shortfall?t('Deficit','Shortfall'):t('Rămân la scadență','Left at due date');
    funding+=`<div class="dev07-margin">${t('Salarii','Wages')} ${price(q.wages)} · ${t('Întreținere','Upkeep')} +${price(fee)} / 30 ${t('zile','days')}${missing?'':` · <b data-risk="${!!q.shortfall}">${due} ${price(Math.abs(q.balanceAtDue))}</b>`}</div>`;
    explain+=`<div>${esc(benefits[p.target])} ${t('Estimare la','Estimate on')} ${esc(sportingDate(q.due))}, ${t('cu salariile actuale, fără încasări viitoare din meciuri. Întreținerea începe după recepție.','using current wages and excluding future match receipts. Upkeep starts after handover.')}</div>`;
   }
   const cost=stat(plan?t('Investiție','Investment'):t('Achitat','Paid'),price(p.cost));
   const progress=r||active?`<div class="dev06-progress"><progress value="${elapsed}" max="${r?B.SEASON_DAYS:total}"></progress>${elapsed} / ${days(r?B.SEASON_DAYS:total)}</div>`:'';
   const bill=stat(t('Întreținere','Upkeep')+' / '+F.PERIOD+' '+t('zile','days'),price(fee));
   const stats=r?cost+stat(t('Întreținere datorată','Upkeep due'),price(r.maintenance))+stat(t('Cost total','Total cost'),price(r.cost)):
    plan?cost+stat(t('Din buget','From cash'),missing?'—':price(q.own))+stat(q.after<0?t('Lipsesc','Short by'):t('Sold după comandă','Cash after order'),missing?'—':price(Math.abs(q.after))):
    cost+stat(t('Până la termen','Until due'),days(p.remaining))+bill;
   const net=r?r.receipts-r.cost:0;
   const observed=r?(p.target==='stadium'||p.target==='services'?
    r.home+' '+t('meciuri acasă','home games')+' · '+(p.target==='stadium'?t('Bilete în total','Total gate'):t('Servicii','Services'))+' '+price(r.receipts)+(p.target==='services'?' · '+t('Net','Net')+' '+(net>0?'+':'')+price(net):''):
    r.games+' '+t('meciuri','games')+' · '+r.wins+' '+t('victorii','wins')):'';
   const condition=group(p.target)==='staff'?tr('Un singur proiect de personal poate fi în lucru.','One staff project at a time.'):tr('O singură lucrare de infrastructură poate fi în curs.','One facility project at a time.');
   const caution=risks[p.target]||tr('Accidentările anterioare păstrează durata inițială.','Existing injuries keep their original duration.');
   const cashRisk=plan&&q.after>=0&&q.after<fee?tr('Soldul rămas nu acoperă încă o scadență de întreținere. ','Remaining cash does not cover one upkeep instalment. '):'';
   const note=plan?tr('Plătești la comandă. Beneficiile încep la recepție.','Payment on order. Benefits start at handover.'):active?tr('Recepția se face de la termen, fără o nouă plată.','Accept delivery when due at no extra charge.'):tr('Rezultatele clubului în perioada de utilizare includ și efectele altor decizii.','Club results while in use also reflect other decisions.');
   sheet.innerHTML=`<div class="dev06-heading"><strong>${esc(labels[p.target])} · ${esc(tier(p))}</strong><span>${title}</span></div>
    <div class="dev06-meta">${t('Responsabil','Lead')} · ${esc(leads[p.owner])} &nbsp;·&nbsp; ${r?t('Recepție','Handover'):t('Termen','Due')} · ${esc(sportingDate(r?r.start:p.dueDay))}${plan?' · '+days(total):''}</div>
    ${controls}${progress}<div class="dev06-stats">${stats}</div>
    ${funding}${plan?'':`<div class="dev06-effect">${r?observed:esc(benefits[p.target])}</div>`}
    ${r&&r.closed?`<div>${t('Retras','Retired')} · ${esc(sportingDate(r.closed))}</div>`:''}
    <div class="dev06-tools"><button type="button" data-dev06-help aria-expanded="false" aria-label="${t('Condiții și riscuri','Conditions and risks')}">?</button>
     ${q?.reason==='unsigned'?`<button type="button" data-r24121-context="sponsor">${t('Alege sponsor','Choose sponsor')}</button>`:r?`<button type="button" data-r24121-context="finance">${t('Finanțe detaliate','Detailed finances')}</button>`:`<button type="button" data-dev06-apply ${allowed?'':'disabled'}>${esc(label)}</button>`}</div>
    <div class="dev06-help" hidden>${explain} ${esc(condition)} ${esc(note)}<br><b>${t('Risc','Risk')}</b> · ${esc(cashRisk+caution)}
     ${!plan?`<div>${t('Comandă','Order')} · ${esc(sportingDate(p.day))} → ${esc(sportingDate(p.dueDay))} · ${days(total)}</div>`:''}
     ${r?`<div>${t('Întârziere','Delay')} · ${days(r.delay)} · ${r.dues} ${t('scadențe','due dates')} · ${t('Bilanț la','Review on')} ${esc(sportingDate(r.cut))}</div>`:`<button type="button" data-r24121-context="finance">${t('Finanțe detaliate','Detailed finances')}</button>`}
    </div>`;
   sheet.scrollTop=0;
   for(const b of sheet.querySelectorAll('[data-dev07-source]'))b.onclick=()=>{
    const choice=b.dataset.dev07Source;
    select(p,choice);
    find('[data-dev07-source="'+choice+'"]').focus({preventScroll:true});
   };
   const help=find('[data-dev06-help]'),body=find('.dev06-help');
   help.onclick=()=>{body.hidden=!body.hidden;help.setAttribute('aria-expanded',String(!body.hidden));if(!body.hidden)body.scrollIntoView({block:'nearest'});else sheet.scrollTop=0;};
   if(allowed)find('[data-dev06-apply]').onclick=()=>{
    const action=plan?{type:'club-invest',target:p.target}:{type:'club-complete',project:p.id};
    if(plan&&terms){action.funding=source;action.revision=s.rev;}
    commit(action,labels[p.target]+' · '+(plan?euro(p.cost)+' · '+sportingDate(p.dueDay):tr('Confirmi recepția?','Accept delivery?')));
   };
  }
  rows.forEach((p,i)=>{list.children[i].onclick=()=>select(p);});
  const first=rows.find(p=>id(p)===preferred)||rows[0];
  select(first);
  list.scrollTop=0;
  requestAnimationFrame(()=>{
   const chosen=list.querySelector('[aria-pressed=true]');
   if(chosen)list.scrollTop=Math.max(0,chosen.offsetTop+chosen.offsetHeight-list.clientHeight);
  });
 }
 for(const b of host.querySelectorAll('[data-dev06-tab]'))b.onclick=()=>draw(b.dataset.dev06Tab);
 const ordered=selection?.tab==='plans'&&book.active.find(p=>p.target===selection.id);
 const received=selection?.tab==='active'&&book.history.find(p=>id(p)===selection.id);
 if(ordered)draw('active',id(ordered));
 else if(received)draw('history',id(received));
 else draw(selection?.tab||(book.active.length?'active':'plans'),selection?.id);
}
return Object.freeze({portfolio,review,upkeep,mount});
});
