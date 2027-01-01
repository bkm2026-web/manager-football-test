let clubSub = 'general';
const CLUB_SUBS = [['general','General'],['facilitati','Facilități'],['staff','Staff'],['finante','Finanțe'],['istoric','Istoric'],['setari','Identitatea clubului']];
function viewClub(){
  const all = viewClubAll().split(/(?=\s*<section class="panel">)/).filter(x => x.trim());
  const which = sec => { const m = sec.match(/<h2\b[^>]*>([^<]+)/); const h = m ? m[1].trim() : '';
    if (/^Clubul|^Conducerea|^Bugetul/.test(h)) return 'general';
    if (/^Facilit/.test(h)) return 'facilitati';
    if (/^Staff/.test(h)) return 'staff';
    if (/^Finan/.test(h)) return 'finante';
    return 'setari'; };
  const seg = `<div class="seg six" role="group" data-mf-translate-aria-label aria-label="Secțiuni club">${CLUB_SUBS.map(([k,l]) => `<button data-action="clubsub" data-v="${esc(k)}" aria-pressed="${clubSub===k}">${l}</button>`).join('')}</div>`;
  if (clubSub === 'istoric') return seg + careerHTML()+`<section class="panel">${viewHistory()}</section>`;
  if(clubSub==='general'){const c=state.club, income=(c.sponsor?.weekly||sponsorOffers(c.fans)[0].weekly)+Math.round(DIVS[myDiv()].tv*masterTVFactor21())+gate(expectedAttendance(c),false)/2+shopRev(),balance=income-payrollRound()-upkeep(c);const quick=`<section class="panel clubquick"><div class="eyebrow" data-mf-static>CONTROLUL CLUBULUI</div><div class="stats"><div><b class="num ${balance<0?'neg-v':'pos-v'}">${money(balance)}</b><span data-mf-static>sold estimat / etapă</span></div><div><b class="num">${state.board.conf}%</b><span data-mf-static>încredere</span></div><div><b class="num">${Math.round(100*expectedAttendance(c)/Math.max(1,c.capacity))}%</b><span data-mf-static>stadion ocupat</span></div></div><div class="confidence" role="img" aria-label="Încrederea conducerii ${state.board.conf}%"><i style="width:${state.board.conf}%"></i></div>${balance<0?'<p class="note" data-mf-static>Cheltuielile depășesc venitul curent. Revizuiește salariile și investițiile.</p>':''}</section>`;return seg+quick+careerHTML()+financeExtraHTML()+all.filter(sec=>which(sec)==='general').join('');}
  return seg + all.filter(sec => which(sec) === clubSub).join('');
}
function bindPrice(){
  const r = $('#price'); if (!r) return;
  r.addEventListener('input', () => {
    state.club.ticketPrice = +r.value;
    $('#pv').textContent = r.value + ' €';
    $('#pest').textContent = priceText(state.club);
  });
  r.addEventListener('change', () => { if (state.tut) state.tut.price = true; save(); render(); });
}

function viewInbox(){
  const S = state;
  const offers = S.offers.map(o => {
    const p = S.squad.find(x => x.id === o.pid); if (!p) return '';
    return `<div class="hrow mf-smart-offer"><details><summary><b>${esc(p.name)}</b> · ${esc(p.pos)} · ${p.ovr} · <b>${money(o.amount)}</b></summary><p>${esc(teamName(o.club))} oferă ${money(o.amount)} · ${p.age} ani · valoare ${money(p.value)}</p>
      <div class="pmeta">Mai e valabilă ${Math.max(1, o.until - S.stepN)} ${o.until - S.stepN === 1 ? 'meci' : 'meciuri'}. Contraoferta (+25%) e acceptată cam o dată din două; altfel oferta se retrage.</div>
      <div class="row" style="justify-content:flex-start;gap:.4rem;margin-top:.4rem;flex-wrap:wrap">
        <button class="btn small" data-action="offer" data-v="accept" data-id="${esc(o.id)}" ${S.squad.length > 13 ? '' : 'disabled'}>Acceptă</button>
        <button class="btn ghost small" data-action="offer" data-v="counter" data-id="${esc(o.id)}">Cere ${money(Math.round(o.amount*1.25/1000)*1000)}</button>
        <button class="btn ghost small" data-action="offer" data-v="refuse" data-id="${esc(o.id)}" data-mf-static>Refuză</button></div></details></div>`;
  }).join('');
  const icon = {offer:'💶', med:'🩹', mor:'😠', con:'📝', aca:'🎓', board:'🏛️', ach:'🏅', press:'📰'};
  const msgs = S.inbox.map((m, i) => {
    const link = messageInfoRoute(m);
    return `<div class="hrow${m.unread ? ' unread' : ''}" data-msg173="${esc(i)}" data-kind173="${esc(m.kind||'')}"><span>${icon[m.kind] || '•'} <span data-mf-message>${esc(m.text)}</span></span>
    <div class="row" style="margin-top:.2rem"><span class="pmeta" data-mf-message>Sezonul ${m.season} · ${m.week ? `după etapa ${m.week}` : 'înainte de prima etapă'}</span>${link ? `<button class="btn ghost small" data-action="msgopen" data-i="${esc(i)}">${esc(infoRouteLabel(link))}</button>` : ''}</div></div>`; }).join('');
  /* E17.3: read only displayed messages. */
  const press = S.press ? `<section class="panel"><h2 data-mf-static>Întrebare de la presă</h2><p>${esc(S.press.text)}</p>${S.press.opts.map(o => `<div class="hrow"><button class="btn small" data-action="press" data-v="${esc(o[2])}">${esc(o[0])}</button><div class="pmeta">${esc(o[1])}</div></div>`).join('')}<p class="note" data-mf-static>Dacă nu răspunzi până la următorul meci, întrebarea expiră fără efect.</p></section>` : '';
  return `${press}${offers ? `<section class="panel"><h2 data-mf-static>Oferte pentru jucătorii tăi</h2>${offers}</section>` : ''}
  <section class="panel"><h2 data-mf-static>Mesaje</h2>${msgs || '<p class="muted" data-mf-static>Niciun mesaj încă. Aici apar ofertele de transfer, accidentările, nemulțumirile, contractele și veștile de la conducere.</p>'}</section>`;
}
// Diagnostic: simulează câteva sezoane pe o copie a carierei, verifică regulile de consistență, apoi readuce cariera exact cum era.
let diagBox = '';
function runDiagnostics(seasons){
  const backup = JSON.stringify(state), out = [], bad = [], oldUid=uidCounter, oldNoSave=noSave;
  const chk = (cond, msg) => { if (!cond && !bad.includes(msg)) bad.push(msg); };
  noSave = true;
  try{
    for (let k=0; k<seasons; k++){
      for (let i=0; i<200 && !state.seasonOver && !state.fired; i++){
        simulate();
        const S = state, ids = new Set();
        chk(isFinite(S.club.budget), 'buget invalid');
        chk(S.squad.length >= 13, `lot de ${S.squad.length} jucători`);
        [...S.squad, ...S.youth, ...S.teams.flatMap(t => t.sq || []), ...S.foreign.flatMap(t => t.sq || [])].forEach(p => { chk(!ids.has(p.id), 'jucător dublat'); ids.add(p.id); chk(isFinite(p.ovr) && isFinite(p.value), 'valori invalide la ' + p.name); });
        EU_KEYS.forEach(e => chk(S.euro.comps[e].teams.length === 36, 'cupă europeană fără 36 de echipe'));
        chk(S.club.lineup.every(id => S.squad.some(p => p.id === id)), 'titular inexistent');
        chk(S.offers.every(o => S.squad.some(p => p.id === o.pid)), 'ofertă pentru jucător plecat');
      }
      if (state.fired){ out.push(`Sezonul ${state.season}: managerul a fost demis în simulare.`); break; }
      const L = state.lastSeason;
      out.push(`Sezonul ${state.season}: locul ${L.pos} în ${DIVS[L.div].name}, buget ${money(state.club.budget)}`);
      newSeason();
    }
  } catch(err){ bad.push('Eroare: ' + err.message); }
  finally { state = JSON.parse(backup); noSave = oldNoSave; uidCounter=oldUid; }
  diagBox = `<div class="check ${bad.length ? '' : 'ok'}"><b>${bad.length ? 'Probleme găsite' : 'Nicio problemă găsită'}</b>${bad.length ? `<ul>${bad.map(b => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}</div>
    <p class="note">Simulare fără decizii, pe o copie: ${out.map(esc).join('; ')}. Cariera ta a rămas neschimbată.</p>`;
}
// Fișa jucătorului: toate datele și acțiunile într-un singur loc (deschisă din Lot sau din Mesaje).
let playerId = null;
function viewPlayer(){
  const S = state, inSquad = S.squad.find(p => p.id === playerId), inYouth = (S.youth||[]).find(p => p.id === playerId);
  const loan = (S.loans||[]).find(l => l.p.id === playerId), p = inSquad || inYouth || (loan && loan.p);
  const back = '<button class="btn ghost small" data-action="back" data-mf-static>Înapoi</button><p></p>';
  if (!p) return back + '<section class="panel"><p data-mf-static>Jucătorul nu mai e la club (a fost vândut, a plecat liber sau i s-a încheiat împrumutul).</p></section>';
  const xi = new Set(Object.values(bestXI(S.squad)).flat().map(x => x.p.id));
  const W = ATTRS[p.pos], R = (S.rec.sc || {})[p.id];
  const where = inYouth ? 'în academie' : loan ? `împrumutat la ${esc(teamName(loan.club))}` : p.loanIn ? 'împrumutat de la alt club' : xi.has(p.id) ? 'titular' : 'rezervă';
  const attrs = p.at ? Object.keys(W).map(k => { const v = attr(p,k); return `<div class="srow" style="grid-template-columns:7rem 1fr 2.5rem"><span>${ATTR_NAME[k]}</span><div class="split" style="background:var(--chip)"><i style="width:${v}%;background:var(--pitch)"></i></div><b>${v}</b></div>`; }).join('') : '';
  let acts = '';
  if (inSquad) acts = squadActs(p, S.squad.length > 13);
  else if (inYouth) acts = `<div class="acts"><button class="btn small" data-action="promote" data-id="${esc(p.id)}" ${!canSign176(0,p.wage) ? 'disabled' : ''} data-mf-static>Promovează în lot</button><button class="btn ghost small" data-action="release" data-id="${esc(p.id)}" data-mf-static>Eliberează</button></div>`;
  const offer = S.offers.find(o => o.pid === p.id);
  return `${back}<section class="panel">
    <div class="row"><div><h2 style="margin:0">${esc(p.name)}</h2><span class="muted">${POS[p.pos]}, ${p.age} ani, ${where}</span></div><div class="ovr${xi.has(p.id) ? ' xi' : ''}" style="width:3rem;line-height:3rem;font-size:1.6rem">${p.ovr}</div></div>
    <div class="profile174club">${clubBadge174(loan?clubName174(loan.club):teamName(0))}<b>${esc((loan?clubName174(loan.club):teamName(0))||'Club neprecizat')}</b></div>
     ${p.talent === 'gen' ? '<span class="tag tal" style="margin-left:0" data-mf-static>Talent de generație</span>' : p.talent === 'tal' ? '<span class="tag tal" style="margin-left:0">Talent</span>' : ''}
    ${offer ? `<div class="check"><b>${esc(teamName(offer.club))} oferă ${money(offer.amount)} pentru el.</b> <button class="btn ghost small" data-tab="mesaje" data-mf-static>Vezi oferta</button></div>` : ''}
    <div class="stats" style="margin-top:.6rem">
      <div><b class="num">${Math.round(p.pot)}</b><span data-mf-static>potențial</span></div>
      <div><b class="num">${displayNumberRC8(p.fit ?? 100)}%</b><span data-mf-static>formă fizică</span></div>
      <div><b class="num">${displayNumberRC8(p.mor ?? 70)}</b><span>moral (${moodTxt(p.mor ?? 70)})</span></div>
    </div>
    ${developmentPanel010(p)}
    <h3 data-mf-static>Atribute</h3>${attrs}
    <h3 data-mf-static>Contract și valoare</h3>
    <div class="row"><span data-mf-static>Salariu</span><b>${money(p.wage)}/săpt.</b></div>
    <div class="row"><span data-mf-static>Valoare de piață</span><b>${money(p.value)}</b></div>
    ${p.cy !== undefined ? `<div class="row"><span>Contract</span><b>${p.cy === 1 ? 'ultimul an' : p.cy + ' ani'}</b></div>
    ${inSquad && p.cy <= 2 && !p.loanIn ? `<div class="row"><span data-mf-static>Ar cere la prelungire</span><b>${money(wageAsk(p))}/săpt., ${contractYears(p)} ${contractYears(p)===1?'an':'ani'}</b></div>` : ''}` : ''}
    ${inSquad&&!p.loanIn?contractHTML26(p):''}
    ${p.inj ? `<div class="row"><span data-mf-static>Accidentare</span><b class="neg-v">încă ${p.inj} ${p.inj===1?'meci':'meciuri'}</b></div>` : ''}
    ${p.pers ? `<h3>Personalitate: ${PERS[p.pers][0]}</h3><p class="note">${PERS[p.pers][1][0].toUpperCase() + PERS[p.pers][1].slice(1)}.</p>` : ''}
    <h3 data-mf-static>Statistici</h3>
    <div class="row"><span data-mf-static>Sezonul acesta</span><b>${p.st && p.st.apps ? `${p.st.apps} meciuri, ${p.st.goals} goluri, ${p.st.ast} pase decisive, nota ${D1(p.st.rsum/p.st.apps)}` : 'niciun meci'}</b></div>
    ${R ? `<div class="row"><span data-mf-static>La club, în total</span><b>${R.apps} meciuri, ${R.goals} goluri</b></div>` : ''}
    ${playerExtraHTML(p,inSquad)}${acts ? `<h3 data-mf-static>Acțiuni</h3><div class="row" style="justify-content:flex-start">${acts}</div>` : ''}
  </section>`;
}
function viewGuide(){const sections=[['Carieră','Alege o țară, un club și dificultatea. Lumea evoluează chiar dacă schimbi clubul.'],['Meci','Meci interactiv, cu decizii înaintea minutelor următoare. Simularea rapidă rămâne disponibilă. Alege harta mingii, jucătorilor sau șuturilor. Procentele zonelor au total 100%.'],['Lot','Roluri, moral, oboseală, contracte și mentori. Ferestrele de transferuri sunt afișate în Piață.'],['Competiții','România are 4 ligi. Liga 1: 30 etape, apoi două grupe de opt, cu punctele păstrate. Cupele europene: 36 cluburi, preliminarii simulate. Turneele mondiale se simulează separat.'],['Finanțe','Verifică prognoza pe 12 luni. Datoriile au dobândă. Bugetul poate deveni negativ.'],['Facilități','Detalii pentru costuri și beneficii. Construcțiile durează mai multe etape.'],['Salvare','Trei cariere locale. Exportă un fișier JSON de rezervă. IndexedDB stochează o copie comprimată. Jocul funcționează offline.']];return `<section class="panel guide"><h2 data-mf-static>Ghid rapid</h2>${sections.map(([t,d])=>`<details class="guide-item"><summary>${esc(t)}</summary><p>${esc(d)}</p></details>`).join('')}<button class="btn ghost small" data-action="tutshow" data-mf-static>Tutorial</button></section><section class="panel"><h2 data-mf-static>Diagnostic</h2><p class="note" data-mf-static>Simulează 3 sezoane pe o copie.</p><button class="btn ghost" data-action="diag" data-mf-static>Rulează</button>${diagBox}</section>`;}

// =========================================================
//   EVENIMENTE
// =========================================================
const LEGACY_BRANDS = {"2152396":"FC Vultureni","2493839005":"AS Cetatea Albina","884170255":"ACS Stejarul Nord","777298820":"FC Lumina Ardealului","2277469170":"Atletic Raza","2288322128":"Sporting Codrul","2575457924":"FC Valul Azuriu","1485383352":"ACS Focul Verde","1282098067":"FC Dunaris Nou","1243384850":"Atletic Meridia","3006565582":"FC Zorile","2050504167":"CS Aurora Sud","2261862725":"FC Izvorul Rece","3794836461":"AS Cetatea de Fier","4241838043":"Sportul Frasin","2487759437":"FC Câmpia Soarelui","720608266":"FC Turnul Argintiu","3298682111":"AS Colina Albastră","2161638433":"Atletic Orizont","1226690617":"FC Piatra Vie","3166847089":"Sporting Lunca","917649469":"FC Tricolor Vale","118633236":"AS Cetatea Mesteacăn","1615962519":"FC Steaua de Jad","2766358701":"Atletic Slatina Nouă","1330827423":"FC Mureșana","2094497413":"CS Dealul Viu","2050921875":"FC Aripa Nord","3437503256":"ACS Valea Cristal","1868369804":"FC Puntea Verde","3025413797":"CS Dunărea Mică","548767586":"AS Zarea","1955749435":"FC Cetina","1415074936":"Atletic Râul Nou","3724291675":"FC Brândușa","3043758123":"FC Livezi","73973725":"CS Vatra Nouă","746892288":"FC Codrul de Aur","3030397442":"Avenmere Athletic","931242966":"Brinbrook Athletic","1072783671":"Cavormoor Athletic","2407242979":"Dalengrove Athletic","1848821368":"Eldfell Athletic","2360786711":"Faronbay Athletic","3140076047":"Galenridge Athletic","672569839":"Havenhaven Athletic","261966457":"Iverholm Athletic","1026772522":"Jorinshore Athletic","3055612530":"Kalenpark Athletic","3252028006":"Liormark Athletic","487047606":"Marinlane Athletic","2115413015":"Navorford Athletic","288271189":"Orvenridge Athletic","820424072":"Pelorbridge Athletic","4137244112":"Quarinmarch Athletic","3259688943":"Rivenview Athletic","3943250275":"Solencrest Athletic","947395166":"Tavorvale Athletic","898350944":"Uldenfield Athletic","3110867432":"Varenbourne Athletic","1903976913":"Wexhill Athletic","2497186187":"Yarencourt Athletic","814736636":"Zorinpoint Athletic","1965265013":"Alvenholm Athletic","2694404095":"Belorcrest Athletic","1603087811":"Corinport Athletic","2790713989":"Dorinstone Athletic","2200874114":"Evarglen Athletic","938190531":"Falorstead Athletic","3532383892":"Gavorvale Athletic","2946345990":"Helordale Athletic","713613165":"Ilvengate Athletic","282279971":"Javorcliff Athletic","2525040447":"Kavorland Athletic","1315206454":"Lavenreach Athletic","3415457311":"Morinford Athletic","3264085734":"Nelvenwick Athletic","4144227159":"Orenmont Athletic","953845375":"UD Faronforda","3543061387":"UD Galenridgea","4189586860":"UD Havenbridgea","3429556747":"UD Ivermarcha","2967427746":"UD Jorinviewa","2791691385":"UD Kalencresta","3187391494":"UD Liorvalea","3774603620":"UD Marinfielda","3652116508":"UD Navorbournea","2934944017":"UD Orvenhilla","2129497578":"UD Pelorcourta","483822578":"UD Quarinpointa","2927118622":"UD Rivenholma","2277980327":"UD Solencresta","1963645546":"UD Tavorporta","1734321883":"UD Uldenstonea","67038841":"UD Varenglena","186843518":"UD Wexsteada","2415550787":"UD Yarenvalea","768745054":"UD Zorindalea","141061557":"UD Alvengatea","2133145778":"UD Belorcliffa","1030633936":"UD Corinlanda","753935107":"UD Dorinreacha","2293730278":"UD Evarforda","3109807425":"UD Falorwicka","770408264":"UD Gavormonta","3750391025":"UD Helorwooda","3384132327":"UD Ilvenwatera","1944930086":"UD Javorrocka","68678359":"UD Kavorburna","66948303":"UD Lavenmerea","1720472709":"UD Morinbrooka","2172473401":"UD Nelvenmoora","1577960221":"UD Orengrovea","2001074636":"UD Pavenfella","2103491180":"UD Ralonbaya","3107700811":"UD Savorridgea","3322090790":"UD Tivenhavena","65000928":"UD Avenholma","70808764":"AS Kalencresto","2326102031":"AS Liorporto","74346077":"AS Marinstoneo","57601854":"AS Navorgleno","69533720":"AS Orvensteado","2553009":"AS Pelorvaleo","73197931":"AS Quarindaleo","2106158":"AS Rivengateo","3891081367":"AS Solencliffo","1726686122":"AS Tavorlando","2510860115":"AS Uldenreacho","1091664099":"AS Varenfordo","68688130":"AS Wexwicko","2215033835":"AS Yarenmonto","76884437":"AS Zorinwoodo","4044454322":"AS Alvenwatero","73294796":"AS Belorrocko","74527507":"AS Corinburno","2012166284":"AS Dorinmereo","2265491793":"AS Evarbrooko","180969712":"AS Falormooro","2487847":"AS Gavorgroveo","2941542433":"AS Helorfello","865740298":"AS Ilvenbayo","3109903022":"AS Javorridgeo","2482783370":"AS Kavorhaveno","2079521924":"AS Lavenholmo","2063062":"AS Morinshoreo","2310035126":"AS Nelvenparko","2014955271":"AS Orenmarko","3462071431":"AS Pavenlaneo","1910282655":"AS Ralonfordo","2383003143":"AS Savorridgeo","3667235262":"AS Tivenbridgeo","872946816":"AS Avenmarcho","2161519400":"AS Brinviewo","2500487840":"AS Cavorcresto","1959380410":"AS Dalenvaleo","3653596730":"AS Eldfieldo","986645771":"AS Faronbourneo","331910228":"SV Pelormontheim","2802251041":"SV Quarinwoodheim","3971429699":"SV Rivenwaterheim","3690981544":"SV Solenrockheim","2118018297":"SV Tavorburnheim","988204802":"SV Uldenmereheim","1716814888":"SV Varenbrookheim","57268420":"SV Wexmoorheim","2220957959":"SV Yarengroveheim","3120136787":"SV Zorinfellheim","677367281":"SV Alvenbayheim","2806533364":"SV Belorridgeheim","1912266251":"SV Corinhavenheim","1303497549":"SV Dorinholmheim","403475962":"SV Evarshoreheim","2270881351":"SV Falorparkheim","236161497":"SV Gavormarkheim","1964277388":"SV Helorlaneheim","1635100133":"SV Ilvenfordheim","3771154670":"SV Javorridgeheim","730499074":"SV Kavorbridgeheim","622782282":"SV Lavenmarchheim","2269265712":"SV Morinviewheim","2770401031":"SV Nelvencrestheim","3908988033":"SV Orenvaleheim","409573537":"SV Pavenfieldheim","2909129255":"SV Ralonbourneheim","3179638882":"SV Savorhillheim","2470233089":"SV Tivencourtheim","242980046":"SV Avenpointheim","3991630012":"SV Brinholmheim","2731735980":"SV Cavorcrestheim","2860447587":"SV Dalenportheim","2455803739":"SV Eldstoneheim","3730411431":"SV Faronglenheim","3591636996":"SV Galensteadheim","3803400684":"AS Uldenholmac","1298905580":"AS Varenshoreac","2310328865":"AS Wexparkac","73422888":"AS Yarenmarkac","2383948":"AS Zorinlaneac","2427773":"AS Alvenfordac","2364702":"AS Belorridgeac","2444251969":"AS Corinbridgeac","2049634778":"AS Dorinmarchac","3548614698":"AS Evarviewac","64449302":"AS Falorcrestac","1021752388":"AS Gavorvaleac","1243569042":"AS Helorfieldac","1965651308":"AS Ilvenbourneac","4033758249":"AS Javorhillac","2017148817":"AS Kavorcourtac","2513556406":"AS Lavenpointac","1654290592":"AS Morinholmac","2326047047":"AS Nelvencrestac","2394686":"AS Orenportac","241944338":"AS Pavenstoneac","1397347449":"AS Ralonglenac","78842012":"AS Savorsteadac","3055011120":"AS Tivenvaleac","3515140289":"AS Avendaleac","80004":"AS Bringateac","1965859386":"AS Cavorcliffac","278222720":"AS Dalenlandac","79134876":"AS Eldreachac","1964787245":"AS Faronfordac","870508254":"AS Galenwickac","73193836":"AS Havenmontac","1398787462":"AS Iverwoodac","2242786131":"AS Jorinwaterac","1982646296":"AS Kalenrockac","75033265":"AS Liorburnac","1441975116":"SC Alvenbourneal","77301742":"SC Belorhillal","1677110719":"SC Corincourtal","64445067":"SC Dorinpointal","398697510":"SC Evarholmal","414768803":"SC Falorcrestal","2226706004":"SC Gavorportal","2659281177":"SC Helorstoneal","216145068":"SC Ilvenglenal","2870449032":"SC Javorsteadal","3810793844":"SC Kavorvaleal","1969598613":"SC Lavendaleal","80686740":"SC Moringateal","1623435075":"SC Nelvencliffal","1418005053":"SC Orenlandal","762242518":"SC Pavenreachal","523400553":"SC Ralonfordal","65214":"SC Savorwickal","79539":"SV Falorcliffdam","972735541":"SV Gavorlanddam","2041408":"SV Helorreachdam","1337041246":"SV Ilvenforddam","2517865981":"SV Javorwickdam","1557771837":"SV Kavormontdam","94777949":"SV Lavenwooddam","1465101958":"SV Morinwaterdam","1889758923":"SV Nelvenrockdam","4204274881":"SV Orenburndam","314883617":"SV Pavenmeredam","1117008410":"SV Ralonbrookdam","3127941221":"SV Savormoordam","3728212195":"SV Tivengrovedam","2679780866":"SV Avenfelldam","3481869776":"SV Brinbaydam","235722957":"SV Cavorridgedam","2475094388":"SV Dalenhavendam","2721374698":"KV Kavorgrovebeek","3353028043":"KV Lavenfellbeek","4152499826":"KV Morinbaybeek","2215739":"KV Nelvenridgebeek","2215748":"KV Orenhavenbeek","818178003":"KV Pavenholmbeek","4104939014":"KV Ralonshorebeek","3429416237":"KV Savorparkbeek","4146805055":"KV Tivenmarkbeek","3578380285":"KV Avenlanebeek","481350730":"KV Brinfordbeek","507617034":"KV Cavorridgebeek","3627633428":"KV Dalenbridgebeek","2043434244":"KV Eldmarchbeek","23271444":"KV Faronviewbeek","3779909569":"KV Galencrestbeek","1758302720":"Pavenmarchspor","2496041803":"Ralonviewspor","64093268":"Savorcrestspor","2403762234":"Tivenvalespor","1810789409":"Avenfieldspor","1452281713":"Brinbournespor","771066029":"Cavorhillspor","2658515948":"Dalencourtspor","1981583034":"Eldpointspor","161723378":"Faronholmspor","2127251392":"Galencrestspor","3464701890":"Havenportspor","1773963465":"Iverstonespor","2494517068":"Joringlenspor","3035142088":"Kalensteadspor","3669997952":"Liorvalespor","821107632":"Marindalespor","3402253486":"Navorgatespor","407019806":"SK Bringlenov","2440076723":"SK Cavorsteadov","926889528":"SK Dalenvaleov","2633722935":"SK Elddaleov","1437466613":"SK Farongateov","2149348125":"SK Galencliffov","2740701607":"SK Havenlandov","3216269854":"SK Iverreachov","3532031035":"SK Jorinfordov","890309485":"SK Kalenwickov","239197982":"SK Liormontov","729228258":"SK Marinwoodov","3279099558":"SK Navorwaterov","4051604155":"SK Orvenrockov","1146989863":"SK Pelorburnov","2792435":"SK Quarinmereov","1410478096":"AO Galenrockos","3548547178":"AO Havenburnos","2448269":"AO Ivermereos","1592390380":"AO Jorinbrookos","3712403986":"AO Kalenmooros","2433639371":"AO Liorgroveos","2027422293":"AO Marinfellos","160060012":"AO Navorbayos","82836951":"AO Orvenridgeos","2221550287":"AO Pelorhavenos","2725149847":"AO Quarinholmos","946801258":"AO Rivenshoreos","111873149":"AO Solenparkos","3068506552":"AO Tavormarkos","1248871544":"KS Liormarkowo","996117387":"KS Marinlaneowo","2676436904":"KS Navorfordowo","2048550595":"KS Orvenridgeowo","4040365668":"KS Pelorbridgeowo","812450872":"KS Quarinmarchowo","1772259760":"KS Rivenviewowo","3827396494":"KS Solencrestowo","3284264165":"KS Tavorvaleowo","1105740355":"KS Uldenfieldowo","1841395041":"KS Varenbourneowo","2760704819":"KS Wexhillowo","3290261942":"KS Yarencourtowo","4064828194":"KS Zorinpointowo","38847712":"KS Alvenholmowo","1453547429":"KS Belorcrestowo","123436611":"KS Corinportowo","4032517488":"KS Dorinstoneowo","1266279037":"Quarinpoint BK","3013624732":"Rivenholm BK","1941833493":"Solencrest BK","2658238164":"Tavorport BK","3134483739":"Uldenstone BK","2642552577":"Varenglen BK","3137368018":"Wexstead BK","2562106517":"Yarenvale BK","2993870621":"Zorindale BK","3725923574":"Alvengate BK","82537012":"Belorcliff BK","723869738":"Corinland BK","1810445149":"Varenford IL","64445297":"Wexwick IL","74524907":"Yarenmont IL","4270877857":"Zorinwood IL","2562368746":"Alvenwater IL","3210407597":"Belorrock IL","753112382":"Corinburn IL","1041159423":"Dorinmere IL","2513545441":"Evarbrook IL","3657410669":"Falormoor IL","2154202819":"Gavorgrove IL","3982374228":"Helorfell IL","1620499452":"Ilvenbay IL","3422628843":"Javorridge IL","362072467":"Kavorhaven IL","4065511154":"Lavenholm IL","63955867":"FC Belorridgeberg","498152815":"FC Corinhavenberg","1443751062":"FC Dorinholmberg","2287032644":"FC Evarshoreberg","683747286":"FC Falorparkberg","2287602640":"FC Gavormarkberg","3972838942":"FC Helorlaneberg","4279579777":"FC Ilvenfordberg","2577109":"FC Javorridgeberg","2606125":"FC Kavorbridgeberg","2250642537":"FC Lavenmarchberg","586242166":"FC Morinviewberg","214992674":"SV Gavorvaletal","656869557":"SV Helorfieldtal","2681764065":"SV Ilvenbournetal","2329229":"SV Javorhilltal","2417119354":"SV Kavorcourttal","2119465628":"SV Lavenpointtal","195708243":"SV Morinholmtal","1378449622":"SV Nelvencresttal","1964187229":"SV Orenporttal","2546998":"SV Pavenstonetal","1114639481":"SV Ralonglental","4169790373":"SV Savorsteadtal","3454179603":"SC Lavendaleon","1366035211":"SC Moringateon","2480891615":"SC Nelvencliffon","3017945858":"SC Orenlandon","2395124936":"SC Pavenreachon","1176694602":"SC Ralonfordon","1584590246":"SC Savorwickon","4118954968":"SC Tivenmonton","3150677250":"SC Avenwoodon","1756598099":"SC Brinwateron","3035749919":"SC Cavorrockon","518049536":"SC Dalenburnon","1578029894":"SC Eldmereon","1489941213":"SC Faronbrookon","2014760996":"Ralonbrook Thistle","2642641950":"Savormoor Thistle","2157577485":"Tivengrove Thistle","1394474648":"Avenfell Thistle","1100010486":"Brinbay Thistle","103489073":"Cavorridge Thistle","4108105340":"Dalenhaven Thistle","1247940900":"Eldholm Thistle","1721503193":"Faronshore Thistle","2058210567":"Galenpark Thistle","2880350793":"Havenmark Thistle","580808328":"Iverlane Thistle","1953232053":"NK Cavorridgegrad","2001204739":"NK Dalenbridgegrad","2447818408":"NK Eldmarchgrad","2371141003":"NK Faronviewgrad","3111128965":"NK Galencrestgrad","3151887622":"NK Havenvalegrad","3436787412":"NK Iverfieldgrad","2138680797":"NK Jorinbournegrad","2342387338":"NK Kalenhillgrad","3086702108":"NK Liorcourtgrad","62490279":"FC Havenporta","76872985":"FC Iverstonea","1919458773":"FC Joringlena","2365782581":"FC Kalensteada","2626557171":"FC Liorvalea","3146089807":"FC Marindalea","555100530":"FC Navorgatea","1827629094":"FC Orvencliffa","1102890580":"FC Pelorlanda","4232742338":"FC Quarinreacha","152902640":"FC Rivenforda","3938552619":"FC Solenwicka","3043918300":"FC Tavormonta","1200127027":"FC Uldenwooda","3673472472":"FK Marinwoodica","1253517233":"FK Navorwaterica","2426101538":"FK Orvenrockica","2043199733":"FK Pelorburnica","2993208071":"FK Quarinmereica","2272653230":"FK Rivenbrookica","974883502":"FK Solenmoorica","1621382538":"FK Tavorgroveica","1356503314":"FK Uldenfellica","2145229048":"FK Varenbayica","72624":"FK Wexridgeica","2161881582":"FK Yarenhavenica","2003618206":"FK Zorinholmica","3159719159":"FK Alvenshoreica","71347234":"FK Belorparkica","4049350145":"FK Corinmarkica","145927135":"Rivenshore IF","46080065":"Solenpark IF","64803":"Tavormark IF","215706684":"Uldenlane IF","1923291284":"Varenford IF","2274917037":"Wexridge IF","2866883870":"Yarenbridge IF","90386710":"Zorinmarch IF","2179972":"Alvenview IF","2476690059":"Belorcrest IF","17989022":"Corinvale IF","2070647686":"Dorinfield IF","1500906077":"Evarbourne IF","4046497262":"Falorhill IF","3708484600":"Gavorcourt IF","14621443":"Helorpoint IF","2224469668":"Wexhill SE","4117835130":"Yarencourt SE","2479929":"Zorinpoint SE","2242003":"Alvenholm SE","609622520":"Belorcrest SE","1967064127":"Corinport SE","2047518182":"Dorinstone SE","1398029716":"Evarglen SE","4016908408":"Falorstead SE","4017747111":"Gavorvale SE","3968505807":"Helordale SE","3211331061":"Ilvengate SE","3036818747":"FK Corinlandiv","368073301":"FK Dorinreachiv","738795494":"FK Evarfordiv","1330433189":"FK Falorwickiv","1234024921":"FK Gavormontiv","1057333360":"FK Helorwoodiv","2330184605":"FK Ilvenwateriv","1524394307":"FK Javorrockiv","1725599111":"FK Kavorburniv","740441100":"FK Lavenmereiv","1087040320":"FK Morinbrookiv","649640242":"FK Nelvenmooriv","2171020328":"FK Orengroveiv","4117950276":"FK Pavenfelliv","1296945883":"FK Ralonbayiv","1266979205":"FK Savorridgeiv","574489788":"FC Helorfella","64991973":"FC Ilvenbaya","2503841530":"FC Javorridgea","72681753":"FC Kavorhavena","64445546":"FC Lavenholma","2409975":"FC Morinshorea","38850868":"FC Nelvenparka","3192222244":"FC Orenmarka","2133183401":"FC Pavenlanea","3510684542":"FC Ralonforda","1758650369":"FC Morinviewa","1422090882":"FC Nelvencresta","79639259":"FC Orenvalea","2785726":"FC Pavenfielda","3653453918":"FC Ralonbournea","1844493815":"FC Savorhilla","2601794815":"FC Tivencourta","87294851":"FC Avenpointa","3611126668":"FC Brinholma","2877498380":"FC Cavorcresta","217459920":"FC Dalenporta","2240280551":"FC Eldstonea","3950193900":"FK Savorsteadovo","2491179734":"FK Tivenvaleovo","2371198257":"FK Avendaleovo","717055044":"FK Bringateovo","1717556838":"FK Cavorcliffovo","4198056336":"FK Dalenlandovo","906707869":"FK Eldreachovo","1185614118":"FK Faronfordovo","409705832":"FK Galenwickovo","64074373":"FK Havenmontovo","1546535866":"FK Iverwoodovo","3366153290":"FK Jorinwaterovo","1570086385":"FK Kalenrockovo","895202497":"FK Liorburnovo","391310307":"FK Marinmereovo","2901282252":"FK Navorbrookovo","3175932192":"FK Dalenburnec","1229847532":"FK Eldmereec","846420212":"FK Faronbrookec","2418063484":"FK Galenmoorec","1023972080":"FK Havengroveec","3023469490":"FK Iverfellec","601439687":"FK Jorinbayec","2674996629":"FK Kalenridgeec","2260317454":"FK Liorhavenec","3804583684":"FK Marinholmec","1128614939":"FK Navorshoreec","2398965157":"FK Orvenparkec","1970652210":"FC Iverlanea","4144103474":"FC Jorinforda","80980292":"FC Kalenridgea","1963277128":"FC Liorbridgea","1294780581":"FC Marinmarcha","377969436":"FC Navorviewa","2675787745":"FC Orvencresta","1971740640":"FC Pelorvalea","2240009553":"FC Quarinfielda","422703653":"FC Rivenbournea","2536937414":"FC Solenhilla","2480426270":"FC Tavorcourta","1345235710":"FC Uldenpointa","81173982":"FC Varenholma","3749374135":"FC Navorholmeni","608384400":"FC Orvencresteni","3040918757":"FC Pelorporteni","3374658851":"FC Quarinstoneeni","830717658":"FC Rivengleneni","1512754078":"FC Solensteadeni","2055765334":"FC Tavorvaleeni","3805086722":"FC Uldendaleeni","2405672740":"FC Solenwickan","6847973":"FC Tavormontan","2433480":"FC Uldenwoodan","2541762223":"FC Varenwateran","1304730087":"FC Wexrockan","2293153142":"FC Yarenburnan","85763":"FC Zorinmerean","2475506440":"FC Alvenbrookan","2062322284":"FC Belormooran","3888375085":"FC Coringrovean","3033709095":"Yarenhaven Rovers","1780645821":"Zorinholm Rovers","61576883":"Alvenshore Rovers","1952043744":"Belorpark Rovers","341420657":"Corinmark Rovers","1650897973":"Dorinlane Rovers","1331159843":"Evarford Rovers","1790348850":"Falorridge Rovers","3937706950":"Gavorbridge Rovers","529231110":"Helormarch Rovers","1813923408":"FC Dorinfielda","47263858":"FC Evarbournea","1374289100":"FC Falorhilla","1052344840":"FC Gavorcourta","174281854":"FC Helorpointa","3406011566":"FC Ilvenholma","4253697711":"FC Javorcresta","1597982487":"FC Kavorporta","1273719291":"FC Lavenstonea","280182942":"FC Moringlena","3595669011":"FC Nelvensteada","379370463":"FC Orenvale BIHa","81055":"FC Ilvengatea","2864964044":"FC Javorcliffa","2052049":"FC Kavorlanda","1833726448":"FC Lavenreacha","2942185431":"FC Morinforda","4245212918":"FC Nelvenwicka","2516204209":"FC Orenmonta","2150948772":"FC Pavenwooda","216004081":"FC Ralonwatera","1957516582":"FC Savorrocka","2349325":"Nelvenmoor IFK","589269342":"Orengrove IFK","82132":"Pavenfell IFK","70751105":"Ralonbay IFK","1637264055":"Savorridge IFK","85209":"Tivenhaven IFK","2060157445":"Avenholm IFK","1837968784":"Brinshore IFK","3803339597":"Cavorpark IFK","2301396":"Dalenmark IFK","2188983138":"Eldlane IFK","74759":"Faronford IFK","840367914":"FC Tivenbridgea","534353971":"FC Avenmarcha","2034896759":"FC Brinviewa","3403856556":"FC Cavorcrest FROa","135440518":"FC Dalenvalea","3284698199":"FC Eldfielda","1401090118":"FC Faronbournea","755708078":"FC Galenhilla","1038883104":"FC Havencourta","2218153391":"FC Iverpointa","2444849200":"FC Eldstone KOSa","66300200":"FC Faronglena","340011012":"FC Galensteada","73501818":"FC Havenvalea","4290419658":"FC Iverdalea","1723225782":"FC Joringatea","2746553018":"FC Kalencliffa","700822285":"FC Liorlanda","3581088080":"FC Marinreacha","1088001674":"FC Navorforda","1873009315":"Jorinwater FK","1321059825":"Kalenrock FK","82420062":"Liorburn FK","1623358177":"Marinmere FK","2997441151":"Navorbrook FK","2242":"Orvenmoor FK","6420":"Pelorgrove FK","2198040":"Quarinfell FK","2390":"Rivenbay FK","199137":"Solenridge FK","2558923687":"Tavorhaven FK","222368977":"Uldenholm FK","4179950581":"FC Orvenparka","2486859870":"FC Pelormarka","2555183918":"FC Quarinlanea","2475569368":"FC Rivenford MKDa","3987678584":"FC Solenridgea","2476507159":"FC Tavorbridgea","349391546":"FC Uldenmarcha","2641566830":"FC Varenviewa","326923296":"FC Wexcresta","1025865412":"FC Yarenvalea","2915265118":"FC Zorinfielda","1969706563":"FC Alvenbournea","3715865928":"FC Tavorcourti","1266522850":"FC Uldenpointi","3181490047":"FC Varenholmi","342393578":"FC Wexcresti","4128562373":"FC Yarenporti","2868013657":"FC Zorinstonei","111397215":"FC Alvengleni","68562332":"FC Belorsteadi","2482644312":"FC Corinvalei","2501438713":"FC Dorindalei","1271647878":"FC Zorinreacha","2822193444":"FC Alvenforda","1566209536":"FC Belorwicka","112810110":"FC Corinmonta","442670092":"FC Dorinwooda","2199460210":"FC Evarwatera","404188066":"FC Falorrocka","2812294192":"FC Gavorburna","68984780":"FC Helormerea","2132201270":"FC Ilvenbrooka","2061325031":"FC Javormoora","2325808590":"FC Kavorgrovea","3874948489":"FC Lavenfella","3008318426":"FC Morinbaya","1453087500":"FC Nelvenridgea","3713042343":"FC Orenhavena","3219437188":"FC Evarbaya","3791609842":"FC Falorridgea","2855676645":"FC Gavorhavena","63951113":"FC Helorholma","2714552948":"FC Ilvenshorea","536801167":"FC Javorparka","3098079498":"FC Kavormarka","875921634":"FC Lavenlanea","3101692029":"FC Morinford LTUa","2667666611":"FC Nelvenridge LTUa","204328664":"FC Javorcrest ALBa","4161606263":"FC Kavorvalea","4104223895":"FC Lavenfielda","163198620":"FC Morinbournea","367835441":"FC Nelvenhilla","80700785":"FC Orencourta","4254706895":"FC Pavenpointa","64664255":"FC Ralonholma","158378899":"FC Savorcresta","2672328":"FC Tivenporta","3775207369":"FC Orenvale MLTa","2090130836":"FC Pavendalea","3810975630":"FC Ralongatea","4035554109":"FC Savorcliffa","770227650":"FC Tivenlanda","2941157223":"FC Avenreacha","4005294560":"FC Brinforda","1510706703":"FC Cavorwicka","1982443290":"FC Dalenmonta","3786596774":"FC Eldwooda","3944548379":"FC Faronwatera","3811097662":"FC Galenrocka","4274147622":"FC Avenmerea","802503363":"FC Brinbrooka","2998002308":"FC Cavormoora","1642153215":"FC Dalengrovea","1357288317":"FC Eldfella","3286660822":"FC Faronbaya","2581299103":"FC Galenridgea","2380524661":"FC Havenhavena","3913793489":"FC Iverholma","2763352735":"FC Jorinshorea","83581888":"FC Kalenparka","2900819179":"FC Liormarka","3034044402":"FC Marinlanea","1677472824":"FC Navorford LUXa","1054376222":"FC Orvenridgea","74108838":"FC Pelorbridgea","869407653":"FC Faronforda","66070346":"FC Galenridge MNEa","2805082876":"FC Havenbridgea","2310460463":"FC Ivermarcha","564150812":"FC Jorinviewa","2215568003":"FC Kalencresta","3730651050":"FC Liorvale MNEa","3509237813":"FC Marinfielda","1995322949":"FC Navorbournea","989784872":"FC Orvenhilla","246117281":"Kalencrest Town","2594487271":"Liorport Town","398446963":"Marinstone Town","2391310654":"Navorglen Town","1107359937":"Orvenstead Town","2286374613":"Pelorvale Town","3389966744":"Quarindale Town","601082580":"Rivengate Town","1998165801":"Solencliff Town","2004959814":"Tavorland Town","2868575764":"Uldenreach Town","3359992257":"Varenford Town","4293736468":"FC Pelormonta","823641044":"FC Quarinwooda","76875513":"FC Rivenwatera","2646223327":"FC Solenrocka","1084599344":"FC Tavorburna","121937006":"FC Uldenmerea","477297362":"FC Varenbrooka","69496196":"FC Wexmoora","726761637":"FC Yarengrovea","1548177644":"FC Zorinfella","1254839593":"FC Uldenholma","73190388":"FC Varenshorea","2468020246":"FC Wexparka","3718160197":"FC Yarenmarka","3698990956":"FC Zorinlanea","120279830":"FC Alvenford NIRa","4190311594":"FC Belorridgea","3417556798":"FC Corinbridgea","3120807042":"FC Dorinmarcha","3542737474":"FC Evarviewa","3647099793":"FC Falorcresta","1982485051":"FC Gavorvalea","2489538231":"FC Alvenbourne GIBa","1088867034":"FC Belorhilla","3265437279":"FC Corincourta","3777647976":"FC Dorinpointa","24070188":"FC Evarholma","4137854194":"FC Falorcrest GIBa","951428319":"FC Gavorporta","556690447":"FC Helorstonea","1684669386":"FC Ilvenglena","3938342030":"FC Javorsteada","3793616566":"FC Falorcliffa","143704518":"FC Gavorlanda","1855737395":"FC Helorreacha","16381113":"FC Ilvenforda","3870794966":"FC Javorwicka","2370067849":"FC Kavormonta","2011243928":"FC Lavenwooda","4268209852":"FC Morinwatera","1160869557":"FC Nelvenrocka","2015412054":"FC Orenburna","2562588083":"SS Kavorgrove","46254231":"SS Lavenfell","3763595589":"SS Morinbay","37139274":"SS Nelvenridge","981503038":"SS Orenhaven","2024198218":"FC Pavenholma","910648468":"FC Ralonshorea","2315989668":"FC Savorparka","574603992":"FC Tivenmarka","3882579941":"FC Avenlanea","2654744444":"SS Brinford","3891081381":"FC Cavorridgea","2941589745":"FC Dalenbridgea","3751977400":"FC Eldmarcha","4102082274":"FC Faronviewa","1425521829":"FC Galencresta","1194668356":"FC Solensteadeni","2090434706":"FC Uldendaleeni"};
function migrateBrand(S){if(S.fictional)return;const pairs=[];for(const t of [...(S.teams||[]),...(S.foreign||[])]){const n=LEGACY_BRANDS[hashHue(t.name)];if(n&&(t.id!==0||S.takeover)){pairs.push([t.name,n]);t.name=n;}}pairs.sort((a,b)=>b[0].length-a[0].length);const names=new Map(pairs);
  // doar cuvinte întregi („Pau” nu mai strică „Paul”) și niciodată în numele jucătorilor („Milan de Jong” rămâne așa)
  const esc=n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const rx=pairs.length?new RegExp('(?<![\\p{L}\\p{N}])('+pairs.map(([n])=>esc(n)).join('|')+')(?![\\p{L}\\p{N}])','gu'):null;
  const isPerson=o=>o&&typeof o==='object'&&!Array.isArray(o)&&('pos' in o||'goals' in o||'ovr' in o||'apps' in o);
  const visit=o=>{const person=isPerson(o);for(const k in o){if(typeof o[k]==='string'){if(rx&&!(person&&k==='name'))o[k]=o[k].replace(rx,x=>names.get(x)||x);o[k]=o[k].replaceAll('Liga Campionilor','Liga de Elită').replaceAll('Liga Europa','Cupa Federațiilor').replaceAll('Liga Conferinței','Cupa Orizont').replaceAll('Cupa României','Cupa Națională');}else if(o[k]&&typeof o[k]==='object')visit(o[k]);}};visit(S);S.fictional=true;}
// Reparația pentru salvările deja convertite cu versiunea veche a migrării: jucătorii cu nume de club primesc un prenume nou,
// iar cluburile din San Marino cu sufixul greșit „ SMRa” primesc numele corect.
const SMR_FIX = {"FC Brinford SMRa": "SS Brinford", "FC Kavorgrove SMRa": "SS Kavorgrove", "FC Lavenfell SMRa": "SS Lavenfell", "FC Morinbay SMRa": "SS Morinbay", "FC Nelvenridge SMRa": "SS Nelvenridge", "FC Orenhaven SMRa": "SS Orenhaven"};
function repairNames(S){
  if (S.namesFixed) return; S.namesFixed = true;
  const CLUB = /^(?:AS|FC|ACS|CS|US|SS|AC|Atletic|Sporting|Sportul)\s+\S+(?:\s+SMRa)?\s+/;
  const fixStr = x => { for (const o in SMR_FIX) x = x.split(o).join(SMR_FIX[o]); return x; };
  const isPerson = o => o && typeof o === 'object' && !Array.isArray(o) && ('pos' in o || 'goals' in o || 'ovr' in o || 'apps' in o);
  const visit = o => { const person = isPerson(o);
    for (const k in o){ const v = o[k];
      if (typeof v === 'string'){ let x = fixStr(v); if (person && k === 'name' && CLUB.test(x)) x = x.replace(CLUB, pick(FIRST) + ' '); o[k] = x; }
      else if (v && typeof v === 'object') visit(v); } };
  visit(S);
}

// World engine: persistent managers, transfer ledger, independent clubs.
const AI_STYLES = ['echilibrat','ofensiv','defensiv','contraatac','posesie'];
const AI_SHAPES = {echilibrat:'4-4-2',ofensiv:'4-3-3',defensiv:'5-3-2',contraatac:'4-5-1',posesie:'3-5-2'};
function managerFor(t){
  if(!t.manager){const n=hashHue(t.name),style=AI_STYLES[n%AI_STYLES.length];t.manager={name:randName(t.cc),style,formation:AI_SHAPES[style],since:state.season,skill:ri(1,5)};}
  return t.manager;
}
function aiInit(t){
  if(t.id===0)return;
  if(t.anchor===undefined){const nominal=t.id>=100?LEAGUES.find(l=>l[1]===t.cc):null;let a=t.str;if(nominal){const i=nominal[4].indexOf(t.name),j=nominal[5]?.[2].indexOf(t.name)??-1;if(i>=0)a=Math.round(nominal[2]-(nominal[2]-nominal[3])*Math.pow(i/Math.max(1,nominal[4].length-1),.8));else if(j>=0)a=Math.round(nominal[5][0]-(nominal[5][0]-nominal[5][1])*Math.pow(j/Math.max(1,nominal[5][2].length-1),.8));}t.anchor=a;}
  if(t.money===undefined)t.money=Math.round((t.id>=100?Math.max(1e6,1800000*Math.exp((t.anchor-63)/12)):t.div===1?4e6:600000)/1000)*1000;
  managerFor(t);
}
function aiModifiers(t){
  const m=managerFor(t),st=TACTICS[m.style]||TACTICS.echilibrat,f=FORMATIONS[m.formation]||FORMATIONS['4-4-2'];
  // AI uses a compact squad model: formations express preferences, not extra players.
  return {att:st.att+f.att*.8+(m.skill-3)*.40,def:st.def+f.def*.8+(m.skill-3)*.40};
}
function aiChangeManagers(){
  const S=state;
  if(masterFullActive21(S)){masterCoachSeason21(S);masterSpecialistSeason21(S);return;}
  for(const t of [...S.teams,...S.foreign]){if(!t.id)continue;aiInit(t);const old=t.manager;
    if(S.season-old.since>=2&&rng()<clamp(.06+Math.max(0,(t.lastRank??.5)-(t.expectedRank??.5))*.55,.06,.42)){delete t.manager;const m=managerFor(t);m.style=pick(AI_STYLES.filter(k=>k!==old.style));m.formation=AI_SHAPES[m.style];m.since=S.season;aiAlumnus27(t,m);if(t.sq)syncAISquad(t);if(t.id<100)inbox(`${t.name} a numit un nou antrenor: ${m.name}, stil ${TACTICS[m.style].label.toLowerCase()}.`,'press',{team:t.id});}
  }
}
function aiRosterLines009(team){
  const shape=FORMATIONS[team.manager?.formation]||FORMATIONS['4-4-2'];
  return Object.entries(shape.need).map(([pos,starters])=>({
    pos,starters,players:(team.sq||[]).filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr),
  }));
}
function aiSquadValue009(p){
  return p.ovr+(p.age<=23?clamp((p.pot??p.ovr)-p.ovr,0,12)*.35:0);
}
function aiRecruitment009(line){
  const {players,starters}=line;
  const fringe=players.slice(starters+1);
  const replace=fringe.reduce((weak,p)=>aiSquadValue009(p)<aiSquadValue009(weak)?p:weak,fringe[0])||players.at(-1);
  if(!replace)return null;
  return {replace,starter:players[starters-1]?.ovr??replace.ovr,cover:players[starters]?.ovr??replace.ovr};
}
function aiTransferScore009(p,target,feeShare){
  const firstTeam=p.ovr-target.starter,depth=p.ovr-target.cover;
  if(firstTeam>=2)return {reason:'starter',score:4+firstTeam*3-feeShare*4};
  if(depth>=2&&aiSquadValue009(p)>=aiSquadValue009(target.replace)+2){
    return {reason:'depth',score:depth*1.6-feeShare*4};
  }
  const future=aiSquadValue009(p)-aiSquadValue009(target.replace);
  if(p.age<=23&&p.ovr>=target.replace.ovr&&p.pot>=target.starter+2&&future>=2){
    return {reason:'prospect',score:future*.9-feeShare*4};
  }
  return null;
}
// LW13-M1: an expired elite contract may attract competing offers.
// This is an experimental free-agency path, not a change to paid transfer rules.
// LW16-M5: an elite contract must be sustainable without temporary European or parachute income.
function m5Recurring(t){return estimatedAIRevenue178({...t,euroGuarantee179:0,parachute178:null});}
function m5Guard(t,wage,replace,fee=0){const annual=aiPayroll178(t)+wage*52;return annual<=mf015Capacity(t,m5Recurring(t),fee);}
function m5Stats(){return state.m5Stats??={temporaryIncomeRejects:0,paidRechecks:0};}
function lw13StarOffer(b,t,p){
 if(b===t||!b.id||p.age>30)return null;
 const rep=b.rep??b.str,homeRep=t.rep??t.str;
 if(rep<homeRep-5||b.str<p.ovr-12)return null;
 const line=aiRosterLines009(b).find(x=>x.pos===p.pos),target=line&&aiRecruitment009(line);
 if(!target||target.replace.lw13Open||p.ovr<target.starter||!aiTransferScore009(p,target,0))return null;
 const rev=estimatedAIRevenue178(b),base=Math.max(50,p.wage,aiQuote179(t,p));
 // M2: an actual local quote, never an imposed percentage increase for every bidder.
 const wage=aiQuote179(b,p,rev);
 if(wage<base*.90||(wage<base*1.12&&rep-homeRep<4))return null;
 if(aiPayroll178(b)+wage*52>mf015Capacity(b,rev,0)||!aiCanSign178(b,p,null,0))return null;
 if(!m5Guard(b,wage,null,0)){m5Stats().temporaryIncomeRejects++;return null;}
 const score=Math.log(wage/base)+.035*(rep-homeRep);
 return {b,replace:target.replace,wage,score};
}
function lw13ResolveStars(){
 const S=state,clubs=[...S.teams,...S.foreign].filter(t=>t.id),stats=S.lw13StarStats??={opened:0,moved:0,retained:0,noOffer:0,fallback:0,wageBefore:0,wageAfter:0};
 const pending=clubs.flatMap(t=>t.sq.filter(p=>p.lw13Open).map(p=>({t,p})));
 for(const {t,p} of pending){
  if(!t.sq.includes(p))continue;stats.opened++;delete p.lw13Open;
  const rev=estimatedAIRevenue178(t),base=Math.max(50,p.wage,aiQuote179(t,p,rev)),homeMax=Math.max(0,Math.floor((Math.min(mf015Capacity(t,rev,0),mf015Capacity(t,m5Recurring(t),0))-aiPayroll178(t)+p.wage*52)/52/50)*50);
  const offers=clubs.map(b=>lw13StarOffer(b,t,p)).filter(Boolean).sort((a,b)=>b.score-a.score||b.wage-a.wage||a.b.id-b.b.id),best=offers[0];
  if(!best)stats.noOffer++;
  const retain=Math.min(homeMax,Math.max(base,best?Math.ceil(best.wage*.90/50)*50:base));
  const stability=Number.isFinite(p.lw13LastMove)&&S.season-p.lw13LastMove<=3?.12:0;
  const retainScore=retain>0?Math.log(retain/base)+.25+(p.pers==='loial'?.25:0)+stability-(p.s1WantsMove?.12:0):-Infinity;
  if(best&&best.score>retainScore+.05){
   const {b,replace,wage}=best;const from=t.id,before=p.wage;
   t.sq=t.sq.filter(x=>x!==p);b.sq.push(p);f4AfterSale(t,p);
   if(!masterFullActive21()){p.rel=p.ovr-b.base;p.wage=wage;p.cy=ri(2,4);}p.lw13LastMove=S.season;delete p.renew179;delete p.lw13Open;
   syncAISquad(t);syncAISquad(b);stats.moved++;stats.wageBefore+=before;stats.wageAfter+=wage;
   S.aiTransfers??=[];S.aiTransfersTotal??=0;S.aiTransfersTotal++;
   S.aiTransfers.unshift({season:S.season,week:S.week,window:'summer',from,to:b.id,player:p.name,pid:p.id,fee:0,reason:'contract-expiry'});S.aiTransfers=S.aiTransfers.slice(0,180);
   S.lw13StarMoves??=[];S.lw13StarMoves.push({season:S.season,id:p.id,name:p.name,ovr:p.ovr,from:t.name,to:b.name,fromId:t.id,toId:b.id,before,wage,oldRep:t.rep,newRep:b.rep});S.lw13StarMoves=S.lw13StarMoves.slice(-500);
  }else if(retain>=Math.max(50,aiQuote179(t,p,rev)*.68)){
   p.cy=ri(2,4);p.wage=retain;delete p.renew179;stats.retained++;
  }else{t.sq=t.sq.filter(x=>x!==p);f2Release(t,p,"elite-contract-expiry");f4AfterSale(t,p);m6Stats().expiryReleased++;stats.fallback++;}
 }
}
// LW14-M3 pilot: negotiated paid transfers in the final contracted season.
// LW15-M4: negotiate from the remaining service value and funded buyer valuation.
function m4SellerFloor(t,p){const line=aiRosterLines009(t).find(x=>x.pos===p.pos),cover=line?.players.filter(x=>x!==p)[Math.max(0,(line?.starters||1)-1)]||p;const rev=estimatedAIRevenue178(t),gap=Math.max(0,p.ovr-cover.ovr),service=rev*.18*(1-Math.exp(-gap/8)),saved=p.wage*52,marketWage=aiQuote179(t,p,rev)*52;
 return Math.max(10000,Math.ceil(Math.max(cover.value||0,service+marketWage-saved)/1000)*1000);}
function m4BuyerBid(b,p,replace,wage){const line=aiRosterLines009(b).find(x=>x.pos===p.pos),starter=line?.players[Math.max(0,(line?.starters||1)-1)]||replace,rev=estimatedAIRevenue178(b),gap=Math.max(0,p.ovr-starter.ovr),years=clamp(31-p.age,1,4),benefit=rev*.24*(1-Math.exp(-gap/7)),extraWage=wage*52;
 const valuation=Math.min(p.value,Math.max(0,(benefit-extraWage)*years),Math.max(0,b.money));let lo=0,hi=Math.floor(valuation/1000);while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(aiCanSign178(b,p,null,mid*1000)&&m5Guard(b,wage,null,mid*1000))lo=mid;else hi=mid-1;}return lo*1000;}
function lw14PaidStars(){
 const S=state,clubs=[...S.teams,...S.foreign].filter(t=>t.id),usedBuy=new Set(),usedSell=new Set();
 const stats=S.lw14PaidStats??={eligible:0,offers:0,moves:0,fees:0,commissions:0};
 const list=clubs.flatMap(t=>t.sq.filter(p=>p.ovr>=90&&p.age<=30&&p.cy===1&&!p.lw13Open&&(!Number.isFinite(p.lw13LastMove)||S.season-p.lw13LastMove>=2)).map(p=>({t,p})));
 for(const {t,p} of list){if(!t.sq.includes(p)||usedSell.has(t.id))continue;stats.eligible++;
  const rev=estimatedAIRevenue178(t),base=Math.max(50,p.wage,aiQuote179(t,p,rev));
  const homeMax=Math.max(0,Math.floor((Math.min(mf015Capacity(t,rev,0),mf015Capacity(t,m5Recurring(t),0))-aiPayroll178(t)+p.wage*52)/52/50)*50);
  const offers=[];
  for(const b of clubs){if(usedBuy.has(b.id))continue;const o=lw13StarOffer(b,t,p);if(!o||o.replace===p)continue;
   // The asking fee depends on the selling club's leverage, not an unconditional discount.
   const retain=Math.min(homeMax,Math.max(base,o.wage*.90));
   const stay=Math.log(Math.max(50,retain)/base)+.30+(p.pers==='loial'?.25:0);
   if(o.score<=stay+.10)continue;
   const floor=m4SellerFloor(t,p),maxBid=m4BuyerBid(b,p,o.replace,o.wage);if(maxBid<floor)continue;
   offers.push({...o,floor,maxBid});
  }
  stats.offers+=offers.length;for(const x of offers){const rival=Math.max(0,...offers.filter(y=>y!==x).map(y=>y.maxBid));x.fee=Math.min(x.maxBid,Math.max(x.floor,Math.round((x.floor+x.maxBid)/2000)*1000,rival));x.net=x.score-.10*x.fee/Math.max(1,x.b.money);}
  offers.sort((a,b)=>b.net-a.net||b.fee-a.fee||a.b.id-b.b.id);const o=offers[0];if(!o)continue;
  const {b,replace,fee,wage}=o,oldWage=p.wage;
  if(!t.sq.includes(p)||!b.sq.includes(replace)||!aiCanSign178(b,p,null,fee)||!m5Guard(b,wage,null,fee)){m5Stats().paidRechecks++;continue;}
  if(masterFullActive21()){if(!masterMovePaidAI21(b,t,fee,p,{rel:p.ovr-b.base,wage,cy:ri(2,4)}))continue;}else{if(!masterPairedFee21(b,t,fee,p))continue;settleSellOn176(p,fee,t);t.sq=t.sq.filter(x=>x!==p);b.sq.push(p);}f4AfterSale(t,p);
  p.rel=p.ovr-b.base;p.wage=wage;p.cy=ri(2,4);p.lw13LastMove=S.season;delete p.renew179;delete p.lw13Open;syncAISquad(t);syncAISquad(b);
  usedBuy.add(b.id);usedSell.add(t.id);stats.moves++;stats.fees+=fee;stats.commissions+=Math.round(fee*.04);
  const r={season:S.season,week:S.week,window:'summer',from:t.id,to:b.id,player:p.name,pid:p.id,fee,reason:'final-contract-year'};recordFee177(p,fee,b);S.aiTransfers??=[];S.aiTransfers.unshift(r);S.aiTransfers=S.aiTransfers.slice(0,180);S.aiTransfersTotal=(S.aiTransfersTotal||0)+1;
  (S.lw14PaidMoves??=[]).push({...r,ovr:p.ovr,oldWage,wage,replacedId:null,coverId:replace.id,fromName:t.name,toName:b.name,floor:o.floor,maxBid:o.maxBid,bids:offers.length,referenceValue:p.value});
 }
}
function aiWindow(kind){
  const S=state,key=`${S.season}:${kind}`;if(S.aiWindowKey===key)return;S.aiWindowKey=key;
  S.aiTransfers=S.aiTransfers||[];S.aiTransfersTotal=S.aiTransfersTotal||0;
  const domestic=S.teams.filter(t=>t.id!==0),foreign=S.foreign;
  const pool=[...domestic,...foreign];
  pool.forEach(t=>{aiInit(t);if(!t.sq)ensureSq(t);});
  if(kind==='summer')lw14PaidStars();
  const buyers=shuffle(pool).slice(0,kind==='summer'?Math.ceil(pool.length*.36):Math.ceil(pool.length*.17));
  const rosterLines=new Map();
  const lines=team=>{
    if(!rosterLines.has(team.id))rosterLines.set(team.id,aiRosterLines009(team));
    return rosterLines.get(team.id);
  };
  const sold=new Set();let made=0;
  for(const buyer of buyers){
    if(!buyer.sq?.length||buyer.money<80000)continue;
    const targets=Object.fromEntries(lines(buyer).map(line=>[line.pos,aiRecruitment009(line)])),rotationGoal=f4Plan(buyer).goal;
    const candidates=pool.filter(t=>t.id!==buyer.id&&t.str<=buyer.str+7&&
      (t.id<100||buyer.id<100||t.cc===buyer.cc||Math.abs(t.str-buyer.str)<=9));
    if(!candidates.length)continue;
    let best=null;
    for(const seller of shuffle(candidates).slice(0,14)){
      for(const {pos,players,starters} of lines(seller)){
        const target=targets[pos];
        if(!target)continue;
        for(const [rank,p] of players.entries()){
          if(p.ovr>buyer.str+8||p.age>30||sold.has(p.id))continue;
          const starter=rank<starters;
          if(starter&&(!players[starters]||p.ovr-players[starters].ovr>3))continue;
          const fee=Math.max(10000,Math.round(p.value*(starter?1.12:.85)/1000)*1000);
          if(fee>buyer.money*.62)continue;
          const fit=aiTransferScore009(p,target,fee/buyer.money);
          if(!fit||fit.score<=(best?.score??0)||!aiCanSign178(buyer,p,null,fee))continue;
          if(buyer.sq.filter(x=>x.pos===pos).length>=rotationGoal[pos]&&!(fit.reason==='starter'&&p.ovr>=target.starter+3))continue;
          best={seller,p,fee,replace:target.replace,...fit};
        }
      }
    }
    if(!best)continue;
    const {seller,p,fee,replace,reason}=best,masterMove=masterFullActive21();if(masterMove){if(!masterMovePaidAI21(buyer,seller,fee,p,{rel:p.ovr-buyer.base,cy:ri(2,4),wage:aiQuote179(buyer,p)}))continue;}else{if(!masterPairedFee21(buyer,seller,fee,p))continue;settleSellOn176(p,fee,seller);seller.sq=seller.sq.filter(x=>x!==p);}
    // A transfer does not cancel any other binding contract.
    f4AfterSale(seller,p);f4Stats().paidAdds++;
    if(!masterMove){p.rel=p.ovr-buyer.base;p.cy=ri(2,4);p.wage=aiQuote179(buyer,p);buyer.sq.push(p);}sold.add(p.id);
    syncAISquad(seller);syncAISquad(buyer);
    rosterLines.delete(seller.id);rosterLines.delete(buyer.id);
    const r={season:S.season,week:S.week,window:kind,from:seller.id,to:buyer.id,player:p.name,pid:p.id,fee,reason};
    recordFee177(p,fee,buyer);S.aiTransfers.unshift(r);S.aiTransfersTotal++;made++;
    if((seller.id<100||buyer.id<100)&&made<=2)inbox(`${buyer.name} l-a transferat pe ${p.name} de la ${seller.name} pentru ${money(fee)}.`,'press',{tab:'piata'});
  }
  S.aiTransfers=S.aiTransfers.slice(0,180);
}
function aiForeignIncome(){
  for(const t of state.foreign){aiInit(t);const div=t.div||1;const yearly=Math.max(300000,Math.round(1500000*Math.exp((t.anchor-63)/10)))*(div===2?.4:1);t.money=Math.min(yearly*5,Math.round(t.money*.82+yearly));}
}
function marketCeiling(div){
  if(div>1)return Math.min(85,DIVS[div].avg+9);
  // Access to world-class players depends on established results, not just the current XI.
  const h=(state.history||[]).slice(0,5),titles=h.filter(x=>x.div===1&&x.pos<=3).length,deep=h.filter(x=>x.eu&&['qf','sf','f','w'].includes(x.eu.stage)).length;
  return attractivenessCeiling();
}
function canCommit(fee,wage){
  const c=state.club,remaining=Math.max(4,seasonLen()-state.week),income=operatingIncome177();
  const deficit=Math.max(0,payrollRound()+upkeep(c)+(wage*52+bonusExposure26())/seasonLen()-income),reserve=Math.max(myDiv()===1?250000:30000,payrollRound()*3,deficit*Math.max(4,remaining)*difficultyRules().reserve);
  if(masterFullActive21()&&fee>0){const f=projectedFinance();return Number.isFinite(fee)&&Number.isFinite(wage)&&masterReserveAllows21(c.budget,fee,Math.max(reserve,masterSixMonthReserve21(f.annual,f.ops,wage)));}
  return Number.isFinite(fee)&&fee>=0&&c.budget-fee>=reserve;
}
function sellable(p){return !!p&&!p.loanIn&&(!p.freeSigned||p.signedSeason<state.season)&&(p.signedStep===undefined||state.stepN-p.signedStep>=4);}
function transferNews(){
  const recent=(state.aiTransfers||[]).slice(0,8);
  const reasons=new Map([['starter','Titular'],['depth','Întărirea băncii'],['prospect','Jucător de perspectivă']]);
  return `<details class="panel news"><summary data-mf-text>Transferuri între cluburi <span class="divtag">${state.aiTransfersTotal||0}</span></summary>${
    recent.length?recent.map(x=>{
      const from=clubName174(x.from),to=clubName174(x.to),reason=reasons.get(x.reason);
      return `<details class="hrow transfer174"><summary><b>${esc(x.player)}</b><span>${clubBadge174(from)} → ${clubBadge174(to)}</span><span class="pmeta">${money(x.fee)} · S${x.season}</span></summary><div class="pmeta">${esc(from||'Club neprecizat')} → ${esc(to||'Club neprecizat')}${reason?`<br>Motivul transferului · ${reason}`:''}</div></details>`;
    }).join(''):'<p class="note" data-mf-static>Primele transferuri apar în fereastra de vară.</p>'
  }</details>`;
}

// Match centre: visual representation of generated chances, not a physics engine.
function subState(){if(state?.live?.mode23){const l=state.live;return {used:l.used23,out:new Set(l.out23),last:new Set(l.roster23)};}const parts=state?.live?.parts||[];if(!parts.length)return {used:0,out:new Set(),last:new Set()};const out=new Set();let last=new Set(parts[0].ids),used=0;for(const part of parts.slice(1)){const next=new Set(part.ids);for(const id of last)if(!next.has(id))out.add(id);for(const id of next)if(!last.has(id))used++;last=next;}return {used,out,last};}
function limitedXI(seg){const desired=bestXI(state.squad);if(seg===1||!state?.live?.parts?.length)return desired;const {used,out,last}=subState(),wants=Object.values(desired).flat().map(x=>x.p).filter(p=>!out.has(p.id));const incoming=wants.filter(p=>!last.has(p.id)).slice(0,Math.max(0,5-used));const kept=wants.filter(p=>last.has(p.id));const extras=state.squad.filter(p=>last.has(p.id)&&!kept.includes(p));const selected=[...kept,...incoming,...extras].slice(0,11);const xi={P:[],F:[],M:[],A:[]};fillXI(selected,need(),xi,new Set());return xi;}
function xgShare(a,b){return Math.round(100*a/Math.max(.01,a+b));}
function segmentStats(me,op,m,frac,gM,gO,xgM,xgO){
  const poss=clamp(Math.round(50+(avgEff(me.xi.M)-T(m.opp).str)*1.1+(TACTICS[state.club.tactic].poss||0)+rf(-4,4)),25,75);
  const shM=Math.max(gM,poisson(xgM*8)),shO=Math.max(gO,poisson(xgO*8));
  return {poss:[poss*frac,(100-poss)*frac],xg:[xgM,xgO],shots:[shM,shO],on:[Math.min(shM,gM+poisson(xgM*1.6)),Math.min(shO,gO+poisson(xgO*1.6))],corners:[poisson(4*frac*poss/50),poisson(4*frac*(100-poss)/50)]};
}
function sumSegments(parts){const out={poss:[0,0],xg:[0,0],shots:[0,0],on:[0,0],corners:[0,0]};for(const p of parts)for(const k of Object.keys(out))for(let i=0;i<2;i++)out[k][i]+=p.stats[k][i];const frames=framesOf(parts);out.poss=frames.length&&frames.length===parts.reduce((n,p)=>n+(p.minutes||0),0)?territory(frames).pos:[Math.round(out.poss[0]),100-Math.round(out.poss[0])];out.xg=out.xg.map(x=>Math.round(x*10)/10);return out;}
function liveXi(parts){const seen=new Set(),out={P:[],F:[],M:[],A:[]};for(const part of parts)for(const id of part.ids){const p=state.squad.find(x=>x.id===id);if(p&&!seen.has(id)){seen.add(id);out[p.pos].push({p,eff:effOvr(p)});}}return out;}
function pitchVisual(share,minute,latest,h){const home=h===0?share:100-share;const ball=clamp(50+(home-50)*.9,18,82);return `<div class="pitchview" role="img" aria-label="Dominare ${home}% la ${100-home}%; minutul ${minute}"><svg viewBox="0 0 320 126" aria-hidden="true"><defs><pattern id="stripe" width="64" height="126" patternUnits="userSpaceOnUse"><rect width="32" height="126" fill="#ffffff" opacity=".055"/></pattern></defs><rect width="320" height="126" rx="8" fill="#256b42"/><rect width="320" height="126" fill="url(#stripe)"/><g fill="none" stroke="#d7eadb" stroke-width="1.3" opacity=".78"><rect x="8" y="8" width="304" height="110" rx="2"/><path d="M160 8V118 M8 30H52V96H8 M312 30H268V96H312 M8 48H23V78H8 M312 48H297V78H312"/><circle cx="160" cy="63" r="19"/></g><g class="pitch-ball" transform="translate(${ball*3.2} 63)"><circle r="15" fill="#ffc63a" opacity=".25"/><circle r="6" fill="#fff" stroke="#17251d" stroke-width="1.5"/></g><path class="pitch-arrow" d="M${ball*3.2} 63 l${home>=50?25:-25} 0" stroke="#ffc63a" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg><span class="minute">${minute}′</span></div><div class="momentum"><span>Presiune ${home}%</span><span>${100-home}%</span></div><div class="momentbar"><i style="width:${home}%"></i></div>${latest?`<div class="keymoment${/GOL!|Gol /.test(latest)?' goal':''}">${esc(latest)}</div>`:''}`;}
function matchTimeline(parts,h){if(!parts?.length)return '';let end=0;const periods=[];for(const p of parts){end+=p.minutes||0;const at=p.trace?.at(-1)?.min||end;const key=at<=45?45:at<=65?65:90;let row=periods.at(-1);if(!row||row.key!==key){row={key,end:at,xg:[0,0]};periods.push(row);}row.end=at;for(let i=0;i<2;i++)row.xg[i]+=p.stats.xg[i];}return `<div class="mini-periods">${periods.map(r=>{const x=r.xg[0]+r.xg[1]?xgShare(...r.xg):50;return `<span><b>${h===0?x:100-x}%</b><small>${r.end}′</small></span>`;}).join('')}</div>`;}
let replayTimer=null,replayEnd=null;
function setReplayPressure(board,home){home=clamp(Math.round(home),0,100);const bar=board.querySelector('.momentbar i'),labs=board.querySelectorAll('.momentum span'),ball=board.querySelector('.pitch-ball'),arrow=board.querySelector('.pitch-arrow'),x=clamp(50+(home-50)*.9,18,82)*3.2;if(bar)bar.style.width=home+'%';if(labs.length===2){labs[0].textContent='Presiune '+home+'%';labs[1].textContent=(100-home)+'%';}if(ball)ball.setAttribute('transform',`translate(${x} 63)`);if(arrow)arrow.setAttribute('d',`M${x} 63 l${home>=50?25:-25} 0`);}
function stopReplay(){if(replayTimer!==null){clearInterval(replayTimer);replayTimer=null;}if(replayEnd){const end=replayEnd;replayEnd=null;if(end.score?.isConnected)end.score.textContent=end.finalScore;if(end.minute?.isConnected)end.minute.textContent=end.finalMinute;if(end.box?.isConnected){end.box.textContent=end.finalText;end.box.classList.remove('goal');}if(end.board?.isConnected){setReplayPressure(end.board,end.finalPressure);end.board.classList.remove('replaying');}}const b=document.querySelector('#playbar [data-action="play"],#playbar [data-action="newseason"]');if(b)b.disabled=false;const p=document.querySelector('#replaySkip');if(p)p.hidden=true;}
function startReplay(lines,start){const box=document.querySelector('#keyLive');if(!lines?.length||!box||reduced29())return;stopReplay();let i=0;const board=box.closest('.board'),score=board.querySelector('.score'),minute=board.querySelector('.minute'),skip=board.querySelector('#replaySkip'),b=document.querySelector('#playbar [data-action="play"],#playbar [data-action="newseason"]');const finalPressure=parseInt(board.querySelector('.momentbar i')?.style.width)||50;replayEnd={board,box,score,minute,finalPressure,finalText:box.textContent,finalScore:score.textContent,finalMinute:minute?.textContent};setReplayPressure(board,50);board.classList.add('replaying');score.textContent=start.join('–');if(skip)skip.hidden=false;if(b)b.disabled=true;const show=()=>{if(!box.isConnected||i>=lines.length){stopReplay();return;}const l=lines[i++],min=l.match(/^(\d+)′/),match=l.match(/(\d+)–(\d+)(?:\.|$)/);if(min&&minute)minute.textContent=min[1]+'′';setReplayPressure(board,50+(finalPressure-50)*i/lines.length);if(match&&score)score.textContent=match[1]+'–'+match[2];box.textContent=l;box.classList.toggle('goal',/GOL!|Gol /.test(l));};show();replayTimer=setInterval(show,state?.club?.replaySpeed||480);}


// E12: active-country adapter, managerial career, full squads, finance and minute match engine.
const RO_WORLD=['România','ROU',74,63,DIV1_TEAMS.map(x=>x[0]),[61,50,DIV2_TEAMS.map(x=>x[0])]];
const WORLD=[RO_WORLD,...LEAGUES.slice()];
const PLAYABLE=WORLD.filter(l=>l[5]);
const RO_LISTS=[DIV1_TEAMS.map(x=>x.slice()),DIV2_TEAMS.map(x=>x.slice())];
const RO_ECON=JSON.parse(JSON.stringify(DIVS));
let activeCountry='România',chosenCountry='România',chosenDifficulty='realist',chosenManager='Manager';
const activeCode=()=>WORLD.find(l=>l[0]===activeCountry)?.[1]||'ROU';
function leagueRatings(l,d){if(d>2&&l[1]!=='ROU')return (globalExpansionInventory().find(x=>x.code===l[1]&&x.div===d)?.clubs||[]).map(c=>[c.name,c.rating]);if(l[1]==='ROU')return (RO_LISTS[d-1]||[]).map(x=>x.slice());const a=d===1?[l[2],l[3],l[4]]:l[5];if(!a)return [];return a[2].map((n,i)=>[n,Math.round(a[0]-(a[0]-a[1])*Math.pow(i/Math.max(1,a[2].length-1),.8))]);}
function configureCountry(country){
  const l=PLAYABLE.find(x=>x[0]===country)||RO_WORLD;activeCountry=l[0];
  LEAGUES.splice(0,LEAGUES.length,...WORLD.filter(x=>x[0]!==activeCountry));COUNTRIES.splice(0,COUNTRIES.length,...LEAGUES.map(x=>[x[0],x[1],'X',x[4]]));
  for(const d of [1,2]){const data=leagueRatings(l,d),dest=d===1?DIV1_TEAMS:DIV2_TEAMS;dest.splice(0,dest.length,...data);const econ=JSON.parse(JSON.stringify(RO_ECON[d]));if(l[1]!=='ROU'&&data.length){
    const avg=Math.round(data.reduce((s,x)=>s+x[1],0)/data.length),fac=Math.exp((avg-RO_ECON[d].avg)*.17)*(l[1]==='ENG'?1.5:1.08);econ.avg=avg;econ.tv=Math.round(econ.tv*fac/1000)*1000;econ.spBase=Math.round(econ.spBase*fac*.85/1000)*1000;econ.ref=d===1?Math.round(25*Math.pow(fac,.34)):Math.round(12*Math.pow(fac,.34));econ.top3=Math.round(econ.top3*fac);econ.top5=Math.round(econ.top5*fac);econ.prizes=data.map((_,i)=>Math.round(RO_ECON[d].prizes[Math.min(RO_ECON[d].prizes.length-1,Math.floor(i*RO_ECON[d].prizes.length/data.length))]*fac/1000)*1000);}
    if(l[1]==='ROU'&&d===2){econ.tv=35000;econ.spBase=9000;}Object.assign(DIVS[d],econ);
  }
  for(const d of [3,4,5,6]){const data=leagueRatings(l,d),base=RO_ECON[d];DIVS[d]=JSON.parse(JSON.stringify(base));if(l[1]!=='ROU'&&data.length){const avg=Math.round(data.reduce((sum,x)=>sum+x[1],0)/data.length);DIVS[d].avg=avg;DIVS[d].market=[[1,Math.max(30,avg-8),Math.max(40,avg+6)]];}}
  BIG_CLUBS.splice(0,BIG_CLUBS.length,...DIV1_TEAMS.slice(0,2).map(x=>x[0]));
  if(typeof fCountry!=='undefined'&&!COUNTRIES.some(x=>x[0]===fCountry))fCountry=COUNTRIES[0][0];
}
