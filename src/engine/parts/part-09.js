function masterUserAtomic21(action){
  if(!masterFullActive21()||masterUserTx21)return action();
  const root=state,oldUid=uidCounter,oldSave=save,oldRender=render;
  const snapshot=new Map(),pending=[root];
  while(pending.length){const obj=pending.pop();if(!obj||typeof obj!=='object'||snapshot.has(obj))continue;
    const keys=Object.keys(obj),values=keys.map(k=>obj[k]);
    snapshot.set(obj,{keys,values,length:Array.isArray(obj)?obj.length:null});
    for(const v of values)if(v&&typeof v==='object')pending.push(v);
  }
  let wantsSave=false,wantsRender=false,result;
  masterUserTx21=true;save=()=>{wantsSave=true;};render=()=>{wantsRender=true;};
  try{
    result=action();
    if(state!==root)throw Error('Master transaction replaced career');
    if(root.masterCash21!==undefined&&!masterCashValid21(root.masterCash21))throw Error('Master transaction invalid cash journal');
  }catch(error){
    state=root;uidCounter=oldUid;
    for(const [obj,entry] of snapshot){
      const keep=new Set(entry.keys);for(const k of Object.keys(obj))if(!keep.has(k))delete obj[k];
      if(entry.length!==null)obj.length=entry.length;
      for(let i=0;i<entry.keys.length;i++)obj[entry.keys[i]]=entry.values[i];
    }
    f2IndexState=null;f2Index=null;
    throw error;
  }finally{save=oldSave;render=oldRender;masterUserTx21=false;}
  if(wantsSave)oldSave();if(wantsRender)oldRender();return result;
}
function buy(id){
  if(masterFullActive21()&&(state.live||!state.market.some(p=>p.id===id)))return;
  return masterUserAtomic21(()=>masterBuyBody21(id));
}
function masterBuyBody21(id){
  const i = state.market.findIndex(p=>p.id===id); if (i<0) return;
  const p = state.market[i], c = state.club;
  const price = p.price ?? p.value;
  if (!isWindow() && p.kind !== 'liber') return;
  if (!canSign176(Math.round(price*1.04),p.wage) || state.live) return;
  // licitație: dacă alte cluburi îl vor, una dintre ele poate supralicita o dată
  if (p.rivals && !p.raised && rng() < 0.15*p.rivals){
    p.raised = true; p.price = Math.round(price * rf(1.1, 1.25) / 1000) * 1000;
    inbox(`Licitație pentru ${p.name}: alt club a oferit mai mult. Noul preț e ${money(p.price)}. Poți plăti sau renunța.`, 'offer');
    save(); render(); return;
  }
  if(!masterUserTransferPreflight21(p,price,p.sourceId===undefined?null:T(p.sourceId),'buy'))return;
  if(!claimListing(p,price))return;globalThis.MFChallenges?.recruitment(state,p.kind);recordFee177(p,price);logFin(`Transfer: ${p.name}`,{transfer:-price,upkeep:-Math.round(price*.04)});
  delete p.terms26;delete p.lastNegotiation26;delete p.contract;p.signedStep=state.stepN;p.signedSeason=state.season;p.freeSigned=p.kind==='liber';
  p.cy = p.kind === 'liber' ? 2 : p.kind === 'imprumut' ? 1 : ri(2,4);
  if (state.tut) state.tut.buy = true;
  delete p.rivals; delete p.raised;
  if (p.kind === 'imprumut') p.loanIn = true;
  delete p.kind; delete p.price;
  state.squad.push(p);noteWages178('Achiziții',0,p.wage);state.market.splice(i,1);
  save(); render();
}
function sell(id){
  if(masterFullActive21()&&(state.live||state.squad.length<=13||!state.squad.some(p=>p.id===id)))return;
  return masterUserAtomic21(()=>masterSellBody21(id));
}
function masterClearSellerContractR11(p){delete p.terms26;delete p.lastNegotiation26;delete p.contract;delete p.negBlock;}
function masterSellBody21(id){
  if (state.squad.length <= 13) return;
  const i = state.squad.findIndex(p=>p.id===id); if (i<0) return;
  const p = state.squad[i];
  if(!sellable(p)||state.live)return;
  const oldWage=p.wage;const sold=marketSell(p);if(!sold)return;recordFee177(p,sold.fee,T(sold.to));logFin(`Transfer: ${p.name}`,{transfer:sold.fee});
  if (p.value*0.85 >= 2e6) unlock('sale2m');
  state.squad.splice(i,1);noteWages178('Vânzări',masterFullActive21()?oldWage:p.wage,0);
  state.club.lineup = state.club.lineup.filter(x => x !== id);
  state.offers = state.offers.filter(o => o.pid !== id);
  save(); render();
}

// ---------- Scouting ----------
function teamAttDef(id){
  if (id === 0){ const p = teamPower(state.squad, state.club.tactic); return {att:p.att, def:p.def}; }
  const t = T(id), b = t.bias || 0, mod=aiModifiers(t);
  return {att:(t.att ?? t.str) + b + mod.att, def:(t.def ?? t.str) - b + mod.def};
}
const styleOf = t => managerFor(t).style;
function teamResults(id){
  return state.results.filter(r => r.h===id || r.a===id).map(r => {
    const home = r.h===id, gf = home ? r.gh : r.ga, ga = home ? r.ga : r.gh;
    return {...r, home, opp: home ? r.a : r.h, gf, ga, res: gf>ga ? 'w' : gf===ga ? 'd' : 'l'};
  });
}
function euroResults(id){
  const out = [];
  for (const k of EU_KEYS) state.euro.comps[k].results.filter(r => r.h===id || r.a===id).forEach(r => {
    const home = r.h===id, gf = home ? r.gh : r.ga, ga = home ? r.ga : r.gh;
    const res = r.w !== undefined ? (r.w===id ? 'w' : 'l') : gf>ga ? 'w' : gf===ga ? 'd' : 'l';
    out.push({...r, comp:k, home, opp: home ? r.a : r.h, gf, ga, res});
  });
  return out;
}
function scoutTip(opp){
  const me = teamPower(state.squad, 'echilibrat'), o = teamAttDef(opp), tips = [];
  if (me.att - o.def >= 3) tips.push('Apărarea lor e sub atacul tău: tactica ofensivă sau 4-3-3 pot aduce goluri.');
  else if (o.def - me.att >= 3) tips.push('Apărarea lor e solidă: vei avea puține ocazii, nu te expune inutil.');
  if (o.att - me.def >= 3) tips.push('Atacul lor e periculos: 5-3-2 sau tactica defensivă te protejează.');
  else if (me.def - o.att >= 3) tips.push('Atacul lor e slab față de apărarea ta.');
  return tips.length ? tips.join(' ') : 'Echipe apropiate valoric: detaliile decid.';
}
const lastMeet = opp => {
  const m = [...teamResults(0), ...euroResults(0)].filter(r => r.opp===opp).at(-1);
  return m ? `Ultima întâlnire: ${m.res==='w' ? 'ai câștigat cu' : m.res==='d' ? 'egal,' : 'ai pierdut cu'} ${m.gf}–${m.ga}.` : '';
};
function teamCheck(){
  const c = state.club, p = teamPower(state.squad, c.tactic), xi = p.xi, out = [];
  const ai = state.teams.filter(t => t.id !== 0 && t.div === myDiv()).map(t => teamAttDef(t.id));
  const avgAtt = ai.reduce((s,x)=>s+x.att,0)/ai.length, avgDef = ai.reduce((s,x)=>s+x.def,0)/ai.length;
  if (xi.P.some(x => x.off)) out.push('Nu ai portar disponibil: un jucător de câmp apără la 50% din rating. Cumpără un portar din Piață.');
  const injured = state.squad.filter(q => q.inj);
  if (injured.length) out.push(`Accidentați: ${injured.map(q => `${q.name} (${q.inj} ${q.inj===1?'meci':'meciuri'})`).join(', ')}.`);
  const tired = Object.values(xi).flat().filter(x => (x.p.fit ?? 100) < 65);
  if (tired.length) out.push(`Titulari obosiți (sub 65% formă fizică): ${tired.map(x => x.p.name).join(', ')}. Joacă la rating mai mic și riscă accidentări; trece-i pe bancă dacă ai înlocuitori.`);
  const off = Object.values(xi).flat().filter(x => x.off && !xi.P.includes(x)).length;
  if (off) out.push(`${off} ${off===1 ? 'titular joacă' : 'titulari joacă'} pe alt post, la 80% din rating. Verifică formația sau titularii din Lot.`);
  if (c.manual && c.lineup.length < 11) out.push(`În modul manual ai ales doar ${c.lineup.length} titulari; restul se completează automat.`);
  if (p.att < avgAtt - 2) out.push(`Atacul tău (${Math.round(p.att)}) e sub media diviziei (${Math.round(avgAtt)}). Ai nevoie de atacanți și mijlocași mai buni.`);
  if (p.def < avgDef - 2) out.push(`Apărarea ta (${Math.round(p.def)}) e sub media diviziei (${Math.round(avgDef)}). Întărește fundașii sau portarul.`);
  const net = sponsorIncome(c) + Math.round(DIVS[myDiv()].tv*masterTVFactor21()) + expectedAttendance(c)*c.ticketPrice/2 - weeklyWages() - upkeep(c);
  if (net < -5000) out.push(`Pierzi în medie ${money(-net)} pe etapă de campionat. Salariile sunt prea mari pentru veniturile clubului.`);
  return {out, avgAtt, avgDef, p};
}
function checkHTML(){
  const {out, avgAtt, avgDef, p} = teamCheck();
  return out.length
    ? `<div class="check"><b data-mf-static>Atenție</b><ul>${out.map(x => `<li>${x}</li>`).join('')}</ul></div>`
    : `<div class="check ok">Echipa e în regulă: atac ${Math.round(p.att)} față de media diviziei ${Math.round(avgAtt)}, apărare ${Math.round(p.def)} față de ${Math.round(avgDef)}.</div>`;
}

// =========================================================
//   AFIȘARE
// =========================================================
const $ = s => document.querySelector(s);
const FC = {w:['V','var(--good)'], d:['E','#6B7A70'], l:['Î','var(--bad)']};
// R21: literele formei urmează limba interfeței (V/E/Î în română, W/D/L în engleză).
const formLetter21 = r => { const en = typeof MFI18n !== 'undefined' && MFI18n.getLanguage?.() === 'en'; return r === 'w' ? (en ? 'W' : 'V') : r === 'd' ? (en ? 'D' : 'E') : (en ? 'L' : 'Î'); };
function formChips(list){
  return list.length ? `<div class="form">${list.map(r => `<span style="background:${FC[r][1]}">${formLetter21(r)}</span>`).join('')}</div>` : '<span class="muted" data-mf-static>fără meciuri</span>';
}
function statRow(l, r, lab, f){
  const tot = (l + r) || 1;
  return `<div><div class="srow"><b>${f(l)}</b><span class="lab" data-mf-text>${lab}</span><b>${f(r)}</b></div><div class="split"><i style="width:${(l/tot*100).toFixed(0)}%"></i></div></div>`;
}
// Următorul meci al meu: european (dacă e în așteptare) sau de campionat.
function nextFixture(){
  const S = state;
  if (S.seasonOver) return null;
  if (S.euro.pending){
    const r = S.euro.round, p = userPair(r);
    return {type:'eu', comp:p.comp, round:r, h:p.h, a:p.a, opp: p.h===0 ? p.a : p.h, home: koInfo(r).stage === 'f' ? null : p.h===0};
  }
  if (S.cup.pending){
    const r = S.cup.round, t = cupUserTie();
    return {type:'cup', comp:'CUP', round:r, h:t.h, a:t.a, opp: t.h===0 ? t.a : t.h, home: S.cup.stages[r]==='f' ? null : t.h===0};
  }
  ensureDomesticSplit(myDiv(),S.week);const [h,a] = S.fixtures[myDiv()][S.week].find(m => m[0]===0 || m[1]===0);
  return {type:'dom', h, a, home:h===0, opp: h===0 ? a : h};
}
const fixtureLabel = m => m.type==='eu' ? `${EU[m.comp].name}, ${euRoundName(m.round)}`
  : m.type==='cup' ? `Cupa Națională, ${cupName(m.round)}` : `${DIVS[myDiv()].name}, etapa ${state.week+1}`;
const compTag = k => k==='CUP' ? 'Cupă' : EU[k].short;
const whereTxt = m => m.home===null ? 'pe teren neutru cu' : m.home ? 'acasă cu' : 'în deplasare la';

// ---------- Embleme și culori ----------
// Palete originale generate din nume.
const CLUB_COLORS = {};
const CLUB_PALETTES = [['#1D6A3A','#F2F2F2'],['#C8102E','#FFFFFF'],['#0A3D91','#F5C400'],['#111111','#E8E8E8'],['#5E2B97','#F2F2F2'],['#E06C00','#1C1C1C'],['#0F8FA8','#FFFFFF'],['#7A1730','#E7C77A']];
function hashHue(str){ let h = 0; for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; }
function clubColors(id){
  if (id === 0 && state.club.colors) return state.club.colors;
  const n = teamName(id); if (CLUB_COLORS[n]) return CLUB_COLORS[n];
  const h = hashHue(n), hue = h % 360;
  return [`hsl(${hue} 62% 38%)`, (h >> 9) % 3 === 0 ? '#FFFFFF' : `hsl(${(hue + 150) % 360} 55% 55%)`];
}
const SKIP = new Set(['FC','CS','CSM','AFC','SC','CSC','CSL','SCM','ACS','CD','UD','US','AC','SV','VfB','VfL','TSV','RC','KV','AS','SL','NK','HNK','FK','KF','OFK','HJK']);
function initials(n){
  if (/^[A-Z0-9]{2,4}$/.test(n)) return n;
  const w = n.replace(/[^\p{L}\d ]/gu, ' ').split(/\s+/).filter(x => x && !SKIP.has(x));
  if (!w.length) return n.slice(0, 2).toUpperCase();
  return (w.length === 1 ? w[0].slice(0, 3) : w[0][0] + w[1][0]).toUpperCase();
}
function crest(id,size){const [c1,c2]=clubColors(id),ini=initials(teamName(id)),h=hashHue(teamName(id)),shape=['M2 3Q16 -1 30 3V19Q30 29 16 36Q2 29 2 19Z','M16 1L30 7V19L16 36L2 19V7Z','M16 1A15 17 0 1 1 15.99 1Z','M3 3H29V20L16 35L3 20Z'][h%4],mark=['M16 5 19 11 26 12 21 17 22 24 16 21 10 24 11 17 6 12 13 11Z','M7 17 16 7 25 17 16 27Z','M8 9 16 14 24 9V16L16 22 8 16Z','M7 10H25V13H19V23H13V13H7Z'][(h>>>3)%4];return `<span class="crest shield ${size||''}" aria-hidden="true"><svg viewBox="0 0 32 38"><path d="${shape}" fill="${esc(c1)}" stroke="#e9efe8" stroke-width="1.3"/><path d="${shape}" fill="none" stroke="${esc(c2)}" stroke-width="3" opacity=".8"/><path d="${mark}" fill="#fff" opacity=".82"/><rect x="3" y="23" width="26" height="9" rx="3" fill="#132019" opacity=".94"/><text x="16" y="29.7" font-size="6.5" font-weight="800" text-anchor="middle" fill="#fff">${esc(ini)}</text></svg></span>`;}

// E17.4: actual current club and compact, accessible labels.
function clubBadge174(name,unknown='–'){
 const known=typeof name==='string'&&name.trim().length>0,label=known?initials(name):unknown,full=known?name:(unknown==='LIB'?'Liber de contract':'Club neprecizat');
 return `<span class="club174badge" title="${esc(full)}" aria-label="${esc(full)}" data-club174="${known?esc(name):''}">${esc(label)}</span>`;
}
function clubName174(id){return Number.isInteger(id)?T(id)?.name||null:null;}
function national174HTML(n){
 const counts=new Map();for(const p of n.squad){const entry=counts.get(p.clubId)||{name:p.club,count:0};entry.count++;counts.set(p.clubId,entry);}
 return `<div class="national174"><h3>${esc(n.name)} <span class="divtag">${n.squad.length}</span></h3><div class="national174head national174grid" aria-hidden="true"><span data-mf-static>Jucător</span><span data-mf-static>Post</span><span>OVR</span><span data-mf-static>Club</span></div>${n.squad.map(p=>`<details class="national174row" id="nat174-${esc(p.id)}"><summary class="national174grid" aria-label="${esc(p.name)}, ${esc(POS[p.pos]||p.pos)}, rating ${p.ovr}, ${esc(p.club||'club neprecizat')}"><span class="nat174name">${esc(p.name)}</span><span class="pos p${p.pos}">${esc(p.pos)}</span><b class="nat174rating">${p.ovr}</b>${clubBadge174(p.club)}</summary><div class="national174detail"><div><b>${esc(p.club||'Club neprecizat')}</b>${p.loan?' · împrumutat':''}</div><div class="muted" data-mf-text>${esc(POS[p.pos]||p.pos)} · ${p.age} ani</div>${p.clubId===0&&state.squad.some(x=>x.id===p.id)?`<button class="btn ghost small" data-action="pcard" data-id="${esc(p.id)}" data-mf-static>Fișa jucătorului</button>`:p.clubId!==0&&clubName174(p.clubId)?`<button class="btn ghost small" data-action="analyze" data-id="${esc(p.clubId)}" data-mf-static>Vezi clubul</button>`:''}</div></details>`).join('')}<details class="e17details national174clubs"><summary>Cluburi reprezentate · ${counts.size}</summary>${[...counts.values()].sort((a,b)=>b.count-a.count||String(a.name).localeCompare(String(b.name),'ro')).map(x=>`<div class="row"><span>${clubBadge174(x.name)} ${esc(x.name||'Club neprecizat')}</span><b>${x.count}</b></div>`).join('')}</details></div>`;
}

// După fiecare afișare: ratinguri colorate pe niveluri, posturi colorate, explicații lungi strânse.
// RC8: presentation precision only; never round simulation state.
const numberFormatsRC8=new Map();
function displayNumberRC8(value,digits=1,locale=globalThis.MFI18n?.getLanguage?.()||'ro'){
 if(typeof value!=='number'||!Number.isFinite(value))return '–';
 const language=locale==='en'?'en-GB':'ro-RO',key=language+':'+digits;
 if(!numberFormatsRC8.has(key))numberFormatsRC8.set(key,new Intl.NumberFormat(language,{maximumFractionDigits:digits,useGrouping:false}));
 return numberFormatsRC8.get(key).format(value);
}
function displayLongDecimalsRC8(text,locale=globalThis.MFI18n?.getLanguage?.()||'ro'){
 return text.replace(/(?<![\w.,])(-?\d+)[.,](\d{4,})(?![\w.,])/g,(m,a,b)=>displayNumberRC8(Number(a+'.'+b),2,locale));
}
function formatVisibleNumbersRC8(root){if(!root||typeof document.createTreeWalker!=='function')return;const walker=document.createTreeWalker(root,4);let n;while((n=walker.nextNode())){if(n.parentElement?.closest('script,style,textarea,input,pre,code,select,[contenteditable], [data-no-number-format]'))continue;const text=n.nodeValue,next=displayLongDecimalsRC8(text);if(next!==text)n.nodeValue=next;}}
function enhance(){
  document.querySelectorAll('.ovr').forEach(el => {
    const v = parseInt(el.textContent, 10); if (isNaN(v)) return;
    el.classList.add(v >= 80 ? 't-gold' : v >= 70 ? 't-silver' : v >= 60 ? 't-bronze' : 't-plain');
  });
  document.querySelectorAll('.pos').forEach(el => { const k = el.textContent.trim(); if ('PFMA'.includes(k) && k) el.classList.add('p' + k); });
  document.querySelectorAll(tab==='club'?'#view .note,#view .pmeta':'#view .note').forEach(el => {
    if (el.textContent.length < 170 || el.closest('.board') || el.dataset.done) return;
    el.dataset.done = '1'; el.classList.add('clamp');
    const b = document.createElement('button'); b.className = 'more'; b.dataset.action = 'more'; b.textContent = 'Mai mult';
    el.after(b);
  });
}
function render(){
  currencyRender5=true;
  try {
  const key=screen172(),same=rendered172&&rendered172.ref===state&&rendered172.key===key,snap=same?capture172():null;
  const gameHome=$('#gameMenuHome');
 if(gameHome)gameHome.hidden=!!state||!!setup171||tab==='joc';
 if(!state){
  if(tab==='joc'){
   $('#top').hidden=true;
   $('#dock').hidden=true;
   $('#view').innerHTML=viewGame173();
  }else renderStart();
 }else{
  $('#top').hidden = false; $('#dock').hidden = false;
  const gameTrigger=$('#top .gameMenuTrigger');
  if(gameTrigger){
   if(tab==='joc')gameTrigger.setAttribute('aria-current','page');
   else gameTrigger.removeAttribute('aria-current');
  }
  $('#clubName').innerHTML = `${crest(0, 'md')}<span>${esc(teamName(0))}</span>`;
  const wk = state.week >= seasonLen() ? 'campionat încheiat' : `etapa ${state.week+1} din ${seasonLen()}`;
  $('#subline').textContent = `${activeCountry} · ${DIVS[myDiv()].name}, sezonul ${state.season}` + (state.seasonOver ? ', încheiat' : `, ${wk}`);
  const b = $('#budget'); b.textContent = money(state.club.budget); b.title=globalThis.MFI18n?.getLanguage()==='en'?'€'+Math.round(state.club.budget).toLocaleString('en-GB'):Math.round(state.club.budget).toLocaleString('ro-RO')+' €'; b.setAttribute('aria-label','Deschide Finanțele. Buget '+b.title); b.classList.toggle('neg', state.club.budget < 0);
  document.querySelectorAll('.tabs [data-tab]').forEach(x => x.dataset.tab===tab ? x.setAttribute('aria-current','page') : x.removeAttribute('aria-current'));
  renderPlaybar();
  const views = {meci:viewMatch, lot:viewSquad, piata:viewMarket, liga:viewLeague, club:viewClub, joc:viewGame173, ghid:viewGuide, adv:viewAdv, mesaje:viewInbox, jucator:viewPlayer};
  const un = unreadCount()+delegationPending241().length; $('#msgLbl').textContent = 'Mesaje'; try{ const tm = $('#tabMsg'); if (tm){ const d = tm.querySelector('.dot'); if (d) d.remove(); if (un) tm.insertAdjacentHTML('beforeend', `<span class="dot">${un > 9 ? '9+' : un}</span>`); } }catch(_){}
  for (const link of document.querySelectorAll('.st-head-link')) {
    if (link.dataset.target === tab) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
    const badge = link.querySelector('[data-st-unread]');
    if (badge) {
      badge.hidden = !un;
      badge.textContent = un > 9 ? '9+' : String(un);
      link.setAttribute('aria-label', un ? 'Mesaje, ' + un + ' necitite sau de aprobat' : 'Mesaje');
    }
  }
  try{
    $('#view').innerHTML = (saveError?`<div class="warn">${esc(saveFailureLabel176())}. Pentru slotul afectat, exportă o copie din Joc → Salvări și sloturi înainte de a închide jocul.</div>`:'')+(state.club.budget < 0 ? `<div class="warn">Bugetul este negativ. Pentru a debloca achizițiile, consultă ${label173('club','redresare','redresarea financiară','linkbtn')}.</div>` : '') + views[tab]();
  }catch(err){
    reportError176(err);
    $('#view').innerHTML = `<section class="panel"><h2 data-mf-static>Pagina nu s-a putut afișa</h2><p class="note">${esc(err.message)}</p>
      <button class="btn" data-tab="meci" data-mf-static>Înapoi la meci</button> <button class="btn ghost" type="button" data-report-open data-mf-static>Raportează problema</button></section>`;
  }
  if (tab==='club') bindPrice();
  freshBoard = false;
  try{ enhance(); formatVisibleNumbersRC8($('#view')); }catch(e){reportError176(e);}
  }
  saveIndicator176();updateViewport172();rendered172={ref:state,key:screen172()};if(snap&&rendered172.key===key)restore172(snap);else {window.scrollTo(0,0);selectedStrips172();}
  } finally {currencyRender5=false;}
}
// Butonul de joc: în stânga ce urmează, în dreapta adversarul (cu emblemă) și unde se joacă.
function pbBtn(action, title, sub, right, cls){
  return `<button class="btn pb${cls ? ' ' + cls : ''}" data-action="${esc(action)}"><span class="pbt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${right ? `<span class="pbo">${right}</span>` : ''}</button>`;
}
function renderPlaybar(){
  const pb = $('#playbar'), S = state;
  if(S.fired){pb.innerHTML=pbBtn('jobmarket','Conducerea te-a demis','Caută un nou club','','danger');return;}
  if (S.seasonOver){
    pb.innerHTML = pbBtn('newseason', `Începe sezonul ${S.season+1}`, '', `<small data-mf-static>divizia</small><span>${S.lastSeason.move==='up' ? DIVS[myDiv()-1].name : S.lastSeason.move==='down' ? DIVS[myDiv()+1].name : DIVS[myDiv()].name}</span>`);
    return;
  }
  const m = nextFixture();
  const where = m.home === null ? 'teren neutru' : m.home ? 'acasă' : 'în deplasare';
  const opp = `<small>${where}</small><span>${crest(m.opp)}${esc(teamName(m.opp))}</span>`;
  if (S.live?.mode23){pb.innerHTML=pbBtn('play',liveAuto23?'Pauză':`Continuă 5′`,`${liveLabel23(S.live)} · ${S.live.score.join('–')}`,opp);return;}
  if (S.live){
    pb.innerHTML = (S.live.seg || 1) === 1
      ? pbBtn('play', 'Până în minutul 65', `pauză, ${S.live.score[0]}–${S.live.score[1]}`, opp)
      : pbBtn('play', 'Finalul meciului', `minutul 65, ${S.live.score[0]}–${S.live.score[1]}`, opp);
    return;
  }
  const head = m.type==='eu' ? EU[m.comp].name : m.type==='cup' ? 'Cupa Națională' : `Etapa ${S.week+1}${m.opp === S.rival ? ', derby' : ''}`;
  const sub = (m.type==='dom' ? '' : `${m.type==='eu' ? euRoundName(m.round) : cupName(m.round)}, `) + 'mod interactiv';
  pb.innerHTML = pbBtn('play', 'Intră în meci',head+' · '+sub,opp);
}
function renderStart(){
  configureCountry(chosenCountry);
  $('#top').hidden = true; $('#dock').hidden = true;
  $('#view').innerHTML = `
    <section class="start">
      <div class="hero-mark">MF</div><div class="eyebrow" data-mf-static>MANAGER DE FOTBAL · EDIȚIA 17</div><h2 data-mf-static>Construiește-ți legenda</h2>
      <p class="muted" data-mf-static>Alege țara, nivelul de dificultate și clubul. Loturi complete, meciuri pe minute și carieră de manager în mai multe țări. Toate identitățile sunt fictive; jocul nu este afiliat cluburilor sau federațiilor reale.</p>
      ${careerSetupHTML()}${hasOldSave() ? '<p class="note" data-mf-static>Versiunea nouă are o structură diferită, așa că o carieră din prima versiune nu poate continua. Începe una nouă.</p>' : ''}
      ${[1,2,3].map(n => { const i = slotInfo(n),firstFree=[1,2,3].find(k=>!slotInfo(k));
        return `<details class="panel slotcard" ${i||n===firstFree?'open':''}><summary><b>Cariera ${n}</b> <span class="muted">${i?esc(i.name):'Liber'}</span></summary><div class="row"><h3 style="margin:0">${i?'Continuă':'Începe'}</h3>${i ? `<span class="divtag">${esc(i.country)} · Liga ${i.div}</span>` : '<span class="muted" data-mf-static>liber</span>'}</div>
          ${i ? `<p><b>${esc(i.name)}</b>, sezonul ${i.season}, buget ${money(i.budget)}</p>
            <div class="row" style="justify-content:flex-start;gap:.5rem;flex-wrap:wrap">
              <button class="btn" data-action="slotplay" data-slot="${esc(n)}" data-mf-static>Continuă</button>
              ${pending === 'del:'+n ? `<button class="btn danger small" data-action="slotdel" data-slot="${esc(n)}" data-mf-static>Sigur ștergi?</button>` : `<button class="btn ghost small" data-action="slotdel" data-slot="${esc(n)}" data-mf-static>Șterge</button>`}
            </div>`
          : `<p class="note"><b data-mf-static>Fondează un club nou</b>: Alege divizia disponibilă; modul De la zero începe în ultima divizie.</p>
            <input id="nm${n}" type="text" maxlength="28" value="FC Ambiția" data-mf-translate-aria-label aria-label="Numele clubului">
            <p></p><button class="btn" data-action="slotnew" data-slot="${esc(n)}" data-mf-static>Fondează clubul</button>
            <p class="note" style="margin-top:1rem"><b data-mf-static>Sau preia un club existent</b>: îi moștenești divizia, lotul, bugetul, stadionul și așteptările conducerii.</p>
            <select id="rc${n}" data-mf-translate-aria-label aria-label="Club fictiv" style="width:100%;padding:.6rem;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:inherit">
              <optgroup label="Liga 1">${DIV1_TEAMS.map(([nm,st]) => `<option value="${esc(nm)}">${esc(nm)} (${st})</option>`).join('')}</optgroup>
              <optgroup label="Liga 2">${DIV2_TEAMS.map(([nm,st]) => `<option value="${esc(nm)}">${esc(nm)} (${st})</option>`).join('')}</optgroup>${activeCode()==='ROU'?[3,4].map(d=>`<optgroup label="Liga ${d}">${RO_LISTS[d-1].map(([nm,st])=>`<option value="${esc(nm)}">${esc(nm)} (${st})</option>`).join('')}</optgroup>`).join(''):''}
            </select>
            <p></p><button class="btn ghost" data-action="slottake" data-slot="${esc(n)}" data-mf-static>Preia clubul</button>`}
        </details>`; }).join('')}
      <details><summary class="muted" data-mf-static>Ai un cod de rezervă? Importă cariera</summary>
        <textarea id="imcode" rows="4" style="width:100%;font:12px monospace;margin-top:.5rem"></textarea>
        ${[1,2,3].map(n => `<button class="btn small" data-action="import" data-slot="${esc(n)}">Importă în slotul ${n}</button>`).join(' ')}
        <p class="note" data-mf-static>Importul înlocuiește cariera din slotul ales.</p><span id="immsg" class="note"></span>
      </details>
    </section>`;
}

function boardHTML(m){
  const v = {w:['Victorie','v-w'], d:['Egal','v-d'], l:['Înfrângere','v-l']}[m.res];
  const evs = m.events.map(e => e.us
      ? `<li class="us">${e.min}′ ${esc(e.name)}${e.ast ? ` <span style="opacity:.65">(${esc(e.ast)})</span>` : ''}</li>`
      : `<li class="opp">${e.min}′ ${e.name ? esc(e.name) : 'gol advers'}</li>`).join('');
  const s = m.stats, o = v => m.h===0 ? v : [v[1], v[0]];
  const statsHtml = s ? `<div class="sstats">
      ${statRow(...o(s.poss), 'Posesie', x=>x+'%')}
      ${statRow(...o(s.xg), 'xG', D1)}
      ${statRow(...o(s.shots), 'Șuturi', x=>x)}
      ${statRow(...o(s.on), 'Pe poartă', x=>x)}
      ${statRow(...o(s.corners), 'Cornere', x=>x)}${m.cards?.length?statRow(...o([m.cards.filter(c=>c.us&&c.type==='yellow').length,m.cards.filter(c=>!c.us&&c.type==='yellow').length]),'Galbene',x=>x)+statRow(...o([m.cards.filter(c=>c.us&&c.type==='red').length,m.cards.filter(c=>!c.us&&c.type==='red').length]),'Roșii',x=>x):''}
    </div>${m.motm ? `<div class="motm">Omul meciului: <b>${esc(m.motm.name)}</b>, nota ${D1(m.motm.r)}</div>` : ''}` : '';
  const extra = m.home
      ? `${m.attendance.toLocaleString('ro-RO')} spectatori, sold ${money(m.net)}`
      : `${m.home===null ? 'Teren neutru' : 'Meci în deplasare'}, sold ${money(m.net)}`;
  const pen = m.pen !== null && m.pen !== undefined ? `<div class="meta"><b>${esc(teamName(m.pen))}</b> câștigă la penalty-uri</div>` : '';
  const comm = m.comm ? `<details class="comm"><summary data-mf-static>Desfășurarea meciului</summary><ol>${m.comm.map(l => `<li>${esc(l)}</li>`).join('')}</ol></details>` : '';
  return `<div class="board${freshBoard?' fresh':''}">
    ${m.label ? `<div class="meta" style="margin:0 0 .5rem">${m.comp ? '<span class="eutag">' + compTag(m.comp) + '</span> ' : ''}${esc(m.label)}</div>` : ''}
    <div class="teams">
      <div class="tn">${crest(m.h)}<span>${esc(teamName(m.h))}</span></div>
      <div class="score">${m.gh}–${m.ga}</div>
      <div class="tn">${crest(m.a)}<span>${esc(teamName(m.a))}</span></div>
    </div>
    <span class="verdict ${v[1]}" data-mf-text>${v[0]}</span>
    ${pen}
    ${evs ? `<ul class="${m.h === 0 ? '' : 'away'}">${evs}</ul>` : ''}
    ${s?pitchVisual(xgShare(...s.xg),90,null,m.h,m.parts):''}
    ${matchTimeline(m.parts,m.h)}
    <div id="keyLive" class="keymoment" aria-live="polite">${esc(m.comm?.at(-1)||'Fluier final')}</div><div class="row" style="margin-top:.7rem"><span class="meta" data-mf-static>Raport final</span><button id="replaySkip" class="btn ghost small replay-skip" data-action="skipreplay" hidden data-mf-static>Sari</button></div>
    ${statsHtml}
    ${comm}
    ${m.injured && m.injured.length ? `<div class="meta">Accidentați: ${m.injured.map(esc).join(', ')}</div>` : ''}
    ${m.grew && m.grew.length ? `<div class="meta">Progres: ${m.grew.map(n => esc(n) + ' +1').join(', ')}</div>` : ''}
    <div class="meta">${extra}</div>
  </div>`;
}
function halftimeHTML(m){
  const L = state.live;
  return `<div class="board">
    <div class="meta" style="margin:0 0 .5rem">${m.comp ? '<span class="eutag">' + compTag(m.comp) + '</span> ' : ''}${esc(fixtureLabel(m))}</div>
    <div class="teams">
      <div class="tn">${crest(m.h)}<span>${esc(teamName(m.h))}</span></div>
      <div class="score">${L.score[0]}–${L.score[1]}</div>
      <div class="tn">${crest(m.a)}<span>${esc(teamName(m.a))}</span></div>
    </div>
    <span class="verdict v-d" data-mf-text>${liveLabel23(L)}</span>
    ${pitchVisual(L.parts?.length?xgShare(...L.parts.at(-1).stats.xg):50,liveMinute23(L),null,m.h,L.parts)}
    <div id="keyLive" class="keymoment" aria-live="polite">${esc(L.comm.at(-1))}</div>
    <div class="row" style="margin:.55rem 0"><button id="replaySkip" class="btn ghost small replay-skip" data-action="skipreplay" hidden data-mf-static>Sari</button></div>
    ${matchTimeline(L.parts,m.h)}${L.parts.length?liveDisciplineHTML(L):''}<p class="meta" data-mf-text>Schimbări rămase: ${Math.max(0,5-subState().used)}/5 · fără reintrări</p>
    <details class="comm"><summary data-mf-static>Toate fazele</summary><ol>${L.comm.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></details>
  </div>`;
}

