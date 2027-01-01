function newSeasonBase177(){
  const S = state, L = S.lastSeason;
  for(const {id,to} of L.divMoves||[...L.up.map(id=>({id,to:1})),...L.down.map(id=>({id,to:2}))]){const t=S.teams[id],old=t.div;if(t.id)t.previousDiv179=old;t.div=to;if(t.str!==null){syncAISquad(t);}}
  // contractele: cine e în ultimul an pleacă liber, ceilalți mai au un an mai puțin
  // împrumuturile se încheie: ai mei se întorc, cei luați cu împrumut pleacă înapoi
  S.squad.filter(p=>p.loanIn).forEach(returnLoan);S.squad.filter(p => p.loanIn).forEach(p => inbox(`${p.name} s-a întors la clubul lui, împrumutul s-a încheiat.`, 'con'));
  S.squad = S.squad.filter(p => !p.loanIn);
  (S.loans || []).forEach(l => { S.squad.push(l.p); inbox(`${l.p.name} s-a întors de la împrumutul la ${teamName(l.club)} cu rating ${l.p.ovr} (plecase cu ${l.from}).`, 'con'); });
  S.loans = [];
  // Renewal is governed by explicit delegation; no hidden automatic renewal.
  const leaving = S.squad.filter(p => p.cy <= 1 || p.age>=35);for(const p of leaving){if(p.age>=35)retireLegacy27(p);else{p.age++;delete p.contract;delete p.terms26;delete p.lastNegotiation26;f2Release(S.teams[0],p,"user-contract-expiry",S.season+1);}}
  leaving.forEach(p => inbox(`${p.name} a plecat liber, contractul i-a expirat.`, 'con'));
  S.squad = S.squad.filter(p => !leaving.includes(p));
  S.club.lineup = S.club.lineup.filter(id => S.squad.some(p => p.id === id));
  S.offers = [];
  S.squad.forEach(p => {
    p.cy--; p.fit = 100; if(!masterFullActive21())p.inj = 0; p.yellows=0;p.ban=0; p.mor = clamp(p.mor + 5, 20, 100); p.unhappy = false;
    p.st = {apps:0,goals:0,ast:0,rsum:0};
    p.age++;
    if (p.age >= 31) p.ovr = Math.max(40, p.ovr - ri(0,3));
    if (p.age > (S.world2917===1?29:23)) p.pot = Math.max(p.ovr, Math.min(p.pot, p.ovr + 1));
    reprice(p);
  });
  // Every AI club is developed under one policy, regardless of the user's location.
  for(const t of S.foreign)t.oldDiv179=t.div;
  Object.values(L.fmoves || {}).forEach(m=>{m.down.forEach(id=>{const t=T(id);t.div=2;});m.up.forEach(id=>{const t=T(id);t.div=1;});for(const x of m.extra||[]){const t=T(x.id),old=t.div;t.div=x.to;}});
  f2AgeFree(S.season+1);const f2Vacancies=[];for(const t of [...S.teams,...S.foreign]){if(!t.id)continue;const old=t.oldDiv179??t.previousDiv179??t.div;if(t.div>old&&!masterFullActive21())for(const p of t.sq)p.wage=Math.max(50,Math.round(p.wage*.8/50)*50);delete t.oldDiv179;delete t.previousDiv179;q2Review(t,t.div>old);f2Vacancies.push([t,ageAISquad(t)||[]]);}
  for(const [t,vacancies] of f2Vacancies){f4Complete(t,S.season+1,false);developAI179(t);}
  S.flg = buildForeignLeagues();
  S.season++; S.week = 0; S.oround = {}; S.scorers = {1:{}, 2:{}}; S.seasonOver = false; S.last = null; S.club.sponsor = null; S.live = null; S.liveResult = null;
  S.ss = emptySS(); S.form = []; S.results = [];
  S.club.seasonStart = S.club.budget; S.loanNet=0;
  if (L.move) S.club.ticketPrice = bestPrice();
  if(L.move==='down'){for(const p of S.squad)p.wage=masterFullActive21()?masterRelegationWage21(p):Math.max(myDiv()>=3?100:180,Math.round(p.wage*.8/50)*50);for(const k of Object.keys(S.club.staff||{})){const l=S.club.staff[k];S.club.staff[k]=Math.min(STAFF_MAX(),l);if(l!==S.club.staff[k])noteWages178('Staff după retrogradare',staffWage(l,k),staffWage(S.club.staff[k],k));}inbox(masterFullActive21()?'După retrogradare, se aplică numai clauzele salariale explicite din contracte; stafful respectă nivelul maxim al noii divizii.':'După retrogradare, clauza salarială −20% se aplică lotului; stafful respectă nivelul maxim al noii divizii.','board');}
  if (L.move === 'up'){ logFin('Bonus de promovare de la conducere', {tv:myDiv()===1?2000000:myDiv()===2?350000:120000}); inbox('Ai primit un bonus de promovare. Verifică lotul și bugetul noii divizii.', 'board'); }
  if (!S.v5) upgradeV5(S);
  if (!S.v7){   // versiunea 7: Liga 2 are 22 de echipe, ca în realitate
    S.v7 = true;
    const need = 38 - S.teams.length;
    DIV2_TEAMS.filter(([n]) => !S.teams.some(t => t.name === n)).slice(0, Math.max(0, need)).forEach(([name, str]) => {
      const t = {id:S.teams.length, name, str, base:str, bias:ri(-4,4), div:2, money:ri(300,1000)*1000};
      S.teams.push(t); genAISquad(t);
    });
    if (need > 0) inbox('Liga 2 are acum 22 de echipe, ca în realitate (42 de etape). Cupa Națională începe cu un tur preliminar pentru 12 echipe din Liga 2.', 'board');
  }
  if (false && S.teams.length < 20){
    [[NEW_D1,1],[NEW_D2,2]].forEach(([list, div]) => list.forEach(([name, str]) => {
      if (S.teams.some(t => t.name === name)) return;
      const t = {id:S.teams.length, name, str, base:str, bias:ri(-4,4), div, money: div === 1 ? ri(800,2000)*1000 : ri(150,500)*1000};
      S.teams.push(t); genAISquad(t);
    }));
    inbox('Ligile au acum câte 10 echipe: sezonul are 18 etape, iar Cupa Națională începe cu un tur preliminar.', 'board');
  }
  S.fixtures = makeAllFixtures();
  S.table = emptyTable();
  if(S.club.pointsPenalty178){S.table[0].pts-=S.club.pointsPenalty178;inbox('Sancțiune financiară: −'+S.club.pointsPenalty178+' puncte.','board');S.club.pointsPenalty178=0;}for(const t of S.teams)if(t.id&&t.pointsPenalty178){S.table[t.id].pts-=t.pointsPenalty178;t.pointsPenalty178=0;}
  S.euro = buildEuro(allocateEuro(L.roOrder || sortedTable(1).map(t=>t.id), L.cupW, L.foreignRank));
  for(const t of [...S.teams,...S.foreign])if(t.id)t.euroGuarantee179=0;
  EU_KEYS.forEach(k=>S.euro.comps[k].teams.forEach(id=>{if(id!==0){const t=T(id);t.euroGuarantee179=EU[k].part;creditAI178(t,EU[k].part);}}));
  lw13ResolveStars();
  for(const t of [...S.teams,...S.foreign])if(t.id)aiRenew179(t);
  S.club.stN=0;if(recovery27())recovery27().lastReview=-1;reviewRecovery27();
  S.market=genMarket(myDiv(),null,L.move==='up');
  if(L.move==='up')squadGapCheck(true);
  aiChangeManagers();aiWindow('summer');
  sellSeasonTickets();
  S.cup = buildCup();
  S.board.obj = ownerObjective178(makeObjective());S.board.start25=boardSnapshot25();
  pickRival();
  S.youth.forEach(p => { p.age++; reprice(p); });
  youthIntake();
  // lot prea mic după plecări: conducerea aduce jucători liberi, ieftini, pe un an
  const lvl = squadLevel();
  while (S.squad.length < 18){
    const need = ['P','F','F','M','M','A'].find(pos => S.squad.filter(p => p.pos===pos).length < ({P:2,F:5,M:5,A:3})[pos]) || 'M';
    const junior=delegation241().modes.youth==='auto'&&!state.fired?S.youth.filter(p=>p.age>=17&&p.pos===need&&p.ovr>=Math.max(35,DIVS[myDiv()].avg-8)&&!payrollRule176(p.wage).blocked).sort((a,b)=>b.ovr-a.ovr)[0]:null;
    const np=junior||emergencyPlayer27(need,lvl);if(junior){globalThis.MFChallenges?.promotion(S,junior.id);S.youth=S.youth.filter(p=>p!==junior);junior.aca=true;junior.cy=3;delete junior.youth;}
    S.squad.push(np);
    inbox(`Lotul era sub 18 jucători: ${np.name} (${POS[need]}, ${np.ovr}), recrutare locală de urgență, contract de doi ani.`, 'con');
  }
  const last = S.squad.filter(p => p.cy === 1);
  if (last.length) inbox(`Sunt în ultimul an de contract: ${last.map(p=>p.name).join(', ')}. Prelungește-le din Lot până la final de sezon, altfel pleacă liberi.`, 'con');
  if (S.youth.length) inbox(`Academia are ${S.youth.length} juniori. Vezi-i în tab-ul Lot.`, 'aca');
  if (S.board.conf < 30) inbox(`Conducerea e îngrijorată (încredere ${S.board.conf}%). Obiectivul sezonului: ${S.board.obj.label}.`, 'board');
  const k = userComp();
  if (k){
    logFin(`${EU[k].short}: prima de participare`, {eu:EU[k].part});
    fanMul(EU[k].fans);
  }
  save();
}
// Academia: o dată pe sezon apar juniori de 16–17 ani; nivelul academiei decide câți și cât potențial au.
const DEVELOPMENT_TARGET010 = 10000;
function canDevelop010(p){
  return p.age <= (state?.world2917===1 ? 29 : 24) && p.ovr < p.pot;
}
function developmentProgress010(p){
  return Number.isInteger(p.devProgress010) && p.devProgress010 >= 0 && p.devProgress010 < DEVELOPMENT_TARGET010
    ? p.devProgress010 : 0;
}
function baseGrowth010(p, fac, minutes){
  const ageF = p.age <= 18 ? 1.5 : p.age <= 21 ? 1.2 : p.age <= 24 ? 1 : p.age<=26?.48:p.age<=28?.25:.12;
  const gapF = clamp((p.pot - p.ovr)/10, 0.5, 1.5);
  const participation = (p.inj > 0 ? .4 : 1) + .6 * clamp(minutes, 0, 90)/90;
  return Math.min(.19, fac * ageF * gapF * participation);
}
// Focusul de antrenament: la fiecare creștere, atributele de pe direcția aleasă cresc mai mult (ratingul rămâne media lor).
const FOCUS = {
  echilibrat:['Echilibrat','fără efecte speciale', []],
  atac:['Atac','finalizarea, viteza și tehnica cresc mai mult', ['FIN','VIT','TEH']],
  aparare:['Apărare','marcajul, fizicul și reflexele cresc mai mult', ['MAR','FIZ','REF','POZ']],
  fizic:['Fizic','refacere mai rapidă după meciuri și titularii obosesc mai puțin', []],
  tineri:['Tineri','jucătorii de până la 21 de ani cresc cu 25% mai repede, ceilalți cu 15% mai încet', []]
};
function shiftAttrs(p, keys){
  if (!p.at || !keys.length) return;
  const W = ATTRS[p.pos], ks = keys.filter(k => W[k] !== undefined); if (!ks.length) return;
  ks.forEach(k => p.at[k] += 2);
  const m = Object.entries(W).reduce((s,[k,w]) => s + w*(p.at[k]||0), 0);
  for (const k in W) p.at[k] = Math.round((p.at[k]||0) - m);
}
function grows(p, fac, minutes, focus){
  if (!canDevelop010(p)) return false;
  let f = fac*difficultyRules().growth * (p.pers === 'profesionist' ? 1.2 : p.pers === 'ambitios' ? 1.1 : 1);
  if (focus === 'tineri') f *= p.age <= 21 ? 1.25 : 0.85;
  const progress = developmentProgress010(p) + Math.round(growthRate010(p, f, minutes) * DEVELOPMENT_TARGET010);
  p.devProgress010 = progress % DEVELOPMENT_TARGET010;
  if (progress < DEVELOPMENT_TARGET010) return false;
  p.ovr = Math.min(p.pot, p.ovr+1);
  if (p.ovr >= p.pot) delete p.devProgress010;
  if (focus && FOCUS[focus]) shiftAttrs(p, FOCUS[focus][2]);
  reprice(p);
  return true;
}
// Ofertele altor cluburi pentru jucătorii mei: mai dese pentru tinerii cu potențial, titularii buni și cei nemulțumiți.
function makeOffers(){
  const S = state, lvl = squadLevel();
  S.offers = S.offers.filter(o => o.until > S.stepN && S.squad.some(p => p.id === o.pid && !p.loanIn));
  if (!isWindow()) return;   // ofertele noi vin doar în ferestrele de transfer
  if (S.offers.length >= 2) return;
  for (const p of S.squad){
    if (p.inj || !sellable(p) || S.offers.some(o => o.pid === p.id) || S.offers.length >= 2) continue;
    const score = (p.pot > p.ovr + 4 ? 1.6 : 1) * (p.mor < 40 ? 2.2 : 1) * (p.ovr >= lvl + 3 ? 1.6 : 1);
    if (rng() > 0.012 * score) continue;
    let club;
    if (p.ovr >= 70 && rng() < 0.5){ const fc = S.foreign.filter(t => (t.div||1) === 1 && t.str >= p.ovr - 6); club = (fc.length ? pick(fc) : pick(S.foreign)).id; }
    const amount = Math.round(p.value * rf(0.85, 1.45) / 1000) * 1000;
    if (club === undefined){
      const rich = S.teams.filter(t => t.id !== 0 && (t.money || 0) >= amount && (p.ovr >= 62 ? t.div === 1 : true));
      club = rich.length ? pick(rich).id : pick(S.foreign.filter(t => (t.div||1) === 1)).id;   // dacă niciun club românesc nu are bani, vine o ofertă din străinătate
    }
    if((T(club).money||0)<amount){const buyers=[...S.teams,...S.foreign].filter(t=>t.id!==0&&(t.money||0)>=amount&&t.str>=p.ovr-12);if(!buyers.length)continue;club=pick(buyers).id;}
    S.offers.push({id:uid(), pid:p.id, club, amount, until:S.stepN + 3});
    inbox(`${teamName(club)} oferă ${money(amount)} pentru ${p.name} (valoare ${money(p.value)}). Oferta expiră în 3 meciuri.`, 'offer');
  }
}
function resolveOffer(id,how){
  if(masterFullActive21()&&(state.live||!['accept','counter','refuse'].includes(how)||!state.offers.some(o=>o.id===id)||(['accept','counter'].includes(how)&&state.squad.length<=13)))return;
  return masterUserAtomic21(()=>masterOfferBody21(id,how));
}
function masterOfferBody21(id, how){
  const S = state, o = S.offers.find(x => x.id === id); if (!o) return;
  const p = S.squad.find(x => x.id === o.pid);
  if(masterFullActive21()){
    if(o.until<S.stepN||!T(o.club)||T(o.club).id===0||!['accept','counter','refuse'].includes(how))return;
    if(!p||!sellable(p)||S.live||(['accept','counter'].includes(how)&&S.squad.length<=13))return;
    if(p&&['accept','counter'].includes(how)){const fee=how==='counter'?Math.round(o.amount*1.25/1000)*1000:o.amount;if(!masterUserTransferPreflight21(p,fee,T(o.club),'sell'))return;}
  }
  S.offers = S.offers.filter(x => x.id !== id);
  if (!p || !sellable(p) || S.live) return;
  const sellTo = amt => {
    if((T(o.club).money||0)<amt)return;const bt=T(o.club),replace=bt.sq?.filter(x=>x.pos===p.pos).sort((a,b)=>a.ovr-b.ovr)[0];if(!replace||!aiCanSign178(bt,p,replace,amt)){inbox('Oferta a fost retrasă: cumpărătorul nu mai respectă plafonul salarial.','offer');return;}
    if(!masterUserTransferPreflight21(p,amt,bt,'sell'))return;
    S.squad = S.squad.filter(x => x.id !== p.id);
    S.club.lineup = S.club.lineup.filter(x => x !== p.id);
    recordFee177(p,amt,T(o.club));logFin(`Transfer ${p.name}`, {transfer:amt});settleSellOn176(p,amt,state.teams[0]);attachSellOn176(p);
    { const b = T(o.club); chargeAITransfer25(b,amt); }
    const buyer = ensureSq(T(o.club));
    if(masterFullActive21()){
      const oldWage=p.wage;masterClearSellerContractR11(p);addToAI(buyer,p);noteWages178('Vânzări',oldWage,0);
      S.offers=S.offers.filter(x=>x.pid!==p.id);
    }else if(buyer.sq){f4Stats().userAdds++;f2Stats().fromUser++;p.rel=p.ovr-buyer.base;p.cy=ri(2,4);p.wage=aiQuote179(buyer,p);buyer.sq.push(p);syncAISquad(buyer);}
    if (amt >= 2e6) unlock('sale2m');
    inbox(`${p.name} a fost vândut la ${teamName(o.club)} pentru ${money(amt)}.`, 'offer');
  };
  if (how === 'accept'){ if (S.squad.length > 13) sellTo(o.amount); return; }
  if (how === 'counter'){
    const ask = Math.round(o.amount * 1.25 / 1000) * 1000;
    const canPay = (T(o.club).money || 0) >= ask;   // un club românesc nu poate plăti peste bugetul lui
    if (canPay && rng() < 0.45 && S.squad.length > 13) sellTo(ask);
    else inbox(`${teamName(o.club)} a refuzat contraoferta de ${money(ask)} pentru ${p.name} și și-a retras oferta.`, 'offer');
    return;
  }
  if (p.mor < 45){ p.mor = clamp(p.mor - 8, 20, 100); inbox(`${p.name} e dezamăgit că ai refuzat oferta.`, 'mor'); }
}
// ---------- Contracte ----------
const contractYears = p => p.age <= 27 ? 3 : p.age <= 31 ? 2 : 1;
function wageAsk(p){
  // jucătorii știu când clubul e bogat: cer mai mult (până la +50% pentru un club cu sute de milioane în cont)
  const richF = 1 + clamp(Math.log10(Math.max(1, state.club.budget / 5e6)), 0, 2) * 0.15;   // cel mult +15%
  const f = (1 - 0.05*stLvl('contracte')) * (p.mor >= 70 ? 1.0 : p.mor >= 45 ? 1.15 : 1.35) * (p.pers === 'ambitios' ? 1.1 : p.pers === 'loial' ? 0.9 : 1) * richF;
  return Math.max(50,Math.round(p.wage*(p.age>=30||p.ovr<DIVS[myDiv()].avg-5?.60:.80)/50)*50, Math.round(signingWage176(p,f)/50)*50);   // poate scădea cel mult 20% la o prelungire
}
function renew(id, counter){
  const S = state, p = S.squad.find(x => x.id === id); if (!p || p.loanIn || S.live || p.cy>=5 || (p.negBlock || 0) > S.stepN) return;
  const ask = wageAsk(p), yrs = contractYears(p);
  if((!canCommit(0,Math.max(0,ask-p.wage)) || payrollRule176(ask-p.wage).blocked) && ask>p.wage){inbox(`Prelungirea lui ${p.name} depășește rezerva financiară sau limita salarială. Redu cheltuielile ori salariile.`,'con');return;}
  if (!counter){ p.wage = ask; p.cy += yrs; inbox(`${p.name} a semnat prelungirea: ${money(ask)}/săpt., încă ${yrs} ${yrs===1?'an':'ani'}.`, 'con'); return; }
  const offer = Math.round(ask * 0.85 / 100) * 100;
  if (rng() < clamp(p.mor/100 + (p.pers === 'loial' ? 0.15 : 0) + 0.1*stLvl('contracte'), 0.2, 0.95)){ p.wage = offer; p.cy += yrs; inbox(`${p.name} a acceptat contraoferta: ${money(offer)}/săpt., încă ${yrs} ${yrs===1?'an':'ani'}.`, 'con'); }
  else { p.negBlock = S.stepN + 1; p.mor = clamp(p.mor - 5, 20, 100); inbox(`${p.name} a refuzat ${money(offer)}/săpt. Mai poți încerca după următorul meci.`, 'con'); }
}
const ACH = [
  ['promo','Promovare','Promovează în Liga 1'],
  ['promo1','Din prima','Promovează chiar în primul sezon'],
  ['title','Campion','Câștigă Liga 1'],
  ['cup','Cupa Națională','Câștigă Cupa Națională'],
  ['euro','Debut european','Joacă în cupele europene'],
  ['qf','Printre cei mai buni 8','Ajungi în sferturile unei cupe europene'],
  ['eutrophy','Trofeu european','Câștigă o cupă europeană'],
  ['ucl','Regele Europei','Câștigă Liga de Elită'],
  ['aca70','Produs propriu','Un jucător crescut în academie ajunge la rating 70'],
  ['sale2m','Vânzare record','Vinde un jucător cu cel puțin 2 mil. €'],
  ['buy2m','Lovitură pe piață','Cumpără un jucător de la alt club cu cel puțin 2 mil. €'],
  ['unbeaten','Neînvins','Termină un sezon de campionat fără nicio înfrângere'],
  ['rich','Club bogat','Ajungi la 10 mil. € în cont'],
  ['stadium','Arenă mare','Ai un stadion de cel puțin 15.000 de locuri'],
  ['mega','Templu al fotbalului','Ai un stadion de 100.000 de locuri'],
  ['fb1m','Un milion de fani','Fanbase-ul clubului ajunge la 1 milion'],
  ['fb10m','Club global','Fanbase-ul clubului ajunge la 10 milioane'],
  ['scorer20','Golgheter','Un jucător marchează 20 de goluri într-un sezon'],
  ['bigwin','Spectacol','Câștigi un meci la cel puțin 5 goluri diferență'],
  ['coef5','România în elită','România urcă în top 5 la coeficient']
];
function unlock(id){
  const S = state; if (!S.ach || S.ach[id]) return;
  S.ach[id] = S.season;
  const a = ACH.find(x => x[0] === id);
  inbox(`Realizare deblocată: ${a[1]}. ${a[2]}.`, 'ach');
}
function checkAch(){
  const S = state, c = S.club, k = userComp();
  if (k) unlock('euro');
  if (k && ['qf','sf','f','w'].includes(S.euro.comps[k].userStage)) unlock('qf');
  if (S.squad.some(p => p.aca && p.ovr >= 70)) unlock('aca70');
  if (c.budget >= 1e7) unlock('rich');
  if (c.capacity >= 15000) unlock('stadium');
  if (c.capacity >= STADIUM_MAX) unlock('mega');
  if ((c.fanbase || 0) >= 1e6) unlock('fb1m');
  if ((c.fanbase || 0) >= FANBASE_MAX) unlock('fb10m');
  if (S.squad.some(p => p.st.goals >= 20)) unlock('scorer20');
  if (S.rec.bigWin && S.rec.bigWin.diff >= 5) unlock('bigwin');
  if (S.coef && coefRanking().indexOf(activeCountry) < 5) unlock('coef5');
}
function youthIntake(){
  const S = state, lv = S.club.academyLvl;
  // juniorii rămân în academie până la 18 ani; la 19 trebuie promovați, altfel pleacă
  S.youth = (S.youth || []).filter(p => p.age <= 18);
  if (!lv) return;
  const n = Math.max(0, Math.min(2 + (lv >= 3 ? 1 : 0) + (lv >= 5 ? 1 : 0), 8 - S.youth.length));   // maximum 8 în academie
  // Fiecare generație: juniori obișnuiți, uneori un talent (potențial peste nivelul diviziei),
  // Talent de generație 84–92; excepțional, 95–99 prin aceeași raritate de identitate ca în recrutarea AI.
  for (let i=0; i<n; i++){
    const ovr = Math.max(Math.round(ri(42,50)+lv*2+Math.max(0,DIVS[myDiv()].avg-65)*.55),Math.min(76,DIVS[myDiv()].avg-15+lv+ri(-2,2)));
    const p = makePlayer(pick(['P','F','F','M','M','A','A']), ovr, ri(16,17));
    const r = rng();
    if (r < 0.02 + 0.012*lv + staffBonusRC5("academie")/1000){ p.pot = ri(84, 92); p.talent = 'gen'; }
    else if (r < 0.25 + 0.06*lv){ p.pot = Math.min(90, ovr + ri(22, 30) + lv); p.talent = 'tal'; }
    else p.pot = Math.min(90, ovr + ri(12, 20) + lv*2);
    p.pot = Math.max(p.pot, ovr + 8);
    if(lw12RareAI(p))p.talent="gen";
    reprice(p); p.wage = Math.min(500,signingWage176(p,.6)); p.youth = true;
    S.youth.push(p);
    if (p.talent === 'gen') inbox(`Academia a scos un talent de generație: ${p.name} (${POS[p.pos]}, ${p.age} ani, rating ${p.ovr}, potențial ${Math.round(p.pot)}). Ține-l aproape!`, 'aca');
    else if (p.talent === 'tal') inbox(`Un junior talentat a intrat în academie: ${p.name} (${POS[p.pos]}, potențial ${Math.round(p.pot)}).`, 'aca');
  }
}
// Conducerea fixează un obiectiv după cât de puternic e lotul față de restul diviziei.
// Rivalul: un club din aceeași divizie, cu forță apropiată; derby-urile aduc mai mulți spectatori și mai multă presiune.
function pickRival(){
  const S = state, d = myDiv();
  if (S.rival !== undefined && S.teams[S.rival] && S.teams[S.rival].div === d && (DERBIES[teamName(0)]||[]).includes(S.teams[S.rival].name)) return;
  const real = (DERBIES[teamName(0)] || []).map(n => S.teams.find(t => t.name === n && t.div === d)).find(Boolean);
  if (real){ const old = S.rival; S.rival = real.id; if (old !== S.rival) inbox(`Rivalul tău de tradiție: ${real.name}. Derby-urile cu ei umplu stadionul și contează dublu pentru fani, moral și conducere.`, 'press'); return; }
  const dyn=historicalRival27();if(dyn){if(S.rival!==dyn.id){S.rival=dyn.id;inbox('Rivalitate dezvoltată: '+dyn.name+' · întâlniri repetate și rezultate strânse.','press');}return;}
  if(S.rival!==undefined&&S.teams[S.rival]?.div===d)return;
  const me = strOf(0), cands = S.teams.filter(t => t.id !== 0 && t.div === d).sort((a,b) => Math.abs(a.str-me) - Math.abs(b.str-me));
  const old = S.rival; S.rival = cands[0].id;
  if (old !== S.rival) inbox(`Noul vostru rival: ${teamName(S.rival)}. Derby-urile cu ei umplu stadionul și contează dublu pentru fani, moral și conducere.`, 'press');
}
// Presa: după serii de rezultate sau un derby, primești o întrebare cu două răspunsuri, fiecare cu efecte.
function pressAfterMatch(m){
  const S = state, f = S.form.slice(-3);
  let q = null;
  if (f.length === 3 && f.every(r => r === 'l')) q = {text:'Trei înfrângeri la rând. Presa te întreabă dacă postul tău e în pericol.', opts:[
    ['Îmi asum toată responsabilitatea', 'Jucătorii prind curaj (+3 moral), conducerea e mai rezervată (−3 încredere).', 'blame'],
    ['Jucătorii trebuie să dea mai mult', 'Conducerea apreciază fermitatea (+3 încredere), lotul se supără (−3 moral).', 'push']]};
  else if (m.derby && m.res === 'w') q = {text:`Ai câștigat derby-ul cu ${teamName(S.rival)}. Ce mesaj ai pentru rivali?`, opts:[
    ['Respect pentru adversar', 'Lotul rămâne concentrat (+1 moral).', 'calm'],
    ['Orașul e al nostru!', 'Fanii sunt în extaz (+3% fani), dar rivalul va fi mai motivat la următorul derby.', 'taunt']]};
  else if (f.length === 3 && f.every(r => r === 'w')) q = {text:'Trei victorii la rând. Ești favorit la titlu?', opts:[
    ['Luăm fiecare meci pe rând', 'Lotul rămâne cu picioarele pe pământ (+1 moral).', 'humble'],
    ['Da, vrem titlul', 'Conducerea se bucură acum (+3 încredere), dar dacă termini în afara primelor 3, încrederea scade cu 10.', 'claim']]};
  if (q) S.press = q;
}
function answerPress(code){
  const choice=state?.press?.opts?.find(o=>o[2]===code);if(!choice)return false;
  const S = state, all = d => S.squad.forEach(p => p.mor = clamp(p.mor + d, 20, 100));
  const M = stLvl('media');
  if (code === 'blame'){ all(3 + M); S.board.conf = clamp(S.board.conf - 3, 0, 100); }
  if (code === 'push'){ all(-3); S.board.conf = clamp(S.board.conf + 3 + M, 0, 100); }
  if (code === 'calm' || code === 'humble') all(1 + M);
  if (code === 'taunt'){ fanMul(1.03 + 0.01*M); S.rivalBoost = 2; }
  if (code === 'claim'){ S.board.conf = clamp(S.board.conf + 3 + M, 0, 100); S.claim = true; }
  const said=choice[0];
  S.press = null;
  inbox(`Ai răspuns presei: „${said}”.`, 'press');
}
// Versiunea 5, aplicată la începutul sezonului: ligile ajung la 16 echipe, cu nume fictive, iar jucătorii sunt reevaluați.
function upgradeV5(S){
  S.v5 = true;
  const ai = S.teams.filter(t => t.id !== 0), ud = S.teams[0].div;
  const n1 = ud === 1 ? 15 : 16, n2 = ud === 2 ? 15 : 16;
  let d1 = ai.filter(t => t.div === 1).sort((a,b) => b.str - a.str), d2 = ai.filter(t => t.div === 2).sort((a,b) => b.str - a.str);
  while (d1.length < n1 && d2.length){ const t = d2.shift(); t.div = 1; d1.push(t); }
  while (d2.length < n2){
    const t = {id:S.teams.length, name:'', str:55, base:55, bias:ri(-4,4), div:2, money:ri(300,1000)*1000};
    S.teams.push(t); d2.push(t);
  }
  const N1 = DIV1_TEAMS.slice(0, n1), N2 = DIV2_TEAMS.concat(DIV1_TEAMS.slice(15)).slice(0, n2);
  [[d1, N1, 1], [d2, N2, 2]].forEach(([list, names, div]) => list.forEach((t, i) => {
    const [nm, st] = names[i]; t.name = nm; t.div = div; t.big = BIG_CLUBS.includes(nm);
    if (!t.sq || !t.sq.length){ t.str = st; t.base = st; genAISquad(t); }
    if (t.money === undefined || t.money < (div === 1 ? 2e6 : 3e5)) t.money = div === 1 ? ri(2000,6000)*1000 : ri(300,1000)*1000;
  }));
  // reevaluare: valori noi pentru toți jucătorii; contractele existente rămân, dar cei sub jumătate din noul salariu de piață primesc o mărire
  [...S.squad, ...(S.youth||[]), ...S.teams.flatMap(t => t.sq || []), ...S.foreign.flatMap(t => t.sq || [])].forEach(p => {
    reprice(p); const mw = marketWage(p); if (S.squad.includes(p) && p.wage < mw/2) p.wage = Math.round(mw/2/100)*100;
  });
  S.rival = undefined;
  inbox('Ligile au acum câte 16 echipe, cu nume fictive. Valorile jucătorilor, salariile și premiile au fost refăcute după o economie mai apropiată de realitate.', 'board');
}
function makeObjective(){return boardObjective25();}

function stageOf(comp, id){
  if (comp.winner === id) return 'w';
  if (comp.f && (comp.f.h===id || comp.f.a===id)) return 'f';
  if (inKO(comp.sf, id)) return 'sf';
  if (inKO(comp.qf, id)) return 'qf';
  if (inKO(comp.r16, id)) return 'r16';
  if (inKO(comp.po, id)) return 'po';
  return 'l';
}
function finalRec(m){
  if (!m || m.w === undefined) return null;
  return {h:teamName(m.h), a:teamName(m.a), gh:m.gh, ga:m.ga, pen:!!m.pen, w:teamName(m.w)};
}
function emptyRec(){ return {sc:{}, bigWin:null, maxAtt:null}; }

// ---------- Acțiuni de club ----------
// Ferestrele de transfer: vara (până după etapa 2) și iarna (în jurul mijlocului de sezon).
// În afara lor poți semna doar jucători liberi de contract.
const winterAt = () => Math.floor(seasonLen()/2);
const isWindow = () => !state.seasonOver && (state.week <= 2 || (state.week >= winterAt()-1 && state.week <= winterAt()));
function windowText(){
  const w = state.week, h = winterAt();
  if (isWindow()) return w <= 2 ? `Fereastra de vară e deschisă până după etapa ${2}.` : `Fereastra de iarnă e deschisă până după etapa ${h}.`;
  return w < h-1 ? `Fereastra de transferuri e închisă; se redeschide iarna, după etapa ${h-1}.` : 'Fereastra de transferuri e închisă până la sezonul viitor.';
}
// QA6: stage user cash legs before any counterparty or roster mutation.
function masterUserTransferPreflight21(p,fee,other,direction){
  if(!masterFullActive21())return true;
  try{
    const S=state,amount=masterCents21(fee),commission=masterTransferQuote21(0,amount).commission;
    if(amount<0||!p||typeof p.id!=='string'||!['buy','sell'].includes(direction))return false;
    const claim=S.sellOn176?.[p.id];let owner=null,share=0;
    if(claim&&amount>0){
      if(typeof claim.club!=='string'||!Number.isFinite(claim.rate)||claim.rate<0||claim.rate>1)return false;
      owner=[...S.teams,...S.foreign].find(t=>(t.clubKey176||((t.cc||activeCode())+'|'+t.name))===claim.club);
      if(!owner)return false;
      const seller=direction==='buy'?other:S.teams[0];
      if(owner!==seller)share=masterCents21(Math.round(fee*claim.rate));
      if(share>amount)return false;
      if(owner.id!==0&&!Number.isSafeInteger(masterCents21(owner.money)+share))return false;
    }
    if(other){const balance=masterCents21(other.money);if(direction==='sell'){
      if(!masterTransferQuote21(balance,amount).eligible||other.sq?.some(x=>x.id===p.id)||!Number.isSafeInteger(masterCents21(other.agentPaid25||0)+commission))return false;
    }else if(!Number.isSafeInteger(balance+amount))return false;}
    if(direction==='buy'&&S.squad.some(x=>x.id===p.id))return false;
    const staged={season:S.season,week:S.week,masterCash21:S.masterCash21};let balance=S.club.budget;
    const leg=(label,f)=>{const q=masterCashSettlement21(balance,f);masterCashRecord21(staged,label,q);balance=q.closing/100;};
    if(direction==='sell'&&share)leg('Sell-on',{transfer:-share/100});
    if(direction==='buy'&&other&&owner?.id===0&&share)leg('Sell-on',{transfer:share/100});
    leg('Transfer',direction==='buy'?{transfer:-fee,agent:-commission/100}:{transfer:fee});
    return true;
  }catch(_){return false;}
}
// QA6: synchronous in-memory transaction, preserving references held by RC8 delegates.
// Save/render are deferred until commit; persistence failure after commit is handled by RC8.
let masterUserTx21=false;
