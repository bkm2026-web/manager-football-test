function auditContent29(){const r=diagReport29,p=diagProgress29,ctx=diagContext29;if(diagWorker29){const percent=p?Math.min(100,Math.round(100*(Math.min(p.completed,p.requested))/p.requested)):0;return `<p role="status" aria-live="polite">${p?`S${p.season} · etapa ${p.week}/${p.total} · ${p.matches} meciuri ale clubului`:'Se pregătește copia carierei…'}</p><progress max="100" value="${esc(percent)}"></progress><p class="note" data-mf-static>Simularea rulează în fundal. Poți continua să navighezi sau să o anulezi.</p><button class="btn ghost big" data-action="audit29cancel" data-mf-static>Anulează testul</button>`;}if(diagError29)return `<p class="check">${esc(diagError29)}</p>`;if(!r||!ctx||ctx.ref!==state||ctx.slot!==slot)return '<p class="note" data-mf-static>Niciun rezultat pentru această carieră în sesiunea curentă.</p>';
 const t=r.total,n=Math.max(1,t.matches),err=Object.entries(r.errors),warn=Object.entries(r.warnings),fmt=v=>Number(v).toFixed(2),summary=(bag,empty)=>bag.length?bag.map(([k,v])=>`<p>${esc(k)} <b>× ${v}</b></p>`).join(''):`<p class="note">${empty}</p>`;
 return `<div class="check ${err.length?'':'ok'}"><b>${err.length?'Au fost detectate probleme':'Nicio eroare structurală detectată'}</b><p class="note">${esc(r.stop)} · ${r.rows.filter(x=>x.completed).length}/${r.requested} sezoane încheiate. Copie: ${esc(r.origin.club)} · S${r.origin.season}, pasul ${r.origin.step}.</p></div><div class="perf29metrics"><div><b>${t.matches}</b><small data-mf-static>Meciuri club</small></div><div><b>${t.aiMatches.toLocaleString('ro-RO')}</b><small data-mf-static>Scoruri simulate AI</small></div><div><b>${t.matches?fmt(t.goals/n):'–'}</b><small data-mf-static>Goluri / meci</small></div><div><b>${t.matches?fmt(t.shots/n):'–'}</b><small data-mf-static>Șuturi / meci</small></div><div><b>${t.matches?fmt(t.xg/n):'–'}</b><small data-mf-static>xG / meci</small></div><div><b>${t.aiMatches?fmt(t.aiGoals/t.aiMatches):'–'}</b><small data-mf-static>Goluri / simulare AI</small></div><div><b>${t.w}–${t.d}–${t.l}</b><small data-mf-static>V–E–Î</small></div><div><b>${(r.elapsedMs/1000).toFixed(1)} s</b><small data-mf-static>Durată test local</small></div></div><details class="e17details" ${err.length?'open':''}><summary>Erori structurale (${err.length} tipuri)</summary>${summary(err,'Nicio eroare în testul efectuat.')}</details><details class="e17details" ${warn.length?'open':''}><summary>Avertismente de echilibru (${warn.length} tipuri)</summary>${summary(warn,'Niciun avertisment la pragurile urmărite.')}<p class="note" data-mf-static>Avertismentele descriu situații din copia simulată, nu erori în sine.</p></details><div class="perf29results">${r.rows.map(x=>`<details><summary>S${x.season} · Liga ${x.division} · ${x.position?'loc '+x.position:x.completed?'final':'parțial'}</summary><p>${x.matches} meciuri · ${x.w}V ${x.d}E ${x.l}Î · ${x.goals} goluri · ${x.reds} eliminări · ${x.injuries} accidentări</p><p>Sold inițial: ${money(x.startCash)}<br>Sold minim: ${money(x.minCash)}<br>Sold final: ${money(x.endCash)}<br>Raport salarial maxim: ${Math.round(x.maxPayroll*100)}%</p></details>`).join('')}</div><button class="btn ghost big" data-action="audit29export" data-mf-static>Descarcă raportul JSON</button><p class="note" data-mf-static>Test fără decizii manuale noi; delegarea existentă poate acționa. Nu certifică absența tuturor erorilor și nu schimbă cariera.</p>`;}
function refreshAudit29(){const el=document.getElementById('audit29content');if(el)el.innerHTML=auditContent29();const run=document.getElementById('audit29run');if(run)run.disabled=!!diagWorker29;}
function cancelAudit29(message='Test anulat. Cariera a rămas neschimbată.'){if(diagWorker29)diagWorker29.terminate();diagWorker29=null;diagProgress29=null;diagError29=message;refreshAudit29();}
function launchAudit29(seasons){if(!state||diagWorker29)return;diagReport29=null;diagError29='';diagProgress29=null;diagContext29={ref:state,slot};if(typeof Worker!=='function'||!workerSource176){diagError29='Browserul nu permite Web Workers; testul izolat nu poate rula.';refreshAudit29();return;}let w,url;try{url=URL.createObjectURL(new Blob([workerSource176],{type:'text/javascript'}));w=new Worker(url);diagWorker29=w;w.onmessage=e=>{if(diagWorker29!==w)return;if(e.data.auditProgress){diagProgress29=e.data.auditProgress;refreshAudit29();return;}w.terminate();diagWorker29=null;diagProgress29=null;if(e.data.audit){diagReport29=e.data.audit;}else diagError29='Testul nu a putut fi finalizat: '+String(e.data.error||'răspuns invalid').slice(0,200);refreshAudit29();};w.onerror=e=>{if(diagWorker29===w)cancelAudit29('Eroare a motorului de test: '+String(e.message).slice(0,150));};w.postMessage({mode:'audit',raw:JSON.stringify(state),uid:uidCounter,seasons});refreshAudit29();}catch(e){w?.terminate();diagWorker29=null;diagError29='Pornirea testului a eșuat: '+String(e.message).slice(0,150);refreshAudit29();}finally{if(url)URL.revokeObjectURL(url);}}
function ratingAudit291(){const a=state.aiRatingMigration291;if(!a)return '';return `<details class="e17details"><summary data-mf-static>Compatibilitate ratinguri AI · 2.9.1+</summary><p class="note">Migrarea S${a.season}: ${a.clubs} cluburi normalizate; ${a.drifted} cu abatere mare; ${a.overflowPlayers} valori individuale în afara limitelor; ${a.inconsistentPlayers} valori inconsistente cu ratingul afișat. Ratingurile existente ale jucătorilor, contractele și istoricul sunt păstrate.</p></details>`;}
function auditPanel29(){return `<section class="panel perf29panel"><span class="perf29tag" data-mf-static>LABORATOR 2.9</span><h2 data-mf-static>Testare masivă a carierei</h2><p data-mf-static>Verifică motorul sportiv, finanțele, clasamentele, loturile, ratingurile interne AI și datele de salvare pe o copie independentă. Testele lungi se opresc la demitere sau eroare de progres.</p><label for="audit29seasons" data-mf-static>Număr de sezoane</label><select id="audit29seasons"><option value="1" data-mf-static>1 · rapid</option><option value="3" selected data-mf-static>3 · standard</option><option value="5" data-mf-static>5 · extins</option><option value="10" data-mf-static>10 · stres</option><option value="25" data-mf-static>25 · anduranță</option><option value="50" data-mf-static>50 · anduranță</option><option value="100" data-mf-static>100 · test secular</option><option value="200" data-mf-static>200 · anduranță extinsă</option><option value="500" data-mf-static>500 · anduranță maximă</option></select><div class="perf29controls"><button id="audit29run" class="btn" data-action="audit29run" ${diagWorker29?'disabled':''} data-mf-static>Pornește testul</button></div><div id="audit29content">${auditContent29()}</div>${ratingAudit291()}</section>`;}
const guide29=viewGuide;viewGuide=function(){if(current173('ghid')==='diagnostic')return page173('ghid','diagnostic',(developerUI2913?auditPanel29()+perfHTML29():'')+'<section class="panel"><h2>Feedback</h2><button class="btn ghost big" type="button" data-report-open data-mf-static>Raportează o problemă</button></section>');return guide29();};

const match29=viewMatch;viewMatch=function(){const html=match29();if(current173('meci')===HOME173&&simNote29?.ref===state){const note=`<div class="perf29note" role="status">${esc(simNote29.text)}</div>`;simNote29=null;return note+html;}return html;};
const handle29=handleE12;handleE12=function(a,t){if(a==='perf29mode'){if(['full','economy'].includes(t.dataset.v)){setPref28('performance',t.dataset.v);applyPerformance29();render();}return true;}if(a==='diag'||a==='audit29run'){if(!developerUI2913)return true;launchAudit29(a==='diag'?3:+document.getElementById('audit29seasons').value);return true;}if(a==='audit29cancel'){cancelAudit29();return true;}if(a==='audit29export'){if(diagReport29&&diagContext29?.ref===state){const url=URL.createObjectURL(new Blob([JSON.stringify(diagReport29,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='Manager_Fotbal_'+GAME_VERSION.replaceAll('.','_')+'_Diagnostic.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}return true;}return handle29(a,t);};
const render29=render;render=function(){const t=performance.now();render29();renderTimes29.push(performance.now()-t);if(renderTimes29.length>30)renderTimes29.shift();};


// 2.9.2 layout preference is independent of the career and shared between squad/market.
function tables292(){return desktop176()&&pref28('layout292','table')!=='cards';}
function layoutHTML292(){return desktop176()?`<div class="layout292"><span class="note" data-mf-static>Afișare desktop</span><button class="btn ghost small" data-action="layout292" data-v="table" aria-pressed="${tables292()}" data-mf-static>Tabel</button><button class="btn ghost small" data-action="layout292" data-v="cards" aria-pressed="${!tables292()}" data-mf-static>Carduri (ca pe mobil)</button></div>`:'';}
let archiveFilter292='euro|CL';
function archiveLabel292(kind,region){if(kind==='euro')return EU[region]?.name||region;if(kind==='regional')return 'Cupă continentală · '+region;if(kind==='nationalWorld')return 'Mondial · selecționate';if(kind==='nationalRegion')return 'Selecționate · '+region;if(kind==='clubWorld')return 'Cupa Mondială a Cluburilor';if(kind==='super')return 'Supercupa · '+region;return region;}
function archiveHTML292(){
 const all=Object.values(competitionArchive292().entries),keys=[...new Set(['euro|CL','euro|EL','euro|ECL',...all.map(e=>e.kind+'|'+e.region)])],labels=k=>archiveLabel292(...k.split('|'));
 if(!keys.includes(archiveFilter292))archiveFilter292=keys[0];
 const rows=all.filter(e=>e.kind+'|'+e.region===archiveFilter292);
 return `<section class="panel archive292" id="archive292"><div class="eyebrow" data-mf-static>PALMARES</div><h2 data-mf-static>Arhiva permanentă a câștigătorilor</h2><p class="note" data-mf-static>Câștigătorii competițiilor din cariera ta. Pentru unele sezoane mai vechi, rezultatele pot lipsi.</p><label data-mf-static>Competiție<select id="archive292filter">${keys.map(k=>`<option value="${esc(k)}" ${k===archiveFilter292?'selected':''}>${esc(labels(k))}</option>`).join('')}</select></label>${smartHistoryRC2('archive-'+keys.indexOf(archiveFilter292),rows,r=>esc(r.winner),r=>esc(labels(archiveFilter292)),r=>r.winner)}</section>`;
}
function wealthHTML292(){const w=wealthStats292();return `<section class="panel wealth292"><h2 data-mf-static>Echilibrul financiar AI</h2><div class="cardmetrics"><div><small data-mf-static>Numerar maxim AI</small><b>${money(w.max)}</b></div><div><small data-mf-static>Cluburi cu peste 1 mld. €</small><b>${w.billion}</b></div><div><small data-mf-static>Investiții cumulative în reînnoire (2.9.2+)</small><b>${money(w.renewal)}</b></div><div><small data-mf-static>Cluburi cu lichiditate peste 3× venituri / salarii</small><b>${w.above}</b></div></div><p class="note" data-mf-static>La bilanț, cluburile AI fără datorii pot reinvesti gradual excedentul peste o rezervă de 2,5× venitul sau costurile anuale: 22% din excedent, plus 6% din surplusul peste 4× venitul anual; plafon 100% sau 150% din venitul anual, fără a consuma rezerva. Cheltuiala simulată de reînnoire nu acordă rating suplimentar și nu schimbă bugetul tău. La import nu se reduc soldurile.</p></section>`;}
const world292=worldHTML;worldHTML=function(){return world292()+archiveHTML292()+(developerUI2913?wealthHTML292():'');};
const legacyView292=legacyHTML27;legacyHTML27=function(){const html=legacyView292();return legacyTab27==='world'?html+archiveHTML292():html;};
const squadView292=viewSquad;viewSquad=function(){const html=squadView292();return ['jucatori','contracte'].includes(current173('lot'))?html.replace('</nav>','</nav>'+layoutHTML292()):html;};
const marketView292=viewMarket;viewMarket=function(){const html=marketView292();return current173('piata')==='oferte'?html.replace('</nav>','</nav>'+layoutHTML292()):html;};
const change292=handleE12Change;handleE12Change=function(el){if(state&&el?.id==='archive292filter'){archiveFilter292=el.value;pages173.archive292=0;render();return true;}return change292(el);};
const action292=handleE12;handleE12=function(a,t){if(a==='layout292'){if(['cards','table'].includes(t.dataset.v)){setPref28('layout292',t.dataset.v);render();}return true;}return action292(a,t);};
const renderParity292=render;render=function(){renderParity292();document.getElementById('view').classList.toggle('market292screen',!!state&&tab==='piata'&&current173('piata')==='oferte');};
const viewAudit292=auditContent29;auditContent29=function(){let html=viewAudit292();if(diagReport29?.wealthBefore&&diagContext29?.ref===state&&diagContext29.slot===slot&&!diagWorker29){const a=diagReport29.wealthBefore,b=diagReport29.wealthAfter;html+=`<details class="e17details"><summary data-mf-static>Economia AI și patrimoniul</summary><p>Cluburi ≥ 1 mld. €: ${a.billion} → ${b.billion}. Numerar maxim: ${money(a.max)} → ${money(b.max)}. Reînnoire capital în test: ${money(Math.max(0,b.renewal-a.renewal))}. Rezultate istorice păstrate: ${diagReport29.archiveEntries}.</p></details>`;}return html;};


// 2.9.4 DEV: use the same rendered match controls; change only their layout.
const matchView294=viewMatch;
viewMatch=function(){
 const html=matchView294(),v=current173('meci');
 if(v==='raport'){
  const f=html173(html),board=f.querySelector(':scope > .board')||f.querySelector('.board');
  if(!board)return html;
  const mode=board.querySelector('.e17match'),pitch=mode?.querySelector('.pitchview');
  if(pitch){const switches=[...mode.querySelectorAll(':scope > .e17switch')];switches.forEach((el,i)=>{el.setAttribute('role','group');el.setAttribute('aria-label',i===0?'Vizualizare tactică':'Perioada analizată');pitch.before(el);});}
  else if(state?.live?.mode23&&state.live.minute23===0){const legacy=board.querySelector('.pitchview');if(legacy)legacy.insertAdjacentHTML('beforebegin','<p class="match294modehint" data-mf-static>Transmisia și hărțile tactice devin disponibile după primul minut jucat.</p>');}
  const direct=[...f.children],head=direct.find(e=>e.classList.contains('ux173crumb')),mainControl=direct.find(e=>e!==board&&e!==head&&!e.classList.contains('warn')&&(e.classList.contains('live23controls')||e.classList.contains('live23resultlink')||e.tagName==='SECTION'&&state.live));
  const stage=document.createElement('div');stage.className='match294stage';const side=document.createElement('div');side.className='match294aside';
  const chooser=document.createElement('div');chooser.className='match294layout';const stack=pref28('match294layout','wide')==='stack';chooser.innerHTML=`<span data-mf-static>Centru de meci · afișare desktop</span><div class="match294choices"><button class="btn ghost small" data-action="match294layout" data-v="wide" aria-pressed="${!stack}" data-mf-static>Două coloane</button><button class="btn ghost small" data-action="match294layout" data-v="stack" aria-pressed="${stack}" data-mf-static>Ca pe mobil</button></div>`;
  const anchor=mainControl||board;anchor.before(chooser,stage);if(mainControl){mainControl.classList.add('match294control');stage.append(mainControl);}stage.append(board);stage.append(side);
  for(const el of direct){if(el!==head&&el!==board&&el!==mainControl&&!el.classList.contains('warn'))side.append(el);}
  return out173(f);
 }
 if(state.live&&['tactica','schimbari','analiza','adversar'].includes(v)){
  const f=html173(html),head=f.querySelector('.ux173crumb');if(head){const n=document.createElement('nav');n.className='match294nav';n.setAttribute('aria-label','Comenzi meci interactiv');n.innerHTML=`<b>${esc(liveLabel23(state.live))} · ${esc(state.live.score.join('–'))}</b>`+[['raport','← Meci live'],['tactica','Tactică'],['schimbari','Schimbări'],['analiza','Analiză'],['adversar','Adversar']].map(([k,label])=>`<button class="btn ghost small" data-action="ux173go" data-target="meci" data-v="${esc(k)}" ${v===k?'aria-current="page"':''}>${label}</button>`).join('');head.after(n);return out173(f);}
 }
 return html;
};
const liveLayoutRender294=render;render=function(){liveLayoutRender294();const view=document.getElementById('view');const report=!!state&&tab==='meci'&&current173('meci')==='raport'&&!!view.querySelector('.match294stage');view.classList.toggle('match294report',report);view.classList.toggle('match294stack',report&&pref28('match294layout','wide')==='stack');};
const liveLayoutHandler294=handleLive23;handleLive23=function(a,t){if(a==='match294layout'){if(['wide','stack'].includes(t.dataset.v)){setPref28('match294layout',t.dataset.v);render();}return true;}return liveLayoutHandler294(a,t);};



// 2.9.4: conservative capital-funded recovery; no fictitious revenue or cash credit.
function leagueIndex294(code=activeCode()){
  const revised=state?.expansionRulesVersion===1;
  return clamp(Number(state?.leagueEconomy294?.[code]?.factor)||1,.85,revised?1.45:1.65);
}
function evolveLeagues294(){
  const S=state;
  if(!S||S.leagueEconomySeason294===S.season)return;
  const revised=S.expansionRulesVersion===1,ranks=coefRanking(),groups={};
  for(const t of [...S.teams,...S.foreign]){
    if(t.div!==1)continue;
    const code=t.cc||activeCode();
    (groups[code]??=[]).push(qualifyingStrengthRC2(t.id));
  }
  const data=S.leagueEconomy294??={};
  for(const [code,ratings] of Object.entries(groups)){
    const l=WORLD.find(x=>x[1]===code);
    if(!l)continue;
    const rank=ranks.indexOf(l[0]),avg=ratings.reduce((a,b)=>a+b,0)/ratings.length,base=(l[2]+l[3])/2;
    const continental=rank>=0&&isEuropean(l[0])?Math.max(0,(12-rank)/12)*(revised?.24:.35):0;
    const target=clamp(1+(avg-base)*.035+continental,.85,revised?1.45:1.65),prev=leagueIndex294(code);
    const step=revised?.025:.035;
    data[code]={factor:Math.round((prev+clamp((target-prev)*.16,-step,step))*10000)/10000,
      avg:Math.round(avg*10)/10,rank:rank<0?null:rank+1,season:S.season};
  }
  S.leagueEconomySeason294=S.season;
  if(masterFullActive21(S))masterTVRoll21(S,S.season+1);
}
function capitalAllowance294(div=myDiv(),rec=null){if(!state?.club||div<=1)return 0;const c=state.club,d=delegation241();if(!d.dynamic26||d.modes.finance!=='auto'||totalDebt27(c)>0)return 0;const base=Math.max(1,rec??eligibleRevenue176().rec),cash=Math.max(0,c.budget);if(cash<Math.max(1500000,base*4))return 0;return Math.floor(Math.max(0,Math.min(base*2.5,(cash-base*3)*.025)));}
function complianceBase294(f=eligibleRevenue176()){return Math.max(1,f.eligible+capitalAllowance294(myDiv(),f.rec));}
function sportingRisk294(){const c=state.club,avg=DIVS[myDiv()].avg,xi=squadLevel(),f=(state.form||[]).slice(-10),w=f.filter(x=>x==='w').length,core=state.squad.filter(p=>!p.loanIn&&p.cy<=1&&p.age<35&&p.ovr>=avg).length;return {xi,avg,core,urgent:xi<avg-3||state.squad.length<20||core>=5||(f.length>=8&&w<=1),poor:xi<avg-3||(f.length>=8&&w<=1)};}
function reserveAlert294(){const S=state,c=S.club;if(S.stepN%4!==0||S.seasonOver||S.live||S.fired)return;const r=sportingRisk294();if(r.urgent&&c.alert294!==S.season){c.alert294=S.season;inbox('Alertă sportivă: lot vulnerabil. Verifică titularii, juniorii și contractele. Club → Plan strategic.','board',{tab:'club',sub:'facilitati'});}}
function strategicPlan294(){const S=state,c=S.club,f=eligibleRevenue176(),l=effectiveMandate26(),r=sportingRisk294(),support=capitalAllowance294(myDiv(),f.rec),fs=facilitySpecs(c),staff=Object.keys(STAFF),need=FORMATIONS[c.formation].need,rows=['P','F','M','A'].map(k=>{const ps=S.squad.filter(p=>p.pos===k);return `<p data-mf-text>${esc(POS[k]||k)}: ${ps.length} / ${need[k]+1} · ${ps.filter(p=>p.cy<=1&&!p.loanIn).length} contracte scurte</p>`;}).join('');return `<section class="panel"><div class="eyebrow" data-mf-static>PLAN STRATEGIC</div><h2 data-mf-static>Dezvoltare pe 5 sezoane</h2><div class="cardmetrics"><div><small data-mf-static>Obiectiv curent</small><b data-mf-text>${r.poor?'Reconstrucție':myDiv()>1?'Promovare':strategicClub294()?'Competitivitate europeană':'Consolidare'}</b></div><div><small data-mf-static>Fond strategic proiecte / sezon</small><b>${money(l.projectBudget)}</b></div><div><small data-mf-static>Rezervă de capital eligibilă FFP</small><b>${money(support)}</b></div><div><small data-mf-static>Indice economic campionat</small><b>${leagueIndex294().toFixed(2)}×</b></div></div><p class="note" data-mf-static>Capitalul propriu nu este venit. Pentru proiectele cluburilor solvabile din prima divizie, întreținerea poate utiliza o rezervă anuală de maximum 0,6% din capital și 15% din venitul intern. În diviziile inferioare, cluburile solvabile cu mandat dinamic și finanțe automate pot folosi o rezervă limitată pentru reconstrucție; cheltuielile reduc numerarul real. Nu sunt anulate sancțiuni istorice sau demiteri.</p><details class="e17details"><summary data-mf-static>Priorități și blocaje</summary><p data-mf-static>1. Contracte și acoperirea posturilor. 2. Staff tehnic. 3. Academie, antrenament, medical, scouting. 4. Stadion dacă există cerere. 5. Recrutare pentru nivelul următor.</p>${rows}<p>Staff: ${staff.filter(k=>c.staff[k]>0).length}/${staff.length} posturi, ${staff.filter(k=>c.staff[k]===STAFF_MAX()).length} la nivelul maxim al diviziei.</p>${fs.filter(x=>!x.limit&&x.level<x.max).map(x=>`<p>${esc(x.name)}: ${esc(projectCheck294(x,l).ok?'eligibil':projectCheck294(x,l).reason||'blocat')}</p>`).join('')}</details></section>`;}
const oldFacilities294=facilities17;facilities17=function(){return strategicPlan294()+oldFacilities294();};
const oldCountryEcon294=countryEcon;countryEcon=function(t){const e=oldCountryEcon294(t),f=leagueIndex294(t.cc||activeCode());return {...e,tv:e.tv*masterTVFactor21(t.cc||activeCode()),fac:e.fac*f};};
const oldRecoveryReview294=reviewRecovery27;reviewRecovery27=function(){const c=state.club,f=eligibleRevenue176(),support=capitalAllowance294(myDiv(),f.rec),r=recovery27();if(support>0&&c.budget>0&&!recoveryDebt27(c)&&r?.auto){const z=recoveryForecast27();if(z.wages<=(f.eligible+support)*.70&&z.net>=-support){if(r.active)r.active=false;return;}}oldRecoveryReview294();};
const oldStaffExpiry294=expireStaff26;expireStaff26=function(){const c=state.club;for(const k of Object.keys(c.staff||{})){const rec=staffRecord26(k);if(!rec||rec.age<68)continue;(c.retiredStaff294??=[]).push({role:k,name:rec.name,age:rec.age,level:rec.level,season:state.season});c.staff[k]=0;delete c.staffPeople[k];inbox(STAFF[k].name+' · '+rec.name+' s-a pensionat. Postul este disponibil.','con');}oldStaffExpiry294();};
const oldStaffCandidate294=staffCandidate241;staffCandidate241=function(k){if(k==='youth'&&!state.live&&!state.seasonOver&&!state.fired){const S=state,d=delegation241(),l=effectiveMandate26(),w=weakestStarters(),need=FORMATIONS[S.club.formation].need;const depth=depth296();const essential=S.youth.filter(x=>essentialRecruitMF31('youth',x)).sort((a,b)=>a.wage-b.wage||b.ovr-a.ovr||String(a.id).localeCompare(String(b.id)))[0];if(essential){const st=staffFor241(k);return {task:k,args:{id:essential.id},text:'Promovare esențială: '+essential.name,cost:0,wage:essential.wage,role:st.role,skill:st.skill,internal:st.internal,step:S.stepN,minute:null};}const x=S.youth.filter(x=>x.age>=17&&(x.pos!=='P'||depth.P.count<3)&&x.ovr>=Math.max(35,w[x.pos]-3)&&(!payrollRule176(x.wage).blocked)&&staffSpend241(0,x.wage)&&autoPayroll292('youth',x.wage)&&(S.squad.filter(y=>y.pos===x.pos).length<need[x.pos]+1||x.ovr>=w[x.pos]+2)).sort((a,b)=>(b.ovr-w[b.pos]+depth[b.pos].gap*10)-(a.ovr-w[a.pos]+depth[a.pos].gap*10)||b.pot-a.pot)[0];if(x&&u1AutoSpace()){const st=staffFor241(k);return {task:k,args:{id:x.id},text:'Promovează prioritar '+x.name,cost:0,wage:x.wage,role:st.role,skill:st.skill,internal:st.internal,step:S.stepN,minute:null};}}return oldStaffCandidate294(k);};


// 2.9.6: depth diagnostics and bounded AI recruitment.
function depth296(){const need=FORMATIONS[state.club.formation]?.need||FORMATIONS['4-4-2'].need;return Object.fromEntries(NAT296_POS.map(k=>{const ps=state.squad.filter(p=>p.pos===k),count=ps.length,target=need[k]+(k==='P'?1:2);return [k,{count,need:need[k],target,gap:Math.max(0,target-count),expiring:ps.filter(p=>!p.loanIn&&p.cy<=1).length}];}));}
function depthHTML296(){const d=depth296();return `<section class="panel depth296"><div class="eyebrow" data-mf-static>Planificare lot</div><h2 data-mf-static>Acoperire pe posturi</h2><div class="depth296grid">${NAT296_POS.map(k=>{const x=d[k];return `<div class="${x.gap?'depth296warn':''}"><small data-mf-text>${POS_PL[k]}</small><b>${x.count} / ${x.target}</b><span data-mf-text>${x.gap?'Necesar +'+x.gap:'Acoperit'} · ${x.expiring} expiră</span></div>`;}).join('')}</div><p class="note" data-mf-static>Ținte de rotație, nu praguri obligatorii. AI prioritizează posturile deficitare și contractele care expiră, fără a depăși bugetul și FFP.</p></section>`;}
const strategic296Base=strategicPlan294;strategicPlan294=function(){return strategic296Base()+depthHTML296();};
// Verification of all three competitions, not only individual tables.
function internationalAudit008(){
  if(state.expansionRulesVersion!==1)return [];
  const problems=[];
  for(const key of EU_KEYS){
    const comp=state.euro.comps[key],members=new Set(comp.teams),pairs=new Set();
    if(comp.teams.some(id=>!T(id)||!isEuropean(countryOf(id))||!swissRouteEligible006(T(id))))problems.push('Eligibilitate europeană '+key);
    if(comp.lfix.length!==(key==='ECL'?6:8))problems.push('Calendar european '+key);
    const home=new Map(comp.teams.map(id=>[id,0]));
    for(const round of comp.lfix){
      const seen=new Set();
      for(const [a,b] of round){
        const pair=Math.min(a,b)+'|'+Math.max(a,b);
        if(!members.has(a)||!members.has(b)||a===b||seen.has(a)||seen.has(b)||pairs.has(pair))problems.push('Meci european invalid '+key);
        pairs.add(pair);seen.add(a);seen.add(b);
        home.set(a,(home.get(a)||0)+1);
      }
      if(seen.size!==members.size)problems.push('Etapă europeană incompletă '+key);
    }
    if([...home.values()].some(n=>n!==comp.lfix.length/2))problems.push('Acasă/deplasare dezechilibrat '+key);
    if(state.seasonOver&&(!Number.isInteger(comp.winner)||!members.has(comp.winner)))problems.push('Câștigătoare europeană invalidă '+key);
  }
  for(const season of state.globalHistory.slice(-1)){
    const cups=season.cups.filter(c=>c.entrants);
    const entrants=cups.flatMap(c=>c.entrants);
    if(cups.length&&(entrants.length!==ALL_COUNTRIES().length||new Set(entrants).size!==entrants.length))problems.push('Înscrieri continentale duplicate sau absente');
    for(const cup of cups)if(cup.entrants.some(c=>competitionRegion008(c)!==cup.region)||!cup.winner)problems.push('Cupă continentală invalidă '+cup.region);
  }
  const clubs=state.globalClubHistory.at(-1);
  if(clubs?.entrants){
    const names=clubs.entrants.map(t=>t.name);
    if(new Set(names).size!==names.length||!names.includes(clubs.winner)||names.length>8)problems.push('Tablou mondial al cluburilor invalid');
  }
  for(const season of state.nationalHistory.slice(-1)){
    const entrants=season.results.flatMap(r=>r.entrants||[]);
    if(new Set(entrants).size!==entrants.length)problems.push('Selecționată înscrisă de mai multe ori');
    for(const round of season.results.filter(r=>r.entrants)){
      if(!round.entrants.includes(round.winner)||round.entrants.length>(season.type==='Mondial'?32:16))problems.push('Tablou național invalid '+round.region);
    }
  }
  return problems;
}
function coefficientAudit296(){const S=state,q=S.coef,ids=EU_KEYS.flatMap(k=>S.euro.comps[k].teams);const issues=[];if(ids.length!==108||new Set(ids).size!==108)issues.push('Echipă duplicată între cupele europene');for(const [name,v] of Object.entries(q.cur)){if(!Number.isFinite(v.pts)||v.pts<0||!Number.isInteger(v.n)||v.n<0)issues.push('Coeficient curent invalid: '+name);if(v.leagueN!==undefined&&v.n<v.leagueN)issues.push('Numitor insuficient: '+name);}for(const [name,v] of Object.entries(q.hist)){if(v.length>5||v.some(x=>!Number.isFinite(x)||x<0))issues.push('Istoric coeficient invalid: '+name);}return issues;}


// 2.9.17 expansion preview: new career schema; never mutate the old league catalogue.
const LEGACY_WORLD_2917=JSON.parse(JSON.stringify(WORLD)), LEGACY_RO_2917=JSON.parse(JSON.stringify(RO_LISTS));
const WORLD_COUNTS_2917={"ROU":[16,22],"ENG":[20,24],"ESP":[20,22],"ITA":[20,20],"GER":[18,18],"FRA":[18,18],"POR":[18,18],"NED":[18,20],"BEL":[16,16],"TUR":[18,20],"CZE":[16,16],"GRE":[14,20],"POL":[18,18],"DEN":[12,12],"NOR":[16,16],"SUI":[12,10],"AUT":[12,16],"ISR":[14,16],"SCO":[12,10],"CRO":[10,12],"CYP":[14,16],"SRB":[16,16],"SWE":[16,16],"HUN":[12,16],"UKR":[16,16],"SVN":[10,16],"AZE":[12,10],"BUL":[16,20],"SVK":[12,16],"KAZ":[14,16],"MDA":[8,12],"ARM":[10,14],"IRL":[10,10],"BIH":[10,16],"LAT":[10,14],"FIN":[12,10],"FRO":[10,10],"KOS":[10,20],"ISL":[12,12],"MKD":[12,16],"GEO":[10,10],"BLR":[16,18],"LTU":[10,16],"ALB":[10,12],"MLT":[12,16],"LUX":[16,16],"MNE":[10,10],"WAL":[12,16],"EST":[10,10],"NIR":[12,12],"GIB":[10,0],"AND":[10,8],"SMR":[16,0],"RUS":[16,18],"BRA":[20,20],"ARG":[30,36],"URU":[16,14],"COL":[20,16],"CHI":[16,16],"MEX":[18,16],"USA":[30,24],"CAN":[8,0],"CRC":[12,16],"HON":[10,20],"MAR":[16,16],"EGY":[18,18],"RSA":[16,16],"NGA":[20,20],"ALG":[16,32],"JPN":[20,20],"KOR":[12,14],"CHN":[16,16],"KSA":[18,18],"IRN":[16,18],"AUS":[14,16],"NZL":[10,16],"FIJ":[10,8],"SOL":[12,0],"PNG":[10,0]};
const WORLD_EXTRA_2917=[["Rusia","RUS","Europa",80,58],["Uruguay","URU","America de Sud",76,56],["Columbia","COL","America de Sud",77,58],["Chile","CHI","America de Sud",75,56],["Canada","CAN","America de Nord",70,54],["Costa Rica","CRC","America de Nord",70,54],["Honduras","HON","America de Nord",69,53],["Nigeria","NGA","Africa",72,54],["Algeria","ALG","Africa",74,54],["China","CHN","Asia",74,55],["Arabia Saudită","KSA","Asia",82,60],["Iran","IRN","Asia",75,56],["Fiji","FIJ","Oceania",60,44],["Insulele Solomon","SOL","Oceania",57,42],["Papua Noua Guinee","PNG","Oceania",55,40]];
const WORLD_NAMES_2917={"ROU":["FC Snagov","FC Bran","FC Corbeanca","FC Chiajna","FC Mogoșoaia","FC Tunari","FC Berceni","FC Clinceni","FC Cernica","FC Șelimbăr","FC Rășinari","FC Praid","FC Săpânța","FC Costinești","FC Jurilovca","FC Roșia Montană","FC Moara Vlăsiei","FC Balotești","FC Ciolpani","FC Brănești","FC Domnești","FC Ciorogârla","FC Jilava","FC Agigea","FC Cumpăna","FC Tuzla","FC Murighiol","FC Bârsana","FC Putna","FC Sucevița","FC Cacica","FC Moieciu","FC Fundata","FC Prejmer","FC Hărman","FC Biertan","FC Viscri","FC Rimetea","FC Afumați","FC Dascălu","FC Dobroești","FC Glina","FC Gruiu","FC Periș","FC Vidra","FC Cornetu","FC Copăceni","FC Găneasa","FC Cucuteni","FC Corbi","FC Lerești","FC Densuș","FC Ciocănești","FC Botiza","FC Poiana Stampei","FC Vama","FC Mănăstirea Humorului","FC Sânpetru","FC Cristian","FC Sadu","FC Vama Buzăului","FC Sâmbăta de Sus"],"ENG":["Bibury FC","Castle Combe FC","Adlestrop FC","Aldsworth FC","Amberley FC","Ampney Crucis FC","Ascott-under-Wychwood FC","Asthall FC","Bledington FC","Blockley FC","Bourton-on-the-Hill FC","Broad Campden FC","Chadlington FC","Chalford FC","Chedworth FC","Churchill FC","Clanfield FC","Colesbourne FC","Coln St Aldwyns FC","Combe FC","Compton Abdale FC","Daglingworth FC","Donnington FC","Dumbleton FC","Duntisbourne Abbots FC","Duntisbourne Leer FC","Duntisbourne Rouse FC","Eastleach FC","Ebrington FC","Filkins FC","Frampton on Severn FC","Great Rissington FC","Great Tew FC","Guiting Power FC","Ilmington FC","Kelmscott FC","Kemble FC","Little Rissington FC","Longborough FC","Lower Slaughter FC","Bourton-on-the-Water FC","Stow-on-the-Wold FC","Upper Slaughter FC","Lower Slaughter FC","Chipping Campden FC","Broadway FC","Burford FC","Painswick FC"],"ESP":["Patones CF","Abejar CF","Adradas CF","Alconaba CF","Alcubilla de Avellaneda CF","Alcubilla de las Peñas CF","Aldealafuente CF","Aldealices CF","Aldealpozo CF","Aldealseñor CF","Aldehuela de Periáñez CF","Las Aldehuelas CF","Alentisque CF","Aliud CF","Almajano CF","Almaluez CF","Almarza CF","Almazul CF","Almenar de Soria CF","Alpanseque CF","Arancón CF","Arenillas CF","Arévalo de la Sierra CF","Ausejo de la Sierra CF","Baraona CF","Barca CF","Barcones CF","Bayubas de Abajo CF","Bayubas de Arriba CF","Beratón CF","Blacos CF","Bliecos CF","Borjabad CF","Borobia CF","Buberos CF","Buitrago CF","Cabrejas del Campo CF","Cabrejas del Pinar CF","Calatañazor CF","Caltojar CF","Albarracín CF","Aínsa CF","Alquézar CF","Valderrobres CF","Anento CF","Calaceite CF"],"ITA":["AC Castelmezzano","AC Calascio","AC Canistro","AC Accettura","AC Ginestra","AC Pietrapertosa","AC Rapone","AC Caccuri","AC Castelsilano","AC Cerisano","AC Crucoli","AC Ferruzzano","AC Fiumefreddo Bruzio","AC Gerace","AC Monasterace","AC Morano Calabro","AC Pazzano","AC Riace","AC Roghudi","AC Roseto Capo Spulico","AC San Demetrio Corone","AC Santa Severina","AC Scilla","AC Sellia","AC Stilo","AC Atena Lucana","AC Caselle in Pittari","AC Castello del Matese","AC Castelpoto","AC Chiusano di San Domenico","AC Circello","AC Conca della Campania","AC Letino","AC Montefusco","AC Pietraroja","AC Pisciotta","AC Pollica","AC Ruviano","AC San Mauro Cilento","AC Sant'Arcangelo Trimonte"],"GER":["FC Ramsau bei Berchtesgaden","FC Ainring","FC Anger","FC Bayerisch Gmain","FC Schneizlreuth","FC Thundorf","FC Feldkirchen","FC Perach","FC Straß","FC Ulrichshögl","FC Adelstetten","FC Bicheln","FC Bruch","FC Gessenhart","FC Hammerau","FC Hausmoning","FC Heidenpoint","FC Thundorfer Mühle","FC Wenig","FC Wiesbach","FC Winkeln","FC Aufham","FC Höglwörth","FC Steinhögl","FC Vachenlueg","FC Hadermarkt","FC Hainham","FC Högl","FC Holzhausen","FC Irlberg","FC Jechling","FC Moosbacherau","FC Prasting","FC Reitberg","FC Stockham","FC Stoißberg"],"FRA":["FC Gordes","FC Aiguèze","FC Ainhoa","FC Angles-sur-l'Anglin","FC Ansouis","FC Apremont-sur-Allier","FC Arlempdes","FC Ars-en-Ré","FC Aubeterre-sur-Dronne","FC Autoire","FC Auvillar","FC Balazuc","FC Barfleur","FC Bargème","FC Baume-les-Messieurs","FC Belcastel","FC Bergheim","FC Beuvron-en-Auge","FC Beynac-et-Cazenac","FC Blangy-le-Château","FC Blesle","FC Bonneval-sur-Arc","FC Brousse-le-Château","FC Bruniquel","FC Camon","FC Candes-Saint-Martin","FC Capdenac-le-Haut","FC Cardaillac","FC Carennac","FC Castelnau-de-Montmiral","FC Castelnaud-la-Chapelle","FC Castelnou","FC Charroux","FC Château-Chalon","FC Châteauneuf","FC Coaraze"],"BRA":["Amarantina FC","Antônio Pereira FC","Cachoeira do Campo FC","Engenheiro Correia FC","Glaura FC","Lavras Novas FC","Miguel Burnier FC","Rodrigo Silva FC","Santa Rita de Ouro Preto FC","Santo Antônio do Leite FC","São Bartolomeu FC","Santo Antônio do Salto FC","Três Barras da Estrada Real FC","Milho Verde FC","São Gonçalo do Rio das Pedras FC","Vila Deputado Augusto Clementino FC","Pedro Lessa FC","Capivari FC","Bandeirantes FC","Cachoeira do Brumado FC","Camargos FC","Cláudio Manoel FC","Furquim FC","Monsenhor Horta FC","Trancoso FC","Caraíva FC","Penedo FC","Visconde de Mauá FC","São Jorge FC","Capão FC","Lençóis FC","Itaúnas FC"],"ARG":["CA Villa Traful","CA Altamira","CA Bahía San Blas","CA Los Pocitos","CA Beruti","CA Copetonas","CA Barker","CA Carlos Keen","CA Crotto","CA Azcuénaga","CA Dufaur","CA Gouin","CA Purmamarca","CA San Francisco de Alfarcito","CA Camarones","CA Moisés Ville","CA La Carolina","CA Isla Martín García","CA La Angelita","CA Concepción del Yaguareté Corá","CA Villa Tulumba","CA Mar de las Pampas","CA Puerto Pirámides","CA Zenón Pereyra","CA Villa General Belgrano","CA La Cumbrecita","CA Cachi","CA Iruya","CA Tilcara","CA Humahuaca","CA Tafí del Valle","CA San Javier"],"MEX":["Real de Catorce CF","Suytunchén CF","Yaxché Casares CF","Cheumán CF","Chalmuch CF","Dzibilchaltún CF","Dzidzilché CF","Dzoyaxché CF","Hunxectamán CF","Kikteil CF","Noc Ac CF","Petac CF","Sac-Nicté CF","San Antonio Hool CF","San Ignacio Tesip CF","Santa María Chi CF"],"USA":["Peacham SC","Burke Hollow SC","East Hardwick SC","East Lyndon SC","East Ryegate SC","East St. Johnsbury SC","Lower Waterford SC","Lyndon Corner SC","Mackville SC","McIndoe Falls SC","Passumpsic SC","Ryegate Corner SC","South Kirby SC","South Ryegate SC","St. Johnsbury Center SC","Upper Waterford SC","Stowe SC","Woodstock SC","Grafton SC","Manchester Center SC","Waitsfield SC","Warren SC","Dorset SC","Weston SC","Chester SC","Newfane SC"],"JPN":["FC Shirakawa","FC Shinshinotsu","FC Shimamaki","FC Makkari","FC Rusutsu","FC Kamoenai","FC Akaigawa","FC Shimukappu","FC Otoineppu","FC Shosanbetsu","FC Sarufutsu","FC Nishiokoppe","FC Nakasatsunai","FC Sarabetsu","FC Tsurui","FC Yomogita","FC Biei","FC Higashikawa","FC Niseko","FC Takayama","FC Tsumago","FC Magome","FC Ogimachi","FC Ouchi-juku"],"KOR":["Hahoe FC","Yangdong FC","Hajang FC","Nogok FC","Miro FC","Gagok FC","Singi FC","Hwachon FC","Duchon FC","Naechon FC","Seoseok FC","Bukbang FC","Gangnim FC","Mitan FC","Bangnim FC","Bongpyeong FC"],"MAR":["AS Imlil","AS Abadou","AS Aghbar","AS Aït Aadel","AS Aït Faska","AS Aït Hkim Aït Yzid","AS Aït Sidi Daoud","AS Amghras","AS Anougal","AS Asni","AS Azgour","AS Dar Jamaa","AS Ghmate","AS Ighil","AS Iguerferouane","AS Ijoukak"],"EGY":["Tunis SC","Abhit SC","Abjij SC","Abu Dinqash SC","Abu Jandir SC","Abu Junshu SC","Abu Kisah SC","Abu Salih SC","Abu Sir Difinnu SC","Al Ajamiyin SC","Al Alam SC","Al Amiriyah SC","Aslan SC","Al Aziziyah SC","Fidimin SC","Qasr Qarun SC"],"RSA":["Nieu-Bethesda FC","Hogsback FC","Rhodes FC","Thornhill FC","Leipoldtville FC","Elands Bay FC","Graafwater FC","Coffee Bay FC","Chintsa FC","Qolora Mouth FC","Haga-Haga FC","Rietbron FC","Klipplaat FC","Wupperthal FC","Salem FC","Krakeelrivier FC"],"AUS":["Gundaroo FC","Binalong FC","Bookham FC","Bowning FC","Sutton FC","Wee Jasper FC","Burrinjuck FC","Wallaroo FC","Murrumbateman FC","Bredbo FC","Dalgety FC","Delegate FC","Numeralla FC","Bibbenluke FC","Cathcart FC","Jerangle FC","Tilba Tilba FC","Central Tilba FC","Berrima FC","Kangaroo Valley FC","Wollombi FC","Milton FC","Moruya FC","Braidwood FC"],"NZL":["Ōkārito AFC","Ōtira AFC","Ikamatua AFC","Tōtara Flat AFC","Ahaura AFC","Ngahere AFC","Jacksons AFC","Whataroa AFC","Harihari AFC","Punakaiki AFC","Moana AFC","Ruatapu AFC","Kaniere AFC","Bruce Bay AFC","Haast AFC","Fox Glacier AFC","Akaroa AFC","Arrowtown AFC","Glenorchy AFC","Clyde AFC","Cardrona AFC","Naseby AFC","St Bathans AFC","Ophir AFC","Hampden AFC","Owaka AFC"],"POR":["FC Monsanto","FC Piódão","FC Sortelha","FC Marialva","FC Castelo Novo","FC Belmonte","FC Linhares da Beira","FC Almeida","FC Castelo Rodrigo","FC Idanha-a-Velha","FC Trancoso","FC Talasnal"],"CRO":["NK Motovun","NK Grožnjan","NK Hum","NK Rastoke","NK Bale","NK Kumrovec","NK Trakošćan","NK Oprtalj","NK Lubenice","NK Krapanj","NK Stari Grad","NK Vrbnik"],"SUI":["FC Grimentz","FC Mürren","FC Gimmelwald","FC Lauterbrunnen","FC Kandersteg","FC Andermatt","FC Morcote","FC Guarda","FC Splügen","FC Soglio","FC Vrin","FC Evolène","FC Triesenberg"],"AUT":["SV Hallstatt","SV Alpbach","SV Dürnstein","SV Heiligenblut","SV Lech","SV Zell am Ziller","SV Obertauern","SV Ramsau am Dachstein","SV Wagrain","SV Sankt Gilgen","SV Mauterndorf","SV Galtür"],"RUS":["FK Suzdal","FK Kizhi","FK Vyatskoye","FK Teriberka","FK Kimzha","FK Kinerma","FK Izborsk","FK Bolshiye Koty"],"SVN":["NK Štanjel","NK Lipica","NK Bohinjska Bistrica","NK Stara Fužina","NK Brezje","NK Žirovnica","NK Kobarid","NK Drežnica"],"POL":["KS Białowieża","KS Zalipie","KS Chochołów","KS Łącko","KS Koniaków","KS Istebna","KS Lipnica Murowana","KS Kruszyniany","KS Bohoniki","KS Wąchock"],"TUR":["Şirincespor","Cumalıkızıkspor","Adatepespor","Birgispor","Mustafapaşaspor","Uçhisarspor","Göremespor","Sığacıkspor"],"NOR":["Reine IL","Henningsvær IL","Å IL","Flåm IL","Undredal IL","Balestrand IL","Geiranger IL","Borgund IL"],"SCO":["Luss FC","Plockton FC","Crail FC","Culross FC","Ballater FC","Braemar FC","Tobermory FC","Killin FC"],"IRL":["Doolin FC","Cong FC","Adare FC","Roundstone FC","Sneem FC","Baltimore FC","Allihies FC","Eyeries FC"],"NIR":["Bushmills FC","Cushendun FC","Cushendall FC","Glenarm FC","Portballintrae FC","Broughshane FC","Hillsborough FC","Greyabbey FC"],"WAL":["Beddgelert FC","Betws-y-Coed FC","Portmeirion FC","Llanberis FC","Llangrannog FC","Aberdaron FC","Solva FC","Rhayader FC"],"ISL":["Vík FC","Skógar FC","Húsafell FC","Hólar FC","Hofsós FC","Borgarfjörður Eystri FC","Reykholt FC","Flúðir FC"],"FRO":["Gjógv IF","Saksun IF","Tjørnuvík IF","Kirkjubøur IF","Gasadalur IF","Bøur IF","Funningur IF","Oyndarfjørður IF"],"MDA":["FC Butuceni","FC Trebujeni","FC Ivancea","FC Căpriana","FC Saharna","FC Țipova","FC Cobani","FC Pohrebea"],"BUL":["FC Kovachevitsa","FC Leshten","FC Shiroka Laka","FC Zheravna","FC Arbanasi","FC Bozhentsi","FC Bansko"],"ALB":["FC Theth","FC Valbonë","FC Dhërmi","FC Qeparo","FC Vuno","FC Lin","FC Voskopoje","FC Dardhë"],"GEO":["FK Ushguli","FK Shatili","FK Omalo","FK Juta","FK Dartlo","FK Stepantsminda","FK Sighnaghi"],"AND":["FC Ordino","FC Pal","FC Arinsal","FC Llorts","FC El Serrat","FC Anyós","FC Sispony","FC Xixerella","FC Nagol","FC Aixovall","FC Aubinyà","FC Juberri","FC Fontaneda","FC Bixessarri","FC Ransol","FC Soldeu","FC El Tarter","FC Canillo"],"SMR":["AC Acquaviva","AC Borgo Maggiore","AC Chiesanuova","AC Domagnano","AC Faetano","AC Fiorentino","AC Montegiardino","AC Serravalle","AC Dogana","AC Falciano","AC Cailungo","AC Murata","AC Fiorina","AC Torraccia","AC Gualdicciolo","AC Galazzano"],"GIB":["FC Catalan Bay"],"CAN":["Peggy’s Cove FC","Lunenburg FC","Baddeck FC","Mabou FC","Chéticamp FC","Victoria-by-the-Sea FC","Tadoussac FC","Elora FC"],"URU":["CA Cabo Polonio","CA Punta del Diablo","CA Aguas Dulces","CA Valizas","CA Garzón","CA Villa Serrana","CA Santa Ana","CA Las Cañas"],"CHI":["FC Pomaire","FC Putre","FC Toconao","FC Socaire","FC Camarones","FC Chiu Chiu","FC Chapiquiña","FC Caspana"],"COL":["FC Barichara","FC Jardín","FC Guatapé","FC Salento","FC Filandia","FC Monguí","FC Cucunubá","FC Mompox"],"FIJ":["FC Navala","FC Viseisei","FC Nabukaluka","FC Namosi","FC Vuna","FC Somosomo"],"SOL":["FC Auki","FC Gizo","FC Munda","FC Noro","FC Tulagi","FC Buala"],"PNG":["FC Kokoda","FC Kundiawa","FC Goroka","FC Wabag","FC Tari","FC Lufa"]};
const WORLD_PREFIX_2917={"ROU":["FC ",""],"ENG":[""," FC"],"ESP":[""," CF"],"ITA":["AC ",""],"GER":["FC ",""],"FRA":["FC ",""],"POR":["FC ",""],"NED":["SV ",""],"BEL":["FC ",""],"TUR":["","spor"],"CZE":["SK ",""],"GRE":["AO ",""],"POL":["KS ",""],"DEN":[""," BK"],"NOR":[""," IL"],"SUI":["FC ",""],"AUT":["SV ",""],"ISR":["FC ",""],"SCO":[""," FC"],"CRO":["NK ",""],"CYP":["FC ",""],"SRB":["FK ",""],"SWE":[""," IF"],"HUN":[""," SE"],"UKR":["FK ",""],"SVN":["NK ",""],"AZE":["FK ",""],"BUL":["FC ",""],"SVK":["FK ",""],"KAZ":["FK ",""],"MDA":["FC ",""],"ARM":["FK ",""],"IRL":[""," FC"],"BIH":["FK ",""],"LAT":["FK ",""],"FIN":[""," IF"],"FRO":[""," IF"],"KOS":["FK ",""],"ISL":[""," FC"],"MKD":["FK ",""],"GEO":["FK ",""],"BLR":["FK ",""],"LTU":["FK ",""],"ALB":["FC ",""],"MLT":["FC ",""],"LUX":["FC ",""],"MNE":["FK ",""],"WAL":[""," FC"],"EST":["FC ",""],"NIR":[""," FC"],"GIB":["FC ",""],"AND":["FC ",""],"SMR":["AC ",""],"RUS":["FK ",""],"BRA":[""," FC"],"ARG":["CA ",""],"URU":["CA ",""],"COL":["FC ",""],"CHI":["FC ",""],"MEX":[""," CF"],"USA":[""," SC"],"CAN":[""," FC"],"CRC":[""," FC"],"HON":[""," FC"],"MAR":["AS ",""],"EGY":[""," SC"],"RSA":["FC ",""],"NGA":["FC ",""],"ALG":["AS ",""],"JPN":["FC ",""],"KOR":[""," FC"],"CHN":["FC ",""],"KSA":["FC ",""],"IRN":["FC ",""],"AUS":[""," FC"],"NZL":[""," AFC"],"FIJ":["FC ",""],"SOL":["FC ",""],"PNG":["FC ",""],"LVA":["FK ",""]};
const WORLD_CLOSED_2917=new Set(['USA','MEX','AUS']);
let worldMode2917=0,creating2917=false;
const newRegions2917=Object.fromEntries(WORLD_EXTRA_2917.map(x=>[x[0],x[2]]));
Object.assign(CONTINENTS,newRegions2917);
// Russia is a UEFA association in the fictional game; real participation restrictions are not simulated.
for(const x of WORLD_EXTRA_2917)if(x[2]==='Europa')euroCountries.add(x[0]);
Object.assign(NAME_MAP,{RUS:'UKR',URU:'ARG',COL:'ESP',CHI:'ESP',CAN:'ENG',CRC:'ESP',HON:'ESP',NGA:'ENG',ALG:'MAR',CHN:'JPN',KSA:'EGY',IRN:'MAR',FIJ:'ENG',SOL:'ENG',PNG:'ENG'});
const WORLD_DRAFT_2917=[]; const WORLD_PROVISIONAL_2917=[];
(function(){const base=new Map(LEGACY_WORLD_2917.map(l=>[l[1],l]));for(const [country,code,region,hi,lo] of WORLD_EXTRA_2917)base.set(code,[country,code,hi,lo,[],null]);const used=new Set();for(const [code,[n1,n2]] of Object.entries(WORLD_COUNTS_2917)){const l=base.get(code);if(!l)throw Error('Missing world association '+code);const country=l[0], [p,q]=WORLD_PREFIX_2917[code]||['FC ',''];const count=code==='ROU'?62:n1+n2, a=[];const addName=x=>{if(typeof x==='string'&&x.length<=48&&!used.has(x)){used.add(x);a.push(x);}};for(const x of WORLD_NAMES_2917[code]||[])if(a.length<count)addName(x);const first=['Alder','Brin','Cavor','Dalen','Eld','Faron','Galen','Haven','Iver','Jorin','Kalen','Lior','Marin','Navor','Orven','Pelor','Quarin','Riven','Solen','Tavor','Ulden','Varen','Wex','Yaren','Zorin'];const last=['mere','brook','moor','grove','fell','bay','ridge','haven','holm','shore','park','mark','lane','ford','field','bridge','march','view','crest','vale'];for(let i=0;a.length<count;i++){const label=p+first[i%first.length]+last[(Math.floor(i/first.length)+Object.keys(WORLD_COUNTS_2917).indexOf(code))%last.length]+' '+code+q;if(!used.has(label)){addName(label);WORLD_PROVISIONAL_2917.push(label);}}const hi=l[2],lo=l[3],b=l[5]||[Math.min(hi-5,lo+4),Math.max(30,lo-8),[]];WORLD_DRAFT_2917.push([country,code,hi,lo,a.slice(0,n1),n2?[b[0],b[1],a.slice(n1,n1+n2)]:null]);if(code==='ROU'){RO_DRAFT_2917_init(a);}}})();
function RO_DRAFT_2917_init(a){RO_LISTS.forEach((list,d)=>list.forEach((x,i)=>{const n=RO_LISTS.slice(0,d).reduce((sum,z)=>sum+z.length,0)+i;x[0]=a[n];}));}
const RO_DRAFT_2917=JSON.parse(JSON.stringify(RO_LISTS));
function chooseWorld2917(expanded){const m=expanded?1:0;if(worldMode2917===m)return;worldMode2917=m;const w=m?WORLD_DRAFT_2917:LEGACY_WORLD_2917;WORLD.splice(0,WORLD.length,...w);PLAYABLE.splice(0,PLAYABLE.length,...w.filter(l=>m||l[5]));RO_LISTS.splice(0,RO_LISTS.length,...JSON.parse(JSON.stringify(m?RO_DRAFT_2917:LEGACY_RO_2917)));econCache179.clear();rc6CountryCatalog.clear();}
// Restore original model until a new wizard or expanded career chooses the new one.
RO_LISTS.splice(0,RO_LISTS.length,...JSON.parse(JSON.stringify(LEGACY_RO_2917)));
const prevCountry2917=configureCountry;configureCountry=function(country){chooseWorld2917(creating2917||!state||state.world2917===1);return prevCountry2917(country);};
const prevNew2917=newGame;newGame=function(...args){creating2917=true;try{chooseWorld2917(true);const result=prevNew2917(...args);state.geographyVersion=1;return result;}finally{creating2917=false;}};
// New-career wizard lists the new world even if a legacy career is still open.
function wizardWorld2917(){return WORLD_DRAFT_2917;}


// LW20-S1: actual AI match exposure, rotation, availability and development.
// Fast matches use an explicit inexpensive starting XI and up to five substitutions;
// detailed matches read the existing minute-by-minute engine. No changes to player wages.
function s1Stats(){return state.s1Stats??={fastSides:0,detailedSides:0,minutes:0,possibleMinutes:0,starts:0,rotated:0,substitutions:0,injuries:0,missedInjuryMatches:0,missingStarts:0,unhappyNew:0,unhappyResolved:0,nonrenewalDecisions:0,developmentPlayers:0,developmentMinutes:0,developmentPossible:0};}
function s1Recovery(t){return Math.max(0,s1BDay(t)-(t.s1BDay??s1BDay(t)));}
function s1Prepare(t){s1BPrepare(t);}
function s1Effective(p){return p.ovr+moraleMod(p)+fatigueMod(p);}
function s1Plan(t){
 const formation=managerFor(t).formation,need=FORMATIONS[formation].need,all=t.sq.filter(p=>!p.inj&&!p.ban).map(p=>({p,score:s1Effective(p)})).sort((a,b)=>b.score-a.score||b.p.ovr-a.p.ovr).map(x=>x.p),groups={P:[],F:[],M:[],A:[]},used=new Set();
 for(const k of Object.keys(need))for(const p of all)if(groups[k].length<need[k]&&p.pos===k){groups[k].push(p);used.add(p.id);}
 for(const k of Object.keys(need))while(groups[k].length<need[k]){const p=all.find(p=>!used.has(p.id));if(!p)break;groups[k].push(p);used.add(p.id);}
 const minutes={},starters=[...Object.values(groups).flat()],subs=[];for(const p of starters)minutes[p.id]=90;
 for(const [k,g] of Object.entries(groups))for(const p of g){
  if(k==='P'||subs.length>=5)continue;
  const q=all.find(q=>q.pos===k&&!used.has(q.id));if(!q)continue;
  const freshness=(q.fit??100)-(p.fit??100),adv=s1Effective(q)-s1Effective(p)+Math.max(0,freshness)*.14;
  if((p.fit??100)<83&&adv>=-2||adv>=-1&&p.age>=31){minutes[p.id]=60;minutes[q.id]=30;used.add(q.id);subs.push({out:p,in:q,k});}
 }
 const avg=k=>{const g=groups[k];let n=0;for(const p of g){const val=(x,m)=>s1Effective(x)-(x.pos===k?0:8)-m/90*.85,sub=subs.find(s=>s.out===p);n+=sub?val(p,60)*2/3+val(sub.in,30)/3:val(p,90);}return (n+Math.max(0,need[k]-g.length)*30)/need[k];};
 const P=avg('P'),F=avg('F'),M=avg('M'),A=avg('A');return {att:.6*A+.4*M,def:.55*F+.3*P+.15*M,minutes,starters:starters.map(p=>p.id),substitutions:subs.length};
}
function rc3RandomHash(h){h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^(h>>>16))>>>0)/4294967296;}
function rc3RandomSalt(season,games,salt){return Math.imul(season,2654435761)^Math.imul(games+salt,2246822519);}
function s1Random(p,t,salt){return rc3RandomHash((parseInt(p.id.slice(1),36)>>>0)^rc3RandomSalt(state.season,t.s1Games||0,salt));}
function s1Commit(t,minutes,starters,substitutions,detailed=false,cards=[],result='d',energy=null){
 const z=s1Stats(),b=s1BStats(),selected=new Set(starters),nominal=new Set(aiStartingXI(t).map(p=>p.id)),played=Object.keys(minutes).filter(id=>minutes[id]>0),total=played.reduce((n,id)=>n+minutes[id],0);
 if(total>990||played.some(id=>minutes[id]>90||minutes[id]<0)||selected.size>11||substitutions>5)throw Error('S1B invalid minutes or lineup');
 z[detailed?'detailedSides':'fastSides']++;z.minutes+=total;z.possibleMinutes+=990;z.starts+=selected.size;z.missingStarts+=11-selected.size;z.rotated+=starters.filter(id=>!nominal.has(id)).length;z.substitutions+=substitutions;
 t.s1Games=(t.s1Games||0)+1;t.s1LastStep=state.stepN;if(detailed)b.aiUserSides++;
 // RC3: identical deterministic seeds, hoisted per team/match instead of per event.
 const salt17=rc3RandomSalt(state.season,t.s1Games,17),salt61=rc3RandomSalt(state.season,t.s1Games,61),salt97=rc3RandomSalt(state.season,t.s1Games,97),salt47=rc3RandomSalt(state.season,t.s1Games,47);
 const cardMap=new Map();for(const c of cards)if(!c.us){const x=cardMap.get(c.pid)||{yellow:0,red:false,injury:false};if(c.type==='yellow')x.yellow++;else x[c.type]=true;cardMap.set(c.pid,x);}
 for(const p of t.sq){const m=minutes[p.id]||0,avail=!p.inj&&!p.ban;if(m&&!avail)throw Error('S1B unavailable player selected');if(p.inj){p.inj--;z.missedInjuryMatches++;b.injuryDaysExcluded++;}if(p.ban>0){p.ban--;b.aiMissedBan++;}
  if(m){if(detailed){b.fitPre+=p.fit??100;b.fitPreN++;}p.fit=clamp(energy?.[p.id]??((p.fit??100)-s1BLoad(p,m)),15,100);
   const event=cardMap.get(p.id)||{yellow:0,red:false,injury:false};
   const randomId=(!detailed||event.injury)?parseInt(p.id.slice(1),36)>>>0:0;
   if(!detailed){const risk=(.009+.00024*Math.max(0,80-p.fit))*(m/90)*(p.age>=31?1.18:1);event.injury=rc3RandomHash(randomId^salt17)<risk;event.yellow=rc3RandomHash(randomId^salt61)<.16*m/90?1:0;event.red=rc3RandomHash(randomId^salt97)<.004*m/90;if(event.yellow)b.fastYellows++;if(event.red)b.fastReds++;}
   if(event.injury){p.inj=1+Math.floor(rc3RandomHash(randomId^salt47)*4);z.injuries++;}s1BDiscipline(p,event.yellow,event.red);
  }
  if(avail)b.availableMinutes+=90;s1BUsageUpdate(p,m,avail,s1BExpect(p,nominal.has(p.id)),result);
 }
}

function s1FastSide(power){if(!power.s1Team)return {power};const t=T(power.s1Team);if(!t?.sq)return {power};s1Prepare(t);const plan=s1Plan(t),staff=e23AIStaff(t),legacy=(managerFor(t).skill-3)*.40;return {t,plan,power:{...power,att:power.att+plan.att-(t.att??t.str)-legacy+staff.att,def:power.def+plan.def-(t.def??t.str)-legacy+staff.def}};}
function s1Detailed(t,lr,result){const parts=lr.parts||[];if(!parts.length)return;const minutes={};for(const part of parts){for(const [id,n] of Object.entries(part.s1OppMinutes||{}))minutes[id]=(minutes[id]||0)+n;}
 if(!Object.keys(minutes).length)return;const first=parts[0],starters=first.s1OppStarts||first.ai24?.roster||[],last=parts.at(-1);s1Commit(t,minutes,starters,last.ai24?.used||0,true,parts.flatMap(p=>p.cards||[]),result,last.ai24?.energy||null);}
function s1Usage(p){return p.s1Season===state.season&&p.s1Possible>0?clamp(p.s1Mins/p.s1Possible,0,1):null;}
function s1Growth(t,p,gain,starter){const use=s1Usage(p);if(p.age>29||use===null)return p.lw12Exceptional&&p.age<=29?lw12ExceptionalGain(t,p,starter):gain;
 const z=s1Stats();z.developmentPlayers++;z.developmentMinutes+=p.s1Mins;z.developmentPossible+=p.s1Possible;
 return p.lw12Exceptional?lw12ExceptionalGain(t,p,true)*(.56+.44*use):Math.min(Math.max(0,p.pot-(t.base+p.rel)),gain*(.55+.60*use));}
function s1RenewChance(p){const use=s1Usage(p);if(!p.s1WantsMove||use===null)return .82;s1Stats().nonrenewalDecisions++;return .82*(1-.18*clamp(1-use,0,1));}

// LW21: scheduled-day recovery and symmetric playing-time evidence.
// This calendar uses the existing round schedule; no real dates are assumed.
let s1BContext=null;
function s1BDomDay(r,len=seasonLen()){const n=seasonLen();const w=Math.ceil((r+1)*n/len)-1;const last=Math.floor((w+1)*len/n+1e-8)-1;return 7*w-Math.min(2,Math.max(0,last-r))*2;}
function s1BEventDay(type,r){const week=type==='cup'?cupAfter(r):euAfter(r),events=[];for(let i=0;i<state.cup.after.length;i++)if(cupAfter(i)===week)events.push(['cup',i]);for(let i=0;i<euRounds();i++)if(euAfter(i)===week)events.push(['eu',i]);const slot=events.findIndex(x=>x[0]===type&&x[1]===r);return (week-1)*7+Math.round(7*(Math.max(0,slot)+1)/(events.length+1));}
function s1BFixtureDay(m){return m.type==='dom'?s1BDomDay(state.week):s1BEventDay(m.type,m.round);}
function s1BAt(day,fn){const old=s1BContext;s1BContext=day;try{return fn();}finally{s1BContext=old;}}
function s1BSimAt(day,h,a,neutral){return s1BAt(day,()=>simMatch(h,a,neutral));}
function s1BDay(t){return s1BContext??(state.seasonOver?seasonLen()*7+7:Math.max(0,state.week-1)*7+7);}
function s1BStats(){return state.s1BStats??={days:0,recoveryCalls:0,backdated:0,sameDay:0,intervals:0,fitPre:0,fitPreN:0,userFitPre:0,userFitPreN:0,aiUserSides:0,userSides:0,userMinutes:0,aiYellows:0,aiReds:0,aiMissedBan:0,fastYellows:0,fastReds:0,injuryDaysExcluded:0,availableMinutes:0};}
function s1BRecovery(p,days,training=3){return clamp((p.fit??100)+Math.max(0,days)*(4.3+.16*clamp(training||1,1,5)-(p.age>=31?.25:0)),15,100);}
function s1BStamina(p){return clamp(1+(75-exAttr(p,'REZ'))*.007+(p.age>=31?.1:0),.7,1.35);}
function s1BLoad(p,minutes,load=0){return (18+Math.max(-.5,load)*5)/90*minutes*s1BStamina(p);}
function s1BPrepare(t,day=s1BDay(t),user=false){
 if(t.s1Year!==state.season){t.s1Year=state.season;t.s1Games=0;delete t.s1BDay;delete t.s1LastStep;}
 const z=s1BStats(),old=t.s1BDay,days=old==null?0:Math.max(0,day-old),players=user?state.squad:t.sq,training=user?state.club.trainingLvl:t.training;
 if(old!=null&&day<old)z.backdated++;if(old!=null&&day===old)z.sameDay++;if(old==null||day>old){z.recoveryCalls++;z.days+=days;if(old!=null)z.intervals++;for(const p of players){const before=p.fit??100;p.fit=s1BRecovery(p,days,training);if(user)p.fit=clamp(before+(p.fit-before)*(1+staffBonusRC5("fizic")/100),15,100);p.inj=Math.max(0,p.inj||0);p.mor=clamp(p.mor??70,20,100);}}
 t.s1BDay=Math.max(old??day,day);
}
function s1BPrepareUser(m){if(!m)return;const t=state.teams[0];s1BPrepare(t,s1BFixtureDay(m),true);}
function s1BExpect(p,nominal){return nominal?.62:p.age<=21?.20:.30;}
function s1BUsageUpdate(p,m,available,expect,result,psych=0){
 if(p.s1Season!==state.season){p.s1Season=state.season;p.s1Mins=0;p.s1Possible=0;}
 p.s1Mins+=m;p.s1Possible+=available?90:0;p.s1CareerMinutes=(p.s1CareerMinutes||0)+m;
 if(!available)return;
 // A recent opportunity-weighted window; injuries and bans do not count as benching.
 if(p.s1BWindowSeason!==state.season){p.s1BWindowSeason=state.season;p.s1BWindowM=0;p.s1BWindowP=0;}
 p.s1BWindowM=(p.s1BWindowM||0)*.86+m;p.s1BWindowP=(p.s1BWindowP||0)*.86+90;
 const share=p.s1BWindowM/Math.max(1,p.s1BWindowP),person=p.pers==='ambitios'?1.2:p.pers==='loial'?.72:1;
 // Mean reversion prevents perpetual morale inflation or collapse, not sporting rating changes.
 const use=p.s1Possible>=450?clamp((share-expect)*3,-1.25,1.25)*person:0,match=result==='w'?.6:result==='l'?-.6:0;
 p.mor=clamp((p.mor??70)+(70-(p.mor??70))*.055+use*(1-Math.min(4,psych)*.035)+match,20,100);
 if(p.mor<44&&p.s1Possible>=900&&share<expect-.15&&!p.s1WantsMove){p.s1WantsMove=true;s1Stats().unhappyNew++;}
 if(p.s1WantsMove&&(p.mor>=58||share>=expect)){delete p.s1WantsMove;s1Stats().unhappyResolved++;}
}
function s1BResult(f,g){return f>g?'w':f<g?'l':'d';}
function s1BDiscipline(p,yellow,red){const z=s1BStats();if(yellow){const old=p.yellows||0;p.yellows=old+yellow;z.aiYellows+=yellow;if(Math.floor(p.yellows/5)>Math.floor(old/5))p.ban=Math.max(p.ban||0,1);}if(red){p.ban=Math.max(p.ban||0,2);z.aiReds++;}}
function s1BUserAfter(m){const S=state,t=S.teams[0],z=s1BStats(),nominal=new Set(flatten24(coachXI24(S.squad,S.club.formation)).map(x=>x.p.id)),eligible=new Set(S.squad.filter(p=>!p.inj&&!p.ban).map(p=>p.id)),inj=[],spent=partSummary29(m.parts).spent;z.userSides++;t.s1Games=(t.s1Games||0)+1;t.s1LastStep=S.stepN;
 for(const p of S.squad){const n=m.minutes?(m.minutes[p.id]||0):(m.xiIds.includes(p.id)?90:0),avail=eligible.has(p.id);if(n&&!avail)throw Error("S1B user unavailable player selected");z.userMinutes+=n;if(n){z.userFitPre+=p.fit??100;z.userFitPreN++;}if(p.inj){p.inj--;if(!p.inj)inbox(p.name+' s-a refacut dupa accidentare.','med');}if(n)p.fit=clamp((p.fit??100)-(spent[p.id]!==undefined?spent[p.id]*s1BStamina(p):s1BLoad(p,n)),15,100);const old=!!p.s1WantsMove;s1BUsageUpdate(p,n,avail,s1BExpect(p,nominal.has(p.id)),m.res,se(S.club.staff?.psiholog));if(p.s1WantsMove&&!old)inbox(p.name+' este nemultumit de timpul de joc.','mor');p.unhappy=!!p.s1WantsMove;}
 m.injured=inj;settleCareerMatch26(m,eligible);
}

// LW20-U1 pilot: contract ownership and competition selection are distinct.
// This is an optional manager-selected registration list, not a real-world federation rule.
function u1RegistrationKey(){return state.euro?.pending?userPair(state.euro.round)?.comp||'EU':state.cup?.pending?'CUP':'dom';}
function u1Registered(key=u1RegistrationKey()){
 const reg=state.club.u1Registration;
 return reg?.season===state.season&&Array.isArray(reg.lists?.[key])?new Set(reg.lists[key]):null;
}
function u1MatchPool(key=u1RegistrationKey()){const r=u1Registered(key);return r?state.squad.filter(p=>r.has(p.id)):state.squad;}
function u1MatchXI(){return bestXI(u1MatchPool());}
function u1SetRegistration(key,ids){
 if(!state||state.live||state.seasonOver||!['dom','CUP',...EU_KEYS].includes(key))return false;
 const all=new Set(state.squad.map(p=>p.id));
 if(ids!==null&&(!Array.isArray(ids)||ids.length<11||ids.some(id=>!all.has(id))||new Set(ids).size!==ids.length))return false;
 if(state.club.u1Registration?.season!==state.season)state.club.u1Registration={season:state.season,lists:{}};
 const lists=state.club.u1Registration.lists;if(ids===null)delete lists[key];else lists[key]=ids.slice();return true;
}
function u1AutoSpace(){
 // A staffing preference, not a signing or contract limit. No automatic purchase beyond needs.
 const games=seasonLen()+5+(state.euro?.comps&&EU_KEYS.some(k=>state.euro.comps[k]?.teams?.includes(0))?14:0);
 const factor=1+games/36,need=FORMATIONS[state.club.formation].need;
 const plan=Object.fromEntries(Object.entries(need).map(([k,n])=>[k,Math.max(k==='P'?2:n+1,Math.round(n*factor))]));
 const counts=f4Counts(state.squad);return Object.keys(plan).some(k=>counts[k]<plan[k]);
}
function u1Promote(id){
 if(!state||state.live||state.seasonOver||state.fired)return false;
 const i=state.youth.findIndex(p=>p.id===id);if(i<0)return false;
 const p=state.youth[i];if(!canSign176(0,p.wage))return false;
 noteYouth171(id);globalThis.MFChallenges?.promotion(state,id);state.youth.splice(i,1);p.cy=3;p.aca=true;state.squad.push(p);noteWages178('Academie',0,p.wage);return true;
}
function u1RegistrationHTML(){
 if(state.seasonOver)return '';
 const keys=['dom','CUP',...EU_KEYS.filter(k=>state.euro?.comps?.[k]?.teams?.includes(0))];
 const names={dom:'Campionat',CUP:'Cupa nationala',...Object.fromEntries(EU_KEYS.map(k=>[k,EU[k].name]))};
 return `<section class="panel"><h2 data-mf-static>Lot contractual si inscriere sportiva</h2><p class="note" data-mf-text>${state.squad.length} jucatori in lot; ${state.loans?.length||0} imprumutati in afara. Fara plafon contractual. Listele sunt ale managerului, nu cote federale. Toti sunt eligibili implicit.</p>${keys.map(k=>{const r=u1Registered(k);return `<details><summary data-mf-text>${esc(names[k])}: ${u1MatchPool(k).length} eligibili</summary><button class="btn small" data-action="u1all" data-v="${esc(k)}" ${state.live?'disabled':''} data-mf-static>Inscrie tot lotul</button><ul class="plist">${state.squad.map(p=>`<li><span>${esc(p.name)} (${p.pos})</span><button class="btn small ghost" data-action="u1toggle" data-v="${esc(k)}" data-id="${esc(p.id)}" aria-pressed="${!r||r.has(p.id)}" ${state.live?'disabled':''} data-mf-text>${!r||r.has(p.id)?'Inscris':'Neinscris'}</button></li>`).join('')}</ul></details>`;}).join('')}</section>`;
}
function u1Handle(action,el){
 if(!['u1all','u1toggle'].includes(action))return false;if(!state||state.live)return true;
 const k=el.dataset.v;let ids=null;if(action==='u1toggle'){const chosen=new Set(u1MatchPool(k).map(p=>p.id)),id=el.dataset.id;if(chosen.has(id))chosen.delete(id);else chosen.add(id);ids=[...chosen];}
 if(u1SetRegistration(k,ids)){save();render();}return true;
}

// Alpha 4: additional fictional player name combinations. Existing saved names are untouched.
for(const [code,extra] of Object.entries({"ENG": [["George", "Alfie", "Ethan", "Oscar", "Charlie", "Freddie", "Toby", "Reece"], ["Taylor", "Morgan", "Brooks", "Ellis", "Knight", "Palmer", "Shaw", "Grant"]], "GER": [["Finn", "Paul", "Emil", "Anton", "Julian", "David", "Noah", "Ben"], ["Weber", "Fischer", "Meyer", "Schulz", "Braun", "Wolf", "Neumann", "Krüger"]], "ESP": [["Adrián", "Mario", "Hugo", "Daniel", "Alejandro", "Iván", "Jorge", "Raúl"], ["López", "Martín", "Ruiz", "Alonso", "Molina", "Torres", "Delgado", "Castro"]], "ITA": [["Alessandro", "Riccardo", "Francesco", "Pietro", "Niccolò", "Tommaso", "Giulio", "Fabio"], ["Moretti", "Rinaldi", "Lombardi", "Greco", "Bruno", "Ricci", "Costa", "Mancini"]], "FRA": [["Émile", "Louis", "Axel", "Jules", "Romain", "Quentin", "Clément", "Mathis"], ["Petit", "Robert", "Richard", "Durand", "Dubois", "Laurent", "Simon", "Michel"]], "BRA": [["Felipe", "Vinícius", "Gustavo", "Pedro", "Thiago", "Henrique", "Daniel", "Vitor"], ["Ribeiro", "Carvalho", "Almeida", "Gomes", "Barbosa", "Teixeira", "Cardoso", "Fernandes"]], "ARG": [["Facundo", "Agustín", "Lautaro", "Ignacio", "Franco", "Martín", "Joaquín", "Emiliano"], ["Gómez", "Fernández", "Álvarez", "Molina", "Torres", "Romero", "Díaz", "Herrera"]], "JPN": [["Hiroto", "Shun", "Tsubasa", "Yuki", "Ryota", "Naoki", "Kota", "Taichi"], ["Suzuki", "Watanabe", "Nakamura", "Kobayashi", "Yoshida", "Yamamoto", "Inoue", "Kimura"]], "POR": [["Francisco", "Miguel", "Tomás", "Afonso", "Duarte", "Luís", "Ricardo", "Bernardo"], ["Almeida", "Carvalho", "Gomes", "Lopes", "Mendes", "Ribeiro", "Sousa", "Teixeira"]], "NED": [["Luuk", "Stijn", "Niels", "Joris", "Koen", "Timo", "Finn", "Mees"], ["Bos", "Vos", "Peters", "Hendriks", "Dekker", "van Leeuwen", "van der Meer", "Jansen"]]})){for(let i=0;i<2;i++)NAMES[code][i]=[...new Set([...NAMES[code][i],...extra[i]])];}


// Alpha 4C: isolated expansion inventory. Not inserted into live careers until
// the domestic ID range and legacy save migration are generalized.
const GLOBAL_EXPANSION_TARGETS=Object.freeze({ENG:6,GER:4,ESP:4,ITA:4,FRA:4,BRA:4,ARG:4,POR:3,NED:3,JPN:3});
function globalExpansionInventory(){
 const result=[];
 for(const row of WORLD_DRAFT_2917){
  const code=row[1],target=GLOBAL_EXPANSION_TARGETS[code];if(!target)continue;
  for(let div=3;div<=target;div++){
   const count=12, hi=Math.max(35,row[5][0]-8*(div-2)),lo=Math.max(25,hi-9);
   const clubs=Array.from({length:count},(_,i)=>({key:`global:${code}:${div}:${i+1}`,name:`${code} Regional ${div}-${String(i+1).padStart(2,'0')}`,rating:Math.round(hi-(hi-lo)*i/(count-1))}));
   result.push({code,div,count,clubs,provisional:true});
  }
 }
 return result;
}

// Alpha 5B: opening conditions only; existing balances and contracts are not rewritten.
const globalOpeningBase=clubStart;
clubStart=function(div,str){const c=globalOpeningBase(div,str),code=activeCode();if(code==='ROU'||div<3)return c;const cap=globalTierCap(code,div),scale=Math.sqrt(cap/1250000),fans=Math.round(clamp(900*scale,180,5500)),capacity=Math.round(clamp(fans*1.6,400,9000)/100)*100;return {...c,budget:Math.round(cap*.32/1000)*1000,fans,capacity,trainingLvl:1,academyLvl:1,scoutLvl:1};};

// Alpha 6: a free, club-specific journey for the existing From Scratch challenge.
// Track only observed milestones, never infer an unknown founding club from a legacy save.
function observeVillage6(S){
 if(!S)return null;
 if(S.village6&&(S.takeover||S.managerCareer?.clubs?.length!==S.journal171?.origin?.clubCount)){S.village6.closed=true;return S.village6;}
 if(S.challenge!=='zero'||S.takeover||!S.journal171?.origin?.zero||!S.teams?.[0]||!S.managerCareer)return null;
 const origin=S.journal171.origin, club=S.teams[0], key=teamKey176(club), div=club.div;
 if(!S.village6){
  if(!origin.known||S.managerCareer.clubs.length!==origin.clubCount||!Number.isInteger(origin.zeroStartDiv))return null;
  S.village6={version:1,key,startDiv:origin.zeroStartDiv,trackingFrom:S.season,events:{},bestDiv:div,closed:false};
 }
 const j=S.village6;
 if(j.closed||j.key!==key||S.managerCareer.clubs.length!==origin.clubCount){j.closed=true;return j;}
 j.bestDiv=Math.min(j.bestDiv,div);
 const mark=(id,season=S.season)=>{if(!Object.hasOwn(j.events,id))j.events[id]=season;};
 mark('foundation',j.trackingFrom);
 if(j.bestDiv<j.startDiv)mark('promotion');
 if(j.bestDiv===1)mark('top');
 if(S.club.academyLvl>=3)mark('academy');
 if(S.club.capacity>=10000)mark('stadium');
 for(const t of S.trophies||[]){
  if(!Number.isInteger(t.season)||t.season<j.trackingFrom)continue;
  if(t.title==='Campioană în Liga 1')mark('national',t.season);
  if(t.title==='Liga de Elită')mark('continental',t.season);
  if(t.title==='Cupa Mondială a Cluburilor')mark('world',t.season);
 }
 return j;
}
function villageHTML6(S){
 const j=observeVillage6(S);if(!j)return '';
 const en=(globalThis.MFI18n||globalThis.window?.MFI18n)?.getLanguage?.()==='en';
 const labels=en?{foundation:'Found your club',promotion:'First promotion',top:'Reach the top division',academy:'Academy level 3',stadium:'10,000-seat stadium',national:'National league champion',continental:'Elite continental champion',world:'Club world champion'}:{foundation:'Fondează clubul',promotion:'Prima promovare',top:'Ajungi în prima divizie',academy:'Academie nivel 3',stadium:'Stadion de 10.000 locuri',national:'Campion național',continental:'Campion continental de elită',world:'Campion mondial al cluburilor'};
 const ids=Object.keys(labels).filter(id=>id!=='promotion'||j.startDiv>1), count=ids.filter(id=>Object.hasOwn(j.events,id)).length;
 const stage=j.events.world?(en?'World champion':'Campion mondial'):j.events.continental?(en?'Continental champion':'Campion continental'):j.events.national?(en?'National champion':'Campion național'):j.events.top?(en?'Top flight':'Prima divizie'):(en?'Local roots':'Rădăcini locale');
 return `<section class="panel"><div class="eyebrow">FROM VILLAGE TO WORLD CHAMPION</div><h2>${stage}</h2><p>${count}/${ids.length} ${en?'milestones':'obiective'} · D${j.startDiv} → D${j.bestDiv}</p><progress max="${ids.length}" value="${count}" style="width:100%"></progress>${j.closed?`<p class="note">${en?'Journey closed after leaving the founding club.':'Parcurs încheiat după plecarea de la clubul fondat.'}</p>`:''}${ids.map(id=>`<div class="hrow"><b>${Object.hasOwn(j.events,id)?'✓':'◇'} ${labels[id]}</b><span>${Object.hasOwn(j.events,id)?'S'+j.events[id]:'—'}</span></div>`).join('')}<p class="note">${en?'Tracking since season':'Monitorizare din sezonul'} ${j.trackingFrom}. ${en?'No financial rewards.':'Fără recompense financiare.'}</p></section>`;
}
const villageSave6=save;
save=function(){if(!suspend171)observeVillage6(state);return villageSave6();};
const villageCareerHTML6=careerHTML;
careerHTML=function(){return villageHTML6(state)+villageCareerHTML6();};

// RC7: shared governance rules, included in the PRO worker engine source.
const governEssential7=['medic','general','secund','sportiv','finante','fizic','contracte'];
