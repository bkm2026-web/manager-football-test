const cupAfter = r => state.cup.after[r];
const POS = {P:'Portar',F:'Fundaș',M:'Mijlocaș',A:'Atacant'};
const POS_PL = {P:'Portari',F:'Fundași',M:'Mijlocași',A:'Atacanți'};
// Formația decide câți jucători intră pe fiecare post, plus un mic bonus de atac/apărare.
const FORMATIONS = {
  '4-4-2':{need:{P:1,F:4,M:4,A:2}, att:0,  def:0},
  '4-3-3':{need:{P:1,F:4,M:3,A:3}, att:2,  def:-1},
  '4-5-1':{need:{P:1,F:4,M:5,A:1}, att:-2, def:2},
  '5-3-2':{need:{P:1,F:5,M:3,A:2}, att:-1, def:2},
  '3-5-2':{need:{P:1,F:3,M:5,A:2}, att:1,  def:-2}
};
const TACTICS = {
  defensiv:  {att:-3, def:4,  label:'Defensiv'},
  echilibrat:{att:0,  def:0,  label:'Echilibrat'},
  ofensiv:   {att:4,  def:-3, label:'Ofensiv'},
  contraatac:{att:1,  def:2,  label:'Contraatac', poss:-6, key:'VIT'},
  posesie:   {att:0,  def:1,  label:'Posesie',    poss:8,  key:'PAS'}
};
// Atributele: ratingul jucătorului e media lor ponderată, după post.
const ATTRS = {
  A:{FIN:.35, VIT:.25, TEH:.25, FIZ:.15},
  M:{PAS:.35, TEH:.30, VIT:.15, MAR:.10, FIZ:.10},
  F:{MAR:.40, FIZ:.25, VIT:.20, PAS:.15},
  P:{REF:.60, POZ:.40}
};
const ATTR_NAME = {FIN:'Finalizare', VIT:'Viteză', TEH:'Tehnică', FIZ:'Fizic', PAS:'Pase', MAR:'Marcaj', REF:'Reflexe', POZ:'Poziționare'};
// Fiecare atribut e o abatere față de rating; abaterile se compensează, deci media ponderată rămâne ratingul.
function makeAttrs(pos){
  const W = ATTRS[pos], off = {};
  for (const k in W) off[k] = ri(-8, 8);
  const m = Object.entries(W).reduce((s,[k,w]) => s + w*off[k], 0);
  for (const k in W) off[k] = Math.round(off[k] - m);
  return off;
}
const attr = (p, k) => clamp(p.ovr + ((p.at || {})[k] || 0), 20, 99);
const attrLine = p => p.at ? Object.keys(ATTRS[p.pos]).map(k => `${k} ${attr(p,k)}`).join(', ') : '';

// ---------- Utilitare ----------
// ---------- Generator aleator cu sămânță ----------
// Starea generatorului e salvată în carieră, deci un sezon se poate reproduce exact (util la depanare).
let rngLock = null;
function rng(){
  const st = typeof state !== 'undefined' && state ? state : null;
  if (!st) return Math.random();
  let a = (st.rs >>> 0) || 0x9E3779B9;
  a = (a + 0x6D2B79F5) >>> 0; st.rs = a;
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (a,b) => a + Math.floor(rng()*(b-a+1));
const rf = (a,b) => a + rng()*(b-a);
const pick = arr => arr[Math.floor(rng()*arr.length)];
const shuffle = arr => { const a = arr.slice(); for (let i=a.length-1;i>0;i--){ const j = Math.floor(rng()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const clamp = (x,a,b) => Math.max(a, Math.min(b, x));
let uidCounter = Date.now();
const uid = () => 'p' + (uidCounter++).toString(36);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const amountFormat29=new Intl.NumberFormat('ro-RO',{maximumFractionDigits:2});
const decimalFormat29=new Intl.NumberFormat('ro-RO',{minimumFractionDigits:1,maximumFractionDigits:1});
function bestScore29(list,score){let best=list[0],value=score(best);for(let i=1;i<list.length;i++){const v=score(list[i]);if(v>value){best=list[i];value=v;}}return best;}
function moneyEUR(n){
  const sign = n < 0 ? '−' : '', a = Math.abs(n);
  if (a >= 1e9) return sign + new Intl.NumberFormat('ro-RO',{maximumFractionDigits:3}).format(a/1e9) + ' mld. €';
  if (a >= 1e6) return sign + amountFormat29.format(a/1e6) + ' mil. €';
  if (a >= 1e3) return sign + Math.round(a/1e3).toLocaleString('ro-RO') + ' mii €';
  return sign + Math.round(a).toLocaleString('ro-RO') + ' €';
}
// Display only: EUR remains the accounting and input currency.
let currencyRender5=false;
function money(n){
  const base=moneyEUR(n);
  return currencyRender5&&typeof MFMoney!=='undefined'?MFMoney.display(n,base):base;
}
const D1 = x => decimalFormat29.format(x);
const need = () => FORMATIONS[state.club.formation || '4-4-2'].need;
const myDiv = () => state.teams[0].div;
// Echipele românești au id 0–15; cele străine au id de la 100 în sus.
const T = id => id >= 100 ? state.foreign[id-100] : state.teams[id];
const teamName = id => T(id).name;
const cc = id => id >= 100 ? T(id).cc : activeCode();


// E17.7: recurring commercial costs and price tracking. Cash flow, not wealth confiscation.
function commercialRate177(){const p=econ25();return myDiv()===1?p.service1:myDiv()===2?p.service2:.06;}
function recordFee177(p,fee,buyer=state.teams[0]){if(!p||!(fee>0)||!(p.value>0))return;const a=account176();priceBucket25(p,fee,buyer);a.txCount++;a.txRatio+=fee/p.value;if(p.ovr>=78&&p.ovr<=82){a.tx80Count++;a.tx80Ratio+=fee/p.value;a.tx80Value+=fee;}}
function operatingIncome177(){const c=state.club;const len=Math.max(1,seasonLen());const a=account176();const room=Math.max(0,domesticCap176()-a.domestic);const rem=Math.max(1,len-state.week);const commercial=(c.sponsor?.weekly||sponsorOffers(c.fans)[0].weekly)+gate(expectedAttendance(c),false)/2+shopRev();return Math.max(0,Math.min(room/rem,Math.round(DIVS[myDiv()].tv*masterTVFactor21())+commercial)*(1-commercialRate177()));}
// 2.5/2.5.1: fictional league policies, indexed market and accountable board.
// Rate parameters are design assumptions, not real-world league regulations.
const ECON25={ROU:[1,.14,.12,.17],ENG:[.94,.23,.19,.09],ESP:[.92,.25,.20,.10],ITA:[.95,.22,.19,.10],GER:[.97,.21,.17,.10],FRA:[.96,.21,.17,.11],BRA:[.94,.17,.14,.18],ARG:[.95,.16,.13,.18],MEX:[1,.13,.10,.18],USA:[1,.13,.10,.19],JPN:[1,.13,.10,.26],KOR:[1,.13,.10,.22],MAR:[1,.12,.09,.28],EGY:[1,.14,.10,.27],RSA:[1,.12,.09,.27],AUS:[1,.12,.09,.29],NZL:[1,.12,.09,.25]};
function econ25(code=activeCode()){const a=ECON25[code]||[1,.12,.08,.15];return {income:a[0],service1:a[1],service2:a[2],mobility:a[3]};}
// Master v21 IMP-01: isolated integer-cent transaction contract and opt-in audit.
// RC8 still owns all balances. Shadow records are not a second spendable ledger.
function masterCents21(value){
  if(typeof value!=='number'||!Number.isFinite(value))throw new Error('Invalid EUR amount');
  const cents=Math.round(value*100);if(!Number.isSafeInteger(cents))throw new Error('Unsafe cents');return cents===0?0:cents;
}
function masterTransferQuote21(balance,fee,reserve=0){
  if(![balance,fee,reserve].every(Number.isSafeInteger)||fee<0||reserve<0)throw new Error('Invalid cents');
  // Retain RC8 commission rounding to whole EUR (4%).
  const commission=Number((BigInt(fee)*4n+5000n)/10000n*100n);
  const debit=fee+commission,closing=balance-debit;
  if(!Number.isSafeInteger(debit)||!Number.isSafeInteger(closing))throw new Error('Unsafe debit');
  return {opening:balance,fee,commission,debit,closing,reserve,eligible:closing>=reserve};
}
function masterCommit21(book,request){
  const {id,payer,payee,fee,reserve=0,revision,consent}=request;
  if(!book||!Number.isSafeInteger(book.revision)||!Array.isArray(book.events)||!book.balances)throw new Error('Invalid book');
  if(typeof id!=='string'||!id||book.events.some(e=>e.id===id))throw new Error('Duplicate or invalid event');
  if(revision!==book.revision||consent!==true)throw new Error('Stale or unapproved');
  if(typeof payer!=='string'||typeof payee!=='string'||payer===payee||[payer,payee].includes('external:commission')||![payer,payee,'external:commission'].every(k=>Object.hasOwn(book.balances,k)))throw new Error('Invalid account');
  const q=masterTransferQuote21(book.balances[payer],fee,reserve);
  if(!q.eligible)throw new Error('Insufficient discretionary funds');
  const balances={...book.balances,[payer]:q.closing,[payee]:book.balances[payee]+q.fee,'external:commission':book.balances['external:commission']+q.commission};
  if(!Object.values(balances).every(Number.isSafeInteger)||!Number.isSafeInteger(book.revision+1))throw new Error('Unsafe balance');
  return {revision:book.revision+1,balances,events:[...book.events,{id,payer,payee,currency:'EUR',fee:q.fee,commission:q.commission,debit:q.debit}]};
}
function masterAuditEnabled21(S=state){return S?.masterAudit21?.enabled===true&&masterModern21(S);}
function masterAuditEnable21(S=state){
  if(!masterModern21(S))return false;
  if(!S.masterAudit21)S.masterAudit21={schema:1,enabled:true,serial:0,events:[],errors:0};
  return S.masterAudit21.schema===1&&S.masterAudit21.enabled===true;
}
// Consolidated candidate: paired paid AI transfers, without changing RC8 selection rules.
function masterFullActive21(S=state){return S?.masterProfile21==='master'&&masterModern21(S);}
function masterModern21(S=state){return S?.masterProfile21!=='rc8'&&['conservative','balanced','ambitious','aggressive'].includes(S?.club?.deleg241?.economyMF31);}
function masterPairEventValid21(e){return !!e&&typeof e.pid==='string'&&typeof e.payer==='string'&&typeof e.payee==='string'&&e.payer!==e.payee&&e.currency==='EUR'&&e.id==='master-pair:'+e.serial&&[e.serial,e.season,e.week,e.opening,e.closing,e.sellerOpening,e.sellerClosing,e.fee,e.commission].every(Number.isSafeInteger)&&e.serial>0&&e.season>0&&e.week>=0&&e.fee>=0&&e.commission>=0&&e.closing>=0&&e.opening-e.closing===e.fee+e.commission-(e.sellOn?.payee===e.payer?e.sellOn.amount:0)&&e.sellerClosing-e.sellerOpening===e.fee-(e.sellOn?.amount||0)&&masterSellOnEventValid21(e);}
function masterSellOnEventValid21(e){
  if(e.sellOn===undefined)return true;
  const x=e.sellOn;return !!x&&typeof x.payee==='string'&&x.payee!==e.payee&&(x.payee!==e.payer||(x.closing===e.closing&&x.opening===e.opening-e.fee-e.commission))&&[x.amount,x.opening,x.closing].every(Number.isSafeInteger)&&x.amount>=0&&x.amount<=e.fee&&x.closing-x.opening===x.amount;
}
function masterJournalValid21(j){
  if(!j||j.schema!==1||![j.serial,j.count,j.fees,j.commissions].every(x=>Number.isSafeInteger(x)&&x>=0)||j.serial!==j.count||!Array.isArray(j.events)||j.events.length!==Math.min(j.count,256))return false;
  if(!Array.from(j.events).every((e,i)=>masterPairEventValid21(e)&&e.serial===j.serial-j.events.length+i+1))return false;
  const fees=j.events.reduce((a,e)=>a+BigInt(e.fee),0n),commissions=j.events.reduce((a,e)=>a+BigInt(e.commission),0n);
  return j.count<=256?fees===BigInt(j.fees)&&commissions===BigInt(j.commissions):fees<=BigInt(j.fees)&&commissions<=BigInt(j.commissions);
}
function masterPairedFee21(buyer,seller,fee,player,extra=null){
  if(!masterModern21()){chargeAITransfer25(buyer,fee);seller.money+=fee;return true;}
  if(!buyer||!seller||buyer===seller||!player||typeof player.id!=='string'||typeof fee!=='number'||fee<0||!Array.isArray(buyer.sq)||!seller.sq?.includes(player)||buyer.sq.some(p=>p.id===player.id))return false;
  try{
    const opening=masterCents21(buyer.money),credit=masterCents21(seller.money),amount=masterCents21(fee);
    const q=masterTransferQuote21(opening,amount,masterFullActive21()?masterCents21(masterAIReserve21(buyer,estimatedAIRevenue178(buyer))):0);
    if(!q.eligible||!Number.isSafeInteger(credit+amount)||!Number.isSafeInteger(masterCents21(buyer.agentPaid25||0)+q.commission))return false;
    const old=state.masterJournal21||{schema:1,serial:0,count:0,fees:0,commissions:0,events:[]};
    if(!masterJournalValid21(old))return false;
    const serial=old.serial+1,count=old.count+1,fees=old.fees+amount,commissions=old.commissions+q.commission;
    if(![serial,count,fees,commissions].every(Number.isSafeInteger))return false;
    const event={id:'master-pair:'+serial,serial,season:state.season??1,week:state.week??0,pid:player.id,payer:String(buyer.clubKey176||buyer.id||'buyer'),payee:String(seller.clubKey176||seller.id||'seller'),currency:'EUR',opening:q.opening,closing:q.closing+(extra?.entry.payee===String(buyer.clubKey176||buyer.id||'buyer')?extra.entry.amount:0),sellerOpening:credit,sellerClosing:credit+amount-(extra?.entry.amount||0),fee:amount,commission:q.commission};
    if(extra)event.sellOn=extra.entry;
    if(!masterPairEventValid21(event))return false;
    const journal={schema:1,serial,count,fees,commissions,events:[...old.events,event].slice(-256)};
    // All validation precedes both balance writes. Sell-on and roster settlement remain RC8-owned.
    buyer.money=q.closing/100;seller.money=event.sellerClosing/100;buyer.agentPaid25=(masterCents21(buyer.agentPaid25||0)+q.commission)/100;state.masterJournal21=journal;
    if(extra)extra.commit();
    masterAuditDebit21(buyer,fee,opening/100,q.commission/100,extra?.entry.payee===event.payer?extra.entry.amount:0);
    return true;
  }catch(_){return false;}
}
// R6: prepare sell-on accounting and contract before the primary settlement.
function masterPrepareSellOn21(buyer,seller,fee,player,claim){
  if(!claim||fee===0)return null;
  if(typeof claim.club!=='string'||!Number.isFinite(claim.rate)||claim.rate<0||claim.rate>1)throw Error('Invalid sell-on');
  const key=t=>t.clubKey176||((t.cc||activeCode())+'|'+t.name);
  const owner=[...(state.teams||[]),...(state.foreign||[])].find(t=>key(t)===claim.club);
  if(!owner)throw Error('Unknown sell-on owner');
  if(owner===seller)return null;
  const amount=masterCents21(Math.round(fee*claim.rate));
  if(amount>masterCents21(fee))throw Error('Sell-on exceeds fee');
  const opening=owner===buyer?masterTransferQuote21(masterCents21(buyer.money),masterCents21(fee)).closing:masterCents21(owner.id===0?state.club.budget:owner.money),closing=opening+amount;
  if(!Number.isSafeInteger(closing))throw Error('Unsafe sell-on');
  const entry={payee:String(owner.clubKey176||owner.id||'user'),amount,opening,closing};
  if(owner.id!==0)return {entry,commit(){owner.money=closing/100;}};
  const label='Clauză de revânzare: '+player.name,share=amount/100;
  const q=masterCashSettlement21(state.club.budget,{transfer:share});
  const staged={season:state.season,week:state.week,masterCash21:state.masterCash21};
  masterCashRecord21(staged,label,q);
  const old=state.club.financeYear;if(!old||!Array.isArray(state.finLog))throw Error('Missing user account');
  const transfer=masterCents21(old.transfer||0)+amount,sellOn=masterCents21(old.sellOn||0)+amount,cash=masterCents21(state.cashJournal||0)+amount;
  if(![transfer,sellOn,cash].every(Number.isSafeInteger))throw Error('Unsafe user accounting');
  const log=[{season:state.season,label,tickets:0,sponsor:0,tv:0,eu:0,wages:0,upkeep:0,tax:0,transfer:share,net:share},...state.finLog].slice(0,20);
  return {entry,commit(){state.masterCash21=staged.masterCash21;state.club.budget=closing/100;old.transfer=transfer/100;old.sellOn=sellOn/100;state.cashJournal=cash/100;state.finLog=log;},notify(){globalThis.MFChallenges?.finance(state,{transfer:share});inbox(`${player.name}: ai încasat ${money(share)} din următorul transfer.`,'offer');}};
}
function masterMovePaidAI21(buyer,seller,fee,player,contract=null){
  if(!masterFullActive21())return false;
  if(!buyer||!seller||buyer===seller||!Array.isArray(buyer.sq)||!Array.isArray(seller.sq)||!player||typeof player.id!=='string')return false;
  if(seller.sq.filter(p=>p.id===player.id).length!==1||!seller.sq.includes(player)||buyer.sq.some(p=>p.id===player.id))return false;
  if(contract&&(!Number.isFinite(contract.wage)||contract.wage<0||!Number.isInteger(contract.cy)||contract.cy<1||contract.cy>5||!Number.isFinite(contract.rel)))return false;
  const from=seller.sq.filter(p=>p!==player),to=[...buyer.sq,player],claim=state.sellOn176?.[player.id];
  let extra;try{extra=masterPrepareSellOn21(buyer,seller,fee,player,claim);}catch(_){return false;}
  if(!masterPairedFee21(buyer,seller,fee,player,extra))return false;
  seller.sq=from;buyer.sq=to;
  if(contract)Object.assign(player,contract);
  if(claim&&fee>0)delete state.sellOn176[player.id];
  try{extra?.notify?.();}catch(e){console.warn('Master sell-on notification',e);}
  return true;
}
// Source: CNT Integration v1.9, sheet Matrice, unmodified eight index columns.
const MASTER_CNT21_KEYS=["SPI","FEI","PPI","FPI","TDI","IDI","SQI","IRI"];
const MASTER_CNT21_ROWS={"ROU":[99.68488458333894,60.70331964011318,73.02527934563743,76.48589896941112,75.55403423549865,99.99863830504799,100,64.99727094997544],"ENG":[123.7545232568735,349.9800603127064,147.0396143934731,144.770256805632,119.1161543327187,101.9186486774638,100,289.9727094997544],"ESP":[116.6866526391829,223.1745057141829,106.3234879863118,129.7003695627905,109.7108686069309,99.99863830504799,100,565.2820951569747],"ITA":[115.5748680714157,254.9321991811445,113.7414057527987,129.4633420803744,81.36716688454004,99.93662036928288,100,127.1751287833886],"GER":[117.1498926008203,401.7422310874517,132.2037788604993,137.3260860094276,103.8919905022066,101.4162529242041,100,156.9210205958114],"FRA":[115.2278152271347,287.6052388253687,126.2694446473098,122.7541725395646,135.1500737054541,98.87621109562032,100,322.0931871632802],"POR":[110.4452530610667,82.56502896997061,99.56494068795712,98.97210614174327,121.418696697055,97.9664451804205,100,210.9592475293793],"NED":[107.5902045933837,204.3719022786148,139.1271687758871,122.4879658772562,113.0187046605777,97.56409187737907,100,195.0217365829914],"BEL":[111.283523834236,116.1495011656547,134.1818902648959,95.57401689963862,110.8767646664811,99.99863830504799,100,122.2986284695841],"TUR":[107.0499180366667,114.1689577568337,67.7503156005801,71.66855943214831,95.96384324562173,100.32447116469,100,138.3767786855135],"CZE":[106.3642590192505,65.20792923036143,97.9165145176267,80.57407903737449,86.73381282689529,99.99863830504799,100,81.72463993783118],"GRE":[104.6904349817603,78.82694010682081,98.08135713465974,98.62680241102768,92.47608405084014,99.99863830504799,100,89.58982750511993],"POL":[108.2352862548705,113.5923098565947,86.3775313253138,93.2227782571555,75.62079858673845,99.99863830504799,100,82.69653165382033],"DEN":[107.9430662641324,118.7583120222268,152.4794207555635,101.5141525349217,116.5632079216335,99.99863830504799,100,129.7206885021057],"NOR":[107.7741705797092,99.90901649812797,149.8419388830348,93.08086745902804,103.8166870168438,99.99863830504799,100,165.2831307564957],"SUI":[105.7602444493358,189.9913467252788,184.6237310770066,103.5583733306758,97.09355572278388,99.99863830504799,100,148.4907215539794],"AUT":[105.494965200139,109.1188261545337,135.1709459670941,88.5408400208632,98.57404177086978,99.99863830504799,100,108.8482011555437],"ISR":[100.5910480901473,99.35677632993078,166.491043203372,85.86216770553557,95.96384324562173,99.99863830504799,100,63.46348931573016],"SCO":[101.1824511056621,131.7269968397546,147.0396143934731,123.5374343826514,97.75510186985997,98.61554367657175,100,98.59932286529204],"CRO":[105.8906723514627,65.62199359378029,87.69627226157813,98.62680241102768,155.0125979757031,99.99863830504799,100,172.7066229556914],"CYP":[103.5922615872198,60.39441936153538,106.6531732203779,98.62680241102768,95.96384324562173,99.99863830504799,100,43.5309583729948],"SRB":[102.1339110422625,47.21435800389747,74.17917766486872,98.62680241102768,141.1691351213805,99.99863830504799,100,91.9269240735308],"SWE":[103.6429592485498,118.5637832719802,143.4130768187462,99.87716613357921,108.5883396974253,99.99863830504799,100,67.72634338800319],"HUN":[103.2250562979431,78.51736932790149,85.71816085718163,98.62680241102768,81.0518156869735,99.99863830504799,100,74.50583947736091],"UKR":[103.2142041155775,46.32696164563743,51.10121128024289,98.62680241102768,90.31944880372288,99.99863830504799,100,102.7903057240119],"SVN":[98.13731487929581,67.95618707243618,104.0156913478492,98.62680241102768,116.8722408352115,99.99863830504799,100,73.91506061742851],"AZE":[98.80905207336211,38.0354712960598,46.81530323738381,98.62680241102768,95.96384324562173,99.99863830504799,100,44.36910616360478],"BUL":[99.47336379688444,55.76497152250905,75.3330759841,98.62680241102768,95.96384324562173,99.99863830504799,100,48.42156097872428],"SVK":[99.84826531846154,70.62237767107808,95.44387526213107,98.62680241102768,103.43617685155,99.99863830504799,100,72.38863144411181],"KAZ":[97.08477248416453,68.08202187703658,54.72774885496981,98.62680241102768,95.96384324562173,99.99863830504799,100,46.57495216644566],"MDA":[93.13315436873269,30.66877703966009,71.04716794124093,98.62680241102768,95.96384324562173,99.99863830504799,100,43.25756130539788],"ARM":[94.0039756837523,32.86618094690884,63.13472232365492,98.62680241102768,95.96384324562173,99.99863830504799,100,45.82629670856385],"IRL":[94.85570509839346,186.8900208668729,139.7865392440193,98.62680241102768,105.0295856636958,99.99863830504799,100,72.57561305397874],"BIH":[96.07527703751079,34.85334789373918,66.26673204728273,98.62680241102768,122.5242740753683,99.99863830504799,100,56.61087834801342],"LAT":[92.93525175203162,53.07382959068448,93.96029170883371,98.62680241102768,95.96384324562173,99.99863830504799,100,43.22027230948576],"FIN":[95.05897386613651,107.2352823463961,140.4459097121514,98.62680241102768,84.07914305228789,99.99863830504799,100,51.62499025842467],"FRO":[89.88484053990143,52.93050778298917,149.0177257978696,98.62680241102768,95.96384324562173,99.99863830504799,100,45.53213280939694],"KOS":[90.73739337782912,24.76111507174908,67.420630366514,98.62680241102768,95.96384324562173,99.99863830504799,100,77.83490062654299],"ISL":[93.01807055537242,81.25397036643415,194.184602864923,98.62680241102768,95.96384324562173,99.99863830504799,100,56.13959370317678],"MKD":[91.51542200863803,29.11326155905669,61.65113877035756,98.62680241102768,108.8700652192681,99.99863830504799,100,58.85352658281231],"GEO":[94.00891622347147,35.560359747599,54.23322100387068,98.62680241102768,94.37445013212114,99.99863830504799,100,66.17535603508271],"BLR":[93.12072847402395,40.91407227275371,48.79341464178031,98.62680241102768,95.96384324562173,99.99863830504799,100,50.78679928354692],"LTU":[91.95120135394072,68.17115018785336,95.60871787916412,98.62680241102768,95.96384324562173,99.99863830504799,100,43.04013309837243],"ALB":[91.34099486695436,36.96676665092767,75.99244645223217,98.62680241102768,95.96384324562173,99.99863830504799,100,68.3721728905135],"MLT":[88.87718331303572,56.59780192473649,109.2906550929066,98.62680241102768,95.96384324562173,99.99863830504799,100,43.09309029005076],"LUX":[87.9272070839508,109.0853939646493,155.1169026280921,98.62680241102768,95.96384324562173,99.99863830504799,100,46.03104539861951],"MNE":[88.66959157303837,29.324300763213,68.73937130277834,98.62680241102768,148.4591306513727,99.99863830504799,100,47.99636477975073],"WAL":[86.59807156484668,93.2051778732782,147.0396143934731,98.62680241102768,95.96384324562173,99.99863830504799,100,78.05332389152453],"EST":[90.10677559670013,58.02950939800678,108.9609698588405,98.62680241102768,95.96384324562173,99.99863830504799,100,44.93051855625549],"NIR":[89.47019572561969,82.23563542342876,147.0396143934731,98.62680241102768,95.96384324562173,99.99863830504799,100,59.97066826557298],"GIB":[86.55590303665478,29.32285455709986,95.5262965706476,98.62680241102768,95.96384324562173,99.99863830504799,100,40.68453017572439],"AND":[81.763496358887,46.05235126147112,112.4226648165344,98.62680241102768,95.96384324562173,99.99863830504799,100,41.00090439817105],"SMR":[81.01272361469785,42.32017793971084,125.2803889451116,98.62680241102768,95.96384324562173,99.99863830504799,100,40.23735183717039],"RUS":[105.0675397358823,139.6456765959596,58.35428642969672,82.04802456959526,78.44425264239622,99.99863830504799,100,95.96191888223031],"BRA":[114.3953513220114,111.3876337210438,75.3330759841,98.62680241102768,134.8136098118297,101.5782700121064,100,212.9388623164523],"ARG":[111.5390393388459,69.17575800972935,75.3330759841,98.62680241102768,138.9181547799157,101.0034289228403,100,416.177310949494],"URU":[105.0241461026,53.52901352280889,108.4664420077414,98.62680241102768,152.6227665473075,99.99863830504799,100,144.2059692935719],"COL":[107.7350522704361,59.82555245963364,62.31050923848971,98.62680241102768,107.8788534341354,99.99863830504799,100,234.0405949850459],"CHI":[105.553829184175,72.44287058780031,78.4650857077278,98.62680241102768,95.96384324562173,99.99863830504799,100,81.72463993783118],"MEX":[107.6453211188746,113.4462350615453,88.52048534674333,98.62680241102768,70.58883180656699,100.3989286728815,100,115.9263631200638],"USA":[107.339865324578,403.4236595422926,164.8426170330416,98.62680241102768,75.05803018341805,99.99863830504799,100,85.75015793375702],"CAN":[99.04252234393705,229.1738076413516,137.4787426055567,98.62680241102768,71.06977172910202,99.99863830504799,100,103.152798114855],"CRC":[99.18737252196085,56.24253418993185,97.42198666652757,98.62680241102768,95.96384324562173,99.99863830504799,100,63.73518371703927],"HON":[97.95452582407671,26.75620058498125,75.3330759841,98.62680241102768,95.96384324562173,99.99863830504799,100,56.23276859444768],"MAR":[99.9951457732351,40.28318157234087,69.23389915387746,98.62680241102768,95.96384324562173,99.99863830504799,100,108.0601023138761],"EGY":[100.1577697540181,44.91086453555865,25.22092040605536,98.62680241102768,95.96384324562173,99.99863830504799,100,62.66692447762921],"RSA":[101.0073804253,59.15831166131412,68.40968606871226,98.62680241102768,95.96384324562173,99.99863830504799,100,53.19448967539729],"NGA":[100.4443041507502,32.34137363745921,21.09985498022932,98.62680241102768,91.9412578894231,99.99863830504799,100,62.92939509283049],"ALG":[99.89708484888294,50.50450988129806,53.73869315277155,98.62680241102768,95.96384324562173,99.99863830504799,100,77.83490062654299],"JPN":[103.7811071029279,187.572698184105,106.982858454444,98.62680241102768,77.66031667697648,99.76411806187272,100,137.2506690119451],"KOR":[99.9905081004646,166.1328540011144,94.61966217696587,98.62680241102768,72.08631646188653,99.72967066407477,100,96.60992736222323],"CHN":[101.8013908205595,291.1551256584818,77.97055785662867,98.62680241102768,95.96384324562173,101.0378879491352,100,46.20715510379273],"KSA":[101.3954532360561,125.7558318133854,77.14634477146346,98.62680241102768,95.96384324562173,99.28529148163312,100,60.43584488732447],"IRN":[102.8268058885298,49.3077916371444,32.80368078957527,98.62680241102768,95.96384324562173,99.99863830504799,100,87.63131785146203],"AUS":[101.8319315187702,181.2870045231943,149.1825684149026,98.62680241102768,79.73149012502955,100.6699060517989,100,93.44321763206294],"NZL":[94.0708788257829,103.1170138083208,142.588863733581,98.62680241102768,95.96384324562173,99.99863830504799,100,58.10892197990012],"FIJ":[88.66670959153551,19.79164631825286,67.09094513244793,98.62680241102768,95.96384324562173,99.99863830504799,100,41.15582636740437],"SOL":[87.75766738969335,9.274886817902093,123.3022775407151,98.62680241102768,95.96384324562173,99.99863830504799,100,41.04807556919462],"PNG":[85.7349493676865,23.94480526430997,95.44387526213107,98.62680241102768,95.96384324562173,99.99863830504799,100,41.35797757299804]};
function masterCountryReference21(code){const row=MASTER_CNT21_ROWS[code];return Array.isArray(row)?Object.fromEntries(MASTER_CNT21_KEYS.map((k,i)=>[k,row[i]])):null;}
const MASTER_STRATEGIES21={conservative:'Conservative',balanced:'Balanced',aggressive:'Aggressive',academy:'Academy First',trading:'Trading Club',elite:'Elite Performance'};
function masterStrategy21(S=state){const key=S?.club?.masterStrategy21;return masterModern21(S)&&Object.hasOwn(MASTER_STRATEGIES21,key)?key:null;}
function masterProjectPriority21(key,strategy){const priorities={conservative:{stadium:-12,training:5,medical:8},balanced:{},aggressive:{training:12,stadium:8},academy:{academy:30,training:12},trading:{scoutnet:24,academy:10},elite:{training:24,medical:18}};return priorities[strategy]?.[key]||0;}
function masterStrategyHTML21(){if(!masterModern21())return '';const value=masterStrategy21();return `<section class="panel"><h2 data-mf-static>Master Engine · Strategie delegată</h2><label data-mf-static>Priorități de dezvoltare <select id="masterstrategy21" ${state.live||state.club.deleg241?.pending?.length?'disabled':''}><option value="" ${value===null?'selected':''} data-mf-static>Priorități RC8</option>${Object.entries(MASTER_STRATEGIES21).map(([k,n])=>`<option value="${k}" ${k===value?'selected':''}>${n}</option>`).join('')}</select></label><p class="note" data-mf-static>Schimbă numai ordinea proiectelor eligibile. Bugetele, aprobările și regulile sportive RC8 rămân valabile.</p></section>`;}
function masterSeasonReport21(S){
  const clubs=[...(S.teams||[]),...(S.foreign||[])], groups=new Map(),ids=new Set();
  let duplicatePlayers=0,players=0,elite=0,ratingSum=0,ratedPlayers=0,freeAgents=0;
  const count=p=>{if(!p||typeof p.id!=='string')return;players++;if(ids.has(p.id))duplicatePlayers++;ids.add(p.id);if(Number.isFinite(p.ovr)){ratingSum+=p.ovr;ratedPlayers++;if(p.ovr>=90)elite++;}};
  for(const p of S.squad||[])count(p);for(const p of S.youth||[])count(p);for(const l of S.loans||[])count(l.p);
  for(const x of S.f2Free||[]){count(x.p);freeAgents++;}
  for(const t of clubs){if(t.id!==0)for(const p of t.sq||[])count(p);const code=t.cc||nationFor177(S);const key=code+':'+(t.div||1);const row=groups.get(key)||{country:code,division:t.div||1,clubs:0,ratings:[],reputations:[]};row.clubs++;if(Number.isFinite(t.str))row.ratings.push(t.str);if(Number.isFinite(t.rep))row.reputations.push(t.rep);groups.set(key,row);}
  const mean=a=>a.length?a.reduce((n,x)=>n+x,0)/a.length:null,round=n=>n===null?null:Math.round(n*100)/100;
  const leagues=[...groups.values()].map(({ratings,reputations,...r})=>{const m=mean(ratings),sigma=m===null?null:Math.sqrt(mean(ratings.map(x=>(x-m)**2)));return {...r,meanStrength:round(m),meanReputation:round(mean(reputations)),balance:sigma===null?null:round(Math.max(0,100*(1-sigma/15)))};}).sort((a,b)=>a.country.localeCompare(b.country)||a.division-b.division);
  // Measured sporting-power diagnostic from RC8 club strength. Only associations with all three inputs are normalized together.
  const observed=[];for(const code of Object.keys(MASTER_CNT21_ROWS)){const a=groups.get(code+':1'),b=groups.get(code+':2'),top=a?.ratings,lower=b?.ratings;if(top?.length>=5&&lower?.length&&top.length===a.clubs&&lower.length===b.clubs)observed.push({code,l1:mean(top),top5:mean(top.slice().sort((a,b)=>b-a).slice(0,5)),l2:mean(lower)});}
  const bases=['l1','top5','l2'].map(k=>mean(observed.map(x=>x[k]))),countrySPI={};
  if(bases.every(x=>Number.isFinite(x)&&x>0))for(const x of observed)countrySPI[x.code]=round(100*(.7*x.l1/bases[0]+.2*x.top5/bases[1]+.1*x.l2/bases[2]));
  const staff=Object.entries(S.club?.staff||{}).filter(([,n])=>Number.isFinite(n)).map(([role,level])=>({role,level})).sort((a,b)=>a.role.localeCompare(b.role));
  const points=S.internationalRC8?.seasons?.[S.season];
  const c=S.club,facilities=Object.fromEntries(['trainingLvl','academyLvl','scoutLvl','medical','stadiumLvl','capacity'].filter(k=>Number.isFinite(c[k])).map(k=>[k,c[k]]));
  const debtCents=masterCents21(Math.max(0,c.debt||0)+Math.max(0,c.recovery27?.principal||0)+Math.max(0,c.recovery27?.interestDue||0));
  const operating=masterOperatingSummary21(clubs,S.season),countryFEI=masterCountryFEI21(S,clubs);
  return {facilities,debtCents,countrySPI,countryFEI,operating,strategy:masterStrategy21(S),season:S.season,players,duplicatePlayers,elite,meanRating:ratedPlayers?Math.round(ratingSum/ratedPlayers*100)/100:null,freeAgents,leagues,staff,policy:S.club?.deleg241?.economyMF31||'original',budgetCents:masterCents21(S.club.budget),competitionCoverage:[...(points?.coverage||[])],coefficientClubs:Object.keys(points?.points||{}).length};
}
function masterCaptureSeason21(S=state){
  if(!masterModern21(S))return false;
  const old=S.masterSeason21;if(old!==undefined&&(old?.schema!==1||!Array.isArray(old.reports)))return false;
  if(old?.reports.some(r=>r.season>=S.season))return false;
  const report=masterSeasonReport21(S);if(masterFullActive21(S))masterRefreshCountry21(S,report);S.masterSeason21={schema:1,reports:[...(old?.reports||[]),report].slice(-5)};return true;
}
function masterSeasonHTML21(S=state){
  if(!masterModern21(S))return '';const reports=S.masterSeason21?.reports;const r=Array.isArray(reports)?reports.at(-1):null;
  if(!r||!Array.isArray(r.leagues)||!Number.isSafeInteger(r.budgetCents))return '<section class="panel"><h2 data-mf-static>Master Engine · Monitorizare</h2><p data-mf-static>Primul raport este disponibil după încheierea sezonului.</p></section>';
  return `<section class="panel"><h2>Master Engine · Sezon ${esc(r.season)}</h2><p>Jucători monitorizați: ${esc(r.players)} · Agenți liberi: ${esc(r.freeAgents)} · Rating 90+: ${esc(r.elite)}</p><p>Ligi monitorizate: ${esc(r.leagues.length)} · Cluburi cu coeficienți: ${esc(r.coefficientClubs)}</p><p>Identități duplicate detectate: ${esc(r.duplicatePlayers)} · Buget la final de sezon: ${money(r.budgetCents/100)}${Number.isSafeInteger(r.debtCents)?' · Datorii: '+money(r.debtCents/100):''}</p><p>Staff înregistrat: ${Array.isArray(r.staff)?r.staff.filter(x=>x.level>0).length:'—'} funcții · Acoperire competiții: ${Array.isArray(r.competitionCoverage)?esc(r.competitionCoverage.join(', ')):'—'}</p>${r.operating?.clubs?`<p>Decontări operaționale AI: ${esc(r.operating.clubs)} cluburi · flux net ${money(r.operating.net/100)}</p>`:''}<p class="note" data-mf-static>Raport de diagnostic; nu modifică regulamentele, contractele sau rezultatele.</p></section>`;
}
function chargeAITransfer25(t,fee){
  const opening=t.money,commission=Math.round(fee*.04);
  t.money-=fee+commission;t.agentPaid25=(t.agentPaid25||0)+commission;
  masterAuditDebit21(t,fee,opening,commission);
}
function masterAuditDebit21(t,fee,opening,commission,refundCents=0){
  const audit=masterAuditEnabled21()?state.masterAudit21:null;
  // Observe the buyer debit only. Seller and sell-on settlement remain RC8-owned.
  if(audit){try{
    if(audit.schema!==1||!Array.isArray(audit.events)||!Number.isSafeInteger(audit.serial)||audit.serial<0||!Number.isSafeInteger(audit.serial+1))throw new Error('Invalid audit state');
    const q=masterTransferQuote21(masterCents21(opening),masterCents21(fee));
    const closing=masterCents21(t.money),actualCommission=masterCents21(commission);
    audit.events.push({id:'ai-debit:'+ ++audit.serial,season:state.season,week:state.week,payer:t.clubKey176||String(t.id),currency:'EUR',opening:q.opening,closing,fee:q.fee,commission:actualCommission,expectedClosing:q.closing+refundCents,matched:closing===q.closing+refundCents&&actualCommission===q.commission});
  }catch(_){audit.errors=(Number.isSafeInteger(audit.errors)?audit.errors:0)+1;}}
}
function promotionPolicy25(code){return ['ROU','ENG','ESP','ITA'].includes(code)?{direct:2,play:4,total:3}:['GER','FRA'].includes(code)?{direct:2,play:0,total:2,relegationTie:true}:{direct:1,play:4,total:2};}
function exchangePolicy006(code, hasSecondTier){
  if(!hasSecondTier||(worldMode2917&&WORLD_CLOSED_2917.has(code)))return {direct:0,play:0,total:0,relegationTies:0};
  const custom=state?.mfWorld05?.exchange?.[code];if(custom)return {direct:custom,play:0,total:custom,relegationTies:0};
  if(state?.competitionRulesVersion===1&&code==='ROU')return {direct:2,play:0,total:2,relegationTies:2};
  const policy=promotionPolicy25(code);
  return {...policy,relegationTies:policy.relegationTie?1:0};
}
function twoLegExchange006(lower,upper){
  const [lg,ug]=simMatch(power(lower),power(upper),false);
  const [uh,lh]=simMatch(power(upper),power(lower),false);
  const pen=lg+lh===ug+uh;
  const winner=pen?(rng()<.5?lower:upper):lg+lh>ug+uh?lower:upper;
  return {winner,games:[{h:lower,a:upper,gh:lg,ga:ug},{h:upper,a:lower,gh:uh,ga:lh,pen}]};
}
function promotionPlan25(code,top,rank){
  const p=exchangePolicy006(code,Boolean(rank.length));
  const up=rank.slice(0,p.direct).map(t=>t.id),down=p.total?top.slice(-p.total).map(t=>t.id):[];
  let playoff=null;
  if(p.play&&rank.length>=p.direct+p.play){playoff=promotionPlayoff176(rank,p.direct);up.push(playoff.winner);}
  else if(p.play&&rank[p.direct])up.push(rank[p.direct].id);
  if(p.relegationTies===2){
    const ties=[];
    for(let i=0;i<2;i++){
      const lower=rank[p.direct+i].id,upper=top[top.length-p.total-1-i].id;
      const tie=twoLegExchange006(lower,upper);
      ties.push(tie);
      if(tie.winner===lower){up.push(lower);down.push(upper);}
    }
    playoff={ties,games:ties.flatMap(t=>t.games),relegationTie:true};
  }else if(p.relegationTies&&rank.length>p.direct&&top.length>p.total){
    const h=rank[p.direct].id,a=top[top.length-p.total-1].id,[gh,ga]=simMatch(power(h),power(a),true);
    const winner=gh===ga?(rng()<.5?h:a):gh>ga?h:a;
    playoff={winner,games:[{h,a,gh,ga,winner,pen:gh===ga}],relegationTie:true};
    if(winner===h){up.push(h);down.push(a);}
  }
  return {up,down,playoff};
}
function promotionText25(code,hasSecondTier){
  const p=exchangePolicy006(code,hasSecondTier);
  if(!p.direct)return hasSecondTier?'Divizii închise. Nu există promovare sau retrogradare între ele.':'Campionatul are un singur nivel în joc.';
  if(state?.mfWorld05?.exchange?.[code])return `${p.direct} echipe promovează direct, ${p.total} retrogradează direct; fără baraj.`;
  if(p.relegationTies===2)return 'Două echipe promovează direct, iar două retrogradează direct. Locurile 3 și 4 din Liga 2 joacă baraje tur-retur cu locurile 8 și 7 din play-out.';
  if(p.relegationTies)return 'Primele 2 promovează direct. Locul 3 joacă un baraj cu antepenultima din Liga 1.';
  return `Primele ${p.direct} din Liga 2 promovează direct. Locurile ${p.direct+1}–${p.direct+p.play} joacă baraj pentru ultimul loc. Ultimele ${p.total} din Liga 1 retrogradează.`;
}
function leagueRulesText006(code,div,counts){
  const custom=worldRule05(code,div);if(custom)return `${custom.count} echipe · ${custom.legs} manșe · ${custom.legs*(custom.count-1)} etape · fond premii ${money(custom.prize)}. ${promotionText25(code,counts.length>1)}`;
  const clubs=`${counts[div-1]} echipe.`;
  if(code==='ROU'&&div===1&&state.competitionRulesVersion===1)return `${clubs} 30 de etape, apoi play-off de 6 echipe pe 10 etape și play-out de 10 echipe pe 9 etape, cu punctele înjumătățite și rotunjite în sus. ${promotionText25(code,true)}`;
  if(code==='ROU'&&div===2&&state.competitionRulesVersion===1)return `${clubs} 21 de etape în manșă unică, apoi play-off de 6 și două grupe de play-out de câte 8. Punctele se păstrează. ${promotionText25(code,true)} Ultimele două din fiecare grupă coboară, iar locurile 6 joacă baraj pentru menținere.`;
  if(code==='ROU'&&div>1)return `${clubs} Tur-retur în formatul jocului. ${div===2?promotionText25(code,true)+' Ultimele două coboară în Liga 3.':div===3?`${state.competitionRulesVersion===1?'Cinci':'Două'} echipe urcă în Liga 2 și două coboară în Liga 4.`:'Două echipe urcă în Liga 3.'}`;
  if(code==='ROU'&&div===1)return `${clubs} După sezonul regulat, două grupe de câte 8 echipe, cu punctele păstrate. ${promotionText25(code,true)}`;
  return `${clubs} Tur-retur în formatul jocului. ${promotionText25(code,counts.length>1)}${code==='SUI'&&state.competitionRulesVersion===1?' FC Triesenberg joacă în sistemul elvețian. În realitate, calificarea lui europeană trece prin Cupa Liechtenstein, care rămâne în afara simulării.':''}`;
}
function leagueZone006(div,i,counts,policy){
  const direct=div===3&&policy.relegationTies===2?5:div>2?2:policy.direct;
  const down=div===1?policy.total:2;
  if(div>1&&i<direct)return 'pro';
  if(div===2&&i<direct+(policy.relegationTies||policy.play))return 'promotion176';
  if(div===2&&policy.relegationTies===2){
    if(i>=counts[1]-4)return 'rel';
    if(i>=counts[1]-6)return 'promotion176';
  }else if(div<counts.length&&i>=counts[div-1]-down)return 'rel';
  if(div===1&&i>=counts[0]-down-policy.relegationTies&&i<counts[0]-down)return 'promotion176';
  return '';
}
// Financial market: attribute purchases to buyer country/division, not current user's country.
// R16.1: use the actual career universe, independently of the 17 explicit economy policies.
function marketTeamKey161(t,S=state){
 if(!t||!S)return null;
 const code=t.cc||WORLD.find(x=>x[0]===t.country)?.[1]||(S.teams?.includes(t)?nationFor177(S):'');
 const div=t.div??1;
 return WORLD.some(x=>x[1]===code)&&Number.isInteger(div)&&div>=1&&div<=6?code+'|'+div:null;
}
function marketScope161(S=state){
 const scope=new Map();
 for(const t of [...(S?.teams||[]),...(S?.foreign||[])]){
  const key=marketTeamKey161(t,S);if(!key)continue;
  const [code,div]=key.split('|');if(!scope.has(code))scope.set(code,new Set());scope.get(code).add(+div);
 }
 return WORLD.filter(x=>scope.has(x[1])).map(x=>({code:x[1],divisions:[...scope.get(x[1])].sort((a,b)=>a-b)}));
}
function marketDivisions161(code,S=state){return marketScope161(S).find(x=>x.code===code)?.divisions||[];}
function priceBucket25(p,fee,buyer){
 const key=marketTeamKey161(buyer);
 if(!key||!p||!Number.isFinite(fee)||fee<=0||!Number.isFinite(p.value)||p.value<=0||!Number.isFinite(fee/p.value)||p.loanIn||p.kind==='imprumut')return;
 const s=state.marketYear25??={},b=s[key]??={n:0,nominal:0,relative:0,n80:0,nominal80:0,relative80:0,n80prime:0,relative80prime:0};
 b.n++;b.nominal+=fee;b.relative+=fee/p.value;if(p.ovr>=78&&p.ovr<=82){b.n80++;b.nominal80+=fee;b.relative80+=fee/p.value;if(p.age>=25&&p.age<=28){b.n80prime++;b.relative80prime+=fee/p.value;}}
}
function median25(a){if(!a.length)return null;a.sort((x,y)=>x-y);return a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2;}
function marketAudit25(){
 const S=state,groups={},ref={ovr:80,pot:80,age:26};reprice(ref);
 // No account initialization or RNG: diagnostics must not influence simulation.
 const debt=c=>[c.debt??0,c.recovery27?.principal??0,c.recovery27?.interestDue??0].every(v=>Number.isFinite(v)&&v>=0)?(c.debt??0)+(c.recovery27?.principal??0)+(c.recovery27?.interestDue??0):null;
 for(const t of [...S.teams,...S.foreign]){
  const key=marketTeamKey161(t,S);if(!key)continue;
  const b=groups[key]??={w:[],v:[],raw:[],ovrs:[],norm:[],clubs:0,wageOK:0,wageOver:0,clubCount:0,cash:[],debt:[],ratios:[],cashRatios:[],ages:[],u21:0,negativeCash:0,debtClubs:0};
  b.clubCount++;
  const annual=t.id?null:S.financeYears?.at(-1),annualValid=annual?.season===S.season;
  const revenue=t.id?t.revenue:annualValid?annual.revenue:null,payroll=t.id?t.payroll:annualValid?annual.wages:null;
  const ratio=Number.isFinite(revenue)&&revenue>0&&Number.isFinite(payroll)&&payroll>=0?payroll/revenue:null;
  if(Number.isFinite(ratio)){b.clubs++;b.ratios.push(ratio);if(ratio>=.45&&ratio<=.7)b.wageOK++;if(ratio>.7)b.wageOver++;}
  const cash=t.id?t.money:S.club.budget,liability=debt(t.id?t:S.club);
  if(Number.isFinite(cash)){b.cash.push(cash);if(cash<0)b.negativeCash++;if(Number.isFinite(revenue)&&revenue>0&&Number.isFinite(cash/revenue))b.cashRatios.push(cash/revenue);}
  if(liability!==null&&Number.isFinite(liability)){b.debt.push(liability);if(liability>0)b.debtClubs++;}
  for(const p of (t.id?t.sq:S.squad)||[]){
   if(Number.isFinite(p.age)&&p.age>0){b.ages.push(p.age);if(p.age<=21)b.u21++;}
   if(p.value>0&&Number.isFinite(p.value)&&Number.isFinite(p.ovr)){b.raw.push(p.value);b.ovrs.push(p.ovr);const normalized=p.value/Math.max(1,benchmarkValue25(p))*ref.value;if(Number.isFinite(normalized))b.norm.push(normalized);}
   if(p.ovr>=78&&p.ovr<=82&&p.age>=25&&p.age<=28&&Number.isFinite(p.value)&&p.value>0){const normalized=p.value/Math.max(1,benchmarkValue25(p))*ref.value;if(Number.isFinite(normalized))b.v.push(normalized);const wage=p.wage/Math.max(1,marketWage(p));if(Number.isFinite(wage)&&wage>=0)b.w.push(wage);}
  }
 }
 const rows={};
 for(const [k,b] of Object.entries(groups)){
  const tx=S.marketYear25?.[k]||{n:0,nominal:0,relative:0,n80:0,nominal80:0,relative80:0,n80prime:0,relative80prime:0};
  const transferPartial161=!!S.marketPartial25||(!Object.hasOwn(ECON25,k.split('|')[0])&&S.marketGlobalPartial161!==false);
  rows[k]={...tx,clubs:b.clubs,wageOK:b.wageOK,wageOver:b.wageOver,rosterSample:b.v.length,value80:median25(b.v),wageIndex:median25(b.w),rosterCount298:b.raw.length,medianValue298:median25(b.raw),medianRating298:median25(b.ovrs),normalizedValue298:median25(b.norm),normalizedSample298:b.norm.length,transferPremium298:!transferPartial161&&tx.n>=3?tx.relative/tx.n:null,price80:!transferPartial161&&tx.n80prime?Math.round(tx.relative80prime/tx.n80prime*13650000):null,
   transferPartial161,clubCount161:b.clubCount,cashSample161:b.cash.length,medianCash161:median25(b.cash),negativeCash161:b.negativeCash,debtSample161:b.debt.length,medianDebt161:median25(b.debt),debtClubs161:b.debtClubs,cashRevenueSample161:b.cashRatios.length,medianCashRevenue161:median25(b.cashRatios),medianWageRevenue161:median25(b.ratios),ageSample161:b.ages.length,medianAge161:median25(b.ages),u21Count161:b.u21};
 }
 const a=S.marketHistory25??=[];a.push({season:S.season,partial:!!S.marketPartial25,rows});S.marketHistory25=a.slice(-100);
}
function marketTrends298(key,S=state){
 const rows=(S.marketHistory25||[]).filter(x=>!x.partial&&x.rows?.[key]).map(x=>({season:x.season,...x.rows[key]}));
 const allComp=rows.filter(x=>x.normalizedSample298>=20&&x.normalizedValue298>0),paidRows=rows.filter(x=>!x.transferPartial161),allPaid=paidRows.filter(x=>x.n>=3&&x.transferPremium298>0);
 const comp=rows.filter(x=>x.rosterSample>=5&&Number.isFinite(x.value80)&&x.value80>0),raw=rows.filter(x=>x.rosterCount298>=20&&x.medianValue298>0),tx=paidRows.filter(x=>x.n80prime>=3&&x.price80>0);
 const series=a=>a.length?{first:a[0].season,last:a.at(-1).season,count:a.length}:null;
 const change=(a,k)=>a.length>1&&a[0][k]>0?(a.at(-1)[k]/a[0][k]-1)*100:null;
 return {key,observations:rows.length,transferObservations161:paidRows.length,normalizedValue:allComp.at(-1)?.normalizedValue298??null,normalizedSample:allComp.at(-1)?.normalizedSample298||0,normalizedChange:change(allComp,'normalizedValue298'),normalizedPeriod:series(allComp),premium:allPaid.at(-1)?.transferPremium298??null,premiumSample:allPaid.at(-1)?.n||0,premiumChange:change(allPaid,'transferPremium298'),premiumPeriod:series(allPaid),reference:comp.at(-1)?.value80??null,referenceSample:comp.at(-1)?.rosterSample||0,referenceChange:change(comp,'value80'),referencePeriod:series(comp),rawMedian:raw.at(-1)?.medianValue298??null,rawRating:raw.at(-1)?.medianRating298??null,rawSample:raw.at(-1)?.rosterCount298||0,rawChange:change(raw,'medianValue298'),rawPeriod:series(raw),txPrice:tx.at(-1)?.price80??null,txSample:tx.at(-1)?.n80prime||0,txChange:change(tx,'price80'),txPeriod:series(tx)};
}
