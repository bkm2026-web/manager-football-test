function advance(){
  const E = state.euro, C = state.cup;
  E.pending = false; C.pending = false;
  for (;;){
    const ev = nextEvent();
    if(!ev||ev.after>state.week){
      if(state.competitionRulesVersion!==1||state.week>=seasonLen())return;
      ensureDomesticSplit(myDiv(),state.week);
      if(state.fixtures[myDiv()][state.week].some(pair=>pair.includes(0)))return;
      playRound();
      continue;
    }
    if (ev.type === 'eu'){
      if (userPair(E.round)){ E.pending = true; return; }
      playEuroRound(E.round); E.round++;
    } else {
      if (cupUserTie()){ C.pending = true; return; }
      playCupRound();
    }
  }
}
function euroCatchUp(){
  const E = state.euro;
  while (E.round < euRounds() && euAfter(E.round) <= state.week){ playEuroRound(E.round); E.round++; }
}
const euroDone = () => state.euro.round >= euRounds();

// ---------- Etapa internă ----------
// Avertismentul conducerii: lotul e mult sub media diviziei (după promovare și din nou după etapa 5).
function squadGapCheck(force){
  const S = state, d = myDiv(), rivals = S.teams.filter(t => t.div === d && t.id !== 0 && t.str);
  if (!rivals.length) return;
  const avg = Math.round(rivals.reduce((s,t) => s + t.str, 0) / rivals.length), lvl = squadLevel(), gap = avg - lvl;
  if (gap < 5 || (!force && S.gapWarned === S.season)) return;
  S.gapWarned = S.season;
  const short = S.squad.length < 18 ? ` Ai doar ${S.squad.length} jucători în lot; ca să reziști unui sezon întreg ai nevoie de 20–22.` : '';
  inbox(`Conducerea e îngrijorată: primul tău 11 are media ${lvl}, iar media ${DIVS[d].name} e ${avg}, adică ${gap} puncte sub. Cu o asemenea diferență, echipa strânge de obicei sub 20 de puncte pe sezon. Ai ${money(S.club.budget)} în cont: caută pe piață jucători de cel puțin ${avg - 3}, împrumuturile sunt cele mai ieftine.${short}`, 'board', {tab:'piata'});
}
function playRound(){
  const S = state, c = S.club;
  if (S.seasonOver) return;
  if (S.week === 5 && myDiv() === 1) squadGapCheck(false);
  // A manual or delegated contract takes priority; the safety net never backpays missed rounds.
  ensureSponsor298();
  let mine = null;
  const others = [];
  // Diviziile au lungimi diferite (16 și 22 de echipe): cealaltă divizie joacă proporțional, ca să termine odată cu a ta.
  const ud = myDiv(), lenU = S.fixtures[ud].length;
  S.oround = S.oround || {};
  for (const div of domesticDivs()){
    const F = S.fixtures[div], rounds = [];
    if (div === ud) rounds.push(S.week);
    else { let r = S.oround[div] || 0; while (r < F.length && Math.ceil((r + 1) * lenU / F.length) <= S.week + 1){ rounds.push(r); r++; } S.oround[div] = r; }
    for (const rr of rounds) {ensureDomesticSplit(div,rr);for (const [h,a] of F[rr]){
      const ph = power(h), pa = power(a), isMine = h===0 || a===0;
      const lr = isMine ? S.liveResult : null;
      const [gh, ga] = lr ? [lr.gh, lr.ga] : s1BSimAt(s1BDomDay(rr,F.length),ph, pa, false);
      applyRow(S.table, h, a, gh, ga); updateForm([h,a], {[h]: gh>ga?'w':gh<ga?'l':'d', [a]: ga>gh?'w':ga<gh?'l':'d'});
      S.results.push({w:rr, div, h, a, gh, ga});
      if (isMine){ const before = new Map(S.squad.map(p => [p.id, p.st.goals]));
        mine = buildMine(h, a, ph, pa, gh, ga, false, lr);
        S.squad.forEach(p => { const d = p.st.goals - (before.get(p.id) || 0); if (d > 0) addScorer(div, 0, p, d); });
        creditGoals(div, h === 0 ? a : h, h === 0 ? ga : gh); }
      else { creditGoals(div, h, gh); creditGoals(div, a, ga); if (div === myDiv()) others.push({h,a,gh,ga}); }
    }}
  }
  if(!mine){
    if(S.expansionRulesVersion===1)logFin('Costuri · etapă liberă',{
      payroll27:true,wages:-payrollRound(),upkeep:-upkeep(c),
      interest:-Math.round((c.debt||0)*clubDebtRate178(c)/seasonLen()),
    });
    finishDomesticWeek006();
    return;
  }
  mine.label = `${DIVS[myDiv()].name}, etapa ${S.week+1}`;
  const oppId = mine.h === 0 ? mine.a : mine.h;
  if (mine.derby){ mine.label += ', derby'; S.rivalBoost = 0; }
  const res = mine.res;
  const ss = S.ss, st = mine.stats;
  ss.m++; ss.gf += mine.myGoals; ss.ga += mine.oppGoals; ss.xgf += st.xg[0]; ss.xga += st.xg[1];
  ss.shots += st.shots[0]; ss.on += st.on[0]; ss.poss += st.poss[0]; if (!mine.oppGoals) ss.cs++;
  S.form.push(res); S.form = S.form.slice(-5);

  const fin = {payroll27:true,sponsor:sponsorIncome(c) + (res==='w' ? (c.sponsor?.win||0) : 0), tv:Math.round(DIVS[myDiv()].tv*masterTVFactor21()), wages:-payrollRound(), upkeep:-upkeep(c), travel:mine.home?0:-travelCost(), interest:-Math.round((c.debt||0)*clubDebtRate178(c)/seasonLen())};
  if (mine.home){
    const att = Math.min(c.capacity, Math.round(c.fans * priceFactor(c.ticketPrice) * (mine.derby ? 1.3 : 1) * rf(0.9,1.05)));
    fin.tickets = gate(att, false); mine.attendance = att;c.attendance178??={sum:0,n:0};c.attendance178.sum+=att/Math.max(1,c.capacity);c.attendance178.n++;
  }
  fin.tickets = (fin.tickets || 0) + shopRev();
  mine.net = logFin(`${DIVS[myDiv()].name}: etapa ${S.week+1}`, fin);
  recordMatch(mine);
  if (mine.derby){ fanMul(res==='w' ? 1.03 : res==='l' ? 0.98 : 1); S.board.conf = clamp(S.board.conf + (res==='w' ? 2 : res==='l' ? -2 : 0), 0, 100); }
  pressAfterMatch(mine);
  fanMul((res==='w' ? 1.025 + 0.005*stLvl('media') : res==='d' ? 1.004 : 0.985 + 0.004*stLvl('media')) * (c.ticketPrice > DIVS[myDiv()].ref*1.25 ? 0.995 : 1));

  // Progresul tinerilor: depinde de vârstă, de cât mai au până la potențial, de facilitate și de minutele jucate.
  const played = new Set(mine.xiIds), grew = [];
  for (const p of S.squad){
    const minutes = mine.minutes ? (mine.minutes[p.id] ?? 0) : (played.has(p.id) ? 90 : 0);
    if (grows(p, 0.016 + 0.012*c.trainingLvl, minutes, c.focus)) grew.push(p.name);
  }
  S.youth.forEach(p => { if (grows(p, 0.023 + 0.015*c.academyLvl, 0)) grew.push(p.name + ' (academie)'); });
  (S.loans || []).forEach(l => { if (grows(l.p, 0.06, 60)) grew.push(l.p.name + ' (împrumutat)'); });
  mine.grew = grew;
  makeOffers();

  S.last = {mine, others};
  finishDomesticWeek006();
  afterStep();
}
function finishDomesticWeek006(){
  const S=state;
  S.week++;
  if(S.week===winterAt()-1)aiWindow("winter");
  playForeignUpTo(S.week);
  const wasOpen = S.market.some(p => p.kind !== 'liber');
  if (isWindow()){
    S.market = genMarket(myDiv(), S.market);
    if (!wasOpen) inbox('S-a deschis fereastra de transferuri de iarnă: piața are din nou oferte complete.', 'offer');
  } else {
    // între ferestre rămân doar jucătorii liberi de contract, plus câțiva noi
    if (wasOpen) inbox('Fereastra de transferuri s-a închis. Până la următoarea poți semna doar jucători liberi de contract.', 'offer');
    S.market = m6MergeFree(S.market,genMarket(myDiv(), null));
  }
}
function playEuroStep(){
  const E = state.euro;
  const mine = playEuroRound(E.round);
  E.round++; E.pending = false;
  state.last = {mine, others:[]};
  afterStep();
}
// ---------- Cupa Națională: toate cele 16 echipe, eliminatorii cu meci unic ----------
function cupTie(h, a){ if (T(h).div < T(a).div) return {h:a, a:h}; return {h, a}; }   // echipa din liga inferioară e gazdă
function buildCup(){
  const cupRule=worldCup05(),all = state.teams.filter(t=>cupRule?.entrants!=='top2'||t.div<=2).map(t => t.id), ties = [];
  const len = seasonLen(), sc = x => Math.max(1, Math.round(x * len / 14));
  if(cupRule||Object.keys(state.mfWorld05?.rules||{}).some(k=>k.startsWith(activeCode()+':'))){let p=1;while(p*2<=all.length)p*=2;const stage=n=>n===2?'f':n===4?'sf':n===8?'qf':n===16?'r16':n===32?'r32':'r64';const stages=[];for(let n=p;n>=2;n/=2)stages.push(stage(n));const extra=all.length-p,ids=shuffle(all),pre=extra?ids.slice(0,extra*2):ids,byes=extra?ids.slice(extra*2):[];for(let i=0;i<pre.length;i+=2)ties.push(cupTie(pre[i],pre[i+1]));if(extra)stages.unshift('pre');return {round:0,ties,byes,stages,after:stages.map((_,i)=>Math.max(1,Math.round((i+1)*len/(stages.length+1)))),hist:[],winner:null,pending:false,userStage:0};}
  let P = 1; while (P * 2 <= all.length) P *= 2;
  if (P === 32 && all.length > 32){   // ex. 38 de echipe: 12 din Liga 2 joacă un tur preliminar, apoi 32 din șaisprezecimi
    const extra = all.length - 32, pre = domesticDivs().slice().reverse().flatMap(d=>shuffle(state.teams.filter(t=>t.div===d).map(t=>t.id))).slice(0,extra*2);
    const byes = all.filter(id => !pre.includes(id));
    for (let i=0; i<pre.length; i+=2) ties.push(cupTie(pre[i], pre[i+1]));
    return {round:0, ties, byes, stages:['pre','r32','r16','qf','sf','f'], after:[sc(1), sc(3), sc(5.5), sc(8), sc(10.5), sc(13)], hist:[], winner:null, pending:false, userStage:0};
  }
  if (all.length === 32){   // toate cele 32 de echipe, din șaisprezecimi
    const ids = shuffle(all);
    for (let i=0; i<ids.length; i+=2) ties.push(cupTie(ids[i], ids[i+1]));
    return {round:0, ties, byes:[], stages:['r32','r16','qf','sf','f'], after:[sc(1.5), sc(4), sc(6.5), sc(9.5), sc(12.5)], hist:[], winner:null, pending:false, userStage:0};
  }
  if(all.length<16||all.length>=64){const stage=n=>n===2?'f':n===4?'sf':n===8?'qf':n===16?'r16':n===32?'r32':'r64';const stages=[];for(let n=P;n>=2;n/=2)stages.push(stage(n));const extra=all.length-P, ids=shuffle(all),pre=extra>0?ids.slice(0,extra*2):ids,byes=extra>0?ids.slice(extra*2):[];for(let i=0;i<pre.length;i+=2)ties.push(cupTie(pre[i],pre[i+1]));if(extra>0)stages.unshift('pre');return {round:0,ties,byes,stages,after:stages.map((_,i)=>Math.max(1,Math.round((i+1)*len/(stages.length+1)))),hist:[],winner:null,pending:false,userStage:0};}
  const extra = all.length - 16;
  if (extra > 0){
    const pre = domesticDivs().slice().reverse().flatMap(d=>shuffle(state.teams.filter(t=>t.div===d).map(t=>t.id))).slice(0,extra*2);
    const byes = all.filter(id => !pre.includes(id));
    for (let i=0; i<pre.length; i+=2) ties.push(cupTie(pre[i], pre[i+1]));
    return {round:0, ties, byes, stages:['pre','r16','qf','sf','f'], after:[sc(1.5), sc(4), sc(6.5), sc(9.5), sc(12.5)], hist:[], winner:null, pending:false, userStage:0};
  }
  const ids = shuffle(all);
  for (let i=0; i<ids.length; i+=2) ties.push(cupTie(ids[i], ids[i+1]));
  return {round:0, ties, byes:[], stages:['r16','qf','sf','f'], after:[sc(3), sc(6), sc(9), sc(13)], hist:[], winner:null, pending:false, userStage:0};
}
const cupUserTie = () => state.cup.round < state.cup.stages.length ? state.cup.ties.find(t => t.h===0 || t.a===0) : null;
const cupDone = () => state.cup.round >= state.cup.stages.length;
function playCupRound(){return s1BAt(s1BEventDay("cup",state.cup.round),s1BCupRaw);}
function s1BCupRaw(){
  const C = state.cup, r = C.round, stage = C.stages[r], neutral = stage === 'f', c = state.club;
  let mine = null;
  C.ties.forEach(t => {
    const ph = power(t.h), pa = power(t.a), isMine = t.h===0 || t.a===0;
    const lr = isMine ? state.liveResult : null;
    const [gh, ga] = lr ? [lr.gh, lr.ga] : simMatch(ph, pa, neutral);
    let w = gh > ga ? t.h : ga > gh ? t.a : null, pen = false;
    let shootout=null;if (w === null){shootout=isMine&&lr?shootout23(lr,t.h,t.a):null; w = shootout?shootout.winner:rng() < clamp(0.5 + (qualifyingStrengthRC2(t.h)-qualifyingStrengthRC2(t.a))*0.01, 0.3, 0.7) ? t.h : t.a; pen = true; }
    Object.assign(t, {gh, ga, w, pen});
    if (isMine){
      mine = buildMine(t.h, t.a, ph, pa, gh, ga, neutral, lr);
      mine.label = `Cupa Națională, ${CUP_ST[stage]}`; mine.comp = 'CUP'; mine.pen = pen ? w : null;if(shootout)mine.shootout23=shootout;
      if (pen) mine.comm.push(`Penalty-uri: se califică ${teamName(w)}.`);
      const fin = {tv: (worldCup05()||Object.keys(state.mfWorld05?.rules||{}).some(k=>k.startsWith(activeCode()+':')))?worldCupPrize05(stage,w===0):w===0 ? CUP_WINS[stage] : (stage==='f' ? CUP_RUNNER : 0)};
      if (mine.home){
        const att = Math.min(c.capacity, Math.round(c.fans * priceFactor(c.ticketPrice) * 1.2 * rf(0.9,1.05)));
        fin.tickets = gate(att, false,true); mine.attendance = att;
      }
      mine.net = logFin(`Cupa: ${CUP_ST[stage]}`, fin);
      recordMatch(mine);
      if (w === 0) C.userStage = r + 1;
    }
  });
  C.hist.push(C.ties);
  if (stage !== 'f'){
    let w = C.ties.map(t => t.w); const next = [];
    if (stage === 'pre') w = shuffle(w.concat(C.byes));   // câștigătorii din preliminar se alătură celorlalte 12
    for (let i=0; i<w.length; i+=2){ const [x,y] = shuffle([w[i], w[i+1]]); next.push(cupTie(x, y)); }
    C.ties = next;
  } else C.winner = C.ties[0].w;
  C.round++;
  return mine;
}
function playCupStep(){
  const mine = playCupRound();
  state.cup.pending = false;
  state.last = {mine, others:[]};
  afterStep();
}
function cupCatchUp(){
  const C = state.cup;
  while (C.round < C.stages.length && cupAfter(C.round) <= state.week) playCupRound();
}
function afterStepBase177(){
  state.stepN = (state.stepN || 0) + 1;
  if (state.press && state.press.step !== undefined && state.press.step < state.stepN - 1) state.press = null;
  if (state.press && state.press.step === undefined) state.press.step = state.stepN;
  advance();
  if (state.week >= seasonLen() && euroDone() && cupDone()) endSeason();
  if(!state.seasonOver&&!state.fired)s1BPrepareUser(nextFixture());
  checkAch();
  freshBoard = true;
  save();
}
// Un pas fără pauză (pentru simulare rapidă).
function legacyRunStep(){
  const m = nextFixture();
  if (m.type === 'dom') playRound(); else if (m.type === 'eu') playEuroStep(); else playCupStep();
}
// Simulare rapidă a unui singur meci.
function simulate(){
  if (state.seasonOver || state.fired) return;
  runStep();
}
// ---------- Meciul pe reprize, cu comentariu ----------
const CH_US = [
  (n,c) => `Ocazie pentru ${c}: ${n} trage, portarul respinge.`,
  (n)   => `${n} șutează de la distanță, pe lângă poartă.`,
  (n)   => `Cap periculos al lui ${n}, mingea trece peste bară.`,
  (n)   => `${n} scapă singur, dar e prins în ofsaid.`
];
const CH_OP = [
  o => `${o} atacă pe contraatac, dar apărarea intervine la timp.`,
  o => `Șut puternic al celor de la ${o}, portarul nostru apără.`,
  o => `${o} trimite un centraj periculos, nimeni nu ajunge la minge.`
];
function commLines(evs, h, a, from, to, cm, co, names, start){
  const lines = [], usHome = h === 0, opp = teamName(usHome ? a : h);
  let [sh, sa] = start;
  const chances = [
    ...Array.from({length:cm}, () => ({min:ri(from,to), us:true, c:true})),
    ...Array.from({length:co}, () => ({min:ri(from,to), us:false, c:true}))
  ];
  for (const e of [...evs, ...chances].sort((x,y)=>x.min-y.min)){
    if (e.c){ const l = `${e.min}′ ${e.us ? pick(CH_US)(pick(names)||'Echipa', teamName(0)) : pick(CH_OP)(opp)}`; if (l !== lines[lines.length-1]) lines.push(l); continue; }
    if (e.us === usHome) sh++; else sa++;
    lines.push(e.us
      ? `${e.min}′ GOL! ${e.name} marchează pentru ${teamName(0)}${e.ast ? `, după pasa lui ${e.ast}` : ''}. ${sh}–${sa}`
      : `${e.min}′ Gol ${opp}${e.name ? `, marchează ${e.name}` : ''}. ${sh}–${sa}`);
  }
  return {lines, score:[sh, sa]};
}
// Comentariu pentru meciurile simulate dintr-odată (de exemplu la recuperarea rundelor).
function fullComm(h, a, events, xi){
  const names = [...xi.A, ...xi.M].map(x => x.p.name);
  const r1 = commLines(events.filter(e=>e.min<=45), h, a, 1, 45, ri(0,2), ri(0,2), names, [0,0]);
  const r2 = commLines(events.filter(e=>e.min>45), h, a, 46, 90, ri(0,2), ri(0,2), names, r1.score);
  return [`1′ Fluier de start: ${teamName(h)} – ${teamName(a)}.`, ...r1.lines, `45′ Pauză. ${r1.score[0]}–${r1.score[1]}`, ...r2.lines, `90′ Final. ${r2.score[0]}–${r2.score[1]}`];
}
// O repriză: aceeași formulă ca meciul întreg, cu jumătate din golurile așteptate, folosind tactica de acum.
// Meciul are trei segmente: prima repriză, minutele 46–65 și finalul (66–90). La fiecare oprire poți schimba ceva.
const SEGS = [[1,45,45/90],[46,65,20/90],[66,90,25/90]];
function legacyPlayHalf(m, seg, start){
  const me = teamPower(state.squad, state.club.tactic,limitedXI(seg)), op = power(m.opp, m.type === 'eu');
  const [from, to, frac] = SEGS[seg-1];
  const previous=goalScale;goalScale=m.type==='eu'?EU_GOAL_SCALE:GOAL_SCALE;
  const xgM = expectedGoals(me.att, op.def, m.home)*frac, xgO = expectedGoals(op.att, me.def, awayOf(m.home))*frac;goalScale=previous;
  const gM = poisson(xgM), gO = poisson(xgO);
  const goals = scorers(me.xi, gM).map(g => ({min:ri(from,to), us:true, s:g.s?.id||null, a:g.a ? g.a.id : null, sName:g.s?.name||'Autogol advers', aName:g.a ? g.a.name : null}))
    .concat(Array.from({length:gO}, () => ({min:ri(from,to), us:false, sName:oppScorerName(m.opp)})));
  const names = [...me.xi.A, ...me.xi.M].map(x => x.p.name);
  const cm = clamp(Math.round(xgM*4 + rf(0,1)) - gM, 0, 3), co = clamp(Math.round(xgO*4 + rf(0,1)) - gO, 0, 3);   // ocazii ratate
  const evs = goals.map(g => ({min:g.min, us:g.us, name:g.sName, ast:g.aName}));
  const {lines, score} = commLines(evs, m.h, m.a, from, to, cm, co, names, start);
  return {goals, lines, score, part:{stats:segmentStats(me,op,m,frac,gM,gO,xgM,xgO),ids:Object.values(me.xi).flat().map(x=>x.p.id),minutes:to-from+1}};
}
function onPlay(){
  const S = state;
  if (!S) return;
  if (S.live?.mode23){advanceLive23(90,false);return;}
  if (S.seasonOver || S.fired) return;
  const m = nextFixture();
  if (!S.live){
    s1BPrepareUser(m);reviewStaff241('pre');if(needsLiveDeleg241()){startLive23();advanceLive23(45,true);return;}
    const r = playHalf(m, 1, [0,0]);
    S.live = {seg:1, parts:[r.part], goals:r.goals, score:r.score, comm:[`1′ Fluier de start: ${teamName(m.h)} – ${teamName(m.a)}.`, ...r.lines, `45′ Pauză. ${r.score[0]}–${r.score[1]}`]};
    save(); return;
  }
  if ((S.live.seg || 1) === 1){
    const L = S.live, r = playHalf(m, 2, L.score);
    L.seg = 2; L.parts=(L.parts||[]).concat(r.part); L.goals = L.goals.concat(r.goals); L.score = r.score;
    L.comm = L.comm.concat(r.lines, [`65′ Minutul 65. ${r.score[0]}–${r.score[1]}. Ultima ocazie pentru schimbări.`]);
    save(); return;
  }
  const L = S.live, r = playHalf(m, 3, L.score);
  S.liveResult = {parts:(L.parts||[]).concat(r.part),gh:r.score[0], ga:r.score[1], goals:L.goals.concat(r.goals), comm:L.comm.concat(r.lines, [`90′ Final. ${r.score[0]}–${r.score[1]}`])};
  S.live = null;
  runStep();
  S.liveResult = null;
  save();
}

// Final de sezon: premii, fani, promovări și calificări europene (aplicate la sezonul nou).
// Final de sezon: premii, fani, promovări, calificări europene, trofee, verdictul conducerii.
// La final de sezon, cealaltă divizie își joacă eventualele etape rămase.
function finishOtherDiv(){
  const S = state, ud = myDiv();
  domesticDivs().forEach(div => { if (div === ud) return; const F = S.fixtures[div]; let r = (S.oround || {})[div] || 0;
    for (; r < F.length; r++){ensureDomesticSplit(div,r);F[r].forEach(([h,a]) => { const [gh, ga] = simMatch(power(h), power(a), false); applyRow(S.table, h, a, gh, ga); updateForm([h,a], {[h]: gh>ga?'w':gh<ga?'l':'d', [a]: ga>gh?'w':ga<gh?'l':'d'}); S.results.push({w:r, div, h, a, gh, ga}); creditGoals(div, h, gh); creditGoals(div, a, ga); });}
    S.oround[div] = r; });
}
function endSeasonBase177(){
  finishOtherDiv();
  const S = state, c = S.club, div = myDiv();
  const t1 = sortedTable(1), t2 = sortedTable(2), mine = sortedTable(div);
  const pos = mine.findIndex(t => t.id===0) + 1;
  const prize = prizeShares178(mine.map(t=>t.id),S.fixtures[div],worldPrize05(activeCode(),div,DIVS[div].prizes))[pos-1];
  const sp = c.sponsor ? (pos<=3 ? c.sponsor.top3 : pos<=5 ? c.sponsor.top5 : 0) : 0;
  logFin('Premii de final de sezon', {tv:prize, sponsor:sp});
  // impozit pe profit: 16% din câștigul sezonului (dacă bugetul a crescut față de începutul sezonului)
  const profit=c.budget-(c.seasonStart??c.budget)-(S.loanNet||0)-(account176().equity||0);
  if (profit > 0){ const tax = Math.round(profit * taxRate() / 1000) * 1000; if (tax > 0) logFin(`Impozit pe profit (${Math.round(taxRate()*100)}%)`, {tax:-tax}); }
  const {up,down,playoff}=promotionPlan25(activeCode(),t1,t2);if(playoff&&playoff.games.some(m=>m.h===0||m.a===0))inbox('Barajul de promovare: '+playoff.games.filter(m=>m.h===0||m.a===0).map(m=>teamName(m.h)+' '+m.gh+'–'+m.ga+' '+teamName(m.a)+(m.pen?' (penalty-uri)':'')).join('; ')+'.','board');
  const pyramidTiers=domesticDivs();
  const lower=activeCode()==='ROU'?lowerMoves(sortedTable,S.split2):pyramidTiers.length>2?planLowerPyramidGlobal(sortedTable,pyramidTiers,[...up,...down]):null;
  if(lower?.playoff?.games.some(g=>g.h===0||g.a===0)){
    inbox('Barajul pentru menținerea în Liga 2 a fost câștigat de '+teamName(lower.playoff.winner)+'.','board');
  }
  const divMoves=[...up.map(id=>({id,to:1})),...down.map(id=>({id,to:2})),...(lower?.moves||[])];const ownMove=divMoves.find(m=>m.id===0);const move=ownMove?(ownMove.to<div?'up':'down'):null;
  fanSeason176(pos,mine.length,move);
  const top = [...S.squad].sort((x,y)=>y.st.goals-x.st.goals)[0];
  const uk = userComp(), euRes = uk ? {comp:uk, stage:S.euro.comps[uk].userStage} : null;
  // Calificări: locul 1 în LC, câștigătoarea Cupei în LE (dacă nu e deja campioană), apoi următoarea din Liga 1 în LCF.
  const cupW = S.cup.winner;
  // coeficientul: sezonul acesta intră în istoric, cel mai vechi iese
  Object.entries(S.coef.cur).forEach(([cn, v]) => { const h = S.coef.hist[cn]; h.push(v.n ? Math.round(v.pts / v.n * 10)/10 : 0); while (h.length > 5) h.shift(); });
  const tiers = coefTiers(), roSlots = tiers[activeCountry]||[];
  const euroQual = roQualify(t1.map(t=>t.id), cupW, roSlots);
  const roOrder = t1.map(t=>t.id);
  // banii cluburilor AI: drepturi TV și premii de clasament
  domesticDivs().forEach(d=>{const rank=sortedTable(d),prizes=prizeShares178(rank.map(t=>t.id),S.fixtures[d],worldPrize05(activeCode(),d,DIVS[d].prizes));rank.forEach((t,i)=>{if(t.id!==0)settleAI(T(t.id),i,rank.length,prizes[i],divMoves.some(x=>x.id===t.id&&x.to>d));});});
  const euWinners = EU_KEYS.map(k => ({k, w:S.euro.comps[k].winner}));
  // trofee
  const won = [];
  if (pos === 1) won.push(div===1 ? 'Campioană în Liga 1' : 'Câștigătoare a Ligii '+div);
  if (cupW === 0) won.push('Cupa Națională');
  if (move === 'up'){ unlock('promo'); if (S.season === 1) unlock('promo1'); }
  if (pos === 1 && div === 1) unlock('title');
  if (cupW === 0) unlock('cup');
  if (EU_KEYS.some(k => S.euro.comps[k].winner === 0)) unlock('eutrophy');
  if (S.euro.comps.CL.winner === 0) unlock('ucl');
  if (S.table[0].l === 0) unlock('unbeaten');
  EU_KEYS.forEach(k => { if (S.euro.comps[k].winner === 0) won.push(EU[k].name); });
  won.forEach(title => S.trophies.unshift({season:S.season, title}));
  // trofeele fac clubul cunoscut: fanbase-ul crește direct
  if (c.fanbase === undefined) c.fanbase = c.fans;
  const fbBoost = won.reduce((x, t) => x * (t === 'Liga de Elită' ? 1.4 : EU_KEYS.some(k => EU[k].name === t) ? 1.2 : 1.06), 1);
  c.fanbase = Math.min(FANBASE_MAX, Math.round(c.fanbase * fbBoost));
  // conducerea
  const B=S.board,{ok,delta}=settleBoard25(pos,mine.length,move,cupW,euRes);
  if(ok)logFin('Bonus de la conducere',{tv:B.obj.reward}); updateManagerCareer(pos,mine.length,won);
  S.history.unshift({season:S.season, div, pos, pts:S.table[0].pts, prize, move, eu:euRes, cup:S.cup.userStage, cupW:S.cup.winner===0, obj:ok, top: top ? {name:top.name, goals:top.st.goals} : null});
  // campionatele străine se încheie odată cu al nostru; clasamentele lor decid participanții de sezonul viitor
  const foreignRank = {};
  if(S.flg)playForeignUpTo(99);const fmoves=foreignMoves();aiForeignIncome(fmoves);
  COUNTRIES.forEach(([country]) => foreignRank[country] = S.flg ? foreignTable(country).map(x => x.id) : foreignRanking(country));
  S.honours.unshift({
    season:S.season, l1:t1[0].name, l2:t2[0]?.name||null,...Object.fromEntries(domesticDivs().filter(d=>d>2).flatMap(d=>[["l"+d,sortedTable(d)[0].name],["p"+d,sortedTable(d).slice(0,3).map(t=>t.name)],["g"+d,topScorers(d)[0]||null]])),
    g1: topScorers(1)[0] || null, g2: topScorers(2)[0] || null, rich: richestByDiv(),
    cup: finalRec(S.cup.winner !== null && S.cup.hist.length ? S.cup.hist[S.cup.hist.length-1][0] : null),
    p1: t1.slice(0,3).map(t => t.name), p2: t2.slice(0,3).map(t => t.name), up: up.map(teamName), down: down.map(teamName), playoff,
    eu: Object.fromEntries(EU_KEYS.map(k => { const c = S.euro.comps[k];
      return [k, {final: finalRec(c.f), ro: c.teams.filter(id => id < 100).map(id => ({name:teamName(id), stage:stageOf(c, id), me:id===0}))}]; })),
    nat: Object.fromEntries(COUNTRIES.map(([country]) => [country, teamName(foreignRank[country][0])]))
  });
  S.lastSeason = {pos, prize, sp, div, move, divMoves, up, down, playoff, champ1:t1[0].name, champ2:t2[0]?.name||null, euroQual, euRes, euWinners,
                  cupW, won, foreignRank, tiers, roSlots, roOrder, fmoves, ...(lower?.playoff?{lowerPlayoff:lower.playoff}:{}), board:{ok, delta, conf:B.conf, label:B.obj.label, reward: ok ? B.obj.reward : 0}};
  S.seasonOver = true;
}
