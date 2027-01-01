function seasonSummary(){
  const S = state, L = S.lastSeason, D = DIVS[L.div];
  const moveTxt = L.move==='up' ? `<p><b>Ai promovat în ${DIVS[L.div-1].name}!</b></p>`
    : L.move==='down' ? `<p><b>Ai retrogradat în ${DIVS[L.div+1].name}.</b> Verifică salariile.</p>`
    : `<p>Ai rămas în ${DIVS[L.div].name}.</p>`;
  const q = L.euroQual, qk = EU_KEYS.find(k => [].concat(q[k]).includes(0));
  const euTxt = qk ? `<p><b>Te-ai calificat în ${EU[qk].name}!</b> Primești ${money(EU[qk].part)} prima de participare la începutul sezonului.</p>` : '';
  const euPast = L.euRes ? `<p>În ${EU[L.euRes.comp].name} ai ajuns până la: ${STAGE_NAME[L.euRes.stage]}.</p>` : '';
  const seasonTrophies = [...(L.won || [])];
  // Supercupa se joacă după ce se construiește rezumatul de bază al sezonului.
  if (!seasonTrophies.includes('Supercupa') &&
      S.trophies.some(trophy => trophy.season === S.season && trophy.title === 'Supercupa')) {
    seasonTrophies.push('Supercupa');
  }
  const won = seasonTrophies.length ? `<p><b>Trofee: ${seasonTrophies.map(esc).join(', ')}.</b></p>` : '';
  const B = L.board;
  const boardTxt = B ? `<div class="check ${B.ok ? 'ok' : ''}"><b data-mf-static>Conducerea:</b> obiectivul a fost „${esc(B.label)}”. ${B.ok ? `Atins, primești un bonus de ${money(B.reward)}.` : 'Ratat.'} Încrederea conducerii: ${B.conf}% (${B.delta >= 0 ? '+' : ''}${B.delta}).</div>` : '';
  const fired = S.fired ? '<div class="warn" data-mf-static>Conducerea te-a demis. Consultă ofertele de la alte cluburi din Cariera managerului sau începe o carieră nouă.</div>' : '';
  const names = ids => ids.map(id => esc(teamName(id))).join(' și ');
  const winners = (L.euWinners || []).map(x => `${EU[x.k].name}: ${esc(teamName(x.w))}`).join('; ');
  return `${fired}<section class="panel">
    <h2>Sezon încheiat: locul ${L.pos} în ${D.name}</h2>
    ${won}${moveTxt}${euPast}${euTxt}${L.playoff?`<details><summary>Baraj de promovare · ${esc(L.playoff.ties?L.playoff.ties.map(t=>teamName(t.winner)).join(', '):teamName(L.playoff.winner))}</summary>${L.playoff.games.map(g=>`<div class="hrow">${esc(teamName(g.h))} ${g.gh}–${g.ga} ${esc(teamName(g.a))}${g.pen?' (pen.)':''}</div>`).join('')}</details>`:''}
    <p>Premiu pentru clasare: ${money(L.prize)}${L.sp ? `, plus ${money(L.sp)} bonus de la sponsor` : ''}.</p>
    ${boardTxt}
    <p class="note">Campioane: ${esc(L.champ1)} în Liga 1${L.champ2?` și ${esc(L.champ2)} în Liga 2`:''}. Cupa Națională: ${L.cupW !== undefined && L.cupW !== null ? esc(teamName(L.cupW)) : '–'}. Promovează ${names(L.up)}; retrogradează ${names(L.down)}.</p>
    <p class="note">Câștigătoarele cupelor europene. ${winners}.</p>
  </section>`;
}

function boardLine(){
  const B = state.board; if (!B || !B.obj) return '';
  const pos = tablePos(0), ok = pos <= B.obj.maxPos;
  return `<div class="check ${ok ? 'ok' : ''}"><b data-mf-static>Obiectivul conducerii:</b> ${esc(B.obj.label)}. Acum ești pe locul ${pos}. Încrederea conducerii: ${B.conf}% · ${esc(B.review25?.status||'stabil')}.</div>`;
}
function tacticHint(){return ' '+tacticLabel22()+': estimarea depinde de roluri, instrucțiuni și adversar.';}
function tacticsPanel(m){
  const S = state, c = S.club, me = teamPower(S.squad, c.tactic), o = teamAttDef(m.opp);
  const oldScale=goalScale;goalScale=m.type==='eu'?EU_GOAL_SCALE:GOAL_SCALE;const myXg=expectedGoals(me.att,o.def,m.home),opXg=expectedGoals(o.att,me.def,awayOf(m.home));goalScale=oldScale;
  const title = m.type==='dom' ? `Etapa ${S.week+1}` : `<span class="eutag">${compTag(m.comp)}</span> ${m.type==='eu' ? EU[m.comp].name : 'Cupa Națională'}`;
  const sub = m.type==='eu' ? euRoundName(m.round) : m.type==='cup' ? cupName(m.round) : (m.home ? 'Acasă' : 'Deplasare');
  const ko = (m.type==='eu' && m.round>=8) || m.type==='cup';
  return `<section class="panel">
    <div class="row"><h2>${title}${m.type==='dom' && m.opp === S.rival ? ' <span class="tag hurt">Derby</span>' : ''}</h2><span class="muted">${sub}</span></div>
    <div class="matchup"><div class="side${m.h===0?' me':''}">${crest(m.h,'lg')}${esc(teamName(m.h))}</div><div class="vs">${m.home===null ? 'teren neutru' : 'vs'}</div><div class="side${m.a===0?' me':''}">${crest(m.a,'lg')}${esc(teamName(m.a))}</div></div>
    <div class="stats">
      <div><b class="num">${Math.round(me.att)}</b><span data-mf-static>atacul tău</span></div>
      <div><b class="num">${Math.round(me.def)}</b><span data-mf-static>apărarea ta</span></div>
      <div><b class="num">${Math.round(o.att)}–${Math.round(o.def)}</b><span data-mf-static>atacul–apărarea lor</span></div>
    </div>
    <h3 data-mf-static>Tactica</h3>
    <div class="seg five" role="group" data-mf-translate-aria-label aria-label="Tactica">
      ${Object.entries(TACTICS).map(([k,t]) => `<button data-action="tactic" data-v="${esc(k)}" aria-pressed="${c.tactic===k}">${t.label}</button>`).join('')}
    </div>
    <h3 data-mf-static>Formația</h3>
    <div class="seg five" role="group" data-mf-translate-aria-label aria-label="Formația">
      ${Object.keys(FORMATIONS).map(k => `<button data-action="formation" data-v="${esc(k)}" aria-pressed="${c.formation===k}">${k}</button>`).join('')}
    </div>
    ${advancedTacticsHTML()}<p class="note">xG estimat: tu ${myXg.toFixed(1)}, ei ${opXg.toFixed(1)}. ${tacticHint()}${ko ? ' Meci eliminatoriu: la egalitate se trag penalty-uri.' : ''}</p>
    ${m.type==='dom' && !S.live ? checkHTML() : ''}
    <p class="note">${S.live ? 'Meci în curs. Poți modifica tactica; în modul interactiv, schimbările se fac explicit din Schimbări live.' : 'Intră în meci pentru a modifica planul la orice minut sau alege simularea rapidă.'}</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap">
      <button class="btn ghost small" data-action="simone">${S.live ? 'Termină meciul fără comentariu' : 'Joacă meciul întreg, fără pauză'}</button>
    </div>
  </section>`;
}
function tutorialPanel(){
 const S=state,T=S.tut;if(!T||T.hidden)return '';const steps=[
 {icon:'💼',title:'Alege un sponsor',desc:'Contractul fix îți asigură bani la fiecare etapă. Dacă sari peste alegere, oferta fixă se semnează la prima etapă de campionat.',done:!!S.club.sponsor,action:'<button class="btn" data-tab="club" data-sub="sponsor" data-mf-static>Alege sponsorul</button>'},
 {icon:'👥',title:'Cunoaște-ți echipa',desc:'Ratingul mare indică forță. Titularii sunt selectați automat; schimbă-i din Lot când dorești.',done:!!T.lot,action:'<button class="btn" data-tab="lot" data-mf-static>Vezi lotul</button>'},
 {icon:'⚽',title:'Primul meci',desc:'Atinge butonul verde de jos. Poți opri meciul la orice minut și ajusta tactica.',done:S.stepN>0,action:'<button class="btn" data-action="play" data-mf-static>Fluier de start</button>'}];
 const i=steps.findIndex(x=>!x.done);if(i<0)return '';const x=steps[i];return `<section class="panel onboarding"><div class="row"><span class="eyebrow" data-mf-static>PRIMA CARIERĂ</span><button class="btn ghost small" data-action="tuthide" data-mf-static>Sari peste</button></div><div class="on-progress">${steps.map((_,k)=>`<i class="${k<=i?'active':''}"></i>`).join('')}</div><div class="row"><span class="on-icon">${x.icon}</span><div style="flex:1"><h2>${x.title}</h2><p>${x.desc}</p></div></div>${x.action}<span class="note">Pasul ${i+1} din 3</span></section>`;
}
function viewMatch(){
  const S = state, c = S.club;
  let html = '';
  if (S.live){
    const m = nextFixture();
    return halftimeHTML(m) + tacticsPanel(m);
  }
  if (S.last) html += boardHTML(S.last.mine);
  if(!S.last&&!S.seasonOver&&!S.tut?.hidden&&S.stepN===0){const t=tutorialPanel();if(t)return t+tacticsPanel(nextFixture());}
  if (S.seasonOver) return html + seasonSummary()+careerHTML();
  if (!c.sponsor){
    html += `<section class="panel">
      <b data-mf-static>Nu ai ales încă sponsorul sezonului.</b>
      <p class="note" data-mf-static>Poți alege manual din Club. În caz contrar, oferta fixă se semnează automat înainte de decontarea primei etape de campionat.</p>
      <button class="btn small" data-tab="club" data-sub="sponsor" data-mf-static>Alege sponsorul</button>
    </section>`;
  }
  const m = nextFixture();
  if (S.press) html += `<div class="check"><b data-mf-static>Presa vrea o declarație.</b> <button class="btn ghost small" data-tab="mesaje" data-mf-static>Răspunde</button></div>`;
  html += tutorialPanel() + boardLine() + tacticsPanel(m);
  html += m.type==='eu' ? scoutEuro(m.opp, m.comp) : m.type==='cup' ? (m.opp >= 100 ? '' : scoutMini(m.opp)) : scoutMini(m.opp) + upcoming();
  if (S.last && S.last.others.length){
    html += `<section class="panel"><h3 style="margin-top:0">Alte rezultate din ${DIVS[myDiv()].name}</h3>
      ${S.last.others.map(r => `<div class="row"><span>${esc(teamName(r.h))} – ${esc(teamName(r.a))}</span><b class="num">${r.gh}–${r.ga}</b></div>`).join('')}
    </section>`;
  }
  return html;
}

function scoutMini(opp){
  const t = T(opp), Tb = state.table[opp], o = teamAttDef(opp);
  return `<section class="panel">
    <div class="row"><h2 style="display:flex;align-items:center;gap:.5rem">${crest(opp,'md')}${esc(t.name)}</h2><span class="muted">locul ${tablePos(opp)}, ${Tb.pts} puncte</span></div>
    <div class="row"><span data-mf-static>Forma</span>${formChips(teamResults(opp).slice(-5).map(r=>r.res))}</div>
    <div class="stats" style="margin-top:.6rem">
      <div><b class="num">${Math.round(o.att)}</b><span data-mf-static>atacul lor</span></div>
      <div><b class="num">${Math.round(o.def)}</b><span data-mf-static>apărarea lor</span></div>
      <div><b class="num">${Tb.p ? D1(Tb.gf/Tb.p)+'–'+D1(Tb.ga/Tb.p) : '–'}</b><span data-mf-static>goluri pe meci date–primite</span></div>
    </div>
    <p class="note" data-mf-text>Preferința obișnuită a antrenorului <b>${esc(managerFor(t).name)}</b>: ${managerFor(t).formation} · ${TACTICS[styleOf(t)].label}. ${lastMeet(opp)} ${scoutTip(opp)}</p>
    <button class="btn ghost small" data-action="analyze" data-id="${esc(opp)}" data-mf-static>Analiză completă</button>
  </section>`;
}
function scoutEuro(opp, key){
  const t = T(opp), comp = state.euro.comps[key], row = comp.table[opp], o = teamAttDef(opp);
  const where = opp >= 100 ? `${t.country}` : `${DIVS[t.div].name}, ${activeCountry}`;
  return `<section class="panel">
    <div class="row"><h2>${esc(t.name)}</h2><span class="muted">${esc(where)}</span></div>
    <div class="row"><span>Forma în ${EU[key].name}</span>${formChips(euroResults(opp).filter(r=>r.comp===key).slice(-5).map(r=>r.res))}</div>
    <div class="stats" style="margin-top:.6rem">
      <div><b class="num">${Math.round(o.att)}</b><span data-mf-static>atacul lor</span></div>
      <div><b class="num">${Math.round(o.def)}</b><span data-mf-static>apărarea lor</span></div>
      <div><b class="num">${row.pts}</b><span data-mf-static>puncte în faza ligă</span></div>
    </div>
    <p class="note" data-mf-text>Preferința obișnuită a antrenorului <b>${esc(managerFor(t).name)}</b>: ${managerFor(t).formation} · ${TACTICS[styleOf(t)].label}. ${lastMeet(opp)} ${scoutTip(opp)}</p>
    <button class="btn ghost small" data-action="analyze" data-id="${esc(opp)}" data-mf-static>Analiză completă</button>
  </section>`;
}
function upcoming(){
  const S = state, out = [], F = S.fixtures[myDiv()];
  for (let w = S.week+1; w < Math.min(S.week+4, F.length); w++){
    const pair=F[w]?.find(m=>m[0]===0||m[1]===0);if(!pair)continue;const [h,a]=pair,opp=h===0?a:h;
    out.push(`<div class="row" style="padding:.3rem 0"><span>Etapa ${w+1}, ${h===0?'acasă':'deplasare'}</span><button class="linkbtn" data-action="analyze" data-id="${esc(opp)}">${esc(teamName(opp))}</button></div>`);
  }
  const k = userComp(), E = state.euro;
  if (k && E.round < 8){
    const p = userPair(E.round);
    if (p && !E.pending) out.push(`<div class="row" style="padding:.3rem 0"><span>${EU[k].short}, ${euRoundName(E.round)}</span><button class="linkbtn" data-action="analyze" data-id="${esc(p.h===0?p.a:p.h)}">${esc(teamName(p.h===0?p.a:p.h))}</button></div>`);
  }
  return out.length ? `<section class="panel"><h3 style="margin-top:0" data-mf-static>Următoarele meciuri</h3>${out.join('')}</section>` : '';
}
function resRows(list){
  return list.slice().reverse().map(r => `<div class="res-row"><span>${r.comp ? EU[r.comp].short + ', ' + euRoundName(r.r) : 'Etapa ' + (r.w+1)}, ${r.home?'acasă':'deplasare'} cu ${esc(teamName(r.opp))}</span><b class="num">${r.gf}–${r.ga}${r.pen?'*':''}</b><span class="form"><span style="background:${FC[r.res][1]}">${FC[r.res][0]}</span></span></div>`).join('');
}
function aiSquadPanel(id){
  const t = T(id); if (!t.sq) return '';
  const order = {P:0,F:1,M:2,A:3};
  const key='ai-'+id,list=t.sq.filter(p=>smartPlayerFilterRC2(key,p)).sort((a,b)=>order[a.pos]-order[b.pos]||b.ovr-a.ovr),pg=pager173('smart-ai-'+key,list.length,7);
  const rows=list.slice(pg.from,pg.to).map(p => {
    const ask = askPrice(t, p), blocked = (p.bidBlock||0) > state.stepN, full = false;
    const btn = f => pending === `bidc:${p.id}:${f}` ? `<button class="btn danger small" data-action="bid" data-team="${esc(id)}" data-id="${esc(p.id)}" data-v="${esc(f)}">Confirmă ${money(Math.round(ask*f/1000)*1000)}</button>` : `<button class="btn ${f===1?'':'ghost '}small" data-action="bid" data-team="${esc(id)}" data-id="${esc(p.id)}" data-v="${esc(f)}" ${blocked || full || !isWindow() || state.club.budget < Math.round(ask*f/1000)*1000 ? 'disabled' : ''}>${f===1 ? 'Plătește' : f>1 ? 'Oferă' : 'Încearcă'} ${money(Math.round(ask*f/1000)*1000)}</button>`;
    return `<li><div class="ovr">${p.ovr}</div>
      <div><div class="pname"><span class="pos">${p.pos}</span>${esc(p.name)}${isKey(t,p) ? '<span class="tag tal" data-mf-static>cheie</span>' : ''}</div>
        <div class="pmeta" data-mf-text>${p.age} ani${p.pot > p.ovr ? `, potențial ${Math.round(p.pot)}` : ''}, valoare ${money(p.value)}, cer ${money(ask)}</div>
        <div class="pmeta">${attrLine(p)}</div></div>
      <div class="acts">${pending === 'bid:'+p.id || (pending||'').startsWith('bidc:'+p.id) ? `${btn(0.85)}${btn(1)}${btn(1.2)}` : `<button class="btn ghost small" data-action="bidopen" data-id="${esc(p.id)}" ${blocked||full?'disabled':''}>${blocked ? 'Refuzat' : 'Fă ofertă'}</button>`}</div></li>`;
  }).join('');
  return `<section class="panel"><h3 style="margin-top:0">${'Lotul complet'} ${clubBadge174(t.name)}</h3>
    <p class="note">${isWindow() ? '' : '<b data-mf-static>Fereastra de transferuri e închisă.</b> '}Poți face o ofertă oricărui jucător, în ferestrele de transfer. La prețul cerut, clubul acceptă cam în 80% din cazuri; cu 15% sub, doar cam o dată din trei; cu 20% peste, aproape sigur. Jucătorii-cheie și cei din străinătate costă mai mult. Dacă refuză, mai poți încerca după următorul meci.</p>
    ${smartPlayerSearchRC2(key)}<ul class="plist">${rows}</ul>${pg.html}</section>`;
}
function viewAdv(){
  const id = advId, t = T(id), o = teamAttDef(id), me = teamPower(state.squad, state.club.tactic);
  const eu = euroResults(id);
  const euComp = EU_KEYS.find(k => state.euro.comps[k].teams.includes(id));
  const euLine = euComp ? `<p class="note">Joacă în ${EU[euComp].name} în acest sezon.</p>` : '';
  const compare = (rows) => `<div class="board">
    <div class="teams"><div class="tn">${esc(teamName(0))}</div><div></div><div class="tn">${esc(t.name)}</div></div>
    <div class="sstats">${rows}</div></div>`;
  if (id >= 100){
    return `<button class="btn ghost small" data-action="back" data-mf-static>Înapoi</button><p></p>
    <section class="panel">
      <div class="row"><h2 style="display:flex;align-items:center;gap:.5rem">${crest(id,'md')}${esc(t.name)}</h2><span class="muted">${esc(t.country)}</span></div>
      <p class="note" data-mf-text>Preferința obișnuită a antrenorului <b>${esc(managerFor(t).name)}</b>: ${managerFor(t).formation} · ${TACTICS[styleOf(t)].label}. Campionatul se joacă în paralel; vezi clasamentul din Ligi.</p>
      ${euLine}
      <div class="row"><span data-mf-static>Forma în Europa</span>${formChips(eu.slice(-5).map(r=>r.res))}</div>
    </section>
    ${compare(statRow(Math.round(me.att), Math.round(o.att), 'Atac', x=>x) + statRow(Math.round(me.def), Math.round(o.def), 'Apărare', x=>x))}
    <section class="panel"><h3 style="margin-top:0" data-mf-static>Raport de scouting</h3><p>${scoutTip(id)}</p><p class="note">${lastMeet(id)}</p></section>
    ${aiSquadPanel(id)}
    <section class="panel"><h3 style="margin-top:0" data-mf-static>Rezultatele lor în Europa</h3>${resRows(eu) || '<p class="muted" data-mf-static>Niciun meci jucat încă.</p>'}</section>`;
  }
  const Tb = state.table[id], tr = teamResults(id), M = state.table[0];
  const rec = a => { const w = a.filter(r=>r.res==='w').length, d = a.filter(r=>r.res==='d').length; return `${w}V ${d}E ${a.length-w-d}Î`; };
  const per = (x, p) => p ? x/p : 0;
  let next = '';
  if (t.div === myDiv() && !state.seasonOver){
    const F = state.fixtures[myDiv()];
    for (let w = state.week; w < F.length; w++){
      const m = F[w].find(f => f.includes(0) && f.includes(id));
      if (m){ next = `Următorul meci cu ei: etapa ${w+1}, ${m[0]===0 ? 'acasă' : 'în deplasare'}.`; break; }
    }
  }
  return `<button class="btn ghost small" data-action="back" data-mf-static>Înapoi</button><p></p>
  <section class="panel">
    <div class="row"><h2 style="display:flex;align-items:center;gap:.5rem">${crest(id,'md')}${esc(t.name)}</h2><span class="muted">locul ${tablePos(id)} în ${DIVS[t.div].name}</span></div>
    <p class="note">${t.big ? '<span class="tag tal" style="margin-left:0" data-mf-static>Club mare</span> Are un patron bogat și ambiții mari. ' : ''}${t.event && t.event.season === state.season ? (t.event.kind === 'investor' ? '<b data-mf-static>Investitor nou</b> anul acesta: echipa e mai puternică decât de obicei. ' : '<b data-mf-static>Criză financiară</b> anul acesta: echipa e mai slabă decât de obicei. ') : ''}${Math.abs(t.fm || 0) >= 1.5 ? `Forma de acum: <b>${t.fm > 0 ? 'în creștere' : 'în scădere'}</b> (${t.fm > 0 ? '+' : ''}${Math.round(t.fm)} la forță). ` : ''}Buget estimat: ${money(t.money || 0)}${t.lastInvest ? `, a investit ${money(t.lastInvest)} la începutul sezonului` : ''}.</p>
    <p class="note" data-mf-text>Preferința obișnuită a antrenorului <b>${esc(managerFor(t).name)}</b>: ${managerFor(t).formation} · ${TACTICS[styleOf(t)].label}. ${Tb.p} meciuri: ${Tb.w}V ${Tb.d}E ${Tb.l}Î, ${Tb.pts} puncte, goluri ${Tb.gf}–${Tb.ga}.</p>
    ${euLine}
    <div class="row"><span data-mf-static>Forma, ultimele 5</span>${formChips(tr.slice(-5).map(r=>r.res))}</div>
    <div class="row" style="padding-top:.4rem"><span data-mf-static>Acasă</span><span>${rec(tr.filter(r=>r.home))}</span></div>
    <div class="row"><span data-mf-static>În deplasare</span><span>${rec(tr.filter(r=>!r.home))}</span></div>
  </section>
  ${compare(
      statRow(Math.round(me.att), Math.round(o.att), 'Atac', x=>x) +
      statRow(Math.round(me.def), Math.round(o.def), 'Apărare', x=>x) +
      statRow(per(M.gf,M.p), per(Tb.gf,Tb.p), 'Goluri marcate pe meci', D1) +
      statRow(per(M.ga,M.p), per(Tb.ga,Tb.p), 'Goluri primite pe meci', D1) +
      statRow(M.pts, Tb.pts, 'Puncte', x=>x))}
  <section class="panel">
    <h3 style="margin-top:0" data-mf-static>Raport de scouting</h3>
    <p>${scoutTip(id)}</p>
    <p class="note">${[lastMeet(id), next].filter(Boolean).join(' ') || (t.div === myDiv() ? 'Nu v-ați întâlnit încă în acest sezon.' : `Joacă în ${DIVS[t.div].name}, deci nu vă întâlniți în campionat sezonul acesta.`)}</p>
  </section>
  ${aiSquadPanel(id)}
  <section class="panel">
    <h3 style="margin-top:0" data-mf-static>Rezultatele lor în sezon</h3>
    ${resRows([...tr, ...eu]) || '<p class="muted" data-mf-static>Nu au jucat încă niciun meci în acest sezon.</p>'}
  </section>`;
}

const moodTxt = m => m >= 80 ? 'foarte bun' : m >= 60 ? 'bun' : m >= 40 ? 'scăzut' : 'foarte scăzut';
function condLine(p){
  const inj = p.inj ? `<span class="tag hurt">Accidentat, ${p.inj} ${p.inj===1?'meci':'meciuri'}</span> ` : '';
  const fitC = p.fit < 65 ? 'neg-v' : '';
  const cy = p.cy === 1 ? '<b class="neg-v" data-mf-static>ultimul an de contract</b>' : `contract ${p.cy} ani`;
  return `<div class="pmeta" data-mf-text>${inj}${cy}, ${money(p.wage)}/săpt., formă <span class="${fitC}">${displayNumberRC8(p.fit)}%</span>, moral ${moodTxt(p.mor)}</div>`;
}
function playerRow(p, inXi, action, toggle){
  const young = p.pot > p.ovr ? `, potențial ${Math.round(p.pot)}` : '';
  return `<li>
    ${toggle
      ? `<button class="ovr${inXi?' xi':''}" data-action="pick" data-id="${esc(p.id)}" aria-pressed="${inXi}" aria-label="${inXi?'Titular':'Rezervă'}: ${esc(p.name)}">${p.ovr}</button>`
      : `<div class="ovr${inXi?' xi':''}" title="${esc(inXi?'Titular':'Rezervă')}">${p.ovr}</div>`}
    <div><div class="pname"><span class="pos">${p.pos}</span><button class="linkbtn" data-action="pcard" data-id="${esc(p.id)}">${esc(p.name)}</button>${p.talent === 'gen' ? '<span class="tag tal" data-mf-static>Talent de generație</span>' : p.talent === 'tal' ? '<span class="tag tal">Talent</span>' : ''}</div>
      <div class="pmeta" data-mf-text>${p.age} ani${young}, valoare ${money(p.value)}${p.cy === undefined ? `, ${money(p.wage)}/săpt.` : ''}</div>${p.cy !== undefined ? condLine(p) : ''}${p.st && p.st.apps ? `<div class="pmeta">${p.st.apps} ${p.st.apps===1?'meci':'meciuri'}, ${p.st.goals} goluri, nota ${D1(p.st.rsum/p.st.apps)}</div>` : ''}</div>
    ${action}
  </li>`;
}
function loanOut(id){
  const S = state, i = S.squad.findIndex(p => p.id === id); if (i < 0 || S.squad.length <= 13 || !isWindow() || S.live) return;
  const p = S.squad[i];if(p.loanIn||p.age>23||p.inj)return;
  let pool = S.teams.filter(t => t.id !== 0 && (myDiv() === 1 ? t.div === 2 : true));
  if(!pool.length)pool=S.teams.filter(t=>t.id!==0);
  if(!pool.length)return;
  const club = pick(pool).id;
  S.squad.splice(i, 1);
  S.club.lineup = S.club.lineup.filter(x => x !== id);
  S.offers = S.offers.filter(o => o.pid !== id);
  S.loans = S.loans || [];
  S.loans.push({p, club, from:p.ovr});
  inbox(`${p.name} a plecat sub formă de împrumut la ${teamName(club)} până la final de sezon. Acolo joacă titular, deci crește mai repede; ei plătesc jumătate din salariu.`, 'con');
}
function squadActs(p, canSell){
  const canLoan=canSell&&!state.live;canSell=canSell&&sellable(p)&&!state.live;
  if (p.loanIn) return '<span class="muted" style="font-size:.85rem" data-mf-static>împrumutat</span>';
  const loanBtn = p.age <= 23 && !p.inj && canLoan && isWindow() ? `<button class="btn ghost small" data-action="loanout" data-id="${esc(p.id)}" data-mf-static>Împrumută</button>` : '';
  const sellBtn = pending==='sell:'+p.id
    ? `<button class="btn danger small" data-action="sell" data-id="${esc(p.id)}">Confirmă ${money(Math.round(p.value*0.85))}</button>`
    : `<button class="btn ghost small" data-action="sell" data-id="${esc(p.id)}" ${canSell?'':'disabled'} data-mf-static>Vinde</button>`;
  if (p.cy > 2) return `<div class="acts">${sellBtn}${loanBtn}</div>`;
  if (pending === 'neg:'+p.id){
    const ask = wageAsk(p), yrs = contractYears(p), blocked = (p.negBlock||0) > state.stepN;
    return `<div class="acts">
      <button class="btn small" data-action="renew" data-id="${esc(p.id)}" ${blocked?'disabled':''}>Acceptă ${money(ask)}/săpt., ${yrs} ${yrs===1?'an':'ani'}</button>
      <button class="btn ghost small" data-action="renewc" data-id="${esc(p.id)}" ${blocked?'disabled':''}>Oferă ${money(Math.round(ask*0.85/100)*100)}</button>
      <button class="btn ghost small" data-action="cancel" data-mf-static>Renunță</button></div>`;
  }
  return `<div class="acts"><button class="btn small" data-action="neg" data-id="${esc(p.id)}" data-mf-static>Prelungește</button>${sellBtn}${loanBtn}</div>`;
}
let lotSort = 'post';
function viewSquad(){
  const c = state.club, N = need();
  const xi = bestXI(state.squad);
  const ids = new Set(Object.values(xi).flat().map(x=>x.p.id));
  const sel = new Set(c.lineup);
  const off = Object.values(xi).flat().filter(x=>x.off).length;
  const canSell = state.squad.length > 13, full = false;
  const youthList=(state.youth||[]).filter(p=>smartPlayerFilterRC2('academy',p)),yp=pager173('smart-list-academy',youthList.length,7);
  const loanList=(state.loans||[]).filter(l=>smartPlayerFilterRC2('loans',l.p)),lp=pager173('smart-list-loans',loanList.length,7);
  const youth = c.academyLvl ? `<section class="panel">
    <h2>Academia de juniori <span class="divtag">nivel ${c.academyLvl}</span></h2>
    <p class="note" data-mf-static>Juniorii noi apar la începutul fiecărui sezon; unii sunt talente, iar rar apare un talent de generație, cu atât mai des cu cât academia e mai bună. În academie cresc și fără să joace, cu atât mai repede cu cât academia e mai bună. Rămân aici până la 18 ani; la 19 trebuie promovați, altfel pleacă. Promovați în lot primesc 500 € pe săptămână și cresc și mai repede dacă sunt titulari.</p>
    ${smartPlayerSearchRC2('academy')}<ul class="plist">${youthList.slice(yp.from,yp.to).map(p => playerRow(p, false, `<div class="acts">
        <button class="btn small" data-action="promote" data-id="${esc(p.id)}" ${full ? 'disabled' : ''} data-mf-static>Promovează</button>
        <button class="btn ghost small" data-action="release" data-id="${esc(p.id)}" data-mf-static>Eliberează</button></div>`)).join('')
      || '<li class="muted" data-mf-static>Niciun jucător afișat.</li>'}</ul>${yp.html}
  </section>` : '';
  const loans = (state.loans || []).length ? `<section class="panel"><h2 data-mf-static>Jucători împrumutați</h2>
    <p class="note" data-mf-static>Se întorc la începutul sezonului viitor. Joacă titulari la clubul care i-a luat, deci cresc mai repede decât pe banca ta.</p>
    ${smartPlayerSearchRC2('loans')}<ul class="plist">${loanList.slice(lp.from,lp.to).map(l => playerRow(l.p, false, `<span class="muted" style="font-size:.85rem">la ${esc(teamName(l.club))}</span>`)).join('')||'<li class="muted" data-mf-static>Niciun jucător afișat.</li>'}</ul>${lp.html}</section>` : '';
  let html = `${youth}${loans}<section class="panel">
    <div class="row"><h2>Lotul (${state.squad.length})</h2><span class="muted">${money(playerWages())}/săpt.</span></div>
    <h3 data-mf-static>Focusul de antrenament</h3>
    <div class="seg five" role="group" data-mf-translate-aria-label aria-label="Prioritate la antrenament">${Object.entries(FOCUS).map(([k,v]) => `<button data-action="focus" data-v="${esc(k)}" aria-pressed="${(c.focus||'echilibrat')===k}">${v[0]}</button>`).join('')}</div>
    <p class="note">${FOCUS[c.focus||'echilibrat'][0]}: ${FOCUS[c.focus||'echilibrat'][1]}.</p>
    <h3 data-mf-static>Titularii</h3>
    <div class="seg" style="grid-template-columns:1fr 1fr" role="group" data-mf-translate-aria-label aria-label="Alegerea titularilor">
      <button data-action="mode" data-v="auto" aria-pressed="${!c.manual}" data-mf-static>Automat</button>
      <button data-action="mode" data-v="manual" aria-pressed="${c.manual}" data-mf-static>Manual</button>
    </div>
    <p class="note">${c.manual
      ? `Atinge ratingul unui jucător ca să-l pui titular sau rezervă. Ai ales ${sel.size} din 11; locurile rămase goale se completează automat.`
      : `Jocul alege cei mai buni pe fiecare post, în formația ${c.formation}. Ratingurile pe verde sunt titularii.`}
      ${off ? `Atenție: ${off} ${off===1?'titular joacă':'titulari joacă'} pe alt post, la 80% din rating.` : ''}
      Vânzarea aduce 85% din valoare; minim 13 jucători. Jucătorii cu cel mult 2 ani de contract pot fi prelungiți; cei în ultimul an pleacă liberi la final de sezon dacă nu-i prelungești.</p>`;
  const SORTS = {rating:['Rating',(a,b)=>b.ovr-a.ovr], varsta:['Vârstă',(a,b)=>a.age-b.age], contract:['Contract',(a,b)=>a.cy-b.cy], forma:['Formă',(a,b)=>a.fit-b.fit]};
  html += `<div class="seg five" role="group" data-mf-translate-aria-label aria-label="Sortare">${[['post','Post'], ...Object.entries(SORTS).map(([k,v]) => [k, v[0]])].map(([k,l]) => `<button data-action="sortlot" data-v="${esc(k)}" aria-pressed="${lotSort===k}">${l}</button>`).join('')}</div>`;
  if (lotSort !== 'post'){
    const list = state.squad.slice().sort(SORTS[lotSort][1]);
    html += `<ul class="plist">${list.map(p => playerRow(p, c.manual ? sel.has(p.id) : ids.has(p.id), squadActs(p, canSell), c.manual)).join('')}</ul>`;
    return html + '</section>';
  }
  for (const pos of ['P','F','M','A']){
    const list = state.squad.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr);
    html += `<h3>${POS_PL[pos]} (${list.length}, în formație ${N[pos]})</h3><ul class="plist">
      ${list.map(p => playerRow(p, c.manual ? sel.has(p.id) : ids.has(p.id),
        squadActs(p, canSell), c.manual)).join('')
        || '<li class="muted" data-mf-static>Niciun jucător pe acest post. Cumpără unul din Piață.</li>'}
    </ul>`;
  }
  return html + '</section>';
}
const SCOUT_COST = 3000;
function marketRow(p, weak){
  const c = state.club, full = false, known = p.scouted || !p.est;
  const price = p.price ?? p.value;
  const ovr = known ? p.ovr : `${p.est.lo}–${p.est.hi}`;
  const pot = known ? (p.pot > p.ovr ? ` · pot. ${Math.round(p.pot)}` : '') : ` · pot. ${Math.round(p.est.plo)}–${Math.round(p.est.phi)}`;
  const w = weak[p.pos];
  const gain = known
    ? (p.ovr > w ? `<span class="up">+${p.ovr - w} peste titular</span>` : 'nu intră titular')
    : (p.est.hi > w ? `<span class="up">${p.est.lo > w ? `+${p.est.lo - w}…+${p.est.hi - w}` : `până la +${p.est.hi - w}`} peste titular</span>` : 'probabil nu intră titular');
  const tag = MK_TAG[p.kind] ? `<span data-mf-text class="tag ${MK_TAG[p.kind][1]}">${p.localLoan25&&p.kind==='imprumut'?'Împrumut local':MK_TAG[p.kind][0]}</span>` : '';
  const priceTxt = p.kind === 'imprumut' ? `împrumut ${money(price)}, un sezon` : p.kind === 'liber' ? 'gratuit' : p.kind === 'chilipir' ? `${money(price)} (valoare ${money(p.value)})` : money(price);
  return `<li>
    <div class="ovr" ${known ? '' : 'style="font-size:.74rem;white-space:nowrap;letter-spacing:-.04em"'} title="${esc(known ? 'Rating verificat' : 'Estimare fără raport de scouting')}">${ovr}</div>
    <div><div class="pname"><span class="pos">${p.pos}</span>${esc(p.name)}${clubBadge174(p.sourceId!==undefined&&T(p.sourceId)?.sq?.some(x=>x.id===p.id)?clubName174(p.sourceId):null,p.kind==='liber'?'LIB':'–')}${tag}</div>
      <div class="pmeta">${gain}${p.rivals ? ` · <span class="neg-v">${p.rivals} ${p.rivals===1?'rival':'rivali'}${p.raised ? ', preț urcat' : ''}</span>` : ''}</div>
      <div class="pmeta" data-mf-text>${p.age} ani${pot} · ${money(p.wage)}/săpt. · ${priceTxt}${known && p.est ? ' · verificat' : ''}</div>${known && p.at ? `<div class="pmeta">${attrLine(p)}</div>` : ''}</div>
    <div class="acts">
      ${pending === 'buy:'+p.id
        ? `<button class="btn danger small" data-action="buy" data-id="${esc(p.id)}">Confirmă ${money(price)}</button>`
        : `<button class="btn small" data-action="buy" data-id="${esc(p.id)}" ${canSign176(Math.round(price*1.04),p.wage) && !state.live && !full && (isWindow() || p.kind==='liber') ? '' : 'disabled'}>${p.kind === 'liber' ? 'Semnează' : p.kind === 'imprumut' ? 'Împrumută' : 'Cumpără'}</button>`}
      ${known ? '' : `<button class="btn ghost small" data-action="scout" data-id="${esc(p.id)}" ${c.budget>=SCOUT_COST ? '' : 'disabled'} title="Raport de scouting: ${money(SCOUT_COST)}">Scout</button>`}
    </div>
  </li>`;
}
let mktPos = 'all',mktFilter='all';
function viewMarket(){
  const c = state.club, full = false, weak = weakestStarters();
  const best = p => (p.scouted || !p.est) ? p.ovr : (p.est.lo + p.est.hi)/2;
  const list = state.market.filter(p => smartPlayerFilterRC2('market',p)&&(mktPos === 'all' || p.pos === mktPos)&&(mktFilter==='all'||(mktFilter==='afford'&&canSign176(Math.round((p.price??p.value)*1.04),p.wage)&&(isWindow()||p.kind==='liber'))||(mktFilter==='young'&&p.age<=21)||(mktFilter===p.kind)))
    .sort((a,b) => (best(b) - weak[b.pos]) - (best(a) - weak[a.pos]));
  const pg=pager173('market',list.length,7);
  const seg = `<div class="seg five" role="group" data-mf-translate-aria-label aria-label="Postul">
    ${[['all','Toți'],['P','Portari'],['F','Fundași'],['M','Mijlocași'],['A','Atacanți']].map(([k,l]) => `<button data-action="mktpos" data-v="${esc(k)}" aria-pressed="${mktPos===k}">${l}</button>`).join('')}</div>`;
  return `<section class="panel">
    <h2 data-mf-static>Piața de transferuri</h2><div class="stats"><div><b class="num">${state.squad.length}</b><span data-mf-static>lot</span></div><div><b class="num">${money(c.budget)}</b><span data-mf-static>buget</span></div><div><b class="num">${list.length}</b><span data-mf-static>oferte</span></div></div>
    <div class="check ${isWindow() ? 'ok' : ''}"><b data-mf-text>${windowText()}</b></div>
    <p class="note" data-mf-text>Ofertele sunt ordonate după câștigul de rating. „+4” = patru puncte peste titular. Scout: ${money(SCOUT_COST)} pentru valori exacte. Butonul este inactiv dacă lotul e plin, fereastra e închisă sau rezerva financiară nu permite salariul și transferul.</p>
    ${seg}<div class="seg six market-filters" data-mf-translate-aria-label aria-label="Tip ofertă">${[['all','Toate'],['afford','Accesibile'],['liber','Libere'],['imprumut','Împrumut'],['young','Tineri']].map(([k,l])=>`<button data-action="mktfilter" data-v="${esc(k)}" aria-pressed="${mktFilter===k}">${l}</button>`).join('')}</div>
    <ul class="plist market-list">${list.slice(pg.from,pg.to).map(p => marketRow(p, weak)).join('') || '<li class="muted" data-mf-static>Nicio ofertă pe acest post acum. Lista se schimbă după următoarea etapă.</li>'}</ul>${pg.html}
  </section>${transferNews()}`;
}

function roSlotsText(){
  if(!isEuropean(activeCountry))return "Participare la cupa regionala pentru campioana";
  const i = coefRanking().indexOf(activeCountry), sl = RANK_SLOTS(i), n = k => sl.filter(x => x===k).length;
  const direct = EU_KEYS.filter(k=>n(k)).map(k => `${n(k)} în ${EU[k].name}`).join(', ');
  return `${activeCountry} e pe locul ${i+1} la coeficient${direct ? ` și are locuri directe: ${direct}` : ''}${i >= 10 ? '; campioana joacă și calificările pentru Liga de Elită' : ''}; locurile Cupei depind de coeficientul și regulile simplificate ale jocului`;
}
function viewLeague(){
  let d = ligaDiv || myDiv();
  if (![...domesticDivs(),'eu','cup','ext'].includes(d)) d = ligaDiv = myDiv();
  const seg = `<div class="seg five" role="group" data-mf-translate-aria-label aria-label="Competiția">
      ${domesticDivs().map(k => `<button data-action="liga" data-v="${esc(k)}" aria-pressed="${d===k}">${DIVS[k].name}</button>`).join('')}
      <button data-action="liga" data-v="eu" aria-pressed="${d==='eu'}" data-mf-static>Europa</button>
      <button data-action="liga" data-v="cup" aria-pressed="${d==='cup'}" data-mf-static>Cupă</button>
      <button data-action="liga" data-v="ext" aria-pressed="${d==='ext'}" data-mf-static>Străine</button>
    </div>`;
  const inner = opts => `<div class="seg" style="grid-template-columns:repeat(${opts.length},1fr)" role="group" data-mf-translate-aria-label aria-label="Vizualizare">${opts.map(([k,l]) => `<button data-action="ligaview" data-v="${esc(k)}" aria-pressed="${ligaView===k}">${l}</button>`).join('')}</div>`;
  if (d === 'eu'){ const o = [['tab','Competiția'],['stat','Statistici'],['coef','Coef.'],['ist','Istoric']]; if (!o.some(x=>x[0]===ligaView)) ligaView = 'tab';
    return `<section class="panel">${seg}${inner(o)}${ligaView === 'coef' ? coefTable() : ligaView === 'ist' ? euroHistoryView() : ligaView === 'stat' ? euroStats() : viewEuro()}</section>`; }
  if (d === 'cup'){ if (ligaView === 'coef') ligaView = 'tab'; return `<section class="panel">${seg}${inner([['tab','Tablou'],['ist','Istoric']])}${ligaView === 'ist' ? cupHistoryView() : viewCup()}</section>`; }
  if (d === 'ext'){ if (ligaView === 'coef') ligaView = 'tab'; return `<section class="panel">${seg}${inner([['tab','Clasament'],['ist','Istoric']])}${ligaView === 'ist' ? `<h2 data-mf-static>Istoricul campionatelor străine</h2>${natHistory() || '<p class="muted" data-mf-static>Apare după primul sezon încheiat.</p>'}` : viewForeign()}</section>`; }
  if (ligaView === 'coef') ligaView = 'tab';
  const lopt = [['tab','Clasament'],['stat','Statistici'],['ist','Istoric']];
  if (ligaView === 'ist') return `<section class="panel">${seg}${inner(lopt)}${leagueHistory(d)}</section>`;
  if (ligaView === 'stat') return `<section class="panel">${seg}${inner(lopt)}${clubStats(d)}</section>`;
  const D = DIVS[d], tbl = sortedTable(d);
  // proiecția locurilor europene după clasamentul de acum și câștigătoarea Cupei (dacă e decisă)
  const proj = {}; if (d === 1&&isEuropean(activeCountry)){ const q = roQualify(tbl.map(t=>t.id), state.cup.winner, coefTiers()[activeCountry]); EU_KEYS.forEach(k => q[k].forEach(id => proj[id] = k)); }
  const counts=domesticDivs().map(tier=>divIds(tier).length);
  const policy=exchangePolicy006(activeCode(),counts.length>1);
  const target = d === myDiv() ? state.board?.obj?.maxPos : null;
  const hasTarget = Number.isInteger(target) && target > 0 && target <= tbl.length;
  const hasPromotion = tbl.some((_,i)=>leagueZone006(d,i,counts,policy)==='pro');
  const rows = tbl.map((t,i) => {
    const zone=leagueZone006(d,i,counts,policy);
    const euTag = d===1 && proj[t.id] ? ` <span class="cc">${EU[proj[t.id]].short}</span>` : '';
    return `<tr class="${t.id===0?'me ':''}${zone}${hasTarget && i+1===target?' st-objective-row':''}">
      <td>${zone==='pro'?'<span class="st-promotion-mark" data-mf-translate-aria-label aria-label="Promovare directă"></span>':''}${i+1}</td><td><span class="tc">${crest(t.id)}<span>${t.id===0 ? esc(t.name) : `<button class="linkbtn" data-action="analyze" data-id="${esc(t.id)}">${esc(t.name)}</button>`}${euTag}${hasTarget && i+1===target?`<small class="st-objective-label">Obiectiv: locul ${target}</small>`:''}</span></span></td><td>${t.p}</td><td class="st-league-extra">${t.w}</td><td class="st-league-extra">${t.d}</td><td class="st-league-extra">${t.l}</td>
      <td class="st-league-extra">${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td class="pts">${t.pts}</td></tr>`;
  }).join('');
  return `<section class="panel">
    ${seg}${inner(lopt)}
    <h2 data-mf-text>Clasament ${D.name}${domesticSplit006(d)?' · Play-off / Play-out':''}${d===myDiv() ? ' <span class="divtag" data-mf-static>divizia ta</span>' : ''}</h2>
    ${hasPromotion?'<p class="st-league-legend"><span class="st-promotion-mark" aria-hidden="true"></span> Promovare directă</p>':''}
    <div class="tbl-wrap"><table class="ltable st-league-table">
      <thead><tr><th>#</th><th data-mf-static>Echipa</th><th>M</th><th class="st-league-extra">V</th><th class="st-league-extra">E</th><th class="st-league-extra" data-mf-static>Î</th><th class="st-league-extra">GD</th><th>P</th></tr></thead>
      <tbody>${rows}</tbody></table></div>
    <p class="note" data-mf-league-rules>${leagueRulesText006(activeCode(),d,counts)} ${d===1&&isEuropean(activeCountry)?roSlotsText():''} ${worldRule05(activeCode(),d)?'':`Premii: de la ${money(D.prizes[0])} la ${money(D.prizes[tbl.length-1])}.`}</p>
  </section>${d === myDiv() ? statsPanel() : ''}`;
}
