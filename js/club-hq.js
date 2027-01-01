/* Club HQ (LW33): presentation only. Existing game routes, actions and saves are authoritative. */
(function () {
  'use strict';
  const KEY = 'mf-hq-navigation-v1';
  const MAX = 5;
  const items = Object.freeze([
    ['meci/home', 'Centru de comandă', 'Centru', 'meci', 'home', 'Acasă'],
    ['lot/home', 'Echipă', 'Echipă', 'lot', 'home', 'Echipă'],
    ['piata/home', 'Piață', 'Piață', 'piata', 'home', 'Recrutare'],
    ['liga/home', 'Competiții', 'Ligi', 'liga', 'home', 'Competiții'],
    ['club/home', 'Club', 'Club', 'club', 'home', 'Club'],
    ['meci/tactica', 'Tactică', 'Tactică', 'meci', 'tactica', 'Echipă'],
    ['meci/calendar', 'Calendar', 'Calendar', 'meci', 'calendar', 'Competiții'],
    ['meci/rezultate', 'Rezultate', 'Rezultate', 'meci', 'rezultate', 'Competiții'],
    ['lot/jucatori', 'Lot principal', 'Lot', 'lot', 'jucatori', 'Echipă'],
    ['lot/contracte', 'Contracte', 'Contracte', 'lot', 'contracte', 'Echipă'],
    ['lot/academie', 'Academie', 'Academie', 'lot', 'academie', 'Echipă'],
    ['lot/antrenament', 'Antrenamente', 'Antren.', 'lot', 'antrenament', 'Echipă'],
    ['piata/oferte', 'Jucători disponibili', 'Transferuri', 'piata', 'oferte', 'Recrutare'],
    ['piata/primite', 'Oferte primite', 'Oferte', 'piata', 'primite', 'Recrutare'],
    ['club/staff', 'Staff', 'Staff', 'club', 'staff', 'Club'],
    ['club/finante', 'Bugetul echipei', 'Buget', 'club', 'finante', 'Club'],
    ['club/finante-detaliate', 'Finanțe detaliate', 'Finanțe', 'club', 'finante-detaliate', 'Club'],
    ['club/facilitati', 'Facilități', 'Facilități', 'club', 'facilitati', 'Club'],
    ['club/conducere', 'Conducere', 'Conducere', 'club', 'conducere', 'Club'],
    ['club/cariera', 'Manager', 'Manager', 'club', 'cariera', 'Club'],
    ['club/profil-global', 'Profil global', 'Profil', 'club', 'profil-global', 'Carieră'],
    ['club/provocari', 'Provocări MF', 'Provocări', 'club', 'provocari', 'Carieră'],
    ['club/realizari', 'Realizări și recorduri', 'Recorduri', 'club', 'realizari', 'Carieră'],
    ['ghid/primii-pasi', 'Primii pași', 'Tutorial', 'ghid', 'primii-pasi', 'Carieră'],
    ['ghid/diagnostic', 'Ajutor și suport', 'Suport', 'ghid', 'diagnostic', 'Carieră'],
    ['club/istoric', 'Palmares', 'Palmares', 'club', 'istoric', 'Club'],
    ['mesaje/home', 'Mesaje', 'Mesaje', 'mesaje', 'home', 'Carieră'],
    ['ghid/home', 'Ghid', 'Ghid', 'ghid', 'home', 'Carieră'],
    ['joc/home', 'Meniu joc', 'Joc', 'joc', 'home', 'Carieră'],
  ]);
  const lookup = new Map(items.map(item => [item[0],item]));
  const defaults = items.slice(0,MAX).map(item=>item[0]);
  function normalize(value) {
    if (!Array.isArray(value)) return defaults.slice();
    const valid = [...new Set(value.filter(k=>typeof k==='string' && lookup.has(k)))].slice(0,MAX);
    return valid.length ? valid : defaults.slice();
  }
  function move(list,key,delta) {
    const copy=normalize(list), at=copy.indexOf(key), to=at+delta;
    if(at>=0 && to>=0 && to<copy.length && Math.abs(delta)===1) [copy[at],copy[to]]=[copy[to],copy[at]];
    return copy;
  }
  let favorites;
  try { favorites=normalize(JSON.parse(localStorage.getItem(KEY))); } catch (_) { favorites=defaults.slice(); }
  const root = document.documentElement;
  root.classList.add('hq-theme');
  const glyphs={home:'M3 10 12 3 21 10v10h-6v-6H9v6H3z',team:'M4 20v-3a4 4 0 0 1 4-4h3a4 4 0 0 1 4 4v3M16 13a4 4 0 0 1 4 4v3M13 5a4 4 0 1 0 0 5M18 5a3 3 0 0 1 0 6',swap:'M3 7h17m-5-5 5 5-5 5M21 17H4m5-5-5 5 5 5',cup:'M8 3h8v6a4 4 0 0 1-8 0zM8 5H3v2a4 4 0 0 0 5 4M16 5h5v2a4 4 0 0 1-5 4M12 13v5m-4 3h8',club:'M3 21V10l9-7 9 7v11M7 21v-7h10v7M3 21h18',tactic:'M3 3h18v18H3zM12 3v18M3 8h4v8H3m18-8h-4v8h4M10 12h4',cal:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4',chart:'M4 3v18h17M8 16v-4m5 4V8m5 8V5',doc:'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7',star:'M12 3l2.8 6 6.7.8-5 4.7 1.3 6.5-5.8-3.3L6.2 21l1.3-6.5-5-4.7 6.7-.8z',staff:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 10v-3a7 7 0 0 1 14 0v3',cash:'M3 5h18v14H3zM3 8h18m-5 6h2',mail:'M3 5h18v14H3zM3 6l9 7 9-7',help:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01',menu:'M4 6h16M4 12h16M4 18h16',settings:'M4 6h16M4 12h16M4 18h16M8 4v4m8 2v4m-6 2v4'};
  const byRoute={'meci/home':'home','lot/home':'team','piata/home':'swap','liga/home':'cup','club/home':'club','meci/tactica':'tactic','meci/calendar':'cal','meci/rezultate':'chart','lot/jucatori':'team','lot/contracte':'doc','lot/academie':'star','lot/antrenament':'chart','piata/oferte':'swap','piata/primite':'mail','club/staff':'staff','club/finante':'cash','club/finante-detaliate':'cash','club/facilitati':'club','club/conducere':'doc','club/cariera':'staff','club/profil-global':'staff','club/provocari':'cup','club/realizari':'cup','ghid/primii-pasi':'help','ghid/diagnostic':'help','club/istoric':'cup','mesaje/home':'mail','ghid/home':'help','joc/home':'settings'};
  function icon(key) {return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[key]||glyphs.menu}"/></svg>`;}
  function validItem(item) { return !!infoRoute(item[3],item[4]); }
  function makeLink(item, cls='hq-route') {
    const route=infoRoute(item[3],item[4]);
    const a=document.createElement('a');
    a.className=cls;
    if (!route) {a.setAttribute('aria-disabled','true');return a;}
    a.href=infoHref(route);a.dataset.infoRoute='';a.dataset.hqKey=item[0];
    a.innerHTML=`<span class="hq-icon">${icon(byRoute[item[0]])}</span><span>${esc(item[1])}</span>`;
    a.setAttribute('aria-label',item[1]);
    return a;
  }
  function navButton() {
    if (!document.getElementById('hq-menu-open')) {
      const button=document.createElement('button');button.type='button';button.id='hq-menu-open';button.className='hq-menu-open';button.setAttribute('aria-label','Meniu complet Club HQ');button.setAttribute('aria-haspopup','dialog');
      button.innerHTML=icon('menu')+'<span data-mf-static>Meniu</span>';button.addEventListener('click',()=>openMenu(button));
      document.getElementById('top').append(button);
    }
  }
  function syncNav() {
    const tabs=document.querySelector('#dock .tabs');if(!tabs)return;
    navButton();
    const base=Array.from(tabs.querySelectorAll('[data-tab]'));
    for (const el of base) {
      const item=lookup.get(el.dataset.tab+'/home');if(!item)continue;
      el.dataset.hqKey=item[0];el.classList.add('hq-base-nav');
      if(!el.querySelector('.hq-short-label')){
        const existing=Array.from(el.childNodes).filter(node=>node.nodeType===3);
        existing.forEach(node=>{if(node.textContent.trim())node.textContent='';});
        if(!el.querySelector('#msgLbl')){const label=document.createElement('span');label.className='hq-short-label';label.textContent=item[2];el.append(label);}
      }
      el.setAttribute('aria-label',item[1]);
      const glyph=el.querySelector('.ic');if(glyph && !glyph.dataset.hqIcon){glyph.innerHTML=icon(byRoute[item[0]]);glyph.dataset.hqIcon='1';}
    }
    for(const el of tabs.querySelectorAll('.hq-extra-nav'))if(!favorites.includes(el.dataset.hqKey))el.remove();
    const current=currentInfoRoute();
    const exact=current?`${current.tab}/${current.section}`:'';
    const activeFavorite=favorites.includes(exact)?exact:current?`${current.tab}/home`:'';
    for(const key of favorites){
      const item=lookup.get(key);if(!item||!validItem(item))continue;
      if(!Array.from(tabs.querySelectorAll('[data-hq-key]')).some(el=>el.dataset.hqKey===key)){
        const a=makeLink(item,'hq-extra-nav');a.querySelector('span:last-child').textContent=item[2];tabs.append(a);
      }
    }
    let fallback=MAX;
    for(const el of tabs.querySelectorAll('[data-hq-key]')){
      const idx=favorites.indexOf(el.dataset.hqKey);el.dataset.hqFavorite=idx>=0?'1':'0';el.style.order=String(idx>=0?idx:fallback++);
      if(el.dataset.hqKey===activeFavorite)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
    }
    const nodes=Array.from(tabs.querySelectorAll('[data-hq-key]'));
    const ordered=nodes.slice().sort((a,b)=>Number(a.style.order)-Number(b.style.order));
    if(ordered.some((el,i)=>el!==nodes[i])){const focused=document.activeElement;ordered.forEach(el=>tabs.append(el));if(focused&&tabs.contains(focused))focused.focus({preventScroll:true});}
    tabs.style.setProperty('--hq-nav-count',String(Math.max(1,favorites.length)));
    const brand=document.querySelector('.im28desktopbrand');if(brand&&!brand.dataset.hqBrand){brand.dataset.hqBrand='1';brand.innerHTML='<span class="hq-mf">MF</span><span>MANAGER FOTBAL<small>CLUB HQ</small></span>';}
  }
  function openMenu(trigger) {
    if(!state||seasonWorker176||(window.mfCanPlay2915&&!window.mfCanPlay2915()))return;
    if(document.getElementById('hq-menu-dialog'))return;
    const dialog=document.createElement('dialog');dialog.id='hq-menu-dialog';dialog.className='hq-dialog';dialog.setAttribute('aria-labelledby','hq-menu-title');
    let draft=favorites.slice(),editing=false;
    const groups=[...new Set(items.map(item=>item[5]))];
    function draw(focusKey) {
      dialog.innerHTML=`<div class="hq-dialog-head"><div><span class="hq-kicker">CLUB HQ</span><h2 id="hq-menu-title">${editing?'Scurtăturile mele':'Meniul clubului'}</h2></div><button type="button" class="btn ghost small" data-hq-close data-mf-static>Închide</button></div><div class="hq-dialog-body"></div>`;
      const body=dialog.querySelector('.hq-dialog-body');
      if(!editing){
        window.MFInterface?.mount(body);
        const edit=document.createElement('button');edit.type='button';edit.className='btn hq-primary hq-edit';edit.textContent='Personalizează navigarea';edit.addEventListener('click',()=>{editing=true;draw();});body.append(edit);
        for(const group of groups){const section=document.createElement('section');section.className='hq-menu-group';section.innerHTML=`<h3>${esc(group)}</h3><div class="hq-menu-grid"></div>`;for(const item of items.filter(x=>x[5]===group&&validItem(x))){const a=makeLink(item);a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)dialog.close();});section.lastElementChild.append(a);}body.append(section);}
      } else {
        body.innerHTML=`<p class="note">Alege între 1 și ${MAX} destinații. Ordinea se aplică pe telefon și desktop. Meniul complet rămâne disponibil.</p><div class="hq-favorite-order" data-mf-translate-aria-label aria-label="Ordinea scurtăturilor"></div><p class="hq-selected-count" aria-live="polite">${draft.length}/${MAX} selectate</p><div class="hq-choice-grid"></div><div class="hq-dialog-actions"><button type="button" class="btn ghost" data-hq-reset>Standard</button><button type="button" class="btn ghost" data-hq-cancel data-mf-static>Anulează</button><button type="button" class="btn hq-primary" data-hq-save data-mf-static>Salvează</button></div><p class="note" data-hq-note role="status"></p>`;
        const order=body.querySelector('.hq-favorite-order');
        draft.forEach((key,i)=>{const item=lookup.get(key),row=document.createElement('div');row.className='hq-order-row';row.innerHTML=`<span><b>${i+1}.</b> ${esc(item[1])}</span><button type="button" class="btn ghost small" data-hq-move="${esc(key)}" data-hq-delta="-1" aria-label="Mută ${esc(item[1])} mai sus" ${i===0?'disabled':''}>↑</button><button type="button" class="btn ghost small" data-hq-move="${esc(key)}" data-hq-delta="1" aria-label="Mută ${esc(item[1])} mai jos" ${i===draft.length-1?'disabled':''}>↓</button>`;order.append(row);});
        for(const item of items.filter(validItem)){const label=document.createElement('label');label.className='hq-choice';const selected=draft.includes(item[0]);label.innerHTML=`<input type="checkbox" data-hq-choice="${esc(item[0])}" ${selected?'checked':''} ${selected&&draft.length===1||!selected&&draft.length>=MAX?'disabled':''}><span>${esc(item[1])}</span>`;body.querySelector('.hq-choice-grid').append(label);}
        body.querySelectorAll('[data-hq-choice]').forEach(input=>input.addEventListener('change',()=>{const key=input.dataset.hqChoice;draft=input.checked?[...draft,key]:draft.filter(x=>x!==key);draw(key);}));
        body.querySelectorAll('[data-hq-move]').forEach(b=>b.addEventListener('click',()=>{draft=move(draft,b.dataset.hqMove,Number(b.dataset.hqDelta));draw(b.dataset.hqMove);}));
        body.querySelector('[data-hq-reset]').addEventListener('click',()=>{draft=defaults.slice();draw();});
        body.querySelector('[data-hq-cancel]').addEventListener('click',()=>{draft=favorites.slice();editing=false;draw();});
        body.querySelector('[data-hq-save]').addEventListener('click',()=>{
          favorites=normalize(draft);let persisted=true;try{localStorage.setItem(KEY,JSON.stringify(favorites));}catch(_){persisted=false;}
          syncNav();updateViewport172();
          if(persisted)dialog.close();else body.querySelector('[data-hq-note]').textContent='Preferințele sunt aplicate pentru sesiunea curentă; stocarea locală nu este disponibilă.';
        });
        if(focusKey)Array.from(body.querySelectorAll('[data-hq-choice]')).find(el=>el.dataset.hqChoice===focusKey&&!el.disabled)?.focus();
      }
      dialog.querySelector('[data-hq-close]').addEventListener('click',()=>dialog.close());
      if(!focusKey)dialog.querySelector('[data-hq-close]').focus();
    }
    document.body.append(dialog);draw();dialog.addEventListener('close',()=>{dialog.remove();if(trigger.isConnected)trigger.focus();},{once:true});dialog.showModal();dialog.querySelector('[data-hq-close]').focus();
  }
  function link(t,v,label,cls='hq-link') {
    const route=infoRoute(t,v);return route?`<a class="${cls}" href="${esc(infoHref(route))}" data-info-route>${esc(label)} <span aria-hidden="true">›</span></a>`:'';
  }
  function tile(title,body,more='',cls='') {
    const el=document.createElement('section');el.className='panel hq-tile '+cls;el.innerHTML=`<div class="hq-tile-head"><h2>${esc(title)}</h2>${more}</div>${body}`;return el;
  }
  function percent(v){return Math.max(0,Math.min(100,Number(v)||0));}
  // UX-01: one list for all actionable pre-match information. No routine reminders
  // about tactics (already on the match card) or repetition of the old preparation panel.
  function priorities(S,finance={},advice=[]) {
    const rows=[],add=(key,kind,title,detail,t,v)=>rows.push({key,kind,title,detail,t,v});
    const c=S.club,inj=S.squad.filter(p=>p.inj).length,ban=S.squad.filter(p=>p.ban).length,due=S.squad.filter(p=>!p.loanIn&&p.cy<=1).length;
    if(c.budget<0)add('budget','urgent','Buget negativ','Verifică planul de redresare înainte de alte cheltuieli.','club','redresare');
    else if(finance.blocked)add('payroll','urgent','Limita salarială','Achizițiile sunt blocate. Verifică veniturile eligibile și salariile.','club','finante-detaliate');
    if(!S.seasonOver&&!c.sponsor)add('sponsor','urgent','Alege sponsorul sezonului','Verifică ofertele și condițiile contractuale.','club','sponsor');
    const d=c.deleg241,approvals=(d?.pending||[]).filter(q=>q.step===S.stepN&&q.minute===(S.live?.mode23?S.live.minute23:null)&&d.modes?.[q.task]==='approval').length;
    if(approvals)add('staff','urgent',approvals===1?'1 propunere staff de aprobat':`${approvals} propuneri staff de aprobat`,'Acceptă sau refuză înainte de a continua.','mesaje','actiuni');
    if(S.press)add('press','attention','Conferință de presă','Răspunde înaintea meciului următor.','mesaje','actiuni');
    const lineup=advice.find(x=>x.t==='lot'&&x.v==='jucatori'&&['Verifică primul 11','Rotește echipa'].includes(x.title));
    if(inj||ban||lineup){const unavailable=inj||ban?`${inj} accidentați · ${ban} suspendați`:'',detail=[unavailable,lineup?.reason].filter(Boolean).join(' · ');add('squad',lineup?.level===0?'urgent':'attention',lineup?.title||'Jucători indisponibili',detail,'lot','jucatori');}
    if(due)add('contracts','attention',due===1?'1 contract expiră în vară':`${due} contracte expiră în vară`,'Verifică jucătorii înainte să plece liberi.','lot','contracte');
    const offers=S.offers?.length||0;
    if(offers)add('offers','attention',offers===1?'1 ofertă de transfer':`${offers} oferte de transfer`,'Verifică termenul, suma și rolul jucătorului.','piata','primite');
    if(!S.seasonOver&&S.youth?.some(p=>p.age>=17))add('academy','normal','Juniori de evaluat','Compară potențialul și minutele disponibile.','lot','academie');
    const weight={urgent:0,attention:1,normal:2};return rows.sort((a,b)=>weight[a.kind]-weight[b.kind]);
  }
  function priorityTile(S,finance,advice){
    const rows=priorities(S,finance,advice).filter(r=>infoRoute(r.t,r.v)),limit=3;
    const row=r=>`<li data-hq-alert="${esc(r.key)}"><a href="${esc(infoHref(infoRoute(r.t,r.v)))}" data-info-route><span class="hq-task-dot ${r.kind}" aria-hidden="true"></span><span><b>${esc(r.title)}</b><small>${esc(r.detail)}</small></span><span aria-hidden="true">›</span></a></li>`;
    const list=xs=>`<ul class="hq-task-list">${xs.map(row).join('')}</ul>`;
    const more=rows.length>limit?`<details class="hq-more-alerts"><summary>Încă ${rows.length-limit} ${rows.length-limit===1?'element':'elemente'}</summary>${list(rows.slice(limit))}</details>`:'';
    const urgent=rows.filter(r=>r.kind!=='normal').length;
    return tile('Necesită atenție',rows.length?list(rows.slice(0,limit))+more:'<p class="hq-clear" data-mf-static>Ești la zi. Poți continua cu următorul meci.</p>',`<span class="hq-count">${urgent?urgent+' de verificat':'La zi'}</span>`,'hq-tasks');
  }
  function clubTile(S,rank,place){
    const metric=(t,v,label,value,detail='',cls='',aria='')=>{const route=infoRoute(t,v),body=`<small>${esc(label)}</small><b>${esc(value)}</b>${detail?`<span>${esc(detail)}</span>`:''}`;return route?`<div class="hq-club-metric ${cls}"><a href="${esc(infoHref(route))}" data-info-route${aria?` aria-label="${esc(aria)}"`:''}>${body}</a></div>`:`<div class="hq-club-metric ${cls}">${body}</div>`;};
    const metrics=[
      metric('liga',String(myDiv()),'Clasament',place>=0?`${place+1} / ${rank.length}`:'—',place>=0?`${rank[place].pts||0} pct`:''),
      metric('club','conducere','Încredere',`${Math.round(percent(S.board?.conf))}%`,S.board?.obj?.label||'Obiectivul sezonului','hq-board','Vezi obiectivul'),
      metric('lot','jucatori','Lot principal',`${S.squad.length} jucători`),
      metric('club','finante-detaliate','Finanțe','Vezi detaliile')
    ].join('');
    return tile('Clubul tău',`<div class="hq-club-metrics">${metrics}</div>` ,link('club','home','Detalii club'),'hq-club-summary');
  }
  function hubTile(view,S){
    const menu=view.querySelector('.st-command-menu');
    const entries=[['adversar','Adversar'],['calendar','Calendar'],['analiza','Analiză tactică'],['rezultate','Rezultate'],['schimbari','Schimbări live'],['simulare','Simulare rapidă']];
    const last=S.last?.mine;
    const result=last?`<a class="hq-last-result" href="${esc(infoHref(infoRoute('meci','raport')))}" data-info-route><span><small data-mf-static>Ultimul meci</small><b>${esc(teamName(last.h))} ${esc(last.gh)}–${esc(last.ga)} ${esc(teamName(last.a))}</b></span><span aria-hidden="true">›</span></a>`:link('meci','raport','Meci live și raport','hq-shortcut');
    const body=`${result}<div class="hq-shortcut-grid">${entries.slice(0,2).map(([v,n])=>link('meci',v,n,'hq-shortcut')).join('')}</div><details class="hq-more-routes"><summary data-mf-static>Mai multe secțiuni</summary><div class="hq-shortcut-grid">${entries.slice(2).map(([v,n])=>link('meci',v,n,'hq-shortcut')).join('')}${link('mesaje','presa','Gazeta ligii','hq-shortcut')}${link('club','cariera','Profil manager','hq-shortcut')}</div></details>`;
    const el=tile('Centrul meciului',body,'','hq-hub');
    // All eight original match routes are reachable: tactics on the main card,
    // report here, the others in the hub. Messages / press and manager have routes.
    menu?.remove();return el;
  }
  function layoutDashboard(view,S) {
    const grid=view.querySelector('.st-command-grid'),match=grid?.querySelector('.st-command');if(!grid||!match||grid.classList.contains('hq-grid'))return;
    const rank=sortedTable(myDiv()),place=rank.findIndex(t=>t.id===0),finance=payrollRule176();
    // Reuse the already computed assistant output, specifically any XI / rotation advice.
    // Other assistant items are represented by their canonical state flags above.
    const assistant=view.querySelector('.advice177');
    const advice=Array.from(assistant?.querySelectorAll('.advice177row')||[]).map(el=>{
      const target=el.querySelector('a[href],button[data-target]'),route=target?.getAttribute('href')||'';
      const isSquad=route==='#mf/lot/jucatori'||target?.dataset.target==='lot'&&target?.dataset.v==='jucatori';
      const title=el.querySelector('b')?.textContent||'';
      return {t:isSquad?'lot':'',v:isSquad?'jucatori':'',title,reason:el.querySelector('p')?.textContent||'',level:title==='Verifică primul 11'?0:1};
    });
    match.classList.add('hq-match');
    const tasks=priorityTile(S,finance,advice),club=clubTile(S,rank,place),hub=hubTile(view,S);
    // Keep the original match card and its exact DOM controls, including LW32 help.
    // Replace both old preparation/assistant copies and separate information panels.
    grid.classList.add('hq-grid','hq-compact-grid');grid.replaceChildren(match,tasks,club,hub);
    assistant?.remove();
    // The global negative-budget warning is already in the canonical list on this screen.
    // Save failures and all other system warnings must remain visible.
    if(S.club.budget<0)for(const warn of view.querySelectorAll(':scope > .warn'))if(warn.textContent.trim().startsWith('Bugetul este negativ.'))warn.remove();
    view.classList.add('hq-dashboard','hq-compact-dashboard');root.classList.add('hq-command-home');
    const heading=view.querySelector('.ux173heading');if(heading){const p=heading.querySelector('p');if(p)p.textContent=`${activeCountry} · sezonul ${S.season}`;}
  }
  function decorate() {
    const view=document.getElementById('view');if(!view)return;
    view.classList.remove('hq-dashboard','hq-compact-dashboard');root.classList.remove('hq-command-home');
    if(!state){document.getElementById('hq-menu-dialog')?.close();return;}
    syncNav();
    if(tab==='meci'&&current173('meci')==='home'&&!state.live&&!state.seasonOver&&!state.fired)layoutDashboard(view,state);
    updateViewport172();
  }
  const previousRender=render;
  render=function(...args){const result=previousRender.apply(this,args);try{decorate();}catch(e){if(typeof reportError176==='function')reportError176(e);else console.warn('Club HQ:',e);}return result;};
  // Narrow, read-only hooks for validation of UI preferences and pure data formatting.
  window.mfClubHQ=Object.freeze({normalize,move,defaults:()=>defaults.slice(),favorites:()=>favorites.slice(),priorities,percent});
})();
