const governSportProjects7=['training','academy','medical','scoutnet'];
function governCapitalProject7(key,d=delegation241()){return governSportProjects7.includes(key)&&d.dynamic26&&d.modes.finance==='auto'&&d.modes.projects==='auto'&&economyMF31(d)!=='original';}
function governProjectEnvelope7(d,base,p){if(!governCapitalProject7('training',d))return base.projectBudget;const share={conservative:.30,balanced:.45,ambitious:.60,aggressive:.72}[economyMF31(d)]||0;return Math.max(base.projectBudget,Math.floor(Math.min(p.annual*share,p.head*.15)));}
function governProjectStress7(cost,delta){const risk=c1UserRisk(projectedFinance(),Math.max(0,delta)+pendingUpkeep294(),cost);return risk.base>=0&&risk.stressGap>=0&&risk.cash>=Math.max(risk.reserve,protectedCapitalMF31());}
function governTaskOrder7(){const S=state,need=FORMATIONS[S.club.formation].need,urgent=S.squad.length<18||Object.keys(need).some(k=>S.squad.filter(p=>p.pos===k).length<need[k]);const early=['sponsor','finance','renew','hire','youth'];const end=['tickets','training','dressing','press','tactic','lineup','fixed'];return early.concat(urgent?['scout','buy','sell','loan','projects']:['projects','scout','buy','sell','loan'],end);}
function governMissing7(){return governEssential7.filter(k=>!(state.club.staff?.[k]>0));}
function governHireScore7(k,l,target){const i=governEssential7.indexOf(k),c=state.club;return (l===0?100:0)+(i>=0?(l===0?300:50)-i*5:0)+(k==='medic'||k==='fizio'?Math.min(45,state.squad.filter(p=>p.inj>0).length*9):0)+(target-l)*8+(k==='fizio'?20:0)+(k==='media'?-35:0)+(masterFullActive21()?masterStaffPriority21(k,masterStrategy21()):0);}
function governProjectScore7(f){const c=state.club,level=c.staff?.general||0,profile=economyMF31(),sport=['training','academy','medical','scoutnet'],base=sport.includes(f.key)?80:35;const horizon=[0,1,1,2,3,5][level]||0;return base-(f.level||0)*6+(sport.includes(f.key)?horizon*3:0)+(profile==='aggressive'&&sport.includes(f.key)?15:0)+(f.key==='medical'?Math.min(30,state.squad.filter(p=>p.inj>0).length*5):0)+(f.key==='stadium'&&expectedAttendance(c)>=c.capacity*.95?30:0);}
function governNeededPlayer7(p){if(!p)return false;const peers=state.squad.filter(x=>x.pos===p.pos&&!x.loanIn).sort((a,b)=>b.ovr-a.ovr);const need=FORMATIONS[state.club.formation].need[p.pos]||1;const rank=peers.findIndex(x=>x.id===p.id);return rank>=0&&rank<need+1;}
function governWeakRenew7(p){const horizon=governHorizon7();const peers=state.squad.filter(x=>x.pos===p.pos&&x.id!==p.id&&!x.loanIn&&x.cy>=horizon&&x.cy>1&&x.ovr>=p.ovr+4);return p.age>=29&&p.ovr<DIVS[myDiv()].avg-5&&peers.length>=(FORMATIONS[state.club.formation].need[p.pos]||1)+1;}
function governDecision7(q){const a=q.args||{},c=state.club;let reason='';if(q.task==='hire'&&!a.renew&&governMissing7().length&&!governEssential7.includes(a.key))reason='Posturi esențiale vacante';if(q.task==='loan'&&governNeededPlayer7(state.squad.find(p=>p.id===a.id)))reason='Jucător necesar primei echipe';if(q.task==='renew'&&a.kind!=='crisis'){const p=state.squad.find(p=>p.id===a.id);if(p&&governWeakRenew7(p))reason='Succesiune: acoperire suficientă pe post';}if(q.task==='projects'&&governMissing7().length)reason='Staff esențial înaintea investițiilor noi';if(q.task==='projects'&&['vip','shop'].includes(a.key)){const base=Math.min(c.trainingLvl||1,c.academyLvl||1,c.medical||1,c.scoutLvl||1),level=c[a.key]||0;if(governMissing7().length)reason='Staff esențial înaintea facilităților complementare';else if(level>=base+2&&['balanced','ambitious','aggressive'].includes(economyMF31()))reason='Dezechilibru infrastructură: dezvoltare sportivă prioritară';}if(q.cost>0&&c.budget-q.cost<protectedCapitalMF31())reason='Rezervă de capital protejată';return {ok:!reason,reason:reason||'Mandat și priorități respectate'};}
function governMedicalRecovery7(){return Math.min(30,staffBonusRC5("medic")+staffBonusRC5("fizio")/2);}
function governHorizon7(){const l=state.club.staff.general||0;return l>=4?3:l>=2?2:1;}
function governSuccession7(){const horizon=governHorizon7(),need=FORMATIONS[state.club.formation].need;return Object.fromEntries(Object.keys(need).map(pos=>[pos,state.squad.filter(p=>p.pos===pos&&!p.loanIn).sort((a,b)=>b.ovr-a.ovr).slice(0,need[pos]).filter(p=>p.age+horizon>=34||p.cy<=horizon).length]));}
function governSuccessionWeight7(p,risks,w){const n=risks[p.pos]||0,l=state.club.staff.general||0;if(!n||!l||p.age>24)return 0;return Math.min(3,n)*(l/5)*(1+Math.min(4,Math.max(0,(p.scouted?p.pot:p.ovr)-w[p.pos]))*.25);}
function governProspect7(p,risks,w,est){return !!(staffModernRC5()&&(state.club.staff.general||0)>=3&&['ambitious','aggressive'].includes(economyMF31())&&risks[p.pos]>0&&p.scouted&&p.age<=23&&est>=w[p.pos]-3&&p.pot>=w[p.pos]+4);}
function governCount7(task,status){const c=state.club;let summary=c.governSummary7;if(!summary||summary.season!==state.season||!summary.tasks)summary=c.governSummary7={season:state.season,tasks:{}};const row=summary.tasks[task]??={approved:0,deferred:0};row[status]=(row[status]||0)+1;}
function governDeferred7(q,reason){governCount7(q.task,'deferred');const d=delegation241(),prev=d.log.findLast(x=>x.season===state.season&&x.task===q.task&&x.status==='Amânat'&&x.extra===reason&&x.text===q.text);if(prev){prev.count=(prev.count||1)+1;return;}delegationLog241(q,'Amânat',reason);}
function governMetrics7(){
 const S=state,c=S.club,players=S.squad,roles=Object.keys(STAFF),mean=xs=>xs.reduce((a,b)=>a+b,0)/Math.max(1,xs.length),f=facilitySpecs(c),financial=projectedFinance(),fy=S.financeYears?.at(-1),round=n=>Math.round(n*10)/10,unit=n=>clamp(n,0,100),division=myDiv(),depth=Math.max(1,...S.teams.map(t=>t.div||1)),pos=tablePos(0),teams=Math.max(1,divIds(division).length),xi=aiXI(players,c.formation),power=round((xi.att+xi.def)/2),rep=S.teams[0]?.rep??null;
 const staff=round(mean(roles.map(k=>c.staff[k]||0))*20),medical=round(mean([c.medical||0,...['medic','fizio','fizic'].map(k=>c.staff[k]||0)])*20),academy=c.academyLvl||1,infrastructure=round(mean(f.filter(x=>!x.strategic298).map(x=>unit(100*(x.level||0)/Math.max(1,x.max))))),wageRatio=round((financial.ratio||0)*100),actualWageRatio=Number.isFinite(fy?.wageRatio)?round(fy.wageRatio*100):null;
 const leagueScore=unit(100*(depth-division+1)/depth),positionScore=unit(100*(teams-Math.max(1,pos))/Math.max(1,teams-1));
 const debt=totalDebt27(c),financeScore=round(.5*unit(100*(c.budget-debt)/Math.max(1,financial.reserve))+.5*unit(100-(wageRatio-50)*2));
 const scores={sport:round(.7*leagueScore+.3*positionScore),finance:financeScore,lot:unit(power),staff,academy:unit(academy*20),medical,infrastructure,reputation:Number.isFinite(rep)?unit(rep):null};
 const scoreValues=Object.values(scores).filter(Number.isFinite);
 return {division,position:pos,capital:Math.round(c.budget),debt:Math.round(debt),squadValue:Math.round(players.reduce((n,p)=>n+(p.value||0),0)),squadRating:round(mean(players.map(p=>p.ovr))),power,staff,medical,academy,infrastructure,wageRatio,actualWageRatio,actualSeason:fy?.season??null,reputation:rep,index:round(mean(scoreValues)),domains:scoreValues.length,scores};
}
function governSnapshot7(){const S=state,c=S.club,history=Array.isArray(c.governHistory7)?c.governHistory7:(c.governHistory7=[]);if(history.at(-1)?.season===S.season)return;history.push({season:S.season,...governMetrics7(),summary:c.governSummary7?.season===S.season?JSON.parse(JSON.stringify(c.governSummary7.tasks)):null});}
function governHireRows7(){const d=delegation241(),c=state.club;if(d.modes.hire==='manual')return '<p data-mf-static>Angajările sunt manuale.</p>';if(!staffModernRC5())return '<p data-mf-static>Motorul original păstrează recrutarea clasică.</p>';const missing=governMissing7(),rows=staffPool294(d).map(k=>({k,l:c.staff[k]||0,t:staffTarget26(k)})).filter(x=>x.l<x.t&&(!missing.length||missing.includes(x.k))).sort((a,b)=>governHireScore7(b.k,b.l,b.t)-governHireScore7(a.k,a.l,a.t)).slice(0,6);return rows.map((r,i)=>{const check=staffHireCheck26(r.k,r.l+1,false,true);return `<p><b>${i+1}. ${esc(STAFF[r.k].name)} · ${r.l} → ${r.l+1}</b><br><small>${esc(check.ok?'Eligibil':check.reason||'Indisponibil')} · ${money(staffWage(r.l+1,r.k))}/săpt.</small></p>`;}).join('')||'<p data-mf-static>Nu sunt angajări sau promovări prioritare.</p>';}
function governHTML7(){const c=state.club,m=governMetrics7();
 const history=Array.isArray(c.governHistory7)?c.governHistory7.filter(x=>Number.isSafeInteger(x?.season)&&x.season>0):[];
 const prior=history.filter(x=>x.season<state.season).at(-1),delta=(k,v)=>prior&&Number.isFinite(prior[k])&&Number.isFinite(v)?' · '+(v-prior[k]>0?'+':'')+(['capital','debt','squadValue'].includes(k)?money(Math.round(v-prior[k])):Math.round((v-prior[k])*10)/10):'';const labels=[['division','Divizie'],['position','Loc în campionat'],['capital','Capital'],['debt','Datorii'],['squadValue','Valoare lot'],['squadRating','Rating mediu'],['power','Putere nominală XI'],['staff','Acoperire și nivel staff /100'],['medical','Medical /100'],['academy','Academie'],['infrastructure','Infrastructură /100'],['wageRatio','Salarii / venituri proiectate %'],['actualWageRatio','Salarii / venituri ultimul an încheiat %'],['reputation','Reputație']];return `<section class="panel"><div class="eyebrow" data-mf-static>PLAN STRATEGIC</div><h2 data-mf-static>Progresul clubului</h2><div class="cardmetrics"><div><small data-mf-static>Indicele de progres</small><b>${m.index}/100${delta('index',m.index)}</b></div><div><small data-mf-static>Dimensiuni disponibile</small><b>${m.domains}/8</b></div></div><p data-mf-text>Director general: ${Number(c.staff.general)||0}/5 · ${economyLabelMF31()} · ${governMissing7().length?'Posturi esențiale vacante: '+governMissing7().map(k=>STAFF[k].name).join(', '):'Posturi esențiale acoperite'}</p><p class="note" data-mf-static>Deciziile automate sunt verificate strategic; aprobările utilizatorului rămân obligatorii.</p><details><summary data-mf-static>Priorități de angajare și promovare</summary>${governHireRows7()}</details><details><summary data-mf-static>Indicatori și evoluție sezonieră</summary>${labels.map(([k,label])=>`<div class="hrow"><b data-mf-text>${label}</b><span>${!Number.isFinite(m[k])?'—':['capital','debt','squadValue'].includes(k)?money(m[k]):m[k]}${delta(k,m[k])}</span></div>`).join('')}<p class="note" data-mf-static>Indicele orientativ folosește media domeniilor cu date disponibile. Evoluția se măsoară față de ultimul sezon înregistrat.</p></details><details><summary data-mf-static>Ultimele 5 sezoane · indice de progres</summary>${history.slice(-5).reverse().map(x=>`<div class="hrow"><b>S${x.season}</b><span>${Number.isFinite(x.index)?x.index+'/100':'—'} · ${(Number.isFinite(x.squadValue)?money(x.squadValue):'—')}</span></div>`).join('')||'<p data-mf-static>Nu există încă sezoane înregistrate.</p>'}</details><details><summary data-mf-static>Investiții sportive prioritare</summary>${facilitySpecs(c).filter(f=>governSportProjects7.includes(f.key)&&f.level<f.max).sort((a,b)=>governProjectScore7(b)-governProjectScore7(a)).map(f=>{const check=projectCheck294(f);return `<p>${esc(f.name)} · ${money(f.cost)} · ${esc(check.ok?'Eligibil':check.reason||'Indisponibil')}</p>`;}).join('')||'<p data-mf-static>Toate facilitățile sportive sunt la maxim.</p>'}</details><details><summary>Succesiunea lotului · ${governHorizon7()} sezoane</summary>${Object.entries(governSuccession7()).map(([k,v])=>`<p data-mf-text>${esc(POS[k]||k)}: ${v} titulari cu risc de expirare sau vârstă</p>`).join('')}</details><details><summary data-mf-static>Decizii strategice recente</summary>${Object.entries(c.governSummary7?.season===state.season?c.governSummary7.tasks||{}:{}).map(([k,v])=>`<p>${esc(TASK241[k]?.[0]||k)}: ${Number.isSafeInteger(v?.approved)?v.approved:0} executate · ${Number.isSafeInteger(v?.deferred)?v.deferred:0} amânate</p>`).join('')}${delegation241().log.slice(-8).reverse().map(x=>`<p>${esc(x.status)} · ${esc(x.text)} ${esc(x.extra||'')}${Number.isSafeInteger(x.count)&&x.count>1?' (×'+x.count+')':''}</p>`).join('')}</details></section>`;}
const governStrategicBase7=strategicPlan294;strategicPlan294=function(){return governHTML7()+governStrategicBase7();};
const governDelegationBase7=delegationHTML241;delegationHTML241=function(){return governHTML7()+governDelegationBase7();};

// Unified candidate: display the seasonal diagnostic in the existing strategic plan.
function masterLedgerHTML21(){if(!masterModern21())return '';const j=state.masterJournal21;if(!masterJournalValid21(j))return '';return `<section class="panel"><h2 data-mf-static>Master Engine · Decontări AI</h2><p>${esc(j.count)} decontări validate · taxe transfer ${money(j.fees/100)} · comisioane ${money(j.commissions/100)}</p><p class="note" data-mf-static>Două trasee AI–AI; valorile sunt cumulative. Ultimele 256 de decontări sunt reținute pentru audit. Nu reprezintă întregul jurnal contabil al carierei.</p></section>`;}
const masterPlanBase21=strategicPlan294;strategicPlan294=function(){return masterStrategyHTML21()+masterCountryHTML21()+masterSeasonHTML21()+masterLedgerHTML21()+masterPlanBase21();};

function masterCountryHTML21(){if(!masterModern21())return '';const code=activeCode(),row=(masterFullActive21()?state.masterCountry21?.rows?.[code]?.values:null)||masterCountryReference21(code);if(!row)return '';const reports=state.masterSeason21?.reports,report=Array.isArray(reports)?reports.at(-1):null,spi=report?.countrySPI?.[code];return `<section class="panel"><h2 data-mf-static>Master Engine · Indici naționali</h2><p class="note" data-mf-static>Indici CNT: SPI și FEI se actualizează pentru cohorte cu date complete. Fără multiplicatori suplimentari în joc.</p><div class="cardmetrics">${Object.entries(row).map(([k,v])=>`<div><small>${k}</small><b>${displayNumberRC8(v,1,'ro')}</b><small data-mf-text>${masterFullActive21()&&Number.isSafeInteger(state.masterCountry21?.rows?.[code]?.measuredSeason?.[k])?'S'+esc(state.masterCountry21.rows[code].measuredSeason[k]):'Referință'}</small></div>`).join('')}</div><p>SPI observat RC8: ${Number.isFinite(spi)?displayNumberRC8(spi,1,'ro')+' · S'+esc(report.season):'Date complete indisponibile'}</p><p class="note" data-mf-static>SPI observat folosește forța cluburilor din L1, primele cinci și L2; normalizat doar în cohorta cu date complete. FEI: TV 40%, comercial 35%, bilete 25%; veniturile AI plafonate sunt repartizate proporțional numai pentru contabilizare. Indicii fără măsurători complete păstrează ultima valoare.</p></section>`;}
const masterProjectBase21=governProjectScore7;governProjectScore7=function(f){return masterProjectBase21(f)+masterProjectPriority21(f.key,masterStrategy21());};
const masterChangeBase21=changeStaff241;changeStaff241=function(el){if(el?.id!=='masterstrategy21')return masterChangeBase21(el);if(!masterModern21()||state.live||state.club.deleg241?.pending?.length)return true;if(el.value!==''&&!Object.hasOwn(MASTER_STRATEGIES21,el.value))return true;if(el.value)state.club.masterStrategy21=el.value;else delete state.club.masterStrategy21;save();render();return true;};

// v21 consolidated integration: explicit opt-in; legacy/Original paths remain unchanged.
const MASTER_CASH_FIELDS21=['tickets','sponsor','tv','eu','wages','upkeep','tax','transfer','travel','interest','loan','owner','commercial','capex','agent','equity','parachute'];
function masterCashSettlement21(balance,f){
 const opening=masterCents21(balance),flows={...f},legs={};let net=0;
 for(const k of MASTER_CASH_FIELDS21){const cents=masterCents21(f[k]??0);if(Object.hasOwn(f,k))flows[k]=cents/100;if(cents){legs[k]=cents;net+=cents;if(!Number.isSafeInteger(net))throw Error('Master cash overflow');}}
 const closing=opening+net;if(!Number.isSafeInteger(closing))throw Error('Master cash overflow');return {opening,closing,net,flows,legs};
}
function masterCashValid21(j){
 return !!j&&j.schema===1&&Number.isSafeInteger(j.count)&&j.count>=0&&Array.isArray(j.events)&&j.events.length===Math.min(j.count,256)&&Array.from(j.events).every((e,i)=>!!e&&e.id===j.count-j.events.length+i+1&&typeof e.label==='string'&&[e.opening,e.closing,e.net,e.season,e.week].every(Number.isSafeInteger)&&e.legs&&typeof e.legs==='object'&&!Array.isArray(e.legs)&&Object.entries(e.legs).every(([k,v])=>MASTER_CASH_FIELDS21.includes(k)&&Number.isSafeInteger(v))&&Object.values(e.legs).reduce((a,b)=>a+BigInt(b),0n)===BigInt(e.net)&&BigInt(e.closing)-BigInt(e.opening)===BigInt(e.net));
}
function masterCashRecord21(S,label,q){const old=S.masterCash21||{schema:1,count:0,events:[]};if(!masterCashValid21(old))throw Error('Master cash journal invalid');const count=old.count+1;if(!Number.isSafeInteger(count))throw Error('Master cash journal overflow');const e={id:count,season:S.season,week:S.week||0,label:String(label),opening:q.opening,closing:q.closing,net:q.net,legs:q.legs};const journal={schema:1,count,events:[...old.events,e].slice(-256)};if(!masterCashValid21(journal))throw Error('Master cash event invalid');S.masterCash21=journal;}
function masterRenewalAccept21(p,offer,quote){
 if(!Number.isFinite(offer)||!Number.isFinite(quote)||offer<50||quote<0)return false;
 const floor=Math.max(50,Math.round(Math.max(quote*.68,(p.wage||0)*.75)/50)*50);
 return offer>=floor;
}
function masterAIAssetStrategy21(t){const key=t.masterStrategy21;if(Object.hasOwn(MASTER_STRATEGIES21,key))return key;
 if(recoveryDebt27(t)>0||t.c1Credit?.arrears>0)return 'conservative';
 if(t.ownerType178==='investor')return 'trading';
 if(t.ownerType178==='ambitious')return (t.rep||t.str)>=80?'elite':'aggressive';
 if((t.academy||1)>(t.training||1))return 'academy';
 return 'balanced';}

function masterAIAssets21(t,revenue,reserve){
 if(recoveryDebt27(t)||t.money<=reserve+revenue*.1)return [];
 const strategy=masterAIAssetStrategy21(t),weights={conservative:[.12,.12],balanced:[.3,.3],aggressive:[.4,.4],academy:[.5,.2],trading:[.35,.2],elite:[.2,.5]}[strategy],keys=strategy==='elite'?['training','academy']:['academy','training'],done=[];
 for(const key of keys){const level=t[key],chance=weights[key==='academy'?0:1];if(!Number.isFinite(level)||level>=5||level<1||rng()>=chance)continue;const cost=facCost(level+1);if(Number.isFinite(cost)&&cost>0&&t.money-reserve>=cost){t.money-=cost;t[key]=Math.min(5,level+1);done.push({key,cost});}}
 return done;
}
function masterRefreshCountry21(S,r){if(!Number.isSafeInteger(r?.season)||r.season<1||r.season>S.season||r.season<(S.masterCountry21?.season||0))return false;const old=S.masterCountry21?.rows||{},rows={};for(const code of Object.keys(MASTER_CNT21_ROWS)){const ref=masterCountryReference21(code),prior=old[code],values={...ref,...prior?.values},measuredSeason={...prior?.measuredSeason};for(const [key,data] of [['SPI',r.countrySPI],['FEI',r.countryFEI]])if(Number.isFinite(data?.[code])&&data[code]>=0){values[key]=data[code];measuredSeason[key]=r.season;}rows[code]={values,measuredSeason};}S.masterCountry21={schema:1,season:r.season,rows};return true;}
function masterProfileHTML21(){const current=masterFullActive21()?'master':'rc8',busy=state.live||state.club.deleg241?.pending?.length;return `<section class="panel"><h2 data-mf-static>Motorul carierei</h2><label data-mf-static>Profil <select id="masterprofile21" ${busy?'disabled':''}><option value="rc8" ${current==='rc8'?'selected':''}>RC8 / Original</option><option value="master" ${current==='master'?'selected':''} data-mf-static>Master Engine v21 (candidat)</option></select></label><p class="note" data-mf-static>Master activează decontarea în cenți, protecția contractelor AI și investițiile legate de active. Nu convertește retroactiv cariera. Exportă salvarea înainte de activare.</p></section>`;}
const masterFullPlanBase21=strategicPlan294;strategicPlan294=function(){return masterProfileHTML21()+masterFullPlanBase21();};
const masterFullChangeBase21=changeStaff241;changeStaff241=function(el){if(el?.id!=='masterprofile21')return masterFullChangeBase21(el);if(!state||state.live||state.club.deleg241?.pending?.length||!['rc8','master'].includes(el.value))return true;const d=delegation241();if(el.value==='master'){if(!['conservative','balanced','ambitious','aggressive'].includes(d.economyMF31)){state.masterPreviousEconomy21=d.economyMF31||'original';d.economyMF31='balanced';}state.masterProfile21='master';}else{state.masterProfile21='rc8';if(state.masterPreviousEconomy21&&Object.hasOwn(MF31_ECONOMY,state.masterPreviousEconomy21))d.economyMF31=state.masterPreviousEconomy21;delete state.masterPreviousEconomy21;}save();render();return true;};

// v21 integration continuation: cash reserve and independently reconciled AI annual operating legs.
function masterSixMonthReserve21(annual,ops,weeklyDelta=0){
 if(![annual,ops,weeklyDelta].every(Number.isFinite)||annual<0||ops<0)throw Error('Master reserve inputs');
 const cents=masterCents21((annual+ops+52*Math.max(0,weeklyDelta))/2);
 return cents/100;
}
function masterReserveAllows21(balance,fee,reserve){
 try{return fee>=0&&reserve>=0&&masterCents21(balance)-masterCents21(fee)>=masterCents21(reserve);}catch(_){return false;}
}
function masterAIReserve21(t,revenue,weeklyDelta=0){
 // The same recurring-cost categories as settleAI, forecast with current RC8 schedule.
 const e=countryEcon(t),matches=state.expansionRulesVersion===1?domesticMatchCount007(t.cc,e.d,e.n):t.cc==='ROU'&&e.d===1?44:2*(e.n-1);
 const policy=econ25(t.cc),service=e.d===1?policy.service1:e.d===2?policy.service2:.06;
 const ops=Math.max(0,Math.round(Math.max(0,revenue)*(.12+service*.52)+q2VenueCost(t,matches)+c1AIInterest(t,revenue)));
 return masterSixMonthReserve21(aiPayroll178(t),ops,weeklyDelta);
}
function masterOperatingValid21(e){
 if(!e||e.schema!==1||!Number.isSafeInteger(e.season)||e.season<1||![e.opening,e.closing,e.net].every(Number.isSafeInteger)||!e.legs)return false;
 const keys=['domestic','parachute','pay','ops','tax'];
 return Object.keys(e.legs).length===keys.length&&keys.every(k=>Object.hasOwn(e.legs,k)&&Number.isSafeInteger(e.legs[k])&&e.legs[k]>=0)&&e.net===e.legs.domestic+e.legs.parachute-e.legs.pay-e.legs.ops-e.legs.tax&&e.closing-e.opening===e.net&&(e.domesticBreakdown===undefined||masterDomesticValid21(e.domesticBreakdown,e.legs.domestic));
}
function masterAIAnnualOperating21(t,season,flows,nominalDomestic=null){
 if(t.masterOperating21!==undefined&&(!masterOperatingValid21(t.masterOperating21)||t.masterOperating21.season>=season))throw Error('Master AI operating duplicate/invalid');
 const keys=['domestic','parachute','pay','ops','tax'];
 const legs=Object.fromEntries(keys.map(k=>[k,masterCents21(flows[k])]));
 const opening=masterCents21(t.money),net=legs.domestic+legs.parachute-legs.pay-legs.ops-legs.tax;
 const e={schema:1,season,opening,closing:opening+net,net,legs};
 if(nominalDomestic!==null)e.domesticBreakdown=masterDomesticAllocation21(legs.domestic,nominalDomestic);
 if(!masterOperatingValid21(e))throw Error('Master AI operating invalid');
 t.masterOperating21=e;t.money=e.closing/100;return e;
}
function masterOperatingSummary21(clubs,season){
 const totals={domestic:0,parachute:0,pay:0,ops:0,tax:0},out={clubs:0,net:0,totals};
 for(const t of clubs){const e=t.masterOperating21;if(t.id===0||!masterOperatingValid21(e)||e.season!==season)continue;out.clubs++;out.net+=e.net;for(const k of Object.keys(totals))totals[k]+=e.legs[k];}
 if(![out.net,...Object.values(totals)].every(Number.isSafeInteger))throw Error('Master AI totals overflow');return out;
}

// v21: credit attribution, not an additional source of money. Preserve the funded aggregate exactly.
function masterDomesticValid21(parts,total){
 const keys=['tv','commercial','gate','prize'];
 return !!parts&&Object.keys(parts).length===keys.length&&keys.every(k=>Object.hasOwn(parts,k)&&Number.isSafeInteger(parts[k])&&parts[k]>=0)&&Number.isSafeInteger(total)&&total>=0&&keys.reduce((a,k)=>a+parts[k],0)===total;
}
function masterDomesticAllocation21(total,nominal){
 const keys=['tv','commercial','gate','prize'],parts=Object.fromEntries(keys.map(k=>[k,0]));
 if(!Number.isSafeInteger(total)||total<0)throw Error('Master domestic total');
 const weights=keys.map(k=>masterCents21(nominal[k]));
 if(weights.some(x=>x<0))throw Error('Master domestic negative component');
 const denominator=weights.reduce((a,b)=>a+BigInt(b),0n);
 if(!denominator){if(total)throw Error('Master domestic funding without source');return parts;}
 const amount=BigInt(total),remainders=[];
 for(const [i,k] of keys.entries()){const product=amount*BigInt(weights[i]);parts[k]=Number(product/denominator);remainders.push({k,i,r:product%denominator});}
 let remaining=total-Object.values(parts).reduce((a,b)=>a+b,0);
 remainders.sort((a,b)=>a.r===b.r?a.i-b.i:a.r>b.r?-1:1);
 for(let i=0;i<remaining;i++)parts[remainders[i].k]++;
 if(!masterDomesticValid21(parts,total))throw Error('Master domestic attribution');return parts;
}
function masterUserDomesticValid21(r){return !!r&&r.schema===1&&Number.isSafeInteger(r.season)&&r.season>=1&&typeof r.complete==='boolean'&&masterDomesticValid21(r.parts,r.total)&&r.parts.prize===0;}
function masterUserDomesticRecord21(S,before,f){
 const a=S.club.financeYear,old=a.masterDomestic21;
 const prev=masterCents21(before),valid=masterUserDomesticValid21(old)&&old.season===S.season;
 const r=valid?{...old,parts:{...old.parts}}:{schema:1,season:S.season,complete:prev===0,total:0,parts:{tv:0,commercial:0,gate:0,prize:0}};
 // A mid-season opt-in or intervening Original-mode receipt makes this season incomplete.
 if(r.total!==prev)r.complete=false;
 for(const [key,field] of [['tv','tv'],['commercial','sponsor'],['gate','tickets']]){const n=masterCents21(Math.max(0,f[field]||0));r.parts[key]+=n;r.total+=n;}
 if(r.total!==masterCents21(a.domestic))r.complete=false;
 if(!masterUserDomesticValid21(r))throw Error('Master user domestic attribution');a.masterDomestic21=r;
}
function masterCountryFEI21(S,clubs){
 if(!masterFullActive21(S))return {};
 const groups=new Map(),keys=['tv','commercial','gate'];
 for(const t of clubs){const code=t.cc||nationFor177(S);if(!Object.hasOwn(MASTER_CNT21_ROWS,code))continue;
  const g=groups.get(code)||{code,complete:true,tv:0,commercial:0,gate:0};groups.set(code,g);
  let parts;
  if(t.id===0){const r=S.club?.financeYear?.masterDomestic21;if(masterUserDomesticValid21(r)&&r.complete&&r.season===S.season&&r.total===masterCents21(S.club.financeYear.domestic))parts=r.parts;}
  else{const e=t.masterOperating21;if(masterOperatingValid21(e)&&e.season===S.season&&e.domesticBreakdown)parts=e.domesticBreakdown;}
  if(!parts){g.complete=false;continue;}for(const k of keys)g[k]+=parts[k];
 }
 const observed=[...groups.values()].filter(g=>g.complete&&keys.every(k=>Number.isSafeInteger(g[k])&&g[k]>=0));
 if(!observed.length)return {};
 const mean=Object.fromEntries(keys.map(k=>[k,observed.reduce((n,g)=>n+g[k],0)/observed.length]));
 if(!keys.every(k=>Number.isFinite(mean[k])&&mean[k]>0))return {};
 return Object.fromEntries(observed.map(g=>[g.code,Math.round(10000*(.4*g.tv/mean.tv+.35*g.commercial/mean.commercial+.25*g.gate/mean.gate))/100]));
}
function masterRelegationWage21(p){
 // Only an explicit existing clause, not an inferred blanket reduction.
 const factor=p.contract?.relegation;
 if(!Number.isFinite(factor)||factor<=0||factor>1||!(p.cy>0))return p.wage;
 return Math.max(50,Math.round(p.wage*factor/50)*50);
}

// R3: stage capped receipts and validate persistent Master measurements.
function masterCapPreview21(f,before,cap){
 const out={...f};let room=Math.max(0,masterCents21(cap)-masterCents21(before));
 for(const k of ['tv','sponsor','tickets']){if(!Object.hasOwn(out,k))continue;const n=masterCents21(out[k]);if(n>0){const allowed=Math.min(room,n);out[k]=allowed/100;room-=allowed;}}return out;
}
function masterCountryValid21(x,season){
 if(!x||x.schema!==1||!Number.isSafeInteger(x.season)||x.season<1||x.season>season||!x.rows||Object.keys(x.rows).length!==Object.keys(MASTER_CNT21_ROWS).length)return false;
 return Object.keys(MASTER_CNT21_ROWS).every(code=>{const r=x.rows[code];return r&&r.values&&r.measuredSeason&&Object.keys(r.values).length===8&&MASTER_CNT21_KEYS.every(k=>Number.isFinite(r.values[k])&&r.values[k]>=0)&&Object.entries(r.measuredSeason).every(([k,v])=>MASTER_CNT21_KEYS.includes(k)&&Number.isSafeInteger(v)&&v>=1&&v<=x.season);});
}
function masterSeasonHistoryValid21(x,season){
 return !!x&&x.schema===1&&Array.isArray(x.reports)&&x.reports.length<=5&&x.reports.every((r,i)=>r&&Number.isSafeInteger(r.season)&&r.season>=1&&r.season<=season&&(!i||r.season>x.reports[i-1].season)&&Number.isSafeInteger(r.budgetCents)&&Array.isArray(r.leagues)&&Array.isArray(r.staff));
}

// Staff prioritization uses the existing RC8 appointment and mandate checks.
function masterStaffPriority21(role,strategy){
 const weights={conservative:{finante:24,contracte:12},balanced:{},aggressive:{sportiv:18,tehnic:12},academy:{academie:24,fizic:12},trading:{scouting:24,scout:18,contracte:12},elite:{medic:18,fizio:18,secund:12,analist:12}};
 return Object.hasOwn(weights,strategy)?weights[strategy][role]||0:0;
}

// R7: actual people are released only at expiry or an existing AI replacement decision.
// RC8 retains its existing payroll, role levels, appointment and approval gates.
function masterStaffMarket21(S=state){return S.masterStaffMarket21??={schema:1,next:1,free:[]};}
function masterStaffIdentity21(S,p){if(!p.masterStaffId21)p.masterStaffId21='st'+masterStaffMarket21(S).next++;return p;}
function masterStaffAge21(p,season){return p.age+Math.max(0,season-p.ageSeason26);}
function masterStaffRelease21(S,p,role,club){
 if(!p||masterStaffAge21(p,S.season)>=68)return false;
 const m=masterStaffMarket21(S);masterStaffIdentity21(S,p);
 if(m.free.some(x=>x.person.masterStaffId21===p.masterStaffId21))return false;
 m.free.push({role,club,season:S.season,person:{...p}});return true;
}
function masterStaffCandidate21(S,role,level,club){
 const m=S.masterStaffMarket21;if(!m)return null;
 return m.free.filter(x=>x.role===role&&masterStaffAge21(x.person,S.season)<68&&(role==='coach'||x.person.level===level)&&(role!=='coach'||x.club!==club)).sort((a,b)=>role==='coach'?Math.abs(a.person.skill-level)-Math.abs(b.person.skill-level)||a.season-b.season||a.person.masterStaffId21.localeCompare(b.person.masterStaffId21):a.season-b.season||a.person.masterStaffId21.localeCompare(b.person.masterStaffId21))[0]||null;
}
function masterStaffTake21(S,x){const m=S.masterStaffMarket21,i=m?.free.indexOf(x)??-1;if(i<0)return null;const p={...x.person};m.free.splice(i,1);const years=Math.max(0,S.season-p.ageSeason26);p.age+=years;p.ageSeason26=S.season;return p;}
function masterStaffPrune21(S){const m=S.masterStaffMarket21;if(m)m.free=m.free.filter(x=>masterStaffAge21(x.person,S.season)<68);}
// Use the existing staff wage scale; lock the wage for the contract term.
function masterCoachWage21(t,p){const scale=clamp(domesticCap176(t.cc,t.div||1)/24000000,.04,6.5);return Math.max(50,Math.round(STAFF_WAGE[clamp(p.skill||1,1,5)]*scale*1.12/25)*25);}
// R20-B candidate: new/renewed AI coach terms only. Keep the legacy quote
// for implicit existing contracts; a saved positive wage stays locked.
// Domestic recurring forecast excludes European guarantees and parachute cash.
// Skill-specific budget shares are experimental, not a new licensing rule.
function masterCoachNewWage20B(t,p){
 const legacy=masterCoachWage21(t,p),skill=clamp(Math.trunc(p.skill)||1,1,5),revenue=q1Recurring(t);
 if(!Number.isFinite(revenue)||revenue<=0)return legacy;
 const share=[0,.02,.035,.05,.065,.08][skill];
 const ceiling=Math.max(50,Math.floor(revenue*share/52/25)*25);
 return Math.min(legacy,ceiling);
}
function masterCoachAnnualPay21(t){const p=t.manager;if(!p)return 0;return 52*(Number.isSafeInteger(p.masterWage21)&&p.masterWage21>0?p.masterWage21:masterCoachWage21(t,p));}
function masterCoachRecord21(S,t){const p=managerFor(t);masterStaffIdentity21(S,p);if(!Number.isInteger(p.age))p.age=35+hashHue(p.name)%20;if(!Number.isInteger(p.experience))p.experience=4+p.skill*3;if(!Number.isInteger(p.ageSeason26))p.ageSeason26=S.season;if(!Number.isInteger(p.until26))p.until26=Math.max(S.season,p.since+2);if(!Number.isSafeInteger(p.masterWage21)||p.masterWage21<=0)p.masterWage21=masterCoachWage21(t,p);return p;}
function masterCoachSeason21(S){
 const market=masterStaffMarket21(S);if(market.coachSeason===S.season)return;
 masterStaffPrune21(S);
 for(const t of [...S.teams,...S.foreign]){if(!t.id)continue;aiInit(t);const old=masterCoachRecord21(S,t),years=Math.max(0,S.season-old.ageSeason26);old.age+=years;old.experience+=years;old.ageSeason26=S.season;const age=old.age;
  if(age<68&&S.season<old.until26)continue;
  if(age<68&&!(rng()<clamp(.06+Math.max(0,(t.lastRank??.5)-(t.expectedRank??.5))*.55,.06,.42))){old.until26=S.season+2;old.masterWage21=masterCoachNewWage20B(t,old);continue;}
  const key=teamKey176(t);masterStaffRelease21(S,old,'coach',key);
  const strategy=masterAIAssetStrategy21(t),target=clamp(old.skill+(['elite','aggressive'].includes(strategy)?1:0),1,5),candidate=masterStaffCandidate21(S,'coach',target,key);
  if(candidate){t.manager=masterStaffTake21(S,candidate);t.manager.since=S.season;t.manager.until26=S.season+2;t.manager.masterWage21=masterCoachNewWage20B(t,t.manager);}
  else{delete t.manager;const m=managerFor(t);m.style=pick(AI_STYLES.filter(k=>k!==old.style));m.formation=AI_SHAPES[m.style];m.since=S.season;aiAlumnus27(t,m);masterCoachRecord21(S,t);m.masterWage21=masterCoachNewWage20B(t,m);}
  const m=t.manager;if(t.sq)syncAISquad(t);if(t.id<100)inbox(`${t.name} a numit un nou antrenor: ${m.name}, stil ${TACTICS[m.style].label.toLowerCase()}.`,'press',{team:t.id});
 }
 market.coachSeason=S.season;
}
const masterStaffRecordBase21=staffRecord26;
staffRecord26=function(k){const p=masterStaffRecordBase21(k);if(p&&masterFullActive21())masterStaffIdentity21(state,p);return p;};
const masterStaffExpireBase21=expireStaff26;
expireStaff26=function(){if(masterFullActive21()){masterStaffPrune21(state);for(const k of Object.keys(state.club.staff||{})){const p=staffRecord26(k);if(p&&p.until26<=state.season)masterStaffRelease21(state,p,k,teamKey176(state.teams.find(t=>t.id===0)));}}return masterStaffExpireBase21();};
const masterStaffAppointBase21=appointStaff26;
appointStaff26=function(k,level,renew=false,delegated=false){
 if(!masterFullActive21()||renew||state.club.staff?.[k])return masterStaffAppointBase21(k,level,renew,delegated);
 const candidate=masterStaffCandidate21(state,k,level,teamKey176(state.teams.find(t=>t.id===0)));
 if(!candidate)return masterStaffAppointBase21(k,level,renew,delegated);
 // Reuse the RC8 financial, mandate, vacancy and contract checks before consuming a candidate.
 const v=staffHireCheck26(k,level,false,delegated);if(!v.ok)return false;
 const c=state.club;if(v.cost)logFin('Angajare staff',{upkeep:-v.cost});
 const p=masterStaffTake21(state,candidate);c.staff[k]=level;c.staffPeople??={};c.staffPeople[k]=p;
 p.until26=state.season+(state.seasonOver?3:2);p.contract=p.until26-state.season+1;inbox(`${STAFF[k].name}: angajat la nivelul ${level}, până la finalul sezonului ${p.until26}.`,'con');if(v.wage)noteWages178('Staff',0,staffWage(level,k));return true;
};
function masterStaffMarketValid21(S){
 const m=S.masterStaffMarket21;if(!m||m.schema!==1||!Number.isSafeInteger(m.next)||m.next<1||!Array.isArray(m.free)||m.free.length>10000||(m.coachSeason!==undefined&&(!Number.isInteger(m.coachSeason)||m.coachSeason<1||m.coachSeason>S.season)))return false;
 const ids=new Set(),id=p=>{const k=p?.masterStaffId21;if(typeof k!=='string'||!/^st[1-9][0-9]*$/.test(k)||Number(k.slice(2))>=m.next||ids.has(k))return false;ids.add(k);return true;};
 for(const p of [...Object.values(S.club.staffPeople||{}),...[...S.teams,...S.foreign].flatMap(t=>[t.manager,...Object.values(t.masterSpecialists21||{})])])if(p?.masterStaffId21&&!id(p))return false;
 for(const t of [...S.teams,...S.foreign]){const p=t.manager;if(!p?.masterStaffId21)continue;if(p.until26!==undefined&&(!Number.isSafeInteger(p.until26)||p.until26<p.since))return false;if(p.masterWage21!==undefined&&(!Number.isSafeInteger(p.masterWage21)||p.masterWage21<=0))return false;}
 for(const t of [...S.teams,...S.foreign])if(t.masterSpecialists21!==undefined){const a=t.masterSpecialists21;if(!a||typeof a!=='object'||Array.isArray(a)||!Object.entries(a).every(([k,p])=>Object.hasOwn(STAFF,k)&&p.masterStaffId21&&Number.isInteger(p.level)&&p.level>=1&&p.level<=5&&Number.isSafeInteger(p.masterWage21)&&p.masterWage21>0&&Number.isInteger(p.until26)&&Number.isInteger(p.age)&&p.age>=18&&p.age<68&&Number.isInteger(p.ageSeason26)&&p.ageSeason26<=S.season&&Number.isFinite(p.experience)&&p.experience>=0))return false;}
 if(m.specialistSeason!==undefined&&(!Number.isInteger(m.specialistSeason)||m.specialistSeason<1||m.specialistSeason>S.season))return false;
 return m.free.every(x=>x&&typeof x.club==='string'&&Number.isInteger(x.season)&&x.season>=1&&x.season<=S.season&&(x.role==='coach'||Object.hasOwn(STAFF,x.role))&&id(x.person)&&typeof x.person.name==='string'&&Number.isInteger(x.person.age)&&x.person.age>=18&&x.person.age<68&&Number.isInteger(x.person.ageSeason26)&&x.person.ageSeason26<=S.season&&Number.isFinite(x.person.experience)&&x.person.experience>=0&&(x.role==='coach'?Number.isInteger(x.person.skill)&&x.person.skill>=1&&x.person.skill<=5&&AI_STYLES.includes(x.person.style)&&Object.hasOwn(FORMATIONS,x.person.formation):Number.isInteger(x.person.level)&&x.person.level>=1&&x.person.level<=5));
}

// R7 QA4: shared market for individual AI specialists, using existing RC8 role keys.
function masterSpecialistAnnualPay21(t){return 52*Object.values(t.masterSpecialists21||{}).reduce((sum,p)=>sum+(p.masterWage21||0),0);}
function masterSpecialistWage21(t,role,level){const scale=clamp(domesticCap176(t.cc,t.div||1)/24000000,.04,6.5),factor=['secund','sportiv','tehnic','finante','medic','general'].includes(role)?1.12:['media','imprumut','stadion','fixe'].includes(role)?.82:1;return Math.max(50,Math.round(STAFF_WAGE[level]*scale*factor/25)*25);}
function masterSpecialistHire21(S,t,role,level,budget){
 if(!Object.hasOwn(STAFF,role)||!Number.isInteger(level)||level<1||level>5||!Number.isFinite(budget)||t.masterSpecialists21?.[role])return false;
 const wage=masterSpecialistWage21(t,role,level);if(52*wage>budget)return false;
 const key=teamKey176(t),x=masterStaffCandidate21(S,role,level,key),seed=hashHue(key+role+S.season);
 const p=x?masterStaffTake21(S,x):masterStaffIdentity21(S,{name:FIRST[seed%FIRST.length]+' '+LAST[(seed>>>8)%LAST.length],age:32+seed%26,ageSeason26:S.season,experience:4+level*4,level});
 p.masterWage21=wage;p.until26=S.season+2;p.contract=3;(t.masterSpecialists21??={})[role]=p;return true;
}
// R16: renew affordable specialists without consuming the one new appointment per season.
// Keep the existing 5% staff, 70% payroll and six-month reserve limits.
function masterSpecialistBudget21(t){
 const revenue=t.revenue;
 if(!Number.isFinite(revenue)||revenue<=0||!Number.isFinite(t.money)||t.money<=0||recoveryDebt27(t)>0||t.c1Credit?.arrears>0)return 0;
 return Math.max(0,Math.min(revenue*.05-masterSpecialistAnnualPay21(t),revenue*.70-aiPayroll178(t),2*Math.max(0,t.money-masterAIReserve21(t,revenue))));
}
function masterSpecialistSeason21(S){
 const m=masterStaffMarket21(S);if(m.specialistSeason===S.season)return;
 masterStaffPrune21(S);const essential=[...governEssential7,'fizio'];
 const clubs=[...S.teams,...S.foreign].filter(t=>t.id);
 const priority=(t,role)=>masterStaffPriority21(role,masterAIAssetStrategy21(t));
 // Age existing personnel once. Retire at 68 and temporarily remove expiring terms
 // from payroll, so renewals compete only for genuinely available capacity.
 for(const t of clubs){
  const expiring=[];
  for(const [role,p] of Object.entries(t.masterSpecialists21||{})){
   const years=Math.max(0,S.season-p.ageSeason26);p.age+=years;p.experience+=years;p.ageSeason26=S.season;
   if(p.age>=68){delete t.masterSpecialists21[role];continue;}
   if(p.until26<=S.season){expiring.push([role,p]);delete t.masterSpecialists21[role];}
  }
  // Retain identities, experience, level and wage when renewing. Essential roles first.
  expiring.sort(([a],[b])=>Number(essential.includes(b))-Number(essential.includes(a))||priority(t,b)-priority(t,a));
  for(const [role,p] of expiring){
   if(52*p.masterWage21<=masterSpecialistBudget21(t)){
    p.until26=S.season+2;p.contract=3;t.masterSpecialists21[role]=p;
   }else masterStaffRelease21(S,p,role,teamKey176(t));
  }
 }
 // Release/renew every club before recruiting from the shared market.
 for(const t of clubs){
  const budget=masterSpecialistBudget21(t);if(!(budget>0))continue;
  const current=t.masterSpecialists21||{},missing=essential.filter(k=>Object.hasOwn(STAFF,k)&&!current[k]);const roles=missing.length?missing:Object.keys(STAFF).filter(k=>!current[k]);
  roles.sort((a,b)=>priority(t,b)-priority(t,a));
  // Preserve the established hiring pace and level; sporting effects and level
  // progression require multiseason calibration, not an unmeasured R16 bonus.
  for(const role of roles)if(masterSpecialistHire21(S,t,role,1,budget))break;
 }
 m.specialistSeason=S.season;
}

// R8: TV contract index is separate from the RC8 economic factor.
// No new revenue stream, no new distribution, and no FEI multiplier.
function masterTVFactor21(code=activeCode(),S=state){
 const base=clamp(Number(S?.leagueEconomy294?.[code]?.factor)||1,.85,S?.expansionRulesVersion===1?1.45:1.65);if(!masterFullActive21(S))return base;
 const c=S.masterTV21?.rows?.[code];
 return c&&S.season>=c.start&&S.season<=c.end?c.factor:c&&S.season===c.start-1&&Number.isFinite(c.previousFactor)?c.previousFactor:base;
}
function masterTVValid21(x,season){
 return !!x&&x.schema===1&&x.rows&&typeof x.rows==='object'&&!Array.isArray(x.rows)&&Object.entries(x.rows).every(([code,c])=>Object.hasOwn(MASTER_CNT21_ROWS,code)&&c&&Number.isSafeInteger(c.start)&&c.start>=1&&c.start<=season+1&&c.end===c.start+2&&Number.isFinite(c.factor)&&c.factor>=.85&&c.factor<=1.65&&(c.previousFactor===undefined||(Number.isFinite(c.previousFactor)&&c.previousFactor>=.85&&c.previousFactor<=1.65)));
}
function masterTVRoll21(S,next){
 if(!masterFullActive21(S)||next!==S.season+1)return false;
 const previous=S.masterTV21||{schema:1,rows:{}};if(!masterTVValid21(previous,S.season))throw Error('Invalid Master TV contracts');
 const rows={...previous.rows};for(const code of Object.keys(MASTER_CNT21_ROWS)){
  const factor=S.leagueEconomy294?.[code]?.factor;if(!Number.isFinite(factor)||factor<.85||factor>1.65)continue;
  if(!rows[code]||next>rows[code].end)rows[code]={start:next,end:next+2,factor,...(rows[code]?.end===next-1?{previousFactor:rows[code].factor}:{})};
 }
 S.masterTV21={schema:1,rows};return true;
}
// Explicit freshness and normalization coverage; frozen values are not re-normalized.
function masterCountryCoverage21(S,key){
 const snapshot=S.masterCountry21;if(!snapshot||!MASTER_CNT21_KEYS.includes(key))return null;
 const rows=Object.values(snapshot.rows),fresh=rows.filter(r=>r.measuredSeason[key]===snapshot.season);
 return {season:snapshot.season,measured:fresh.length,stale:rows.length-fresh.length,mean:fresh.length?fresh.reduce((n,r)=>n+r.values[key],0)/fresh.length:null};
}
