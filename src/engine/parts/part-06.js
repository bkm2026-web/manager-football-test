const facUpkeep = l => l > 0 ? Math.round(1000 * Math.pow(2.5, l - 1)) : 0;   // 1.000 / 2.500 / 6.250 / 15.600 / 39.000 € pe etapă
const trainingCost = c => facCost(c.trainingLvl + 1);
// baza de nivel 4–5 ajută puțin și meciurile (pregătire mai bună): +0,5 / +1
const trainBonus = () => Math.max(0, (state.club.trainingLvl || 1) - 3) * 0.35;
function sponsorOffers(fans){
  const D = DIVS[myDiv()], fb = fbPower(), b = D.spBase + fb*18, sf = (1 + 0.05*stLvl('finante')) * prestige() * (1+(state.club.commercialGrowth178||0)), r = x => Math.round(x*sf/100)*100;   // fanbase-ul ridică toate ofertele
  return [
    {type:'fix',      name:'Banca Cetății',  label:'Sumă fixă',         weekly:r(b + fans*3.6),      win:0,              top3:0,      top5:0},
    {type:'victorii', name:'Energia Sud',    label:'Bonus pe victorie', weekly:r(b*0.75 + fans*1),   win:r(b + fans*5),  top3:0,      top5:0},
    {type:'clasare',  name:'Auto Carpatica', label:'Bonus pe clasare',  weekly:r(b*0.75 + fans*2),   win:0,              top3:D.top3, top5:D.top5}
  ];
}
function offerText(o){
  if (o.type==='fix') return `${money(o.weekly)} pe etapă, garantat.`;
  if (o.type==='victorii') return `${money(o.weekly)} pe etapă plus ${money(o.win)} la fiecare victorie în campionat.`;
  return `${money(o.weekly)} pe etapă plus ${money(o.top3)} pentru top 3 sau ${money(o.top5)} pentru locurile 4–5.`;
}
// Prestigiul clubului (ultimele 10 sezoane): titluri, trofee și parcursuri europene; înmulțește ofertele sponsorilor, până la ×3.
function prestige(){
  const H = (state.history || []).slice(0, 10);
  const titles = H.filter(h => h.div === 1 && h.pos === 1).length;
  const top5=H.filter(h=>h.div===1&&h.pos>1&&h.pos<=5).length;
  const euW = H.filter(h => h.eu && h.eu.stage === 'w').length;
  const euDeep = H.filter(h => h.eu && ['qf','sf','f'].includes(h.eu.stage)).length;
  return 1+Math.min(.85,.035*titles+.025*top5+.16*euW+.055*euDeep);
}
function ensureSponsor298(){
 const S=state,c=S.club;if(c.sponsor||S.seasonOver)return false;
 c.sponsor={...sponsorOffers(c.fans)[0]};c.sponsorAuto298={season:S.season,week:S.week};
 const d=delegation241();if(d)d.pending=d.pending.filter(p=>p.task!=='sponsor');
 inbox('Sponsor automat: '+c.sponsor.name+' · '+money(c.sponsor.weekly)+' pe etapă. Contractul fix protejează veniturile rămase din sezon.','board',{tab:'club',sub:'sponsor'});return true;
}
function sponsorIncome(c){ return c.sponsor ? c.sponsor.weekly : 0; }
// Creșterea fanilor încetinește pe măsură ce clubul se apropie de plafonul diviziei (10.000 în Liga 2, 30.000 în Liga 1);
// scăderile se aplică întregi.
// Două tipuri de fani: cei care vin la stadion (cel mult cu 20% peste capacitate) și fanbase-ul, adică toți suporterii
// clubului, din țară și din afară. Fanii câștigați când stadionul e deja plin trec în fanbase, care crește până la 10 milioane.
const FANBASE_MAX = 10000000;
const fanCap = () => Math.round(state.club.capacity * 1.5);
function fanMul(m){
  const c = state.club;
  if (c.fanbase === undefined) c.fanbase = c.fans;
  if (m < 1){
    c.fans = Math.max(c.fanFloor176??=Math.max(100,Math.round(c.fans*.45)),Math.round(c.fans * (1-(1-m)*.35)));
    c.fanbase = Math.max(c.fans, Math.round(c.fanbase * (1 - (1 - m) * 0.12)));   // fanbase-ul scade mai încet
    return;
  }
  const gain = c.fans * (m - 1) * (myDiv() === 1 ? 1 : 0.7);
  const room = Math.max(0, fanCap() - c.fans), toFans = Math.min(gain, room);
  c.fans = Math.round(c.fans + toFans);
  const overflow = gain - toFans;
  c.fanbase = Math.min(FANBASE_MAX, Math.max(c.fans, Math.round(c.fanbase + overflow*3 + c.fanbase*(m - 1)*0.15)));
}
// Fanbase-ul aduce bani prin sponsori și magazin; efectul crește cu rădăcina pătrată, ca să nu explodeze.
const fbPower = () => Math.sqrt(Math.max(0, (state.club.fanbase || state.club.fans) - state.club.fans));
const fbText = n => n >= 1e6 ? `${(n/1e6).toLocaleString('ro-RO',{maximumFractionDigits:2})} mil.` : n >= 1e4 ? `${Math.round(n/1000).toLocaleString('ro-RO')} mii` : n.toLocaleString('ro-RO');
function logFin(label, f){
  const domesticBefore=masterFullActive21()?account176().domestic:null;
  if(masterFullActive21()){if(state.masterCash21!==undefined&&!masterCashValid21(state.masterCash21))throw Error("Master cash journal invalid");f=masterCapPreview21(f,domesticBefore,domesticCap176());}else f=capFin176(f,label);
  if(f.upkeep<0&&/^(Construcție:|Investiție:)/.test(label)){f.capex=f.upkeep;delete f.upkeep;}
  if(f.upkeep<0&&/^Transfer:/.test(label)){f.agent=f.upkeep;delete f.upkeep;}
  const commercial=Math.max(0,f.tickets||0)+Math.max(0,f.sponsor||0);
  const service=Math.round(commercial*commercialRate177()+Math.max(0,f.tv||0)*(myDiv()===1?(['ENG','ESP','ITA','GER','FRA'].includes(activeCode())?.08:.04):.02)+Math.max(0,f.eu||0)*.04);if(service)f.commercial=-service;
  let net = (f.tickets||0) + (f.sponsor||0) + (f.tv||0) + (f.eu||0) + (f.wages||0) + (f.upkeep||0) + (f.tax||0) + (f.transfer||0)+(f.travel||0)+(f.interest||0)+(f.loan||0)+(f.owner||0)+(f.commercial||0)+(f.capex||0)+(f.agent||0)+(f.equity||0)+(f.parachute||0);
  if(masterFullActive21()){const settlement=masterCashSettlement21(state.club.budget,f);f=settlement.flows;net=settlement.net/100;const staged={season:state.season,week:state.week,masterCash21:state.masterCash21,club:{financeYear:{...state.club.financeYear,domestic:domesticBefore+["tv","sponsor","tickets"].reduce((n,k)=>n+Math.max(0,f[k]||0),0)}}};masterCashRecord21(staged,label,settlement);masterUserDomesticRecord21(staged,domesticBefore,f);state.masterCash21=staged.masterCash21;state.club.budget=settlement.closing/100;state.club.financeYear.domestic=staged.club.financeYear.domestic;state.club.financeYear.masterDomestic21=staged.club.financeYear.masterDomestic21;}else state.club.budget += net;
  if(f.equity>0&&/^Studio Sandbox/.test(label)){
    const c=state.club, old=Number.isSafeInteger(c.mf31InjectedCapital)&&c.mf31InjectedCapital>=0?c.mf31InjectedCapital:0;
    c.mf31InjectedCapital=Math.min(Number.MAX_SAFE_INTEGER,old+Math.round(f.equity));
  }
  state.finLog.unshift({season:state.season, label, tickets:0, sponsor:0, tv:0, eu:0, wages:0, upkeep:0, tax:0, transfer:0, ...f, net}); state.cashJournal=(state.cashJournal||0)+net;state.loanNet=(state.loanNet||0)+(f.loan||0);
  state.finLog = state.finLog.slice(0, 20);
  const a=account176();recordPayroll27(a,f,label);for(const k of ['tickets','sponsor','tv','eu','parachute'])if(f[k]>0)a.revenue+=f[k];for(const k of ['wages','upkeep','travel','interest','tax','commercial','agent'])if(f[k]<0)a.costs-=f[k];a.owner-=Math.min(0,f.owner||0);a.equity+=Math.max(0,f.equity||0);a.parachute+=Math.max(0,f.parachute||0);a.commercial-=Math.min(0,f.commercial||0);a.capex-=Math.min(0,f.capex||0);a.agent-=Math.min(0,f.agent||0);a.wages-=Math.min(0,f.wages||0);a.transfer+=f.transfer||0;if(f.eu>0)a.prizes+=f.eu;
  globalThis.MFChallenges?.finance(state,f);
  const j=state?.journal171;if(j&&!suspend171){if(f.transfer>0&&/^Transfer/.test(label))peak171(j,'sale',f.transfer);if(f.loan<0&&/^Rambursare/.test(label))bump171(j,'repay');}
  return net;
}

// =========================================================
//   CUPELE EUROPENE
// =========================================================
// Clasamentul ascuns al fiecărei țări: forța plus forma sezonului (zgomot aleator).
// ---------- Coeficientul pe țară ----------
// Puncte din cupe: 2 victorie, 1 egal, +1 pentru fiecare fază eliminatorie atinsă, +2 trofeul; totalul sezonului se împarte
// la numărul de echipe ale țării. Coeficientul e suma ultimelor 3 sezoane și decide câte locuri directe are fiecare țară.
const ALL_COUNTRIES = () => [activeCountry, ...COUNTRIES.map(c => c[0])];
const countryOf = id => id >= 100 ? T(id).country : activeCountry;
const ccOf = country => WORLD.find(c=>c[0]===country)?.[1]||'ROU';
// Locurile directe după poziția în clasamentul coeficienților (indice de la 0).
function directSlots(i){
  if(i<0)return [];
  if (i < 4) return ['CL','CL','CL','CL','EL','EL','ECL'];
  if (i < 6) return ['CL','CL','CL','EL','EL','ECL'];
  if (i < 10) return ['CL','CL','EL','ECL'];
  if (i < 15) return ['EL','ECL'];
  return [];
}
const RANK_SLOTS = directSlots;
function initCoef(keepRO){
  const hist = {};
  COEF_ORDER.forEach((code, i) => {
    const country = WORLD.find(c=>c[1]===code)?.[0];
    if (!country) return;
    const v = 20 * Math.exp(-i * 0.075);
    hist[country] = [0,0,0].map(() => Math.round(v * rf(0.85, 1.15) * 10) / 10);
  });
  for(const c of ALL_COUNTRIES())hist[c]??=[0,0,0];
  if (keepRO) hist['România'] = keepRO;
  return {hist, cur:{}};
}
const coefWindowRC2 = country => (state.coef.hist[country] || []).slice(-5);
const coefTotal = country => coefWindowRC2(country).reduce((a,b)=>a+b, 0);
function coefCompareRC2(a,b){
 const delta=coefTotal(b)-coefTotal(a);if(Math.abs(delta)>1e-8)return delta;
 const aa=coefWindowRC2(a),bb=coefWindowRC2(b);
 for(let i=1;i<=5;i++){const d=(bb.at(-i)||0)-(aa.at(-i)||0);if(Math.abs(d)>1e-8)return d;}
 return ccOf(a).localeCompare(ccOf(b));
}
const coefRanking = () => [...new Set(ALL_COUNTRIES())].filter(c=>isEuropean(c)).sort(coefCompareRC2);
function coefTiers(){ const t = {}; coefRanking().forEach((c,i) => t[c] = directSlots(i)); return t; }
function addCoef(id, pts){ if (!state.coef) return; const c = state.coef.cur[countryOf(id)]; if (c) c.pts += pts; }
// Locurile României: campioana ia primul loc, câștigătoarea Cupei primul loc de Cupa Federațiilor (sau ultimul loc rămas).
function swissRouteEligible006(team){
  return !(state.competitionRulesVersion===1&&team?.cc==='SUI'&&team.name==='FC Triesenberg'&&(team.id!==0||state.takeover));
}
function roQualify(order, cupW, slots){
  const q={CL:[],EL:[],ECL:[]},used=new Set(),direct=slots||[];
  order=order.filter(id=>swissRouteEligible006(T(id)));
  const champion=order[0],reserve=champion!==undefined&&!direct.includes('CL');
  if(reserve)used.add(champion);
  for(const comp of direct){
    const cupAvailable=cupW!=null&&!used.has(cupW)&&T(cupW)&&swissRouteEligible006(T(cupW))&&countryOf(cupW)===activeCountry;
    const id=comp==='EL'&&cupAvailable?cupW:order.find(x=>!used.has(x));
    if(id===undefined)continue; used.add(id); q[comp].push(id);
  }
  return q;
}
const strOf = id => { if (id !== 0) return T(id).str; const p = teamPower(state.squad, 'echilibrat'); return (p.att+p.def)/2; };
// Alocarea celor 3 × 36 de locuri: locuri directe după coeficient, apoi „calificările”, simulate după forță plus formă:
// campioanele țărilor mai mici își dispută 6 locuri în Liga de Elită, cele care pierd coboară în Cupa Federațiilor, apoi în Cupa Orizont.
// Qualification uses one common nominal XI formula for managed and AI clubs.
// Domestic/continental live match rules are unchanged.
function qualifyingStrengthRC2(id){
 const t=T(id),sq=id===0?state.squad:t?.sq;
 if(!sq?.length)return Number.isFinite(t?.str)?t.str:40;
 const formation=id===0?state.club.formation:t.manager?.formation;
 const x=aiXI(sq,formation||'4-4-2');return (x.att+x.def)/2;
}
function allocateEuro(roOrder, cupW, foreignRank, excludeUser){
  const strengths=new Map();const strength=id=>{if(!strengths.has(id))strengths.set(id,qualifyingStrengthRC2(id));return strengths.get(id);};
  const rank = coefRanking(), lists = {CL:[], EL:[], ECL:[]}, pool = {CL:[], EL:[], ECL:[]}, used = new Set(), entrants=new Set(),qualPoints={};
  const orderOf=c=>{
    const candidates=c===activeCountry?roOrder:(foreignRank&&foreignRank[c])||foreignRanking(c);
    const order=state.expansionRulesVersion===1?[...new Set(candidates)]:candidates;
    return order.filter(id=>!(excludeUser&&id===0)&&swissRouteEligible006(T(id))
      &&(state.expansionRulesVersion!==1||(T(id)&&countryOf(id)===c)));
  };
  rank.forEach((c, i) => {
    const order = orderOf(c), direct = directSlots(i);
    if (c === activeCountry){
      const q = roQualify(order, excludeUser&&cupW===0?null:cupW, direct);
      EU_KEYS.forEach(k => q[k].forEach(id => { lists[k].push(id); used.add(id); }));
    } else direct.forEach(k => { const id = order.find(x => !used.has(x)&&(direct.includes('CL')||x!==order[0])); if (id !== undefined){ lists[k].push(id); used.add(id); } });
    const rest = order.filter(x => !used.has(x));
    if (!direct.includes('CL') && rest[0] !== undefined) pool.CL.push(rest.shift());
    const cupCandidate=c===activeCountry&&cupW!=null&&!(excludeUser&&cupW===0)&&!used.has(cupW)&&!pool.CL.includes(cupW)&&T(cupW)&&swissRouteEligible006(T(cupW))&&countryOf(cupW)===c?cupW:null;
    if(i>=15&&cupCandidate!==null){const ix=rest.indexOf(cupCandidate);if(ix>=0)rest.splice(ix,1);rest.unshift(cupCandidate);}
    if (i >= 15 && i < 30){ if (rest[0] !== undefined) pool.EL.push(rest.shift()); if (rest[0] !== undefined) pool.ECL.push(rest.shift()); }
    else if (i >= 30 && rest[0] !== undefined) pool.ECL.push(rest.shift());
  });
  for(const k of EU_KEYS)for(const id of [...lists[k],...pool[k]])entrants.add(id);
  const qual = (k, next) => {
    const need = 36 - lists[k].length, ranked = pool[k].map(id => ({id, s:strength(id) + rf(-6,6)})).sort((a,b) => b.s - a.s);
    const losers=[],ties=[];let candidates=ranked.map(x=>x.id);
    while(need>0&&candidates.length>need){const games=Math.min(candidates.length-need,Math.floor(candidates.length/2)),byes=candidates.slice(0,candidates.length-games*2),field=candidates.slice(byes.length),winners=[];for(let i=0;i<games;i++){const a=field[i],b=field[field.length-1-i],m=quickTie(a,b,strength(a),strength(b),hashHue(`${state.rs}:${state.season}:${k}:${a}:${b}`));winners.push(m.win);losers.push(m.win===a?b:a);for(const [id,pts] of [[a,m.ga>m.gb?1:m.ga===m.gb?.5:0],[b,m.gb>m.ga?1:m.ga===m.gb?.5:0]]){const cn=countryOf(id);qualPoints[cn]=(qualPoints[cn]||0)+pts;}ties.push({a:teamName(a),b:teamName(b),ga:m.ga,gb:m.gb,win:teamName(m.win),pen:m.ga===m.gb,clubA:a,clubB:b,clubWinner:m.win});}candidates=[...byes,...winners];}
    candidates.slice(0,Math.max(0,need)).forEach(id=>{lists[k].push(id);used.add(id);});losers.push(...candidates.slice(Math.max(0,need)));if(next)pool[next].push(...losers);state.qualHistory??=[];state.qualHistory.push({season:state.season,comp:k,ties});state.qualHistory=state.qualHistory.slice(-30);
  };
  const cupEntry=cupW!=null&&candidatesForCup27(cupW,lists,pool);
  qual('CL', 'EL'); qual('EL', 'ECL'); qual('ECL', null);
  // dacă tot lipsesc echipe (cazuri rare), completăm cu cele mai puternice cluburi rămase
  EU_KEYS.forEach(k => {
    if (lists[k].length >= 36) { lists[k] = lists[k].slice(0, 36); return; }
    const extra = [...state.teams,...state.foreign].filter(t => t.div===1&&isEuropean(t.country||activeCountry)&&!used.has(t.id)&&!entrants.has(t.id)&&!(excludeUser&&t.id===0)&&swissRouteEligible006(t)).sort((a,b)=>strength(b.id)-strength(a.id));
    while(lists[k].length<36&&extra.length){const t=extra.shift();lists[k].push(t.id);used.add(t.id);entrants.add(t.id);}
  });
  if(cupW!=null&&isEuropean(activeCountry)&&!(excludeUser&&cupW===0)){const key=EU_KEYS.find(k=>lists[k].includes(cupW))||null;const entry={season:state.season,club:teamName(cupW),country:activeCountry,entry:cupEntry||null,qualified:key};(state.qualAudit27??=[]).push(entry);state.qualAudit27=state.qualAudit27.slice(-100);}
  // One entrant per club, even if it falls through multiple qualifying competitions.
  for(const k of EU_KEYS)for(const id of lists[k])entrants.add(id);
  const counts={};for(const id of entrants){const cn=countryOf(id);counts[cn]=(counts[cn]||0)+1;}
  if(state.coef)state.coef.qual296={season:state.season,counts,points:qualPoints};
  return lists;
}
function buildEuro(lists){
  if (state.coef){
    state.coef.cur = {};
    ALL_COUNTRIES().forEach(c => state.coef.cur[c] = {pts:0, n:0});
    EU_KEYS.forEach(k => lists[k].forEach(id => state.coef.cur[countryOf(id)].n++));
    const q=state.coef.qual296;
    if(q?.season===state.season){for(const [cn,v] of Object.entries(state.coef.cur)){v.leagueN=v.n;v.n=Math.max(v.n,q.counts[cn]||0);v.qualPts=q.points[cn]||0;v.pts=v.qualPts;}state.coef.ruleSeason296=state.season;}
  }
  const comps = {};
  for (const key of EU_KEYS){
    const ids = lists[key].slice();
    ids.forEach(id => { if (id >= 100) ensureSq(T(id)); });
    const table = {}; ids.forEach(id => table[id] = emptyRow());
    comps[key] = {key, teams:ids, lfix:drawLeague(ids, key==='ECL'?6:8), table, po:null, r16:null, qf:null, sf:null, f:null, winner:null, results:[], userStage: ids.includes(0) ? 'l' : null};
  }
  return {comps, round:0, pending:false, fmt:6};
}
// Faza ligă: 36 de echipe, 8 meciuri fiecare (4 acasă, 4 în deplasare), adversari diferiți, fără echipe din aceeași țară.
function drawLeague(ids, rounds){
  const played=Object.fromEntries(ids.map(id=>[id,new Set()]));let fix=[];
  for(let r=0;r<rounds;r++){let match=null;for(let attempt=0;attempt<400&&!match;attempt++){
    const left=shuffle(ids),p=[];while(left.length){const a=left.shift(),j=left.findIndex(b=>!played[a].has(b)&&(attempt>=320||countryOf(a)!==countryOf(b)));if(j<0)break;p.push([a,left.splice(j,1)[0]]);}if(p.length===ids.length/2)match=p;}
    if(!match){fix=makeFixtures(shuffle(ids)).slice(0,rounds);break;}
    match.forEach(([a,b])=>{played[a].add(b);played[b].add(a);});fix.push(match);
  }
  // Orient the even-degree fixture graph along closed circuits: exact home/away balance.
  const adj=new Map(ids.map(id=>[id,[]])),edges=[];
  fix.forEach((matches,r)=>matches.forEach(([a,b],i)=>{const e={a,b,r,i,used:false};edges.push(e);adj.get(a).push(e);adj.get(b).push(e);}));
  for(const id of ids){let v=id;while(true){const e=adj.get(v).find(x=>!x.used);if(!e)break;e.used=true;const next=e.a===v?e.b:e.a;fix[e.r][e.i]=[v,next];v=next;}}
  return fix;
}
const userComp = () => state.euro && EU_KEYS.find(k => state.euro.comps[k].teams.includes(0));
const leagueTable = comp => sortRows(comp.teams, comp.table);
// Rundele: 0–7 faza ligă, 8–9 play-off, 10–11 optimi, 12–13 sferturi, 14–15 semifinale, 16 finala.
const EU_AFTER6 = [2,4,6,8,10,12,14,16,18,19,21,22,24,25,27,28,30];
const euRounds = () => 17;
const euAfter = r => Math.max(1, Math.round(EU_AFTER6[r] * seasonLen() / 30));
const twoLeg = () => true;
function koInfo(r){
  if (r < 8) return {stage:'l', leg:0};
  return [{stage:'po',leg:1},{stage:'po',leg:2},{stage:'r16',leg:1},{stage:'r16',leg:2},{stage:'qf',leg:1},{stage:'qf',leg:2},{stage:'sf',leg:1},{stage:'sf',leg:2},{stage:'f',leg:0}][r-8];
}
const isLeaguePhase = r => r < 8;
function euRoundName(r){
  if (r < 8) return `faza ligă, etapa ${r+1}`;
  const k = koInfo(r), n = {po:'play-off', r16:'optimi', qf:'sferturi', sf:'semifinale', f:'finala'}[k.stage];
  return k.leg === 1 ? `${n}, tur` : k.leg === 2 ? `${n}, retur` : n;
}
function pairsOf(comp, r){
  if (r < 8) return comp.lfix[r] || [];
  const k = koInfo(r), list = k.stage === 'f' ? (comp.f ? [comp.f] : []) : (comp[k.stage] || []);
  return list.map(m => k.leg === 2 ? [m.a, m.h] : [m.h, m.a]);   // la retur se inversează gazda
}
function userPair(r){
  const k = userComp(); if (!k) return null;
  const p = pairsOf(state.euro.comps[k], r).find(x => x.includes(0));
  return p ? {comp:k, h:p[0], a:p[1]} : null;
}
function stageBonus(comp, stage){
  if (!comp.teams.includes(0)) return;
  // Master: the recorded sporting stage is also the legacy-compatible reward receipt.
  if(masterFullActive21()){
    const order=['l','po','r16','qf','sf','f','w'];
    const next=order.indexOf(stage),previous=order.indexOf(comp.userStage);
    if(next<1)throw Error('Invalid European reward stage');
    if(previous>=next)return;
    const E=EU[comp.key],amt=E.stage[stage];
    if(amt)logFin(`${E.short}: ${STAGE_NAME[stage]}`,{eu:amt});
    comp.userStage=stage;fanMul(1.03);return;
  }
  comp.userStage = stage;
  const E = EU[comp.key], amt = E.stage[stage];
  if (amt) logFin(`${E.short}: ${STAGE_NAME[stage]}`, {eu:amt});
  fanMul(1.03);
}
const inKO = (list, id) => (list || []).some(m => m.h === id || m.a === id);
function prepareKO(comp, r){
  if (r === 7){   // după faza ligă: 1–8 direct în optimi, 9–24 în play-off, 25–36 eliminate
    const t = leagueTable(comp).map(x => x.id);
    comp.seeds = t.slice(0, 8);
    comp.po = [0,1,2,3,4,5,6,7].map(i => ({h:t[23-i], a:t[8+i]}));   // locul mai bun joacă returul acasă
    comp.seeds.forEach(id => addCoef(id, 1));
    if (comp.seeds.includes(0)) stageBonus(comp, 'r16');
    else if (inKO(comp.po, 0)) stageBonus(comp, 'po');
    return;
  }
  const k = koInfo(r);
  if (k.leg === 1) return;
  if (k.stage === 'po'){
    const w = comp.po.map(m => m.w);
    comp.r16 = comp.seeds.map((s, i) => ({h:w[7-i], a:s}));
    w.forEach(id => addCoef(id, 1));
    if (w.includes(0)) stageBonus(comp, 'r16');
  } else if (k.stage === 'r16'){
    const w = comp.r16.map(m => m.w);
    comp.qf = [[w[0],w[7]],[w[1],w[6]],[w[2],w[5]],[w[3],w[4]]].map(p => { const [h,a] = shuffle(p); return {h, a}; });
    w.forEach(id => addCoef(id, 1));
    if (w.includes(0)) stageBonus(comp, 'qf');
  } else if (k.stage === 'qf'){
    const w = comp.qf.map(m => m.w);
    comp.sf = [[w[0],w[3]],[w[1],w[2]]].map(p => { const [h,a] = shuffle(p); return {h, a}; });
    w.forEach(id => addCoef(id, 1));
    if (w.includes(0)) stageBonus(comp, 'sf');
  } else if (k.stage === 'sf'){
    const w = comp.sf.map(m => m.w);
    comp.f = {h:w[0], a:w[1]};
    w.forEach(id => addCoef(id, 1));
    if (w.includes(0)) stageBonus(comp, 'f');
  } else if (k.stage === 'f'){
    comp.winner = comp.f.w;
    addCoef(comp.winner, 2);
    if (comp.winner === 0) stageBonus(comp, 'w');
  }
}
// Joacă runda r din toate cele trei cupe. Întoarce meciul meu, dacă am jucat.
function playEuroRound(r){
  goalScale = EU_GOAL_SCALE;
  try { return playEuroRoundRaw(r); } finally { goalScale = GOAL_SCALE; }
}
function playEuroRoundRaw(r){return s1BAt(s1BEventDay("eu",r),()=>s1BEuroRaw(r));}
// Check saved fixtures before any new results, points or prize payments are applied.
function masterEuroRoundStatus21(S,r){
  let expected=0,recorded=0;
  for(const key of EU_KEYS){
    const c=S.euro.comps[key],pairs=pairsOf(c,r),results=c.results.filter(m=>m.r===r);
    expected+=pairs.length;recorded+=results.length;
    const keys=new Set(pairs.map(([h,a])=>`${h}:${a}`)),seen=new Set();
    for(const m of results){const k=`${m.h}:${m.a}`;if(!keys.has(k)||seen.has(k))return 'invalid';seen.add(k);}
  }
  return recorded===0?'new':recorded===expected?'complete':'partial';
}
function s1BEuroRaw(r){
  if(masterFullActive21()){
    const status=masterEuroRoundStatus21(state,r);
    if(status==='complete')return null;
    if(status!=='new')throw Error('Incomplete or duplicate European round; restore a consistent save');
  }
  let mine = null;
  for (const key of EU_KEYS){
    const comp = state.euro.comps[key], E = EU[key], KI = koInfo(r), neutral = KI.stage === 'f';
    const ko = r >= 8 ? (KI.stage === 'f' ? [comp.f] : comp[KI.stage]) : null;
    pairsOf(comp, r).forEach(([h,a], i) => {
      const ph = power(h, true), pa = power(a, true), isMine = h===0 || a===0;
      const lr = isMine ? state.liveResult : null;
      const [gh, ga] = lr ? [lr.gh, lr.ga] : simMatch(ph, pa, neutral);
      const rec = {r, h, a, gh, ga};
      if (gh > ga) addCoef(h, 2); else if (ga > gh) addCoef(a, 2); else { addCoef(h, 1); addCoef(a, 1); }
      if (r < 8){
        applyRow(comp.table, h, a, gh, ga);
        [[h,gh,ga],[a,ga,gh]].forEach(([id,f,g]) => { if (id !== 0) creditAI178(T(id),f > g ? E.win : f === g ? E.draw : 0); });
      } else {
        const m = ko[i];
        if (KI.leg === 1){ m.l1 = [gh, ga]; }
        else {
          let aggH = gh, aggA = ga;
          if (KI.leg === 2){ m.l2 = [gh, ga]; aggH = m.l1[0] + ga; aggA = m.l1[1] + gh; }
          let w = aggH > aggA ? m.h : aggA > aggH ? m.a : null;
          if (w === null){const shootout=isMine&&lr?shootout23(lr,h,a):null;w=shootout?shootout.winner:rng() < clamp(0.5 + (qualifyingStrengthRC2(m.h)-qualifyingStrengthRC2(m.a))*0.01, 0.3, 0.7) ? m.h : m.a;rec.pen=true;if(shootout)rec.shootout23=shootout;}
          rec.w = w; m.gh = aggH; m.ga = aggA; m.w = w; m.pen = !!rec.pen;
          if (KI.leg === 2) rec.agg = [aggH, aggA, m.h, m.a];
        }
      }
      comp.results.push(rec); updateForm([h,a], {[h]: gh>ga?'w':gh<ga?'l':'d', [a]: ga>gh?'w':ga<gh?'l':'d'});
      if (isMine){
        mine = buildMine(h, a, ph, pa, gh, ga, neutral, lr);
        mine.label = `${E.name}, ${euRoundName(r)}`;
        mine.comp = key; mine.pen = rec.pen ? rec.w : null;if(rec.shootout23)mine.shootout23=rec.shootout23;
        if (rec.agg) mine.comm.push(`Scor general: ${teamName(rec.agg[2])} ${rec.agg[0]}–${rec.agg[1]} ${teamName(rec.agg[3])}.`);
        if (rec.pen) mine.comm.push(`Penalty-uri: se califică ${teamName(rec.w)}.`);
        else if (rec.w !== undefined && KI.leg === 2) mine.comm.push(`Se califică ${teamName(rec.w)}.`);
        if (rec.agg) mine.label += ` (general ${rec.agg[2]===0 ? rec.agg[0] : rec.agg[1]}–${rec.agg[2]===0 ? rec.agg[1] : rec.agg[0]})`;
        const fin = {eu: r < 8 ? (mine.res==='w' ? E.win : mine.res==='d' ? E.draw : 0) : 0};
        if (mine.home){
          const att = Math.min(state.club.capacity, Math.round(state.club.fans * priceFactor(state.club.ticketPrice) * E.crowd * rf(0.9,1.05)));
          fin.tickets = gate(att, true); mine.attendance = att;
        }
        mine.net = logFin(`${E.short}: ${euRoundName(r)}`, fin);
        recordMatch(mine);
        if (mine.res === 'w') fanMul(1.015);
      }
    });
    prepareKO(comp, r);
  }
  return mine;
}

// După fiecare pas: rundele de cupă și cele europene la care nu particip se joacă singure, în ordinea din calendar;
// dacă am meci, runda rămâne în așteptare pentru butonul de joc.
function nextEvent(){
  const E = state.euro, C = state.cup;
  const eu = E.round < euRounds() ? euAfter(E.round) : Infinity, cu = C.round < C.stages.length ? cupAfter(C.round) : Infinity;
  if (eu === Infinity && cu === Infinity) return null;
  return cu <= eu ? {type:'cup', after:cu} : {type:'eu', after:eu};
}
