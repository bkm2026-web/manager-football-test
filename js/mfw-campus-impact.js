/* DEV-03 · Read-only campus comparison. All quotes and sporting effects come from the career. */
(function(root,factory){
 if(typeof module!=='undefined'&&module.exports)module.exports=factory(require('./r23-career.js'),require('./r24-club.js'));
 else root.MFWCampusImpact=factory(root.MFR23Career,root.MFWClub);
})(globalThis,function(C,H){
'use strict';
const targets=['academy','training','medical'];
function supported(v){
 return !!v?.ruleOf3&&v.advanced?.active&&targets.every(k=>v.investments.some(x=>x.target===k&&x.ruleOf3));
}
function compare(s,v){
 if(!supported(v))return [];
 const players=C.user(s).players,development=C.squad(s)?.development||{};
 const names=ps=>ps.map(p=>C.playerDisplayName(p.name));
 const injuries=players.flatMap(p=>{
  const days=C.availability(s,p.id).injuryDays;
  return days?[{name:C.playerDisplayName(p.name),days}]:[];
 });
 return targets.map(key=>{
  const x=v.investments.find(row=>row.target===key);
  const pending=v.advanced.projects.find(p=>p.target===key);
  const q=H.facilityPreview(s,x,pending);
  const to=q.next?(pending?.level??x.level+x.delta):null;
  const item={key,tier:H.visibleLevel(key,x.level),nextTier:to===null?null:H.visibleLevel(key,to),
   current:q.current,next:q.next,upkeep:q.extra??0,cost:pending?.cost??x.cost,days:pending?.remaining??x.days,
   state:pending?(pending.ready?'ready':'building'):!q.next?'max':x.busy?'busy':!v.canManage?'locked':!x.affordable?'short':'available'};
  if(pending)item.progress=Math.min(100,Math.max(0,Math.floor(100*(v.advanced.day-pending.day)/Math.max(1,pending.dueDay-pending.day))));
  if(key==='academy'){
   const youth=C.academy(s);
   return {...item,recruitment:C.academyRecruitment(s),intake:C.academyIntake(s),juniors:youth.players.length,graduates:names(players.filter(p=>youth.promotions.some(g=>g.id===p.id)))};
  }
  if(key==='training'){
   const eligible=players.filter(p=>{
    const d=development[p.id];
    return d?.attribute&&!d.injuryDays&&!d.blocked;
   });
   const raised=to===null?[]:players.filter(p=>development[p.id]?.evolution&&H.trainingLimit(s,p.age,to)>development[p.id].gainLimit);
   return {...item,eligible:names(eligible),players:players.length,raised:names(raised)};
  }
  return {...item,injuries};
 });
}

// Each drawing has three physical silhouettes. Previewing a tier never changes the map.
function miniature(key,tier){
 const medical=key==='medical',training=key==='training';
 const accent=medical?'#fa8a78':training?'#b6e895':'#f4c664';
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const block=(x,y,w,h,top)=>`<g transform="translate(${x} ${y})">
  <path fill="#07211e" opacity=".37" d="M0 0h${w}l20 -10h${-w}Z"/>
  <path fill="#ebe4c9" d="M0 0v${-h}h${w}v${h}Z"/>
  <path fill="#88a69a" d="M${w} 0l14 -7v${-h}l-14 7Z"/>
  <path fill="${top}" d="M0 ${-h}l14 -7h${w}l-14 7Z"/>
  ${repeat(Math.floor(h/10),j=>repeat(Math.floor(w/9),i=>`<rect x="${3+9*i}" y="${-h+3+j*10}" width="5" height="5" fill="#204b50"/>`))}
 </g>`;
 const trees=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse rx="7" ry="3" fill="#143a31"/><path d="M0 0v-9" stroke="#ad9062" stroke-width="2"/><circle cy="-10" r="6" fill="#298469"/><circle cx="-2" cy="-12" r="4" fill="#66b67e"/></g>`;
 const pitch=`<g transform="matrix(1 0 -.83 .50 65 34)" stroke="#d3f0c1" fill="none" stroke-width="1.5">
  <rect width="82" height="54" fill="#278958"/>${repeat(4,i=>`<rect x="${i*20}" width="10" height="54" fill="#38a667" stroke="none"/>`)}
  <path d="M0 0H82V54H0ZM41 0V54M0 12H13V42H0M82 12H69V42H82"/><circle cx="41" cy="27" r="10"/></g>`;
 const buildings=training?
  (tier>1?block(57,31,45,11,accent):'')+pitch+(tier>2?block(117,57,20,20,'#b0d7d1')+'<path stroke="#eeeccc" stroke-width="2" d="M31 55V26m-5 0h10m86 8V11m-5 0h10"/>':''):
  (tier>1?block(35,51,32,12,accent):'')+block(70,49,42,12+tier*7,accent)+(tier>2?block(108,58,25,16,accent):'')+
  (medical?'<path fill="none" stroke="#dc5145" stroke-width="2.5" d="M79 40h7l3 -4 4 9 3 -5h6"/>':'<path stroke="#fff" d="M63 51V24"/><path d="M64 24l13 4 -13 4Z" fill="#ffcc5d"/>');
 return `<svg viewBox="0 0 170 76" aria-hidden="true" focusable="false">
  <path d="M6 52L57 23H164L113 69H12Z" fill="#1e5042"/>
  <path d="M6 48L57 19H164L113 65H12Z" fill="#40845e"/>
  <path d="M24 49L69 25H152L110 61H25Z" fill="${training?'#346d51':'#7da291'}"/>
  ${trees(37,34)}${trees(48,29)}${trees(146,31)}${buildings}${trees(13,54)}${trees(115,64)}
 </svg>`;
}

function mount(host,rows,initial,{tr,esc,euro,tierText,open}){
 const labels={academy:tr('Academie','Academy'),training:tr('Antrenament','Training'),medical:tr('Centru medical','Medical centre')};
 const days=n=>n+' '+(n===1?tr('zi','day'):tr('zile','days'));
 const names=list=>list.length?list.join(', '):'—';
 const metric=(label,format,r)=>`<div class="dev03-metric"><small>${esc(label)}</small><b>${esc(format(r.current))}${r.next?' <span>→ '+esc(format(r.next))+'</span>':''}</b></div>`;
 function facts(r){
  if(r.key==='academy'){
   const intake=r.intake,path=r.recruitment;
   const boost=path&&path.boost?' '+tr('Bază de recrutare în D','Recruitment base in D')+path.tier+' · '+(path.base+path.boost)+
    (r.next&&path.next!==null?' → '+(path.base+path.next):'')+'.':'';
   return [
    metric(tr('Bonus la potențial','Potential bonus'),x=>'+'+x.intakePotential,r)+
    (r.current.youthXP===null?metric(tr('Atribute la selecție','Intake attributes'),x=>'+'+x.attributes,r):metric(tr('Bonus U20 / meci','U20 bonus / match'),x=>'+'+x.youthXP+' XP',r)),
    tr('Juniori','Youth players')+' · '+r.juniors+(intake?'  ·  '+tr('Locuri estimate în S','Expected places in S')+intake.season+' · '+intake.places:''),
    tr('Potențialul crește doar pentru juniorii noi, până la 95. Locurile estimate presupun că nu mai promovezi juniori.','Only new players receive the potential bonus, capped at 95. Expected places assume no more promotions.')+boost,
    tr('Promovați din academie în lotul actual','Academy graduates in the squad')+' · '+names(r.graduates)
   ];
  }
  if(r.key==='training')return [
   metric(tr('Bonus / 10 zile eligibile','Bonus / 10 eligible days'),x=>'+'+x.points+' '+tr('pct.','pts'),r),
   tr('Pot progresa acum','Can progress now')+' · '+r.eligible.length+'/'+r.players+(r.raised.length?'  ·  '+tr('Plafon mai mare după proiect','Higher cap after upgrade')+' · '+r.raised.length:''),
   tr('Acești jucători sunt apți și își pot îmbunătăți atributul antrenat. Bonusul accelerează pregătirea, fără a garanta creșterea OVR.','Fit players with room to improve their current attribute. Faster training does not guarantee an OVR gain.'),
   names(r.eligible)+(r.raised.length?'\n'+tr('Plafon sezonier mai mare','Higher season cap')+' · '+names(r.raised):'')
  ];
  return [
   metric(tr('Accidentare nouă de 14 zile','New 14-day injury'),x=>days(x.days),r)+
   (r.current.long===undefined?'':metric(tr('Accidentare nouă de 28 de zile','New 28-day injury'),x=>days(x.long),r)),
   tr('În recuperare','In recovery')+' · '+r.injuries.length,
   tr('Exemple cu personalul actual. Proiectul reduce durata accidentărilor viitoare. Termenele de revenire deja stabilite se păstrează.','Examples use the current staff. The project shortens future injuries. Existing return dates remain unchanged.'),
   r.injuries.map(p=>p.name+' · '+days(p.days)).join('\n')
  ];
 }
 const statuses={ready:tr('Gata de finalizare','Ready to complete'),building:tr('În construcție','Under construction'),max:tr('Nivel maxim','Top tier'),
  busy:tr('Alt proiect în curs','Another project in progress'),short:tr('Sold insuficient','Insufficient cash'),locked:tr('Indisponibil momentan','Currently unavailable')};
 host.innerHTML='<div class="dev03-sites" role="group" aria-label="'+esc(tr('Alege facilitatea','Choose facility'))+'">'+rows.map(r=>
  `<button type="button" data-dev03-site="${r.key}" aria-pressed="false"><svg></svg><span>${labels[r.key]}<small></small></span></button>`
 ).join('')+'</div><div class="dev03-focus"></div>';
 const focus=host.querySelector('.dev03-focus');
 function select(r){
  for(const b of host.querySelectorAll('[data-dev03-site]'))b.setAttribute('aria-pressed',String(b.dataset.dev03Site===r.key));
  const [values,summary,explain,list]=facts(r),paid=r.progress!==undefined;
  const quote=r.next?[paid?tr('Achitat','Paid'):tr('Investiție','Investment'),euro(r.cost),days(r.days)+(paid?(r.days===1?tr(' rămasă',' left'):tr(' rămase',' left')):'')].join(' · '):'';
  focus.innerHTML=`<div class="dev03-current" aria-live="polite">
   <small>${r.next?tr('Acum → După finalizare','Now → After completion'):tr('Beneficii actuale','Current benefits')}</small>
   <div class="dev03-metrics">${values}</div>
   <strong>${esc(summary)}</strong>
   <details><summary aria-label="${esc(tr('Explicații și jucători','Explanations and players'))}">?</summary><p>${esc(explain)}</p>${list?'<p>'+esc(list)+'</p>':''}</details>
  </div><div class="dev03-project">
   ${statuses[r.state]?'<small>'+esc(statuses[r.state])+'</small>':''}
   ${paid?'<progress max="100" value="'+r.progress+'" aria-label="'+esc(tr('Progresul lucrării','Project progress'))+'"></progress>':''}
   ${quote?'<b>'+esc(quote)+'</b><small>'+tr('Întreținere','Upkeep')+' +'+esc(euro(r.upkeep))+' / 30 '+tr('zile','days')+'</small>':''}
   <button type="button" data-dev03-open="${r.key}">${paid?tr('Vezi proiectul','View project'):tr('Vezi clădirea','View facility')} ›</button>
  </div>`;
  focus.querySelector('button').onclick=()=>open(r.key,paid);
 }
 rows.forEach(r=>host.querySelector('[data-dev03-site="'+r.key+'"]').onclick=()=>select(r));
 const preview=host.closest('dialog').querySelector('[data-dev03-preview]');
 preview.hidden=!rows.some(r=>r.next);
 const paint=after=>{
  preview.setAttribute('aria-pressed',String(after));
  preview.textContent=after?tr('Revino la nivelul actual','Show current tier'):tr('Previzualizează nivelul următor','Preview next tier');
  for(const r of rows){
   const b=host.querySelector('[data-dev03-site="'+r.key+'"]');
   const tier=after&&r.next?r.nextTier:r.tier;
   b.dataset.dev03Tier=tier;
   b.querySelector('svg').outerHTML=miniature(r.key,tier);
   b.querySelector('small').textContent=tierText(tier);
  }
 };
 preview.onclick=()=>paint(preview.getAttribute('aria-pressed')!=='true');
 paint(false);
 select(rows.find(r=>r.key===initial)||rows.find(r=>r.progress!==undefined)||rows[0]);
}
return Object.freeze({supported,compare,mount});
});
