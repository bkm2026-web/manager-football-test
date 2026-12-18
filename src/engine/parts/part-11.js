function viewCup(){
  const C = state.cup;
  const tie = t => {
    const played = t.w !== undefined;
    return `<div class="ko"><span class="${played && t.w===t.h ? 'w' : ''}">${esc(teamName(t.h))}<span class="cc">${DIVS[T(t.h).div].name.replace('Liga ','L')}</span></span>
      <b class="num">${played ? `${t.gh}–${t.ga}${t.pen ? '*' : ''}` : '–'}</b>
      <span class="r ${played && t.w===t.a ? 'w' : ''}">${esc(teamName(t.a))}<span class="cc">${DIVS[T(t.a).div].name.replace('Liga ','L')}</span></span></div>`;
  };
  const cap = r => { const n = cupName(r); return n[0].toUpperCase() + n.slice(1); };
  const rounds = C.hist.map((ties, r) => `<h3 data-mf-text>${cap(r)}</h3>${ties.map(tie).join('')}`);
  if (!cupDone()) rounds.push(`<h3 data-mf-text>${cap(C.round)}, după etapa ${cupAfter(C.round)}</h3>${C.ties.map(tie).join('')}`);
  return `<h2 data-mf-static>Cupa Națională</h2>
    <p class="note" data-mf-text>${worldCup05()?.entrants==='top2'?state.teams.filter(t=>t.div<=2).length+' echipe din primele două ligi':'Toate cele '+state.teams.length+' echipe'}, eliminatorii cu meci unic; echipa din liga inferioară joacă acasă, finala e pe teren neutru. Câștigătoarea poate primi loc continental în funcție de alocarea locurilor. Premii: ${money(worldCup05()?worldCupPrize05('r16',true):CUP_WINS.r16)} pentru calificarea în sferturi, ${money(worldCup05()?worldCupPrize05('qf',true):CUP_WINS.qf)} în semifinale, ${money(worldCup05()?worldCupPrize05('sf',true):CUP_WINS.sf)} în finală, ${money(worldCup05()?worldCupPrize05('f',true):CUP_WINS.f)} pentru trofeu (${money(worldCup05()?worldCupPrize05('f',false):CUP_RUNNER)} pentru finalista învinsă). * = penalty-uri.</p>
    ${C.winner !== null ? `<p><b>Câștigătoare: ${esc(teamName(C.winner))}</b></p>` : ''}
    ${rounds.reverse().join('')}`;
}
let fCountry = 'Spania';
let fDiv = 1;
function viewForeign(){
  if (!COUNTRIES.some(x=>x[0]===fCountry))fCountry=COUNTRIES[0][0]; if (!state.flg[flgKey(fCountry,fDiv)]) fDiv = 1;
  const L = state.flg[flgKey(fCountry, fDiv)], tbl = foreignTable(fCountry, fDiv), rk = coefRanking().indexOf(fCountry), slots = fDiv === 1 && rk>=0 ? directSlots(rk) : [];
  const code=ccOf(fCountry),counts=Object.entries(state.flg).filter(([key])=>key.startsWith(fCountry+'|')).map(([,league])=>league.ids.length);
  const policy=exchangePolicy006(code,counts.length>1);
  const euroSlots=new Map(tbl.filter(t=>swissRouteEligible006(T(t.id))).slice(0,slots.length).map((t,i)=>[t.id,slots[i]]));
  const rows = tbl.map((t,i) => `<tr class="${leagueZone006(fDiv,i,counts,policy)||(euroSlots.has(t.id)?'pro':'')}"><td>${i+1}</td><td><span class="tc">${crest(t.id)}<span><button class="linkbtn" data-action="analyze" data-id="${esc(t.id)}">${esc(t.name)}</button>${euroSlots.has(t.id)?` <span class="cc">${EU[euroSlots.get(t.id)].short}</span>`:''}</span></span></td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td class="pts">${t.pts}</td></tr>`).join('');
  const divSeg = hasD2(fCountry) ? `<div class="seg" style="grid-template-columns:1fr 1fr" role="group" data-mf-translate-aria-label aria-label="Divizia">${countryDivisions(WORLD.find(x=>x[0]===fCountry)).map(d => `<button data-action="fdiv" data-v="${esc(d)}" aria-pressed="${fDiv===d}">Liga ${d}</button>`).join('')}</div>` : '';
  return `<h2 data-mf-static>Campionatele străine</h2>
    <label class="muted" for="ctry">Țara (${COUNTRIES.length} campionate)</label>
    <select id="ctry" style="width:100%;padding:.6rem;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit;margin:.3rem 0 .6rem">
      ${COUNTRIES.map(([c]) => `<option value="${esc(c)}" ${c===fCountry?'selected':''}>${esc(c)}</option>`).join('')}
    </select>${divSeg}
    <p class="note" data-mf-league-rules>Etapa ${L.round} din ${fxOf(L).length}. ${leagueRulesText006(code,fDiv,counts)}</p>
    <div class="tbl-wrap"><table class="ltable"><thead><tr><th>#</th><th data-mf-static>Echipa</th><th>M</th><th>V</th><th>E</th><th data-mf-static>Î</th><th>GD</th><th>P</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
let ligaView = 'tab';
// RC2: generate only the selected history page, never mutate recorded seasons.
let smartHistoryFiltersRC2={},smartPlayerFiltersRC2={};
function smartPlayerFilterRC2(key,p){const q=smartPlayerFiltersRC2[key]||'',norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return !q||norm(p.name).includes(norm(q));}
function smartPlayerSearchRC2(key){const en=globalThis.MFI18n?.getLanguage()==='en';return `<label class="mf-smart-player-search">${en?'Player':'Jucător'}<input type="search" data-mf-player-search="${esc(key)}" value="${esc(smartPlayerFiltersRC2[key]||'')}" placeholder="${en?'Search name':'Caută nume'}"></label>`;}

function smartHistoryRC2(key,rows,summary,detail,search){
 const en=globalThis.MFI18n?.getLanguage()==='en',tr=(ro,eng)=>en?eng:ro;
 const f={season:'',club:'',...(smartHistoryFiltersRC2[key]||{})},ordered=rows.slice().sort((a,b)=>b.season-a.season);
 const normalized=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const filtered=ordered.filter(h=>(!f.season||String(h.season)===f.season)&&(!f.club||normalized(search(h)).includes(normalized(f.club))));
 const p=pager173('smart-history-'+key,filtered.length,5);
 return `<div class="mf-smart-history"><div class="mf-smart-history-filters"><label>${tr('Sezon','Season')}<input type="number" min="1" inputmode="numeric" data-mf-history-key="${esc(key)}" data-mf-history-field="season" value="${esc(f.season)}" placeholder="${tr('Toate','All')}"></label><label>${tr('Club','Club')}<input type="search" data-mf-history-key="${esc(key)}" data-mf-history-field="club" value="${esc(f.club)}" placeholder="${tr('Caută club','Find club')}"></label></div><p class="note">${filtered.length} / ${rows.length} ${tr('sezoane în arhivă','archived seasons')}</p>${filtered.slice(p.from,p.to).map(h=>`<details class="mf-smart-season"><summary><span class="mf-smart-season-number">S${esc(h.season)}</span><strong>${summary(h)}</strong></summary><div class="mf-smart-season-body">${detail(h)}</div></details>`).join('')||`<p class="note">${tr('Nicio înregistrare.','No records.')}</p>`}${p.html}</div>`;
}
function leagueHistory(d){
 const key='l'+d,pod='p'+d,H=state.honours.filter(h=>h[key]);
 if(!H.length)return `<h2>Istoricul ${DIVS[d].name}</h2><p class="muted" data-mf-static>Apare după primul sezon încheiat.</p>`;
 return `<h2>Istoricul ${DIVS[d].name}</h2>${smartHistoryRC2('league-'+d,H,h=>esc(h[key]),h=>`${h[pod]?`<div class="pmeta">Podium: ${h[pod].map(esc).join(', ')}${d===2&&h.up?`; promovate: ${h.up.map(esc).join(', ')}`:''}${d===1&&h.down?`; retrogradate: ${h.down.map(esc).join(', ')}`:''}</div>`:''}${h['g'+d]?`<div class="pmeta">Golgheter: ${esc(h['g'+d].name)} ${clubBadge174(h['g'+d].team)}, ${h['g'+d].goals} goluri</div>`:''}${h.rich?.[d]?.rich?`<div class="pmeta">Cel mai bogat club: ${esc(h.rich[d].rich.name)} (${money(h.rich[d].rich.money)}); cel mai valoros lot: ${esc(h.rich[d].val?.name||'—')} (${h.rich[d].val?money(h.rich[d].val.money):'—'})</div>`:''}`,h=>[h[key],...(h[pod]||[]),...(h.up||[]),...(h.down||[])].join(' '))}<details class="e17details"><summary data-mf-static>Cele mai multe titluri</summary>${tallyHTML(H.map(h=>h[key]))}</details>`;
}
function euroHistoryView(){
  const k = euView || userComp() || 'CL';
  const seg = `<div class="seg" role="group" data-mf-translate-aria-label aria-label="Cupa">${EU_KEYS.map(x => `<button data-action="eucomp" data-v="${esc(x)}" aria-pressed="${k===x}">${EU[x].short}</button>`).join('')}</div>`;
  return seg + euroHistory(k);
}
function cupHistoryView(){ return cupHistory(); }
function viewHistory(){
  const S = state, R = S.rec;
  const groups = {}; S.trophies.forEach(t => (groups[t.title] = groups[t.title] || []).push(t.season));
  const order = ['Liga de Elită','Cupa Federațiilor','Cupa Orizont','Campioană în Liga 1','Cupa Națională','Câștigătoare a Ligii 2'];
  const nice = {'Campioană în Liga 1':'Liga 1', 'Câștigătoare a Ligii 2':'Liga 2'};
  const cabinet = Object.keys(groups).sort((a,b) => (order.indexOf(a)+99*(order.indexOf(a)<0)) - (order.indexOf(b)+99*(order.indexOf(b)<0))).map(t => {
    const ss = groups[t].slice().sort((a,b)=>a-b);
    return `<div class="hrow"><div class="row"><span>🏆 <b>${esc(nice[t] || t)}</b></span><b class="num" style="font-size:1.3rem">×${ss.length}</b></div><div class="pmeta">${ss.length === 1 ? 'sezonul' : 'sezoanele'} ${ss.join(', ')}</div></div>`;
  }).join('');
  const troph0 = S.trophies.length
    ? S.trophies.map(t => `<div class="row"><span>🏆 ${esc(t.title)}</span><span class="muted">sezonul ${t.season}</span></div>`).join('')
    : '<p class="muted" data-mf-static>Niciun trofeu încă.</p>';
  const best = S.history.slice().sort((a,b) => a.div-b.div || a.pos-b.pos)[0];
  const maxPts = S.history.slice().sort((a,b) => b.pts-a.pts)[0];
  const sc = Object.values(R.sc).sort((a,b) => b.goals-a.goals || a.apps-b.apps).slice(0,10).filter(x => x.goals > 0);
  const caps = Object.values(R.sc).sort((a,b) => b.apps-a.apps).slice(0,5);
  const recs = [
    best ? ['Cel mai bun loc', `locul ${best.pos} în ${DIVS[best.div].name}, sezonul ${best.season}`] : null,
    maxPts ? ['Cele mai multe puncte', `${maxPts.pts}, sezonul ${maxPts.season}`] : null,
    R.bigWin ? ['Cea mai mare victorie', `${R.bigWin.my}–${R.bigWin.op} cu ${esc(R.bigWin.opp)} (${esc(R.bigWin.label)}, sezonul ${R.bigWin.season})`] : null,
    R.maxAtt ? ['Record de spectatori', `${R.maxAtt.n.toLocaleString('ro-RO')}, cu ${esc(R.maxAtt.opp)} (sezonul ${R.maxAtt.season})`] : null
  ].filter(Boolean);
  const hist = smartHistoryRC2('career',S.history,h=>`${esc(DIVS[h.div]?.name||'L'+h.div)} · #${esc(h.pos)} · ${esc(h.pts)} p`,h=>`<div class="pmeta">${h.move==='up'?'↑':h.move==='down'?'↓':''}${h.eu?` · ${esc(EU[h.eu.comp]?.short||h.eu.comp)}: ${esc(STAGE_NAME[h.eu.stage]||h.eu.stage)}`:''}${h.cupW||h.cup===4?' · Cupa':''}${h.top?.goals?` · ${esc(h.top.name)} (${h.top.goals})`:''}</div>`,()=>teamName(0));
  return `<h2 data-mf-static>Palmaresul clubului</h2>${cabinet || '<p class="muted" data-mf-static>Niciun trofeu încă.</p>'}
    <h3 data-mf-static>Recordurile clubului</h3>
    ${recs.length ? recs.map(([k,v]) => `<div class="row"><span>${k}</span><span style="text-align:right">${v}</span></div>`).join('') : '<p class="muted" data-mf-static>Apar după primul sezon.</p>'}
    <h3 data-mf-static>Golgheterii all-time</h3>
    ${sc.length ? `<div class="lead">${sc.map(x => `<span>${esc(x.name)} <span class="muted">${x.apps} meciuri</span></span><b>${x.goals}</b>`).join('')}</div>` : '<p class="muted" data-mf-static>Apar după primele goluri.</p>'}
    <h3 data-mf-static>Cele mai multe meciuri</h3>
    ${caps.length ? `<div class="lead">${caps.map(x => `<span>${esc(x.name)}</span><b>${x.apps}</b>`).join('')}</div>` : '<p class="muted" data-mf-static>Apar după primele meciuri.</p>'}
    <h3 data-mf-text>Realizări (${Object.keys(S.ach || {}).length} din ${ACH.length})</h3>
    ${(() => { const row = ([id, n, d]) => { const got = (S.ach || {})[id];
      return `<div class="row" style="padding:.25rem 0;${got ? '' : 'opacity:.5'}"><span>${got ? '🏅' : '🔒'} <b data-mf-text>${n}</b><div class="pmeta" data-mf-text>${d}</div></span><span class="muted" data-mf-text>${got ? 'sezonul ' + got : ''}</span></div>`; };
      // R21: realizările obținute rămân vizibile; cele blocate stau într-o listă pliată, ca pagina să nu aibă 100 de rânduri pe telefon.
      const done = ACH.filter(([id]) => (S.ach || {})[id]), locked = ACH.filter(([id]) => !(S.ach || {})[id]);
      return done.map(row).join('') + (locked.length ? `<details class="e17details"><summary data-mf-text>Realizări blocate (${locked.length})</summary>${locked.map(row).join('')}</details>` : ''); })()}
    <details class="e17details"><summary data-mf-static>Sezon cu sezon</summary>${hist || '<p class="muted" data-mf-static>Primul sezon e în desfășurare.</p>'}</details>
`;
}
const finalLine = f => `${esc(f.h)} – ${esc(f.a)} ${f.gh}–${f.ga}${f.pen ? ', la penalty-uri' : ''}; câștigă <b>${esc(f.w)}</b>`;
function tallyHTML(names){
  const t = {}; names.forEach(n => t[n] = (t[n]||0) + 1);
  const rows = Object.entries(t).sort((a,b) => b[1]-a[1]).slice(0,8);
  return rows.length ? `<div class="lead">${rows.map(([n,c]) => `<span>${esc(n)}</span><b>${c}</b>`).join('')}</div>` : '';
}
function euroHistory(k){
 const H=state.honours.filter(h=>h.eu&&h.eu[k]);
 if(!H.length)return `<h3>Istoricul ${EU[k].name}</h3><p class="muted" data-mf-static>Apare după primul sezon încheiat.</p>`;
 const rows=H.filter(h=>h.eu[k].ro?.some(r=>r.me));const wins=rows.filter(h=>h.eu[k].ro.some(r=>r.me&&r.stage==='w')).length;
 const en=globalThis.MFI18n?.getLanguage()==='en';
 return `<h3>Istoricul ${EU[k].name}</h3><p class="note">${en?'Recorded managed-club appearances':'Participări înregistrate ale clubului gestionat'}: ${rows.length} · ${en?'Titles':'Trofee'}: ${wins}</p>${smartHistoryRC2('euro-'+k,H,h=>esc(h.eu[k].final?.w||'—'),h=>{const e=h.eu[k];return `<div>${e.final?finalLine(e.final):'—'}</div><div class="pmeta">${en?'Recorded representatives':'Reprezentante înregistrate'}: ${(e.ro||[]).map(r=>`${r.me?'<b>':''}${esc(r.name)}${r.me?'</b>':''} (${esc(STAGE_NAME[r.stage]||r.stage)})`).join(', ')||'—'}</div>`;},h=>{const e=h.eu[k];return [e.final?.h,e.final?.a,e.final?.w,...(e.ro||[]).map(r=>r.name)].join(' ');})}<details class="e17details"><summary data-mf-static>Cele mai multe trofee</summary>${tallyHTML(H.map(h=>h.eu[k].final).filter(Boolean).map(f=>f.w))}</details>`;
}
function natHistory(){
  const H = state.honours.filter(h => h.nat);
  if (!H.length) return '';
  const rows = COUNTRIES.map(([country, code]) => {
    const t = {}; H.forEach(h => { const n = h.nat[country]; t[n] = (t[n]||0) + 1; });
    const [bestN, bestC] = Object.entries(t).sort((a,b) => b[1]-a[1])[0];
    return `<tr><td>${code}</td><td>${esc(H[0].nat[country])}</td><td>${esc(bestN)} (${bestC})</td></tr>`;
  }).join('');
  return `<h3 data-mf-static>Campionatele externe</h3>
    <p class="note" data-mf-static>Campionatele străine nu se afișează, dar fiecare are o campioană pe sezon. Primele clasate merg în cupele europene sezonul următor.</p>
    <div class="tbl-wrap"><table class="gtable ntable">
      <thead><tr><th data-mf-static>Țara</th><th>Campioana sezonului ${H[0].season}</th><th data-mf-static>Cele mai multe titluri</th></tr></thead>
      <tbody>${rows}</tbody></table></div>`;
}
function cupHistory(){
 const H=state.honours.filter(h=>h.cup);
 if(!H.length)return '<h3 data-mf-static>Istoricul Cupei</h3><p class="muted" data-mf-static>Apare după primul sezon încheiat.</p>';
 return `<h3 data-mf-static>Istoricul Cupei</h3>${smartHistoryRC2('cup',H,h=>esc(h.cup.w||'—'),h=>finalLine(h.cup),h=>[h.cup.h,h.cup.a,h.cup.w].join(' '))}<details class="e17details"><summary data-mf-static>Cele mai multe trofee</summary>${tallyHTML(H.map(h=>h.cup.w))}</details>`;
}
function coefTable(){
 const rk=coefRanking(),q=state.coef,ro=q.cur[activeCountry]||{pts:0,n:0},idx=rk.indexOf(activeCountry),len=coefWindowRC2(activeCountry).length,updated=q.ruleSeason296===state.season;
 const history=coefWindowRC2(activeCountry),total=D1(coefTotal(activeCountry));
 const lbl=sl=>EU_KEYS.filter(k=>sl.includes(k)).map(k=>`${EU[k].short} ${sl.filter(x=>x===k).length}`).join(' · ')||'—';
 const avg=v=>v?.n?D1(v.pts/v.n):'0,0';
 return `<section class="panel coef296"><div class="eyebrow" data-mf-static>Coeficienți · Europa</div><h2 data-mf-static>Clasamentul țărilor</h2>
  <div class="cardmetrics">
   <div><small>${esc(activeCountry)} · loc</small><b>${idx>=0?idx+1:'—'}</b></div>
   <div><small data-mf-static>Coeficient pentru clasament</small><b>${total}</b></div>
   <div><small>${state.seasonOver?'Coeficientul sezonului încheiat':'Coeficientul sezonului în curs'}</small><b>${avg(ro)}</b></div>
   <div><small data-mf-static>Cluburi participante</small><b>${ro.n}</b></div>
  </div>
  <div class="coef-breakdown">
   <p><b>${state.seasonOver?'Sezonul încheiat':'Sezonul în curs'}</b> · ${ro.n?`${D1(ro.pts)} puncte europene ÷ ${ro.n} ${ro.n===1?'club':'cluburi'} = ${avg(ro)}.`:'Niciun club înscris. Coeficient 0,0.'}</p>
   <p><b data-mf-static>Total în clasament</b> · ${len?`${history.map(D1).join(' + ')} = ${total} (${len} din 5 sezoane).`:'Istoricul este gol.'} ${state.seasonOver?'Include sezonul încheiat.':'Sezonul în curs intră în total când se termină.'}</p>
  </div>
  <details class="e17details"><summary data-mf-static>De unde vin punctele?</summary>
   <p data-mf-static>În preliminarii, o victorie aduce 1 punct și un egal 0,5. Din faza ligii, o victorie aduce 2 puncte și un egal 1. O înfrângere aduce 0. Un egal decis la penalty-uri rămâne egal la calculul coeficientului.</p>
   <p data-mf-static>Cluburile primesc 1 punct la calificarea în optimi, sferturi, semifinale și finală, plus 2 puncte pentru trofeu. Fiecare club înscris intră o singură dată în calcul, inclusiv după eliminare.</p>
   <p data-mf-static>Jocul pornește cu trei sezoane de referință. La finalul fiecărui sezon, adaugă media sezonului, rotunjită la o zecimală, și păstrează ultimele cinci valori.</p>
   <p data-mf-static>În regulamentul jocului, țările de pe locurile 1–4 au câte 7 locuri directe, cele de pe 5–6 au câte 6, cele de pe 7–10 au câte 4, iar cele de pe 11–15 au câte 2. Preliminariile pot schimba numărul final de cluburi participante.</p>
  </details><div class="tbl-wrap"><table class="gtable coef296table"><thead><tr><th>#</th><th data-mf-static>Țara</th><th data-mf-static>Coef.</th><th data-mf-static>Curent</th><th data-mf-static>Cluburi</th><th data-mf-static>Directe</th></tr></thead><tbody>${rk.map((cn,i)=>`<tr class="${cn===activeCountry?'me':''}"><td>${i+1}</td><td><details><summary>${esc(cn)}</summary><small>${coefWindowRC2(cn).map(D1).join(' + ')}${updated?' · prelim. '+D1(q.cur[cn]?.qualPts||0):''}</small></details></td><td><b>${D1(coefTotal(cn))}</b></td><td>${avg(q.cur[cn])}</td><td>${q.cur[cn]?.n||0}</td><td>${lbl(directSlots(i))}${i>=10?' + prel.':''}</td></tr>`).join('')}</tbody></table></div></section>`;
}
// Statistici pentru o cupă europeană: bani câștigați, forță, goluri, țări, jucători.
function euroStats(){
  const E = state.euro, k = euView || userComp() || 'CL', comp = E.comps[k], X = EU[k], ids = comp.teams;
  const seg = `<div class="seg" role="group" data-mf-translate-aria-label aria-label="Cupa">${EU_KEYS.map(x => `<button data-action="eucomp" data-v="${esc(x)}" aria-pressed="${k===x}">${EU[x].short}</button>`).join('')}</div>`;
  const nm = (id, pre) => `<span class="tc">${pre || ''}${crest(id)}<span>${id === 0 ? `<b>${esc(teamName(id))}</b>` : `<button class="linkbtn" data-action="analyze" data-id="${esc(id)}">${esc(teamName(id))}</button>`}<span class="cc">${cc(id)}</span></span></span>`;
  const inKO = (l, id) => (l || []).some(m => m.h === id || m.a === id);
  const reached = id => comp.winner === id ? 'w' : inKO(comp.f ? [comp.f] : null, id) ? 'f' : inKO(comp.sf, id) ? 'sf' : inKO(comp.qf, id) ? 'qf' : inKO(comp.r16, id) ? 'r16' : inKO(comp.po, id) ? 'po' : 'l';
  const ORDER = ['l','po','r16','qf','sf','f','w'];
  const prize = id => { const t = comp.table[id] || {w:0,d:0}, st = ORDER.indexOf(reached(id));
    return X.part + t.w*X.win + t.d*X.draw + ORDER.slice(1, st+1).reduce((s,x) => s + (X.stage[x] || 0), 0); };
  const gl = {}; ids.forEach(id => gl[id] = {f:0, a:0, m:0});
  let big = null;
  comp.results.forEach(r => { [[r.h,r.gh,r.ga],[r.a,r.ga,r.gh]].forEach(([id,f,a]) => { if (gl[id]){ gl[id].f += f; gl[id].a += a; gl[id].m++; } });
    if (!big || Math.abs(r.gh - r.ga) > Math.abs(big.gh - big.ga)) big = r; });
  const top = (title, key, fmt, note, asc) => {
    const all = ids.slice().sort((a,b) => asc ? key(a) - key(b) : key(b) - key(a)), mine = all.indexOf(0);
    return `<h3>${title}</h3>${note ? `<p class="note">${note}</p>` : ''}<div class="lead">${all.slice(0,5).map((id,i) => `${nm(id, (i+1) + '. ')}<b>${fmt(key(id))}</b>`).join('')}</div>${mine >= 5 ? `<p class="note">Tu: locul ${mine+1} din ${all.length}.</p>` : ''}`;
  };
  const played = comp.results.length;
  const ro = ids.filter(id => id < 100);
  // țările: câte echipe au și până unde a ajuns cea mai bună
  const ct = {}; ids.forEach(id => { const c = cc(id), st = ORDER.indexOf(reached(id)); (ct[c] = ct[c] || {n:0, best:0}); ct[c].n++; ct[c].best = Math.max(ct[c].best, st); });
  const countries = Object.entries(ct).sort((a,b) => b[1].best - a[1].best || b[1].n - a[1].n).slice(0,8)
    .map(([c,v]) => `<span>${c} <span class="muted">${v.n} ${v.n === 1 ? 'echipă' : 'echipe'}</span></span><b>${STAGE_NAME[ORDER[v.best]]}</b>`).join('');
  const players = ids.flatMap(id => (id === 0 ? state.squad.filter(p => !p.loanIn) : (T(id).sq || [])).map(p => ({p, id})));
  const plist = players.sort((a,b) => (b.p.value||0) - (a.p.value||0)).slice(0,5).map(({p,id}) =>
    `<span>${esc(p.name)} <span class="muted">${p.pos} ${p.ovr}, ${esc(teamName(id))}</span></span><b>${money(p.value||0)}</b>`).join('');
  const roBox = ro.length ? `<h3 data-mf-static>Echipele românești</h3><div class="lead">${ro.map(id => `${nm(id)}<b>${STAGE_NAME[reached(id)]}, ${money(prize(id))}</b>`).join('')}</div>` : '';
  return `${seg}<h2>Statistici ${X.name}</h2>
    <p class="note">${played ? `${played} meciuri jucate, ${comp.results.reduce((s,r)=>s+r.gh+r.ga,0)} de goluri.` : 'Nu s-a jucat încă niciun meci; deocamdată vezi doar forța și banii de participare.'} Banii sunt calculați după regulile competiției: participare, victorii și egaluri în faza ligă, apoi fazele atinse.</p>
    ${roBox}
    ${top('Cei mai mulți bani câștigați', prize, money)}
    ${top('Cele mai puternice echipe', id => id === 0 ? squadLevel() : strOf(id), v => String(v))}
    ${played ? top('Cel mai bun atac', id => gl[id].f, v => v + ' goluri') : ''}
    ${played ? top('Cea mai bună apărare', id => gl[id].m ? gl[id].a / gl[id].m : 99, v => v === 99 ? '–' : (Math.round(v*10)/10).toString().replace('.',',') + ' pe meci', 'Goluri primite pe meci, inclusiv în fazele eliminatorii.', true) : ''}
    ${big ? `<h3 data-mf-static>Cea mai mare victorie</h3><div class="lead"><span>${esc(teamName(big.h))} – ${esc(teamName(big.a))} <span class="muted">${euRoundName(big.r)}</span></span><b>${big.gh}–${big.ga}</b></div>` : ''}
    <h3 data-mf-static>Țările</h3><p class="note" data-mf-static>Câte echipe are fiecare țară și până unde a ajuns cea mai bună dintre ele.</p><div class="lead">${countries}</div>
    ${plist ? `<h3 data-mf-static>Cei mai valoroși jucători</h3><p class="note" data-mf-static>Pentru echipele străine jocul ține doar vedetele lotului.</p><div class="lead">${plist}</div>` : ''}`;
}
function viewEuro(){
  const E = state.euro, k = euView || userComp() || 'CL', comp = E.comps[k], X = EU[k];
  const ro = comp.teams.filter(id => id < 100);
  const seg = `<div class="seg" role="group" data-mf-translate-aria-label aria-label="Cupa">
    ${EU_KEYS.map(x => `<button data-action="eucomp" data-v="${esc(x)}" aria-pressed="${k===x}">${EU[x].short}</button>`).join('')}</div>`;
  const nm = id => '<span class="tc">' + crest(id) + '<span>' + (id !== 0
    ? `<button class="linkbtn" data-action="analyze" data-id="${esc(id)}">${esc(teamName(id))}</button><span class="cc">${cc(id)}</span>`
    : `${esc(teamName(id))}<span class="cc">ROU</span>`) + '</span></span>';
  const rows = leagueTable(comp).map((t,i) => `<tr class="${t.id===0?'me ':''}${t.id<100?'ro ':''}${i<8?'pro':i<24?'po':''}"><td>${i+1}</td><td>${nm(t.id)}</td><td>${t.p}</td><td>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td class="pts">${t.pts}</td></tr>`).join('');
  const koRow = m => {
    const played = m.w !== undefined;
    return `<div class="ko"><span class="${played && m.w===m.h ? 'w' : ''}">${esc(teamName(m.h))}<span class="cc">${cc(m.h)}</span></span>
      <b class="num">${played ? `${m.gh}–${m.ga}${m.pen ? '*' : ''}` : m.l1 ? `${m.l1[0]}–${m.l1[1]}` : '–'}${m.l1 ? `<div class="pmeta" style="font-weight:400">tur ${m.l1[0]}–${m.l1[1]}${m.l2 ? `, retur ${m.l2[1]}–${m.l2[0]}` : ''}</div>` : ''}</b>
      <span class="r ${played && m.w===m.a ? 'w' : ''}">${esc(teamName(m.a))}<span class="cc">${cc(m.a)}</span></span></div>`;
  };
  const ko = [['Finala', comp.f ? [comp.f] : null], ['Semifinale', comp.sf], ['Sferturi', comp.qf], ['Optimi', comp.r16], ['Play-off (locurile 9–24)', comp.po]]
    .filter(([,l]) => l).map(([n,l]) => `<h3>${n}</h3>${l.map(koRow).join('')}`).join('');
  const status = euroDone() ? `Câștigătoare: <b>${esc(teamName(comp.winner))}</b>.` : `Urmează: ${euRoundName(E.round)}, după etapa ${euAfter(E.round)} din campionat.`;
  return `${seg}
    <h2 data-mf-text>${X.name}</h2>
    <p class="note" data-mf-text>${status} Echipe românești: ${ro.map(id => esc(teamName(id))).join(', ') || 'niciuna'}.</p>
    <p class="note" data-mf-text>Formatul jocului: 36 de echipe într-o singură fază ligă, câte ${comp.lfix.length} meciuri cu adversari diferiți. Locurile 1–8 (dunga verde) merg direct în optimi, 9–24 (dunga galbenă) joacă un play-off tur-retur, 25–36 sunt eliminate. Optimile, sferturile și semifinalele sunt tur-retur, finala e pe teren neutru. * = penalty-uri.</p>
    <p class="note" data-mf-text>Bani: ${money(X.part)} pentru participare, ${money(X.win)} pe victorie și ${money(X.draw)} pe egal în faza ligă, apoi ${money(X.stage.po)} pentru play-off, ${money(X.stage.r16)} pentru optimi, ${money(X.stage.qf)} pentru sferturi, ${money(X.stage.sf)} pentru semifinale, ${money(X.stage.f)} pentru finală și ${money(X.stage.w)} pentru trofeu.</p>
    ${ko}
    <h3 data-mf-static>Faza ligă</h3>
    <div class="tbl-wrap"><table class="gtable"><thead><tr><th>#</th><th data-mf-static>Echipa</th><th>M</th><th>GD</th><th>P</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
// Statistici despre cluburile unei divizii: bani, valoarea lotului, salarii, forță, jucători de top.
// cel mai bogat club și cel mai valoros lot din fiecare divizie, păstrate la final de sezon pentru istoric
function richestByDiv(){
  const S = state, out = {};
  domesticDivs().forEach(d => { const ts = S.teams.filter(t => t.div === d);
    const cash = t => t.id === 0 ? S.club.budget : (t.money || 0), val = t => (t.id === 0 ? S.squad : (t.sq || [])).reduce((s,p) => s + (p.value||0), 0);
    const r = ts.slice().sort((a,b) => cash(b) - cash(a))[0], v = ts.slice().sort((a,b) => val(b) - val(a))[0];
    out[d] = {rich: r && {name:r.name, money:cash(r)}, val: v && {name:v.name, money:val(v)}}; });
  return out;
}
function topScorers(d){
  return Object.values((state.scorers || {})[d] || {}).sort((a,b) => b.goals - a.goals).slice(0,10)
    .map(r => ({name:r.name, pos:r.pos, team:teamName(r.team), me:r.team === 0, goals:r.goals}));
}
function clubStats(d){
  const S = state, teams = S.teams.filter(t => t.div === d && (t.id === 0 || t.sq));
  const sq = t => t.id === 0 ? S.squad : (t.sq || []);
  const cash = t => t.id === 0 ? S.club.budget : (t.money || 0);
  const val = t => sq(t).reduce((s,p) => s + (p.value || 0), 0);
  const pay = t => sq(t).reduce((s,p) => s + (p.wage || 0), 0);
  const pow = t => t.id === 0 ? squadLevel() : t.str;
  const nameOf = t => t.id === 0 ? `<b>${esc(t.name)}</b>` : `<button class="linkbtn" data-action="analyze" data-id="${esc(t.id)}">${esc(t.name)}</button>`;
  const rank = (title, key, fmt, note) => {
    const all = teams.slice().sort((a,b) => key(b) - key(a)), mine = all.findIndex(t => t.id === 0);
    const rows = all.slice(0,5).map((t,i) => `<span class="tc">${i+1}. ${crest(t.id)}<span>${nameOf(t)}</span></span><b>${fmt(key(t))}</b>`).join('');
    const me = mine >= 5 ? `<p class="note">Tu: locul ${mine+1} din ${all.length}, ${fmt(key(all[mine])).replace(/\.$/,'')}.</p>` : '';
    return `<h3>${title}</h3>${note ? `<p class="note">${note}</p>` : ''}<div class="lead">${rows}</div>${me}`;
  };
  const players = teams.flatMap(t => sq(t).filter(p => !p.loanIn || t.id === 0).map(p => ({p, t})));
  const prank = (title, key, fmt) => `<h3>${title}</h3><div class="lead">${players.slice().sort((a,b) => key(b.p) - key(a.p)).slice(0,5).map(({p,t}) =>
    `<span>${t.id === 0 ? `<button class="linkbtn" data-action="pcard" data-id="${esc(p.id)}">${esc(p.name)}</button>` : esc(p.name)} <span class="muted">${p.pos} ${p.ovr}</span> ${clubBadge174(t.name)}</span><b>${fmt(key(p))}</b>`).join('')}</div>`;
  const tot = teams.reduce((s,t) => s + cash(t), 0);
  const sc = topScorers(d);
  const scorers = `<h3 data-mf-static>Golgheterii</h3>${sc.length ? `<div class="lead">${sc.map((r,i) => `<span>${i+1}. ${r.me ? `<b>${esc(r.name)}</b>` : esc(r.name)} <span class="muted">${r.pos}</span> ${clubBadge174(r.team)}</span><b>${r.goals}</b>`).join('')}</div>` : '<p class="muted" data-mf-static>Apar după prima etapă.</p>'}<p class="note" data-mf-static>Doar golurile din campionat.</p>`;
  return `<h2>Statistici ${DIVS[d].name}</h2>${scorers}
    <p class="note">Cifrele sunt de acum. Bugetele cluburilor cresc din premii, sponsori, Europa și vânzări și scad când cumpără jucători, la începutul fiecărui sezon. În total, cluburile din ${DIVS[d].name} au ${money(tot)}.</p>
    ${rank('Cele mai bogate cluburi', cash, money)}
    ${rank('Cele mai valoroase loturi', val, money)}
    ${rank('Cea mai mare masă salarială', pay, v => money(v) + '/săpt.')}
    ${rank('Cele mai puternice echipe', pow, v => String(v), 'Media primului 11.')}
    ${prank('Cei mai valoroși jucători', p => p.value || 0, money)}
    ${prank('Cei mai bine plătiți jucători', p => p.wage || 0, v => money(v) + '/săpt.')}`;
}
function statsPanel(){
  const S = state, ss = S.ss, m = ss.m || 1;
  const pl = S.squad.filter(p => p.st.apps > 0);
  const avgR = p => p.st.rsum / p.st.apps;
  const top = (arr, key) => arr.slice().sort((a,b)=>key(b)-key(a)).slice(0,5).filter(p=>key(p)>0);
  const list = (arr, val) => arr.length
    ? `<div class="lead">${arr.map(p => `<span>${esc(p.name)} <span class="muted">${p.pos}</span> ${clubBadge174(teamName(0))}</span><b>${val(p)}</b>`).join('')}</div>`
    : '<p class="muted" data-mf-static>Apar după primele meciuri.</p>';
  const verdict = !ss.m ? 'xG arată câte goluri „meritai” din ocaziile create. O diferență mare față de golurile reale înseamnă noroc sau ghinion.'
    : ss.gf > ss.xgf + 2 ? 'Marchezi peste xG: finalizezi foarte bine, dar norocul se poate întoarce.'
    : ss.gf < ss.xgf - 2 ? 'Marchezi sub xG: ocaziile există, lipsește finalizarea.'
    : 'Golurile tale sunt aproape de xG: rezultatele reflectă corect jocul.';
  return `<section class="panel">
    <h2 data-mf-static>Statisticile tale în campionat</h2>
    <div class="row"><span data-mf-static>Forma, ultimele 5</span>${formChips(S.form)}</div>
    <p></p>
    <div class="stats">
      <div><b class="num">${ss.gf}–${ss.ga}</b><span data-mf-static>goluri date–primite</span></div>
      <div><b class="num">${D1(ss.xgf)}–${D1(ss.xga)}</b><span data-mf-static>xG pentru–contra</span></div>
      <div><b class="num">${ss.cs}</b><span data-mf-static>fără gol primit</span></div>
      <div><b class="num">${ss.m ? Math.round(ss.poss/m) : 0}%</b><span data-mf-static>posesie medie</span></div>
      <div><b class="num">${ss.m ? D1(ss.shots/m) : '0'}</b><span data-mf-static>șuturi pe meci</span></div>
      <div><b class="num">${ss.shots ? Math.round(ss.on/ss.shots*100) : 0}%</b><span data-mf-static>șuturi pe poartă</span></div>
    </div>
    <p class="note" data-mf-text>${verdict}</p>
    <h3 data-mf-static>Golgheteri (toate competițiile)</h3>${list(top(pl, p=>p.st.goals), p=>p.st.goals)}
    <h3 data-mf-static>Pase decisive</h3>${list(top(pl, p=>p.st.ast), p=>p.st.ast)}
    <h3 data-mf-static>Cele mai bune note, minim 3 meciuri</h3>${list(top(pl.filter(p=>p.st.apps>=3), avgR), p=>D1(avgR(p)))}
  </section>`;
}

function priceText(c){
  const att = expectedAttendance(c);
  return `Estimare: ${att.toLocaleString('ro-RO')} spectatori din ${c.capacity.toLocaleString('ro-RO')} locuri, adică ${money(att*c.ticketPrice)} pe meci acasă. Prețul cu cele mai mari încasări acum: ${bestPrice()} €.`;
}
const academyCost = c => facCost(c.academyLvl + 1);
const scoutCost = c => Math.round(facCost(c.scoutLvl + 1) * 0.6 / 1000) * 1000;
function facilityRow(title, desc, lvl, max, action, cost, c){
  return `<div class="row" style="padding:.35rem 0"><div><b>${title}</b> <span class="divtag">${lvl}/${max}</span><div class="pmeta">${desc}</div></div>
    ${lvl >= max ? '<span class="muted" data-mf-static>Nivel maxim</span>' : `<button class="btn small" data-action="${esc(action)}" ${c.budget>=cost?'':'disabled'}>${money(cost)}</button>`}</div>`;
}
let backupBox = '';
const encodeSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(state))));
function decodeSave(code){
  if(code.length>140000000)throw Error("Salvare prea mare");const s = parseCareer177(decodeURIComponent(escape(atob(code.trim()))));
  validateSave(s);
  return s;
}
function stadiumExtras(c){
  return `${facilityRow('Loje VIP', `${money(Math.round(0.5*c.capacity*(myDiv()===1?1:0.6)))} pe nivel la fiecare meci acasă (după mărimea stadionului), dublu în Europa. Întreținere ${money(Math.round(c.capacity*0.05))} pe nivel`, c.vip||0, 5, 'vip', vipCost(c), c)}
    ${facilityRow('Magazin de suveniruri', `Venit la fiecare etapă, după fani și fanbase (acum ${money(Math.round(c.fans*0.6*(myDiv()===1?1.5:1) + fbPower()*8))} pe nivel). Întreținerea crește cu nivelul`, c.shop||0, 5, 'shop', shopCost(c), c)}
    <div class="row" style="padding:.35rem 0"><div><b data-mf-static>Abonamente de sezon</b> <span class="divtag">${c.seasonTix ? 'active' : 'oprite'}</span>
      <div class="pmeta">Se vând la începutul sezonului, cu 20% reducere, pentru până la jumătate din locuri (cel mult 35% din fani). Bani siguri de la început, dar acei spectatori nu mai plătesc bilet la meciuri.${c.stN ? ` Sezonul acesta: ${c.stN.toLocaleString('ro-RO')} abonamente.` : ''}</div></div>
      <button class="btn ghost small" data-action="tix">${c.seasonTix ? 'Oprește' : 'Activează'}</button></div>`;
}
function staffPanel(c){
  const st = c.staff || {};
  const grp = adm => Object.entries(STAFF).filter(([k,X]) => !!X.adm === adm).map(([k,X]) => { const l = st[k] || 0, mx = STAFF_MAX(), next = l < mx ? staffWage(l+1,k) : 0;
      return `<div class="row" style="padding:.35rem 0"><div><b>${X.name}</b> <span class="divtag">${l}/5</span><div class="pmeta">${X.desc}. ${l ? `Salariu ${money(staffWage(l,k))}/săpt.` : 'Neangajat.'}</div></div>
        <div class="acts">${l < mx ? `<button class="btn small" data-action="staff" data-v="${esc(k)}" ${c.budget >= next*10 ? '' : 'disabled'}>${l ? 'Nivel' : 'Angajează'} ${l+1}: ${money(next*10)}</button>` : `<span class="muted" style="font-size:.82rem">${l >= 5 ? 'Nivel maxim' : 'Nivelurile 4–5 doar în Liga 1'}</span>`}
        ${l ? `<button class="btn ghost small" data-action="fire" data-v="${esc(k)}" data-mf-static>Concediază</button>` : ''}</div></div>`; }).join('');
  return `<section class="panel"><h2 data-mf-static>Staff tehnic</h2>
    <p class="note" data-mf-static>Cinci niveluri: local, național, cu experiență, european, de top mondial (1.000 / 3.000 / 8.000 / 20.000 / 50.000 €/săpt. în Liga 1, la jumătate în Liga 2). Nivelurile 4 și 5 vin doar în Liga 1 și adaugă tot mai puțin efect. Angajarea costă de 10 ori salariul săptămânal.</p>
    ${grp(false)}
  </section>
  <section class="panel"><h2 data-mf-static>Staff administrativ</h2>
    <p class="note" data-mf-static>Nu influențează meciurile, ci contractele, banii și fanii. Aceleași salarii ca staff-ul tehnic.</p>
    ${grp(true)}
  </section>`;
}
function viewClubAll(){
  const c = state.club, D = DIVS[myDiv()], B = state.board;
  const income = sponsorIncome(c) + D.tv + gate(expectedAttendance(c), false)/2 + shopRev();
  const cost = payrollRound() + upkeep(c), bal = income - cost;
  // impozitul are coloana lui; la salvările vechi era trecut la întreținere, îl mutăm după eticheta rândului
  state.finLog.forEach(f => { if (/^Impozit/.test(f.label || '') && f.upkeep && !f.tax){ f.tax = f.upkeep; f.upkeep = 0; } });
  // transferurile din salvările E11 vechi erau trecute la TV; le mutăm în coloana lor după eticheta rândului
  state.finLog.forEach(f => { if (/^Transfer/.test(f.label || '') && f.tv && !f.transfer){ f.transfer = f.tv; f.tv = 0; } });
  const hasTax = state.finLog.some(f => f.tax), hasTr = state.finLog.some(f => f.transfer),hasOwner=state.finLog.some(f=>f.owner),hasCapex=state.finLog.some(f=>f.capex),hasComm=state.finLog.some(f=>f.commercial||f.agent);
  const fin = state.finLog.length ? `<div class="tbl-wrap"><table class="fin">
      <thead><tr><th data-mf-static>Ce</th><th data-mf-static>Stadion</th><th data-mf-static>Sponsor</th><th data-mf-static>TV, premii</th><th data-mf-static>Europa</th><th data-mf-static>Salarii</th><th data-mf-static>Întreț.</th>${hasTax ? '<th data-mf-static>Impozit</th>' : ''}${hasTr ? '<th data-mf-static>Transferuri</th>' : ''}${hasOwner?'<th data-mf-static>Dividende</th>':''}${hasCapex?'<th data-mf-static>Investiții</th>':''}${hasComm?'<th data-mf-static>Servicii și comisioane</th>':''}<th data-mf-static>Alte fluxuri</th><th data-mf-static>Variație</th></tr></thead>
      <tbody>${state.finLog.map(f => `<tr><td data-mf-message>S${f.season}, ${esc(f.label || ('etapa ' + f.week))}</td><td>${money(f.tickets||0)}</td><td>${money(f.sponsor||0)}</td><td>${money(f.tv||0)}</td><td>${money(f.eu||0)}</td>
        <td class="neg-v">${money(f.wages||0)}</td><td class="neg-v">${money(f.upkeep||0)}</td>${hasTax ? `<td class="neg-v">${money(f.tax||0)}</td>` : ''}${hasTr ? `<td class="${(f.transfer||0) >= 0 ? 'pos-v' : 'neg-v'}">${money(f.transfer||0)}</td>` : ''}
        ${hasOwner?`<td class="neg-v">${money(f.owner||0)}</td>`:''}${hasCapex?`<td class="neg-v">${money(f.capex||0)}</td>`:''}${hasComm?`<td class="neg-v">${money((f.commercial||0)+(f.agent||0))}</td>`:''}<td>${money((f.travel||0)+(f.interest||0)+(f.loan||0)+(f.equity||0)+(f.parachute||0))}</td><td class="${f.net>=0?'pos-v':'neg-v'}">${money(f.net)}</td></tr>`).join('')}</tbody></table></div>`
    : '<p class="muted" data-mf-static>Joacă prima etapă ca să vezi încasările și cheltuielile.</p>';
  const k = userComp();
  return `<section class="panel">
    <h2 data-mf-text>Clubul <span class="divtag" data-mf-text>${D.name}</span>${k ? ` <span class="eutag">${EU[k].short}</span>` : ''}</h2>
    <div class="stats">
      <div><b class="num">${c.fans.toLocaleString('ro-RO')}</b><span data-mf-static>fani la meci</span></div>
      <div><b class="num">${fbText(c.fanbase || c.fans)}</b><span>fanbase</span></div>
      <div><b class="num">${c.capacity.toLocaleString('ro-RO')}</b><span data-mf-static>locuri</span></div>
    </div>
    <p class="note" data-mf-text>Încrederea conducerii: ${B.conf}% · ${esc(B.review25?.status||'stabil')}. Fanii la meci pot ajunge cel mult cu 50% peste capacitatea stadionului (nu toți vin la fiecare meci) (acum ${fanCap().toLocaleString('ro-RO')}); cei câștigați peste această limită intră în fanbase, care poate crește până la 10 milioane și ridică ofertele sponsorilor și vânzările din magazin.</p>
    ${c.sponsor
      ? `<p class="note">Sponsor: ${esc(c.sponsor.name)}, ${offerText(c.sponsor)} Contractul ține până la finalul sezonului.</p>`
      : `<h3 data-mf-text>Alege sponsorul sezonului ${state.season}</h3>
        <p class="note" data-mf-text>Contractul ține tot sezonul. Sumele depind de divizie și de cei ${c.fans.toLocaleString('ro-RO')} de fani pe care îi ai acum.</p>
        ${sponsorOffers(c.fans).map((o,i) => `<div class="offer"><div><b>${o.label}</b>, ${esc(o.name)}<div class="pmeta">${offerText(o)}</div></div>
          <button class="btn small" data-action="sponsor" data-i="${esc(i)}" data-mf-static>Semnează</button></div>`).join('')}`}
  </section>
  <section class="panel">
    <h2 data-mf-static>Conducerea</h2>
    <p data-mf-text>Obiectiv: <b data-mf-text>${esc(B.obj.label)}</b>. Încrederea: <b>${B.conf}%</b>.</p>
    <p class="note" data-mf-text>Atins: ${money(B.obj.reward)} și mai multă încredere. Ratat: încrederea scade, cu atât mai mult cu cât termini mai jos. Cupa și Europa aduc puncte în plus. ${ownedClubLW31()?'Clubul propriu nu te poate demite.':'Demiterea depinde de evaluări repetate și de rezultatele conducerii.'}</p>
  </section>
  <section class="panel">
    <h2 data-mf-static>Bugetul pe o etapă de campionat</h2>
    <div class="row"><span data-mf-text>Venituri: bilete, sponsor, drepturi TV ${money(D.tv)}</span><b class="pos-v">${money(income)}</b></div>
    <div class="row"><span data-mf-text>Salarii și întreținere<span class="pmeta" style="display:block" data-mf-text>jucători ${money(playerWages())}, staff ${money(staffWages())}${loanWages() ? `, împrumutați ${money(loanWages())}` : ''}</span></span><b class="neg-v">${money(-cost)}</b></div>
    <div class="row"><span data-mf-static>Sold estimat</span><b class="${bal>=0?'pos-v':'neg-v'}">${money(bal)}</b></div>
    <p class="note" data-mf-static>Biletele se încasează doar acasă, adică o etapă din două, de aceea apar la jumătate în medie. Premiile, Cupa și banii din Europa vin în plus.</p>
    <h3 data-mf-text>Prețul biletului: <span id="pv">${c.ticketPrice} €</span></h3>
    <input id="price" type="range" min="3" max="50" step="1" value="${esc(c.ticketPrice)}" data-mf-translate-aria-label aria-label="Prețul biletului">
    <p class="note" id="pest" data-mf-text>${priceText(c)}</p>
    <p class="note" data-mf-text>Peste ${Math.round(D.ref*1.25)} € fanii se supără puțin la fiecare etapă.</p>
  </section>
  <section class="panel">
    <h2 data-mf-static>Facilități</h2>
    ${stadiumExtras(c)}
    <div class="row" style="padding:.35rem 0"><div><b data-mf-static>Stadion</b> <span class="divtag">${c.capacity.toLocaleString('ro-RO')} locuri</span><div class="pmeta">${stadiumStep(c) ? `+${stadiumStep(c).toLocaleString('ro-RO')} locuri la ${money(Math.round(seatCost(c)))} pe loc, întreținere +${money(stadiumStep(c)*(c.capacity >= 40000 ? 3 : 2))} pe etapă. ` : ''}Extinderile se pot face până la ${STADIUM_MAX.toLocaleString('ro-RO')} de locuri. Un stadion mai mare lasă loc pentru mai mulți fani la meci; cei care nu mai încap devin fanbase.${c.capacity > c.fans*1.4 ? ' Acum ai mai multe locuri decât poți umple.' : ''}</div></div>
      ${c.capacity >= STADIUM_MAX ? '<span class="muted" data-mf-static>Capacitate maximă</span>' : `<button class="btn small" data-action="stadium" ${c.budget>=stadiumCost(c)?'':'disabled'}>${money(stadiumCost(c))}</button>`}</div>
    ${facilityRow('Baza de antrenament', `Tinerii cresc mai repede; la nivelul 4 și 5 echipa joacă puțin mai bine (+0,35 / +0,70). Întreținere ${money(facUpkeep(c.trainingLvl))} pe etapă`, c.trainingLvl, 5, 'training', trainingCost(c), c)}
    ${facilityRow('Academia de juniori', `La fiecare sezon apar 2–4 juniori; nivelul mai mare aduce mai mulți și mai talentați. Întreținere ${money(Math.round(0.8*facUpkeep(c.academyLvl)))} pe etapă`, c.academyLvl, 5, 'academy', academyCost(c), c)}
    ${facilityRow('Rețeaua de scouting', `Îngustează intervalul de rating de pe piață. Întreținere ${money(Math.round(0.6*facUpkeep(c.scoutLvl)))} pe etapă`, c.scoutLvl, 5, 'scoutnet', scoutCost(c), c)}
  </section>
  ${staffPanel(c)}
  <section class="panel"><h2 data-mf-static>Finanțe</h2>${fin}</section>
  <section class="panel">
    <h2 data-mf-static>Culorile clubului</h2>
    <p class="note" data-mf-static>Apar pe emblema clubului tău, în clasamente și la meci.</p>
    <div class="swatches">${CLUB_PALETTES.map((pl, i) => `<button data-action="colors" data-v="${esc(i)}" style="--c1:${pl[0]};--c2:${pl[1]}" aria-label="Paleta ${i+1}" aria-pressed="${JSON.stringify(state.club.colors||[])===JSON.stringify(pl)}"></button>`).join('')}</div>
  </section>
  <section class="panel">
    <h2 data-mf-static>Numele clubului</h2>
    <input id="rn" type="text" maxlength="28" value="${esc(teamName(0))}" data-mf-translate-aria-label aria-label="Numele clubului">
    <p></p>
    <button class="btn" data-action="rename" data-mf-static>Salvează numele</button>
  </section>`;
}
