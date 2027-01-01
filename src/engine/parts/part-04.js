function fxOf(L){
  if (L.fx) return L.fx;   // salvări vechi
  let f = fxCache.get(L);
  if(!f){const t=T(L.ids[0]);f=worldSchedule05(L.ids,L.splitTier||(L.splitEligible?1:0),t?.cc,t?.div);if(L.split)fillSplit(f,L.split);fxCache.set(L,f);}
  return f;
}
function playForeignUpTo(week){
  for (const L of Object.values(state.flg || {})){
    const FX = fxOf(L), R = FX.length;
    while (L.round < R && Math.ceil((L.round + 1) * seasonLen() / R) <= week){
      const tier=L.splitTier||(L.splitEligible?1:0);
      if(tier&&L.round===(tier===2?21:30)&&!L.split)L.split=beginSplit006(FX,L.ids,L.table,tier);
      FX[L.round].forEach(([h,a]) => { if (h < 0 || a < 0) return; const [gh, ga] = s1BSimAt(s1BDomDay(L.round,R),power(h), power(a), false); applyRow(L.table, h, a, gh, ga);updateForm([h,a],{[h]:gh>ga?'w':gh<ga?'l':'d',[a]:ga>gh?'w':ga<gh?'l':'d'}); });
      L.round++;
    }
  }
}
const foreignTable = (country, div) => { const L = state.flg[flgKey(country, div)]; return L.split?splitTable(L.split,L.table):sortRows(Object.keys(L.table).map(Number), L.table); };
const hasD2 = country => !!(LEAGUES.find(L => L[0] === country) || [])[5];
// Promovări și retrogradări în țările cu două ligi: 3 echipe (2 în Germania și Franța, cu ligi de 18).
function foreignMoves(){
  const mv = {};
  LEAGUES.forEach(([country, cc,,,, d2]) => {
    if (!d2) return;
    const {up,down,playoff}=promotionPlan25(cc,foreignTable(country,1),foreignTable(country,2));
    const tiers=Object.entries(state.flg).filter(([key,L])=>key.startsWith(country+'|')&&L.ids.length).map(([key])=>Number(key.split('|').at(-1))).sort((a,b)=>a-b);
    const lower=cc==='ROU'?lowerMoves(d=>foreignTable(country,d),state.flg[flgKey(country,2)].split):tiers.length>2?planLowerPyramidGlobal(d=>foreignTable(country,d),tiers,[...up,...down]):null;
    mv[country]={down,up,playoff,extra:lower?.moves||[]};
    if(lower?.playoff)mv[country].lowerPlayoff=lower.playoff;
  });
  return mv;
}
function growForeign(){}

// Lotul unui club fictiv preluat: 22 de jucători în jurul forței clubului.
function squadAt(level){
  const plan = [['P',3],['F',7],['M',7],['A',5]], out = [];
  for (const [pos,n] of plan) for (let i=0;i<n;i++){ const p = makePlayer(pos, clamp(level + ri(-9, 3) + (i === 0 ? 3 : 0), 40, 88), ri(18, 33)); p.cy = ri(1,4); out.push(p); }
  return out;
}
// Datele de start ale unui club fictiv, după divizie și forță.
function clubStart(div, str){
  if (div === 2) return {budget:300000 + Math.max(0, str-50)*60000, fans:1500 + Math.max(0, str-50)*400, capacity:4000 + Math.max(0, str-50)*600, trainingLvl:1, academyLvl:0, scoutLvl:1, ticketPrice:12};
  return {budget:Math.round((1500000 + Math.max(0, str-62)*900000)/100000)*100000, fans:6000 + Math.max(0, str-62)*1500, capacity:9000 + Math.max(0, str-62)*1800,
          trainingLvl: str >= 70 ? 3 : 2, academyLvl: str >= 70 ? 2 : 1, scoutLvl: str >= 70 ? 2 : 1, ticketPrice:22};
}
function createCareerBase177(name, takeover, foundDivision=2){
  if(!takeover&&LEGACY_BRANDS[hashHue(name)])name=LEGACY_BRANDS[hashHue(name)];
  let id=1,userDiv=2,userStr=null;
  const tiers=Object.fromEntries(domesticDivs().map(d=>[d,leagueRatings(WORLD.find(x=>x[0]===activeCountry),d)]));
  if(takeover){const match=Object.entries(tiers).find(([d,list])=>list.some(x=>x[0]===name));if(!match)throw Error('Club necunoscut');userDiv=+match[0];const list=match[1],i=list.findIndex(x=>x[0]===name);userStr=list[i][1];list.splice(i,1);}
  else{userDiv=selectedChallenge==='zero'?domesticDivs().at(-1):domesticDivs().includes(+foundDivision)?+foundDivision:domesticDivs().at(-1);tiers[userDiv].pop();}
  const foundLevel=userDiv===4?DIVS[4].avg-2:Math.max(40,DIVS[userDiv].avg-5);
  const cs = takeover ? clubStart(userDiv, userStr) : userDiv!==2?{...clubStart(userDiv,foundLevel),ticketPrice:DIVS[userDiv].ref}:{budget:500000, fans:1500, capacity:3000, trainingLvl:1, academyLvl:0, scoutLvl:1, ticketPrice:12};
  state = {
    v:2, edition:12, world2917:worldMode2917, ...(creating2917?{competitionRulesVersion:1,expansionRulesVersion:1,deepPyramidVersion:1}:{}), country:activeCountry, difficulty:chosenDifficulty, namesFixed:true, season:1, week:0, rs:(Math.random()*4294967296)>>>0, oround:{},
    teams:[
      {id:0, name, str:null, div:userDiv},
      ...Object.entries(tiers).flatMap(([d,list])=>list.map(([name,str])=>({id:id++,name,str,bias:ri(+d>2?-3:-4,+d>2?3:4),div:+d})))
    ],
    club:{budget:cs.budget, fans:cs.fans, capacity:cs.capacity, stadiumLvl:1, trainingLvl:cs.trainingLvl, ticketPrice:cs.ticketPrice, academyLvl:cs.academyLvl, scoutLvl:cs.scoutLvl,
          tactic:'echilibrat', formation:'4-4-2', focus:'echilibrat', manual:false, lineup:[], sponsor:null},
    squad: takeover ? squadAt(userStr) : userDiv!==2?squadAt(foundLevel):startingSquad(), takeover: !!takeover,
    last:null, finLog:[], history:[], seasonOver:false, lastSeason:null, ss:emptySS(), form:[], results:[], wfix:true,
    youth:[], trophies:[], rec:emptyRec(), live:null, liveResult:null, board:{conf:startingProfileLW31(selectedChallenge,chosenDifficulty).conf, obj:null}, fired:false, honours:[], inbox:[], offers:[], stepN:0, loans:[], v4:true, v5:true, v6:true, v7:true, v9:true, v10:true
  };
  state.managerCareer={name:chosenManager||'Manager',rep:startingProfileLW31(selectedChallenge,chosenDifficulty).rep,clubs:[{club:name,country:activeCountry,from:1}],honours:[],dismissals:0}; state.coef = initCoef();
  state.club.staff = {secund:0, fizic:0, portari:0, psiholog:0, contracte:0, finante:0, media:0};
  Object.assign(state.club, {vip:0, shop:0, seasonTix:false, stN:0, fanbase:cs.fans, seasonStart:cs.budget});
  if (takeover && BIG_CLUBS.includes(name)) state.club.fanbase = cs.fans * 8;   // cluburile mari au suporteri în toată țara
  state.teams.forEach(t => {t.cc=activeCode();t.country=activeCountry;if(t.id!==0){t.money=clubStart(t.div,t.str).budget;t.anchor=t.str;}});
  state.tut = {}; state.ach = {};
  state.foreign = makeForeign();
  state.fictional=true; [...state.teams,...state.foreign].forEach(aiInit);
  state.teams.forEach(t => { if (BIG_CLUBS.includes(t.name)) t.big = true; });   // cluburile cu patroni bogați
  [...state.teams,...state.foreign].forEach(t=>{if(t.id!==0)genAISquad(t);});
  state.flg = buildForeignLeagues();
  state.market = genMarket(userDiv);
  state.fixtures = makeAllFixtures();
  state.table = emptyTable();
  // primul sezon: participanții români sunt cei mai puternici trei din Liga 1
  const roOrder = state.teams.filter(t => t.div===1).sort((a,b)=>strOf(b.id)-strOf(a.id)).map(t=>t.id);
  state.euro = buildEuro(allocateEuro(roOrder, null, null));
  state.cup = buildCup();
  state.board.obj = makeObjective();
  pickRival();
  for(const k of EU_KEYS)for(const id of state.euro.comps[k].teams)if(id!==0)creditAI178(T(id),EU[k].part); const k=userComp(); if(k)logFin(`${EU[k].short}: prima de participare`,{eu:EU[k].part});
  aiWindow("summer"); save();
}
// Sloturi locale; slotul 1 păstrează cheia veche pentru compatibilitate.
const SLOT_KEY = 'manager-fotbal-slot';
let slot = 1; try{ slot = +localStorage.getItem(SLOT_KEY) || 1; }catch(_){}
// MON-03: local slots. Existing premium careers stay readable even after demo resets.
const CAREER_SLOTS_MON03=Object.freeze([1,2,3,4,5,6]);
function slotAllowedMON03(n,creating=false){
 if(!CAREER_SLOTS_MON03.includes(n))return false;
 if(n<=3||!creating)return true;
 return !!globalThis.MFStudio?.hasAdvanced?.();
}
function visibleSlotsMON03(){return CAREER_SLOTS_MON03.filter(n=>slotAllowedMON03(n,true)||slotInfo(n)||saveFailures176.has(n)||saveDeleting2915.has(n));}
function destinationSlotsMON03(){return CAREER_SLOTS_MON03.filter(n=>slotAllowedMON03(n,true)||!!slotInfo(n));}
if(!CAREER_SLOTS_MON03.includes(slot))slot=1;
const slotKey = n => n === 1 ? SAVE_KEY : `${SAVE_KEY}-s${n}`;
let noSave = false;
let saveError=false;
function save(){evaluate171();if(state?.mfChallenge04&&!suspend171)globalThis.MFChallenges?.observe(state,totalDebt27());if(!state||noSave)return;persistCareer();}
const slotSummaries176=new Map();
function summarizeSlot176(s){
  const first=s.teams[0];
  const name=typeof mfSlotName2913==='function'?mfSlotName2913(s,first.name):(!s.fictional&&s.takeover?(LEGACY_BRANDS[hashHue(first.name)]||first.name):first.name);
  return {country:s.country||'România',name,season:s.season,div:first.div,budget:s.club.budget};
}
function slotInfo(n){
  try{
    const pending=savePending176.get(n)||saveSnapshots177.get(n)||saveFailedRefs176.get(n);
    if(pending)return summarizeSlot176(pending.ref);
    const raw=readSlot(n);
    if(!raw){slotSummaries176.delete(n);return null;}
    const cached=slotSummaries176.get(n);
    if(cached?.raw===raw)return cached.summary;
    const packed=JSON.parse(raw);
    const summary=summarizeSlot176(packed?.format==='MF177'?packed.data:packed);
    slotSummaries176.set(n,{raw,summary});
    return summary;
  }catch(_){return null;}
}
function prepareLoadedCareer176(s){
  if(!s||s.v!==2)return null;
  if(!s.wfix){
    s.squad.forEach(p=>{p.wage=Math.max(500,Math.round(p.value/150*0.6/100)*100);});
    s.wfix=true;
  }
  return s;
}
function load(n){
  try{
    const raw=readSlot(n||slot);
    return raw?prepareLoadedCareer176(parseCareer177(raw)):null;
  }catch(_){return null;}
}
// Salvările de dinainte de cupele europene primesc competițiile din sezonul curent, recuperând rundele deja trecute.
function migrateBase177(){
  const S = state, c = S.club; configureCountry(S.country||'România');
  for(const f of S.finLog||[]){if(/^Distribuție către proprietar/.test(f.label||'')&&f.upkeep&&!f.owner){f.owner=f.upkeep;f.upkeep=0;}}
  if (c.academyLvl === undefined){ c.academyLvl = 0; c.scoutLvl = 1; }
  S.inbox = S.inbox || []; S.offers = S.offers || []; S.stepN = S.stepN || 0; S.loans = S.loans || [];
  if (!S.v6 && S.teams && S.table){   // versiunea 6: toate campionatele Europei și formatul modern al cupelor
    S.v6 = true; S.v4 = true;
    const roHist = S.coef && S.coef.hist ? S.coef.hist['România'] : null;
    S.foreign = makeForeign();
    S.coef = initCoef(roHist);
    S.flg = buildForeignLeagues(); playForeignUpTo(S.seasonOver ? 99 : S.week);
    const order = sortedTable(1).map(t => t.id);
    if (!S.cup){ S.cup = buildCup(); }
    if (!S.cup.stages){ S.cup.stages = ['r16','qf','sf','f']; S.cup.after = [3,6,9,13]; S.cup.byes = []; }
    S.euro = buildEuro(allocateEuro(order, S.cup.winner, null, S.seasonOver));
    if (S.seasonOver){ while (!euroDone()){ playEuroRound(S.euro.round); S.euro.round++; } } else euroCatchUp();
    if (S.seasonOver && S.lastSeason){
      S.lastSeason.roOrder = order; S.lastSeason.cupW = S.cup.winner;
      S.lastSeason.foreignRank = Object.fromEntries(COUNTRIES.map(([cn]) => [cn, foreignTable(cn, 1).map(x => x.id)]));
      S.lastSeason.fmoves = foreignMoves();
    }
    S.offers = S.offers.filter(o => o.club < 100);
    S.inbox.forEach(m => { if (m.link && m.link.team >= 100) m.link = null; });
    S.inbox.unshift({season:S.season, week:S.week, text:`Toate cele ${COUNTRIES.length} de campionate din Europa sunt acum în joc, cu cluburi fictive (iar în Anglia, Spania, Italia, Germania și Franța și liga a doua). Cupele europene au formatul modern: 36 de echipe, fază ligă, play-off și eliminatorii tur-retur.`, kind:'board', unread:true, link:{tab:'liga'}});
  }
  c.staff = Object.assign({secund:0, fizic:0, portari:0, psiholog:0, contracte:0, finante:0, media:0}, c.staff || {});
  // mesajele vechi (dinainte de v4.2) nu aveau legături: le deducem din text și din tipul mesajului
  const KIND_LINK = {offer:{tab:'piata'}, board:{tab:'club'}, ach:{tab:'club', sub:'istoric'}, aca:{tab:'lot'}, con:{tab:'lot'}, med:{tab:'lot'}, mor:{tab:'lot'}};
  const people = [...S.squad, ...(S.youth||[])];
  S.inbox.forEach(m => { if (m.link !== undefined) return;
    const pl = people.find(x => m.text && m.text.includes(x.name)), tm = !pl && (S.teams||[]).find(t => t.id !== 0 && m.text && m.text.includes(t.name));
    m.link = pl ? {player:pl.id} : tm ? {team:tm.id} : (KIND_LINK[m.kind] || null); });
  migrateBrand(S); repairNames(S);
  // v10: salariile vedetelor nu mai cresc cu 0,4% din valoare; contractele prea mari din salvările vechi se reduc
  if (!S.v10 && S.squad){ S.v10 = true; const before = S.squad.reduce((t,p) => t + p.wage, 0);
    S.squad.forEach(p => { const cap = Math.round(marketWage(p) * 1.3 / 100) * 100; if (p.wage > cap) p.wage = cap; });
    const after = S.squad.reduce((t,p) => t + p.wage, 0);
    if (before - after > 1000) S.inbox.unshift({season:S.season, week:S.week, text:`Am reechilibrat salariile: un jucător de top nu mai cere 0,4% din valoarea lui pe săptămână, ci mult mai puțin (de exemplu ~210.000 € la o valoare de 90 mil. €). Contractele tale prea mari au fost aduse la nivelul nou: salariile lotului scad de la ${money(before)} la ${money(after)} pe săptămână.`, kind:'board', unread:true, link:{tab:'lot'}}); }
  // v9: prețul biletului nu mai poate fi „ascuns” sus; un preț exagerat din salvările vechi e adus la cel mai bun preț
  if (!S.v9 && S.teams){ S.v9 = true;
    if (c.ticketPrice > 1.8 * DIVS[myDiv()].ref){ const old = c.ticketPrice; c.ticketPrice = bestPrice();
      S.inbox.unshift({season:S.season, week:S.week, text:`Am corectat calculul vânzării de bilete: la prețuri foarte mari stadionul se golește, iar încasările scad. Prețul tău de ${old} € a fost mutat la ${c.ticketPrice} €, cel care aduce acum cei mai mulți bani. Îl poți schimba din Club.`, kind:'board', unread:true, link:{tab:'club'}}); } }
  if (c.vip === undefined){ c.vip = 0; c.shop = 0; c.seasonTix = false; c.stN = 0; }
  if (!TACTICS[c.tactic]) c.tactic = 'echilibrat';
  [...S.squad, ...(S.youth||[]), ...(S.market||[])].forEach(p => { if (!p.at) p.at = makeAttrs(p.pos); });
  S.teams.forEach(t => { if (t.id !== 0 && t.money === undefined) t.money = t.div === 1 ? ri(2000,6000)*1000 : ri(300,1000)*1000; });
  if (!S.coef){
    S.coef = initCoef();
    ALL_COUNTRIES().forEach(cn => S.coef.cur[cn] = {pts:0, n:0});
    if (S.euro) EU_KEYS.forEach(k => S.euro.comps[k].teams.forEach(id => S.coef.cur[countryOf(id)].n++));
  }
  S.squad.forEach(p => { if (p.cy === undefined) p.cy = ri(1,3); if (p.mor === undefined) p.mor = 70; if (p.fit === undefined) p.fit = 100; if (p.inj === undefined) p.inj = 0; });
  S.youth = S.youth || []; S.trophies = S.trophies || []; S.honours = S.honours || []; S.rec = S.rec || emptyRec();
  if (S.live === undefined){ S.live = null; S.liveResult = null; }
  S.fired = !!S.fired;
  if (!S.board) S.board = {conf:60, obj:makeObjective()};
  if (!S.euro){
    S.foreign = makeForeign();
    const top3 = S.teams.filter(t => t.div===1 && t.id!==0).sort((a,b)=>b.str-a.str).map(t=>t.id);
    S.euro = buildEuro({CL:top3[0], EL:top3[1], ECL:top3[2]});
    euroCatchUp();
    const L = S.lastSeason;
    if (S.seasonOver && L && !L.euroQual){
      const t1 = sortedTable(1);
      L.euroQual = {CL:t1[0].id, EL:t1[1].id, ECL:t1[2].id};
      L.euWinners = EU_KEYS.map(k => ({k, w:S.euro.comps[k].winner}));
      L.euRes = null;
    }
  }
  if (S.cup && !S.cup.stages){ S.cup.stages = ['r16','qf','sf','f']; S.cup.after = [3,6,9,13]; S.cup.byes = []; }
  if (!S.cup){ S.cup = buildCup(); cupCatchUp(); }
  if (!S.tut) S.tut = {hidden:true};   // cariere vechi: ghidul e ascuns, se poate reactiva din Ghid
  if (!S.ach) S.ach = {};
  S.teams.forEach(t => { if (t.id !== 0 && !t.sq) genAISquad(t); });
  if(S.euro)for(const k of EU_KEYS)for(const id of S.euro.comps[k].teams)if(id>=100)ensureSq(T(id));
  if (!S.flg){ S.flg = buildForeignLeagues(); playForeignUpTo(S.week); }
  if (S.club.focus === undefined) S.club.focus = 'echilibrat';
  if (S.club.fanbase === undefined){ S.club.fanbase = S.club.fans; const cap = Math.round(S.club.capacity*1.2); if (S.club.fans > cap){ S.club.fans = cap; } }
  [...S.squad, ...(S.youth||[])].forEach(p => { if (p.pers === undefined) p.pers = pickPers(); });
  if (S.rival === undefined) pickRival();
  if (!S.v4){   // versiunea 4: forța din loturi, nume pe țări, campionate străine de 8 echipe, cluburi mari
    S.v4 = true;
    if (!S.teams.some(t => t.big)){ const d1 = S.teams.filter(t => t.id && t.div === 1).sort((a,b) => b.str - a.str); d1.slice(0,2).forEach(t => t.big = true); }
    S.foreign.forEach(t => { (t.sq || []).forEach(p => p.name = randName(t.cc)); });
    [...S.teams, ...S.foreign].forEach(t => { if (t.id !== 0){ const target = t.str; if (t.base === undefined) t.base = target; syncAISquad(t); t.base += target - t.str; syncAISquad(t); } });
    const n0 = S.foreign.length; growForeign(S);
    if (S.foreign.length > n0){ S.flg = buildForeignLeagues(); playForeignUpTo(S.week); }
  }
  [...S.teams,...S.foreign].forEach(aiInit);
  for(const p of [...S.squad,...S.youth,...S.market,...S.loans.map(l=>l.p),...S.teams.flatMap(t=>t.sq||[]),...S.foreign.flatMap(t=>t.sq||[])]){const id=parseInt(String(p.id).slice(1),36);if(Number.isFinite(id))uidCounter=Math.max(uidCounter,id+1);}
  S.aiTransfers=S.aiTransfers||[]; S.aiTransfersTotal=S.aiTransfersTotal||0;
  if(!S.aiWindowKey&&S.week===0)aiWindow("summer");
  upgradeE12(S); save();
}
function hasOldSave(){ try{ return !!localStorage.getItem(OLD_KEY); }catch(e){ return false; } }

// ---------- Forța echipei ----------
// Ratingul din meci: ratingul de bază, plus moralul (−3…+2), minus oboseala (sub 75% formă fizică).
const moraleMod = p => { const m = p.mor ?? 70; return m >= 80 ? 1 : m >= 60 ? 0 : m >= 40 ? -1 : -3; };
const fatigueMod = p => { const f = p.fit ?? 100; return f >= 75 ? 0 : -Math.ceil((75 - f)/6); };
const effOvr = p => p.ovr + moraleMod(p) + fatigueMod(p);
function fillXI(pool, N, xi, used){
  pool = pool.filter(p => !p.inj&&!p.ban);   // accidentații nu pot juca
  for (const pos of ['P','F','M','A']){
    pool.filter(p=>p.pos===pos && !used.has(p.id)).sort((a,b)=>effOvr(b)-effOvr(a)).slice(0, Math.max(0, N[pos]-xi[pos].length))
      .forEach(p => { xi[pos].push({p, eff:effOvr(p)}); used.add(p.id); });
  }
  for (const pos of ['P','F','M','A']){
    while (xi[pos].length < N[pos]){
      const rest = pool.filter(p=>!used.has(p.id)).sort((a,b)=>effOvr(b)-effOvr(a));
      if (!rest.length) break;
      const p = rest[0]; used.add(p.id);
      xi[pos].push({p, eff:Math.round(effOvr(p) * (pos==='P' ? 0.5 : 0.8)), off:true});
    }
  }
}
function bestXI(squad){return arrange22(squad);}
const avgEff = a => a.length ? a.reduce((s,x)=>s+x.eff,0)/a.length : 30;
// Abaterea medie a unui atribut pe un grup de titulari (de exemplu, cât de rapizi sunt față de ratingul lor).
const attrEdge = (list, k) => list.length ? list.reduce((s,x) => s + ((x.p.at || {})[k] || 0), 0) / list.length : 0;
function teamPower(squad, tactic, selectedXi=null){
  const xi = selectedXi||bestXI(squad), t = tc22().profile?TACTICS.echilibrat:(TACTICS[tactic] || TACTICS.echilibrat), f = FORMATIONS[state.club.formation]||FORMATIONS['4-4-2'], st = state.club.staff || {};
  let att = 0.6*avgEff(xi.A) + 0.4*avgEff(xi.M) + t.att + f.att;
  let def = 0.55*avgEff(xi.F) + 0.3*avgEff(xi.P) + 0.15*avgEff(xi.M) + t.def + f.def;
  att += clamp(attrEdge(xi.A, 'FIN')*0.3, -2, 2);           // atacanți buni la finalizare
  def += clamp(attrEdge(xi.F, 'MAR')*0.3, -2, 2);           // fundași buni la marcaj
  if (t.key === 'VIT') att += clamp(attrEdge([...xi.A, ...xi.M], 'VIT')*0.5, -3, 3);   // contraatacul cere viteză
  if (t.key === 'PAS') att += clamp(attrEdge(xi.M, 'PAS')*0.5, -3, 3);                 // posesia cere pase bune
  att += 0.25*se(st.secund) + trainBonus()+staffBonusRC5("ofensiv",st.ofensiv)/20; def += 0.25*se(st.secund) + 0.25*se(st.portari) + trainBonus()+staffBonusRC5("defensiv",st.defensiv)/20;    // staff tehnic
  const tune=tacticalEffects22(xi);return {att:att+tune.att, def:def+tune.def, xi,tactical:tune};
}
// No country-specific continental power boost.

const BIG_CAP = 85;   // plafonul cluburilor mari (celelalte: 77)
function power(id, euro){
  if (id === 0) return teamPower(state.squad, state.club.tactic,u1MatchXI());
  const rb = !euro && id === state.rival && state.rivalBoost ? state.rivalBoost : 0;
  const t = T(id), b = t.bias || 0;
  const att = t.att ?? t.str, def = t.def ?? t.str;   // din lot, pentru cluburile românești
  const fm = t.fm || 0, mod=aiModifiers(t);
  return {s1Team:id,att:att + b + rb + fm + mod.att + rf(-2,2), def:def - b + rb + fm + mod.def + rf(-2,2)};
}

// ---------- Simularea meciului ----------
// Golurile urmează o distribuție Poisson. Media depinde de atacul meu minus apărarea lor.
// home: true = acasă, false = deplasare, null = teren neutru (finala europeană).
function poisson(l){ const L=Math.exp(-l); let k=0, p=1; do{ k++; p*=rng(); }while(p>L); return k-1; }
const awayOf = home => home === null ? null : !home;
// cât de mult contează diferența de forță: la 20, o echipă cu 10 puncte mai slabă mai câștigă cam un meci din șapte
const GOAL_SCALE = 22;
// În Europa diferențele contează ceva mai mult: echipele mici trec rar de optimi, ca în realitate.
const EU_GOAL_SCALE = 24;
let goalScale = GOAL_SCALE;
function e23ExpectedGoals(att,def,home,scale){return clamp(1.3*Math.exp((att-def)/scale)*(home===null?1:home?1.12:.9),.15,4.5);}
function expectedGoals(att,def,home){return e23ExpectedGoals(att,def,home,goalScale);}
function simMatch(h, a, neutral){
  const hh = neutral ? null : true;
  const hs=s1FastSide(h),as=s1FastSide(a);const r=[poisson(expectedGoals(hs.power.att,as.power.def,hh)),poisson(expectedGoals(as.power.att,hs.power.def,awayOf(hh)))];for(const [i,x] of [hs,as].entries())if(x.t)s1Commit(x.t,x.plan.minutes,x.plan.starters,x.plan.substitutions,false,[],s1BResult(r[i],r[1-i]));return r;
}
function pickW(pool, exclude){
  const list = pool.filter(x => x[0] !== exclude), total = list.reduce((s,x)=>s+x[1],0);
  let r = rng()*total;
  for (const [p,w] of list){ r -= w; if (r <= 0) return p; }
  return list.length ? list[list.length-1][0] : null;
}
function scorers(xi, goals){
  const ws = {P:0.05, F:0.5, M:1.4, A:3}, wa = {P:0.1, F:0.7, M:2, A:1.2}, ps = [], pa = [];
  for (const pos in xi) xi[pos].forEach(x => { ps.push([x.p, ws[pos]]); pa.push([x.p, wa[pos]]); });
  const out = [];
  for (let g=0; g<goals; g++){
    const s = pickW(ps, null);
    out.push({s, a: rng() < 0.75 ? pickW(pa, s) : null});
  }
  return out;
}
function buildStats(my, op, oppId, home, mg, og){
  const xgM = expectedGoals(my.att, op.def, home), xgO = expectedGoals(op.att, my.def, awayOf(home));
  const poss = clamp(Math.round(50 + (avgEff(my.xi.M) - T(oppId).str)*1.2 + (TACTICS[state.club.tactic].poss || 0) + rf(-4,4)), 25, 75);
  const sh = (g,xg) => Math.max(g+1, poisson(xg*9));
  const sM = sh(mg,xgM), sO = sh(og,xgO);
  const oM = Math.min(sM, mg + poisson(xgM*1.8)), oO = Math.min(sO, og + poisson(xgO*1.8));
  const cM = poisson(Math.max(1, 4 + (poss-50)/8)), cO = poisson(Math.max(1, 4 - (poss-50)/8));
  return {poss:[poss,100-poss], xg:[xgM,xgO].map(x=>Math.round(x*10)/10), shots:[sM,sO], on:[oM,oO], corners:[cM,cO]};
}
function ratePlayers(xi, goalsList, mg, og){
  const res = mg>og ? 0.4 : mg<og ? -0.4 : 0, lvl = DIVS[myDiv()].avg;
  let best = null;
  for (const pos in xi) for (const x of xi[pos]){
    const p = x.p, g = goalsList.filter(e=>e.s===p).length, a = goalsList.filter(e=>e.a===p).length;
    let r = 6.3 + rf(-0.6,0.6) + res + (x.eff - lvl)*0.03 + g*0.8 + a*0.4;
    if (pos==='P' || pos==='F') r += og===0 ? 0.5 : -0.15*og;
    r = Math.round(clamp(r, 4, 10)*10)/10;
    p.st.apps++; p.st.rsum += r; p.st.goals += g; p.st.ast += a;
    if (state.rec){   // recordurile clubului, pe toată istoria
      const R = state.rec.sc[p.id] || (state.rec.sc[p.id] = {name:p.name, goals:0, apps:0});
      R.apps++; R.goals += g;
    }
    if (!best || r > best.r) best = {name:p.name, r};
  }
  return best;
}
// Detaliile meciului meu: marcatori, statistici, note.
// Detaliile meciului meu. lr = rezultatul jucat pe reprize (dacă există), altfel se simulează direct.
// Golgheterii campionatelor românești: golurile echipelor AI se împart jucătorilor după post și rating.
function addScorer(div, teamId, p, k){
  const S = state; S.scorers = S.scorers || {1:{}, 2:{}};
  const box = S.scorers[div] || (S.scorers[div] = {});
  const r = box[p.id] || (box[p.id] = {name:p.name, pos:p.pos, team:teamId, goals:0});
  r.goals += k; r.team = teamId;
}
const SCORE_W = {A:6, M:2, F:0.6, P:0.02};
function creditGoals(div, id, n){
  if (!n || id === 0) return;
  const sq = (T(id).sq || []).filter(p => !p.inj);
  if (!sq.length) return;
  const w = sq.map(p => (SCORE_W[p.pos] || 1) * Math.pow(p.ovr/70, 7)), tot = w.reduce((a,b)=>a+b, 0);
  for (let g=0; g<n; g++){ let x = rng()*tot, i = 0; while (i < sq.length-1 && (x -= w[i]) > 0) i++; addScorer(div, id, sq[i], 1); }
}
function buildMine(h, a, ph, pa, gh, ga, neutral, lr){
  const isDerby = !neutral && state.rival !== undefined && (h === 0 ? a : h) === state.rival && (state.teams[state.rival] || {}).div === myDiv() && !state.euro.pending && !state.cup.pending;
  const myXi = lr?.parts?.length ? liveXi(lr.parts) : (h===0 ? ph : pa).xi;
  const myGoals = h===0 ? gh : ga, oppGoals = h===0 ? ga : gh;
  let goalsList, events;
  if (lr){
    const byId = id => id ? state.squad.find(p => p.id===id) || null : null;
    goalsList = lr.goals.filter(g=>g.us).map(g => ({s:byId(g.s), a:byId(g.a)}));
    events = lr.goals.map(g => ({min:g.min,us:g.us,name:g.sName,ast:g.aName,pid:g.s,aid:g.a})).sort((x,y)=>x.min-y.min);
  } else {
    goalsList = scorers(myXi, myGoals);
    events = [
      ...goalsList.map(g => ({min:ri(1,90), us:true, name:g.s?.name||'Autogol advers', ast:g.a ? g.a.name : null})),
      ...Array.from({length:oppGoals}, () => ({min:ri(1,90), us:false, name:oppScorerName(h===0 ? a : h)}))
    ].sort((x,y)=>x.min-y.min);
  }
  const home = neutral ? null : h===0;
  const mine = {h, a, gh, ga, home, events, myGoals, oppGoals, derby:isDerby};
  mine.xiIds = Object.values(myXi).flat().map(x => x.p.id);
  mine.stats = lr?.parts?.length ? sumSegments(lr.parts) : buildStats(h===0 ? ph : pa, h===0 ? pa : ph, h===0 ? a : h, home, myGoals, oppGoals);
  mine.parts=lr?.parts||[];if(lr?.interventions23)mine.interventions23=lr.interventions23;if(lr?.mode23)mine.mode23=true; if(mine.parts.length){mine.minutes={};for(const part of mine.parts)for(const id of part.ids)mine.minutes[id]=(mine.minutes[id]||0)+(part.playerMinutes?.[id]??part.minutes);mine.cards=mine.parts.flatMap(p=>p.cards||[]);}
  mine.motm = ratePlayers(myXi, goalsList.filter(g => g.s), myGoals, oppGoals);
  mine.res = myGoals > oppGoals ? 'w' : myGoals === oppGoals ? 'd' : 'l';
  mine.comm = lr ? lr.comm.slice() : fullComm(h, a, events, myXi);
  if(lr?.parts?.length)s1Detailed(T(h===0?a:h),lr,s1BResult(oppGoals,myGoals));afterUserMatch(mine); applyDiscipline(mine);
  return mine;
}
// După fiecare meci al meu: titularii obosesc, ceilalți se refac; accidentări; moralul după minute și rezultat.
function afterUserMatch(m){s1BUserAfter(m);}
// Căsuța de mesaje
// Fiecare mesaj primește o legătură: spre jucătorul despre care e vorba, spre un club sau spre ecranul unde poți acționa.
function autoLink(text, kind){
  const S = state;
  if (kind === 'ach') return {tab:'club', sub:'istoric'};
  if (kind === 'board') return {tab:'club', sub:'general'};
  if (kind === 'press' && S.press) return {tab:'mesaje'};
  const pool = [...S.squad, ...(S.youth||[]), ...(S.loans||[]).map(l => l.p)];
  const p = pool.filter(x => text.includes(x.name)).sort((a,b) => b.name.length - a.name.length)[0];
  if (p) return {player:p.id};
  if ((S.market||[]).some(x => text.includes(x.name)) || /fereastra|Fereastra|Licitație|semnat cu/.test(text)) return {tab:'piata'};
  const team = [...S.teams, ...S.foreign].filter(t => t.id !== 0 && text.includes(t.name)).sort((a,b) => b.name.length - a.name.length)[0];
  if (team) return {team:team.id};
  if (['aca','con','med','mor'].includes(kind)) return {tab:'lot'};
  return null;
}
