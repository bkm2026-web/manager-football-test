/* Preview 9: presentation only; infrastructure is read from the current career. */
(function(root){
 'use strict';
 const number=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null;
 // Recovery-shell artwork only; exact historic capacity and levels are never changed.
 const tier=c=>c===null?null:c<3000?0:c<20000?1:2;
 const facilityTier=n=>n===null||!Number.isInteger(n)||n<1||n>5?null:n===1?0:n===5?2:1;
 function snapshot(S,attendance){
  const c=S?.club;if(!c)return null;
  const capacity=number(c.capacity),fans=number(c.fans),a=number(attendance);
  const job=Array.isArray(S.projects)?S.projects.find(p=>p?.key==='stadium'&&number(p.remaining)>0):null;
  const duration=number(job?.duration),remaining=number(job?.remaining),step=number(job?.step);
  return {capacity,fans,tier:tier(capacity),training:number(c.trainingLvl),academy:number(c.academyLvl),occupancy:capacity>0&&a!==null?Math.min(100,Math.round(a/capacity*100)):null,
   project:job?{remaining,duration,progress:duration>0?Math.max(0,Math.min(100,Math.round((duration-remaining)/duration*100))):null,target:capacity!==null&&step!==null?Math.max(capacity,Math.min(100000,capacity+step)):null}:null};
 }
 function scene(level){
  if(!Number.isInteger(level)||level<0||level>2)return '';
  const sky=['#c9dfd7','#9dbbc3','#23374d'][level];
  const stand=['#9c805e','#8b9295','#a8b7c8'][level];
  let stands='';
  if(level>0)stands+=`<path d="M65 76L255 76L275 108L45 108Z" fill="${stand}"/><path d="M62 84H258M56 94H264" stroke="#d7dee2" stroke-width="2"/>`;
  if(level>1)stands+=`<path d="M34 111L52 114L83 183L40 181Z M268 114L286 111L280 181L237 183Z" fill="${stand}"/><path d="M44 120L68 177M276 120L252 177" stroke="#d7dee2" stroke-width="3"/><path d="M58 67H262L276 78H44Z" fill="#344657"/>`;
  if(level===2)stands+=`<path d="M35 105L62 60H258L285 105L276 117L253 85H67L44 117Z" fill="#d4dce4"/><path d="M24 173L42 189H278L296 173L290 202H30Z" fill="#91a5b8"/><path d="M39 194H281" stroke="#e8eff4" stroke-width="3"/>`;
  const lights=level>0?`<g stroke="#485866" stroke-width="3"><path d="M29 123V39M291 123V39"/></g><g fill="#f5e8ae"><rect x="19" y="33" width="20" height="8" rx="2"/><rect x="281" y="33" width="20" height="8" rx="2"/></g>`:'';
  const local=level===0?'<path d="M15 90V65L38 53L61 65V90Z" fill="#b9956c"/><path d="M10 66L38 49L66 66Z" fill="#5b665d"/><rect x="33" y="73" width="10" height="17" fill="#4c514b"/><path d="M22 116L52 183M298 116L268 183" stroke="#b6c8b7" stroke-width="2" stroke-dasharray="5 4"/>':'';
  return `<svg viewBox="0 0 320 214" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><rect width="320" height="214" fill="${sky}"/><path d="M0 75Q55 36 115 73T230 65T320 58V214H0Z" fill="#54796c"/><path d="M0 110Q100 88 320 110V214H0Z" fill="#375f45"/>${local}${stands}${lights}<path d="M84 113H236L264 179H56Z" fill="#3e9560"/><path d="M80 123H240L245 135H75Z M69 149H251L256 161H64Z" fill="#2f8152"/><g fill="none" stroke="#f1f5e8" stroke-width="1.3"><path d="M89 118H231L255 174H65Z M77 146H243 M136 118L134 131H186L184 118 M113 174L120 159H200L207 174"/><ellipse cx="160" cy="146" rx="15" ry="7"/></g><circle cx="160" cy="146" r="1.6" fill="#fff"/></svg>`;
 }
 root.MFLivingClub=Object.freeze({snapshot,scene,tier,facilityTier,refresh:()=>{if(typeof render==='function')decorate();}});
 if(typeof render!=='function')return;
 const en=()=>root.MFI18n?.getLanguage()==='en';
 const tr=(ro,english)=>en()?english:ro;
 const fmt=v=>v===null?'\u2014':v.toLocaleString(en()?'en-GB':'ro-RO');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n;};
 function build(s){
  const section=el('section','mf-living-club');section.dataset.mfLanguage='';
  section.append(el('h3','',tr('Evoluția stadionului','Stadium evolution')));
  const names=[tr('Basic · Teren local','Basic · Local ground'),tr('Medium · Stadion regional','Medium · Regional stadium'),tr('Advanced · Arenă','Advanced · Arena')];
  const facilityName=n=>['Basic','Medium','Advanced'][facilityTier(n)]??'\u2014';
  if(s.tier!==null){const graphic=el('div','mf-living-scene');graphic.innerHTML=scene(s.tier);section.append(graphic,el('p','mf-living-tier',names[s.tier]));}
  const metrics=el('dl','mf-living-metrics');for(const [label,value] of [[tr('Capacitate actuală','Current capacity'),fmt(s.capacity)],[tr('Fani','Fans'),fmt(s.fans)],[tr('Ocupare estimată','Estimated occupancy'),s.occupancy===null?'\u2014':s.occupancy+'%'],[tr('Antrenament','Training'),facilityName(s.training)],[tr('Academie','Academy'),facilityName(s.academy)]]){const cell=el('div');cell.append(el('dt','',label),el('dd','',value));metrics.append(cell);}section.append(metrics);
  if(s.project){const p=s.project;const work=el('div','mf-living-project');work.append(el('strong','',tr('Extindere în curs','Expansion underway')),el('p','',`${tr('Capacitate la final','Capacity on completion')}: ${fmt(p.target)} · ${fmt(p.remaining)} ${tr('etape rămase','steps remaining')}`));if(p.progress!==null){const bar=el('progress');bar.max=100;bar.value=p.progress;bar.setAttribute('aria-label',tr('Progresul construcției','Construction progress'));work.append(bar,el('small','',p.progress+'%'));}section.append(work);}
  section.append(el('p','note',tr('Ilustrație orientativă în trei categorii, după capacitate. Datele istorice rămân neschimbate.','Three capacity-based illustration bands. Historical data is unchanged.')));return section;
 }
 function decorate(){const view=document.getElementById('view');if(!view)return;view.querySelectorAll('.mf-living-club').forEach(n=>n.remove());if(!state)return;
  let host=null;if(tab==='meci'&&current173('meci')==='home')host=view.querySelector('[data-mf-office-module="club"]');else if(tab==='club'&&current173('club')==='facilitati')host=view.querySelector('.st-stadium');if(!host)return;
  const s=snapshot(state,expectedAttendance(state.club));if(s)host.append(build(s));
 }
 const previous=render;render=function(...args){const result=previous.apply(this,args);try{decorate();}catch(e){console.warn('MF Living Club:',e);}return result;};
})(window);
