function marketCoverage298(S=state){return marketScope161(S).map(({code,divisions})=>({code,divisions:divisions.map(d=>marketTrends298(code+'|'+d,S))}));}
let marketCountry298='',marketDiv298=0;
function marketInflationHTML298(){const codes=marketScope161().map(x=>x.code),code=codes.includes(marketCountry298)?marketCountry298:activeCode(),divisions=marketDivisions161(code),preferred=marketDiv298||(code===activeCode()?myDiv():1),div=divisions.includes(preferred)?preferred:divisions[0],key=code+'|'+div,t=marketTrends298(key),name=c=>WORLD.find(x=>x[1]===c)?.[0]||c,pct=n=>Number.isFinite(n)?(n>=0?'+':'')+n.toFixed(1)+'%':'Date insuficiente',period=p=>p?'S'+p.first+'–S'+p.last:'—',v=n=>Number.isFinite(n)?money(n):'—';return `<section class="panel market298"><h2 data-mf-static>Monitorizare valori și inflație</h2><div class="club297filters">${select297('country298','Țară',codes.map(c=>[c,name(c)]),code)}${select297('div298','Divizie',divisions.map(d=>[String(d),String(d)]),String(div))}</div><div class="cardmetrics"><div><small data-mf-static>Valoare normalizată OVR 80</small><b>${v(t.normalizedValue)}</b><small>${pct(t.normalizedChange)} · ${period(t.normalizedPeriod)} · n=${t.normalizedSample}</small></div><div><small data-mf-static>Preț plătit / valoare</small><b>${t.premium!==null?(t.premium*100).toFixed(1)+'%':'—'}</b><small>${pct(t.premiumChange)} · ${period(t.premiumPeriod)} · n=${t.premiumSample}</small></div><div><small data-mf-static>Mediana loturilor</small><b>${v(t.rawMedian)}</b><small>${pct(t.rawChange)} · ${period(t.rawPeriod)} · n=${t.rawSample}</small></div><div><small data-mf-static>Rating median</small><b>${t.rawRating??'—'}</b><small>${t.observations} sezoane cu observatii</small></div></div><details><summary data-mf-static>Metodologie</summary><p class="note">Valoarea normalizată ajustează OVR, vârsta și potențialul tuturor jucătorilor la profilul de referință (minimum 20). Prețul plătit / valoare măsoară prima de transfer; minimum 3 tranzacții. Compoziția loturilor și mixul tranzacțiilor pot schimba medianele, deci nu reprezintă inflație pură. Formula valorii de listă rămâne fixă. Comparație între prima și ultima observație validă (maximum 100 sezoane). Nu inventăm ani lipsă. Sezoanele cu transferuri monitorizate parțial sunt excluse din indicii de tranzacții. Preț comparabil OVR 78–82: ${v(t.txPrice)} (${pct(t.txChange)}, n=${t.txSample}).</p></details></section>`;}
function benchmarkValue25(p){const a=p.age<=21?1.5:p.age<=24?1.3:p.age<=28?1:p.age<=30?.75:p.age<=32?.5:.3;const v=50000*Math.exp(.187*(p.ovr-50))*a*Math.min(2,1+Math.max(0,p.pot-p.ovr)*.04);return Math.max(10000,v>=1e6?Math.round(v/50000)*50000:Math.round(v/1000)*1000);}
function marketIndexHTML25(){const S=state,key=activeCode()+'|'+myDiv(),all=(S.marketHistory25||[]).filter(x=>!x.partial&&x.rows?.[key]),last=all.at(-1),paid=all.filter(x=>!x.rows[key].transferPartial161),first=paid.find(x=>x.rows[key].price80>0&&x.rows[key].n80prime>=3),valid=paid.filter(x=>x.rows[key].price80>0&&x.rows[key].n80prime>=3).at(-1);const b=last?.rows[key];const delta=first&&valid&&first!==valid?((valid.rows[key].price80/first.rows[key].price80-1)*100).toFixed(1)+'%':'Date insuficiente';return `<section class="panel"><h2>Indicele pieței · ${esc(DIVS[myDiv()].name)}</h2><p class="note" data-mf-static>Tranzacții permanente după țara și divizia cumpărătorului. Profil de referință: OVR 80, 25–28 ani; ajustat la valoarea individuală. Minimum 3 transferuri comparabile pentru indice.</p><div class="cardmetrics"><div><small data-mf-static>Preț normalizat (ultima observație validă)</small><b>${valid?money(valid.rows[key].price80):'—'}</b></div><div><small data-mf-static>Evoluție de la prima observație</small><b>${delta}</b></div><div><small data-mf-static>Transferuri plătite / ultimul sezon complet</small><b>${b&&!b.transferPartial161?(b.n??0):'—'}</b></div><div><small data-mf-static>Salarii în interval · cluburi</small><b>${b?b.wageOK+'/'+b.clubs:'—'}</b></div></div><p class="note">${valid?'Sezon '+valid.season+' · '+valid.rows[key].n80prime+' transferuri comparabile. ':''}Fără date istorice inventate: măsurarea începe după update. Indicele nu modifică automat prețurile.</p></section>`;}
// The board evaluates annual performance relative to a target agreed at season start.
function boardSnapshot25(){const S=state,c=S.club,B=S.board;return {season:S.season,div:myDiv(),rating:squadLevel(),fans:c.fanbase||c.fans,cash:c.budget,debt:c.debt||0};}
function ensureBoard25(){const S=state,B=S.board;B.review25??={misses:0,distress:0,status:'stabil',club:teamKey176(S.teams[0]),last:null};if(B.review25.club!==teamKey176(S.teams[0]))B.review25={misses:0,distress:0,status:'stabil',club:teamKey176(S.teams[0]),last:null};B.start25??=boardSnapshot25();return B.review25;}
function boardRosterIndexLW27(players,formation){
 const need=FORMATIONS[formation]?.need||FORMATIONS['4-4-2'].need;
 return Object.entries(need).reduce((sum,[pos,n])=>sum+players.filter(p=>p.pos===pos).sort((a,b)=>b.ovr-a.ovr).slice(0,n).reduce((v,p)=>v+p.ovr,0),0)/11;
}
function boardObjective25(){const S=state,d=myDiv(),n=divIds(d).length,mine=boardRosterIndexLW27(S.squad,S.club.formation),rank=1+S.teams.filter(t=>t.id&&t.div===d&&boardRosterIndexLW27(t.sq||[],managerFor(t).formation)>mine+.000001).length,history=S.history||[],project=!S.takeover&&history.length<2,stabilize=history[0]?.move==='up',promotion=promotionPolicy25(activeCode()),zone=d===2?(promotion.relegationTie?3:promotion.direct+promotion.play):2;let maxPos,kind='rank',phase='normal';if(project||stabilize){phase=project?'reconstrucție':'stabilizare';maxPos=clamp(Math.max(rank,Math.ceil(n*.7))+1,1,n);}else if(rank<=2){maxPos=d===1?3:Math.min(n,zone);kind=d>1?'promotion':'rank';}else maxPos=clamp(rank+Math.max(1,Math.round(n*.1)),1,n);const label=kind==='promotion'?'Luptă pentru promovare (top '+maxPos+')':(phase==='normal'?'Locul ':'Proiect '+phase+' · locul ')+maxPos+' sau mai sus';return {maxPos,label,reward:d===1?2000000:d===2?200000:d===3?90000:45000,expectedRank:rank,phase,kind};}
// LW31: a founder owns their original club; hired managers remain accountable to employers.
function ownedClubLW31(S=state){if(!S?.teams?.[0])return false;const key=teamKey176(S.teams[0]);if(typeof S.ownedClubLW31==='string')return S.ownedClubLW31===key;if(S.ownedClubLW31===null)return false;if(!S.takeover){const first=S.managerCareer?.clubs?.[0];if(!first||first.club===S.teams[0].name&&first.country===S.country){S.ownedClubLW31=key;return true;}}return false;}
function restoreOwnedLW31(S=state){if(!ownedClubLW31(S)||!S.fired)return false;S.fired=false;const B=S.board,r=B?.review25;if(r){r.status='ultimatum';r.fired=false;if(r.last){r.last.fired=false;r.last.status='ultimatum';}}inbox('Clubul propriu rămâne al tău. Cariera a fost deblocată; obiectivele și dificultățile financiare rămân.','board');return true;}
function startingProfileLW31(path,difficulty){const base={zero:[0,50],normal:[20,60],rescue:[10,40],academy:[15,55],world:[25,55]}[path]||[20,60],delta={accesibil:1,realist:0,expert:-1}[difficulty]??0;return {rep: path==='zero'?0:clamp(base[0]+delta*5,0,30),conf:clamp(base[1]+delta*10,0,100)};}
function boardDecision25(prev,inputs){const {pos,n,target,move,budget,debt,revenue,startRating,rating,fanGain,wageRatio,phase,owner,difficulty,cup,recoveryGood=false,previousPos=null}=inputs;const ok=pos<=target||move==='up',gap=Math.max(0,pos-target)/Math.max(1,n-1),financialCrisis=budget<0||(debt>Math.max(1,revenue)*1.5&&!recoveryGood),progress=rating>=startRating+2||fanGain>=.10||move==='up',sport=clamp(72+(target-pos)*4.5+(move==='up'?20:move==='down'?-18:0)+(cup?8:0),0,100),finance=clamp(78-(financialCrisis?55:0)-(wageRatio>.7?Math.min(30,(wageRatio-.7)*100):0),0,100),development=clamp(60+(rating-startRating)*7+clamp(fanGain*50,-20,20),0,100),long=clamp(72-(prev.misses||0)*12+(progress?15:0),0,100),ambitious=owner==='ambitious',weights=ambitious?[.6,.15,.15,.1]:[.48,.24,.18,.1],score=sport*weights[0]+finance*weights[1]+development*weights[2]+long*weights[3];const protectedProject=phase==='reconstrucție'||phase==='stabilizare';const improving=!financialCrisis&&move!=='down'&&Number.isFinite(previousPos)&&previousPos-pos>=2&&pos<=Math.ceil(n/2)&&pos-target<=3;const serious=!improving&&((!ok&&(gap>=.12||move==='down')&&(!protectedProject||!progress))||(move==='down'&&!protectedProject&&!progress));const misses=serious?(prev.misses||0)+1:Math.max(0,(prev.misses||0)-(ok?2:1)),distress=financialCrisis?(prev.distress||0)+1:0;let conf=clamp(Math.round(prev.conf*.48+score*.52-(serious?Math.min(16,6+misses*3)*difficulty:0)-(financialCrisis?7:0)),0,100);const dismissalThreshold=ambitious?2:3;const dismissal=(misses>=dismissalThreshold&&conf<45&&['avertisment','ultimatum'].includes(prev.status))||(distress>=2&&conf<38&&['avertisment','ultimatum'].includes(prev.status));const fired=dismissal&&!inputs.owned;let status=fired?'demis':dismissal||misses>=2||distress>=2?'ultimatum':!ok||financialCrisis?'avertisment':'stabil';if(fired)conf=0;return {ok,conf,status,misses,distress,fired,progress,improving,scores:{sport:Math.round(sport),finance:Math.round(finance),development:Math.round(development),long:Math.round(long)},phase};}
function settleBoard25(pos,n,move,cupW,euRes){const S=state,c=S.club,B=S.board,r=ensureBoard25(),a=account176(),start=B.start25,prior=B.conf;const input={owned:ownedClubLW31(S),pos,n,target:B.obj.maxPos,move,budget:c.budget,debt:totalDebt27(c),recoveryGood:recoveryCompliance27(),revenue:a.revenue,startRating:start.rating,rating:squadLevel(),fanGain:(c.fanbase||c.fans)/Math.max(1,start.fans)-1,wageRatio:a.wages/Math.max(1,a.revenue),phase:B.obj.phase||'normal',previousPos:S.history?.[0]?.div===myDiv()?S.history[0].pos:null,owner:c.ownerType178,difficulty:difficultyRules().board,cup:cupW===0||euRes&&euRes.stage==='w'};const v=boardDecision25({...r,conf:prior},input);Object.assign(r,v,{last:{season:S.season,...input,...v}});B.conf=v.conf;S.fired=v.fired;S.claim=false;if(v.status!=='stabil')inbox(`Conducerea: ${v.status}. ${v.misses} sezoane cu eșec sportiv semnificativ; ${v.distress} cu dificultăți financiare. Încredere ${v.conf}%.`,'board');return {...v,delta:B.conf-prior};}
function boardHTML25(){const B=state.board,r=B.review25||{},l=r.last;const scores=l?.scores;return `<section class="panel"><h2 data-mf-static>Evaluarea conducerii</h2><div class="cardmetrics"><div><small data-mf-static>Încredere</small><b>${B.conf}%</b></div><div><small data-mf-static>Statut</small><b data-mf-text>${esc(r.status||'stabil')}</b></div><div><small data-mf-static>Obiectiv sezonier</small><b data-mf-text>${esc(B.obj.label)}</b></div><div><small data-mf-static>Sezoane cu eșec semnificativ</small><b>${r.misses||0}</b></div></div>${scores?`<h3>Ultima evaluare · S${l.season}</h3>${[['Rezultate sportive','sport'],['Sănătate financiară','finance'],['Dezvoltarea lotului','development'],['Progres pe termen lung','long']].map(([label,k])=>`<div class="row"><span>${label}</span><b>${scores[k]}%</b></div>`).join('')}`:'<p class="note" data-mf-static>Prima evaluare are loc la final de sezon.</p>'}<p class="note" data-mf-text>Reconstrucția și stabilizarea permit progres gradual. ${ownedClubLW31()?'Clubul fondat de tine nu te poate demite. Ultimatumurile, sancțiunile financiare și retrogradările rămân active.':'Avertismentul precedă ultimatumul sau demiterea. Problemele financiare repetate și eșecurile sportive serioase pot duce la demitere.'} Performanța bună reduce seria de eșecuri.</p></section>`;}
// ---------- Jucători ----------
// Valoarea depinde de rating (exponențial), vârstă și potențial.
function reprice(p){
  // Valoarea crește exponențial: ~50.000 € la rating 50, ~2 mil. la 70, ~14 mil. la 80, ~35 mil. la 85, ~90 mil. la 90.
  const ageF = p.age<=21 ? 1.5 : p.age<=24 ? 1.3 : p.age<=28 ? 1 : p.age<=30 ? 0.75 : p.age<=32 ? 0.5 : 0.3;
  const potF = Math.min(2, 1 + Math.max(0, p.pot - p.ovr) * 0.04);
  const v = 50000 * Math.exp(0.187 * (p.ovr - 50)) * ageF * potF;
  p.value = Math.max(10000, v >= 1e6 ? Math.round(v/50000)*50000 : Math.round(v/1000)*1000);
  if (p.wage === undefined) p.wage = marketWage(p);   // salariul e fix prin contract; se renegociază la final de sezon
}
// Salariul săptămânal crește mai încet decât valoarea: ~4.000 € la 1 mil. valoare, ~40.000 € la 14 mil.,
// ~210.000 € la 90 mil., ~470.000 € la 225 mil. (vedetele reale câștigă cam atât, nu 0,4% din valoare)
const marketWage = p => Math.max(p.ovr<52?200:p.ovr<57?350:500, Math.round(4000 * Math.pow(p.value / 1e6, 0.88) / 100) * 100);
// Personalitățile: cam jumătate din jucători sunt „obișnuiți”, restul au o trăsătură care contează.
const PERS = {
  profesionist:['Profesionist','crește cu 20% mai repede'],
  ambitios:['Ambițios','crește mai repede, dar se supără mai tare pe bancă și cere salarii mai mari'],
  lider:['Lider','când e titular, ridică moralul echipei după fiecare meci'],
  temperamental:['Temperamental','moralul îi sare în sus și în jos de la meci la meci'],
  loial:['Loial','își pierde greu moralul, cere salarii mai mici și semnează mai ușor prelungirea']
};
function pickPers(){ const r = rng(); return r < 0.5 ? null : r < 0.62 ? 'profesionist' : r < 0.74 ? 'ambitios' : r < 0.83 ? 'lider' : r < 0.92 ? 'temperamental' : 'loial'; }
function makePlayer(pos, ovr, age, cc){
  age = age ?? ri(18, 33);
  const pot = age <= 23 ? Math.max(ovr,Math.min(88, ovr + ri(3, 14))) : ovr;
  const p = {id:uid(), name:randName(cc), pos, age, ovr, pot, pers:pickPers(), st:{apps:0,goals:0,ast:0,rsum:0}, mor:70, fit:100, inj:0, at:makeAttrs(pos)};
  reprice(p);
  return p;
}
function startingSquad(){
  const plan = [['P',2],['F',6],['M',6],['A',4]], out = [];
  for (const [pos,n] of plan) for (let i=0;i<n;i++){ const p = makePlayer(pos, ri(51, 60), ri(18, 31)); p.cy = ri(1,4); out.push(p); }
  return out;
}
// Piața se construiește în jurul nivelului lotului tău, ca să existe mereu jucători care chiar te ajută.
// Patru tipuri de oferte: normale, chilipiruri (clubul lor are nevoie de bani), jucători liberi de contract și talente tinere.
const MK_BOUNDS = {1:[55,92], 2:[45,74]};   // în Liga 1, cluburile de top pot găsi și vedete de 90+
const MK_TAG = {chilipir:['Chilipir','bar'], liber:['Liber de contract','free'], talent:['Talent','tal'], imprumut:['Împrumut pe un sezon','loan']};
function squadLevel(){
  const xi = bestXI(state.squad), all = Object.values(xi).flat();
  return all.length ? Math.round(all.reduce((s,x)=>s+x.eff,0)/all.length) : DIVS[myDiv()].avg - 10;
}
function weakestStarters(){
  const xi = bestXI(state.squad), w = {};
  for (const pos of ['P','F','M','A']) w[pos] = xi[pos].length ? Math.min(...xi[pos].map(x=>x.eff)) : 0;
  return w;
}
function generateSyntheticMarket177(div, prev, promo){
  const hw = Math.max(1, 6 - (state.club.scoutLvl || 1));
  // după promovare, piața oferă jucători de nivelul noii divizii, nu doar al lotului tău
  const lo=Math.max(MK_BOUNDS[div][0],DIVS[div].avg-17), hi = marketCeiling(div), lvl = Math.max(squadLevel(), DIVS[div].avg - 4), weak = weakestStarters();
  // jumătate din ofertele nevândute rămân o etapă în plus, ca să ai timp să trimiți un scout
  // jucătorii doriți și de alte cluburi pot fi luați de concurență între etape
  (prev || []).forEach(p => { if (p.rivals && p.scouted && rng() < 0.25*p.rivals) { p.gone = true; inbox(`${p.name}, pe care îl urmăreai, a semnat cu ${pick(state.teams.filter(t=>t.id!==0)).name}.`, 'offer'); } });
  const out = (prev || []).filter(p => p.price !== undefined && !p.gone && rng() < 0.5).slice(0, 6);
  // postul cel mai slab apare mai des
  const weakPos = Object.entries(weak).sort((a,b) => a[1]-b[1])[0][0];
  const posPool = ['P','F','F','M','M','A','A', weakPos, weakPos];
  while (out.length < 12){
    const r = rng(), pos = pick(posPool), mcc = rng() < 0.3 ? pick(COUNTRIES)[1] : undefined;
    let p, kind = 'normal', factor = rf(0.9, 1.25);
    if (r < 0.15){ kind = 'talent'; p = makePlayer(pos, clamp(lvl + ri(-9,-3), lo, hi), ri(17,19), mcc); p.pot = Math.min(90, p.ovr + ri(12, 22)); reprice(p); factor = rf(0.85, 1.1); }
    else if (r < 0.30){ kind = 'liber'; p = makePlayer(pos, clamp(lvl + ri(-5,2), lo, Math.min(hi,Math.max(div===1?82:67,DIVS[div].avg+3))), ri(29,33), mcc); }
    else if (r < 0.42){ kind = 'imprumut'; p = makePlayer(pos, clamp(lvl + ri(1,7), lo, hi), ri(21,29), mcc); factor = 0.08; }
    else if (r < 0.57){ kind = 'chilipir'; p = makePlayer(pos, clamp(lvl + ri(-1,6), lo, hi), undefined, mcc); factor = rf(0.55, 0.8); }
    else p = makePlayer(pos, clamp(lvl + ri(-3,8), lo, hi), undefined, mcc);
    p.kind = kind;
    if(kind==='imprumut')p.wage=Math.max(500,Math.round(marketWage(p)*.65/100)*100);
    p.rivals = rng() < (kind === 'talent' || kind === 'chilipir' ? 0.6 : 0.35) ? ri(1,3) : 0;   // câte cluburi îl mai vor
    p.price = kind === 'liber' ? 0 : Math.round(p.value * factor / 1000) * 1000;
    if (kind === 'liber'){ p.wage = Math.round(marketWage(p) * 1.4 / 100) * 100; }   // fără transfer, dar cere salariu mare
    const l = p.ovr - ri(0,hw), pl = p.pot - ri(0,hw+2);
    p.est = {lo:l, hi:l+hw, plo:pl, phi:pl+hw+2};
    out.push(p);
  }
  // după promovare: 8 jucători de Liga 1 oferiți cu împrumut pe un sezon, ca la echipele promovate reale
  if (promo) for (let i=0;i<8;i++){
    const pos = ['P','F','F','M','M','A','A',weakPos][i], p = makePlayer(pos, clamp(DIVS[div].avg + ri(-5,-1), lo, hi), ri(21,28));
    p.kind = 'imprumut'; p.wage=Math.max(500,Math.round(marketWage(p)*.65/100)*100); p.rivals = 0; p.price = Math.round(p.value * 0.08 / 1000) * 1000;
    p.est = {lo:p.ovr - 1, hi:p.ovr + 1, plo:p.pot - 2, phi:p.pot + 2};
    out.push(p);
  }
  return out;
}

// ---------- Calendar (algoritmul cercului: fiecare cu fiecare, tur + retur) ----------
function makeFixtures(ids, legs=2){
  if(ids.length<2)return [];
  const arr = ids.slice(), rounds = [];
  if(arr.length%2)arr.splice(arr.length-1,0,null);
  const n=arr.length;
  for(let r=0;r<n-1;r++){
    const matches=[];
    for(let i=0;i<n/2;i++){
      const a=arr[i],b=arr[n-1-i];
      if(a!==null&&b!==null)matches.push((r+i)%2===0?[a,b]:[b,a]);
    }
    rounds.push(matches);
    arr.splice(1,0,arr.pop());
  }
  return legs===1?rounds:rounds.concat(rounds.map(matches=>matches.map(([a,b])=>[b,a])));
}
const divIds = d => state.teams.filter(t => t.div === d).map(t => t.id);
function makeAllFixtures(){
  state.split=null;
  if(state.competitionRulesVersion===1)state.split2=null;
  return Object.fromEntries(domesticDivs().map(d=>[d,worldSchedule05(divIds(d),splitTier006(activeCode(),d),activeCode(),d)]));
}
const seasonLen = () => state.fixtures[myDiv()].length;
function emptySS(){ return {m:0, gf:0, ga:0, xgf:0, xga:0, shots:0, on:0, poss:0, cs:0}; }
const emptyRow = () => ({p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
function emptyTable(){ const t = {}; state.teams.forEach(tm => t[tm.id] = emptyRow()); return t; }

// ---------- Stare ----------
let state = null;
let tab = 'meci', prevTab = 'meci', advId = 1, pending = null, ligaDiv = null, euView = null;
let freshBoard = false;

// Loturile adversarilor: fiecare jucător are o abatere fixă față de forța echipei, deci lotul urmează forma clubului.
// Forța unui club AI vine acum din lotul lui: t.base e nivelul clubului, fiecare jucător are o abatere fixă (rel),
// iar t.str, t.att și t.def se recalculează din cei mai buni 11 (4-4-2). Dacă îi cumperi vedeta, chiar slăbește.
function aiPlayer(t, pos, rel, age){
  const raw=clamp((t.base ?? t.str)+rel,40,92);
  const p = makePlayer(pos, Math.round(raw), age ?? ri(18, 33), t.cc);
  p.rel = raw - (t.base ?? t.str); p.cy = ri(1,4);p.wage=clubWage176(p,t.cc||activeCode(),t.div||1);
  return p;
}
function aiXI(sq,formation='4-4-2'){
  const by = pos => sq.filter(p => p.pos === pos).map(p => p.ovr).sort((a,b) => b-a);
  const avg = (arr, n) => { const a = arr.slice(0, n); while (a.length < n) a.push(40); return a.reduce((x,y)=>x+y,0)/n; };
  const n=FORMATIONS[formation]?.need||FORMATIONS['4-4-2'].need;const P=avg(by('P'),1),F=avg(by('F'),n.F),M=avg(by('M'),n.M),A=avg(by('A'),n.A);
  return {att:0.6*A + 0.4*M, def:0.55*F + 0.3*P + 0.15*M};
}
function genAISquad(t, calibrate = true){
  if (t.base === undefined) t.base = t.str;
  const target = t.str;
  {
    const plan = [['P',3],['F',7],['M',7],['A',5]];
    t.sq = [];
    plan.forEach(([pos,n]) => { for (let i=0;i<n;i++) t.sq.push(aiPlayer(t, pos, ri(-7,5))); });
  }
  syncAISquad(t);
  if (calibrate){ t.base += target - t.str; syncAISquad(t); }   // păstrăm forța inițială a clubului
}
// 2.9.1: keep the internal rating coordinate bounded. Recenter after a sync,
// preserving each player's continuous rating, including fractional progression.
// A player at a ceiling/floor cannot accumulate invisible overflow.
function syncAISquad(t){
  if (!Number.isFinite(t.base)) t.base = Number.isFinite(t.str)?t.str:60;
  if (!t.sq?.length) return;
  const base=t.base, actual=[];
  for(const p of t.sq){
    const raw=clamp(Number.isFinite(p.rel)?base+p.rel:p.ovr,40,lw12RatingCap(p)),next=Math.round(raw);
    actual.push(raw);
    if(next!==p.ovr||!p.value||p.pot<next){p.ovr=next;p.pot=Math.max(p.pot||next,next);reprice(p);}
  }
  const x=aiXI(t.sq,managerFor(t).formation);t.att=x.att;t.def=x.def;t.str=Math.round((x.att+x.def)/2);
  t.base=t.str;
  t.sq.forEach((p,i)=>{p.rel=actual[i]-t.base;});
}
// Migrate the displayed rating, not the overflowing legacy coordinate. No RNG,
// transfers, repricing, wage changes, points or historical edits are performed.
function migrateRatings291(S){
  if(S.aiRatingSchema291===1)return;
  const audit={season:S.season,clubs:0,drifted:0,overflowPlayers:0,inconsistentPlayers:0};
  for(const t of [...S.teams,...S.foreign]){
    if(!t.id||!t.sq?.length)continue;
    audit.clubs++;
    const base=t.base, oldStr=t.str;
    if(!Number.isFinite(base)||base<40||base>99||Math.abs(base-oldStr)>8)audit.drifted++;
    for(const p of t.sq){const raw=base+p.rel;if(!Number.isFinite(raw)||raw<40-1e-8||raw>lw12RatingCap(p)+1e-8)audit.overflowPlayers++;if(!Number.isFinite(raw)||Math.round(clamp(raw,40,lw12RatingCap(p)))!==p.ovr)audit.inconsistentPlayers++;}
    const x=aiXI(t.sq,t.manager?.formation||'4-4-2');t.att=x.att;t.def=x.def;t.str=Math.round((x.att+x.def)/2);t.base=t.str;
    for(const p of t.sq)p.rel=p.ovr-t.base;
  }
  S.aiRatingSchema291=1;S.aiRatingMigration291=audit;
}
// Ține forța unui club în limite, mutând nivelul de bază (nu jucătorii unul câte unul).
// Plafonul unei echipe: cluburile mari urcă mai sus; un club cu investitor nou primește plafon în plus câțiva ani.
function teamBounds(t){
  const extra = t.capBonus || 0;
  const d=DIVS[t.div],a=t.anchor??d.avg;return [Math.max(40,d.avg-13),Math.min(96,Math.max(d.avg+12,a+9)+(t.big?3:0)+extra)];
}
// Surprizele sezonului: un investitor nou ridică un club mic, o criză financiară trage în jos unul mare.
function clubEvent(t){
  const S = state, d = t.div, r = rng();
  if (!t.big && r < 0.06){
    const up = ri(4, 7), cash = d === 1 ? ri(8, 20)*1e6 : ri(2, 5)*1e6;
    t.money = (t.money || 0) + cash; t.capBonus = 4; t.event = {season:S.season + 1, kind:'investor'};
    inbox(`Știre: ${t.name} a fost preluată de un investitor nou, care aduce ${money(cash)}. Clubul se întărește vizibil pentru sezonul următor.`, 'press', {team:t.id});
    return up;
  }
  if (r < (t.big ? 0.06 : 0.10)){
    const down = ri(3, 6); t.money = Math.round((t.money || 0) * 0.3); t.event = {season:S.season + 1, kind:'criza'};
    inbox(`Știre: ${t.name} intră în criză financiară. Mai mulți titulari pleacă, iar echipa va fi mai slabă sezonul următor.`, 'press', {team:t.id});
    return -down;
  }
  return 0;
}
// Forma din timpul sezonului: urcă și coboară de la o etapă la alta, cu serii de rezultate bune sau slabe.
function updateForm(ids, res){
  ids.forEach(id => { if (id === 0) return; const t = T(id); if (!t) return;
    const r = res && res[id]; let f = (t.fm || 0) * 0.85 + rf(-0.9, 0.9) + (r === 'w' ? 0.35 : r === 'l' ? -0.35 : 0);
    t.fm = clamp(f, -4, 4); });
}
function boundTeam(t, lo, hi){ syncAISquad(t); if (t.str > hi){ t.base -= t.str - hi; syncAISquad(t); } if (t.str < lo){ t.base += lo - t.str; syncAISquad(t); } }
let lw10PoolState=null,lw10PoolSeason=null,lw10PoolPhase=null,lw10PoolMap=null;
function lw10CompetitionMean(t){
 if(lw10PoolState!==state||lw10PoolSeason!==state.season||lw10PoolPhase!==state.seasonOver){
  lw10PoolState=state;lw10PoolSeason=state.season;lw10PoolPhase=state.seasonOver;lw10PoolMap=new Map();
  for(const x of [...state.teams,...state.foreign]){if(!x.id)continue;const k=(x.cc||activeCode())+'|'+(x.div||1),v=lw10PoolMap.get(k)||{sum:0,n:0};v.sum+=x.rep??x.str;v.n++;lw10PoolMap.set(k,v);}
 }
 const v=lw10PoolMap.get((t.cc||activeCode())+'|'+(t.div||1));return v?.n?v.sum/v.n:countryEcon(t).avg;
}
// LW12: variation in individual potential, independent of the global rating level.
function lw12Identity(p){let h=2166136261;for(const c of String(p.id)+'|'+p.name)h=Math.imul(h^c.charCodeAt(0),16777619);h=Math.imul(h^(h>>>16),2246822507);h=Math.imul(h^(h>>>13),3266489909);return (h^(h>>>16))>>>0;}
function lw12PotentialCap(p){const q=(lw12Identity(p)>>>12)%100;return q<15?90:q<35?91:q<60?92:q<85?93:94;}
function lw12RareAI(p){if(p.age>21)return false;const h=lw12Identity(p);if(h%10000>=8)return false;const q=(h>>>16)%100; p.pot=Math.max(p.pot,q<55?95:q<80?96:q<92?97:q<98?98:99);p.lw12Exceptional=true;return true;}
function lw12RatingCap(p){return p.lw12Exceptional||p.pot>94||p.ovr>94?99:94;}
function lw09Replacement(t,p,minAge=17,maxAge=21){
 const peers=t.sq.filter(x=>x.pos===p.pos&&x.age>=24&&x.age<=30).map(x=>x.ovr).sort((a,b)=>a-b);
 const seniors=t.sq.filter(x=>x.age>=24&&x.age<=30).map(x=>x.ovr).sort((a,b)=>a-b);
 const group=peers.length>=3?peers:seniors,median=group.length?group[Math.floor(group.length/2)]:t.str-3;
 const league=countryEcon(t).avg,relative=clamp((t.rep??t.str)-lw10CompetitionMean(t),-15,15);
 const local=.55*median+.45*league+.70*relative;
 const quality=rng(),offset=quality<.025?ri(1,7):quality<.17?ri(-5,0):ri(-15,-6);
 const ovr=clamp(Math.round(local+offset+Math.floor((t.academy||1)/2)+(quality>=.17?0:0)),40,92);
 const np=aiPlayer(t,p.pos,ovr-t.base,ri(minAge,maxAge));
 // This is AI replacement recruitment, not the C1-C global talent generator.
 // A promising prospect can exceed the old pot=88 even if not yet a star.
 if(np.age<=23&&quality<.17&&np.ovr>=76){np.pot=Math.max(np.pot,Math.min(lw12PotentialCap(np),np.ovr+ri(9,15)));reprice(np);np.wage=clubWage176(np,t.cc||activeCode(),t.div||1);}
 if(lw12RareAI(np)){
  const h=lw12Identity(np),early=54+((h>>>10)%17)+2*(np.age-17);
  np.ovr=Math.max(np.ovr,Math.min(82,early));np.rel=np.ovr-t.base;
  reprice(np);np.wage=clubWage176(np,t.cc||activeCode(),t.div||1);
 }
 return np;
}
// Exceptional development has no guaranteed target: annual opportunity and the remaining gap matter.
function lw12ExceptionalGain(t,p,starter){
 const age=p.age,raw=t.base+p.rel,room=Math.max(0,p.pot-raw);
 if(age>29||room<=0)return 0;
 const h=lw12Identity({id:p.id+'|'+age,name:p.name}),form=.72+((h>>>8)%100)/100*.56;
 const facilities=.66+.055*((t.training||1)+(t.academy||1));
 const personality=p.pers==='profesionist'?1.10:p.pers==='ambitios'?1.06:p.pers==='temperamental'?.91:1;
 const opportunity=starter?1:.56,ageFactor=age<=21?1:age<=23?.86:age<=26?.56:.25;
 return Math.min(room,3.8*ageFactor*facilities*opportunity*personality*form*clamp(room/6,.30,1));
}
// LW15-F2: existing identities fill real vacancies before academy recruitment.
// A released player remains available; no independent free-agent upgrade loop.
let f2IndexState=null,f2Index=null;
function f2Stats(){return state.f2Stats??={released:0,signed:0,retiredFree:0,retiredActive:0,recruited:0,fromUser:0,toUser:0,academyBudgetExceptions:0,releaseReasons:{},birthReasons:{}};}
function f2Pool(){return state.f2Free??=[];}
function f2Bucket(p){return p.pos+'|'+p.ovr;}
function f2Buckets(){if(f2IndexState!==state){f2IndexState=state;f2Index=new Map();for(const x of f2Pool()){const k=f2Bucket(x.p);if(!f2Index.has(k))f2Index.set(k,new Set());f2Index.get(k).add(x);}}return f2Index;}
function f2Release(t,p,reason,season=state.season){const z=f2Stats();if(p.age>=35){retireLegacy27(p,t);z.retiredActive++;return;}const pool=f2Pool(),index=f2Buckets();const lastWage=p.wage;p.cy=0;delete p.rel;delete p.renew179;delete p.lw13Open;const x={p,from:t.id,since:season,lastAge:season,lastWage,reason};pool.push(x);const k=f2Bucket(p);if(!index.has(k))index.set(k,new Set());index.get(k).add(x);z.released++;z.releaseReasons[reason]=(z.releaseReasons[reason]||0)+1;}
function f2AgeFree(nextSeason){const pool=f2Pool(),keep=[],z=f2Stats();for(const x of pool){const p=x.p;if(x.lastAge<nextSeason){p.age++;p.ovr=Math.max(40,p.ovr-(p.age>=31?2:1));p.pot=Math.max(p.ovr,p.pot);if(masterFullActive21()&&p.inj>0)p.inj=Math.max(0,p.inj-52*(nextSeason-x.lastAge));reprice(p);x.lastAge=nextSeason;}
 const idle=nextSeason-x.since,h=lw12Identity({id:p.id+'|'+nextSeason,name:p.name})%10000/10000;
 // Career abandonment depends on age, time without work and ability; all departures are counted.
 const exit=idle>=2&&h<clamp((idle-1)*.07+Math.max(0,p.age-27)*.025+Math.max(0,55-p.ovr)*.004,0,.75);
 if(p.age>=35||exit){const t=T(x.from);if(t)retireLegacy27(p,t);z.retiredFree++;}else keep.push(x);}
 state.f2Free=keep;f2IndexState=null;}
function f2Fill(t,old,reason,minAge=17,maxAge=21,wageLimit=Infinity,renew=false,season=state.season,optional=false){const z=f2Stats(),rev=estimatedAIRevenue178(t),limit=optional?f4OptionalLimit(t,rev):f3FillLimit(t,rev,wageLimit),level=t.str,shape=FORMATIONS[managerFor(t).formation].need,peers=t.sq.filter(p=>p.pos===old.pos).sort((a,b)=>b.ovr-a.ovr),starter=peers[Math.max(0,shape[old.pos]-1)]?.ovr??level;
 if(optional&&limit<50){f4Stats().optionalNoBudget++;return null;}
 const index=f2Buckets(),options=[];
 for(let r=Math.max(40,level-13);r<=Math.min(99,level+6);r++)for(const x of index.get(old.pos+'|'+r)||[]){const p=x.p,idle=Math.max(0,season-x.since);if((x.from===t.id&&!masterFullActive21())||p.age>=35||(t.ffpLevel178||0)>=3||optional&&r<starter-7)continue;
  // Avoid signing a veteran solely because he is currently stronger than a young prospect.
  const score=Math.min(r,starter+1)-Math.max(0,p.age-24)*.65+Math.max(0,Math.min(10,p.pot-r))*.18-Math.max(0,starter-r-7)*.30+Math.min(3,idle)*.12;
  options.push({x,score});}
 options.sort((a,b)=>b.score-a.score||String(a.x.p.id).localeCompare(String(b.x.p.id)));
 for(const {x} of options.slice(0,24)){const p=x.p,idle=Math.max(0,season-x.since),quote=aiQuote179(t,p,rev),ask=f4FreeAsk(t,x,quote,idle,optional),wage=Math.min(quote,limit);if(wage<ask||wage<50){if(optional)f4Stats().optionalOfferDeclines=(f4Stats().optionalOfferDeclines||0)+1;continue;}
  const pool=f2Pool(),i=pool.indexOf(x);if(i<0)throw Error('F2 index stale');pool[i]=pool.at(-1);pool.pop();index.get(f2Bucket(p)).delete(x);p.rel=p.ovr-t.base;p.cy=ri(1,3);p.wage=wage;delete p.renew179;z.signed++;return p;}
 // A genuine depth vacancy may recruit from the academy if the free market has no viable fit.
 const np=lw09Replacement(t,old,minAge,maxAge);const quote=aiQuote179(t,np,rev);
 if(optional&&limit<Math.max(50,Math.ceil(quote*.68/50)*50)){f4Stats().optionalNoBudget++;return null;}
 if(optional)f4Stats().optionalAcademy=(f4Stats().optionalAcademy||0)+1;
 np.wage=Math.max(50,Math.min(quote,limit));if(limit<50){z.academyBudgetExceptions++;f4Stats().essentialEmergency++;}
 if(Number.isFinite(wageLimit)){while(np.ovr>40&&aiQuote179(t,np,rev)>Math.max(50,wageLimit)/.68){np.ovr--;reprice(np);}np.rel=np.ovr-t.base;np.pot=Math.max(np.ovr,np.lw12Exceptional?np.pot:Math.min(np.pot,np.ovr+12));}
 // The academy contract is a new binding agreement, not a pending renewal.
 delete np.renew179;f3Stats().newContracts++;z.recruited++;z.birthReasons[reason]=(z.birthReasons[reason]||0)+1;return np;
}
function f2Refill(t,p,reason,minAge=18,maxAge=23,wageLimit=Infinity,renew=false,season=state.season){return f2Fill(t,p,reason,minAge,maxAge,wageLimit,renew,season);}
function ageAISquad(t){
  if(!t.sq)return;
  const xi=new Set(aiStartingXI(t).map(p=>p.id));
  t.sq.forEach(p=>{p.age++;p.cy=(p.cy||2)-1;reprice(p);let gain=0;
   if(p.age<=23&&p.ovr<p.pot)gain=Math.min(p.pot-p.ovr,ri(0,t.academy>=3?3:2));
   else if(state?.world2917===1&&p.age<=29&&p.ovr<p.pot&&rng()<(p.age<=26?.45:.20))gain=1;
   else if(p.age>=31)p.rel-=ri(0,2);
   gain=s1Growth(t,p,gain,xi.has(p.id));
   p.rel+=gain;
   if(!masterFullActive21()&&p.cy<=0&&p.age<=30&&p.ovr>=90){p.cy=1;p.lw13Open=true;delete p.renew179;}
   else if(p.cy<=0&&rng()<s1RenewChance(p)&&p.age<=34){p.cy=ri(2,4);p.renew179=true;}});
  for(const p of t.sq){p.fit=100;if(!masterFullActive21())p.inj=0;p.ban=0;p.yellows=0;}syncAISquad(t);const vacancies=t.sq.filter(p=>p.age>=35||p.cy<=0);for(const p of vacancies)f2Release(t,p,'contract-expiry',state.season+1);t.sq=t.sq.filter(p=>!vacancies.includes(p));return vacancies;
}

const isKey = (t, p) => (t.sq || []).slice().sort((a,b)=>b.ovr-a.ovr).slice(0,3).includes(p);
const askPrice = (t, p) => Math.round(p.value * (t.id >= 100 ? 1.35 : 1.15) * (isKey(t,p) ? 1.25 : 1) / 1000) * 1000;
function oppScorerName(id){
  const t = T(id), w = {P:0, F:0.5, M:1.4, A:3};
  // la străini știm doar vedetele; restul golurilor le dau jucători din lot cu nume tipic țării
  if (!t || !t.sq || !t.sq.length) return randName(cc(id));
  return pickW(t.sq.map(p => [p.name, w[p.pos]]), null);
}
// Ofertă pentru jucătorul unui adversar: la prețul cerut acceptă des, sub el rar; un jucător-cheie e mai greu de luat.
function bidAI(teamId, pid, frac){
  const S = state, t = T(teamId), p = (t.sq || []).find(x => x.id === pid);
  if (!p || (p.bidBlock || 0) > S.stepN || !isWindow()) return;
  const ask=askPrice(t,p),amount=Math.round(ask*frac/1000)*1000;
  if (!canSign176(Math.round(amount*1.04), signingWage176(p,1.1)) || S.live) return;
  const chance=(frac>=1.2?.97:frac>=1?.8:.3)*interestFactor(p);
  if (rng() > chance){ p.bidBlock = S.stepN + 1; inbox(`${t.name} a refuzat oferta de ${money(amount)} pentru ${p.name}. Mai poți încerca după următorul meci.`, 'offer'); return; }
  t.money = (t.money || 0) + amount;settleSellOn176(p,amount,t);
  const key = isKey(t, p);
  t.sq = t.sq.filter(x => x !== p);
  f2Stats().toUser++;f4AfterSale(t,p);
  syncAISquad(t);   // forța scade singură dacă pleacă un titular
  delete p.rel; delete p.bidBlock;delete p.terms26;delete p.lastNegotiation26;delete p.contract;
  p.cy = ri(2,4); p.signedStep=S.stepN; p.signedSeason=S.season; p.wage = signingWage176(p,1.1);
  p.mor = 75; p.fit = 100; p.inj = 0; p.st = {apps:0,goals:0,ast:0,rsum:0};
  S.squad.push(p);globalThis.MFChallenges?.recruitment(S,'transfer');
  recordFee177(p,amount);logFin(`Transfer: ${p.name}`,{transfer:-amount,upkeep:-Math.round(amount*.04)});
  inbox(`Ai cumpărat pe ${p.name} de la ${t.name} cu ${money(amount)}. Salariu ${money(p.wage)}/săpt., contract ${p.cy} ani.`, 'offer');
  if (S.tut) S.tut.buy = true;
  if (amount >= 2e6) unlock('buy2m');
}
// Campionatele străine se joacă etapă cu etapă, în paralel cu al nostru; clasamentul lor decide cine merge în cupe.
// Salvări vechi: campionatele străine aveau 4–6 echipe; adăugăm cluburi până la 8.
// Clasamentul unui campionat străin înainte să înceapă (forța plus formă), folosit doar la primul sezon.
function foreignRanking(country){
  return state.foreign.filter(t => t.country===country && (t.div||1) === 1)
    .map(t => ({id:t.id, k:t.str + rf(-6,6)})).sort((a,b)=>b.k-a.k).map(x => x.id);
}
// Loturile echipelor străine se generează doar când e nevoie (cupe europene, analiză, transferuri), ca salvarea să rămână mică.
function ensureSq(t){ if (t && t.id >= 100 && !t.sq) genAISquad(t, true); return t; }
function makeForeign(){
  const out = [];
  LEAGUES.forEach(([country, cc, hi, lo, d1, d2]) => {
    const add = (names, h, l, div) => names.forEach((name, i) => {
      const str = Math.round(h - (h - l) * Math.pow(i / Math.max(1, names.length - 1), 0.8));
      out.push({id:100 + out.length, name, str, base:str, bias:ri(-4,4), country, cc, div, lo:l, hi:h});
    });
    add(d1, hi, lo, 1);
    if (d2) add(d2[2], d2[0], d2[1], 2);
    if(cc==='ROU')for(const d of [3,4])add(RO_LISTS[d-1].map(x=>x[0]),RO_LISTS[d-1][0][1],RO_LISTS[d-1].at(-1)[1],d);
    else if(deepPyramidEnabled())for(const d of countryDivisions(WORLD.find(x=>x[1]===cc)).slice(2)){const list=leagueRatings(WORLD.find(x=>x[1]===cc),d);list.forEach(([name,str])=>out.push({id:100+out.length,name,str,base:str,bias:ri(-4,4),country,cc,div:d,lo:list.at(-1)[1],hi:list[0][1]}));}
  });
  return out;
}
const flgKey = (country, div) => `${country}|${div || 1}`;
function buildForeignLeagues(){
  const L = {};
  LEAGUES.forEach(([country,,,,, d2]) => countryDivisions(WORLD.find(x=>x[0]===country)).forEach(div => {
    if (div === 2 && !d2) return;
    const ids = state.foreign.filter(t => t.country === country && (t.div||1) === div).map(t => t.id);
    const table = {}; ids.forEach(id => {table[id]=emptyRow();if(T(id).pointsPenalty178){table[id].pts-=T(id).pointsPenalty178;T(id).pointsPenalty178=0;}});
    L[flgKey(country, div)] = {ids,table,round:0,splitEligible:country==='România'&&div===1};
    if(country==='România'&&div===2&&state.competitionRulesVersion===1)L[flgKey(country,div)].splitTier=2;   // calendarul se recalculează din ordinea echipelor (nu se salvează)
  }));
  return L;
}
// Calendarul unei ligi străine e determinist (algoritmul cercului), deci îl ținem doar în memorie.
const fxCache = new WeakMap();
