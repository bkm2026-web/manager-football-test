/* R24.1.3: distinct match, competition, club and main-menu career management views. */
(function(root){
'use strict';
const C=root.MFR23Career,M=root.MFR23Match,cat=root.MFR23Catalog,S=root.MFR23Slots,L=root.MFWLocalSession;
const panel=document.getElementById('r23-panel'),entry=document.getElementById('r23-entry');if(!panel||!entry)return;
// The archived careers are accessible only by an explicit support URL, never from the main interface.
if(new URLSearchParams(root.location.search).get('recovery')==='1'){document.body.classList.remove('mf-manager-only');entry.hidden=true;return;}
document.body.classList.add('mf-manager-only');document.querySelector('.skipGameContent')?.setAttribute('href','#r23-entry');entry.tabIndex=-1;
const lang=()=>root.MFI18n?.getLanguage()==='en'?'en':'ro';
const tr=(ro,en)=>lang()==='en'?en:ro;
// R25.10.4.2: stable product identity; never part of a club's identity or save.
const BRAND='MFW - Manager Football World';
const brandMark=()=>'<span class="r251042-brand-mark" data-mfw-brand="" title="'+BRAND+'" aria-label="'+BRAND+'">MFW</span>';
const brandLabel=(ro,en)=>'MFW · '+tr(ro,en);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const role=r=>({GK:tr('Portar','Goalkeeper'),DEF:tr('Fundaș','Defender'),MID:tr('Mijlocaș','Midfielder'),FWD:tr('Atacant','Forward')})[r];
const optLabel=(k,v)=>({build:{short:tr('Pase scurte','Short passing'),mixed:tr('Mixt','Mixed'),direct:tr('Direct','Direct')},press:{low:tr('Redus','Low'),balanced:tr('Mediu','Balanced'),high:tr('Intens','High')},line:{low:tr('Joasă','Low'),mid:tr('Medie','Medium'),high:tr('Înaltă','High')},mentality:{defensive:tr('Defensivă','Defensive'),balanced:tr('Echilibrată','Balanced'),attacking:tr('Ofensivă','Attacking')},width:{narrow:tr('Îngustă','Narrow'),balanced:tr('Echilibrată','Balanced'),wide:tr('Largă','Wide')},tempo:{slow:tr('Lent','Slow'),balanced:tr('Normal','Balanced'),quick:tr('Rapid','Quick')}})[k]?.[v]||v;
const planLabel=k=>({formation:tr('Formație','Formation'),build:tr('Construcție','Build-up'),press:tr('Presing','Pressing'),line:tr('Linie defensivă','Defensive line'),mentality:tr('Mentalitate','Mentality'),width:tr('Lățime','Width'),tempo:tr('Ritm','Tempo')})[k];
const countryLabel=c=>lang()==='en'?c.en:c.name;
const countryOf=s=>cat.forCareer(s).find(c=>c.code===s.country);
const button=(action,label,primary=false,attrs='')=>`<button type="button" class="r23-btn${primary?' r23-primary':''}" data-r23-act="${action}" ${attrs}>${esc(label)}</button>`;
const notice=(text)=>`<p class="r23-note">${esc(text)}</p>`;
// Sporting dates share one presentation convention; absolute days remain in the save.
function sportingDate(day){if(!Number.isSafeInteger(day)||day<1)return '—';const span=root.MFWCalendar?.SEASON_DAYS||365;return `S${Math.floor((day-1)/span)+1} · ${tr('Ziua','Day')} ${(day-1)%span+1}`;}
const sportingDateTag=day=>`<span class="r24121-sporting-date" data-r24121-date="${esc(day)}">${esc(sportingDate(day))}</span>`;
function contextLink(kind,label,options={}){return `<button type="button" class="r23-btn${options.primary?' r23-primary':''}" data-r24121-context="${esc(kind)}"${options.id!==undefined?` data-r24121-id="${esc(options.id)}"`:''}${options.competition?` data-r24121-competition="${esc(options.competition)}"`:''}${Number.isSafeInteger(options.season)?` data-r24121-season="${options.season}"`:''}${Number.isSafeInteger(options.round)&&options.round>0?` data-r24121-round="${options.round}"`:''}>${esc(label)}</button>`;}
function briefingContext(s,m){
 if(m.kind==='availability')return m.registered===false?{kind:'registration',id:m.playerId,competition:C.calendarClock(s).competition,label:tr('Vezi înscrierea','Review registration')}:{kind:'player',id:m.playerId,label:tr('Vezi jucătorul','View player')};
 if(['wage-arrears','next-due'].includes(m.kind))return {kind:'finance',label:tr('Vezi scadența','Review due date')};
 if(m.kind==='contracts')return {kind:'contracts',label:tr('Vezi contractele scadente','Review expiring contracts')};
 if(m.kind==='sponsor')return {kind:'sponsor',label:tr('Alege sponsorul','Choose sponsor')};
 if(m.kind==='market')return {kind:'market',label:tr('Vezi piața actuală','View current market')};
 if(m.kind==='cup-result')return {kind:'cup',competition:m.competition,season:C.seasonNumber(s),label:tr('Vezi bilanțul cupei','Review cup result')};
 return {kind:'competition',label:tr('Vezi competițiile','View competitions')};
}
function briefingLink(s,m,label){const route=briefingContext(s,m);return contextLink(route.kind,label||route.label,route);}
const localAdapter={getItem:k=>root.localStorage.getItem(k),setItem:(k,v)=>root.localStorage.setItem(k,v),removeItem:k=>root.localStorage.removeItem(k)};
let careerIDB;try{careerIDB=root.indexedDB;}catch(e){careerIDB={open(){throw e;}};}
const vault=root.MFWCareerStorage?.create({local:localAdapter,idb:careerIDB,assertWriter:()=>assertWritable()});
const adapter=vault?.adapter||localAdapter;
let storageBusy=false,storageFailed=false,storageReady=typeof root.mfCanPlay2915!=='function';
// Boot only under the existing writer lock. Synthetic/legacy tests without
// stability retain the original synchronous storage adapter path.
function blockedStorageScreen(){
 entry.innerHTML='<section class="r23-card r251035-storage-block" aria-label="'+esc(tr('Recuperare salvări','Save recovery'))+'"><h2>'+esc(tr('Stocare indisponibilă','Storage unavailable'))+'</h2><p class="r23-error" role="alert">'+esc(tr('Nu șterge datele site-ului. Progresul nu va fi suprascris. Reîncarcă pentru a reîncerca.','Do not clear site data. Progress will not be overwritten. Reload to retry.'))+'</p><div class="r251035-storage-actions"></div></section>';
 const block=entry.querySelector('.r251035-storage-block'),actions=block.querySelector('.r251035-storage-actions');
 const retry=document.createElement('button');retry.type='button';retry.className='r23-btn r23-primary';retry.dataset.mfw135Retry='';retry.textContent=tr('Reîncearcă','Retry');retry.onclick=()=>root.location.reload();actions.append(retry);
 let copies=0;for(const id of S.ids){try{const raw=localAdapter.getItem(S.key(id));if(raw===null||raw===root.MFWCareerStorage.POINTER)continue;const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.mfw135LegacyExport=String(id);b.textContent=tr('Exportă slotul '+id,'Export slot '+id);b.onclick=()=>{const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=`MFW-slot-${id}-migration-raw.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};actions.append(b);copies++;}catch(_){}}
 if(copies){const note=document.createElement('p');note.className='r23-note';note.textContent=tr('Exporturile disponibile sunt copii vechi din migrare și pot să nu conțină ultimul progres.','Available exports are old migration copies and may not contain the latest progress.');actions.before(note);}
}
async function startStorage(){if(storageReady||storageBusy||!vault)return;storageBusy=true;entry.inert=true;try{const mode=await vault.start();if(!['indexeddb','legacy'].includes(mode))throw Error('storageUnavailable');if(mode==='indexeddb')await previews?.warm(lang());storageReady=true;storageFailed=false;entryText();if(root.mfCanPlay2915?.())entry.inert=false;}catch(e){storageReady=false;storageFailed=true;blockedStorageScreen();if(root.mfCanPlay2915?.())entry.inert=false;}finally{storageBusy=false;}}
async function durable(fn){if(storageBusy)throw Error('storageBusy');storageBusy=true;const was=panel.inert;panel.inert=true;panel.setAttribute('aria-busy','true');try{const result=await (vault?vault.perform(fn):fn());schedulePreview();return result;}catch(e){if(vault?.mode()==='indexeddb'){store=L.forCurrentSlot(adapter,slotId);if(e.message==='conflict'||e.message==='storageDamaged')stale=true;}throw e;}finally{storageBusy=false;panel.removeAttribute('aria-busy');if(!was&&(!root.mfCanPlay2915||root.mfCanPlay2915()))panel.inert=false;}}
root.MFWCareerStorageStatus=Object.freeze({pending:()=>storageBusy||flowBusy||!!vault?.pending(),idle:()=>flowBusy?flowIdle.then(()=>vault?.idle()||Promise.resolve()):vault?.idle()||Promise.resolve(),mode:()=>vault?.mode()||'legacy'});

const newFounder=()=>({country:'ROU',manager:'',name:'',color:'#b6f34c',shape:'shield',symbol:'ball',text:'',secondary:'#102820',accent:'#ffffff',homePattern:'sash',homeBase:'primary',awayPattern:'vertical',awayBase:'accent'});
const founderIdentity=()=>({version:1,shape:founder.shape,symbol:founder.symbol,text:founder.text.trim(),secondary:founder.secondary,accent:founder.accent,home:{pattern:founder.homePattern,base:founder.homeBase},away:{pattern:founder.awayPattern,base:founder.awayBase}});
let founderStep="identity",kitEditor="home",nativeHistory=[];
let slotId=1,store=L.forCurrentSlot(adapter,slotId),current=null,error='',tab='match',draftPlan=null,draftSubs={},draftXI=null,draftMarket={},marketFilter='all',marketView='all',scoutClub=null,scoutRole='all',marketSort='gain',ax05Goal='all',squadFilter='all',squadSort='position',draftYears={},calendarAll=false,exploreCountry=null,exploreSeason=null,exploreTier=null,active=false,founder=newFounder(),loadFailed=false,stale=false,session=0;
function assertWritable(){if(stale)throw Error('conflict');if(typeof root.mfCanPlay2915==='function'&&!root.mfCanPlay2915())throw Error('locked');root.mfAssertWriter2915?.();}

const errorLabel=e=>({legacyImport:tr('Această salvare provine dintr-o versiune veche și nu poate fi importată. Alege o copie MFW actuală (.json sau .json.gz).','This save is from an older version and cannot be imported. Choose a current MFW backup (.json or .json.gz).'),importFile:tr('Fișierul nu este o copie MFW validă sau este deteriorat. Alege din nou fișierul JSON ori .json.gz exportat din joc.','The file is not a valid MFW backup or is damaged. Choose the JSON or .json.gz file exported by the game again.'),importFileTooLarge:tr('Fișierul sau conținutul decomprimat depășește limita de 96 MiB.','The file or its decompressed content exceeds the 96 MiB limit.'),importCurrentTooLarge:tr('Copia carierei curente depășește limita de 32 MiB de JSON.','The current career backup exceeds the 32 MiB JSON limit.'),importGzipUnsupported:tr('Browserul nu poate decomprima gzip. Folosește o copie JSON necomprimată sau un browser actualizat.','This browser cannot decompress gzip. Use an uncompressed JSON backup or an updated browser.'),storageUnavailable:tr('Stocarea nu este disponibilă. Reîncarcă fără să ștergi datele.','Storage is unavailable. Reload without clearing site data.'),storageDamaged:tr('Baza de salvări nu este completă. Nu se suprascrie.','The save database is incomplete. It will not be overwritten.'),storageBusy:tr('Salvarea este în curs.','Saving is in progress.'),storageBackup:tr('Copia anterioară nu este disponibilă.','Previous copy unavailable.'),storageBackupChanged:tr('Copia anterioară s-a schimbat. Verifică și confirmă din nou.','The previous copy changed. Check and confirm again.'),legacyMatchArchive:tr('Salvare istorică anterioară carierei unificate. Poți consulta și exporta progresul sau termina meciul deja început; pentru meciuri noi este necesară o carieră curentă.','Historical pre-unified save. View or export progress or finish an already started match; a current career is required for new matches.'),matchPolicy:tr('Motorul de meci este unic; nu se pot selecta regulile istorice.','The match engine is unified; historical rules cannot be selected.'),staffCandidate:tr('Candidat indisponibil.','Candidate unavailable.'),staffContractActive:tr('Este necesar postul corespunzător și niciun contract activ pentru acel rol.','The corresponding staff post and no active contract for that role are required.'),negotiationProposal:tr('Propunere nevalidă.','Invalid proposal.'),negotiationThread:tr('Negocierea nu mai este disponibilă sau nu este agreată.','Negotiation is no longer available or agreed.'),negotiationCapacity:tr('Ai deja o negociere pentru această ofertă.','You are already negotiating this offer.'),academyEvolution:tr('Date U20 nevalide.','Invalid U20 data.'),academyTraining:tr('Plan U20 nevalid.','Invalid U20 plan.'),youthMinimum:tr('Academia trebuie să păstreze un portar și zece jucători de câmp.','The academy must retain a goalkeeper and ten outfield players.'),advancedBoundary:tr('Nu există module disponibile la acest moment sportiv.','No modules are available at this sporting boundary.'),clubDownsize:tr('Nivelul nu poate fi redus.','This level cannot be reduced.'),clubProjectBusy:tr('Există deja un proiect în această categorie.','There is already a project in this category.'),clubProjectDue:tr('Proiectul nu este gata sau a fost deja finalizat.','The project is not ready or has already been completed.'),clubStaffFocus:tr('Prioritatea necesită un antrenor asistent activ și o alegere nouă.','Priority requires an active assistant coach and a new selection.'),worldBoundary:tr('Activează lumea Advanced înainte de prima etapă a sezonului.','Enable the Advanced world before the first round of the season.'),negotiationBoundary:tr('Negocierile nu pot fi activate acum.','Negotiations cannot be enabled now.'),scoutBoundary:tr('Scoutingul nu este disponibil în acest moment.','Scouting is not available now.'),scoutOrder:tr('Observarea trebuie finalizată înainte de raportul detaliat; o singură comandă de fiecare tip pe sezon.','Initial observation must finish before detailed scouting; one order of each type per season.'),scoutCapacity:tr('Toți scouterii sunt ocupați.','All scouts are busy.'),scoutMode:tr('Tip de misiune nevalid.','Invalid assignment type.'),negotiationFee:tr('Clubul refuză taxa propusă. Ajustează oferta.','The club rejects this fee. Adjust the offer.'),negotiationWage:tr('Jucătorul refuză salariul propus. Ajustează suma sau durata.','The player rejects this wage. Adjust the amount or duration.'),academyBoundary:tr('Disponibil înaintea unui meci de campionat.','Available before a league match.'),academyState:tr('Date academie nevalide sau academia este deja activă.','Invalid academy state or academy already started.'),academyPlayer:tr('Juniorul nu mai este disponibil.','Youth player no longer available.'),registration:tr('Înscrie cel puțin 13 jucători și respectă limita competiției.','Register at least 13 players within the competition limit.'),registrationBoundary:tr('Activează regulile la începutul unui sezon, înainte de prima etapă.','Enable these rules at the start of a season before round one.'),registrationWindow:tr('Listele se modifică numai în ferestrele de înscriere, între meciuri.','Lists can only be edited during registration windows, between matches.'),registrationInjuryConflict:tr('Restricții simultane incompatibile cu acoperirea lotului. Salvarea nu a fost modificată.','Overlapping restrictions exceed squad coverage. Save unchanged.'),offerExpired:tr('Oferta a expirat sau s-a schimbat. Verifică prețul actual.','The offer expired or changed. Check the current price.'),termsBoundary:tr('Activează lotul variabil înainte de meci.','Enable flexible squads before a match.'),rosterBoundary:tr('Lotul variabil se activează înainte de meci, cu Club Basic.','Flexible squads can be enabled before a match with Club Basic.'),rosterSize:tr('Păstrează cel puțin 13 seniori după revenirea împrumutaților la cluburile lor.','Keep at least 13 seniors after loan returns.'),managementBoundary:tr('Disponibil între meciuri, cu Club Basic activ.','Available between matches, with Club Basic enabled.'),managementState:tr('Date de management nevalide.','Invalid management data.'),managementCaptain:tr('Alege un căpitan din lotul actual.','Choose a captain from the current squad.'),managementMessage:tr('Mesajul nu mai este disponibil sau starea nu s-a schimbat.','Message unavailable or already in that state.'),managementReport:tr('Există deja un raport pentru acest jucător în ziua curentă.','A report for this player already exists for the current day.'),storageCodec:tr('Compactarea nu a putut fi verificată sau nu economisește spațiu. Salvarea nu a fost schimbată.','Compression could not be verified or would not save space. The save was not changed.'),storageLimit:tr('Cariera depășește limita formatului compact. Folosește formatul Standard.','Career exceeds the compact format limit. Use Standard format.'),clubBoundary:tr('Activează Club Basic la începutul unui sezon; investițiile se fac înaintea meciurilor.','Enable Club Basic at the start of a season; invest before matches.'),clubState:tr('Date de club nevalide.','Invalid club data.'),clubInvestment:tr('Investiție indisponibilă.','Investment unavailable.'),clubSponsor:tr('Sponsor indisponibil pentru acest sezon.','Sponsor unavailable for this season.'),competitionBoundary:tr('Activează Competition Basic la începutul unui sezon, cu Market Basic activ.','Enable Competition Basic at the start of a season, with Market Basic enabled.'),competitionState:tr('Date competiționale nevalide.','Invalid competition data.'),continentalCupRequired:tr('Încheie competițiile continentale pentru care ești calificat înaintea sezonului nou.','Complete your qualified continental competitions before starting the next season.'),nationalCupRequired:tr('Dispută Cupa Națională înainte de noul sezon.','Play the National Cup before starting the next season.'),marketBoundary:tr('Activează piața nouă la începutul unui sezon, cu Squad Basic activ.','Enable the new market at the start of a season, with Squad Basic enabled.'),marketState:tr('Date de piață nevalide.','Invalid market data.'),fairPlay:tr('Celălalt club nu poate susține salariile după transfer.','The other club cannot cover payroll after this deal.'),marketOffer:tr('Oferta sau fotbalistul nu mai este disponibil.','Offer or player is no longer available.'),marketLoan:tr('Împrumutul nu este disponibil pentru jucătorii sau contractele alese.','Loan is unavailable for the selected players or contracts.'),squadBoundary:tr('Gestionează lotul între meciuri, cu finanțele active.','Manage the squad between matches, with finances enabled.'),squadState:tr('Date de lot nevalide.','Invalid squad data.'),contract:tr('Alege o durată sau prelungire validă.','Choose a valid duration or extension.'),training:tr('Alege un antrenament valid.','Choose a valid training focus.'),financeBoundary:tr('Activează finanțele între meciuri, după regulile sportive noi.','Enable finances between matches, after the updated sporting rules.'),financeState:tr('Date financiare nevalide.','Invalid financial data.'),eligibility:tr('Fotbalistul este accidentat sau suspendat pentru această competiție.','The player is injured or suspended for this competition.'),basicBoundary:tr('Activează noile reguli între meciuri, înainte de un turneu nou.','Enable updated rules between matches, before a new tournament.'),locked:tr('Salvarea este blocată în timpul actualizării sau în altă filă. Poți exporta copia confirmată.','Saving is locked during an update or in another tab. You can export the confirmed copy.'),readback:tr('Scrierea nu a putut fi confirmată. Exportă copia cunoscută și redeschide cariera pentru verificare.','The write could not be confirmed. Export the known copy and reopen the career to check it.'),QuotaExceededError:tr('Spațiul local este insuficient. Exportă cariera, încearcă formatul compact din Administrarea carierei sau eliberează spațiu fără să ștergi datele site-ului.','Local storage is full. Export the career, try compact storage in Manage career, or free space without clearing site data.'),qualification:tr('Calificarea depinde de locul din prima divizie sau de trofeul continental.','Qualification depends on the top-division finish or continental trophy.'),cupActive:tr('Încheie turneul înainte de a începe următorul sezon.','Finish the tournament before starting the next season.'),identity:tr('Completează numele managerului și al clubului.','Enter your manager and club names.'),clubIdentity:tr('Alege o siglă, culori și echipamente valide.','Choose valid badge, colours and kits.'),nameTaken:tr('Numele clubului există deja în această ligă.','That club name is already in this league.'),formation:tr('Alege o formație validă înainte de meci.','Choose a valid formation before the match.'),lineup:tr('Alege 11 titulari unici, pe posturile corecte.','Choose 11 unique players in the correct positions.'),substitution:tr('Rezerva trebuie să fie disponibilă și pe același post.','The substitute must be available and in the same position.'),substitutions:tr('Maximum cinci schimbări în întregul meci.','Maximum five substitutions in the whole match.'),window:tr('Recrutarea se face între meciuri. Verifică fereastra în Calendar.','Recruit between matches. Check the window in Calendar.'),recruit:tr('Alege un jucător din lot pe același post.','Choose a squad player in the same position.'),budget:tr('Fonduri insuficiente în cont.','Insufficient cash in the club account.'),conflict:tr('Salvarea a fost modificată în altă filă. Revino la meniu și redeschide cariera.','The save changed in another tab. Return to the menu and reopen your career.')})[e?.name==='QuotaExceededError'?e.name:e?.message]||tr('Operațiunea nu a fost confirmată. Verifică stocarea locală sau redeschide cariera.','The action was not confirmed. Check local storage or reopen the career.');
function load(home){const prepared=previews?.take(slotId);const info=home&&store.inspectForHome?(prepared||store.inspectForHome()):store.inspect();current={raw:info.raw,state:info.state};loadFailed=['damaged','unavailable'].includes(info.status);stale=false;error=loadFailed?()=>tr('Salvarea nu poate fi citită. Nu va fi suprascrisă automat.','The save cannot be read. It will not be overwritten automatically.'):'';return info.initial?info:null;}
// An explicit product decision, not a feature-by-feature user task. No writes in Manage career.
async function ensureAdvanced(){if(!current?.state||loadFailed)return true;try{const next=C.prepareCurrent(current.state);if(next===current.state)return true;assertWritable();current=await durable(()=>store.commit(current.raw,next));return true;}catch(e){error=()=>tr('Actualizarea Advanced nu a putut fi salvată. Copia confirmată rămâne disponibilă. ','The Advanced update could not be saved. The confirmed copy remains available. ')+errorLabel(e);return false;}}
function slotContext(s){
 const job=s.coaching?.current;
 if(s.coaching?.extension)return tr('Contract de manager','Manager contract');
 if(s.coaching&&!job)return tr('Oferte','Offers');
 if(job&&job.club!==C.USER){
  if(s.coaching.live)return 'Live 2D · '+M.minute(s.coaching.live)+'′';
  return tr('Campionat · etapa ','League · round ')+((job.cursor??s.round)+1)+'/'+(job.total??s.schedule.length);
 }
 const c=s.world?.current;if(c){const f=C.cupFixture(s),opp=f&&c.teams.find(t=>t.id===(f.home===C.USER?f.away:f.home)),label=cupName(c.kind,C.worldNavigation(s).region);if(c.status==='live')return `${label} · ${M.minute(c.match)}′`;if(c.status==='report')return label+' · '+tr('Rezultatul meciului','Match result');if(c.status==='complete')return label+' · '+tr('Bilanț','Summary');return opp?label+' · '+opp.name:label;}if(['live','half'].includes(s.phase))return tr(`Meci în desfășurare · ${M.minute(s.match)}′`,`Match in progress · ${M.minute(s.match)}′`);if(s.phase==='complete')return tr('Bilanțul sezonului','Season summary');if(s.phase==='report')return tr('Ultimul rezultat te așteaptă','Your last result awaits');const opp=C.opponent(s);return opp?tr('Următorul adversar: ','Next opponent: ')+opp.name:tr('Etapă de repaus','Rest round');}
// R24.9: a consistent visual signature; no changes to career commands or save keys.
function menuSummary(s){const active=s.coaching?.current??s.coaching?.extension,external=active&&active.club!==C.USER;return {name:s.coaching?(active?.name||tr('Fără contract','Free agent')):C.user(s).name,manager:s.manager,country:active?.country??s.country,tier:active?.tier??s.tier,season:C.seasonNumber(s),color:external?'#2299ce':s.color,identity:!external&&s.identity?JSON.stringify(s.identity):null,context:slotContext(s)};}
// The preview is untrusted display data. Never use it for opening, cloud
// decisions, exports or writes. Only accept the fields consumed by the card.
function validMenuSummary(s){
 if(!s||typeof s!=='object'||!['name','manager','context','country','color'].every(k=>typeof s[k]==='string'&&s[k].length<=512)||
    !Number.isSafeInteger(s.tier)||!Number.isSafeInteger(s.season)||!countryOf({country:s.country}))return false;
 if(s.identity===null)return true;
 if(typeof s.identity!=='string')return false;
 const i=JSON.parse(s.identity);
 return !!i&&['text','shape','symbol','secondary','accent'].every(k=>typeof i[k]==='string');
}
const previews=S.menuPreviews?.(adapter,root,menuSummary,validMenuSummary,
 document.querySelector('meta[name="mf-release"]')?.content,id=>L.forCurrentSlot(adapter,id).inspectForHome());
// Refresh the hint after a quiet period. Never serialize the whole career
// again, retain old game states, or make a successful write depend on it.
let previewTimer;
function schedulePreview(){
 if(!previews||!root.setTimeout||!root.clearTimeout||vault?.mode()!=='indexeddb')return;
 root.clearTimeout(previewTimer);
 previewTimer=root.setTimeout(()=>{
  if(!active||!current?.state||stale||storageBusy||flowBusy)return;
  try{void previews.remember(slotId,current.raw,lang(),menuSummary(current.state));}catch{}
 },1200);
}
function entryText(){
 if(!storageReady){if(storageFailed)blockedStorageScreen();return;}
 const infos=previews?.list(lang())??S.summaryList(adapter,lang(),menuSummary),sorted=infos.slice().sort((a,b)=>Number(a.status==='empty')-Number(b.status==='empty')||a.id-b.id);
 const occupied=infos.filter(i=>i.summary).length,firstEmpty=sorted.find(i=>i.status==='empty')?.id;
 const cards=sorted.map(i=>{
  const s=i.summary,empty=i.status==='empty',featured=empty&&!occupied&&i.id===firstEmpty;
  const title=s?s.name:empty?(featured?tr('Povestea ta începe aici','Your story starts here'):tr('Loc pentru un nou club','Room for a new club')):tr('Slot indisponibil','Slot unavailable');
  const cta=s?tr('Continuă cariera','Continue career'):empty?tr('Creează-ți clubul','Create your club'):tr('Verifică salvarea','Check save');
  const subtitle=s?`${esc(s.manager)} · ${esc(countryLabel(countryOf(s)))}<br>${tr('Divizia','Division')} ${s.tier} · ${tr('Sezon','Season')} ${s.season}`:empty?(featured?esc(tr('De la primul meci până în elita mondială.','From your first match to the world elite.')):''):esc(tr('Datele nu vor fi suprascrise.','Your data will not be overwritten.'));
  return `<article class="r23-entry-head r23-slot-card r249-${s?'saved':empty?'empty':'unavailable'}${featured?' r249-featured':''}"><div class="r249-slot-info"><span class="r23-kicker">${tr('CARIERA','CAREER')} ${i.id}${s?` <span class="r249-live-dot" aria-hidden="true"></span>`:''}</span><div class="r23-slot-title">${s?`${crest(s.name,s.color,true,s.identity?JSON.parse(s.identity):null)}`:empty?'<span class="r249-empty-icon" aria-hidden="true">+</span>':''}<div><h3>${esc(title)}</h3>${subtitle?`<p class="r23-note">${subtitle}</p>`:''}${s?`<p class="r23-slot-next">${esc(s.context)}</p>`:''}</div></div></div><div class="r249-slot-actions">${button('open',cta,s||featured,`data-r23-slot="${i.id}"`)}${s?button('manage',tr('Administrează cariera','Manage career'),false,`data-r23-manage-slot="${i.id}"`):empty?button('manage',tr('Restaurează o carieră','Restore career'),false,`data-r23-manage-slot="${i.id}"`):''}</div></article>`;
 }).join('');
 entry.dataset.mfwEntryMode=infos.every(i=>i.status==='empty')?'first':'returning';
 entry.innerHTML=`<header class="r23-hero r249-hero mfw-entry-brand" data-mfw-game-identity="1" aria-labelledby="mfw-entry-title"><div class="r249-hero-copy"><span class="mfw-entry-franchise">MFW · ${tr('CARIERA TA, CLUBUL TĂU','YOUR CAREER, YOUR CLUB')}</span><div class="r249-wordmark" data-mfw-wordmark><span class="r249-mark" aria-hidden="true"></span><h1 id="mfw-entry-title" aria-label="${esc(BRAND)}"><span>Manager</span><span>Football World</span></h1></div><p class="mfw-entry-slogan">Start small. <strong>Dream big.</strong></p><p class="mfw-entry-tagline">Conquer the football world.</p></div><span class="r249-hero-edition">${tr('Versiune test','Test version')}</span></header><section aria-labelledby="r23-careers-title" class="r249-careers mfw-entry-premium"><div class="r249-section-title"><h2 id="r23-careers-title">${tr('Carierele tale','Your careers')}</h2><span>${occupied} / ${infos.length}</span>${button('google-connect',tr('Conectare Google','Connect Google'),false,'data-fr02-google-launch data-fr02-google-entry aria-haspopup="dialog"')}</div><div class="r23-slot-grid">${cards}</div><details class="r23-save-explain"><summary>${tr('Salvări și copii de siguranță','Saves and backups')}</summary>${notice(tr('Salvări locale în acest browser; copiile Google Drive sunt opționale și manuale. Exportă copii JSON din Administrarea carierei. Acolo poți compacta progresul și recupera copia anterioară, dacă este disponibilă. Nu șterge datele site-ului.','Local saves in this browser; optional manual Google Drive backups. Export JSON backups from Manage career. There you can compact progress and recover the previous copy when available. Do not clear site data.'))}</details><nav class="r241-legal" aria-label="${tr('Informații legale','Legal information')}"><a href="./privacy.html${lang()==='en'?'#en':''}">${tr('Confidențialitate','Privacy')}</a><a href="./terms.html${lang()==='en'?'#en':''}">${tr('Termeni și condiții','Terms of service')}</a></nav></section>`;
 root.MFWCurrentGoogle?.refreshEntry();
 const help=entry.querySelector('.r23-save-explain');if(help){const summary=help.querySelector('summary'),title=summary.textContent;const b=compactButton(title);b.classList.add('r24112-entry-help');const nodes=[...help.childNodes].filter(n=>n!==summary);const d=document.createElement('dialog');d.className='r24112-dialog r24112-menu-dialog';d.setAttribute('aria-label',title);const header=document.createElement('header');header.className='r24112-dialog-head';const back=compactButton(tr('Înapoi','Back'));back.classList.remove('r24112-open');const heading=document.createElement('h2');heading.textContent=title;header.append(back,heading);const body=document.createElement('div');body.className='r24112-dialog-content';body.append(...nodes);d.append(header,body);help.replaceWith(b,d);b.addEventListener('click',()=>d.showModal());back.addEventListener('click',()=>d.close());d.addEventListener('close',()=>b.focus({preventScroll:true}));const legal=entry.querySelector('.r241-legal');if(legal){const footer=document.createElement('div');footer.className='r24114-entry-footer';b.before(footer);footer.append(b,legal);}}
}
function readFounder(){const f=panel.querySelector('#r23-found');if(!f)return;for(const k of Object.keys(founder)){const el=f.elements.namedItem(k);if(el)founder[k]=el.value;}}
function shortPlayerName(p,players){
 const name=C.playerDisplayName(p.name);
 const shorten=value=>{const [first,...rest]=value.split(' ');return rest.length?first[0]+'. '+rest.join(' '):first;};
 const label=shorten(name);
 return players.some(q=>q.id!==p.id&&shorten(C.playerDisplayName(q.name))===label)?name:label;
}
function availabilityLabel(s,p){const a=C.availability(s,p.id);return [a.registered===false?tr('Neînscris în competiție','Not registered for competition'):'',a.deferred?tr('Sancțiune în așteptare','Deferred suspension'):'',a.injuryDays?tr(`Accidentat · ${a.injuryDays} zile`,`Injured · ${a.injuryDays} days`):'',a.suspended?tr('Suspendat pentru următorul meci','Suspended for next match'):''].filter(Boolean).join(' · ');}
function basicUpgrade(s){return !s.basic&&['ready','complete'].includes(s.phase)&&(!s.world?.current||s.world.current.status==='complete')?`<section class="r23-card"><h2>${tr('Reguli sportive actualizate','Updated sporting rules')}</h2>${notice(tr('Activează accidentările, disciplina și fazele fixe pentru meciurile viitoare. Rezultatele vechi rămân intacte. Exportă mai întâi o copie: versiunile anterioare nu citesc noua salvare.','Enable injuries, discipline and set pieces for future matches. Existing results stay intact. Export a backup first: earlier versions cannot read the new save.'))}${button('enable-basic',tr('Activează noile reguli','Enable updated rules'))}</section>`:'';}
// LOG-02. Rounds in engine windows are zero-based. A league report already
// includes the played round, while a cup does not advance the league schedule.
function windowTiming(s){
 const windows=C.transferWindows(s).filter(([a,b])=>b>=a);
 const round=s.round+Number(!s.world?.current&&['live','half'].includes(s.phase));
 const next=s.phase!=='complete'&&windows.find(([,end])=>end>=round);
 const range=([a,b])=>a===b?String(a+1):(a+1)+'–'+(b+1);
 const season=C.seasonNumber(s);
 const start=!next?tr('din S','from S')+(season+1):next[0]>round?tr('din E','from R')+(next[0]+1):s.world?.current?tr('după cupă','after cup'):s.phase==='report'?tr('după raport','after report'):tr('după meci','after match');
 return {ranges:windows.map(range).join(' / '),next:next?range(next):null,start,end:next?tr('E','R')+(next[1]+1):null};
}
function calendarDeadlines(s){
 const clock=C.calendarClock(s),timing=windowTiming(s),f=C.finance(s),own=C.user(s).players,expires=own.filter(p=>s.squad?.players[p.id]?.expires===clock.season&&!C.marketLoan(s,p.id)).length,loans=(s.marketBasic?.deals||[]).filter(d=>d.kind==='loan'&&d.season===clock.season),borrowed=loans.filter(d=>d.in).length,returning=loans.filter(d=>d.out).length;
 const marketText=!timing.next?tr('Următoarea: sezonul viitor','Next: next season'):(C.marketStatus(s).open?tr('Etapele ','Rounds '):tr('Următoarea: etapele ','Next: rounds '))+timing.next;
 return `<div class="r24106-deadlines"><div><small>${tr('Fereastră de transferuri','Transfer window')}</small><b>${marketText}</b>${contextLink('market',tr('Piață','Market'))}</div>${f?`<div><small>${tr('Scadență financiară','Financial due date')}</small><b>${sportingDateTag(f.nextDueDay)}</b>${contextLink('finance',tr('Vezi scadența','Review due date'))}</div>`:''}${s.squad?`<div><small>${tr('Contracte scadente · final S','Contracts due · end S')}${clock.season}</small><b data-r24121-contracts-due>${expires}</b>${contextLink('contracts',tr('Vezi contractele','Review contracts'))}</div>`:''}${loans.length?`<div><small>${tr('Împrumuturi · final S','Loans · end S')}${clock.season}</small><b><span data-r24121-loans-due>${borrowed}</span> ${tr('pleacă','leave')} · <span data-r24121-loans-returning>${returning}</span> ${tr('revin','return')}</b>${borrowed?contextLink('loans',tr('Împrumutați în lot','Borrowed players')):''}${returning?contextLink('market-history',tr('Vezi împrumuturile','Review loans')):''}</div>`:''}</div>`;
}
function calendarPanel(s){
 const clock=C.calendarClock(s),region=C.worldNavigation(s).region,all=C.calendar(s),cup=s.world?.current;
 const ownLast=cup?.rounds.flat().filter(f=>[f.home,f.away].includes(C.USER)).at(-1);
 const eliminated=ownLast&&ownLast.winner!==C.USER;
 // A cup round played without our club is not a rest round or one of our fixtures.
 // Future national rounds without a draw are possible, not confirmed fixtures.
 const list=all.filter(f=>f.competition==='league'||f.fixture||(f.status==='scheduled'&&!(f.kind==='national'&&cup?.kind==='national'&&eliminated)));
 const known=list.filter(f=>f.status!=='played'&&f.fixture),past=list.filter(f=>f.status==='played'&&f.fixture),pending=list.filter(f=>f.status!=='played'&&!f.fixture);
 const names=new Map([...s.teams,...(s.journey?.inactive||[]),...(s.world?.history||[]).flatMap(h=>h.entrants||[]),...(cup?.teams||[])].map(t=>[t.id,t.name]));
 const row=f=>{const home=f.fixture?.home===C.USER,opponent=f.fixture&&(home?f.fixture.away:f.fixture.home),competition=f.competition==='league'?tr('Campionat','League')+' · '+tr('Etapa','Round')+' '+f.round:cupName(f.kind,region),waiting=f.status!=='played'&&!f.fixture&&f.competition!=='league',live=f.status==='current'&&f.day===clock.day&&(cup?cup.status==='live':['live','half'].includes(s.phase)),score=f.result?`${home?f.result.h:f.result.a}–${home?f.result.a:f.result.h}`:'',pen=f.result?.pen?`${tr('pen.','pens')} ${home?f.result.pen.h:f.result.pen.a}–${home?f.result.pen.a:f.result.pen.h}`:'',outcome=f.result?(f.result.winner?f.result.winner===C.USER?'W':'L':(home?f.result.h:f.result.a)>(home?f.result.a:f.result.h)?'W':f.result.h===f.result.a?'D':'L'):'';
 const title=opponent?esc(names.get(opponent)||opponent):waiting?tr('Tur posibil · adversar de stabilit','Possible round · draw pending'):tr('Etapă de repaus','Rest round');
 const status=f.status==='played'?tr('Încheiat','Complete'):live?tr('În joc','In play'):waiting?tr('Neconfirmat','Unconfirmed'):tr('Programat','Scheduled');
 return `<div class="r24106-fixture" data-r24106-fixture="${esc(f.id)}" data-status="${waiting?'possible':f.status==='played'?'played':live?'live':'scheduled'}"><div class="r24106-day" data-r24121-date="${f.day}" title="${esc(sportingDate(f.day))}"><small>${tr('Ziua','Day')}</small><b>${f.seasonDay}</b></div><div class="r24106-fixture-name"><small>${esc(competition)}${opponent?' · '+fixtureLocation(f.competition!=='league',home):''}</small><b>${title}</b><small>${status}</small></div><div class="r24106-score">${score?`<b>${score}</b>${pen?`<small>${esc(pen)}</small>`:''}<span class="r23-form r23-${outcome}">${lang()==='en'?outcome:{W:'V',D:'E',L:'Î'}[outcome]}</span>`:live?`<b>${M.minute(cup?cup.match:s.match)}′</b>`:''}</div></div>`;};
 const shown=calendarAll?list:[...past.slice(-2),...known.slice(0,5)];
 return `<section class="r23-card" id="r24101-calendar"><div class="r24106-heading"><div><h2>${tr('Calendar sportiv','Sporting calendar')}</h2><small>${sportingDateTag(clock.day)}</small></div>${button('calendar-toggle',calendarAll?tr('Program apropiat','Nearby fixtures'):tr('Tot sezonul','Full season'))}</div>${calendarDeadlines(s)}<div data-r24106-schedule>${shown.map(row).join('')||notice(tr('Nu sunt meciuri confirmate în acest moment.','No confirmed fixtures at this time.'))}</div>${!calendarAll&&pending.some(x=>x.competition!=='league')?`<details class="r24106-possible"><summary>${tr('Tururi de cupă neconfirmate','Unconfirmed cup rounds')}</summary>${pending.filter(x=>x.competition!=='league').map(row).join('')}${notice(tr('Participarea în tururile următoare depinde de tragere și calificare.','Later rounds depend on the draw and qualification.'))}</details>`:''}${!calendarAll&&pending.some(x=>x.competition==='league')?notice(tr('Etapele de repaus sunt afișate în programul complet.','Rest rounds are shown in the full schedule.')):''}<small class="r23-note">${tr('Zile sportive simulate, nu date reale.','Simulated sporting days, not real dates.')}</small></section>`;
}
// FREE-03.2C1: classify the engine's displayed ratings, never alter player data.
function pitchFit(p,assigned){
 const natural=M.quality(p),rating=M.positionQuality(p,assigned);
 if(p.role===assigned)return {rating,natural,fit:'natural',symbol:'✓',label:tr('Post natural','Natural position')};
 return rating*100>=natural*85
  ?{rating,natural,fit:'adapted',symbol:'≈',label:tr('Adaptat','Adapted')}
  :{rating,natural,fit:'poor',symbol:'!',label:tr('Nepotrivit','Poor fit')};
}
function pitchLabel(p,assigned,info){
 return [C.playerDisplayName(p.name),role(assigned),info.label,
  tr('OVR pe post','Position OVR')+' '+info.rating,
  ...(p.role===assigned?[]:[role(p.role)+' · '+tr('OVR natural','Natural OVR')+' '+info.natural]),
  tr('Energie','Energy')+' '+Math.round(p.energy)+'%'].join(' · ');
}
function nativePitch(s,ps){
 const slots=M.shapeRoles(M.shapeOf(s.tactics));
 const starters=s.lineup.map((id,i)=>({p:ps.find(x=>x.id===id),i}));
 const marker=({p,i})=>{
  const r=slots[i],info=pitchFit(p,r),label=esc(pitchLabel(p,r,info));
  return `<button type="button" class="r24120-pitch-player" data-r24120-xi="${i}" data-r254-position="${r}" data-mfw-fit="${info.fit}"${p.role===r?'':' data-r254-secondary'} title="${label}" aria-label="${label}"><b>${esc(shortPlayerName(p,ps))}</b><span class="r24130-pitch-metrics"><span class="r24120-pitch-number"><span aria-hidden="true">${info.symbol}</span>${info.rating}</span><small>${Math.round(p.energy)}%</small></span></button>`;
 };
 return `<div class="r24-shape r24120-pitch" aria-label="${tr('Primul 11 pe teren','Starting XI on the pitch')}">${['FWD','MID','DEF','GK'].map(r=>`<div class="r24120-pitch-line">${starters.filter(x=>x.p&&slots[x.i]===r).map(marker).join('')}</div>`).join('')}</div>`;
}
function xiCandidate(s,ps,i,p){const slots=M.shapeRoles(M.shapeOf(s.tactics)),other=s.lineup.indexOf(p.id);return M.canPlay(p,slots[i],s.tactics)&&(other<0||other===i||M.canPlay(ps.find(q=>q.id===s.lineup[i]),slots[other],s.tactics));}
function formation(s){const ps=C.user(s).players,f=M.shapeOf(s.tactics),roles=M.shapeRoles(f),p=M.shapeProfile(ps,s.lineup,s.tactics,s.basicEdition?2:s.balanceVersion),unavailable=ps.filter(p=>!C.availability(s,p.id).eligible);const explanations={'4-3-3':tr('Echilibru între construcție și prezența în atac.','Balance between build-up and attacking presence.'),'4-4-2':tr('Un mijlocaș în plus pentru construcție, un atacant mai puțin.','An extra midfielder for build-up, one fewer forward.'),'4-5-1':tr('Control mai bun la mijloc, dar un singur atacant.','More midfield control, but a lone forward.'),'3-5-2':tr('Mai mult control la mijloc, mai puțini fundași.','More midfield control, fewer defenders.'),'5-3-2':tr('Acoperire defensivă suplimentară, mai puțini atacanți.','Extra defensive cover, fewer forwards.')};return `<section class="r23-card" id="r24-formation"><h2>${tr('Primul 11','Starting XI')} · ${f}</h2><label class="r23-field"><span>${tr('Formație','Formation')}</span><select data-r23-formation>${Object.keys(M.formations).map(x=>`<option value="${x}"${f===x?' selected':''}>${x}</option>`).join('')}</select></label>${notice(explanations[f])}${s.matchEngineVersion===1?`<p class="r23-note" data-r25102-cover>${tr('Mai mulți fundași activi reduc progresia și calitatea ocaziilor adverse; mai puțini oferă spațiu.','More active defenders reduce opposing progression and chance quality; fewer leave space.')}</p>`:''}${unavailable.length?`<p class="r23-note" data-r24-unavailable-count>${tr(`${unavailable.length} fotbaliști indisponibili`,`${unavailable.length} unavailable players`)} · ${tr('Verifică eligibilitatea înainte de start.','Review eligibility before kickoff.')}</p>`:''}${nativePitch(s,ps)}${s.tactics.advancedVersion===1?notice(tr('OVR pe post · ✓ Natural · ≈ Adaptat · ! Nepotrivit (pierdere peste 15% din OVR natural)','Position OVR · ✓ Natural · ≈ Adapted · ! Poor fit (over 15% below natural OVR)')):''}<div class="r24120-bench" aria-label="${tr('Jucători în afara primului XI','Players outside the starting XI')}">${ps.filter(p=>!s.lineup.includes(p.id)).map(p=>`<div><span>${esc(C.playerDisplayName(p.name))}</span><small>${esc(p.role)} · ${M.quality(p)} · ${Math.round(p.energy)}%${availabilityLabel(s,p)?' · '+esc(availabilityLabel(s,p)):''}</small></div>`).join('')||notice(tr('Nu sunt rezerve.','No reserves.'))}</div><p class="r23-note">${tr('Construcție','Build-up')}: ${p.mid} · ${tr('Apărare','Defence')}: ${p.def} · ${tr('Sprijin la finalizare','Finishing support')}: ${p.support>0?'+':''}${p.support} pp</p>${notice(tr('Indici de model, nu note absolute. Schimbarea formației păstrează cât mai mulți titulari; verifică selecția înainte de start.','Model indices, not absolute ratings. Changing formation retains as many starters as possible; review your selection before kickoff.'))}${ax02Readiness(s,ps)}${notice(tr('Primul 11 este propus inițial de asistent. Schimbă orice titular fără penalizare înainte de meci.','The assistant initially suggests your XI. Change any starter without a pre-match penalty.'))}<details class="r23-xi-details"><summary>${tr("Vezi și modifică titularii (11)","View and change starters (11)")}</summary><div class="r23-lineups">${s.lineup.map((id,i)=>`<label class="r23-field"><span>${i+1}. ${role(roles[i])}</span><select data-r23-xi="${i}">${ps.filter(p=>xiCandidate(s,ps,i,p)).map(p=>`<option value="${esc(p.id)}"${p.id===id?' selected':''}${C.availability(s,p.id).eligible?'':' disabled'}>${esc(C.playerDisplayName(p.name))} · ${M.positionQuality(p,roles[i])}${p.role!==roles[i]?' · '+tr('secundar','secondary'):''} · ${Math.round(p.energy)}%${availabilityLabel(s,p)?' · '+esc(availabilityLabel(s,p)):''}</option>`).join('')}</select></label>`).join('')}</div>${button('recommend',tr('Cere asistentului un prim 11','Ask assistant for an XI'))}</details></section>`;}
// DESIGN-05: presentation only; keep the saved value distinct from the pending edit.
function tacticalDraftAttrs(base){return typeof base==='string'?' data-mfw-tactic-base="'+esc(base)+'"':'';}
function tactics(plan,isHalf=false,savedPlan=plan){const advanced=plan.advancedVersion===1,controls=keys=>keys.map(k=>`<label class="r23-field" data-mfw-tactic-key="${esc(k)}"${isHalf?tacticalDraftAttrs(savedPlan[k]):''}><span>${planLabel(k)}</span><select data-r23-plan="${k}">${M.tacticOptions[k].map(v=>`<option value="${v}"${plan[k]===v?' selected':''}>${optLabel(k,v)}</option>`).join('')}</select></label>`).join('');return `<section class="r23-card" data-mfw-tactic-panel${isHalf?'':' id="ax02-plan" data-ax02-plan'}><h2>${tr('Planul tău de joc','Your game plan')}</h2><h3>${tr('Basic · Instrucțiuni esențiale','Basic · Essential instructions')}</h3><div class="r23-fields">${controls(Object.keys(M.options))}</div>${advanced?`<div data-r254-tactics><h3>${tr('Advanced · Detalii tactice','Advanced · Tactical details')}</h3><div class="r23-fields">${controls(Object.keys(M.advancedOptions))}</div>${typeof current!=="undefined"&&current?.state?.tacticDepthVersion===1?notice(tr('Contează adversarul. Contra unei echipe mai slabe, mentalitatea ofensivă și linia înaltă aduc mai multe ocazii. Contra uneia mai puternice, te expun la contraatac, iar blocul defensiv cu linie joasă o frânează și poate smulge un egal. Cu un adversar egal, echilibrul e de obicei cel mai sigur.','The opponent matters. Against a weaker side, an attacking mentality and a high line create more chances. Against a stronger side they leave you open to counters, while a deep defensive block slows it down and can earn a draw. Against an equal side, balance is usually safest.')):''}${notice(tr('Ofensiv: mai multă inițiativă, dar și spațiu pentru adversar. Îngust: control central; larg: cedează puțin control, dar îmbunătățește calitatea ocaziilor, mai ales contra unui adversar îngust. Ritm rapid: mai multe atacuri finalizate, ocazii ceva mai slabe și consum de energie mai mare; lent: invers.','Attacking: more initiative, but also more space for the opponent. Narrow: central control; wide: trades some control for better chance quality, especially against narrow opposition. Quick tempo: more completed attacks, slightly weaker chances and higher energy cost; slow: the reverse.'))}</div>`:!isHalf&&current?.state?.basicEdition?`<div data-r254-tactics>${button('advanced-tactics',tr('Activează tactica avansată','Enable advanced tactics'))}${notice(tr('Adaugă mentalitate, lățime, ritm și posturi secundare. Exportă o copie pentru revenirea la R25.3.','Adds mentality, width, tempo and secondary positions. Export a backup to return to R25.3.'))}</div>`:''}${notice(tr('Pasele directe caută spațiul din spatele liniei înalte. Presingul intens ajută recuperarea mingii când echipa este proaspătă, dar consumă mai multă energie. Linia înaltă ajută controlul teritoriului, dar lasă spațiu. Linia joasă reduce calitatea ocaziilor adversarului, cedând inițiativa.','Direct play looks for space behind a high line. High pressing helps regain the ball when the team is fresh but uses more energy. A high line helps territory control but leaves space. A low line reduces the opponent’s chance quality while conceding initiative.'))}${isHalf?notice(tr('Modificările se aplică doar din acest minut înainte, când continui meciul.','Changes take effect for this match only, when you continue play.')):''}</section>`;}
// AX02: read-only tactical context, shared by league and cup preparation.
function ax02OpponentContext(s,cup=false){
 const c=cup?cupActive(s):null,f=c?C.cupFixture(s):C.fixture(s);if(!f)return null;
 const teams=c?c.teams:s.teams,opp=teams.find(t=>t.id===(f.home===C.USER?f.away:f.home));if(!opp)return null;
 const forecast=C.opponentForecast(s,opp,!!c);
 return {f,opp,plan:c?c.plan:s.tactics,prediction:forecast.plan,gap:forecast.gap,cup:!!c};
}
function ax02Proposal(plan,prediction,gap){
 // BAL-02. One optional suggestion. Leave the formation, width, build-up,
 // individual instructions and all manual controls with the manager.
 if(Number.isFinite(gap)&&plan.advancedVersion===1){
  const high=gap>2,low=gap< -2;
  const patch=high?{mentality:'attacking',line:'high',press:'high',tempo:'quick'}:
   low?{mentality:'defensive',line:'low',press:'low',tempo:'slow'}:
   {mentality:'balanced',line:'mid',press:'balanced',tempo:'balanced'};
  if(Object.keys(patch).some(k=>patch[k]!==plan[k])){
   const reason=high?tr('Ai un prim 11 mai puternic. Linia înaltă, presingul intens și ritmul rapid pot crea ocazii, dar lasă spațiu în spate.','Your XI looks stronger. A high line, high press and quick tempo can create chances but leave space behind.'):
    low?tr('Adversarul pare mai puternic. Cu linia și presingul jos, în ritm lent, cedezi inițiativa și poți surprinde pe contraatac.','They look stronger. A low line, low press and slow tempo concede the initiative but can open up counters.'):
    tr('Echipe apropiate valoric. O linie medie, cu presing și ritm echilibrate, limitează riscul.','These teams look evenly matched. A mid line with balanced pressing and tempo limits risk.');
   return {key:'context',value:patch.mentality,patch,reason};
  }
 }
 if(prediction.line==='high'&&plan.build!=='direct')return {key:'build',value:'direct',reason:tr('Linia adversă estimată este înaltă. Pasele directe pot căuta spațiul din spatele ei; eficiența depinde și de viteza atacanților.','The estimated opposing line is high. Direct play can target space behind it; effectiveness also depends on forward pace.')};
 if(prediction.press==='high'&&plan.build==='short')return {key:'build',value:'mixed',reason:tr('Presingul advers estimat este intens. Construcția mixtă poate reduce dependența de pasele scurte.','The estimated opposing press is high. Mixed build-up can reduce reliance on short passing.')};
 return null;
}
function tacticCompareState(a,b){return typeof a!=='string'||typeof b!=='string'||!a||!b||a==='—'||b==='—'?'unknown':a===b?'same':'different';}
function tacticalShapeHint(s,plan){
 if(s.tacticalShapeVersion===1){
  const shape=M.shapeOf(plan);
  if(shape==='4-5-1')return tr('Un mijlocaș cu rol ofensiv poate ajuta vârful să scape de marcajul dublu.','A midfielder on attacking duty can help a lone striker escape double marking.');
  if(shape==='3-5-2')return tr('Cei cinci mijlocași pot acoperi flancurile dacă niciunul nu are rol ofensiv. Linia înaltă reduce protecția.','All five midfielders can cover the wings if none has an attacking duty. A high line reduces that cover.');
  if(plan.mentality==='defensive'&&plan.line!=='low')return tr('Cu mentalitate defensivă și linia avansată sau medie, ai mai puține opțiuni de pasă în atac.','A defensive approach with a mid or high line leaves fewer passing options in attack.');
  if(plan.mentality==='attacking'&&plan.line==='high')return tr('Contra unui adversar de nivel apropiat, atacul cu linia sus poate duce la șuturi pripite.','Against similar opposition, attacking with a high line can lead to rushed shots.');
 }
 return tr('Estimarea nu garantează planul sau rezultatul adversarului.','The estimate does not guarantee the opponent’s plan or the result.');
}
function scout(s,cup=false){const x=ax02OpponentContext(s,cup);if(!x)return '';const {f,opp,plan,prediction:p}=x,proposal=ax02Proposal(plan,p,x.gap),keys=['formation',...Object.keys(M.activeOptions(plan))],value=(v,k)=>k==='formation'?M.shapeOf(v):v[k]===undefined?'—':optLabel(k,v[k]);
 return `<section class="r23-card" id="ax02-opponent" data-ax02-opponent><h2>${tr('Adversar și plan','Opponent & plan')}</h2>${!cup&&s.managementBasic?.tacticalDuty?dashLink('squad',tr('Planul de start · Staff','Opening plan · Staff'),'r24101-tools'):''}<div class="mfw-ax02-opponent-head"><b>${esc(opp.name)}</b><small>${fixtureLocation(cup,f.home===C.USER)} · ${tr('Nivel estimat','Estimated level')} ${esc(opp.ability??opp.rating??'—')}${opp.rank?' · '+tr('Loc','Rank')+' '+esc(opp.rank):''}</small></div><div class="mfw-ax02-compare" data-ax02-comparison><div class="mfw-ax02-compare-head"><span>${tr('Instrucțiune','Instruction')}</span><b>${tr('Echipa ta','Your team')}</b><b>${tr('Adversar · estimat','Opponent · estimated')}</b></div>${keys.map(k=>`<div data-ax02-tactic="${esc(k)}" data-mfw-tactic-diff="${tacticCompareState(k==='formation'?M.shapeOf(plan):plan[k],k==='formation'?M.shapeOf(p):p[k])}" data-own="${esc(k==='formation'?M.shapeOf(plan):plan[k])}" data-opponent="${esc(k==='formation'?M.shapeOf(p):p[k])}"><span>${esc(planLabel(k))}</span><b>${esc(value(plan,k))}</b><b>${esc(value(p,k))}</b></div>`).join('')}</div><div class="mfw-ax02-advice" data-ax02-advice><b>${tr('Recomandare de analizat','Suggestion to review')}</b><p>${esc(proposal?.reason||tr('Nu este propusă o schimbare automată. Verifică selecția, energia și acoperirea posturilor.','No automatic change is proposed. Review selection, energy and position coverage.'))}</p>${proposal?button('ax02-apply',proposal.patch?tr('Aplică tactica','Apply tactic')+' · '+optLabel('mentality',proposal.value):tr('Aplică','Apply')+': '+planLabel(proposal.key)+' · '+optLabel(proposal.key,plan[proposal.key])+' → '+optLabel(proposal.key,proposal.value),false,`data-ax02-key="${proposal.key}" data-ax02-value="${proposal.value}"`):''}<small>${tacticalShapeHint(s,plan)}</small></div></section>`;
}
function ax02Readiness(s,ps){
 const roles=M.shapeRoles(M.shapeOf(s.tactics)),xi=s.lineup.map(id=>ps.find(p=>p.id===id)).filter(Boolean),bench=ps.filter(p=>!s.lineup.includes(p.id)&&C.availability(s,p.id).eligible),low=xi.filter(p=>p.energy<70),blocked=xi.filter(p=>!C.availability(s,p.id).eligible),secondary=xi.filter((p)=>p.role!==roles[s.lineup.indexOf(p.id)]),energy=xi.length?Math.round(xi.reduce((n,p)=>n+p.energy,0)/xi.length):null,coverage=[...new Set(roles)].map(r=>({role:r,count:bench.filter(p=>M.canPlay(p,r,s.tactics)).length})),uncovered=coverage.filter(x=>x.count===0);
 return `<div class="mfw-ax02-readiness" data-ax02-readiness data-energy="${energy??''}" data-bench="${bench.length}" data-blocked="${blocked.length}" data-low="${low.length}" data-secondary="${secondary.length}"><h3>${tr('Pregătirea lotului','Squad readiness')}</h3><div class="mfw-ax02-readiness-facts"><span>${tr('Energie XI','XI energy')} <b>${energy===null?'—':energy+'%'}</b></span><span>${tr('Rezerve eligibile','Eligible reserves')} <b>${bench.length}</b></span><span>${tr('Titulari sub 70%','Starters below 70%')} <b>${low.length}</b></span><span>${tr('Titulari indisponibili','Unavailable starters')} <b>${blocked.length}</b></span><span>${tr('Posturi secundare','Secondary positions')} <b>${secondary.length}</b></span></div><div class="mfw-ax02-coverage" aria-label="${tr('Rezerve eligibile pe post','Eligible reserves by position')}">${coverage.map(x=>`<span data-ax02-role="${x.role}" data-count="${x.count}" class="${x.count?'':'mfw-ax02-warning'}">${esc(role(x.role))} <b>${x.count}</b></span>`).join('')}</div><small>${tr('Un jucător poate acoperi mai multe posturi. Numerele nu garantează înlocuiri simultane.','A player may cover several positions. Counts do not guarantee simultaneous replacements.')}</small>${uncovered.length?notice(tr('Fără rezervă eligibilă pentru: ','No eligible reserve for: ')+uncovered.map(x=>role(x.role)).join(', ')):''}${blocked.length?notice(tr('Verifică titularii indisponibili: ','Review unavailable starters: ')+blocked.map(p=>C.playerDisplayName(p.name)).join(', ')):''}</div>`;
}
const euroFormats=new Map();
const euro=n=>{const locale=lang()==='en'?'en-GB':'ro-RO';let fmt=euroFormats.get(locale);if(!fmt){fmt=new Intl.NumberFormat(locale,{style:'currency',currency:'EUR',maximumFractionDigits:0});euroFormats.set(locale,fmt);}const base=fmt.format(n);return root.MFMoney?.display(n,base)||base;};
function recruitment(s){const status=C.marketStatus(s);if(!status.open)return '';const v=s.marketBasic?{budget:C.finance(s).available}:C.market(s);return `<section class="r23-card r23-market-link"><div><b>${tr('Construiește-ți echipa','Build your squad')}</b><p class="r23-note">${tr('Buget transferuri','Transfer budget')} · ${euro(v.budget)} · ${tr('Fereastra de recrutare este deschisă','Recruitment window is open')}</p></div>${button('tab',tr('Vezi piața','View market'),false,'data-r23-tab="market"')}</section>`;}
function transferJournal(transfers){if(!transfers?.length)return '';return `<details class="r23-transfer-log"><summary>${tr('Recrutări confirmate','Confirmed signings')} (${transfers.length})</summary>${transfers.slice().reverse().map(t=>`<div class="r23-event"><b>${esc(C.playerDisplayName(t.in.name))}</b> · ${role(t.in.role)} · ${euro(t.cost)}<br><small>${tr('În locul lui','Replaces')} ${esc(C.playerDisplayName(t.out.name))} · ${tr('Etapa','Round')} ${t.round+1}</small></div>`).join('')}</details>`;}
// R24.10.4: shared read-only identity, positional comparisons and compact profiles.
const playerRoles=['GK','DEF','MID','FWD'];
const signed=n=>`${n>=0?'+':''}${n}`;
function playerIdentity(p,sub='',ability=M.quality(p)){const initials=C.playerDisplayName(p.name).trim().split(/\s+/).slice(0,2).map(x=>Array.from(x)[0]||'').join('').toLocaleUpperCase();return `<div class="r24104-player-head" data-role="${esc(p.role)}" data-age="${Number.isInteger(p.age)?p.age:''}" data-sub="${esc(sub)}"><span class="r24104-player-symbol" data-position="${esc(p.role)}" aria-hidden="true">${esc(initials)}</span><div class="r24104-player-name"><b>${esc(C.playerDisplayName(p.name))}</b><small>${role(p.role)}${Number.isInteger(p.age)?` · ${p.age} ${tr('ani','years')}`:''}${sub?' · '+esc(sub):''}</small></div><div class="r24104-ability"><strong>${ability}</strong><small>OVR</small></div></div>`;}
const attrsFor=p=>[['pace',tr('Viteză','Pace')],['pass',tr('Pase','Passing')],['defend',tr('Apărare','Defence')],['finish',tr('Finalizare','Finishing')],['save',tr('Portar','Keeping')],['stamina',tr('Rezistență','Stamina')]];
function profileAttrs(p,ref=null){return `<div class="r24104-attrs">${attrsFor(p).map(([k,label])=>`<div><span>${label}</span><b>${p[k]}</b>${ref?`<small>${tr('Lot','Squad')}: ${ref[k]} (${signed(p[k]-ref[k])})</small>`:''}<i aria-hidden="true"><i style="width:${M.clamp(p[k],0,100)}%"></i></i></div>`).join('')}</div>`;}
function skillLabel(k){return ({pace:tr('Viteză','Pace'),pass:tr('Pase','Passing'),defend:tr('Apărare','Defence'),finish:tr('Finalizare','Finishing'),save:tr('Intervenții portar','Goalkeeping'),stamina:tr('Rezistență','Stamina')})[k]||'—';}
function sportProfileCard(p){const d=root.MFWSquad.sportProfile(p);return `<section class="r251-sport-profile" data-r251-profile><div><small>${tr('Puncte forte','Strongest relevant attributes')}</small><div class="r251-skill-values">${d.strengths.map(x=>`<span><b>${x.value}</b> ${skillLabel(x.attribute)}</span>`).join('')}</div></div>${d.alternatives.length?`<div><small>${tr('Posturi alternative · estimare OVR','Alternative positions · OVR estimate')}</small><div class="r251-skill-values">${d.alternatives.map(x=>`<span><b>${x.ovr}</b> ${role(x.role)}</span>`).join('')}</div><small>${tr('Estimare brută din atribute. Tactica avansată permite posturi secundare de câmp, cu −10% la atributele efective.','Raw attribute-based estimate. Advanced tactics allow outfield secondary positions with a 10% effective attribute penalty.')}</small></div>`:''}</section>`;}
function developmentPanel(d){if(!d)return '';const blocked={age:d.evolution?tr('Limita de vârstă pentru dezvoltare a fost atinsă.','Development age limit reached.'):tr('Creșterile prin antrenament se opresc la 30 de ani.','Training gains stop at age 30.'),'season-limit':tr('Limita de creșteri din acest sezon a fost atinsă.','Season training gain limit reached.'),'attribute-limit':tr('Atributul a atins valoarea maximă de 95.','Attribute has reached the maximum of 95.'),potential:tr('Următoarea creștere ar depăși potențialul OVR.','The next gain would exceed OVR potential.')}[d.blocked];return `<section class="r251-development" data-r251-development><div class="r251-development-summary"><div><small>${tr('OVR / potențial','OVR / potential')}</small><b>${d.ovr} / ${d.potential}</b></div><div><small>${tr('Aptitudine de învățare','Learning aptitude')}</small><b>${skillLabel(d.aptitude)}</b></div><div><small>${tr('Țintă de antrenament','Training target')}</small><b>${d.attribute?skillLabel(d.attribute)+' · '+d.attributeValue:tr('Recuperare','Recovery')}</b></div></div><div class="r251-progress"><div><span>${tr('Progres','Progress')} <b>${d.progress}/${d.target}</b></span><span>${tr('Creșteri sezon','Season gains')} <b>${d.gains}/${d.gainLimit}</b></span></div><progress value="${d.progress}" max="${d.target}" aria-label="${tr('Progres individual','Individual training progress')}"></progress></div><p class="r23-note">${d.evolution?tr('Aptitudinea potrivită oferă progres periodic suplimentar.','Matching aptitude gives periodic bonus progress.'):d.bonus?tr('+25% progres în medie pentru această specializare.','+25% progress on average for this specialization.'):tr('Focusul corespunzător aptitudinii: +25% progres.','Matching aptitude focus: +25% progress.')} ${tr('Facilitățile influențează ritmul.','Facilities affect the rate.')}</p>${blocked?notice(blocked):''}${d.injuryDays?notice(tr(`Accidentat: ${d.injuryDays} zile. Progresul se reia după recuperare.`,`Injured: ${d.injuryDays} days. Progress resumes after recovery.`)):''}</section><details class="r251-targets" ${root.innerWidth>=1000&&root.innerHeight>=600?'open':''}><summary>${tr('Compară specializările','Compare specializations')}</summary><table><thead><tr><th>${tr('Atribut','Attribute')}</th><th>${tr('Acum','Now')}</th><th>${tr('După +1','After +1')}</th><th>${tr('OVR după +1','OVR after +1')}</th><th>${tr('Aptitudine','Aptitude')}</th></tr></thead><tbody>${d.targets.map(t=>`<tr${d.focus==='skill-'+t.attribute?' data-selected="true"':''}><td>${skillLabel(t.attribute)}</td><td>${t.value}</td><td>${t.blocked?'—':t.value+1}</td><td>${t.blocked?'—':t.nextOvr}</td><td>${t.bonus?(d.evolution?'+':' +25%'):'—'}</td></tr>`).join('')}</tbody></table>${notice(tr('Efectul unui singur punct, dacă este permis. Nu este o prognoză de sezon.','Effect of one attribute point, if allowed. Not a season forecast.'))}</details>`;}
function sortOptions(values,selected){return values.map(([k,label])=>`<option value="${k}"${selected===k?' selected':''}>${label}</option>`).join('');}
// R24.12.1: presentation records come from the read model, not formatted DOM text.
function playerRowData(p,extra={}){return `data-r24121-row="${esc(JSON.stringify({name:C.playerDisplayName(p.name),role:p.role,age:p.age,ovr:M.quality(p),...extra}))}"`;}
function playerRowView(row){return row.kind==='squad'?(squadSort==='contract'?'squad-contracts':'squad-general'):row.kind==='offer'&&(marketSort==='gain'||current?.state?.basicEdition===1)?'market-gain':'market-general';}
function playerRowColumns(row){const view=playerRowView(row);return view==='squad-contracts'?(current?.state?.basicEdition===1?['name','role','age','ovr','expires','wage','status']:['name','role','expires','ovr','wage','status']):view==='market-gain'?['name','role','age','ovr','gain','fee','club']:row.kind==='squad'?['name','role','age','ovr','energy','status']:['name','role','age','ovr','fee','club'];}
function playerColumnLabel(key,row={}){return {name:tr('Jucător','Player'),role:tr('Post','Pos'),age:tr('Vârstă','Age'),ovr:'OVR',gain:'Δ OVR',energy:tr('Energie','Energy'),status:tr('Statut','Status'),expires:tr('Expiră','Expires'),wage:tr('Salariu / 30z','Wage / 30d'),fee:['sale','loan'].includes(row.kind)?tr('Încasare','Income'):tr('Taxă','Fee'),club:row.kind==='sale'?tr('Cumpărător','Buyer'):tr('Club','Club'),date:tr('Dată','Date'),amount:tr('Sold ±','Cash ±'),type:tr('Tip','Type'),round:tr('Rundă','Round'),cost:tr('Cost','Cost'),estimate:tr('OVR est.','Est. OVR'),due:tr('Termen','Due')}[key]||key;}
// TRX-05: header sorting is ephemeral presentation state. Use raw numbers,
// locale-aware names and missing-last in BOTH directions, never parsed currency.
const trxHeaderOrders=new Map();
function trxSortData(data){return `data-mfw-trx-sort-row="${esc(JSON.stringify(data))}"`;}
function trxSortedRecords(records,field,direction,locale='en'){
 const collator=new Intl.Collator(locale,{sensitivity:'base',numeric:true});
 const missing=v=>v===null||v===undefined||v===''||typeof v==='number'&&!Number.isFinite(v);
 return records.map((entry,index)=>({entry,index})).sort((a,b)=>{
  const value=r=>field==='club'&&Object.hasOwn(r.data,'sortClub')?r.data.sortClub:r.data[field];
  const x=value(a.entry),y=value(b.entry),mx=missing(x),my=missing(y);
  if(mx||my)return mx===my?a.index-b.index:mx?1:-1;
  const n=typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y));
  return (direction==='desc'?-n:n)||a.index-b.index;
 }).map(r=>r.entry);
}
const trxOfferColumns=['name','role','age','ovr','gain','fee','club'];
const trxOfferPresets={gain:{field:'gain',direction:'desc'},quality:{field:'ovr',direction:'desc'},cost:{field:'fee',direction:'asc'},age:{field:'age',direction:'asc'}};
function trxOfferOrder(value){
 if(Object.hasOwn(trxOfferPresets,value))return {...trxOfferPresets[value]};
 const [field,direction]=String(value).split(':');
 return trxOfferColumns.includes(field)&&['asc','desc'].includes(direction)?{field,direction}:null;
}
function trxOfferOrderValue(order){
 if(!order)return 'gain';
 return Object.keys(trxOfferPresets).find(key=>trxOfferPresets[key].field===order.field&&trxOfferPresets[key].direction===order.direction)||order.field+':'+order.direction;
}
function trxOfferSortOptions(){
 const initial=[['gain',tr('Câștig OVR','OVR gain')],['quality',tr('OVR','OVR')],['cost',tr('Taxă transfer','Transfer fee')],['age',tr('Vârstă','Age')]];
 const seen=new Set(initial.map(x=>x[0]));
 for(const field of trxOfferColumns)for(const direction of ['asc','desc']){
  const value=trxOfferOrderValue({field,direction});
  if(!seen.has(value)){initial.push([value,playerColumnLabel(field,{kind:'offer'})+(direction==='asc'?' ↑':' ↓')]);seen.add(value);}
 }
 return initial;
}
function trxSyncOfferPicker(order){
 const select=panel.querySelector('[data-r24104-market-sort]');
 if(!select)return;
 const value=trxOfferOrderValue(order);if(![...select.options].some(o=>o.value===value))return;
 select.value=value;select._mfwSyncPicker?.();
 const trigger=select.nextElementSibling;
 if(trigger?.classList.contains('r251031-picker-trigger'))trigger.title=trigger.getAttribute('aria-label')||'';
}
function trxHeaderKey(kind){return kind==='squad'?slotId+':squad:'+(squadSort==='contract'?'contracts':'players'):slotId+':'+marketView+':'+kind;}
function trxDefaultOrder(kind){
 if(kind==='history'||kind==='ai-history')return {field:'date',direction:'desc'};
 if(kind==='squad')return ({quality:{field:'ovr',direction:'desc'},age:{field:'age',direction:'asc'},energy:{field:'energy',direction:'desc'},contract:{field:'expires',direction:'asc'}})[squadSort]||null;
 if(kind!=='offer')return null;
 return trxOfferOrder(marketSort);
}
function trxMountHeader(parent,heading,records,fields,kind){
 if(!records.length||!fields.length)return;
 const key=trxHeaderKey(kind);let order=trxHeaderOrders.get(key)||trxDefaultOrder(kind);
 heading.removeAttribute('aria-hidden');heading.dataset.mfwTrxSortHeading=kind;
 heading.setAttribute('role','group');heading.setAttribute('aria-label',tr('Sortează lista','Sort list'));
 parent.dataset.mfwTrxSorted=kind;
 const controls=new Map(),tail=records.at(-1).node.nextSibling;
 function paint(){
  for(const [field,b] of controls){const active=order?.field===field,dir=active?order.direction:'none';
   b.dataset.mfwTrxDirection=dir;b.setAttribute('aria-pressed',String(active));b.querySelector('i').textContent=dir==='asc'?'▲':dir==='desc'?'▼':'';
   const label=b.querySelector('span').textContent;
   b.setAttribute('aria-label',label+' · '+(dir==='asc'?tr('crescător; sortează descrescător','ascending; sort descending'):dir==='desc'?tr('descrescător; sortează crescător','descending; sort ascending'):tr('sortează crescător','sort ascending')));
   b.title=b.getAttribute('aria-label');
  }
 }
 function apply(reset=false){
  if(order){const sorted=trxSortedRecords(records,order.field,order.direction,lang());
   for(const r of sorted)parent.insertBefore(r.node,tail);
  }
  paint();if(reset&&parent.scrollHeight>parent.clientHeight+1)parent.scrollTop=0;
 }
 for(const field of fields){
  const cell=[...heading.children].find(e=>e.dataset.field===field);if(!cell)continue;
  const label=cell.textContent,button=document.createElement('button');button.type='button';button.className='mfw-trx-sort';button.dataset.mfwTrxSort=field;
  const text=document.createElement('span');text.textContent=label;const arrow=document.createElement('i');arrow.setAttribute('aria-hidden','true');button.append(text,arrow);cell.replaceChildren(button);controls.set(field,button);
  button.addEventListener('click',()=>{order={field,direction:order?.field===field&&order.direction==='asc'?'desc':'asc'};trxHeaderOrders.set(key,order);apply(true);if(kind==='offer')trxSyncOfferPicker(order);});
 }
 apply();
}
function trxDealDate(d){
 return Number.isSafeInteger(d.day)&&d.day>0?d.day:null;
}
function trxDealDateLabel(d){
 const day=trxDealDate(d);
 if(day!==null)return sportingDate(day);
 if(Number.isSafeInteger(d.season)&&d.season>0&&Number.isSafeInteger(d.round)&&d.round>=0)return 'S'+d.season+' · '+tr('E','R')+(d.round+1);
 return '—';
}
function trxHistoryRow(record,fields){
 const {node,data}=record;
 const details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');
 details.className='mfw-trx-history-details';summary.className='mfw-trx-history-line';body.className='mfw-trx-history-extra';
 for(const field of fields){
  const cell=document.createElement('span');cell.dataset.field=field;
  const value=data[field];
  cell.textContent=field==='date'?data.dateLabel||'—':field==='amount'&&typeof value==='number'&&Number.isFinite(value)?(value<0?'−':value>0?'+':'')+euro(Math.abs(value)):value==null||value===''?'—':String(value);
  cell.title=field==='date'&&value==null&&data.dateLabel!=='—'?tr('Ziua exactă nu este disponibilă; sezon și etapă înregistrate.','Exact day unavailable; recorded season and round.'):cell.textContent;
  summary.append(cell);
 }
 body.append(...node.childNodes);details.append(summary,body);node.append(details);
}
function trxMountCardHeaders(screen){
 const groups=[
  ['[data-r257-discovered]','discovery',['name','role','age','estimate','club']],
  ['[data-r257-report]','assignments',['name','role','age','ovr','club','cost','due']],
  ['[data-mfw112-thread]','negotiations',['name','role','age','ovr','fee','club','round']],
  ['[data-r24-deal]','history',['name','role','age','ovr','amount','club','date']],
  ['[data-mfw-ai-deal]','ai-history',['name','role','age','ovr','amount','club','date']]
 ];
 for(const [selector,kind,fields] of groups){
  const nodes=[...screen.querySelectorAll(selector+'[data-mfw-trx-sort-row]')];if(!nodes.length)continue;
  const parent=nodes[0].parentElement,records=nodes.filter(n=>n.parentElement===parent).map(node=>({node,data:JSON.parse(node.dataset.mfwTrxSortRow)}));
  const heading=document.createElement('div');heading.className='mfw-trx-card-heading';
  for(const field of fields){const cell=document.createElement('span');cell.dataset.field=field;cell.textContent=playerColumnLabel(field);heading.append(cell);}
  if(kind==='discovery'){const extra=document.createElement('span');extra.textContent=tr('Acțiuni','Actions');heading.append(extra);}
  if(kind==='history'||kind==='ai-history')for(const record of records)trxHistoryRow(record,fields);
  records[0].node.before(heading);trxMountHeader(parent,heading,records,fields,kind);
 }
}
function playerEnergyPercent(value){return Math.max(0,Math.min(100,Math.round(value)));}
function playerRowValue(row,key){if(key==='energy')return Number.isFinite(row.energy)?playerEnergyPercent(row.energy)+'%':row.energyText||'—';if(key==='expires')return Number.isInteger(row.expires)?'S'+row.expires:'—';if(key==='wage')return Number.isFinite(row.wage)?euro(row.wage):'—';if(key==='gain')return Number.isFinite(row.gain)?signed(row.gain):'—';if(key==='fee')return Number.isFinite(row.fee)?(['sale','loan'].includes(row.kind)?'+':'')+euro(row.fee):row.feeText||'—';return row[key]??'—';}
function playerRowDescription(row){const parts=[row.name,role(row.role),Number.isInteger(row.age)?row.age+' '+tr('ani','years'):'','OVR '+row.ovr];if(row.kind==='squad'){parts.push(tr('Energie','Energy')+' '+playerRowValue(row,'energy'),row.statusDetail||row.status);if(Number.isInteger(row.expires))parts.push((row.loan?tr('Împrumut până la final S','Loan through S'):tr('Contract până la final S','Contract through S'))+row.expires);if(Number.isFinite(row.wage))parts.push(tr('Salariu','Wage')+' '+euro(row.wage)+' / 30 '+tr('zile','days'));}else{parts.push(row.club,playerColumnLabel('fee',row)+' '+playerRowValue(row,'fee'));if(Number.isFinite(row.gain))parts.push('Δ OVR '+signed(row.gain)+' '+tr('față de','against')+' '+row.referenceName+' ('+row.referenceOvr+' OVR)');}parts.push(tr('Deschide profilul','Open profile'));return parts.filter(Boolean).join(' · ');}
function squadMatches(s,p,q,filter=squadFilter){if(filter==='all')return true;if(filter==='expiring')return q?.players[p.id]?.expires===C.seasonNumber(s)&&!C.marketLoan(s,p.id);if(filter==='loans')return !!C.marketLoan(s,p.id);if(filter==='unavailable')return !C.availability(s,p.id).eligible;if(filter==='low-energy')return p.energy<70;return p.role===filter;}
// Used by exact briefing/calendar links. This changes presentation state only.
function setSquadContext(kind,options={}){if(kind==='contracts'||kind==='loans'){squadFilter=kind==='contracts'?'expiring':'loans';squadSort='contract';}else if(kind==='squad-role'){squadFilter=playerRoles.includes(options.id)?options.id:'all';squadSort='quality';}else if(kind==='player')squadFilter='all';}
function playerReadiness(s,p){const a=C.availability(s,p.id),competition=C.calendarClock(s).competition,starter=(cupActive(s)?.lineup||s.lineup).includes(p.id),reasons=[a.registered===false?tr('Neînscris în competiție','Not registered for competition'):'',a.injuryDays?tr(`Accidentat · ${a.injuryDays} zile`,`Injured · ${a.injuryDays} days`):'',a.suspended?tr('Suspendat pentru următorul meci','Suspended for next match'):'',a.deferred?tr('Sancțiune în așteptare','Deferred suspension'):''].filter(Boolean),assignment=starter?tr('Titular','Starter'):tr('Rezervă','Reserve');return {eligible:a.eligible,assignment,competition:competition==='league'?tr('Campionat','League'):competition==='national'?tr('Cupa Națională','National Cup'):tr('Cupe internaționale','International cups'),status:!a.eligible?reasons[0]||tr('Indisponibil','Unavailable'):a.deferred?tr('Disponibil · sancțiune în așteptare','Eligible · deferred suspension'):assignment,detail:[a.eligible?tr('Eligibil pentru selecție','Eligible for selection'):tr('Indisponibil pentru selecție','Unavailable for selection'),...reasons].join(' · ')};}
// DESIGN-02: decorate only percentages the profile already exposes.
function profileMetricAttrs(kind,value){
 if(!['energy','form','morale'].includes(kind)||!Number.isFinite(value)||value<0||value>100)return '';
 return ` data-mfw-player-kpi="${kind}" style="--mfw-kpi-value:${value}%"`;
}
function playerProfileOverview(s,p,q,readiness){const v=q?.players[p.id],loan=C.marketLoan(s,p.id),kpis=[[tr('Energie','Energy'),Math.round(p.energy)+'%','energy',Math.round(p.energy)],...(v?[[tr('Formă','Form'),v.form+'%','form',v.form],[tr('Moral','Morale'),v.morale+'%','morale',v.morale]]:[[tr('Meciuri / goluri','Apps / goals'),p.apps+' / '+p.goals]])],facts=[[tr('Campionat','League'),`${p.apps} ${tr('meciuri','apps')} · ${p.goals} ${tr('goluri','goals')} · ${p.minutes} min`],...(v?[[loan?tr('Împrumut','Loan'):tr('Contract','Contract'),tr('Până la final S','Through S')+v.expires+(v.expires===C.seasonNumber(s)?' · '+tr('sezonul curent','current season'):'')],[tr('Salariu / 30 zile','Wage / 30 days'),euro(v.wage)],[tr('Antrenament','Training'),(v.focus==='team'?tr('Plan colectiv','Team plan')+' · '+focusLabel(q.teamFocus):focusLabel(v.focus))+' · '+(q.development?.[p.id]?q.development[p.id].progress+'/'+q.development[p.id].target:v.progress+'/28')]]:[])];return `<section class="r24121-player-readiness" data-r24121-player-status data-eligible="${readiness.eligible}"><small>${tr('Disponibilitate','Availability')} · ${readiness.competition}</small><strong>${esc(readiness.detail)}</strong></section><div class="r24104-player-kpis">${kpis.map(([label,value,kind,metric])=>`<div${profileMetricAttrs(kind,metric)}><small>${label}</small><b>${value}</b></div>`).join('')}</div><dl class="r24121-profile-facts">${facts.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;}
function referencePlayers(s){const ps=C.user(s).players;return Object.fromEntries(playerRoles.map(r=>[r,ps.filter(p=>p.role===r&&s.lineup.includes(p.id)).sort((a,b)=>M.quality(a)-M.quality(b)||a.id.localeCompare(b.id))[0]||null]));}
function offerComparison(s,o,ref,selected){const p=o.player,q=M.quality(p),w=ref&&s.squad?.players[ref.id]?.wage;return `<div class="r24104-comparison" data-r24104-compare><small>${selected?tr('Jucător selectat pentru înlocuire','Selected replacement'):tr('Referință: titularul din campionat cu OVR minim pe post','Reference: lowest-OVR league starter in this position')}</small>${ref?`<b>${esc(C.playerDisplayName(ref.name))} <span class="r24104-delta" data-gain="${q-M.quality(ref)}">${signed(q-M.quality(ref))} OVR</span></b><small>${tr('OVR','OVR')}: ${M.quality(ref)} → ${q} · ${tr('Vârstă','Age')}: ${ref.age} → ${p.age}${Number.isInteger(w)?` · ${tr('Salariu actual → ofertă','Current → offered wage')}: ${euro(w)} → ${euro(o.wage)}/30 ${tr('zile','days')}`:''}</small>`:notice(tr('Nu există un titular comparabil.','No comparable starter.'))}</div>`;}
function offerCost(o,budget){return `<div class="r24104-offer-money"><div><small>${tr('Taxă transfer','Transfer fee')}</small><b>${euro(o.cost)}</b></div><div><small>${tr('Salariu / 30 zile','Wage / 30 days')}</small><b>${euro(o.wage)}</b></div>${o.clubId&&!o.permanentOnly?`<div><small>${tr('Taxă împrumut','Loan fee')}</small><b>${euro(o.loanFee)}</b></div>`:''}</div><p class="r23-note" data-r24104-budget>${o.cost<=budget?tr('Disponibil după taxa de transfer','Available after transfer fee')+': '+euro(budget-o.cost):tr('Lipsesc pentru taxa de transfer','Transfer fee shortfall')+': '+euro(o.cost-budget)} · ${tr('fără salarii viitoare','excluding future wages')}</p>`;}
function marketNeed(refs){const available=Object.values(refs).filter(Boolean).sort((a,b)=>M.quality(a)-M.quality(b)||a.id.localeCompare(b.id)),p=available[0];return p?`<div class="r24104-need"><small>${tr('De analizat la scouting','Scouting priority to review')}</small><b>${role(p.role)} · ${esc(C.playerDisplayName(p.name))} (${M.quality(p)} OVR)</b><span>${tr('Cel mai mic OVR dintre titularii campionatului; compară atributele și bugetul.','Lowest OVR in the league XI; compare attributes and budget.')}</span>${button('market-need',tr('Vezi acest post','View this position'),false,`data-position="${p.role}"`)}</div>`:'';}
function rerenderControl(el){const attr=[...el.attributes].find(a=>a.name.startsWith('data-r24104-')||a.name==='data-r23-market-filter'||a.name.startsWith('data-r257-'));render();if(attr)focusControl(panel.querySelector(`[${attr.name}]`));}

// R25.6: explicit offer terms; submitting rejected terms never changes the career.
function wageSelect(base,attr='data-r256-wage'){return `<label class="r23-field">${tr('Salariu propus / 30 zile','Proposed wage / 30 days')}<select ${attr}>${[90,95,100,105,110].map(n=>`<option value="${n}"${n===100?' selected':''}>${n}% · ${euro(Math.max(10,Math.min(48,Math.round(base*n/100))))}</option>`).join('')}</select></label>`;}
function wageMinimum(base,y){return euro(Math.max(10,Math.min(48,Math.round(base*({1:110,2:100,3:90}[y])/100))));}
function negotiationControls(s,o,sell=false){if(!s.marketAdvanced)return '';const base=sell?(o.basePrice??o.price):o.cost,opts=sell?[100,105,110]:o.clubId?[85,90,95,100]:[100];return `<section data-r256-negotiation><h3>${tr('Negociază oferta','Negotiate offer')}</h3><label class="r23-field">${tr('Taxă propusă','Proposed fee')}<select data-r256-fee>${opts.map(n=>`<option value="${n}"${n===(sell?o.bidPercent??100:100)?' selected':''}>${n}% · ${euro(Math.round(base*n/100))}</option>`).join('')}</select></label>${notice(s.marketEvolution?tr('Continuă azi în Activitate. Doar confirmarea încheie negocierea.','Continue today in Activity. Confirm the deal to complete negotiations.'):sell?tr(`Cumpărătorul acceptă până la ${o.negotiationCeiling}% (buget inclus). Salariul înlocuitorului rămâne fix.`,`Buyer accepts up to ${o.negotiationCeiling}% (budget included). Replacement wage stays fixed.`):tr(`Clubul acceptă minimum ${o.negotiationFloor}% din taxă.`,`Club accepts at least ${o.negotiationFloor}% of the fee.`))}${sell?'':wageSelect(o.wage)+notice(tr(`Salariu minim acceptat: 1 sezon ${wageMinimum(o.wage,1)}, 2 sezoane ${wageMinimum(o.wage,2)}, 3 sezoane ${wageMinimum(o.wage,3)}.`,`Minimum accepted wage: 1 season ${wageMinimum(o.wage,1)}, 2 seasons ${wageMinimum(o.wage,2)}, 3 seasons ${wageMinimum(o.wage,3)}.`))}${notice(tr('O ofertă refuzată nu consumă bani sau tranzacții. Împrumuturile păstrează termenii inițiali.','A rejected offer uses no money or deal slots. Loans retain the original quoted terms.'))}</section>`;}
function scoutingMode(k){return k==='initial'?tr('Medium · Observare','Medium · Initial observation'):tr('Advanced · Raport detaliat','Advanced · Detailed report');}
function scoutingStatus(s,v,o){const q=v.scouting,r=o.scouting;if(!q||!r)return '';const busy=q.pending>=q.capacity||!q.canManage;const last=r.last;return `<section data-r257-target><h3>${tr('Observare','Scouting')} · <span data-mfw-rule3-scout>${last?scoutingMode(last.mode):tr('Basic · Profil public','Basic · Public profile')}</span></h3>${last?notice(tr(`Estimare din ${sportingDate(last.day)}: ${last.potential.join('–')} POT.`,`Estimate from ${sportingDate(last.day)}: ${last.potential.join('–')} POT.`)):notice(tr('Profil disponibil fără taxă de raport; potențial necunoscut. Observarea Medium este opțională.','Profile available without a report fee; potential unknown. Medium observation is optional.'))}${r.pending?notice(tr(`În lucru până la ${sportingDate(r.pending.dueDay)}.`,`In progress until ${sportingDate(r.pending.dueDay)}.`)):''}${['initial','detailed'].filter(k=>k==='initial'?r.canInitial:r.canDetailed).map(k=>{const m=q.modes[k];return button('scout-order',`${scoutingMode(k)} · ${euro(m.cost)} · ${m.days} ${tr('zile','days')}`,false,`data-r257-mode="${k}" data-r24-id="${esc(o.player.id)}" ${busy||v.budget<m.cost?'disabled':''}`);}).join('')}${busy?notice(tr('Capacitate, limită sezonieră sau moment indisponibil.','Capacity, seasonal limit or management boundary reached.')):''}</section>`;}
function scoutingDiscovery(s,v){const q=v.scouting,international=q.candidates.some(p=>p.scope==='global');
 const offered=new Set(v.offers.map(o=>o.player.id));
 const clubs=[...new Map(q.candidates.map(p=>[p.clubId??'free',marketClubLabel(p)||tr('Liberi de contract','Free agents')])).entries()];if(international){
  clubs.sort((a,b)=>a[1].localeCompare(b[1]));
  clubs.unshift(['national',tr('Piața națională','Domestic market')],['global',tr('Piața internațională','International market')]);
 }
 if(v.evolution)clubs.unshift(['all',tr('Toate cluburile','All clubs')],['talents',tr('Talente U23 și absolvenți','U23 talents and graduates')]);if(!clubs.some(([id])=>id===scoutClub))scoutClub=clubs.find(([id])=>id!=='all'&&id!=='talents')?.[0]??clubs[0]?.[0]??null;const visible=q.candidates.filter(p=>(scoutClub==='all'||p.scope&&p.scope===scoutClub||scoutClub==='talents'&&(p.age<=23||p.graduate)||(p.clubId??'free')===scoutClub)&&(scoutRole==='all'||p.role===scoutRole)).sort((a,b)=>b.ability-a.ability||a.id.localeCompare(b.id));return `<section class="r23-card" data-r257-discovery><h2>${tr('Descoperă jucători','Discover players')}</h2>${v.evolution?notice(tr('Nivelul din căutare este un interval estimat; observarea și raportul detaliat îl restrâng. Profilul ofertei păstrează OVR-ul cunoscut.','Search shows an estimated range; observation and detailed scouting narrow it. The offer profile retains known OVR.')):''}${international?notice(tr(`${q.candidates.length} jucători eligibili din țară, din străinătate și liberi de contract. Codul țării indică liga clubului.`,`${q.candidates.length} eligible domestic and international players and free agents. Country codes identify club leagues.`)):notice(tr(`${q.candidates.length} jucători eligibili din divizia activă și liberi. Adaugă pe lista de urmărire pentru a obține o ofertă, dacă regulile pieței permit.`,` ${q.candidates.length} eligible players from the active division and free agents. Add to the watchlist for an offer, subject to market rules.`))}<p>${tr('Urmăriți','Watchlist')}: ${q.watchCount}</p><div class="r24104-filters"><label class="r23-field">${international?tr('Piață sau club','Market or club'):tr('Club','Club')}<select data-r257-club>${clubs.map(([id,n])=>`<option value="${esc(id)}"${id===scoutClub?' selected':''}>${esc(n)}</option>`).join('')}</select></label><label class="r23-field">${tr('Post','Position')}<select data-r257-role>${['all','GK','DEF','MID','FWD'].map(k=>`<option value="${k}"${k===scoutRole?' selected':''}>${k==='all'?tr('Toate posturile','All positions'):role(k)}</option>`).join('')}</select></label></div><div class="r23-player-list">${visible.map(p=>`<article class="r23-event" data-r257-discovered="${esc(p.id)}" ${trxSortData({name:C.playerDisplayName(p.name),role:p.role,age:p.age,estimate:p.ability,club:marketClubLabel(p)||tr('Liber','Free agent')})}><p class="mfw-trx-discovery-cells"><b data-field="name" title="${esc(C.playerDisplayName(p.name)+(p.graduate?' · '+tr('Absolvent academie','Academy graduate'):''))}">${esc(C.playerDisplayName(p.name))}${p.graduate?' ★':''}</b><span data-field="role">${esc(p.role)}</span><span data-field="age">${p.age}</span><span data-field="estimate" title="${tr('OVR estimat','Estimated OVR')}">${p.abilityRange?p.abilityRange.join('–'):p.ability}</span><span data-field="club" title="${esc(marketClubLabel(p)||tr('Liber','Free agent'))}">${esc(marketClubLabel(p)||tr('Liber','Free agent'))}</span></p><div class="r257-discovery-actions">${button('market-watch',p.watch?tr('Elimină din monitorizare','Remove from watchlist'):tr('Adaugă la urmăriți','Add to watchlist'),false,`data-r24-id="${esc(p.id)}"`)}${offered.has(p.id)?contextLink('offer',tr('Vezi oferta','View offer'),{id:p.id}):''}</div></article>`).join('')||notice(tr('Niciun jucător eligibil.','No eligible players.'))}</div></section>`;}
function scoutingNetwork(s,v){const q=v.scouting;if(!q)return '';const ids=new Set(v.offers.map(o=>o.player.id));const owned=new Set(C.user(s).players.map(p=>p.id));return `<section class="r23-card" data-r257-network><h2>${brandLabel('Rețeaua de scouting','Scouting network')}</h2><p data-r257-capacity>${tr('Nivel specialist','Scout level')} ${q.level?clubLevelText(s,'scout',q.level):tr('Post vacant','Vacant')} · ${tr('Misiuni active','Active assignments')} ${q.pending}/${q.capacity} · ${tr('Sezon','Season')} ${q.used}</p>${notice(tr('Misiunile folosesc zile sportive. Raportul descrie jucătorul la data comenzii, nu garantează oferta curentă. Nivelul specialistului din Club reduce durata și intervalul estimat.','Assignments use sporting days. Reports describe the player at the order date, not guaranteed current offers. The scout level in Club reduces duration and estimated range.'))}<p>${scoutingMode('initial')}: ${euro(q.modes.initial.cost)} · ${q.modes.initial.days} ${tr('zile','days')} | ${scoutingMode('detailed')}: ${euro(q.modes.detailed.cost)} · ${q.modes.detailed.days} ${tr('zile','days')}</p><div>${q.assignments.map(r=>`<article class="r23-event" data-r257-report="${esc(r.id)}" ${trxSortData({name:C.playerDisplayName(r.name),role:r.role,age:r.age,ovr:r.status==='complete'?r.ability:null,club:r.clubName||tr('Liber','Free agent'),cost:r.cost,due:r.dueDay})}><h3>${esc(C.playerDisplayName(r.name))} · ${role(r.role)} · ${r.age}</h3><p>${esc(r.clubName||tr('Liber','Free agent'))} · ${scoutingMode(r.mode)} · ${euro(r.cost)}</p><p>${sportingDateTag(r.day)} · ${r.status==='pending'?tr('În lucru','In progress')+' · '+sportingDate(r.dueDay):tr('Finalizat','Complete')+' · '+sportingDate(r.dueDay)}</p>${r.status==='complete'?`<p data-r257-potential>${tr('OVR la comandă','OVR at order')} ${r.ability} · ${tr('Potențial estimat','Estimated potential')} ${r.potential.join('–')}</p><p>${tr('Valoare la comandă','Value at order')}: ${euro(r.marketValue)} · ${tr('Preț indicat','Listed fee')}: ${euro(r.fee)}</p>`:''}${owned.has(r.playerId)?contextLink('player',tr('Profil în lot','Squad profile'),{id:r.playerId}):ids.has(r.playerId)?contextLink('offer',tr('Oferta curentă','Current offer'),{id:r.playerId}):notice(tr('Fără ofertă actuală.','No current offer.'))}</article>`).join('')||notice(tr('Comandă observarea din profilul unei oferte.','Order an observation from an offer profile.'))}</div>${q.assignments.length===24?notice(tr('Ultimele 24 misiuni afișate; istoricul contabil este păstrat.','Latest 24 assignments displayed; financial history is retained.')):''}</section>`;}
function transferRisk(v,wage,leaving=0){
 const p=v.finance?.fairPlay;
 if(!p||wage==null||root.MFWFinance.wageDecision('manager',p.room,wage-leaving).status!=='risk')return '';
 const over=euro(p.payroll+wage-leaving-p.cap);
 return '<small data-free01-risk>'+tr('Risc salarial · +'+over+' peste prag / 30 zile. Poți semna.','Wage risk · '+over+' above target / 30 days. You can sign.')+'</small>';
}
function negotiationDesk(v){const e=v.evolution;
 const ready=e.threads.filter(t=>t.agreed).length;
 const summary=e.threads.length?tr(`De confirmat · ${ready} / Contraoferte · ${e.threads.length-ready}`,`Ready to sign · ${ready} / Counteroffers · ${e.threads.length-ready}`):'';
 const deadline=e.threads.length?sportingDate(e.threads[0].day):'';
 const expiry=e.retainIndependent?tr('Decide înainte să avansezi. După un transfer, negocierile încă valabile rămân deschise.','Decide before advancing. Other valid talks stay open after a transfer.'):tr('Negocierile se închid când avansezi sau finalizezi un transfer.','Talks end when you advance or complete a transfer.');
 return `<section class="r23-card" data-mfw112-desk><h2>${tr('Biroul de negocieri','Negotiation desk')}</h2>${e.threads.length?notice(summary+' · '+tr('Termen','Deadline')+' '+deadline+' · '+expiry):''}<div class="r23-player-list">${e.threads.map(t=>`<article class="r23-event" data-mfw112-thread="${t.id}" data-talk-status="${t.agreed?'ready':'counter'}" ${trxSortData({name:C.playerDisplayName(t.name),role:t.role,age:t.age,ovr:t.ovr,fee:t.fee,club:marketClubLabel(t)||tr('Liber','Free agent'),round:t.round})}><h3>${esc(C.playerDisplayName(t.name))}${t.role?' · '+esc(t.role):''}${Number.isInteger(t.age)?' · '+t.age:''}${Number.isFinite(t.ovr)?' · OVR '+t.ovr:''}${t.clubName?' · '+esc(marketClubLabel(t)):''}</h3><p>${t.type==='market-sell'?tr('Vânzare','Sale'):t.type==='market-buy'?tr('Cumpărare','Purchase'):tr('Liber de contract','Free agent')} · ${tr('Runda','Round')} ${t.round} · ${tr('Taxă','Fee')} ${t.feePercent}% (${euro(t.fee)})${t.wage===null?'':' · '+tr('Salariu / 30 zile','Wage / 30 days')+' '+euro(t.wage)+(t.wagePercent===null?'':' ('+t.wagePercent+'%)')}${t.years===null?'':' · '+t.years+' '+tr('sezoane','seasons')}</p><p>${tr('Intrare','In')}: ${esc(t.incoming||'–')} · ${tr('Ieșire','Out')}: ${esc(t.outgoing||'–')}</p>${t.agreed?transferRisk(v,t.wage,t.outgoingWage):''}${t.agreed?notice(tr('Condiții agreate. Confirmă pentru a executa tranzacția.','Terms agreed. Confirm to execute the deal.')):notice(tr('Contraofertă','Counteroffer')+' · '+tr('Taxă','Fee')+' '+t.counter.feePercent+'% ('+euro(t.counter.fee)+')'+(t.counter.wage===null?'':' · '+tr('Salariu','Wage')+' '+euro(t.counter.wage)))}${button(t.agreed?'market-confirm':'market-counter',t.agreed?tr('Confirmă tranzacția','Confirm deal'):tr('Răspunde la contraofertă','Respond to counteroffer'),true,`data-mfw112-id="${t.id}"`)}${button('market-cancel',tr('Renunță','Cancel'),false,`data-mfw112-id="${t.id}"`)}</article>`).join('')||`<div class="mfw-market-empty" data-mfw-market-empty="negotiations">${notice(tr('Alege o ofertă permanentă din Piață și trimite o propunere.','Choose a permanent market offer and submit a proposal.'))}${contextLink('market',tr('Caută jucători','Browse players'))}</div>`}</div></section>`;}
// AX05: only published offer fields; discovery estimates and scouting limits are unchanged.
function marketClubLabel(o){return o.country?o.country+' · '+o.clubName:o.clubName;}
function ax05Matches(o,refs,budget,goal){
 if(goal==='national'||goal==='global')return o.scope===goal;
 if(goal==='upgrade')return !!refs[o.player.role]&&M.quality(o.player)>M.quality(refs[o.player.role]);
 if(goal==='budget')return Number.isFinite(o.cost)&&o.cost<=budget;
 if(goal==='youth')return o.player.age<=23;
 return true;
}
function ax05GoalControl(s){return `<label class="r23-field">${tr('Obiectiv','Goal')}<select data-r24104-market-goal aria-label="${tr('Obiectiv recrutare','Recruitment goal')}">${sortOptions([['all',tr('Toate ofertele','All offers')],['upgrade',tr('Creștere OVR','OVR improvement')],['budget',tr('Taxă în buget','Fee within budget')],['youth','U23'],...(s.globalEconomyVersion===1&&s.worldAdvanced&&s.marketEvolution?[['national',tr('Din țară','Domestic')],['global',tr('Din străinătate','International')]]:[])],ax05Goal)}</select></label>`;}
function ax05Need(s,v,refs){
 const ps=C.user(s).players,xi=cupActive(s)?.lineup||s.lineup;
 const needs=playerRoles.map(r=>{const players=ps.filter(p=>p.role===r),eligible=players.filter(p=>C.availability(s,p.id).eligible),reserve=eligible.filter(p=>!xi.includes(p.id));return {role:r,count:players.length,eligible:eligible.length,reserve:reserve.length,ref:refs[r]};});
 return `<section class="mfw-ax05-needs" data-ax05-needs><h3>${tr('Nevoile lotului','Squad needs')}</h3><div class="mfw-ax05-need-head"><span>${tr('Post','Position')}</span><span>${tr('Eligibili / lot','Eligible / squad')}</span><span>${tr('Rezerve','Reserves')}</span><span>${tr('Titular minim OVR','Lowest starter OVR')}</span></div>${needs.map(n=>`<div data-ax05-role="${n.role}" data-eligible="${n.eligible}" data-total="${n.count}" data-reserve="${n.reserve}" class="mfw-ax05-need-row">${button('market-need',role(n.role),false,`data-position="${n.role}"`)}<b>${n.eligible}/${n.count}</b><b>${n.reserve}</b><span>${n.ref?M.quality(n.ref):'—'}</span></div>`).join('')}<small>${tr('Post principal; eligibilitatea și rezervele sunt pentru meciul curent. OVR de referință din primul 11 de campionat. Filtrul de buget privește doar taxa afișată, fără salarii și fără garanția semnării.','Primary position; eligibility and reserves relate to the current match. OVR reference uses league XI. Budget filter covers the listed fee only, excludes wages and does not guarantee signing.')}</small></section>`;
}
function ax05WatchCompare(v,refs){
 const offers=v.offers.filter(o=>o.watch).sort((a,b)=>playerRoles.indexOf(a.player.role)-playerRoles.indexOf(b.player.role)||M.quality(b.player)-M.quality(a.player)||a.player.id.localeCompare(b.player.id));
 const rec=o=>{const p=o.player,r=refs[p.role];return {id:p.id,name:C.playerDisplayName(p.name),role:role(p.role),age:p.age,ovr:M.quality(p),gain:r?M.quality(p)-M.quality(r):null,potential:o.potentialEstimate?.join('–')??null,fee:o.cost,wage:o.wage,loanFee:o.loanFee,club:o.clubName||tr('Liber','Free agent'),expires:o.expiresDay,pace:p.pace,pass:p.pass,defend:p.defend,finish:p.finish,save:p.save,stamina:p.stamina};};
 return `<section class="mfw-ax03-compare mfw-ax05-watch" data-ax03-compare data-ax05-watch data-mfw-density-skip><h3>${tr('Compară ofertele urmărite','Compare watched offers')}</h3><small>${offers.length}/${v.watch.length} ${tr('urmăriți cu ofertă disponibilă','watched players with an available offer')}. ${tr('Alege maximum trei.','Choose up to three.')}</small><div class="mfw-ax03-compare-layout"><div class="mfw-ax03-selector"><div class="mfw-ax03-picks" role="group" aria-label="${tr('Oferte urmărite','Watched offers')}">${offers.map(o=>`<label class="mfw-ax03-pick"><input type="checkbox" data-ax03-pick="${esc(o.player.id)}" data-ax03-record="${esc(JSON.stringify(rec(o)))}" aria-label="${esc(C.playerDisplayName(o.player.name))}"><span><b>${esc(C.playerDisplayName(o.player.name))}</b><small>${esc(role(o.player.role))} · ${M.quality(o.player)} OVR</small></span></label>`).join('')||notice(tr('Monitorizează o ofertă pentru a o compara aici.','Watch an offer to compare it here.'))}</div><output data-ax03-count aria-live="polite">0/3</output></div><div class="mfw-ax03-result" data-ax03-result></div></div></section>`;
}
function ax05CompareTable(records){
 if(records.length<2)return notice(tr('Selectează cel puțin două oferte.','Select at least two offers.'));
 const raw=x=>x==null?'—':String(x),money=x=>Number.isFinite(x)?euro(x):'—',gain=x=>Number.isFinite(x)?signed(x):'—',date=x=>Number.isSafeInteger(x)?sportingDate(x):'—';
 const fields=[['role',tr('Post','Position'),raw],['club',tr('Club','Club'),raw],['age',tr('Vârstă','Age'),raw],['ovr','OVR',raw],['gain','Δ OVR',gain],['potential',tr('Potențial estimat','Estimated potential'),raw],['fee',tr('Taxă afișată','Listed fee'),money],['wage',tr('Salariu / 30 zile','Wage / 30 days'),money],['loanFee',tr('Taxă împrumut','Loan fee'),money],['expires',tr('Expiră','Expires'),date]];
 const table=fs=>`<table class="mfw-ax03-table"><thead><tr><th scope="col">${tr('Indicator','Metric')}</th>${records.map(r=>`<th scope="col">${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${fs.map(([k,label,fmt])=>`<tr data-ax05-field="${esc(k)}"><th scope="row">${esc(label)}</th>${records.map(r=>`<td data-ax05-id="${esc(r.id)}" data-value="${esc(raw(r[k]))}">${esc(fmt(r[k]))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 return `<div data-ax05-compared="${records.length}">${table(fields)}<details class="mfw-ax03-extra"><summary>${tr('Atribute','Attributes')}</summary>${table(attrsFor(records[0]).map(([k,label])=>[k,label,raw]))}</details><small>${tr('Doar oferte curente și estimări disponibile. Taxele și salariile sunt valori inițiale, nu condiții agreate. OVR este specific postului.','Current offers and available estimates only. Listed fees and wages are initial values, not agreed terms. OVR is position-specific.')}</small></div>`;
}
function ax05Impact(o,budget){return `<section class="mfw-ax05-impact" data-ax05-impact data-fee="${o.cost}" data-wage="${o.wage}" data-budget="${budget}"><h4>${tr('Impactul propunerii permanente','Permanent proposal impact')}</h4><div data-ax05-impact-values></div><small>${tr('Calcul orientativ din termenii selectați; fără rezervare, salarii viitoare sau recalcularea rezervei. Împrumuturile au taxe separate.','Arithmetic preview of selected terms; no reservation, future wages or reserve recalculation. Loans have separate fees.')}</small></section>`;}
function ax05ImpactValues(fee,wage,budget){return {fee,wage,remaining:budget-fee,firstPeriod:fee+wage};}
function ax05Setup(screen){
 ax03SetupComparison(screen);
 for(const host of screen.querySelectorAll('[data-ax05-impact]')){
 const card=host.closest('[data-r24-target]');if(!card)continue;const fee=card.querySelector('[data-r256-fee]'),wage=card.querySelector('[data-r256-wage]'),target=host.querySelector('[data-ax05-impact-values]');if(!target)continue;
 const update=()=>{const f=Math.round(Number(host.dataset.fee)*Number(fee?.value||100)/100),w=Math.max(10,Math.min(48,Math.round(Number(host.dataset.wage)*Number(wage?.value||100)/100))),x=ax05ImpactValues(f,w,Number(host.dataset.budget));target.innerHTML=`<dl>${[['fee',tr('Taxă propusă','Proposed fee')],['wage',tr('Salariu / 30 zile','Wage / 30 days')],['remaining',tr('Buget minus taxă','Budget minus fee')],['firstPeriod',tr('Taxă + 30 zile salariu','Fee + 30-day wage')]].map(([k,label])=>`<div><dt>${label}</dt><dd data-ax05-impact-field="${k}" data-value="${x[k]}">${euro(x[k])}</dd></div>`).join('')}</dl>`;};
 for(const select of [fee,wage])select?.addEventListener('change',update);update();
 }
}
// CX-FLOW-03: distinguish no source data from filters that hide existing
// offers. These routes change only presentation, never a transaction.
function marketEmptyState(view,watchCount,available,unavailable){
 if(view==='watch'&&!watchCount)return `<div class="mfw-market-empty" data-mfw-market-empty="watch">${notice(tr('Nu urmărești încă niciun jucător. Adaugă un fotbalist din lista de oferte.','You are not watching any players yet. Add a player from the offer list.'))}${contextLink('market',tr('Caută jucători','Browse players'))}</div>`;
 if(available)return `<div class="mfw-market-empty" data-mfw-market-empty="filter">${notice(tr('Există oferte, dar niciuna nu corespunde filtrelor alese.','Offers exist, but none match the selected filters.'))}${button('market-need',tr('Resetează filtrele','Reset filters'),false,'data-position="all"')}</div>`;
 if(view==='watch'&&unavailable)return '';
 return `<div class="mfw-market-empty" data-mfw-market-empty="no-offers">${notice(tr('Nu există oferte disponibile în această secțiune acum.','No offers are currently available in this section.'))}</div>`;
}
// TRX-01: an own-player list is not the same thing as the list of AI bids.
// The engine remains authoritative: never invent a bid or a transaction.
function trxSaleRows(players,offers,loans,listed=[]){
 const sales=new Map(offers.map(o=>[o.player.id,o])),outgoing=new Map((loans||[]).map(o=>[o.player.id,o]));
 const advertised=new Set(listed);
 return players.map(player=>({player,sale:sales.get(player.id)||null,loan:outgoing.get(player.id)||null,listed:advertised.has(player.id)}));
}
function trxSaleAvailability(row,open){
 return !open?'closed':row.sale?'bid':'no-bid';
}
function trxSaleLabel(status){
 return ({closed:tr('Fereastră închisă','Window closed'),bid:tr('Ofertă primită','Bid received'),'no-bid':tr('Fără cumpărător','No buyer yet')})[status];
}
function trxListingLabel(row,label){
 return row.autoListed?tr('Asistent','Assistant')+' · '+label:row.listed?tr('Listat','Listed')+' · '+label:label;
}
function saleCondition(info){
 if(!info)return '';
 const parts=[];
 if(info.borrowed)parts.push(tr('Împrumutat de la alt club · nu poate fi vândut','On loan from another club · cannot be sold'));
 if(info.days)parts.push(tr('Accidentat · '+info.days+' zile','Injured · '+info.days+' days'));
 const labels={league:tr('campionat','league'),national:tr('cupă','cup'),international:tr('internațional','international')};
 if(info.bans.length)parts.push(tr('Suspendare · ','Suspension · ')+info.bans.map(k=>labels[k]).join(', '));
 return parts.length?'<small class="r23-note" data-sale-condition>'+parts.join(' · ')+'</small>':'';
}
function trxListingAction(s,v,row){
 if(s.basicEdition!==1||!v.saleListable?.includes(row.player.id))return '';
 const auto=s.marketBasic?.assistantListing===row.player.id;
 const label=row.listed?tr('Retrage de la vânzare','Remove from transfer list'):tr('Scoate la vânzare','List for transfer');
 return `<div class="mfw-trx-list-action">${button('market-list-sale',label,false,`data-r24-id="${esc(row.player.id)}" data-mfw-trx-set-listed="${!row.listed}" aria-pressed="${!!row.listed}" title="${esc(s.managementBasic?.autoTransfers?tr('Asistentul poate accepta o ofertă pentru o rezervă listată.','The assistant may accept a bid for a listed reserve.'):tr('Tu decizi dacă accepți oferta.','You decide whether to accept a bid.'))}"`)}${row.listed?notice(auto?tr('Listat de asistent. Retrage-l pentru a bloca vânzarea în această fereastră.','Listed by assistant. Remove to prevent an automatic sale this window.'):tr('Pe lista de transferuri. Ofertele depind de interesul și bugetul cluburilor.','Transfer-listed. Offers depend on club interest and budget.')):''}</div>`;
}
function trxQuickAccept(s,v,o,sell=false){
 if(s.basicEdition!==1||!s.marketEvolution||!v.open||!o.quote||!(sell?o.canReduce:v.canExpand&&o.canBuy&&o.cost<=v.budget))return '';
 const p=o.player,proposal={type:sell?'market-sell':o.clubId?'market-buy':'market-free',mode:sell?'reduce':'expand',id:sell?null:p.id,out:sell?p.id:null,...(sell?{clubId:o.clubId}:{}),quote:o.quote,...(sell?{}:{years:2}),negotiation:{version:1,feePercent:sell?o.bidPercent??100:100,wagePercent:sell?null:100}};
 const label=sell?tr('Acceptă oferta','Accept offer'):o.clubId?tr('Cumpără direct','Buy now'):tr('Semnează direct','Sign now');
 return `<section class="mfw-trx-quick"><p>${sell?esc(marketClubLabel(o))+' · +'+euro(o.price):euro(o.cost)+' · '+euro(o.wage)+'/30 '+tr('zile · 2 sezoane','days · 2 seasons')}</p>${sell?'':transferRisk(v,o.wage)}${button('market-accept',label,true,`data-mfw-trx-quick="${esc(JSON.stringify(proposal))}"`)}</section>`;
}
function trxLoanAction(o,open){
 return o?`<section class="mfw-trx-loan-action" data-r247d4-out="${esc(o.player.id)}" data-r247d4-club="${esc(o.clubId)}" data-r247d4-quote="${esc(o.quote)}"><p>${tr('Împrumut până la finalul sezonului','Loan until season end')} · ${esc(o.clubName)} · +${euro(o.fee)}</p>${button('loan-out',tr('Împrumută','Loan out'),false,open?'':'disabled')}</section>`:'';
}
function trxOptionalTerms(s,o,sell=false,extra=''){
 const terms=negotiationControls(s,o,sell)+extra;
 if(!terms||s.basicEdition!==1)return terms;
 return `<details class="mfw-trx-optional"><summary>${tr('Negociază / opțiuni avansate','Negotiate / advanced options')}</summary>${terms}</details>`;
}
function aiClubName(s,id){
 const code=id.split(':')[0];
 const local=[...s.teams,...(s.journey?.inactive||[])].find(t=>t.id===id);
 const team=local||cat.forCareer(s).find(c=>c.code===code)?.divisions.flatMap(d=>d.clubs).find(t=>t.id===id);
 return team?code+' · '+team.name:id;
}
function aiDealRow(s,d){
 const buyer=aiClubName(s,d.buyer),free=d.source==='free';
 const title=buyer+(free?' · '+tr('Liber de contract','Free agent'):(d.direct?' ← ':' ↔ ')+aiClubName(s,d.seller));
 const incoming=C.playerDisplayName(d.in.name)+' · '+d.in.role+' · '+d.in.age+' · OVR '+d.in.ability;
 const outgoing=d.direct?'':(free?tr('Pleacă liber','Released')+' ':'')+C.playerDisplayName(d.out.name)+' ('+d.out.ability+')';
 const rivals=d.bidders>1?' · '+d.bidders+' '+tr('ofertanți','bidders'):'';
 const details=tr('Etapa','Round')+' '+(d.round+1)+(free?'':' · '+tr('Plătit de primul club','Paid by first club')+' '+euro(d.amount))+rivals;
 return `<article class="r23-player" data-mfw-ai-deal="${esc(d.id)}" ${trxSortData({name:C.playerDisplayName(d.in.name),role:d.in.role,age:d.in.age,ovr:d.in.ability,amount:d.amount,club:buyer,date:trxDealDate(d),dateLabel:trxDealDateLabel(d)})}><b>${esc(title)}</b><p>${esc(incoming)} ${d.direct?'':free?'·':'↔'} ${esc(outgoing)}</p><small>S${d.season} · ${esc(details)}</small></article>`;
}
function basicMarketPanel(s,v){
 const refs=referencePlayers(s),ranges=C.transferWindows(s);
 const last=v.window===null?null:ranges[v.window][1]+1;
 const title={...(s.basicEdition===1?{all:tr('Toți jucătorii','All players')}:{}),club:tr('Cluburi','Clubs'),...(v.evolution&&s.retentionVersion===1?{starters:tr('Titulari','Starters')}:{}),...(v.evolution?{negotiations:tr('Negocieri','Negotiations')+(v.evolution.threads.length?' ('+v.evolution.threads.length+')':'')}:{}),free:tr('Liberi','Free agents'),sell:tr('Vânzări','Sales'),...(s.registrationBasic?{loans:tr('Împr. ieșire','Loans out')}:{}),watch:tr('Urmăriți','Watchlist'),history:tr('Istoric','History'),...(s.scoutingAdvanced?{scouting:tr('Observare','Scouting')}:{}),...(s.managementBasic?{reports:tr('Rapoarte','Reports')}:{})};
 if(!Object.hasOwn(title,marketView))marketView=s.basicEdition===1?'all':'club';
 const dealLabel={purchase:tr('Cumpărare','Purchase'),sale:tr('Vânzare','Sale'),free:tr('Liber de contract','Free agent'),loan:tr('Împrumut reciproc','Reciprocal loan')};
 const rosterPanel=s.rosterBasic?`<section class="r23-card" data-r247d2-roster><h3>${tr('Lot variabil','Flexible squad')} · ${v.rosterSize}</h3>${notice(tr('Minimum 13 seniori, indiferent de post. Semnările și vânzările pot fi independente. Salariile tuturor jucătorilor intră în același sold.','At least 13 seniors, regardless of position. Signings and sales can be independent. Every player wage uses the same cash balance.'))}${notice(v.marketTerms?tr('Cluburile AI pot face un schimb plătit pe fereastră. Poți împrumuta și fără schimb.','AI clubs may make one paid exchange per window. You may also borrow without exchange.'):tr('Cluburile AI din divizia activă pot face câte un schimb plătit în fiecare fereastră. Împrumuturile rămân reciproce.','AI clubs in the active division may make one paid exchange per window. Loans remain reciprocal.'))}</section>`:s.clubBasic?`<section class="r23-card" data-r247d2-roster><h3>${tr('Lot variabil','Flexible squad')}</h3>${notice(tr('Minimum 13 jucători și schimburi autonome între cluburi AI. Exportă o copie înainte de activare.','At least 13 players and autonomous AI club exchanges. Export a backup before enabling.'))}${button('enable-roster',tr('Activează lotul variabil','Enable flexible squad'),false,C.rosterBoundary(s)?'':'disabled')}</section>`:'';
 const contractSelect=(key)=>v.marketTerms?`<label class="r23-field">${tr('Contract permanent (sezoane, inclusiv cel curent)','Permanent contract (seasons, including current)')}<select data-r247d3-years><option value="1"${draftYears[key]===1?' selected':''}>1 · S${C.seasonNumber(s)}</option><option value="2"${(draftYears[key]??2)===2?' selected':''}>2 · S${C.seasonNumber(s)+1}</option><option value="3"${draftYears[key]===3?' selected':''}>3 · S${C.seasonNumber(s)+2}</option></select></label>`:'';
 const termsPanel=s.rosterBasic?`<section class="r23-card" data-r247d3-terms><h3>${tr('Oferte, contracte și eligibilitate','Offers, contracts and eligibility')}</h3>${s.marketTerms?notice(tr('Ofertele expiră după ziua sportivă afișată. Alege 1–3 sezoane pentru contractele permanente. Împrumutul fără schimb se încheie la finalul sezonului.','Offers expire after the displayed sporting day. Choose 1–3 seasons for permanent contracts. Inbound loans without exchange end at season end.'))+notice(s.basicEdition?tr('Suspendările urmează fotbalistul la revenirea din împrumut și între sezoane. Se execută în competiția respectivă, cel mult una pe post pe meci; accidentările au prioritate.','Suspensions follow the player on loan return and across seasons. Serve them in the relevant competition, at most one per position per match; injuries take priority.'):s.registrationBasic?tr('Sancțiunile se păstrează la revenirea împrumuturilor, cu executare succesivă.','Suspensions carry over on loan return, served sequentially.'):tr('Sancțiunile neexecutate se păstrează la sezon nou, cu excepția jucătorilor mutați la revenirea împrumuturilor.','Outstanding suspensions carry into the next season except for players moved on loan return.')):notice(tr('Reguli actualizate de piață. Exportă înainte de activare; carierele vechi nu sunt convertite automat.','Updated market rules. Export before enabling; older careers are not converted automatically.'))+button('enable-terms',tr('Activează noile reguli de piață','Enable new market rules'),false,C.termsBoundary(s)?'':'disabled')}</section>`:'';
 const expiry=o=>v.marketTerms&&o.expiresDay?notice(tr(`Ofertă valabilă: ${sportingDate(o.expiresDay-1)} · expiră: ${sportingDate(o.expiresDay)}.`,`Offer valid: ${sportingDate(o.expiresDay-1)} · expires: ${sportingDate(o.expiresDay)}.`)):'';
 const outboundPanel=s.registrationBasic?`<section class="r23-card" data-r247d4-loan-out><h3>${tr('Împrumuturi de ieșire','Outgoing loans')}</h3>${notice(tr('Împrumută surplusul până la finalul sezonului. Primești taxa afișată; clubul beneficiar suportă salariul în modelul Basic (nu se facturează managerului). Rezervăm loc pentru revenire.','Loan out surplus until season end. Receive the quoted fee; the borrower covers wages in the Basic model (not billed to the manager). A return slot is reserved.'))}<p>${tr('Împrumuturi active de ieșire','Active outgoing loans')}: ${v.outboundCount}</p><div class="r23-player-list">${v.outboundOffers.map(o=>`<article class="r23-player" data-r247d4-out="${esc(o.player.id)}" data-r247d4-club="${esc(o.clubId)}" data-r247d4-quote="${esc(o.quote)}" ${playerRowData(o.player,{kind:'loan',fee:o.fee,club:o.clubName})}>${playerIdentity(o.player,o.clubName)}<p><b>+${euro(o.fee)}</b></p>${notice(tr(`Valabil: ${sportingDate(o.expiresDay-1)}`,`Valid: ${sportingDate(o.expiresDay-1)}`))}${button('loan-out',tr('Împrumută jucătorul','Loan player out'),true)}</article>`).join('')||notice(tr('Nicio ofertă eligibilă în acest moment.','No eligible offer at this time.'))}</div></section>`:'';
 const header=`${s.scoutingAdvanced?'':C.scoutBoundary(s)?`<section class="r23-card" data-r257-activate><h3>${tr('Rețeaua de scouting','Scouting network')}</h3>${notice(tr('Activează misiuni plătite cu rapoarte datate. Exportă o copie înainte.','Enable paid assignments with dated reports. Export a backup first.'))}${button('scout-enable',tr('Activează scoutingul','Enable scouting'))}</section>`:''}${s.marketAdvanced?`<section class="r23-card" data-r256-market="active"><h3>${tr('Negocieri avansate','Advanced negotiations')}</h3>${notice(tr('Negocieri avansate active · contracte permanente și prelungiri individuale.','Advanced negotiations active · permanent agreements and individual renewals.'))}</section>`:C.negotiationBoundary(s)?`<section class="r23-card" data-r256-market="available"><h3>${tr('Negocieri avansate','Advanced negotiations')}</h3>${notice(tr('Activează negocierile pentru tranzacții și prelungiri viitoare. Exportă o copie înainte.','Enable negotiations for future transactions and renewals. Export a backup first.'))}${button('market-advanced-enable',tr('Activează negocierile','Enable negotiations'))}</section>`:''}<section class="r23-card" data-r24-market><h2>${tr('Piața de transferuri','Transfer market')}</h2><div class="r23-budget">${tr('Buget transferuri','Transfer budget')} · ${euro(v.budget)}</div>${fairPlayNote(v.finance.fairPlay)}<p class="r23-note">${tr('Sold club','Club cash')}: ${euro(v.finance.balance)} · ${tr('Rezervă recomandată (neobligatorie)','Recommended reserve (optional)')}: ${euro(v.finance.reserve)}${v.finance.operationsArrears?` · ${tr('Restanțe operaționale','Operating arrears')}: ${euro(v.finance.operationsArrears)}`:''}${s.basicEdition&&v.finance.wageArrears?` · ${tr('Restanțe salariale','Wage arrears')}: ${euro(v.finance.wageArrears)}`:''}${s.rosterBasic?` · ${tr('Lot','Squad')} ${v.rosterSize}`:''}</p>${notice(v.open?tr(`Până la etapa ${last} inclusiv · Tranzacții încheiate în fereastră: ${v.windowDeals}.`,`Through round ${last} · Deals completed this window: ${v.windowDeals}.`):tr('Fereastră închisă. Poți analiza și monitoriza fotbaliști.','Window closed. You can scout and watch players.'))}<details><summary>${tr('Regulile pieței','Market rules')}</summary>${s.rosterBasic?notice(tr('Minimum 13 jucători. Înscrierea în competiții are limite separate.','At least 13 players. Competition registration has separate limits.')):notice(tr('Lot de 18. Cumpărarea sau semnarea unui liber necesită eliberarea unui jucător pe același post. La vânzare alegi un liber ca înlocuitor. Împrumutul reciproc schimbă temporar doi jucători pe același post, până la finalul sezonului.','18-player squad. Buying or signing a free agent requires releasing a player in the same position. When selling, choose a free replacement. Reciprocal loans exchange two same-position players until season end.'))}${notice(s.basicEdition?tr('Cluburile din țară au contracte și salarii persistente, decontate la fiecare 30 de zile. Valoarea folosește OVR, vârsta și perspectiva estimată de dezvoltare; taxele sunt proporționale. Bugetul folosește soldul real; rezerva este recomandată, nu blocată.','Domestic clubs have persistent contracts and wages, settled every 30 days. Value uses OVR, age and expected development; fees are proportional. The budget uses actual cash; the reserve is recommended, not locked.'):v.marketTerms?tr('Prețuri fixe Basic; cluburile AI folosesc fonduri de transfer, nu conturi operaționale complete. Sancțiunile rămân pe competiție.','Basic fixed prices; AI clubs use transfer funds, not full operating accounts. Suspensions remain competition-specific.'):tr('Prețuri fixe Basic; cluburile AI folosesc fonduri de transfer, nu conturi operaționale complete. Eligibilitatea se reinițializează la începutul sezonului.','Basic fixed prices; AI clubs use transfer funds, not full operating accounts. Availability resets at the start of each season.'))}${s.rosterBasic&&s.marketTerms?rosterPanel+termsPanel:''}</details><div class="r24-market-tabs r24104-market-tabs" ${s.basicEdition===1?'data-mfw-trx-navigation=""':''} role="group" aria-label="${tr('Secțiuni piață','Market sections')}">${Object.keys(title).map(k=>button('market-view',title[k],marketView===k,`data-r24-view="${k}" aria-pressed="${marketView===k}"`)).join('')}</div></section>`+(!s.rosterBasic?rosterPanel:!s.marketTerms?termsPanel:'');
 const filter=`<label class="r23-field r23-market-filter">${tr('Post','Position')}<select data-r23-market-filter>${['all','GK','DEF','MID','FWD'].map(k=>`<option value="${k}"${marketFilter===k?' selected':''}>${k==='all'?tr('Toate posturile','All positions'):role(k)}</option>`).join('')}</select></label>`;
 const roleMatch=p=>marketFilter==='all'||p.role===marketFilter;
 const history=v.deals.map(d=>`<article class="r23-player" data-r24-deal="${esc(d.id)}" ${trxSortData({name:C.playerDisplayName((d.kind==='sale'?d.out:d.in||d.out)?.name),role:(d.kind==='sale'?d.out:d.in||d.out)?.role,age:(d.kind==='sale'?d.out:d.in||d.out)?.age,ovr:(d.kind==='sale'?d.out:d.in||d.out)?.ability,amount:d.amount,club:d.clubName||tr('Liberi','Free agents'),date:trxDealDate(d),dateLabel:trxDealDateLabel(d)})}><div class="r23-player-top"><div><b>${dealLabel[d.kind]}${d.delegated?' · '+tr('Asistent','Assistant'):''}${d.negotiation?` · ${tr('Negociat','Negotiated')} ${d.negotiation.feePercent}%`:''}${d.evolution?' · '+d.evolution.rounds+' '+tr('runde','rounds'):''}</b><small>${Number.isInteger(d.day)?sportingDate(d.day):tr('Sezon','Season')+' '+d.season+' · '+tr('Etapa','Round')+' '+(d.round+1)}</small></div><b>${d.amount<0?'−':d.amount>0?'+':''}${euro(Math.abs(d.amount))}</b></div><p>${d.in?esc(C.playerDisplayName(d.in.name))+' · '+esc(d.in.role)+' · '+d.in.age+' · OVR '+d.in.ability:tr("Fără intrare","No arrival")} <b>←</b> ${d.out?esc(C.playerDisplayName(d.out.name))+' · '+esc(d.out.role)+' · '+d.out.age+' · OVR '+d.out.ability:tr("Fără plecare","No departure")}</p><small>${d.clubName?esc(d.clubName):tr('Jucători liberi','Free agents')}${d.mode==='outbound'?` · ${tr('Împrumut de ieșire, contractul proprietarului păstrat','Outgoing loan, owner contract preserved')}`:d.terms?.contractEnd?` · ${tr('Contract până la final S','Contract through S')}${d.terms.contractEnd} · ${euro(d.terms.wage)}/30 ${tr('zile','days')}`:''}${d.kind==='loan'?` · ${d.season===C.seasonNumber(s)?tr('Activ până la finalul sezonului','Active until season end'):tr('Încheiat','Returned')}`:''}</small></article>`).join('');
 const aiHistory=s.rosterBasic?`<section class="r23-card" data-r247d2-ai-history><h2>${tr('Transferuri AI','AI transfers')} (${v.aiDealCount})</h2>${v.aiDeals.map(d=>aiDealRow(s,d)).join('')||notice(tr('Niciun transfer confirmat.','No confirmed transfer.'))}</section>`:'';
 if(marketView==='loans'&&s.registrationBasic)return header+outboundPanel;
 if(marketView==='scouting'&&s.scoutingAdvanced)return header+scoutingNetwork(s,v)+scoutingDiscovery(s,v);
 if(marketView==='reports'&&s.managementBasic)return header+scoutingReports(s);
 if(marketView==='history')return header+`<section class="r23-card" id="r24121-market-history"><h2>${title.history}</h2>${v.dealCount>v.deals.length?notice(tr(`Ultimele ${v.deals.length} din ${v.dealCount} tranzacții.`,`Latest ${v.deals.length} of ${v.dealCount} deals.`)):''}${history||notice(tr('Nicio tranzacție confirmată.','No confirmed deals.'))}</section>`+aiHistory;
 if(marketView==='negotiations'&&v.evolution)return header+negotiationDesk(v);
 if(marketView==='sell')return header+`<section class="r23-card"><h2>${s.basicEdition===1?tr('Lotul meu','My players'):tr('Oferte pentru jucătorii tăi','Offers for your players')}</h2>${filter}<div class="r23-player-list">${(s.basicEdition===1?trxSaleRows(C.user(s).players,v.open?v.sales:[],v.outboundOffers,v.saleList):v.sales.map(sale=>({player:sale.player,sale,loan:null}))).filter(row=>roleMatch(row.player)).map(row=>{const p=row.player,info=v.saleStatus?.[p.id],status=trxSaleAvailability(row,v.open);
 if(info?.borrowed)return `<article class="r23-player" data-mfw-trx-own="${esc(p.id)}" ${playerRowData(p,{kind:'sale',club:tr('Împrumutat','On loan'),sortClub:null})}>${playerIdentity(p,tr('Împrumutat','On loan'))}${saleCondition(info)}${contextLink('player',tr('Profil în lot','Squad profile'),{id:p.id})}</article>`;
 if(s.marketBasic?.assistantListing===p.id)row.autoListed=true;
 const chosen=row.sale?.competitors?.find(c=>c.clubId===draftMarket['buyer:'+p.id]);
 const o=chosen?{...row.sale,...chosen,negotiationCeiling:chosen.ceiling}:row.sale;
 if(!o)return `<article class="r23-player" data-mfw-trx-own="${esc(p.id)}" data-mfw-trx-listed="${row.listed}" ${playerRowData(p,{kind:'sale',club:trxListingLabel(row,trxSaleLabel(status)),sortClub:null})}>${playerIdentity(p,trxListingLabel(row,trxSaleLabel(status)))}<p class="r23-note">${trxSaleLabel(status)}. ${status==='no-bid'?row.listed?tr('Listarea rămâne activă. Verifică din nou etapa viitoare.','Still listed. Check again next round.'):tr('Listează jucătorul pentru a atrage cumpărători.','List this player to attract bids.'):tr('Transferurile se redeschid în următoarea fereastră.','Transfers reopen in the next window.')}</p>${saleCondition(info)}${trxListingAction(s,v,row)}${trxLoanAction(row.loan,v.open)}${contextLink('player',tr('Profil în lot','Squad profile'),{id:p.id})}</article>`;
 const r=o.replacements.find(x=>x.player.id===draftMarket['sell:'+p.id]);return `<article class="r23-player" ${s.basicEdition===1?`data-mfw-trx-own="${esc(p.id)}" data-mfw-trx-listed="${row.listed}"`:''} data-r24-sale="${esc(p.id)}" data-r24-club="${esc(o.clubId)}" ${o.quote?`data-r247d3-quote="${esc(o.quote)}"`: ''} ${playerRowData(p,{kind:'sale',fee:o.price,club:trxListingLabel(row,marketClubLabel(o)),sortClub:o.clubName})}>${playerIdentity(p,trxListingLabel(row,o.competitors?.length>1?o.competitors.length+tr(' cumpărători',' buyers'):marketClubLabel(o)))}<p><b>+${euro(o.basePrice??o.price)}</b> · ${tr('Preț de bază','Base price')} · ${tr('Valoare estimată','Estimated value')} ${euro(o.marketValue)}</p>${o.aiContract?notice(tr(`Contract actual: până la S${o.aiContract.expires} · salariu ${euro(o.aiContract.wage)}/30 zile`,`Current contract: through S${o.aiContract.expires} · wage ${euro(o.aiContract.wage)}/30 days`)):''}${o.bidPercent?notice(tr('Oferta este valabilă azi. Dacă aștepți, se poate schimba sau retrage.','Valid today. The buyer may change or withdraw this bid next round.')):expiry(o)}${s.basicEdition===1&&!o.canReduce?notice(tr('Alege un înlocuitor. După plecarea împrumutaților trebuie să rămână cel puțin 13 seniori.','Choose a replacement. Keep at least 13 seniors after loan returns.')):''}${o.competitors?.length>1?`<label class="r23-field">${tr('Alege oferta','Choose an offer')}<select data-mfw112-buyer>${o.competitors.map(c=>`<option value="${esc(c.clubId)}" data-quote="${esc(c.quote||'')}" data-pct="${c.bidPercent??100}" data-summary="${esc(marketClubLabel(c)+' · +'+euro(c.price))}"${(draftMarket['buyer:'+p.id]||o.clubId)===c.clubId?' selected':''}>${esc(marketClubLabel(c))} · ${euro(c.price)} · max. ${euro(Math.round((c.basePrice??c.price)*Math.floor(c.ceiling/5)*5/100))}</option>`).join('')}</select></label>`:''}${trxQuickAccept(s,v,o,true)}${o.bidPercent?button('market-decline',tr('Refuză clubul în această fereastră','Decline buyer for this window'),false,`data-bid-id="${esc(p.id)}"`):''}${saleCondition(info)}${trxListingAction(s,v,row)}${trxOptionalTerms(s,o,true)}${s.basicEdition===1&&o.canReduce?button('market-sell',tr('Negociază vânzarea','Negotiate sale'),false,`data-r247d2-mode="reduce" ${v.open?'':'disabled'}`):''}${s.basicEdition===1&&o.canReduce?`<details class="mfw-trx-optional"><summary>${tr('Vinde cu înlocuire (opțional)','Sell with replacement (optional)')}</summary>`:''}${contractSelect('sell:'+p.id)}<label class="r23-field">${tr('Înlocuitor liber de contract','Free replacement')}<select data-r24-sale-replacement ${v.open?'':'disabled'}><option value="">${tr('Alege fotbalistul','Choose player')}</option>${o.replacements.map(x=>`<option value="${esc(x.player.id)}"${r?.player.id===x.player.id?' selected':''}>${esc(C.playerDisplayName(x.player.name))} · ${M.quality(x.player)} · ${euro(x.wage)}/30 ${tr('zile','days')}${v.marketTerms?'':` · ${tr('până în S','until S')}${x.contractEnd}`}</option>`).join('')}</select></label>${r?`<p class="r23-note">${tr('Înlocuitor','Replacement')}: ${esc(C.playerDisplayName(r.player.name))} · ${signed(M.quality(r.player)-M.quality(p))} OVR · ${euro(r.wage)}/30 ${tr('zile','days')}</p>`:''}${button('market-sell',s.marketEvolution?tr('Propune vânzare și înlocuire','Propose sale and replacement'):tr('Vinde și semnează înlocuitorul','Sell and sign replacement'),false,v.open&&r?'':'disabled')}${s.basicEdition===1&&o.canReduce?'</details>':''}${s.basicEdition!==1&&o.canReduce?button('market-sell',s.marketEvolution?tr('Propune vânzare fără înlocuitor','Propose sale without replacement'):tr('Vinde fără înlocuitor','Sell without replacement'),false,`data-r247d2-mode="reduce" ${v.open?'':'disabled'}`):''}${s.basicEdition===1?trxLoanAction(row.loan,v.open):''}</article>`;}).join('')||notice(tr('Nu există oferte eligibile pentru acest filtru.','No eligible offers for this filter.'))}</div></section>`;
 const gain=o=>M.quality(o.player)-(refs[o.player.role]?M.quality(refs[o.player.role]):M.quality(o.player));
 const inMarketView=o=>marketView==='all'||(marketView==='watch'?o.watch:marketView==='club'?!!o.clubId:!o.clubId);
 const availableInView=v.offers.some(inMarketView);
 const shown=v.offers.filter(o=>roleMatch(o.player)&&ax05Matches(o,refs,v.budget,ax05Goal)&&inMarketView(o)).sort((a,b)=>({gain:gain(b)-gain(a),quality:M.quality(b.player)-M.quality(a.player),cost:a.cost-b.cost,age:a.player.age-b.player.age}[marketSort]||a.player.id.localeCompare(b.player.id)));
 const offerSort=s.basicEdition===1?trxOfferSortOptions():[['gain',tr('Câștig OVR','OVR gain')],['quality',tr('OVR','OVR')],['cost',tr('Taxă transfer','Transfer fee')],['age',tr('Vârstă','Age')]];
 const selectedSort=s.basicEdition===1?trxOfferOrderValue(trxHeaderOrders.get(trxHeaderKey('offer'))||trxDefaultOrder('offer')):marketSort;
 const order=`<label class="r23-field">${tr('Ordine','Sort by')}<select data-r24104-market-sort>${sortOptions(offerSort,selectedSort)}</select></label>`;
 const protectedIds=marketView==='watch'&&s.retentionVersion===1&&v.evolution?new Set(root.MFWMarket.starterTargets(s).map(t=>t.id)):null;
 const unavailable=marketView==='watch'?v.watch.filter(id=>!v.offers.some(o=>o.player.id===id)).map(id=>`<div class="r23-event"><span>${esc(C.playerDisplayName(([...s.teams,...(s.journey?.inactive||[])].flatMap(t=>t.players).concat(s.marketBasic.free).find(p=>p.id===id)||s.managementBasic?.reports.find(p=>p.playerId===id))?.name)||tr('Jucător','Player'))} · ${tr('Momentan fără ofertă','Currently no offer')}</span>${protectedIds?.has(id)?button('market-view',tr('Întreabă clubul','Ask club'),false,`data-mfw-trx-route="starters" data-r24-id="${esc(id)}"`):''}${button('market-watch',tr('Elimină','Remove'),false,`data-r24-id="${esc(id)}"`)}</div>`).join(''):'';
 return header+`<section class="r23-card"><h2>${marketView==='all'?title.all:marketView==='club'?tr('Fotbaliști de la alte cluburi','Players from other clubs'):marketView==='free'?tr('Jucători liberi de contract','Free agents'):title.watch}</h2>${marketView==='watch'?(v.offers.filter(o=>o.watch).length>=2?ax05WatchCompare(v,refs):''):ax05Need(s,v,refs)}<div class="r24104-filters">${filter}${order}${ax05GoalControl(s)}</div><p class="r23-note" data-r24104-offer-count>${shown.length} ${tr('oferte','offers')}</p><div class="r23-player-list r24104-offers">${shown.length&&(s.basicEdition===1||marketSort==='gain')?`<p class="r24121-list-note" data-r24121-list-note>${tr('Δ OVR față de titularul cu OVR minim pe același post · campionat','Δ OVR against the lowest-OVR starter in the same position · league XI')}</p>`:''}${shown.map(o=>{const p=o.player,out=o.releases.find(r=>r.id===draftMarket[p.id]),disabled=!(v.open&&out),ref=out?C.user(s).players.find(x=>x.id===out.id):refs[p.role];return `<article class="r23-player" data-r24-target="${esc(p.id)}" data-market-country="${esc(o.country||'')}" ${o.quote?`data-r247d3-quote="${esc(o.quote)}"`: ''} ${playerRowData(p,{kind:'offer',fee:o.cost,club:marketClubLabel(o)||(o.budgetOption?tr('Liber · salariu redus','Free · low wage'):tr('Liber de contract','Free agent')),gain:refs[p.role]?gain(o):null,referenceName:C.playerDisplayName(refs[p.role]?.name),referenceOvr:refs[p.role]?M.quality(refs[p.role]):null})}>${playerIdentity(p,marketClubLabel(o)||(o.budgetOption?tr('Liber · salariu redus','Free · low wage'):tr('Liber de contract','Free agent')))}<p class="r23-note">${s.scoutingAdvanced?tr('Ultima estimare datată','Last dated estimate'):tr('Potențial estimat','Estimated potential')}: <b>${o.potentialEstimate?o.potentialEstimate.join('–'):tr('Necunoscut','Unknown')}</b> · ${tr('Valoare estimată','Estimated value')}: ${euro(o.marketValue)}${!v.marketTerms?` · ${tr('Contract propus până în S','Proposed contract through S')}${o.contractEnd}`:''}</p>${offerCost(o,v.budget)}${offerComparison(s,o,ref,!!out)}${out&&marketSort==='gain'&&refs[p.role]?notice(tr(`Ordonarea listei folosește ${C.playerDisplayName(refs[p.role].name)}: ${signed(gain(o))} OVR.`,`List ordering uses ${C.playerDisplayName(refs[p.role].name)}: ${signed(gain(o))} OVR.`)):''}<details class="r24104-profile" data-r24104-profile="offer:${esc(p.id)}"><summary>${tr('Profil și atribute comparate','Profile and compared attributes')}</summary>${s.basicEdition?sportProfileCard(p):''}${profileAttrs(p,ref)}</details>${o.aiContract?notice(tr(`Contract actual: până la S${o.aiContract.expires} · salariu ${euro(o.aiContract.wage)}/30 zile`,`Current contract: through S${o.aiContract.expires} · wage ${euro(o.aiContract.wage)}/30 days`)):''}${expiry(o)}${trxQuickAccept(s,v,o)}<div class="r24104-watch-actions">${button('market-watch',o.watch?tr('Elimină din monitorizare','Remove from watchlist'):tr('Monitorizează','Watch player'),false,`data-r24-id="${esc(p.id)}"`)}${s.managementBasic&&!s.scoutingAdvanced?button('management-scout',tr('Salvează raport datat','Save dated report'),false,`data-r24-id="${esc(p.id)}" ${C.managementBoundary(s)&&!s.managementBasic.reports.some(r=>r.playerId===p.id&&r.day===C.calendarClock(s).day)?'':'disabled'}`):''}</div>${scoutingStatus(s,v,o)}<details class="r24104-profile r24104-deal" data-r24104-profile="deal:${esc(p.id)}"><summary>${tr('Contract și opțiuni','Contract & options')}</summary>${contractSelect(p.id)}${trxOptionalTerms(s,o,false,s.marketAdvanced?ax05Impact(o,v.budget):'')}${o.clubId&&v.marketTerms?notice(tr('Împrumutul durează până la finalul sezonului; durata contractului permanent nu se aplică.','A loan ends at season end; the permanent contract length does not apply.')):''}<label class="r23-field">${tr('Jucător care pleacă (doar pentru înlocuire)','Outgoing player (replacement only)')}<select data-r24-market-release ${v.open?'':'disabled'}><option value="">${tr('Alege fotbalistul','Choose player')}</option>${o.releases.map(r=>`<option value="${esc(r.id)}"${out?.id===r.id?' selected':''}>${esc(C.playerDisplayName(r.name))} · ${r.ability}</option>`).join('')}</select></label>${!o.releases.length?notice(tr('Nu ai un jucător eligibil pentru înlocuire pe acest post.','No eligible replacement slot in this position.')):!o.canBuy?notice(tr('Clubul nu are un înlocuitor liber disponibil.','The selling club has no available free replacement.')):''}<div class="r24-market-actions">${button(o.clubId?'market-buy':'market-free',s.marketEvolution?tr('Propune semnare și înlocuire','Propose signing and replacement'):o.clubId?tr('Cumpără și înlocuiește','Buy and replace'):tr('Semnează și înlocuiește','Sign and replace'),false,!disabled&&o.canBuy&&(s.marketAdvanced?Math.round(o.cost*o.negotiationFloor/100):o.cost)<=v.budget?'':'disabled')}${s.rosterBasic?button(o.clubId?'market-buy':'market-free',s.marketEvolution?tr('Propune semnare fără schimb','Propose signing without exchange'):o.clubId?tr('Cumpără și adaugă','Buy and add'):tr('Semnează și adaugă','Sign and add'),false,`data-r247d2-mode="expand" ${v.open&&v.canExpand&&o.canBuy&&(s.marketAdvanced?Math.round(o.cost*o.negotiationFloor/100):o.cost)<=v.budget?'':'disabled'}`):''}${o.clubId&&!o.permanentOnly?(out?.loanEligible?transferRisk(v,o.wage,s.squad.players[out.id].wage):'')+button('market-loan',tr('Împrumut reciproc','Reciprocal loan'),false,!disabled&&out.loanEligible&&o.loanFee<=v.budget?'':'disabled'):''}${o.canLoanIn?transferRisk(v,o.wage)+button('market-loan',tr('Împrumut fără schimb','Loan without exchange'),false,`data-r247d2-mode="expand" ${v.open&&o.loanFee<=v.budget?'':'disabled'}`):''}</div></details></article>`;}).join('')||marketEmptyState(marketView,v.watch.length,availableInView,!!unavailable)}${unavailable}</div></section>`;
}

function marketPanel(s){const v=readView(s,'market');if(v.basicMarket)return basicMarketPanel(s,v);const upgrade=C.marketBasicBoundary(s)?`<section class="r23-card"><h2>${tr('Market Basic','Market Basic')}</h2>${notice(tr('Activează transferurile între cluburi și jucătorii liberi. Exportă o copie înainte.','Enable club transfers and free agents. Export a backup first.'))}${button('enable-market',tr('Activează Market Basic','Enable Market Basic'))}</section>`:s.squad?notice(tr('Noua piață poate fi activată la începutul sezonului următor, înaintea recrutărilor.','The new market can be enabled at the start of next season, before signings.')):'';const ps=readView(s,'squad').players;const weakest=s.lineup.map(id=>ps.find(p=>p.id===id)).sort((a,b)=>M.quality(a)-M.quality(b))[0];const heading=`<section class="r23-card"><span class="r23-kicker">${tr('CONSTRUIEȘTE-ȚI ECHIPA','BUILD YOUR SQUAD')}</span><h2>${tr('Buget de recrutare','Recruitment budget')}</h2><div class="r23-budget">${euro(v.budget)}</div><p class="r23-note">${v.finance?tr('Din soldul clubului','From club cash')+': '+euro(v.finance.balance)+' · '+tr('Rezervă recomandată (neobligatorie)','Recommended reserve (optional)')+': '+euro(v.finance.reserve):tr('Disponibil din alocarea sezonului','Available from season allocation')+': '+euro(v.initial)}</p>${notice(v.finance?tr('Lot de 18 · sold comun · două ferestre','18 players · shared cash · two windows'):tr('Lot de 18 · o alocare pe sezon · două ferestre','18 players · one season allocation · two windows'))}<details class="r23-market-rules"><summary>${tr('Regulile recrutării','Recruitment rules')}</summary>${notice(v.finance?tr('Costul se scade din sold o singură dată. Alegi cine vine și cine pleacă pe același post. Banii rămași se reportează. Păstrăm rezerva pentru costurile operaționale.','The cost is deducted from cash once. Choose who joins and leaves in the same position. Unspent cash carries over. The operating reserve is protected.'):tr('Costul se scade o singură dată. Tu alegi cine vine și cine pleacă pe același post. Dacă eliberezi un titular, noul jucător îi ia locul. Fără salarii sau negocieri simulate. Bugetul nefolosit nu se reportează.','The cost is deducted once. You choose who joins and who leaves in the same position. If you release a starter, the new player takes that spot. No simulated wages or negotiations. Unspent budget does not carry over.'))}</details>${v.transfers.length?notice(tr(`Ultima recrutare: ${C.playerDisplayName(v.transfers.at(-1).in.name)}.`,`Last signing: ${C.playerDisplayName(v.transfers.at(-1).in.name)}.`)):``}${transferJournal(v.transfers)}</section>`;
 if(!v.open){const reason=s.phase==='ready'&&v.nextRound!==null?tr(`Următoarea fereastră începe la etapa ${v.nextRound+1}.`,`The next window starts in round ${v.nextRound+1}.`):s.phase==='ready'||s.phase==='complete'?tr('Recrutarea se redeschide la începutul sezonului următor.','Recruitment reopens at the start of next season.'):tr('Finalizează meciul sau raportul înainte de a recruta.','Finish the match or report before signing.');return upgrade+heading+`<section class="r23-card"><h2>${tr('Piață închisă','Market closed')}</h2>${notice(reason)}</section>`;}
 const remaining=v.window===0?Math.min(3,Math.floor(s.schedule.length/2))-s.round:Math.min(Math.floor(s.schedule.length/2)+3,s.schedule.length)-s.round;
 return upgrade+heading+`<section class="r23-card"><span class="r23-kicker">${v.window===0?tr('ÎNCEPUT DE SEZON','START OF SEASON'):tr('MIJLOC DE SEZON','MID-SEASON')} · ${tr('DESCHISĂ','OPEN')}</span><h2>${tr('Jucători disponibili','Available players')}</h2>${notice(tr(`${remaining} etape inclusiv cea curentă. Poți continua fără nicio recrutare.`,`${remaining} rounds including this one. You can continue without signing anyone.`))}${notice(tr(`Asistent: analizează postul ${role(weakest.role)}. ${C.playerDisplayName(weakest.name)} are cea mai mică valoare dintre titulari (${M.quality(weakest)}).`,`Assistant: consider ${role(weakest.role)}. ${C.playerDisplayName(weakest.name)} has the lowest ability in your XI (${M.quality(weakest)}).`))}<label class="r23-field r23-market-filter">${tr('Post','Position')}<select data-r23-market-filter>${['all','GK','DEF','MID','FWD'].map(k=>`<option value="${k}"${marketFilter===k?' selected':''}>${k==='all'?tr('Toate posturile','All positions'):role(k)}</option>`).join('')}</select></label><div class="r23-player-list">${v.offers.filter(o=>marketFilter==='all'||o.player.role===marketFilter).map(o=>{const p=o.player,available=(s.marketAdvanced?Math.round(o.cost*o.negotiationFloor/100):o.cost)<=v.budget,out=ps.find(x=>x.id===draftMarket[p.id]&&x.role===p.role);const attrs=p.role==='GK'?[[tr('Portar','Keeping'),p.save],[tr('Rezistență','Stamina'),p.stamina]]:p.role==='DEF'?[[tr('Apărare','Defence'),p.defend],[tr('Viteză','Pace'),p.pace]]:p.role==='MID'?[[tr('Pase','Passing'),p.pass],[tr('Apărare','Defence'),p.defend]]:[[tr('Finalizare','Finishing'),p.finish],[tr('Viteză','Pace'),p.pace]];return `<article class="r23-player r23-offer" data-r23-offer="${esc(p.id)}"><div class="r23-player-top"><div><b>${esc(C.playerDisplayName(p.name))}</b><small>${role(p.role)} · ${p.age} ${tr('ani','years')} · ${p.age<=21?tr('Tânăr','Young'):tr('Experimentat','Experienced')}</small></div><strong>${M.quality(p)}</strong></div><p><b>${euro(o.cost)}</b> ${available?'':tr('· Buget insuficient','· Over budget')}</p><div class="r23-attributes">${attrs.map(([k,a])=>`<span>${k} ${a}</span>`).join('')}</div><label class="r23-field">${tr('Jucătorul care va părăsi lotul','Player to release')}<select data-r23-release${available?'':' disabled'}><option value="">${tr('Alege jucătorul','Select player')}</option>${ps.filter(x=>x.role===p.role).map(x=>`<option value="${esc(x.id)}"${out?.id===x.id?' selected':''}>${esc(C.playerDisplayName(x.name))} · ${M.quality(x)} · ${x.age} ${tr('ani','yrs')}${s.lineup.includes(x.id)?' · '+tr('titular','starter'):''}</option>`).join('')}</select></label><p class="r23-note" data-r23-comparison aria-live="polite">${out?esc(comparison(p,out)):esc(tr('Compară cu un fotbalist din lot.','Compare with a squad player.'))}</p>${button('market-sign',tr('Semnează și eliberează','Sign and release'),false,available&&out?'':'disabled')}</article>`;}).join('')||notice(tr('Nu mai sunt oferte pentru selecția curentă.','No offers remain for this selection.'))}</div></section>`;}
function comparison(p,out){const diff=M.quality(p)-M.quality(out);return tr(`Valoare ${M.quality(out)} → ${M.quality(p)} (${diff>=0?'+':''}${diff}); ${out.minutes} min, ${out.goals} goluri pentru club în sezon. Eliberarea este definitivă.`,`Ability ${M.quality(out)} → ${M.quality(p)} (${diff>=0?'+':''}${diff}); ${out.minutes} min, ${out.goals} goals for the club this season. Release is permanent.`);}
// AX03: only recorded season snapshots for the same player identity; never interpolate.
function ax03HistoryRows(s,p){
 const now=C.seasonNumber(s),archived=(s.journey?.history||[]).filter(h=>Number.isInteger(h.season)&&h.season<now&&h.season>=now-5).sort((a,b)=>a.season-b.season);
 const result=[];
 for(const h of archived){const matches=Array.isArray(h.players)?h.players.filter(x=>x.id===p.id):[];if(matches.length===1&&Number.isFinite(matches[0].ability)&&!result.some(r=>r.season===h.season)){const v=matches[0];result.push({season:h.season,ability:v.ability,apps:v.apps,minutes:v.minutes,goals:v.goals,current:false});}}
 return [...result,{season:now,ability:M.quality(p),apps:p.apps,minutes:p.minutes,goals:p.goals,current:true}];
}
function careerGrowth(s,p){const rows=ax03HistoryRows(s,p),last=rows.at(-2),now=rows.at(-1),v=n=>Number.isFinite(n)?String(n):'—';
 return `<details class="mfw-ax03-history" data-ax03-history><summary>${tr('Evoluție OVR și sezoane','OVR development & seasons')}${last?' · '+signed(now.ability-last.ability)+' OVR':''}</summary><small>${last?tr('Față de finalul S','Since end of S')+last.season+': '+last.ability+' → '+now.ability:tr('Nu există încă un sezon anterior înregistrat pentru acest jucător.','No earlier recorded season for this player yet.')}</small><div class="mfw-ax03-history-scroll"><table><thead><tr><th>${tr('Sezon','Season')}</th><th>OVR</th><th>${tr('M','Apps')}</th><th>${tr('Min','Min')}</th><th>${tr('G','G')}</th></tr></thead><tbody>${rows.map(r=>`<tr data-ax03-season="${r.season}" data-current="${r.current}" data-ovr="${r.ability}"><th scope="row">S${r.season}${r.current?' · '+tr('Acum','Now'):''}</th><td><span class="mfw-ax03-ovr"><b>${r.ability}</b><i aria-hidden="true"><i style="width:${M.clamp(r.ability,0,100)}%"></i></i></span></td><td>${v(r.apps)}</td><td>${v(r.minutes)}</td><td>${v(r.goals)}</td></tr>`).join('')}</tbody></table></div><p class="r23-note">${tr('Campionat: date salvate la finalul sezoanelor, plus sezonul curent. Maximum cinci sezoane precedente; înregistrările lipsă sau ambigue nu sunt estimate.','League: saved season-end records plus the current season. Up to five previous seasons; missing or ambiguous records are not estimated.')}</p></details>`;
}
// UAT09: a read-only report of actual season rollover events; never estimate missing data.
function development(s){
 const events=s.journey?.development;if(!events?.length||s.round!==0)return '';
 const growth=events.filter(p=>p.type==='growth'),expired=events.filter(p=>p.type==='released'),changes=events.filter(p=>p.type==='retired'||p.type==='signed');
 const improved=growth.filter(p=>p.after>p.before).length,declined=growth.filter(p=>p.after<p.before).length,unchanged=growth.length-improved-declined;
 const metrics=[['improved',tr('Au progresat','Improved'),improved],['declined',tr('Au regresat','Declined'),declined],['expired',tr('Contracte expirate','Expired contracts'),expired.length],['replaced',tr('Înlocuiri / recrutări','Replacements / signings'),expired.length+changes.length-events.filter(p=>p.vacant).length]];
 const kpis=metrics.map(([k,label,value])=>`<div data-uat09-metric="${k}" data-value="${value}"><b>${value}</b><small>${esc(label)}</small></div>`).join('');
 const group=(key,label,count,rows,open=false)=>`<details class="mfw-uat09-group" data-uat09-group="${key}" data-count="${count}" data-mfw-density-skip${open?' open':''}><summary><b>${esc(label)}</b><span>${count}</span></summary><div class="mfw-uat09-rows">${rows||`<p class="r23-note">${tr('Nicio schimbare înregistrată.','No recorded changes.')}</p>`}</div></details>`;
 const growthRows=growth.slice().sort((x,y)=>Math.abs(y.after-y.before)-Math.abs(x.after-x.before)||y.after-y.before-(x.after-x.before)||C.playerDisplayName(x.name).localeCompare(C.playerDisplayName(y.name))).map(p=>{const delta=p.after-p.before,dir=delta>0?'up':delta<0?'down':'same';return `<div class="mfw-uat09-row" data-uat09-event="growth" data-player-id="${esc(p.id)}" data-delta="${delta}"><b>${esc(C.playerDisplayName(p.name))}</b><span class="mfw-uat09-ovr">${p.before} → ${p.after}</span><strong data-direction="${dir}">${delta>0?'↑ ':delta<0?'↓ ':'— '}${delta===0?'0':signed(delta)} OVR</strong></div>`;}).join('');
 const changeRow=p=>{const retired=p.type==='retired',signedPlayer=p.type==='signed',out=signedPlayer?C.playerDisplayName(p.released):C.playerDisplayName(p.name),incoming=p.vacant?tr('Loc eliberat','Slot opened'):signedPlayer?C.playerDisplayName(p.name):C.playerDisplayName(p.replacement),reason=signedPlayer?tr('Recrutat','Signed'):retired?tr('Retragere','Retirement'):tr('Contract expirat','Contract expired');return `<div class="mfw-uat09-row mfw-uat09-change" data-uat09-event="${esc(p.type)}" data-player-id="${esc(p.id)}"><div><b>${esc(out)}</b><small>${reason}</small></div><span aria-hidden="true">→</span><div><b>${esc(incoming)}</b><small>${p.vacant?tr('Transferuri sau U20','Transfers or U20'):tr('Înlocuitor','Replacement')}${Number.isFinite(p.after)?' · '+p.after+' OVR':''}${signedPlayer&&Number.isFinite(p.cost)?' · '+euro(p.cost):''}</small></div></div>`;};
 return `<section class="r23-card" data-uat09-rollover data-mfw-density-skip><h2>${tr('Lotul pentru noul sezon','Squad for the new season')}</h2><p class="mfw-uat09-season">${tr('Sezon','Season')} ${C.seasonNumber(s)} · ${events.length} ${tr('evenimente înregistrate','recorded events')}</p><div class="mfw-uat09-kpis">${kpis}</div>${group('development',tr('Evoluție OVR','OVR development')+' · '+unchanged+' '+tr('nemodificați','unchanged'),growth.length,growthRows,growth.length>0)}${group('expired',tr('Contracte expirate și înlocuitori','Expired contracts & replacements'),expired.length,expired.map(changeRow).join(''))}${group('changes',tr('Retrageri și recrutări','Retirements & signings'),changes.length,changes.map(changeRow).join(''))}<p class="mfw-uat09-season">${tr('Raport al schimbării de sezon, nu al progresului ulterior prin antrenament. Înlocuirile includ expirările, retragerile și recrutările înregistrate.','Season rollover report, not subsequent training progress. Replacements include recorded expiries, retirements and signings.')}</p></section>`;
}
function history(s){const h=s.journey?.history||[];if(!h.length)return `<section class="r23-card" id="r24106-history"><h2>${tr('Istoricul campionatelor','League history')}</h2>${notice(tr('Rezultatele apar aici după închiderea primului sezon.','Results appear here after your first season closes.'))}</section>`;return `<section class="r23-card r2413-league-history" id="r24106-history"><h2>${tr('Istoricul campionatelor','League history')} · ${h.length}</h2>${h.slice().reverse().map(r=>`<details class="r24106-season" data-r24106-season="${r.season}"><summary><span><b>${tr('Sezon','Season')} ${r.season}</b><small>${tr('Divizia','Division')} ${r.tier} · ${r.points} ${tr('pct.','pts')}</small></span><span><b>${r.rank}/${r.clubs}</b><small>${[r.rank===1?tr('Campion','Champion'):'',r.to<r.tier?tr('Promovare','Promotion'):r.to>r.tier?tr('Retrogradare','Relegation'):''].filter(Boolean).join(' · ')||tr('Clasare finală','Final position')}</small></span></summary><p>${r.wins} ${tr('victorii','wins')} · ${r.draws} ${tr('egaluri','draws')} · ${r.losses} ${tr('înfrângeri','losses')} · ${r.gf}:${r.ga}</p>${r.to!==r.tier?notice(tr('Divizia următoare','Next division')+': '+r.to):''}${transferJournal(r.transfers)}</details>`).join('')}</section>`;}
const cupName=(kind='world',r='EU')=>({national:tr('Cupa Națională','National Cup'),'national-super':tr('Supercupa Națională','National Super Cup'),elite:tr('Liga de Elită','Elite League'),federation:tr('Cupa Federațiilor','Federations Cup'),horizon:tr('Cupa Orizont','Horizon Cup'),super:tr('Supercupa Europei','European Super Cup'),world:tr('Cupa Mondială a Campionilor','World Champions Cup'),intercontinental:tr('Cupa Intercontinentală','Intercontinental Cup'),'club-world':tr('Campionatul Mondial al Cluburilor','Club World Championship'),regional:({SA:tr('Cupa Campionilor Sud-Americani','South American Champions Cup'),NA:tr('Cupa Campionilor Nord-Americani','North American Champions Cup'),AF:tr('Liga Campionilor Africani','African Champions League'),AS:tr('Liga Campionilor Asiatici','Asian Champions League'),OC:tr('Cupa Campionilor Oceanici','Oceanian Champions Cup')})[r]||tr('Cupa Campionilor','Champions Cup')})[kind];
const stageName=(i,size=8,kind)=>{if(kind==='club-world'){if(i<3)return tr('Grupe · Etapa ','Groups · Matchday ')+(i+1);return stageName(i-3,16);}const rounds=Math.ceil(Math.log2(size)),left=2**(rounds-i);if(i===0&&size!==2**rounds)return tr('Tur preliminar','Preliminary round');return ({64:tr('Turul de 64','Round of 64'),32:tr('Șaisprezecimi','Round of 32'),16:tr('Optimi de finală','Round of 16'),8:tr('Sferturi de finală','Quarter-finals'),4:tr('Semifinale','Semi-finals'),2:tr('Finală','Final')})[left]||(left>=2?tr('Turul de ','Round of ')+left:tr('Turneu încheiat','Tournament complete'));};
const cupActive=s=>s?.world?.current;
function cupTeamName(teams,id){return teams.find(t=>t.id===id)?.name||id;}
// FLOW-01: one explicit next action, using the existing career state machine.
function careerProgress(s){
 const c=cupActive(s),phase=c?c.status:s.phase,year=C.seasonNumber(s),planned=C.progression(s);
 if(phase==='live'||phase==='half')return {type:'tab',label:tr('Reia meciul','Resume match'),short:tr('Reia meciul','Resume match')};
 if(phase==='report'){
  if(c){const next=root.MFWCalendar.cupFixtures(c.teams,c.rounds,c.kind).some(f=>[f.home,f.away].includes(C.USER));
   if(c.kind==='national'&&root.MFWCalendar.nationalBlockActive(s)&&(!next||root.MFWCalendar.nationalInterleaveActive(s))||s.phase==='ready'&&['elite','federation','horizon','regional'].includes(c.kind))return {type:'cup-next',label:tr('Revino la campionat','Return to league'),short:tr('Campionat','League')};
   return {type:'cup-next',label:c.kind==='national-super'?tr('Continuă în campionat','Continue to league'):next?tr('Următorul meci din cupă','Next cup match'):tr('Încheie cupa și vezi bilanțul','Finish cup and review'),short:c.kind==='national-super'?tr('Campionat','League'):next?tr('Următorul tur','Next round'):tr('Încheie cupa','Finish cup')};}
  if(C.nationalBlockDue(s))return {type:'next',label:tr('Continuă cu Cupa Națională','Continue to National Cup'),short:tr('Cupa Națională','National Cup')};
  const last=s.round===s.schedule.length;
  return {type:'next',label:last?tr('Bilanțul campionatului','League review'):tr('Mergi la următoarea etapă','Go to next round'),short:last?tr('Bilanț sezon','Season review'):tr('Etapa următoare','Next round')};
 }
 if(phase==='ready'){
  if(!c&&!C.fixture(s))return {type:'bye',label:tr('Sari peste etapa de repaus','Skip rest round'),short:tr('Sari repaus','Skip rest')};
  return {type:'tab',label:tr('Pregătește următorul meci','Prepare next match'),short:tr('Următorul meci','Next match')};
 }
 const v=C.worldNavigation(s),kind=planned.action.type==='cup-open'?planned.action.kind:null;
 if(planned.action.type==='world-next')return {type:'world-next',kind:planned.kind,day:planned.day,label:tr('Simulează etapa următoare · ','Simulate next round · ')+cupName(planned.kind,v.region),short:tr('Continuă','Continue')};
 if(kind){const name=cupName(kind,v.region);return {type:'cup-open',kind,label:tr('Continuă cu ','Continue to ')+name,short:kind==='national'?tr('Cupa Națională','National Cup'):tr('Următoarea cupă','Next cup')};}
 return {type:'season',label:tr('Începe sezonul ','Start season ')+(year+1),short:tr('Începe S','Start S')+(year+1)};
}
function careerCupRequired(s){
 const v=C.worldNavigation(s),year=C.seasonNumber(s);
 return C.progression(s).action.type==='world-next'||v.next.includes('national')||v.qualified&&Number.isSafeInteger(s.continentalGovernanceFromSeason)&&year>=s.continentalGovernanceFromSeason;
}
function careerEndActions(s){
 const p=careerProgress(s),v=C.worldNavigation(s),plan=C.progression(s);
 // Retain explicit legacy optional choices, but never offer an illegal rollover.
 const main=p.type==='cup-open'?button('cup-open',p.label,true,'data-mfw-progress-primary data-r23-kind="'+esc(p.kind)+'"'):p.type==='world-next'?button('career-continue',p.label,true,'data-mfw-progress-primary'):button('season',p.label,true,'data-mfw-progress-primary');
 const others=v.next.slice(1).map(kind=>button('cup-open',tr('Joacă','Play')+' · '+cupName(kind,v.region),false,'data-r23-kind="'+esc(kind)+'"')).join('');
 const optional=p.type==='cup-open'&&!careerCupRequired(s)?button('season',tr('Începe sezonul fără cupa opțională','Start season without optional cup')):'';
 const multi=p.type==='world-next'&&flowChoiceAvailable(s)?button('career-flow',tr('Simulează mai multe','Simulate multiple'),false,'data-mfw-flow-open aria-haspopup="dialog"'):'';
 const ready=p.type==='season',name=ready?tr('Sezon nou','New season'):cupName(plan.kind,v.region);
 const context=ready?tr('Toate competițiile obligatorii sunt încheiate.','All required competitions are complete.'):tr('Următorul eveniment','Next event')+' · '+name+(plan.round?' · '+tr('Runda','Round')+' '+plan.round:'');
 return '<div class="mfw-flow-end" data-mfw-flow-next-kind="'+esc(plan.kind)+'" data-mfw-flow-next-day="'+esc(plan.day)+'"><div class="mfw-flow-end-caption"><b>'+esc(context)+'</b><small>'+esc(sportingDate(plan.day))+'</small></div><div class="r23-play r24102-actions" data-mfw-career-progression>'+main+multi+others+optional+'</div></div>';
}
async function advanceCareer(){
 if(!current?.state||storageBusy||flowBusy)return false;
 const s=current.state,p=careerProgress(s);
 if(p.type==='tab'){compactOpen=null;tab='match';render();panel.querySelector('.r2482-screen')?.focus({preventScroll:true});root.scrollTo(0,0);return true;}
 if(p.type==='bye'){
  // Two confirmed, ordinary save transactions. If the second fails, the
  // completed rest report stays durable and the user may continue from it.
  if(!await commit({type:'bye'}))return false;
  const after=current?.state;
  if(after?.phase!=='report'||cupActive(after)||after.match)return false;
  return await commit({type:'next'});
 }
 return await commit(C.progression(s).action);
}

// FLOW-02: one compact chooser; no changes to the approved 2D pitch or
// touchline controls. The existing Next Match tile still opens preparation.
let flowBusy=false,flowReceipt=null,flowIdle=Promise.resolve();
function flowStepLabel(s){
 const timing=C.marketTime(s);
 if(timing)return timing.pending?tr('Negocieri','Talks'):tr('Alege ziua','Choose day');
 return C.simulationStep(s).action?.type==='world-next'?tr('Etapă','Round'):tr('Zi de meci','Match day');
}
function marketTimeDialog(v){
 const close=button('career-flow-close','×',false,'aria-label="'+esc(tr('Închide','Close'))+'"');
 const choice=(days,label)=>'<div class="mfw-flow-choice">'+button('market-time',label,days===1,'data-market-days="'+days+'"')+'<small>'+esc(sportingDate(Math.min(v.stop,days==='match'?v.match:v.day+days)))+'</small></div>';
 const choices=v.pending?button('market-talks',tr('Vezi negocierile','Review talks')+' ('+v.pending+')',true):
  choice(1,tr('+1 zi','+1 day'))+choice(7,tr('+7 zile','+7 days'))+choice('match',v.stop<v.match?tr('Până la raport','To scout report'):tr('Până la meci','To match day'));
 const note=v.pending?tr('Confirmă, continuă sau anulează negocierile înainte de avansare.','Confirm, continue or cancel talks before advancing.'):
  v.stop<v.match?tr('Oprire la raportul de scouting','Stop for scouting report')+' · '+sportingDate(v.stop):
  tr('Ofertele se actualizează când avansezi. Meciul nu pornește automat.','Offers refresh when you advance. The match will not start automatically.');
 return '<dialog class="mfw-flow-dialog" data-mfw-flow-dialog data-mfw-density-skip aria-labelledby="mfw-flow-title"><header><div><h2 id="mfw-flow-title">'+tr('Continuă cariera','Continue career')+'</h2><p>'+tr('Fereastra de transferuri','Transfer window')+' · '+esc(sportingDate(v.day))+'</p><b>'+tr('Etapa următoare','Next round')+' · '+esc(sportingDate(v.match))+'</b></div>'+close+'</header><div class="mfw-flow-options" data-mfw-flow-choices="'+(v.pending?1:3)+'">'+choices+'</div><p class="mfw-flow-note">'+esc(note)+'</p></dialog>';
}
async function advanceMarketTime(b){
 const v=C.marketTime(current.state);
 if(!v)return;
 b.closest('dialog')?.close();
 if(v.pending){compactOpen=null;tab='market';marketView='negotiations';render();return;}
 const days=b.dataset.marketDays;
 if(!await commit({type:'next',marketDays:days==='match'?days:Number(days)}))return;
 const s=current.state,day=C.calendarClock(s).day;
 if(s.marketDay!==undefined||day===v.stop&&day<v.match){
  tab='market';
  marketView=day===v.stop&&day<v.match?'scouting':'all';
  render();
 }
}
function flowChoiceAvailable(s){
 if(C.marketTime(s))return true;
 const step=C.simulationStep(s);
 return !!step.action&&['kickoff','cup-kickoff','world-next'].includes(step.action.type);
}
function flowRoundChoices(){
 const label=tr('Număr de etape','Number of rounds');
 return `<div class="mfw-flow-count mfw-rounds" role="radiogroup" aria-label="${label}">${[3,5,10].map(n=>`<label><input type="radio" name="mfw-round-count" data-mfw-flow-count-select value="${n}" ${n===5?'checked':''}><span>${n}</span></label>`).join('')}</div>`;
}
function careerFlowMarkup(s){
 const timing=C.marketTime(s);if(timing)return marketTimeDialog(timing);
 if(!flowChoiceAvailable(s))return '';
 const ctx=homeMatchContext(s),p=C.progression(s),op=ctx.opponent,ai=p.action.type==='world-next';
 const name=p.kind==='league'?tr('Campionat','League'):cupName(p.kind,C.worldNavigation(s).region);
 const date=sportingDate(p.day);
 const step=op?C.user(s).name+' – '+op.name:name;
 const choice=(action,label,desc,primary=false,attrs='')=>'<div class="mfw-flow-choice">'+button(action,label,primary,attrs)+'<small>'+esc(desc)+'</small></div>';
 return '<dialog class="mfw-flow-dialog" data-mfw-flow-dialog data-mfw-density-skip aria-labelledby="mfw-flow-title"><header><div><h2 id="mfw-flow-title">'+tr('Continuă cariera','Continue career')+'</h2><p>'+esc((ai?tr('Etapă','Round'):tr('Zi de meci','Match day'))+' · '+name+' · '+date)+'</p><b>'+esc(step)+'</b></div>'+button('career-flow-close','×',false,'aria-label="'+esc(tr('Închide','Close'))+'"')+'</header><div class="mfw-flow-options" data-mfw-flow-choices="'+(ai?2:3)+'">'+
 (ai?'':choice('career-flow-play',tr('Joacă meciul','Play match'),tr('Pregătește echipa și joacă 2D.','Prepare the team and play 2D.'),true))+
 choice('career-flow-sim',tr('Simulează 1 etapă','Simulate 1 round'),ai?tr('Următoarea rundă din calendar.','Next round in the calendar.'):tr('Rezultat rapid, asistent automat.','Quick result, automatic assistant.'),ai,'data-mfw-flow-count="1"')+
 '<div class="mfw-flow-choice">'+flowRoundChoices()+button('career-flow-sim',tr('Simulează mai multe','Simulate multiple'),false,'data-mfw-flow-count="many"')+'</div></div><p class="mfw-flow-note">'+tr('Se salvează după fiecare acțiune. Nu începe automat un sezon nou.','Every action is saved. A new season never starts automatically.')+'</p><p class="mfw-flow-status" data-mfw-flow-status role="status" aria-live="polite"></p></dialog>';
}
function openCareerFlow(){
 if(!current?.state||flowBusy||storageBusy||!flowChoiceAvailable(current.state))return false;
 const d=panel.querySelector('[data-mfw-flow-dialog]');
 if(!d)return false;
 if(typeof d.showModal!=='function')return false;
 if(!d.open)d.showModal();
 d.querySelector('[data-market-days],[data-r23-act="market-talks"],[data-r23-act="career-flow-play"],[data-mfw-flow-count="1"]')?.focus({preventScroll:true});
 return true;
}
// FREE-03.2C7: derive the receipt from the committed state, never from a pending action.
function savedRoundText(s,action){
 if(action.type==='bye')return tr('Etapă liberă','Rest round');
 if(action.type==='world-next')return tr('Calendar internațional','International calendar');
 const cup=action.type==='cup-kickoff'?cupActive(s):null;
 const m=cup?cup.match:s.match;
 if(!m)return tr('Etapă salvată','Round saved');
 const score=M.score(m);
 const result=cup?.rounds?.at(-1)?.find(r=>r.home===m.home.id&&r.away===m.away.id);
 const pens=result?.pen;
 return m.home.name+'  '+score.join('–')+'  '+m.away.name+(pens?' · '+tr('pen. ','pens ')+pens.h+'–'+pens.a:'');
}
function flowProgress(dialog,target,requestStop){
 if(!dialog)return null;
 dialog.dataset.simulating='';
 const view=document.createElement('section');
 view.className='mfw-sim-view';
 view.innerHTML=`<div><b id="mfw-sim-label" role="status"></b><button type="button" class="r23-btn" data-sim-stop>${tr('Oprește','Stop')}</button></div><progress max="${target}" value="0" aria-labelledby="mfw-sim-label"></progress><ol aria-live="polite"></ol>`;
 dialog.append(view);
 const bar=view.querySelector('progress'),label=view.querySelector('b'),list=view.querySelector('ol'),button=view.querySelector('button');
 label.textContent=tr('Simulare','Simulating')+' · 0/'+target;
 button.addEventListener('click',requestStop);
 button.focus({preventScroll:true});
 return {
  stopping(){button.disabled=true;button.textContent=tr('Se oprește…','Stopping…');},
  saved(count,text){
   bar.value=count;label.textContent=tr('Etape salvate','Rounds saved')+' · '+count+'/'+target;
   const row=document.createElement('li');row.textContent=text;list.prepend(row);list.scrollTop=0;
  }
 };
}
function flowHistory(s){
 const r=flowReceipt;
 if(!r||r.state!==s||r.session!==session||r.target===1||!r.results?.length)return '';
 return `<details class="mfw-sim-history"><summary>${tr('Rezultate simulare','Simulation results')} · ${esc(flowReceiptText(s))}</summary><ol>${r.results.map(text=>`<li>${esc(text)}</li>`).join('')}</ol></details>`;
}
function flowReceiptText(s){
 const r=flowReceipt;
 if(!r||r.state!==s||r.session!==session)return '';
 return r.count+'/'+r.target+' '+tr('etape salvate','rounds saved')+(r.stop==='user'?' · '+tr('Oprit','Stopped'):r.stop==='season'?' · '+tr('Final S','Season end'):'');
}
async function runCareerFlow(target,dialog){
 if(flowBusy||storageBusy||!current?.state||!flowChoiceAvailable(current.state)||![1,3,5,10].includes(target))return;
 const batch={},year=C.seasonNumber(current.state),activeSession=session,was=panel.inert,results=[];
 let count=0,steps=0,stop=null,failed=null,requested=false,progress;
 const requestStop=()=>{requested=true;progress?.stopping();};
 const cancel=e=>{if(flowBusy){e.preventDefault();requestStop();}};
 let releaseFlow;flowIdle=new Promise(resolve=>{releaseFlow=resolve;});
 flowBusy=true;panel.inert=true;stopSpatialPlayback();
 try{
  dialog?.addEventListener('cancel',cancel);
  for(const el of dialog?.querySelectorAll('button,select,input')||[])el.disabled=true;
  progress=flowProgress(dialog,target,requestStop);
  let yieldNow=true,lastYield=0;
  while(count<target&&steps<64){
   if(requested){stop='user';break;}
   if(activeSession!==session||C.seasonNumber(current.state)!==year)throw Error('conflict');
   const p=C.simulationStep(current.state);
   if(p.stop){stop=p.stop;break;}
   assertWritable();const expectedRaw=current.raw;
   // Yield on visible changes or a long transition, not every internal calendar action.
   if(yieldNow||Date.now()-lastYield>=40){
    await new Promise(resolve=>root.setTimeout(resolve,0));
    lastYield=Date.now();
    if(requested){stop='user';break;}
   }
   assertWritable();if(activeSession!==session||current.raw!==expectedRaw)throw Error('conflict');
   current=await durable(()=>store.apply(expectedRaw,p.action,batch));
   count+=p.count;steps++;yieldNow=!!p.count;
   if(p.count){
    const text=savedRoundText(current.state,p.action);
    results.push(text);progress?.saved(count,text);
   }
  }
  if(steps>=64&&count<target&&!stop)throw Error('command');
  if(!stop)stop=C.simulationStep(current.state).stop||null;
  error='';
 }catch(e){failed=e;if(e.message==='conflict'||e.message==='storageDamaged')stale=true;error=()=>tr('Progres salvat: ','Saved progress: ')+count+'/'+target+'. '+errorLabel(e);}
 finally{
  dialog?.removeEventListener('cancel',cancel);
  if(dialog?.open)dialog.close();
  flowBusy=false;releaseFlow();
  if(!was&&(!root.mfCanPlay2915||root.mfCanPlay2915()))panel.inert=false;
  if(activeSession===session){
   flowReceipt={session,state:current?.state,count,target,stop,results};compactOpen=null;draftPlan=null;draftSubs={};draftXI=null;draftDuties={};draftMarket={};draftYears={};tab='match';
   render();panel.querySelector('.r2482-screen')?.focus({preventScroll:true});root.scrollTo(0,0);
  }
 }
 return !failed;
}

function cupActions(s){const v=C.worldNavigation(s);return v.next.map((kind,i)=>button('cup-open',tr('Joacă','Play')+' · '+cupName(kind,v.region),i===0,`data-r23-kind="${kind}"`)).join('');}
function qualificationText(s){return C.qualificationSlots(s.country,true,s).map(x=>`${tr('Loc','Position')} ${x.from===x.to?x.from:x.from+'–'+x.to}: ${cupName(x.kind,C.worldNavigation(s).region)}`).join(' · ');}
function opponentMemory(s,opp){const h=C.clubHistory(s,opp.id),known=h.last;return `<section class="r23-card r23-opponent-memory"><h3>${tr('Cunoaște adversarul','Know your opponent')}</h3>${opp.country===s.country?notice(s.competitionBasic?tr('Club din piramida națională. Identitate și lot coerente cu universul carierei.','Club from the national pyramid. Identity and squad consistent with the career world.'):tr('Rival din campionatul tău. Același club, aceiași fotbaliști.','A domestic rival. The same club and the same players.')):''}${known?notice(tr(`${s.competitionBasic?'Ultima întâlnire în cupe':'Ultima întâlnire internațională'}: S${known.season}, ${cupName(known.kind,C.worldNavigation(s).region)}, ${known.gf}–${known.ga}${known.pen?' (penalty-uri)':''} · ${known.outcome==='D'?'egal':known.outcome==='W'?'victorie':'înfrângere'}.`,`${s.competitionBasic?'Last cup meeting':'Last international meeting'}: S${known.season}, ${cupName(known.kind,C.worldNavigation(s).region)}, ${known.gf}–${known.ga}${known.pen?' (penalties)':''} · ${known.outcome==='D'?'draw':known.outcome==='W'?'win':'loss'}.`)):notice(s.competitionBasic?tr('Prima întâlnire în cupe din cariera ta cu acest club.','Your first cup meeting with this club in this career.'):tr('Prima întâlnire internațională din cariera ta cu acest club.','Your first international meeting with this club in this career.'))}${h.retained!==null?notice(tr(`${h.retained}/18 fotbaliști păstrați față de participarea din sezonul ${h.previousSeason}.`,`${h.retained}/18 players retained since their appearance in season ${h.previousSeason}.`)):''}<p>${tr('În cupele urmărite în cariera ta','In cups tracked in your career')}: ${h.appearances} ${tr('participări','appearances')} · ${h.titles} ${tr('trofee','trophies')}</p><details><summary>${tr('Lotul adversarului','Opponent squad')} (18)</summary>${opp.players.slice().sort((a,b)=>M.quality(b)-M.quality(a)||a.id.localeCompare(b.id)).map(p=>`<div class="r23-event"><b>${esc(C.playerDisplayName(p.name))}</b> · ${role(p.role)} · ${p.age} ${tr('ani','years')} · ${M.quality(p)}</div>`).join('')}</details>${h.meetings.length?`<details><summary>${s.competitionBasic?tr('Întâlniri în cupe','Cup meetings'):tr('Întâlniri internaționale','International meetings')} (${h.meetings.length})</summary>${h.meetings.slice().reverse().map(m=>`<p>S${m.season} · ${cupName(m.kind,C.worldNavigation(s).region)} · ${m.gf}–${m.ga}${m.pen?' · '+tr('penalty-uri','penalties'):''} · ${m.outcome==='D'?tr('egal','draw'):m.outcome==='W'?tr('victorie','win'):tr('înfrângere','loss')}</p>`).join('')}</details>`:''}</section>`;}
function qualificationRounds(q){
 return q.rounds.map((round,i)=>`<div class="mfw-qual-round"><h3>${stageName(i,q.entrants.length,q.kind)}</h3>${round.map(f=>competitionFixture(f,q.entrants,'played')).join('')}</div>`).join('');
}
function cupBoard(s){const c=cupActive(s),v=C.worldNavigation(s);if(!c){return (s.competitionBasic?`<section class="r23-card" data-r245-national><h2>${cupName('national')}</h2>${notice(tr('Opt cluburi din piramida națională. Sferturi, semifinale și finală după campionat. Clubul tău participă în fiecare sezon.','Eight clubs from the national pyramid. Quarter-finals, semi-finals and final after the league. Your club takes part each season.'))}${v.next.includes('national')?cupActions(s):''}</section>`:'')+`<section class="r23-card"><h2>${tr('Calificare internațională','International qualification')}</h2>${notice(C.globalActive(s)?tr('Câștigă competiția continentală principală pentru Intercontinentală. Mondialul Cluburilor folosește un ciclu de patru ediții.','Win the main continental cup for the Intercontinental. Club World qualification uses a four-edition cycle.'):tr('Calificări din prima divizie a asociației tale. Câștigă competiția continentală principală pentru a ajunge la Cupa Mondială.','Qualification from your association’s top division. Win the main continental cup to reach the world cup.'))}${notice(qualificationText(s))}${notice(tr('Asociațiile cu cel puțin 12 cluburi în prima ligă din catalog au câte două locuri pe competiție. Celelalte au câte unul.','Associations with at least 12 catalog top-tier clubs have two berths per competition. Others have one.'))}${v.next.filter(k=>k!=='national').length?notice(tr('Calificare obținută: ','Qualified: ')+v.next.filter(k=>k!=='national').map(k=>cupName(k,v.region)).join(' · ')):''}</section>`;}
 // UAT05: reuse the Competition Center bracket with actual rounds and draws.
 const kind=c.kind||'world',draw=['ready','live'].includes(c.status)?root.MFWCalendar.cupFixtures(c.teams,c.rounds,c.kind):[];
 const boardView={kind,clubs:c.teams,rounds:c.rounds,draw,status:c.status};
 const groups=kind==='club-world'?c.rounds.slice(0,3):[];
 const groupMatches=groups.map((rs,i)=>`<h3>${stageName(i,c.teams.length,kind)}</h3>${rs.map(f=>competitionFixture(f,c.teams,'played')).join('')}`).join('');
 const rows=kind==='club-world'&&c.rounds.length<3?groupMatches+(draw.length?`<h3>${stageName(c.rounds.length,c.teams.length,kind)}</h3>${draw.map(f=>competitionFixture(f,c.teams,c.status==='live'&&[f.home,f.away].includes(C.USER)?'live':'scheduled')).join('')}`:''):cc3Bracket(boardView,{embedded:true})+(groupMatches?cx3Info(tr('Meciuri din grupe','Group matches'),groupMatches):'');
 const sources=c.qualifiers||[];return `<section class="r23-card mfw-uat05-cup-board"><span class="r23-kicker mfw-uat05-cup-kicker">${c.kind==='national'?tr('COMPETIȚIE NAȚIONALĂ','NATIONAL COMPETITION'):tr('COMPETIȚIE INTERNAȚIONALĂ','INTERNATIONAL COMPETITION')}</span><h2 class="mfw-uat05-cup-title">${cupName(c.kind,v.region)}</h2><div class="mfw-uat05-cup-results">${rows}</div>${cx3Info(tr('Regulament','Rules'),notice(c.kind==='club-world'?tr('Opt grupe de patru. Egalurile sunt permise în grupe; penalty-uri doar în fazele eliminatorii.','Eight groups of four. Draws allowed in groups; penalties in knockout rounds only.'):tr('Turneu fictiv după campionat. Meci unic; la egalitate după 90′ se execută penalty-uri, fără prelungiri. Statisticile sunt separate de campionat.','Fictional post-season tournament. Single leg; ties after 90′ go to penalties, without extra time. Statistics are separate from the league.')))}<details><summary>${tr('Participanți','Participants')} (${c.teams.length})</summary>${c.teams.map(t=>`<p>${esc(t.name)} · ${esc(countryLabel(cat.countries.find(x=>x.code===t.country)))}${t.rank?` · ${tr('Loc','Position')} ${t.rank}`:''}</p>`).join('')}</details>${sources.length?`<details><summary>${tr('Calificări','Qualifiers')}</summary>${sources.map(q=>`<p>${cupName(q.kind,q.region)} · ${tr('Câștigător','Winner')}: ${esc(cupTeamName(q.entrants,q.winner))}</p>${qualificationRounds(q)}`).join('')}</details>`:''}</section>`;}
function cupHistory(s){const h=s.world?.history||[],rgn=C.worldNavigation(s).region;if(!h.length)return '';return `<section class="r23-card r2413-cup-history" id="r24121-cup-history"><h2>${s.competitionBasic?tr('Rezultatele cupelor','Cup results'):tr('Rezultate internaționale','International results')}</h2>${h.slice().reverse().map(r=>`<p><b>${tr('Sezon','Season')} ${r.season} · ${cupName(r.kind,rgn)}</b> · ${r.winner===C.USER?tr('Trofeu câștigat!','Trophy won!'):r.kind==='club-world'?tr('Participare','Participation'):stageName(r.played-1,r.entrants.length)} · ${tr('Câștigător','Winner')}: ${esc(cupTeamName(r.entrants,r.winner))}</p><details data-r24121-cup-season="${r.season}" data-r24121-cup-kind="${esc(r.kind||'world')}"><summary>${tr('Meciuri și marcatori','Matches and scorers')}</summary>${r.rounds.flat().filter(f=>[f.home,f.away].includes(C.USER)).map(f=>`<p>${esc(cupTeamName(r.entrants,f.home))} ${f.h}–${f.a} ${esc(cupTeamName(r.entrants,f.away))}${f.pen?' · '+tr('penalty-uri','penalties')+' '+f.pen.h+'–'+f.pen.a:''}</p>`).join('')}${r.players.filter(p=>p.goals>0).map(p=>`<p>${esc(C.playerDisplayName(p.name))} · ${p.goals} ${tr('goluri','goals')}</p>`).join('')}</details>`).join('')}</section>`;}
function cupPanel(s){const c=cupActive(s),view={...s,teams:c.teams,lineup:c.lineup,match:c.match,tactics:c.plan};const board=cupBoard(s),name=cupName(c.kind,C.worldNavigation(s).region);if(c.status==='ready'){const f=C.cupFixture(s),opp=c.teams.find(t=>t.id===(f.home===C.USER?f.away:f.home));return matchPreview(s,f,c.teams,`<div class="r23-play r24102-actions">${s.matchEvolution===1?spatialKickoff(true):button('cup-kickoff',tr('Intră în meci','Take the touchline'),true)}${button('prepare-shape',tr('Pregătește primul 11','Prepare starting XI'))}</div>`)+scout(s,true)+opponentMemory(s,opp)+tactics(c.plan)+formation(view)+board;}
 if(c.status==='live'){const q=readView(s,'match'),t=q.clock.minute,plan=draftPlan||q.plan;return report(view,matchControls(view,t,true))+matchFeedback(view)+matchDecisions(view,plan,true);}
 if(c.status==='report'){const r=c.rounds.at(-1).find(r=>[r.home,r.away].includes(C.USER)),group=c.kind==='club-world'&&c.rounds.length<=3,next=root.MFWCalendar.cupFixtures(c.teams,c.rounds,c.kind).some(f=>[f.home,f.away].includes(C.USER)),result=group?(r.winner===null?tr('Egal','Draw'):r.winner===C.USER?tr('Victorie','Win'):tr('Înfrângere','Loss')):r.winner===C.USER?tr('Ai câștigat!','You won!'):tr('Ai fost eliminat','You were eliminated');const outcome=`<div class="r24102-outcome"><b>${result}${group&&c.rounds.length===3?' · '+(next?tr('Calificat în optimi','Qualified for round of 16'):tr('Eliminat în grupe','Eliminated in groups')):''}</b>${r.pen?`<span>${tr(`Penalty-uri: ${r.pen.h}–${r.pen.a}`,`Penalties: ${r.pen.h}–${r.pen.a}`)}</span>`:''}</div>`;return report(view,button('cup-next',careerProgress(s).label,true,'data-mfw-progress-primary'),outcome)+matchFeedback(view)+board;}
 const winner=c.rounds.at(-1)[0].winner,own=winner===C.USER;return `<section class="r23-card"><span class="r23-kicker">${name}</span><h2>${own?(c.kind&&c.kind!=='world'?tr('Ai câștigat trofeul!','You won the trophy!'):tr('Ai cucerit lumea fotbalului!','You conquered the football world!')):tr('Povestea continuă','Your story continues')}</h2><p>${tr('Câștigător','Winner')}: <b>${esc(cupTeamName(c.teams,winner))}</b></p>${notice(own?tr('Un trofeu câștigat prin rezultatele tale.','A trophy earned through your results.'):tr('Turneul s-a încheiat.','The tournament is complete.'))}${careerEndActions(s)}</section>`+board;}

function seasonEnd(s){
 const r=C.summary(s),p=C.progression(s),closed=p.action.type==='season',headline=r.to<r.tier?tr('Ai promovat!','You earned promotion!'):r.to>r.tier?tr('O nouă provocare','A new challenge'):r.rank===1?tr('Campion!','Champions!'):tr('Campionat încheiat','League complete');
 const scorer=C.seasonPlayers(s).sort((a,b)=>b.goals-a.goals)[0];
 const metric=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>';
 return '<section class="r23-card mfw-flow-season" data-mfw-flow-season="'+(closed?'complete':'league')+'"><span class="r23-kicker">'+tr('BILANȚUL SEZONULUI','SEASON REVIEW')+' '+r.season+'</span><h2>'+esc(headline)+'</h2><div class="mfw-flow-season-kpis">'+metric(tr('Loc','Position'),r.rank+'/'+r.clubs)+metric(tr('Puncte','Points'),r.points)+metric(tr('Divizia următoare','Next division'),'D'+r.to)+'</div><p class="mfw-flow-season-detail">'+esc(r.wins+' '+tr('victorii','wins')+' · '+r.draws+' '+tr('egaluri','draws')+' · '+r.losses+' '+tr('înfrângeri','losses'))+(scorer?.goals?' · '+esc(tr('Golgheter','Top scorer')+': '+C.playerDisplayName(scorer.name)+' ('+scorer.goals+')'):'')+'</p>'+careerEndActions(s)+'</section>';
}
function focusLabel(f){if(typeof f==='string'&&f.startsWith('skill-'))return skillLabel(f.slice(6));return ({team:tr('Planul echipei','Team plan'),balanced:tr('Echilibrat','Balanced'),attack:tr('Atac','Attack'),defence:tr('Apărare','Defence'),fitness:tr('Rezistență','Stamina'),recovery:tr('Recuperare','Recovery')})[f];}
function focusOptions(value,individual,d=null){const option=f=>`<option value="${f}"${f===value?' selected':''}>${focusLabel(f)}${d&&f==='skill-'+d.aptitude?' (+25%)':''}</option>`;const general=[...(individual?['team']:[]),...C.squadFocuses].map(option).join('');const advanced=d?.individualFocuses.filter(f=>f.startsWith('skill-'))||[];return general+(advanced.length?`<optgroup label="${tr('Specializare pe atribut','Attribute specialization')}">${advanced.map(option).join('')}</optgroup>`:'');}
function intensityLabel(v){return ({team:tr('Urmează echipa','Follow team'),light:tr('Basic · Ușoară','Basic · Light'),normal:tr('Medium · Normală','Medium · Normal'),intense:tr('Advanced · Intensă','Advanced · Intense')})[v];}
function intensityOptions(value,individual){const option=v=>`<option value="${v}" ${v===value?'selected':''}>${intensityLabel(v)}</option>`;return (individual?option('team'):'')+['light','normal','intense'].map(option).join('');}
function weeklyPresetLabel(k){return ({basic:'Basic',medium:'Medium',advanced:'Advanced'})[k]||tr('Personalizat','Customized');}
function weeklyPresets(e){
 const descriptions={basic:tr('3 zile de lucru · 4 de refacere/odihnă','3 training days · 4 recovery/rest days'),medium:tr('4 zile de lucru · 3 de refacere/odihnă','4 training days · 3 recovery/rest days'),advanced:tr('5 zile de lucru · 2 de refacere/odihnă','5 training days · 2 recovery/rest days')};
 return `<div data-mfw-rule3-training><p class="r23-note">${tr('Program curent','Current programme')}: <b data-mfw-rule3-active>${weeklyPresetLabel(e.preset)}</b></p><div class="mfw-rule3-choices" role="group" aria-label="${tr('Trei programe săptămânale','Three weekly programmes')}">${e.presets.map(k=>button('training-preset',weeklyPresetLabel(k)+' · '+descriptions[k].split(' · ')[0],false,`title="${esc(descriptions[k])}" data-mfw-rule3-preset="${k}" aria-pressed="${e.preset===k}" ${!e.canManage||e.preset===k?'disabled':''}`)).join('')}</div><p class="r23-note mfw-cx2-training-warning">${tr('Mai mult efort poate crește riscul de accidentare. Intensitatea se alege separat.','More training may increase injury risk. Intensity is chosen separately.')}</p></div>`;
}
// AX04: read-only planned calendar and recorded current-squad preparation.
function ax04Calendar(e,labels){
 const days=Array.isArray(e.next)?e.next.filter(x=>Number.isSafeInteger(x.day)&&Object.hasOwn(labels,x.session)):[];
 const recovery=x=>['recovery','rest'].includes(x.session),work=days.filter(x=>!recovery(x)).length,span=root.MFWCalendar?.SEASON_DAYS||365;
 return `<section class="mfw-ax04-calendar" data-ax04-calendar><div class="mfw-ax04-head"><b>${tr('Următoarele 7 zile planificate','Next 7 planned days')}</b><small>${work} ${tr('lucru','training')} · ${days.length-work} ${tr('refacere / odihnă','recovery / rest')}</small></div><div class="mfw-ax04-days">${days.map(x=>`<div data-ax04-day="${x.day}" data-session="${esc(x.session)}" class="${recovery(x)?'mfw-ax04-rest':''}" title="${esc(sportingDate(x.day)+' · '+labels[x.session])}"><small>S${Math.floor((x.day-1)/span)+1} · ${tr('Z','D')}${(x.day-1)%span+1}</small><b>${esc(labels[x.session])}</b></div>`).join('')}</div><small>${tr('Ultima zi procesată:','Last processed day:')} ${esc(sportingDate(e.throughDay))}. ${tr('Program orientativ; meciurile, recuperarea și planul individual influențează sesiunile efective.','Planned template; fixtures, recovery and individual focus affect actual sessions.')}</small></section>`;
}
function ax04Rows(s,q){
 return C.user(s).players.flatMap(p=>{const v=q.players?.[p.id],x=v?.training;if(!x)return [];const d=q.development?.[p.id],injury=C.availability(s,p.id).injuryDays||0,low=p.energy<55,high=x.load>=70;
 return [{id:p.id,name:C.playerDisplayName(p.name),role:p.role,energy:p.energy,load:x.load,injury,low,high,attention:!!(injury||low||high),base:d?.gains??v.gains??0,mental:x.gains??0,progress:d?.progress??v.progress,target:d?.target??28,blocked:d?.blocked||null}];
 }).sort((a,b)=>Number(b.attention)-Number(a.attention)||Number(!!b.injury)-Number(!!a.injury)||b.load-a.load||a.energy-b.energy||a.id.localeCompare(b.id));
}
function ax04Review(s,q){
 const rows=ax04Rows(s,q),attention=rows.filter(r=>r.attention).length,base=rows.reduce((n,r)=>n+r.base,0),mental=rows.reduce((n,r)=>n+r.mental,0),limits={age:tr('Vârstă','Age'),'season-limit':tr('Limită sezon','Season limit'),'attribute-limit':tr('Limită atribut','Attribute limit'),potential:tr('Potențial','Potential')};
 return `<details class="mfw-ax04-review" data-ax04-review data-mfw-density-skip><summary>${tr('Progres și recuperare','Progress & recovery')} · ${attention} ${tr('de verificat','to review')}</summary><div class="mfw-ax04-head" data-ax04-totals data-base="${base}" data-mental="${mental}"><span>${tr('Creșteri atribute','Attribute gains')} <b>${base}</b></span><span>${tr('Tehnico-mentale','Technical/mental')} <b>${mental}</b></span></div><small>${tr('Sezonul curent, lotul actual. Creșterile atributelor nu sunt creșteri OVR.','Current season and squad. Attribute gains are not OVR gains.')}</small><div class="mfw-ax04-filters">${[['all',tr('Toți','All')],['attention',tr('De verificat','To review')],['gains',tr('Cu creșteri','With gains')]].map(([k,label])=>`<button type="button" class="r23-btn" data-ax04-filter="${k}" aria-pressed="${k==='all'}">${label}</button>`).join('')}<output data-ax04-count aria-live="polite">${rows.length}/${rows.length}</output></div><div class="mfw-ax04-roster"><div class="mfw-ax04-row mfw-ax04-header"><span>${tr('Jucător','Player')}</span><span>${tr('Energie','Energy')}</span><span>${tr('Încărcare','Load')}</span><span>${tr('Progres / creșteri','Progress / gains')}</span></div>${rows.map(r=>`<div class="mfw-ax04-row" data-ax04-player="${esc(r.id)}" data-energy="${r.energy}" data-load="${r.load}" data-attention="${r.attention}" data-base="${r.base}" data-mental="${r.mental}"><div>${contextLink('player',r.name,{id:r.id})}<small>${esc(role(r.role))}${r.attention?' · '+esc([r.injury?tr('Accidentat','Injured'):'',r.high?tr('Încărcare ridicată','High load'):'',r.low?tr('Energie scăzută','Low energy'):''].filter(Boolean).join(' · ')):''}</small></div><b>${r.energy}%</b><b>${r.load}%</b><div><span>${Number.isFinite(r.progress)&&Number.isFinite(r.target)?r.progress+'/'+r.target:'—'}</span><small>+${r.base} / +${r.mental}${r.blocked?' · '+esc(limits[r.blocked]||tr('Limitat','Limited')):''}</small></div></div>`).join('')}</div><p data-ax04-empty hidden class="r23-note">${tr('Niciun jucător pentru acest filtru.','No players match this filter.')}</p><small>${tr('De verificat: accidentare, încărcare ≥70% sau energie sub 55%. Nu este o predicție de accidentare.','To review: injury, load ≥70% or energy below 55%. This is not an injury prediction.')}</small></details>`;
}
function ax04Setup(screen){
 for(const host of screen.querySelectorAll('[data-ax04-review]')){if(host.dataset.ax04Ready!==undefined)continue;host.dataset.ax04Ready='';
 const rows=[...host.querySelectorAll('[data-ax04-player]')],buttons=[...host.querySelectorAll('[data-ax04-filter]')],count=host.querySelector('[data-ax04-count]'),empty=host.querySelector('[data-ax04-empty]');
 const apply=key=>{let n=0;for(const row of rows){row.hidden=key==='attention'?row.dataset.attention!=='true':key==='gains'?!(Number(row.dataset.base)+Number(row.dataset.mental)>0):false;if(!row.hidden)n++;}for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.ax04Filter===key));count.textContent=n+'/'+rows.length;empty.hidden=n!==0;host.querySelector('.mfw-ax04-roster').scrollTop=0;};
 for(const b of buttons)b.addEventListener('click',()=>apply(b.dataset.ax04Filter));apply('all');
 }
}
function trainingWeek(s,q){const e=q.trainingEvolution;if(!e)return '';const labels={team:tr('Echipă','Team'),technical:tr('Tehnică','Technical'),tactical:tr('Tactică','Tactical'),fitness:tr('Fizic','Fitness'),recovery:tr('Recuperare','Recovery'),rest:tr('Odihnă','Rest')};return `<div class="mfw110-week" data-mfw110-week><div class="mfw110-metrics mfw-uat08-load"><span>${tr('Încărcare','Load')} <b>${e.load}%</b></span><span>${tr('Încărcare ridicată','High load')} <b>${e.highLoad}</b></span></div>${ax04Calendar(e,labels)}${weeklyPresets(e)}<details class="mfw-rule3-custom" data-mfw-rule3-custom ${e.preset===null?'open':''}><summary>${tr('Personalizează zilele (opțional)','Customize days (optional)')}</summary><div class="mfw110-days">${e.week.map((v,i)=>`<label class="r23-field"><small class="mfw110-day-label">${tr('Zi','Day')} ${i+1}</small><select data-mfw110-day="${i}" aria-label="${tr('Sesiune ziua','Session day')} ${i+1}" ${e.canManage?'':'disabled'}>${e.sessions.map(k=>`<option value="${k}" ${k===v?'selected':''}>${labels[k]}</option>`).join('')}</select></label>`).join('')}</div></details>${ax04Review(s,q)}<details class="mfw-cx2-training-info"><summary>${tr('Cum funcționează antrenamentul','How training works')}</summary><p class="r23-note">${tr('Program repetitiv pe zile sportive. Tehnica, tactica și jocul colectiv dezvoltă atribute distincte. Recuperarea reduce încărcarea; intensitatea ridicată fără odihnă crește riscul de accidentare.','Repeating sporting-day schedule. Technical, tactical and team sessions develop distinct attributes. Recovery reduces load; high intensity without rest raises injury risk.')}${s.tacticalContextVersion===1?tr(' Intensitatea ușoară ajută la refacere și poate crește ritmul de joc până la 70%. Pentru a trece de 70%, joacă meciuri sau antrenează-te normal ori intens.',' Light sessions help recovery and can build sharpness up to 70%. To go higher, play matches or train at normal or high intensity.'):''}</p></details></div>`;}
function individualPreparation(q,p){const x=q.players[p.id]?.training,e=q.trainingEvolution;if(!x||!e)return '';const labels={technique:tr('Tehnică','Technique'),decisions:tr('Decizii','Decisions'),composure:tr('Calm','Composure')},available=x.talkDay===0||e.throughDay-x.talkDay>=14;return `<div class="mfw110-player" data-mfw110-player="${esc(p.id)}"><div class="mfw110-metrics">${Object.keys(labels).map(k=>`<span title="${tr('Progres','Progress')} ${x.xp[k]}/28">${labels[k]} <b>${x[k]}</b> <small>(${x.xp[k]}/28)</small></span>`).join('')}<span>${tr('Ritm','Sharpness')} <b>${x.sharpness}%</b></span><span>${tr('Încărcare','Load')} <b>${x.load}%</b></span><span>${tr('Minute recente','Recent minutes')} <b>${x.recentMinutes}/90</b></span></div><p class="r23-note">${tr('Atribute tehnico-mentale dezvoltate în sesiuni; creșteri sezon','Technical and mental development; season gains')}: ${x.gains}/4. ${x.load>=70?tr('Încărcare ridicată: recomandată recuperarea.','High load: recovery recommended.'):''}</p><label class="r23-field">${tr('Discuție individuală','Individual conversation')}<select data-mfw110-talk="${esc(p.id)}" ${e.canManage&&available?'':'disabled'}><option value="" selected>${available?tr('Alege mesajul','Choose message'):tr('Disponibilă după 14 zile','Available after 14 days')}</option><option value="praise">${tr('Laudă forma bună','Praise good form')}</option><option value="support">${tr('Încurajează','Encourage')}</option><option value="challenge">${tr('Cere mai mult','Challenge')}</option></select></label><p class="r23-note">${tr('Reacția depinde de formă, moral și personalitate; o discuție la 14 zile.','Reaction depends on form, morale and personality; one conversation every 14 days.')}</p></div>`;}
function teamDynamics(s,q,focus){if(!q.dynamics)return focus;const d=q.dynamics;return `<section class="r253-dynamics" data-r253-team><div class="mfw-uat08-controls">${focus}<label class="r23-field">${tr('Intensitate colectivă','Team intensity')}<select data-r253-team-intensity ${q.canManage?'':'disabled'}>${d.active?'':`<option value="" selected disabled>${tr('Neactivat · alege intensitatea','Inactive · choose intensity')}</option>`}${intensityOptions(d.active?d.intensity:null,false)}</select></label></div>${trainingWeek(s,q)}${!q.trainingEvolution?`<p class="r23-note">${tr('Ușoară: −1 unitate la 3 zile, +1 energie/zi. Normală: ritm obișnuit. Intensă: +1 unitate la 3 zile, −2 energie/zi. Sub 60% energie la începutul intervalului, intensitatea ridicată devine ușoară. Doar zile sănătoase între etapele de campionat; recuperarea are prioritate.','Light: −1 unit per 3 days, +1 energy/day. Normal: usual rate. Intense: +1 unit per 3 days, −2 energy/day. Below 60% energy at the start of the interval, intense becomes light. Healthy days between league rounds only; recovery takes priority.')}</p>`:''}${d.active?'':notice(tr('Prima alegere activează și reacțiile de personalitate. Exportă o copie pentru revenire la R25.2.','First selection also activates personality reactions. Export a backup to return to R25.2.'))}</section>`;}
function playerDynamics(q,p){const d=q.dynamics?.players[p.id];if(!d)return '';const labels={competitive:tr('Competitiv','Competitive'),collective:tr('Colectiv','Team-oriented'),resilient:tr('Rezilient','Resilient')},details={competitive:tr('Cel puțin 45 min: +1 moral; fără minute: −2 suplimentar.','45+ minutes: +1 morale; no minutes: −2 extra.'),collective:tr('Victorie: +1 moral; înfrângere: −1 suplimentar.','Win: +1 morale; loss: −1 extra.'),resilient:tr('Înfrângere: +1 moral față de reacția obișnuită.','Loss: +1 morale relative to the usual reaction.')};return `<section class="r253-dynamics" data-r253-player><h3>${tr('Intensitate și personalitate','Intensity & personality')}</h3><label class="r23-field">${tr('Intensitate individuală','Individual intensity')}<select data-r253-player-intensity="${esc(p.id)}" ${q.canManage?'':'disabled'}>${intensityOptions(d.selection,true)}</select></label>${individualPreparation(q,p)}<p class="r23-note"><b>${labels[d.personality]}</b> · ${details[d.personality]} ${d.active?'':tr('(neactivat; prima intensitate individuală activează dinamica; exportă o copie pentru revenire)','(inactive; first individual intensity enables dynamics; export a backup to roll back)')}</p><p class="r23-note">${tr('Intensitate la energia actuală','Intensity at current energy')}: <b>${d.recovery?tr('Recuperare','Recovery'):intensityLabel(d.effectiveIntensity)}</b> · ${tr('Energie','Energy')} ${Math.round(d.energy)}% · ${tr('Moral','Morale')} ${d.morale}%</p>${d.active&&!d.recovery&&d.intensity==='intense'&&(['age','season-limit','attribute-limit','potential'].includes(q.development?.[p.id]?.blocked))?`<p class="r23-note" data-r25102-training-limit>${tr('Atributul selectat nu mai poate crește acum. Intensitatea ridicată poate consuma energie fără progres; ia în calcul intensitatea normală sau ușoară.','The selected attribute cannot gain now. Intense training may consume energy without progress; consider normal or light intensity.')}</p>`:''}</section>`;}
// UAT08: compact read-only preparation summary from the existing squad view.
function uat08TeamSummary(q){
 const players=Object.values(q.dynamics?.players||{}),e=q.trainingEvolution;
 const morale=players.length?Math.round(players.reduce((n,p)=>n+p.morale,0)/players.length):null;
 const low=players.length?players.filter(p=>p.energy<60).length:null;
 const values=[['cohesion',tr('Coeziune','Cohesion'),q.cohesion+'%'],['morale',tr('Moral mediu','Average morale'),morale===null?'—':morale+'%'],['sharpness',tr('Ritm de joc','Match sharpness'),e?e.sharpness+'%':'—'],['energy',tr('Energie sub 60%','Energy below 60%'),low===null?'—':low+'/'+players.length]];
 return `<div class="mfw-uat08-kpis" data-uat08-summary>${values.map(([k,label,value])=>`<div data-uat08-metric="${k}" data-value="${esc(value)}"><b>${esc(value)}</b><small>${esc(label)}</small></div>`).join('')}</div>`;
}
function squadManagement(s,q){if(!q)return C.squadBoundary(s)?`<section class="r23-card"><h2>${tr('Managementul lotului','Squad management')}</h2>${notice(tr('Activează antrenamentul, contractele și salariile pentru meciurile viitoare. Exportă o copie înainte.','Enable training, contracts and wages for future matches. Export a backup first.'))}${button('enable-squad',tr('Activează Squad Basic','Enable Squad Basic'))}</section>`:'';const count=Object.entries(q.players).filter(([id,p])=>p.expires===C.seasonNumber(s)&&!C.marketLoan(s,id)).length;return `<section class="r23-card" id="r24101-training" data-r24-squad><h2>${tr('Pregătirea echipei','Team preparation')}</h2>${uat08TeamSummary(q)}${!q.canManage?`<p class="mfw-uat08-lock" data-uat08-training-lock>${tr('Pregătirea nu poate fi modificată în etapa curentă.','Training cannot be changed in the current stage.')}</p>`:''}${teamDynamics(s,q,`<label class="r23-field">${tr('Antrenament colectiv','Team training')}<select data-r24-team-training ${q.canManage?'':'disabled'}>${focusOptions(q.teamFocus,false)}</select></label>`)}<details class="mfw-uat08-training-details" data-mfw-density-skip><summary>${tr('Reguli, contracte și salarii','Rules, contracts & wages')} · ${count} ${tr('contracte expiră','contracts expiring')}</summary>${q.trainingEvolution?notice(tr('Dezvoltare pe zile sportive; limite în funcție de vârstă și potențial. În cupe progresează pregătirea și atributele tehnico-mentale.','Sporting-day development; limits depend on age and potential. Cup preparation develops readiness and technical/mental attributes.')):notice(tr('Antrenamentul avansează între etapele de campionat (28 de unități de progres pentru o creștere, maximum 3 pe sezon). Contractele expiră la final de sezon; jucătorii neprelungiți sunt înlocuiți de juniori.','Training advances between league rounds (28 progress units per gain, up to 3 per season). Contracts expire at season end; players not renewed are replaced by youth players.'))}${count&&q.canManage&&s.marketAdvanced?notice(tr('Prelungește individual din profilul jucătorului.','Negotiate each renewal in the player profile.')):count&&q.canManage?button('renew-expiring',tr('Prelungește contractele care expiră (2 sezoane)','Renew expiring contracts (2 seasons)'),false):''}${notice(tr('Salarii la 30 de zile','Wages per 30 days')+': '+euro(q.periodWages))}</details>${trainingAdvice(s)}</section>`;}
function playerManagement(s,p,q){if(!q)return '';const v=q.players[p.id],d=q.development?.[p.id],now=C.seasonNumber(s),choices=C.marketLoan(s,p.id)?[]:[2,3].filter(y=>now+y-1>v.expires);
 const lastRenewal=s.marketAdvanced?.renewals.findLast(r=>r.id===p.id);
 const contract=`<p>${C.marketLoan(s,p.id)?tr('Împrumut până la finalul sezonului','Loan until end of season'):tr('Contract până la finalul sezonului','Contract until end of season')} ${v.expires} · ${euro(v.wage)} / 30 ${tr('zile','days')}</p>${lastRenewal?notice(tr(`Ultima prelungire negociată: ${sportingDate(lastRenewal.day)} · ${euro(lastRenewal.wage)}/30 zile · până la S${lastRenewal.expires}.`,`Last negotiated renewal: ${sportingDate(lastRenewal.day)} · ${euro(lastRenewal.wage)}/30 days · through S${lastRenewal.expires}.`)):''}${q.canManage&&p.age<36&&choices.length&&!s.marketAdvanced?notice(tr('Salariu după prelungire','Wage after renewal')+': '+euro(q.renewalWages[p.id])+' / 30 '+tr('zile','days')):''}${q.canManage&&p.age<36?choices.map(y=>{const b=button('renew-contract',tr(`Prelungește la ${y} sezoane`,`Extend to ${y} seasons`),false,`data-r24-id="${esc(p.id)}" data-r24-years="${y}"`);return s.marketAdvanced?`<section data-r256-renew data-r256-quote="${esc(root.MFWSquad.renewalQuote(C.calendarClock(s).day,p,v))}">${notice(tr(`Contract de ${y} sezoane · minim ${wageMinimum(q.renewalWages[p.id],y)}`,`${y}-season contract · minimum ${wageMinimum(q.renewalWages[p.id],y)}`))}${wageSelect(q.renewalWages[p.id],'data-r256-renew-wage')}${b}</section>`:b;}).join(''):''}`;
 const training=`<label class="r23-field">${tr('Antrenament individual','Individual training')}<select data-r24-player-training="${esc(p.id)}" ${q.canManage?'':'disabled'}>${focusOptions(v.focus,true,d)}</select></label>${playerDynamics(q,p)}${d?developmentPanel(d):notice(tr('Progres antrenament','Training progress')+`: ${v.progress}/28 · ${tr('creșteri sezon','season gains')} ${v.gains}/3`)}`;
 return `<p class="r23-note" data-r24-player-summary>${tr('Potențial','Potential')} <b>${v.potential}</b> · ${tr('Formă','Form')} ${v.form}% · ${tr('Moral','Morale')} ${v.morale}%</p><details class="r24-player-manage" data-r24-player="${esc(p.id)}"><summary>${d?tr('Dezvoltare individuală','Individual development'):tr('Antrenament și contract','Training and contract')}</summary>${training}${d?'':contract}</details>${d?`<details class="r24-player-manage" data-r251-contract><summary>${tr('Contract','Contract')}</summary>${contract}</details>`:''}`;}
function registrationLabels(){
 return {league:tr('Campionat','League'),national:tr('Cupa Națională','National Cup'),international:tr('Cupe internaționale','International cups')};
}
function registrationHint(count,limit){
 if(count<13)return tr('Selectează cel puțin 13 jucători.','Select at least 13 players.');
 if(count>limit)return tr('Elimină din selecție: ','Deselect: ')+(count-limit);
 return count===limit?tr('Listă plină. Debifează un jucător pentru a face loc.','List full. Uncheck a player to free a place.'):tr('Locuri libere: ','Free places: ')+(limit-count);
}
function registrationPanel(s){
 if(!s.marketTerms)return '';const r=C.registration(s);if(!r)return `<section class="r23-card" id="r24101-registration" data-r247d4-registration><h2>${tr('Înscriere competițională','Competition registration')}</h2>${notice(tr('Reguli Basic fictive, distincte pe campionat și cupe. Activează la începutul sezonului; exportă o copie înainte.','Fictional Basic rules, separate for league and cups. Enable at season start; export a backup first.'))}${C.registrationBoundary(s)?button('enable-registration',tr('Activează înscrierea','Enable registration')):''}</section>`;
 const labels=registrationLabels(),players=C.user(s).players,timing=windowTiming(s);
 const status=r.canEdit?tr('Poți modifica lista până la ','Edit through ')+timing.end+'.':tr('Liste blocate. Poți edita ','Lists locked. Edit ')+timing.start+'.';
 const rules=tr('Ferestre între meciuri, etapele ','Windows between matches, rounds ')+timing.ranges+tr('. Minimum 13 pe listă, indiferent de post. Un jucător neînscris rămâne sub contract, dar nu poate juca în competiția respectivă.','. At least 13 per list, any position. Unregistered players remain contracted but cannot play in that competition.');
 const lists=Object.entries(r.lists).map(([comp,ids])=>{
  const selected=new Set(ids),limit=r.limits[comp];
  const ordered=players.slice().sort((a,b)=>Number(selected.has(a.id))-Number(selected.has(b.id)));
  const rows=ordered.map(p=>`<label class="r23-field r247d4-check"><span>${esc(C.playerDisplayName(p.name))} · ${role(p.role)}<strong data-registration-missing ${selected.has(p.id)?'hidden':''}> · ${tr('Neînscris','Unregistered')}</strong></span><input type="checkbox" data-r247d4-player="${esc(p.id)}" ${selected.has(p.id)?'checked':''} ${r.canEdit?'':'disabled'}></label>`).join('');
  return `<details data-r247d4-list="${comp}" data-registration-limit="${limit}"><summary>${labels[comp]} · <span data-registration-count>${ids.length}</span>/${limit}</summary>
   ${r.canEdit?`<div role="status" data-registration-status>${registrationHint(ids.length,limit)}</div>`:''}
   <div class="r23-player-list">${rows}</div>${r.canEdit?button('registration-set',tr('Confirmă lista','Confirm list'),true):''}</details>`;
 }).join('');
 return `<section class="r23-card" id="r24101-registration" data-r247d4-registration><h2>${tr('Înscriere competițională','Competition registration')}</h2>${notice(status)}${lists}<details><summary>${tr('Perioade și reguli','Windows and rules')}</summary>${notice(rules)}</details>${Object.keys(r.deferred).length?notice(tr('Sancțiunile în așteptare se activează când postul nu mai are altă restricție. Până atunci jucătorul poate evolua dacă este eligibil.','Deferred suspensions activate when the position has no other restriction. Until then the player may play if otherwise eligible.')):''}</section>`;
}
// AX03: read-only comparison of current squad records, independent of list filters.
function ax03Record(s,p,q){const v=q?.players?.[p.id],loan=C.marketLoan(s,p.id),ready=playerReadiness(s,p);return {id:p.id,name:C.playerDisplayName(p.name),role:role(p.role),age:p.age,ovr:M.quality(p),potential:v?.potential,energy:Math.round(p.energy),form:v?.form,morale:v?.morale,apps:p.apps,minutes:p.minutes,goals:p.goals,status:ready.status,wage:v?.wage,expires:v?.expires,loan:!!loan,...Object.fromEntries(attrsFor(p).map(([k])=>[k,p[k]]))};}
function ax03Comparison(s,ps,q){
 const sorted=ps.slice().sort((a,b)=>playerRoles.indexOf(a.role)-playerRoles.indexOf(b.role)||M.quality(b)-M.quality(a)||a.id.localeCompare(b.id));
 return `<section class="mfw-ax03-compare" data-ax03-compare data-uat10-compare data-mfw-density-skip><h3>${tr('Compară jucători','Compare players')}</h3><div class="mfw-ax03-compare-layout"><div class="mfw-ax03-selector"><p class="r23-note">${tr('Alege 1–3 jucători din lot.','Choose 1–3 squad players.')}</p><div class="mfw-ax03-picks" role="group" aria-label="${tr('Jucători pentru comparație','Players to compare')}">${sorted.map(p=>`<label class="mfw-ax03-pick"><input type="checkbox" data-ax03-pick="${esc(p.id)}" data-ax03-record="${esc(JSON.stringify(ax03Record(s,p,q)))}" aria-label="${esc(C.playerDisplayName(p.name))}"><span><b>${esc(C.playerDisplayName(p.name))}</b><small>${esc(role(p.role))} · ${M.quality(p)} OVR</small></span></label>`).join('')}</div><output data-ax03-count aria-live="polite">0/3</output></div><div class="mfw-ax03-result" data-ax03-result>${ax03CompareTable([])}</div></div></section>`;
}
function ax03CompareTable(records){
 if(!records.length)return `<p class="r23-note" data-uat10-empty>${tr('Alege un jucător pentru profil. Adaugă încă unul sau doi pentru comparație.','Choose a player to view a profile. Add one or two more to compare.')}</p>`;
 const dash='—',raw=(v)=>v===undefined||v===null||typeof v==='number'&&!Number.isFinite(v)?dash:String(v),pct=v=>Number.isFinite(v)?v+'%':dash,money=v=>Number.isFinite(v)?euro(v):dash,expiry=(v,r)=>Number.isInteger(v)?'S'+v+(r.loan?' · '+tr('Împrumut','Loan'):''):dash;
 const core=[['role',tr('Post','Position'),raw],['age',tr('Vârstă','Age'),raw],['ovr','OVR',raw],['potential',tr('Potențial','Potential'),raw],['energy',tr('Energie','Energy'),pct],['form',tr('Formă','Form'),pct],['morale',tr('Moral','Morale'),pct],['status',tr('Statut','Status'),raw]];
 const league=[['apps',tr('Meciuri','Apps'),raw],['minutes',tr('Minute','Minutes'),raw],['goals',tr('Goluri','Goals'),raw]];
 const terms=[['wage',tr('Salariu / 30z','Wage / 30d'),money],['expires',tr('Expiră','Expires'),expiry],...attrsFor(records[0]).map(([k,label])=>[k,label,raw])];
 const table=(fields)=>`<table class="mfw-ax03-table"><thead><tr><th scope="col">${tr('Indicator','Metric')}</th>${records.map(r=>`<th scope="col" data-ax03-player="${esc(r.id)}">${esc(r.name)}</th>`).join('')}</tr></thead><tbody>${fields.map(([k,label,fmt])=>`<tr data-ax03-field="${esc(k)}"><th scope="row">${esc(label)}</th>${records.map(r=>`<td data-ax03-id="${esc(r.id)}" data-value="${esc(raw(r[k]))}">${esc(fmt(r[k],r))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 return `<div class="mfw-ax03-table-scroll" data-ax03-compared="${records.length}">${records.length===1?`<p class="r23-note" data-uat10-single>${tr('Adaugă un jucător pentru comparație.','Add a player to compare.')}</p>`:''}${table(core)}<h4>${tr('Campionat · sezon curent','League · current season')}</h4>${table(league)}<details class="mfw-ax03-extra"><summary>${tr('Contracte și atribute','Contracts & attributes')}</summary>${table(terms)}</details><p class="r23-note">${tr('OVR este specific postului. Comparația nu reprezintă un clasament general. Datele indisponibile sunt marcate cu —.','OVR is position-specific. This comparison is not an overall ranking. Unavailable data is marked —.')}</p></div>`;
}
function ax03SetupComparison(screen){
 const host=screen.querySelector('[data-ax03-compare]');if(!host||host.dataset.ax03Ready!==undefined)return;host.dataset.ax03Ready='';
 const picks=[...host.querySelectorAll('[data-ax03-pick]')],result=host.querySelector('[data-ax03-result]'),count=host.querySelector('[data-ax03-count]');if(!result||!count)return;
 const update=()=>{const selected=picks.filter(x=>x.checked).slice(0,3);for(const box of picks){if(box.checked&&!selected.includes(box))box.checked=false;box.disabled=!box.checked&&selected.length>=3;box.closest('label').classList.toggle('mfw-ax03-selected',box.checked);}count.textContent=selected.length+'/3';const scroll=result.scrollTop;result.innerHTML=(host.hasAttribute('data-ax05-watch')?ax05CompareTable:ax03CompareTable)(selected.map(x=>JSON.parse(x.dataset.ax03Record)));result.scrollTop=Math.min(scroll,result.scrollHeight);};
 for(const box of picks)box.addEventListener('change',update);update();
}
function squad(s){
 const view=readView(s,'squad'),q=view.management,ps=view.players,shown=ps.filter(p=>squadMatches(s,p,q)).sort((a,b)=>({position:playerRoles.indexOf(a.role)-playerRoles.indexOf(b.role),quality:M.quality(b)-M.quality(a),age:a.age-b.age,energy:b.energy-a.energy,contract:(q?.players[a.id]?.expires??0)-(q?.players[b.id]?.expires??0)}[squadSort]||playerRoles.indexOf(a.role)-playerRoles.indexOf(b.role)||M.quality(b)-M.quality(a)||a.id.localeCompare(b.id)));
 const situation=[["unavailable",tr('Indisponibili','Unavailable')],["low-energy",tr('Energie sub 70%','Energy below 70%')],...(q?[["expiring",tr('Contracte scadente','Expiring contracts')],["loans",tr('Împrumutați','On loan')]]:[])];
 const count=shown.length===ps.length?String(ps.length):shown.length+' / '+ps.length,analysis=cpxSquadAnalysis(s,ps,id=>C.availability(s,id));
 return `<section class="r23-card" id="r24101-players" ${s.basicEdition===1?'data-mfw-sqx-navigation=""':''}><h2>${tr('Fotbaliștii tăi','Your players')} · ${count}</h2>${ax03Comparison(s,ps,q)}<div class="r24104-roster-summary">${playerRoles.map(r=>{const x=analysis?.lines.find(z=>z.role===r);return `<div${x?` data-cpx-role="${r}" data-cpx-focus="${analysis.focus.role===r}" title="${esc(cpxSquadCopy({...x,kind:x.missing?'coverage':x.gain>=3?'selection':!x.naturalReserves?'depth':'quality',formation:analysis.formation}).detail)}"`:''}><small>${role(r)}</small><b>${ps.filter(p=>p.role===r).length}</b>${x?`<small>${x.eligible}/${x.required} XI · ${x.naturalReserves} ${tr('rez.','res.')}</small>`:''}</div>`;}).join('')}</div><div class="r24104-filters"><label class="r23-field">${tr('Filtru','Filter')}<select data-r24104-squad-filter aria-label="${tr('Filtrează lotul după post sau situație','Filter squad by position or situation')}">${sortOptions([['all',tr('Toți jucătorii','All players')]],squadFilter)}<optgroup label="${tr('Post','Position')}">${sortOptions(playerRoles.map(r=>[r,role(r)]),squadFilter)}</optgroup><optgroup label="${tr('Situație','Situation')}">${sortOptions(situation,squadFilter)}</optgroup></select></label><label class="r23-field">${tr('Ordine','Sort by')}<select data-r24104-squad-sort>${sortOptions([['position',tr('Post','Position')],['quality','OVR'],['age',tr('Vârstă','Age')],['energy',tr('Energie','Energy')],...(q?[['contract',tr('Contracte','Contracts')]]:[])],squadSort)}</select></label></div>${cpxRecruitmentPanel(s,analysis)}<details class="r24101-info"><summary>${tr('Cum se dezvoltă jucătorii','How players develop')}</summary>${notice(tr('Tinerii cresc la final de sezon, iar minutele de joc contează. Atributele veteranilor pot scădea cu vârsta.','Young players develop at season end and playing time matters. Veterans’ attributes may decline with age.'))}${notice(tr('OVR este specific postului. Atributele și energia contează în simulare; statisticile afișate sunt din campionat.','OVR is position-specific. Attributes and energy matter in the simulation; displayed stats are league stats.'))}</details><div class="r23-player-list r24104-squad-list">${shown.map(p=>{const v=q?.players[p.id],loan=C.marketLoan(s,p.id),readiness=playerReadiness(s,p);return `<article class="r23-player" data-r24104-squad-player="${esc(p.id)}" ${playerRowData(p,{kind:'squad',energy:p.energy,status:readiness.status,statusDetail:readiness.detail,eligible:readiness.eligible,expires:v?.expires,wage:v?.wage,loan:!!loan})}>${playerIdentity(p,readiness.assignment)}${playerProfileOverview(s,p,q,readiness)}<details class="r24104-profile" data-r24104-profile="squad:${esc(p.id)}"><summary>${tr('Profil și evoluție','Profile and development')}</summary>${s.basicEdition?sportProfileCard(p):''}${profileAttrs(p)}<p class="r23-note">${p.minutes} ${tr('minute în campionat','league minutes')}</p>${careerGrowth(s,p)}${playerManagement(s,p,q)}</details></article>`;}).join('')}${s.basicEdition===1&&!shown.length?notice(tr('Niciun fotbalist pentru filtrul ales.','No players match this filter.')):''}</div>${s.basicEdition!==1&&!shown.length?notice(tr('Niciun fotbalist pentru filtrul ales.','No players match this filter.')):''}</section>`+development(s)+squadManagement(s,q);
}

function competitionExplorer(s){if(!s.competitionBasic)return C.competitionBasicBoundary(s)?`<section class="r23-card"><h2>${tr('Competiții','Competitions')}</h2>${notice(tr('Activează Cupa Națională și istoricul ligilor. Exportă o copie înainte.','Enable the National Cup and league archives. Export a backup first.'))}${button('enable-competition',tr('Activează competițiile','Enable competitions'))}</section>`:'';
 const now=C.seasonNumber(s),first=s.competitionBasic.openingSeason,code=exploreCountry||s.country,year=Math.max(first,Math.min(now,exploreSeason??now)),country=cat.forCareer(s).find(c=>c.code===code),allTiers=code===s.country||!!s.worldAdvanced&&year>=s.worldAdvanced.openingSeason,tier=allTiers?Math.max(1,Math.min(country.divisions.length,exploreTier??(code===s.country?s.tier:1))):1;
 const q=readView(s,'league',{country:code,season:year,tier}),v=q.league,rows=v?.rows||v?.clubs||[];
 const source=({activeLeague:tr('Rezultate reale ale campionatului activ','Actual active league results'),domesticArchive:tr('Clasament final arhivat','Archived final standings'),foreignProgress:tr('Simulare sincronizată cu etapele carierei','Simulation synchronized with career rounds')+' · '+v?.playedRounds+'/'+v?.totalRounds,foreignArchive:tr('Clasament final arhivat · simulare rapidă','Archived final standings · fast simulation'),foreignSimulated:tr('Clasament final simulat, sursă pentru calificări','Simulated final table, qualification source'),foreignLowerSimulated:tr('Clasament final simulat, sursă pentru promovare și retrogradare','Simulated final table, promotion and relegation source'),membership:tr('Cluburi participante · clasamentul nu este încă finalizat','Participating clubs · final table not yet available')})[v?.source]||tr('Date indisponibile','Data unavailable');
 const world=C.worldAdvanced(s),worldHeader=world?`<div data-r258-summary class="r258-summary"><b>${tr('Lumea Advanced','Advanced world')}</b><p class="r23-note">${world.associations} ${tr('asociații','associations')} · ${world.divisions} ${tr('divizii','divisions')} · ${world.clubs} ${tr('cluburi','clubs')}</p><p class="r23-note">${tr('Activ din sezonul','Active since season')} ${world.openingSeason} · ${tr('Sezoane arhivate','Archived seasons')}: ${world.completedSeasons}</p>${world.completedSeasons?`<p class="r23-note" data-r258-movements>${tr('Ultimul sezon extern','Last foreign season')}: ↑ ${world.lastPromotions} · ↓ ${world.lastRelegations}</p>`:''}</div>`:`<div data-r258-activate class="r258-summary"><b>${tr('Lumea Advanced','Advanced world')}</b>${notice(tr('Toate diviziile externe, clasamente anuale și promovări. Exportă o copie înainte de activare.','All foreign divisions, annual standings and promotions. Export a backup before enabling.'))}${C.worldBoundary(s)?button('world-enable',tr('Activează lumea Advanced','Enable Advanced world')):notice(tr('Disponibil la începutul sezonului.','Available at the start of the season.'))}</div>`;
 return `<section class="r23-card" data-r245-explore id="r24106-explore"><h2>${brandLabel('Explorează fotbalul','Explore football')}</h2>${s.basicEdition?worldHeader:''}<label class="r23-field">${tr('Asociație','Association')}<select data-r245-country>${cat.countries.map(c=>`<option value="${esc(c.code)}"${c.code===code?' selected':''}>${esc(countryLabel(c))} (${c.code})</option>`).join('')}</select></label><div class="r23-fields"><label class="r23-field">${tr('Sezon','Season')}<select data-r245-season>${Array.from({length:now-first+1},(_,i)=>now-i).map(y=>`<option value="${y}"${year===y?' selected':''}>${y}</option>`).join('')}</select></label><label class="r23-field">${tr('Divizia','Division')}<select data-r245-tier>${(allTiers?country.divisions:[country.divisions[0]]).map(d=>`<option value="${d.tier}"${tier===d.tier?' selected':''}>${d.tier}</option>`).join('')}</select></label></div>${notice(source)}${v?.source==='activeLeague'?contextLink('competition',tr('Deschide clasamentul campionatului curent','Open the current league table')):rows.map((r,i)=>`<div class="r23-event" data-r245-row data-ax11-explore-club="${esc(r.id)}">${v.rows?`${i+1}. `:''}<b>${esc(r.name)}</b>${v.rows?` · ${r.pts} ${tr('pct.','pts')} · ${r.gf}:${r.ga}${v.source==='foreignProgress'?' · '+r.p+' '+tr('meciuri','matches'):''}`:''}</div>`).join('')}</section>`;
}
// R25.10.29: a single, read-only navigation model over the existing career.
// Competition identities and scopes are explicit. Planned formats cannot issue a command.
const competitionHome=()=>({level:'season',kind:'senior',view:'table',more:'overview',country:null,region:null,year:null,tier:null,round:null,calendarPeriod:null,calendarFull:null,cupPhase:'groups',bracketStart:null});
let competitionCenterState=competitionHome();
const competitionRegions=['EU','SA','NA','AF','AS','OC'];
const competitionRegionName=r=>({EU:tr('Europa','Europe'),SA:tr('America de Sud','South America'),NA:tr('America de Nord și Centrală','North & Central America'),AF:tr('Africa','Africa'),AS:tr('Asia','Asia'),OC:tr('Oceania','Oceania')})[r]||r;
const competitionPlanned=(s,k,y)=>['intercontinental','club-world'].includes(k)&&!C.globalActive(s,y);
function competitionLabel(k,r){return ({senior:tr('Campionat seniori','Senior league'),youth:tr('Campionat U20','U20 league'),'national-super':tr('Supercupa Națională','National Super Cup'),intercontinental:tr('Cupa Intercontinentală','Intercontinental Cup'),'club-world':tr('Campionatul Mondial al Cluburilor','Club World Championship')})[k]||cupName(k,r);}
function competitionKinds(level,r,s,year){return level==='national'?['senior','youth','national','national-super']:level==='continental'?(r==='EU'?['elite','federation','horizon','super']:['regional']):level==='world'?(C.globalActive(s,year)?['intercontinental','club-world']:['intercontinental','club-world','world']):[];}
function competitionButton(action,value,label,selected=false,attrs=''){return `<button type="button" class="r23-btn mfw129-button${selected?' r23-primary':''}" data-mfw129-action="${esc(action)}" data-mfw129-value="${esc(value)}" aria-pressed="${selected}" ${attrs}><span class="mfw129-button-label">${esc(label)}</span></button>`;}
function competitionSelect(field,label,options,value){return `<label class="r23-field"><span>${esc(label)}</span><select data-mfw129-select="${field}" aria-label="${esc(label)}">${options.map(([k,t])=>`<option value="${esc(k)}"${String(k)===String(value)?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`;}
function competitionContext(s){const x=competitionCenterState,now=C.seasonNumber(s),first=s.competitionBasic?.openingSeason||1;let r=x.region||C.competitionRegion(s.country);if(!competitionRegions.includes(r))r=C.competitionRegion(s.country);const countries=x.level==='continental'?cat.forCareer(s).filter(c=>C.competitionRegion(c.code)===r):x.level==='national'&&x.kind==='youth'?cat.forCareer(s).filter(c=>c.code===s.country):cat.forCareer(s);const country=countries.find(c=>c.code===(x.country||s.country))||countries[0],code=country.code,year=Math.max(first,Math.min(now,x.year??now)),kinds=competitionKinds(x.level,r,s,year),kind=kinds.includes(x.kind)?x.kind:kinds[0],tiers=country.divisions.map(d=>d.tier),youth=kind==='youth';let tier=Math.max(1,Math.min(tiers.length,x.tier??(code===s.country?s.tier:1)));if(youth&&code===s.country){const h=s.academyEvolution?.history.find(v=>v.season===year);if(year===now)tier=s.tier;else if(h)tier=h.tier;}return {...x,now,first,r,countries,country,code,year,kind,kinds,tier,youth,league:['senior','youth'].includes(kind),planned:competitionPlanned(s,kind,year)};}
const competitionSource=v=>({worldNationalArchive:tr('Cupa Națională · arhivă salvată','National Cup · saved archive'),worldSuperArchive:tr('Supercupa Națională · arhivă salvată','National Super Cup · saved archive'),worldNationalSuper:tr('Supercupa Națională · simulare AI sincronizată','National Super Cup · synchronized AI simulation'),scheduledWorld:tr('Tablou mondial confirmat','Confirmed world draw'),globalLive:tr('Competiție mondială · rezultate pe etape','World competition · staged results'),scheduledContinental:tr('Tablou continental confirmat','Confirmed continental draw'),continentalLive:tr('Competiție continentală · rezultate pe etape','Continental competition · staged results'),scheduledNational:tr('Cupa Națională · tablou programat','National Cup · scheduled bracket'),worldNationalLive:tr('Cupa Națională · simulare AI sincronizată','National Cup · synchronized AI simulation'),inauguralContinental:tr('Ediția inaugurală S1 · rating inițial','S1 inaugural edition · initial rating'),domesticProgress:tr('Campionat național sincronizat · rezultate simulate pe etape','Synchronized national league · simulated round results'),activeLeague:tr('Campionat în curs','League in progress'),activeYouth:tr('U20 în curs','U20 in progress'),youthArchive:tr('Arhivă U20','U20 archive'),domesticArchive:tr('Clasament final arhivat','Archived final standings'),foreignProgress:tr('Simulare externă sincronizată','Synchronized background simulation'),foreignArchive:tr('Clasament extern arhivat','Archived background standings'),foreignArchiveReplay:tr('Replay extern verificat cu clasamentul arhivat','Background replay checked against archived standings'),foreignSimulated:tr('Clasament extern final simulat','Simulated final foreign standings'),foreignLowerSimulated:tr('Clasament extern final simulat','Simulated final foreign standings'),domesticSimulated:tr('D1 internă · simulare finală deterministă','Domestic D1 · final deterministic simulation'),membership:tr('Participanți · clasament indisponibil','Participants · standings unavailable'),careerCurrent:tr('Ediție în cariera curentă','Current career edition'),careerArchive:tr('Ediție arhivată în carieră','Archived career edition'),continentalArchive:tr('Ediție AI arhivată · motor unic','Archived AI edition · unified engine'),globalArchive:tr('Ediție mondială AI arhivată · motor unic','Archived global AI edition · unified engine'),qualificationRecord:tr('Turneu păstrat ca sursă de calificare','Tournament retained as qualification source')})[v]||tr('Date indisponibile','Data unavailable');
function competitionUnavailable(){return notice(tr('Nu există date în cariera selectată pentru această ediție. Nu se generează scoruri sau clasamente fictive.','No data exists in the selected career for this edition. No invented scores or standings are generated.'));}
function competitionEmptyEdition(s,x){
 if(x.youth&&x.code===s.country&&!s.academyEvolution)return notice(tr('Campionatul U20 nu este activ în această carieră.','The U20 league is not active in this career.'));
 if(x.kind==='national-super'&&x.year===1)return notice(tr('Prima Supercupă Națională se joacă în sezonul 2, după stabilirea campioanei și a câștigătoarei Cupei din sezonul 1.','The first National Super Cup is played in season 2, after season 1 establishes the league and cup winners.'));
 if(x.kind==='club-world'&&C.globalActive(s,x.year)&&!C.worldEdition(s,x.year))return notice(tr('Nu este an de ediție. Mondialul Cluburilor se dispută după fiecare patru ediții continentale complete. Alege un sezon de ediție pentru rezultate.','Not an edition year. The Club World Championship is played after every four complete continental editions. Choose an edition season for results.'));
 if(x.year===x.now&&C.globalActive(s,x.year)&&['intercontinental','club-world'].includes(x.kind))return notice(tr('În așteptarea calificărilor continentale. Tabloul apare când participanții sunt confirmați sportiv.','Awaiting continental qualification. The draw appears when the entrants are confirmed by sporting results.'));
 if(x.year===x.now&&x.kind==='super')return notice(tr('În așteptarea câștigătoarelor Ligii de Elită și Cupei Federațiilor.','Awaiting the Elite League and Federations Cup winners.'));
 return competitionUnavailable();
}
function competitionRules(s,x){const k=x.kind,region=x.r;
 if(s.worldCupBerthsFromSeason!==undefined&&x.year>=s.worldCupBerthsFromSeason&&x.level==='continental'&&['elite','federation','horizon','regional'].includes(k))
  return notice(tr('Calificare din sezonul precedent: campionatul are prioritate pentru Elite sau primul loc regional. Câștigătoarea Cupei Naționale poate ocupa un loc Federation ori al doilea loc regional, dacă există. Dacă este deja calificată, locul revine următoarei echipe D1. Numărul locurilor rămâne același.','Qualification from the previous season: league priority for Elite or the first regional berth. The National Cup winner can take a Federation berth or the second regional berth if available. If already qualified, the berth rolls down to the next D1 club. Total berths stay unchanged.'));
 if(x.year===1&&x.level==='continental'&&['elite','federation','horizon','regional'].includes(k))
  return notice(tr('S1 inaugural: locurile inițiale provin din ratingurile de start ale cluburilor D1, fără inventarea unui sezon S0. Fiecare asociație primește 1 sau 2 locuri per competiție, după mărimea diviziei. Eliminatorii cu meci unic și penalty-uri la egalitate. Program din ziua 1; rezultate la ziua meciului. Din S2: calificare pe baza clasamentelor S1.','Inaugural S1: places come from initial D1 club ratings, not a fictional S0. Every association gets 1 or 2 berths per competition depending on division size. Single-leg knockout with penalties on ties. Fixtures visible day one, results on matchday. From S2: qualification from S1 standings.'));
 if(x.year===1&&k==='national'&&x.code!==s.country)
  return notice(tr('Cupa Națională: opt echipe selectate din toate diviziile asociației, meci unic și penalty-uri. Program disponibil din prima zi; rezultatele AI sunt vizibile după datele etapelor.','National Cup: eight teams selected across the association divisions, one-leg knockout and penalties. Fixtures available from day one, AI results after sporting dates.'));
if(k==='intercontinental'||k==='club-world'){
 const rules=k==='intercontinental'?tr('Anual: campioanele celor șase competiții continentale principale din aceeași ediție. Patru cluburi în preliminarii, două cu acces direct; semifinale și finală. Meciuri neutre, penalty-uri la egalitate.','Annual: six main continental champions from the same edition. Four clubs in preliminary ties, two byes; semi-finals and final. Neutral matches, penalties for ties.'):tr('La patru ediții continentale complete: 32 cluburi, 8 grupe de 4, primele două în optimi. Campionii au prioritate, apoi puncte multianuale (3/1/0 după 90′), victorii, golaveraj, goluri, ID stabil. Cote MFW: EU 12, SA 6, NA 4, AF 4, AS 4, OC 2. Grupe: puncte, golaveraj, goluri, ID stabil. Meciuri neutre; egaluri în grupe, penalty-uri în eliminatorii.','Every four complete continental editions: 32 clubs, eight groups of four, top two reach round of 16. Champions first, then cycle points (3/1/0 after 90′), wins, goal difference, goals, stable ID. MFW quotas: EU 12, SA 6, NA 4, AF 4, AS 4, OC 2. Groups: points, goal difference, goals, stable ID. Neutral matches; group draws, knockout penalties.');
 const status=!C.globalActive(s,x.year)?tr('Regulile mondiale noi nu erau active în acest sezon.','New global rules were not active in this season.'):k==='club-world'&&!C.worldEdition(s,x.year)?tr('Nu este an de ediție mondială.','Not a Club World edition year.'):'';return notice(rules)+(status?notice(status):'')+(s.calendarGovernanceFromSeason&&x.year>=s.calendarGovernanceFromSeason?notice(k==='intercontinental'?tr('Accesurile directe prioritizează ratingul de catalog; egalitățile sunt trase determinist.','Byes prioritize catalog rating; ties are drawn deterministically.'):tr('Patru urne de opt cluburi: titluri, puncte pe ediție, rating de catalog; o echipă din fiecare urnă în fiecare grupă.','Four pots of eight: titles, points per edition, catalog rating; one club from each pot per group.')):'');}
 if(x.planned){const text={ 'national-super':tr('PROPUNERE: anual, campioana primei divizii și câștigătoarea Cupei Naționale din sezonul precedent; dacă același club câștigă ambele trofee, vicecampioana. Un meci pe teren neutru, la începutul sezonului. Regula nu este încă activă.','PROPOSAL: annual, previous season top-tier champion and National Cup winner; runner-up if the same club wins both. Single neutral match at season start. Not active yet.'), intercontinental:tr('PROPUNERE: anual, câștigătorii celor șase competiții continentale principale, tablou eliminatoriu cu acces etapizat. Calendarul și calificările nu sunt încă implementate.','PROPOSAL: annually, winners of the six main continental competitions, staged knockout bracket. Calendar and qualification not yet implemented.'), 'club-world':tr('PROPUNERE: la patru sezoane, 32 de cluburi, opt grupe de patru, primele două în optimi; campioni continentali și clasament multianual. Cotele și clasamentul multianual trebuie implementate înaintea turneului.','PROPOSAL: every four seasons, 32 clubs, eight groups of four, top two advance to round of 16; continental champions and multi-year ranking. Slots and multi-year rankings must be implemented first.')};return notice(text[k]);}
 if(k==='national-super')return notice(tr('Supercupa Națională: campioana D1 și câștigătoarea Cupei Naționale din sezonul precedent; la dublă participă vicecampioana D1. Ziua 1, teren neutru, penalty-uri dacă scorul este egal după 90′. Edițiile necesită clasamentul și rezultatul Cupei Naționale din sezonul precedent. În celelalte țări rezultatul Supercupei este simulat determinist.','National Super Cup: previous season D1 champion and National Cup winner; league runner-up if the same club wins both. Day 1, neutral venue, penalties after a tied 90 minutes. Editions require the previous league standings and National Cup result. In other countries the Super Cup result is simulated deterministically.'));
 if(x.league)return notice(x.youth?tr('U20 folosește etapele campionatului activ. Clasamentul se calculează numai din rezultatele U20 înregistrate; nu există promovări sau calificări continentale U20 separate.','U20 follows active league rounds. Standings use recorded U20 results only; there are no separate U20 promotions or continental berths.'):tr('Tur-retur. 3 puncte la victorie, 1 la egal. Departajare: puncte, golaveraj, goluri marcate, ID stabil. Promovările și retrogradările urmează regulile piramidei. Locurile continentale provin din D1; în edițiile cu guvernanță .30, câștigătoarea Cupei Naționale europene primește un loc în Cupa Federațiilor dacă nu este deja eligibilă pentru Liga de Elită. Cotele rămân fixe.','Home and away. Three points for a win, one for a draw. Tie-break: points, goal difference, goals scored, stable ID. Promotion/relegation follow pyramid rules. Continental berths come from D1; in editions with .30 governance, the European National Cup winner earns a Federations Cup berth unless already eligible for the Elite League. Quotas remain fixed.'));
 const governed=s?.continentalGovernanceFromSeason!==undefined&&x.year>=s.continentalGovernanceFromSeason&&['elite','federation','horizon','regional'].includes(k),size=governed?C.editionCount(s,k,x.year,region):k==='super'?2:k==='regional'?4:8,rule=k==='national'?tr('Opt cluburi din piramida asociației proprii; clubul managerului participă în fiecare sezon.','Eight clubs from the career association pyramid; the managed club takes part each season.'):k==='super'?tr('Supercupa Europei: câștigătoarele Ligii de Elită și Cupei Federațiilor. Nu este Supercupa Națională.','European Super Cup: Elite League and Federations Cup winners. Not a National Super Cup.'):k==='world'?tr('Format istoric: opt cluburi. În edițiile cu guvernanță mondială .32 este înlocuit de Intercontinentală și Mondialul Cluburilor.','Historical format: eight clubs. In .32 global-governance editions it is replaced by the Intercontinental and Club World Championship.'):tr('Acces prin D1 și, pentru asociația europeană proprie din edițiile .30, prin Cupa Națională către Cupa Federațiilor. Tragerea rămâne limitată la formatul curent.','Access through D1 and, for the career European association in .30 editions, through the National Cup to the Federations Cup. Draw remains limited to the current tournament size.');
 return notice(governed?tr(`Ediția S${x.year}: toate locurile din clasamentele finale S${x.year-1}, inclusiv ruta prin cupă pentru asociația europeană proprie. Tur preliminar dacă numărul cluburilor nu este o putere a lui 2; ${s.calendarGovernanceFromSeason&&x.year>=s.calendarGovernanceFromSeason?'acces direct prioritar după poziția de calificare, capi de serie în primul tur':'acces direct prin tragere egală pentru toți'}, fără scor fictiv. Ferestre comune după Cupa Națională.`, `Season ${x.year} edition: every berth from final standings of S${x.year-1}, including the cup route in the managed European association. Preliminary round for non-power-of-two fields; ${s.calendarGovernanceFromSeason&&x.year>=s.calendarGovernanceFromSeason?'byes prioritize qualification position; seeded first round':'byes drawn equally'}, with no fictitious score. Shared slots after the National Cup.`):rule)+notice(tr(`${size} cluburi · turneu după campionat · meci unic · la egalitate după 90′, penalty-uri, fără prelungiri.`,`${size} clubs · post-league tournament · single leg · tied after 90′: penalties, no extra time.`));
}
// UCX-02: preserve the engine's official rank and qualification markers.
function competitionSortRecord(t,rank=null){
 return {rank,name:t.name,p:t.p,w:t.w,d:t.d,l:t.l,gf:t.gf,ga:t.ga,gd:Number.isFinite(t.gf)&&Number.isFinite(t.ga)?t.gf-t.ga:null,pts:t.pts};
}
function competitionStandings(v){if(!v)return competitionUnavailable();if(!v.rows)return notice(competitionSource(v.source))+`<div class="mfw129-clubs">${v.clubs.map(t=>`<div class="r23-event" data-mfw129-club="${esc(t.id)}">${esc(t.name)}</div>`).join('')}</div>`;const started=v.rows.some(t=>t.p>0),zone=i=>v.promotionPlaces&&i<=v.promotionPlaces?'up':v.relegationPlaces&&i>v.rows.length-v.relegationPlaces?'down':(v.berthsFinal?v.confirmedBerths?.some(q=>q.id===v.rows[i-1]?.id):v.qualifications.some(q=>i>=q.from&&i<=q.to))?'qualify':'';
 return `<div class="mfw129-meta">${esc(competitionSource(v.source))} · ${v.clubs.length} ${tr('cluburi','clubs')}${v.complete?' · '+tr('Final','Final'):''}${cc3Legend(v)}</div><div class="r23-table-wrap mfw129-table-wrap" tabindex="0" role="region" aria-label="${tr('Clasament derulabil','Scrollable standings')}"><table class="r23-table" data-mfw-density-table data-mfw-comp-fields="rank,name,p,w,d,l,gf,ga,gd,pts" aria-label="${tr('Clasament','Standings')}"><thead><tr>${['#',tr('Club','Club'),tr('M','P'),tr('V','W'),tr('E','D'),tr('Î','L'),'GM','GP','+/−',tr('Pct','Pts')].map(t=>`<th scope="col">${t==='GM'?tr('GM','GF'):t==='GP'?tr('GP','GA'):t}</th>`).join('')}</tr></thead><tbody>${v.rows.map((t,i)=>`<tr data-mfw129-row="${esc(t.id)}" data-mfw-comp-record="${esc(JSON.stringify(competitionSortRecord(t,started?i+1:null)))}" data-r24106-zone="${started?zone(i+1):''}"${t.id===C.USER?' class="r23-own"':''}><td>${started?i+1:'—'}</td><td>${esc(t.name)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf}</td><td>${t.ga}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('')}</tbody></table></div>`;
}
function competitionFixture(f,clubs,status,showWinner=false){const name=id=>clubs.find(t=>t.id===id)?.name||id,score=status==='played'&&Number.isInteger(f.h)&&Number.isInteger(f.a),displayStatus=status==='played'&&!score?'unavailable':status;return `<div class="mfw129-fixture${[f.home,f.away].includes(C.USER)?' r23-own':''}" data-mfw129-match="${esc(f.home+'|'+f.away)}" data-status="${esc(displayStatus)}"><span title="${esc(name(f.home))}">${esc(name(f.home))}</span><b>${score?`${f.h} – ${f.a}`:status==='live'?tr('LIVE','LIVE'):'—'}</b><span title="${esc(name(f.away))}">${esc(name(f.away))}</span>${score&&f.pen?`<small>${tr('Penalty-uri','Penalties')} ${f.pen.h}–${f.pen.a}</small>`:''}${status==='played'&&showWinner&&f.winner?`<small>${tr('Calificat','Advances')}: ${esc(name(f.winner))}</small>`:''}${displayStatus==='unavailable'?`<small>${tr('Scor neînregistrat','Score not recorded')}</small>`:''}</div>`;}
function competitionLeagueMatches(v,x=null){
 if(!v)return {content:competitionUnavailable()};
 if(!v.rounds?.length)return {content:notice(tr('Programul și scorurile individuale nu sunt disponibile pentru această ediție. Clasamentul sau participanții provin din datele existente.','Individual fixtures and scores are unavailable for this edition. Standings or participants use existing data.'))};
 const rounds=v.rounds,r=Math.max(1,Math.min(rounds.length,competitionCenterState.round??(rounds.find(t=>['live','scheduled'].includes(t.status))?.round||rounds.length))),raw=rounds[r-1],item=x&&x.year<x.now&&raw.status!=='played'?{...raw,status:'unavailable',fixtures:[]}:raw,label={played:tr('Încheiată','Complete'),scheduled:tr('Programată','Scheduled'),live:tr('În desfășurare','In progress'),unavailable:tr('Neînregistrată','Not recorded')}[item.status];
 return {
  controls:`<div class="mfw129-round">${competitionButton('round',r-1,'‹',false,(r===1?'disabled ':'')+'aria-label="'+tr('Etapa anterioară','Previous round')+'"')}<div><b>${tr('Etapa','Round')} ${r}/${rounds.length}</b><small>${label}${item.day?' · '+sportingDate(item.day):''}</small></div>${competitionButton('round',r+1,'›',false,(r===rounds.length?'disabled ':'')+'aria-label="'+tr('Etapa următoare','Next round')+'"')}</div>`,
  content:`<div class="mfw129-meta">${esc(competitionSource(v.source))}</div>${item.fixtures.length?item.fixtures.map(f=>competitionFixture(f,v.clubs,item.status==='live'&&![f.home,f.away].includes(C.USER)?'scheduled':item.status)).join(''):competitionUnavailable()}${item.status!=='unavailable'&&!item.fixtures.some(f=>[f.home,f.away].includes(C.USER))&&['activeLeague','activeYouth'].includes(v.source)?notice(tr('Etapă de repaus pentru clubul tău.','Rest round for your club.')):''}`
 };
}
function competitionLeagueQualification(s,v,x){if(!v)return competitionUnavailable();if(v.youth)return competitionRules(s,x);const n=v.clubs.length,started=v.rows?.some(r=>r.p>0),positions=(from,to)=>v.rows&&started?v.rows.slice(from-1,to).map(t=>esc(t.name)).join(' · '):tr('Nedeterminat','Undetermined'),status=!v.rows?tr('Clasament indisponibil','Standings unavailable'):v.complete?tr('Poziții finale · eligibilitate','Final positions · eligibility'):tr('Poziții provizorii · nu calificări confirmate','Provisional positions · not confirmed qualification'),zone=(name,from,to,kind='qualify')=>cc3Zone(name,from,to,n,positions(from,to),status,kind);
 return `<div class="mfw129-meta">${esc(competitionSource(v.source))}</div>${v.promotionPlaces?zone(tr('Promovare','Promotion'),1,v.promotionPlaces,'up'):''}${v.relegationPlaces?zone(tr('Retrogradare','Relegation'),n-v.relegationPlaces+1,n,'down'):''}${v.berthsFinal?v.confirmedBerths.filter(q=>v.qualifications.some(z=>z.kind===q.kind)).map(q=>`<div class="r23-event mfw129-berth"><b>${esc(cupName(q.kind,C.competitionRegion(v.country)))}</b><span>${esc(domesticClubName(q.id))}</span><small>${q.source==='nationalCup'?tr('Câștigătoarea Cupei Naționale','National Cup winner'):tr('Loc D1','D1 position')+' '+q.rank} · ${tr('Eligibilitate confirmată','Confirmed eligibility')}</small></div>`).join(''):v.qualifications.map(q=>zone(cupName(q.kind,C.competitionRegion(v.country)),q.from,q.to)).join('')}${!v.promotionPlaces&&!v.relegationPlaces&&!v.qualifications.length?notice(tr('Nu există locuri de acces în această divizie în datele disponibile.','No access berths in this division in available data.')):''}${v.qualifications.length?notice(s.continentalGovernanceFromSeason!==undefined&&v.season+1>=s.continentalGovernanceFromSeason?tr(`Locurile finale S${v.season} se folosesc pentru ediția continentală S${v.season+1}; tragerea stabilește adversarul și accesul direct, nu elimină vreun eligibil.`,`Final S${v.season} berths feed the S${v.season+1} continental edition; the draw determines opponents and byes, never excludes eligible clubs.`):tr('Locurile D1 reprezintă eligibilitate. Participanții externi sunt confirmați numai prin tragerea și înscrierea turneului; nu toate asociațiile încap în formatul redus.','D1 berths represent eligibility. Foreign entrants are confirmed only by the actual draw; not all associations fit the reduced format.')):''}`;
}
function domesticClubName(id){return id===C.USER?C.user(current.state).name:cat.forCareer(current.state).flatMap(c=>c.divisions.flatMap(d=>d.clubs)).find(t=>t.id===id)?.name||id;}
function competitionCupRecords(s,x){if(x.planned)return [];return C.competitionWorldCups(s,x.kind,x.year,x.r,x.code);}
function competitionCupAction(s,x){if(x.year!==x.now||x.planned||['national','national-super'].includes(x.kind)&&x.code!==s.country||x.level==='continental'&&x.r!==C.competitionRegion(s.country))return '';const c=s.world?.current;if(c&&(c.kind||'world')===x.kind&&c.status!=='complete')return button('tab',tr('Deschide meciul','Open match'),true,'data-r23-tab="match" data-mfw-cx1-cup-action');if(C.worldNavigation(s).next.includes(x.kind))return button('cup-open',tr('Joacă competiția','Play competition'),true,`data-r23-kind="${esc(x.kind)}" data-mfw-cx1-cup-action`);return '';}
// Expanded brackets keep a single round on screen, with explicit bye access.
function competitionCupRoundPage(v,matches){const count=v.rounds.length+(v.draw.length?1:0);if(!count)return competitionUnavailable();const n=Math.max(1,Math.min(count,competitionCenterState.round??count)),played=n<=v.rounds.length,rows=played?v.rounds[n-1]:v.draw,label=stageName(n-1,v.clubs.length,v.kind);return `<div class="mfw129-round" data-mfw131-round="${n}">${competitionButton('round',n-1,'‹',false,(n===1?'disabled ':'')+'aria-label="'+tr('Turul anterior','Previous round')+'"')}<div><b>${esc(label)} · ${n}/${count}</b><small>${played?tr('Încheiat','Complete'):tr('Tragere confirmată','Confirmed draw')}${v.days?.[n-1]?' · '+sportingDate(v.days[n-1]):''}</small></div>${competitionButton('round',n+1,'›',false,(n===count?'disabled ':'')+'aria-label="'+tr('Turul următor','Next round')+'"')}</div>${rows.map(f=>competitionFixture(f,v.clubs,played?'played':v.status==='live'&&[f.home,f.away].includes(C.USER)?'live':'scheduled',played&&!matches&&(v.kind!=='club-world'||n>3))).join('')}`;}
function cc3Stages(v,allPending=false){
 const start=v.kind==='club-world'?3:0,total=v.kind==='club-world'?7:Math.ceil(Math.log2(Math.max(2,v.clubs.length))),rounds=v.rounds||[],draw=v.draw||[],out=[];
 for(let i=start;i<rounds.length;i++)out.push({index:i,status:'played',rows:rounds[i]||[]});
 if(draw.length&&rounds.length>=start)out.push({index:rounds.length,status:'confirmed',rows:draw});
 const next=Math.max(start,rounds.length+(draw.length?1:0));
 if(v.status!=='complete'&&next<total&&rounds.length+(draw.length?1:0)>=start){for(let i=next;i<(allPending?total:next+1);i++)out.push({index:i,status:'pending',rows:[]});}
 return out;
}
function cc3Bracket(v,x){
 const embedded=x?.embedded===true,all=cc3Stages(v,embedded);
 if(!all.length)return notice(tr('Tabloul eliminatoriu nu este încă disponibil în această ediție.','The knockout bracket is not available in this edition.'));
 const maxStart=Math.max(0,all.length-3),start=Math.max(0,Math.min(maxStart,Number.isSafeInteger(x.bracketStart)?x.bracketStart:maxStart)),stages=embedded?all:all.slice(start,start+3);
 const compact=Number(root.innerWidth)>0&&root.innerWidth<1024,step=compact?(embedded?50:58):72,cardH=compact?(embedded?46:52):64,colW=compact?(embedded?140:148):200,gap=compact?14:24,head=compact&&embedded?34:38,height=head+Math.max(1,...stages.map(s=>s.rows.length))*step+4,width=stages.length*colW+(stages.length-1)*gap;
 const layout=stages.map((s,i)=>({...s,x:i*(colW+gap),cards:s.rows.map((f,j)=>({f,y:head+(height-head-s.rows.length*step)/2+j*step}))}));
 const names=new Map(v.clubs.map(t=>[t.id,t.name])),name=id=>names.get(id)||id;
 const paths=layout.slice(0,-1).flatMap((a,i)=>{const b=layout[i+1];if(a.status!=='played'||b.index!==a.index+1)return [];return a.cards.flatMap(c=>{const winner=c.f.winner;if(!winner)return [];const target=b.cards.find(d=>[d.f.home,d.f.away].includes(winner));if(!target)return [];const x1=a.x+colW,y1=c.y+cardH/2,x2=b.x,y2=target.y+cardH/2,mid=(x1+x2)/2;return [`<path data-mfw-cc3-edge="${esc(winner)}" d="M${x1} ${y1} H${mid} V${y2} H${x2}" fill="none" stroke="currentColor" stroke-width="1.5"/>`];});}).join('');
 const status=s=>s.status==='played'?tr('Încheiat','Complete'):s.status==='confirmed'?tr('Tragere confirmată','Confirmed draw'):tr('Tur neconfirmat','Unconfirmed round');
 const card=(s,c)=>{const f=c.f,scored=s.status==='played'&&Number.isInteger(f.h)&&Number.isInteger(f.a),win=s.status==='played'?f.winner:null,own=[f.home,f.away].includes(C.USER);
  const team=(id,n)=>`<span class="mfw-cc3-team"${id===win?' data-mfw-cc3-winner="true"':''}><span data-ax11-cup-club="${esc(id)}" title="${esc(name(id))}">${id===win?'✓ ':''}${esc(name(id))}</span><b>${scored?n:'—'}</b></span>`;
  return `<div class="mfw-cc3-tie${own?' r23-own':''}" data-mfw129-match="${esc(f.home+'|'+f.away)}" data-status="${s.status==='played'?(scored?'played':'unavailable'):v.status==='live'&&own?'live':'scheduled'}" style="top:${c.y}px;left:${s.x}px;width:${colW}px;height:${cardH}px">${team(f.home,f.h)}${team(f.away,f.a)}${scored&&f.pen?`<small>${tr('Pen.','Pens')} ${f.pen.h}–${f.pen.a}</small>`:s.status==='confirmed'?`<small>${status(s)}</small>`:!scored?`<small>${tr('Scor neînregistrat','Score not recorded')}</small>`:''}</div>`;
 };
 const columns=layout.map(s=>`<div class="mfw-cc3-stage-head" data-mfw-cc3-stage="${s.index+1}" data-mfw-cc3-stage-status="${s.status}" style="left:${s.x}px;width:${colW}px"><b>${esc(stageName(s.index,v.clubs.length,v.kind))}</b><small>${esc(status(s))}</small></div>${s.cards.map(c=>card(s,c)).join('')}${!s.cards.length?`<div class="mfw-cc3-pending" style="left:${s.x}px;top:${head+(height-head-cardH)/2}px;width:${colW}px;height:${cardH}px">${s.status==='pending'?tr('Adversari de stabilit','Opponents to be determined'):tr('Meciuri neînregistrate','Matches not recorded')}</div>`:''}`).join('');
 const pager=maxStart&&!embedded?`<div class="mfw-cc3-stage-nav">${competitionButton('bracket-window',start-1,'‹',false,(start===0?'disabled ':'')+`aria-label="${tr('Tururi anterioare','Earlier rounds')}"`)}<b>${tr('Tururi','Rounds')} ${stages[0].index+1}–${stages.at(-1).index+1}</b>${competitionButton('bracket-window',start+1,'›',false,(start===maxStart?'disabled ':'')+`aria-label="${tr('Tururi următoare','Later rounds')}"`)}</div>`:'';
 return `${pager}<div class="mfw-cc3-bracket-scroll" tabindex="0" role="region" aria-label="${tr('Tablou eliminatoriu derulabil','Scrollable knockout bracket')}"><div class="mfw-cc3-bracket" data-mfw-cc3-bracket data-first-round="${stages[0].index+1}" style="width:${width}px;height:${height}px"><svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true">${paths}</svg>${columns}</div></div>`;
}
function globalGroupTables(v){
 const groups=v.groups||[];
 if(!groups.length)return competitionUnavailable();
 return `<div class="mfw-cc3-group-grid">${groups.map((rows,i)=>{const final=v.rounds.length>=3&&rows.length===4&&rows.every(t=>t.p>=3);
 return `<section class="mfw132-group" data-mfw132-group="${i}"><h3>${tr('Grupa','Group')} ${String.fromCharCode(65+i)} <small>${final?tr('Finală','Final'):tr('Provizorie','Provisional')}</small></h3><table class="r23-table" data-mfw-comp-fields="name,p,w,d,l,gd,pts"><thead><tr><th>${tr('Club','Club')}</th><th>${tr('M','P')}</th><th>${tr('V','W')}</th><th>${tr('E','D')}</th><th>${tr('Î','L')}</th><th>+/−</th><th>${tr('Pct','Pts')}</th></tr></thead><tbody>${rows.map((t,j)=>`<tr class="${t.id===C.USER?'r23-own':''}" data-ax11-group-club="${esc(t.id)}" data-mfw-comp-record="${esc(JSON.stringify(competitionSortRecord(t,rows.some(q=>q.p>0)?j+1:null)))}" data-qualified="${final&&j<2}" data-provisional="${!final&&rows.some(q=>q.p>0)&&j<2}"><td title="${esc(t.name)}">${final&&j<2?'✓ ':''}${esc(t.name)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('')}</tbody></table></section>`;}).join('')}</div><small class="mfw-cc3-caption">${tr('Marcajul ✓ indică o calificare confirmată după încheierea grupei.','A ✓ marks confirmed qualification after the group is complete.')}</small>`;
}
function cc3CupVisual(v,x){
 if(v.kind!=='club-world'||!v.groups?.length)return cc3Bracket(v,x);
 const knockout=x.cupPhase==='knockout';
 return `<div class="mfw-cc3-phase">${competitionButton('cup-phase','groups',tr('Grupe','Groups'),!knockout)}${competitionButton('cup-phase','knockout',tr('Eliminatorii','Knockout'),knockout)}</div>${knockout?cc3Bracket(v,x):globalGroupTables(v)}`;
}
function cc3Legend(v){
 const entries=[];
 if(v.promotionPlaces)entries.push(['up',tr('Promovare','Promotion')+' 1–'+v.promotionPlaces]);
 if(v.qualifications?.length)entries.push(['qualify',v.berthsFinal?tr('Eligibilitate confirmată','Confirmed eligibility'):tr('Locuri internaționale','International places')]);
 if(v.relegationPlaces)entries.push(['down',tr('Retrogradare','Relegation')+' '+(v.clubs.length-v.relegationPlaces+1)+'–'+v.clubs.length]);
 return entries.length?`<span class="mfw-cc3-legend">${entries.map(([key,label])=>`<span data-mfw-cc3-zone="${key}">${esc(label)}</span>`).join('')}</span>`:'';
}
function cc3Zone(name,from,to,n,clubs,status,kind){
 const count=Math.max(1,n),a=Math.max(0,Math.min(1,(from-1)/count)),b=Math.max(a,Math.min(1,to/count));
 return `<div class="r23-event mfw129-berth mfw-cc3-berth" data-mfw-cc3-zone="${kind}"><div class="mfw-cc3-berth-head"><b>${esc(name)}</b><span>${from}–${to}</span></div><div class="mfw-cc3-zone-track" aria-hidden="true"><i style="left:${a*100}%;width:${(b-a)*100}%"></i></div><span>${clubs}</span><small>${esc(status)}</small></div>`;
}
function cc3RulesDisclosure(s,x){
 return `<details class="mfw-cc3-rules"><summary>${tr('Regulamentul competiției','Competition rules')}</summary>${competitionRules(s,x)}</details>`;
}
function cc4CupMatchContent(v,x){
 const count=v.rounds.length+(v.draw.length?1:0),requested=Number.isSafeInteger(x.round)&&x.round>0;
 if(!count)return competitionUnavailable();
 if(requested&&x.round>count)return notice(tr('Turul selectat nu este înregistrat pentru această ediție.','The selected round is not recorded for this edition.'));
 if(requested||v.sourceSeason!==undefined&&v.clubs.length>8)return competitionCupRoundPage(v,true);
 return v.rounds.map((rs,i)=>`<h3>${stageName(i,v.clubs.length,v.kind)}${v.days?.[i]?' · '+sportingDate(v.days[i]):''}</h3>${rs.map(f=>competitionFixture(f,v.clubs,'played')).join('')||competitionUnavailable()}`).join('')+(v.draw.length?`<h3>${stageName(v.rounds.length,v.clubs.length,v.kind)} · ${tr('Tragere confirmată','Confirmed draw')}</h3>${v.draw.map(f=>competitionFixture(f,v.clubs,v.status==='live'&&[f.home,f.away].includes(C.USER)?'live':'scheduled')).join('')}`:'');
}
function competitionCupRows(s,x,records,matches=false){const action=competitionCupAction(s,x);if(x.planned)return competitionRules(s,x);if(!records.length)return action+competitionEmptyEdition(s,x)+cc3RulesDisclosure(s,x);return records.map((v,i)=>`<section class="mfw129-cup-record" data-mfw129-source="${esc(v.source)}"><div class="mfw129-meta mfw-cx1-cup-meta"><span>${esc(competitionSource(v.source))} · ${v.clubs.length} ${tr('cluburi','clubs')} · S${v.season}</span>${i===0?action:''}</div>${v.winner?`<div class="mfw-cc3-champion"><b data-ax11-cup-club="${esc(v.winner)}">🏆 ${esc(cupTeamName(v.clubs,v.winner))}</b><small>${tr('Câștigător','Winner')}</small></div>`:''}${v.byes?.length?`<details class="r23-note"><summary>${s.calendarGovernanceFromSeason&&v.season>=s.calendarGovernanceFromSeason&&(v.kind==='intercontinental'||['elite','federation','horizon','regional'].includes(v.kind))?tr('Acces direct · capi de serie','Seeded first-round byes'):tr('Acces direct după tragere','Drawn first-round byes')} · ${v.byes.length}</summary>${v.byes.map(id=>`<div data-ax11-cup-club="${esc(id)}">${esc(cupTeamName(v.clubs,id))}</div>`).join('')}</details>`:''}${matches?cc4CupMatchContent(v,x):cc3CupVisual(v,x)}</section>`).join('');}
function competitionCupQualification(s,x,records){
 if(!records.length&&(x.kind==='national-super'&&x.year===1||x.kind==='club-world'&&C.globalActive(s,x.year)&&!C.worldEdition(s,x.year)||x.year===x.now&&['super','intercontinental','club-world'].includes(x.kind)&&!x.planned))return competitionEmptyEdition(s,x)+cc3RulesDisclosure(s,x);
 if(x.year===1&&records.some(v=>v.source==='inauguralContinental'||v.qualificationMode==='initialRating')){
  const v=records.find(v=>v.source==='inauguralContinental'||v.qualificationMode==='initialRating'),own=v.clubs.filter(t=>t.country===x.code),shown=own;
  return notice(tr('S1: cotele inițiale sunt atribuite folosind ratingurile de start, fără un sezon S0 fictiv. Din S2, calificările se bazează pe clasamentele finale ale sezonului precedent.','S1: inaugural berths use initial club ratings, not a fictional S0. From S2, qualification uses previous-season final standings.'))+
   `<h3>${esc(countryLabel(x.country))} · S1 · ${shown.length} ${tr('cluburi','clubs')}</h3>${shown.map(t=>`<div class="r23-event mfw129-berth"><b>${esc(t.name)}</b><span>${esc(countryLabel(cat.countries.find(c=>c.code===t.country)))} · ${tr('Loc inițial','Initial rank')} ${t.rank||'—'}</span><small>${tr('Sursă: rating inițial','Source: initial rating')}</small></div>`).join('')}`+cc3RulesDisclosure(s,x);
 }
 if(x.kind==='national'&&x.code!==s.country&&records.some(v=>['scheduledNational','worldNationalLive','worldNationalArchive'].includes(v.source)))
  return notice(tr('Cupa Națională: opt participante din piramida țării, extrase determinist din toate diviziile. Rezultatele AI apar numai după data meciului.','National Cup: eight entrants deterministically drawn from all tiers. AI results appear only after matchday.'))+
    records.map(v=>v.clubs.map(t=>`<div class="r23-event"><b>${esc(t.name)}</b></div>`).join('')).join('');
if(x.kind==='intercontinental'||x.kind==='club-world'){const q=C.competitionWorldQualification(s,x.kind,x.year);return (q?`<h3>${tr('Calificări confirmate','Confirmed qualification')} · S${q.fromSeason}–S${q.season}</h3>${q.entries.map(t=>`<div class="r23-event mfw129-berth" data-mfw132-qualified="${esc(t.id)}"><b>${esc(t.name)}</b><span>${esc(competitionRegionName(t.region))} · ${tr('Loc','Rank')} ${t.rank}</span><small>${t.titles?tr('Campion continental','Continental champion')+' S'+t.championSeasons.join(', S'):tr('Clasament multianual','Multi-year ranking')} · ${t.points} ${tr('pct','pts')}</small></div>`).join('')}${x.kind==='club-world'?Object.entries(q.rankings).map(([r,rows])=>`<details data-mfw132-ranking="${r}"><summary>${esc(competitionRegionName(r))} · ${tr('Clasament multianual','Multi-year ranking')} (${rows.length})</summary>${rows.map(t=>`<div class="r23-event">${t.rank}. ${t.qualified?'✓ ':''}${esc(t.name)} · ${t.titles} ${tr('titluri','titles')} · ${t.points} ${tr('pct','pts')}</div>`).join('')}</details>`).join(''):''}`:competitionUnavailable())+competitionCupAction(s,x)+cc3RulesDisclosure(s,x);}if(x.planned)return competitionRules(s,x);let out='';if(x.kind==='national'&&x.code===s.country&&s.domesticGovernanceFromSeason!==undefined&&x.year>=s.domesticGovernanceFromSeason){const winner=records.find(r=>r.winner)?.winner,berth=winner&&(s.inauguralWorldVersion===1?C.continentalBerths(s,s.country,x.year+1)?.entries:C.domesticBerths(s,x.year))?.find(b=>b.id===winner);if(winner&&berth)out+=notice(`${domesticClubName(winner)} · ${cupName(berth.kind,C.competitionRegion(s.country))} · ${berth.source==='nationalCup'?tr('calificare prin Cupa Națională','National Cup route'):tr('eligibilitate prin D1','D1 eligibility')}`);else if(C.competitionRegion(s.country)==='EU')out+=notice(tr('Locul prin cupă se confirmă după încheierea turneului.','Cup berth is confirmed after the tournament concludes.'));}if(x.kind==='national-super'){const source=records.find(v=>v.domesticSources)?.domesticSources;if(source)out+=notice(tr('Campioana D1: ','D1 champion: ')+domesticClubName(source.champion)+' · '+tr('Câștigătoarea Cupei: ','Cup winner: ')+domesticClubName(source.cupWinner)+' · '+tr('Adversar: ','Opponent: ')+domesticClubName(source.challenger)+' · S'+source.season);}if(x.level==='continental'&&x.kind!=='super'&&s.continentalGovernanceFromSeason!==undefined&&x.year>=s.continentalGovernanceFromSeason){const v=C.continentalBerths(s,x.code,x.year),pool=C.continentalPool(s,x.r,x.kind,x.year),entries=v?.entries.filter(q=>q.kind===x.kind)||[];out+=`<h3>${esc(countryLabel(x.country))} · S${x.year-1} → S${x.year}</h3><div class="mfw129-meta" data-mfw131-pool>${pool.length} ${tr('participanți eligibili în regiune','eligible regional entrants')}</div>${entries.map(b=>`<div class="r23-event mfw129-berth" data-mfw131-berth="${esc(b.id)}"><b>${esc(b.name)}</b><span>${b.source==='nationalCup'?tr('Câștigătoarea Cupei Naționale','National Cup winner'):tr('Loc D1','D1 position')+' '+b.rank}</span><small>${tr('Calificare confirmată · S','Confirmed qualification · S')}${x.year}</small></div>`).join('')||competitionUnavailable()}`;}else if(x.level==='continental'&&x.kind!=='super'){const top=C.competitionLeague(s,x.code,x.year,1),slot=C.qualificationSlots(x.code,true,s).find(q=>q.kind===x.kind);out+=`<h3>${esc(countryLabel(x.country))} · D1</h3>${slot?notice(tr('Locuri eligibile: ','Eligible positions: ')+slot.from+'–'+slot.to):competitionUnavailable()}${top?competitionLeagueQualification(s,{...top,qualifications:top.qualifications.filter(q=>q.kind===x.kind),promotionPlaces:0,relegationPlaces:0},x):competitionUnavailable()}`;}
 if(records.length)out+=records.map(v=>`<section class="mfw129-cup-record"><h3>${esc(competitionSource(v.source))} · ${tr('Participanți confirmați','Confirmed entrants')}</h3>${v.clubs.map(t=>`<div class="r23-event"><b>${esc(t.name)}</b> · ${esc(cat.countries.some(c=>c.code===t.country)?countryLabel(cat.countries.find(c=>c.code===t.country)):t.country||'—')}${t.rank?' · '+tr('Loc','Position')+' '+t.rank:''}${t.qualification==='nationalCup'?' · '+tr('Cupa Națională','National Cup'):''}</div>`).join('')}${v.qualificationSources.length?`<h3>${tr('Surse de calificare','Qualification sources')}</h3>${v.qualificationSources.map(q=>`<div class="r23-event">${esc(cupName(q.kind,q.region))} · ${esc(q.name||q.winner)}</div>`).join('')}`:''}</section>`).join('');else out+=notice(tr('Nu există încă o tragere înregistrată pentru ediția selectată.','No recorded draw for the selected edition yet.'));return out+competitionCupAction(s,x)+cc3RulesDisclosure(s,x);}
function competitionStats(v,records){let out='';if(v?.rows?.some(r=>r.p)){const m=v.rows.reduce((a,t)=>a+t.p,0)/2,g=v.rows.reduce((a,t)=>a+t.gf,0),d=v.rows.reduce((a,t)=>a+t.d,0)/2;out+=`<div class="mfw129-kpis"><div>${tr('Meciuri','Matches')}<b>${m}</b></div><div>${tr('Goluri','Goals')}<b>${g}</b></div><div>${tr('Egaluri','Draws')}<b>${d}</b></div></div>`;}if(records?.length)out+=records.map(r=>{const fs=r.rounds.flat().filter(f=>Number.isInteger(f.h)&&Number.isInteger(f.a));if(!fs.length)return `<h3>${esc(competitionSource(r.source))}</h3>${notice(tr('Statistici de meci neînregistrate','Match statistics not recorded'))}`;return `<h3>${esc(competitionSource(r.source))}</h3><div class="mfw129-kpis"><div>${tr('Meciuri înregistrate','Recorded matches')}<b>${fs.length}</b></div><div>${tr('Goluri','Goals')}<b>${fs.reduce((a,f)=>a+f.h+f.a,0)}</b></div><div>${tr('Decise la penalty-uri','Shootouts')}<b>${fs.filter(f=>f.pen).length}</b></div></div>${fs.length<r.rounds.flat().length?notice(tr('Totaluri parțiale: unele scoruri nu sunt înregistrate.','Partial totals: some scores are not recorded.')):''}`;}).join('');const groups=v?[{players:v.players,scope:v.playerScope}]:records?.map(r=>({players:r.players,scope:'managedCup'}))||[];for(const g of groups){if(!g.players)continue;out+=`<h3>${tr('Statistici individuale · doar clubul managerului','Player stats · managed club only')}</h3>${g.players.slice().sort((a,b)=>b.goals-a.goals||b.minutes-a.minutes||a.id.localeCompare(b.id)).map(p=>`<div class="r23-event"><b>${esc(C.playerDisplayName(p.name))}</b> · ${p.goals} ${tr('goluri','goals')} · ${p.apps} ${tr('meciuri','matches')} · ${p.minutes}′</div>`).join('')||competitionUnavailable()}`;}return out+notice(tr('Pasele decisive, clasamentele globale ale marcatorilor și statisticile individuale neînregistrate nu sunt estimate.','Assists, global scorers and unrecorded player statistics are not estimated.'));}
function competitionHistory(s,x){if(x.planned)return competitionRules(s,x);if(x.league){const years=Array.from({length:x.now-x.first},(_,i)=>x.now-1-i),rows=years.flatMap(y=>{if(x.youth){const h=s.academyEvolution?.history.find(r=>r.season===y&&x.code===s.country);if(!h)return [];const v=C.competitionLeague(s,x.code,y,h.tier,true);return v?.rows?.length?[{y,tier:h.tier,name:v.rows[0].name}]:[];}const v=C.leagueView(s,x.code,y,x.tier,true);return v?.rows?.length?[{y,tier:x.tier,name:v.rows[0].name}]:[];});return `<h3>${tr('Ediții arhivate','Archived editions')}</h3>${rows.map(r=>`<div class="r23-event mfw129-history-row"><span>S${r.y} · D${r.tier} · ${esc(r.name)}</span>${competitionButton('history-year',r.y,tr('Deschide','Open'))}</div>`).join('')||competitionUnavailable()}${x.code===s.country&&!x.youth?history(s):''}`;}
 const years=Array.from({length:x.now-x.first+1},(_,i)=>x.now-i);return `<section id="r24121-cup-history"><h3>${tr('Ediții înregistrate','Recorded editions')}</h3>${years.flatMap(y=>competitionCupRecords(s,{...x,year:y}).map(r=>`<div class="r23-event mfw129-history-row" data-r24121-cup-season="${y}" data-r24121-cup-kind="${esc(x.kind)}"><span>S${y} · ${esc(r.winner?cupTeamName(r.clubs,r.winner):tr('În curs','In progress'))} · ${esc(competitionSource(r.source))}</span>${competitionButton('history-year',y,tr('Deschide','Open'))}</div>`)).join('')||competitionUnavailable()}</section>`;}
function competitionOverview(s,x,v,records){if(x.planned)return competitionRules(s,x);let out=competitionRules(s,x);if(v){out+=`<h3>${tr('Participanți','Participants')} (${v.clubs.length})</h3>${v.clubs.map(t=>`<div class="r23-event" data-mfw129-club="${esc(t.id)}">${esc(t.name)}</div>`).join('')}`;if(v.source==='activeLeague'){const o=C.overview(s);out=`<section id="r24101-table"><h3>${tr('Situație și obiectiv','Position & target')}</h3><div class="mfw129-kpis"><div>${tr('Poziție','Position')}<b>${o.rank??'—'}/${v.clubs.length}</b></div><div>${tr('Obiectiv','Target')}<b>${o.targetRank}</b></div><div>${tr('Meciuri rămase','Matches left')}<b>${o.remaining}</b></div>${o.gap===null?'':`<div>${tr('Diferență de puncte','Points gap')}<b>${o.gap>0?'+':''}${o.gap}</b></div>`}</div></section>`+out;}}else if(records?.length)out+=records.map(r=>`<section class="mfw129-cup-record"><h3>${esc(competitionSource(r.source))} · ${tr('Participanți','Participants')} (${r.clubs.length})</h3>${r.clubs.map(t=>`<div class="r23-event" data-ax11-cup-club="${esc(t.id)}">${esc(t.name)}</div>`).join('')}</section>`).join('');return out;}
// Competition timeline uses recorded editions and shared sporting dates only.
// CC2: visual presentation of existing sporting dates; never advance the game from calendar navigation.
function cc4CupFixtureKey(kind,f){return JSON.stringify([kind,f.home,f.away]);}
function cc4CupRoundMap(s,year){
 const active=s.world?.current,history=(s.world?.history||[]).filter(h=>h.season===year),out=new Map();
 for(const h of [...history,...(active?.season===year?[active]:[])])for(const [i,rs] of (h.rounds||[]).entries())for(const f of rs){
  if([f.home,f.away].includes(C.USER))out.set(cc4CupFixtureKey(h.kind||'world',f),i+1);
 }
 if(active?.season===year&&['ready','live'].includes(active.status)){
  const f=C.cupFixture(s);if(f&&[f.home,f.away].includes(C.USER))out.set(cc4CupFixtureKey(active.kind||'world',f),active.rounds.length+1);
 }
 return out;
}
function cc4CalendarDestination(status,round){
 const view=status==='reserved'?'qual':['archived','unavailable'].includes(status)?'table':'matches';
 return {view,round:view==='matches'&&Number.isSafeInteger(round)&&round>0?round:null};
}
function cc2OwnEvents(s){
 const clock=C.calendarClock(s),region=C.competitionRegion(s.country),cup=s.world?.current,year=C.seasonNumber(s);
 const history=(s.world?.history||[]).filter(h=>h.season===year);
 const names=new Map([...s.teams,...(s.journey?.inactive||[]),...history.flatMap(h=>h.entrants||[]),...(cup?.teams||[])].map(t=>[t.id,t.name]));
 const own=f=>!!f&&[f.home,f.away].includes(C.USER);
 const cupRounds=cc4CupRoundMap(s,year);
 const terminal=new Set(history.filter(h=>(h.entrants||h.teams||[]).some(t=>t.id===C.USER)).map(h=>h.kind||'world'));
 if(cup?.season===year){
  const last=cup.rounds.flatMap((rs,i)=>rs.filter(own).map(f=>({f,i}))).at(-1);
  if(cup.status==='complete'||(last&&(cup.kind!=='club-world'||last.i>=3)&&last.f.winner&&last.f.winner!==C.USER))terminal.add(cup.kind||'world');
 }
 return C.calendar(s).flatMap(f=>{
  const league=f.competition==='league',kind=league?'senior':f.kind||'world',fixture=own(f.fixture)?f.fixture:null;
  if(f.fixture&&!fixture)return [];
  if(!fixture&&!league&&(f.status!=='scheduled'||terminal.has(kind)||f.day<clock.day))return [];
  const home=fixture?.home===C.USER,opponent=fixture&&(home?fixture.away:fixture.home);
  const title=fixture?(names.get(opponent)||opponent):league?tr('Etapă de repaus','Rest round'):tr('Adversar de stabilit','Opponent to be determined');
  const label=league?tr('Campionat','League')+' · '+tr('Etapa','Round')+' '+f.round:competitionLabel(kind,region);
  const result=f.result,scored=fixture&&result&&Number.isInteger(result.h)&&Number.isInteger(result.a);
  const liveMatch=fixture&&f.status==='current'&&f.day===clock.day?(league&&['live','half'].includes(s.phase)?s.match:!league&&cup?.kind===kind&&cup.status==='live'?cup.match:null):null;
  const status=!fixture?(league?'rest':'reserved'):scored?'played':liveMatch?'live':f.status==='played'?'unavailable':'scheduled';
  const score=scored?(home?result.h+'–'+result.a:result.a+'–'+result.h):liveMatch?M.minute(liveMatch)+'′':'—';
  const pen=scored&&result.pen?tr('pen. ','pens ')+(home?result.pen.h+'–'+result.pen.a:result.pen.a+'–'+result.pen.h):'';
  const outcome=scored?(result.winner?result.winner===C.USER?'W':'L':result.h===result.a?'D':(home?result.h>result.a:result.a>result.h)?'W':'L'):'';
  return [{id:f.id,day:f.day,seasonDay:f.seasonDay,kind,region,year,round:league?f.round:fixture?cupRounds.get(cc4CupFixtureKey(kind,fixture))??null:null,title,label:label+(fixture?' · '+fixtureLocation(!league,home):''),status,score,pen,outcome,fixture:!!fixture}];
 }).sort((a,b)=>a.day-b.day);
}
function cc2GlobalEvents(s,x){
 const now=C.seasonNumber(s),year=x.year,clock=C.competitionWorldClock(s),span=root.MFWCalendar?.SEASON_DAYS||365,offset=(year-1)*span;
 const official=C.competitionTimeline(s,year);
 // Read only: one selected association and tier, never the whole world at once.
 // Every fixture and played result comes from the same world read model as
 // Table and Matches; absent historic scores remain absent.
 const league=C.competitionWorldLeague(s,x.code,year,x.tier),rounds=league?.rounds||[],step=rounds.length?Math.min(7,Math.max(1,Math.floor(300/rounds.length))):7;
 const leagueOffset=Number.isSafeInteger(s.domesticGovernanceFromSeason)&&year>s.domesticGovernanceFromSeason?5:0;
 const archivedDates=!rounds.length&&year<now?C.competitionWorldLeagueDates(s,x.code,year,x.tier):[];
 const leagueEvents=rounds.length?rounds.map(r=>{
  const day=r.day??offset+1+leagueOffset+(r.round-1)*step;
  return {kind:'league',region:C.competitionRegion(x.code),round:r.round,day,seasonDay:day-offset,status:r.status,matches:r.fixtures.length,country:x.code,tier:x.tier,source:league.source};
 }):archivedDates.length?archivedDates.map(r=>({...r,kind:'league',region:C.competitionRegion(x.code),country:x.code,tier:x.tier,source:league?.source})):x.code===s.country&&x.tier===(year===now?s.tier:s.journey?.history[year-1]?.tier)?official.filter(r=>r.kind==='league').map(r=>({...r,country:x.code,tier:x.tier,source:'domesticArchive'})):[];
 // WLIVE-03: selected association's national cup and inaugural
 // regional cups — not 79 country cups rendered onto one screen.
 const projected=[];
 if(year===1||x.code!==s.country){
  const push=(kind,code,region)=>{
   const rec=C.competitionWorldCups(s,kind,year,region,code).find(v=>['worldNationalLive','worldNationalArchive','scheduledNational','worldNationalSuper','worldSuperArchive','inauguralContinental'].includes(v.source));
   if(!rec)return;
   for(let i=0;i<rec.days.length;i++)projected.push({
    kind,region,country:['national','national-super'].includes(kind)?code:null,round:i+1,day:rec.days[i],seasonDay:rec.days[i]-offset,
    status:rec.rounds[i]?'played':rec.draw.length&&i===rec.rounds.length?'confirmed':'reserved',
    matches:rec.rounds[i]?.length??(i===rec.rounds.length?rec.draw.length:null)
   });
  };
  push('national',x.code,C.competitionRegion(x.code));
  if(x.code!==s.country)push('national-super',x.code,C.competitionRegion(x.code));
  const r=C.competitionRegion(x.code);
  for(const kind of r==='EU'?['elite','federation','horizon','super']:['regional'])push(kind,x.code,r);
 }
 const ordinary=official.filter(r=>r.kind!=='league'&&!(x.code!==s.country&&['national','national-super','youth'].includes(r.kind))&&
  (year!==1||s.inauguralWorldVersion===1||!['national','elite','federation','horizon','regional','super'].includes(r.kind))&&
  !projected.some(p=>p.kind===r.kind&&p.region===r.region));
 return [...ordinary,...projected,...leagueEvents].map(r=>{
  let status=r.status,count=r.matches;
  if(r.kind==='league'&&r.source==='domesticArchive'&&year<now){status='archived';count=null;}
  else if(year<now&&!['played','archived'].includes(status)){status='unavailable';count=null;}
  else if(status==='reserved'&&r.day<clock.day){status='unavailable';count=null;}
  if(['reserved','unavailable','archived'].includes(status))count=null;
  const kind=r.kind==='league'?'senior':r.kind;
  const title=r.kind==='league'?countryLabel(cat.countries.find(c=>c.code===r.country))+' · D'+r.tier:r.kind==='youth'?tr('Campionat U20','U20 league'):competitionLabel(r.kind,r.region)+(r.kind==='regional'?' · '+competitionRegionName(r.region):'');
  return {...r,kind,rawKind:r.kind,year,status,count,title,label:tr('Tur / etapă','Round')+' '+r.round};
 }).sort((a,b)=>a.day-b.day||a.title.localeCompare(b.title));
}
function cc2Window(s,x,events,globalView){
 const now=C.seasonNumber(s),year=globalView?x.year:now,span=root.MFWCalendar?.SEASON_DAYS||365,count=Math.ceil(span/30),offset=(year-1)*span;
 const clock=globalView?C.competitionWorldClock(s):C.calendarClock(s),today=year===now?Math.max(1,Math.min(span,clock.day-offset)):null;
 const settled=globalView&&today!==null&&clock.settled===true;
 const initial=today===null?0:Math.floor((today-1)/30);
 const period=Number.isSafeInteger(x.calendarPeriod)?Math.max(0,Math.min(count-1,x.calendarPeriod)):initial;
 const full=x.calendarFull===null||x.calendarFull===undefined?year<now:!!x.calendarFull;
 const from=full?1:period*30+1,to=full?span:Math.min(span,(period+1)*30);
 const valid=events.filter(r=>Number.isSafeInteger(r.day)&&r.day>offset&&r.day<=offset+span).map(r=>({...r,seasonDay:r.day-offset}));
 return {year,span,count,offset,today,settled,period,full,from,to,valid,shown:valid.filter(r=>r.seasonDay>=from&&r.seasonDay<=to)};
}
function cc2Status(status){
 return ({played:tr('Încheiat','Complete'),live:tr('În joc','In play'),scheduled:tr('Programat','Scheduled'),confirmed:tr('Tragere confirmată','Confirmed draw'),reserved:tr('Fereastră posibilă','Possible window'),rest:tr('Repaus','Rest'),archived:tr('Sezon istoric · fără arhivă de meciuri','Historical season · no match archive'),unavailable:tr('Date neînregistrate','Not recorded')})[status]||tr('Date indisponibile','Unavailable');
}
function cc2Track(w){
 const cells=Array.from({length:w.count},(_,i)=>{
  const a=i*30+1,b=Math.min(w.span,(i+1)*30),rows=w.valid.filter(r=>r.seasonDay>=a&&r.seasonDay<=b),active=rows.some(r=>['scheduled','confirmed','live'].includes(r.status)),done=rows.some(r=>['played','archived'].includes(r.status)),possible=rows.some(r=>r.status==='reserved');
  const state=active&&done?'mixed':active?'scheduled':done?'played':possible?'reserved':'empty';
  return `<span class="mfw-cc2-segment" data-state="${state}" data-selected="${w.full||i===w.period}" title="${esc(tr('Zilele','Days')+' '+a+'–'+b+' · '+rows.length+' '+tr('evenimente','events'))}"></span>`;
 }).join('');
 const today=w.today===null?'':`<i class="mfw-cc2-now" style="left:${((w.today-.5)/w.span*100).toFixed(3)}%"></i>`;
 return `<div class="mfw-cc2-track" aria-hidden="true">${cells}${today}</div>`;
}
function cc2Toolbar(s,x,w,globalView){
 const year=globalView?`<div class="mfw-cc2-year">${competitionButton('timeline-year',w.year-1,'‹',false,(w.year<=x.first?'disabled ':'')+`aria-label="${tr('Sezonul anterior','Previous season')}"`)}<b>S${w.year}</b>${competitionButton('timeline-year',w.year+1,'›',false,(w.year>=x.now?'disabled ':'')+`aria-label="${tr('Sezonul următor','Next season')}"`)}</div>`:'';
 const period=`<div class="mfw-cc2-period">${competitionButton('calendar-period',w.period-1,'‹',false,(w.period===0?'disabled ':'')+`aria-label="${tr('Interval anterior','Previous period')}"`)}<span><b>${globalView?'':`S${w.year} · `}${tr('Zile','Days')} ${w.from}–${w.to}</b><small>${w.today===null?tr('Arhivă','Archive'):w.settled?tr('Lume încheiată · ziua','World settled · day')+' '+w.today:tr('Ziua curentă','Current day')+' '+w.today}</small></span>${competitionButton('calendar-period',w.period+1,'›',false,(w.period>=w.count-1?'disabled ':'')+`aria-label="${tr('Interval următor','Next period')}"`)}</div>`;
 return `<div class="mfw-cc2-toolbar">${year}${period}<div class="mfw-cc2-tools">${competitionButton('calendar-home','today',w.settled?tr('Final','Final'):tr('Azi','Today'))}${competitionButton('calendar-full',w.full?'0':'1',w.full?tr('30 zile','30 days'):tr('Tot sezonul','Full season'),w.full)}</div></div>${cc2Track(w)}`;
}
function cc2EventRow(r,globalView,w){
 const data=globalView?`data-mfw133-kind="${esc(r.rawKind)}" data-mfw133-day="${r.day}" data-mfw133-status="${r.status}" data-mfw133-region="${esc(r.region)}"${r.country?` data-mfw-cc2-country="${esc(r.country)}"`:''}${r.rawKind==='league'?` data-mfw-cc2-tier="${r.tier}"`:''}`:`data-r24106-fixture="${esc(r.id)}" data-status="${r.status==='reserved'?'possible':r.status}" data-mfw-cc2-has-fixture="${r.fixture}"`;
 const score=globalView?(r.count===null||r.count===undefined?'—':r.count):r.score;
 const scoreDetail=globalView?(r.count===null||r.count===undefined?'':tr('meciuri','matches')):r.pen;
 const outcome=!globalView&&r.outcome?`<span class="r23-form r23-${r.outcome}">${lang()==='en'?r.outcome:({W:'V',D:'E',L:'Î'})[r.outcome]}</span>`:'';
 return `<button type="button" class="r24106-fixture mfw-cc2-row${globalView?' mfw133-timeline-row':''}" ${data} data-mfw-cc2-day="${r.seasonDay}" data-mfw-cc2-status="${r.status}" data-mfw129-action="calendar-competition" data-mfw129-value="${esc(r.kind)}" data-mfw-cc2-region="${esc(r.region)}" data-mfw-cc2-year="${w.year}"${Number.isSafeInteger(r.round)?` data-mfw-cc2-round="${r.round}"`:''}><span class="r24106-day" data-r24121-date="${r.day}"><small>${tr('Ziua','Day')}</small><b>${r.seasonDay}</b></span><span class="r24106-fixture-name"><b>${esc(r.title||tr('Competiție','Competition'))}</b><small>${esc(r.label||'')} · ${esc(cc2Status(r.status))}</small></span><span class="r24106-score"><b>${esc(score)}</b>${scoreDetail?`<small>${esc(scoreDetail)}</small>`:''}${outcome}</span><i aria-hidden="true">›</i></button>`;
}
function cc2WorldFilters(x){
 const countries=cat.countries.map(c=>`<option value="${esc(c.code)}"${c.code===x.code?' selected':''}>${esc(countryLabel(c))}</option>`).join('');
 const tiers=x.country.divisions.map(d=>`<option value="${d.tier}"${d.tier===x.tier?' selected':''}>D${d.tier}</option>`).join('');
 return `<div class="mfw-cc2-filters" role="group" aria-label="${esc(tr('Calendar după țară și divizie','Calendar by country and division'))}"><label><span>${tr('Țară','Country')}</span><select data-mfw-cc2-filter="country" aria-label="${tr('Țară','Country')}">${countries}</select></label><label><span>${tr('Divizie','Division')}</span><select data-mfw-cc2-filter="tier" aria-label="${tr('Divizie','Division')}">${tiers}</select></label></div>`;
}
function cc2CalendarPanel(s,x,globalView=false){
 const events=globalView?cc2GlobalEvents(s,x):cc2OwnEvents(s),w=cc2Window(s,x,events,globalView);
 const title=globalView?tr('Calendar global · campionat și cupe naționale / continentale','Global calendar · league, national and continental cups'):tr('Programul clubului · seniori','Club schedule · senior team');
 const empty=events.length?notice(tr('Nu sunt evenimente în acest interval.','No events in this period.')):competitionUnavailable();
 return `<section class="mfw-cc2-panel${globalView?' mfw133-timeline':''}" ${globalView?'data-mfw133-timeline data-mfw-world-chronology="1"':'id="r24101-calendar"'} data-mfw-cc2-year="${w.year}" data-mfw-cc2-from="${w.from}" data-mfw-cc2-to="${w.to}" data-mfw-cc2-full="${w.full}">${globalView?cc2WorldFilters(x):''}${cc2Toolbar(s,x,w,globalView)}<div class="mfw-cc2-list" tabindex="0" role="region" aria-label="${esc(title)}"${globalView?'':' data-r24106-schedule'}><div class="mfw-cc2-list-title"><span>${esc(title)}</span><span>${w.shown.length} ${tr('evenimente','events')}</span></div>${w.shown.length?w.shown.map(r=>cc2EventRow(r,globalView,w)).join(''):empty}<small class="mfw-cc2-note">${tr('Zile sportive simulate. Ferestrele posibile nu reprezintă meciuri confirmate.','Simulated sporting days. Possible windows are not confirmed matches.')}</small></div></section>`;
}
function cc2DeadlinesPanel(s,registration=false){
 if(registration)return `<section class="mfw-cc2-deadlines">${competitionButton('view','deadlines',tr('← Termene','← Deadlines'))}${registrationPanel(s)||competitionUnavailable()}</section>`;
 return `<section class="mfw-cc2-deadlines"><h3>${tr('Termene administrative','Administrative deadlines')}</h3>${calendarDeadlines(s)}${s.marketTerms?competitionButton('view','registration',tr('Înscrieri în competiții','Competition registration')):''}</section>`;
}
function competitionTimelinePanel(s,x){return cc2CalendarPanel(s,x,true); }
// CC1: current-career summary. Never treat a possible window as a fixture or a provisional berth as qualification.
function competitionSeason(s){
 const year=C.seasonNumber(s),r=C.competitionRegion(s.country),summary=C.summary(s),clock=C.calendarClock(s),all=C.calendar(s),rows=new Map(),history=(s.world?.history||[]).filter(h=>h.season===year),active=s.world?.current,own=f=>[f.home,f.away].includes(C.USER);
 const rank=(p,n,count)=>p>0?tr('Locul ','Position ')+n+'/'+count:tr('Clasament neînceput','Standings not started');
 const put=(kind,detail,status)=>rows.set(kind,{kind,detail,status});
 put('senior','D'+s.tier+' · '+tr('Etape disputate','Rounds completed')+' '+s.results.length+'/'+s.schedule.length,rank(summary.played,summary.rank,summary.clubs));
 if(s.academyEvolution){const v=C.competitionLeague(s,s.country,year,s.tier,true),i=v?.rows?.findIndex(t=>t.id===C.USER)??-1;if(i>=0)put('youth',tr('Etape înregistrate','Recorded rounds')+' '+v.playedRounds,rank(v.rows[i].p,i+1,v.rows.length));}
 const qualified=tr('Calificat · tragere neconfirmată','Qualified · draw not confirmed');
 if(all.some(f=>f.kind==='national'&&!f.fixture&&f.status==='scheduled'))put('national',tr('Adversar de stabilit','Opponent to be determined'),tr('Participare prevăzută','Expected participation'));
 if(C.superParticipants(s,year)?.includes(C.USER))put('national-super',tr('Participanți confirmați','Confirmed entrants'),qualified);
 if(s.continentalGovernanceFromSeason!==undefined&&year>=s.continentalGovernanceFromSeason){for(const b of C.continentalBerths(s,s.country,year)?.entries||[])if(b.id===C.USER)put(b.kind,b.source==='initialRating'?tr('Sursa: rating inițial','Source: initial rating'):tr('Sursa: sezonul precedent','Source: previous season'),qualified);}
 for(const k of C.worldNavigation(s).next)if(!rows.has(k))put(k,tr('Eligibilitate confirmată','Confirmed eligibility'),qualified);
 for(const h of [...history,...(active?.season===year?[active]:[])]){
  const teams=h.teams||h.entrants||[],kind=h.kind||'world';if(!teams.some(t=>t.id===C.USER))continue;
  const last=h.rounds.flatMap((rs,i)=>rs.filter(own).map(f=>({f,i}))).at(-1),isActive=h===active&&h.status!=='complete',fixture=isActive&&['ready','live'].includes(h.status)?C.cupFixture(s):null;
  const knockout=last&&(kind!=='club-world'||last.i>=3),winner=h.winner||(!isActive?h.rounds.at(-1)?.[0]?.winner:null);
  const status=fixture?(h.status==='live'?tr('În joc','In play'):tr('Meci confirmat','Confirmed match')):winner===C.USER?tr('Câștigată','Won'):knockout&&last.f.winner&&last.f.winner!==C.USER?tr('Eliminat','Eliminated'):isActive?tr('În desfășurare','In progress'):tr('Încheiată','Complete');
  const stage=fixture?stageName(h.rounds.length,teams.length,kind):last?stageName(last.i,teams.length,kind):tr('Participanți confirmați','Confirmed entrants');
  put(kind,stage,status);
 }
 // Additional global berths are shown only when the sporting calendar exposes a real qualified entry.
 for(const k of ['intercontinental','club-world'])if(!rows.has(k)&&all.some(f=>f.kind===k&&!f.fixture&&f.status==='scheduled'))put(k,tr('Adversar de stabilit','Opponent to be determined'),qualified);
 const order=['senior','national','national-super','elite','federation','horizon','regional','super','intercontinental','club-world','world','youth'];
 const items=order.filter(k=>rows.has(k)).map(k=>{const v=rows.get(k);return `<button type="button" class="r23-btn mfw-cc1-entry" data-mfw129-action="my-competition" data-mfw129-value="${esc(k)}"><span class="mfw-cc1-entry-name"><b>${esc(competitionLabel(k,r))}</b><small>${esc(v.detail)}</small></span><span class="mfw-cc1-entry-status">${esc(v.status)}</span><i aria-hidden="true">›</i></button>`;}).join('');
 const next=all.find(f=>f.fixture&&own(f.fixture)&&f.status!=='played'&&!f.result&&f.day>=clock.day),names=new Map([...s.teams,...(s.journey?.inactive||[]),...(active?.teams||[])].map(t=>[t.id,t.name]));
 const matchup=next?`${esc(names.get(next.fixture.home)||next.fixture.home)} <span aria-hidden="true">·</span> ${esc(names.get(next.fixture.away)||next.fixture.away)}`:tr('Niciun meci confirmat în acest moment','No confirmed match at this time');
 return `<div class="mfw-cc1-season-body" data-mfw-cc1-season="${year}"><section class="mfw-cc1-entries" aria-label="${tr('Competițiile clubului','Club competitions')}">${items}</section><section class="mfw-cc1-next" data-mfw-cc1-next${next?` data-fixture-id="${esc(next.id)}"`:''}><div><small>${tr('Următorul meci','Next match')}${next?' · '+esc(sportingDate(next.day)):''}</small><b>${matchup}</b>${next?`<small>${esc(next.competition==='league'?tr('Campionat','League')+' · '+tr('Etapa','Round')+' '+next.round:competitionLabel(next.kind,r))} · ${fixtureLocation(next.competition!=='league',next.fixture.home===C.USER)}</small>`:''}</div>${competitionButton('level','calendar',tr('Program','Schedule'))}</section></div>`;
}
function competitionMainNav(s,x){
 const section=x.level==='season'?'season':x.level==='calendar'?'calendar':'competitions';
 const primary=[['season',tr('Sezonul meu','My season')],['competitions',tr('Competiții','Competitions')],['calendar',tr('Calendar','Calendar')]];
 const scopes=[['national',tr('Naționale','Domestic')],['continental',tr('Continentale','Continental')],['world',tr('Mondiale','World')]];
 const secondary=section==='competitions'?`<nav class="mfw129-levels" aria-label="${tr('Categorii sportive','Sporting categories')}">${scopes.map(([k,n])=>competitionButton('level',k,n,x.level===k)).join('')}</nav>`:section==='calendar'?`<nav class="mfw129-secondary" aria-label="${tr('Tip calendar','Calendar view')}">${competitionButton('view','calendar',tr('Program propriu','My schedule'),x.view==='calendar')}${competitionButton('view','timeline',tr('Calendar global','Global calendar'),x.view==='timeline')}${competitionButton('view','deadlines',tr('Termene','Deadlines'),['deadlines','registration'].includes(x.view))}</nav>`:`<span class="mfw-cc1-season-label">${esc(sportingDate(C.calendarClock(s).day))}</span>`;
 return `<div class="mfw-cc1-navigation"><nav class="mfw-cc1-primary" aria-label="${tr('Centru competiții','Competition center')}">${primary.map(([k,n])=>competitionButton('section',k,n,section===k)).join('')}</nav>${secondary}</div>`;
}
function competitionCenter(s){const x=competitionContext(s),navigation=competitionMainNav(s,x);
 if(x.level==='season')return `<section class="r23-card mfw129-center mfw-cc1-center mfw-cc1-season" data-mfw129-center>${navigation}<div class="mfw129-content" data-mfw129-content tabindex="0" role="region" aria-label="${tr('Situație sportivă','Sporting position')}">${competitionSeason(s)}</div></section>`;
 if(x.level==='calendar')return `<section class="r23-card mfw129-center mfw-cc1-center mfw-cc2-center" data-mfw129-center>${navigation}<div class="mfw129-content" data-mfw129-content tabindex="0" role="region" aria-label="${tr('Calendar','Calendar')}">${['deadlines','registration'].includes(x.view)?cc2DeadlinesPanel(s,x.view==='registration'):x.view==='timeline'?competitionTimelinePanel(s,x):cc2CalendarPanel(s,x)}</div></section>`;
 if(x.level==='explore')return `<section class="r23-card mfw129-center mfw-cc1-center" data-mfw129-center>${navigation}<nav class="mfw129-secondary">${competitionButton('explore-league','open',tr('Clasament, meciuri și calificări','Standings, fixtures & qualification'))}</nav><div class="mfw129-content" data-mfw129-content tabindex="0" role="region" aria-label="${tr('Explorează cluburi','Explore clubs')}">${competitionExplorer(s)||competitionUnavailable()}</div></section>`;
 const v=x.league?C.competitionWorldLeague(s,x.code,x.year,x.tier,x.youth):null,records=x.league?[]:competitionCupRecords(s,x),name=competitionLabel(x.kind,x.r),context=x.level==='national'?countryLabel(x.country)+(x.league?' · D'+x.tier:''):x.level==='continental'?competitionRegionName(x.r):tr('Cluburi · Global','Clubs · Global'),views=[['table',x.league?tr('Clasament','Table'):x.kind==='club-world'?tr('Grupe / Tablou','Groups / Bracket'):tr('Tablou','Bracket')],['matches',tr('Meciuri','Matches')],['qual',tr('Calificări','Qualification')],['more',tr('Mai multe','More')]],more=[['overview',tr('Prezentare','Overview')],['stats',tr('Statistici','Stats')],['history',tr('Istoric','History')],['rules',tr('Regulament','Rules')]];
 const select=(x.level==='continental'?competitionSelect('region',tr('Continent','Continent'),competitionRegions.map(r=>[r,competitionRegionName(r)]),x.r):'')+(x.level!=='world'&&!x.youth?competitionSelect('country',tr('Asociație','Association'),x.countries.map(c=>[c.code,countryLabel(c)]),x.code):'')+(x.kind==='senior'?competitionSelect('tier',tr('Divizie','Division'),x.country.divisions.map(d=>[d.tier,'D'+d.tier]),x.tier):'')+competitionSelect('year',tr('Sezon','Season'),Array.from({length:x.now-x.first+1},(_,i)=>[x.now-i,'S'+(x.now-i)]),x.year);
 const leagueMatches=x.view==='matches'&&x.league?competitionLeagueMatches(v,x):null;
 let body=x.view==='matches'?(leagueMatches?leagueMatches.content:competitionCupRows(s,x,records,true)):x.view==='qual'?(x.league?competitionLeagueQualification(s,v,x):competitionCupQualification(s,x,records)):x.view==='more'?`<nav class="mfw129-more">${more.map(([id,n])=>competitionButton('more',id,n,x.more===id)).join('')}</nav>`+(x.more==='stats'?(x.planned?competitionRules(s,x):!v&&!records.length?competitionEmptyEdition(s,x):competitionStats(v,records)):x.more==='history'?competitionHistory(s,x):x.more==='rules'?competitionRules(s,x):competitionOverview(s,x,v,records)):(x.league?competitionStandings(v):competitionCupRows(s,x,records));
 if(x.view==='qual'&&(x.level==='continental'||x.kind==='senior'&&x.tier===1))body=button('country-coefficients',tr('Coeficienții țărilor','Country coefficients'))+body;
 return `<section class="r23-card mfw129-center mfw-cc1-center mfw-cc1-browse" data-mfw129-center>${navigation}<div class="mfw129-toolbar"><button type="button" class="r23-btn mfw129-choose" data-mfw129-choose aria-label="${esc(tr('Alege competiția','Choose competition')+': '+name+' · '+context)}" aria-haspopup="dialog"><span class="mfw129-choice-face"><span class="mfw129-choice-label"><b>${esc(name)}</b><small>${esc(context)} · S${x.year}${x.planned?' · '+tr('Indisponibil în sezon','Unavailable this season'):''}</small></span><i aria-hidden="true">▾</i></span></button><nav class="mfw129-views" aria-label="${tr('Detalii competiție','Competition details')}">${views.map(([id,n])=>competitionButton('view',id,id==='more'?'⋯':n,x.view===id,id==='more'?`aria-label="${esc(n)}" title="${esc(n)}"`:'' )).join('')}</nav>${leagueMatches?.controls||''}</div><div data-mfw129-chooser-body class="mfw129-chooser-body"><div class="mfw129-chooser-kinds">${x.kinds.map(k=>competitionButton('kind',k,competitionLabel(k,x.r)+(competitionPlanned(s,k,x.year)?' · '+tr('istoric indisponibil','unavailable historically'):''),k===x.kind)).join('')}</div>${select}${competitionButton('apply','apply',tr('Vezi competiția','View competition'),true)}${competitionButton('level','explore',tr('Explorează cluburi','Explore clubs'),false,'data-mfw-cc1-explore')}</div><div class="mfw129-content" data-mfw129-content tabindex="0" role="region" aria-label="${tr('Conținut competiție','Competition content')}">${body}</div></section>`;
}
function competitionSetLevel(s,level){const old=competitionCenterState;if(level==='explore'&&['national','continental'].includes(old.level)){const previous=competitionContext(s);exploreCountry=previous.code;exploreSeason=previous.year;exploreTier=previous.league&&!previous.youth?previous.tier:1;}competitionCenterState={...competitionHome(),level,year:['season','calendar'].includes(level)?null:old.year,region:level==='continental'?C.competitionRegion(s.country):null,view:level==='calendar'?'calendar':'table'};}
function competitionSelectValue(s,field,value){const x=competitionCenterState;x.cupPhase='groups';x.bracketStart=null;if(field==='year'){x.year=Number(value);x.round=null;}else if(field==='tier'){x.tier=Number(value);x.round=null;}else if(field==='country'){x.country=value;x.tier=null;x.round=null;}else if(field==='region'){x.region=value;x.country=null;x.kind=null;x.round=null;}else if(field==='kind'){x.kind=value;x.round=null;x.view='table';x.more='overview';}else return false;return true;}
function competitionNavigateAnchor(s,id){const link={ 'r24101-table':['national','senior','table'], 'r24101-calendar':['calendar',null,'calendar'], 'r24101-registration':['calendar',null,'registration'], 'r24106-history':['national','senior','more'], 'r24106-explore':['explore',null,'table'], 'r24121-cup-history':['national','national','more']}[id];if(!link||!s?.competitionBasic)return false;competitionSetLevel(s,link[0]);Object.assign(competitionCenterState,{kind:link[1],view:link[2],more:'history',year:null});if(id==='r24101-table')Object.assign(competitionCenterState,{country:s.country,tier:s.tier,year:C.seasonNumber(s),more:'overview'});compactOpen=null;render();if(id==='r24101-table'){const content=panel.querySelector('[data-mfw129-content]');if(content){content.scrollTop=0;const table=content.querySelector('.mfw129-table-wrap');if(table){table.scrollTop=0;table.scrollLeft=0;}content.focus({preventScroll:true});}}return true;}
function competitionContextRoute(s,kind,options){if(!s?.competitionBasic)return;if(kind==='registration'){competitionSetLevel(s,'calendar');competitionCenterState.view='registration';}else if(kind==='competition'){competitionSetLevel(s,'national');competitionCenterState.year=options.season??null;competitionCenterState.tier=Number.isSafeInteger(options.season)&&options.season<C.seasonNumber(s)?s.journey?.history?.find(h=>h.season===options.season)?.tier??s.tier:s.tier;competitionCenterState.view=['position','history'].includes(options.id)?'more':'table';competitionCenterState.more=options.id==='history'?'history':'overview'; }else if(kind==='foreign-league'){
 const c=cat.countries.find(t=>t.code===options.id&&t.code!==s.country),year=options.season;
 if(!c||!Number.isSafeInteger(year)||year>=C.seasonNumber(s)||C.leagueView(s,c.code,year,1)?.source!=='foreignArchive')return;
 competitionSetLevel(s,'national');Object.assign(competitionCenterState,{kind:'senior',country:c.code,tier:1,year,view:'table'});
 }else if(kind==='cup'||kind==='international-cup'){
 const k=options.competition||'world',global=['world','intercontinental','club-world'].includes(k),domestic=['national','national-super'].includes(k);
 const r=kind==='international-cup'&&competitionRegions.includes(options.id)?options.id:C.competitionRegion(s.country);
 const country=!global&&!domestic&&C.competitionRegion(s.country)!==r?cat.countries.find(c=>C.competitionRegion(c.code)===r)?.code:s.country;
 competitionSetLevel(s,domestic?'national':global?'world':'continental');
 Object.assign(competitionCenterState,{kind:k,country,region:r,year:options.season??null,view:'matches',round:Number.isSafeInteger(options.round)&&options.round>0?options.round:null});
 }}

 // AX11: selected-edition club inspection, without changing competition or career state.
 function ax11ClubData(v,id,cup=false,allowUpcoming=false){
  if(!v)return null;const t=v.clubs?.find(c=>c.id===id);if(!t)return null;
  const group=cup?v.groups?.findIndex(rs=>rs.some(r=>r.id===id))??-1:-1;
  const table=cup?(group>=0?v.groups[group]:null):v.rows,idx=table?.findIndex(r=>r.id===id)??-1,row=idx>=0?table[idx]:null;
  const started=!!table?.some(r=>r.p>0),final=cup?group>=0&&v.rounds.length>=3&&table.length===4&&table.every(r=>r.p>=3):!!v.complete;
  const rounds=cup?[...(v.rounds||[]).map((fixtures,i)=>({round:i+1,status:'played',day:v.days?.[i],fixtures})),...(v.draw?.length?[{round:v.rounds.length+1,status:v.status==='live'?'live':'scheduled',day:v.days?.[v.rounds.length],fixtures:v.draw}]:[])]:v.rounds||[];
  const known=[],pending=[];let missing=0;
  for(const r of rounds)for(const f of r.fixtures||[]){
   if(f.home!==id&&f.away!==id)continue;
   const home=f.home===id,other=home?f.away:f.home,opponent=v.clubs.find(c=>c.id===other)?.name||other;
   const entry={round:r.round,day:r.day,home,opponent,opponentId:other};
   if(r.status==='played'){
    if(!Number.isInteger(f.h)||!Number.isInteger(f.a)){missing++;continue;}
    const gf=home?f.h:f.a,ga=home?f.a:f.h;
    known.push({...entry,gf,ga,outcome:gf>ga?'W':gf<ga?'L':'D',pen:!!f.pen,winner:f.pen?f.winner??null:null});
   }else if(allowUpcoming&&['scheduled','live'].includes(r.status))pending.push({...entry,status:r.status});
  }
  return {team:t,row,rank:started&&idx>=0?idx+1:null,group:group>=0?group:null,final,qualified:cup&&final&&idx<2,champion:cup&&v.winner===id,source:v.source,hasRoundArchive:Array.isArray(v.rounds),missing,knownCount:known.length,recent:known.slice(-5).reverse(),next:pending[0]||null};
 }
 function fr01ClubDetails(s,club){
 const q=club.economy;
 const rows=q?.source==='hostAccount'?[[tr('Sold','Balance'),euro(q.balance)],[tr('Venituri / 30 zile','Income / 30 days'),euro(q.receipts)],[tr('Cheltuieli / 30 zile','Expenses / 30 days'),euro(q.expenses)],[tr('Restanțe','Arrears'),euro(q.arrears)]]:q?.source==='domesticAccount'?[
  [tr('Sold','Balance'),euro(q.balance)],
  [tr('Restanțe','Arrears'),euro(q.wageArrears+q.operationsArrears)],
  [tr('Prognoză 30 zile','30-day projection'),euro(q.net)],
  ...(q.marketBudget!==undefined?[
   [tr('Net anual estimat','Estimated annual net'),euro(q.annualNet)],
   [tr('Rezervă financiară','Cash reserve'),euro(q.reserve)],
   [tr('Plafon salarial','Wage cap'),euro(q.fairPlay.cap)],
   [tr('Buget de transferuri','Transfer budget'),euro(q.marketBudget)]
  ]:[]),
  [tr('Întreținere','Upkeep'),euro(q.upkeep)],
  ...(q.academyLevel?[[tr('Academie','Academy'),tierText(root.MFWClub.visibleLevel('academy',q.academyLevel))]]:[])
 ]:q?.source==='projectedBaseline'?[[tr('Prognoză 30 zile','30-day projection'),euro(q.net)]]:q?.source==='userLedger'?[[tr('Sold','Balance'),euro(q.balance)],[tr('Restanțe','Arrears'),euro(q.wageArrears+q.operationsArrears)]]:[];
 const label=q?.source==='hostAccount'?tr('Contul clubului','Club account'):q?.source==='domesticAccount'?tr('Cont persistent AI','Persistent AI account'):q?.source==='projectedBaseline'?tr('Economie externă: estimare, fără sold persistent.','Foreign economy: estimate, no persistent balance.'):tr('Registrul clubului','Club ledger');
 const economy=rows.length?`<div data-mfw113-account data-fr01-economy="${esc(q.source)}">${notice(label)}<dl class="mfw-fr01-facts">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${q.academyPolicy===2?`<p class="r23-note" data-mfw114-policy>${tr('Investiții AI: rezervă de 6 perioade, excedent sustenabil sau capital acumulat cu rezervă extinsă.','AI investment: 6-period reserve, sustainable surplus or accumulated capital with extended reserve.')}</p>`:''}</div>`:'';
 const history=club.history?.length?`<div data-r258-history><h4>${tr('Istoric recent','Recent history')}</h4>${club.history.slice().reverse().map((h,i)=>`<p class="r23-event">S${h.season} · D${h.tier} · #${h.rank} · ${h.points} ${tr('pct.','pts')}${i===0&&h.tier!==club.tier?` · ${club.tier<h.tier?tr('Promovat','Promoted'):tr('Retrogradat','Relegated')}`:''}</p>`).join('')}</div>`:'';
 return economy||history?`<details class="mfw-fr01-club-context" data-fr01-club-context><summary>${tr('Economie și istoric','Economy and history')}</summary>${economy}${history}</details>`:'';
}
 // Three levels: visible total, grouped titles, season-by-season results.
 function wliveTrophyPanel(s,code,id,year){
  const q=C.clubTrophies(s,code,id,year);if(!q)return '';
  const label=g=>g.kind==='league'?tr('Campionat','League')+' · D'+g.tier:competitionLabel(g.kind,g.region);
  const rows=q.groups.map(g=>'<details class="mfw-fr01-club-context" data-wlive-trophy-kind="'+esc(g.kind)+'"><summary>'+esc(label(g))+' · '+g.total+'</summary>'+g.entries.map(e=>'<p class="r23-event" data-wlive-trophy-season="'+e.season+'"><b>S'+e.season+'</b> · '+esc(e.kind==='league'?e.points+' '+tr('pct.','pts'):e.opponent+' · '+e.gf+'–'+e.ga+(e.pen?' ('+tr('pen.','pens')+' '+e.pen.join('–')+')':''))+'<small> · '+esc(competitionSource(e.source))+'</small></p>').join('')+'</details>').join('');
  return '<details class="mfw-fr01-club-context" data-wlive-trophy-total="'+q.total+'"><summary>'+esc(tr('Palmares','Honours'))+' · '+q.total+' '+esc(tr('trofee','trophies'))+'</summary><small>'+esc(tr('Rezultate cunoscute din această carieră','Known results in this career'))+' · S'+q.fromSeason+'–S'+q.throughSeason+'</small>'+(rows||notice(tr('Niciun trofeu confirmat.','No confirmed trophies.')))+'</details>';
 }
 function ax11ClubProfile(s,x,v,id,cup){
  const d=ax11ClubData(v,id,cup,x.year===x.now);if(!d)return '';
  const c=d.team,kind=cup?v.kind:x.kind,code=c.country||(!cup?x.code:null),association=cat.forCareer(s).find(t=>t.code===code),source=competitionSource(d.source);
  const title=competitionLabel(kind,cup?v.region:x.r),side=m=>fixtureLocation(cup,m.home),stage=m=>cup?stageName(m.round-1,v.clubs.length,v.kind):tr('Etapa','Round')+' '+m.round,date=m=>m.day?' · '+sportingDate(m.day):'';
  const outcome=m=>m.outcome==='W'?tr('V','W'):m.outcome==='L'?tr('Î','L'):tr('E','D');
  const facts=d.row?'<div class="mfw-ax11-facts"><span><small>'+tr('Poziție','Position')+'</small><b>'+(d.rank===null?'—':d.rank)+(d.group===null?'':' · '+tr('Grupa','Group')+' '+String.fromCharCode(65+d.group))+'</b></span><span><small>'+tr('Meciuri / puncte','Played / points')+'</small><b>'+d.row.p+' / '+d.row.pts+'</b></span><span><small>'+tr('Goluri marcate / primite','Goals for / against')+'</small><b>'+d.row.gf+':'+d.row.ga+'</b></span></div><small>'+ (d.rank===null?tr('Poziția nu este determinată.','Position is undetermined.'):d.final?tr('Clasament final','Final standings'):tr('Clasament provizoriu','Provisional standings'))+(d.qualified?' · '+tr('Calificat din grupă','Qualified from group'):'')+'</small>':d.champion?'<p class="r23-note">'+tr('Câștigătorul ediției','Edition winner')+'</p>':notice(tr('Participant confirmat. Clasamentul nu este disponibil pentru acest format sau această ediție.','Confirmed participant. Standings are unavailable for this format or edition.'));
  const history=d.recent.map(m=>'<div class="mfw-ax11-match" data-ax11-result="'+m.outcome+'" data-round="'+m.round+'" data-opponent="'+esc(m.opponentId)+'"><span><b>'+esc(m.opponent)+'</b><small>'+esc(stage(m)+date(m)+' · '+side(m))+'</small></span><b>'+m.gf+' – '+m.ga+'</b><span>'+esc(outcome(m))+(m.pen?'<small>'+esc(tr('Pen.','Pens')+(m.winner?' · '+(m.winner===id?tr('Câștigat','Won'):tr('Pierdut','Lost')):''))+'</small>':'')+'</span></div>').join('');
  const next=d.next?'<div class="mfw-ax11-match" data-ax11-next data-round="'+d.next.round+'"><span><b>'+esc(d.next.opponent)+'</b><small>'+esc(stage(d.next)+date(d.next)+' · '+side(d.next))+'</small></span><b>—</b><span>'+esc(d.next.status==='live'?tr('În joc','In play'):tr('Programat','Scheduled'))+'</span></div>':notice(tr('Niciun alt meci confirmat în datele disponibile.','No further confirmed fixture in available data.'));
  let roster='',details='';
  // Never substitute today's senior squad for an archived edition or youth team.
  if(x.year===x.now&&!x.youth&&association){
   const profile=C.clubView(s,code,id);
   if(profile){
    details=fr01ClubDetails(s,profile);
    const players=profile.players.map(p=>'<div class="mfw-ax11-player"><b>'+esc(C.playerDisplayName(p.name))+'</b><span>'+esc(role(p.role))+' · '+p.age+'</span><b>'+p.ability+'</b></div>').join('');
    const label=profile.source==='domesticRoster'?tr('Lot înregistrat în carieră','Registered career squad'):tr('Lot proiectat · sezon curent','Projected squad · current season');
    roster='<details class="mfw-ax11-roster" data-ax11-roster="'+esc(profile.source)+'"><summary>'+esc(label)+' · '+profile.players.length+'</summary>'+notice(tr('Nivel estimat','Estimated level')+': '+profile.ability)+players+'</details>';
   }
  }
  if(!roster)roster='<small class="r23-note" data-ax11-roster-unavailable>'+tr('Lotul acestei ediții nu este disponibil în profil.','Squad for this edition is unavailable in this profile.')+'</small>';
  return '<section class="mfw-ax11-profile" data-ax11-profile="'+esc(id)+'"'+(x.level==='explore'?' data-r245-profile':'')+' data-ax11-season="'+x.year+'" data-known="'+d.knownCount+'" data-missing="'+d.missing+'"><header><div><h3>'+esc(c.name)+'</h3><small>'+esc((association?countryLabel(association)+' · ':'')+title+' · S'+x.year+' · '+source)+'</small></div><button type="button" class="r23-btn" data-ax11-back>'+tr('Înapoi','Back')+'</button></header>'+
   facts+(!x.youth&&association?wliveTrophyPanel(s,code,id,x.year):'')+'<h4>'+tr('Ultimele rezultate înregistrate','Recent recorded results')+'</h4>'+ (history||notice(!d.hasRoundArchive?tr('Scorurile individuale nu sunt arhivate pentru această ediție.','Individual scores are not archived for this edition.'):tr('Nu există încă scoruri înregistrate pentru acest club.','No recorded scores for this club yet.')))+(d.missing?notice(tr('Date parțiale: ','Partial data: ')+d.missing+' '+tr('scoruri lipsă.','missing scores.')):'')+
   (x.year===x.now?'<h4>'+tr('Următorul meci','Next fixture')+'</h4>'+next:'')+roster+details+'</section>';
 }
 function ax11MountCompetitionClubs(host,s){
  const content=host.querySelector('[data-mfw129-content]');if(!s||!content)return;
  const x=competitionContext(s);
  if(['season','calendar'].includes(x.level))return;
  const records=[...content.querySelectorAll(':scope > .mfw129-cup-record')];
  const open=(id,origin,recordIndex)=>{
   if(content.hasAttribute('data-ax11-open'))return;
   let context=x,v=null,cup=false;
   if(x.level==='explore'){
    const code=content.querySelector('[data-r245-country]')?.value||s.country,year=Number(content.querySelector('[data-r245-season]')?.value),tier=Number(content.querySelector('[data-r245-tier]')?.value);
    context={...x,code,year,tier,kind:'senior',youth:false,r:C.competitionRegion(code)};
    v=C.competitionWorldLeague(s,code,year,tier,false);
   }else if(x.league)v=C.competitionWorldLeague(s,x.code,x.year,x.tier,x.youth);
   else{cup=true;v=competitionCupRecords(s,x)[recordIndex];}
   const markup=ax11ClubProfile(s,context,v,id,cup);if(!markup)return;
   const scroll=origin.closest('.mfw129-table-wrap,.mfw-cc3-bracket-scroll')||content,top=scroll.scrollTop,left=scroll.scrollLeft,outer=content.scrollTop;
   const temp=document.createElement('template');temp.innerHTML=markup;
   const profile=temp.content.firstElementChild,back=profile.querySelector('[data-ax11-back]');
   const close=()=>{profile.remove();content.removeAttribute('data-ax11-open');content.scrollTop=outer;scroll.scrollTop=top;scroll.scrollLeft=left;origin.focus({preventScroll:true});};
   back.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();close();});
   profile.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}});
   content.prepend(profile);content.dataset.ax11Open='';content.scrollTop=0;back.focus({preventScroll:true});
  };
  const make=(node,id,recordIndex=-1)=>{
   if(!node||!id||node.querySelector('button'))return;
   const label=node.textContent.trim();if(!label)return;
   const b=document.createElement('button');b.type='button';b.className='mfw-ax11-club-link';b.dataset.ax11Club=id;b.textContent=label;b.title=tr('Deschide profilul clubului','Open club profile')+' · '+label;
   node.replaceChildren(b);b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open(id,b,recordIndex);});
  };
  for(const row of content.querySelectorAll('tr[data-mfw129-row]'))make(row.cells[1],row.dataset.mfw129Row);
  for(const row of content.querySelectorAll('[data-mfw129-club]'))make(row,row.dataset.mfw129Club);
  for(const row of content.querySelectorAll('[data-ax11-explore-club]'))make(row.querySelector('b'),row.dataset.ax11ExploreClub);
  for(const row of content.querySelectorAll('tr[data-ax11-group-club]'))make(row.cells[0],row.dataset.ax11GroupClub,records.indexOf(row.closest('.mfw129-cup-record')));
  for(const node of content.querySelectorAll('[data-ax11-cup-club]')){const i=records.indexOf(node.closest('.mfw129-cup-record'));if(i>=0)make(node,node.dataset.ax11CupClub,i);}
  for(const fixture of content.querySelectorAll('.mfw129-fixture[data-mfw129-match]')){
   const ids=fixture.dataset.mfw129Match.split('|'),recordIndex=records.indexOf(fixture.closest('.mfw129-cup-record'));
   if(ids.length===2&&(x.league||recordIndex>=0)){make(fixture.children[0],ids[0],recordIndex);make(fixture.children[2],ids[1],recordIndex);}
  }
 }

function mountCompetitionSort(host,extraLabels={}){
 const labels={rank:tr('Poziție oficială','Official rank'),name:tr('Club','Club'),p:tr('Meciuri','Played'),w:tr('Victorii','Wins'),d:tr('Egaluri','Draws'),l:tr('Înfrângeri','Losses'),gf:tr('Goluri marcate','Goals for'),ga:tr('Goluri primite','Goals against'),gd:tr('Golaveraj','Goal difference'),pts:tr('Puncte','Points'),...extraLabels};
 for(const table of host.querySelectorAll('table[data-mfw-comp-fields]')){
  const fields=table.dataset.mfwCompFields.split(','),headers=[...table.querySelectorAll(':scope > thead > tr > th')],body=table.tBodies[0];
  if(!body||fields.length!==headers.length||table.hasAttribute('data-mfw-comp-sorted'))continue;
  const records=[...body.rows].map(node=>({node,data:JSON.parse(node.dataset.mfwCompRecord||'{}')}));
  if(!records.length||records.some(r=>!Object.hasOwn(r.data,'name')))continue;
  let order=fields.includes('rank')&&records.some(r=>r.data.rank!=null)?{field:'rank',direction:'asc'}:null;
  const controls=[];
  function sync(){
   for(const [field,th,b,arrow] of controls){
    const active=order?.field===field,dir=active?order.direction:'none';
    th.setAttribute('aria-sort',dir==='asc'?'ascending':dir==='desc'?'descending':'none');
    b.dataset.mfwTrxDirection=dir;b.setAttribute('aria-pressed',String(active));arrow.textContent=dir==='asc'?'▲':dir==='desc'?'▼':'';
    const title=labels[field]||field,next=dir==='asc'?tr('sortează descrescător','sort descending'):tr('sortează crescător','sort ascending');
    b.title=title+' · '+next;b.setAttribute('aria-label',b.title);
   }
  }
  for(const [i,th] of headers.entries()){
   const field=fields[i],title=th.textContent.trim(),b=document.createElement('button'),caption=document.createElement('span'),arrow=document.createElement('i');
   th.scope='col';b.type='button';b.className='mfw-trx-sort mfw-comp-sort';b.dataset.mfwCompSort=field;caption.textContent=title;arrow.setAttribute('aria-hidden','true');b.append(caption,arrow);th.replaceChildren(b);controls.push([field,th,b,arrow]);
   b.addEventListener('click',()=>{
    order={field,direction:order?.field===field&&order.direction==='asc'?'desc':'asc'};
    // Sort from the official original order, never renumber or recompute zones.
    for(const record of trxSortedRecords(records,field,order.direction,lang()))body.append(record.node);
    sync();const scroll=table.closest('.mfw129-table-wrap,.mfw-rule3-player-scroll,.mfw111-youth-standings');if(scroll)scroll.scrollTop=0;b.focus({preventScroll:true});
   });
  }
  table.dataset.mfwCompSorted='';sync();
 }
}
function mountCompactCompetitionCenter(host){
 const nav=host.querySelector(':scope > .mfw-cc1-navigation');
 if(!nav)return;
 const items=[...nav.querySelectorAll('button'),...nav.querySelectorAll('.mfw-cc1-season-label')];
 if(!items.length||items.length>6)return;
 host.dataset.mfwCompCx='';nav.style.setProperty('--mfw-comp-count',String(items.length));
 const date=nav.querySelector('.mfw-cc1-season-label');if(date)date.title=date.textContent.trim();
 for(const b of nav.querySelectorAll('button')){
  const span=b.querySelector('.mfw129-button-label'),full=span?.textContent.trim();if(!span||!full)continue;
  b.title=full;b.setAttribute('aria-label',full);
  const a=b.dataset.mfw129Action,v=b.dataset.mfw129Value;
  if(a==='view'&&v==='calendar')span.textContent=tr('Program','Schedule');
  if(a==='view'&&v==='timeline')span.textContent=tr('Global','Global');
 }
 mountCompetitionSort(host);
}
function mountCompetitionCenter(screen){const host=screen.querySelector('[data-mfw129-center]');if(!host)return false;screen.classList.add('mfw129-screen');const body=host.querySelector('[data-mfw129-chooser-body]'),trigger=host.querySelector('[data-mfw129-choose]');if(body&&trigger){const d=compactDialog('competition:choose',tr('Alege competiția','Choose competition'),[body],host,trigger);d.classList.add('mfw129-dialog');}ax11MountCompetitionClubs(host,current?.state);if(current?.state?.basicEdition===1)mountCompactCompetitionCenter(host);return true;}

function table(s){const rows=C.table(s),r=C.summary(s),o=C.overview(s),last=rows.length-r.relegationPlaces,rank=o.rank,started=rows.some(t=>t.p>0),qualifications=r.tier===1?C.qualificationSlots(s.country,true,s):[],zone=i=>r.promotionPlaces&&i<=r.promotionPlaces?'up':r.relegationPlaces&&i>last?'down':qualifications.some(q=>i>=q.from&&i<=q.to)?'qualify':'';return `<section class="r23-card" id="r24101-table"><h2>${tr('Clasament','League table')}</h2><div class="r24106-league-summary"><div><small>${tr('Poziție','Position')}</small><b>${rank??'—'}/${rows.length}</b></div><div><small>${tr('Obiectiv','Target')}</small><b>${o.targetRank}</b></div><div><small>${tr('Meciuri rămase','Matches left')}</small><b>${o.remaining}</b></div>${rank!==null?`<div><small>${tr('Diferență față de obiectiv','Points vs target')}</small><b>${o.gap>0?'+':''}${o.gap}</b></div>`:''}</div><div class="r24106-zones">${r.promotionPlaces?`<span data-zone="up">${tr('Promovare','Promotion')} 1–${r.promotionPlaces}</span>`:''}${r.relegationPlaces?`<span data-zone="down">${tr('Retrogradare','Relegation')} ${last+1}–${rows.length}</span>`:''}${qualifications.length?`<span data-zone="qualify">${tr('Locuri internaționale','International places')}</span>`:''}</div><div class="r23-table-wrap"><table class="r23-table"><thead><tr><th>#</th><th>${tr('Club','Club')}</th><th>${tr('M','P')}</th><th>${tr('V','W')}</th><th>${tr('E','D')}</th><th>${tr('Î','L')}</th><th>+/−</th><th>${tr('Pct','Pts')}</th></tr></thead><tbody>${rows.map((t,i)=>`<tr data-r24106-zone="${started?zone(i+1):''}"${t.id===C.USER?' class="r23-own"':''}><td>${started?i+1:'—'}</td><td>${esc(t.name)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gf-t.ga}</td><td><b>${t.pts}</b></td></tr>`).join('')}</tbody></table></div><details><summary>${tr('Reguli de clasament și calificare','Standings and qualification rules')}</summary>${notice(tr('Campionat tur-retur. Ordine: puncte, golaveraj, goluri marcate. Zonele indică pozițiile, nu calificări garantate înainte de final.','Home and away. Order: points, goal difference, goals scored. Zones indicate positions, not guaranteed qualification before season end.'))}${qualifications.length?notice(qualificationText(s)):''}</details></section>`;}
function nameIn(m,side,id){return C.playerDisplayName(m[side].players.find(p=>p.id===id)?.name)||'';}
function medicalMatchNote(m,e){const s=current?.state,B=root.MFWCalendar;if(!s||m[e.side].id!==s.clubId||m!==s.match&&m!==s.world?.current?.match)return '';const day=m===s.match?B.leagueDay(s):B.cupDay(s,s.world.current),c=B.medicalSpecialist(s,day);
 const duration=B.injuryDuration(s,s.clubId,e.days,day);
 if(B.medicalPolicy(s))return duration<e.days?tr(' · Recuperare estimată în ',' · Estimated recovery in ')+duration+tr(' zile',' days'):'';
 if(!c)return '';const base=e.days-B.medicalReduction(s,e.days),saving=base-duration;return saving>0?' · '+tr('Estimare specialist: −','Medical estimate: −')+saving+' '+tr(saving===1?'zi':'zile',saving===1?'day':'days'):'';}
const dutyLabel=v=>({balanced:tr('Echilibrat','Balanced'),support:tr('Susținere','Support'),attack:tr('Atac','Attack'),defend:tr('Apărare','Defend')})[v]??tr('Necunoscută','Unknown');
function eventText(m,e){if(e.type==='possession')return `${esc(m[e.side].name)} · ${tr('Posesie păstrată','Possession retained')}`;if(e.type==='keeper-switch')return tr('În poartă','In goal')+' · '+esc(nameIn(m,e.side,e.player));if(e.type==='reform'&&e.reposition)return tr('Repoziționare','Repositioning');if(e.type==='reform')return `${tr('Formație','Formation')}: ${esc(e.from)} → ${esc(e.to)}`;if(e.type==='duty')return `${esc(nameIn(m,e.side,e.player))} · ${tr('Sarcină individuală','Individual duty')}: ${esc(dutyLabel(e.to))}`;if(e.type==='card')return `${esc(nameIn(m,e.side,e.player))} · ${e.card==='red'?tr('Cartonaș roșu','Red card'):tr('Cartonaș galben','Yellow card')}`;if(e.type==='injury')return `${esc(nameIn(m,e.side,e.player))} · ${tr('Accidentare','Injury')} · ${e.days} ${tr('zile','days')}${current?.state?.clubBasic&&m[e.side].id===C.USER?' · '+tr('estimare inițială','initial estimate'):''}${medicalMatchNote(m,e)}`;if(e.type==='foul')return `${esc(nameIn(m,e.side,e.player))} · ${tr('Fault','Foul')}`;if(e.type==='tactic')return `${esc(m[e.side].name)} · ${planLabel(e.key)}: ${optLabel(e.key,e.from)} → ${optLabel(e.key,e.to)}`;if(e.type==='sub')return `${esc(nameIn(m,e.side,e.out))} → ${esc(nameIn(m,e.side,e.in))}${e.reason==='injury'?' · '+tr('Schimbare medicală','Injury substitution'):e.reason==='ai'?' · '+(m.assistantMode==='auto'&&m[e.side].id===C.USER?tr('Asistent tactic','Tactical assistant'):tr('Decizie AI','AI decision')):''}`;if(e.type==='turnover')return `${esc(m[e.side].name)} · ${tr('posesie pierdută','possession lost')}`;return `${esc(m[e.side].name)} · ${esc(nameIn(m,e.side,e.player))} — ${e.outcome==='goal'?tr('GOL','GOAL'):e.outcome==='save'?tr('șut apărat','saved shot'):tr('șut pe lângă','shot wide')} ${e.source?' · '+({corner:tr('Corner','Corner'),'free-kick':tr('Lovitură liberă','Free kick'),penalty:tr('Penalty','Penalty')})[e.source]:e.passer?` (${tr('pasă','pass')}: ${esc(nameIn(m,e.side,e.passer))})`:` · ${tr('fără pasă decisivă','unassisted')}`}`;}
function matchFeedback(s){const m=s.match,k=C.userSide(s),other=k==='home'?'away':'home',t=M.minute(m),from=Math.max(0,t-15),recent=M.interval(m,from,t),side=m[k];const players=M.on(side);const tired=players.slice().sort((a,b)=>a.energy-b.energy)[0];const weak=recent[k].shots<recent[other].shots;const plan=side.plan;const suggestion=tired&&tired.energy<72&&side.subs<5&&side.players.some(p=>M.canPlay(p,M.shapeRoles(M.shapeOf(side.plan))[side.xi.indexOf(tired.id)],side.plan)&&!side.used.includes(p.id)&&!side.blocked?.includes(p.id)&&p.energy>tired.energy+5)?tr(`${C.playerDisplayName(tired.name)} are energie ${Math.round(tired.energy)}%. Poți introduce o rezervă proaspătă.`,`${C.playerDisplayName(tired.name)} has ${Math.round(tired.energy)}% energy. Consider a fresh substitute.`):weak&&m[other].plan.press==='high'&&plan.build==='short'?tr('Adversarul presează intens și ai avut mai puține șuturi. Poți încerca o construcție mixtă sau directă.','They press high and you had fewer shots. Consider mixed or direct build-up.'):m[other].plan.line==='high'&&plan.build!=='direct'?tr('Adversarul are linia înaltă. Jocul direct poate căuta spațiul din spatele ei.','Their line is high. Direct play can target the space behind it.'):tr('Urmărește scorul, ocaziile și energia înainte de a schimba planul.','Check the score, chances and energy before changing your plan.');const last=m.events.filter(e=>e.side===k&&((e.type==='sub'&&e.reason!=='injury')||e.type==='tactic')).at(-1);let impact='';if(last&&last.minute<t){const span=Math.min(15,last.minute,t-last.minute);if(span>0){const b=M.interval(m,last.minute-span,last.minute),a=M.interval(m,last.minute,last.minute+span);impact=`<div class="r23-feedback"><h3>${tr('După ultima intervenție','After your last intervention')} · ${last.minute}′</h3><div class="r23-compare"><div><small>${tr('Înainte','Before')} · ${span} min</small><b>${b[k].shots} : ${b[other].shots}</b></div><div><small>${tr('După','After')} · ${span} min</small><b>${a[k].shots} : ${a[other].shots}</b></div></div>${notice(tr('Șuturi echipa ta : adversar, în intervale egale. Observație, nu dovada că intervenția a cauzat rezultatul.','Shots for your team : opponent over equal windows. Observation, not proof the intervention caused the result.'))}</div>`;}}return `<section class="r23-card r23-feedback"><h2>${tr('Ce se întâmplă pe teren','What is happening on the pitch')}</h2><div class="r24102-feedback-range"><span>${from}′–${t}′ · ${tr('Ultimele 15 minute','Last 15 minutes')}</span><b>${recent[k].shots} – ${recent[other].shots}</b><small>${tr('Șuturi: echipa ta / adversar','Shots: your team / opponent')}</small></div>${impact}${t<90?`<p class="r23-assistant"><b>${tr('Asistent','Assistant')}</b> · ${esc(suggestion)}</p>`:''}</section>`;}
// Read-only match centre: use the same actual match state for league and cups.
function matchHeading(s){const c=cupActive(s);return c?`${cupName(c.kind,C.worldNavigation(s).region)} · ${stageName(Math.max(0,c.rounds.length-(c.status==='report'?1:0)),c.teams.length,c.kind)}`:`${tr('Campionat','League')} · ${tr('Etapa','Round')} ${Math.min(s.schedule.length,s.phase==='report'?s.round:s.round+1)}`;}
// R25.10.9: presentation-only 2D viewer, based on the saved sporting journal.
let assistantChoice='auto';
let spatialAnimation=0,spatialPlayback=null,spatialPending=null,spatialWatch='all',spatialSpeed=2,spatialFocus=false,draftDuties={};
function stopSpatialPlayback(){if(spatialAnimation)root.cancelAnimationFrame(spatialAnimation);spatialPlayback?.observer?.disconnect();spatialAnimation=0;spatialPlayback=null;}
function replayIcon(name){
 const paths={play:'M7 4l12 8-12 8z',pause:'M8 5v14M16 5v14',expand:'M9 4H4v5M15 4h5v5M4 15v5h5M20 15v5h-5',shrink:'M4 9h5V4M15 4v5h5M4 15h5v5M15 20v-5h5',restart:'M4 4v6h6M4 10a8 8 0 1 1 1 7'};
 return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" style="vertical-align:middle;pointer-events:none"><path d="${paths[name]}"/></svg>`;
}
// FREE-03.2C5. Results already include the completed round.
function finalStanding(s){
 if(cupActive(s)||!s.results?.length)return '';
 const rows=C.table(s),index=rows.findIndex(x=>x.id===C.USER);
 if(index<0)return '';
 const row=rows[index],prior=C.table({...s,results:s.results.slice(0,-1)});
 const prev=prior.findIndex(x=>x.id===C.USER);
 if(prev<0||row.p<=prior[prev].p)return '';
 const gained=row.pts-prior[prev].pts;
 const result=gained===3?tr('Victorie','Win'):gained===1?tr('Egal','Draw'):tr('Înfrângere','Loss');
 const rank=prior[prev].p&&prev!==index?`${prev+1} → ${index+1}`:String(index+1);
 return `<div class="mfw-ft-impact"><strong>${result} · +${gained}</strong><span>${tr('Loc','Rank')} ${rank} · ${row.pts} ${tr('pct.','pts')}</span></div>`;
}
function finalPlayers(m,side,named){
 const rows=named.slice(0,2).map(p=>{
  const metric=p.goals?[p.goals,tr('Goluri','Goals')]:p.saves?[p.saves,tr('Parade','Saves')]:p.created?[p.created,tr('Pase înaintea șuturilor','Shot assists')]:[p.shots,tr('Șuturi','Shots')];
  return `<div><b title="${esc(C.playerDisplayName(p.name))}">${esc(shortPlayerName(p,m[side].players))}</b><span>${metric[1]} · ${metric[0]}</span></div>`;
 });
 return rows.length?`<div class="mfw-ft-players" aria-label="${tr('Jucătorii tăi','Your players')}">${rows.join('')}</div>`:'';
}
function finalScene(s,m,score,phase,named=[],crowd=null){
 const team=x=>`<div>${crest(x.name,s.color,x.id===(s.appointmentId||C.USER),s.identity)}<b title="${esc(x.name)}">${esc(x.name)}</b></div>`;
 return `<div class="mfw-final-scene"><header><span>${esc(matchVenue(m.home,!!cupActive(s)||!!s.crowdCup))}${crowd?' · '+esc(crowdText(crowd,true)):''}</span><b>90′ · ${phase}</b></header>
  <div class="mfw-final-teams">${team(m.home)}<strong>${score.join(' – ')}</strong>${team(m.away)}</div>
  <div class="mfw-ft-bottom">${finalPlayers(m,s.appointmentId?(m.home.id===s.appointmentId?'home':'away'):C.userSide(s),named)}<button type="button" class="r23-btn" data-final-replay>${replayIcon('play')} ${tr('Reluare 2D','2D replay')}</button></div></div>`;
}
// FREE-03.2C4. Replay navigation never advances the saved match.
function replayIndex(frames,anchor){
 if(!anchor||!frames.length)return 0;
 const same=frames.findIndex(f=>f.minute===anchor.minute&&f.actor===anchor.actor&&f.kind===anchor.kind&&f.from===anchor.from&&f.to===anchor.to);
 if(same>=0)return same;
 const next=frames.findIndex(f=>f.minute>=anchor.minute);
 return next===-1?frames.length-1:next;
}
function replayIncident(m,side,from,to){
 if(to>=90)return null;
 const events=m.events.filter(e=>e.side===side&&e.minute>from&&e.minute<=to);
 return events.find(e=>e.type==='card'&&e.card==='red')||events.find(e=>e.type==='injury')||null;
}
function replayStopNotice(p){
 if(!p.incident)return;
 if(p.chain){p.chain=false;p.chainLabel?.();}
 const e=p.incident;
 const reason=e.type==='card'?tr('Eliminare','Red card'):tr('Accidentare','Injury');
 const line=p.host.querySelector('[data-mfw109-frame]');
 line.textContent=e.minute+'′ · '+reason+' · '+(p.names[e.player]||'');
 p.host.querySelector('[data-mfw109-result]').textContent=M.score(p.m).join(' – ');
 p.host.querySelector('.mfw109-replay-tag').textContent=tr('Pauză','Paused');
 p.host.dataset.incident='true';
}
function spatialBoard(s,m,score,phase,t,named=[]){
 const crowd=C.matchCrowd(s.crowdState??s,m.home.id,m.away.id,s.crowdCup??cupActive(s),!!s.appointmentId);
 return `<div class="r24102-board mfw109-board" data-mfw109-board data-occupancy="${crowd?.occupancy??92}"${t===90?' data-final-scene':''}>${t===90?finalScene(s,m,score,phase,named,crowd):''}<div class="mfw109-score" role="group" aria-label="${tr('Scor și minut salvate','Saved score and minute')}" data-mfw-saved-minute="${t}" data-mfw-score-phase="${t===90?'final':t===45?'half':'live'}" style="--mfw-saved-progress:${100*t/90}%">${t===90?`<button type="button" data-final-return aria-label="${tr('Înapoi la rezultat','Back to result')}">← ${tr('Scor','Score')}</button>`:`<button type="button" data-live-coach aria-haspopup="dialog" aria-label="${tr('Tactică și schimbări','Tactics and substitutions')}">${tr('Tactică','Tactics')}</button>`}<b data-mfw-score-team="home" data-mfw-score-own="${m.home.id===(s.appointmentId||C.USER)}" title="${esc(m.home.name)}">${esc(m.home.name)}</b><strong class="r24102-score-value" title="${tr('Scor salvat','Saved score')}">${score.join(' – ')}</strong><b data-mfw-score-team="away" data-mfw-score-own="${m.away.id===(s.appointmentId||C.USER)}" title="${esc(m.away.name)}">${esc(m.away.name)}</b><small title="${tr('Minut și scor salvate','Saved minute and score')}">${t}′ · ${phase}</small></div><div class="mfw109-field-wrap" style="position:relative">${crowd&&t!==90?'<span style="position:absolute;bottom:3px;left:50%;transform:translateX(-50%);z-index:3;pointer-events:none;white-space:nowrap;font-size:11px;background:#081823df;color:#fff;border-radius:9px;padding:2px 8px">'+esc(crowdText(crowd,true))+'</span>':''}<canvas data-mfw109-pitch title="${tr('Atinge pentru pauză sau redare','Tap to pause or play')}" width="1000" height="600" tabindex="0" role="button" aria-label="${tr('Teren 2D · Redă sau pune pauză','2D pitch · Play or pause')}"></canvas><div class="mfw109-overlay" role="group" aria-label="${tr('Redarea fazei înregistrate','Recorded phase replay')}"><span class="mfw109-replay-tag" aria-hidden="true">${tr('Redare','Replay')}</span><span data-mfw109-frame></span><b data-mfw109-result title="${tr('Scor în redare','Replay score')}"></b></div></div><div class="mfw109-transport"><button type="button" data-mfw109-play aria-label="${tr('Redă sau pune pauză','Play or pause')}">${replayIcon('play')}</button><button type="button" data-mfw109-restart title="${tr('Reia redarea','Replay')}">${replayIcon('restart')}</button><button type="button" data-mfw109-speed title="${tr('Viteză de redare','Playback speed')}">${spatialSpeed}×</button><button type="button" data-mfw109-watch="all" aria-pressed="${spatialWatch==='all'}">${tr('Tot','All')}</button><button type="button" data-mfw109-watch="highlights" aria-label="${tr('Faze importante','Highlights')}" title="${tr('Faze importante','Highlights')}" aria-pressed="${spatialWatch==='highlights'}">${tr('Faze','Keys')}</button><button type="button" data-mfw109-focus aria-label="${tr('Mărește sau restrânge terenul','Expand or reduce pitch')}" aria-pressed="${spatialFocus}">${replayIcon(spatialFocus?'shrink':'expand')}</button><span data-mfw109-progress></span></div></div>`;}
function mountSpatial(s){const host=panel.querySelector('[data-mfw109-board]'),m=cupActive(s)?.match||s?.match;if(!host||m?.spatialVersion!==1){spatialPending=null;return;}const canvas=host.querySelector('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;const t=M.minute(m),pending=spatialPending;spatialPending=null;
 const baseFrom=pending?.from??Math.max(0,t-5),userSide=m.home.id===(s.appointmentId||C.USER)?'home':'away',kit=s.identity?.[userSide],colors={primary:s.color,secondary:s.identity?.secondary||'#142a20',accent:s.identity?.accent||'#ffffff'},ownColor=colors[kit?.base||'primary'];const palette={occupancy:Number(host.dataset.occupancy??92),home:userSide==='home'?ownColor:'#ebf2ff',away:userSide==='away'?ownColor:'#ebf2ff'},luminance=hex=>{const c=hex.replace('#','');return .2126*parseInt(c.slice(0,2),16)+.7152*parseInt(c.slice(2,4),16)+.0722*parseInt(c.slice(4,6),16);};if(luminance(ownColor)>205)palette[userSide==='home'?'away':'home']='#ed7446';const trim=colors[kit?.base==='primary'?'secondary':'primary'];
 const names=Object.fromEntries(['home','away'].flatMap(k=>m[k].players.map(p=>[p.id,C.playerDisplayName(p.name)])));const p=spatialPlayback={host,canvas,ctx,m,baseFrom,frames:[],i:0,elapsed:0,last:0,playing:false,lastPaint:0,palette,names,userSide,kit,trim,chain:!!pending?.chain};
 const replayCache=new Map();
 p.motionQuery=root.matchMedia?.('(prefers-reduced-motion: reduce)');
 p.incident=replayIncident(m,userSide,baseFrom,t);
 const select=(mode,keep=false)=>{
  const prior=keep?(p.frames[p.i]||p.anchor):null;
  if(prior)p.anchor=prior;
  spatialWatch=mode;
  if(!replayCache.has(mode))replayCache.set(mode,M.spatialFrames(m,{from:t===90?0:p.baseFrom,highlights:mode==='highlights'}));
  p.frames=replayCache.get(mode);
  p.i=replayIndex(p.frames,prior);
  const same=prior&&p.frames[p.i]?.from===prior.from&&p.frames[p.i]?.to===prior.to;
  if(!same)p.elapsed=0;
  p.last=0;
  const empty=!p.frames.length;
  for(const el of host.querySelectorAll('[data-mfw109-play],[data-mfw109-restart]'))el.disabled=empty;
  if(empty){
   p.playing=p.chain=false;p.chainLabel?.();
   host.querySelector('[data-mfw109-play]').innerHTML=replayIcon('play');
   host.querySelector('[data-mfw109-result]').textContent='';
  }
  for(const b of host.querySelectorAll('[data-mfw109-watch]'))b.setAttribute('aria-pressed',String(b.dataset.mfw109Watch===mode));
  drawSpatial(p,p.elapsed);
 };
 const play=()=>{if(!p.frames.length)return;if(p.i>=p.frames.length-1&&p.elapsed>=1){p.i=0;p.elapsed=0;}p.playing=!p.playing;p.last=0;host.querySelector('[data-mfw109-play]').innerHTML=replayIcon(p.playing?'pause':'play');if(p.playing&&!spatialAnimation)spatialAnimation=root.requestAnimationFrame(spatialTick);};
 canvas.addEventListener('keydown',e=>{
  if(e.key===' '||e.key==='Enter'){
   e.preventDefault();
   if(!e.repeat)host.querySelector('[data-mfw109-play]').click();
  }else if(e.key==='Escape'&&spatialFocus){
   e.stopPropagation();host.querySelector('[data-mfw109-focus]').click();
  }
 });
 canvas.addEventListener('click',()=>host.querySelector('[data-mfw109-play]').click());
 host.querySelector('[data-live-coach]')?.addEventListener('click',()=>{
  const coach=panel.querySelector('[data-r23-act="coach-panel"]');
  if(!coach||coach.disabled)return;
  if(spatialFocus)host.querySelector('[data-mfw109-focus]').click();
  coach.click();
 });
 if(t===90){
  spatialFocus=false;
  const toggle=host.querySelector('[data-mfw109-focus]');
  toggle.setAttribute('aria-pressed','false');
  toggle.innerHTML=replayIcon('expand');
 }
 p.play=play;host.closest('.mfw109-room').classList.toggle('mfw109-focus',spatialFocus);host.querySelector('[data-mfw109-focus]').addEventListener('click',e=>{spatialFocus=!spatialFocus;host.closest('.mfw109-room').classList.toggle('mfw109-focus',spatialFocus);e.currentTarget.innerHTML=replayIcon(spatialFocus?'shrink':'expand');e.currentTarget.setAttribute('aria-pressed',String(spatialFocus));p.viewport=null;drawSpatial(p,p.elapsed);});
 const chain=panel.querySelector('[data-mfw109-chain]');
 if(chain){
  const label=()=>{
   chain.setAttribute('aria-pressed',String(p.chain));
   chain.textContent=p.chain?tr('Redare auto: pornită','Auto play: on'):tr('Redare auto: oprită','Auto play: off');
  };
  p.chainLabel=label;label();
  chain.addEventListener('click',()=>{
   p.chain=!p.chain;label();
   if(!p.chain||p.playing)return;
   if(!p.frames.length){p.chain=false;label();return;}
   if(host.dataset.incident){
    p.incident=null;
    delete host.dataset.incident;
    host.querySelector('.mfw109-replay-tag').textContent=tr('Redare','Replay');
    drawSpatial(p,p.elapsed);
   }
   if(p.elapsed>=1)spatialChain(p);
   else play();
  });
 }
 host.querySelector('[data-mfw109-play]').addEventListener('click',()=>{if(p.playing){p.chain=false;p.chainLabel?.();}play();});host.querySelector('[data-mfw109-restart]').addEventListener('click',()=>{p.i=0;p.elapsed=0;p.last=0;if(p.host.dataset.incident){delete p.host.dataset.incident;host.querySelector('.mfw109-replay-tag').textContent=tr('Redare','Replay');}drawSpatial(p,0);});host.querySelector('[data-mfw109-speed]').addEventListener('click',e=>{spatialSpeed=spatialSpeed===1?2:spatialSpeed===2?4:1;e.currentTarget.textContent=spatialSpeed+'×';if(!p.playing)drawSpatial(p,p.elapsed);});
 for(const b of host.querySelectorAll('[data-mfw109-watch]'))b.addEventListener('click',()=>{p.chain=false;p.chainLabel?.();select(b.dataset.mfw109Watch,true);});
 if(t===90){
  const replay=host.querySelector('[data-final-replay]'),back=host.querySelector('[data-final-return]');
  p.showResult=()=>{
   p.playing=p.chain=false;
   if(spatialFocus)host.querySelector('[data-mfw109-focus]').click();
   host.querySelector('[data-mfw109-play]').innerHTML=replayIcon('play');
   const restore=host.contains(document.activeElement);
   host.setAttribute('data-final-scene','');
   if(restore)replay.focus({preventScroll:true});
  };
  back.onclick=p.showResult;
  replay.onclick=()=>{
   host.removeAttribute('data-final-scene');
   select(spatialWatch);
   back.focus({preventScroll:true});
   play();
  };
 }
 select(pending?.watch??(t===90?'highlights':spatialWatch));
 if(root.ResizeObserver){
  const strip=host.querySelector('.mfw109-transport');
  p.observer=new root.ResizeObserver(entries=>{
   if(spatialPlayback!==p)return;
   for(const {target,contentRect} of entries){
    if(target===strip&&contentRect.height>0){
       // UI-02: a short strip only exists when the transport is a vertical side column. A horizontal
       // bar under the pitch (desktop, wide windows) is always short; treating it as one moved the
       // pitch into the 88px column, which made the bar tall again: the layout flipped every frame.
       const had=host.hasAttribute('data-short-strip'),compact=contentRect.height>contentRect.width&&contentRect.height<(had?226:210);
       if(compact!==had){const now=Date.now();p.stripFlips=(p.stripFlips||[]).filter(t=>now-t<2000);if(p.stripFlips.length<4){p.stripFlips.push(now);host.toggleAttribute('data-short-strip',compact);}else if(had)host.removeAttribute('data-short-strip');}
    }
    if(target===canvas){
     p.viewport=contentRect;
     drawSpatial(p,p.elapsed);
    }
   }
  });
  p.observer.observe(canvas);
  if(strip)p.observer.observe(strip);
 }
 if(!pending?.auto||!p.frames.length||root.matchMedia('(prefers-reduced-motion: reduce)').matches){
  p.chain=false;p.chainLabel?.();
  if(p.incident)replayStopNotice(p);
 }else{
  host.removeAttribute('data-final-scene');
  play();
 }
}
function spatialTick(now){spatialAnimation=0;const p=spatialPlayback;if(!p||!p.host.isConnected||!p.playing||document.hidden||panel.inert||stale){if(p){p.playing=false;p.chain=false;p.chainLabel?.();p.host.querySelector('[data-mfw109-play]').innerHTML=replayIcon('play');}return;}const delta=p.last?Math.min(100,now-p.last):0;p.last=now;let remaining=delta*spatialSpeed;
 while(remaining>0){
  const duration=p.frames[p.i]?.kind==='shot'?1460:820;
  const used=Math.min(remaining,Math.max(0,(1-p.elapsed)*duration));
  p.elapsed+=used/duration;remaining-=used;
  if(p.elapsed<1-1e-9)break;
  p.elapsed=1;
  if(p.i>=p.frames.length-1)break;
  p.i++;p.elapsed=0;
 }if(p.elapsed>=1){p.elapsed=1;p.playing=false;p.host.querySelector('[data-mfw109-play]').innerHTML=replayIcon('play');}if(now-p.lastPaint>=16||!p.playing){p.lastPaint=now;drawSpatial(p,p.elapsed);}if(p.playing)spatialAnimation=root.requestAnimationFrame(spatialTick);else if(p.showResult)p.showResult();else if(p.incident){if(!p.host.dataset.incident||p.chain)replayStopNotice(p);}else if(p.chain)spatialChain(p);}
async function spatialChain(p){const s=current?.state,c=cupActive(s),m=c?.match||s?.match,t=m?M.minute(m):90;if(spatialPlayback!==p||!active||tab!=='match'||m!==p.m||t>=90||t===45||M.assistantAdvice(m)||document.hidden||panel.inert||stale||panel.querySelector('dialog[open]')||draftXI||draftPlan||Object.values(draftSubs).some(Boolean)||Object.keys(draftDuties).length){p.chain=false;p.chainLabel?.();return;}spatialPending={from:t,watch:spatialWatch,auto:true,chain:true};if(!await commit({type:c?'cup-advance':'advance',mode:'live'})){spatialPending=null;}}
// FREE-03.2C7: draw in pitch coordinates. Body animation follows the recorded stride.
function drawMatchPlayer(p,q,k,x,y,stride,heading,actor,receiver,size,pose=null){
 const ctx=p.ctx,keeper=q.role==='GK',own=k===p.userSide;
 const cloth=keeper?(k==='home'?'#ffbd42':'#fb86bb'):p.palette[k];
 const trim=own&&!keeper?p.trim:'#20394b',ink='#102530';
 const skin=['#e5a678','#995738','#ffc599','#b87046'][q.slot%4];
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 ctx.fillStyle='#071e24a6';ctx.beginPath();ctx.ellipse(2,17,14,4,0,0,Math.PI*2);ctx.fill();
 if(actor||receiver){
  ctx.beginPath();ctx.ellipse(0,14,19,8,0,0,Math.PI*2);
  ctx.strokeStyle='#092a28';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle=actor?'#ffdf57':'#9af3ff';ctx.lineWidth=2.8;ctx.stroke();
  if(actor){
   ctx.fillStyle='#ffe056';ctx.beginPath();ctx.moveTo(-6,-30);ctx.lineTo(6,-30);ctx.lineTo(0,-24);ctx.closePath();ctx.fill();
  }
 }
 if(pose?.dive)ctx.rotate(pose.dive);
 ctx.lineCap='round';ctx.lineJoin='round';
 const line=(x1,y1,x2,y2,width,color)=>{
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 };
 for(const sign of [-1,1]){
  const kick=sign===heading?(pose?.kick||0):0;
  const foot=sign*(5+stride*4+kick*10),base=15+sign*stride*2-7*kick;
  line(sign*4,7,foot,base,6,ink);line(sign*4,8,foot,base,3.8,cloth);
  line(foot,base,foot+2.5*heading,base,4,ink);
  const reach=pose?.reach||0,handX=sign*(14-10*reach),handY=2-sign*stride*5-27*reach;
  line(sign*9,-6,handX,handY,6,ink);
  line(sign*9,-6,handX,handY,3.8,keeper?'#fff':skin);
 }
 ctx.fillStyle=ink;ctx.fillRect(-9,2,18,8);
 line(-8,8,8,8,1.5,'#ffffff8c');
 ctx.translate(0,-Math.abs(stride)*1.3);
 ctx.beginPath();ctx.moveTo(-6,-13);ctx.lineTo(-13,-10);ctx.lineTo(-16,-4);ctx.lineTo(-10,-1);
 ctx.lineTo(-9,5);ctx.lineTo(9,5);ctx.lineTo(10,-1);ctx.lineTo(16,-4);ctx.lineTo(13,-10);ctx.lineTo(6,-13);ctx.closePath();
 ctx.fillStyle=cloth;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke();
 ctx.save();ctx.clip();ctx.fillStyle=trim;
 const pattern=own&&!keeper?p.kit?.pattern:'plain';
 if(pattern==='vertical')ctx.fillRect(-4,-13,8,20);
 if(pattern==='horizontal'){ctx.fillRect(-10,-8,20,5);ctx.fillRect(-10,1,20,3);}
 if(pattern==='halves')ctx.fillRect(0,-13,12,20);
 if(pattern==='sash')line(-10,5,10,-12,5,trim);
 if(pattern==='chevron'){line(-10,-10,0,-4,4,trim);line(0,-4,10,-10,4,trim);}
 ctx.fillStyle='#001d3844';ctx.fillRect(6,-10,4,16);
 line(-12,-10,12,-10,1.6,'#ffffff96');ctx.restore();
 ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.strokeStyle=ink;ctx.lineWidth=2.5;ctx.fillStyle='#fff';
 const number=String(q.slot+1);ctx.strokeText(number,0,-2);ctx.fillText(number,0,-2);
 ctx.beginPath();ctx.arc(heading,-16,5.6,0,Math.PI*2);ctx.fillStyle=skin;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle=['#392d28','#28252a','#9d6337','#4c3227','#dbab60'][q.slot%5];ctx.beginPath();ctx.arc(heading,-17,5.1,Math.PI*.87,Math.PI*2.15);ctx.fill();
 ctx.restore();
}
// FREE-03.2C8: presentation only. All shot outcomes and endpoints come from the journal.
function shotMotion(f,t){
 const limit=x=>Math.max(0,Math.min(1,x)),dir=f.side==='home'?1:-1;
 const travel=limit((t-.14)/.54),after=limit((t-.68)/.32);
 const goal=f.outcome==='goal',save=f.outcome==='save';
 const arc=4*travel*(1-travel);
 const lift=arc*(save?9:goal?16:21);
 const recoil=goal?Math.sin(after*Math.PI)*Math.exp(-after*1.25):0;
 const depth=goal?15*Math.sin(Math.min(1,after*2)*Math.PI/2)-5*Math.max(0,after*2-1):save?0:18*after;
 const x=f.from[0]+(f.to[0]-f.from[0])*travel+dir*depth;
 const y=f.from[1]+(f.to[1]-f.from[1])*travel;
 const reaction=limit((t-.28)/.4),reach=reaction*reaction*(3-2*reaction);
 return {ball:[x,y-lift],lift,reach,recoil,dir,travel,after,arrived:t>=.68};
}
function drawGoalNet(ctx,right,impact){
 ctx.save();ctx.translate(right?988:12,300);ctx.scale(right?1:-1,1);
 const bulge=impact*10;
 ctx.fillStyle='#061d24a8';ctx.fillRect(0,-40,21,80);
 ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(20,-36);ctx.quadraticCurveTo(20+bulge*2,0,20,36);ctx.lineTo(0,40);ctx.closePath();
 ctx.fillStyle='#e2f9ff35';ctx.fill();
 ctx.beginPath();
 for(let i=1;i<=4;i++){
  const x=i*5,h=40-i;
  ctx.moveTo(x,-h);ctx.quadraticCurveTo(x+bulge*i/2,0,x,h);
 }
 for(let i=-6;i<=6;i++){
  const y=i*6;
  ctx.moveTo(0,y);ctx.lineTo(20+bulge*(1-y*y/1296),y*.9);
 }
 ctx.strokeStyle='#e1ffffa8';ctx.lineWidth=1.1;ctx.stroke();
 ctx.beginPath();ctx.moveTo(0,-40);ctx.lineTo(20,-36);ctx.quadraticCurveTo(20+bulge*2,0,20,36);ctx.lineTo(0,40);
 ctx.lineWidth=2;ctx.strokeStyle='#c2dfeb';ctx.stroke();
 ctx.strokeStyle='#fff';ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(0,-41);ctx.lineTo(0,41);ctx.stroke();
 ctx.restore();
}
function drawPitchSurface(ctx){
 const grad=ctx.createLinearGradient(0,0,0,600);
 grad.addColorStop(0,'#165642');grad.addColorStop(.46,'#318455');grad.addColorStop(1,'#17513e');
 ctx.fillStyle=grad;ctx.fillRect(0,0,1000,600);
 for(let i=0;i<16;i++){
  ctx.fillStyle=i%2?'#e4ffb20e':'#062f2315';ctx.fillRect(i*62.5,0,62.5,600);
 }
 // Fixed blade pattern avoids shimmer and does not consume match RNG.
 let seed=427;
 for(let i=0;i<8400;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  ctx.fillStyle=i%2?'#eeffca17':'#06271d20';
  ctx.fillRect((seed>>>16)%1000,(seed&65535)%600,1+(i%3),1);
 }
 for(const x of [180,820]){
  const lamp=ctx.createRadialGradient(x,58,8,x,58,396);
  lamp.addColorStop(0,'#f1ffdb22');lamp.addColorStop(1,'#f1ffdb00');
  ctx.fillStyle=lamp;ctx.fillRect(0,0,1000,600);
 }
 const shade=ctx.createRadialGradient(500,290,196,500,290,582);
 shade.addColorStop(0,'#001c2100');shade.addColorStop(1,'#001c2142');
 ctx.fillStyle=shade;ctx.fillRect(0,0,1000,600);
 ctx.strokeStyle='#e2f5dfb8';ctx.lineWidth=2.4;ctx.lineJoin='round';ctx.strokeRect(12,12,976,576);ctx.beginPath();ctx.moveTo(500,12);ctx.lineTo(500,588);ctx.stroke();ctx.beginPath();ctx.arc(500,300,89,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#e2f5df';ctx.beginPath();ctx.arc(500,300,3.8,0,Math.PI*2);ctx.fill();for(const x of [12,823]){ctx.strokeRect(x,135,165,330);}ctx.strokeRect(12,225,55,150);ctx.strokeRect(933,225,55,150);/* Penalty arcs and corner marks are presentation only. */for(const [x,a,b] of [[118,-.86,.86],[882,Math.PI-.86,Math.PI+.86]]){ctx.beginPath();ctx.arc(x,300,89,a,b);ctx.stroke();}for(const [x,y,a] of [[12,12,0],[988,12,Math.PI/2],[988,588,Math.PI],[12,588,Math.PI*1.5]]){ctx.beginPath();ctx.arc(x,y,10,a,a+Math.PI/2);ctx.stroke();}for(const x of [118,882]){ctx.beginPath();ctx.arc(x,300,3.8,0,Math.PI*2);ctx.fill();}
 // Stadium surround with visible MFW advertising (not extra UI panels).
 ctx.fillStyle='#102d25';ctx.fillRect(0,-18,1000,13);ctx.fillRect(0,605,1000,13);ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillStyle='#c7ed82';for(const x of [70,225,775,930]){ctx.fillText('MFW',x,-8);ctx.fillText('MFW',x,615);}ctx.fillText('MFW - MANAGER FOOTBALL WORLD',500,-8);ctx.fillText('START SMALL. DREAM BIG.',500,615);
}
function stadiumSeats(ctx,palette){
 // Local coordinates run along the rail, then away from the grass.
 function tier(length,rows,color){
  ctx.fillStyle='#0a171e';ctx.fillRect(0,0,length,rows*9+4);
  for(let row=0;row<rows;row++){
   const y=4+9*row;
   ctx.fillStyle=row%2?'#253844':'#1b303a';ctx.fillRect(0,y,length,7);
   for(let x=5+row%2*4;x<length-4;x+=8){
    if(x%100<10)continue;
    const hash=Math.imul(x*73+row*509,2654435761);
    const seed=Math.imul(hash^(hash>>>16),2246822519)>>>0;
    if(seed%100>=(palette.occupancy??92))continue;
    ctx.fillStyle=[color,color,color,'#b3c2c7','#526678','#26333e','#e7c372'][seed%7];
    const cx=x+(seed%3)-1,cy=y+((seed>>>9)%3);
    ctx.beginPath();ctx.ellipse(cx,cy+3,3.5,2.7,0,0,2*Math.PI);ctx.fill();
    ctx.fillStyle=['#553e37','#c08d70','#e9ba8d','#201e23'][(seed>>>12)%4];
    ctx.beginPath();ctx.arc(cx,cy+1,1.9,0,Math.PI*2);ctx.fill();
   }
  }
  for(let x=0;x<length;x+=100){
   ctx.fillStyle='#596369';ctx.fillRect(x,3,7,rows*9);
   ctx.fillStyle='#182a32';for(let j=0;j<rows*2;j++)ctx.fillRect(x,4+j*4.5,7,2);
  }
  ctx.fillStyle=color;ctx.fillRect(0,1,length,2);
 }
 for(const side of ['home','away']){
  const left=side==='home',color=palette[side];
  ctx.save();ctx.translate(left?-12:1012,left?0:600);ctx.rotate(left?Math.PI/2:-Math.PI/2);
  tier(600,11,color);ctx.restore();
  for(const top of [true,false]){
   ctx.save();ctx.translate(left?0:650,top?-1:601);ctx.scale(1,top?-1:1);
   tier(350,2,color);ctx.restore();
  }
 }
}
function stadiumReaction(ctx,palette,f,shot){
 if(!shot?.arrived||f.outcome!=='goal')return;
 const left=f.side==='home',t=shot.after;
 ctx.save();ctx.fillStyle=palette[f.side];
 // Scarves rise in a staggered wave, then stay raised on the paused goal.
 for(let i=0;i<16;i++){
  const x=(left?18:668)+i*21;
  const lift=Math.min(1,Math.max(0,t*3-i%4*.28));
  if(!lift)continue;
  for(const y of [-7,607]){
   ctx.save();ctx.translate(x,y+(y<0?-1:1)*lift*7);ctx.rotate(.23*Math.sin(t*7+i));
   ctx.fillStyle='#dca87e';
   for(const hand of [-6,6])ctx.fillRect(hand,-1,2,(y<0?1:-1)*lift*8);
   ctx.fillStyle='#11242c';ctx.fillRect(-9,-3,18,6);
   ctx.fillStyle=palette[f.side];ctx.fillRect(-8,-2,16,4);
   ctx.fillStyle='#fff';ctx.fillRect(-6,-2,2,4);ctx.fillRect(4,-2,2,4);ctx.restore();
  }
 }
 for(let i=0;i<6;i++){
  const y=50+100*i,dir=left?-1:1;
  ctx.save();ctx.translate(left?-14:1014,y);ctx.scale(dir,1);
  ctx.rotate(.17*Math.sin(i+7*t));
  ctx.fillStyle='#ccd6d6';ctx.fillRect(0,-18,2,36);
  ctx.fillStyle=palette[f.side];ctx.fillRect(2,-18,18+9*t,20);
  ctx.fillStyle='#11242c';ctx.fillRect(2,-10,18+9*t,4);ctx.restore();
 }
 ctx.restore();
}
function paintPitch(p,scale){
 const density=Math.min(2,Math.max(1,Math.ceil(scale)));
 const key=p.palette.home+'|'+p.palette.away+'|'+p.palette.occupancy;
 if(p.surface?.density!==density||p.surface.key!==key){
  const layer=p.canvas.ownerDocument?.createElement('canvas');
  if(!layer){drawPitchSurface(p.ctx);stadiumSeats(p.ctx,p.palette);return;}
  layer.width=1240*density;layer.height=640*density;
  const brush=layer.getContext('2d');
  if(!brush){drawPitchSurface(p.ctx);stadiumSeats(p.ctx,p.palette);return;}
  brush.setTransform(density,0,0,density,120*density,20*density);
  drawPitchSurface(brush);stadiumSeats(brush,p.palette);p.surface={layer,density,key};
 }
 p.ctx.drawImage(p.surface.layer,-120,-20,1240,640);
}
// Each recorded lineup describes the start of a step. Only blend linked touches.
function playerMotion(f,next,k,q,t,size){
 const attack=k===f.side,actor=q.id===f.actor,receiver=q.id===f.target;
 const keeper=q.role==='GK',press=!attack&&q.id===f.defender;
 const linked=f.ok&&f.kind!=='shot'&&next?.side===f.side&&next.actor===(f.target||f.actor)
  &&next.from[0]===f.to[0]&&next.from[1]===f.to[1];
 const dest=linked?next.positions[k].find(v=>v.id===q.id)?.at:null;
 const start=actor?f.from:q.at;
 const carry=actor&&f.kind==='dribble';
 const contact=(receiver&&f.ok)||(press&&!f.ok&&f.kind!=='shot')||(carry&&f.ok);
 const end=contact?f.to:dest||start;
 const dx=end[0]-start[0],dy=end[1]-start[1],dir=k==='home'?1:-1;
 const ease=t*t*(3-2*t),wave=linked||contact?4*t*(1-t):ease;
 const u=carry&&f.ok?t:ease;
 let x=start[0]+dx*u,y=start[1]+dy*u;
 const bx=f.from[0]+(f.to[0]-f.from[0])*t,by=f.from[1]+(f.to[1]-f.from[1])*t;
 const gap=Math.hypot(bx-x,by-y),near=Math.max(0,1-gap/530);
 let run=0,bend=0;
 if(carry&&!f.ok){
  const chase=Math.min(.72,65/Math.max(1,Math.hypot(f.to[0]-x,f.to[1]-y)));
  x+=(f.to[0]-x)*chase*t;y+=(f.to[1]-y)*chase*t;
 }else if(!keeper&&!actor){
  if(attack){
   // Peel away into a passing lane. The receiver settles at the recorded touch.
   run=receiver?-dir*10:dir*near*(q.role==='FWD'?28:q.role==='MID'?18:6);
   bend=(y<300?-1:1)*(receiver?8:near*14);
  }else if(!contact){
   const close=Math.min(Math.max(0,gap-42),press?40:near*15)/Math.max(1,gap);
   run=(bx-x)*close;bend=(by-y)*close;
  }
  x+=run*wave;y+=bend*wave;
 }
 const pace=Math.hypot(dx,dy)+2*Math.hypot(run,bend)+(carry&&!f.ok?45:0);
 const cycles=Math.max(1,Math.min(3,Math.round(pace/46)));
 const stride=Math.min(1,pace/24)*Math.sin(t*cycles*2*Math.PI);
 const look=actor?f.to[0]-f.from[0]:bx-x;
 const heading=Math.abs(look)>6?Math.sign(look):dir;
 return {x:Math.max(12,Math.min(988,x)),y:Math.max(18,Math.min(588,y))-14*size,stride,heading};
}
function spaceFigures(figures,f,t,size){
 // Ease the contact constraint between passer and receiver across linked touches.
 const weights=figures.map(({q})=>{
  if(q.id===f.actor)return f.kind==='pass'?t:0;
  if(q.id===(f.ok?f.target:f.defender))return f.kind==='shot'?0:1-t;
  return 1;
 });
 const gap=34*size;
 for(let i=0;i<figures.length;i++)for(let j=i+1;j<figures.length;j++){
  const a=figures[i],b=figures[j],dx=b.x-a.x,dy=b.y-a.y;
  if(Math.abs(dx)>=gap||Math.abs(dy)>=gap)continue;
  const d=Math.hypot(dx,dy);
  if(d>=gap)continue;
  const push=(gap-d)/Math.max(1,weights[i]+weights[j]);
  const x=d?dx/d:1,y=d?dy/d:0;
  a.x-=x*push*weights[i];a.y-=y*push*weights[i];
  b.x+=x*push*weights[j];b.y+=y*push*weights[j];
 }
 for(const v of figures){
  v.x=Math.max(12,Math.min(988,v.x));
  v.y=Math.max(18-14*size,Math.min(588-14*size,v.y));
 }
}
// Anchor the attacking goal. Bound the crop by the shot origin and end point.
function replayZoom(f,t,speed,reduced){
 if(reduced||speed>=4||f?.kind!=='shot')return 1;
 const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
 const envelope=smooth(t/.56)*smooth((1-t)/.29);
 const anchor=f.side==='home'?1020:-20;
 const span=Math.max(Math.abs(f.from[0]-anchor),Math.abs(f.to[0]-anchor));
 const height=Math.max(Math.abs(f.from[1]-300),Math.abs(f.to[1]-300));
 const room=Math.min(speed===2?.22:.42,1040/(span+50)-1,320/(height+65)-1);
 return 1+Math.max(0,room)*envelope;
}
function replayHighlight(ctx,f,shot,label,scale,ox,oy,dpr){
 if(!shot?.arrived)return;
 const color=f.outcome==='goal'?'#dafa69':f.outcome==='save'?'#86e3ff':'#ffe1a0';
 ctx.save();
 ctx.strokeStyle=color;ctx.lineWidth=2.5;
 ctx.beginPath();ctx.arc(...shot.ball,14,0,Math.PI*2);ctx.stroke();
 // Prefer the empty margin beyond the anchored goal, otherwise use the opposite flank.
 ctx.setTransform(scale,0,0,scale,ox+20*scale,oy+20*scale);
 const unit=Math.max(1,Math.min(2.2,13*dpr/scale/16));
 const margin=ox/scale+20;
 const edge=162;
 const inset=margin>=edge+140*unit?1000+(edge+margin)/2:155;
 ctx.translate(f.side==='home'?inset:1000-inset,8+16*unit);
 ctx.scale(unit,unit);ctx.fillStyle='#061d21ef';
 if(ctx.roundRect){ctx.beginPath();ctx.roundRect(-62,-16,124,32,12);ctx.fill();}
 else ctx.fillRect(-62,-16,124,32);
 ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.font='bold 16px system-ui';ctx.fillText(label,0,1,112);
 ctx.restore();
}
function drawSpatial(p,fraction){const {canvas,ctx,m,frames}=p,rect=p.viewport||canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;const dpr=Math.min(1.75,root.devicePixelRatio||1,Math.sqrt(2400000/(rect.width*rect.height))),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const scale=Math.min(w/1040,h/640),ox=(w-1040*scale)/2,oy=(h-640*scale)/2;ctx.setTransform(1,0,0,1,0,0);const surround=ctx.createLinearGradient(0,0,w,h);surround.addColorStop(0,'#193d32');surround.addColorStop(1,'#0c241f');ctx.fillStyle=surround;ctx.fillRect(0,0,w,h);ctx.setTransform(scale,0,0,scale,ox+20*scale,oy+20*scale);
 const shot=frames[p.i]?.kind==='shot'?shotMotion(frames[p.i],fraction):null;
 const zoom=replayZoom(frames[p.i],fraction,typeof spatialSpeed==='number'?spatialSpeed:1,p.motionQuery?.matches);
 if(zoom>1){
  const anchor=shot.dir===1?1020:-20;
  ctx.translate(anchor,300);ctx.scale(zoom,zoom);ctx.translate(-anchor,-300);
 }
 paintPitch(p,scale);
 stadiumReaction(ctx,p.palette,frames[p.i],shot);
 drawGoalNet(ctx,false,shot?.dir===-1?shot.recoil:0);
 drawGoalNet(ctx,true,shot?.dir===1?shot.recoil:0);
 const f=frames[p.i];
 if(p.incident&&!p.playing&&(!f||fraction>=1||p.host.dataset.incident)){
  replayStopNotice(p);
  p.host.querySelector('[data-mfw109-progress]').textContent=f?(p.i+1)+'/'+frames.length:'0/0';
  if(!f)return;
 }
 if(p.host.dataset.incident&&p.playing){
  delete p.host.dataset.incident;
  p.host.querySelector('.mfw109-replay-tag').textContent=tr('Redare','Replay');
 }
 if(!f){p.host.querySelector('[data-mfw109-frame]').textContent=tr('Nicio fază disponibilă','No recorded phase');p.host.querySelector('[data-mfw109-progress]').textContent='0/0';return;}
 const lerp=(a,b,t)=>a+(b-a)*t;
 const ball=shot?shot.ball:[lerp(f.from[0],f.to[0],fraction),lerp(f.from[1],f.to[1],fraction)];
 if(!shot){
  ctx.strokeStyle='#f2f8d285';ctx.lineWidth=2;ctx.setLineDash([7,9]);ctx.beginPath();ctx.moveTo(...f.from);ctx.lineTo(...f.to);ctx.stroke();ctx.setLineDash([]);
 }else if(shot.travel>0&&shot.travel<1){
  const tail=shotMotion(f,Math.max(.14,fraction-.075)).ball;
  ctx.strokeStyle='#fffdcd9c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(...tail);ctx.lineTo(...ball);ctx.stroke();
 }
 const figures=[],size=Math.max(.94,Math.min(1.34,17/(42*scale/dpr)));
 for(const k of ['home','away'])for(const q of f.positions[k]){
  let {x,y,stride,heading}=playerMotion(f,frames[p.i+1],k,q,fraction,size);
  let pose=f.kind==='pass'&&q.id===f.actor?{kick:Math.max(0,1-fraction*5)}:null;
  if(shot&&q.id===f.actor){
   heading=shot.dir;
   pose={kick:Math.max(0,1-Math.abs(fraction-.14)/.14)};
  }
  if(shot&&q.id===f.defender&&q.role==='GK'){
   const reach=shot.reach,sign=f.from[1]<300?-1:1;
   const dive=-shot.dir*reach*(f.outcome==='save'?1.1:.88);
   pose={dive,reach};
   if(f.outcome==='save'){
    // Bring both gloves to the recorded contact point.
    x=lerp(x,f.to[0]-25*size*Math.sin(dive),reach);
    y=lerp(y,f.to[1]+25*size*Math.cos(dive),reach);
   }else{
    y+=sign*reach*26;
    x-=shot.dir*reach*7;
   }
  }
  figures.push({q,k,x,y,stride,heading,pose,order:q.id===f.actor?2:q.id===f.target?1:0});
 }
 spaceFigures(figures,f,fraction,size);
 figures.sort((a,b)=>a.order-b.order||a.y-b.y);
 for(const v of figures)drawMatchPlayer(p,v.q,v.k,v.x,v.y,v.stride,v.heading,v.order===2,v.order===1,size,v.pose);
 ctx.fillStyle='#15231e';ctx.beginPath();ctx.ellipse(ball[0]+2,ball[1]+4+(shot?.lift||0),6,3,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#172822';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ball[0],ball[1],6.5,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#263a33';ctx.beginPath();ctx.arc(ball[0],ball[1],2,0,Math.PI*2);ctx.fill();
 if(p.host.dataset.incident)return;
 const label=shot&&!shot.arrived?tr('Șut','Shot'):f.kind==='shot'?(f.outcome==='goal'?tr('GOL','GOAL'):f.outcome==='save'?tr('Parat','Saved'):tr('Pe lângă','Wide')):f.kind==='dribble'?(f.ok?tr('Dribling','Dribble'):tr('Deposedat','Tackled')):f.ok?tr('Pasă','Pass'):tr('Intercepție','Interception');
 replayHighlight(ctx,f,shot,label,scale,ox,oy,dpr);
 const action=p.host.querySelector('[data-mfw109-frame]'),out=p.host.querySelector('[data-mfw109-result]'),progress=p.host.querySelector('[data-mfw109-progress]');const info=`${f.minute}′ · ${p.names[f.actor]||''} · ${label}`;if(action.textContent!==info)action.textContent=info;const tally=f.score.slice();if(f.outcome==='goal'&&shot?.arrived)tally[f.side==='home'?0:1]++;const sc=tally.join(' – '),counter=`${p.i+1}/${frames.length}`;if(out.textContent!==sc)out.textContent=sc;if(progress.textContent!==counter)progress.textContent=counter;
}
// Read-only representation of the selected formation, not new player coordinates.
function formationPreview(plan){
 const shape=M.shapeOf(plan),roles=M.shapeRoles(shape),groups=['GK','DEF','MID','FWD'].map(r=>[r,roles.filter(v=>v===r).length]);
 return `<div class="mfw-tactic-formation" data-mfw-formation-preview data-mfw-shape="${esc(shape)}" role="img" aria-label="${esc(tr('Formație','Formation')+' '+shape+' · '+groups.map(([r,n])=>role(r)+' '+n).join(' · '))}">${groups.map(([r,n])=>`<span aria-hidden="true" data-mfw-shape-role="${r}" data-count="${n}">${'<i></i>'.repeat(n)}</span>`).join('')}</div>`;
}
function refreshTacticPresentation(host,plan,status){
 for(const label of host.querySelectorAll('label[data-mfw-tactic-base]')){
  const select=label.querySelector('select');
  select?._mfwSyncPicker?.();
  if(select)label.dataset.mfwTacticPending=String(select.value!==label.dataset.mfwTacticBase);
 }
 const preview=host.querySelector('[data-mfw-formation-preview]');
 if(preview&&preview.dataset.mfwShape!==M.shapeOf(plan))preview.outerHTML=formationPreview(plan);
 const summary=host.querySelector('[data-mfw-decision-summary]');
 if(summary&&status){summary.textContent=status.textContent;summary.dataset.mfwCxPending=status.dataset.mfwCxPending;summary.classList.toggle('r24102-invalid',status.classList.contains('r24102-invalid'));}
}
// FREE-03.2C3.5 — project the same order as spatialCoach without mutating the match.
function liveDutyPlayers(m,side,plan){
 const ids=(draftXI||side.xi).map((id,i)=>draftSubs[i]||id);
 const byId=new Map(side.players.map(p=>[p.id,p]));
 const shape=M.shapeOf(plan),roles=M.shapeRoles(shape);
 const xi=shape===M.shapeOf(side.plan)?ids:M.recommend(ids.map(id=>byId.get(id)),plan,ids,true);
 return xi.flatMap((id,i)=>{
  const p=byId.get(id);
  if(!p||side.inactive.includes(id)||(m.flexKeeperVersion===1?i===0:p.role==='GK'))return [];
  return [{p,r:roles[i]}];
 });
}
function liveDutyOrders(m,side){
 const eligible=new Set(liveDutyPlayers(m,side,draftPlan||side.plan).map(({p})=>p.id));
 return Object.fromEntries(Object.entries(draftDuties).filter(([id,value])=>
  eligible.has(id)&&value!==(side.duties?.[id]||'balanced')));
}
function liveDutyRows(m,side,plan){
 return `<div class="r23-lineups">${liveDutyPlayers(m,side,plan).map(({p,r})=>`<label class="r23-field"${tacticalDraftAttrs(side.duties?.[p.id]||'balanced')}><span><small>${r}${side.xi.includes(p.id)?'':' ↑'}</small> ${esc(C.playerDisplayName(p.name))}</span><select data-mfw109-duty="${esc(p.id)}">${M.duties.map(v=>`<option value="${v}"${(draftDuties[p.id]||side.duties?.[p.id]||'balanced')===v?' selected':''}>${esc(dutyLabel(v))}</option>`).join('')}</select></label>`).join('')}</div>`;
}
function refreshLiveDuties(host,m,side){
 const pane=host.querySelector('.lb-duties'),list=pane?.querySelector('.r23-lineups');
 if(!list)return;
 const top=pane.scrollTop;
 list.outerHTML=liveDutyRows(m,side,draftPlan||side.plan);
 compactSelectors(pane);
 pane.scrollTop=top;
}
function spatialChoices(s,plan){
 const side=s.match[C.userSide(s)];
 const shape=`<div class="mfw-tactic-shape-row"><label class="r23-field"${tacticalDraftAttrs(M.shapeOf(side.plan))}><span>${tr('Formație în joc','In-match formation')}</span><select data-mfw109-formation>${Object.keys(M.formations).map(f=>`<option value="${f}"${M.shapeOf(plan)===f?' selected':''}>${f}</option>`).join('')}</select></label>${formationPreview(plan)}</div>`;
 const duties=liveDutyRows(s.match,side,plan);
 return `<section class="mfw-lb-plan" hidden>
  <div class="lb-settings" tabindex="0" aria-label="${tr('Tactică','Tactics')}">
   ${shape}${tactics(plan,true,side.plan)}<p class="r23-note">${tr('Schimbările de jucători folosesc posturile actuale; noua formație redistribuie apoi același lot.','Substitutions use the current slots; the new formation then redistributes the same XI.')}</p>
  </div>
  <div class="lb-duties" tabindex="0" aria-label="${tr('Roluri','Duties')}">
   <h3>${tr('Sarcini individuale','Individual duties')}</h3>${duties}
  </div>
 </section>`;
}

// MATCHART-02: deterministic display names only; never modify a club or save.
function stadiumName(name=''){return C.clubVenueName(name);}
// LOG-01: cup sides order the score and shootout, never the venue.
function fixtureLocation(cup,home){
 return cup?tr('Teren neutru','Neutral venue'):home?tr('Acasă','Home'):tr('Deplasare','Away');
}
function matchVenue(home,neutral=false){
 return !home?'':neutral?fixtureLocation(true):stadiumName(home.name);
}
function homeFixtureVenue(ctx,user){
 if(!ctx.opponent)return '';
 const home=(ctx.live||ctx.phase==='report')&&ctx.match?ctx.match.home:ctx.ownSide==='home'?user:ctx.ownSide==='away'?ctx.opponent:null;
 return matchVenue(home,!!ctx.cup);
}
function venueMarkup(venue,cls=''){
 return venue?'<small class="mfw-match-venue '+cls+'" data-mfw-match-venue="'+esc(venue)+'" title="'+esc(venue)+'">'+esc(venue)+'</small>':'';
}
function matchBanner(s,home,away,score,phase,minute=null){const team=(x,loc,side)=>`<div class="r24102-team"><div class="r2411-match-identity">${crest(x.name,s.color,x.id===C.USER,s.identity)}${x.id===C.USER&&s.identity?`<span class="r2411-match-kit" data-r2411-match-kit="${side}" role="img" aria-label="${esc(side==='home'?tr('Echipament acasă','Home kit'):tr('Echipament deplasare','Away kit'))}">${kitSVG(s.color,{...s.identity,text:s.identity.text||x.name},s.identity[side])}</span>`:''}</div><b>${esc(x.name)}</b><small>${loc}${x.id===C.USER?' · '+tr('Echipa ta','Your team'):''}</small>${x.plan?`<small>${M.shapeOf(x.plan)}</small>`:''}</div>`;return `<div class="r24102-board"><div class="r24102-board-meta"><span class="r251042-match-brand" title="${esc(BRAND+' · '+tr('Centrul de meci','Match Centre'))}">${brandMark()}<span class="mfw-match-heading-copy"><span>${esc(matchHeading(s))}</span>${venueMarkup(matchVenue(home,!!cupActive(s)),'mfw-match-board-venue')}</span></span><strong>${esc(phase)}</strong></div><div class="r24102-scoreline">${team(home,fixtureLocation(cupActive(s),true),'home')}<div class="r24102-score-core"><strong class="r24102-score-value">${score?score.join(' – '):'VS'}</strong>${minute===null?'':`<span class="r24102-minute">${minute}′</span>`}</div>${team(away,fixtureLocation(cupActive(s),false),'away')}</div>${minute===null?'':`<div class="r23-clock" role="progressbar" aria-label="${tr('Minut','Minute')}" aria-valuemin="0" aria-valuemax="90" aria-valuenow="${minute}"><span style="width:${minute/90*100}%"></span></div><div class="r24102-clock-labels"><span>0′</span><span>45′</span><span>90′</span></div>`}</div>`;}
function matchPreview(s,fixture,teams,actions){const home=teams.find(t=>t.id===fixture.home),away=teams.find(t=>t.id===fixture.away);return `<section class="r23-card r24102-match-room" data-r24102-state="ready">${matchBanner(s,home,away,null,tr('ÎNAINTE DE MECI','PRE-MATCH'))}${crowdLine(C.matchCrowd(s,home.id,away.id,cupActive(s)))}${assistantPicker(s)}${actions}${directButton(s,C.USER,home.id===C.USER?away.id:home.id)}${s.unifiedMatchVersion===1?`<p class="r255-engine-status" data-r255-engine="active">${tr('MFW Match Engine 2D','MFW Match Engine 2D')}</p>`:s.basicEdition===1?notice(tr('Actualizarea motorului se aplică la următorul start sigur.','The engine update applies at the next safe kickoff.')):notice(tr('Salvare istorică: consultare, export sau finalizarea unui meci deja început.','Historical save: view, export or finish a match already in progress.'))}</section>`;}
function matchMetric(label,a,b,ownSide,key){const sum=a+b,fmt=n=>key==='xg'?n.toFixed(2):String(n);return `<div class="r24102-metric" data-r24102-metric="${key}"><div><b>${fmt(a)}</b><span>${label}</span><b>${fmt(b)}</b></div><div class="r24102-track" aria-hidden="true"><i class="${ownSide==='home'?'own':''}" style="width:${sum?a/sum*100:0}%"></i><i class="${ownSide==='away'?'own':''}" style="width:${sum?b/sum*100:0}%"></i></div></div>`;}
function attackDetail(m,e){const a=e.attack;if(!a)return '';const route={short:tr('Scurt','Short'),central:tr('Central','Central'),direct:tr('Direct','Direct'),wide:tr('Flanc','Wide')}[a.route],opp=e.side==='home'?'away':'home';const passes=a.passes.map(p=>`${esc(nameIn(m,e.side,p.from))} → ${esc(nameIn(m,e.side,p.to))}${p.completed?'':` · ${tr('Interceptat de','Intercepted by')} ${esc(nameIn(m,opp,p.defender))}`}`).join(' / ');return `<small class="r255-sequence">${route} · ${passes}${a.end==='stopped'?' · '+tr('Oprit de','Stopped by')+' '+esc(nameIn(m,opp,a.defender)):''}</small>`;}
function matchEvent(m,e){const key=e.type==='shot'&&e.outcome==='goal'?'goal':e.type==='card'?e.card:e.type;const icon=({goal:'⚽',yellow:'▮',red:'▮',injury:'+',sub:'↔',tactic:'↗',shot:'•',foul:'!',turnover:'·'})[key]||'·';return `<div class="r24102-event" data-r24102-event="${esc(key)}" data-r24102-side="${esc(e.side)}"><time>${esc(e.minute)}′</time><span class="r24102-event-symbol" aria-hidden="true">${icon}</span><div><small>${esc(m[e.side].name)}</small><span>${['shot','turnover','tactic','possession'].includes(e.type)?eventText(m,e).slice(esc(m[e.side].name).length+3):eventText(m,e)}</span>${attackDetail(m,e)}</div></div>`;}
function ax01Snapshot(m,stats,t,ownSide){
 const metrics=[['shots',tr('Șuturi','Shots')],['onTarget',tr('Pe poartă','On target')],['possession',tr('Posesie est.','Est. possession')]];
 return `<section class="mfw-ax01-snapshot" data-ax01-snapshot data-minute="${t}" data-mfw-own-side="${ownSide==='away'?'away':'home'}" aria-label="${tr('Situație meci în ordinea de pe tabelă','Match situation in scoreboard order')}">${metrics.map(([key,label])=>{const a=stats.home[key],b=stats.away[key],available=Number.isFinite(a)&&Number.isFinite(b)&&a>=0&&b>=0&&(key!=='possession'||t>0&&a+b>0),suffix=key==='possession'?'%':'',comparable=available&&a+b>0;return `<div data-ax01-metric="${key}" data-home="${available?a:''}" data-away="${available?b:''}" data-mfw-comparable="${comparable}"${comparable?` style="--mfw-home-share:${100*a/(a+b)}%"`:''}><small>${label}</small><b>${available?a+suffix+' – '+b+suffix:'—'}</b></div>`;}).join('')}</section>`;
}
function ax01Flow(m,t){
 const intervals=[];for(let from=0;from<t;from+=15){const to=Math.min(from+15,t),q=M.interval(m,from,to);intervals.push({from,to,home:q.home.shots,away:q.away.shots,hg:q.home.goals,ag:q.away.goals});}
 const scale=Math.max(1,...intervals.flatMap(x=>[x.home,x.away]));
 return `<details class="mfw-ax01-flow" data-ax01-flow><summary>${tr('Evoluția meciului · 15 minute','Match flow · 15 minutes')}</summary><p class="r23-note">${tr('Șuturi și goluri în ordinea de pe tabelă. Ultimul interval poate fi incomplet.','Shots and goals in scoreboard order. The last interval may be partial.')}</p>${intervals.length?`<div class="mfw-ax01-intervals">${intervals.map(x=>`<div class="mfw-ax01-interval" data-ax01-from="${x.from}" data-ax01-to="${x.to}" data-home="${x.home}" data-away="${x.away}" data-home-goals="${x.hg}" data-away-goals="${x.ag}"><time>${x.from}′–${x.to}′</time><b>${x.home}</b><span class="mfw-ax01-bars" aria-hidden="true"><i style="width:${100*x.home/scale}%"></i><i style="width:${100*x.away/scale}%"></i></span><b>${x.away}</b><small>${x.hg}–${x.ag} ${tr('goluri','goals')}</small></div>`).join('')}</div>`:notice(tr('Niciun interval disputat.','No played intervals.'))}</details>`;
}
function report(s,actions='',outcome=''){const m=s.match;if(!m)return `<section class="r23-card"><h2>${tr('Etapă liberă','Rest round')}</h2>${notice(tr('Ai avut pauză, iar celelalte echipe au jucat.','Your team rested while the other clubs played.'))}${actions}</section>`;
 const score=M.score(m),stats=M.stats(m),t=M.minute(m),k=C.userSide(s),phase=t===90?tr('FINAL','FULL-TIME'):t===45?tr('PAUZĂ','HALF-TIME'):tr('ÎN JOC','LIVE');
 const significant=m.events.filter(e=>e.type==='shot'&&e.outcome==='goal'||['tactic','sub','card','injury','keeper-switch','reform','duty'].includes(e.type));const recent=(significant.length?significant:m.events.filter(e=>e.type==='shot')).slice(-4).reverse();
 const metrics=[...(m.spatialVersion===1?[['possession',tr('Posesie estimată %','Est. possession %')]]:[]),['shots',tr('Șuturi','Shots')],['onTarget',tr('Pe poartă','On target')],['xg','xG*'],...(m.basic?[['yellow',tr('Galbene','Yellow cards')],['red',tr('Roșii','Red cards')],['injuries',tr('Accidentări','Injuries')],['setPieces',tr('Faze fixe','Set pieces')]]:[]),...(m.engineVersion===1?[['attacks',m.spatialVersion===1?tr('Intervale posesie','Possession intervals'):tr('Atacuri simulate','Simulated attacks')],['passes',tr('Pase încercate','Pass attempts')],['completed',tr('Pase reușite','Completed passes')],['entries',tr('Intrări în treimea finală','Final-third entries')],['interceptions',tr('Intercepții','Interceptions')],['stops',tr('Atacuri oprite','Attacks stopped')],...(m.spatialVersion===1?[['dribbles',tr('Driblinguri reușite','Completed dribbles')]]:[])]:[])];
 const named=M.contributors(m,k).sort((a,b)=>b.goals-a.goals||b.saves-a.saves||b.created-a.created||b.shots-a.shots||a.id.localeCompare(b.id)).slice(0,3);
 const contributions=named.length?`<div class="r23-contributors"><h3>${tr('Contribuții ale jucătorilor tăi','Your players’ contributions')}</h3>${named.map(p=>`<p><b>${esc(C.playerDisplayName(p.name))}</b><small>${p.goals?`${p.goals} ${tr('goluri','goals')} · `:''}${p.created?`${p.created} ${tr('pase înaintea șuturilor','passes before shots')} · `:''}${p.saves?`${p.saves} ${tr('șuturi apărate','saves')} · `:''}${p.shots} ${tr('șuturi','shots')}</small></p>`).join('')}</div>`:'';
 return `<section class="r23-card r24102-match-room r23-match-score${m.spatialVersion===1?' mfw109-room':''}" data-r24102-state="${t===90?'final':'live'}">${m.spatialVersion===1?spatialBoard(s,m,score,phase,t,named):matchBanner(s,m.home,m.away,score,phase,t)}<div class="r24121-match-glance"><div><span>${tr('Șuturi','Shots')} <b>${stats.home.shots} – ${stats.away.shots}</b></span><span>${tr('Pe poartă','On target')} <b>${stats.home.onTarget} – ${stats.away.onTarget}</b></span></div>${recent[0]?matchEvent(m,recent[0]):notice(tr('Niciun eveniment înregistrat încă.','No recorded events yet.'))}</div>${outcome||(t===90&&m.spatialVersion===1?finalStanding(s):'')}${m.spatialVersion===1?ax01Snapshot(m,stats,t,k):''}${assistantStatus(m)}${actions}<div class="r24102-analysis" data-mfw-own-side="${k}"><section class="r24102-stats"><h2>${brandLabel('Statistici meci','Match stats')}</h2>${m.engineVersion===1?`<p class="r255-engine-status" data-r255-engine="live" data-r25102-calibration="${m.calibration===1?'1':'legacy'}">${m.spatialVersion===1?tr('MFW Engine 2D · model spațial','MFW Engine 2D · spatial model'):m.calibration===1?tr('Advanced · acoperire defensivă calibrată','Advanced · calibrated defensive cover'):tr('Advanced · formula inițială','Advanced · original formula')}</p>`:''}${metrics.slice(0,3).map(([key,title])=>matchMetric(title,stats.home[key],stats.away[key],k,key)).join('')}<details class="r24102-stat-details"><summary>${tr('Detalii statistici','Stat details')}</summary>${metrics.slice(3).map(([key,title])=>matchMetric(title,stats.home[key],stats.away[key],k,key)).join('')}${m.spatialVersion===1?notice(tr('Posesia este estimată din cele 90 de intervale de un minut. Pasele și driblingurile sunt acțiuni din jurnalul motorului. Redarea nu schimbă rezultatul.','Possession is estimated from 90 one-minute intervals. Passes and dribbles are engine journal actions. Playback cannot change the result.')):m.engineVersion===1?notice(tr('Pasele și atacurile provin din fazele discrete simulate, nu reprezintă posesia cronometrică sau toate pasele unui meci real.','Passes and attacks come from discrete simulated phases, not time-based possession or every pass in a real match.')):''}${notice(tr('*xG: estimarea calității ocaziilor din modelul jocului, nu o statistică validată pe meciuri reale.','*xG: model-based chance-quality estimate, not calibrated against real matches.'))}</details></section><section class="r24102-timeline"><h2>${significant.length?tr('Momente importante','Key moments'):tr('Ultimele șuturi','Latest shots')}</h2>${recent.map(e=>matchEvent(m,e)).join('')||notice(tr('Nu sunt șuturi înregistrate încă.','No shots recorded yet.'))}${m.spatialVersion===1?ax01Flow(m,t):''}<details class="r24102-journal"><summary>${tr('Jurnal complet','Full journal')} (${m.events.length})</summary>${m.events.map(e=>matchEvent(m,e)).join('')}</details></section></div>${t===90?contributions:`<details class="r24102-contributions"><summary>${tr('Contribuții individuale','Player contributions')}</summary>${contributions||notice(tr('Nicio contribuție înregistrată încă.','No recorded contributions yet.'))}</details>`}</section>`;}
// FREE-03.2C3.1. Only touch the existing draft. The engine applies it on advance.
function liveBenchModel(m,side,form,slot,draft,sort='ovr',ascending=false){
 const roles=M.shapeRoles(M.shapeOf(side.plan)),byId=new Map(side.players.map(p=>[p.id,p]));
 const used=new Set(side.used),blocked=new Set(side.blocked||[]),off=new Set(side.inactive);
 const reserved=new Set(Object.entries(draft).filter(([i,id])=>id&&Number(i)!==slot).map(([,id])=>id));
 const pending=Object.values(draft).filter(id=>id&&!side.xi.includes(id)).length;
 const swap=side.xi.indexOf(draft[0]);
 const remaining=5-side.subs-pending;
 const ref=byId.get(side.xi[slot]),target=roles[slot];
 const rating=p=>target?M.positionQuality(p,target):M.quality(p);
 const stats=p=>[rating(p),Math.round(p.energy),form[p.id]?.form??null];
 const starters=side.xi.map((id,i)=>({p:byId.get(id),i,r:roles[i],inactive:off.has(id),next:byId.get(draft[i]||(swap===i?side.xi[0]:null))}));
 const bench=side.players.filter(p=>!used.has(p.id)&&!blocked.has(p.id)&&!off.has(p.id));
 const metric={ovr:rating,energy:p=>Math.round(p.energy),form:p=>form[p.id]?.form??null};
 const ordered=prepOrder(bench,null,metric[sort],ascending);
 const canEdit=!!ref&&!off.has(ref.id)&&swap!==slot;
 const options=ordered.map(p=>({p,values:stats(p),available:canEdit&&M.canPlay(p,target,side.plan)&&!reserved.has(p.id)&&remaining+Number(!!draft[slot]&&!side.xi.includes(draft[slot]))>0}));
 const keepers=canEdit&&slot===0&&m.flexKeeperVersion===1?prepOrder(M.on(side).filter(p=>p.id!==ref.id&&!draft[side.xi.indexOf(p.id)]),null,rating,false).map(p=>({p,values:stats(p),available:true})):[];
 return {starters,options,keepers,remaining,target,ref,reference:ref?stats(ref):null};
}
function moveLivePlayer(side,xi,from,to,draft){
 const next=(xi||side.xi).slice();
 if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<11)||side.inactive.includes(next[from]))return xi;
 [next[from],next[to]]=[next[to],next[from]];
 if(side.inactive.includes(next[0]))return xi;
 // A queued substitute follows the outgoing player.
 for(const i of [from,to])if(next.includes(draft[i]))delete draft[i];
 [draft[from],draft[to]]=[draft[to],draft[from]];
 for(const i of [from,to])if(!draft[i])delete draft[i];
 return next.every((id,i)=>id===side.xi[i])?null:next;
}
function liveBenchHTML(m,side,form,slot,draft,sort,asc,moving=false){
 const original=side.xi;
 if(draftXI)side={...side,xi:draftXI};
 const v=liveBenchModel(m,side,form,slot,draft,sort,asc);
 const name=p=>esc(shortPlayerName(p,side.players));
 const sign=n=>n>0?'+'+n:String(n);
 const marker=({p,i,r,inactive,next})=>{
  const preview=moving&&slot!==i&&!(inactive&&slot===0);
  // A queued substitute travels with the outgoing player.
  const source=preview?v.starters[slot]:v.starters[i];
  const player=source.next||source.p;
  const fit=pitchFit(player,r);
  const oldSlot=preview?slot:original.indexOf(source.p.id);
  const before=M.positionQuality(player,v.starters[oldSlot].r);
  const changed=preview||oldSlot!==i;
  const vacant=inactive&&!preview;
  let title=vacant?tr('Post liber','Vacant position'):pitchLabel(player,r,fit);
  let detail=vacant?tr('Liber','Vacant'):`<strong>${fit.symbol}${fit.rating}</strong> · ${Math.round(player.energy)}%`;
  if(changed&&!vacant){
   const delta=fit.rating-before;
   detail=`<strong>${fit.symbol}${before}→${fit.rating}</strong>`;
   title+=' · Δ OVR '+sign(delta);
   if(preview&&!inactive){
    const other=next||p;
    const back=M.positionQuality(other,v.target)-M.positionQuality(other,r);
    detail+=' / '+sign(back);
    title+=' · '+C.playerDisplayName(other.name)+' Δ OVR '+sign(back);
   }
  }
  const label=inactive?r+' · '+tr('Liber','Vacant'):next?'→ '+name(next):name(p);
  return `<button type="button" class="mfw-lb-player" data-lb-slot="${i}" data-position="${r}" data-fit="${fit.fit}" aria-pressed="${slot===i}" title="${esc(title)}" aria-label="${esc(title)}" ${vacant?'disabled':''}><b>${label}</b><span>${detail}</span></button>`;
 };
 const pitch=['GK','DEF','MID','FWD'].map(r=>`<div data-line="${r}">${v.starters.filter(x=>x.r===r).map(marker).join('')}</div>`).join('');
 const metrics=(values,base)=>values.map((n,i)=>{
  const d=n==null||base?.[i]==null?null:n-base[i];
  return `<span>${n==null?'—':n+(i===1?'%':'')}${d==null?'':`<small data-diff="${Math.sign(d)}">${d>0?'+':''}${d}</small>`}</span>`;
 }).join('');
 const candidate=({p,values,available})=>{
  const pending=draft[slot]===p.id;
  return `<button type="button" class="mfw-lb-row" data-lb-in="${esc(p.id)}" aria-pressed="${pending}" ${available?'':'aria-disabled="true" tabindex="-1"'} title="${esc(C.playerDisplayName(p.name))}"><b>${pending?'✓ ':''}${name(p)} <small>${p.role}</small></b>${metrics(values,v.reference)}</button>`;
 };
 const head=['ovr','energy','form'].map((key,i)=>`<button type="button" data-lb-sort="${key}" aria-label="${[tr('OVR pe post','Position OVR'),tr('Energie','Energy'),tr('Formă','Form')][i]}">${['OVR','%',tr('For.','Form')][i]}${sort===key?(asc?'↑':'↓'):''}</button>`).join('');
 const ref=v.ref?`<div class="mfw-lb-row mfw-lb-ref"><b>${name(v.ref)} · ${v.target}</b>${metrics(v.reference)}</div>`:'';
 const undo=draft[slot]?`<button type="button" data-lb-undo>${tr('Revocă alegerea','Undo selection')}</button>`:'';
 const intro=!v.ref?tr('Alege un titular','Select a starter'):v.remaining===0&&!draft[slot]?tr('Schimbări epuizate','No subs left'):tr('Rezerve','Bench');
 const reset=draftXI?`<button type="button" data-lb-reset>${tr('Reset posturi','Reset positions')}</button>`:'';
 const move=v.ref&&m.flexKeeperVersion===1?`<button type="button" data-lb-move aria-pressed="${moving}">${moving?tr('Anulează','Cancel'):tr('Mută · gratis','Move · free')}</button>`:'';
 if(moving){
  const selected=v.starters[slot];
  const who=selected.next||selected.p;
  const guide=tr('OVR înainte → după / diferența celuilalt jucător','OVR before → after / other player’s change');
  const key=tr('✓ Natural · ≈ Adaptat · ! Nepotrivit','✓ Natural · ≈ Adapted · ! Poor fit');
  return `<div class="mfw-lb-pitch">${pitch}</div><div class="mfw-lb-list"><b>${name(who)} · ${v.target}</b><div>${move}</div><div class="mfw-lb-scroll" role="status"><strong>${tr('Alege destinația','Pick destination')}</strong><p>${guide}</p>${key}</div></div>`;
 }
 const goal=v.keepers.length?`<strong>${tr('În poartă · fără schimbare','In goal · no sub')}</strong>${v.keepers.map(candidate).join('')}`:'';
 const reserves=v.options.map(candidate).join('')||tr('Fără rezerve','No substitutes');
 return `<div class="mfw-lb-pitch">${pitch}</div><div class="mfw-lb-list"><div class="mfw-lb-row mfw-lb-head"><b>${intro}</b>${head}</div>${ref}<div>${move}${undo}${reset}</div><div class="mfw-lb-scroll" tabindex="0" aria-label="${tr('Rezerve','Bench')}">${v.remaining===0?goal+reserves:reserves+goal}</div></div>`;
}
function saveBenchScroll(board){
 if(board.hidden)return;
 const list=board.querySelector('.mfw-lb-scroll[tabindex]');
 if(list)board.dataset.benchTop=String(list.scrollTop);
}
function restoreBenchScroll(board){
 const list=board.querySelector('.mfw-lb-scroll[tabindex]');
 if(list)list.scrollTop=Number(board.dataset.benchTop)||0;
}
function liveBench(s){
 const m=s.match,side=m[C.userSide(s)],form=s.squad?.players||{};
 return `<div class="mfw-lb-bar"><button type="button" data-lb-tab="bench" aria-pressed="true">${tr('Schimbări','Subs')}</button><button type="button" data-lb-tab="plan" aria-pressed="false">${tr('Tactică și roluri','Tactics & duties')}</button><b>${M.minute(m)}′ · ${M.score(m).join('–')}</b><span>${M.on(side).length}v${M.on(m[m.home===side?'away':'home']).length}</span><span data-lb-left>${5-side.subs-Object.values(draftSubs).filter(id=>id&&!side.xi.includes(id)).length}/5</span></div><section class="mfw-lb" data-lb-sortby="ovr">${liveBenchHTML(m,side,form,null,draftSubs,'ovr',false)}</section>`;
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-lb-cancel],[data-lb-tab],[data-lb-reset],[data-lb-move],[data-lb-slot],[data-lb-in],[data-lb-undo],[data-lb-sort]');
 if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'||storageBusy||flowBusy||!current?.state)return;
 const host=b.closest('.r24112-dialog-content,#r23-decisions'),board=host?.querySelector('.mfw-lb');
 if(!board)return;
 const s=current.state,m=cupActive(s)?.match||s.match,side=m[C.userSide({match:m})];
 if(b.dataset.lbTab){
  if(b.getAttribute('aria-pressed')==='true')return;
  saveBenchScroll(board);
  board.hidden=b.dataset.lbTab!=='bench';
  const tacticsPane=host.querySelector('.mfw-lb-plan');
  if(board.hidden){
   tacticsPane.hidden=false;
   refreshLiveDuties(host,m,side);
   refreshTacticPresentation(tacticsPane,draftPlan||side.plan,null);
  }else{
   tacticsPane.hidden=true;
   restoreBenchScroll(board);
  }
  for(const tab of host.querySelectorAll('[data-lb-tab]'))tab.setAttribute('aria-pressed',String(tab===b));
  return;
 }
 const data=board.dataset;
 if(b.dataset.lbSort)data.benchTop='0';
 else if(!board.hidden)saveBenchScroll(board);
 if(b.hasAttribute('data-lb-cancel')){
  const item=liveDecisions(m,side)[Number(b.dataset.lbCancel)];
  if(!item)return;
  if(!undoLiveDecision(side,item)){
   const label=b.parentElement.firstElementChild;
   const previous=label.textContent;
   label.textContent=tr('Anulează întâi mutarea dependentă','Undo the dependent move first');
   setTimeout(()=>{label.textContent=previous;},2800);
   return;
  }
  data.moving='false';
  if(item.kind==='move')delete data.slot;
  const plan=draftPlan||side.plan;
  for(const el of host.querySelectorAll('[data-r23-plan]'))el.value=plan[el.dataset.r23Plan];
  host.querySelector('[data-mfw109-formation]').value=M.shapeOf(plan);
  refreshLiveDuties(host,m,side);
  syncMatchDraft(true);
 }
 if(b.hasAttribute('data-lb-reset')&&draftXI){
  const queued=Object.entries(draftSubs);
  draftSubs={};
  for(const [i,id] of queued)draftSubs[side.xi.indexOf(draftXI[i])]=id;
  draftXI=null;
  data.moving='false';
  delete data.slot;
  syncMatchDraft();
 }
 if(b.hasAttribute('data-lb-move'))data.moving=String(data.moving!=='true');
 if(b.dataset.lbSlot!==undefined){
  if(data.moving==='true'){
   draftXI=stageLiveMove(side,draftXI,Number(data.slot),Number(b.dataset.lbSlot),draftSubs);
   data.moving='false';
   syncMatchDraft();
  }
  data.slot=b.dataset.lbSlot;data.lbSortby='ovr';data.asc='false';}
 if(b.dataset.lbSort){data.asc=String(data.lbSortby===b.dataset.lbSort&&data.asc!=='true');data.lbSortby=b.dataset.lbSort;}
 const slot=data.slot===undefined?null:Number(data.slot);
 if(b.dataset.lbIn||b.hasAttribute('data-lb-undo')){
  if(slot===null)return;
  if(slot===0&&side.xi.includes(b.dataset.lbIn)){
   delete draftSubs[0];
   draftXI=stageLiveMove(side,draftXI,(draftXI||side.xi).indexOf(b.dataset.lbIn),0,draftSubs);
  }else if(!b.dataset.lbIn||draftSubs[slot]===b.dataset.lbIn)delete draftSubs[slot];
  else draftSubs[slot]=b.dataset.lbIn;
  for(const id of Object.keys(draftDuties))if(!side.xi.includes(id)&&!Object.values(draftSubs).includes(id))delete draftDuties[id];
  syncMatchDraft(b.hasAttribute('data-lb-undo'));
 }
 const form=s.squad?.players||{};
 board.innerHTML=liveBenchHTML(m,side,form,slot,draftSubs,data.lbSortby,data.asc==='true',data.moving==='true');
 restoreBenchScroll(board);
 host.querySelector('[data-lb-left]').textContent=(5-side.subs-Object.values(draftSubs).filter(id=>id&&!side.xi.includes(id)).length)+'/5';
 const focus=b.dataset.lbSort?'[data-lb-sort="'+data.lbSortby+'"]':'[data-lb-slot="'+slot+'"]';
 if(b.hasAttribute('data-lb-cancel')){
  const buttons=host.querySelectorAll('[data-lb-cancel]');
  (buttons[Math.min(Number(b.dataset.lbCancel),buttons.length-1)]||host.querySelector('[data-lb-tab][aria-pressed=true]'))?.focus({preventScroll:true});
 }else board.querySelector(focus)?.focus({preventScroll:true});
});
panel.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.shiftKey||e.deltaX||!e.deltaY||e.defaultPrevented)return;
 const strip=e.target.closest('.lb-actions [data-mfw-decision-summary]');
 if(!strip||strip.scrollWidth<=strip.clientWidth)return;
 const before=strip.scrollLeft;
 strip.scrollLeft+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?strip.clientWidth:1);
 if(strip.scrollLeft!==before)e.preventDefault();
},{passive:false});
function subs(s){const m=s.match[C.userSide(s)];return `<section class="r23-card"><h2>${tr('Schimbări','Substitutions')}</h2>${notice(tr('Maximum 5 schimbări, fără reintrare. Mutarea unui titular în poartă nu consumă o schimbare.','Up to five substitutions, no re-entry. Moving a player on the pitch into goal costs no substitution.'))}<details class="r23-sub-details"><summary>${tr("Alege schimbările","Choose substitutions")}</summary><div class="r23-lineups">${m.xi.map((id,i)=>{const p=m.players.find(p=>p.id===id);const assigned=M.shapeRoles(M.shapeOf(m.plan))[i],swaps=i===0&&s.match.flexKeeperVersion===1?M.on(m).filter(x=>x.id!==id):[],bench=m.players.filter(x=>m.subs<5&&M.canPlay(x,assigned,m.plan)&&!m.used.includes(x.id)&&!m.blocked?.includes(x.id)).sort((a,b)=>b.energy-a.energy||a.id.localeCompare(b.id));return `<label class="r23-field"${tacticalDraftAttrs('')}><span>${esc(C.playerDisplayName(p.name))} · ${role(assigned)} · ${Math.round(p.energy)}%${m.inactive?.includes(id)?' · '+tr('Indisponibil','Off the pitch'):!bench.length&&!swaps.length?' · '+tr('Fără rezervă','No substitute'):''}</span><select data-r23-sub="${i}"${m.inactive?.includes(id)||!bench.length&&!swaps.length?' disabled':''}><option value="">${tr('Păstrează','Keep player')}</option>${swaps.map(x=>`<option value="${esc(x.id)}"${draftSubs[i]===x.id?' selected':''}>${tr('Mută în poartă','Move into goal')} · ${esc(C.playerDisplayName(x.name))} · ${M.positionQuality(x,'GK')}</option>`).join('')}${bench.map(p=>`<option value="${esc(p.id)}"${draftSubs[i]===p.id?' selected':''}>${esc(C.playerDisplayName(p.name))} · ${M.positionQuality(p,assigned)}${p.role!==assigned?' · '+tr('secundar','secondary'):''} · ${Math.round(p.energy)}%</option>`).join('')}</select></label>`;}).join('')}</div></details></section>`;}
function status(s){const rows=C.table(s),r=rows.find(x=>x.id===C.USER),f=C.form(s),o=C.overview(s);const target=C.summary(s).promotionPlaces>0?tr('Loc de promovare','Promotion place'):tr('Primul loc','Top spot');const goal=o.gap===null?tr('Primul meci te așteaptă.','Your first match awaits.'):o.rank<=o.targetRank?tr('Ești în zona obiectivului.','You are in the target positions.'):o.gap===0?tr('La egalitate de puncte cu zona obiectivului; contează golaverajul.','Level on points with the target; goal difference matters.'):tr(`${Math.abs(o.gap)} puncte până la zona obiectivului.`,`${Math.abs(o.gap)} points to the target positions.`);return `<section class="r23-card r23-journey"><h2>${tr('Drumul tău','Your journey')}</h2><div class="r23-metrics r23-summary"><div><strong>${o.rank??'—'}/${rows.length}</strong><span>${tr('Loc','Position')}</span></div><div><strong>${r.pts}</strong><span>${tr('Puncte','Points')}</span></div><div><strong>${o.remaining}</strong><span>${tr('Meciuri rămase','Matches left')}</span></div></div><p>${tr('Formă','Form')}: ${f.length?f.map(v=>`<span class="r23-form r23-${v}">${lang()==='en'?v:{W:'V',D:'E',L:'Î'}[v]}</span>`).join(' '):'—'}</p><p><b>${target}</b> · ${esc(goal)}</p>${o.last?`<p>${tr('Ultimul meci','Last match')}: ${esc(o.last.opponent)} <b>${o.last.gf}–${o.last.ga}</b></p>`:''}${o.firstWin?notice(tr('Ai câștigat primul meci al carierei.','You have earned your first career win.')):''}${o.scorer?`<p class="r23-story"><b>${esc(C.playerDisplayName(o.scorer.name))}</b> · ${o.scorer.goals} ${tr('goluri în acest sezon','goals this season')}${o.scorer.departed?' · '+tr('a părăsit lotul','left the squad'):''}</p>`:''}${o.young?`<p class="r23-story"><b>${esc(C.playerDisplayName(o.young.name))}</b> · ${o.young.age} ${tr('ani','years')} · ${o.young.minutes} ${tr('minute în acest sezon','minutes this season')}</p>`:''}</section>`;}
// R24.11: purely visual editor; all values are stored with the career.
const crestShapes={shield:'M5 5H95V53Q95 80 50 96Q5 80 5 53Z',round:'M50 4A46 46 0 1 1 49.99 4Z',classic:'M5 10Q50 0 95 10V50Q95 80 50 96Q5 80 5 50Z',diamond:'M50 3L97 50L50 97L3 50Z',hex:'M50 3L94 26V74L50 97L6 74V26Z',oval:'M50 3A44 47 0 1 1 49.99 3Z'};
const iconPaths={ball:'<circle cx="50" cy="56" r="17" fill="currentColor"/><path d="M50 45L61 53L57 65H43L39 53Z" fill="#18241e"/>',star:'<path d="M50 37L56 50L70 51L60 61L63 75L50 68L37 75L40 61L30 51L44 50Z" fill="currentColor"/>',crown:'<path d="M31 43L41 54L50 38L59 54L69 43L64 72H36Z" fill="currentColor"/>',stripe:'<path d="M29 70L60 40H72L41 70Z M43 70L72 42V54L56 70Z" fill="currentColor"/>',none:''};
const hexColor=(v,f='#17231e')=>/^#[0-9a-f]{6}$/i.test(v)?v:f;
function contrast(c){const n=parseInt(c.slice(1),16);return ((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000>145?'#132019':'#ffffff';}
function identitySVG(name,color,i){const primary=hexColor(color),secondary=hexColor(i.secondary),accent=hexColor(i.accent,'#ffffff'),shape=crestShapes[i.shape]||crestShapes.shield,text=(i.text||name||'MF').trim(),chars=Array.from(text),lines=chars.length>24?[chars.slice(0,24).join(''),chars.slice(24).join('')]:[text],fg=contrast(secondary);return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(text)}" focusable="false"><path d="${shape}" fill="${secondary}" stroke="${primary}" stroke-width="6"/><path d="${shape}" transform="translate(10 10) scale(.8)" fill="none" stroke="${accent}" stroke-width="1.8"/><g style="color:${primary}">${iconPaths[i.symbol]||''}</g>${lines.map((l,j)=>`<text x="50" y="${lines.length===1?29:22+j*10}" text-anchor="middle" fill="${fg}" font-size="${Math.min(16,Math.max(2.5,(i.shape==='diamond'?36:i.shape==='hex'?57:67)/Math.max(1,Array.from(l).length)*1.5))}" font-weight="800" font-family="system-ui,sans-serif">${esc(l)}</text>`).join('')}</svg>`;}
function kitSVG(color,i,kit,withCrest=true){const palette={primary:hexColor(color),secondary:hexColor(i.secondary),accent:hexColor(i.accent,'#ffffff')},base=palette[kit.base]||palette.primary,trim=palette[kit.base==='primary'?'secondary':'primary'],pattern={plain:'',vertical:'<path d="M38 25H62V94H38Z"/>',horizontal:'<path d="M29 42H71V59H29Z M29 71H71V78H29Z"/>',sash:'<path d="M29 82V62L71 25V45Z"/>',halves:'<path d="M50 25H71V94H50Z"/>',chevron:'<path d="M29 28L50 46L71 28V42L50 60L29 42Z"/>'}[kit.pattern]||'';return `<svg viewBox="0 0 100 105" focusable="false" aria-hidden="true"><path d="M35 9L12 20L3 46L24 54L28 42V96H72V42L76 54L97 46L88 20L65 9Q50 23 35 9Z" fill="${base}" stroke="${trim}" stroke-width="2"/><g fill="${trim}">${pattern}<path d="M35 9Q50 23 65 9L62 17Q50 31 38 17Z M3 46L24 54L26 48L5 40Z M97 46L76 54L74 48L95 40Z"/></g>${withCrest?`<g transform="translate(58 33) scale(.13)">${identitySVG('',color,i).replace('<svg viewBox="0 0 100 100"','<svg width="100" height="100" viewBox="0 0 100 100"')}</g>`:''}</svg>`;}
function identityPreview(name,color,i){const title=name||tr('Noul tău club','Your new club');return `<div class="r2411-identity-art"><div class="r2411-big-crest">${identitySVG(title,color,i)}</div><div class="r2411-kits"><div>${kitSVG(color,{...i,text:i.text||title},i.home)}<small>${tr('Acasă','Home')}</small></div><div>${kitSVG(color,{...i,text:i.text||title},i.away)}<small>${tr('Deplasare','Away')}</small></div></div></div><h2>${esc(title)}</h2><div class="r2411-swatches">${[color,i.secondary,i.accent].map(c=>`<span style="background:${hexColor(c)}" title="${esc(c)}"></span>`).join('')}</div>`;}

// UAT mobile: existing identity artwork plus an explicit, cosmetic-only editor.
// No purchase, entitlement, finance or gameplay modification is simulated here.
function clubIdentityEditor(s){
 const i=s.identity;if(!i)return '';
 const select=(key,label,values,labels,value)=>`<label class="r23-field"><span class="mfw-identity-label">${esc(label)}</span><select name="${key}" aria-label="${esc(label)}">${values.map((v,j)=>`<option value="${v}"${v===value?' selected':''}>${esc(labels[j])}</option>`).join('')}</select></label>`;
 const color=(key,label,value)=>`<label class="r23-field"><span class="mfw-identity-label">${esc(label)}</span><input name="${key}" type="color" aria-label="${esc(label)}" value="${esc(value)}"></label>`;
 const patterns=['plain','vertical','horizontal','sash','halves','chevron'],patternLabels=lang()==='en'?['Plain','Vertical','Horizontal','Sash','Halves','Chevron']:['Simplu','Vertical','Orizontal','Diagonal','Jumătăți','Chevron'];
 const bases=['primary','secondary','accent'],baseLabels=lang()==='en'?['Primary','Secondary','Accent']:['Principală','Secundară','Accent'];
 return `<button type="button" class="r23-btn" data-mfw-identity-edit>${tr('Editează identitatea','Edit identity')}</button><form class="mfw-identity-editor" data-mfw-identity-form data-mfw-density-skip hidden>
 <div class="mfw-identity-editor-fields">
 <fieldset data-mfw-identity-group="badge"><legend>${tr('Siglă','Badge')}</legend><label class="r23-field"><span class="mfw-identity-label">${tr('Text pe siglă','Badge text')}</span><input name="text" maxlength="48" value="${esc(i.text)}" autocomplete="off"></label>${select('shape',tr('Formă','Shape'),['shield','round','classic','diamond','hex','oval'],lang()==='en'?['Shield','Round','Classic','Diamond','Hexagon','Oval']:['Scut','Rotund','Clasic','Romb','Hexagon','Oval'],i.shape)}${select('symbol',tr('Simbol','Symbol'),['ball','star','crown','stripe','none'],lang()==='en'?['Ball','Star','Crown','Stripe','None']:['Minge','Stea','Coroană','Dungă','Fără simbol'],i.symbol)}</fieldset>
 <fieldset data-mfw-identity-group="colours"><legend>${tr('Culori','Colours')}</legend>${color('color',tr('Principală','Primary'),s.color)}${color('secondary',tr('Secundară','Secondary'),i.secondary)}${color('accent',tr('Accent','Accent'),i.accent)}</fieldset>
 <fieldset data-mfw-identity-group="kits"><legend>${tr('Echipamente','Kits')}</legend>${select('homePattern',tr('Acasă · model','Home · pattern'),patterns,patternLabels,i.home.pattern)}${select('homeBase',tr('Acasă · bază','Home · base'),bases,baseLabels,i.home.base)}${select('awayPattern',tr('Deplasare · model','Away · pattern'),patterns,patternLabels,i.away.pattern)}${select('awayBase',tr('Deplasare · bază','Away · base'),bases,baseLabels,i.away.base)}</fieldset>
 </div><div class="mfw-identity-editor-actions"><p class="r23-note mfw-identity-editor-note">${tr('Doar aspectul vizual; lotul, rezultatele și bugetul rămân neschimbate.','Appearance only; players, results and budget stay unchanged.')}</p><button type="button" class="r23-btn" data-mfw-identity-cancel>${tr('Anulează','Cancel')}</button><button type="submit" class="r23-btn r23-primary">${tr('Salvează aspectul','Save appearance')}</button></div></form>`;
}
function readClubAppearance(form){
 const v=k=>form.elements.namedItem(k).value;
 return {color:v('color'),identity:{version:1,shape:v('shape'),symbol:v('symbol'),text:v('text').trim(),secondary:v('secondary'),accent:v('accent'),home:{pattern:v('homePattern'),base:v('homeBase')},away:{pattern:v('awayPattern'),base:v('awayBase')}}};
}
function previewClubAppearance(form){
 if(!current?.state?.identity)return;
 const {color,identity}=readClubAppearance(form),host=form.parentElement,t=document.createElement('template');
 t.innerHTML=identityPreview(C.user(current.state).name,color,identity);
 for(const sel of ['.r2411-identity-art','.r2411-swatches']){
  const old=host.querySelector(':scope > '+sel),fresh=t.content.querySelector(sel);
  if(old&&fresh)old.replaceChildren(...fresh.childNodes);
 }
}
function toggleClubAppearance(form,open,focus=true){
 if(!form)return;form.reset();previewClubAppearance(form);form.hidden=!open;
 const edit=form.parentElement.querySelector('[data-mfw-identity-edit]');if(edit)edit.hidden=open;
 if(focus){const target=open?form.elements.namedItem('text'):edit;target?.focus({preventScroll:true});}
}
panel.addEventListener('click',e=>{
 const edit=e.target.closest('[data-mfw-identity-edit]'),cancel=e.target.closest('[data-mfw-identity-cancel]');
 if(storageBusy||!current?.state?.identity||(!edit&&!cancel))return;
 e.preventDefault();toggleClubAppearance(edit?edit.parentElement.querySelector('[data-mfw-identity-form]'):cancel.closest('[data-mfw-identity-form]'),!!edit);
});
for(const event of ['input','change'])panel.addEventListener(event,e=>{const f=e.target.closest('[data-mfw-identity-form]');if(f&&!f.hidden)previewClubAppearance(f);});
panel.addEventListener('close',e=>{const f=e.target.matches?.('dialog')?e.target.querySelector('[data-mfw-identity-form]'):null;if(f&&!f.hidden)toggleClubAppearance(f,false,false);},true);
panel.addEventListener('submit',async e=>{
 const form=e.target;if(!form.matches('[data-mfw-identity-form]'))return;
 e.preventDefault();e.stopPropagation();if(storageBusy||form.hidden||!current?.state?.identity)return;
 const a=readClubAppearance(form);
 if(a.color===current.state.color&&JSON.stringify(a.identity)===JSON.stringify(current.state.identity)){toggleClubAppearance(form,false);return;}
 await commit({type:'club-identity',...a});
});
function founderPreview(){const c=cat.forCareer({pyramidVersion:1,leagueStrengthVersion:1,country:founder.country}).find(c=>c.code===founder.country),d=c?.divisions.at(-1);return `${identityPreview(founder.name.trim(),founder.color,founderIdentity())}<p>${esc(c?countryLabel(c):'')} · ${tr('Divizia','Division')} ${d?.tier??'—'} · ${d?d.clubs.length+1:'—'} ${tr('cluburi','clubs')}</p><span class="r2411-slogan">Start small. Dream big.</span>`;}
function founderView(){const d=cat.forCareer({pyramidVersion:1,leagueStrengthVersion:1,country:founder.country}).find(c=>c.code===founder.country)?.divisions.at(-1),option=(value,label,current)=>`<option value="${value}"${value===current?' selected':''}>${esc(label)}</option>`,choice=(name,values,labels,illustrate)=>`<div class="r2411-choices">${values.map((v,j)=>`<label class="r2411-choice"><input type="radio" name="${name}" value="${v}"${founder[name]===v?' checked':''}><span>${illustrate(v)}<small>${esc(labels[j])}</small></span></label>`).join('')}</div>`,patterns=['plain','vertical','horizontal','sash','halves','chevron'],patternLabels=lang()==='en'?['Plain','Vertical','Horizontal','Sash','Halves','Chevron']:['Simplu','Vertical','Orizontal','Diagonal','Jumătăți','Chevron'];return `<div class="r2411-heading"><span class="r23-kicker" data-mfw-wordmark>MFW - MANAGER FOOTBALL WORLD</span><h1>${tr('Aici începe legenda ta.','Your legend starts here.')}</h1><p>${tr('Alege clubul, personalizează-l și începe cariera.','Choose your club, customise it and start your career.')}</p></div><form id="r23-found" class="r2411-founder" data-mfw-cx4-founder data-step="${founderStep}" data-kit="${kitEditor}"><nav class="r2411-steps" aria-label="${tr('Personalizarea clubului','Club customisation')}">${[['identity',tr('1. Club','1. Club')],['badge',tr('2. Siglă și culori','2. Badge & colours')],['kits',tr('3. Echipamente','3. Kits')]].map(([k,l])=>`<button type="button" class="r23-btn" data-r2411-step="${k}" aria-pressed="${founderStep===k}">${l}</button>`).join('')}</nav><div class="r2411-fields"><section class="r23-card r2411-block" data-r2411-section="identity"><h2>${tr('Identitate club','Club identity')}</h2><div class="r2411-fields-grid"><label class="r23-field">${tr('Numele managerului','Manager name')}<input name="manager" maxlength="40" required value="${esc(founder.manager)}" autocomplete="off"></label><label class="r23-field">${tr('Numele clubului','Club name')}<input name="name" maxlength="48" required value="${esc(founder.name)}" autocomplete="off"></label><label class="r23-field r2411-full">${tr('Asociație','Association')}<select name="country">${cat.countries.map(c=>option(c.code,countryLabel(c)+' ('+c.code+')',founder.country)).join('')}</select><small data-r2411-division>${tr('Divizia','Division')} ${d?.tier} · ${d?.clubs.length+1} ${tr('cluburi','clubs')}${d?.provisional?' · '+tr('catalog provizoriu','provisional catalog'):''}</small></label></div></section><section class="r23-card r2411-block" data-r2411-section="badge"><h2>${tr('Sigla clubului','Club badge')}</h2><label class="r23-field">${tr('Text pe siglă (nume sau inițiale)','Badge text (name or initials)')}<input name="text" maxlength="48" value="${esc(founder.text)}" placeholder="${tr('Implicit: numele clubului','Default: club name')}"></label><div class="r2411-caption">${tr('Formă','Shape')}</div>${choice('shape',Object.keys(crestShapes),lang()==='en'?['Shield','Circle','Classic','Diamond','Hexagon','Oval']:['Scut','Cerc','Clasic','Romb','Hexagon','Oval'],v=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${crestShapes[v]}" fill="none" stroke="currentColor" stroke-width="5"/></svg>`)}<label class="r23-field r2411-inline">${tr('Simbol','Symbol')}<select name="symbol">${['ball','star','crown','stripe','none'].map((v,j)=>option(v,(lang()==='en'?['Ball','Star','Crown','Stripe','None']:['Minge','Stea','Coroană','Dungă','Fără simbol'])[j],founder.symbol)).join('')}</select></label></section><section class="r23-card r2411-block" data-r2411-section="colors"><h2>${tr('Culorile clubului','Club colours')}</h2><div class="r2411-colors">${[['color',tr('Principală','Primary')],['secondary',tr('Secundară','Secondary')],['accent',tr('Accent','Accent')]].map(([k,l])=>`<label class="r23-field">${l}<input name="${k}" type="color" value="${esc(founder[k])}"><output data-r2411-colour="${k}">${esc(founder[k].toUpperCase())}</output></label>`).join('')}</div></section><section class="r23-card r2411-block" data-r2411-section="kits"><h2>${tr('Echipamente','Kits')}</h2><div class="r2411-kit-tabs">${['home','away'].map(k=>`<button type="button" class="r23-btn" data-r2411-kit="${k}" aria-pressed="${kitEditor===k}">${k==='home'?tr('Acasă','Home'):tr('Deplasare','Away')}</button>`).join('')}</div>${['home','away'].map(k=>`<div data-r2411-kit-editor="${k}"><label class="r23-field r2411-inline">${tr('Culoare de bază','Base colour')}<select name="${k}Base">${['primary','secondary','accent'].map((v,j)=>option(v,(lang()==='en'?['Primary','Secondary','Accent']:['Principală','Secundară','Accent'])[j],founder[k+'Base'])).join('')}</select></label><div class="r2411-caption">${tr('Model','Pattern')}</div>${choice(k+'Pattern',patterns,patternLabels,v=>`<span class="r2411-kit-thumbnail" data-r2411-pattern="${v}" data-r2411-side="${k}">${kitSVG(founder.color,founderIdentity(),{base:founder[k+'Base'],pattern:v},false)}</span>`)}</div>`).join('')}</section></div><aside class="r23-card r2411-preview"><span class="r23-kicker">${tr('PREVIZUALIZARE LIVE','LIVE PREVIEW')}</span><div data-r2411-preview>${founderPreview()}</div><div class="r2411-tunnel" aria-hidden="true"></div></aside><div class="r23-card r2411-start"><p>${tr('Începi în ultima divizie, cu 18 fotbaliști fictivi.','Start in the lowest division with 18 fictional players.')}</p><button class="r23-btn r23-primary" type="submit">${tr('Preia echipa ca manager','Take charge as manager')}</button></div></form>`;}
function restoreView(){return `<section class="r23-card r241-career-controls"><h2>${tr('Administrarea carierei','Manage career')} · ${slotId}</h2><h3>${tr('Restaurează o carieră','Restore a career')}</h3>${notice(tr('Importă copia de siguranță MFW (.json sau .json.gz), inclusiv de pe alt dispozitiv. Fișierul este validat înainte de salvare; celelalte cariere nu sunt afectate.','Import the MFW backup (.json or .json.gz), including from another device. The file is validated before saving; other careers are unaffected.'))}<label class="r23-field">${tr('Format local','Local format')}<select data-r247b-import-compact><option value="standard">${tr('Standard','Standard')}</option><option value="compact">${tr('Compact (economisește spațiu)','Compact (save space)')}</option></select></label><label class="r23-field">${tr('Alege copia JSON sau .json.gz','Choose JSON or .json.gz backup')}<input type="file" data-r23-import></label>${button('google-connect',tr('Conectare Google','Google connection'),false,'data-fr02-google-launch')}</section>`;}
function updateFounderPreview(){readFounder();const el=panel.querySelector('[data-r2411-preview]');if(el)el.innerHTML=founderPreview();for(const o of panel.querySelectorAll('[data-r2411-colour]'))o.textContent=founder[o.dataset.r2411Colour].toUpperCase();for(const t of panel.querySelectorAll('[data-r2411-pattern]'))t.innerHTML=kitSVG(founder.color,founderIdentity(),{base:founder[t.dataset.r2411Side+'Base'],pattern:t.dataset.r2411Pattern},false);const d=cat.forCareer({pyramidVersion:1,leagueStrengthVersion:1,country:founder.country}).find(c=>c.code===founder.country)?.divisions.at(-1),line=panel.querySelector('[data-r2411-division]');if(line&&d)line.textContent=`${tr('Divizia','Division')} ${d.tier} · ${d.clubs.length+1} ${tr('cluburi','clubs')}${d.provisional?' · '+tr('catalog provizoriu','provisional catalog'):''}`;}

// Current matters link to their existing object or action. Opening context never changes a save.
// Advanced I: the existing Home and Club surfaces show meaningful progress.
// Display only confirmed facts; the recommendation uses the existing command.
const tierNames=['','Basic','Medium','Advanced'];
const tierText=n=>tierNames[n]||String(n);
const clubLevelText=(s,k,n)=>k==='services'?tr('Activ','Active'):root.MFWClub.ruleOf3Boundary(s)||['coach','physio','scout'].includes(k)?tierText(root.MFWClub.visibleLevel(k,n)):tr('Nivel','Level')+' '+n;
function growthMilestoneLabel(s,m){
 if(!m)return tr('Prima realizare începe pe teren.','Your first achievement begins on the pitch.');
 const facilities={services:tr('Servicii pentru spectatori','Matchday services'),stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Bază de antrenament','Training facilities'),medical:tr('Centru medical','Medical facilities'),coach:tr('Antrenor asistent','Assistant coach'),physio:tr('Fizioterapeut','Physiotherapist'),scout:tr('Scouter','Scout')};
 const label=m.kind==='cup'?tr('Trofeu câștigat: ','Trophy won: ')+cupName(m.competition,C.worldNavigation(s).region):
  m.kind==='promotion'?tr('Promovare obținută în D','Promotion earned to D')+m.tier:
  m.kind==='league-title'?tr('Titlu de campion · D','League title · D')+m.tier:
  m.kind==='youth'?tr('Junior promovat: ','Youth promoted: ')+m.name:
  m.kind==='project'?tr('Investiție finalizată: ','Upgrade completed: ')+facilities[m.target]+' · '+clubLevelText(s,m.target,m.level):
  m.kind==='first-win'?tr('Prima victorie în campionat','First league win'):
  m.wins+' '+tr(m.wins===1?'victorie în campionat':'victorii în campionat',m.wins===1?'league win':'league wins');
 return (m.day?sportingDate(m.day):'S'+m.season)+' · '+label;
}
// CPX-05: cumulative personal milestones from actual career records only.
function cpxProgressTracks(overview,growth){
 const track=(key,count,steps)=>{
  if(!Number.isSafeInteger(count)||count<0)return null;
  const last=steps.filter(x=>x<=count).at(-1)||0,interval=steps.at(-1),next=steps.find(x=>x>count)??(Math.floor(count/interval)+1)*interval;
  return {key,count,last:count>=interval?Math.floor(count/interval)*interval:last,next:Number.isSafeInteger(next)?next:null};
 };
 return [track('wins',overview?.wins,[1,5,10,25,50,100]),track('projects',growth?.projectsCompleted,[1,3,5,10,20]),track('youth',growth?.youthPromoted,[1,3,5,10,20])].filter(Boolean);
}
function cpxProgressClub(s,growth){
 const summary=growthMilestoneLabel(s,growth.milestone);
 return '<div class="mfw-growth-club" data-mfw-growth="'+esc(growth.milestone?.kind||'none')+'"><b>'+tr('Clubul meu crește','My club is growing')+'</b><p>'+esc(summary)+'</p></div>';
}
function careerMilestones(tracks){
 if(!tracks.length)return '';
 const labels={wins:tr('Victorii în campionat','League wins'),projects:tr('Investiții finalizate','Completed upgrades'),youth:tr('Juniori promovați','Youth promoted')};
 const rows=tracks.map(x=>`<div data-cpx-progress-track="${x.key}" data-count="${x.count}" data-next="${x.next??''}" data-last="${x.last}">
  <dt>${esc(labels[x.key])}</dt><dd>${tr('Total','Total')} <b>${x.count}</b> · ${tr('Ultimul reper','Last milestone')} ${x.last}${x.next===null?'':' · '+tr('Următorul reper','Next milestone')+' '+x.next}</dd>
 </div>`).join('');
 return `<details data-cpx-progress-tracks><summary>${tr('Repere personale · Toată cariera','Personal milestones · Entire career')}</summary>
  <p class="r23-note">${tr('Totalurile includ sezonul curent. Reperele sunt orientative și nu schimbă obiectivul sezonului.','Totals include this season. Milestones are optional and do not change the season target.')}</p>
  <dl>${rows}</dl></details>`;
}
function growthProgressRow(s,q){
 return '<div class="r24121-priority mfw-growth-line" data-mfw-growth="'+esc(q.milestone?.kind||'none')+'"><span><b>'+tr('Clubul meu crește','My club is growing')+'</b><small>'+esc(growthMilestoneLabel(s,q.milestone))+'</small></span>'+dashLink('club',tr('Poveste','Story'))+'</div>';
}
function growthTrainingAdvice(s,a,tools=false,onHome=false){
 if(!a)return '';
 const delegated=!!C.management(s)?.autoTraining,recovery=a.focus==='recovery';
 const heading=recovery?tr('Recuperare recomandată','Recovery recommended'):tr('Revino la pregătire echilibrată','Return to balanced training');
 const detail=tr('Energie medie ','Average energy ')+a.averageEnergy+'% · '+(onHome&&!delegated?tr('următoarea pregătire','next session'):a.tired+'/'+a.eligible+' '+tr('cu energie redusă','low-energy players'));
 const control=delegated?(tools?'':dashLink('squad',tr('Asistent','Assistant'),'r24101-tools')):button('apply-training-advice',tr('Aplică','Apply'),false,'data-mfw-growth-apply');
 return '<div class="r24121-priority mfw-growth-line" data-mfw-growth-advice="'+esc(a.focus)+'"><span><b>'+heading+'</b><small>'+esc(detail)+(delegated?' · '+tr('Delegat la următoarea pregătire','Delegated for next preparation'):'')+'</small></span>'+control+'</div>';
}
function managerBriefing(s){
 if(!s.basic||['live','half'].includes(s.phase)||s.world?.current?.status==='live')return '';
 const q=readView(s,'briefing');if(!q.messages.length&&!q.training)return '';
 const due=m=>sportingDate(m.dueDay);
 const describe=m=>{
  if(m.kind==='availability')return `${C.playerDisplayName(m.name)} · ${[m.registered===false?tr('neînscris în competiție','not registered for competition'):'',m.injuryDays?tr(`accidentat (${m.injuryDays} zile; recuperare estimată ${sportingDate(m.recoveryDay)})`,`injured (${m.injuryDays} days; estimated recovery ${sportingDate(m.recoveryDay)})`):'',m.suspended?tr('suspendat în competiția curentă','suspended in current competition'):''].filter(Boolean).join(' · ')}`;
  if(m.kind==='wage-arrears')return tr(`Salarii restante: ${euro(m.amount)}. Următoarea scadență: ${due(m)}.`,`Unpaid wages: ${euro(m.amount)}. Next due: ${due(m)}.`);
  if(m.kind==='next-due')return tr(`Scadența ${due(m)}: deficit estimat ${euro(m.amount)}, fără venituri viitoare din meciuri.${m.operationsArrears?` Restanțe operaționale: ${euro(m.operationsArrears)}.`:''}`,`Due ${due(m)}: estimated shortfall ${euro(m.amount)}, excluding future match income.${m.operationsArrears?` Operating arrears: ${euro(m.operationsArrears)}.`:''}`);
  if(m.kind==='contracts')return tr(`${m.count} contracte expiră la finalul sezonului ${m.deadlineSeason}.`,`${m.count} contracts expire at the end of season ${m.deadlineSeason}.`);
  if(m.kind==='market')return tr('Fereastra de transferuri este deschisă.','The transfer window is open.');
  if(m.kind==='sponsor')return tr('Nu ai sponsor semnat. Basic se semnează automat la următoarea etapă de campionat sau la Supercupa de deschidere.','No sponsor signed. Basic is signed automatically at the next league round or opening Super Cup.');
  if(m.kind==='cup-result')return `${cupName(m.competition,C.worldNavigation(s).region)} · ${tr('Câștigător','Winner')}: ${m.clubName}`;
  return '';
 };
 return `<section class="r23-card" data-r247-briefing><details><summary>${tr('Informare manager','Manager briefing')} (${q.messages.length+(q.training?1:0)})</summary><p class="r23-note">${tr('Situații actuale, separate de istoricul mesajelor. Deschiderea nu avansează jocul.','Current matters, separate from message history. Opening does not advance the game.')}</p>${q.messages.map(m=>`<div class="r23-event" data-r24121-briefing="${esc(m.kind)}"><p>${esc(describe(m))}</p>${briefingLink(s,m)}</div>`).join('')}${growthTrainingAdvice(s,q.training)}</details></section>`;
}

function transferControl(q,disabled){
 const mode=q.autoListing?'auto':q.autoTransfers?'assisted':'manual';
 const options=[['manual',tr('Manual','Manual')],['assisted',tr('Asistat','Assisted')],['auto',tr('Automat','Automatic')]];
 return '<select data-transfer-policy aria-label="'+tr('Transferuri','Transfers')+'" '+disabled+' style="width:100%;min-width:0;min-height:44px">'+options.map(([id,label])=>'<option value="'+id+'"'+(id===mode?' selected':'')+'>'+label+'</option>').join('')+'</select>';
}
function investmentTools(s,q,disabled){
 if(!q.investmentControl)return '';
 const tasks=[['campus',q.autoCampus,tr('Facilități și campus','Facilities and campus')],['staff',q.autoStaff,tr('Personal','Staff')]];
 const plan=C.investmentPlan(s);
 const reasons={
  manual:tr('Delegarea nu cheltuie bani la activare.','Enabling delegation spends nothing immediately.'),
  calendar:tr('Evaluare la revenirea în campionat.','Review on return to league play.'),
  debt:tr('Investiții oprite până la plata restanțelor sau refacerea soldului.','Paused until debts are cleared and cash is available.'),
  reinforce:tr('Stafful amână proiectele și angajările noi până la prima sosire în lot sau la închiderea ferestrei de transferuri.','Squad first. New projects and hires wait for the first arrival or the end of the window.'),
  talks:tr('Așteaptă încheierea negocierilor.','Waiting for negotiations to close.'),
  pause:tr('Minimum 45 de zile între angajamente.','At least 45 days between commitments.'),
  reserve:tr('Surplus insuficient pentru o investiție sigură.','Insufficient surplus for a safe investment.'),
  limit:tr('Nicio investiție eligibilă momentan.','No eligible investment right now.')
 };
 const advice=C.promotionAdvice(s);
 const help=advice?cx3Info(tr('Ce post întăresc după promovare?','Which position needs strengthening after promotion?'),
  notice(role(advice.role)+' · '+advice.own+tr(' la tine, ',' at your club, ')+String(advice.median).replace('.',tr(',','.'))+
   tr(' la rivalii din D',' for rivals in D')+advice.tier+
   tr(' (mediană). Comparăm ultimul loc de titular pe acest post în formația ta. În primul sezon după promovare, stafful caută întăriri care reduc diferența. Tu poți alege orice post.',' (median). We compare the last starting spot in this position in your formation. In the first season after promotion, staff favour recruits who close the gap. You can choose any position.'))):'';
 const label=plan.action?((plan.reason==='complete'?tr('Finalizare','Complete'):plan.action.type==='staff-contract'?tr('Contract','Contract'):tr('Proiect','Project'))+' · '+cpxFacilityName(plan.target)+' · '+euro(plan.cost)):reasons[plan.reason];
 const cash=plan.reserve===null||plan.reason==='reinforce'?'':tr('Rezervă ','Reserve ')+euro(plan.reserve)+tr(' · Plafon ',' · Limit ')+euro(plan.budget)+' · ';
 return help+`<div class="mfw-uat08-delegation-tasks" data-investment-controls>${tasks.map(([task,on,label])=>`<div class="r23-event mfw-ax12-delegation-row" data-ax12-task="${task}" data-delegated="${!!on}"><p><b>${label}</b><small data-uat08-task-status>${on?tr('Delegat','Delegated'):tr('Manual','Manual')}</small></p>${button('management-delegate',on?tr('Preia manual','Take back control'):tr('Deleagă','Delegate'),false,`data-r247d-task="${task}" data-r247d-enabled="${!on}" ${disabled}`)}</div>`).join('')}</div><p class="r23-note" data-investment-plan="${plan.reason}">${esc(cash+label)}</p>`;
}
// DEV-02. Display only the manager's actual club and its current contracts.
function staffStyle(focus){
 return ({bold:tr('Curajos','Bold'),balanced:tr('Analitic','Analytical'),careful:tr('Prudent','Cautious')})[C.staffCharacter(focus)];
}
function staffStyleHint(focus){
 return focus==='youth'?tr('Curajos · propune atacul mai devreme.','Bold · suggests attacking earlier.'):
  focus==='senior'?tr('Prudent · cere un avantaj mai mare pentru atac.','Cautious · needs a larger edge to attack.'):
  tr('Analitic · preferă echilibrul la valori apropiate.','Analytical · prefers balance in close games.');
}
function staffPickLabel(pick){
 return ({attack:tr('Atac','Attack'),hold:tr('Echilibru','Balanced'),defend:tr('Apărare','Defence')})[pick];
}
// UX-01: staff positions are separate from tasks the manager delegates.
function staffPositions(dev){
 if(!dev?.levels)return [];
 const names={coach:tr('Antrenor asistent','Assistant coach'),physio:tr('Fizioterapeut','Physiotherapist'),scout:tr('Scouter','Scout')};
 return Object.entries(names).map(([id,label])=>{
  const filled=dev.levels[id]>0;
  const project=dev.advanced?.projects?.find(p=>p.target===id);
  const state=project?(project.ready?tr('Gata de finalizat','Ready to finish'):filled?tr('În dezvoltare','Upgrading'):tr('În recrutare','Hiring')):filled?tr('Ocupat','Filled'):tr('Vacant','Vacant');
  return {id,label,filled,state,project};
 });
}
function staffPositionsPanel(dev){
 const roles=staffPositions(dev);
 if(!roles.length)return '';
 const count=roles.filter(r=>r.filled).length;
 const controls=roles.map(r=>{
  const kind=r.project?'campus':'staff-role',id=r.project?'project:'+r.project.id:r.id;
  return `<button type="button" class="r23-btn" data-staff-position="${r.id}" data-r24121-context="${kind}" data-r24121-id="${esc(id)}"><b>${esc(r.label)}</b><span>${esc(r.state)} ›</span></button>`;
 }).join('');
 const register=dev.advanced?.active?dashLink('club',tr('Personal și contracte','Staff & contracts'),'dev02-personal'):'';
 return `<div data-staff-positions><div><b>${count}/${roles.length} ${tr('posturi ocupate','staff roles filled')}</b>${register}</div><div>${controls}</div></div>`;
}
function staffBoard(s,q){
 const dev=C.clubBasic(s),positions=staffPositionsPanel(dev);
 if(!q.tacticalControl)return positions;
 const a=dev?.advanced,duty=q.tacticalDuty,last=q.lastStaffPlan;
 const current=C.staffRecommendation(s),auto=duty?.mode==='auto',p=auto?current:duty||current;
 const status=mode=>({auto:tr('Delegat','Delegated'),approve:tr('Aprobat','Approved'),decline:tr('Refuzat','Declined')})[mode];
 const control=(mode,label)=>button('management-tactics',label,false,`data-staff-mode="${mode}" data-staff-rev="${s.rev}"`);
 const role=focus=>focus==='youth'?tr('Tineri','Youth'):focus==='senior'?tr('Seniori','Seniors'):tr('Lot complet','Whole squad');
 const byline=x=>esc(x.coach||tr('Secund interimar','Interim assistant'))+' · '+role(x.focus)+' · '+staffStyle(x.focus);
 const order=pick=>pick==='attack'?tr('Linie înaltă, presing sus și ritm rapid. Rămâne spațiu în spate.','High line, high press and quick tempo leave space behind.'):
  pick==='defend'?tr('Linie joasă, presing redus și ritm lent. Putem pierde inițiativa.','Low line, low press and slow tempo can surrender the initiative.'):
  tr('Linie medie, ritm și presing echilibrate. Creăm mai puțină presiune.','A mid line with balanced tempo and pressing creates less pressure.');
 let advice='';
 if(p&&current){
  const gap=(p.gap>0?'+':'')+String(p.gap).replace('.',lang()==='ro'?',':'.');
  const label=duty?status(duty.mode):tr('Propunere','Suggestion');
  const message=p.gap>0?tr('Avantaj estimat pentru noi','Estimated edge for us'):p.gap<0?tr('Avantaj estimat pentru adversar','Estimated edge for opponents'):tr('Echipe egale','Evenly matched');
  const reason=message+' ('+gap+'). '+(p.tired>=2?tr('Cel puțin doi titulari de câmp au energia sub 76%. Evităm atacul intens.','At least two outfield starters have less than 76% energy. We avoid an intense attack.')+' ':'')+order(p.pick);
  const title=tr('De ce acest plan?','Why this plan?');
  advice=`<small>${byline(p)}</small><b>${esc(C.opponent(s).name)} · ${tr('Etapa','Round')} ${p.round}</b>
   <div class="mfw-dev02-pick"><strong>${label} · ${staffPickLabel(p.pick)}</strong><details><summary aria-label="${title}" title="${title}">?</summary>
   <div><p>${reason}</p><p>${staffStyleHint(p.focus)} ${tr('Estimarea compară primul 11 cu titularii probabili ai adversarului.','The estimate compares your XI to the likely opposing starters.')}</p>
   <p>${tr('Aprobarea și refuzul sunt pentru o etapă. Delegarea rămâne activă în campionat până preiei controlul sau schimbi manual tactica. Formația, titularii, cupele și asistentul live au comenzi separate.','Approval and refusal last one round. Delegation continues in the league until you take control or edit your tactics. Formation, lineup, cups and live assistance have separate controls.')}</p></div></details></div>`;
  if(duty)advice+='<small>'+(auto?tr('Stafful adaptează planul la fiecare etapă.','Staff adapt the plan each round.'):duty.mode==='decline'?tr('Începi cu planul tău.','You start with your own plan.'):tr('Doar la startul acestei etape.','For this league kickoff only.'))+'</small>';
  if(q.canManage)advice+='<div class="mfw-dev02-actions">'+(duty?control('manual',auto?tr('Preia manual','Take control'):tr('Reconsideră','Reconsider')):
   control('approve',tr('Aprobă','Approve'))+control('decline',tr('Refuză','Decline'))+control('auto',tr('Deleagă','Delegate')) )+'</div>';
 }else{
  advice='<small>'+(auto?tr('Delegare activă · doar în campionat','Delegated · league only'):tr('Următoarea propunere apare înaintea unei etape de campionat.','The next proposal appears ahead of a league match.'))+'</small>';
  if(auto&&q.canManage)advice+=control('manual',tr('Preia manual','Take control'));
 }
 let recap='';
 if(last){
  const r=s.results[last.round-1]?.find(f=>[f.home,f.away].includes(C.USER)),home=r?.home===C.USER;
  const score=r?(home?r.h:r.a)+'–'+(home?r.a:r.h):tr('în joc','in play');
  recap=`<details class="mfw-dev02-recap"><summary>${tr('Etapa','Round')} ${last.round} · ${esc(C.team(s,last.rival).name)} · ${score}</summary><small>${byline(last)} · ${staffPickLabel(last.pick)} · ${status(last.mode)}</small></details>`;
 }
 const contract=a?.specialist;
 return `<div class="mfw-dev02" data-dev02-staff="${duty?.mode||'review'}"><div class="mfw-dev02-title">MFW RPG · ${tr('Staff','Staff')}</div>${positions}${advice}${recap}
 ${contract?`<small>${esc(contract.name)} · ${euro(contract.wage)} / 30 ${tr('zile','days')} · ${tr('până la','until')} ${sportingDate(contract.endDay)}</small>`:''}</div>`;
}
function managerTools(s){const q=readView(s,'management').management;if(!q){if(!s.clubBasic)return '';return `<section class="r23-card" id="r24101-tools" data-r247d-tools><h2>${tr('Instrumentele managerului','Manager tools')}</h2>${notice(tr('Activează opțional căpitanul, delegarea și istoricul informărilor. Exportă o copie înainte de activare. Regulile sportive/financiare alese rămân.','Optionally enable captain, delegation and message history. Export a backup before enabling. Your chosen sporting/financial rules remain.'))}${button('enable-management',tr('Activează instrumentele','Enable manager tools'),false,C.managementBoundary(s)?'':'disabled')}</section>`;}
 const disabled=q.canManage?'':'disabled',contracts=!!(s.marketAdvanced&&s.finance),delegation=ax12DelegationMode(q,contracts);
 const tasks=[['lineup',q.autoLineup,tr('Primul 11','Starting XI')],['training',q.autoTraining,tr('Antrenament colectiv','Team training')]];
 // Legacy review never signed automatically. Only an explicit tap enables renewals.
 if(q.transferControl)tasks.push(['transfers',!!q.autoTransfers,tr('Transferuri','Transfers')]);
 if(contracts)tasks.push(['contracts',q.contractMode==='auto',tr('Contracte','Contracts')]);
 return `<section class="r23-card" id="r24101-tools" data-r247d-tools><h2>${tr('Instrumentele managerului','Manager tools')}</h2>${staffBoard(s,q)}<div class="mfw-ax12-delegation" data-ax12-mode="${delegation.mode}" data-delegated="${delegation.count}"><b>${esc(ax12DelegationLabel(delegation.mode))}</b><small>${delegation.count}/${delegation.total} ${tr('responsabilități delegate','delegated tasks')}</small></div><div class="mfw-uat08-delegation-tasks">${tasks.map(([task,on,label])=>`<div class="r23-event mfw-ax12-delegation-row" data-ax12-task="${task}" data-delegated="${on}"><p><b>${label}</b><small data-uat08-task-status>${task==='transfers'?(q.autoListing?tr('Listare automată','Auto-listing'):tr('Listezi tu','You list')):on?tr('Delegat','Delegated'):tr('Manual','Manual')}</small></p>${task==='transfers'?transferControl(q,disabled):button('management-delegate',on?tr('Preia manual','Take back control'):tr('Deleagă','Delegate'),false,`data-r247d-task="${task}" data-r247d-enabled="${!on}" ${disabled}`)}</div>`).join('')}</div>${investmentTools(s,q,disabled)}${!q.canManage?`<p class="mfw-uat08-lock" data-uat08-delegation-lock>${tr('Responsabilitățile și căpitanul nu pot fi modificate în etapa curentă.','Responsibilities and captain cannot be changed in the current stage.')}</p>`:''}<div class="mfw-uat08-captain"><label class="r23-field">${tr('Căpitan','Captain')}<select data-r247d-captain ${disabled}><option value="">${tr('Fără căpitan ales','No captain selected')}</option>${C.user(s).players.map(p=>`<option value="${esc(p.id)}"${q.captain===p.id?' selected':''}>${esc(C.playerDisplayName(p.name))} · ${role(p.role)}</option>`).join('')}</select></label>${cx3Info(tr('Ce rol are căpitanul?','What does the captain do?'),notice(tr('Căpitanul titular oferă un mic avantaj de pregătire la start (până la 0,5 puncte procentuale la factorul echipei, plafon 106%). Nu se cumulează și nu garantează un rezultat. Dacă pleacă, alegerea se eliberează.','A starting captain gives a small preparation advantage at kickoff (up to 0.5 percentage points to the team factor, capped at 106%). It does not stack or guarantee a result. The choice clears if the player leaves.')))}</div>${growthTrainingAdvice(s,C.trainingRecommendation(s),true)}${cx3Info(tr('Cum funcționează delegarea','How delegation works'),notice(tr('Asistentul alege la pregătirea următorului meci; planul colectiv urmează recomandarea de energie. Alegerea manuală a primului 11, formației sau planului colectiv oprește delegarea respectivă. Contractele se deleagă separat.','Assistant acts when preparing the next fixture; team training follows the energy recommendation. Manually choosing XI, formation or team training disables that delegation. Contract renewals are delegated separately.')))}</section>`;
}
function managerInbox(s){
 const q=readView(s,'management').management;if(!q||!q.canRead)return '';
 const clock=C.calendarClock(s),players=new Map(C.user(s).players.map(p=>[p.id,p])),competitions={league:tr('Campionat','League'),national:tr('Cupa Națională','National Cup'),international:tr('Cupe internaționale','International cups')};
 const describe=m=>{switch(m.kind){
  case 'injury':return C.playerDisplayName(m.label)+' · '+tr('Accidentare înregistrată','Injury recorded')+' · '+tr('recuperare estimată la raportare: ','estimated recovery when recorded: ')+sportingDate(m.dueDay);
  case 'suspension':return C.playerDisplayName(m.label)+' · '+tr('Suspendare înregistrată','Suspension recorded')+' · '+(competitions[m.detail]||tr('Competiție','Competition'));
  case 'captain-left':return C.playerDisplayName(m.label)+' · '+tr('Căpitanul a părăsit lotul','Captain left the squad');
  case 'contracts':return tr(`${m.amount} contracte erau scadente la finalul sezonului ${m.ref}.`,`${m.amount} contracts were due at the end of season ${m.ref}.`);
  case 'contracts-expired':return tr(`${m.amount} contracte au ajuns la termen în sezonul ${m.ref}.`,`${m.amount} contracts reached their term in season ${m.ref}.`);
  case 'market':return tr('Fereastră deschisă; ultima zi programată: ','Window opened; scheduled last day: ')+sportingDate(m.dueDay);
  case 'cup-result':return cupName(m.ref,C.worldNavigation(s).region)+' · '+tr('Câștigător','Winner')+': '+m.label;
  case 'objective':return tr(`Obiectiv: loc ${m.ref} sau mai bun. Rezultat: loc ${m.amount}.`,`Target: position ${m.ref} or better. Result: position ${m.amount}.`);
  default:return '';
 }};
 const context=m=>{
  if(m.kind==='captain-left')return contextLink('captain',tr('Alege căpitanul actual','Choose the current captain'));
  if(['injury','suspension'].includes(m.kind)){
   if(players.has(m.ref))return contextLink('player',tr('Vezi starea actuală a jucătorului','View current player status'),{id:m.ref});
   const deal=s.marketBasic?.deals.slice(-24).reverse().find(d=>d.in?.id===m.ref||d.out?.id===m.ref);
   return deal?contextLink('deal',tr('Vezi tranzacția jucătorului','View the player transaction'),{id:deal.id}):contextLink('squad',tr('Vezi lotul actual','View current squad'));
  }
  if(['contracts','contracts-expired'].includes(m.kind))return contextLink('contracts',tr('Vezi contractele scadente acum','View contracts currently due'));
  if(m.kind==='market')return contextLink('market',tr('Vezi piața actuală','View current market'));
  if(m.kind==='cup-result')return contextLink('cup',tr('Vezi bilanțul cupei','Review cup result'),{competition:m.ref,season:m.season});
  if(m.kind==='objective')return contextLink('competition',tr('Vezi rezultatul sezonului','Review season result'),{id:(s.journey?.history||[]).some(h=>h.season===m.season)?'history':'position',season:m.season});
  return '';
 };
 const currentStatus=m=>{
  if(!['injury','suspension'].includes(m.kind))return '';
  if(!players.has(m.ref))return notice(tr('Jucătorul nu mai face parte din lot. Mesajul păstrează situația de la data înregistrării.','The player is no longer in the squad. This message preserves the situation when recorded.'));
  const competition=m.kind==='suspension'&&competitions[m.detail]?m.detail:clock.competition,a=C.availability(s,m.ref,clock.day,competition);
  return notice(tr('Acum: ','Now: ')+(m.kind==='injury'?(a.injuryDays?tr(`accidentat, ${a.injuryDays} zile rămase.`,`injured, ${a.injuryDays} days remaining.`):tr('fără accidentare activă.','no active injury.')):(a.suspended?tr('suspendare activă','active suspension'):a.deferred?tr('sancțiune în așteptare','deferred suspension'):tr('fără suspendare activă','no active suspension'))+(m.kind==='suspension'?' · '+competitions[competition]:'')));
 };
 return `<section class="r23-card" data-r247d-inbox><details><summary>${tr('Istoric informări','Message history')} · ${q.unread} ${tr('necitite','unread')}</summary>${notice(tr('Ultimele 80 de informări generate de joc. Necitit înseamnă mesaj necitit, nu problemă nerezolvată. Situațiile actuale sunt în Informare manager; citirea nu avansează timpul.','Latest 80 game-generated messages. Unread means an unread message, not an unresolved issue. Current matters are in Manager briefing; reading does not advance time.'))}${q.unread?button('management-read-all',tr('Citește tot','Mark all read'),false,'aria-label="'+tr('Marchează toate mesajele ca citite','Mark all messages as read')+'"'):''}${q.inbox.slice().reverse().map(m=>`<div class="r23-event" data-r247d-message="${esc(m.id)}" data-mfw-cx2-read="${m.read}" data-ax12-message-kind="${esc(m.kind)}"><p><small>${sportingDateTag(m.day)} · ${m.read?tr('Citit','Read'):tr('Necitit','Unread')}</small></p><p>${esc(describe(m))}</p>${currentStatus(m)}${button('management-read',m.read?tr('Marchează necitit','Mark unread'):tr('Marchează citit','Mark read'),false,`data-r247d-id="${esc(m.id)}" data-r247d-read="${!m.read}"`)}${context(m)}</div>`).join('')||notice(tr('Nicio informare înregistrată.','No recorded messages.'))}</details></section>`;
}
function scoutingReports(s){
 const q=readView(s,'management').management;if(!q)return '';
 const today=C.calendarClock(s).day,own=new Set(C.user(s).players.map(p=>p.id)),offers=new Set(C.market(s).offers.map(o=>o.player.id));
 return `<section class="r23-card" data-r247d-reports><h2>${tr('Rapoarte scouting datate','Dated scouting reports')}</h2>${notice(tr('Ultimele 32 de rapoarte salvate explicit. Estimări locale la data raportului. Oferta actuală, dacă există, poate avea alte condiții.','Latest 32 explicitly saved reports. Local estimates as of report date. A current offer, if available, may have different terms.'))}<div class="r23-player-list">${q.reports.slice().reverse().map(p=>`<article class="r23-player" data-r247d-report data-r24114-report-key="${esc(p.playerId+':'+p.day)}" ${typeof playerRowData==='function'?playerRowData(p,{kind:'report',fee:p.fee,club:p.clubName||tr('Liber','Free agent'),ovr:p.ability}):''}>${playerIdentity(p,p.clubName||tr('Liber','Free agent'),p.ability)}<p>${sportingDateTag(p.day)} · ${tr('Vechimea raportului','Report age')}: ${Math.max(0,today-p.day)} ${tr('zile sportive','sporting days')}</p><p>${tr('Potențial estimat la raportare','Estimated potential when reported')} ${p.potential.join('–')} · ${tr('Valoare estimată atunci','Estimated value then')} ${euro(p.value)}</p><p>${tr('Preț indicat la raport','Listed fee at report')} ${euro(p.fee)}${Number.isSafeInteger(p.windowLastDay)?' · '+tr('Ultima zi programată a ferestrei','Scheduled last window day')+' '+sportingDate(p.windowLastDay):''}</p>${own.has(p.playerId)?contextLink('player',tr('Vezi profilul actual din lot','View current squad profile'),{id:p.playerId}):offers.has(p.playerId)?contextLink('offer',tr('Vezi oferta actuală','View current offer'),{id:p.playerId}):notice(tr('Nu există o ofertă actuală pentru acest jucător. Raportul rămâne un reper istoric.','There is no current offer for this player. The report remains a historical reference.'))}</article>`).join('')||`<div class="mfw-market-empty" data-mfw-market-empty="reports">${notice(tr('Salvează un raport din lista de jucători.','Save a report from the player list.'))}${contextLink('market',tr('Caută jucători','Browse players'))}</div>`}</div></section>`;
}

function trainingAdvice(s){if(s.managementBasic?.autoTraining)return notice(tr('Antrenamentul colectiv este delegat. Îl poți prelua din Echipă.','Team training is delegated. Take back control in Squad.'));const q=readView(s,'briefing').training;if(!q)return '';return `<div data-r247-training>${notice(tr(`Asistent: energia medie a jucătorilor eligibili este ${q.averageEnergy}%; ${q.tired} au cel mult 70%. Recomandare: ${focusLabel(q.focus)}. Aplicarea schimbă planul colectiv și resetează progresul în curs al jucătorilor care îl urmează.`,`Assistant: average eligible player energy is ${q.averageEnergy}%; ${q.tired} are at 70% or less. Recommendation: ${focusLabel(q.focus)}. Applying changes the team plan and resets in-progress training for players following it.`))}${button('training-advice',tr('Aplică recomandarea','Apply recommendation'))}</div>`;}
function ready(s){const f=C.fixture(s);return (f?matchPreview(s,f,s.teams,`<div class="r23-play r24102-actions">${s.matchEvolution===1?spatialKickoff(false):button('kickoff',tr('Intră în meci','Take the touchline'),true)+button('start',tr('Joacă rapid până la pauză','Quick play to half-time'))}${button('prepare-shape',tr('Primul 11 și formația','Starting XI and formation'))}${notice(s.matchEvolution===1?tr('Decizii la 5 minute. Redarea 2D reflectă segmentele simulate și salvate.','Decisions every 5 minutes. 2D playback shows simulated, saved segments.'):tr('Poți interveni la fiecare 15 minute sau avansa rapid. Primul 11 și tactica se pot modifica mai jos.','Manage every 15 minutes or advance quickly. Edit your XI and tactics below.'))}</div>`)+scout(s): `<section class="r23-card"><h2>${tr('Etapă de repaus','Rest round')}</h2>${notice(tr('Lotul se recuperează. Adversarii dispută etapa.','Your squad recovers. The other clubs play this round.'))}${button('bye',careerProgress(s).label,true,'data-mfw-progress-skip data-mfw-progress-primary')}</section>`)+managerBriefing(s)+status(s)+(f?tactics(s.tactics)+formation(s):'')+development(s)+recruitment(s);}
function live(s){const q=readView(s,'match'),t=q.clock.minute,plan=draftPlan||q.plan;return report(s,matchControls(s,t,false))+matchFeedback(s)+matchDecisions(s,plan,false);}
function spatialKickoff(cup){const a=cup?'cup-kickoff':'kickoff';return button(a,tr('Meci 2D','Live 2D'),true,'data-r23-mode="live" data-mfw109-auto="all"')+button(a,tr('Faze importante','Highlights'),false,'data-r23-mode="live" data-mfw109-auto="highlights"')+button(cup?a:'start',tr('Simulează repriza','Simulate half'),false,cup?'data-r23-mode="period"':'')+button(a,tr('Simulează meciul complet','Simulate full match'),false,'data-r23-mode="full"');}
function assistantLabel(mode){return mode==='auto'?tr('Basic · Automat','Basic · Automatic'):mode==='semi'?tr('Medium · Semiautomat','Medium · Semi-automatic'):tr('Advanced · Manual','Advanced · Manual');}
function realismStyleLabel(p){return ({initiative:tr('Inițiativă','Initiative'),cautious:tr('Prudent','Cautious'),counter:tr('Contraatac','Counterattack'),balanced:tr('Echilibrat','Balanced')})[M.spatialStyle(p)];}
function assistantPicker(s){if(s.matchEvolution!==1||s.unifiedMatchVersion!==1&&s.worldEvolution?.balanceFromDay===undefined)return '';return `<div class="mfw115-assistant" data-mfw115-picker><label class="r23-field"><span>${tr('Asistent tactic (acest meci)','Tactical assistant (this match)')}</span><select data-mfw115-mode>${['auto','semi','manual'].map(v=>`<option value="${v}"${assistantChoice===v?' selected':''}>${assistantLabel(v)}</option>`).join('')}</select></label>${notice(tr('Automat: aceleași reacții ca AI-ul, inclusiv în simulare rapidă. Semiautomat: confirmi propunerile la 15/30/45/60/75′. Manual: decizi singur. Primul 11 și planul inițial rămân ale tale.','Automatic: same reactions as AI, including quick simulation. Semi-automatic: approve proposals at 15/30/45/60/75′. Manual: make your own decisions. Starting XI and initial plan stay yours.'))}${notice(tr('Stil de reacție: ','Reaction style: ')+realismStyleLabel(cupActive(s)?.plan||s.tactics))}${notice(s.unifiedMatchVersion===1?tr('Motor de meci unificat.','Unified match engine.'):tr('Regulile curente se adoptă automat la limita sigură. Exportă un backup JSON.','Current rules are adopted automatically at a safe boundary. Export a JSON backup.'))}</div>`;}
function assistantStatus(m){if(m.spatialVersion!==1)return '';return `<details class="mfw-cx-assistant-status" data-mfw115-active="${m.assistantMode||'manual'}"><summary title="${tr('Asistent tactic','Tactical assistant')}"><b>${tr('Asistent','Assistant')}: ${assistantLabel(m.assistantMode)}</b></summary><p class="r23-note">${m.unifiedMatchVersion===1?tr('Motor unificat','Unified engine'):tr('Meci istoric','Historical match')}${m.realismVersion===1?' · '+tr('Stil','Style')+': '+realismStyleLabel(m.origin.sides[m.home.id===C.USER?'home':'away'].plan):''}${m.assistantMode==='auto'&&M.minute(m)<90?' · '+tr('Poți interveni manual; următorul checkpoint poate adapta din nou planul.','You can intervene manually; the next checkpoint may adapt the plan again.'):''}</p></details>`;}
function assistantPanel(s,cup){const m=s.match,a=M.assistantAdvice(m),side=m[C.userSide(s)];if(m.assistantMode!=='semi')return '';if(!a)return notice(tr('Semiautomat: nicio propunere nouă la acest minut.','Semi-automatic: no new proposal at this minute.'));const changes=[];if(M.shapeOf(side.plan)!==M.shapeOf(a.plan))changes.push(`${planLabel('formation')}: ${M.shapeOf(side.plan)} → ${M.shapeOf(a.plan)}`);for(const key of Object.keys(M.activeOptions(a.plan)))if(side.plan[key]!==a.plan[key])changes.push(`${planLabel(key)}: ${optLabel(key,side.plan[key])} → ${optLabel(key,a.plan[key])}`);for(const c of a.changes)changes.push(`${tr('Schimbare','Substitution')}: ${nameIn(m,C.userSide(s),side.xi[c.slot])} → ${nameIn(m,C.userSide(s),c.in)}`);return `<div class="mfw115-assistant" data-mfw115-advice><h3>${tr('Propunere asistent','Assistant proposal')} · ${M.minute(m)}′</h3><ul>${changes.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>${button('assistant-accept',tr('Acceptă propunerea și continuă 5′','Accept proposal and continue 5′'),true)}${notice(tr('Continuă normal pentru a nu aplica propunerea.','Continue normally to skip this proposal.'))}</div>`;}
function matchControls(s,t,cup){const action=cup?'cup-advance':'advance',side=s.match[C.userSide(s)],players=M.on(side),energy=players.length?Math.round(players.reduce((n,p)=>n+p.energy,0)/players.length):0;if(s.match.spatialVersion===1)return `${assistantPanel(s,cup)}<div class="r24102-match-kpis"><div><span>${tr('Energie','Energy')}</span><b>${energy}%</b></div><div><span>${tr('Schimbări','Subs')}</span><b>${5-side.subs}/5</b></div></div><div class="r23-play r23-live-actions r24102-actions">${button(action,tr(`Continuă ${Math.min(90,t+5)}′`,`Continue ${Math.min(90,t+5)}′`),true,'data-r23-mode="live" data-mfw109-auto="current"')}${t<45?button(action,tr('Până la pauză','Half-time'),false,'data-r23-mode="period" aria-label="'+esc(tr('Până la pauză','To half-time'))+'"'):''}${button(action,tr('Meci complet','Full match'),false,'data-r23-mode="full" aria-label="'+esc(tr('Simulează până la final','Simulate full match'))+'"')}${button('coach-panel',tr('Tactică și schimbări','Tactics & subs'),false,'aria-label="'+esc(tr('Tactică și schimbări','Tactics & substitutions'))+'"')}<button type="button" class="r23-btn mfw109-chain" data-mfw109-chain aria-pressed="false">${tr('Redare auto: oprită','Auto play: off')}</button><p class="r24102-draft" data-r24102-draft aria-live="polite"></p></div>`;return `<div class="r24102-match-kpis"><div><span>${tr('Energie titulari','Starter energy')}</span><b>${energy}%</b></div><div><span>${tr('Schimbări rămase','Subs left')}</span><b>${5-side.subs}/5</b></div></div><div class="r23-play r23-live-actions r24102-actions${t%45===30?' r24102-actions-two':''}">${button(action,tr(`Continuă până la ${t+15}′`,`Continue to ${t+15}′`),true,'data-r23-mode="step"')}${t===45&&!cup?button('finish',tr('Joacă repriza a doua','Play second half')):t%45!==30?button(action,t<45?tr('Până la pauză','To half-time'):tr('Până la final','To full-time'),false,'data-r23-mode="period"'):''}${button('coach-panel',tr('Tactică și schimbări','Tactics & substitutions'))}<p class="r24102-draft" data-r24102-draft aria-live="polite"></p></div>`;}
function matchDecisions(s,plan,cup){
 const spatial=s.match.spatialVersion===1;
 const content=spatial?liveBench(s)+spatialChoices(s,plan):tactics(plan,true,s.match[C.userSide(s)].plan)+subs(s);
 const label=spatial?tr('Aplică și continuă','Apply & continue'):tr('Aplică deciziile și continuă','Apply decisions and continue');
 const apply=button(cup?'cup-advance':'coach-step',label,true,spatial?'data-r23-mode="live" data-mfw109-auto="current"':cup?'data-r23-mode="step"':'');
 const actions=`<p class="mfw-tactic-draft-summary" data-mfw-decision-summary aria-live="polite"></p>${apply}`;
 return `<div id="r23-decisions" class="r23-decisions r24102-decisions">${content}${spatial?`<div class="lb-actions">${actions}</div>`:actions}</div>`;
}
// FREE-03.2C3.6. Keep move history local to the current draft array.
const liveMoves=new WeakMap();
function stageLiveMove(side,xi,from,to,subs){
 const ids=xi||side.xi,next=moveLivePlayer(side,xi,from,to,subs);
 if(next&&next!==xi){
  const moves=liveMoves.get(xi)||[];
  const previous=moves.at(-1);
  const pair=[ids[from],ids[to]];
  liveMoves.set(next,previous&&previous.every(id=>pair.includes(id))?moves.slice(0,-1):[...moves,pair]);
 }
 return next;
}
function undoLiveMove(side,index){
 const moves=liveMoves.get(draftXI)||[];
 const subs={};
 for(const [slot,id] of Object.entries(draftSubs))subs[side.xi.indexOf(draftXI[slot])]=id;
 let xi=null;
 for(const [i,[a,b]] of moves.entries()){
  if(i===index)continue;
  const ids=xi||side.xi;
  const next=stageLiveMove(side,xi,ids.indexOf(a),ids.indexOf(b),subs);
  if(next===xi)return false; // Removing this move would leave the goal vacant.
  xi=next;
 }
 draftXI=xi;draftSubs=subs;
 return true;
}
function liveDecisions(m,side){
 const items=[],players=new Map(side.players.map(p=>[p.id,p]));
 const name=id=>side.inactive.includes(id)?tr('Liber','Vacant'):shortPlayerName(players.get(id),side.players);
 const add=(kind,key,label)=>items.push({kind,key,label});
 for(const [i,[a,b]] of (liveMoves.get(draftXI)||[]).entries())add('move',i,name(a)+' ↔ '+name(b));
 for(const [i,id] of Object.entries(draftSubs))if(id)add('sub',i,name((draftXI||side.xi)[i])+' → '+name(id));
 if(draftPlan){
  if(M.shapeOf(draftPlan)!==M.shapeOf(side.plan))add('plan','formation',M.shapeOf(draftPlan));
  for(const key of Object.keys(M.activeOptions(side.plan)))if(draftPlan[key]!==side.plan[key])
   add('plan',key,planLabel(key)+' · '+optLabel(key,draftPlan[key]));
 }
 for(const [id,value] of Object.entries(liveDutyOrders(m,side)))add('duty',id,name(id)+' · '+dutyLabel(value));
 return items;
}
function undoLiveDecision(side,item){
 const {kind,key}=item;
 if(kind==='move')return undoLiveMove(side,key);
 if(kind==='sub'){
  delete draftDuties[draftSubs[key]];
  delete draftSubs[key];
 }else if(kind==='duty')delete draftDuties[key];
 else if(kind==='plan'){
  if(key==='formation'&&!side.plan.formation)delete draftPlan.formation;
  else draftPlan[key]=side.plan[key];
  if(M.shapeOf(draftPlan)===M.shapeOf(side.plan)&&Object.keys(M.activeOptions(side.plan)).every(k=>draftPlan[k]===side.plan[k]))draftPlan=null;
 }
 return true;
}
// FREE-03.2C3.7. Measure only the decision strip, never scroll the dialog.
function decisionStripSnapshot(summary){
 if(!summary)return null;
 const left=summary.getBoundingClientRect().left;
 const cards=[...summary.querySelectorAll('[data-lb-item]')].map(el=>{
  const box=el.getBoundingClientRect();
  return {key:el.dataset.lbItem,x:box.left-left,visible:box.right>left&&box.left<left+summary.clientWidth};
 });
 return {cards,scroll:summary.scrollLeft};
}
function decisionStripOffset(before,cards,width,max,undo){
 const clamp=x=>Math.min(max,Math.max(0,x));
 const previous=new Set(before.cards.map(c=>c.key));
 const added=!undo&&cards.find(c=>!previous.has(c.key));
 if(added){
  if(added.x+added.width>before.scroll+width)return clamp(added.x+added.width-width);
  if(added.x<before.scroll)return clamp(added.x);
 }
 for(const old of before.cards){
  if(!old.visible)continue;
  const kept=cards.find(c=>c.key===old.key);
  if(kept)return clamp(kept.x-old.x);
 }
 return clamp(before.scroll);
}
function renderLiveDecisions(m,side,summary,before,undo){
 if(!summary)return;
 const items=liveDecisions(m,side);
 if(!items.length)return;
 summary.innerHTML=items.map(({label,kind,key},i)=>{
  const id=JSON.stringify([kind,kind==='move'?liveMoves.get(draftXI)[key]:kind==='sub'?draftSubs[key]:key,label]);
  return `<span class="lb-item" title="${esc(label)}" data-lb-item="${esc(id)}"><span>${esc(label)}</span><button type="button" data-lb-cancel="${i}" aria-label="${esc(tr('Anulează','Undo')+' '+label)}">×</button></span>`;
 }).join('');
 const width=summary.clientWidth;
 if(!width)return;
 const origin=summary.getBoundingClientRect().left-summary.scrollLeft;
 const cards=[...summary.querySelectorAll('[data-lb-item]')].map(el=>{
  const box=el.getBoundingClientRect();
  return {key:el.dataset.lbItem,x:box.left-origin,width:box.width};
 });
 summary.scrollLeft=decisionStripOffset(before,cards,width,Math.max(0,summary.scrollWidth-width),undo);
}
function liveApplied(m,items){
 if(!items.length)return;
 panel.querySelector('.lb-applied')?.remove();
 const note=document.createElement('div');
 note.className='lb-applied';note.setAttribute('role','status');
 note.textContent=M.minute(m)+'′ ✓ '+tr('Decizii aplicate','Decisions applied')+' · '+items.length+' · '+items.slice(0,2).map(x=>x.label).join(' · ');
 panel.append(note);
 setTimeout(()=>note.remove(),4200);
}
function syncMatchDraft(undo=false){const status=panel.querySelector('[data-r24102-draft]');if(!status)return;const s=current?.state,m=cupActive(s)?.match||s.match,side=m[m.home.id===C.USER?'home':'away'],swap=(draftXI||side.xi).includes(draftSubs[0]),changes=Object.values(draftSubs).filter(id=>id&&!side.xi.includes(id)),edits=Number(!!draftXI)+Number(swap)+Object.keys(M.activeOptions(side.plan)).filter(k=>draftPlan&&draftPlan[k]!==side.plan[k]).length+(draftPlan&&M.shapeOf(draftPlan)!==M.shapeOf(side.plan)?1:0)+(m.spatialVersion===1?Object.keys(liveDutyOrders(m,side)).length:0);const invalid=swap&&!!draftSubs[(draftXI||side.xi).indexOf(draftSubs[0])]||changes.length+side.subs>5||new Set(changes).size!==changes.length;status.textContent=invalid?tr('Verifică schimbările: limită depășită sau rezervă aleasă de două ori.','Check substitutions: limit exceeded or duplicate substitute.'):changes.length||edits?tr(`Tactică: ${edits} · Schimbări: ${changes.length}. Se aplică la continuare.`,`Tactical edits: ${edits} · Substitutions: ${changes.length}. Applied on advance.`):tr('Nicio decizie în așteptare.','No pending decisions.');status.dataset.mfwCxPending=String(!!(invalid||changes.length||edits));status.classList.toggle('r24102-invalid',invalid);const strip=m.spatialVersion===1?panel.querySelector('.lb-actions [data-mfw-decision-summary]'):null;
 const before=decisionStripSnapshot(strip);
 refreshTacticPresentation(panel,draftPlan||side.plan,status);
 if(!invalid&&strip)renderLiveDecisions(m,side,strip,before,undo);
 for(const b of panel.querySelectorAll('[data-r23-act=advance],[data-r23-act=cup-advance],[data-r23-act=finish],[data-r23-act=coach-step]'))b.disabled=invalid;}
// R24.8.2: shared read-only dashboard and navigation; no new career commands or save fields.
const navIcons={stadium:'<ellipse cx="12" cy="12" rx="9" ry="5"/><path d="M3 12v4c0 3 4 5 9 5s9-2 9-5v-4M7 9V5m10 4V5M5 5h4m6 0h4"/><ellipse cx="12" cy="12" rx="4" ry="2"/>',academy:'<path d="M12 3 2 8l10 5 10-5-10-5ZM6 10v6c3 3 9 3 12 0v-6m4-2v7"/>',staff:'<rect x="5" y="5" width="14" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6m-6 4h6m-6 3h3"/>',home:'<path d="m3 10 9-7 9 7v10H3z"/><path d="M9 20v-7h6v7"/>',match:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16M3 8h4v8H3m18-8h-4v8h4"/><circle cx="12" cy="12" r="3"/>',squad:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 4a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>',market:'<path d="M3 8h17m-5-5 5 5-5 5M21 16H4m5-5-5 5 5 5"/>',finance:'<path d="M4 6h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm0 0 12-3v3m4 5h-5a2 2 0 0 0 0 4h5"/>',table:'<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3a5 5 0 0 0 5 5m9-8h4v3a5 5 0 0 1-5 5M12 15v5m-5 1h10"/>',club:'<path d="m12 3 8 3v6c0 5-5 8-8 9-3-1-8-4-8-9V6z"/>',messages:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',more:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
function navIcon(k){return `<svg class="r2482-icon" data-mfw-icon="${esc(k)}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navIcons[k]||''}</svg>`;}
function resumeTab(s){return s&&(['live','half','report'].includes(s.phase)||['live','report'].includes(cupActive(s)?.status))?'match':'home';}
function navigation(s){const unread=C.management(s)?.unread||0;const items=[['home',tr('Acasă','Home')],['match',tr('Meci','Match')],['squad',tr('Lot','Squad')],['market',tr('Transferuri','Transfers')],['finance',tr('Finanțe','Finances')],['table',tr('Competiții','Competitions')],['club',tr('Club','Club')],['messages',tr('Mesaje','Inbox')]];const item=([k,label])=>`<button type="button" class="r23-btn r2482-nav-item" data-r23-act="tab" data-r23-tab="${k}" aria-current="${tab===k?'page':'false'}" title="${esc(label)}" aria-label="${esc(label)}">${navIcon(k)}<span class="r24112-nav-label">${esc(k==='table'?tr('Competiții','Competitions'):k==='messages'?tr('Mesaje','Inbox'):label)}</span>${k==='messages'&&unread?`<span class="r2482-count">${unread}</span>`:''}</button>`;return `<nav class="r23-tabs r2482-nav" aria-label="${tr('Secțiunile carierei','Career sections')}"><div class="r2482-nav-primary">${items.slice(0,5).map(item).join('')}<button type="button" class="r23-btn r2482-nav-item r2482-more${items.slice(5).some(([k])=>k===tab)?' r24101-more-active':''}" data-r23-act="more" aria-label="${esc(tr('Mai multe','More')+(items.slice(5).some(([k])=>k===tab)?' · '+items.find(([k])=>k===tab)[1]:''))}" aria-controls="r2482-more-links" aria-expanded="false">${navIcon('more')}<span>${tr('Mai multe','More')}</span>${unread?'<span class="r2482-dot" aria-hidden="true"></span>':''}</button></div><div class="r2482-nav-secondary" id="r2482-more-links">${items.slice(5).map(item).join('')}</div></nav>`;}
function dashLink(k,label,anchor=''){return button('tab',label,false,`data-r23-tab="${k}"${anchor?` data-r24101-jump="${anchor}"`:''}`);}
function dashHead(icon,title,link){return `<div class="r2482-card-head"><h2>${navIcon(icon)}<span>${esc(title)}</span></h2>${link||''}</div>`;}
function crest(name,color,own=false,identity=null){if(own&&identity)return `<span class="r2482-crest r24101-crest r2482-crest-own" aria-hidden="true">${identitySVG(name,color,identity)}</span>`;const words=String(name??'').trim().match(/[\p{L}\p{N}]+/gu)||[],meaningful=words.filter(w=>!/^(FC|CF|SC|AC|AS|FK|SK|CS|AFC|IF|BK)$/i.test(w)),parts=meaningful.length?meaningful:words,initials=(parts.length===1?Array.from(parts[0]).slice(0,2).join(''):parts.slice(0,2).map(w=>Array.from(w)[0]).join('')).toUpperCase()||'MF',shade=own&&/^#[0-9a-f]{6}$/i.test(color)?color:'#50675d';return `<span class="r2482-crest r24101-crest${own?' r2482-crest-own':''}" aria-hidden="true"><svg viewBox="0 0 48 54" focusable="false"><path d="M3 4H45V27Q45 43 24 51Q3 43 3 27Z" fill="#17231e" stroke="#d5ded8" stroke-width="1.7"/><path d="M7 8H41V27Q41 40 24 46Q7 40 7 27Z" fill="${shade}"/><path d="M7 8H17V42L7 35Z" fill="#fff" opacity=".16"/><path d="M7 19H41V36H7Z" fill="#14201c" opacity=".86"/><text x="24" y="31" text-anchor="middle" fill="#fff" font-size="13" font-weight="800" font-family="system-ui,sans-serif">${esc(initials)}</text></svg></span>`;}
// FREE-03.2C6: the header remains visible when pitch focus hides the action rail.
function liveHeaderStep(s,page){
 if(page!=='match')return '';
 const cup=cupActive(s),match=cup?cup.match:s.match;
 if(match?.spatialVersion!==1||!['live','half'].includes(cup?cup.status:s.phase))return '';
 const minute=M.minute(match);
 if(!Number.isInteger(minute)||minute<0||minute>=90)return '';
 const target=Math.min(90,minute+5);
 const label=tr(`Continuă ${target}′`,`Continue ${target}′`);
 const action=cup?'cup-advance':'advance';
 return `<button type="button" class="r23-btn r23-primary r24120-continue" data-r23-act="${action}" data-r23-mode="live" data-mfw109-auto="current" data-mfw-progress="${action}" data-live-forward aria-label="${esc(label)}"><span class="r24120-continue-face"><b>${esc(label)} ›</b><small>${minute}′ → ${target}′</small></span></button>`;
}
function careerHeader(s){const u=C.user(s),clock=C.calendarClock(s),f=C.finance(s),unread=C.management(s)?.unread||0;const next=careerProgress(s),choice=flowChoiceAvailable(s),label=choice?flowStepLabel(s):next.short;const section={home:tr('Acasă','Home'),match:tr('Meci','Match'),squad:tr('Lot','Squad'),market:tr('Transferuri','Transfers'),finance:tr('Finanțe','Finances'),table:tr('Competiții','Competitions'),club:tr('Club','Club'),messages:tr('Mesaje','Inbox')}[tab]||'';return `<header class="r23-identity r24101-career-head r24120-header" data-mfw-game-identity="1"><button type="button" class="r23-btn r24120-menu-toggle" data-r24120-menu aria-label="${tr('Deschide navigarea','Open navigation')}" aria-expanded="false">${navIcon('more')}</button>${button('native-back','←',false,`data-r24120-home aria-label="${tr('Înapoi','Back')}" ${!nativeHistory.length&&tab==='home'?'disabled':''}`)}<div class="r24120-brand">${crest(u.name,s.color,true,s.identity)}<div><h1 title="${esc(u.name)}">${esc(u.name)}</h1><small class="r251042-career-subtitle" title="${esc(BRAND+' · '+section+' · D'+s.tier)}">${brandMark()}<span class="r251042-section-name">${esc(section)} · ${tr('D','D')}${s.tier}</span></small></div></div><div class="r24120-header-tools"><button type="button" class="r23-btn r24120-balance" data-r23-act="tab" data-r23-tab="finance" aria-label="${tr('Finanțele clubului','Club finances')}"><small>${tr('Sold','Balance')}</small><b>${euro(f?f.balance:C.market(s).budget)}</b></button><button type="button" class="r23-btn r24120-inbox" data-r23-act="tab" data-r23-tab="messages" aria-label="${tr('Mesaje','Inbox')} · ${unread}">${navIcon('messages')}${unread?`<span>${unread}</span>`:''}</button>${liveHeaderStep(s,tab)||`<button type="button" class="r23-btn r23-primary r24120-continue" data-r23-act="${choice?'career-flow':next.type==='tab'?'tab':'career-continue'}" ${choice?'aria-haspopup="dialog" data-mfw-flow-open':''} data-r23-tab="match" data-mfw-progress="${esc(next.type)}" aria-label="${esc(choice?label:next.label)}" title="${esc(choice?label:next.label)}"><span class="r24120-continue-face"><b>${esc(label)} ›</b><small>${esc('S'+C.seasonNumber(s)+' · '+tr('Ziua','Day')+' '+clock.seasonDay)}</small></span></button>`}</div></header>`;}

function jumpTo(id){if(id==='dev02-personal'){panel.querySelector('[data-r24112-key="club:r259:staff"]')?._mfwOpen?.();return;}if(tab==='table'&&competitionNavigateAnchor(current?.state,id))return;if(compactJump(id))return;const section=panel.querySelector('#'+id);if(!section)return;fr01RevealFocus(section);}
function fr01ContextDestination(kind){
 return ({player:'squad',squad:'squad','squad-role':'squad',contracts:'squad',loans:'squad',captain:'squad',finance:'finance',registration:'table',competition:'table','foreign-league':'table','international-cup':'table',sponsor:'club','staff-role':'club',campus:'club','club-story':'club','academy-player':'club',market:'market','market-history':'market','ai-deal':'market',offer:'market',deal:'market',cup:'table'})[kind]||null;
}
function fr01RevealFocus(el){
 if(!el)return false;
 const d=el.matches('.r24112-dialog')?el:el.closest('.r24112-dialog');
 if(d?._mfwOpen)d._mfwOpen();
 // Inline stubs retain the original launcher; actual content moved outside dialog.
 if(el===d&&d.classList.contains('r251041-inline-stub'))el=d.parentElement;
 root.MFWWorkspace?.reveal(el);
 const chain=[];for(let detail=el.closest('details');detail;detail=detail.parentElement?.closest('details'))chain.unshift(detail);
 for(const detail of chain)detail.open=true;
 let target=el.matches('button,select,input,summary')&&!el.disabled?el:el.querySelector('h2,h3,summary')||el;
 if(target.classList.contains('r251031-native-select'))target=target.nextElementSibling||target;
 root.MFWWorkspace?.reveal(target);
 const shortcut=target.closest('[data-mfw128-filter-source]')?.parentElement.querySelector('[data-mfw128-shortcut=filters]');
 if(shortcut?.getClientRects().length&&!target.getClientRects().length)target=shortcut;
 if(!target.getClientRects().length){
  if(el.getClientRects().length)target=el;
  else return false;
 }
 if(!target.matches('button,select,input,summary,a[href]'))target.tabIndex=-1;
 target.focus({preventScroll:true});
 // Historic exchange/deal cards belong to the Market body. The browser's
 // scrollIntoView also scrolls ancestor grids and can obscure career navigation.
 const historyOwner=target.closest('[data-mfw-ai-deal],[data-r24-deal],#r24121-market-history,[data-r247d2-ai-history]')?.closest('.r251032-market-body');
 if(historyOwner){
  const outer=historyOwner.getBoundingClientRect(),inner=target.getBoundingClientRect(),top=outer.top+historyOwner.clientTop,bottom=top+historyOwner.clientHeight;
  if(inner.top<top+4||inner.height>historyOwner.clientHeight-8)historyOwner.scrollTop+=inner.top-top-4;
  else if(inner.bottom>bottom-4)historyOwner.scrollTop+=inner.bottom-bottom+4;
  historyOwner.scrollLeft=0;
 }else cpxScrollWithinWorkspace(target);
 return true;
}
// CX-FLOW-02: ordinary Finance entry means cash overview, not the last
// ledger page or an automatically scrolled due-date detail. Explicit alerts
// still use the existing due-date context. Select only presentation state.
function financeOverview(focusDue=false){
 const screen=panel.querySelector('.r2482-screen[data-r2482-screen="finance"]');
 const summary=screen?.querySelector('.r24120-finance-summary');if(!summary)return false;
 const layout=screen.querySelector('[data-r251032-pages="finance:main"]');
 layout?._mfwSelectPage?.('0');
 root.MFWWorkspace?.reveal(summary);
 // Both panes are visible on desktop, so reveal() alone does not select
 // the overview when the ledger was last active. Select it above, then
 // preserve the explicit deadline focus instead of resetting to the heading.
 if(focusDue){const due=summary.querySelector('[data-r24121-due]');if(due){
   const calculation=due.querySelector?.('[data-due-calculation]');
   if(calculation)calculation.open=true;
   if(fr01RevealFocus(due))return true;
  }}
 const page=summary.closest('.r251032-page'),body=layout?.querySelector(':scope > .r251032-pages-body');
 for(const el of [body,page,summary,screen])if(el)el.scrollTop=0;
 const title=summary.querySelector('h2')||summary;title.tabIndex=-1;title.focus({preventScroll:true});
 return true;
}
// CPX-06: presentation-only back stack, preserving the caller's context.
function cpxNavPush(stack,frame){stack.push(frame);if(stack.length>24)stack.shift();}
function cpxNavSource(b){
 if(!b?.matches?.('button'))return null;
 const names=['data-r24121-context','data-r24121-id','data-r24121-competition','data-r24121-season','data-r24121-round','data-mfw-home-tile','data-r23-tab','data-r24101-jump'];
 const values=names.filter(k=>b.hasAttribute(k)).map(k=>[k,b.getAttribute(k)]);
 return values.length?values:null;
}
function cpxRememberOrigin(source){
 const screen=panel.querySelector('.r2482-screen'),pages=screen?[...screen.querySelectorAll('[data-r251032-pages]'),...(screen.hasAttribute('data-r251032-pages')?[screen]:[])]:[];
 const sections=pages.filter(h=>h.getClientRects().length&&!h.closest('dialog:not([open])')).flatMap(h=>{
  const selected=[...h.querySelectorAll('[data-r251032-page-button][aria-selected="true"]')].find(b=>b.closest('[data-r251032-pages]')===h);
  const body=h.querySelector(':scope > .r251032-pages-body');
  return selected?[{key:h.dataset.r251032Pages,page:selected.dataset.r251032PageButton,scroll:body?.scrollTop||0}]:[];
 });
 const modal=compactOpen,dialog=modal?[...screen?.querySelectorAll('dialog[open]')||[]].find(d=>d.dataset.r24112Key===modal):null;
 cpxNavPush(nativeHistory,{tab,modal,sections,source:cpxNavSource(source),modalScroll:dialog?.querySelector(':scope > .r24112-dialog-content')?.scrollTop||0,recruitmentOpen:!!dialog?.querySelector('[data-cpx-recruitment][open]'),compact:[...compactTabs].filter(([k])=>k.startsWith(tab+':')),squadFilter,squadSort,marketView,marketFilter,marketSort,ax05Goal,scoutClub,scoutRole,calendarAll,exploreCountry,exploreSeason,exploreTier,competition:{...competitionCenterState}});
}
// Only dialogs opened directly by a shortcut own its return frame.
// A dialog opened manually inside Campus keeps its normal parent.
function shortcutDialog(d){
 const frame=nativeHistory.at(-1);
 if(d?.open&&frame&&typeof frame==='object')frame.returnDialog=d.dataset.r24112Key;
}
function cpxReturnOrigin(){
 const previous=nativeHistory.pop();compactOpen=null;
 if(!previous||typeof previous==='string'){tab=previous||'home';render();panel.querySelector('.r2482-screen')?.focus({preventScroll:true});return;}
 tab=previous.tab;({squadFilter,squadSort,marketView,marketFilter,marketSort,ax05Goal,scoutClub,scoutRole,calendarAll,exploreCountry,exploreSeason,exploreTier}=previous);competitionCenterState={...previous.competition};
 for(const [k,v] of previous.compact)compactTabs.set(k,v);
 render();
 const screen=panel.querySelector('.r2482-screen');if(!screen)return;
 const hosts=[screen,...screen.querySelectorAll('[data-r251032-pages]')];
 for(const p of previous.sections){
  const host=hosts.find(h=>h.dataset.r251032Pages===p.key);host?._mfwSelectPage?.(p.page);const body=host?.querySelector(':scope > .r251032-pages-body');if(body)body.scrollTop=p.scroll;
 }
 if(previous.modal){
  const d=[...screen.querySelectorAll('.r24112-dialog')].find(x=>x.dataset.r24112Key===previous.modal);
  if(d){d._mfwOpen?.();const content=d.querySelector(':scope > .r24112-dialog-content');if(previous.recruitmentOpen){const detail=d.querySelector('[data-cpx-recruitment]');if(detail)detail.open=true;}if(content)content.scrollTop=previous.modalScroll;}
 }
 const activeModal=[...screen.querySelectorAll('dialog[open]')].find(d=>d.dataset.r24112Key===compactOpen);
 const scope=activeModal||screen;
 const source=previous.source&&[...scope.querySelectorAll('button')].find(b=>!b.disabled&&b.getClientRects().length&&!b.closest('dialog:not([open])')&&previous.source.every(([k,v])=>b.getAttribute(k)===v));
 if(source){source.focus({preventScroll:true});cpxScrollWithinWorkspace(source);}else if(!activeModal)screen.focus({preventScroll:true});
}
// Never scroll the document, outer navigation or underlying modal to reveal
// a contextual target. Only adjust real scroll owners inside its workspace.
function cpxScrollWithinWorkspace(target){
 const boundary=target.closest('dialog[open]')||target.closest('.r2482-screen');
 if(!boundary)return;
 for(let owner=target.parentElement;owner&&owner!==boundary;owner=owner.parentElement){
  const style=getComputedStyle(owner);
  if(!['auto','scroll'].includes(style.overflowY)||owner.scrollHeight<=owner.clientHeight+1)continue;
  const r=owner.getBoundingClientRect(),t=target.getBoundingClientRect(),top=r.top+owner.clientTop,bottom=top+owner.clientHeight;
  if(t.top<top+2||t.height>owner.clientHeight-4)owner.scrollTop+=t.top-top-2;
  else if(t.bottom>bottom-2)owner.scrollTop+=t.bottom-bottom+2;
 }
}
// CPX-06D: open the real Campus parent first. The same building control
// used by a player establishes the native origin and the exact child route.
// Never leave an invisible open child blocking its visible parent.
function cpxOpenCampusFacility(campus,facility,key){
 if(!campus||!facility)return false;
 campus._mfwOpen?.();
 if(!campus.open||!campus.getClientRects().length)return false;
 const marker=[...campus.querySelectorAll('[data-campus-launcher]')].find(b=>b.dataset.campusLauncher==='facility-'+key&&b.getClientRects().length&&!b.disabled);
 if(marker){marker.click();}else facility._mfwOpen?.();
 if(facility.open&&facility.getClientRects().length){if(key==='stadium')facility._mfwStadium?.('expand');return true;}
 if(facility.open)facility.close();
 return false;
}
function openContext(kind,options={}){
 const s=current?.state;if(!s)return;
 const destination=fr01ContextDestination(kind);if(!destination)return;
 cpxRememberOrigin(options.origin||document.activeElement);
 if(destination==='table')competitionContextRoute(s,kind,options);

 // Only presentation state changes here: existing commands remain attached to their own controls.
 if(destination==='squad'){
  if(typeof setSquadContext==='function')setSquadContext(['contracts','loans','squad-role'].includes(kind)?kind:'player',options);
  else{squadFilter='all';if(['contracts','loans'].includes(kind))squadSort='contract';}
  if(kind==='squad'&&options.id==='unavailable')squadFilter='unavailable';
 }
 if(kind==='market'){marketView=options.origin?.dataset.mfwHomeTile==='market'&&s.marketBasic?.watch?.length?'watch':s.basicEdition===1?'all':'club';marketFilter='all';ax05Goal='all';}
 if(['market-history','deal','ai-deal'].includes(kind))marketView='history';
 if(kind==='offer'){const offer=C.market(s).offers.find(o=>o.player.id===options.id);marketView=offer?.clubId?'club':'free';marketFilter='all';ax05Goal='all';}
 if(kind==='player')compactTabs.set('squad:player:'+options.id,0);
 if(kind==='offer')compactTabs.set('market:'+marketView+':offer:player:'+options.id,0);
 compactOpen=null;tab=destination;render();
 const dialog=key=>[...panel.querySelectorAll('.r24112-dialog')].find(d=>d.dataset.r24112Key===key);
 const focus=el=>{
  const shown=fr01RevealFocus(el);
  if(shown&&options.origin?.closest('[data-ax12-priority]'))shortcutDialog(el.closest('dialog'));
  return shown;
 };
 if(kind==='player'&&focus(dialog('squad:player:'+options.id)))return;
 if(kind==='offer'&&focus(dialog('market:'+marketView+':offer:player:'+options.id)))return;
 if(kind==='captain'&&focus(panel.querySelector('[data-r247d-captain]')||panel.querySelector('#r24101-tools')))return;
 if(kind==='finance'&&financeOverview(options.id!=='summary'))return;
 if(kind==='finance'&&focus(panel.querySelector('[data-r24121-due]')||panel.querySelector('[data-r24-finance] > h2')||panel.querySelector('[data-r24-finance]')))return;
 if(kind==='sponsor'&&focus(panel.querySelector('[data-r246-sponsor] > .r24112-dialog')||panel.querySelector('[data-r246-sponsor]')))return;
 if(kind==='academy-player'){const row=[...panel.querySelectorAll('[data-r252-player]')].find(el=>el.dataset.r252Player===options.id);if(focus(row?.querySelector('summary')||row||panel.querySelector('#r252-academy')))return;}
 if(kind==='staff-role'){
  const row=[...panel.querySelectorAll('[data-r24121-facility]')].find(el=>el.dataset.r24121Facility===options.id);
  if(row&&focus(row)){
   shortcutDialog(row.closest('dialog'));
   return;
  }
  if(focus(dialog('club:r259:staff')||panel.querySelector('[data-r246-club]')))return;
 }
 if(kind==='campus'){
  // CPX-06: use the existing exact facility or project destination, then
  // retain native modal Back and the normal Campus overview as fallback.
  const id=String(options.id||'');
  const campus=panel.querySelector('[data-r246-club] > .r24112-dialog');
  if(id.startsWith('facility:')){
   const key=id.slice(9),facility=dialog('club:facility:'+key);
   if(cpxOpenCampusFacility(campus,facility,key))return;
  }
  if(id.startsWith('project:')){
   const project=[...panel.querySelectorAll('[data-r259-project]')].find(el=>el.dataset.r259Project===id.slice(8));
   if(project&&focus(project)){
    if(options.origin?.hasAttribute('data-staff-position'))shortcutDialog(project.closest('dialog'));
    return;
   }
  }
  if(focus(panel.querySelector('[data-r246-club] > .r24112-dialog')||panel.querySelector('[data-r246-club]')))return;
 }
 if(kind==='registration'){
  const competition=['league','national','international'].includes(options.competition)?options.competition:C.calendarClock(s).competition;
  const list=[...panel.querySelectorAll('[data-r247d4-list]')].find(el=>el.dataset.r247d4List===competition);
  if(list){list.open=true;const player=[...list.querySelectorAll('[data-r247d4-player]')].find(el=>el.dataset.r247d4Player===options.id);if(focus(player?.closest('label')||list.querySelector('summary')))return;}
  if(focus(panel.querySelector('#r24101-registration > .r24112-dialog')||panel.querySelector('#r24101-registration')))return;
 }
 if(kind==='competition'&&options.id==='position'&&focus(dialog('table:position')))return;
 if(kind==='competition'&&options.id==='history'){
  const season=[...panel.querySelectorAll('[data-r24106-season]')].find(el=>Number(el.dataset.r24106Season)===options.season);
  if(focus(season||panel.querySelector('#r24106-history > .r24112-dialog')||panel.querySelector('#r24106-history')))return;
 }
 if(kind==='club-story'&&focus(dialog('club:story')||panel.querySelector('[data-ax13-legacy]')))return;
 if(kind==='foreign-league'&&focus(panel.querySelector('[data-mfw129-content]')))return;
 if(kind==='international-cup'){const record=panel.querySelector('[data-mfw129-source="globalArchive"], [data-mfw129-source="continentalArchive"]')||panel.querySelector('[data-mfw129-content]');if(focus(record))return;}
 if(kind==='cup'){const record=panel.querySelector('[data-mfw129-source="careerCurrent"], [data-mfw129-source="careerArchive"]')||panel.querySelector('[data-mfw129-content]');if(focus(record))return;}
 if(kind==='deal'){const deal=[...panel.querySelectorAll('[data-r24-deal]')].find(el=>el.dataset.r24Deal===options.id);if(focus(deal))return;}
 if(kind==='ai-deal'){const article=[...panel.querySelectorAll('[data-mfw-ai-deal]')].find(el=>el.dataset.mfwAiDeal===options.id);if(focus(article||panel.querySelector('[data-r247d2-ai-history]')))return;}
 if(kind==='market-history'&&focus(panel.querySelector('#r24121-market-history > .r24112-dialog')||panel.querySelector('[data-r24-deal]')||panel.querySelector('#r24121-market-history')))return;
 if(['contracts','loans','squad','squad-role'].includes(kind)&&focus(panel.querySelector('[data-r24104-squad-filter]')||panel.querySelector('#r24101-players')))return;
 focus(panel.querySelector('.r2482-screen'));
}
function sectionLinks(items){return `<nav class="r24101-section-links" aria-label="${tr('Acces rapid în secțiune','Quick section navigation')}">${items.map(([id,label])=>button('jump',label,false,`data-r24101-jump="${id}"`)).join('')}</nav>`;}

function dashForm(s){return C.form(s).map(v=>`<span class="r23-form r23-${v}" aria-label="${v==='W'?tr('Victorie','Win'):v==='D'?tr('Egal','Draw'):tr('Înfrângere','Loss')}">${lang()==='en'?v:{W:'V',D:'E',L:'Î'}[v]}</span>`).join('')||'—';}
// Presentation uses the played match in report phase; fixture() already points to the next round.
function homeMatchContext(s){
 const cup=cupActive(s),phase=cup?cup.status:s.phase,match=cup?cup.match:s.match;
 const live=['live','half'].includes(phase),played=phase==='report'&&!!match;
 const fixture=phase==='ready'?(cup?C.cupFixture(s):C.fixture(s)):null;
 const ownSide=(live||played)&&match?(match.home.id===C.USER?'home':'away'):fixture?(fixture.home===C.USER?'home':'away'):null;
 const opponent=(live||played)&&match?match[ownSide==='home'?'away':'home']:fixture?(cup?cup.teams:s.teams).find(t=>t.id===(ownSide==='home'?fixture.away:fixture.home)):null;
 const score=(live||played)&&match?M.score(match):null;
 const duel=fixture&&opponent?C.directRecord(s,C.USER,opponent.id):null;
 return {cup,phase,match,fixture,ownSide,opponent,score,live,
  title:duel&&(duel.local||duel.rivalry)?rivalryLabel(duel):live?tr('Meci în desfășurare','Match in progress'):played?tr('Ultimul meci','Last match'):phase==='complete'?tr('Bilanț','Review'):opponent?tr('Următorul meci','Next match'):tr('Etapă de repaus','Rest round'),
  action:live?tr('Reia meciul','Resume match'):phase==='report'?tr('Vezi rezultatul','View result'):phase==='complete'?careerProgress(s).label:opponent?tr('Pregătește meciul','Prepare match'):tr('Vezi etapa','View round')};
}
function cx2HomeRow(tab,label,value,detail,anchor='',attrs=''){
 return `<button type="button" class="r23-btn mfw-cx2-home-row" ${tab==='finance'?'data-r24121-context="finance"':`data-r23-act="tab" data-r23-tab="${tab}"`}${anchor?` data-r24101-jump="${esc(anchor)}"`:''} ${attrs}><span>${navIcon(tab)}<b>${esc(label)}</b></span><span class="mfw-cx2-row-fact"><b>${esc(value)}</b>${detail?`<small>${esc(detail)}</small>`:''}</span><i aria-hidden="true">›</i></button>`;
}

 // AX12: presentation groups only; never consume or mark briefing events as read.
function availabilityPriority(s,messages){
 const missing=messages.filter(m=>m.registered===false),first=messages[0];
 const squad=contextLink('squad',tr('Lot','Squad'),{id:'unavailable'});
 if(missing.length){
  const comp=C.calendarClock(s).competition,r=C.registration(s),timing=windowTiming(s);
  const label=registrationLabels()[comp]+' · '+r.lists[comp].length+'/'+r.limits[comp];
  const count=missing.length===1?tr('1 neînscris','1 unregistered'):missing.length+tr(' neînscriși',' unregistered');
  const detail=count+' · '+(r.canEdit?tr('până la ','through ')+timing.end:tr('editare ','edit ')+timing.start);
  const link=briefingLink(s,missing[0],r.canEdit?tr('Editează','Edit'):tr('Lista','List'));
  return {label,detail,link:link+(messages.length>missing.length?squad:'')};
 }
 const injured=messages.filter(m=>m.injuryDays>0),suspended=messages.some(m=>m.suspended);
 const returnDay=injured.length?Math.min(...injured.map(m=>m.recoveryDay)):null;
 const label=messages.length>1?messages.length+tr(' indisponibili',' unavailable'):C.playerDisplayName(first.name);
 const detail=[returnDay?(injured.length>1?tr('Prima refacere ','First recovery '):tr('Refacere ','Recovery '))+sportingDate(returnDay):'',suspended?tr('Suspendare la următorul meci','Suspension next match'):''].filter(Boolean).join(' · ');
 return {label,detail,link:messages.length>1?squad:briefingLink(s,first,tr('Fișă','Player'))};
}
function ax12PriorityGroups(messages,training){
 const by=new Map(),order=['finance','contracts','availability','sponsor','training','market','cup-result'];
 for(const [i,m] of messages.entries()){
  const kind=['wage-arrears','next-due'].includes(m.kind)?'finance':m.kind;
  if(!by.has(kind))by.set(kind,{kind,index:i,messages:[]});
  by.get(kind).messages.push(m);
 }
 if(training)by.set('training',{kind:'training',index:-1,messages:[]});
 const rank=k=>order.includes(k)?order.indexOf(k):order.length;
 return [...by.values()].sort((a,b)=>rank(a.kind)-rank(b.kind)||a.index-b.index);
}
function ax12DelegationMode(q,contracts=false){
 if(!q)return null;
 const count=Number(!!q.tacticalControl&&q.tacticalDuty?.mode==='auto')+Number(!!q.autoLineup)+Number(!!q.autoTraining)+Number(contracts&&q.contractMode==='auto')+Number(!!q.transferControl&&!!q.autoTransfers)+(q.investmentControl?Number(!!q.autoCampus)+Number(!!q.autoStaff):0);
 const total=Number(!!q.tacticalControl)+(contracts?3:2)+Number(!!q.transferControl)+(q.investmentControl?2:0);
 return {count,total,mode:count===total?'auto':count?'mixed':'manual'};
}
function ax12InboxFilter(read,key){
 return key==='unread'?!read:key==='read'?read:true;
}
function ax12DelegationLabel(mode){
 return ({manual:tr('Manual','Manual'),mixed:tr('Mixt','Mixed'),auto:tr('Automat','Automatic')})[mode]||'—';
}

// UAT13: only actionable topics compete for the three dashboard slots. Other updates stay in the Inbox.
function uat13PriorityActions(groups,autoTraining,closing){
 const order=closing?['finance','contracts','availability','training','sponsor']:['finance','availability','contracts','training','sponsor'];
 const actions=groups.filter(g=>order.includes(g.kind)&&!(g.kind==='training'&&autoTraining)).slice().sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.index-b.index);
 return {actions,visible:actions.slice(0,3),other:groups.length-actions.length};
}
function uat13CashAfterDue(f){
 if(!f)return null;
 const net=f.balance+f.periodIncome-f.reserve;
 return {cash:Math.max(0,net),shortfall:Math.max(0,-net)};
}
// CX-IMMERSION-01: read-only projection of recorded football events, never an RNG or a new save field.
function immersionNews(s,growth=C.clubJourney(s)){
 const season=C.seasonNumber(s),items=[],teams=new Map([...s.teams,...(s.journey?.inactive||[])].map(t=>[t.id,t.name]));
 const scored=f=>Number.isSafeInteger(f?.h)&&f.h>=0&&Number.isSafeInteger(f?.a)&&f.a>=0;
 const interesting=fs=>fs.filter(scored).slice().sort((a,b)=>Math.abs(b.h-b.a)-Math.abs(a.h-a.a)||(b.h+b.a)-(a.h+a.a)||String(a.home+'|'+a.away).localeCompare(String(b.home+'|'+b.away)))[0];
 const addResult=(kind,f,names,round,year,competition,label,link)=>{
  if(!f||!names.get(f.home)||!names.get(f.away))return;
  const headline=names.get(f.home)+' '+f.h+'–'+f.a+' '+names.get(f.away);
  const detail=label+' · S'+year+' · '+tr('Runda','Round')+' '+round+(Number.isInteger(f.pen?.h)&&Number.isInteger(f.pen?.a)?' · '+tr('Penalty-uri','Penalties')+' '+f.pen.h+'–'+f.pen.a:'');
  items.push({kind,group:'sport',title:kind==='league'?tr('Rezultat din campionat','League result'):tr('Rezultat din cupă','Cup result'),headline,detail,source:f.home+'|'+f.away,attrs:`data-news-round="${round}" data-news-season="${year}" data-news-score="${f.h}-${f.a}" data-news-competition="${esc(competition)}"`,link});
 };
 for(let i=s.results.length-1;i>=0;i--){const f=interesting(s.results[i].filter(r=>r.home!==C.USER&&r.away!==C.USER&&teams.has(r.home)&&teams.has(r.away)));if(f){addResult('league',f,teams,i+1,season,'league',tr('Campionat','League'),contextLink('competition',tr('Vezi campionatul','View league'),{season}));break;}}
 const cups=[...(s.world?.history||[]),...(s.world?.current?[s.world.current]:[])].reverse();
 let cupFound=false;
 for(const c of cups){
  const names=new Map((c.teams||c.entrants||[]).map(t=>[t.id,t.name])),kind=c.kind||'world';
  for(let i=(c.rounds||[]).length-1;i>=0;i--){const f=interesting(c.rounds[i].filter(r=>names.has(r.home)&&names.has(r.away)));if(!f)continue;addResult('cup',f,names,i+1,c.season,kind,cupName(kind,C.worldNavigation(s).region)||tr('Cupă','Cup'),contextLink('cup',tr('Vezi competiția','View competition'),{competition:kind,season:c.season,round:i+1}));cupFound=true;break;}
  if(cupFound)break;
 }
 // CX-NEWS-02: archived international finals, including tournaments played
 // entirely by AI. Choose one by recorded season, then world-final priority;
 // no generated dates, simulated fixtures, or claims of chronological order within a season.
 const globalKinds=['intercontinental','club-world'];
 const finals=[...(s.world?.globalRecords||[]).map(c=>({c,source:'globalArchive',region:C.competitionRegion(s.country)})),...(s.world?.continentalRecords||[]).map(c=>({c,source:'continentalArchive',region:c.region}))].filter(({c,region})=>Number.isSafeInteger(c.season)&&c.season<=season&&competitionRegions.includes(region)&&c.entrants?.some(t=>t.id===c.winner)&&scored(c.rounds?.at(-1)?.[0])&&c.rounds.at(-1).length===1&&c.rounds.at(-1)[0].winner===c.winner).sort((a,b)=>b.c.season-a.c.season||Number(globalKinds.includes(b.c.kind))-Number(globalKinds.includes(a.c.kind))||Number(b.c.kind==='club-world')-Number(a.c.kind==='club-world')||String(a.c.kind+'|'+a.region).localeCompare(String(b.c.kind+'|'+b.region)));
 const international=finals[0];
 if(international){const {c,source,region}=international,f=c.rounds.at(-1)[0],names=new Map(c.entrants.map(t=>[t.id,t.name])),winner=names.get(c.winner),label=cupName(c.kind,region);
  if(label&&winner&&names.get(f.home)&&names.get(f.away)){
   const score=names.get(f.home)+' '+f.h+'–'+f.a+' '+names.get(f.away),pen=Number.isInteger(f.pen?.h)&&Number.isInteger(f.pen?.a)?' · '+tr('Penalty-uri','Penalties')+' '+f.pen.h+'–'+f.pen.a:'';
   items.push({kind:'international',group:'sport',title:tr('Finală internațională arhivată','Archived international final'),headline:winner+' · '+tr('Câștigător','Winner'),detail:label+' · S'+c.season+' · '+score+pen,source:f.home+'|'+f.away,attrs:`data-news-round="${c.rounds.length}" data-news-season="${c.season}" data-news-score="${f.h}-${f.a}" data-news-competition="${esc(c.kind)}" data-news-region="${esc(region)}" data-news-winner="${esc(c.winner)}" data-news-origin="${source}"`,link:contextLink('international-cup',tr('Vezi finala','View final'),{id:region,competition:c.kind,season:c.season,round:c.rounds.length})});
  }
 }
 // One foreign league champion from the latest completed archive. Rotate
 // the association by season; this is a spotlight, not a global ranking.
 const archive=s.competitionBasic?.seasons?.at(-1);
 if(archive&&archive.season<season){
  const codes=Object.keys(archive.foreign||{}).filter(code=>code!==s.country&&cat.countries.some(c=>c.code===code)).sort();
  const offset=codes.length?(archive.season-1)%codes.length:0;
  for(const code of [...codes.slice(offset),...codes.slice(0,offset)]){
   const v=C.leagueView(s,code,archive.season,1),champ=v?.rows?.[0],country=cat.countries.find(c=>c.code===code);
   if(v?.source!=='foreignArchive'||!champ?.name||!Number.isSafeInteger(champ.p)||champ.p<=0||!Number.isSafeInteger(champ.pts))continue;
   items.push({kind:'foreign-champion',group:'sport',title:tr('Campion din altă țară','Foreign league champion'),headline:champ.name,detail:countryLabel(country)+' · D1 · S'+archive.season+' · '+champ.pts+' '+tr('pct','pts')+' / '+champ.p+' '+tr('meciuri','matches'),source:champ.id,attrs:`data-news-season="${archive.season}" data-news-country="${esc(code)}" data-news-points="${champ.pts}" data-news-played="${champ.p}" data-news-origin="foreignArchive"`,link:contextLink('foreign-league',tr('Vezi clasamentul','View standings'),{id:code,season:archive.season})});
   break;
  }
 }
 const active=C.user(s).players.filter(p=>Number.isFinite(p.minutes)&&p.minutes>0&&Number.isFinite(p.goals)).sort((a,b)=>b.goals-a.goals||b.minutes-a.minutes||a.id.localeCompare(b.id))[0];
 if(active){const title=active.goals>0?tr('Golgheterul lotului actual','Current squad top scorer'):tr('Cele mai multe minute în lot','Most minutes in current squad');items.push({kind:'player',group:'player',title,headline:active.name,detail:tr('Campionat','League')+' · '+active.goals+' '+tr('goluri','goals')+' · '+active.minutes+' min · '+role(active.role),source:active.id,attrs:`data-news-goals="${active.goals}" data-news-minutes="${active.minutes}"`,link:contextLink('player',tr('Profil jucător','Player profile'),{id:active.id})});}
 const deal=(s.rosterBasic?.aiDeals||[]).slice(-12).findLast(d=>teams.get(d.buyer)&&teams.get(d.seller)&&d.in?.name&&d.out?.name&&Number.isFinite(d.amount));
 if(deal)items.push({kind:'transfer',group:'club',title:tr('Schimb confirmat între cluburi','Confirmed club exchange'),headline:teams.get(deal.buyer)+' ↔ '+teams.get(deal.seller),detail:C.playerDisplayName(deal.in.name)+' ↔ '+C.playerDisplayName(deal.out.name)+' · '+tr('Plătit de primul club','Paid by first club')+': '+euro(deal.amount)+' · '+sportingDate(deal.day),source:deal.id,attrs:`data-news-amount="${deal.amount}"`,link:contextLink('ai-deal',tr('Vezi schimbul','View exchange'),{id:deal.id})});
 if(growth.milestone){
  const m=growth.milestone,history=s.journey?.history||[],completed=history.filter(r=>Number.isSafeInteger(r.played)&&r.played>0&&Number.isSafeInteger(r.points)),best=completed.reduce((a,b)=>!a||b.points/b.played>a.points/a.played?b:a,null);
  const record=best?' · '+tr('Record sezoane încheiate','Completed-season best')+': '+(best.points/best.played).toFixed(2)+' '+tr('pct/meci','pts/match')+' (S'+best.season+')':'';
  items.push({kind:'milestone',group:'club',title:tr('Reperele clubului','Club milestones'),headline:growthMilestoneLabel(s,m),detail:tr('Promovări','Promotions')+' '+growth.promotions+' · '+tr('Titluri','Titles')+' '+growth.titles+' · '+tr('Cupe','Cups')+' '+growth.cups+record,source:m.kind,attrs:`data-news-season="${m.season}"`+(best?` data-news-best-season="${best.season}" data-news-best-points="${best.points}" data-news-best-played="${best.played}"`:''),link:contextLink('club-story',tr('Palmares','Honours'))});
 }
 if(s.dynasty){
  const r=dynastyReports(C.dynastyView(s))[0];
  if(r)items.push({kind:'dynasty',group:'club',title:tr('Presa locală','Local press')+' · S'+r.season,
   headline:r.headline,detail:r.detail,source:'dynasty',attrs:'data-news-season="'+r.season+'"',
   link:button('dynasty-open',tr('Memoria clubului','Club memory'),false,'data-section="memory"')});
 }
 return items;
}
function immersionNewsPanel(s){
 const news=immersionNews(s);if(!news.length)return '';
 const groups=[['sport',tr('Rezultate','Results'),'table'],['player',tr('Jucătorul momentului','Player spotlight'),'squad'],['club',tr('Viața cluburilor','Club life'),'club']];
 return `<section id="mfw-immersion-news" class="r23-card"><h2>${tr('Știri din fotbal','Football news')}</h2><div class="mfw-news-list" data-mfw-news-list>${groups.map(([group,label,glyph])=>{const rows=news.filter(n=>n.group===group);return rows.length?`<section class="mfw-news-group" aria-label="${esc(label)}"><div class="mfw-news-group-label">${navIcon(glyph)}<b>${esc(label)}</b></div>${rows.map(n=>`<article class="mfw-news-item" data-mfw-news-item="${n.kind}" data-news-source="${esc(n.source)}" ${n.attrs}><div class="mfw-news-copy"><small>${esc(n.title)}</small><b>${esc(n.headline)}</b><span>${esc(n.detail)}</span></div>${n.link}</article>`).join('')}</section>`:'';}).join('')}</div></section>`;
}
// CPX-02: current selected XI, real eligibility and the match engine's
// positional OVR. This is a read-only diagnostic, not a transfer prescription.
function cpxSquadAnalysis(s,players,availability){
 if(!s?.basicEdition||s.phase!=='ready'||s.world?.current||!Array.isArray(s.lineup)||s.lineup.length!==11)return null;
 const plan=s.tactics,shape=M.shapeOf(plan),slots=M.shapeRoles(shape),roles=['GK','DEF','MID','FWD'];
 const byId=new Map(players.map(p=>[p.id,p])),selected=new Set(s.lineup);
 const eligible=p=>!!p&&availability(p.id)?.eligible===true;
 const lines=roles.map(role=>{
  const starters=slots.flatMap((r,i)=>{
   if(r!==role)return [];
   const p=byId.get(s.lineup[i]),valid=eligible(p)&&M.canPlay(p,role,plan);
   return [{id:p?.id??null,name:C.playerDisplayName(p?.name)??'',natural:p?.role===role,eligible:valid,ovr:valid?M.positionQuality(p,role):null}];
  });
  const reserves=players.filter(p=>!selected.has(p.id)&&eligible(p)&&M.canPlay(p,role,plan)).map(p=>({id:p.id,name:C.playerDisplayName(p.name),natural:p.role===role,ovr:M.positionQuality(p,role)})).sort((a,b)=>b.ovr-a.ovr||Number(b.natural)-Number(a.natural)||a.id.localeCompare(b.id));
  const usable=starters.filter(p=>p.eligible).sort((a,b)=>a.ovr-b.ovr||a.id.localeCompare(b.id)),weak=usable[0]??null,best=reserves[0]??null;
  const missing=starters.length-usable.length,naturalReserves=reserves.filter(p=>p.natural).length;
  return {role,required:starters.length,eligible:usable.length,missing,naturalReserves,adaptableReserves:reserves.length-naturalReserves,weak,best,gain:weak&&best?best.ovr-weak.ovr:null,average:usable.length?Math.round(usable.reduce((n,p)=>n+p.ovr,0)/usable.length):null,starters};
 });
 // Coverage before relative quality; an available stronger reserve before recruitment.
 const priority=x=>x.missing?'coverage':x.gain>=3?'selection':!x.naturalReserves?'depth':'quality';
 const rank={coverage:0,selection:1,depth:2,quality:3};
 const sorted=lines.slice().sort((a,b)=>rank[priority(a)]-rank[priority(b)]||(priority(a)==='coverage'?b.missing-a.missing:priority(a)==='selection'?b.gain-a.gain:0)||(a.weak?.ovr??-1)-(b.weak?.ovr??-1)||roles.indexOf(a.role)-roles.indexOf(b.role));
 const x=sorted[0];
 return {formation:shape,lines,focus:{...x,kind:priority(x)}};
}
function cpxSquadCopy(x){
 const r=role(x.role);
 const label=x.kind==='coverage'?r+' · '+x.missing+' '+tr('locuri neacoperite','uncovered slots'):x.kind==='selection'?r+' · +'+x.gain+' OVR '+tr('din lot','in squad'):x.kind==='depth'?r+' · '+tr('fără rezervă naturală','no natural reserve'):r+' · '+(x.weak?.ovr??'—')+' OVR';
 const detail=tr('Formație: ','Formation: ')+x.formation+' · '+x.eligible+'/'+x.required+' '+tr('titulari eligibili','eligible starters')+' · '+x.naturalReserves+' '+tr('rezerve naturale','natural reserves')+' · '+x.adaptableReserves+' '+tr('rezerve adaptabile','adaptable reserves')+(x.weak?' · '+tr('Titular de evaluat: ','Starter to review: ')+x.weak.name+' ('+x.weak.ovr+' OVR)':'')+(x.best?' · '+tr('Alternativă: ','Alternative: ')+x.best.name+' ('+x.best.ovr+' OVR)':'')+' · '+tr('OVR pe postul ocupat, nu prognoză de rezultate.','OVR in assigned position, not a result forecast.');
 return {label,detail};
}
function cpxSquadNote(analysis){
 if(!analysis)return '';
 const x=analysis.focus,c=cpxSquadCopy({...x,formation:analysis.formation});
 return '<small class="mfw-home-note" data-cpx-squad-insight="'+esc(x.kind)+'" title="'+esc(c.detail)+'"><b>'+tr('Analiză: ','Review: ')+'</b>'+esc(c.label)+'</small>';
}

// CPX-03: compare actual eligible candidates without making transactions.
function cpxRecruitmentChoices(analysis,academy,market,f,out,quality){
 if(!analysis||analysis.focus.kind==='selection'||!f||!out)return [];
 const x=analysis.focus,ref=x.weak?.ovr??null;
 if(![f.balance,f.reserve,out.low,out.dues,out.shortfall].every(Number.isFinite)||out.dues<0||out.shortfall>0||(f.operationsArrears||0)>0||(f.wageArrears||0)>0)return [];
 const candidates=[];
 const add=(source,p,fee,wage,mode)=>{
  if(!p||p.role!==x.role||!Number.isFinite(fee)||fee<0||!Number.isFinite(wage)||wage<0)return;
  const ovr=quality(p),gain=ref===null?null:ovr-ref,projectedCost=fee+Math.max(1,out.dues)*wage;
  if(!Number.isFinite(ovr)||(x.kind==='quality'&&(gain===null||gain<=0))||fee>f.balance||out.low-projectedCost<f.reserve)return;
  candidates.push({source,id:p.id,name:C.playerDisplayName(p.name),role:p.role,ovr,gain,fee,wage,mode,projectedCost});
 };
 for(const v of academy?.active&&!academy.blocked?academy.players||[]:[])if(v.canPromote===true)add('academy',v.player,0,v.wage,'expand');
 if(market?.basicMarket&&market.open&&Number.isFinite(market.budget))for(const o of market.offers||[]){
  if(!o.canBuy||!Number.isFinite(o.cost)||o.cost>market.budget)continue;
  const mode=market.canExpand===true?'expand':x.kind==='quality'&&x.weak&&o.releases?.some(r=>r.id===x.weak.id)?'replace':null;
  if(mode)add(o.clubId?'paid':'free',o.player,o.cost,o.wage,mode);
 }
 return ['academy','free','paid'].flatMap(source=>candidates.filter(c=>c.source===source).sort((a,b)=>b.ovr-a.ovr||a.projectedCost-b.projectedCost||String(a.id).localeCompare(String(b.id))).slice(0,1));
}
function cpxRecruitmentPanel(s,analysis){
 if(!analysis||s.phase!=='ready'||s.world?.current)return '';
 const x=analysis.focus,position=role(x.role);
 if(x.kind==='selection'&&x.best)return '<details class="r24101-info" data-cpx-recruitment="internal"><summary>'+esc(tr('Alternativă din lot','In-squad alternative')+' · '+position)+'</summary>'+contextLink('player',x.best.name+' · +'+x.gain+' OVR',{id:x.best.id})+'<p class="r23-note">'+tr('Evaluează întâi jucătorul disponibil, fără transfer.','Review the available player before recruiting.')+'</p></details>';
 if(!s.finance)return '';
 const a=readView(s,'academy'),v=readView(s,'market'),f=C.finance(s),out=C.financeOutlook(s,true);
 const picks=cpxRecruitmentChoices(analysis,a,v,f,out,p=>M.positionQuality(p,x.role));
 const label={academy:tr('Academie','Academy'),free:tr('Liber de contract','Free agent'),paid:tr('Transfer','Transfer')};
 const rows=picks.map(c=>'<div class="r23-event" data-cpx-candidate="'+esc(c.source)+'" data-cpx-id="'+esc(c.id)+'"><b>'+esc(label[c.source]+' · '+c.name+' · '+c.ovr+' OVR'+(c.gain===null?'':' ('+signed(c.gain)+')'))+'</b><small>'+esc(tr('Taxă','Fee')+': '+euro(c.fee)+' · '+tr('Salariu / 30 zile','Wage / 30 days')+': '+euro(c.wage)+(c.mode==='replace'?' · '+tr('Înlocuiește titularul evaluat','Replace reviewed starter'):''))+'</small>'+contextLink(c.source==='academy'?'academy-player':'offer',tr('Vezi jucătorul','Review player'),{id:c.id})+'</div>').join('');
 return '<details class="r24101-info" data-cpx-recruitment="'+esc(x.role)+'"><summary>'+esc(tr('Alternative','Alternatives')+' · '+position+' · '+picks.length+'/3')+'</summary><p class="r23-note">'+tr('Un candidat pe sursă, din ofertele actuale; taxă și salariu în prognoza prudentă. Nu este o garanție și nu limitează transferurile.','One candidate per source, from current offers; fee and wage checked against the conservative forecast. Not a guarantee or a transfer restriction.')+'</p>'+(rows||notice(tr('Nicio alternativă eligibilă în bugetul prudent acum.','No eligible option within the conservative budget now.')))+'</details>';
}
// CPX-01: one read-only next step, using existing quotes and conservative cash outlook.
// No new budget, save field, command, menu or automatic purchase.
function cpxProgressAdvice(s,dev,f,out){
 if(s?.basicEdition!==1||s.phase!=='ready'||s.world?.current||!dev?.advanced?.active||!dev.canManage||!f||!out)return null;
 if(![f.balance,f.reserve,f.periodIncome,out.low,out.shortfall,out.dues].every(Number.isFinite))return null;
 const arrears=(f.operationsArrears||0)+(f.wageArrears||0),dueGap=Math.max(0,f.reserve-f.balance-f.periodIncome),risk=Math.max(arrears,dueGap,out.shortfall);
 if(risk>0)return {tile:'finance',kind:'risk',amount:risk};
 const projects=dev.advanced.projects.slice().sort((a,b)=>Number(b.ready)-Number(a.ready)||a.dueDay-b.dueDay||String(a.id).localeCompare(String(b.id)));
 if(projects.length){
  const p=projects[0];
  return {tile:'campus',kind:p.ready?'complete':'follow',target:p.target,project:p.id,remaining:p.remaining,cost:0};
 }
 // Prefer demand-backed capacity, otherwise the lowest visible tier of
 // development facilities. Cash/reserve check is advice only; commands
 // continue to apply their own original rules.
 const demand=dev.supporters>dev.capacity&&dev.stadiumProjection?.leagueGain>0;
 const order=demand?['stadium','training','academy','medical']:['training','academy','medical'];
 const candidates=dev.investments.filter(x=>order.includes(x.target)&&Number.isFinite(x.cost)&&x.cost>0&&Number.isFinite(x.extraUpkeep)&&x.extraUpkeep>=0&&!x.busy)
  .sort((a,b)=>Number(demand&&b.target==='stadium')-Number(demand&&a.target==='stadium')||a.visibleLevel-b.visibleLevel||order.indexOf(a.target)-order.indexOf(b.target));
 const q=candidates.find(x=>x.affordable&&x.cost<=f.balance&&out.low-x.cost-out.dues*x.extraUpkeep>=f.reserve);
 if(q)return {tile:'campus',kind:'invest',target:q.target,cost:q.cost,upkeep:q.extraUpkeep,days:q.days??0,headroom:out.low-q.cost-out.dues*q.extraUpkeep};
 if(candidates.length)return {tile:'finance',kind:'budget',amount:Math.max(0,out.low)};
 return null;
}
function cpxFacilityName(target){
 return ({stadium:tr('stadion','stadium'),training:tr('antrenament','training'),academy:tr('academie','academy'),medical:tr('medical','medical'),coach:tr('antrenor','coach'),physio:tr('fizioterapie','physio'),scout:tr('scouting','scouting'),services:tr('servicii','services')})[target]||tr('proiect','project');
}
function cpxHomeNote(key,original,a){
 if(!a||a.tile!==key)return '<small class="mfw-home-note">'+esc(original)+'</small>';
 const name=cpxFacilityName(a.target);
 const copy=a.kind==='risk'?{label:tr('Verifică riscul','Review risk'),why:tr('Restanțe sau deficit estimat; verifică finanțele înainte de investiții.','Arrears or estimated shortfall; review finances before investing.')}:
 a.kind==='budget'?{label:tr('Păstrează bugetul','Preserve cash'),why:tr('Nicio investiție evaluată nu păstrează rezerva orientativă în prognoza prudentă. Poți decide altfel.','No evaluated investment preserves the advisory reserve in the conservative outlook. You may decide otherwise.')}:
 a.kind==='complete'?{label:tr('Finalizează ','Complete ')+name,why:tr('Proiect achitat și gata; fără plată nouă de construcție. Verifică întreținerea.','Paid project ready; no new construction payment. Review upkeep.')}:
 a.kind==='follow'?{label:name+' · '+a.remaining+' '+tr('zile rămase','days left'),why:tr('Urmărește proiectul deja plătit.','Review the project already paid for.')}:
 {label:name+' · '+euro(a.cost),why:tr('Investiție posibilă, nu obligatorie. Cost: ','Possible investment, not mandatory. Cost: ')+euro(a.cost)+' · '+tr('Întreținere suplimentară / 30 zile: ','Extra upkeep / 30 days: ')+euro(a.upkeep)+' · '+tr('Prognoză prudentă, nu garanție.','Conservative estimate, not a guarantee.')};
 return '<small class="mfw-home-note" data-cpx-note="'+esc(a.kind)+'" title="'+esc(copy.why+' · '+original)+'"><b>'+tr('Pas: ','Next: ')+'</b>'+esc(copy.label)+'</small>';
}
// EVO-01 · Compare with the team across the line, including on equal points.
function evoLeagueRace(rows,summary,remaining){
 const {rank,tier,promotionPlaces,relegationPlaces}=summary,own=rows[rank-1];
 if(!own||!own.p||remaining<1||remaining>10||rows.some(t=>t.p!==own.p))return null;
 const lines=[[tier===1?1:promotionPlaces,tier===1?tr('Titlu','Title'):tr('Promovare','Promotion')],
  [rows.length-relegationPlaces,tr('Salvare','Safety')]];
 for(const [limit,label] of lines){
  if(!(limit>0&&limit<rows.length))continue;
  const other=rank<=limit?limit+1:limit,gap=own.pts-rows[other-1].pts;
  if(Math.abs(gap)>3)continue;
  const diff=gap===0?tr('· egalitate','· level'):(gap>0?'+':'−')+Math.abs(gap)+tr(' pct',Math.abs(gap)===1?' pt':' pts');
  return {text:label+' '+diff+' · '+remaining+tr(' et.',' left'),other};
 }
 return null;
}
function dashboard(s){
 const u=C.user(s),rows=C.table(s),own=rows.find(x=>x.id===C.USER),o=C.overview(s),f=C.finance(s),players=u.players,ctx=homeMatchContext(s);
 const {cup,phase,match,ownSide,opponent,score,live}=ctx,brief=readView(s,'briefing'),growth=C.clubJourney(s);
 const availability=new Map(players.map(p=>[p.id,C.availability(s,p.id)])),analysis=cpxSquadAnalysis(s,players,id=>availability.get(id));
 const unavailable=players.filter(p=>!availability.get(p.id).eligible).length,energy=players.length?Math.round(players.reduce((n,p)=>n+p.energy,0)/players.length):null;
 const nextProgress=careerProgress(s),follow=phase==='complete'&&nextProgress.type==='world-next';
 const competition=follow?cupName(nextProgress.kind,C.worldNavigation(s).region):cup?cupName(cup.kind,C.worldNavigation(s).region):tr('Campionat','League');
 const meta=follow?competition+' · '+sportingDate(nextProgress.day):[competition,!cup?tr('Etapa','Round')+' '+Math.min(phase==='report'?s.round:s.round+1,s.schedule.length)+'/'+s.schedule.length:null,ownSide&&!cup?fixtureLocation(false,ownSide==='home'):null,live&&match?M.minute(match)+'′':phase==='report'&&match?tr('Final','Full-time'):null].filter(Boolean).join(' · ');
 const result=score?`${score[ownSide==='home'?0:1]}–${score[ownSide==='home'?1:0]}`:'VS';
 const fixture=opponent?`<div class="mfw-cx2-fixture"><span>${crest(u.name,s.color,true,s.identity)}<b title="${esc(u.name)}">${esc(u.name)}</b></span><strong data-r24121-match-score="${score?ownSide:''}">${result}</strong><span>${crest(opponent.name)}<b title="${esc(opponent.name)}">${esc(opponent.name)}</b></span></div>`:`<p class="mfw-cx2-no-match">${phase==='complete'?esc(slotContext(s)):tr('Fără meci confirmat pentru club în această etapă.','No confirmed club fixture in this round.')}</p>`;
 const dev=C.clubBasic(s);
 const advice=growthTrainingAdvice(s,brief.training,false,true),groups=ax12PriorityGroups(brief.messages,!!advice),management=C.management(s),delegation=ax12DelegationMode(management,!!(s.marketAdvanced&&s.finance)),priorities=uat13PriorityActions(groups,!!management?.autoTraining,s.phase==='complete');
 const priorityRow=g=>{
  if(g.kind==='training')return advice.replace('data-mfw-growth-advice=','data-ax12-priority="training" data-mfw-growth-advice=');
  const m=g.messages[0],n=g.messages.length;
  let label,detail,link=briefingLink(s,m,tr('Vezi','View'));
  if(g.kind==='finance'){
   label=tr('Scadență','Due')+' · '+sportingDate(m.dueDay);
   const cash=uat13CashAfterDue(f),arrears=(f?.operationsArrears||0)+(f?.wageArrears||0);
   detail=[cash?.shortfall?tr('Deficit estimat','Estimated shortfall')+' '+euro(cash.shortfall):'',arrears?tr('Restanțe','Arrears')+' '+euro(arrears):''].filter(Boolean).join(' · ');
  }else if(g.kind==='sponsor'){
   label=tr('Sponsor opțional','Optional sponsor');
   detail=!dev.canSignSponsor?tr('La reluarea ligii','When the league resumes'):dev.ruleOf3?tr('Basic automat la start','Automatic Basic at kickoff'):tr('Alege înainte de meci','Choose before kickoff');
  }else if(g.kind==='contracts'){
   label=m.count+(m.count===1?tr(' contract',' contract'):tr(' contracte',' contracts'))+tr(' · final S',' · end S')+m.deadlineSeason;
   detail=C.squad(s).canManage?tr('Verifică prelungirile','Review renewals'):s.world?.current?tr('Negocieri după cupă','Talks after cup'):s.phase==='report'?tr('Negocieri după raport','Talks after report'):tr('Negocieri după meci','Talks after match');
  }else if(g.kind==='availability'){
   ({label,detail,link}=availabilityPriority(s,g.messages));
  }
  return '<div class="r24121-priority mfw-cx2-priority" data-r24121-priority="'+g.index+'" data-ax12-priority="'+esc(g.kind)+'" data-ax12-count="'+n+'"><span><b>'+esc(label)+'</b>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</span>'+link+'</div>';
 };
 const visible=priorities.visible.map(priorityRow);

 const seasonGoal=growth.goal.finished?(growth.goal.status==='achieved'?tr('Obiectiv atins','Target achieved'):tr('Obiectiv neîndeplinit','Target missed')):growth.goal.targetRank===1?tr('Obiectiv sezon · Locul 1','Season target · 1st place'):tr('Obiectiv sezon · Top','Season target · Top')+' '+growth.goal.targetRank;
 const race=!growth.goal.finished&&o.rank&&o.remaining>0&&o.remaining<=10?evoLeagueRace(rows,C.summary(s),o.remaining):null;
 const objective=race?.text??seasonGoal;
 const comparison=race?'title="'+esc(seasonGoal+' · '+tr('Comparație cu locul ','Compared with #')+race.other)+'"':'';
 const rank=(o.rank??'—')+'/'+rows.length+' · '+(own?.pts??0)+' '+tr('pct','pts');
 const cash=uat13CashAfterDue(f);
 const dueNote=f?tr('Scadență · ','Due · ')+sportingDate(f.nextDueDay):tr('Buget de recrutare','Recruitment budget');
 // Home Club Overview: nine data-first destinations, grouped by role, not nested menus.
 const academy=s.basicEdition?C.academy(s):null,market=C.marketStatus(s),levels=dev?.levels;
 const progress=dev?.advanced?.active&&dev.canManage&&f?cpxProgressAdvice(s,dev,f,C.financeOutlook(s,true)):null;
 const staff=levels?staffPositions(dev).filter(r=>r.filled).length:null,projects=dev?.advanced?.active?dev.advanced.projects:null;
 const budget=f?.balance??C.market(s).budget,unread=management?.unread??0;
 const text=(x)=>esc(x??'—'),micro=(label,value)=>`<span class="mfw-home-micro"><span>${text(label)}</span><b>${text(value)}</b></span>`;
 const metric=(value,caption='')=>`<div class="mfw-home-metric"><strong>${text(value)}</strong>${caption?`<span>${text(caption)}</span>`:''}</div>`;
 const note=(v)=>`<small class="mfw-home-note">${text(v)}</small>`;
 const meter=(v)=>Number.isFinite(v)?`<span class="mfw-home-meter" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,v))}%"></i></span>`:'';
 const campusAdviceId=progress?.tile==='campus'?(Number.isSafeInteger(progress.project)?'project:'+progress.project:'facility:'+progress.target):'';
 const tile=(key,group,tab,label,body,attrs='',anchor='')=>`<button type="button" class="r23-btn mfw-home-tile" data-mfw-home-tile="${key}" data-mfw-home-group="${group}" ${progress?.tile===key?`data-cpx-advice="${text(progress.kind)}" data-cpx-target="${text(progress.target||key)}"`:'' } ${key==='squad'&&analysis?`data-r24121-context="squad-role" data-r24121-id="${text(analysis.focus.role)}" data-cpx-squad-role="${text(analysis.focus.role)}" data-cpx-squad-kind="${text(analysis.focus.kind)}"`:['finance','market','campus'].includes(key)?`data-r24121-context="${key}"${key==='finance'?' data-r24121-id="summary"':key==='campus'&&campusAdviceId?' data-r24121-id="'+text(campusAdviceId)+'"':''}`:`data-r23-act="tab" data-r23-tab="${tab}"`}${anchor?` data-r24101-jump="${text(anchor)}"`:''} ${attrs}>${homeTileContent(key,tab,label,body)}</button>`;
 // CX-HOME-03: small, bounded previews of actual persisted events, no generated stories.
 const listRow=(key,label,value,attrs='')=>`<span class="mfw-home-feed-row" ${attrs}><span title="${text(label)}">${text(label)}</span><b>${text(value)}</b></span>`;
 const ranked=rows.some(t=>t.p>0),leaders=ranked?rows.slice(0,3):[];
 const leagueFeed=leaders.length?`<span class="mfw-home-feed mfw-home-leaders">${leaders.map((t,i)=>listRow('league',(i+1)+'. '+t.name,t.pts+' '+tr('p','pts'),`data-home-leader="${text(t.id)}" data-home-points="${t.pts}" data-own="${t.id===C.USER}"`)).join('')}</span>`:note(tr('Clasamentul începe după primul meci.','Standings begin after the first match.'));
 const events=(s.managementBasic?.inbox||[]).slice(-3).reverse();
 const eventLabel=m=>({injury:(C.playerDisplayName(m.label)||'')+' · '+tr('Accidentare','Injury'),suspension:(C.playerDisplayName(m.label)||'')+' · '+tr('Suspendare','Suspension'),'captain-left':(C.playerDisplayName(m.label)||'')+' · '+tr('Căpitan plecat','Captain left'),contracts:tr('Contracte scadente','Contracts due')+' · '+m.amount,'contracts-expired':tr('Contracte expirate','Contracts expired')+' · '+m.amount,market:tr('Fereastră de transferuri','Transfer window'),'cup-result':tr('Câștigător cupă','Cup winner')+' · '+m.label,objective:tr('Obiectiv / rezultat','Target / result')+' · '+m.ref+'/'+m.amount})[m.kind]||tr('Informare manager','Manager update');
 const inboxFeed=events.length?`<span class="mfw-home-feed">${events.map(m=>listRow('inbox',eventLabel(m),m.read?'':'●',`data-home-event="${text(m.id)}" data-unread="${!m.read}"`)).join('')}</span>`:note(tr('Nicio informare înregistrată.','No recorded messages.'));
 const recentDeals=(s.marketBasic?.deals||[]).slice(-2).reverse(),watchCount=s.marketBasic?.watch?.length??0;
 const dealFeed=recentDeals.length?`<span class="mfw-home-feed mfw-home-deals">${recentDeals.map(d=>listRow('deal',d.in?('← '+C.playerDisplayName(d.in.name)):d.out?('→ '+C.playerDisplayName(d.out.name)):tr('Tranzacție','Deal'),(d.amount>0?'+':d.amount<0?'−':'')+euro(Math.abs(d.amount)),`data-home-deal="${text(d.id)}" data-home-amount="${d.amount}"`)).join('')}</span>`:note(tr('Nicio tranzacție confirmată','No confirmed deals'));
 const squadRating=players.length?Math.round(players.reduce((n,p)=>n+M.quality(p),0)/players.length):null;
 const oppRating=opponent?.players?.length?Math.round(opponent.players.reduce((n,p)=>n+M.quality(p),0)/opponent.players.length):null;
 const ratings=opponent?`<span class="mfw-home-match-ratings"><span>${squadRating??'—'} OVR</span><span>${oppRating??'—'} OVR</span></span>`:'';
 const venue=homeFixtureVenue(ctx,u),matchArt=phase==='ready'&&!!opponent;
 const matchBody=`${fixture}${ratings}${note(meta||ctx.action)}${venueMarkup(venue,'mfw-home-venue')}<span class="mfw-home-match-cta">${text(ctx.action)} ›</span>`;
 const form=dashForm(s),formLine=`<span class="mfw-home-form" aria-label="${tr('Ultimele rezultate','Recent results')}">${form}</span>`;
 const marketNote=market.open?tr('Recrutare disponibilă','Recruitment available'):tr('Verifică următoarea fereastră','Review next window');
 const academyValue=academy?academy.players.length+'/'+academy.capacity:'—';
 const academyNote=academy?clubLevelText(s,'academy',academy.level)+' · '+academy.promotions.length+' '+tr('promovați','promoted'):tr('Vezi dezvoltarea juniorilor','Review youth development');
 const nextPriority=priorities.actions[0],priorityLabel=nextPriority?({finance:tr('Scadențe / restanțe','Due dates / arrears'),contracts:tr('Contracte','Contracts'),availability:tr('Disponibilitate lot','Squad availability'),training:tr('Pregătire lot','Squad readiness'),sponsor:tr('Sponsor','Sponsor')})[nextPriority.kind]||tr('De verificat','Review'):tr('Nicio acțiune urgentă','No urgent actions');
 const staffNote=management?.tacticalDuty?tr('Plan de joc · ','Game plan · ')+({auto:tr('delegat','delegated'),approve:tr('aprobat','approved'),decline:tr('refuzat','declined')})[management.tacticalDuty.mode]:management?.tacticalControl&&s.phase==='ready'&&!s.world?.current&&s.marketDay===undefined&&C.fixture(s)?tr('Plan pentru etapa următoare','Plan for the next round'):delegation?tr('Delegare · ','Delegation · ')+ax12DelegationLabel(delegation.mode):tr('Managementul echipei','Team management');
 const headlines=immersionNews(s,growth),headline=headlines.find(n=>n.kind==='international'&&n.attrs.includes('data-news-season="'+C.seasonNumber(s)+'"'))||headlines[0];
 return `<div class="r2482-dashboard mfw-cx2-home mfw-home-studio" data-r2482-dashboard data-mfw-cx2-home data-uat13-home data-mfw-home-studio data-mfw-home-hierarchy data-mfw-ucx-home>
 ${tile('match','sport','match',ctx.title,matchBody,`data-r2482-next data-uat13-phase="${text(phase)}" data-mfw-home-match-art="${matchArt}"`)}
 ${tile('league','sport','table',tr('Clasament','Standings'),metric((o.rank??'—')+'/'+rows.length,(own?.pts??0)+' '+tr('pct','pts'))+leagueFeed+note(objective)+formLine,`${comparison} data-r24121-home-summary="${text(rank)}" data-uat13-rank="${o.rank??''}" data-uat13-points="${own?.pts??0}" data-mfw-growth-objective="${text(growth.goal.status)}"`,'r24101-table')}
 ${tile('squad','sport','squad',tr('Lot și pregătire','Squad & fitness'),metric((players.length-unavailable)+'/'+players.length,tr('disponibili','available'))+`<span class="mfw-home-line">${note([squadRating===null?null:squadRating+' OVR',energy===null?null:energy+'% '+tr('energie medie','avg energy')].filter(Boolean).join(' · ')||'—')}${meter(energy)}</span>`+cpxSquadNote(analysis),`data-r24121-home-summary="${players.length-unavailable}/${players.length}" data-uat13-available="${players.length-unavailable}" data-uat13-squad="${players.length}" data-home-energy="${energy??''}" data-home-ovr="${squadRating??''}"`)}
 ${tile('finance','business','finance',tr('Finanțe','Finances'),metric(euro(budget),f?tr('sold','cash'):'')+cpxHomeNote('finance',dueNote,progress),`data-r24121-home-summary="${text(euro(budget))}" data-uat13-after="${cash?.cash??''}" data-uat13-shortfall="${cash?.shortfall??''}" data-home-cash="${budget}"`)}
 ${tile('market','business','market',tr('Transferuri și scouting','Transfers & scouting'),metric(watchCount,tr('urmăriți','watched'))+`<span class="mfw-home-market-status">${text(market.open?tr('Piață deschisă','Market open'):tr('Piață închisă','Market closed'))}</span>`+dealFeed,`data-home-market-open="${market.open}" data-home-watch="${watchCount}"`)}
 ${tile('inbox','business','messages',tr('Mesaje','Inbox'),metric(unread,tr('necitite','unread')) +inboxFeed+(priorities.actions.length?note(priorityLabel):headline?`<small class="mfw-home-note mfw-news-headline" data-home-news-kind="${headline.kind}" title="${text(headline.headline)}">${text(tr('Știri','News')+': '+headline.headline)}</small>`:note(tr('Nicio acțiune urgentă','No urgent actions'))),`data-ax12-priority-total="${priorities.actions.length}" data-uat13-other="${priorities.other}" data-home-unread="${unread}" data-home-attention="${priorities.actions.length>0}"`)}
 ${tile('campus','development','club',tr('Campus și stadion','Campus & stadium'),metric(dev?dev.capacity:'—',tr('locuri','seats')) +cpxHomeNote('campus',dev?dev.supporters+' '+tr('suporteri','supporters')+(projects?' · '+projects.length+' '+tr('proiecte','projects'):''):tr('Vezi facilitățile','Review facilities'),progress),`data-home-capacity="${dev?.capacity??''}" data-home-supporters="${dev?.supporters??''}"`)}
 ${tile('academy','development','club',tr('Academie','Academy'),metric(academyValue,tr('juniori','youth'))+note(academyNote),`data-home-youth="${academy?.players.length??''}" data-home-promoted="${academy?.promotions.length??''}"`,academy?'r252-academy':'')}
 ${tile('staff','development','squad',tr('Staff','Staff'),metric(staff===null?'—':staff+'/3',tr('posturi ocupate','staff roles filled'))+note(staffNote),`data-home-staff="${staff??''}"${delegation?` data-ax12-home-mode="${delegation.mode}"`:''}`,management?'r24101-tools':'')}
 <section class="r23-card r24121-priorities mfw-cx2-home-priorities mfw-home-active-priorities" data-mfw-home-priority-count="${visible.length}" aria-label="${tr('Atenția managerului','Manager attention')}"><header class="mfw-cx2-home-heading"><h2>${tr('Priorități','Priorities')}</h2><span>${visible.length}/${priorities.actions.length}</span>${dashLink('messages',tr('Mesaje','Inbox'))}</header>${s.rpgVersion===1?(globalThis.MFWRPGUI?.tile(s)||''):''}${visible.length?`<div class="r24121-priority-list">${visible.join('')}</div>`:`<p class="mfw-home-priority-clear">${tr('Nicio acțiune urgentă','No urgent actions')}</p>`}</section></div>`;
}
function messagesPanel(s){const briefing=managerBriefing(s),inbox=managerInbox(s);return ((briefing||inbox)?briefing+inbox:`<section class="r23-card"><h2>${tr('Mesaje','Inbox')}</h2>${notice(tr('Nu sunt informări disponibile.','No messages available.'))}${!s.managementBasic?dashLink('squad',tr('Instrumentele managerului','Manager tools')):''}</section>`)+immersionNewsPanel(s);}
function financesView(s){const {budget:v,finance}=readView(s,'club');return finance?financePanel(finance,C.financeOutlook(s),s):`<section class="r23-card"><h2>${tr('Bugetul clubului','Club budget')}</h2><div class="r23-budget">${euro(v.budget)}</div><p>${tr('Alocare pentru recrutare','Recruitment allocation')}: ${euro(v.initial)}</p><p>${tr('Cheltuit pentru recrutare','Spent on recruitment')}: ${euro(v.initial-v.budget)}</p>${dashLink('market',tr('Deschide piața','Open market'))}</section>`+financeUpgrade(s);}

// R24.11.2: presentation-only, full-viewport object cards. Existing controls stay in the DOM
// under the same article/section, so command handlers and draft selectors are unchanged.
let compactOpen=null;const compactTabs=new Map(),nativeTactics=new Map();let nativeTacticsFocus=null;const ax15ListPositions=new Map();
function ax15VisibleList(){return [...panel.querySelectorAll('.r24112-list-panel > .r23-player-list,.r24112-list-panel > .r23-table-wrap,.r24114-message-list')].find(e=>e.getClientRects().length&&!e.closest('dialog:not([open])'));}
function ax15ListKey(){
 if(tab==='squad')return ['squad',squadFilter,squadSort].join(':');
 if(tab==='market')return ['market',marketView,marketFilter,marketSort,ax05Goal].join(':');
 if(tab==='messages')return 'messages:'+(cx2InboxFilters.get(slotId)||'all');
 return tab;
}
function ax15CaptureList(){const list=ax15VisibleList();if(list?.dataset.ax15ListKey)ax15ListPositions.set(list.dataset.ax15ListKey,{top:list.scrollTop,left:list.scrollLeft});}
function ax15RestoreList(){const list=ax15VisibleList();if(!list)return;const key=ax15ListKey(),position=ax15ListPositions.get(key);list.dataset.ax15ListKey=key;list.scrollTop=position?.top??0;list.scrollLeft=position?.left??0;}
// Store launcher names, never DOM nodes: a command rebuilds the campus before Back.
const campusOrigins=new Map();
const compactWide=()=>root.matchMedia('(min-width:900px), (min-width:650px) and (orientation:landscape)').matches;
function compactDialog(key,title,nodes,host,trigger,bindTrigger=true){
 const d=document.createElement('dialog');d.className='r24112-dialog';d.dataset.r24112Key=key;d.setAttribute('aria-label',title);
 const head=document.createElement('header');head.className='r24112-dialog-head';const h=document.createElement('h2');h.textContent=title;
 const back=document.createElement('button');back.type='button';back.className='r23-btn';back.textContent=tr('← Înapoi','← Back');head.append(back,h);const mark=document.createElement('span');mark.className='r251042-dialog-brand r251042-brand-mark';mark.dataset.mfwBrand='';mark.textContent='MFW';mark.title=BRAND;mark.setAttribute('aria-label',BRAND);head.append(mark);
 const content=document.createElement('div');content.className='r24112-dialog-content';content.append(...nodes);d.append(head,content);host.append(d);
 const show=()=>{if(d._mfwInlineReveal){d._mfwInlineReveal();return;}root.MFWWorkspace?.reveal(d);if(d.open)return;const chain=[];for(let parent=d.parentElement.closest('dialog');parent;parent=parent.parentElement.closest('dialog'))chain.unshift(parent);for(const parent of chain)if(!parent.open)parent.showModal();compactOpen=key;d.showModal();back.focus({preventScroll:true});root.MFWWorkspace?.resetDetailScroll(d);};d._mfwOpen=show;
 if(bindTrigger)trigger.addEventListener('click',()=>{if(!root.MFWAdaptive?.selectPlayer(trigger,d))show();});back.addEventListener('click',()=>d.close());d.addEventListener('close',()=>{
  if(d.isConnected&&!d.open&&nativeHistory.at(-1)?.returnDialog===key){cpxReturnOrigin();return;}
  if(compactOpen===key&&d.isConnected)compactOpen=d.parentElement.closest('.r24112-dialog[open]')?.dataset.r24112Key||null;if(trigger.isConnected)trigger.focus({preventScroll:true});});
 return d;
}
function compactDialogTabs(d,groups){
 const content=d.querySelector('.r24112-dialog-content'),key=d.dataset.r24112Key;groups=groups.filter(g=>g[1].length);if(groups.length<2)return;
 const bar=document.createElement('nav');bar.className='r24112-card-tabs';bar.setAttribute('aria-label',tr('Secțiuni detalii','Detail sections'));
 const pages=groups.map(([label,nodes],i)=>{const page=document.createElement('section');page.className='r24112-card-page';page.append(...nodes);const b=document.createElement('button');b.type='button';b.className='r23-btn';b.textContent=label;b.addEventListener('click',()=>select(i));bar.append(b);return page;});
 function select(i){compactTabs.set(key,i);pages.forEach((p,j)=>{p.hidden=i!==j;bar.children[j].setAttribute('aria-pressed',String(i===j));});if(d.open)content.scrollTop=0;}
 content.replaceChildren(...pages);content.before(bar);select(Math.min(compactTabs.get(key)||0,pages.length-1));
}
function compactButton(title){const b=document.createElement('button');b.type='button';b.className='r23-btn r24112-open';b.textContent=title+'  ›';return b;}
function moveGainHelp(list,toolbar) {
  const note=list.querySelector(':scope > [data-r24121-list-note]');if(!note)return;
  const help=document.createElement('details');help.className='mfw-cx-gain-help';
  const summary=document.createElement('summary');summary.textContent='\u0394 OVR';summary.title=note.textContent.trim();
  help.append(summary,note);toolbar.append(help);
}
function compactSection(el,key,title,keep=[]){
 if(el.tagName==='DETAILS')el.open=true;const nodes=[...el.childNodes].filter(n=>!keep.includes(n));if(!nodes.length)return;
 const b=compactButton(title);el.append(b);return compactDialog(key,title,nodes,el,b);
}
const obsoleteAdvanced=new Set(['advanced-enable','match-engine-enable','advanced-tactics','academy-start','market-advanced-enable','scout-enable','world-enable','club-advanced-enable']);
function automaticAdvancedUI(s){if(s?.basicEdition!==1)return;
 for(const b of panel.querySelectorAll('[data-r23-act]'))if(obsoleteAdvanced.has(b.dataset.r23Act)){
  const p=b.closest('[data-r255-engine=available],[data-r257-activate],[data-r259-activation],[data-r256-market=available],[data-r254-tactics]');
  if(p){p.replaceChildren();const text=document.createElement('p');text.className='r23-note';text.textContent=tr('Disponibil automat la următoarea pregătire eligibilă.','Available automatically at the next eligible preparation.');p.append(text);}else{if(b.dataset.r23Act==='academy-start'){const n=b.previousElementSibling;if(n)n.textContent=tr('Lotul academiei va fi creat automat înaintea următoarei etape eligibile.','The academy squad will be created automatically before the next eligible round.');}b.remove();}
 }
 const world=panel.querySelector('[data-r258-activate]');if(world)world.innerHTML=`<b>${tr('Lumea Advanced','Advanced world')}</b>${notice(tr('Activare automată la începutul unui sezon, fără rescrierea istoricului.','Automatic activation at season start, without rewriting history.'))}`;
}
// Rule of 3 landscape: three primary commands in one full-width match card.
// No new sporting command, persistence setting, or duplicate form is introduced.
function compactPrematch(main,controls){
 const actions=controls.querySelector(':scope > .r24102-actions'),picker=controls.querySelector(':scope > [data-mfw115-picker]'),prep=controls.querySelector(':scope > .r24114-match-more');
 const play=actions?.querySelector(':scope > [data-mfw109-auto="all"]'),select=picker?.querySelector('[data-mfw115-mode]');
 const simulation=actions?[...actions.querySelectorAll(':scope > button')].filter(b=>b!==play&&b.dataset.r23Act!=='prepare-shape'):[];
 if(!play||!select||!prep||!simulation.length)return;
 const prepButton=prep.querySelector(':scope > button'),prepDialog=prep.querySelector(':scope > dialog');if(!prepButton||!prepDialog)return;
 const note=actions.querySelector(':scope > .r23-note'),engine=controls.querySelector(':scope > .r255-engine-status,:scope > .r23-note');
 const grid=document.createElement('div');grid.className='mfw126-commands';grid.setAttribute('role','group');grid.setAttribute('aria-label',tr('Comenzi înainte de meci','Pre-match commands'));
 const paths={play:'m8 5 12 7-12 7z',simulate:'m4 5 8 7-8 7zm9 0 8 7-8 7z',prepare:'M7 3h10v3h3v15H4V6h3zm1 0v5h8V3M8 12h8m-8 4h8',assistant:'M12 3v3m-7 4h14v10H5zM8 14h.01M16 14h.01M9 17h6M2 12v5m20-5v5',info:'M12 11v6m0-10h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z'};
 function decorate(b,key,label){b.classList.add('mfw126-command');b.dataset.mfw126Command=key;b.replaceChildren();const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.8','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);svg.append(path);const text=document.createElement('span');text.textContent=label;b.append(svg,text);b.setAttribute('aria-label',label);return b;}
 function launch(key,label){const b=document.createElement('button');b.type='button';b.className='r23-btn';b.setAttribute('aria-haspopup','dialog');return decorate(b,key,label);}
 decorate(play,'play',tr('Meci 2D','Live 2D'));grid.append(play);
 const sim=launch('simulate',tr('Simulare','Simulation'));grid.append(sim);
 const sd=compactDialog('match:simulate',tr('Simulare','Simulation'),simulation,controls,sim);sd.classList.add('mfw126-quick-dialog');
 // Reuse the existing preparation workspace, including the original XI/formation
 // dialog and every analysis/club section. The former direct XI shortcut is redundant.
 decorate(prepButton,'prepare',tr('Pregătire','Preparation'));prepButton.setAttribute('aria-haspopup','dialog');grid.append(prepButton);controls.append(prepDialog);prep.remove();
 const prepStrip=prepDialog.querySelector(':scope > .r24112-dialog-content > .r24112-strip');if(prepStrip){const priority=['#ax02-opponent','#ax02-plan','#r24-formation'].map(sel=>prepStrip.querySelector(':scope > '+sel)).filter(Boolean);prepStrip.prepend(...priority);}
 prepDialog.dataset.mfwMatchPrep='';
 prepDialog.setAttribute('aria-label',tr('Ziua meciului','Match day'));prepDialog.querySelector(':scope > header > h2').textContent=tr('Ziua meciului','Match day');
 const prepActions=document.createElement('div');prepActions.className='mfw-prep-play-actions';
 for(const [key,label,original] of [['play',tr('Joacă 2D','Play 2D'),play],['simulate',tr('Simulează','Simulate'),sim]]){
  const b=document.createElement('button');b.type='button';b.className='r23-btn'+(key==='play'?' r23-primary':'');b.dataset.mfwPrepAction=key;b.textContent=label;b.disabled=original.disabled;
  b.addEventListener('click',()=>{if(storageBusy||original.disabled||!original.isConnected)return;compactOpen=null;prepDialog.close();original.click();});prepActions.append(b);
 }
 prepDialog.querySelector(':scope > header').insertBefore(prepActions,prepDialog.querySelector(':scope > header > .r251042-dialog-brand'));

 const assistant=launch('assistant','');
 const shortMode=v=>v==='auto'?'Basic':v==='semi'?'Medium':'Advanced';
 const choices=document.createElement('div');choices.className='mfw126-assistant-options';choices.setAttribute('role','group');choices.setAttribute('aria-label',tr('Mod asistent tactic','Tactical assistant mode'));
 // The select remains the one value read by the kickoff handler; its visible
 // representation is now three direct options rather than a nested picker.
 select.dataset.r251031Native='';select.hidden=true;select.closest('label').hidden=true;
 const options=[...select.options].map(o=>{const b=document.createElement('button');b.type='button';b.className='r23-btn';b.dataset.mfw126Mode=o.value;b.textContent=o.textContent;b.addEventListener('click',()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}));ad.close();});choices.append(b);return b;});
 picker.prepend(choices);const ad=compactDialog('match:assistant',tr('Asistent tactic','Tactical assistant'),[picker],controls,assistant);ad.classList.add('mfw126-quick-dialog','mfw126-assistant-dialog');
 function syncAssistant(){const title=tr('Asistent','Assistant')+': '+shortMode(select.value);assistant.querySelector('span').textContent=title;assistant.setAttribute('aria-label',tr('Asistent tactic','Tactical assistant')+': '+assistantLabel(select.value));assistant.title=assistant.getAttribute('aria-label');for(const b of options)b.setAttribute('aria-pressed',String(b.dataset.mfw126Mode===select.value));}
 select.addEventListener('change',syncAssistant);syncAssistant();
 const info=launch('info',tr('Ajutor meci','Match help'));info.classList.add('mfw126-info');info.title=info.getAttribute('aria-label');info.querySelector('span').className='mfw126-sr-only';
 const helpNodes=[engine,note].filter(Boolean);if(!helpNodes.length){const p=document.createElement('p');p.textContent=tr('MFW Match Engine 2D','MFW Match Engine 2D');helpNodes.push(p);}
 const hd=compactDialog('match:help',tr('Ajutor meci','Match help'),helpNodes,controls,info);hd.classList.add('mfw126-quick-dialog');
 actions.remove();controls.querySelector(':scope > h2')?.remove();
 const board=main.querySelector(':scope > .r24102-board'),meta=board?.querySelector(':scope > .r24102-board-meta');
 if(board&&meta){
  const tools=document.createElement('div');tools.className='mfw-rule3-match-tools';tools.setAttribute('role','group');tools.setAttribute('aria-label',tr('Setări meci','Match settings'));tools.append(assistant,info);
  const title=meta.querySelector('.r251042-match-brand');
  title?.querySelector('.r251042-brand-mark')?.remove();title?.classList.add('mfw-rule3-match-title');
  meta.append(tools);board.append(grid);main.classList.add('mfw-rule3-prematch');
 }else{controls.prepend(grid);grid.append(assistant,info);}
 main.classList.add('mfw126-prematch');
}
const cx2InboxFilters=new Map();
const ucxInboxOrders=new Map();
// UCX-03: read-only list projection; no automatic mark-read or career command.
function inboxSortRecord(day,message,read){
 return {date:Number.isSafeInteger(day)&&day>0?day:null,message:typeof message==='string'?message:'',status:read===true?1:0};
}
function inboxCounts(records){
 const read=records.filter(r=>r.status===1).length;
 return {all:records.length,unread:records.length-read,read};
}
function mountInboxColumns(list,rows,empty){
 const records=[];
 for(const node of rows){
  const button=node.querySelector(':scope > .mfw-cx2-message-line');
  const message=button?.querySelector('.mfw-cx2-message-copy>b')?.textContent.trim();
  if(!button||message===undefined)continue;
  const day=Number(node.querySelector('[data-r24121-date]')?.dataset.r24121Date);
  const read=node.dataset.mfwCx2Read==='true',data=inboxSortRecord(day,message,read);
  node.dataset.mfwInboxRecord=JSON.stringify(data);records.push({node,data});
  // Keep the original message dialog, action handlers, and accessible full preview.
  const date=document.createElement('span'),copy=document.createElement('b'),status=document.createElement('span'),end=document.createElement('i');
  date.dataset.field='date';date.textContent=data.date===null?'—':sportingDate(data.date);
  copy.dataset.field='message';copy.textContent=message;copy.title=message;
  status.dataset.field='status';status.textContent=read?tr('Citit','Read'):tr('Necitit','Unread');
  end.textContent='›';end.setAttribute('aria-hidden','true');
  button.replaceChildren(date,copy,status,end);
 }
 if(records.length!==rows.length)return;
 const head=document.createElement('div');head.className='mfw-inbox-heading';head.setAttribute('role','group');head.setAttribute('aria-label',tr('Sortează mesajele','Sort messages'));
 const controls=[];
 let order=ucxInboxOrders.get(slotId)||{field:'date',direction:'desc'};
 function applyOrder(){
  for(const record of trxSortedRecords(records,order.field,order.direction,lang()))list.insertBefore(record.node,empty);
  for(const [field,b,arrow,label] of controls){
   const active=order.field===field,dir=active?order.direction:'none';
   b.dataset.mfwTrxDirection=dir;b.setAttribute('aria-pressed',String(active));arrow.textContent=dir==='asc'?'▲':dir==='desc'?'▼':'';
   b.title=label+' · '+(dir==='asc'?tr('sortează descrescător','sort descending'):tr('sortează crescător','sort ascending'));b.setAttribute('aria-label',b.title);
  }
 }
 for(const [field,label] of [['date',tr('Dată','Date')],['message',tr('Mesaj','Message')],['status',tr('Stare','Status')]]){
  const cell=document.createElement('span'),b=document.createElement('button'),caption=document.createElement('span'),arrow=document.createElement('i');
  cell.dataset.field=field;b.type='button';b.className='mfw-trx-sort';b.dataset.mfwInboxSort=field;caption.textContent=label;arrow.setAttribute('aria-hidden','true');b.append(caption,arrow);cell.append(b);head.append(cell);controls.push([field,b,arrow,label]);
  b.addEventListener('click',()=>{order={field,direction:order.field===field&&order.direction==='asc'?'desc':'asc'};ucxInboxOrders.set(slotId,order);applyOrder();list.scrollTop=0;ax15CaptureList();b.focus({preventScroll:true});});
 }
 head.append(document.createElement('span'));list.prepend(head);applyOrder();
}
function compactInboxRail(main){
 const tools=main.querySelector(':scope > .mfw-cx2-inbox-tools');
 if(!tools)return;
 const filters=tools.querySelector('.mfw-cx2-inbox-filters'),actions=tools.querySelector('[data-mfw-responsive-inbox-actions]');
 const entries=[...tools.querySelectorAll(':scope > button, :scope > .mfw-cx2-inbox-filters > button, :scope > [data-mfw-responsive-inbox-actions] > .r24112-launcher > button.r24112-open')];
 if(!filters||entries.length<3||entries.length>8)return;
 main.dataset.mfwInboxCx='';tools.dataset.mfwInboxRail='';tools.style.setProperty('--mfw-inbox-count',String(entries.length));tools.setAttribute('role','navigation');tools.setAttribute('aria-label',tr('Secțiunile mesajelor','Inbox sections'));
 for(const b of entries){
  const launcher=b.closest('.r24112-launcher');
  if(launcher?.matches('[data-r247-briefing]')){b.title=b.textContent.trim();b.setAttribute('aria-label',b.title);b.textContent=tr('Informări','Briefing');}
  else if(launcher?.id==='mfw-immersion-news'){b.title=b.textContent.trim();b.setAttribute('aria-label',b.title);b.textContent=tr('Știri','News');}
 }
 tools.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const visible=entries.filter(b=>!b.disabled&&b.getClientRects().length),i=visible.indexOf(document.activeElement);
  if(i<0||!visible.length)return;e.preventDefault();
  visible[e.key==='Home'?0:e.key==='End'?visible.length-1:(i+(e.key==='ArrowDown'?1:-1)+visible.length)%visible.length].focus({preventScroll:true});
 });
}
function cx2Inbox(main){
 const details=main.querySelector(':scope > details');if(!details)return;
 const rows=[...details.querySelectorAll(':scope > [data-r247d-message]')],list=document.createElement('div'),tools=document.createElement('div'),heading=document.createElement('h2');
 main.classList.add('mfw-cx2-inbox');main.dataset.mfwCx2Inbox='';list.className='r24114-message-list';list.setAttribute('role','region');list.setAttribute('aria-label',tr('Lista informărilor','Message list'));list.tabIndex=0;
 tools.className='mfw-cx2-inbox-tools';heading.textContent=tr('Mesaje','Inbox');tools.append(heading);const filters=document.createElement('div');filters.className='mfw-cx2-inbox-filters';filters.setAttribute('role','group');filters.setAttribute('aria-label',tr('Filtrează mesajele','Filter messages'));
 const empty=document.createElement('p');empty.className='r23-note mfw-cx2-inbox-empty';const count=document.createElement('small');count.className='mfw-cx2-inbox-count';
 const currentCX=current?.state?.basicEdition===1,counts=inboxCounts(rows.map(row=>({status:row.dataset.mfwCx2Read==='true'?1:0})));
 const all=document.createElement('button'),unread=document.createElement('button'),read=document.createElement('button'),filtersData=[[all,'all',tr('Toate','All')],[unread,'unread',tr('Necitite','Unread')],[read,'read',tr('Citite','Read')]];
 for(const [b,key,label] of filtersData){b.type='button';b.className='r23-btn';b.dataset.mfwCx2InboxFilter=key;b.textContent=label;if(currentCX){const total=document.createElement('small');total.className='mfw-inbox-filter-count';total.textContent=String(counts[key]);b.append(total);b.setAttribute('aria-label',label+' · '+counts[key]);}b.addEventListener('click',()=>{ax15CaptureList();cx2InboxFilters.set(slotId,key);apply(key);ax15RestoreList();});filters.append(b);}
 function apply(key){if(!filtersData.some(([,k])=>k===key))key='all';let n=0;for(const row of rows){row.hidden=!ax12InboxFilter(row.dataset.mfwCx2Read==='true',key);if(!row.hidden)n++;}for(const [b,k] of filtersData)b.setAttribute('aria-pressed',String(key===k));count.textContent=n+'/'+rows.length;empty.hidden=n!==0;empty.textContent=key==='unread'?tr('Nu ai mesaje necitite.','No unread messages.'):key==='read'?tr('Nu ai mesaje citite.','No read messages.'):tr('Nicio informare înregistrată.','No recorded messages.');list.scrollTop=0;}
 tools.append(filters,count);
 const mark=details.querySelector('[data-r23-act="management-read-all"]');
 if(mark)tools.append(mark);
 const note=details.querySelector(':scope > p');if(note){const b=compactButton(tr('Info','Info'));b.setAttribute('aria-label',tr('Despre mesaje','About messages'));tools.append(b);compactDialog('messages:info',tr('Despre mesaje','About messages'),[note],main,b);}
 list.append(...rows,empty);details.remove();main.prepend(tools);main.append(list);if(currentCX)mountInboxColumns(list,rows,empty);apply(cx2InboxFilters.get(slotId)||'all');
}
function ax01CompactMatch(main,controls){
 const analysis=controls.querySelector(':scope > .r24102-analysis');if(!analysis)return;
 main.dataset.ax01Workspace='';controls.dataset.mfwDensitySkip='';
 const live=controls.querySelector(':scope > .r23-live-actions'),step=live?.querySelector(':scope > [data-r23-mode="live"]'),coach=live?.querySelector(':scope > [data-r23-act="coach-panel"]');
 if(step&&coach){const simulation=[...live.querySelectorAll(':scope > [data-r23-mode="period"],:scope > [data-r23-mode="full"],:scope > [data-mfw109-chain]')];if(simulation.length){
   const trigger=compactButton(tr('Simulare','Simulation'));trigger.dataset.ax01Simulation='';trigger.setAttribute('aria-haspopup','dialog');live.classList.add('mfw-ax01-live-actions');live.prepend(step,coach,trigger);
   const d=compactDialog('match:live-simulation',tr('Simulare și redare automată','Simulation & auto play'),simulation,controls,trigger);d.classList.add('mfw126-quick-dialog','mfw-ax01-dialog');
   const chain=d.querySelector('[data-mfw109-chain]');chain?.addEventListener('click',()=>d.close());
 }}
 const b=compactButton(tr('Analiză meci','Match analysis'));b.dataset.ax01Analysis='';b.setAttribute('aria-haspopup','dialog');const more=controls.querySelector(':scope > .r24114-match-more');if(more)more.before(b);else controls.append(b);
 const d=compactDialog('match:ax01-analysis',tr('Analiză meci','Match analysis'),[analysis],controls,b);d.classList.add('mfw-ax01-analysis-dialog');
 if(more){const launch=more.querySelector(':scope > button');if(launch)launch.textContent=tr('Alte detalii','Other details')+'  ›';}
}
// CX-FLOW-06: History is already a primary Market destination. Do not
// convert its actual records into launchers and move them into the rail.
function inlineMarketHistory(page,el){
 if(page!=='market'||!el.matches('#r24121-market-history,[data-r247d2-ai-history]'))return false;
 el.classList.add('mfw-market-history-section');
 return true;
}
function compactLayout(){
 const screen=panel.querySelector('.r2482-screen');if(!screen)return;
 const page=screen.dataset.r2482Screen;screen.classList.add('r24112-screen');
 if(page==='table'&&mountCompetitionCenter(screen)){const foot=panel.querySelector('.r23-footer'),nav=panel.querySelector('.r2482-nav');if(foot&&nav)nav.append(foot);return;}

 const titleOf=(el,fallback)=>el.querySelector('h2,h3,summary')?.textContent.trim()||fallback;
 // Every player is a compact row, with the original profile AND transaction controls in its own card.
 for(const a of screen.querySelectorAll('.r23-player-list > article.r23-player')){
  const head=a.querySelector('.r24104-player-head');if(!head)continue;
  const id=a.dataset.r24104SquadPlayer||a.dataset.r24Target||a.dataset.r247d4Out||a.dataset.r24Sale||a.dataset.mfwTrxOwn||a.dataset.r24114ReportKey;
  if(!id)continue;
  const title=head.querySelector('.r24104-player-name b')?.textContent||tr('Jucător','Player');
  const key=page+':'+(page==='market'?marketView+':'+(a.dataset.r247d4Out!==undefined?'loan':a.dataset.r24Sale!==undefined||a.dataset.mfwTrxOwn!==undefined?'sell':'offer')+':':'')+'player:'+id;
  const b=document.createElement('button');b.type='button';b.className='r24112-open r24114-player-line';b.setAttribute('aria-haspopup','dialog');
  const isSquad=a.hasAttribute('data-r24104-squad-player');let row;
  try{row=a.dataset.r24121Row?JSON.parse(a.dataset.r24121Row):null;}catch{}
  if(!row){const energy=a.querySelector('.r24104-player-kpis b'),cost=a.querySelector('.r24104-offer-money b')||a.querySelector(':scope > p > b'),avail=a.querySelector('[data-r24-availability]');row={kind:isSquad?'squad':'other',name:title,role:head.dataset.role,age:head.dataset.age?Number(head.dataset.age):null,ovr:head.querySelector('.r24104-ability strong')?.textContent||'—',energyText:energy?.textContent||'—',feeText:cost?.textContent||'—',status:avail?.textContent||head.dataset.sub||tr('Disponibil','Available'),club:head.dataset.sub||'—'};}
  const columns=playerRowColumns(row);a.dataset.r24121Columns=JSON.stringify(columns);a.dataset.r24121View=playerRowView(row);a.dataset.r24121Kind=row.kind;
  b.setAttribute('aria-label',playerRowDescription(row));b.dataset.position=row.role||'';if(row.eligible!==undefined)b.dataset.eligible=String(row.eligible);
  columns.forEach((field,i)=>{const span=document.createElement('span');span.className='r24114-cell r24114-cell-'+i;span.dataset.field=field;span.textContent=String(playerRowValue(row,field));span.title=playerColumnLabel(field,row)+': '+span.textContent;if(field==='role')span.dataset.position=row.role;if(field==='ovr'&&Number.isFinite(Number(row.ovr))){span.dataset.rating=Number(row.ovr)>=70?'high':Number(row.ovr)>=50?'mid':'base';const value=document.createElement('b');value.textContent=span.textContent;span.replaceChildren(value);}if(field==='energy'&&Number.isFinite(row.energy)){const val=document.createElement('b');val.textContent=span.textContent;const track=document.createElement('i');track.className='r24130-energy-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');const pct=playerEnergyPercent(row.energy);fill.style.width=pct+'%';track.append(fill);span.replaceChildren(val,track);span.dataset.energy=pct>=80?'high':pct>=60?'mid':'low';}if(field==='gain'&&Number.isFinite(row.gain)){span.dataset.direction=row.gain>0?'positive':row.gain<0?'negative':'neutral';span.title+=' · '+row.referenceName+' ('+row.referenceOvr+' OVR)';}if(field==='status')span.title=row.statusDetail||row.status||'';if(field==='expires')span.title=(row.loan?tr('Împrumut până la finalul sezonului','Loan until season end'):tr('Contract până la finalul sezonului','Contract until season end'))+' '+row.expires;b.append(span);});
  const arrow=document.createElement('span');arrow.className='r24114-cell r24114-cell-'+columns.length;arrow.textContent='›';arrow.setAttribute('aria-hidden','true');b.append(arrow);
  const nodes=[...a.childNodes].filter(n=>n!==head);head.remove();a.classList.add('r24112-player-row','r24114-list-row');a.append(b);
  const d=compactDialog(key,title,nodes,a,b);d.classList.add('r24114-profile-dialog');const profile=d.querySelector('.r24104-profile:not(.r24104-deal)');if(profile)profile.open=true;
  const content=d.querySelector('.r24112-dialog-content'),training=d.querySelector('[data-r24-player]'),deal=d.querySelector('.r24104-deal'),contract=d.querySelector('[data-r251-contract]');
  if(training)training.open=true;if(deal)deal.open=true;if(contract)contract.open=true;
  const attributes=profile?[profile]:[],actions=[training,deal].filter(Boolean);const overview=[...content.childNodes].filter(n=>!attributes.includes(n)&&!actions.includes(n)&&n!==contract);
  compactDialogTabs(d,[[tr('Profil','Overview'),overview],[contract?tr('Atribute','Attributes'):tr('Atribute și evoluție','Attributes & development'),attributes],[contract?tr('Dezvoltare','Development'):deal?tr('Ofertă și contract','Offer & contract'):tr('Antrenament și contract','Training & contract'),actions],...(contract?[[tr('Contract','Contract'),[contract]]]:[])]);
  // Persistent identity occupies its own column, not the top of every tab.
  const body=document.createElement('div');body.className='r24114-profile-layout';const identity=document.createElement('aside');identity.className='r24114-profile-identity';identity.append(head);if(isSquad&&current?.state){const club=C.user(current.state),brand=document.createElement('div');brand.className='r24130-profile-club';brand.innerHTML=crest(club.name,current.state.color,true,current.state.identity)+`<span>${esc(club.name)}</span>`;identity.prepend(brand);}const details=document.createElement('div');details.className='r24114-profile-details';const tabs=d.querySelector(':scope > .r24112-card-tabs');if(tabs)details.append(tabs);details.append(content);body.append(identity,details);d.append(body);
 }
 // Sticky, single-column list headings. The entire row is the profile trigger.
 for(const list of screen.querySelectorAll('.r23-player-list:has(> .r24114-list-row)')){
  list.classList.add('r24114-player-table');list.setAttribute('role','list');list.setAttribute('aria-label',page==='squad'?tr('Lotul de jucători','Player squad'):tr('Lista de jucători din piață','Market player list'));
  const first=list.querySelector('.r24114-list-row'),columns=JSON.parse(first.dataset.r24121Columns),row={kind:first.dataset.r24121Kind};list.dataset.r24121View=first.dataset.r24121View;
  for(const item of list.querySelectorAll(':scope > .r24114-list-row'))item.setAttribute('role','listitem');
  const heading=document.createElement('div');heading.className='r24114-list-heading';heading.setAttribute('aria-hidden','true');
  [...columns,''].forEach((field,i)=>{const el=document.createElement('span');el.className='r24114-cell r24114-cell-'+i;el.dataset.field=field;el.textContent=field?playerColumnLabel(field,row):'';heading.append(el);});list.prepend(heading);
  if((page==='market'||page==='squad'&&row.kind==='squad')&&current?.state?.basicEdition===1){const records=[...list.querySelectorAll(':scope > .r24114-list-row')].map(node=>({node,data:JSON.parse(node.dataset.r24121Row||'{}')}));trxMountHeader(list,heading,records,columns,row.kind);}

 }
 if(page==='market'&&current?.state?.basicEdition===1)trxMountCardHeaders(screen);
 // Each message opens as a separate object, retaining its original read and navigation actions.
 for(const row of screen.querySelectorAll('[data-r247d-message]')){
  const paragraphs=[...row.querySelectorAll(':scope > p')];const meta=paragraphs[0],message=paragraphs[1];if(!message)continue;
  const label=message.textContent.trim(),b=compactButton(label);b.classList.add('r24114-message-line','mfw-cx2-message-line');const nodes=[...row.childNodes];const d=compactDialog(page+':message:'+row.dataset.r247dMessage,tr('Informare','Message'),nodes,row,b);row.prepend(b);const text=document.createElement('span');text.className='mfw-cx2-message-copy';const small=document.createElement('small');small.textContent=meta?.textContent||'';const body=document.createElement('b');body.textContent=label;text.append(small,body);const end=document.createElement('i');end.textContent='›';end.setAttribute('aria-hidden','true');b.replaceChildren(text,end);b.setAttribute('aria-label',[small.textContent,label].filter(Boolean).join(' · '));row.classList.add('r24112-message-row');
 }
 // Retain original section headings, actions and data inside the card; no duplicated forms.
 const direct=[...screen.children];
 const main=page==='squad'?screen.querySelector('#r24101-players'):page==='market'?screen.querySelector('[data-r24-market]'):page==='table'?screen.querySelector('#r24101-table'):page==='match'?(screen.querySelector('.r24102-match-room')||[...screen.children].find(e=>e.querySelector('[data-r23-act=bye],[data-r23-act=season],[data-r23-act=cup-open]'))):page==='finance'?screen.querySelector('[data-r24-finance]'):page==='club'?screen.querySelector('[data-r24106-story]'):page==='messages'?(screen.querySelector('[data-r247d-inbox]')||screen.querySelector('[data-r247-briefing]')):null;
 // Live decisions are a direct match action, not an inline page under More.
 const liveDecisions=page==='match'&&main?.querySelector('[data-r23-act="coach-panel"]')?screen.querySelector(':scope > #r23-decisions'):null;
 for(const [i,el] of direct.entries()){
  if(el===main||el===liveDecisions||el.matches('nav,.r2482-dashboard,button'))continue;
  if(inlineMarketHistory(page,el))continue;
  if(page==='market'&&el.querySelector('.r24104-offers')){el.classList.add('r24112-list-panel');continue;}
  if(page==='market'&&el.querySelector('.r23-player-list')){el.classList.add('r24112-list-panel');continue;}
  if(!el.matches('section,div,details'))continue;
  const title=titleOf(el,page==='match'?tr('Pregătire și decizii','Preparation and decisions'):tr('Detalii','Details'));
  const key=page+':section:'+(el.id||i);el.classList.add('r24112-launcher');const d=compactSection(el,key,title);if(el.matches('[data-r247d-inbox],[data-r247-briefing]')){const history=d?.querySelector('details');if(history)history.open=true;}
 }
 if(main){main.classList.add('r24112-main');if(page==='squad'||page==='table'||page==='messages')main.classList.add('r24112-list-panel');}
 if(page==='match'&&main){const note=main.querySelector('.r24102-actions .r23-note');if(note&&!main.matches('[data-r24102-state=ready]:has([data-mfw115-picker])')){const wrap=document.createElement('div');wrap.className='r24112-launcher';note.before(wrap);wrap.append(note);compactSection(wrap,'match:help',tr('Ajutor meci','Match help'));}for(const [i,el] of [...main.children].entries())if(el.matches('.r24102-analysis,.r23-contributors,.r24102-contributions')){if(el.matches('.r24102-analysis')&&main.matches('.mfw109-room'))continue;const title=el.matches('.r24102-analysis')?tr('Statistici și evenimente','Stats & events'):titleOf(el,tr('Contribuții individuale','Player contributions'));const wrap=document.createElement('div');wrap.className='r24112-launcher';screen.append(wrap);wrap.append(el);if(el.tagName==='DETAILS')el.open=true;compactSection(wrap,'match:analysis:'+i,title);}
  if(main.matches('[data-r24102-state=live],[data-r24102-state=final]'))main.classList.add('r24112-match-live');}
 if(page==='home'){
  const dash=screen.querySelector('.r2482-dashboard');if(dash&&!dash.hasAttribute('data-mfw-cx2-home'))for(const [i,el] of [...dash.children].entries()){
   if(el.matches('.r2482-next,.r2482-welcome,.r24121-priorities'))continue;
   const title=titleOf(el,tr('Detalii','Details')),preview=el.querySelector(':scope > template[data-r24130-preview]');
   const visual=preview?.content.cloneNode(true);preview?.remove();const b=compactButton(title);const nodes=[...el.childNodes];el.append(b);const detail=compactDialog('home:card:'+i,title,nodes,el,b);detail.classList.add('r251031-home-detail');detail.querySelector('.r24112-dialog-content').classList.add('r251031-flow');if(visual)b.replaceChildren(visual);el.classList.add('r24112-home-card');
  }
 }
 if(page==='table'&&main){const rules=main.querySelector(':scope > details');if(rules){const title=titleOf(rules,tr('Reguli de clasament','Standings rules'));const wrap=document.createElement('div');wrap.className='r24112-launcher';screen.append(wrap);wrap.append(rules);rules.open=true;compactSection(wrap,'table:rules',title);}}
 // Group optional sections in a compact action strip. All original nodes remain reachable.
 const extras=[...screen.children].filter(e=>e.classList.contains('r24112-launcher'));
 if(extras.length){const strip=document.createElement('div');strip.className='r24112-strip';strip.append(...extras);screen.append(strip);}
 const foot=panel.querySelector('.r23-footer'),nav=panel.querySelector('.r2482-nav');if(foot&&nav)nav.append(foot);
 if(page==='market'&&main){const tabs=main.querySelector('.r24-market-tabs'),budget=main.querySelector('.r23-budget'),noticeLine=[...main.children].filter(e=>e.tagName==='P').at(-1);const market=C.market(current.state),cash=C.finance(current.state)?.balance??market.budget;const keep=[market.budget!==cash?budget:null,tabs,noticeLine].filter(Boolean);compactSection(main,'market:overview',tr('Buget și reguli','Budget & rules'),keep);main.classList.add('r24112-market-head');}
 if(page==='market'){for(const el of screen.querySelectorAll('.r24112-list-panel')){const filters=el.querySelector('.r24104-filters,.r23-market-filter'),list=el.querySelector('.r23-player-list'),heading=el.querySelector('h2,h3'),count=el.querySelector('[data-r24104-offer-count]');if(!list)continue;const keep=[heading,filters,list].filter(Boolean);compactSection(el,'market:listinfo:'+marketView,tr('Analiză și detalii','Analysis & details'),keep);}}
 if(page==='squad'&&main){const keep=[main.querySelector('h2'),main.querySelector('.r24104-filters'),main.querySelector('.r23-player-list')].filter(Boolean);compactSection(main,'squad:overview',tr('Situație și dezvoltare','Overview & development'),keep);}
 if(page==='club'&&main){const keep=[main.querySelector('h2'),main.querySelector('.r24131-club-preview'),main.querySelector('.mfw-growth-club'),main.querySelector('.mfw-cx3-club-status'),main.querySelector('.r24106-league-summary')].filter(Boolean);compactSection(main,'club:story',tr('Palmares','Honours'),keep);const identity=screen.querySelector('.r2411-club-identity.r24112-launcher'),art=identity?.querySelector('.r2411-identity-art'),launch=identity?.querySelector(':scope > .r24112-open');if(identity&&art&&launch){const preview=art.cloneNode(true);for(const n of preview.querySelectorAll('[id]'))n.removeAttribute('id');preview.setAttribute('aria-hidden','true');launch.prepend(preview);identity.classList.add('r24112-identity-tile');const strip=identity.parentElement;main.before(identity);screen.classList.add('r24112-club-overview');if(!strip.children.length)strip.remove();}}
 if(page==='finance'&&main){const layout=main.querySelector(':scope > .r24120-finance-layout');compactSection(main,'finance:detail',tr('Scadență, costuri și rezervă','Due date, costs & reserve'),[layout].filter(Boolean));const detail=main.querySelector(':scope > .r24112-open'),summary=layout?.querySelector(':scope > .r24120-finance-summary');if(detail&&summary){detail.dataset.mfwFinanceDetail='';summary.append(detail);}}
 if(page==='table'&&main){const summary=main.querySelector(':scope > .r24106-league-summary'),zones=main.querySelector(':scope > .r24106-zones'),title=main.querySelector(':scope > h2'),wrap=main.querySelector(':scope > .r23-table-wrap');if(wrap&&title){const toolbar=document.createElement('div');toolbar.className='r24114-league-toolbar';toolbar.append(title);if(summary){const current=[...summary.firstElementChild?.children||[]].map(n=>n.textContent.trim()).join(' · ');if(current){const stat=document.createElement('small');stat.textContent=current;toolbar.append(stat);}}const extras=[summary,zones].filter(Boolean);if(extras.length){const b=compactButton(tr('Situație și obiectiv','Position & target'));toolbar.append(b);compactDialog('table:position',tr('Situație și obiectiv','Position & target'),extras,toolbar,b);}const strip=screen.querySelector(':scope > .r24112-strip');if(strip){const b=compactButton(tr('Calendar și competiții','Calendar & competitions'));toolbar.append(b);compactDialog('table:sections',tr('Calendar și competiții','Calendar & competitions'),[strip],toolbar,b);}main.prepend(toolbar);main.classList.add('r24114-league-view');}}
 if(page==='messages'&&main?.matches('[data-r247d-inbox]')){
  cx2Inbox(main);
  // One command band: move the existing launchers, including their original
  // dialogs and handlers, into the Inbox toolbar. Never clone their actions.
  const strip=screen.querySelector(':scope > .r24112-strip'),tools=main.querySelector(':scope > .mfw-cx2-inbox-tools');
  if(strip&&tools){strip.dataset.mfwResponsiveInboxActions='';tools.append(strip);}
  if(tools&&current?.state?.globalEconomyVersion===1&&C.dynastyView(current.state))
   tools.insertAdjacentHTML('beforeend',button('dynasty-open',tr('Dinastie','Dynasty')));
  if(current?.state?.basicEdition===1)compactInboxRail(main);
 }
 if(page==='market'&&main){const tabs=main.querySelector('.r24104-market-tabs');if(tabs){const select=document.createElement('select');select.className='r24114-market-select';select.setAttribute('aria-label',tr('Secțiunea pieței','Market section'));for(const b of tabs.querySelectorAll('[data-r24-view]')){const option=document.createElement('option');option.value=b.dataset.r24View;option.textContent=b.textContent;option.selected=option.value===marketView;select.append(option);}select.addEventListener('change',()=>[...tabs.querySelectorAll('[data-r24-view]')].find(b=>b.dataset.r24View===select.value)?.click());main.append(select);}}
 // Landscape native: one toolbar, one list viewport, no card grid of players.
 for(const el of screen.querySelectorAll('.r24112-list-panel:has(> .r23-player-list)')){
  const list=el.querySelector(':scope > .r23-player-list');list.classList.add('r24114-player-table');const toolbar=document.createElement('div');toolbar.className='r24114-list-toolbar';
  const h=el.querySelector(':scope > h2,:scope > h3');if(h)toolbar.append(h);const filters=el.querySelector(':scope > .r24104-filters,:scope > .r23-market-filter');if(filters)toolbar.append(filters);const open=el.querySelector(':scope > .r24112-open');if(open){open.textContent=page==='squad'?tr('Analiză ›','Analysis ›'):tr('Analiză ›','Analysis ›');if(page==='squad'){open.dataset.ax03Open='';open.setAttribute('aria-label',tr('Analiză lot și comparație jucători','Squad analysis and player comparison'));}toolbar.append(open);}
  moveGainHelp(list,toolbar);
  el.prepend(toolbar);el.classList.add('r24114-list-view');
  if(page==='market'&&main&&main!==el&&list.classList.contains('r24104-offers')){
   const marketDetails=main.querySelector(':scope > .r24112-dialog .r24112-dialog-content');
   if(marketDetails)for(const item of main.querySelectorAll(':scope > .r23-budget,:scope > p'))marketDetails.prepend(item.cloneNode(true));
   main.classList.add('r24130-market-inline');toolbar.classList.add('r24130-market-tools');toolbar.prepend(main);
  }
  // Keep the list as a direct child for scroll-position restoration.
 }
 if(page==='match'&&main?.matches('.r24102-match-room')){
  const board=main.querySelector(':scope > .r24102-board');if(board){const glance=main.querySelector(':scope > .r24121-match-glance');if(glance)board.append(glance);
   const controls=document.createElement('div');controls.className='r24114-match-controls';const label=document.createElement('h2');label.textContent=main.dataset.r24102State==='ready'?tr('Pregătire și joc','Preparation & play'):tr('Comenzi meci','Match controls');controls.append(label);
   for(const node of [...main.children])if(node!==board)controls.append(node);
   const strip=screen.querySelector(':scope > .r24112-strip');if(strip){const holder=document.createElement('div');holder.className='r24114-match-more';const launch=compactButton(tr('Analiză și pregătire','Analysis & preparation'));holder.append(launch);compactDialog('match:more',tr('Analiză și pregătire','Analysis & preparation'),[strip],holder,launch);controls.append(holder);}
   if(liveDecisions){
    const coach=controls.querySelector('[data-r23-act="coach-panel"]');
    coach.setAttribute('aria-haspopup','dialog');
    const nodes=[...liveDecisions.childNodes];
    liveDecisions.style.display='contents';
    controls.append(liveDecisions);
    const dialog=compactDialog('match:section:r23-decisions',tr('Tactică și schimbări','Tactics & substitutions'),nodes,liveDecisions,coach,false);
    dialog.dataset.mfwLiveDecisions='';
   }
   if(main.matches('.mfw109-room[data-r24102-state="final"]')){
    const next=controls.querySelector(':scope > [data-mfw-progress-primary]');
    const snapshot=controls.querySelector(':scope > [data-ax01-snapshot]');
    if(next&&snapshot){
     snapshot.after(next);
     const history=flowHistory(current.state);
     if(history)next.insertAdjacentHTML('afterend',history);
     controls.classList.add('mfw-ft-controls');
     label.remove();
    }
   }
   main.append(controls);main.classList.add('r24114-match-layout');
   if(main.dataset.r24102State==='ready'&&controls.querySelector('[data-mfw115-picker]'))compactPrematch(main,controls);
   else if(main.matches('.mfw109-room'))ax01CompactMatch(main,controls);
  }
 }
 if(page==='home')for(const el of screen.querySelectorAll('.r24112-home-card .r24112-dialog .r2482-card-head')){const link=el.querySelector('button');if(link&&/^(Detalii|Details)$/.test(link.textContent.trim()))link.textContent=tr('Deschide secțiunea','Open section');}
 nativeDetails(screen,current?.state);

}
// R24.12: a single, retractable game shell. No commands or career data are introduced.
function nativeShell(){root.MFWWorkspace?.career(panel);}
// AX06: derive posting-order balances from the immutable, validated ledger.
function ax06LedgerRecords(f,span=365){
 let balance=f.openingCash;
 return f.entries.map((e,i)=>{balance+=e.amount;return {...e,index:i,season:Math.floor((e.day-1)/span)+1,balance};});
}
function ax06LedgerPage(records,period,kind,page,size=12,order=null,locale='en',label=e=>e.kind){
 const selected=records.filter(e=>period==='all'||e.season===Number(period));
 const income=selected.reduce((sum,e)=>sum+Math.max(0,e.amount),0),expense=selected.reduce((sum,e)=>sum+Math.max(0,-e.amount),0);
 const filtered=selected.filter(e=>kind==='all'||(kind==='income'?e.amount>0:e.amount<0)).slice().reverse();
 // Sorting is a view operation over the ENTIRE selected period, not the
 // current page. Never recalculate the historical balance in display order.
 if(order&&['kind','date','amount','balance'].includes(order.field)&&['asc','desc'].includes(order.direction)){
  const collator=new Intl.Collator(locale,{numeric:true,sensitivity:'base'}),sign=order.direction==='asc'?1:-1;
  const value=e=>order.field==='kind'?label(e):order.field==='date'?e.day:e[order.field];
  filtered.sort((a,b)=>{const x=value(a),y=value(b);return sign*(typeof x==='number'&&typeof y==='number'?x-y:collator.compare(String(x),String(y)));});
 }
 const pages=Math.max(1,Math.ceil(filtered.length/size)),current=Math.min(Math.max(0,page),pages-1);
 return {income,expense,net:income-expense,total:selected.length,count:filtered.length,pages,page:current,rows:filtered.slice(current*size,(current+1)*size)};
}
function cx3FinanceLedger(screen,s){
 const ledger=screen.querySelector('.r24120-finance-ledger');if(!ledger||!s.finance)return;
 const list=ledger.querySelector('.r24120-ledger-list'),buttons=[...ledger.querySelectorAll('[data-mfw-cx3-ledger-filter]')],count=ledger.querySelector('[data-mfw-cx3-ledger-count]'),select=ledger.querySelector('[data-ax06-period]'),prev=ledger.querySelector('[data-ax06-prev]'),next=ledger.querySelector('[data-ax06-next]'),summary=ledger.querySelector('[data-ax06-summary]');
 if(!list||!count||!select||!prev||!next||!summary)return;
 const records=ax06LedgerRecords(s.finance,root.MFWCalendar?.SEASON_DAYS||365),labels=ax06FinanceLabels();
 let kind='all',page=0,order=null;
 const currentCX=s.basicEdition===1,label=e=>e.kind==='support'&&e.policy===3?tr('Distribuție ligă','League distribution'):labels[e.kind]||e.kind;
 const head=currentCX?document.createElement('div'):null,sortControls=new Map();
 if(head){
  list.dataset.mfwFinanceSorted='';
  head.className='mfw-finance-sort-head';head.setAttribute('role','group');head.setAttribute('aria-label',tr('Sortează operațiunile','Sort transactions'));
  for(const [field,title] of [['kind',tr('Operațiune','Transaction')],['date',tr('Dată','Date')],['amount',tr('Sumă','Amount')],['balance',tr('Sold după','Balance after')]]){
   const cell=document.createElement('span'),b=document.createElement('button'),caption=document.createElement('span'),arrow=document.createElement('i');
   cell.dataset.field=field;b.type='button';b.className='mfw-trx-sort';b.dataset.mfwFinanceSort=field;caption.textContent=title;arrow.setAttribute('aria-hidden','true');b.append(caption,arrow);cell.append(b);head.append(cell);sortControls.set(field,b);
   b.addEventListener('click',()=>{order={field,direction:order?.field===field&&order.direction==='asc'?'desc':'asc'};page=0;renderPage();b.focus({preventScroll:true});});
  }
 }
 const signedMoney=n=>(n<0?'−':n>0?'+':'')+euro(Math.abs(n));
 function renderPage(){
  const v=ax06LedgerPage(records,select.value,kind,page,12,order,lang(),label);page=v.page;
  for(const [k,n] of [['income',v.income],['expense',v.expense],['net',v.net]]){const el=summary.querySelector('[data-ax06-total="'+k+'"]');el.dataset.value=String(n);el.textContent=k==='expense'?'−'+euro(n):signedMoney(n);}
  count.textContent=(v.page+1)+'/'+v.pages+' · '+v.count+'/'+v.total;
  prev.disabled=v.page===0;next.disabled=v.page+1>=v.pages;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.mfwCx3LedgerFilter===kind));
  list.innerHTML=v.rows.map(e=>`<div class="r23-event" data-mfw-cx3-ledger-entry="${e.amount>0?'income':e.amount<0?'expense':'zero'}" data-ax06-index="${e.index}" data-ax06-id="${esc(e.id)}" data-amount="${e.amount}" data-balance="${e.balance}" data-day="${e.day}">${currentCX?`<span data-field="kind" title="${esc(label(e))}"><b>${esc(label(e))}</b></span><small data-field="date" title="${esc(sportingDate(e.day))}">${esc(sportingDate(e.day))}</small><strong data-field="amount">${signedMoney(e.amount)}</strong><small class="mfw-ax06-after" data-field="balance"><b>${euro(e.balance)}</b></small>`:`<span><b>${esc(label(e))}</b><small>${esc(sportingDate(e.day))}</small></span><strong>${signedMoney(e.amount)}</strong><small class="mfw-ax06-after">${tr('Sold după','Balance after')} <b>${euro(e.balance)}</b></small>`}</div>`).join('')||`<p class="r23-note" data-mfw-cx3-ledger-empty>${tr('Nicio operațiune în acest filtru.','No transactions in this filter.')}</p>`;
  if(head){
   for(const [field,b] of sortControls){
    const active=order?.field===field,direction=active?order.direction:'none';
    b.dataset.mfwTrxDirection=direction;b.setAttribute('aria-pressed',String(active));b.querySelector('i').textContent=active?(direction==='asc'?'▲':'▼'):'';
    const title=b.querySelector('span').textContent;b.setAttribute('aria-label',title+' · '+(direction==='asc'?tr('crescător; sortează descrescător','ascending; sort descending'):direction==='desc'?tr('descrescător; sortează crescător','descending; sort ascending'):tr('sortează crescător','sort ascending')));b.title=b.getAttribute('aria-label');
   }
   list.prepend(head);
   list.setAttribute('aria-label',order?tr('Operațiuni sortate; soldul după fiecare înregistrare rămâne istoric','Sorted transactions; each balance after posting remains historical'):tr('Operațiuni în ordinea înregistrării, cele mai noi primele','Transactions in posting order, newest first'));
  }
  list.scrollTop=0;
 }
 for(const b of buttons)b.addEventListener('click',()=>{kind=b.dataset.mfwCx3LedgerFilter;page=0;renderPage();});
 select.addEventListener('change',()=>{page=0;renderPage();});prev.addEventListener('click',()=>{page--;renderPage();});next.addEventListener('click',()=>{page++;renderPage();});
 renderPage();
}

 // CX-MATCH-01: an actual roster next to the pitch. Native XI selects remain
 // the authoritative eligibility and command source; no extra sporting writes.
 // Compare both destinations using the match engine, without editing the XI.
 function prepReturnImpact(reference,other,assigned){
  const before=M.positionQuality(other,assigned),after=M.positionQuality(reference,assigned);
  return {assigned,before,after,delta:after-before};
 }
 function prepOrder(players,reference,metric,ascending){
  const values=new Map(players.map(p=>[p.id,metric(p)]));
  return players.slice().sort((a,b)=>{
   const pinned=Number(b===reference)-Number(a===reference);
   if(pinned)return pinned;
   const x=values.get(a.id),y=values.get(b.id);
   if(x==null||y==null)return Number(x==null)-Number(y==null)||a.id.localeCompare(b.id);
   return (ascending?x-y:y-x)||b.energy-a.energy||a.id.localeCompare(b.id);
  });
 }
 function matchPrepRoster(pitch,s){
  const host=pitch.parentElement,formation=host.querySelector(':scope > label:has([data-r23-formation])'),native=host.querySelector(':scope > .r23-xi-details'),bench=host.querySelector(':scope > .r24120-bench');
  if(!native||!formation)return false;
  const c=cupActive(s),xi=c?.lineup||s.lineup,plan=c?.plan||s.tactics,roles=M.shapeRoles(M.shapeOf(plan)),players=C.user(s).players,q=C.squad(s);
  const key=slotId+':'+(c?.kind||'league'),saved=nativeTactics.get(key)||{page:0,slot:null,scroll:[]};nativeTactics.set(key,saved);
  if(!Number.isInteger(saved.slot)||saved.slot<0||saved.slot>=xi.length)saved.slot=null;
  // Feedback follows a confirmed re-render, never the tap alone.
  if(saved.pendingSwap){const pending=saved.pendingSwap;saved.swapFeedback={...pending,ok:xi[pending.slot]===pending.id};delete saved.pendingSwap;}
  if(saved.swapFeedback&&(saved.swapFeedback.slot!==saved.slot||(saved.swapFeedback.ok&&xi[saved.slot]!==saved.swapFeedback.id)))delete saved.swapFeedback;
  const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=String(txt);return e;};
  const layout=node('div','mfw-prep-roster-layout'),left=node('section','mfw-prep-pitch-pane'),right=node('section','mfw-prep-roster-pane');
  layout.dataset.mfwPrepRoster='';right.setAttribute('aria-label',tr('Lot și comparație','Squad and comparison'));
  const recommend=native.querySelector('[data-r23-act="recommend"]'),controls=node('div','mfw-prep-team-controls');controls.append(formation);if(recommend){recommend.textContent=tr('Recomandă XI','Recommend XI');controls.append(recommend);}
  const readiness=host.querySelector('[data-ax02-readiness]'),summary=node('div','mfw-prep-readiness');
  if(readiness){const values=readiness.dataset;summary.textContent=tr('Energie XI','XI energy')+' '+(values.energy?values.energy+'%':'—')+' · '+tr('Sub 70%','Below 70%')+' '+values.low+' · '+tr('Indisponibili XI','XI unavailable')+' '+values.blocked;}
  // Landscape pitch: four position columns, compact markers. Full metrics
  // remain in the squad table and the marker's accessible name.
  formation.firstElementChild?.classList.add('mfw-prep-sr-only');
  formation.querySelector('select')?.setAttribute('aria-label',tr('Formație','Formation'));
  pitch.classList.add('mfw-prep-horizontal-pitch');
  pitch.append(...[...pitch.children].reverse());
  for(const marker of pitch.querySelectorAll('[data-r24120-xi]')){
   const i=Number(marker.dataset.r24120Xi),p=players.find(v=>v.id===xi[i]);if(!p)continue;
   const label=pitchLabel(p,roles[i],pitchFit(p,roles[i]));
   marker.setAttribute('aria-label',tr('Alege titularul','Select starter')+' · '+label);marker.title=tr('Alege pentru înlocuire','Select to replace')+' · '+label;
   marker.dataset.mfwPitchReady=String(C.availability(s,p.id).eligible);
   marker.dataset.mfwPitchEnergy=p.energy<70?'low':'normal';
   marker.dataset.mfwPitchPlayer=p.id;
  }
  const extra=node('section','mfw-prep-readiness-extra');extra.hidden=true;
  const detailTitle=node('h3','',tr('Pregătirea lotului','Squad readiness'));
  extra.append(detailTitle,summary);
  for(const n of [...host.childNodes])if(n!==pitch&&n!==native&&n!==bench&&n!==formation&&!(n.nodeType===1&&n.matches('h2')))extra.append(n);
  const values=readiness?.dataset||{},warnings=Number(values.low||0)+Number(values.blocked||0);
  const info=node('button','r23-btn mfw-prep-readiness-toggle','XI '+(values.energy?values.energy+'%':'—')+(warnings?' · !':''));
  info.type='button';info.title=summary.textContent;info.setAttribute('aria-expanded','false');info.setAttribute('aria-label',tr('Detalii pregătire','Readiness details')+' · '+summary.textContent);
  info.addEventListener('click',()=>{extra.hidden=!extra.hidden;info.setAttribute('aria-expanded',String(!extra.hidden));if(!extra.hidden)extra.scrollTop=0;});
  controls.append(info);left.append(controls,pitch,extra);
  const titlebar=node('div','mfw-prep-roster-title'),title=node('b',''),clear=node('button','r23-btn',tr('Tot lotul','Full squad'));
  title.setAttribute('aria-live','polite');title.setAttribute('aria-atomic','true');
  clear.type='button';clear.dataset.mfwPrepClear='';clear.setAttribute('aria-label',tr('Revino la tot lotul','Return to full squad'));titlebar.append(title,clear);
  const header=node('div','mfw-prep-roster-columns'),sortButtons=new Map();
  header.append(node('span','',tr('Jucător','Player')),node('span','',tr('Post','Pos')));
  for(const key of ['ovr','energy','form']){
   const b=node('button','mfw-prep-sort');
   b.type='button';b.dataset.sort=key;
   b.addEventListener('click',()=>{
    if(storageBusy)return;
    saved.ascending=saved.sort===key&&!saved.ascending;
    saved.sort=key;saved.rosterScroll=0;renderRows();list.scrollTop=0;
   });
   sortButtons.set(key,b);header.append(b);
  }
  header.append(node('span','',tr('Statut','Status')));
  const list=node('div','mfw-prep-roster-scroll');list.setAttribute('role','list');list.setAttribute('aria-label',tr('Jucători pentru selecție','Players for selection'));
  right.append(titlebar,header,list);layout.append(left,right);
  native.hidden=true;native.classList.add('mfw-prep-native');for(const sel of native.querySelectorAll('[data-r23-xi]'))sel.dataset.r251031Native='';
  host.replaceChildren(layout,native);
  const selects=[...native.querySelectorAll('[data-r23-xi]')],order=['GK','DEF','MID','FWD'];
  if(saved.slot!==null&&!saved.sort)saved.sort='ovr';
  const readinessById=new Map(players.map(p=>[p.id,playerReadiness(s,p)]));
  function highlight(){for(const b of pitch.querySelectorAll('[data-r24120-xi]'))b.setAttribute('aria-pressed',String(Number(b.dataset.r24120Xi)===saved.slot));}
  function choose(i){if(storageBusy)return;saved.slot=i;saved.sort=i===null?null:"ovr";saved.ascending=false;delete saved.swapFeedback;saved.rosterScroll=0;renderRows();list.scrollTop=0;highlight();}
  function renderRows(){
   const i=saved.slot,sel=i===null?null:selects.find(e=>Number(e.dataset.r23Xi)===i),target=sel?roles[i]:null,options=sel?new Map([...sel.options].map(o=>[o.value,o])):null;
   const ovr=p=>target?M.positionQuality(p,target):M.quality(p);
   const reference=target?players.find(p=>p.id===xi[i]):null,referenceOvr=reference?ovr(reference):null;
   const formOf=p=>{const f=q?.players?.[p.id]?.form;return Number.isFinite(f)?f:null;};
   const appendDelta=(el,delta,unit,attribute,row)=>{const label=(delta>0?'+':'')+delta+(unit||''),diff=node('small','mfw-studio-delta mfw-swap-delta',label);diff.dataset.sign=delta>0?'up':delta<0?'down':'equal';row.dataset[attribute]=String(delta);el.append(diff);};
   layout.dataset.mfwComparing=String(!!reference);
   titlebar.dataset.mfwSwapResult=reference&&saved.swapFeedback?(saved.swapFeedback.ok?'success':'error'):'none';
   title.textContent=reference?(saved.swapFeedback?.ok?tr('✓ Titular: ','✓ Starter: '):saved.swapFeedback?tr('Schimbare nereușită · ','Change failed · '):tr('⇄ Înlocuiește: ','⇄ Replace: '))+C.playerDisplayName(reference.name):tr('Alege un titular','Select a starter')+' · '+tr('Lot','Squad')+' '+players.length;
   title.title=title.textContent;
   clear.hidden=!target;list.replaceChildren();
   const metric={ovr,energy:p=>Math.round(p.energy),form:formOf};
   const labels={ovr:target?tr('OVR pe post','Position OVR'):tr('OVR natural','Natural OVR'),energy:tr('Energie','Energy'),form:tr('Formă','Form')};
   for(const [key,b] of sortButtons){
    const active=saved.sort===key,asc=active&&saved.ascending;
    b.dataset.active=String(active);
    b.textContent=({ovr:'OVR',energy:tr('En.','En.'),form:tr('For.','Form')})[key]+(active?(asc?'↑':'↓'):'');
    b.title=labels[key]+' · '+(active?(asc?tr('crescător','ascending'):tr('descrescător','descending')):tr('Sortează','Sort'));
    b.setAttribute('aria-label',b.title);
   }
   const rows=saved.sort?prepOrder(players,reference,metric[saved.sort],saved.ascending):
    players.slice().sort((a,b)=>order.indexOf(a.role)-order.indexOf(b.role)||ovr(b)-ovr(a)||b.energy-a.energy||a.id.localeCompare(b.id));
   for(const p of rows){
    const starter=xi.indexOf(p.id),status=readinessById.get(p.id),opt=options?.get(p.id),eligible=status.eligible&&!!opt&&!opt.disabled&&p.id!==sel?.value,canChoose=!target&&starter>=0,action=!!target&&eligible&&!storageBusy;
    const row=node(action||canChoose?'button':'div','mfw-prep-roster-row');row.dataset.mfwPrepPlayer=p.id;row.dataset.ovr=String(ovr(p));row.dataset.energy=String(Math.round(p.energy));row.dataset.starter=String(starter>=0);row.dataset.eligible=String(status.eligible);row.dataset.current=String(!!target&&p.id===xi[i]);
    if(row.tagName==='BUTTON')row.type='button';
    const formValue=formOf(p);
    if(formValue!==null)row.dataset.form=String(formValue);
    const name=node('span','mfw-prep-player-name',C.playerDisplayName(p.name)),position=node('span','',p.role),rating=node('strong','',ovr(p)),energy=node('span','',Math.round(p.energy)+'%'),form=node('span','mfw-swap-form',formValue??'—'),badge=node('span','mfw-prep-player-status',!status.eligible?tr('Ind.','Out'):starter>=0?'XI':tr('Rez.','Res.'));
    position.title=role(p.role);badge.title=status.detail;name.title=C.playerDisplayName(p.name);energy.dataset.low=String(p.energy<70);
    row.dataset.mfwRosterPosition=p.role;
    position.classList.add('mfw-studio-position');rating.classList.add('mfw-studio-rating');energy.classList.add('mfw-studio-energy');
    energy.style.setProperty('--mfw-energy',Math.max(0,Math.min(100,Math.round(p.energy)))+'%');
    energy.dataset.band=p.energy<70?'low':p.energy<90?'mid':'high';
    badge.dataset.kind=!status.eligible?'out':starter>=0?'starter':'reserve';
    if(referenceOvr!==null&&p.id!==reference.id){
     const delta=ovr(p)-referenceOvr;
     appendDelta(rating,delta,'','mfwOvrDelta',row);
     rating.title=ovr(p)+' OVR · '+(delta>0?'+':'')+delta+' '+tr('față de titular','vs starter');
     appendDelta(energy,Math.round(p.energy)-Math.round(reference.energy),'','mfwEnergyDelta',row);
     energy.title=tr('Energie · diferență în puncte procentuale față de titular','Energy · percentage-point difference vs starter');
     if(formValue!==null&&formOf(reference)!==null){appendDelta(form,formValue-formOf(reference),'','mfwFormDelta',row);form.title=tr('Formă · diferență față de titular','Form · difference vs starter');}
    }
    const natural=M.quality(p);
    row.dataset.naturalOvr=String(natural);
    position.append(node('small','mfw-prep-natural',natural));
    position.title=role(p.role)+' · '+tr('OVR natural','Natural OVR')+' '+natural;
    if(target){
     const fit=pitchFit(p,target);
     rating.dataset.fit=fit.fit;
     rating.firstChild.textContent=fit.symbol+fit.rating;
     rating.title=fit.label+' · '+(rating.title||String(fit.rating));
    }
    const identity=node('span','mfw-prep-identity');
    identity.append(name);
    let note='';
    if(!status.eligible)note=status.status;
    else if(action&&starter>=0){
     const back=prepReturnImpact(reference,p,roles[starter]);
     const change=(back.delta>0?'+':'')+back.delta;
     const second=node('small','mfw-prep-return','↳ '+back.assigned+' '+back.before+'→'+back.after+' ('+change+')');
     second.dataset.sign=back.delta>0?'up':back.delta<0?'down':'equal';
     row.dataset.returnDelta=String(back.delta);
     note=C.playerDisplayName(reference.name)+' → '+role(back.assigned)+' '+back.before+' → '+back.after+' ('+change+')';
     second.title=note;identity.append(second);
    }
    if(!status.eligible)identity.append(node('small','mfw-prep-out',note));
    row.append(identity,position,rating,energy,form,badge);
    row.title=[C.playerDisplayName(p.name),position.title,rating.title||ovr(p)+' OVR',Math.round(p.energy)+'%',labels.form+' '+(formValue??'—'),status.detail,status.eligible?note:''].filter(Boolean).join(' · ');
    if(canChoose){row.dataset.mfwPrepStarter=String(starter);row.setAttribute('aria-label',tr('Alege pentru înlocuire','Select to replace')+' · '+row.title);row.addEventListener('click',()=>choose(starter));}
    if(target&&reference&&p.id!==reference.id&&!action)row.dataset.mfwSwapBlocked='true';
    if(action){
     const glyph=node('span','mfw-swap-glyph','⇄');glyph.setAttribute('aria-hidden','true');name.prepend(glyph);
     row.dataset.mfwPrepReplacement=String(i);row.dataset.mfwSwapReady='true';
     const actionLabel=starter>=0?tr('Schimbă pozițiile: ','Swap positions: '):tr('Înlocuiește: ','Replace: ');
     row.setAttribute('aria-label',actionLabel+(C.playerDisplayName(reference?.name)||'')+' → '+C.playerDisplayName(p.name)+' · '+row.title);row.title=row.getAttribute('aria-label');
     row.addEventListener('click',()=>{if(storageBusy||!sel.isConnected||opt.disabled)return;saved.rosterScroll=list.scrollTop;saved.pendingSwap={slot:i,id:p.id};delete saved.swapFeedback;title.textContent=tr('Se salvează schimbarea…','Saving change…');sel.value=p.id;sel.dispatchEvent(new Event('change',{bubbles:true}));});
    }
    list.append(row);
   }
   if(!rows.length)list.append(node('p','r23-note',tr('Nicio alternativă pentru acest post.','No alternative for this position.')));
  }
  clear.addEventListener('click',()=>choose(null));for(const b of pitch.querySelectorAll('[data-r24120-xi]'))b.addEventListener('click',()=>choose(Number(b.dataset.r24120Xi)));
  list.addEventListener('scroll',()=>{saved.rosterScroll=list.scrollTop;},{passive:true});renderRows();highlight();nativeTacticsFocus=null;
  root.requestAnimationFrame(()=>{if(list.isConnected)list.scrollTop=saved.rosterScroll||0;});return true;
 }

// DEV-03 · Use the same comparison from a home recommendation or the whole map.
function campusImpact(s,v,campus,dialogs){
 const impact=root.MFWCampusImpact;
 if(!impact?.supported(v))return;
 const label=tr('Impact în lot','Squad impact');
 let origin;
 // Back is the single navigation control. Keep contextual actions together.
 function headerAction(head,control){
  const actions=document.createElement('span');
  actions.className='mfw-campus-tools';actions.append(control);
  head.querySelector('h2').after(actions);
 }
 const makeButton=(owner,key)=>{
  const head=owner.querySelector(':scope > .r24112-dialog-head'),b=document.createElement('button');
  b.type='button';b.className='r23-btn';b.dataset.dev03Compare=key;b.textContent=label;
  b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls','mfw-campus-impact');
  headerAction(head,b);
  if(v.ticketBase!==undefined&&root.MFWCommunity){
   const btn=document.createElement('button'),target=document.createElement('div');
   btn.type='button';btn.className='r23-btn';btn.textContent=tr('Comunitate','Community');
   btn.dataset.dev05Open=key;btn.setAttribute('aria-haspopup','dialog');b.after(btn);
   target.className='mfw-dev05';target.dataset.mfwDensitySkip='';
   const id='club:community:'+key;
   const page=compactDialog(id,tr('MFW RPG · Comunitate','MFW RPG · Community'),[target],owner,btn,false);
   page.classList.add('mfw-community');
   const mount=()=>root.MFWCommunity.mount(target,s,v,{tr,esc,euro,commit});
   if(compactOpen===id)mount();
   btn.onclick=()=>{mount();page._mfwOpen();};
  }
  if(key!=='map'&&root.MFWProjects){
   const btn=document.createElement('button'),target=document.createElement('div');
   btn.type='button';btn.className='r23-btn';btn.dataset.dev06Open=key;
   btn.textContent=key==='projects'?tr('Plan și bilanț','Plan & review'):tr('Proiecte','Projects');
   btn.setAttribute('aria-haspopup','dialog');b.parentElement.append(btn);
   target.className='mfw-dev06';target.dataset.mfwDensitySkip='';
   const id='club:portfolio:'+key;
   const page=compactDialog(id,tr('MFW RPG · Proiecte','MFW RPG · Projects'),[target],owner,btn,false);
   page.classList.add('mfw-portfolio');
   const mount=selection=>root.MFWProjects.mount(target,s,v,{tr,esc,euro,commit,sportingDate,tierText,
    selection,remember:value=>compactTabs.set('dev06',value)});
   if(compactOpen===id)mount(compactTabs.get('dev06'));
   btn.onclick=()=>{
    const project=v.advanced.projects.find(p=>p.target===key);
    mount(project?{tab:'active',id:String(project.id)}:key==='projects'?null:{tab:'plans',id:key});
    page._mfwOpen();
   };
  }
  b.addEventListener('click',()=>{
   origin={owner,b};
   impact.mount(host,impact.compare(s,v),key,{tr,esc,euro,tierText,open});
   dialog._mfwOpen();
  });
  return b;
 };
 const host=document.createElement('div');host.className='mfw-dev03';host.dataset.mfwDensitySkip='';
 const trigger=makeButton(campus,'map');
 const dialog=compactDialog('club:impact','MFW RPG · Campus',[host],campus,trigger,false);
 dialog.id='mfw-campus-impact';
 const preview=document.createElement('button');
 preview.type='button';preview.className='r23-btn';preview.dataset.dev03Preview='';
 headerAction(dialog.querySelector('header'),preview);
 for(const key of ['academy','training','medical','stadium','projects']){
  const owner=dialogs.get(key==='projects'?'club:r259:projects':'club:facility:'+key);
  if(owner)makeButton(owner,key);
 }
 dialog.addEventListener('close',()=>{
  if(origin?.owner.open){
   compactOpen=origin.owner.dataset.r24112Key;
   origin.b.focus({preventScroll:true});
  }
 });
 function open(key,paid){
  const next=dialogs.get(paid?'club:r259:projects':'club:facility:'+key);
  if(!next)return;
  const previous=origin.owner;
  origin=null;
  dialog.close();
  if(previous!==campus&&previous!==next)previous.close();
  if(!next.open)next._mfwOpen();
  compactOpen=next.dataset.r24112Key;
  const target=paid?next.querySelector('[data-r259-project="'+v.advanced.projects.find(p=>p.target===key).id+'"]'):null;
  if(target)target.scrollIntoView({block:'nearest'});
  next.querySelector('header button')?.focus({preventScroll:true});
 }
}
function nativeDetails(screen,s){if(!s)return;if(screen.dataset.r2482Screen==='club'){ax13Setup(screen,s);if(s.basicEdition===1){const academy=screen.querySelector('#r252-academy');if(academy){mountCompetitionSort(academy,{name:tr('Jucător / club','Player / club'),role:tr('Post','Position'),age:tr('Vârstă','Age'),ovr:'OVR',pot:tr('Potențial','Potential'),apps:tr('Meciuri disputate (M/MIN/G)','Appearances (P/MIN/G)'),gains:tr('Creșteri de atribute (Creșteri/XP)','Attribute gains (Gains/XP)'),focus:tr('Plan individual','Individual plan')});}}}if(screen.dataset.r2482Screen==='finance')cx3FinanceLedger(screen,s);if(screen.dataset.r2482Screen==='squad'){ax03SetupComparison(screen);ax04Setup(screen);}if(screen.dataset.r2482Screen==='market')ax05Setup(screen);
 const pitch=screen.querySelector('.r24120-pitch');
 if(pitch?.closest('dialog[data-mfw-match-prep]')&&matchPrepRoster(pitch,s)){}
 else if(pitch){
  const host=pitch.parentElement,layout=document.createElement('div'),tools=document.createElement('div');
  host.classList.add('r24130-formation-host');layout.className='r24120-tactics-layout';tools.className='r24120-tactics-tools';
  const formation=host.querySelector(':scope > label:has([data-r23-formation])'),details=host.querySelector(':scope > .r23-xi-details'),bench=host.querySelector(':scope > .r24120-bench');
  host.querySelector(':scope > h2')?.remove();if(formation)tools.append(formation);
  const tabs=document.createElement('div'),body=document.createElement('div'),analysis=document.createElement('div');
  tabs.className='r24120-tactics-tabs';tabs.setAttribute('aria-label',tr('Pregătirea echipei','Team preparation'));body.className='r24120-tactics-body';analysis.className='r24120-tactics-analysis';
  analysis.append(...[...host.childNodes].filter(n=>n!==pitch&&n!==details&&n!==bench));tools.append(tabs,body);
  const pages=[[tr('Titulari','Starting XI'),details],[tr('Rezerve','Reserves'),bench],[tr('Analiză','Analysis'),analysis]].filter(x=>x[1]);
  const key=slotId+':'+(cupActive(s)?.kind||'league'),saved=nativeTactics.get(key)||{page:0,slot:null,scroll:[]};nativeTactics.set(key,saved);
  const highlight=()=>{for(const b of pitch.querySelectorAll('[data-r24120-xi]'))b.setAttribute('aria-pressed',String(Number(b.dataset.r24120Xi)===saved.slot));};
  const selection=document.createElement('div');selection.className='r24130-tactic-selection';
  if(details){details.prepend(selection);details.closest('dialog')?.classList.add('r24130-tactics-dialog');}
  const renderSelection=()=>{
   if(!details)return;const labels=[...details.querySelectorAll('.r23-lineups > label')],selected=labels.find(l=>Number(l.querySelector('[data-r23-xi]')?.dataset.r23Xi)===saved.slot);
   for(const l of labels)l.hidden=!!selected&&l!==selected;
   selection.replaceChildren();if(!selected){selection.hidden=true;return;}selection.hidden=false;
   const sel=selected.querySelector('[data-r23-xi]'),head=document.createElement('div');head.className='r24130-selection-head';const label=document.createElement('b');label.textContent=tr('Înlocuiește titularul','Replace starter');const all=document.createElement('button');all.type='button';all.className='r23-btn';all.textContent=tr('Toți titularii','All starters');all.addEventListener('click',()=>{saved.slot=null;highlight();renderSelection();body.scrollTop=0;});head.append(label,all);selection.append(head);
   const candidates=document.createElement('div');candidates.className='r24130-candidates';const starters=new Set([...details.querySelectorAll('[data-r23-xi]')].map(e=>e.value));const players=C.user(s).players;
   for(const opt of [...sel.options].filter(o=>!o.disabled&&o.value!==sel.value)){
    const p=players.find(p=>p.id===opt.value);if(!p)continue;
    const b=document.createElement('button');b.type='button';b.className='r23-btn r24130-candidate';const assigned=M.shapeRoles(M.shapeOf((cupActive(s)?.plan||s.tactics)))[saved.slot],status=(starters.has(p.id)?tr('Schimb între titulari','Swap starters'):tr('Rezervă','Reserve'))+(p.role!==assigned?' · '+tr('secundar','secondary'):'');b.innerHTML=`<span><b>${esc(C.playerDisplayName(p.name))}</b><small>${status}</small></span><strong>${M.positionQuality(p,assigned)} OVR</strong><small>${Math.round(p.energy)}%</small>`;b.addEventListener('click',()=>{body.scrollTop=0;saved.scroll[saved.page]=0;sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));});candidates.append(b);
   }
   if(!candidates.children.length)candidates.textContent=tr('Nu există alt jucător eligibil pe acest post.','No other eligible player in this position.');selection.append(candidates);
  };

  const selectPage=(i,remember=true)=>{if(remember)saved.scroll[saved.page]=body.scrollTop;saved.page=Math.max(0,Math.min(i,pages.length-1));pages.forEach(([_,p],j)=>{p.hidden=saved.page!==j;tabs.children[j].setAttribute('aria-pressed',String(saved.page===j));});body.scrollTop=saved.scroll[saved.page]||0;};
  for(const [i,[name,node]] of pages.entries()){const b=document.createElement('button');b.type='button';b.className='r23-btn';b.textContent=name;b.addEventListener('click',()=>selectPage(i));tabs.append(b);body.append(node);}
  if(details)details.open=true;selectPage(saved.page,false);highlight();renderSelection();layout.append(pitch,tools);host.append(layout);
  body.addEventListener('scroll',()=>{saved.scroll[saved.page]=body.scrollTop;},{passive:true});
  tools.addEventListener('focusin',event=>{const sel=event.target.closest('[data-r23-xi]');if(sel){saved.slot=Number(sel.dataset.r23Xi);highlight();}});
  for(const b of pitch.querySelectorAll('[data-r24120-xi]'))b.addEventListener('click',()=>{saved.slot=Number(b.dataset.r24120Xi);highlight();renderSelection();if(details){details.open=true;selectPage(pages.findIndex(x=>x[1]===details));}body.scrollTop=0;saved.scroll[saved.page]=0;selection.querySelector('button')?.focus({preventScroll:true});});
  // The dialog is reopened by compactLayout after construction. Restore only UI context.
  const restoreFocus=nativeTacticsFocus,restoreScroll=saved.scroll[saved.page]||0;nativeTacticsFocus=null;
  root.requestAnimationFrame(()=>{if(!body.isConnected)return;body.scrollTop=restoreScroll;if(restoreFocus!==null){const control=restoreFocus==='formation'?tools.querySelector('[data-r23-formation]'):tools.querySelector(`[data-r23-xi="${restoreFocus}"]`);if(control&&control.closest('dialog')?.open)focusControl(control);}});
 }

 if(screen.dataset.r2482Screen==='home')screen.querySelector('.r2482-dashboard')?.classList.add('r24120-dashboard');
 if(screen.dataset.r2482Screen==='squad'){const strip=screen.querySelector(':scope > .r24112-strip'),toolbar=screen.querySelector('.r24114-list-toolbar');if(strip&&toolbar){const wrap=document.createElement('div');wrap.className='r24120-team-actions';const trigger=compactButton(tr('Echipă','Team'));wrap.append(trigger);toolbar.append(wrap);compactDialog('squad:team-actions',tr('Pregătire și instrumente','Team preparation & tools'),[strip],wrap,trigger);}}
 if(screen.dataset.r2482Screen==='club'){
  const academy=screen.querySelector('[data-r252-academy] > .r24112-open');if(academy){const a=C.academy(s),preview=document.createElement('span');preview.className='r24131-club-stat-preview';preview.innerHTML=`<strong>${a.active?a.players.length+'/'+a.capacity:tr('Lot neformat','Squad not started')}</strong><small>${tr('Juniori','Youth')} · ${clubLevelText(s,'academy',a.level)}</small>`;academy.append(preview);academy.closest('.r24112-strip')?.classList.add('r252-club-strip');}
  const dev=screen.querySelector('[data-r246-club] > .r24112-dialog');const view=readView(s,'club').development;if(dev&&view){const trigger=dev.parentElement.querySelector(':scope > .r24112-open');const finance=screen.querySelector('.r2482-finance-link > .r24112-open'),sponsor=screen.querySelector('[data-r246-sponsor] > .r24112-open');
   if(finance){const preview=document.createElement('span');preview.className='r24131-club-stat-preview';const f=C.finance(s);preview.innerHTML=`<strong>${euro(f?f.balance:C.market(s).budget)}</strong><small>${tr('Sold disponibil','Available cash')}</small>${f?`<small>${tr('Scadență','Next due')}: ${sportingDate(f.nextDueDay)}</small>`:''}`;finance.append(preview);}
   if(sponsor){const preview=document.createElement('span');preview.className='r24131-club-stat-preview';preview.innerHTML=view.sponsor?`<strong>${sponsorName(view.sponsor.plan)}</strong><small>${euro(view.sponsor.period)} / 30 ${tr('zile','days')}</small><small>${tr('Expiră la finalul sezonului','Expires at season end')} ${view.sponsor.expiresSeason}</small>`:`<strong>${tr('Fără sponsor','No sponsor')}</strong><small>${view.sponsors.length} ${tr('oferte disponibile','available offers')}</small>`;sponsor.append(preview);}
   if(trigger){trigger.textContent=tr('Campus MFW','MFW Campus')+' ›';const preview=document.createElement('span');preview.className='r24131-campus-preview';const labels={stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Antrenament','Training'),medical:tr('Centru medical','Medical centre')};preview.innerHTML=view.investments.filter(x=>Object.hasOwn(labels,x.target)).map(x=>`<span><small>${labels[x.target]}</small><b>${x.target==='stadium'?clubLevelText(s,x.target,x.level)+' · '+view.capacity+' '+tr('locuri','seats'):clubLevelText(s,x.target,x.level)}</b></span>`).join('');trigger.append(preview);}dev.setAttribute('aria-label',tr('Campus MFW','MFW Campus'));dev.querySelector('.r24112-dialog-head h2').textContent=tr('Campus MFW','MFW Campus');const content=dev.querySelector(':scope > .r24112-dialog-content'),layout=document.createElement('div'),map=document.createElement('div'),side=document.createElement('div');layout.className='r24120-campus-layout';map.className='r24120-campus';side.className='r24120-campus-side';// R24.13.2: local 3D-style artwork, separate from the live facility data and actions.
   const scene=document.createElement('div'),facilities=document.createElement('div'),caption=document.createElement('figcaption');
   const illustration=document.createElement('figure'),viewport=document.createElement('div'),art=document.createElement('img'),actions=document.createElement('nav');
   // The campus modal is nested under the Club navigation in the DOM. Its
   // positioned controls must not be restyled as full-width navigation rows.
   map.dataset.mfwDensitySkip='';
   illustration.className='mfw-cx3-campus-art mfw-campus-art';viewport.className='mfw-campus-viewport';
   scene.className='r24121-campus-scene';scene.setAttribute('role','group');scene.setAttribute('aria-label',tr('Facilitățile campusului','Campus facilities'));
   art.className='mfw-campus-image';art.width=1672;art.height=941;art.alt='';art.draggable=false;
   art.addEventListener('error',()=>{scene.dataset.imageUnavailable='';caption.textContent=tr('Imagine indisponibilă · Facilitățile pot fi deschise în continuare.','Image unavailable · Facility controls remain available.');});
   art.src='assets/mfw-campus-3d.webp';
   caption.className='r24132-campus-caption';caption.textContent=tr('Atinge o clădire · Contururi schematice după nivelul real. Imagine ilustrativă.','Select a building · Schematic overlays reflect actual tiers. Illustrative image.');
   facilities.className='r24121-facilities';actions.className='mfw-campus-actions';actions.setAttribute('aria-label',tr('Administrarea campusului','Campus management'));
   scene.append(art);viewport.append(scene);illustration.append(viewport,caption);map.append(illustration);
   const nativeDialogs=new Map(),detailLinks=[];
   const registerDialog=(dialog,button)=>{
    const key=dialog.dataset.r24112Key;nativeDialogs.set(key,dialog);dialog.id='mfw-campus-'+key.replaceAll(':','-');
    button.addEventListener('click',()=>campusOrigins.delete(key));
    dialog.addEventListener('close',()=>{
     if(!dialog.isConnected)return;
     const origin=campusOrigins.get(key);if(!origin)return;
     const source=dev.querySelector(`[data-campus-launcher="${origin}"]`);
     // Staff/projects live on a sibling campus page. Reveal and, after a command
     // rebuild, reopen the originating facility before restoring its control.
     const owner=source?.closest('dialog');
     if(owner&&owner!==dev){owner._mfwOpen?.();if(owner.open)compactOpen=owner.dataset.r24112Key;}
     else if(source)root.MFWWorkspace?.reveal(source);
     const fallback=dev.querySelector(`[data-campus-action="${key.endsWith(':staff')?'staff':'projects'}"]`);
     const target=source?.getClientRects().length?source:fallback;
     if(target?.getClientRects().length){
      // Restoring a hidden modal page runs native dialog focus steps. Focus the
      // originating control after that frame instead of racing its autofocus.
      if(owner&&owner!==dev)root.requestAnimationFrame(()=>{if(target.isConnected&&owner.open&&!dialog.open)target.focus({preventScroll:true});});
      else target.focus({preventScroll:true});
     }
     campusOrigins.delete(key);
    });
    return dialog;
   };
   const linkDialog=(button,key,origin)=>{
    const dialog=nativeDialogs.get(key);if(!dialog)return;
    button.dataset.campusLauncher=origin;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',dialog.id);
    button.addEventListener('click',()=>{campusOrigins.set(key,origin);dialog._mfwOpen?.();});
   };
   if(trigger){const graphic=document.createElement('span');graphic.className='r24131-campus-graphic';graphic.setAttribute('aria-hidden','true');trigger.querySelector('.r24131-campus-preview')?.before(graphic);}
   const labels={stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Antrenament','Training'),medical:tr('Centru medical','Medical centre')};
   const anchors={stadium:[66,27],academy:[18,32],training:[28,73],medical:[81,66]};
   for(const item of view.investments.filter(x=>Object.hasOwn(labels,x.target))){
    const row=content.querySelector(`[data-r24121-facility="${item.target}"]`)||[...content.querySelectorAll('.r246-invest-row')].find(x=>x.querySelector('b')?.textContent==={stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Bază de antrenament','Training facilities'),medical:tr('Centru medical','Medical facilities')}[item.target]);if(!row)continue;
    const box=document.createElement('div'),b=compactButton(labels[item.target]);box.className='r24120-campus-object r24120-campus-'+item.target;
    const value=row.querySelector('[data-mfw-rule3-current] b')?.textContent||'';
    const pending=view.advanced?.projects?.find(p=>p.target===item.target);
    const state=pending?(pending.ready?tr('Gata de finalizare','Ready to complete'):pending.remaining+' '+tr('zile rămase','days remaining')):'';
    const tier=root.MFWClub.visibleLevel(item.target,item.level),level=tierText(tier);
    b.classList.add('mfw-cx3-campus-row');b.innerHTML=`<span><strong>${esc(labels[item.target])}</strong><small>${esc(value||(item.target==='stadium'?view.capacity+' '+tr('locuri','seats'):''))}${state?' · '+esc(state):''}</small></span><span><b>${esc(level)}</b><i aria-hidden="true">›</i></span>`;
    box.append(b);facilities.append(box);
    const servicePanel=item.target==='stadium'?content.querySelector('[data-mfw-stadium-services]'):null;
    const key='club:facility:'+item.target,dialog=registerDialog(compactDialog(key,labels[item.target],servicePanel?[row,servicePanel]:[row],box,b),b);
    const marker=document.createElement('button');marker.type='button';marker.className='mfw-campus-marker';marker.dataset.facility=item.target;marker.dataset.tier=String(tier);marker.dataset.state=pending?(pending.ready?'ready':'building'):'idle';
    marker.style.setProperty('--campus-x',anchors[item.target][0]+'%');marker.style.setProperty('--campus-y',anchors[item.target][1]+'%');
    const overlay=document.createElement('span');overlay.className='mfw-ax09-overlay';overlay.dataset.facility=item.target;overlay.dataset.tier=String(tier);overlay.dataset.physical=String(item.level);overlay.dataset.state=marker.dataset.state;overlay.setAttribute('aria-hidden','true');
    overlay.style.setProperty('--campus-x',anchors[item.target][0]+'%');overlay.style.setProperty('--campus-y',anchors[item.target][1]+'%');overlay.innerHTML=ax09FacilityShape(item.target,tier,true);scene.append(overlay);
    const next=pending?tierText(root.MFWClub.visibleLevel(item.target,pending.level)):'';
    const project=pending?(pending.ready?tr('Gata','Ready'):pending.remaining+' '+tr('zile','days')):'';
    marker.innerHTML=`<strong>${esc(item.target==='medical'?tr('Medical','Medical'):labels[item.target])}</strong><small><span class="mfw-campus-tier" aria-hidden="true">${[1,2,3].map(n=>`<i${n<=tier?' class="is-earned"':''}></i>`).join('')}</span>${esc(level)}</small>${pending?`<span class="mfw-campus-project">${esc(project)}</span>`:''}`;
    marker.setAttribute('aria-label',[labels[item.target],level,item.target==='stadium'?view.capacity+' '+tr('locuri','seats'):value,state,pending?tr('Nivel următor','Next tier')+' '+next:''].filter(Boolean).join(' · '));
    marker.title=marker.getAttribute('aria-label');linkDialog(marker,key,'facility-'+item.target);scene.append(marker);
    if(pending){
     const status=document.createElement('div'),open=document.createElement('button');status.className='mfw-campus-detail-status';status.dataset.campusProject=item.target;open.type='button';open.className='r23-btn';open.textContent=tr('Deschide proiectul','Open project');
     const text=document.createElement('span');text.textContent=state+' · '+level+' → '+next;status.append(text,open);row.append(status);
     detailLinks.push({button:open,key:'club:r259:projects',origin:'project-'+item.target});
    }
    const role=item.target==='training'?'coach':item.target==='medical'?'physio':null;
    if(role&&view.advanced.active){
     const staff=view.advanced.staff.find(p=>p.target===role),specialist=role==='coach'?view.advanced.specialist:view.advanced.medical;
     const note=document.createElement('div'),text=document.createElement('span'),open=document.createElement('button');note.className='mfw-campus-detail-staff';note.dataset.campusStaff=item.target;
     const title=document.createElement('strong');title.textContent=role==='coach'?tr('Antrenor asistent','Assistant coach'):tr('Fizioterapeut','Physiotherapist');
     const current=document.createElement('small');current.textContent=staff?.level?[staff.name,tierText(root.MFWClub.visibleLevel(role,staff.level))].filter(Boolean).join(' · '):tr('Post vacant','Vacant');text.append(title,current);
     if(specialist){const specialistName=document.createElement('small');specialistName.textContent=tr('Specialist','Specialist')+': '+specialist.name;text.append(specialistName);}
     open.type='button';open.className='r23-btn';open.textContent=tr('Personal','Staff');note.append(text,open);row.append(note);
     detailLinks.push({button:open,key:'club:r259:staff',origin:'staff-'+item.target});
    }
   }
   for(const h of content.querySelectorAll(':scope > h3'))if(h.textContent===tr('Infrastructură','Facilities'))h.remove();
   if(view.advanced.active){
    const a=view.advanced; // UAT02: one native launcher per register, no duplicate side tabs.
    const launch=(key,title,summary,nodes)=>{
     const box=document.createElement('div'),b=compactButton(title);box.className='mfw-uat02-register';b.classList.add('mfw-campus-action');b.dataset.r259Open=key;b.dataset.campusAction=key;b.dataset.campusLauncher='action-'+key;
     b.innerHTML=`<strong>${esc(title)}</strong><small>${esc(summary)}</small>`;box.append(b);actions.append(box);
     const dialog=registerDialog(compactDialog('club:r259:'+key,title,nodes.filter(Boolean),box,b),b);
     b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-controls',dialog.id);
    };
    const projects=content.querySelector('[data-r259-projects]'),staff=content.querySelector('[data-r259-staff]'),rows=['coach','physio','scout'].map(k=>content.querySelector(`[data-r24121-facility="${k}"]`)).filter(Boolean);
    for(const h of content.querySelectorAll(':scope > h3'))if(h.textContent===tr('Staff','Staff'))h.remove();
    launch('projects',tr('Proiecte','Projects'),a.projects.length+'/2 · '+a.projects.filter(p=>p.ready).length+' '+tr('gata','ready'),[projects]);
    // CPX-06 Staff: one canonical row per role. Move original controls,
    // preserving their domain actions, quotes and disabled reasons.
    const staffLayout=document.createElement('div');staffLayout.dataset.mfwStaffLayout='';
    const register=staff?.querySelector('[data-mfw-cx3-staff-register]');
    for(const row of rows){
     const key=row.dataset.r24121Facility,record=register?.querySelector('[data-mfw-cx3-staff-role="'+key+'"]');
     const facts=row.querySelector(':scope > div'),actions=row.querySelector(':scope > .r25104-invest-actions');
     if(!record||!facts||!actions)continue;
     const current=document.createElement('div');current.className='mfw-staff-current';current.append(...record.childNodes);
     // Keep the actual current record plus the next tier/quote, not a second title.
     facts.querySelector(':scope > b')?.remove();facts.classList.add('mfw-staff-next');
     record.classList.add('mfw-staff-role-action','r246-invest-row');record.dataset.r24121Facility=key;
     record.replaceChildren(current,facts,actions);row.remove();
    }
    staff?.querySelector(':scope > h3')?.remove();
    staffLayout.append(...rows.filter(r=>r.parentNode),...(staff?[staff]:[]));
    if(s.basicEdition===1)mountStaffSort(register);
    launch('staff',tr('Personal','Staff'),a.staff.filter(p=>p.level).length+'/3 '+tr('posturi ocupate','roles filled'),[staffLayout]);
    side.append(actions);
    if(trigger){const note=document.createElement('small');note.className='r259-campus-note';note.textContent=a.projects.length+'/2 '+tr('proiecte','projects')+' · '+a.projects.filter(p=>p.ready).length+' '+tr('gata','ready');trigger.append(note);}
   }
   for(const link of detailLinks)linkDialog(link.button,link.key,link.origin);
   const arenaKey='club:facility:stadium',arena=nativeDialogs.get(arenaKey);
   if(arena&&view.ticketBase!==undefined&&view.services){
    root.MFWStadium.mount(arena,s,view,{tr,esc,euro,commit,
     section:compactOpen===arenaKey?compactTabs.get('dev04'):null,
     remember:k=>compactTabs.set('dev04',k)});
   }
   if(s.basicEdition===1&&view.advanced.active){
    layout.dataset.mfwCampusCx='';side.dataset.mfwCampusRail='';
    const remaining=[...content.childNodes];
    if(remaining.some(n=>n.nodeType===1)){
     const box=document.createElement('div'),b=compactButton(tr('Info','Info'));box.className='mfw-uat02-register';b.classList.add('mfw-campus-action');b.dataset.mfwCampusInfo='';
     b.setAttribute('aria-label',tr('Situație campus și beneficii','Campus status and benefits'));box.append(b);actions.append(box);
     compactDialog('club:campus-info',tr('Situație campus','Campus status'),remaining,box,b);
    }
    for(const b of facilities.querySelectorAll('.mfw-cx3-campus-row')){const label=b.textContent.trim();b.title=label;b.setAttribute('aria-label',label);}
    side.append(facilities);
   }else side.append(facilities,...content.childNodes);
   layout.classList.add('mfw-cx3-campus');layout.append(map,side);content.append(layout);
   campusImpact(s,view,dev,nativeDialogs);
  }
 }
}
function compactJump(id){const el=panel.querySelector('#'+id);if(!el)return false;const d=el.querySelector(':scope > .r24112-dialog');if(d){d._mfwOpen?.();return true;}return false;}

function focusControl(control){if(!control)return;if(control.hasAttribute('data-r24104-squad-sort')){const view=panel.querySelector('[data-mfw-sqx-view][aria-pressed=true]');if(view){view.focus({preventScroll:true});return;}}const target=control.classList.contains('r251031-native-select')?control.nextElementSibling:control;root.MFWWorkspace?.reveal(target);const shortcut=target?.closest('[data-mfw128-filter-source]')?.parentElement.querySelector('[data-mfw128-shortcut=filters]');if(shortcut?.getClientRects().length&&!target?.getClientRects().length)shortcut.focus({preventScroll:true});else target?.focus({preventScroll:true});}
function compactSelectors(scope=panel){
 for(const select of scope.querySelectorAll('select:not([multiple])')){
  const live=select.closest(".mfw-lb-plan");
  if(select.dataset.r251031Native!==undefined||select.hidden||select.classList.contains('r251031-native-select')||select.size>1)continue;
  const isMarket=select.classList.contains('r24114-market-select');
  const button=document.createElement('button');button.type='button';button.className='r23-btn r251031-picker-trigger'+(isMarket?' r251031-market-trigger':'');
  const label=select.getAttribute('aria-label')||(select.closest('label')||(select.id?select.labels?.[0]:null))?.firstChild?.textContent?.trim()||select.title||tr('Alege opțiunea','Choose option');
  button.setAttribute('aria-label',label);button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded','false');
  const caption=document.createElement('span'),chevron=document.createElement('span');chevron.textContent='▾';chevron.setAttribute('aria-hidden','true');button.append(caption,chevron);
  function sync(){caption.textContent=select.selectedOptions[0]?.textContent||tr('Alege','Choose');button.disabled=select.disabled;button.setAttribute('aria-label',label+': '+caption.textContent);}
  sync();select._mfwSyncPicker=sync;select.after(button);select.classList.add('r251031-native-select');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
  select.hidden=true;
  select.addEventListener('click',e=>e.preventDefault());
  if(live)button.classList.add('mfw-live-choice');
  select.addEventListener('change',sync);
  button.addEventListener('click',()=>{
   if(select.disabled)return;
   const d=document.createElement('dialog');d.className='r251031-picker mfw-live-options';
   d.dataset.choiceSize=String(select.options.length);
   if(select.options.length>6)d.className+=' mfw-choice-list';
   if(select.options.length>12)d.className+=' mfw-choice-search';d.setAttribute('aria-label',label);
   const header=document.createElement('header'),h=document.createElement('h2'),back=document.createElement('button');h.textContent=label;back.className='r23-btn';back.type='button';back.textContent=tr('Închide','Close');header.append(h,back);d.append(header);
   const grid=document.createElement('div');grid.className='r251031-picker-grid';const opts=[...select.options];
   const normalize=value=>value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase();
   const renderOptions=(query='')=>{
    grid.replaceChildren();
    const term=normalize(query);
    for(const o of opts){if(term&&!normalize(o.textContent).includes(term))continue;const b=document.createElement('button');b.type='button';b.className='r23-btn r251031-option';b.disabled=o.disabled||!!o.closest('optgroup')?.disabled;b.textContent=o.textContent;b.setAttribute('aria-pressed',String(o.selected));b.addEventListener('click',()=>{const changed=select.value!==o.value;d.close();if(changed){select.value=o.value;select.dispatchEvent(new Event('input',{bubbles:true}));if(select.isConnected)select.dispatchEvent(new Event('change',{bubbles:true}));}});grid.append(b);}if(!grid.children.length){const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent=tr('Nicio opțiune','No options');grid.append(msg);}
    grid.scrollTop=0;
   };
   if(opts.length>12){const search=document.createElement('input');search.type='search';search.placeholder=tr('Caută…','Search…');search.setAttribute('aria-label',tr('Caută în opțiuni','Search choices'));search.setAttribute('aria-label',search.placeholder);search.addEventListener('input',()=>renderOptions(search.value));d.append(search);}
   renderOptions();d.append(grid);panel.append(d);back.addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});d.addEventListener('close',()=>{d.remove();button.setAttribute('aria-expanded','false');if(button.isConnected)button.focus({preventScroll:true});});button.setAttribute('aria-expanded','true');back.setAttribute('autofocus','');
   d.showModal();
   const chosen=grid.querySelector('[aria-pressed=true]:not(:disabled)')||grid.querySelector('button:not(:disabled)');
   (chosen||back).focus({preventScroll:true});
   chosen?.scrollIntoView({block:'nearest',inline:'nearest'});

  });
 }
}
function reopenCompact(){
 // Reopen the current object after a command or filter redraw, unless its object disappeared.
 const screen=panel.querySelector('.r2482-screen');if(!screen)return;
 if(compactOpen){const d=[...screen.querySelectorAll('.r24112-dialog')].find(x=>x.dataset.r24112Key===compactOpen);if(d){if(d._mfwInlineReveal){d._mfwInlineReveal();return;}root.MFWWorkspace?.reveal(d);const chain=[];for(let parent=d.parentElement.closest('.r24112-dialog');parent;parent=parent.parentElement.closest('.r24112-dialog'))chain.unshift(parent);for(const parent of [...chain,d])if(!parent.open)parent.showModal();}else compactOpen=null;}
}
// Reuse expensive identical projections only during a single synchronous paint.
// Cache detached JSON; callers still receive independent values. Outside paint,
// use the original validated query. Nothing is retained across commands or tabs.
let paintReads=null;
function readView(s,name,params={}){
 const cached=paintReads;
 if(!cached||cached.state!==s)return store.view(s,name,params);
 // Only the Club/Squad composite screens need multiple independently
 // validated models. A short-lived owned snapshot amortizes that work.
 const get=cached.batch?(cached.reader??=store.snapshotView(s)):((n,p)=>store.view(s,n,p));
 if(!['club','briefing','management'].includes(name))return get(name,params);
 const key=JSON.stringify([name,params]);
 if(cached.values.has(key))return JSON.parse(cached.values.get(key));
 const value=get(name,params);cached.values.set(key,JSON.stringify(value));return value;
}
function render(opened=null){if(!active||flowBusy)return;const previous=paintReads;paintReads={state:current?.state,values:new Map(),batch:tab==='club'||tab==='squad',reader:null};
 if(tab==='home'&&opened?.initial&&opened.state===current?.state&&opened.raw===current.raw)
  paintReads.values.set(JSON.stringify(['briefing',{}]),JSON.stringify(opened.initial));
 try{return renderPanel();}finally{paintReads=previous;}}
function renderPanel(){if(!active)return;stopSpatialPlayback();const activeFocus=document.activeElement,focused=activeFocus?.matches('.r251031-picker-trigger')?activeFocus.previousElementSibling:activeFocus;nativeTacticsFocus=focused&&panel.contains(focused)?focused.matches('[data-r23-formation]')?'formation':focused.matches('[data-r23-xi]')?focused.dataset.r23Xi:null:null;root.MFWWorkspace?.rememberScroll(panel);ax15CaptureList();const oldTab=panel.querySelector('.r2482-screen')?.dataset.r2482Screen;const oldYouth=oldTab===tab&&tab==='club'?panel.querySelector('.mfw-rule3-player-scroll'):null;const youthScroll=oldYouth?.scrollTop||0;const youthOpen=new Set([...(oldYouth?.querySelectorAll('[data-mfw-rule3-player][open]')||[])].map(e=>e.dataset.mfwRule3Player));const openedProfiles=new Set([...panel.querySelectorAll('[data-r24104-profile][open]')].map(e=>e.dataset.r24104Profile));const openedTraining=new Set([...panel.querySelectorAll('[data-r24-player][open]')].map(e=>e.dataset.r24Player));const inboxOpen=panel.querySelector('[data-r247d-inbox] details')?.open;const xiOpen=panel.querySelector(".r23-xi-details")?.open,subOpen=panel.querySelector(".r23-sub-details")?.open;const s=current?.state;const err=error?`<p role="alert" class="r23-error">${esc(error())}</p>`:'';let content='';
 if(s&&!loadFailed&&(tab==='manager'||(s.coaching&&s.coaching.current?.club!==C.USER&&tab!=='manage'))){
  panel.classList.add('r2482-career');if(s.coaching?.live){
   jobTouchline(s);
   if(err)panel.insertAdjacentHTML('afterbegin',err);
   return;
  }
  if(jobOffice?.state!==s)jobOffice=null;
  if(jobOffice){panel.innerHTML=err+(jobOffice.mode==='campus'?jobCampusPanel(jobOffice):officePanel(jobOffice));return;}
  if(jobDraft?.state!==s)jobDraft=null;
  if(clubPage?.state!==s)clubPage=null;
  if(clubPage?.page==='offer'){panel.innerHTML=err+clubPage.html;return;}
  if(clubPage?.page==='dynasty'){panel.innerHTML=err+dynastyPanel(s,clubPage.section);return;}
  if(clubPage?.page==='profile'){panel.innerHTML=managerProfilePanel(s,clubPage.person);return;}
  const activeJob=s.coaching?.current;
  const home=activeJob&&activeJob.club!==C.USER&&clubPage?.page!=='desk';
  panel.innerHTML=err+(jobDraft?jobRoster(jobDraft):home?clubHome(s,clubPage?.page):managerDesk(s));return;
 }
 if(loadFailed){content=notice(tr('Nu se creează o altă carieră peste o salvare indisponibilă. Poți exporta copia brută dacă este citibilă.','No new career will overwrite an unavailable save. You can export the raw copy if it can be read.'))+(current?.raw!==null?button('export',tr('Exportă copia brută','Export raw copy'))+manageSave(true):'');}else if(!s){content=tab==='manage'?restoreView():founderView();}else{const u=C.user(s),heading=tab==='manage'?`<div class="r23-identity">${crest(u.name,s.color,true,s.identity)}<div><h1>${esc(u.name)}</h1><small>${esc(s.manager)} · ${esc(countryLabel(countryOf(s)))}</small></div></div>`:careerHeader(s);const tabs=navigation(s);let body='';if(tab==='manage')body='';else if(tab==='home')body=dashboard(s);else if(tab==='finance')body=financesView(s);else if(tab==='messages')body=messagesPanel(s);else if(tab==='squad')body=sectionLinks([['r24101-players',tr('Jucători','Players')],...(s.squad?[['r24101-training',tr('Antrenament','Training')]]:[]),...(s.clubBasic?[['r24101-tools',tr('Căpitan și delegare','Captain & delegation')]]:[])])+squad(s)+managerTools(s);else if(tab==='market')body=marketPanel(s);else if(tab==='table'&&s.competitionBasic)body=competitionCenter(s);else if(tab==='table')body=sectionLinks([['r24101-table',tr('Clasament','Table')],['r24101-calendar',tr('Calendar','Schedule')],['r24106-history',tr('Istoric','History')],...(s.competitionBasic?[['r24106-explore',tr('Explorează','Explore')]]:[]),...(s.marketTerms?[['r24101-registration',tr('Înscrieri','Registration')]]:[])])+table(s)+calendarPanel(s)+cupBoard(s)+registrationPanel(s)+history(s)+cupHistory(s)+competitionExplorer(s);else if(tab==='club')body=clubPanel(s);else if(cupActive(s))body=cupPanel(s);else if(s.phase==='ready')body=ready(s);else if(['live','half'].includes(s.phase))body=live(s);else if(s.phase==='report')body=report(s,button('next',C.marketTime(s)?tr('Alege ziua','Choose day'):careerProgress(s).label,true,'data-mfw-progress-primary'))+(s.match?matchFeedback(s):'')+status(s);else body=seasonEnd(s);if(tab==='match'){
 const match=cupActive(s)?.match||s.match;
 const finalBoard=match?.spatialVersion===1&&M.minute(match)===90;
 body=basicUpgrade(s)+body+(finalBoard?'':flowHistory(s))+((s.phase!=='ready'||cupActive(s))?managerBriefing(s):'');}content=tab==='manage'?manageSave(false):`<div class="r2482-shell r24130-shell" data-mfw-visual="1" data-mfw-visual-section="${tab}">${heading}${tabs}<div class="r2482-screen" tabindex="-1" data-r2482-screen="${tab}">${body}</div><div class="r23-footer">${button('export',tr('Exportă cariera','Export career'))}</div>${careerFlowMarkup(s)}</div>`;}
 document.body.classList.toggle('r2411-founding',!s&&!loadFailed&&tab!=='manage');panel.classList.toggle('r2411-founding',!s&&!loadFailed&&tab!=='manage');panel.classList.toggle('r2482-career',!!s&&!loadFailed&&tab!=='manage');panel.innerHTML=`${s&&!loadFailed&&tab!=='manage'?'':`<div class="r23-top">${button('close',tr('← Meniu principal','← Main menu'))}<span class="r2482-brand"><span class="r251042-full-brand">${esc(BRAND)}</span><small>${tr('CARIERA','CAREER')} ${slotId}</small></span></div>`}${err}${content}`;if(inboxOpen&&panel.querySelector('[data-r247d-inbox] details'))panel.querySelector('[data-r247d-inbox] details').open=true;if(xiOpen&&panel.querySelector(".r23-xi-details"))panel.querySelector(".r23-xi-details").open=true;if(subOpen&&panel.querySelector(".r23-sub-details"))panel.querySelector(".r23-sub-details").open=true;for(const d of panel.querySelectorAll('[data-r24104-profile]'))if(openedProfiles.has(d.dataset.r24104Profile))d.open=true;for(const d of panel.querySelectorAll('[data-r24-player]'))if(openedTraining.has(d.dataset.r24Player))d.open=true;syncMatchDraft();automaticAdvancedUI(s);compactLayout();nativeShell();compactSelectors();root.MFWWorkspace?.enhance(panel);root.MFWAdaptive?.applyPanel(panel);reopenCompact();cpxShowDecisionReceipt();if(tab==='match')mountSpatial(s);else spatialPending=null;ax15RestoreList();if(oldYouth){const list=panel.querySelector('.mfw-rule3-player-scroll');if(list){for(const d of list.querySelectorAll('[data-mfw-rule3-player]'))if(youthOpen.has(d.dataset.mfwRule3Player))d.open=true;list.scrollTop=youthScroll;}}
}
async function open(id,section='home'){if(storageBusy||active||!storageReady)return;assistantChoice='auto';competitionCenterState=competitionHome();root.MFWWorkspace?.reset();nativeHistory=[];compactOpen=null;compactTabs.clear();nativeTactics.clear();nativeTacticsFocus=null;ax15ListPositions.clear();slotId=id;trxHeaderOrders.clear();store=L.forCurrentSlot(adapter,id);session++;founder=newFounder();founderStep='identity';kitEditor='home';panel.innerHTML='';const opened=load(section==='home');active=true;if(section!=='manage')await ensureAdvanced();tab=section==='home'?resumeTab(current?.state):section;draftPlan=null;draftSubs={};draftXI=null;draftDuties={};draftMarket={};draftYears={};marketFilter='all';marketView='all';scoutClub=null;scoutRole='all';marketSort='gain';ax05Goal='all';squadFilter='all';squadSort='position';calendarAll=false;exploreCountry=null;exploreSeason=null;exploreTier=null;document.body.classList.add('r23-active');panel.hidden=false;document.querySelector('.skipGameContent')?.setAttribute('href','#r23-panel');render(opened);panel.focus();root.scrollTo(0,0);}
function close(){if(storageBusy||flowBusy)return;clubPage=null;jobOffice=null;jobCoach=null;jobDraft=null;flowReceipt=null;cpxDecisionReceipt=null;stopSpatialPlayback();spatialPending=null;spatialFocus=false;root.MFWWorkspace?.reset();for(const d of panel.querySelectorAll('dialog[open]'))d.close();nativeHistory=[];compactOpen=null;compactTabs.clear();nativeTactics.clear();nativeTacticsFocus=null;ax15ListPositions.clear();session++;active=false;panel.hidden=true;panel.replaceChildren();current=null;store=null;draftPlan=null;draftSubs={};draftXI=null;draftDuties={};draftMarket={};draftYears={};document.body.classList.remove('r23-active','r2411-founding');document.querySelector('.skipGameContent')?.setAttribute('href','#r23-entry');entryText();entry.querySelector(`[data-r23-slot="${slotId}"]`)?.focus({preventScroll:true});root.scrollTo(0,0);}
// GSCM-04: present existing cash and forecast in three plain-language states.
// The reserve remains optional. No extra ledger, gate, formula or saved setting.
function financialHealth(f,out=null){
 const dueGap=Math.max(0,f.reserve-f.balance-f.periodIncome),futureGap=Math.max(0,out?.shortfall||0),arrears=(f.operationsArrears||0)+(f.wageArrears||0),below=f.balance<f.reserve||!!out&&out.low<f.reserve;
 return {state:dueGap||futureGap?'risk':arrears||below?'caution':'stable',dueGap,futureGap,arrears,below};
}
function financialHealthLabel(h){return h.state==='risk'?tr('Risc de deficit','Shortfall risk'):h.state==='caution'?tr('Atenție','Caution'):tr('Situație stabilă','Stable');}
// CPX-04: immediate feedback only from successfully saved management decisions.
let cpxDecisionReceipt=null;
const cpxDecisionTypes=new Set(['market-accept','market-buy','market-free','market-sell','market-loan','market-sign','market-confirm','club-invest','club-complete','club-downsize','club-sponsor','staff-contract','renew-contract','renew-expiring','academy-promote','scout-order','player-talk','squad-training','player-training','training-week','training-preset','team-intensity','player-intensity']);
function cpxDecisionSnapshot(s,action){
 if(!s?.basicEdition||!cpxDecisionTypes.has(action.type))return null;
 const f=C.finance(s),players=C.user(s).players.map(p=>({id:p.id,name:p.name,ovr:M.quality(p)}));
 const club=action.type.startsWith('club-')||action.type==='staff-contract'?C.clubBasic(s):null;
 const q=s.squad,training=['squad-training','player-training','training-week','training-preset','team-intensity','player-intensity'].includes(action.type)?C.squad(s):null;
 const member=q?.players?.[action.id];
 const contracts=['renew-contract','renew-expiring'].includes(action.type)?players.flatMap(p=>Number.isSafeInteger(q?.players?.[p.id]?.expires)?[{id:p.id,name:p.name,expires:q.players[p.id].expires}]:[]):[];
 return {contracts,cash:f?.balance??null,net:f?f.periodIncome-f.periodExpense:null,players,capacity:club?.capacity??null,levels:{...club?.levels},projects:(club?.advanced?.projects||[]).map(p=>({id:p.id,target:p.target,remaining:p.remaining})),completed:(club?.advanced?.history||[]).map(p=>({id:p.id,target:p.target})),morale:action.type==='player-talk'&&Number.isFinite(member?.morale)?{id:action.id,value:member.morale}:null,training:training?JSON.stringify([training.teamFocus,training.trainingEvolution?.week,training.dynamics?.intensity,training.players?.[action.id]?.focus,training.dynamics?.players?.[action.id]?.selection]):null};
}
function cpxDecisionEffects(before,after){
 if(!before||!after)return [];
 const effects=[],add=(kind,value)=>effects.push({kind,...value}),changed=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&a!==b;
 const oldPlayers=new Set(before.players.map(p=>p.id)),newPlayers=new Set(after.players.map(p=>p.id));
 const arrived=after.players.filter(p=>!oldPlayers.has(p.id)),departed=before.players.filter(p=>!newPlayers.has(p.id));
 if(arrived.length||departed.length)add('roster',{arrived,departed});
 const oldProjects=new Set(before.projects.map(p=>p.id)),oldCompleted=new Set(before.completed.map(p=>p.id));
 const ordered=after.projects.filter(p=>!oldProjects.has(p.id)),finished=after.completed.filter(p=>!oldCompleted.has(p.id));
 for(const p of ordered)add('ordered',{target:p.target,remaining:p.remaining});
 for(const p of finished)add('completed',{target:p.target});
 if(changed(before.capacity,after.capacity))add('capacity',{from:before.capacity,to:after.capacity});
 else for(const [target,to] of Object.entries(after.levels))if(changed(before.levels[target],to)&&!finished.some(p=>p.target===target))add('level',{target,from:before.levels[target],to});
 if(before.morale&&after.morale&&before.morale.id===after.morale.id&&changed(before.morale.value,after.morale.value))add('morale',{name:after.players.find(p=>p.id===after.morale.id)?.name||'',from:before.morale.value,to:after.morale.value});
 const oldContracts=new Map((before.contracts||[]).map(p=>[p.id,p]));
 for(const p of after.contracts||[]){const old=oldContracts.get(p.id);if(old&&changed(old.expires,p.expires))add('contract',{name:p.name,from:old.expires,to:p.expires});}
 if(changed(before.cash,after.cash))add('cash',{delta:after.cash-before.cash,to:after.cash});
 if(changed(before.net,after.net))add('net',{delta:after.net-before.net,to:after.net});
 if(before.training!==null&&after.training!==null&&before.training!==after.training)add('training',{});
 return effects;
}
function cpxDecisionCopy(e){
 const money=n=>(n<0?'−':'+')+euro(Math.abs(n));
 if(e.kind==='roster')return [...e.arrived.map(p=>tr('Intrare: ','In: ')+C.playerDisplayName(p.name)+' ('+p.ovr+' OVR)'),...e.departed.map(p=>tr('Ieșire: ','Out: ')+C.playerDisplayName(p.name))].join(' / ');
 if(e.kind==='ordered')return tr('Comandat: ','Ordered: ')+cpxFacilityName(e.target)+' · '+e.remaining+' '+tr('zile rămase','days left');
 if(e.kind==='completed')return tr('Finalizat: ','Completed: ')+cpxFacilityName(e.target);
 if(e.kind==='capacity')return tr('Locuri: ','Seats: ')+e.from+' → '+e.to;
 if(e.kind==='level')return cpxFacilityName(e.target)+' '+e.from+' → '+e.to;
 if(e.kind==='morale')return C.playerDisplayName(e.name)+' · '+tr('Moral: ','Morale: ')+e.from+'% → '+e.to+'%';
 if(e.kind==='contract')return C.playerDisplayName(e.name)+' · '+tr('Contract: S','Contract: S')+e.from+' → S'+e.to;
 if(e.kind==='cash')return tr('Sold: ','Cash: ')+money(e.delta);
 if(e.kind==='net')return tr('Net estimat / 30 zile: ','Est. net / 30 days: ')+money(e.delta);
 return tr('Plan actualizat; efectele apar la sesiunile viitoare.','Plan updated; effects follow in future sessions.');
}
function cpxReadDecision(s,action){try{return cpxDecisionSnapshot(s,action);}catch(_){return null;}}
function cpxCaptureDecision(before,action){
 cpxDecisionReceipt=null;
 try{
  const effects=cpxDecisionEffects(before,cpxReadDecision(current.state,action));
  if(effects.length)cpxDecisionReceipt={state:current.state,session,tab,effects};
 }catch(_){/* Optional feedback cannot turn a committed action into a failure. */}
}
// CPX-06D: confirmations belong to the active content, never to the
// academy's intrinsic-width navigation header or its grid track sizing.
function cpxMountReceipt(screen,host,heading,note){
 if(host){
  // A receipt must not displace the navigation rail in a two-column dialog.
  const page=host.querySelector?.(':scope > .r251032-pages-body > .r251032-page:not([hidden])');
  (page||host).prepend(note);return true;
 }
 const academy=screen.querySelector('#r252-academy .mfw-rule3-academy-tabs');
 if(academy&&academy.getClientRects().length){
  const active=academy.querySelector(':scope > .r251032-pages-body > .r251032-page:not([hidden])');
  if(active){
   const scroll=active.querySelector('.mfw-rule3-player-scroll');
   (scroll||active).prepend(note);return true;
  }
 }
 if(heading){heading.after(note);return true;}
 return false;
}
function cpxShowDecisionReceipt(){
 try{
  const r=cpxDecisionReceipt;if(!r||r.state!==current?.state||r.session!==session||r.tab!==tab||error||stale)return;
  const screen=panel.querySelector('.r2482-screen');if(!screen)return;
  const dialogs=[...screen.querySelectorAll('dialog[open]')],dialog=dialogs.find(d=>d.dataset.r24112Key===compactOpen)||document.activeElement?.closest('dialog[open]')||dialogs.at(-1),host=dialog?.querySelector(':scope > .r24112-dialog-content');
  const h=[...screen.querySelectorAll('h2,h3')].find(e=>e.getClientRects().length&&!e.closest('dialog:not([open])'));
  if(!host&&!h)return;
  const note=document.createElement('p');note.className='r23-note mfw-cpx-receipt';note.dataset.cpxReceipt='saved';note.setAttribute('role','status');
  const label=tr('Salvat: ','Saved: '),lines=r.effects.map(cpxDecisionCopy);
  note.textContent=label+lines.slice(0,3).join(' · ');note.title=label+lines.join(' · ');
  note.style.cssText='margin:2px 0;max-width:100%;font-size:0.78rem;line-height:1.2;overflow-wrap:anywhere;';note.setAttribute('aria-label',note.title);
  cpxMountReceipt(screen,host,h,note);
 }catch(_){/* A receipt is supplementary; navigation must remain available. */}
}
function financialDecisionText(f,out=null){
 const h=financialHealth(f,out),status=financialHealthLabel(h),cash=euro(f.balance);
 const advice=h.dueGap?tr('Lipsesc '+euro(h.dueGap)+' pentru următoarele plăți.','Short by '+euro(h.dueGap)+' at the next due date.'):h.futureGap?tr('Deficit posibil în sezon: '+euro(h.futureGap)+'.','Possible season shortfall: '+euro(h.futureGap)+'.'):h.arrears?tr('Există restanțe de '+euro(h.arrears)+'.','Outstanding bills: '+euro(h.arrears)+'.'):h.below?tr('Rezervă redusă; poți continua.','Low reserve; you may continue.'):tr('Plățile sunt acoperite în scenariul actual.','Payments are covered in the current scenario.');
 return tr('Risc financiar: '+status+'. Sold după decizie: '+cash+'. ','Financial risk: '+status+'. Cash after decision: '+cash+'. ')+advice;
}
function financialDecisionQuestion(question,f,before,out,prior,investmentAdvice){
 const reserveWorsens=f.balance<f.reserve&&(f.balance<before.balance||f.reserve-f.balance>before.reserve-before.balance);
 const forecastWorsens=out&&prior&&(out.shortfall>prior.shortfall||out.closing<0&&out.closing<prior.closing||Math.max(0,f.reserve-out.low)>Math.max(0,before.reserve-prior.low));
 if(!reserveWorsens&&!forecastWorsens&&!(investmentAdvice&&out))return question;
 const extra=investmentAdvice&&Number.isFinite(out?.pendingCosts)&&out.pendingCosts>0?tr(' Întreținere suplimentară estimată până la finalul sezonului: ',' Extra upkeep for pending projects through season end: ')+euro(out.pendingCosts)+'.':'';
 return (question||tr('Confirmi decizia?','Confirm this decision?'))+'\n'+financialDecisionText(f,out)+extra;
}
// CX-D01. A top-level modal can sit above a player or campus dialog without
// destroying its form, scroll position or focus. Never interpret copy as HTML.
let decisionOpen=false;
function askDecision(title,question,acceptLabel){
 if(decisionOpen)return Promise.resolve(false);
 const d=document.createElement('dialog'),heading=document.createElement('h2'),copy=document.createElement('div');
 const actions=document.createElement('div'),cancel=document.createElement('button'),accept=document.createElement('button');
 d.dataset.mfwDecision='';d.dataset.mfwDensitySkip='';
 heading.id='mfw-decision-title';heading.textContent=title;
 copy.id='mfw-decision-copy';copy.tabIndex=0;
 d.setAttribute('aria-labelledby',heading.id);d.setAttribute('aria-describedby',copy.id);
 for(const line of question.split('\n').filter(Boolean)){
  const row=document.createElement('p');row.textContent=line;
  if(line.startsWith(tr('Risc financiar:', 'Financial risk:')))row.dataset.mfwForecast='';
  copy.append(row);
 }
 cancel.type=accept.type='button';cancel.dataset.decisionCancel='';accept.dataset.decisionAccept='';
 cancel.textContent=tr('Anulează','Cancel');cancel.autofocus=true;
 accept.textContent=acceptLabel||tr('Confirmă','Confirm');
 actions.append(cancel,accept);d.append(heading,copy,actions);
 const previous=document.activeElement;
 decisionOpen=true;
 return new Promise(resolve=>{
  let settled=false;
  function finish(ok){
   if(settled)return;
   settled=true;
   if(d.open)d.close();
   d.remove();decisionOpen=false;
   if(previous?.isConnected)previous.focus({preventScroll:true});
   resolve(ok);
  }
  cancel.onclick=()=>finish(false);accept.onclick=()=>finish(true);
  d.oncancel=e=>{e.preventDefault();finish(false);};
  d.onclose=()=>finish(false);
  try{document.body.append(d);d.showModal();}catch(_){finish(false);}
 });
}
root.MFWConfirmUpdate=message=>askDecision(tr('Actualizare MFW','MFW update'),message,tr('Actualizează','Update'));
function decisionTitle(a){
 if(a.type==='dynasty-promise')return tr('Confirmă promisiunea','Confirm promise');
 if(a.type==='dynasty-nominate'||a.type==='dynasty-cancel')return tr('Succesiune','Succession');
 if(a.type==='manager-trade'&&a.direct)return a.buy?tr('Confirmă achiziția','Confirm purchase'):tr('Confirmă vânzarea','Confirm sale');
 if(a.type==='manager-trade')return tr('Confirmă schimbul','Confirm exchange');
 if(a.type==='manager-invest')return tr('Confirmă investiția','Confirm investment');
 if(a.type==='manager-renew')return tr('Prelungește contractul','Extend contract');
 if(a.type==='manager-extend')return tr('Contract de manager','Manager contract');
 if(a.type==='manager-sign')return tr('Acceptă oferta','Accept offer');
 if(a.type==='manager-resign')return tr('Demisie','Resign');
 if(a.task==='campus')return tr('Delegare campus','Delegate campus');
 if(a.task==='staff')return tr('Delegare personal','Delegate staff');
 if(a.task==='contracts')return tr('Delegare contracte','Delegate contracts');
 if(a.type==='season')return tr('Începe sezonul ','Start season ')+(C.seasonNumber(current.state)+1);
 if(a.type==='club-invest')return tr('Investiție · ','Investment · ')+cpxFacilityName(a.target);
 if(a.type==='club-community')return tr('Program pentru suporteri','Supporter programme');
 if(a.type==='club-partners')return tr('Locuri pentru parteneri','Partner seats');
 if(a.type==='club-sponsor')return tr('Contract de sponsorizare','Sponsorship contract');
 if(a.type==='club-complete')return tr('Finalizează proiectul','Complete project');
 if(a.type==='club-downsize')return tr('Reducere · ','Downsize · ')+cpxFacilityName(a.target);
 if(a.type==='staff-contract')return tr('Contract de personal','Staff contract');
 if(a.type.startsWith('renew-'))return tr('Prelungire contract','Contract renewal');
 if(a.type==='academy-promote')return tr('Promovare la prima echipă','First-team promotion');
 if(a.type.startsWith('market-'))return tr('Transferuri','Transfers');
 return tr('Confirmă decizia','Confirm decision');
}
function decisionTerms(a,preview,fallback){
 const event=preview.clubBasic?.events.at(-1);
 if(a.type==='staff-contract'&&event?.kind==='staff-contract')
  return event.name+' · '+tr('Taxă de semnare ','Signing fee ')+euro(event.fee)+'\n'+tr('Salariu ','Wage ')+euro(event.wage)+tr(' / 30 zile · până la ',' / 30 days · until ')+sportingDate(event.endDay);
 if(a.type==='club-invest'&&a.funding){
  const q=root.MFWClub.fundingSchedule(preview).at(-1),loan=a.funding==='credit';
  const warning=preview.clubBasic.events.filter(e=>e.kind==='funding').length===1?
   tr('Exportă o copie înainte de prima finanțare. Versiunile anterioare nu pot deschide salvarea.','Export a backup before first financing. Older versions cannot open this save.')+'\n':'';
  return warning+tr('Investiție ','Investment ')+euro(event.cost)+' · '+tr('Din buget ','From cash ')+euro(event.cost-q.amount)+'\n'+
   (loan?tr('Credit ','Loan ')+euro(q.amount)+tr(' · Dobândă totală 8% ',' · Total interest 8% ')+euro(q.interest)+tr(' · Total de rambursat ',' · Total repayment ')+euro(q.total):
    tr('Avans reținut din plățile fixe ale sponsorului ','Advance deducted from fixed sponsor payments ')+euro(q.amount))+'\n'+
   q.count+tr(' scadențe la 30 de zile · prima ',' payments every 30 days · first ')+euro(root.MFWClub.fundingDue(q,q.first))+' · '+sportingDate(q.first)+' → '+sportingDate(q.last);
 }
 if(a.type==='club-invest'&&event?.target===a.target&&Number.isFinite(event.cost))
  return tr('Cost ','Cost ')+euro(event.cost)+(event.dueDay?tr(' · Finalizare ',' · Completion ')+sportingDate(event.dueDay):'');
 if(a.type==='club-sponsor')return sponsorName(a.plan);
 return fallback;
}
async function commit(action,confirmation){if(storageBusy||decisionOpen)return false;try{assertWritable();let question=confirmation;if(action.type==='season'&&C.calendarUpgradeAvailable(current.state)){action={...action,calendarUpgrade:5};question=tr('Din sezonul următor se aplică noul calendar mondial. Istoricul rămâne neschimbat. Versiunile vechi ale jocului nu pot deschide noua salvare; exportă o copie înainte de continuare. Continui?','The next season adopts the synchronized world calendar. Your history stays unchanged. Older game versions cannot open the new save; export a backup before continuing. Continue?')+(question?'\n'+question:'');}if(action.type==='season'&&current.state.dynasty?.pending){
 const p=current.state.dynasty.pending;
 question=(question?question+'\n':'')+p.name+' · '+dynastyRole(p.role)+tr(' preia clubul în S',' takes charge in S')+(C.seasonNumber(current.state)+1)+tr('. Confirmi predarea?','. Confirm handover?');
}
const investmentAdvice=['club-invest','club-complete','club-sponsor'].includes(action.type)&&root.MFWClub.ruleOf3Boundary(current.state);if(current.state.finance&&['market-accept','market-buy','market-free','market-sell','market-loan','market-sign','market-confirm','club-invest','club-complete','club-sponsor','staff-contract','renew-contract','renew-expiring','academy-promote','scout-order'].includes(action.type)){const preview=C.command(current.state,action),f=C.finance(preview),before=C.finance(current.state);if(action.type==='market-accept'){const d=preview.marketBasic.deals.at(-1);question=d.kind==='sale'?tr('Confirmi vânzarea lui ','Confirm sale of ')+C.playerDisplayName(d.out.name)+' · +'+euro(d.amount)+' · '+d.clubName+'?':tr('Confirmi semnarea lui ','Confirm signing of ')+C.playerDisplayName(d.in.name)+' · '+euro(-d.amount)+' · '+euro(d.terms.wage)+'/30 '+tr('zile · 2 sezoane?','days · 2 seasons?');}const out=C.financeOutlook(preview,investmentAdvice),prior=C.financeOutlook(current.state,investmentAdvice);question=decisionTerms(action,preview,question);question=financialDecisionQuestion(question,f,before,out,prior,investmentAdvice);}if(action.type==='staff-contract'&&String(action.id).startsWith('physio:')&&!root.MFWCalendar.medicalEdition(current.state))question=tr('Primul contract medical extinde formatul salvării. Exportă o copie înainte de semnare; versiunile mai vechi nu pot deschide noua salvare.','The first medical contract extends the save format. Export a backup before signing; older versions cannot open the new save.')+'\n'+(question||'');if(action.type==='club-invest'&&!action.funding&&action.target==='services'&&!root.MFWClub.servicesEdition(current.state))question=tr('Prima investiție în servicii extinde formatul salvării. Exportă o copie înainte de comandă; versiunile mai vechi nu pot deschide noua salvare.','The first services investment extends the save format. Export a backup before ordering; older versions cannot open the new save.')+'\n'+(question||'');if(!action.funding&&['club-invest','club-downsize'].includes(action.type)&&['stadium','academy','training','medical'].includes(action.target)&&root.MFWClub.ruleOf3Boundary(current.state)&&!root.MFWClub.ruleOf3Edition(current.state))question=tr('Prima decizie Rule of 3 extinde formatul salvării. Exportă o copie înainte; versiunile vechi nu pot deschide noua salvare.','The first Rule of 3 decision extends the save format. Export a backup first; older versions cannot open the new save.')+'\n'+(question||'');if(action.type==='club-sponsor'&&action.plan==='attendance'&&!root.MFWClub.attendanceEdition(current.state))question=tr('Primul contract de audiență extinde formatul salvării. Exportă o copie înainte de semnare; versiunile vechi nu pot deschide noua salvare.','The first attendance contract extends the save format. Export a backup before signing; older versions cannot open the new save.')+'\n'+(question||'');
 if(question){
  const opened=session,expected=current.raw,source=store;
  if(!await askDecision(decisionTitle(action),question))return false;
  if(opened!==session||source!==store||!active||storageBusy||flowBusy||expected!==current?.raw)return false;
  assertWritable();
  if(store.raw()!==expected)throw Error('conflict');
 }
 const decisionBefore=cpxReadDecision(current.state,action);current=await durable(()=>store.apply(current.raw,action));cpxCaptureDecision(decisionBefore,action);error='';if(['start','kickoff','advance','finish','next','bye','season','cup-open','cup-kickoff','cup-advance','cup-next','world-next'].includes(action.type)){compactOpen=null;draftPlan=null;draftSubs={};draftXI=null;draftDuties={};draftMarket={};draftYears={};tab='match';}if(['market-accept','market-buy','market-sell','market-free','market-loan','market-sign','market-confirm'].includes(action.type)){draftMarket={};draftYears={};if(action.type==='market-accept')compactOpen=null;}render();return true;}catch(e){spatialPending=null;error=()=>errorLabel(e);const d=panel.querySelector('dialog.r24114-profile-dialog[open]');if(current?.state?.marketAdvanced&&d&&['market-accept','market-buy','market-free','market-sell','market-loan','market-propose','renew-contract'].includes(action.type)){d.querySelector('[data-r256-error]')?.remove();const msg=document.createElement('p');msg.className='r23-error';msg.dataset.r256Error='';msg.setAttribute('role','alert');msg.textContent=error();const target=(action.type==='market-accept'?d.querySelector('.mfw-trx-quick'):null)||d.querySelector('[data-r256-negotiation]')||[...d.querySelectorAll('[data-r256-renew]')].find(x=>x.querySelector('[data-r24-years="'+action.years+'"]'))||d.querySelector('.r24112-dialog-content');target.prepend(msg);msg.scrollIntoView({block:'nearest'});return false;}render();return false;}}
function seasonOutlook(p,reserve,f){const gap=Math.max(0,reserve-p.low),signed=n=>(n<0?'−':'+')+euro(Math.abs(n));return `<section data-r2510-outlook><h3>${tr('Încasări și plăți','Receipts and payments')}</h3><dl class="r24121-money-breakdown"><div><dt>${tr('Încasări realizate în sezon','Actual season receipts')}</dt><dd data-ax06-actual-income>${signed(f.seasonIncome)}</dd></div><div><dt>${tr('Plăți realizate în sezon','Actual season payments')}</dt><dd data-ax06-actual-expense>${signed(-f.seasonExpense)}</dd></div><div><dt>${tr('Sold actual','Current cash')}</dt><dd>${euro(f.balance)}</dd></div><div><dt>${tr('Venituri estimate rămase','Estimated remaining income')}</dt><dd data-uat12-receipts="${p.receipts}">${signed(p.receipts)}</dd></div><div><dt>${tr('Costuri la termen','Scheduled costs')}</dt><dd data-uat12-costs="${p.costs}">${signed(-p.costs)}</dd></div><div><dt>${tr('Sold estimat la final','Estimated closing cash')}</dt><dd data-uat12-closing="${p.closing}">${signed(p.closing)}</dd></div><div data-r25101-headroom><dt>${tr('Marjă estimată înainte de deficit','Estimated room before shortfall')}</dt><dd><b>${euro(Math.max(0,p.low))}</b></dd></div><div data-r25102-reserve-gap data-risk="${gap>0}"><dt>${tr('Diferență estimată sub rezervă','Estimated gap below reserve')}</dt><dd><b>${euro(gap)}</b></dd></div><div><dt>${tr('Deficit maxim estimat','Estimated peak shortfall')}</dt><dd data-uat12-peak="${p.shortfall}">${euro(p.shortfall)}${p.shortfall?' · '+sportingDate(p.lowDay):''}</dd></div></dl>${gap?notice(tr('Soldul minim estimat este sub rezerva recomandată actuală. O marjă pozitivă nu înseamnă neapărat că există rezervă suficientă.','Estimated minimum cash is below the current recommended reserve. Positive cash does not necessarily mean sufficient reserves.')):''}${notice(tr('Marja este soldul minim pozitiv estimat pe calendar, nu un buget garantat. Un transfer sau un proiect poate reduce această marjă.','Room is the estimated minimum positive cash on the calendar, not a guaranteed budget. A transfer or project can reduce it.'))}${notice(tr(`${p.home} meciuri acasă, ${p.dues} scadențe; cerere, capacitate, salarii, sponsor și întreținere actuale. Fără proiecte viitoare, cupe, bonusuri, premii sau transferuri. Nu este o garanție.`,`${p.home} home league matches, ${p.dues} due dates; current demand, capacity, wages, sponsor and upkeep. Excludes future projects, cups, bonuses, prizes and transfers. Not a guarantee.`))}</section>`;}
function ax06FinanceLabels(){return {projectCredit:tr('Credit pentru proiect','Project loan'),sponsorAdvance:tr('Avans de la sponsor','Sponsor advance'),clubInvestment:tr('Investiție în club','Club investment'),sponsorIncome:tr('Sponsorizare','Sponsorship'),sponsorWin:tr('Bonus sponsor · victorie','Sponsor bonus · win'),sponsorAttendance:tr('Bonus sponsor · audiență','Sponsor bonus · attendance'),support:tr('Venit periodic','Periodic income'),operations:tr('Costuri operaționale','Operating costs'),gate:tr('Bilete meci acasă','Home match tickets'),matchdayIncome:tr('Servicii ziua meciului','Matchday services'),leaguePrize:tr('Premiu de sezon','Season prize'),recruitment:tr('Recrutare','Recruitment'),wages:tr('Salarii','Wages'),transferPurchase:tr('Cumpărare fotbalist','Player purchase'),transferSale:tr('Vânzare fotbalist','Player sale'),loanFee:tr('Taxă împrumut','Loan fee'),scouting:tr('Observare','Scouting')};}
function fairPlayNote(p){
 if(!p)return '';
 const label=p.status==='over'?tr('Peste plafon','Over cap'):p.status==='warning'?tr('Atenție','Warning'):tr('În limite','Within cap');
 return notice('Fair Play · '+label+' · '+tr('Salarii / plafon','Wages / cap')+' '+euro(p.payroll)+' / '+euro(p.cap)+' · '+tr('Marjă la 30 zile','Room per 30 days')+' '+euro(p.room)+' · '+tr('Prag orientativ de 70% din distribuția ligii. Poți semna și peste prag.','70% of league income is a guideline. You can sign above it.'));
}
function annualBudgetNote(s){
 const p=s&&C.seasonBudget(s);
 if(!p)return '';
 const signed=(p.net<0?'−':'+')+euro(Math.abs(p.net));
 const title=tr('Sezonul următor','Next season')+' · D'+p.tier;
 const costs=p.credit?tr('Salarii, operare și rate','Wages, operations and instalments'):tr('Salarii și operare','Wages and operations');
 const income=tr('Ligă și încasări acasă','League and home receipts');
 const detail=tr('Estimare cu lotul și cererea actuală, inclusiv întreținerea proiectelor în curs. Fără sponsori viitori, premii sau vânzări.',
  'Estimate at current squad size and demand, including upkeep on pending projects. Excludes future sponsors, prizes and sales.');
 return `<details data-econ11><summary>${title} · ${esc(signed)}</summary><p class="r23-note">${income} ${euro(p.income)} · ${costs} ${euro(p.cost)}</p><p class="r23-note">${detail}</p></details>`;
}
function financePanel(f,forecast=null,s=null){
 const labels=ax06FinanceLabels();
 const commitments=(f.creditDue||f.sponsorDeduction)?root.MFWClub.fundingSchedule(s).filter(q=>q.first<=f.nextDueDay&&q.last>=f.nextDueDay).map(q=>{
  const loan=q.source==='credit';
  return `<div><dt>${loan?tr('Din operațiuni · rata creditului','Of operations · loan instalment'):tr('Reținere din sponsorizare','Sponsor deduction')} · ${tr('până la','until')} ${sportingDate(q.last)}</dt><dd>${euro(root.MFWClub.fundingDue(q,f.nextDueDay))}</dd></div>
   <div><dt>${loan?tr('Rate viitoare, inclusiv cea curentă','Scheduled repayments including current'):tr('Avans de recuperat','Advance remaining')}</dt><dd>${euro(root.MFWClub.fundingLeft(q,s.finance.throughDay))}</dd></div>`;
 }).join(''):'';
 const operations=f.periodOperatingCost??root.MFWFinance.OPERATIONS,wages=Math.max(0,f.periodExpense-operations),arrears=(f.operationsArrears||0)+(f.wageArrears||0),shortfall=Math.max(0,f.reserve-f.balance-f.periodIncome);
 const health=financialHealth(f,forecast),dueStatus=shortfall?tr('Lipsesc ','Short by ')+euro(shortfall)+tr(' la următoarea plată.',' at the next due date.'):health.futureGap?tr('Deficit posibil în sezon.','Possible season shortfall.'):health.arrears?tr('Există restanțe.','Outstanding bills.'):health.below?tr('Rezervă redusă.','Low reserve.'):tr('Plăți acoperite în scenariul actual.','Payments covered in the current scenario.');
 const current=s?C.seasonNumber(s):1,span=root.MFWCalendar?.SEASON_DAYS||365,seasons=[...new Set([current,...(s?.finance?.entries||[]).map(e=>Math.floor((e.day-1)/span)+1)])].sort((a,b)=>b-a);
 const ledger=notice(tr('Nicio operațiune în acest filtru.','No transactions in this filter.'));
 return `<section class="r23-card r24120-finance-main" data-r24-finance><div class="r24120-finance-layout" ${s?.basicEdition===1?'data-mfw-center-current=""':''}>
  <div class="r24120-finance-summary" data-finance-overview>
   <h2>${brandLabel('Finanțe','Finance')}</h2>
   <div class="r24121-cash mfw-uat12-cash" data-uat12-cash="${f.balance}"><div><small>${tr('Sold disponibil','Available cash')}</small><div class="r23-budget" data-r24-cash>${euro(f.balance)}</div></div></div>
   <section class="r24121-due" data-r24121-due data-uat12-due="${f.nextDueDay}" tabindex="-1">
    <div class="r24121-due-date"><b>${tr('Următoarea scadență','Next due date')}</b><span>${sportingDate(f.nextDueDay)}</span></div>
    <p class="r23-note${shortfall?' r24121-risk':''}" data-r24113-financial-risk data-mfw-financial-health="${health.state}" data-uat12-shortfall="${shortfall}"><b>${financialHealthLabel(health)}</b> · ${esc(dueStatus)}</p>
    <details class="mfw-uat12-breakdown" data-due-calculation>
     <summary>${tr('Calcul la scadență','Due date calculation')}</summary>
     <div class="r24121-due-totals"><div data-uat12-income="${f.periodIncome}"><small>${tr('Venit periodic','Periodic income')}</small><strong>+${euro(f.periodIncome)}</strong></div><div data-uat12-expense="${f.reserve}"><small>${tr('De achitat','Total due')}</small><strong>−${euro(f.reserve)}</strong></div></div>
     <p class="mfw-ax06-due-result" data-ax06-due-after="${Math.max(0,f.balance+f.periodIncome-f.reserve)}">${tr('Sold estimat după scadență','Estimated cash after due date')} <b>${euro(Math.max(0,f.balance+f.periodIncome-f.reserve))}</b></p>
     <p data-uat12-arrears="${arrears}">${tr('Restanțe incluse în plată','Arrears included in payment')} · ${euro(arrears)}</p>
     <dl class="r24131-due-breakdown"><div><dt>${tr('Costuri operaționale','Operating costs')}</dt><dd>${euro(operations)}</dd></div>${commitments}<div><dt>${tr('Salarii','Wages')}</dt><dd>${euro(wages)}</dd></div>${f.economyStartDay!==undefined?`<div><dt>${tr('Sponsor','Sponsor')}</dt><dd>${euro(f.sponsorIncome)}</dd></div><div><dt>${tr('Distribuție ligă','League distribution')}</dt><dd>${euro(f.centralIncome)}</dd></div>`:''}</dl>
    </details>
   </section>
   ${forecast?`<details class="mfw-uat12-breakdown" data-uat12-forecast><summary>${tr('Prognoză până la finalul sezonului','Forecast to season end')}</summary>${seasonOutlook(forecast,f.reserve,f)}</details>`:''}
  </div>
  <div class="r24120-finance-ledger" data-ax06-ledger><div class="mfw-ledger-title"><h2>${tr('Registru financiar','Financial ledger')}</h2>${button('cup-income',tr('Venituri internaționale','International income'))}</div><div class="mfw-ax06-summary" data-ax06-summary><span>${tr('Încasări','Income')} <b data-ax06-total="income"></b></span><span>${tr('Plăți','Payments')} <b data-ax06-total="expense"></b></span><span>${tr('Net','Net')} <b data-ax06-total="net"></b></span></div><div class="mfw-ax06-toolbar" data-mfw-density-skip><label class="r23-field"><span class="mfw-ax06-visually-hidden">${tr('Perioadă','Period')}</span><select data-ax06-period aria-label="${tr('Sezon financiar','Financial season')}">${seasons.map(y=>`<option value="${y}" ${y===current?'selected':''}>S${y}${y===current?' · '+tr('Curent','Current'):''}</option>`).join('')}<option value="all">${tr('Toată cariera','All seasons')}</option></select></label><div class="mfw-cx3-ledger-tools" role="group" aria-label="${tr('Filtrează operațiunile','Filter transactions')}">${[['all',tr('Toate','All')],['income',tr('Încasări','Income')],['expense',tr('Plăți','Payments')]].map(([k,label])=>`<button type="button" class="r23-btn" data-mfw-cx3-ledger-filter="${k}" aria-pressed="${k==='all'}">${label}</button>`).join('')}</div><div class="mfw-ax06-pages"><button type="button" class="r23-btn" data-ax06-prev aria-label="${tr('Pagina precedentă','Previous page')}" disabled>‹</button><small data-mfw-cx3-ledger-count aria-live="polite"></small><button type="button" class="r23-btn" data-ax06-next aria-label="${tr('Pagina următoare','Next page')}" disabled>›</button></div></div><div class="r24120-ledger-list" tabindex="0" role="region" aria-label="${tr('Operațiuni în ordinea înregistrării, cele mai noi primele','Transactions in posting order, newest first')}">${ledger}</div></div>
 </div><div class="r24121-finance-details"><h2>${tr('Ce se plătește la scadență','What is paid on the due date')}</h2><p>${sportingDate(f.nextDueDay)}</p><dl class="r24121-money-breakdown"><div><dt>${tr('Costuri operaționale / 30 zile','Operating costs / 30 days')}</dt><dd>${euro(operations)}</dd></div><div><dt>${tr('Salarii / 30 zile','Wages / 30 days')}</dt><dd>${euro(wages)}</dd></div><div><dt>${tr('Restanțe operaționale','Operating arrears')}</dt><dd>${euro(f.operationsArrears||0)}</dd></div><div><dt>${tr('Salarii restante','Unpaid wages')}</dt><dd>${euro(f.wageArrears||0)}</dd></div><div><dt><b>${tr('Total de achitat','Total due')}</b></dt><dd><b>${euro(f.periodExpense+arrears)}</b></dd></div></dl>
 ${f.economyStartDay!==undefined?`<h3>${tr('Structură periodică','Recurring breakdown')}</h3><dl class="r24121-money-breakdown" data-r25104-economy><div><dt>${tr('Distribuție ligă','League distribution')}</dt><dd>+${euro(f.centralIncome)}</dd></div><div><dt>${tr('Sponsor','Sponsor')}</dt><dd>+${euro(f.sponsorIncome)}</dd></div><div><dt>${tr('Operațiuni de bază','Base operations')}</dt><dd>−${euro(f.operatingBase)}</dd></div><div><dt>${tr('Întreținere facilități și staff','Facilities and staff upkeep')}</dt><dd>−${euro(f.upkeep)}</dd></div>${commitments}<div><dt>${tr('Net recurent, fără restanțe','Recurring net, excluding arrears')}</dt><dd>${f.periodNet<0?'−':'+'}${euro(Math.abs(f.periodNet))}</dd></div></dl>${fairPlayNote(f.fairPlay)}${annualBudgetNote(s)}${notice(tr('Distribuția ligii depinde de eșalon și de numărul meciurilor acasă. Costurile și veniturile după promovare/retrogradare sunt estimate până la stabilirea noului sezon.','League distribution depends on tier and home fixture count. Post-promotion/relegation amounts are estimates until the next season is set.'))}`:''}<h3>${tr('Rezerva recomandată este opțională','The recommended reserve is optional')}</h3>${notice(tr('Rezerva de ','The reserve of ')+euro(f.reserve)+tr(' acoperă următoarele costuri și restanțele. Banii nu sunt blocați și nu se scad din soldul disponibil.',' covers the next costs and arrears. This cash is not locked or deducted from the available balance.'))}${notice(tr('Cei '+euro(operations)+' sunt costul operațional la fiecare 30 de zile sportive. Salariile se adaugă separat.','The '+euro(operations)+' is the operating cost every 30 sporting days. Wages are added separately.'))}${notice(tr('La scadență intră venitul periodic, apoi se achită costurile operaționale și salariile, inclusiv restanțele. Ce nu poate fi plătit rămâne datorie.','On the due date, periodic income arrives first, followed by operating and wage payments, including arrears. Any unpaid amount remains a debt.'))}${notice(tr('Calculul folosește soldul și contractele actuale. Încasările viitoare din bilete sau transferuri nu sunt incluse.','This calculation uses current cash and contracts. Future ticket or transfer income is not included.'))}${f.economyStartDay!==undefined&&(arrears>0||f.periodNet<0)?notice(tr('Pentru redresare: semnează un sponsor stabil, compară salariile la transferuri gratuite și redu nivelurile costisitoare din Campus. Restanțele se achită din încasările viitoare; meciurile rămân disponibile.','For recovery: sign a stable sponsor, compare wages on free transfers and reduce costly Campus levels. Future receipts pay arrears; matches remain available.')):''}${button('tab',tr('Deschide piața','Open market'),false,'data-r23-tab="market"')}</div></section>`;
}
function financeUpgrade(s){return C.financeBoundary(s)?`<section class="r23-card"><h2>${tr('Finanțe actualizate','Updated finances')}</h2>${notice(tr('Alocarea rămasă devine soldul clubului. Veniturile și costurile viitoare sunt înregistrate o singură dată. Exportă o copie înainte de activare.','The remaining allocation becomes club cash. Future income and costs are recorded once. Export a backup before enabling.'))}${button('enable-finance',tr('Activează finanțele','Enable finances'))}</section>`:'';}
function sponsorName(k){return k==='local'?tr('Basic · Stabilitate','Basic · Stability'):k==='attendance'?tr('Medium · Audiență','Medium · Attendance'):tr('Advanced · Performanță','Advanced · Performance');}

 // AX10 commercial read model: actual receipts and completed sporting events
 // are separate from the existing deterministic, conditional offer scenarios.
 function ax10CommercialContext(v){
  const q=v.commercial,ref=q.reference,delta=n=>n>0?'+'+n:String(n);
  return '<p class="mfw-cx3-commercial-context" data-mfw-commercial-context data-ax10-reference="'+ref.day+'" data-supporters-delta="'+(v.supporters-ref.supporters)+'" data-reputation-delta="'+(v.reputation-ref.reputation)+'">'+
   tr('Suporteri','Supporters')+': <b>'+v.supporters+'</b> ('+delta(v.supporters-ref.supporters)+') · '+tr('Reputație','Reputation')+': <b>'+v.reputation+'/100</b> ('+delta(v.reputation-ref.reputation)+') · '+tr('Față de','Since')+' '+esc(sportingDate(ref.day))+(v.popularity===undefined?'':' · '+tr('Popularitate','Popularity')+' <b>'+v.popularity+'/100</b> · '+tr('Reper suporteri în divizie','Division fan benchmark')+' <b>'+v.fanBenchmark+'</b>')+'</p>';
 }
 function ax10CommercialResults(v){
  const q=v.commercial,r=q.revenue,sponsor=q.received.fixed+q.received.bonus,last=q.recentHome[0],competition=k=>({league:tr('Campionat','League'),national:tr('Cupă națională','National cup'),international:tr('Cupă internațională','International cup')})[k];
  const sources=[['sponsor',tr('Sponsorizare','Sponsorship'),sponsor],['tickets',tr('Bilete','Tickets'),r.tickets],['services',tr('Servicii','Matchday services'),r.services]];
  const history=q.recentHome.map(m=>'<div class="mfw-ax10-home-row" data-ax10-home="'+esc(m.id)+'" data-day="'+m.day+'" data-attendance="'+m.attendance+'" data-capacity="'+m.capacity+'" data-income="'+m.income+'"><span><b>'+esc(sportingDate(m.day))+'</b><small>'+esc(competition(m.competition)||'')+'</small></span><span><b>'+m.attendance+'/'+m.capacity+'</b><small>'+Math.round(m.attendance/m.capacity*100)+'%</small></span><b>'+esc(euro(m.income))+'</b></div>').join('');
  return '<section class="mfw-ax10-results" data-ax10-revenue data-total="'+r.total+'"><h3>'+tr('Încasări comerciale · sezonul curent','Commercial receipts · current season')+' <b>'+esc(euro(r.total))+'</b></h3><div class="mfw-ax10-sources">'+sources.map(([key,label,amount])=>'<span data-ax10-source="'+key+'" data-amount="'+amount+'"><small>'+esc(label)+'</small><b>'+esc(euro(amount))+'</b></span>').join('')+'</div>'+
   (last?'<p class="r23-note" data-ax10-last>'+tr('Ultimul meci acasă','Last home match')+': '+last.attendance+'/'+last.capacity+' · '+Math.round(last.attendance/last.capacity*100)+'% · '+esc(euro(last.income))+' '+tr('bilete','tickets')+'</p>':notice(tr('Niciun meci acasă înregistrat.','No home match recorded.')))+
   cx3Info(tr('Istoric audiență','Attendance history')+' ('+q.recentHome.length+')','<div data-ax10-history>'+ (history||notice(tr('Nu există încă înregistrări.','No records yet.')))+ '</div>')+'</section>';
 }
 function ax10StadiumCommercial(v){
  if(v.nextCapacity===null||!v.stadiumProjection||!v.commercial?.expansion)return '';
  const q=v.commercial,x=v.investments.find(z=>z.target==='stadium');
  const items=[[tr('Capacitate după finalizare','Capacity after completion'),v.capacity+' → '+v.nextCapacity],[tr('Plus brut bilete / meci acasă în campionat','Gross extra tickets / home league match'),euro(v.stadiumProjection.leagueGain)]];
  if(!v.sponsor||v.sponsor.plan==='attendance')items.push([tr('Plus bonus Medium / meci acasă','Extra Medium bonus / home match'),euro(q.expansion.bonusGain)]);
  if(v.services?.level)items.push([tr('Plus servicii / meci acasă','Extra services / home match'),euro(q.expansion.serviceGain)]);
  if(x?.extraUpkeep!==undefined)items.push([tr('Plus întreținere / 30 zile','Extra upkeep / 30 days'),euro(x.extraUpkeep)]);
  const target=(v.sponsor?.plan==='attendance'?v.sponsor:q.offers.find(x=>x.plan==='attendance'))?.attendanceTarget??500;
  return cx3Info(tr('Impactul extinderii stadionului','Stadium expansion impact'),'<div data-ax10-stadium-impact>'+cx3Facts(items)+notice(tr(`La cererea actuală, după extindere. Bonus maxim Medium la ${target} de spectatori. Serviciile acoperă 500.`,`At current demand after expansion. Full Medium bonus at ${target} spectators. Services cover 500.`))+'</div>');
 }

function sponsorPanel(v){
 const q=v.commercial,canSign=v.canSignSponsor??v.canManage,terms=x=>euro(x.period)+' / 30 '+tr('zile','days')+' · '+(x.plan==='attendance'?tr('Bonus de audiență, max. ','Attendance bonus, max. ')+euro(x.attendanceCap)+' / '+tr('meci acasă','home match')+(x.attendanceTarget?tr(' la ',' at ')+x.attendanceTarget+tr(' spectatori',' fans'):''):x.win?euro(x.win)+' / '+tr('victorie în 90 min','90-minute win'):tr('Fără bonus variabil','No variable bonus'));
 const scenario=x=>{if(!q)return '';const capacity=x.plan==='attendance'?q.home:q.games,unit=x.plan==='attendance'?tr('meciuri acasă','home matches'):tr('victorii','wins');
  const compare=!v.sponsor&&x.plan!=='local'&&x.breakEven!==null?'<small>'+esc(tr('Egalare Basic: ','To match Basic: ')+x.breakEven+' '+unit+(x.breakEven>capacity?' · '+tr('insuficiente meciuri de campionat rămase','not enough league fixtures remaining'):''))+'</small>':'';
  return '<div class="mfw-ax10-scenario" data-ax10-fixed="'+x.floor+'" data-ax10-example="'+x.example+'"><span><small>'+tr('Fix rămas','Remaining fixed')+'</small><b>'+esc(euro(x.floor))+'</b></span><span><small>'+tr('Scenariu (estimat)','Scenario (estimated)')+'</small><b>'+esc(euro(x.example))+'</b></span>'+ (x.plan==='attendance'?'<small>'+esc(tr('La cererea actuală: ','At current demand: ')+euro(x.perHome)+' / '+tr('meci acasă','home match'))+'</small>':x.plan==='performance'?'<small>'+esc(x.scenarioWins+' '+tr('victorii în scenariu','wins in scenario'))+'</small>':'')+compare+'</div>';
 };
 return `<section class="r23-card" id="r246-sponsors" data-r246-sponsor data-uat11><h2>${tr('Sponsori','Sponsors')}</h2>${q?`${ax10CommercialContext(v)}${notice(tr(`Rămase: ${q.dues} scadențe, ${q.home} meciuri de campionat acasă din ${q.games}. Scenariile nu sunt încasări garantate.`,`Remaining: ${q.dues} due dates, ${q.home} home league matches out of ${q.games}. Scenarios are not guaranteed receipts.`))}`:''}${v.sponsor?`<div class="mfw-cx3-sponsor-contract" data-mfw-commercial-active><b>${sponsorName(v.sponsor.plan)}</b>${cx3Facts([[tr('Contract','Contract'),terms(v.sponsor)],[tr('Expiră','Expires'),tr('Final S','End of S')+v.sponsor.expiresSeason]])}${q?`<p data-mfw-commercial-received>${tr('Încasat în acest sezon','Received this season')}: <b>${euro(q.received.fixed+q.received.bonus)}</b> · ${tr('bonusuri','bonuses')} ${euro(q.received.bonus)}</p>${scenario({...v.sponsor,...q.active})}`:''}</div>`:`<p class="r23-note" data-uat11-policy>${q?tr('Alege un sponsor. Altfel, Basic se semnează automat la următoarea etapă de campionat sau la Supercupa de deschidere; fără plăți retroactive.','Choose a sponsor. Otherwise Basic is signed automatically at the next league round or opening Super Cup; no retroactive payments.'):tr('Alege un contract pentru acest sezon.','Choose a contract for this season.')}</p>${!canSign?`<p class="r23-note" data-uat11-locked>${tr('Semnarea manuală este disponibilă înaintea unui meci de campionat sau a Supercupei naționale, nu în timpul meciurilor ori al altor cupe.','Manual signing is available before a league match or the national Super Cup, not during matches or other cups.')}</p>`:''}<div class="mfw-uat11-offers">${v.sponsors.map(x=>`<div class="r246-invest-row mfw-cx3-sponsor-offer" data-mfw-commercial-offer="${x.plan}"><div><b>${sponsorName(x.plan)}</b>${cx3Facts([[tr('Fix / 30 zile','Fixed / 30 days'),euro(x.period)],[tr('Bonus','Bonus'),x.plan==='attendance'?tr('În funcție de audiență, max. ','Based on attendance, max. ')+euro(x.attendanceCap)+(x.attendanceTarget?tr(' la ',' at ')+x.attendanceTarget+tr(' spectatori',' fans'):''):x.win?euro(x.win)+' / '+tr('victorie','win'):tr('Niciunul','None')]],'mfw-uat11-terms')}${scenario(x)}</div>${button('club-sponsor',tr('Semnează','Sign'),false,`data-r246-plan="${x.plan}" ${!canSign?'disabled':''}`)}</div>`).join('')}</div>`}${q?ax10CommercialResults(v)+ax10StadiumCommercial(v):''}${cx3Info(tr('Reguli și estimări','Rules & estimates'),notice(tr('Un contract pe sezon. Tariful fix este stabilit la semnare; bonusurile se plătesc numai după meciuri disputate. Nu se plătesc retroactiv.','One contract per season. Fixed rate is locked at signing; bonuses are paid only after played matches. No retroactive payments.'))+(q?notice(tr('Estimări doar din meciurile de campionat rămase, cu cererea actuală și jumătate dintre meciuri câștigate în scenariul de performanță. Fără cupe. Prognoza financiară prudentă exclude bonusurile.','Estimates use only remaining league fixtures, current demand and half the games won in the performance scenario. No cups. Conservative financial outlook excludes bonuses.')):''))}</section>`;
}
// AX08: read-only staffing and project advice from the current club model.
function ax08ContractCost(c,day,period=30){
 const dues=Math.max(0,Math.floor(c.endDay/period)-Math.floor(day/period));
 return {dues,wages:dues*c.wage,total:c.fee+dues*c.wage};
}
function ax08ProjectFacts(v,p){
 const day=v.advanced.day,total=p.dueDay-p.day,elapsed=Math.max(0,Math.min(total,day-p.day)),upkeep=p.target==='services'?v.services?.upkeep:v.investments.find(x=>x.target===p.target)?.extraUpkeep;
 return {total,elapsed,percent:total>0?Math.round(elapsed*100/total):100,upkeep:upkeep??null};
}
function ax08StaffFacts(s,v){
 const a=v.advanced,known=s.finance?.economyStartDay!==undefined,period=root.MFWFinance?.PERIOD||30,next=C.finance(s).nextDueDay,scouting=s.scoutingAdvanced?root.MFWMarket.scouting(s):null;
 const rows=a.staff.map(p=>{const x=v.investments.find(x=>x.target===p.target),specialist=p.target==='coach'?a.specialist:p.target==='physio'?a.medical:null,base=known?(p.level===0?0:Number.isFinite(x?.downUpkeep)?p.level*x.downUpkeep:null):null,activeWage=specialist?.wage??0,dueWage=specialist&&specialist.endDay>=next?activeWage:0;
 const contribution=p.target==='coach'?{youth:root.MFWClub.coachRate(s,{age:23},a.day)*10,senior:root.MFWClub.coachRate(s,{age:24},a.day)*10}:p.target==='physio'?{days:p.level*2,specialist:specialist?.skill??0}:scouting?{pending:scouting.pending,capacity:scouting.capacity,initial:scouting.modes.initial.days,detailed:scouting.modes.detailed.days}:null;
 return {...p,base,activeWage,dueWage,specialist,contribution};});
 return {rows,period,next,known:known&&rows.every(r=>r.base!==null)};
}
function ax08Contribution(p){
 const c=p.contribution;if(!c)return tr('Efect detaliat indisponibil','Detailed effect unavailable');
 if(p.target==='coach')return tr('Pregătire tineri / seniori','Youth / senior training')+' +'+c.youth+'% / +'+c.senior+'%';
 if(p.target==='physio')return tr('Accidentări noi','New injuries')+' −'+c.days+' '+tr('zile','days')+(c.specialist?' · '+tr('specialist până la','specialist up to')+' −'+c.specialist+' '+tr('zile','days'):'');
 return tr('Misiuni','Assignments')+' '+c.pending+'/'+c.capacity+' · '+tr('Raport inițial / detaliat','Initial / detailed report')+' '+c.initial+'/'+c.detailed+' '+tr('zile','days');
}
function ax08StaffRegister(s,v,labels){
 const q=ax08StaffFacts(s,v),base=q.rows.reduce((n,r)=>n+(r.base??0),0),specialists=q.rows.reduce((n,r)=>n+r.activeWage,0),due=q.rows.reduce((n,r)=>n+r.dueWage,0),open=q.rows.filter(r=>r.level).length;
 return `<div class="mfw-ax08-register" data-ax08-staff><div class="mfw-ax08-summary"><b>${open}/${q.rows.length} ${tr('posturi ocupate','roles filled')}</b><span>${tr('Întreținere posturi / 30 zile','Role upkeep / 30 days')} <b data-ax08-base="${q.known?base:''}">${q.known?euro(base):'—'}</b></span><span>${tr('Salarii specialiști activi / 30 zile','Active specialist wages / 30 days')} <b data-ax08-wages="${specialists}">${euro(specialists)}</b></span><small>${tr('La următoarea scadență, salarii specialiști','At next due date, specialist wages')}: ${euro(due)} · ${sportingDate(q.next)}</small></div><div class="mfw-cx3-staff-register" data-mfw-cx3-staff-register>${q.rows.map(p=>`<div class="r259-staff-row" data-mfw-cx3-staff-role="${p.target}" data-occupied="${!!p.level}" data-ax08-level="${p.level}" data-ax08-base="${p.base??''}" data-ax08-wage="${p.activeWage}"><span><b>${labels[p.target]}</b><small>${p.level?esc(p.name):tr('Post vacant','Vacant')}</small><small>${esc(ax08Contribution(p))}</small>${p.specialist?`<small>${esc(p.specialist.name)} · ${tr('Expiră','Expires')} ${sportingDate(p.specialist.endDay)}</small>`:''}</span><span>${p.level?clubLevelText(s,p.target,p.level):'—'}${p.level?`<small>${tr('Din','Since')} ${sportingDate(p.since)}</small>`:''}<small>${p.base===null?'—':euro(p.base)}${p.activeWage?' + '+euro(p.activeWage):''} / 30 ${tr('zile','days')}</small></span></div>`).join('')}</div><small>${tr('Contribuții ale modelului, nu evaluări de performanță. Scouterul vacant păstrează capacitatea de bază dacă scoutingul este activ. Costurile fac parte din întreținere, nu se adaugă din nou la scadență.','Model contributions, not performance ratings. A vacant scout role retains basic capacity if scouting is active. Costs are part of upkeep, not charged again at the due date.')}</small></div>`;
}
function ax08ProjectDetail(s,v,p){
 const f=ax08ProjectFacts(v,p);
 return `<div class="mfw-ax08-project" data-ax08-project="${p.id}" data-progress="${f.percent}" data-upkeep="${f.upkeep??''}"><small>${tr('Comandat','Ordered')} ${sportingDate(p.day)} · ${tr('Termen','Due')} ${sportingDate(p.dueDay)}</small><div class="mfw-ax08-progress"><progress value="${f.elapsed}" max="${Math.max(1,f.total)}" aria-label="${tr('Timp calendaristic trecut','Calendar time elapsed')}"></progress><b>${f.elapsed}/${f.total} ${tr('zile','days')}</b></div><small>${tr('Achitat la comandă','Paid on order')}: ${euro(p.cost)} · ${tr('Finalizare fără taxă nouă','No new completion fee')}</small>${f.upkeep!==null?`<small>${tr('După finalizare','After completion')}: +${euro(f.upkeep)} / 30 ${tr('zile','days')}</small>`:''}</div>`;
}

 // AX09: three schematic building stages, separate from the fixed campus artwork.
 // Physical legacy levels remain exact in the facts. These shapes are not a capacity model.
 function ax09FacilityShape(target,tier,footprint=false){
  const shapes={
   stadium:['<ellipse cx="50" cy="31" rx="29" ry="17"/><rect x="36" y="23" width="28" height="16" rx="2"/><path d="M50 23v16"/>','<ellipse cx="50" cy="31" rx="39" ry="23"/><path d="M13 21l8 3m58 0 8-3M13 41l8-3m58 0 8 3"/>','<ellipse cx="50" cy="31" rx="47" ry="29"/><path d="M8 13l9 8m66 0 9-8M8 49l9-8m66 0 9 8"/>'],
   academy:['<rect x="31" y="20" width="38" height="27" rx="2"/><path d="M27 21l23-12 23 12M43 47V33h14v14"/>','<rect x="13" y="26" width="16" height="21"/><rect x="71" y="26" width="16" height="21"/>','<path d="M4 23V13h25v7m42 0v-7h25v10M11 53h78v5H11z"/>'],
   training:['<rect x="25" y="14" width="50" height="34" rx="3"/><path d="M50 14v34"/><circle cx="50" cy="31" r="6"/>','<rect x="5" y="19" width="17" height="25" rx="2"/><rect x="78" y="19" width="17" height="25" rx="2"/>','<path d="M8 8h84v6M8 54h84v-6"/><path d="M13 8v6m74-6v6M13 48v6m74-6v6"/>'],
   medical:['<rect x="29" y="12" width="42" height="38" rx="4"/><path d="M50 20v22m-11-11h22"/>','<rect x="11" y="23" width="15" height="27"/><rect x="74" y="23" width="15" height="27"/>','<path d="M9 19V8h20m42 0h20v11M9 54h82v5H9z"/><path d="M16 33h5m58 0h5"/>']
  };
  const parts=shapes[target];if(!parts)return '';
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 100 62" class="mfw-ax09-shape'+(footprint?' mfw-ax09-footprint':'')+'">'+
   (footprint?'<rect x="2" y="2" width="96" height="58" rx="11" class="mfw-ax09-perimeter"/>':'')+
   parts.slice(0,Math.max(1,Math.min(3,tier))).map((part,i)=>'<g class="mfw-ax09-stage-'+(i+1)+'">'+part+'</g>').join('')+'</svg>';
 }
 function ax09FacilityBenefit(target,level){
  const n=level-1;return ({stadium:()=>500*2**n+' '+tr('locuri','seats'),academy:()=> '+'+2*n+' '+tr('atribute și potențial la juniori','youth attributes and potential'),training:()=> '+'+10*n+'% '+tr('pregătire din infrastructură','training from facilities'),medical:()=> '−'+n+' '+tr('zile de accidentare din infrastructură','injury days from facilities')})[target]();
 }
 function facilityMetric(k,b){
  if(k==='academy')return b.attributes?tr('Juniori noi · +','New intake · +')+b.attributes+tr(' la atribute',' to attributes'):tr('Juniori noi fără bonus','No intake bonus');
  if(k==='training')return b.points?'+'+b.points+(b.points===1?tr(' punct / 10 zile',' point / 10 days'):tr(' puncte / 10 zile',' points / 10 days')):tr('Ritm standard','Standard pace');
  if(b.long!==undefined){
   const missed=b.missed===undefined?'':' · '+b.missed+' '+(b.missed===1?tr('etapă ratată','round missed'):tr('etape ratate','rounds missed'));
   return b.long+tr(' zile',' days')+missed;
  }
  return tr('Recuperare în ','Recovery in ')+b.days+tr(' zile',' days');
 }
 function facilityBudget(k,q,s,level,to){
  if(!q)return '';
  let note;
  if(k==='academy'){
   const xp=q.current.youthXP;
   note=tr('Bonus la potențialul noilor juniori','New intake potential bonus')+' +'+q.current.intakePotential+(q.next?' → +'+q.next.intakePotential:'')+tr(' (maxim 95).',' (cap 95).');
   if(xp!==null)note+=' '+tr('Bonus U20 pe meci','U20 bonus per match')+' +'+xp+(q.next?' → +'+q.next.youthXP:'')+' XP.';
   const intake=C.academyIntake(s);
   if(intake)note+=' '+tr('Fără alte promovări, în S','No further promotions · S')+intake.season+tr(' vin ',' intake · ')+intake.places+(intake.places===1?tr(' junior.',' player.'):tr(' juniori.',' players.'));
  }else if(k==='training'){
   if(root.MFWClub.trainingPolicy(s)){
    const cap=age=>{
     const now=root.MFWClub.trainingLimit(s,age,level),next=to===null?now:root.MFWClub.trainingLimit(s,age,to);
     return now===next?now:now+' → '+next;
    };
    note=tr('Zilele eligibile se adună și după pauze. Maxim pe sezon','Eligible days carry over after breaks. Season caps')+' · '+tr('Până la 23 ani','Up to 23')+' ('+cap(23)+') · 24–28 ('+cap(28)+') · 29–35 ('+cap(35)+').';
   }else note=tr('Bonus pentru 10 zile consecutive de pregătire eligibilă. Limita de creștere pe sezon se păstrează.','Bonus for 10 consecutive eligible training days. Seasonal growth limits still apply.');
  }else if(q.current.long!==undefined){
   const comparison=k=>q.current[k]+(q.next&&q.current[k]!==q.next[k]?' → '+q.next[k]:'')+tr(' zile',' days');
   note=tr('Cu personalul actual. La 14 zile','With current staff. For 14 days')+' ('+comparison('days')+') · '+tr('la 21 de zile','for 21 days')+' ('+comparison('medium')+').';
  }else{
   note=tr('Exemplu pentru o accidentare nouă de 14 zile, cu personalul actual.','Example for a new 14-day injury with current staff.');
  }
  const metrics=[];
  if(q.next){
   if(!q.paid)metrics.push([q.balanceAfter<0?tr('Sumă lipsă','Shortfall'):tr('Sold după comandă','Cash after order'),Math.abs(q.balanceAfter)]);
   metrics.push([tr('Investiție + 12 plăți extra de întreținere','Investment + 12 extra upkeep payments'),q.investmentAndDues]);
  }else metrics.push([tr('Întreținere / 30 zile','Upkeep / 30 days'),q.upkeep]);
  return '<div class="mfw-ax10-scenario" data-econ05="'+k+'"><small>'+esc(note)+'</small>'+metrics.map(([label,value])=>'<span><small>'+esc(label)+'</small><b>'+esc(euro(value))+'</b></span>').join('')+'</div>';
 }
 function ax09FacilityComparison(s,v,x){
  const pending=v.advanced?.projects?.find(p=>p.target===x.target),to=pending?pending.level:x.cost===null?null:x.level+x.delta;
  const quote=root.MFWClub.facilityPreview(s,x,pending);
  const tier=root.MFWClub.visibleLevel(x.target,x.level),targetTier=to===null?null:root.MFWClub.visibleLevel(x.target,to);
  const title=n=>clubLevelText(s,x.target,n)+([2,4].includes(n)&&x.ruleOf3?' · '+tr('nivel fizic','physical level')+' '+n:'');
  const current='<div class="mfw-ax09-stage" data-ax09-current="'+x.level+'" data-tier="'+tier+'">'+ax09FacilityShape(x.target,tier)+'<small>'+tr('Actual','Current')+' · '+esc(title(x.level))+'</small><p data-mfw-rule3-current><b>'+esc(x.target==='stadium'?v.capacity+' '+tr('locuri','seats'):quote?facilityMetric(x.target,quote.current):ax09FacilityBenefit(x.target,x.level))+'</b></p></div>';
  const next=to===null?'':'<div class="mfw-ax09-stage" data-ax09-next="'+to+'" data-tier="'+targetTier+'">'+ax09FacilityShape(x.target,targetTier)+'<small>'+tr('După finalizare','After completion')+' · '+esc(title(to))+'</small><p><b>'+esc(x.target==='stadium'?v.nextCapacity+' '+tr('locuri','seats'):quote?facilityMetric(x.target,quote.next):ax09FacilityBenefit(x.target,to))+'</b></p><small>'+esc(pending?tr('Achitat','Paid')+' · '+euro(pending.cost):tr('Investiție','Investment')+' · '+euro(x.cost))+'</small></div>';
  let example='';
  if(x.target==='medical'&&quote?.current.long!==undefined){
   const round=quote.current.round;
   example='<small data-econ07>'+tr('Accidentare de 28 de zile','28-day injury')+(round===undefined?'':tr(' în etapa ',' in round ')+round+tr(' · campionat, sezonul curent',' · league, current season'))+'</small>';
  }
  const attendance=x.target==='stadium'?ax09StadiumAttendance(v)+stadiumReturn(v):facilityBudget(x.target,quote,s,x.level,to);
  return '<div class="mfw-ax09-comparison" data-ax09-facility="'+x.target+'" data-ax09-state="'+(pending?(pending.ready?'ready':'building'):'idle')+'">'+example+'<div class="mfw-ax09-stages">'+current+next+'</div>'+attendance+'</div>';
 }
 function stadiumReturn(v){
  if(v.ticketUnit===undefined)return '';
  const p=v.stadiumProjection;
  const price=v.ticketUnit.toLocaleString(lang()==='ro'?'ro-RO':'en-GB',{style:'currency',currency:'EUR'});
  const terms=tr('Bilet mediu','Average ticket')+' ≈ '+price;
  const pricing=v.partnerRate?tr('Locurile rezervate sunt incluse la jumătate din tariful mediu anterior reducerii pentru parteneri.','Reserved seats are included at half the average fare before the partner discount.'):tr('Primele 500 de bilete au tarif întreg. Abonamentele și reducerile scad treptat prețul mediu peste acest prag.','The first 500 tickets are full price. Season passes and discounts gradually lower the average price above that threshold.');
  if(!p)return '<small>'+esc(terms)+' · '+esc(pricing)+'</small>';
  const net=tr('Bilete suplimentare minus întreținere','Extra tickets less upkeep');
  const payback=p.paybackSeasons===null?tr('Nu se amortizează la cererea actuală.','No payback at current demand.'):
   tr('Recuperare în circa ','Payback in about ')+p.paybackSeasons.toLocaleString(lang()==='ro'?'ro-RO':'en-GB')+tr(' sezoane.',' seasons.');
  return '<div class="r23-note" data-stadium-net="'+p.annualNet+'">'+esc(terms)+' · '+esc(net)+' <b>'+esc(euro(p.annualNet))+' / '+tr('sezon','season')+'</b><br>'+esc(payback)+'<br><small>'+esc(pricing)+'</small></div>';
 }
 function ax09StadiumAttendance(v){
  const expected=v.commercial?.attendance??Math.min(v.capacity,v.supporters),pct=Math.round(expected/v.capacity*100),last=v.lastAttendance;
  const actual=last?'<small data-ax09-last="'+last.attendance+'" data-capacity="'+last.capacity+'">'+tr('Ultimul meci acasă','Last home match')+': '+last.attendance+'/'+last.capacity+' · '+Math.round(last.attendance/last.capacity*100)+'% · '+euro(last.income)+'</small>':'<small>'+tr('Niciun meci acasă înregistrat.','No home match recorded.')+'</small>';
  return '<div class="mfw-ax09-occupancy" data-ax09-occupancy="'+pct+'"><span>'+tr('Ocupare estimată la cererea actuală','Estimated occupancy at current demand')+' <b>'+pct+'%</b></span><progress max="'+v.capacity+'" value="'+expected+'" aria-label="'+esc(tr('Ocupare estimată','Estimated occupancy'))+'"></progress><small>'+expected+'/'+v.capacity+' · '+tr('Cerere','Demand')+': '+v.supporters+(v.partnerRate?' · '+tr('Parteneri','Partners')+' '+v.partnerRate+'%':'')+'</small>'+actual+'</div>';
 }

function clubDevelopment(s,v){if(!v)return C.clubBasicBoundary(s)?`<section class="r23-card"><h2>${tr('Dezvoltarea clubului','Club development')}</h2>${notice(tr('Activează dezvoltarea clubului la începutul sezonului. Exportă mai întâi o copie.','Enable club development at the start of the season. Export a backup first.'))}${button('enable-club',tr('Activează dezvoltarea clubului','Enable club development'))}</section>`:'';
 const labels={services:tr('Servicii pentru spectatori','Matchday services'),stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Bază de antrenament','Training facilities'),medical:tr('Centru medical','Medical facilities'),coach:tr('Antrenor asistent','Assistant coach'),physio:tr('Fizioterapeut','Physiotherapist'),scout:tr('Scouter','Scout')};
 const info={stadium:tr('Capacitatea limitează încasările din bilete.','Capacity limits ticket revenue.'),academy:tr('Juniori mai buni la schimbarea sezonului.','Better youth replacements at season rollover.'),training:tr('Pregătire mai rapidă.','Faster preparation.'),medical:tr('Indisponibilitate mai scurtă după accidentări.','Shorter injury absence.'),coach:tr('Accelerează antrenamentul.','Accelerates training.'),physio:tr('Reduce durata recuperării medicale.','Reduces injury recovery time.'),scout:tr('Restrânge intervalul estimat de potențial.','Narrows the estimated potential range.')};
 const stadiumHint=()=>{const p=v.stadiumProjection;if(!p)return '';if(p.annualNet!==undefined)return tr('Plus brut pe meci acasă, campionat / cupă ','Gross gain per home game, league / cup ')+euro(p.leagueGain)+' / '+euro(p.cupGain)+tr('. Estimarea netă folosește un sezon complet după finalizare, cu cererea actuală, doar în campionat. Exclude sponsorii și serviciile.','. Net estimate uses a full season after completion at current demand, league only. Sponsors and services excluded.');return tr('Capacitate următoare: ','Next capacity: ')+v.nextCapacity+' · '+tr('Plus estimat la cererea actuală, campionat/cupă: ','Estimated extra at current demand, league/cup: ')+euro(p.leagueGain)+' / '+euro(p.cupGain)+' '+tr('pe meci acasă.','per home match.')+' '+(p.leagueMatches===null?tr('Nu se amortizează din biletele de campionat la cererea actuală.','No league-ticket payback at current demand.'):tr('Cost recuperat din bilete suplimentare de campionat în aproximativ ','Cost recovered from extra league tickets in about ')+p.leagueMatches+' '+tr('meciuri acasă, dacă cererea rămâne constantă.','home matches, if demand stays constant.'))+(s.finance?.economyStartDay!==undefined?' '+tr('Estimare brută, înainte de întreținere.','Gross estimate, before upkeep.'):'');};
 const effect=x=>({stadium:stadiumHint(),academy:tr(`Până la +${2*x.delta} atribute și potențial la juniori.`,`Up to +${2*x.delta} attributes and potential for new youth.`),training:tr(`+${10*x.delta}% timp efectiv de pregătire.`,`+${10*x.delta}% effective training time.`),medical:root.MFWCalendar.medicalPolicy(s)?tr('Recuperare mai rapidă pentru accidentări noi.','Faster recovery for new injuries.'):tr(`−${x.delta} zile la durata accidentărilor.`,`−${x.delta} days from injury duration.`),coach:tr('+10% timp efectiv de pregătire.','+10% effective training time.'),physio:tr('−2 zile la durata accidentărilor.','−2 days from injury duration.'),scout:tr('Estimare mai restrânsă a potențialului.','Narrower potential estimates.')})[x.target];
 const a=v.advanced,priorityNames={balanced:tr('Echilibrată','Balanced'),youth:tr('Tineri (≤23 ani)','Youth (≤23)'),senior:tr('Seniori (24+ ani)','Seniors (24+)')};
 const advancedPanel=()=>!a.active?a.canEnable?`<div data-r259-activation class="r259-panel">${notice(tr('Activează proiectele cu termene și managementul personalului. Exportă întâi o copie.','Enable timed projects and staff management. Export a backup first.'))}${button('club-advanced-enable',tr('Activează Club Advanced','Enable Club Advanced'))}</div>`:'':`<div data-r259-projects class="r259-panel"><h3>${tr('Proiecte active','Active projects')} · ${a.projects.length}/2</h3>${a.projects.slice().sort((x,y)=>Number(y.ready)-Number(x.ready)||x.dueDay-y.dueDay||x.id-y.id).map(p=>`<div class="r246-invest-row r259-project" data-r259-project="${p.id}"><div><b>${labels[p.target]} · ${p.seats?'+'+p.seats+' '+tr('locuri','seats'):clubLevelText(s,p.target,p.level)}</b>${notice(euro(p.cost)+' · '+sportingDate(p.dueDay)+' · '+(p.ready?tr('Gata de finalizare','Ready to complete'):p.remaining+' '+tr('zile rămase','days remaining')))}${ax08ProjectDetail(s,v,p)}</div>${button('club-complete',p.ready?tr('Finalizează','Complete'):tr('În lucru','In progress'),p.ready,`data-r259-id="${p.id}" ${!a.canManage||!p.ready?'disabled':''}`)}</div>`).join('')||notice(tr('Niciun proiect activ.','No active project.'))}${cx3Info(tr('Reguli proiecte','Project rules'),notice(tr('Un proiect de infrastructură și unul de staff. Plată integrală la comandă; aplică beneficiile după termen, prin finalizare, înaintea unei etape.','One facility and one staff project. Full payment on order; apply benefits after the deadline by completing before a league round.')))}${a.history.length?`<details data-r259-history><summary>${tr('Proiecte finalizate','Completed projects')} (${a.completed})</summary><small>${tr('Ultimele','Latest')} ${a.history.length}/${a.completed}</small>${a.history.map(p=>notice(labels[p.target]+' · '+clubLevelText(s,p.target,p.level)+' · '+sportingDate(p.completedDay)+' · '+euro(p.cost))).join('')}</details>`:''}</div>`;
 const staffCandidateNote=c=>{const q=ax08ContractCost(c,a.day,root.MFWFinance?.PERIOD||30);return `<div data-ax08-candidate="${esc(c.id)}" data-dues="${q.dues}" data-total="${q.total}">${cx3Facts([[tr('Beneficiu','Benefit'),priorityNames[c.focus]+' · +'+c.skill*10+'% '+tr('pregătire','training')],[tr('Taxă','Fee'),euro(c.fee)],[tr('Salariu / 30 zile','Wage / 30 days'),euro(c.wage)],[tr('Până la','Until'),sportingDate(c.endDay)],[tr('Cost total până la expirare','Total cost until expiry'),euro(q.total)],[tr('Sold după taxă','Cash after fee'),s.finance.balance<c.fee?tr('Sold insuficient','Insufficient cash'):euro(s.finance.balance-c.fee)]])}<small>${q.dues} ${tr('scadențe salariale rămase','remaining wage due dates')}</small></div>`;};
 const medicalPanel=()=>{if(!a.medicalCandidates)return '';const base=root.MFWCalendar.medicalPolicy(s)?21:Math.max(10,v.injuryReduction+3),without=Math.max(0,base-root.MFWCalendar.medicalReduction(s,base)),estimate=c=>without>1?Math.max(1,without-c.skill):without;
  const terms=c=>tr('Până la','Until')+' '+sportingDate(c.endDay)+' · '+tr('Salariu','Wage')+' '+euro(c.wage)+'/30 '+tr('zile','days');
  const benefit=c=>tr('Până la −','Up to −')+c.skill+' '+tr(c.skill===1?'zi':'zile',c.skill===1?'day':'days')+' '+tr('pentru accidentări viitoare','for future injuries');
  const example=c=>tr('Exemplu pentru o accidentare de ','Example for a ')+base+tr(' zile: ','-day injury: ')+without+' → '+estimate(c)+' '+tr('zile','days');
  const title=c=>c.skill===1?tr('Recuperare de bază','Recovery specialist'):tr('Recuperare avansată','Rehabilitation specialist');
  const candidates=a.medicalCandidates.map(c=>{const q=ax08ContractCost(c,a.day,root.MFWFinance?.PERIOD||30);return `<div class="r246-invest-row" data-mfw-medical-candidate="${esc(c.id)}" data-ax08-candidate="${esc(c.id)}" data-dues="${q.dues}" data-total="${q.total}"><div><b>${esc(c.name)} · ${title(c)}</b>${cx3Facts([[tr('Beneficiu','Benefit'),benefit(c)],[tr('Taxă','Fee'),euro(c.fee)],[tr('Salariu / 30 zile','Wage / 30 days'),euro(c.wage)],[tr('Până la','Until'),sportingDate(c.endDay)],[tr('Cost total până la expirare','Total cost until expiry'),euro(q.total)],[tr('Sold după taxă','Cash after fee'),s.finance.balance<c.fee?tr('Sold insuficient','Insufficient cash'):euro(s.finance.balance-c.fee)]])}${cx3Info(tr('Exemplu de recuperare','Recovery example'),notice(example(c)))}</div>${button('staff-contract',tr('Semnează','Sign'),false,`data-mfw113-id="${esc(c.id)}" ${!a.canMedicalContract||s.finance.balance<c.fee?'disabled':''}`)}</div>`;}).join('');
  return `<div data-mfw-staff-medical><h3>${tr('Specialist recuperare medicală','Medical recovery specialist')}</h3>${a.medical?`<p data-mfw-medical-active><b>${esc(a.medical.name)}</b> · ${title(a.medical)} · ${benefit(a.medical)} · ${terms(a.medical)}</p>${notice(example(a.medical))}`:!v.levels.physio?notice(tr('Opțional: finalizează recrutarea fizioterapeutului pentru a alege un specialist. Poți continua să joci.','Optional: complete physiotherapist recruitment to choose a specialist. You can keep playing.')):(!a.canMedicalContract?notice(tr('Semnarea este disponibilă înaintea unei etape eligibile.','Signing is available before an eligible round.')):'')+candidates+(!root.MFWCalendar.medicalEdition(s)?notice(tr('Înainte de primul contract, exportă o copie. Salvarea cu noul contract necesită această versiune sau una mai nouă.','Export a backup before the first contract. A save containing it requires this version or newer.')):'')}${cx3Info(tr('Reguli contract medical','Medical contract rules'),notice(tr('Efect automat pentru accidentările noi, fără schimbarea celor existente. Un contract medical pe sezon, fără reînnoire automată; salariul intră în întreținere.','Automatic effect on new injuries, no change to existing injuries. One medical contract per season, no automatic renewal; wages are included in upkeep.')))}</div>`;};
 const staffPanel=()=>!a.active?'':`<div class="r259-panel" data-r259-staff><h3>${tr('Personalul clubului','Club staff')}</h3>${ax08StaffRegister(s,v,labels)}${s.worldEvolution?`<div data-mfw113-staff><h3>${tr('Specialist de pregătire','Training specialist')}</h3>${!a.specialist&&!a.canContract?notice(!v.levels.coach?tr('Mai întâi finalizează recrutarea antrenorului asistent. Poți continua să joci.','Complete the assistant coach recruitment first. You can keep playing.'):tr('Semnarea este disponibilă înaintea unei etape eligibile.','Signing is available before an eligible round.')):''}${a.specialist?`<p><b>${esc(a.specialist.name)}</b> · ${staffStyleHint(a.specialist.focus)} ${priorityNames[a.specialist.focus]} · +${a.specialist.skill*10}% · ${euro(a.specialist.wage)}/30 ${tr('zile','days')} · ${tr('Expiră','Expires')} ${sportingDate(a.specialist.endDay)}</p>`:a.candidates.map(c=>`<div class="r246-invest-row"><div><b>${esc(c.name)}</b><small>${staffStyleHint(c.focus)}</small>${staffCandidateNote(c)}</div>${button('staff-contract',tr('Semnează','Sign'),false,`data-mfw113-id="${c.id}" ${!a.canContract||s.finance.balance<c.fee?'disabled':''}`)}</div>`).join('')}${notice(tr('Contract până la finalul sezonului. Bonus la pregătirea grupei selectate; salariul intră în întreținere.','Contract until season end. Training bonus for selected group; wages included in upkeep.'))}</div>`:''}${medicalPanel()}<h3>${tr('Prioritatea antrenorului asistent','Assistant coach priority')} · ${priorityNames[a.priority]}</h3>${notice(tr('Echilibrat: bonusul de pregătire rămâne egal. Prioritatea mută 10 puncte procentuale către grupa aleasă și retrage 10 din bonusul celeilalte.','Balanced: equal training bonus. A priority shifts 10 percentage points to the chosen age group and removes 10 from the other group.'))}<div class="r259-priorities">${a.priorities.map(k=>button('staff-focus',priorityNames[k],false,`data-r259-priority="${k}" aria-pressed="${k===a.priority}" ${!a.canManage||!v.levels.coach||k===a.priority?'disabled':''}`)).join('')}</div>${notice(root.MFWClub.trainingPolicy(s)?tr('Antrenori · tineri / seniori · puncte în 10 zile consecutive de pregătire ','Coaches · youth / senior · points in 10 consecutive training days ')+root.MFWClub.coachRate(s,{age:23})+' / '+root.MFWClub.coachRate(s,{age:24}):tr('Bonus total tineri / seniori: ','Total youth / senior bonus: ')+(v.trainingBonus+(a.priority==='youth'?10:a.priority==='senior'?-10:0)+(a.specialist&&a.specialist.focus!=='senior'?a.specialist.skill*10:0))+'% / '+(v.trainingBonus+(a.priority==='senior'?10:a.priority==='youth'?-10:0)+(a.specialist&&a.specialist.focus!=='youth'?a.specialist.skill*10:0))+'%')}${!v.levels.coach?notice(tr('Angajează mai întâi un antrenor asistent.','Hire an assistant coach first.')):''}</div>`;
 const stadiumServices=()=>{const q=v.services;if(!q)return '';const p=q.pending,expected=v.commercial?.attendance??Math.min(v.capacity,v.supporters),state=q.level?'active':p?'building':'available';
 const action=q.level?button('club-downsize',tr('Închide serviciile','Close services'),false,`data-r246-target="services" ${q.canClose?'':'disabled'}`):p?button('club-complete',tr('Finalizează','Complete'),false,`data-r259-id="${p.id}" ${p.ready&&v.canManage?'':'disabled'}`):button('club-invest',tr('Comandă','Order')+' · '+euro(q.cost),false,`data-r246-target="services" ${q.canOrder?'':'disabled'}`);
 const status=q.level?tr('Activ · venit la meciurile de acasă','Active · revenue from home matches'):p?p.ready?tr('Gata de finalizare','Ready to complete'):tr('În construcție · ','Building · ')+p.remaining+' '+tr('zile sportive','sporting days'):tr('Investiție opțională','Optional investment');
 const reason=!v.canManage?tr('Investițiile sunt blocate în această fază.','Investments are unavailable during this phase.'):!p&&!q.level&&q.busy?tr('Există deja un proiect de infrastructură.','A facility project is already pending.'):!p&&!q.level&&!q.affordable?tr('Sold insuficient.','Insufficient cash.'):'';
 return `<div class="mfw-stadium-services" data-mfw-stadium-services="${state}"><p><b>${tr('Servicii pentru spectatori','Matchday services')}</b> · <span>${esc(status)}</span></p>${cx3Facts([[tr('Cerere estimată','Estimated attendance'),expected+'/'+v.capacity],[tr('Venit estimat / meci acasă','Estimated receipts / home match'),euro(q.perHome)],[tr('Întreținere / 30 zile','Upkeep / 30 days'),euro(q.upkeep)]])}${q.level?notice(tr('Încasări efective în sezon: ','Actual season receipts: ')+euro(q.seasonIncome)+(v.lastAttendance?.servicesIncome!==undefined?' · '+tr('Ultimul meci acasă: ','Last home match: ')+euro(v.lastAttendance.servicesIncome):'')):notice(tr('Investiție ','Investment ')+euro(q.cost)+' · '+q.days+' '+tr('zile sportive','sporting days'))}<p class="r23-note">${tr('Maximum 500 de spectatori deserviți; întreținere după finalizare.','Serves up to 500 spectators; upkeep after completion.')}</p>${!q.level&&!p?notice(q.paybackSeasons===null?tr('Nu se amortizează la cererea actuală.','No payback at current demand.'):tr('Scenariu: recuperare în aproximativ ','Scenario: payback in about ')+q.paybackSeasons+' '+tr('sezoane complete la cerere constantă, cu 13 scadențe de întreținere/sezon, fără cupe.','full seasons at constant demand, with 13 upkeep periods/season, excluding cups.')):''}${q.level?notice(tr('Închiderea oprește beneficiul și întreținerea viitoare; investiția nu se rambursează.','Closing stops the benefit and future upkeep; the investment is not refunded.')):''}${reason?notice(reason):''}<div class="mfw-stadium-services-action">${action}</div></div>`;};
 // Display the actual existing asset before the next decision. Grandfathered
 // investments at historical physical 2/4 retain their precise contributions.
 const facilitySummary=x=>!['stadium','academy','training','medical'].includes(x.target)?'':ax09FacilityComparison(s,v,x)+(x.ruleOf3&&[2,4].includes(x.level)?`<p class="r23-note" data-mfw-rule3-grandfathered>${tr('Investiție istorică păstrată exact. Următoarea dezvoltare merge direct la Advanced.','Historical investment preserved exactly. The next upgrade goes directly to Advanced.')}</p>`:'');
 const investmentReasons=x=>[!v.canManage?tr('Indisponibil în această fază','Unavailable during this phase'):'',!x.affordable?tr('Sold insuficient','Insufficient cash'):'',x.busy?tr('Există deja un proiect în această categorie','A project is already active in this category'):''].filter(Boolean);
 const rows=targets=>v.investments.filter(x=>targets.includes(x.target)).map(x=>{
  const facility=['stadium','academy','training','medical'].includes(x.target);
  const preview=facility&&x.ruleOf3&&x.target!=='stadium',work=preview&&a.projects?.find(p=>p.target===x.target);
  const reasons=work||x.cost===null?[]:investmentReasons(x),reasonId='mfw-invest-block-'+x.target;
  const facts=work?[tr('Termen ','Due ')+sportingDate(work.dueDay),tr('Întreținere după finalizare: +','Upkeep after completion: +')+euro(root.MFWClub.facilityPreview(s,x,work).extra)+' / 30 '+tr('zile','days')]:[x.cost!==null&&x.extraUpkeep!==undefined?tr('Întreținere după finalizare: +','Upkeep after completion: +')+euro(x.extraUpkeep)+' / 30 '+tr('zile','days'):'',a.active&&x.cost!==null?x.days+' '+tr('zile sportive','sporting days'):''].filter(Boolean);
  return `<div class="r246-invest-row mfw-cx3-investment${facility?' mfw-uat04-facility':''}" data-r24121-facility="${x.target}"><div><b>${labels[x.target]}</b><span class="r24121-level">${x.level===0?tr('Post vacant','Vacant'):clubLevelText(s,x.target,x.level)}${x.seatGain?' · +'+x.seatGain+' '+tr('locuri','seats'):x.cost===null?'':' → '+(x.ruleOf3||['coach','physio','scout'].includes(x.target)?tierText(work?root.MFWClub.visibleLevel(x.target,work.level):x.nextVisibleLevel):tr('Nivel','Level')+' '+x.nextVisibleLevel)}</span>${facilitySummary(x)}${preview?'':x.target==='stadium'&&x.cost!==null?cx3Info(tr('Estimare venituri','Revenue estimate'),notice(effect(x))):notice(x.cost===null?info[x.target]:effect(x))}${facts.length?`<div class="mfw-uat04-invest-facts">${facts.map(t=>`<small>${esc(t)}</small>`).join('')}</div>`:''}</div><span class="r25104-invest-actions">${work?notice(work.ready?tr('Gata de finalizare','Ready to complete'):tr('În construcție','Under construction')):x.cost===null?notice(tr('Nivel maxim','Maximum level')):button('club-invest',x.seatGain?tr('Extinde','Expand')+' · '+euro(x.cost):(a.active?(x.level===0?tr('Recrutează','Recruit'):tr('Comandă','Order')):(x.level===0?tr('Angajează','Hire'):tr('Îmbunătățește','Upgrade')))+' · '+euro(x.cost),false,`data-r246-target="${x.target}" ${reasons.length?`disabled aria-describedby="${reasonId}"`:''}`)}${reasons.length?`<small class="mfw-uat04-block-reason" data-uat04-block-reason id="${reasonId}">${esc(reasons.join(' · '))}</small>`:''}${x.canDownsize?button('club-downsize',tr('Redu','Reduce')+(x.seatLoss?' · −'+x.seatLoss:x.downVisibleLevel&&x.ruleOf3?' · '+tierText(x.downVisibleLevel):''),false,`data-r246-target="${x.target}" title="${esc(tr('Economisești ','Save ')+euro(x.downUpkeep)+' / 30 '+tr('zile','days'))}" ${!v.canManage?'disabled':''}`):''}${x.canDownsize&&!v.canManage&&x.cost===null?`<small class="mfw-uat04-block-reason" data-uat04-block-reason>${tr('Indisponibil în această fază','Unavailable during this phase')}</small>`:''}</span></div>`;
 }).join('');

 return `<section class="r23-card" data-r246-club><h2>${tr('Dezvoltarea clubului','Club development')}</h2><div class="r23-metrics r23-summary"><div><strong>${v.capacity}</strong><span>${tr('Locuri stadion','Stadium seats')}</span></div><div><strong>${v.supporters}</strong><span>${tr('Suporteri','Supporters')}</span></div><div><strong>${v.reputation}/100</strong><span>${tr('Reputație','Reputation')}</span></div></div>${v.lastAttendance?notice(tr('Ultimul meci acasă','Last home match')+': '+v.lastAttendance.attendance+'/'+v.lastAttendance.capacity+' · '+euro(v.lastAttendance.income)):notice(tr('Biletele se încasează după meciurile disputate acasă.','Tickets are collected after played home matches.'))}${!v.canManage?notice(tr('Investițiile sunt disponibile înaintea etapelor de campionat.','Investments are available before league rounds.')):''}${advancedPanel()}<h3>${tr('Infrastructură','Facilities')}</h3>${rows(['stadium','academy','training','medical'])}${stadiumServices()}<h3>${tr('Staff','Staff')}</h3>${rows(['coach','physio','scout'])}${staffPanel()}${notice((root.MFWClub.trainingPolicy(s)?tr('Infrastructură · pregătire +','Facilities · training +')+root.MFWClub.trainingPoints(s)+tr(' puncte / 10 zile eligibile · ',' points / 10 eligible days · '):tr('Beneficii de bază: pregătire +','Base benefits: training +')+v.trainingBonus+'% · ')+tr('recuperare −','recovery −')+v.injuryReduction+' '+tr('zile','days')+(root.MFWCalendar.medicalPolicy(s)?tr(' din 14',' out of 14'):'')+' · '+tr('juniori +','youth +')+v.academyBonus)}${notice(s.finance?.economyStartDay!==undefined?tr('Întreținerea nivelurilor finalizate intră în costul operațional. Reducerea unui nivel scade costurile și beneficiile, fără rambursare.','Completed upgrades add upkeep to operating costs at future due dates. Reducing a level cuts costs and benefits, without refund.'):tr('Costurile recurente de staff sunt incluse în costul operațional Basic.','Basic staff upkeep is included in operating costs.'))}</section>${sponsorPanel(v)}`;}
// AX07: contextual academy profiles based on existing records, without mutation.
function ax07SeniorReference(s){
 const own=C.user(s).players,xi=new Set(s.lineup);
 return Object.fromEntries(playerRoles.map(role=>{const peers=own.filter(p=>p.role===role).sort((a,b)=>M.quality(a)-M.quality(b)||a.id.localeCompare(b.id));return [role,{count:peers.length,weakest:peers[0]||null,starter:peers.find(p=>xi.has(p.id))||null}];}));
}
function ax07YouthHistory(a,v,season){
 const rows=[];
 for(const h of (a.competition?.history||[]).filter(h=>h.season>=season-3&&h.season<season).sort((x,y)=>x.season-y.season)){const matches=h.players.filter(p=>p.id===v.player.id);if(matches.length===1&&!rows.some(r=>r.season===h.season)){const p=matches[0];rows.push({season:h.season,ovr:p.ovr,apps:p.apps,minutes:p.minutes,goals:p.goals,gains:p.gains,current:false});}}
 return [...rows,{season,ovr:v.ovr,apps:v.youth.apps,minutes:v.youth.minutes,goals:v.youth.goals,gains:v.youth.gains,current:true}];
}
function academyDelegation(s){
 const plan=C.academyPlan(s);
 if(!plan)return '';
 const {candidate:v,enabled:on,reason}=plan;
 const message=v?[
  (on?tr('Candidat','Candidate'):tr('La activare','On activation'))+' · '+C.playerDisplayName(v.name),
  role(v.role),v.rotation?tr('Rotație','Rotation'):tr('Primul 11','Starting XI'),'OVR '+v.quality,'POT '+v.potential,euro(v.wage)+tr(' / 30 zile',' / 30 days')
 ].join(' · '):({
  done:tr('Promovat în acest sezon','Promoted this season')+' · '+(plan.name?C.playerDisplayName(plan.name):'')+
   (plan.minutes==null?'':' · '+plan.minutes+tr(' min în campionat',' league min')),
  market:plan.alternative?tr('Prioritate pe piață','Market priority')+' · '+role(plan.alternative.role)+' +'+plan.alternative.gain+' OVR · '+euro(plan.alternative.cost):'',
  window:tr('Așteptăm fereastra de înscriere.','Waiting for the registration window.'),
  capacity:tr('Stafful a atins ținta de lot. Poți promova manual.','Staff squad target reached. You can promote manually.'),
  quality:tr('Niciun junior pregătit pentru primul 11 sau rotație.','No junior ready to start or rotate.'),
  budget:tr('Restanțe sau rezervă sub 90 de zile.','Overdue bills or less than 90 days in reserve.')
 })[reason];
 const label=on?tr('Preia manual','Take control'):tr('Deleagă','Delegate');
 const help=tr('Maximum o promovare automată pe sezon. O promovare manuală ocupă acest loc.','One automatic promotion per season at most. A manual promotion uses this slot.');
 const rotation=s.managementBasic.autoLineup?tr('Antrenorul decide rotația.','The coach handles rotation.'):tr('Tu alegi primul 11.','You pick the starting XI.');
 return `<div class="mfw-academy-delegate" data-econ09="${reason}"><div><b>${tr('Promovări U20','U20 promotions')} · ${on?tr('Delegat','Delegated'):tr('Manual','Manual')}</b><span>${esc(message)}</span></div>${button('management-delegate',label,false,`data-r247d-task="academy" data-r247d-enabled="${!on}" ${plan.canManage?'':'disabled'}`)}<small>${help} ${rotation}</small></div>`;
}
function academyOutcomes(report,total){
 const metric=(label,value)=>'<span><small>'+esc(label)+'</small><b>'+esc(value)+'</b></span>';
 return '<div class="mfw-academy-outcomes" data-econ08>'+
  metric(tr('Promovați · în lot','Promoted · in squad'),total+' · '+report.inSquad)+
  metric(tr('Încasări din vânzări','Sales revenue')+' ('+report.sold+')',euro(report.receipts))+
  metric(tr('Lucrări plătite','Projects paid'),euro(report.works))+
  metric(tr('Întreținere cumulată','Upkeep billed'),euro(report.upkeep))+'</div>';
}
function academyBalance(report){
 const diff=report.coverage;
 const label=diff<0?tr('Costuri rămase de acoperit','Costs left to cover'):tr('Excedent din vânzări','Sales surplus');
 const mode=report.mode==='auto'?tr('delegat','delegated'):report.mode==='review'?tr('verificare','review'):tr('manual','manual');
 const due=report.expiring?`<b data-econ10-due>${tr('Contracte care expiră','Expiring contracts')} · ${report.expiring} (${mode})</b>`:'';
 return `<div class="mfw-academy-balance" data-econ10><span>${label} · <b>${esc(euro(Math.abs(diff)))}</b></span>${due}</div><small class="r23-note">${tr('Primele vânzări minus lucrări și întreținere. Salariile seniorilor sunt separate.','First sales less projects and upkeep. Senior wages are separate.')}</small>`;
}
function graduateTerms(g){
 if(g?.away)return '<small>'+tr('Împrumutat la alt club','Out on loan')+'</small>';
 if(!g?.valuation)return '';
 const {initial,current,base}=g.valuation,c=g.contract;
 const value=tr('Valoare estimată','Estimated value')+' · '+euro(initial)+' → '+euro(current)+' · '+tr('Preț de bază','Base sale price')+' '+euro(base);
 const terms=[(c.due?tr('Expiră în S','Expires S'):tr('Contract până în S','Contract through S'))+c.expires];
 if(c.renewals)terms.push(tr('Prelungiri','Renewals')+' '+c.renewals);
 if(c.forecast){
  const reasons={regular:tr('titular','regular starter'),role:tr('acoperire pe post','position cover'),potential:tr('potențial','potential'),budget:tr('buget','budget'),listed:tr('listat','listed'),depth:tr('rezervă','squad depth'),age:tr('vârstă','age')};
  terms.push((c.forecast.approve?tr('Prelungire probabilă','Renewal likely'):tr('Plecare probabilă','Departure likely'))+' ('+reasons[c.forecast.reason]+')');
 }
 return `<small data-econ10-value>${esc(value)}</small><small data-econ10-contract="${c.due?'due':'active'}">${esc(terms.join(' · '))}</small>`;
}
function graduateOutcome(g){
 if(g?.sale)return '<small data-econ08-sale>'+tr('Prima vânzare','First sale')+' · S'+g.sale.season+' · '+esc(euro(g.sale.amount))+'</small>';
 const r=g?.progress;
 if(!r)return '';
 const detail=r.eligible?tr('Prag atins. Este necesar un cumpărător.','Threshold met. A buyer is required.'):
  tr('Prag de vânzare · ','Sale threshold · ')+r.archived+'/'+r.required+tr(' min validate',' confirmed min')+
  (r.current?' · '+r.current+tr(' min se adaugă la finalul sezonului',' min added at season end'):tr(' · contează sezoanele încheiate',' · completed seasons count'));
 return '<small data-econ08-progress>'+esc(detail)+'</small>';
}
function ax07JuniorProfile(s,a,v,refs,report){
 const p=v.player,r=refs[p.role],ref=r.weakest,delta=ref?v.ovr-M.quality(ref):null,starter=r.starter,season=C.seasonNumber(s),rows=ax07YouthHistory(a,v,season),last=rows.at(-2);
 const reason=!v.canPromote?tr('Promovarea este blocată de regulile actuale.','Promotion is blocked by current rules.'):!ref?tr('Analizează acoperirea postului.','Review position coverage.'):delta>=0?tr('OVR cel puțin egal cu seniorul de referință. Merită evaluat pentru lot.','OVR at least equals the senior reference. Consider for the squad.'):tr('OVR sub seniorul de referință. Analizează dezvoltarea la U20.','OVR below the senior reference. Review U20 development.');
 return `<div class="mfw-ax07-profile" data-ax07-profile data-youth-id="${esc(p.id)}" data-ovr="${v.ovr}" data-senior-count="${r.count}" data-reference="${esc(ref?.id||'')}" data-delta="${delta??''}" data-wage="${v.wage}" data-expires="${v.expires}" data-can-promote="${v.canPromote}"><b>${p.age>=a.maxAge?tr('Ultimul sezon U20','Final U20 season'):tr('Dezvoltare U20','U20 development')} · ${tr('Din S','Since S')}${v.joinedSeason}</b><p>${tr('Energie U20','U20 energy')} ${v.youth.energy}% · ${tr('Pregătire','Sharpness')} ${v.youth.sharpness}% · POT − OVR: ${v.potential-v.ovr}</p><p>${tr('Seniori pe postul principal','Seniors in primary position')}: <b>${r.count}</b>. ${ref?esc(C.playerDisplayName(ref.name))+' · '+M.quality(ref)+' OVR · Δ '+signed(delta):'—'}${starter?' · '+tr('Titular minim','Lowest starter')+' '+M.quality(starter)+' OVR':''}.</p><p><b>${esc(reason)}</b> ${tr('Comparație orientativă, nu garanție de titularizare.','Comparison is indicative, not a guarantee of selection.')}</p><p>${tr('Promovare: taxă 0, salariu suplimentar / 30 zile','Promotion: zero fee, additional wage / 30 days')} <b>${euro(v.wage)}</b> · ${tr('Contract până la finalul S','Contract through S')}${v.expires}. ${tr('Verifică înscrierea în competiții.','Check competition registration.')}</p>${report?.required?`<p data-econ08-rule>${tr('Vânzare din S','Sale from S')}${season+1} · ${report.required}${tr(' minute de campionat în sezoane încheiate.',' league minutes in completed seasons.')}</p>`:''}<div class="mfw-ax07-history"><b>${tr('Evoluție U20 înregistrată','Recorded U20 development')}${last?' · '+signed(v.ovr-last.ovr)+' OVR':''}</b>${rows.map(r=>`<div class="mfw-ax07-year" data-ax07-season="${r.season}" data-ovr="${r.ovr}" data-current="${r.current}"><b>S${r.season}${r.current?' · '+tr('Acum','Now'):''}</b><span>${r.ovr} OVR · ${r.apps}/${r.minutes}/${r.goals} · +${r.gains}</span></div>`).join('')}<small>${last?tr('Maximum 3 sezoane precedente disponibile; M/MIN/G și creșteri de atribute.','Up to 3 available previous seasons; P/MIN/G and attribute gains.'):tr('Nicio arhivă anterioară pentru acest junior.','No earlier archive for this youth player.')}</small></div></div>`;
}
function ax07PromotionRecord(s,v,owned,report){
 const p=owned.get(v.player.id),q=p?s.squad?.players[p.id]:null,delta=p?M.quality(p)-M.quality(v.player):null;
 return `<article class="r23-event mfw-ax07-graduate" data-ax07-graduate="${esc(v.player.id)}" data-in-squad="${!!p}"><b>${esc(C.playerDisplayName(v.player.name))} · ${esc(role(v.player.role))}</b><small>S${v.season} · ${tr('La promovare','At promotion')} ${M.quality(v.player)} OVR${v.youth?' · U20 '+v.youth.minutes+' min':''}</small>${graduateTerms(report?.graduates[v.id])}${graduateOutcome(report?.graduates[v.id])}${p?`<span>${tr('În lotul actual','In current squad')}: ${M.quality(p)} OVR (${signed(delta)}) · ${tr('Campionat','League')} ${p.apps}/${p.minutes}/${p.goals}${q?' · '+euro(q.wage)+'/30 '+tr('zile','days'):''}</span>${contextLink('player',tr('Profil senior','Senior profile'),{id:p.id})}`:report?.graduates[v.id]?.away?'':notice(tr('Nu mai este în lotul actual.','No longer in the current squad.'))}</article>`;
}
// UCX-04: use the actual junior read model, not formatted table cells.
function academySortRecord(v,labels){
 return {name:C.playerDisplayName(v.player.name),role:v.player.role,age:v.player.age,ovr:v.ovr,pot:v.potential,apps:v.youth.apps,gains:v.youth.gains,focus:labels[v.youth.focus]||v.youth.focus};
}
function staffSortRecord(name,level,base,wage){
 return {name,level:Number.isFinite(level)?level:null,cost:Number.isFinite(base)&&Number.isFinite(wage)?base+wage:null};
}
function mountStaffSort(register){
 if(!register||register.hasAttribute('data-mfw-staff-sorted'))return;
 const records=[...register.querySelectorAll(':scope > [data-mfw-cx3-staff-role]')].map(node=>({node,data:staffSortRecord(node.querySelector('.mfw-staff-current b')?.textContent.trim()||node.dataset.mfwCx3StaffRole,Number(node.dataset.ax08Level),node.dataset.ax08Base===''?null:Number(node.dataset.ax08Base),Number(node.dataset.ax08Wage))}));
 if(!records.length)return;
 const head=document.createElement('div'),controls=[];
 head.className='mfw-staff-sort-heading';head.setAttribute('role','group');head.setAttribute('aria-label',tr('Sortează personalul','Sort staff'));
 let order=null;
 for(const [field,label] of [['name',tr('Post','Role')],['level',tr('Nivel','Level')],['cost',tr('Cost / 30 zile','Cost / 30 days')]]){
  const b=document.createElement('button'),caption=document.createElement('span'),arrow=document.createElement('i');
  b.type='button';b.className='mfw-trx-sort';b.dataset.mfwStaffSort=field;caption.textContent=label;arrow.setAttribute('aria-hidden','true');b.append(caption,arrow);head.append(b);controls.push([field,b,arrow,label]);
  b.setAttribute('aria-pressed','false');b.dataset.mfwTrxDirection='none';b.setAttribute('aria-label',label+' · '+tr('sortează crescător','sort ascending'));
  b.addEventListener('click',()=>{
   order={field,direction:order?.field===field&&order.direction==='asc'?'desc':'asc'};
   for(const r of trxSortedRecords(records,field,order.direction,lang()))register.append(r.node);
   for(const [f,control,mark,title] of controls){const active=f===order.field,dir=active?order.direction:'none';control.dataset.mfwTrxDirection=dir;control.setAttribute('aria-pressed',String(active));mark.textContent=dir==='asc'?'▲':dir==='desc'?'▼':'';control.setAttribute('aria-label',title+' · '+(dir==='asc'?tr('sortează descrescător','sort descending'):tr('sortează crescător','sort ascending')));}
   b.focus({preventScroll:true});
  });
 }
 register.dataset.mfwStaffSorted='';register.prepend(head);
}
function youthAcademyPanel(s,a){const report=C.academyReport(s),seniorRefs=ax07SeniorReference(s),seniorOwned=new Map(C.user(s).players.map(p=>[p.id,p]));const c=a.competition,title=tr('Academie U20','U20 Academy'),blocked=a.blocked==='window'?tr('Promovări doar în ferestrele de înscriere.','Promotions in registration windows only.'):tr('Păstrează cel puțin un portar și zece jucători de câmp.','Keep at least one goalkeeper and ten outfield players.');const labels={balanced:tr('Echilibrat','Balanced'),technical:tr('Tehnică','Technical'),tactical:tr('Tactică','Tactical'),fitness:tr('Fizic','Fitness'),recovery:tr('Recuperare','Recovery')},page=(id,label,icon,body)=>`<section data-r251032-page="${id}" data-r251032-title="${esc(label)}" data-r251032-icon="${icon}">${body}</section>`,row=c.table.find(r=>r.id===s.clubId),rank=c.table.indexOf(row)+1;
 const roster=`<div class="mfw111-youth-toolbar mfw-rule3-roster-toolbar"><span class="mfw-rule3-roster-count" title="${tr('Juniori / capacitate · Seniori / capacitate · Nivel academie','Youth / capacity · Seniors / capacity · Academy level')}"><span><b>${a.players.length}/${a.capacity}</b> U20 · <b>${a.seniorSize}</b> ${tr('Sen.','Sr')}</span><small>${clubLevelText(s,'academy',a.level)}</small></span><label class="r23-field"><small>XI</small><select data-mfw111-selection aria-label="${tr('Selecție XI','XI selection')}" ${c.canManage?'':'disabled'}><option value="quality" ${c.selection==='quality'?'selected':''}>${tr('Performanță','Performance')}</option><option value="development" ${c.selection==='development'?'selected':''}>${tr('Rotație / dezvoltare','Rotation / development')}</option></select></label></div><div class="r23-table-wrap r252-academy-table mfw111-youth-list mfw-rule3-player-scroll" role="region" aria-label="${tr('Lista jucătorilor U20, derulare','U20 players, scrollable list')}" tabindex="0"><table data-mfw-comp-fields="name,role,age,ovr,pot,apps,gains,focus" data-mfw-academy-table><colgroup><col class="mfw-rule3-name-col"><col class="mfw-academy-role-col"><col class="mfw-academy-age-col"><col class="mfw-rule3-rating-col"><col class="mfw-rule3-rating-col"><col class="mfw-rule3-match-col"><col class="mfw-rule3-growth-col"><col class="mfw-rule3-focus-col"></colgroup><thead><tr><th scope="col">${tr('Jucător','Player')}</th><th scope="col">${tr('Post','Pos')}</th><th scope="col">${tr('Vârstă','Age')}</th><th scope="col">OVR</th><th scope="col">POT</th><th scope="col">${tr('M/MIN/G','P/MIN/G')}</th><th scope="col">${tr('Creșt./XP','Gains/XP')}</th><th scope="col">${tr('Plan','Plan')}</th></tr></thead><tbody>${a.players.map(v=>`<tr data-r252-player="${esc(v.player.id)}" data-mfw-comp-record="${esc(JSON.stringify(academySortRecord(v,labels)))}"><td><details class="mfw-rule3-player-details" data-mfw-rule3-player="${esc(v.player.id)}"><summary class="mfw-rule3-player-summary" title="${esc(C.playerDisplayName(v.player.name))}"><span class="mfw-rule3-player-name"><b>${esc(C.playerDisplayName(v.player.name))}</b></span></summary><div class="mfw-rule3-player-actions"><p class="r23-note" data-fr01c-youth-attributes>${attrsFor(v.player).map(([k,label])=>esc(label)+': '+v.player[k]).join(' · ')}</p><label class="r23-field"><small>${tr('Plan individual','Individual plan')}</small><select data-mfw111-focus="${esc(v.player.id)}" aria-label="${esc(C.playerDisplayName(v.player.name))} · ${tr('Antrenament','Training')}" ${c.canManage?'':'disabled'}>${c.focuses.map(k=>`<option value="${k}" ${v.youth.focus===k?'selected':''}>${labels[k]}</option>`).join('')}</select></label>${button('academy-promote',tr('Promovează','Promote'),true,`data-r252-id="${esc(v.player.id)}" ${v.canPromote?'':'disabled'}`)}${!v.canPromote?notice(blocked):''}${ax07JuniorProfile(s,a,v,seniorRefs,report)}</div></details></td><td>${esc(v.player.role)}</td><td>${v.player.age}</td><td><b>${v.ovr}</b></td><td>${v.potential}</td><td>${v.youth.apps} / ${v.youth.minutes} / ${v.youth.goals}</td><td>${v.youth.gains}/5 · ${v.youth.xp}/12</td><td class="mfw-rule3-focus-value" title="${esc(labels[v.youth.focus])}">${labels[v.youth.focus]}</td></tr>`).join('')}</tbody></table>${cx3Info(tr('Reguli promovare','Promotion rules'),`<p class="r23-note mfw-rule3-roster-note">${blocked} ${tr('Promovare fără taxă; contract senior, salariu și reguli de înscriere existente.','No transfer fee; senior contract, wages and existing registration rules.')}</p>`)}</div>`;
 const league=`<div class="mfw111-youth-toolbar"><span><b data-uat01-own-youth>${esc(C.user(s).name)} U20</b> · D${s.tier} · S${C.seasonNumber(s)} · ${tr('Loc','Rank')} ${row.p?rank:'—'}/${c.clubs} · ${row.pts} ${tr('pct','pts')}</span><span>${tr('Ultimul','Last')}: ${c.last?`${esc(c.last.opponent)} ${c.last.gf}–${c.last.ga}`:'—'} · ${tr('Următorul','Next')}: ${c.next?esc(c.next):'—'}</span></div><p class="r23-note">${tr('MFW 2D · 11 contra 11 · automat după etapa seniorilor.','MFW 2D · 11-a-side · auto after senior round.')}${c.openingRound?tr(' Sezon parțial de la etapa ',' Partial season from round ')+(c.openingRound+1)+'.':''}</p><div class="r23-table-wrap mfw111-youth-standings" tabindex="0" role="region" aria-label="${tr('Clasament U20','U20 standings')}"><table data-mfw-comp-fields="rank,name,p,w,d,l,gd,pts"><thead><tr><th>#</th><th>${tr('Club','Club')}</th><th>${tr('M','P')}</th><th>${tr('V','W')}</th><th>${tr('E','D')}</th><th>${tr('Î','L')}</th><th>+/-</th><th>${tr('Pct','Pts')}</th></tr></thead><tbody>${c.table.map((v,i)=>`<tr class="${v.id===s.clubId?'mfw111-own':''}" data-mfw-comp-record="${esc(JSON.stringify(competitionSortRecord(v,v.p?i+1:null)))}"><td>${v.p?i+1:'—'}</td><td>${esc(v.name)}</td><td>${v.p}</td><td>${v.w}</td><td>${v.d}</td><td>${v.l}</td><td>${v.gf-v.ga}</td><td><b>${v.pts}</b></td></tr>`).join('')}</tbody></table></div>`;
 const history=`${button('academy-selection',tr('Selecționata U20','U20 selection'))}${academyDelegation(s)}<h3>${tr('Rezultatele academiei','Academy results')}</h3>${academyOutcomes(report,a.promotions.length)}${academyBalance(report)}<h3>${tr('Traseu spre seniori','Path to senior squad')}</h3>${a.promotions.length?a.promotions.slice().reverse().sort((x,y)=>Number(!!report.graduates[y.id]?.contract?.due)-Number(!!report.graduates[x.id]?.contract?.due)).map(v=>ax07PromotionRecord(s,v,seniorOwned,report)).join(''):notice(tr('Nicio promovare înregistrată.','No recorded promotions.'))}<h3>${tr('Arhivă U20','U20 archive')}</h3><p class="r23-note">${tr('Academii domestice persistente','Persistent domestic academies')}: <b>${c.domesticAcademies}</b> · ${tr('Absolvenți AI','AI graduates')}: <b>${c.graduates}</b>.</p>${c.history.length?c.history.slice().reverse().map(v=>`<details><summary>S${v.season} · D${v.tier} · ${tr('Loc','Rank')} ${v.rank} · ${v.played} ${tr('meciuri','matches')}</summary><div class="mfw111-archive">${v.players.map(p=>`<div>${esc(C.playerDisplayName(p.name))} · ${p.role} · OVR ${p.ovr} · ${p.apps}/${p.minutes}/${p.goals} · +${p.gains}</div>`).join('')}</div></details>`).join(''):notice(tr('Istoricul U20 va fi disponibil după încheierea sezonului.','U20 history will be available after the season ends.'))}`;
 return `<section class="r23-card" id="r252-academy" data-r252-academy><h2>${title}</h2><div class="r252-academy-content mfw111-academy" data-r251032-pages="academy:workspace" data-mfw-academy-cx>${page('roster',tr('Jucători','Players'),'profile',roster)}${page('league',tr('Campionat','League'),'attributes',league)}${page('history',tr('Promovări','Promotions'),'history',history)}</div></section>`;}
function academyPanel(s){const a=readView(s,'academy');if(!s.basicEdition)return '';if(a.competition)return youthAcademyPanel(s,a);const title=brandLabel('Academie U20','U20 Academy'),blocked=a.blocked==='window'?tr('Promovarea este disponibilă în ferestrele de înscriere, înaintea meciurilor.','Promotion is available in registration windows, before matches.'):'';return `<section class="r23-card" id="r252-academy" data-r252-academy><h2>${title}</h2><div class="r252-academy-content"><div class="r252-academy-kpis"><span><b>${clubLevelText(s,'academy',a.level)}</b></span><span><b>${a.players.length}/${a.capacity}</b> ${tr('Juniori','Youth')}</span><span><b>${a.seniorSize}</b> ${tr('Seniori','Seniors')}</span><span><b>${a.promotions.length}</b> ${tr('Promovați','Promoted')}</span></div>${!a.active?`<p>${tr('Formează un lot persistent de opt juniori. La finalul sezonului aceștia cresc, iar locurile libere sunt completate.','Form a persistent squad of eight youth players. At season end they develop and vacant places are filled.')}</p>${button('academy-start',tr('Deschide lotul academiei','Start academy squad'),true,a.canStart?'':'disabled')}`:`<p class="r23-note">${tr('Juniorii au 17–19 ani, nu joacă în prima echipă și nu au salariu de senior până la promovare. Evoluție și recrutare la schimbarea sezonului; juniorii care împlinesc 20 de ani părăsesc academia.','Youth players are 17–19, do not play for the first team and have no senior wage until promoted. Development and intake at season rollover; players leave the academy at age 20.')}</p>${blocked?notice(blocked):''}<div class="r23-table-wrap r252-academy-table"><table><thead><tr><th>${tr('Jucător','Player')}</th><th>${tr('Post','Role')}</th><th>${tr('Ani','Age')}</th><th>OVR</th><th>POT</th><th>${tr('Salariu / 30 zile','Wage / 30 days')}</th><th>${tr('Decizie','Action')}</th></tr></thead><tbody>${a.players.map(v=>`<tr data-r252-player="${esc(v.player.id)}"><td><details><summary>${esc(C.playerDisplayName(v.player.name))}</summary><small>${attrsFor(v.player).map(([k,label])=>esc(label)+': '+v.player[k]).join(' · ')}</small></details></td><td title="${esc(role(v.player.role))}">${v.player.role}</td><td>${v.player.age}</td><td><b>${v.ovr}</b></td><td>${v.potential}</td><td>${euro(v.wage)}</td><td>${button('academy-promote',tr('Promovează','Promote'),true,`data-r252-id="${esc(v.player.id)}" ${a.blocked?'disabled':''}`)}</td></tr>`).join('')}</tbody></table></div>${a.players.length?'':notice(tr('Lotul este gol. Următoarea generație vine la începutul sezonului.','The squad is empty. The next intake arrives at season start.'))}<p class="r23-note">${tr('Promovare fără taxă de transfer; contract până la finalul sezonului','No transfer fee; contract through the end of season')} ${C.seasonNumber(s)+1}.</p>${a.promotions.length?`<details data-r252-history><summary>${tr('Istoric promovări','Promotion history')} (${a.promotions.length})</summary>${a.promotions.slice().reverse().map(v=>`<p>S${v.season} · ${esc(C.playerDisplayName(v.player.name))} · ${v.player.role} · OVR ${M.quality(v.player)}</p>`).join('')}</details>`:''}`}</div></section>`;}
function cx3Facts(facts,cls=''){return `<dl class="mfw-cx3-facts ${cls}">${facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;}
function cx3Info(label,html){return `<details class="mfw-cx3-info"><summary>${esc(label)}</summary>${html}</details>`;}
function cx3ClubSummary(v){
 if(!v)return '';
 const a=v.advanced,items=[[tr('Stadion','Stadium'),v.capacity+' '+tr('locuri','seats')],[tr('Suporteri','Supporters'),String(v.supporters)],[tr('Reputație','Reputation'),v.reputation+'/100']];
 if(v.popularity!==undefined)items.push([tr('Popularitate','Popularity'),v.popularity+'/100']);
 if(a?.active)items.push([tr('Personal de bază','Core staff'),a.staff.filter(p=>p.level).length+'/'+a.staff.length],[tr('Proiecte active','Active projects'),String(a.projects.length)+(a.projects.some(p=>p.ready)?' · '+a.projects.filter(p=>p.ready).length+' '+tr('gata','ready'):'')]);
 items.push([tr('Sponsor','Sponsor'),v.sponsor?sponsorName(v.sponsor.plan):tr('Nesemnat','Not signed')]);
 return cx3Facts(items,'mfw-cx3-club-status');
}
// AX13: read-only club legacy.
function ax13LegacyData(history,current,finished,cups,activeCup,own,events,promotions){
 const seasons=[...history.map(r=>({...r,finished:true})),{...current,finished}].sort((a,b)=>a.season-b.season);
 const complete=seasons.filter(r=>r.finished&&r.played>0),scored=complete.filter(r=>Number.isFinite(r.points)&&Number.isFinite(r.gf));
 const byCup=new Map();
 for(const h of cups)byCup.set(h.season+':'+(h.kind||'world'),{season:h.season,kind:h.kind||'world',winner:h.winner,entrants:h.entrants||[]});
 if(activeCup&&activeCup.status==='complete'){
  const c=activeCup;byCup.set(c.season+':'+(c.kind||'world'),{season:c.season,kind:c.kind||'world',winner:c.rounds.at(-1)?.[0]?.winner,entrants:c.teams||[]});
 }
 const won=[...byCup.values()].filter(r=>r.winner===own);
 const trophies=[...complete.filter(r=>r.rank===1).map(r=>({season:r.season,kind:'league',tier:r.tier})),...won.map(r=>({season:r.season,kind:r.kind}))].sort((a,b)=>b.season-a.season||a.kind.localeCompare(b.kind));
 const best=(rows,cmp)=>rows.slice().sort((a,b)=>cmp(a,b)||a.season-b.season)[0]||null;
 const records={finish:best(complete,(a,b)=>a.tier-b.tier||a.rank-b.rank),points:best(scored,(a,b)=>b.points/b.played-a.points/a.played),goals:best(scored,(a,b)=>b.gf/b.played-a.gf/a.played)};
 const timeline=[{season:1,kind:'founding'}],first=seasons.find(r=>r.wins>0);
 if(first)timeline.push({season:first.season,kind:'first-win'});
 for(const r of complete){
  timeline.push({season:r.season,kind:'league-end',rank:r.rank,clubs:r.clubs,tier:r.tier,points:r.points});
  if(r.rank===1)timeline.push({season:r.season,kind:'league-title',tier:r.tier});
  if(r.to<r.tier)timeline.push({season:r.season,kind:'promotion',tier:r.to});
  if(r.to>r.tier)timeline.push({season:r.season,kind:'relegation',tier:r.to});
 }
 for(const r of won)timeline.push({season:r.season,kind:'cup',competition:r.kind});
 const participation=[...byCup.values(),...(activeCup&&activeCup.status!=='complete'?[{season:activeCup.season,kind:activeCup.kind||'world',entrants:activeCup.teams||[]}]:[])].filter(r=>!['national','national-super'].includes(r.kind)&&r.entrants.some(t=>t.id===own)).sort((a,b)=>a.season-b.season);
 if(participation.length)timeline.push({season:participation[0].season,kind:'international',competition:participation[0].kind});
 for(const p of promotions)if(Number.isSafeInteger(p.day)&&p.day>0)timeline.push({season:p.season,day:p.day,kind:'youth',name:C.playerDisplayName(p.player.name)});
 for(const e of events)if(['completion','investment'].includes(e.kind)&&Number.isSafeInteger(e.day)&&e.day>0)timeline.push({season:Math.floor((e.day-1)/365)+1,day:e.day,kind:'project',target:e.target,level:e.level});
 // Within a season undated events are grouped, never assigned a fabricated day.
 timeline.sort((a,b)=>b.season-a.season||(b.day||0)-(a.day||0));
 return {seasons,trophies,records,timeline};
}
function ax13Compare(data,year){
 const selected=data.seasons.find(r=>r.season===year)||data.seasons.at(-1),previous=data.seasons.find(r=>r.season===selected.season-1)||null;
 const metrics=r=>r&&r.played>0?{points:r.points/r.played,goals:r.gf/r.played,wins:100*r.wins/r.played}:null;
 return {selected,previous,values:metrics(selected),baseline:metrics(previous)};
}
function ax13LegacyModel(s,r){
 const cache=paintReads?.state===s?paintReads:null;if(cache?.legacy)return cache.legacy;
 const data=ax13LegacyData(s.journey?.history||[],r||C.summary(s),s.phase==='complete',s.world?.history||[],s.world?.current,s.clubId,s.clubBasic?.events||[],s.academy?.promotions||[]);
 if(cache)cache.legacy=data;return data;
}
let jobCoach=null;
function jobTouchline(s){
 const m=s.coaching.live,id=(s.coaching.current??s.coaching.extension).club,side=m.home.id===id?'home':'away';
 const team=m[side],t=M.minute(m),phase=t===90?tr('Final','FT'):t===45?tr('Pauză','HT'):'LIVE';
 const view={match:m,appointmentId:id,color:'#2299ce',crowdState:s,crowdCup:s.coaching.cupSession};
 if(jobCoach?.match!==m)jobCoach=null;
 if(jobCoach){
  panel.innerHTML=jobIntervention(team,jobCoach);
  return;
 }
 const cup=s.coaching.cupSession;
 const bar=button('close',cup?'← '+cupName(cup.kind):tr('← Meniu','← Menu'))+(t===90?
   button('job-live-record',cup?tr('Confirmă rezultatul','Record result'):tr('Încheie etapa','Complete round'),true):
   button('job-live-coach',tr('Schimbări','Subs')+' · '+(5-team.subs))+
   button('job-live-full',tr('Simulează restul','Simulate rest'))+
   button('job-live-next',tr('Continuă','Continue')+' +5′',true));
 panel.innerHTML='<section class="mfw109-room job-live">'+spatialBoard(view,m,M.score(m),phase,t)+'<footer>'+bar+'</footer></section>';
 mountSpatial(view);
 const trigger=panel.querySelector('[data-live-coach]');
 if(trigger)trigger.addEventListener('click',()=>panel.querySelector('[data-r23-act="job-live-coach"]')?.click());
}
function jobIntervention(team,d){
 const roles=M.shapeRoles(M.shapeOf(team.plan)),used=Object.values(d.pending),remaining=5-team.subs-used.length;
 const find=id=>team.players.find(p=>p.id===id);
 const row=(p,action,index,label,off,active)=>'<button type="button" class="r23-btn" data-r23-act="'+action+'" data-index="'+index+'" aria-pressed="'+active+'" '+(off?'disabled':'')+'><small>'+esc(label)+'</small><span>'+esc(p.name)+'</span><b>'+Math.round(M.quality(p))+'</b><span>'+Math.round(p.energy)+'%</span></button>';
 const starters=team.xi.map((id,i)=>row(find(d.pending[i]||id),'job-live-pick',i,(d.pending[i]?'↑ ':'')+roles[i],team.inactive.includes(id),d.slot===i)).join('');
 const bench=team.players.map((p,i)=>team.used.includes(p.id)||team.blocked.includes(p.id)||team.inactive.includes(p.id)?'':
  row(p,'job-live-sub',i,p.role,d.slot<0||!M.canPlay(p,roles[d.slot],team.plan)||used.includes(p.id)||(!remaining&&!d.pending[d.slot]),false)).join('');
 const names={press:[tr('Presing','Press'),tr('Jos','Low'),tr('Mediu','Balanced'),tr('Sus','High')],build:[tr('Construcție','Build-up'),tr('Scurt','Short'),tr('Mixt','Mixed'),tr('Direct','Direct')],line:[tr('Linie','Line'),tr('Joasă','Low'),tr('Medie','Mid'),tr('Înaltă','High')]};
 const options=Object.keys(names).map(k=>button('job-live-cycle',names[k][0]+' · '+names[k][1+M.options[k].indexOf(d.plan[k])],d.plan[k]!==team.plan[k],'data-key="'+k+'"')).join('');
 const summary=Object.entries(d.pending).map(([i,id])=>esc(find(team.xi[i]).name)+' → '+esc(find(id).name)).join(' · ');
 return '<section class="mfw-jobs job-roster"><header>'+button('job-live-back',tr('Anulează','Cancel'))+options+button('job-live-apply',tr('Aplică +5′','Apply +5′'),true)+'</header><div class="r23-card" data-job-starters>'+starters+'</div><div class="r23-card"><p role="status">'+tr('Schimbări rămase','Subs left')+' · '+remaining+' / 5<br>'+summary+'</p>'+
 (d.pending[d.slot]?button('job-live-undo',tr('Anulează schimbarea','Undo substitution')):'')+bench+'</div></section>';
}
async function jobLiveControl(a,b){
 const s=current.state,m=s.coaching?.live,t=m?M.minute(m):0;
 const team=m?.[m.home.id===(s.coaching.current??s.coaching.extension)?.club?'home':'away'];
 if(a==='job-live-coach'){
  jobCoach={match:m,slot:team.xi.findIndex((id,i)=>i>0&&!team.inactive.includes(id)),pending:{},plan:{...team.plan}};
  render();return;
 }
 if(a==='job-live-back'){jobCoach=null;render();return;}
 const d=jobCoach;
 if(d&&d.match===m&&a!=='job-live-apply'){
  const top=panel.querySelector('[data-job-starters]')?.scrollTop||0;
  const i=Number(b.dataset.index),key=b.dataset.key;
  if(a==='job-live-pick')d.slot=i;
  if(a==='job-live-sub')d.pending[d.slot]=team.players[i].id;
  if(a==='job-live-undo')delete d.pending[d.slot];
  if(a==='job-live-cycle'){const opts=M.options[key];d.plan[key]=opts[(opts.indexOf(d.plan[key])+1)%opts.length];}
  render();panel.querySelector('[data-job-starters]').scrollTop=top;return;
 }
 const step=a==='job-live-start'?'start':a==='job-live-record'?'record':a==='job-live-full'?'full':'live';
 const action={type:'manager-live',step,minute:t};
 if(a==='job-live-apply'){
  action.plan=d.plan;action.changes=Object.entries(d.pending).map(([slot,id])=>({slot:Number(slot),in:id}));
 }
 if(step==='record'){spatialFocus=false;spatialPending=null;}
 else spatialPending={from:t,auto:step!=='full'&&t<85};
 if(await commit(action)){jobCoach=null;}
}
let jobDraft=null;
function jobRoster(d){
 const players=d.players,slots=M.shapeRoles(d.shape),wanted=slots[d.slot];
 const row=(p,i)=>{
  const starter=i>=0,allowed=p.eligible&&p.role===wanted;
  const why=p.injuryDays?tr('Accidentat','Injured')+' · '+p.injuryDays+' '+tr('z','d'):p.suspended?tr('Suspendat','Suspended'):!p.eligible?tr('Indisponibil','Unavailable'):'';
  return '<button type="button" class="r23-btn" data-r23-act="'+(starter?'job-pick':'job-swap')+'" data-index="'+(starter?i:players.indexOf(p))+'" '+(starter?'aria-pressed="'+(i===d.slot)+'"':allowed?'':'disabled')+'><small>'+esc(p.role)+'</small><span>'+esc(p.name)+(why?'<small> · '+esc(why)+'</small>':'')+'</span><b>'+p.rating+'</b><span>'+p.energy+'%</span></button>';
 };
 const heading=label=>'<div class="job-cols"><b>'+label+'</b><span>OVR</span><span>%</span></div>';
 const bench=players.filter(p=>!d.xi.includes(p.id)).sort((a,b)=>Number(b.role===wanted&&b.eligible)-Number(a.role===wanted&&a.eligible)||b.rating-a.rating);
 const target=players.find(p=>p.id===d.xi[d.slot]);
 return '<section class="mfw-jobs job-roster"><header>'+button('job-cancel',tr('← Înapoi','← Back'))+
  button('job-shape',d.shape+' ↻',false,'aria-label="'+tr('Schimbă formația','Cycle formation')+'"')+
  button('job-auto',tr('Selecție automată','Auto select'))+button('job-save',tr('Salvează 11','Save XI'),true)+'</header>'+
  '<div class="r23-card" data-job-starters>'+heading(tr('Titulari','Starting XI'))+d.xi.map((id,i)=>row(players.find(p=>p.id===id),i)).join('')+'</div>'+
  '<div class="r23-card" data-job-bench>'+heading(tr('Rezerve','Bench'))+'<p role="status">'+esc(target.name)+' · '+wanted+' → '+(bench.some(p=>p.eligible&&p.role===wanted)?tr('Alege rezerva','Choose a substitute'):tr('Nicio rezervă eligibilă','No eligible substitute'))+'</p>'+bench.map(p=>row(p,-1)).join('')+'</div></section>';
}
function changeJobXI(d,a,i){
 if(a==='job-pick')d.slot=i;
 if(a==='job-swap'){
  const p=d.players[i];
  if(!p?.eligible||p.role!==M.shapeRoles(d.shape)[d.slot]||d.xi.includes(p.id))return;
  d.xi[d.slot]=p.id;
 }
 if(a==='job-shape'){
  const keys=Object.keys(d.shapes);
  d.shape=keys[(keys.indexOf(d.shape)+1)%keys.length];
  const pool=[...new Set([...d.xi,...d.shapes[d.shape]])];
  d.xi=M.shapeRoles(d.shape).map(role=>{
   const i=pool.findIndex(id=>d.players.some(p=>p.id===id&&p.role===role));
   return pool.splice(i,1)[0];
  });
  d.slot=0;
 }
}
let jobOffice=null;
function jobCampusName(k){
 return {coach:tr('Staff tehnic','Coaching staff'),academy:tr('Academie','Academy'),training:tr('Bază de antrenament','Training ground')}[k];
}
function jobDevelopmentPanel(d){
 const v=d.development,academy=d.index===1;
 const plans={recovery:tr('Recuperare','Recovery'),balanced:tr('Echilibrat','Balanced'),intensive:tr('Intensiv','Intensive')};
 const head='<header>'+button('office-back',tr('← Înapoi','← Back'))+'<strong>'+esc(d.name)+'</strong>'+button('office-building',tr('Facilități','Facilities'))+'</header>';
 const row=(i,label)=>button('office-select',label,d.selected===i,'data-item="'+i+'"');
 const list=academy?v.juniors.map(({player:p},i)=>row(i,p.role+' · '+p.name+' · '+p.age+' · '+Math.round(M.quality(p)))):
  [row(-1,tr('Tot lotul','Whole squad')+' · '+(plans[v.plan]??'Auto')),...v.players.map((p,i)=>row(i,p.role+' · '+p.name+' · '+(plans[p.override??v.plan]??'Auto')+' · +'+(p.gain??0)))];
 let info;
 if(academy){
  const j=v.juniors[d.selected];
  info=j?'<h3>'+esc(j.player.name)+'</h3><p>'+tr('Rating / Potențial','Rating / Potential')+' · '+Math.round(M.quality(j.player))+' / '+Math.round(j.potential)+'</p>'+
   (v.room?button('office-promote',tr('Promovează la seniori','Promote to first team'),true):notice(tr('Lot complet · 24','Squad full · 24'))):
   notice(tr('Următoarea serie vine sezonul viitor.','Next intake arrives next season.'));
 }else{
  const p=v.players[d.selected];
  info='<h3>'+esc(p?.name??tr('Tot lotul','Whole squad'))+'</h3>'+
   (p?'<p>'+tr('Pregătire','Preparation')+' +'+(p.gain??0)+' / 8 · '+tr('Efort suplimentar','Load adjustment')+' '+(p.load??0)+'</p>':'')+
   Object.entries(plans).map(([k,label])=>button('office-plan',label,(p?.override??v.plan)===k,'data-plan="'+k+'"')).join('')+
   (p?.override?button('office-plan',tr('Urmează echipa','Use team plan'),false,'data-plan="team"'):'')+
   '<p>'+tr('După fiecare meci de campionat, antrenamentul intensiv accelerează progresul și crește oboseala. Recuperarea reduce efortul.','After each league game, intensive training speeds up progress and increases fatigue. Recovery reduces load.')+'</p>';
 }
 return '<section class="mfw-jobs job-office">'+head+'<div class="r23-card" data-office-list>'+list.join('')+'</div><div class="r23-card">'+info+'</div></section>';
}
function jobCampusPanel(d){
 if(d.development&&!d.building&&d.index>0)return jobDevelopmentPanel(d);
 const v=d.view,q=v.options[d.index],tier=(k,n)=>k==='coach'&&!n?tr('Fără staff','No staff'):
  [tr('Basic','Basic'),tr('Mediu','Medium'),tr('Avansat','Advanced')][k==='coach'?n-1:n===1?0:n<5?1:2];
 const header='<header>'+button('office-back',tr('← Înapoi','← Back'))+'<strong>'+esc(d.name)+'</strong></header>';
 const finance='<div class="job-finance"><span>'+tr('Sold ','Balance ')+euro(v.balance)+'</span><span>'+tr('Întreținere / 30 zile ','Upkeep / 30 days ')+euro(v.upkeep)+'</span></div>';
 const choices=v.options.map((o,i)=>button('office-player',jobCampusName(o.target)+' · '+tier(o.target,o.from),i===d.index,'data-item="'+i+'"')).join('');
 const effect={coach:tr('Formă de joc mai bună după meciuri.','Higher match sharpness after games.'),academy:tr('Dezvoltare mai rapidă pentru juniori.','Faster development for youth players.'),training:tr('Mai puțină oboseală după meciuri.','Lower training load after games.')}[q.target];
 let detail=(d.development&&d.index>0?button('office-program',d.index===1?tr('Juniori','Youth'):tr('Program','Training plan')):'')+'<b>'+jobCampusName(q.target)+(q.to?' → '+tier(q.target,q.to):'')+'</b><p>'+effect+'</p>';
 if(!q.to)detail+=notice(tr('Nivel maxim','Maximum level'));
 else{
  detail+='<p>'+tr('Cost ','Cost ')+euro(q.cost)+' · +'+euro(q.upkeep)+tr(' / 30 zile',' / 30 days')+'</p>';
  if(!v.ready)detail+=notice(tr('Disponibil între etape.','Available between rounds.'));
  else if(q.cost>v.balance)detail+=notice(tr('Mai ai nevoie de ','Short by ')+euro(q.cost-v.balance));
  else detail+=button('office-invest',q.target==='coach'&&!q.from?tr('Angajează','Hire'):tr('Îmbunătățește','Upgrade'),true)+' '+tr('Sold rămas ','Balance left ')+euro(v.balance-q.cost);
 }
 return '<section class="mfw-jobs job-office">'+header+finance+'<div class="r23-card" data-office-list>'+choices+'</div><div class="r23-card">'+detail+'</div></section>';
}
function officePanel(d){
 const v=d.view,contracts=d.mode==='contracts',direct=d.mode.startsWith('direct-'),buy=d.mode.endsWith('buy');
 const action=(a,text,i,active=false)=>button('office-'+a,text,active,'data-item="'+i+'"');
 const tabs=[['direct-buy',tr('Cumpără','Buy')],['direct-sell',tr('Vinde','Sell')],['contracts',tr('Contracte','Contracts')]];
 const header='<header>'+button('office-back',tr('← Înapoi','← Back'))+tabs.map(([key,label])=>action('tab',label,key,d.mode===key||key==='direct-'+d.mode)).join('')+'</header>';
 const finances='<div class="job-finance">'+[[tr('Sold','Balance'),v.balance],[tr('Disponibil','Available'),v.budget],[tr('Salarii / 30 zile','Wages / 30 days'),v.payroll]].map(([label,n])=>'<span>'+label+' <b>'+euro(n)+'</b></span>').join('')+'</div>';
 const row=(text,right)=>'<div class="job-row"><span>'+text+'</span>'+right+'</div>';
 const signed=(n,format)=> (n>0?'+':n<0?'−':'')+format(Math.abs(n));
 const impact=o=>'OVR '+signed(o.in.ability-o.out.ability,String)+' · '+tr('Salarii / 30 zile ','Wages / 30 days ')+signed(o.delta,euro)+' · '+tr('Sold după schimb ','Balance after exchange ')+euro(v.balance+(o.buy?-o.fee:o.fee));
 const label=p=>esc(p.name)+'<br><small>'+p.role+' · '+p.age+' · OVR '+p.ability+'</small>';
 const history=v.history.slice().reverse().map(h=>row(h.direct?(h.buyer===v.id?'→ ':'← ')+esc(h.in.name):esc((h.buyer===v.id?h.out:h.in).name)+' → '+esc((h.buyer===v.id?h.in:h.out).name),'<b>'+(h.buyer===v.id?'−':'+')+euro(h.amount)+'</b>')).join('');
 let left='',right='';
 if(contracts){
  left=v.contracts.map((c,i)=>row(label(c)+' · '+(c.wage==null?'—':euro(c.wage))+' · '+(c.expires?'S'+c.expires:'—'),c.renew?action('renew','+1 → S'+c.renew,i):'')).join('');
  right=notice(v.ready?tr('Prelungire cu un sezon la salariul actual, până la trei sezoane cu cel curent inclus.','Extend one season at the current wage, up to three including this season.'):tr('Poți prelungi contracte înaintea unei etape de ligă.','Renewals are available before a league round.'));
 }else if(direct){
  const scope=d.scope||'all';
  const filters=[['all',tr('Toate','All')],['local',tr('Național','Domestic')],['abroad',tr('Internațional','International')]];
  const list=v.direct.filter(o=>o.buy===buy&&(scope==='all'||o.international===(scope==='abroad'))).sort((a,b)=>b.player.ability-a.player.ability||a.fee-b.fee);
  const players=[...new Map(list.map(o=>[o.player.id,o.player])).values()];
  const selected=players.find(p=>p.id===d.selected)||players[0];
  const indices=new Map(v.direct.map((o,i)=>[o,i]));
  const first=new Map(list.map(o=>[o.player.id,o]));
  left='<div class="office-scope">'+filters.map(([key,text])=>action('scope',text,key,key===scope)).join('')+'</div>';
  left+=players.map(p=>action('pick',(buy?first.get(p.id).country+' · ':'')+p.role+' · '+p.name+' · '+p.ability,indices.get(first.get(p.id)),selected===p)).join('');
  if(!selected)left+=notice(!v.ready?tr('Avansează până la etapa de ligă.','Advance to the league round.'):!v.open?tr('Fereastra este închisă.','Transfer window closed.'):!buy&&v.contracts.length<=13?tr('Lot minim de 13 jucători.','Minimum squad of 13.'):tr('Nicio ofertă eligibilă.','No eligible offers.'));
  else right='<b>'+label(selected)+'</b>'+list.filter(o=>o.player.id===selected.id).map(o=>row(esc(o.country)+' · '+esc(o.name)+'<br><small>'+tr('Salarii / 30 zile ','Wages / 30 days ')+signed(o.delta,euro)+' · '+tr('Sold după transfer ','Balance after transfer ')+euro(v.balance+(buy?-o.fee:o.fee))+'</small>',action('direct',(buy?tr('Cumpără ','Buy '):tr('Vinde ','Sell '))+euro(o.fee),indices.get(o)))).join('');
 }else{
  const offers=v.offers.filter(o=>o.buy===buy);
  const candidates=v.contracts.filter(c=>offers.some(o=>o.out.id===c.id));
  const selected=candidates.find(p=>p.id===d.selected)||candidates[0];
  const options=offers.filter(o=>o.out.id===selected?.id).sort((a,b)=>buy?b.in.ability-a.in.ability||a.fee-b.fee:b.fee-a.fee);
  left='<b>'+tr('Cedezi','Outgoing')+'</b>'+candidates.map(c=>action('player',c.role+' · '+c.name+' · '+c.ability,v.contracts.indexOf(c),selected===c)).join('');
  if(!selected)left+=notice(!v.ready?tr('Avansează calendarul până la etapa de ligă.','Advance the calendar to the next league round.'):!v.open?tr('Fereastra este închisă.','Transfer window closed.'):tr('Nicio ofertă eligibilă.','No eligible offers.'));
  if(selected)right='<b>'+tr('Primești în schimbul lui ','Incoming in exchange for ')+esc(selected.name)+'</b>'+options.map(o=>row(label(o.in)+'<br><small>'+esc(o.name)+' · '+tr('Salariu ','Wage ')+euro(o.wage)+'<br>'+impact(o)+'</small>',action('trade',(buy?'−':'+')+euro(o.fee),v.offers.indexOf(o)))).join('');
 }
 if(contracts&&v.away)right+=notice(tr('Bugetul de transfer rezervă salariile și întreținerea pentru 30 de zile, plus restanțele.','Transfer funds exclude 30 days of wages and upkeep plus arrears.'));
 if(!contracts&&!v.away)left='<div>'+action('tab',tr('Direct','Direct'),buy?'direct-buy':'direct-sell',direct)+action('tab',buy?tr('Schimb + plătesc','Swap + pay'):tr('Schimb + încasez','Swap + receive'),buy?'buy':'sell',!direct)+'</div>'+left;
 return '<section class="mfw-jobs job-office">'+header+finances+'<div class="r23-card" data-office-list>'+left+'</div><div class="r23-card">'+right+(history?'<h3>'+tr('Transferuri · S','Deals · S')+v.year+'</h3>'+history:'')+'</div></section>';
}
async function officeControl(a,b){
 if(a==='office-back'){jobOffice=null;render();return;}
 if(a==='office-campus'){
  const view=C.managerCampus(current.state);
  if(view){jobOffice={state:current.state,view,mode:'campus',development:C.managerDevelopment(current.state),selected:b.dataset.index==='1'?0:-1,index:Number(b.dataset.index||0),name:current.state.coaching.current.name};render();}
  return;
 }
 if(a==='office-open'||a==='office-contracts'){
  const view=C.managerMarket(current.state);
  if(view){jobOffice={state:current.state,view,mode:a==='office-open'&&view.open?'direct-buy':'contracts'};render();}
  return;
 }
 const d=jobOffice;if(!d||d.state!==current.state)return;
 const i=b.dataset.item,v=d.view,club=v.id;
 if(d.mode==='campus'){
  if(a==='office-player'&&v.options[i]){d.index=Number(i);d.selected=d.index===1?0:-1;render();return;}
  if(a==='office-building'||a==='office-program'){d.building=a==='office-building';render();return;}
  if(a==='office-select'){const box=panel.querySelector('[data-office-list]'),top=box.scrollTop;d.selected=Number(i);render();panel.querySelector('[data-office-list]').scrollTop=top;return;}
  if(a==='office-promote'||a==='office-plan'){
   const promote=a==='office-promote',dev=d.development,top=panel.querySelector('[data-office-list]').scrollTop;
   const action=promote?{type:'manager-promote',club,player:dev.juniors[d.selected].player.id}:
    {type:'manager-training',club,plan:b.dataset.plan,player:dev.players[d.selected]?.id};
   if(await commit(action)){
    jobOffice={...d,state:current.state,development:C.managerDevelopment(current.state),view:C.managerCampus(current.state),selected:promote?0:d.selected};
    render();panel.querySelector('[data-office-list]').scrollTop=top;
   }
   return;
  }
  const q=v.options[d.index];
  if(a!=='office-invest'||!q.to||!v.ready||q.cost>v.balance)return;
  const question=d.name+' · '+jobCampusName(q.target)+' · '+euro(q.cost)+' · +'+euro(q.upkeep)+tr(' / 30 zile',' / 30 days')+' · '+tr('Sold rămas ','Balance left ')+euro(v.balance-q.cost);
  if(await commit({type:'manager-invest',club,target:q.target,to:q.to,cost:q.cost},question)){
   jobOffice={...d,state:current.state,development:C.managerDevelopment(current.state),view:C.managerCampus(current.state)};render();
  }
  return;
 }
 const top=panel.querySelector('[data-office-list]').scrollTop;
 if(a==='office-scope'){d.scope=i;d.selected=null;render();return;}
 if(a==='office-tab'){d.mode=i;d.selected=null;render();return;}
 if(a==='office-pick'){d.selected=v.direct[i].player.id;render();}
 else if(a==='office-player'){d.selected=v.contracts[i].id;render();}
 else{
  let action,question;
  if(a==='office-renew'){
   const c=v.contracts[i];
   action={type:'manager-renew',club,player:c.id,expires:c.renew};
   question=c.name+' · S'+c.expires+' → S'+c.renew+' · '+euro(c.wage)+tr(' / 30 zile',' / 30 days');
  }else if(a==='office-direct'){
   const o=v.direct[i];
   action={type:'manager-trade',direct:true,club,other:o.other,player:o.player.id,fee:o.fee,buy:o.buy};
   question=o.player.name+' · '+o.country+' · '+o.name+'\n'+(o.buy?tr('Plătești ','Pay '):tr('Încasezi ','Receive '))+euro(o.fee)+'\n'+tr('Sold după transfer ','Balance after transfer ')+euro(v.balance+(o.buy?-o.fee:o.fee))+'\n'+tr('Salarii / 30 zile ','Wages / 30 days ')+euro(v.payroll+o.delta);
  }else if(a==='office-trade'){
   const o=v.offers[i];
   action={type:'manager-trade',club,other:o.other,in:o.in.id,out:o.out.id,fee:o.fee,buy:o.buy};
   question=tr('Cedezi ','Outgoing ')+o.out.name+' → '+tr('primești ','incoming ')+o.in.name+' · '+o.name+'\n'+(o.buy?tr('Plătești ','Pay '):tr('Încasezi ','Receive '))+euro(o.fee)+'\n'+tr('Sold după schimb ','Balance after exchange ')+euro(v.balance+(o.buy?-o.fee:o.fee))+'\n'+tr('Salarii / 30 zile ','Wages / 30 days ')+euro(v.payroll+o.delta);
  }else return;
  if(!await commit(action,question))return;
  jobOffice={state:current.state,view:C.managerMarket(current.state),mode:d.mode,scope:d.scope};render();
 }
 const list=panel.querySelector('[data-office-list]');if(list)list.scrollTop=top;
}
function homeTileContent(key,tab,label,body){
 return `<span class="mfw-home-tile-head">${navIcon(({campus:'stadium',academy:'academy',staff:'staff'})[key]||tab)}<b title="${esc(label)}">${esc(label)}</b><i aria-hidden="true">›</i></span><span class="mfw-home-tile-data">${body}</span>`;
}
let clubPage=null;
function jobCupScores(s,id){
 return (s.coaching.cupLog??[]).filter(r=>r.club===id).reverse().map(r=>[
  'S'+r.year+' · '+cupName(r.kind),
  (r.homeName||r.home)+' '+r.h+'–'+r.a+' '+(r.awayName||r.away)+(r.pen?' · '+tr('pen. ','pens ')+r.pen.h+'–'+r.pen.a:'')
 ]);
}
function clubHome(s,page='home'){
 const v=C.managerJobs(s),job=v.current,id=job.club,rows=v.rows;
 const own=rows.find(t=>t.id===id),rank=rows.indexOf(own)+1;
 const round=v.host?.played??s.round,total=v.host?.total??s.schedule.length;
 const games=v.host?s.coaching.hostRounds[[job.season,job.country,job.tier].join('|')]:s.results;
 const hasClub=f=>f.home===id||f.away===id;
 const fixture=(v.host?.next??s.schedule[s.round])?.find(hasClub);
 const recent=games.flatMap(rs=>rs.filter(hasClub)).slice(-5);
 const name=k=>rows.find(t=>t.id===k)?.name??'—';
 const score=f=>name(f.home)+' '+f.h+'–'+f.a+' '+name(f.away);
 const squad=C.managerSquad(s),market=C.managerMarket(s,true),campus=C.managerCampus(s);
 const players=squad.players,out=players.filter(p=>!p.eligible);
 const energy=Math.round(players.reduce((n,p)=>n+p.energy,0)/players.length);
 const expiring=market.contracts.filter(c=>c.expires===market.year);
 const messages=[
  ...out.map(p=>[p.name,tr('Indisponibil','Unavailable'),'job-open']),
  ...expiring.map(p=>[p.name,tr('Contract la final de sezon','Contract ends this season'),'office-contracts']),
  ...market.history.slice().reverse().map(d=>[d.in.name,(d.buyer===id?'−':'+')+euro(d.amount),'office-open'])
 ];
 const title=esc(job.name)+' · '+esc(job.country??s.country)+' D'+(job.tier??s.tier)+' · S'+C.seasonNumber(s);
 const back=button('club-home',tr('← Acasă','← Home'));
 const line=(left,right)=>'<div class="job-row"><span>'+esc(left)+'</span><b>'+esc(right)+'</b></div>';
 if(page==='cups'){
  const results=jobCupScores(s,id).map(([label,score])=>line(label,score)).join('');
  return '<section class="mfw-jobs"><header>'+back+'<b>'+title+'</b></header><div class="r23-card"><h3>'+tr('Cupe · rezultate','Cup results')+'</h3>'+(results||notice(tr('Niciun meci jucat în mandat','No cup games played yet')))+'</div><div class="r23-card">'+notice(tr('Calendarul se oprește la meciurile de cupă ale clubului. Poți face schimbări sau simula restul meciului.','The calendar pauses for your cup games. Make substitutions or simulate the rest.'))+button('club-desk',tr('Tactică și meci','Tactics & match'))+'</div></section>';
 }
 if(page==='league'||page==='inbox'){
  const league=page==='league';
  const content=league?rows.map((r,i)=>'<div class="job-row" '+(r.id===id?'aria-current="true"':'')+'><span>'+(i+1)+'. '+esc(r.name)+'</span><small>'+r.p+' · '+r.gf+'–'+r.ga+'</small><b>'+r.pts+'</b></div>').join(''):
   messages.map(([label,detail,action])=>'<div class="job-row"><span>'+esc(label)+'</span>'+button(action,detail)+'</div>').join('')||notice(tr('Nicio alertă activă','No active alerts'));
  return '<section class="mfw-jobs"><header>'+back+'<b>'+title+'</b></header><div class="r23-card"><h3>'+(league?tr('Clasament · M / Goluri / Pct','Standings · P / Goals / Pts'):tr('Mesaje','Inbox'))+'</h3>'+content+'</div><div class="r23-card"><h3>'+tr('Rezultate recente','Recent results')+'</h3>'+(recent.reverse().map(f=>line(score(f),'')).join('')||notice(tr('Fără meciuri','No games yet')))+'</div></section>';
 }
 if(page==='finance'){
  const money=(k,n)=>line(k,euro(n));
  return '<section class="mfw-jobs"><header>'+back+'<b>'+title+'</b></header><div class="r23-card"><h3>'+tr('Finanțe','Finances')+'</h3>'+money(tr('Sold','Balance'),market.balance)+money(tr('Buget transferuri','Transfer budget'),market.budget)+money(tr('Salarii / 30 zile','Wages / 30 days'),market.payroll)+money(tr('Întreținere / 30 zile','Upkeep / 30 days'),campus.upkeep)+identityRows(s,id,line)+'</div><div class="r23-card">'+button('office-contracts',tr('Contracte','Contracts')+' · '+market.contracts.length)+button('office-open',tr('Transferuri','Transfers'))+button('office-campus',tr('Investiții','Investments'))+'</div></section>';
 }
 const metric=(value,caption)=>'<div class="mfw-home-metric"><strong>'+esc(String(value))+'</strong><span>'+esc(caption)+'</span></div>';
 const note=t=>'<small class="mfw-home-note">'+esc(t)+'</small>';
 const tile=(key,group,tab,label,action,body,attrs='')=>`<button type="button" class="r23-btn mfw-home-tile" data-mfw-home-tile="${key}" data-mfw-home-group="${group}" data-r23-act="${action}" ${attrs}>${homeTileContent(key,tab,label,body)}</button>`;
 const side=k=>'<span>'+crest(name(k),'#2299ce',k===id)+'<b>'+esc(name(k))+'</b></span>';
 const match=fixture?'<div class="mfw-cx2-fixture">'+side(fixture.home)+'<strong>VS</strong>'+side(fixture.away)+'</div>':note(tr('Etapă liberă','Bye'));
 const form=recent.map(f=>{const diff=(f.h-f.a)*(f.home===id?1:-1),key=diff>0?'W':diff<0?'L':'D';return '<span class="r23-form r23-'+key+'" title="'+esc(score(f))+'">'+tr(({W:'V',D:'E',L:'Î'})[key],key)+'</span>';}).join('');
 const level=k=>campus.options.find(q=>q.target===k).from;
 const tier=k=>level(k)===1?'Basic':level(k)<5?tr('Mediu','Medium'):tr('Avansat','Advanced');
 const step=C.simulationStep(s).action;
 const play=fixture&&(v.host||['kickoff','bye'].includes(step?.type));
 const duel=fixture?C.directRecord(s,id,fixture.home===id?fixture.away:fixture.home):null;
 const cards=[
  tile('match','sport','match',duel?.local?tr('Derby local','Local derby'):duel?.rivalry?tr('Rivalitate sportivă','Sporting rivalry'):tr('Următorul meci','Next match'),'club-desk',match+note(tr('Etapa ','Round ')+(round+1)+'/'+total)+'<span class="mfw-home-match-cta">'+tr('Tactică și meci','Tactics & match')+' ›</span>','data-mfw-home-match-art="'+!!fixture+'"'),
  tile('league','sport','table',tr('Clasament','Standings'),'club-league',metric((own.p?rank:'—')+'/'+rows.length,own.pts+tr(' pct',' pts'))+note(own.w+' / '+own.d+' / '+own.l)+'<span class="mfw-home-form">'+form+'</span>'),
  tile('squad','sport','squad',tr('Lot și primul 11','Squad & XI'),'job-open',metric((players.length-out.length)+'/'+players.length,squad.shape+' · '+energy+'%')),
  tile('finance','business','finance',tr('Club și finanțe','Club & finances'),'club-finance',metric(euro(market.balance),tr('sold','balance'))),
  tile('market','business','market',tr('Transferuri','Transfers'),'office-open',metric(euro(market.budget),market.open?tr('Deschis','Open'):tr('Închis','Closed'))),
  tile('inbox','business','messages',tr('Mesaje','Inbox'),'club-inbox',metric(messages.length,tr('informări','updates'))+messages.slice(0,2).map(m=>note(m[0]+' · '+m[1])).join('')),
  tile('campus','development','club',tr('Antrenament','Training ground'),'office-campus',metric(tier('training'),tr('bază','ground')),'data-index="2"'),
  tile('academy','development','club',tr('Academie','Academy'),'office-campus',metric(tier('academy'),tr('nivel','level')),'data-index="1"'),
  tile('staff','development','squad',tr('Staff','Staff'),'office-campus',metric(level('coach')+'/3',tr('staff tehnic','coaches')),'data-index="0"')
 ];
 return '<section class="mfw-jobs mfw-club-home" data-home-club="'+esc(id)+'"><header>'+button('close',tr('← Meniu','← Menu'))+'<strong>'+title+'</strong>'+button('club-cups',tr('Cupe','Cups'))+button('club-desk',tr('Mandat','Career'))+(play?button('job-live-start','Live 2D',true):'')+(step?button('manager-step',play&&!v.host?tr('Simulează','Simulate'):tr('Continuă','Continue'),!play):'')+'</header><div class="r2482-screen" data-r2482-screen="home"><div class="r2482-dashboard mfw-cx2-home mfw-home-studio" data-r2482-dashboard data-mfw-cx2-home data-mfw-home-studio data-mfw-home-hierarchy data-mfw-ucx-home>'+cards.join('')+'</div></div></section>';
}
// DEV-08 · Render the same dated facts in the press and in the club archive.
function dynastyRole(k){
 return {founder:tr('Fondator','Founder'),captain:tr('Fost căpitan','Former captain'),
  director:tr('Director','Director'),family:tr('Membru al familiei','Family member')}[k];
}
function dynastyReports(v){
 const reports=[];
 for(const [id,p] of v.people.entries()){
  if(id)reports.push({season:p.season,headline:p.name+tr(' preia clubul',' takes over the club'),detail:dynastyRole(p.role)+' · '+tr('După mandatul lui ','Following ')+v.people[id-1].name});
 }
 for(const p of v.promises){
  const personal=p.kind==='minutes',subject=personal?C.playerDisplayName(p.name):tr('Academie','Academy');
  const label={open:tr('În curs','In progress'),kept:tr('Promisiune respectată','Promise kept'),missed:tr('Promisiune ratată','Promise missed'),
   transfer:tr('Încheiată la transfer','Closed on transfer'),injury:tr('Încheiată la accidentare','Closed due to injury'),
   departure:tr('Încheiată la plecare','Closed on departure'),unknown:tr('Date incomplete','Incomplete records')}[p.status];
  const progress=(p.actual??'—')+' / '+p.target+' '+(personal?tr('min. în campionat','league min.'):tr('junior promovat','academy call-up'));
  const responsible=p.responsible==null?tr('Club','Club'):v.people[p.responsible].name;
  reports.push({season:p.status==='open'?p.season:p.due,headline:subject+' · '+label,
   detail:progress+' · '+tr('Termen S','Due S')+p.due+' · '+tr('Autor ','By ')+v.people[p.author].name+
    (personal?'':' · '+tr('Răspunde ','Responsible ')+responsible),promise:p});
 }
 if(v.pending)reports.push({season:v.season,headline:tr('Succesor desemnat','Successor named')+' · '+v.pending.name,detail:dynastyRole(v.pending.role)+' · '+tr('Preia în S','Takes over in S')+(v.season+1)});
 return reports.reverse().sort((a,b)=>b.season-a.season);
}
function dynastyPanel(s,section){
 const v=C.dynastyView(s),year=v.season;
 const links={trust:tr('Relații','Relationships'),next:tr('Succesiune','Succession'),memory:tr('Memorie','Memory')};
 const nav=Object.keys(links).map(key=>button('dynasty-open',links[key],false,'data-section="'+key+'" aria-pressed="'+(key===section)+'"')).join('');
 const text=t=>'<p>'+esc(t)+'</p>';
 const hint=t=>'<details class="dev08-hint"><summary aria-label="'+tr('Cum funcționează','How it works')+'">?</summary>'+text(t)+'</details>';
 const report=r=>'<article><b>S'+r.season+' · '+esc(r.headline)+'</b>'+text(r.detail)+'</article>';
 const reports=dynastyReports(v);
 const disabled=!v.canManage?text(tr('Poți decide între meciuri, când conduci clubul fondat.','Make decisions between fixtures while managing your founding club.')):'';
 let body='';
 if(section==='trust'){
  const personal=v.promises.some(p=>p.season===year&&p.kind==='minutes');
  const club=v.promises.some(p=>p.season===year&&p.kind==='academy');
  const level=k=>{
   const x=v.trust[k];
   return '<strong>'+esc(k==='academy'?tr('Academie','Academy'):tr('Jucători','Players'))+' · '+
    esc([tr('Încredere scăzută','Low trust'),tr('Neutru','Neutral'),tr('Încredere ridicată','High trust')][1+x.level])+'</strong>';
  };
  const form=personal||!v.canManage?'':!v.minutes?text(tr('Ai nevoie de un jucător de cel mult 21 de ani și de o etapă rămasă.','You need a player aged 21 or under and a league fixture remaining.')):
   '<label>'+tr('Încă 90 de minute în campionat până la finalul S','90 more league minutes by the end of S')+year+
   '<select data-dev08-player>'+v.players.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+' · '+p.role+' · '+p.age+'</option>').join('')+'</select></label>'+
   button('dynasty-promise',tr('Promit minute','Promise minutes'),true,'data-kind="minutes"');
  const action=club||!v.canManage?'':!v.academy?text(tr('Activează academia pentru a putea lua un angajament.','Enable the academy to make a commitment.')):
   text(tr('Promovează un junior în prima echipă în S','Promote an academy player to the senior squad in S')+(year+1)+'.')+
   button('dynasty-promise',tr('Angajez clubul','Commit the club'),!v.minutes,'data-kind="academy"');
  const active=k=>reports.filter(r=>r.promise?.kind===k&&r.promise.due>=year).map(report).join('');
  body=disabled+'<div class="dev08-pair"><section>'+level('minutes')+hint(tr('Se numără doar minutele de campionat de după confirmare. Plecarea ta, transferul sau o accidentare încă activă la închiderea sezonului închid promisiunea neîndeplinită fără penalizare.','Only league minutes after confirmation count. Departure, transfer or injury at season close ends an unmet promise without penalty.'))+active('minutes')+form+
   '</section><section>'+level('academy')+hint(tr('Clubul păstrează promisiunea la schimbarea managerului. La finalul sezonului scadent răspunde managerul de atunci.','The club keeps the commitment after succession. The manager at the end of the due season is responsible.'))+active('academy')+action+'</section></div>'+
   '<details><summary>'+tr('Cum se schimbă încrederea?','How does trust change?')+'</summary>'+text(tr('Mai multe promisiuni respectate decât ratate înseamnă încredere ridicată. La egalitate relația este neutră. Istoricul este personal.','More kept than missed means high trust. Equal counts are neutral. Each manager has a separate record.'))+'</details>';
 }else if(section==='next'){
  const f=C.finance(s),work=s.clubBasic?root.MFWClub.view(s).advanced.projects.length:0;
  const form=v.pending?'<b>'+esc(v.pending.name)+' · '+dynastyRole(v.pending.role)+'</b>'+text(tr('Preia la începutul S','Takes over at the start of S')+(year+1))+ (v.canManage?button('dynasty-cancel',tr('Retrag desemnarea','Withdraw nomination')):''):
   disabled||'<label>'+tr('Rol','Role')+'<select data-dev08-role>'+['captain','director','family'].map(k=>'<option value="'+k+'">'+dynastyRole(k)+'</option>').join('')+'</select></label>'+
   '<label>'+tr('Numele succesorului','Successor name')+'<input data-dev08-name maxlength="40" required autocomplete="off"></label>'+button('dynasty-nominate',tr('Desemnez pentru S','Nominate for S')+(year+1),true);
  body='<div class="dev08-pair"><section><strong>'+tr('Succesor','Successor')+'</strong>'+hint(tr('Creezi un personaj. Nu retragi un jucător din lot. Poți retrage alegerea înainte de sezonul următor. Dacă pleci, desemnarea se anulează.','Create a character without retiring a player. You may withdraw before the next season. Leaving cancels the nomination.'))+form+
   '</section><section><strong>'+tr('Rămân la club','Stay at the club')+'</strong>'+text(tr('Sold ','Cash ')+euro(f.balance)+' · '+work+(work===1?tr(' proiect în lucru',' ongoing project'):tr(' proiecte în lucru',' ongoing projects')))+
   text(tr('Restanțe ','Arrears ')+euro((f.operationsArrears||0)+(f.wageArrears||0)))+
   (f.creditDue?text(tr('Următoarea rată ','Next instalment ')+euro(f.creditDue)):'')+(f.sponsorDeduction?text(tr('Reținere sponsor ','Sponsor deduction ')+euro(f.sponsorDeduction)):'')+
   text(tr('Lotul, contractele și promisiunile clubului continuă. Noul manager începe cu reputația 15/100.','Squad, contracts and club promises continue. The new manager starts at 15/100 reputation.'))+'</section></div>';
 }else{
  const mandates=v.people.map((p,id)=>button('dynasty-profile','S'+p.season+' · '+p.name+' · '+dynastyRole(p.role),false,'data-person="'+id+'"')).reverse().join('');
  body='<div class="dev08-pair"><section><strong>'+tr('Presa locală','Local press')+'</strong>'+(reports.map(report).join('')||text(tr('Aici apar promisiunile și schimbările de conducere.','Promises and changes of leadership will appear here.')))+'</section><section><strong>'+tr('Mandate și palmares','Managers and honours')+'</strong>'+mandates+'</section></div>';
 }
 return '<section class="mfw-jobs dev08" data-dev08="'+section+'"><header>'+button('dynasty-back',tr('← Înapoi','← Back'))+'<strong>MFW RPG · '+tr('Dinastie','Dynasty')+'</strong><b>'+esc(s.manager)+' · S'+year+'</b></header>'+
  '<nav aria-label="'+tr('Dinastie','Dynasty')+'">'+nav+'</nav><div class="r23-card">'+body+'</div></section>';
}
function managerProfilePanel(s,person){
 const p=C.managerProfile(s,person),record=x=>x.w+' / '+x.d+' / '+x.l;
 const line=(left,right)=>'<div class="job-row"><span>'+esc(left)+'</span><b>'+esc(right)+'</b></div>';
 const stat=(label,x)=>line(label+' · '+(x.w+x.d+x.l),record(x));
 const names=x=>'S'+x.year+' · '+x.name+' · '+x.code;
 const trophies=p.honours.map(x=>line(names(x),x.kind==='league'?tr('Campion','Champion')+' D'+x.tier:cupName(x.kind,x.region))).join('');
 const moves=p.moves.slice().reverse().map(x=>line(names(x),(x.to<x.tier?tr('Promovare','Promotion'):tr('Retrogradare','Relegation'))+' · D'+x.tier+' → D'+x.to)).join('');
 const clubRows=p.byClub.map(x=>{
  const label=x.name+' · '+x.code+(x.active?' · '+tr('Activ','Active'):'');
  return '<details><summary>'+esc(label)+' · '+tr('Trofee','Trophies')+' '+x.titles+'</summary>'+
   stat(tr('Campionat','League'),x.league)+stat(tr('Cupe','Cups'),x.cups)+'</details>';
 }).join('');
 const rows=p.entries.slice().reverse().map(x=>{
  const period='S'+x.season+(x.end!==x.season?'–S'+x.end:'')+(x.active?' · '+tr('Activ','Active'):'');
  return '<div class="job-row"><span><b>'+esc(x.name)+'</b> · '+esc(x.code)+' · D'+x.tier+'<br><small>'+period+' · '+tr('Reputație','Reputation')+' '+x.before+' → '+x.after+'</small></span><b>'+record(x)+'</b></div>';
 }).join('');
 return '<section class="mfw-jobs"><header>'+(person===undefined?button('manager-profile-back',tr('← Mandat','← Career')):button('dynasty-open',tr('← Memorie','← Memory'),false,'data-section="memory"'))+
  '<strong>'+esc(p.name)+' · '+p.clubs+' '+tr('cluburi','clubs')+'</strong><b>'+tr('Reputație','Reputation')+' '+p.reputation+'/100</b></header>'+
  '<div class="r23-card"><h3>'+tr('Meciuri · V / E / Î','Matches · W / D / L')+'</h3>'+
  stat(tr('Campionat','League'),p.totals)+stat(tr('Cupe','Cups'),p.cups)+
  '<h3>'+tr('Bilanț pe club','Record by club')+'</h3>'+clubRows+
  '<h3>'+tr('Parcurs','Career history')+'</h3>'+rows+'</div><div class="r23-card"><h3>'+tr('Trofee','Trophies')+' · '+p.honours.length+'</h3>'+
  (trophies||notice(tr('Niciun trofeu câștigat încă.','No trophies yet.')))+
  '<h3>'+tr('Promovări și retrogradări','Promotions and relegations')+'</h3>'+(moves||'—')+
  '<p>'+tr('Reputația se bazează pe campionat. Meciurile decise la penalty-uri se numără ca egaluri.','Reputation reflects league results. Shootouts count as draws.')+'</p></div></section>';
}
function offerPanel(s,offer){
 // The same transition as signing, on an isolated state, without committing to a slot.
 const trial=C.commandCurrent(s,{type:'manager-sign',club:offer.id});
 const squad=C.managerSquad(trial),market=C.managerMarket(trial,true),campus=C.managerCampus(trial);
 const players=squad.players.slice().sort((a,b)=>b.rating-a.rating);
 const avg=Math.round(players.reduce((n,p)=>n+p.rating,0)/Math.max(1,players.length));
 const line=(label,value)=>'<div class="job-row"><span>'+esc(label)+'</span><b>'+esc(String(value))+'</b></div>';
 const level=({target,from})=>target==='coach'&&!from?tr('Fără staff','No staff'):
  ['Basic',tr('Mediu','Medium'),tr('Avansat','Advanced')][target==='coach'?from-1:from===1?0:from<5?1:2];
 const standing=offer.p?'#'+offer.rank+' · '+offer.pts+' '+tr('pct.','pts'):tr('Fără meciuri','No games yet');
 return '<section class="mfw-jobs"><header>'+button('offer-back',tr('← Oferte','← Offers'))+
  '<strong>'+esc(offer.name)+'</strong>'+button('manager-sign',tr('Acceptă','Accept'),false,'data-club="'+esc(offer.id)+'"')+'</header>'+
  '<div class="r23-card"><h3>'+tr('Lot','Squad')+' · '+players.length+' · '+tr('Rating mediu','Average rating')+' '+avg+'</h3>'+
  players.map(p=>line(p.role+' · '+p.name+(p.eligible?'':tr(' · Indisponibil',' · Unavailable')),p.rating)).join('')+
  '</div><div class="r23-card"><h3>'+esc(offer.country??s.country)+' · D'+(offer.tier??s.tier)+' · '+standing+'</h3>'+
  line(tr('Etape rămase în mandat','Rounds left in charge'),(offer.total??s.schedule.length)-(offer.played??s.round))+
  (market?line(tr('Buget transferuri','Transfer budget'),euro(market.budget))+line(tr('Sold','Balance'),euro(market.balance)):'')+
  identityRows(trial,offer.id,line)+
  (campus?campus.options.map(o=>line(jobCampusName(o.target),level(o))).join(''):'')+'</div></section>';
}
function identityRows(s,id,line){
 const x=C.aiClubIdentity(s,id);
 if(!x)return '';
 const enabled=s.worldEvolution?.clubAppealVersion===1;
 const bonus=enabled?C.clubView(s,id.split(':')[0],id)?.economy?.sponsorBonus:null;
 const fmt=n=>n.toLocaleString(tr('ro-RO','en-GB'));
 return line(tr('Stadion','Stadium'),x.stadium)+line(tr('Locuri','Capacity'),fmt(x.capacity))+
  line(tr('Suporteri','Supporters'),fmt(x.supporters))+line(tr('Prestigiu','Prestige'),x.prestige+'/100')+
  (enabled?line(tr('Atractivitate','Appeal'),Math.round(100*C.clubAppeal(s,id))+'/100'):'')+
  (bonus!=null?line(tr('Bonus sponsor / 30 zile','Sponsor bonus / 30 days'),'+'+euro(bonus)):'');
}
let abroadOffers=false;
function crowdText(x,compact=false){
 if(!x)return '';
 const label=x.final?tr('Finală','Final'):x.derby?tr('Derby local','Local derby'):x.decisive?tr('Miză decisivă','Decisive match'):x.rivalry?tr('Rivalitate','Rivalry'):'';
 const mood=[tr('Calmă','Quiet'),tr('Animată','Lively'),tr('Incendiară','Electric')][x.level];
 const fmt=n=>n.toLocaleString(tr('ro-RO','en-GB'));
 const count=(x.estimated?'≈ ':'')+fmt(x.attendance)+(compact?'':' / '+fmt(x.capacity));
 return [label,count,x.occupancy+'%',compact?'':tr('Atmosferă: ','Atmosphere: ')+mood.toLocaleLowerCase(tr('ro-RO','en-GB')),
  !compact&&x.boost?tr('Interes +','Interest +')+x.boost+'%':''].filter(Boolean).join(' · ');
}
function crowdLine(x){
 if(!x)return '';
 return '<div class="mfw-attendance" style="font-size:12px;padding:4px 8px;text-align:center">'+esc(crowdText(x))+
  '<div style="margin:3px auto 0;max-width:340px;height:3px;background:#8195a855;border-radius:4px"><div style="height:100%;border-radius:4px;background:'+
  ['#86b6ce','#49d6aa','#ffbf56'][x.level]+';width:'+x.occupancy+'%"></div></div></div>';
}

// BAL-12. Enquiries do not reserve players or funds. Use the existing desk for
// counteroffers, cancellation, reconfirmation and the final durable transaction.
function openStarterTalks(preferred){
 const s=current.state,v=readView(s,'market'),targets=root.MFWMarket.starterTargets(s);
 const d=document.createElement('dialog');
 d.className='mfw-rivals mfw-starters';
 const title=tr('Titulari din liga ta','Starters in your league');
 d.setAttribute('aria-label',title);
 const name=t=>esc(C.playerDisplayName(t.name));
 const option=(value,label)=>'<option value="'+esc(value)+'">'+label+'</option>';
 const roles=['GK','DEF','MID','FWD'].filter(r=>targets.some(t=>t.role===r));
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
   (targets.length?'<div class="mfw-starter-picks"><label>'+tr('Post','Position')+'<select data-starter-role>'+
    roles.map(r=>option(r,role(r))).join('')+'</select></label><label>'+tr('Titular','Starter')+
    '<select data-starter-player></select></label></div><div data-starter-response aria-live="polite"></div>':
    '<p>'+tr('Niciun titular protejat disponibil acum.','No protected starters available right now.')+'</p>');
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();
 const position=d.querySelector('[data-starter-role]'),player=d.querySelector('[data-starter-player]');
 const response=d.querySelector('[data-starter-response]');
 const renderOffer=()=>{
  const t=targets.find(t=>t.id===player.value);
  const pending=s.marketEvolution.threads.some(x=>x.proposal.id===t.id);
  const minimum=Math.round(t.cost*t.starterFloor/100);
  const estimate=v.scouting?.candidates.find(p=>p.id===t.id)?.abilityRange;
  const reason=!v.open?tr('Perioada de transferuri este închisă.','The transfer window is closed.'):
   pending?tr('Ai deja o ofertă în negocieri.','You already have an offer under negotiation.'):
   t.reason==='noAgent'?tr('Clubul refuză. Nu are un jucător liber eligibil pe acest post.','The club declined. No eligible free agent covers this position.'):
   t.reason==='legacy'?tr('Clubul refuză. În această carieră, diferența maximă admisă este de 3 OVR.','The club declined. This career allows a maximum drop of 3 OVR.'):
   t.reason?tr('Clubul refuză. Cel mai bun înlocuitor este cu peste 6 OVR mai slab.','The club declined. Its best replacement is over 6 OVR weaker.'):
   !v.canExpand?tr('Nu poți adăuga un jucător în lot acum.','You cannot expand the squad right now.'):
   minimum>v.budget?tr('Îți lipsesc ','You need another ')+euro(minimum-v.budget)+tr(' pentru prețul cerut.',' to meet the asking price.'):'';
  const options=v.offers.filter(o=>o.player.role===t.role&&o.canBuy&&o.cost<=v.budget);
  const alternatives=[true,false].map(club=>options.filter(o=>!!o.clubId===club).sort((a,b)=>
   Number(b.clubId===t.clubId)-Number(a.clubId===t.clubId)||M.quality(b.player)-M.quality(a.player)||a.cost-b.cost)[0]).filter(Boolean);
  response.innerHTML='<section><b>'+esc(t.clubName)+' · '+name(t)+' · '+t.age+tr(' ani',' yrs')+(estimate?tr(' · OVR estimat ',' · Est. OVR ')+estimate.join('–'):'')+'</b>'+
   (reason?'<p>'+reason+'</p>'+(pending?'<button data-starter-desk>'+tr('Vezi negocierile','View negotiations')+'</button>':''):
    '<p>'+(t.starterFloor===95?tr('Înlocuitorul e cu 4 OVR mai slab. Clubul acceptă minimum 95%.','Cover is 4 OVR weaker. The club accepts at least 95%.'):
     tr('Înlocuitorul e cu 5–6 OVR mai slab. Clubul cere prețul integral.','Cover is 5–6 OVR weaker. The club wants the full fee.'))+' · '+euro(minimum)+'</p>'+
    '<p>'+tr('Buget ','Budget ')+euro(v.budget)+tr(' · Salariu / 30 zile ',' · Wage / 30 days ')+euro(t.wage)+tr(' · 2 sezoane',' · 2 seasons')+'</p>'+
    '<div class="mfw-starter-bid"><label>'+tr('Oferta ta','Your bid')+'<select data-starter-fee>'+
    [90,95,100].filter(n=>Math.round(t.cost*n/100)<=v.budget).map(n=>option(n,n+'% · '+euro(Math.round(t.cost*n/100)))).join('')+'</select></label>'+
    '<button type="button" data-starter-send>'+tr('Trimite oferta','Submit bid')+'</button></div>')+'</section>'+
   (alternatives.length?'<section><b>'+tr('Alternative pe același post','Same-position alternatives')+'</b>'+
     alternatives.map((o,i)=>'<button type="button" data-starter-alt="'+i+'">'+name(o.player)+' · '+M.quality(o.player)+' OVR · '+
      (o.clubId?euro(o.cost):tr('Liber','Free agent'))+' ›</button>').join('')+'</section>':'');
  const desk=()=>{d.close();compactOpen=null;marketView='negotiations';render();};
  const link=response.querySelector('[data-starter-desk]');
  if(link)link.onclick=desk;
  for(const b of response.querySelectorAll('[data-starter-alt]'))b.onclick=()=>{
   d.close();openContext('offer',{id:alternatives[Number(b.dataset.starterAlt)].player.id});
  };
  const submit=response.querySelector('[data-starter-send]');
  if(submit)submit.onclick=async()=>{
   const feePercent=Number(response.querySelector('[data-starter-fee]').value);
   const proposal={type:'market-buy',mode:'expand',id:t.id,out:null,quote:t.quote,years:2,
    negotiation:{version:1,feePercent,wagePercent:100}};
   d.close();
   if(await commit({type:'market-propose',proposal}))desk();
  };
 };
 if(position){
  const first=targets.find(t=>t.id===preferred)||targets.find(t=>!t.reason&&Math.round(t.cost*t.starterFloor/100)<=v.budget)||targets[0];
  const choose=id=>{
   const rows=targets.filter(t=>t.role===position.value).sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||a.clubName.localeCompare(b.clubName));
   player.innerHTML=rows.map(t=>option(t.id,name(t)+' · '+esc(t.clubName))).join('');
   if(id)player.value=id;
   renderOffer();
  };
  position.value=first.role;choose(first.id);
  position.onchange=()=>choose();player.onchange=renderOffer;
 }
 document.body.append(d);d.showModal();
}

function openWorldTitles(s){
 const W=root.MFWWorldTitles,all=W.history(s),d=document.createElement('dialog');
 const title=tr('Titluri mondiale','World titles');
 const stage=[tr('Grupe','Group stage'),tr('Optimi','Round of 16'),tr('Sferturi','Quarter-finals'),tr('Semifinală','Semi-final'),tr('Finalistă','Runner-up'),tr('Campioană','Winner')];
 const name=t=>esc(t.name)+' ('+esc(t.country)+')';
 const source=t=>t.champion===null?'':t.champion?tr(' · campioană continentală',' · continental champion'):tr(' · prin clasament',' · via ranking');
 d.className='mfw-rivals mfw-champions mfw-world-titles';
 d.setAttribute('aria-label',title);
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  '<div class="mfw-world-filters"><label>'+tr('Competiție','Competition')+'<select data-event>'+
  ['club-world','intercontinental'].map(k=>'<option value="'+k+'">'+esc(cupName(k))+'</option>').join('')+
  '</select></label><label>'+tr('Ediție','Edition')+'<select data-year></select></label></div><div data-world-story aria-live="polite"></div>';
 const event=d.querySelector('[data-event]'),year=d.querySelector('[data-year]'),story=d.querySelector('[data-world-story]');
 function draw(){
  const editions=all.filter(e=>e.kind===event.value),world=event.value==='club-world';
  const info=world?tr('32 de cluburi la fiecare patru sezoane. Titlurile continentale au prioritate, în limita locurilor fiecărui continent.',
   '32 clubs every four seasons. Continental titles take priority within each continent’s quota.'):
   tr('Cele șase campioane continentale se întâlnesc anual.','The six continental champions meet every season.');
  year.disabled=!editions.length;
  if(!editions.length){
   story.innerHTML='<p>'+info+'</p><p>'+tr('Nu există încă ediții încheiate.','No completed editions yet.')+'</p>';
   return;
  }
  const edition=editions.find(e=>e.season===Number(year.value));
  if(!edition){
   const rows=W.summary(editions).sort((a,b)=>b.titles-a.titles||b.finals-a.finals);
   story.innerHTML='<p>'+info+'</p><table><caption>'+tr('Ediții încheiate','Completed editions')+' · '+editions.length+'</caption>'+
    '<thead><tr>'+[tr('Continent','Continent'),tr('Participări','Entries'),tr('Finale','Finals'),tr('Titluri','Titles')].map(k=>'<th scope="col">'+k+'</th>').join('')+'</tr></thead>'+
    '<tbody>'+rows.map(r=>'<tr><th scope="row">'+competitionRegionName(r.region)+'</th><td>'+r.entries+'</td><td>'+r.finals+'</td><td><b>'+r.titles+'</b></td></tr>').join('')+'</tbody></table>'+
    (world?'<details><summary>'+tr('Cum s-au descurcat campioanele continentale?','How did continental champions do?')+'</summary>'+
     '<p>'+tr('Fiecare club contează o dată pe ciclu, chiar dacă a câștigat mai multe titluri.','Each club counts once per cycle, even with multiple titles.')+'</p>'+
     rows.map(r=>'<section><b>'+competitionRegionName(r.region)+'</b><p>'+(r.missed===null?tr('Arhivă incompletă','Incomplete archive'):
      tr('Calificate','Qualified')+' '+r.qualified+'/'+(r.qualified+r.missed)+' · '+tr('Titluri mondiale','World titles')+' '+r.championTitles)+'</p></section>').join('')+'</details>':'');
   return;
  }
  const {final:f,entrants,byRegion}=edition,team=id=>entrants.find(t=>t.id===id);
  const win=team(f.winner);
  const line=t=>'<p>'+name(t)+' · <b>'+stage[t.stage]+'</b>'+(world?source(t):'')+'</p>';
  story.innerHTML='<section><strong>'+tr('Trofeu · ','Trophy · ')+name(win)+'</strong><p>'+name(team(f.home))+' '+f.h+'–'+f.a+' '+name(team(f.away))+
   (f.pen?' ('+f.pen.h+'–'+f.pen.a+tr(' la departajare',' on penalties')+')':'')+'</p>'+
   (world?'<p>'+tr('Calificări','Qualifying cycle')+' · S'+edition.first+'–S'+edition.season+source(win)+'</p>':'')+
   (team(C.USER)?line(team(C.USER)):'')+'</section>'+
   byRegion.map(g=>'<details><summary>'+competitionRegionName(g.region)+' · '+g.teams.length+'</summary>'+
    [...g.teams].sort((a,b)=>b.stage-a.stage).map(line).join('')+
    (g.missed??[]).map(t=>'<p>'+name(t)+tr(' · campioană necalificată',' · champion outside the quota')+'</p>').join('')+'</details>').join('');
 }
 event.onchange=()=>{
  year.replaceChildren(new Option(tr('Toate','All'),''));
  for(const e of all)if(e.kind===event.value)year.add(new Option('S'+e.season,String(e.season)));
  draw();
 };
 year.onchange=draw;event.onchange();
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openAcademySelection(s){
 const H=root.MFWAcademySelection,data=H.selection(s);
 const d=document.createElement('dialog'),title=tr('Selecționata U20','U20 selection');
 d.className='mfw-rivals mfw-champions mfw-u20';d.setAttribute('aria-label',title);
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>';
 const name=p=>esc(C.playerDisplayName(p.name)),own=p=>p.club===C.USER;
 if(!data)d.insertAdjacentHTML('beforeend',notice(tr('Date insuficiente pentru o selecție pe posturi.','Not enough data for a selection by position.')));
 else{
  const clubs=data.called.filter(own),history=H.generations(s);
  const nearest=data.own.filter(p=>!p.called&&!p.senior).sort((a,b)=>
   (data.cut[a.role]-a.ovr)-(data.cut[b.role]-b.ovr)||a.rank-b.rank)[0];
  const prospect=s.academy.players.find(v=>v.player.id===nearest?.id);
  const advice=prospect&&prospect.potential<data.cut[nearest.role]?
   tr('Pragul actual depășește potențialul juniorului. Urmărește și generațiile următoare.',
    'The current cut-off exceeds this player’s potential. Check the next intakes too.'):
   tr('Verifică planul de dezvoltare și minutele în Academie → Jucători.',
    'Review the development plan and minutes under Academy → Players.');
  const player=p=>'<p><b>'+name(p)+'</b> · '+role(p.role)+' · '+p.age+tr(' ani',' yrs')+' · OVR '+p.ovr+'</p>';
  const report=C.academyReport(s),path=C.academyRecruitment(s),intake=C.academyIntake(s);
  const future=path&&intake?'<details data-academy-path><summary>'+tr('Generația următoare','Next intake')+'</summary>'+
   '<p>S'+intake.season+' · '+tr('Locuri estimate','Expected places')+' · '+intake.places+'</p>'+
   '<p>'+tr('Recrutare în D','Recruitment in D')+path.tier+' · '+tr('Bază','Base')+' '+path.base+' → <b>'+(path.base+path.boost)+'</b></p>'+
   (path.next!==null&&path.next>path.boost?'<p>'+tr('Cu următorul nivel al academiei','With the next academy level')+' · '+(path.base+path.next)+'</p>':'')+
   notice(tr('După promovare, academia poate atrage juniori mai buni. Nivelul academiei și divizia de la sosire contează. Valoarea fiecărui junior variază. Estimarea presupune că rămâi în aceeași divizie și nu mai promovezi juniori între timp.',
    'After promotion the academy can attract stronger recruits. Academy level and division at intake matter. Individual ratings vary. This estimate assumes the same division and no further senior call-ups.'))+'</details>':'';
  const countries=cat.forCareer(s),refs=Object.keys(root.MFWU20References).filter(code=>code!==s.country);
  const label=code=>esc(countryLabel(countries.find(c=>c.code===code)));
  const summary=clubs.length?clubs.map(p=>player(p)+'<p>'+tr('Rol','Role')+' · '+(p.starter?tr('Titular','Starter'):tr('Rezervă','Substitute'))+'</p>').join(''):
   notice(tr('Niciun jucător format la clubul tău în lotul actual.','No player trained at your club is in the current squad.'));
  const explanation=tr('Selecție simulată la zi. Comparăm jucătorii de 17–19 ani din academiile țării și absolvenții lor aflați în loturile de seniori din țară. Contează valoarea actuală pe post. La egalitate folosim identificatorul jucătorului. Lotul se poate schimba odată cu dezvoltarea și transferurile.',
   'Simulated selection today. Players aged 17–19 from domestic academies and their graduates at domestic senior clubs qualify. We rank current ability by position, breaking ties by player ID. Development and transfers can change the squad.');
  d.insertAdjacentHTML('beforeend',
   '<section><strong>'+label(s.country)+' · S'+C.seasonNumber(s)+' · '+tr('Etapa','Round')+' '+Math.min(s.round+1,s.schedule.length)+'</strong>'+
   '<p>'+tr('Convocați formați la clubul tău','Call-ups trained at your club')+' · <b>'+clubs.length+' / '+data.called.length+'</b></p>'+summary+'</section>'+
   (nearest?'<section><strong>'+tr('Cel mai aproape de selecție','Closest to selection')+'</strong>'+player(nearest)+
    '<p>'+tr('Ultimul convocat pe post','Last selected in position')+' · OVR '+data.cut[nearest.role]+' · '+
    (data.cut[nearest.role]===nearest.ovr?tr('Egalitate de valoare','Tied on ability'):tr('Diferență','Gap')+' '+(data.cut[nearest.role]-nearest.ovr))+'</p>'+notice(advice)+'</section>':'')+
   '<details><summary>'+tr('Lotul țării','National squad')+' · 18</summary>'+data.called.map(p=>'<div class="mfw-u20-player"'+(own(p)?' data-homegrown':'')+'>'+player(p)+
    '<small>'+esc(p.school)+' · '+(p.starter?tr('Titular','Starter'):tr('Rezervă','Substitute'))+'</small></div>').join('')+'</details>'+
   '<details><summary>'+tr('Cum se face selecția?','How does selection work?')+'</summary><p>'+explanation+'</p>'+
    '<p>'+data.total+' '+tr('jucători eligibili','eligible players')+'</p>'+
    Object.entries(data.cut).map(([k,v])=>'<p>'+role(k)+' · '+H.places[k]+tr(' locuri',' spots')+' · OVR ≥ '+v+'</p>').join('')+'</details>'+
   future+'<details><summary>'+tr('Generațiile academiei','Academy generations')+'</summary>'+
    (report?'<p>'+tr('Investiții în academie','Academy investment')+' · '+euro(report.works)+'</p>':'')+
    (history.length?history.map(h=>'<div class="mfw-u20-player"><b>S'+h.season+'</b> · '+h.count+tr(' juniori',' youth players')+' · '+h.promoted+tr(' promovați',' promoted')+
     (h.best?'<p>'+tr('Cel mai mare progres','Most improved')+' · '+name(h.best)+' · +'+h.best.gains+tr(' la atribute',' attribute points')+'</p>':'')+'</div>').join(''):
     notice(tr('Prima generație apare după încheierea sezonului.','Your first cohort appears at season end.')))+'</details>'+
   '<details data-u20-friendly><summary>'+tr('Simulează un amical','Simulate a friendly')+'</summary>'+
    '<p>'+tr('Adversarii sunt loturi de referință din simulările BAL-17. Amicalul pe teren neutru nu modifică salvarea, energia sau calendarul.','Opponents are reference squads from BAL-17 simulations. This neutral friendly leaves the save, energy and calendar unchanged.')+'</p>'+
    '<label>'+tr('Adversar','Opponent')+'<select>'+refs.map(code=>'<option value="'+code+'">'+label(code)+'</option>').join('')+'</select></label>'+
    '<button type="button" data-u20-play>'+tr('Joacă amicalul','Play friendly')+'</button><div aria-live="polite" data-u20-result></div></details>');
  const opponent=d.querySelector('select'),result=d.querySelector('[data-u20-result]');
  opponent.onchange=()=>result.replaceChildren();
  d.querySelector('[data-u20-play]').onclick=()=>{
   const code=opponent.value;
   const match=H.friendly(data,{country:code,roster:root.MFWU20References[code]},s.seed+C.seasonNumber(s)*100+s.round);
   const lineup=[...data.xi,...data.called.filter(p=>!p.starter)];
   result.innerHTML='<strong>'+label(s.country)+' '+match.gf+' – '+match.ga+' '+label(code)+'</strong>'+
    lineup.map((p,i)=>own(p)?'<p>'+name(p)+' · '+match.minutes[i]+' min</p>':'').join('');
   result.scrollIntoView({block:'nearest'});
  };
 }
 d.querySelector('header button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openCupIncome(s,preferred){
 const H=root.MFWCupIncome,rows=H.history(s),d=document.createElement('dialog');
 const title=tr('Venituri internaționale','International income'),region=C.worldNavigation(s).region;
 d.className='mfw-rivals mfw-champions mfw-cup-income';
 d.setAttribute('aria-label',title);
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  (rows?.length?'<label>'+tr('Sezoane cu participări sau investiții','Seasons with appearances or investments')+
   '<select><option value="">'+tr('Toate','All')+'</option>'+
   rows.map(r=>'<option value="'+r.season+'">S'+r.season+(r.season===C.seasonNumber(s)?tr(' · în curs',' · in progress'):'')+'</option>').join('')+
   '</select></label><div data-income-story aria-live="polite"></div>':
   '<p>'+tr('Aici apar încasările din cupele internaționale și plățile pentru dezvoltare înregistrate în carieră.',
    'International cup income and development payments recorded during your career appear here.')+'</p>');
 const choice=d.querySelector('select');
 if(choice){
  if(rows.some(r=>r.season===preferred))choice.value=String(preferred);
  const line=(label,amount)=>'<p>'+label+' · <b>'+euro(amount)+'</b></p>';
  const draw=()=>{
   const selected=choice.value?rows.filter(r=>r.season===Number(choice.value)):rows;
   const v=H.totals(selected),cups=new Map();
   for(const r of selected)for(const [kind,n] of Object.entries(r.byCup))cups.set(kind,(cups.get(kind)??0)+n);
   const ratio=v.own?new Intl.NumberFormat(lang()==='en'?'en-GB':'ro-RO',{style:'percent',maximumFractionDigits:1}).format(v.income/v.own):null;
   d.querySelector('[data-income-story]').innerHTML='<section><strong>'+tr('Încasări din cupe','Cup income')+' · '+euro(v.income)+'</strong>'+
    line(tr('Contribuție proprie la dezvoltare','Own development payments'),v.own)+
    (ratio?'<p>'+tr('Încasările echivalează cu ','Income equals ')+ratio+tr(' din contribuția proprie.',' of your own payments.')+'</p>':'')+'</section>'+
    '<details><summary>'+tr('De unde vin banii?','Where did the money come from?')+'</summary>'+
    line(tr('Bilete','Tickets'),v.tickets)+line(tr('Servicii','Services'),v.services)+line(tr('Bonusuri de sponsor','Sponsor bonuses'),v.bonuses)+
    '<p>'+tr('Nu se plătește un premiu separat pentru trofeul internațional. Premiul din campionat este exclus.',
      'International trophies have no separate cash prize. Domestic league prizes are excluded.')+'</p>'+
    [...cups].map(([k,n])=>line(cupName(k,region),n)).join('')+'</details>'+
    '<details><summary>'+tr('Proiecte și contracte de staff','Projects and staff contracts')+'</summary>'+
    line(tr('Cost la semnare','Cost at signing'),v.cost)+line(tr('Credit','Loan'),v.loan)+line(tr('Avans sponsor','Sponsor advance'),v.advance)+
    '<p>'+tr('Contribuția proprie este costul minus finanțările primite la semnare. Ratele și întreținerea se plătesc separat. Banii din cupe intră în bugetul comun.',
      'Own payments are the cost less funding received at signing. Repayments and upkeep are separate. Cup receipts go into the club budget.')+'</p></details>';
  };
  choice.onchange=draw;draw();
 }
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openCoefficients(s,preferred=s.country,season){
 const H=root.MFWCoefficients,rows=H.history(s);
 const d=document.createElement('dialog'),title=tr('Coeficienții țărilor','Country coefficients');
 const names=new Map(cat.forCareer(s).map(c=>[c.code,countryLabel(c)]));
 const fmt=new Intl.NumberFormat(lang()==='en'?'en-GB':'ro-RO',{minimumFractionDigits:1,maximumFractionDigits:1});
 const value=n=>fmt.format(n/10);
 d.className='mfw-rivals mfw-champions mfw-world-titles mfw-coefficients';
 d.setAttribute('aria-label',title);
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  (rows.length?'<div class="mfw-world-filters"><label>'+tr('Țară','Country')+'<select data-country></select></label>'+
   '<label>'+tr('Sezon','Season')+'<select data-season></select></label></div><div data-country-story aria-live="polite"></div>':
   '<p>'+tr('Clasamentul apare după primul sezon complet cu rezultate continentale.','Rankings appear after the first full season with continental results.')+'</p>');
 if(rows.length){
  const country=d.querySelector('[data-country]'),year=d.querySelector('[data-season]'),story=d.querySelector('[data-country-story]');
  const codes=[...new Set(rows.map(r=>r.code))].sort((a,b)=>names.get(a).localeCompare(names.get(b)));
  for(const code of codes)country.add(new Option(names.get(code),code));
  if(codes.includes(preferred))country.value=preferred;
  function draw(){
   const code=country.value,y=Number(year.value),r=rows.find(t=>t.code===code&&t.season===y);
   const table=rows.filter(t=>t.season===y&&t.region===r.region);
   const appeal=H.appeal(s,code,y);
   const stats=[[competitionRegionName(r.region),'#'+r.rank+' / '+table.length],
    [tr('Coeficient','Coefficient'),value(r.total)],[tr('Locuri în cupe','Cup places'),r.slots]];
   story.innerHTML='<div class="mfw-rivals-stats">'+stats.map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
    '<p>'+tr('Clasamentul este informativ. Numărul locurilor rămâne fix.','These rankings are for reference. The number of places is fixed.')+'</p>'+
    '<details><summary>'+tr('Cum se calculează?','How is it calculated?')+'</summary>'+
    '<p>'+tr('Victorie 2 · egal 1 · înfrângere 0. La penalty-uri se păstrează egalul. Fiecare fază jucată de la optimi adaugă 1 punct, trofeul încă 2.',
    'Win 2 · draw 1 · loss 0. Shootouts count as draws. Each round played from the last 16 adds 1 point, the trophy another 2.')+'</p>'+
    r.clubs.map(t=>'<p>'+esc(t.name)+' · '+t.results+(t.bonus?' + '+t.bonus+' bonus':'')+'</p>').join('')+
    '<p><b>S'+y+' · '+r.points+' ÷ '+r.clubs.length+' ≈ '+value(r.window.at(-1))+'</b></p>'+
    '<p>S'+(y-r.window.length+1)+'–S'+y+' · '+r.window.map(value).join(' + ')+' = '+value(r.total)+'</p></details>'+
    (appeal?'<details><summary>'+tr('Atractivitatea cluburilor din D1','D1 club appeal')+'</summary><p><b>'+
      fmt.format(appeal.before)+' → '+fmt.format(appeal.after)+' / 100</b> · '+appeal.count+tr(' cluburi AI',' AI clubs')+'</p><p>'+
      tr('Media acelorași cluburi la începutul și la finalul sezonului. Contează prestigiul și suporterii. Coeficientul nu oferă bonus.',
       'The same clubs at the start and end of the season. Prestige and supporters count. The coefficient gives no bonus.')+'</p></details>':'')+
    '<table><caption>'+competitionRegionName(r.region)+' · S'+y+'</caption><thead><tr><th scope="col">'+tr('Țară','Country')+
    '</th><th scope="col">S'+y+'</th><th scope="col">Total</th></tr></thead><tbody>'+
    table.map(t=>'<tr'+(t.code===code?' aria-current="true"':'')+'><th scope="row">'+t.rank+'. '+esc(names.get(t.code))+'</th><td>'+
      value(t.window.at(-1))+'</td><td><b>'+value(t.total)+'</b></td></tr>').join('')+'</tbody></table>';
  }
  function years(selected){
   const list=rows.filter(r=>r.code===country.value).reverse();
   year.replaceChildren(...list.map(r=>new Option('S'+r.season,String(r.season))));
   if(list.some(r=>r.season===selected))year.value=String(selected);
   draw();
  }
  country.onchange=()=>years(Number(year.value));year.onchange=draw;years(season);
 }
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openContinentalHistory(s){
 const rows=root.MFWContinental.history(s),region=C.worldNavigation(s).region;
 const d=document.createElement('dialog'),title=tr('Cupe continentale','Continental cups');
 d.className='mfw-rivals mfw-champions mfw-continental';
 d.setAttribute('aria-label',title);
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  '<button type="button" data-coefficients>'+tr('Coeficienții țărilor','Country coefficients')+'</button>'+
  (rows.length?'<label>'+tr('Participări','Campaigns')+'<select>'+
   rows.map((r,i)=>'<option value="'+i+'">S'+r.season+' · '+esc(cupName(r.kind,region))+'</option>').join('')+
   '</select></label><div data-cup-story aria-live="polite"></div>':
   '<p>'+tr('Aici vei vedea rezultatele și încasările după prima participare încheiată într-o cupă continentală.',
    'Your results and income will appear after your first completed continental campaign.')+'</p>');
 d.querySelector('[data-coefficients]').onclick=()=>openCoefficients(s);
 const choice=d.querySelector('select');
 d.addEventListener('click',e=>{if(e.target.closest('[data-income-link]'))openCupIncome(s,rows[choice.selectedIndex].season);});
 if(choice){
  const draw=()=>{
   const {games,won,revenue,used,form}=rows[choice.selectedIndex];
   const stats=[[tr('Meciuri','Games'),games.length],[tr('Jucători','Players'),used?.length??'—'],
    [tr('Încasări','Income'),revenue?euro(revenue.total):'—']];
   d.querySelector('[data-cup-story]').innerHTML='<div class="mfw-rivals-stats">'+
    stats.map(([label,value])=>'<span>'+label+'<b>'+value+'</b></span>').join('')+'</div>'+
    (won?'<strong>'+tr('Trofeu câștigat','Trophy won')+'</strong>':'')+
    (form?'<p>'+tr('În campionat, la cel mult 7 zile după cupă','League, within 7 days of a cup game')+
     ' · <b>'+form.points+'/'+(3*form.games)+tr(' pct.',' pts')+'</b></p>':'')+
    '<section>'+games.map(m=>'<p><b>'+m.gf+'–'+m.ga+'</b>'+
     (m.pen?' ('+m.pen.join('–')+tr(' la lovituri de departajare',' on penalties')+')':'')+
     ' · '+esc(m.opponent)+' · '+fixtureLocation(true)+'</p>').join('')+'</section>'+
    (revenue?'<details><summary>'+tr('Sursele încasărilor','Income breakdown')+'</summary><p>'+
     tr('Bilete','Tickets')+' · '+euro(revenue.gate)+'</p><p>'+tr('Servicii și bonusuri de meci','Services and match bonuses')+
     ' · '+euro(revenue.extras)+'</p><button type="button" data-income-link>'+tr('Venituri internaționale','International income')+'</button></details>':'')+
    (used?'<details><summary>'+tr('Minute jucate în cupă','Minutes in the cup')+'</summary>'+
     used.map(p=>'<p>'+esc(p.name)+' · '+p.minutes+' min</p>').join('')+'</details>':'');
  };
  choice.onchange=draw;draw();
 }
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openChampions(s){
 const rows=root.MFWChampions.history(s),stats=root.MFWChampions.summary(rows);
 const clubs=new Map([...rows].reverse().map(r=>[r.id,r.name]));
 const title=tr('Campioane D1','D1 champions');
 const labels={unknown:tr('Fără clasare anterioară','No previous placing'),defence:tr('Titlu apărat','Title defended'),
  runnerUp:tr('Fosta vicecampioană','Previous runner-up'),rival:tr('Rivală consacrată','Established rival'),
  promoted:tr('Nou-promovată','Newly promoted'),moderate:tr('Surpriză','Surprise'),major:tr('Surpriză majoră','Major upset')};
 const d=document.createElement('dialog');
 d.className='mfw-rivals mfw-champions';
 d.setAttribute('aria-label',title);
 const place=p=>'D'+p.tier+tr(' · locul ',' · #')+p.rank;
 d.innerHTML='<header><strong>'+title+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  (rows.length?'<div class="mfw-rivals-stats">'+
    [[tr('Cluburi','Clubs'),clubs.size],[tr('Surprize','Surprises'),stats.moderate+stats.major],[tr('Dinastii','Dynasties'),stats.dynasties]]
    .map(([k,v])=>'<span>'+k+'<b>'+v+'</b></span>').join('')+'</div>'+
    '<label>'+tr('Filtrează după club','Filter by club')+'<select><option value="">'+tr('Toate campioanele','All champions')+'</option>'+
    [...clubs].map(([id,name])=>'<option value="'+esc(id)+'">'+esc(name)+'</option>').join('')+'</select></label>':
    '<p>'+tr('Prima campioană apare la finalul sezonului.','The first champion appears at the end of the season.')+'</p>')+
  '<details><summary>'+tr('Ce înseamnă etichetele?','What do the labels mean?')+'</summary><p>'+
  tr('O surpriză vine de pe locurile 3–10 din D1, una majoră de pe 11–20. Verificăm sezonul anterior. Nou-promovatele și rivalele consacrate sunt separate.',
    'A surprise comes from places 3–10 in D1, a major upset from 11–20. We use last season’s table and list newly promoted teams and established rivals separately.')+
  '</p><p>'+tr('O rivală consacrată avea deja o rivalitate activă cu deținătoarea titlului și cel puțin un podium comun în D1. Trei sau mai multe titluri consecutive formează o singură dinastie.',
    'An established rival already had an active rivalry with the holder and at least one shared D1 podium. Three or more consecutive titles form one dynasty.')+
  '</p></details><div data-title-story aria-live="polite"></div>';
 const choice=d.querySelector('select');
 if(choice){
  const draw=()=>{
   const club=choice.value;
   d.querySelector('[data-title-story]').innerHTML=[...rows].reverse().map(r=>{
    const lines=[];
    if(!club||r.id===club){
     lines.push('<b>S'+r.season+' · '+esc(r.name)+' · '+esc(r.pts)+tr(' pct.',' pts')+'</b>');
     lines.push('<p>'+labels[r.type]+(r.prior?' · S'+(r.season-1)+' · '+place(r.prior):'')+'</p>');
     if(r.streak>=3)lines.push('<strong>'+tr('Dinastie · ','Dynasty · ')+r.streak+tr(' titluri la rând',' straight titles')+'</strong>');
     if(r.regained)lines.push('<p>'+tr('Ultimul titlu anterior în S','Previous title in S')+r.regained+'</p>');
     if(r.next)lines.push('<p>'+tr('După titlu','After the title')+' · S'+(r.season+1)+' · '+place(r.next)+'</p>');
    }
    for(const [ids,label] of [[r.down,tr('A coborât în D2','Dropped to D2')],[r.up,tr('A revenit în D1','Returned to D1')]]){
     for(const id of ids)if(!club||club===id)lines.push('<p>S'+r.season+' · '+esc(clubs.get(id))+' · '+label+'</p>');
    }
    return lines.length?'<section>'+lines.join('')+'</section>':'';
   }).join('');
  };
  choice.onchange=draw;draw();
 }
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function openRivalries(s,id,preferred){
 const {until,rivals}=root.MFWRivalries.forClub(s,id);
 const d=document.createElement('dialog');
 d.className='mfw-rivals';
 d.setAttribute('aria-label',tr('Rivalități','Rivalries'));
 const help='<details><summary>'+tr('Cum se formează o rivalitate?','How do rivalries form?')+'</summary><p>'+
  tr('Două sezoane consecutive pe același podium în D1 sau în dueluri eliminatorii formează o rivalitate. Fiecare sezon contează o dată. La trei sezoane devine intensă, la cinci devine istorică.',
     'Two consecutive seasons sharing a top-three finish in D1 or meeting in knockout games form a rivalry. Each season counts once. Three make it intense, five make it historic.')+
  '</p><p>'+tr('După un an fără duel, rivalitatea intră în pauză. După doi ani se stinge. O finală comună sau o nouă serie de două sezoane o poate reaprinde.',
    'A year without a meeting puts the rivalry on hold. After two it fades. Another final or two consecutive seasons can bring it back.')+
  '</p><p>'+tr('Folosim doar sezoane arhivate. Alegerea rivalului local și rezultatele meciurilor rămân independente.',
    'Only archived seasons count. The local rival you choose and match results are independent.')+'</p></details>';
 const status=r=>r.level?[null,tr('Rivalitate','Rivalry'),tr('Intensă','Intense'),tr('Istorică','Historic')][r.level]:
  ({quiet:tr('În pauză','On hold'),dormant:tr('Stinsă','Dormant'),rebuilding:tr('În refacere','Rebuilding')})[r.status];
 const eventText=e=>{
  const first=e.a===id, own=first?0:1, other=1-own;
  if(e.kind==='league')return tr('Podium D1 · locurile ','D1 podium · places ')+(first?e.first:e.second)+' / '+(first?e.second:e.first)+
    ' · '+e.points[own]+' – '+e.points[other]+tr(' pct.',' pts');
  const label=e.kind==='regional'?tr('Cupă continentală','Continental cup'):cupName(e.kind);
  return label+' · '+(e.final?tr('Finală','Final'):tr('Eliminatoriu','Knockout'))+
    ' · '+e.score[own]+' – '+e.score[other]+(e.pen?tr(' · penalty-uri ',' · shootout ')+(first?e.pen.h:e.pen.a)+' – '+(first?e.pen.a:e.pen.h):'')+
    ' · '+(e.winner===id?tr('victorie','win'):tr('înfrângere','loss'));
 };
 d.innerHTML='<header><strong>'+tr('Rivalități','Rivalries')+'</strong><button type="button">'+tr('Închide','Close')+'</button></header>'+
  (rivals.length?'<label>'+tr('Adversar','Opponent')+' · '+tr('până în S','through S')+until+
   '<select>'+rivals.map((r,i)=>'<option value="'+i+'"'+(r.other===preferred?' selected':'')+'>'+esc(r.name)+' · '+status(r)+'</option>').join('')+'</select></label><div data-rival-story aria-live="polite"></div>':
   '<p>'+tr('Încă nu ai rivali. Contează podiumurile comune în D1 și duelurile eliminatorii din sezoanele încheiate.',
     'No rivals yet. Shared D1 podiums and knockout meetings count once a season ends.')+'</p>')+help;
 const choice=d.querySelector('select');
 if(choice){
  const draw=()=>{
   const r=rivals[Number(choice.value)];
   const moments=new Map(r.milestones.map(m=>[m.season,({start:tr('Debut','Started'),return:tr('Reaprinsă','Revived'),strong:tr('Intensă','Intense'),historic:tr('Istorică','Historic')})[m.type]]));
   d.querySelector('[data-rival-story]').innerHTML='<div class="mfw-rivals-stats">'+
    [[tr('Debut','Since'),'S'+r.formed],[tr('Serie maximă','Longest run'),r.peak+tr(' sez.',' seasons')],[tr('Ultimul duel','Last clash'),'S'+r.last]]
    .map(([label,value])=>'<span>'+label+'<b>'+value+'</b></span>').join('')+'</div>'+
    [...r.seasons].reverse().map(({season,events})=>'<section><b>S'+season+(moments.has(season)?' · '+moments.get(season):'')+'</b>'+
      events.map(e=>'<p>'+esc(eventText(e))+'</p>').join('')+'</section>').join('');
  };
  choice.onchange=draw;draw();
 }
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}
function rivalryLabel(r){
 return r.local?tr('Derby local','Local derby'):r.rivalry?tr('Rivalitate sportivă','Sporting rivalry'):tr('Meciuri directe','Head-to-head');
}
function directButton(s,id,other){
 if(!other)return button('direct-record',tr('Meciuri directe','Head-to-head'));
 const r=C.directRecord(s,id,other);
 return button('direct-record',rivalryLabel(r)+' · '+(r.games.length?r.w+' / '+r.d+' / '+r.l:tr('primul meci','first meeting')),false,'data-other="'+esc(other)+'"');
}
function directDialog(s,other){
 const v=C.managerJobs(s),id=v.current?.club??C.USER;
 const teams=new Map(v.rows.filter(t=>t.id!==id).map(t=>[t.id,t.name]));
 if(id===C.USER){
  for(const t of [...s.teams,...(s.journey?.inactive??[]),...(s.world?.current?.teams??[])])if(t.id!==id)teams.set(t.id,t.name);
 }
 if(!teams.size)return;
 const d=document.createElement('dialog');
 d.style.cssText='width:min(640px,92vw);max-height:86dvh;overflow:auto;background:#102234;color:#f1f7fa;border:1px solid #547185;border-radius:16px;padding:14px;font:inherit';
 d.setAttribute('aria-label',tr('Meciuri directe','Head-to-head'));
 const draw=k=>{
  const r=C.directRecord(s,id,k),can=id===C.USER&&s.journey&&C.rivalAllowed(s,k);
  const local=s.journey?.localRival===k;
  d.innerHTML='<header style="display:flex;align-items:center;justify-content:space-between"><strong>'+esc(v.current?.name??C.user(s).name)+' · '+rivalryLabel(r)+'</strong>'+button('direct-close',tr('Închide','Close'))+'</header>'+
   '<select style="width:100%;padding:8px;margin:8px 0;background:#20384e;color:white" aria-label="'+tr('Adversar','Opponent')+'">'+[...teams].map(([key,name])=>'<option value="'+esc(key)+'" '+(key===k?'selected':'')+'>'+esc(name)+(id===C.USER&&key===s.journey?.localRival?' · '+tr('Rival local','Local rival'):'')+'</option>').join('')+'</select>'+
   '<div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:2px 0 8px"><b>'+tr('V / E / Î','W / D / L')+' · '+r.w+' / '+r.d+' / '+r.l+'</b>'+
   button('direct-rivals',tr('Toate rivalitățile','All rivalries'))+
   (can?button('direct-local',local?tr('Elimină rivalul local','Clear local rival'):s.journey.localRival?tr('Schimbă rivalul local','Replace local rival'):tr('Alege ca rival local','Set local rival')):'')+'</div>'+
   (r.games.length?r.games.map(g=>'<div style="display:flex;gap:12px;justify-content:space-between;padding:8px 0;border-bottom:1px solid #365064"><span>S'+g.year+' · '+(g.kind==='league'?tr('Campionat','League')+' · '+g.round:tr('Cupă','Cup'))+' · '+fixtureLocation(g.kind!=='league',g.home)+'</span><b>'+g.gf+' – '+g.ga+(g.pen?' · '+(g.pen==='W'?tr('victorie la penalty-uri','shootout win'):tr('înfrângere la penalty-uri','shootout loss')):'')+'</b></div>').join(''):'<p>'+tr('Nicio confruntare înregistrată.','No recorded meetings.')+'</p>')+
   '<small>'+tr('Doar scoruri păstrate în carieră. Penalty-urile contează ca egal.','Recorded scores only. Shootouts count as draws.')+'</small>';
  d.querySelector('select').onchange=e=>draw(e.target.value);
  d.onclick=async e=>{
   const a=e.target.closest('button')?.dataset.r23Act;
   if(a==='direct-close')d.close();
   if(a==='direct-rivals'){d.close();openRivalries(s,id,k);}
   if(a==='direct-local'&&can&&current.state===s){d.close();if(await commit({type:'club-rival',id:local?null:k}))render();}
  };
 };
 draw(teams.has(other)?other:teams.keys().next().value);
 d.onclose=()=>d.remove();document.body.append(d);d.showModal();
}

function managerDesk(s){
 const v=C.managerJobs(s),job=v.current,id=job?.club,extension=s.coaching?.extension;
 const name=k=>v.rows.find(t=>t.id===k)?.name||'—';
 const fixture=(v.host?.next??s.schedule[s.round])?.find(f=>[f.home,f.away].includes(id));
 const recent=id||v.history.at(-1)?.club;
 const last=(v.host?v.host.last:s.results.at(-1))?.find(f=>[f.home,f.away].includes(recent));
 const record=r=>r.w+' / '+r.d+' / '+r.l;
 const standing=v.rows.findIndex(t=>t.id===id);
 const summary=job?esc(job.name)+' · '+(job.country??s.country)+' D'+(job.tier??s.tier)+' · '+(v.rows[standing]?.p?'#'+(standing+1):'—')+(job.through?tr(' · până în S',' · through S')+job.through:''):extension?esc(extension.name):tr('Fără contract','Free agent');
 const head='<header>'+button(v.external?'club-home':job?'manager-back':'close',v.external?tr('← Acasă','← Home'):job?tr('← Club','← Club'):tr('← Meniu','← Menu'))+'<div><b>'+esc(s.manager)+' · S'+C.seasonNumber(s)+'</b><br>'+summary+'</div><strong>'+tr('Reputație','Reputation')+' '+v.reputation+'/100</strong></header>';
 const resign=button('manager-resign',tr('Demisie','Resign'));
 const history=(job?directButton(s,id,fixture&&(fixture.home===id?fixture.away:fixture.home)):'')+button('manager-profile',tr('Profil și palmares','Profile & honours'),true)+(C.dynastyView(s)?button('dynasty-open',tr('Dinastie','Dynasty')):'')+'<h3>'+tr('Mandate · V / E / Î','Appointments · W / D / L')+'</h3>'+[...(job?[job]:[]),...v.history.slice().reverse()].map(r=>'<div class="job-row"><span>'+esc(r.name)+'<br><small>'+(r.country?r.country+' · D'+r.tier+' · ':'')+'S'+r.season+' · '+tr('Etapa','Round')+' '+(r.round+1)+(r===job?' · '+tr('Activ','Active'):' → S'+r.endSeason+' · '+r.endRound)+'</small></span><b>'+record(r)+'</b></div>').join('');
 const advance=()=>{
  const step=C.simulationStep(s);
  return step.stop==='season'?button('manager-season',tr('Începe sezonul următor','Start next season'),true):
   step.action?button('manager-step',tr('Continuă calendarul','Advance calendar'),true):'';
 };
 let body;
 if(extension){
  const e=extension,signed=e.through>e.season;
  const choose=(n,label)=>button('manager-extend',label,n===1,'data-years="'+n+'"');
  body='<h3>'+esc(e.name)+' · '+(e.country??s.country)+' D'+e.tier+'</h3>'+
   '<p>'+tr('Campionat încheiat · V / E / Î ','League complete · W / D / L ')+record(e)+'</p>'+
   (s.coaching.cupLog?.length?jobCupScores(s,e.club).slice(0,3).map(r=>notice(esc(r.join(' · ')))).join(''):'')+
   (signed?notice(tr('Contract până la finalul sezonului ','Contract through season ')+e.through)+advance():
    '<b>'+tr('Prelungește mandatul','Extend appointment')+'</b><div class="job-plans">'+[1,2,3].map(n=>choose(n,'+'+n+tr(n===1?' sezon':' sezoane',n===1?' season':' seasons'))).join('')+'</div>')+
   choose(0,signed?tr('Demisie','Resign'):tr('Caută alte oferte','Explore other offers'))+
   button('manager-return',tr('Revino la ','Return to ')+C.user(s).name);
 }else if(v.external){
  const squad=C.managerSquad(s);
  const changes=squad.changed.map(id=>squad.players.find(p=>p.id===id)?.name||tr('Jucător plecat','Departed player'));
  const step=C.simulationStep(s).action;
  const play=step&&['kickoff','bye'].includes(step.type);
  body='<h3>'+tr('Campionat · etapa','League · round')+' '+((v.host?.played??s.round)+1)+'/'+(v.host?.total??s.schedule.length)+'</h3>'+
   '<p>'+(fixture?esc(name(fixture.home))+' – '+esc(name(fixture.away)):tr('Etapă liberă','Bye'))+'</p>'+
   (fixture?crowdLine(C.matchCrowd(s,fixture.home,fixture.away,null,true)):'')+
   button('office-open',tr('Transferuri și buget','Transfers & budget'))+
   (C.managerCampus(s)?button('office-campus',tr('Staff și facilități','Staff & facilities')):'')+
   button('job-open',tr('Lot și primul 11','Squad & XI')+' · '+squad.shape+' · '+(squad.custom?tr('Manual','Manual'):tr('Auto','Auto')))+
   (changes.length?notice(tr('Înlocuiți temporar','Temporary replacements for')+' · '+changes.join(', ')):'')+
   '<div class="job-plans">'+[['protect',tr('Defensiv','Defensive')],['balance',tr('Echilibrat','Balanced')],['attack',tr('Ofensiv','Attacking')]].map(([key,label])=>button('manager-plan',label,job.plan===key,'data-plan="'+key+'" aria-pressed="'+(job.plan===key)+'"')).join('')+'</div>'+
   (last&&(v.host?.played??s.round)>job.round?'<p>'+esc(name(last.home))+' '+last.h+' – '+last.a+' '+esc(name(last.away))+'</p>':'')+
   ((v.host||play)&&fixture?button('job-live-start','Live 2D',true):'')+
   (step?button('manager-step',v.host?tr('Avansează calendarul','Advance calendar'):play?tr('Simulează etapa','Simulate round'):tr('Continuă calendarul','Advance calendar'),!!v.host||!play||!fixture):notice(tr('Calendar blocat. Revino la clubul fondat pentru decizia manuală.','Calendar blocked. Return to your founding club for the manual decision.')))+resign;
 }else{
  const abroad=abroadOffers&&v.offers.some(o=>o.country);
  body='<h3>'+tr('Oferte · până la finalul campionatului','Offers · until league end')+'</h3>'+
   (v.offers.some(o=>o.country)?'<div class="job-plans">'+button('jobs-local',tr('Național','Domestic'),!abroad)+button('jobs-abroad',tr('Internațional','International'),abroad)+'</div>':'')+
   (v.open?notice(tr('Interesul cluburilor','Club interest')+' '+v.interest+'/100 · '+tr('Reputație','Reputation')+' '+v.reputation+
    (v.interest>v.reputation?' + '+(v.interest-v.reputation)+tr(' din trofee și promovări recente',' from recent trophies and promotions'):'')): '')+
   v.offers.filter(o=>!!o.country===abroad).map(r=>'<div class="job-row"><span>'+esc(r.name)+'<br><small>'+(r.country??s.country)+' · D'+(r.tier??s.tier)+' · '+(r.p?'#'+r.rank+' · '+r.pts+' '+tr('pct.','pts'):tr('Fără meciuri','No games yet'))+'</small></span>'+button('offer-view',tr('Vezi clubul','View club'),false,'data-club="'+esc(r.id)+'"')+'</div>').join('')+
   (!v.open?notice(tr('Ofertele se deschid între etapele ligii, fără negocieri în curs.','Offers open between league rounds with no pending talks.')):'')+
   (!job?advance()+button('manager-return',tr('Revino la ','Return to ')+C.user(s).name,true):v.open?resign:'');
 }
 return '<section class="mfw-jobs">'+head+'<div class="r23-card">'+body+'</div><div class="r23-card">'+history+'</div></section>';
}
function managerPath(data,year){
 const rows=data.seasons.filter(r=>year==='all'||r.season===Number(year)).reverse();
 const games=rows.reduce((n,r)=>n+r.played,0),wins=rows.reduce((n,r)=>n+r.wins,0);
 const moves=rows.filter(r=>r.finished&&r.to<r.tier).length;
 const metric=(label,value)=>'<span><small>'+label+'</small><b>'+value+'</b></span>';
 return '<div class="mfw-ax13-metrics">'+metric(tr('Meciuri de ligă','League games'),games)+metric(tr('Victorii','Wins'),wins)+metric(tr('Promovări','Promotions'),moves)+'</div>'+rows.map(r=>{
  const change=!r.finished?tr('În curs','In progress'):r.to<r.tier?tr('Promovare','Promoted')+' ↑ D'+r.to:r.to>r.tier?tr('Retrogradare','Relegated')+' ↓ D'+r.to:r.rank===1?tr('Campion','Champion'):tr('Menținere','Stayed up');
  return '<div class="r23-event mfw-ax13-record"><span><b>S'+r.season+' · D'+r.tier+' · '+tr('Loc','Rank')+' '+(r.played?r.rank:'—')+'</b><small>'+r.points+' '+tr('pct.','pts')+' · '+tr('V/E/Î','W/D/L')+' '+r.wins+'/'+r.draws+'/'+r.losses+'</small></span><strong>'+change+'</strong></div>';
 }).join('');
}
function ax13LegacyBody(s,data,view,year){
 if(view==='path')return (s.basicEdition===1?button('manager-open',tr('Manager · Oferte','Manager · Offers'),true):'')+managerPath(data,year);
 const region=C.worldNavigation(s).region,all=year==='all',selected=all?data.seasons.at(-1).season:Number(year);
 const title=r=>r.kind==='league'?tr('Campionatul · D','League · D')+r.tier:cupName(r.kind,region),filter=r=>all||r.season===selected;
 const empty=msg=>`<p class="r23-note">${esc(msg)}</p>`,fmt=(n,suffix='')=>Number.isFinite(n)?n.toFixed(2)+suffix:'—';
 if(view==='trophies'){
  const rows=data.trophies.filter(filter),leagues=rows.filter(r=>r.kind==='league').length;
  return `<div class="mfw-ax13-metrics"><span><small>${tr('Trofee','Trophies')}</small><b data-ax13-total>${rows.length}</b></span><span><small>${tr('Titluri','League titles')}</small><b>${leagues}</b></span><span><small>${tr('Cupe','Cups')}</small><b>${rows.length-leagues}</b></span></div>${rows.map(r=>`<div class="r23-event mfw-ax13-trophy" data-ax13-trophy="${esc(r.kind)}" data-season="${r.season}"><span><b>${esc(title(r))}</b><small>S${r.season}</small></span>${contextLink(r.kind==='league'?'competition':'cup',tr('Vezi ediția','View edition'),{season:r.season,...(r.kind==='league'?{}:{competition:r.kind})})}</div>`).join('')||empty(tr('Niciun trofeu câștigat în perioada selectată.','No trophies won in the selected period.'))}`;
 }
 if(view==='records'){
  const r=data.records,q=ax13Compare(data,selected),seasonLabel=v=>v?'S'+v.season+' · D'+v.tier+(v.played?' · '+v.rank+'/'+v.clubs:'')+' · '+v.played+' '+tr('meciuri','matches')+' · '+(v.finished?tr('Final','Final'):tr('În curs','In progress')):'—';
  const best=(key,label,value,record)=>`<div class="r23-event mfw-ax13-record" data-ax13-record="${key}"><span><b>${esc(label)}</b><small>${esc(record?seasonLabel(record):tr('Nicio ediție încheiată','No completed edition'))}</small></span><strong>${esc(value)}</strong></div>`;
  const items=best('finish',tr('Cea mai bună clasare','Best finish'),r.finish?'D'+r.finish.tier+' · #'+r.finish.rank:'—',r.finish)+best('points',tr('Puncte / meci','Points per match'),fmt(r.points?r.points.points/r.points.played:null),r.points)+best('goals',tr('Goluri / meci','Goals per match'),fmt(r.goals?r.goals.gf/r.goals.played:null),r.goals);
  const metrics=[['points',tr('Puncte / meci','Points per match'),''],['goals',tr('Goluri / meci','Goals per match'),''],['wins',tr('Victorii %','Win rate'),' %']];
  return `<h3>${tr('Recorduri personale · campionate încheiate','Personal records · completed leagues')}</h3>${items}<h3>${tr('Comparație cu sezonul anterior','Comparison with previous season')}</h3><div class="mfw-ax13-compare" data-ax13-compare="${q.selected.season}"><div class="mfw-ax13-compare-head"><span></span><b>${esc(seasonLabel(q.selected))}</b><b>${esc(seasonLabel(q.previous))}</b></div>${metrics.map(([key,label,suffix])=>`<div data-ax13-metric="${key}"><span>${esc(label)}</span><b>${esc(fmt(q.values?.[key],suffix))}</b><b>${esc(fmt(q.baseline?.[key],suffix))}</b></div>`).join('')}</div>${empty(tr('Rate pe meci, nu totaluri brute; nivelul diviziei și meciurile disputate sunt afișate.','Per-match rates, not raw totals; division and games played are shown.'))}`;
 }
 const rows=data.timeline.filter(filter),visible=all?rows.slice(0,12):rows;
 const facilities={services:tr('Servicii spectatori','Matchday services'),stadium:tr('Stadion','Stadium'),academy:tr('Academie','Academy'),training:tr('Antrenament','Training'),medical:tr('Centru medical','Medical centre'),coach:tr('Antrenor asistent','Assistant coach'),physio:tr('Fizioterapeut','Physiotherapist'),scout:tr('Scouter','Scout')};
 const label=m=>({founding:()=>tr('Fondarea clubului','Club founded'),'first-win':()=>tr('Prima victorie în campionat','First league win'),'league-end':()=>tr('Campionat încheiat','League completed')+' · D'+m.tier+' · #'+m.rank+'/'+m.clubs+' · '+m.points+' '+tr('pct.','pts'),'league-title':()=>tr('Titlu de campion','League title')+' · D'+m.tier,promotion:()=>tr('Promovare în D','Promotion to D')+m.tier,relegation:()=>tr('Retrogradare în D','Relegation to D')+m.tier,cup:()=>tr('Trofeu câștigat: ','Trophy won: ')+cupName(m.competition,region),international:()=>tr('Prima participare internațională: ','First international appearance: ')+cupName(m.competition,region),youth:()=>tr('Junior promovat: ','Youth promoted: ')+m.name,project:()=>tr('Investiție finalizată: ','Upgrade completed: ')+(facilities[m.target]||m.target)+' · '+clubLevelText(s,m.target,m.level)})[m.kind]();
 return `${all&&rows.length>visible.length?empty(tr('Ultimele 12 evenimente. Selectează un sezon pentru toate evenimentele lui.','Latest 12 events. Select a season to see all its events.')):''}<div class="r24106-timeline mfw-ax13-timeline">${visible.map(m=>`<div data-ax13-event="${esc(m.kind)}" data-season="${m.season}"${m.day?` data-day="${m.day}"`:''}><span>${esc(m.day?sportingDate(m.day):'S'+m.season)}</span><b>${esc(label(m))}</b></div>`).join('')||empty(tr('Niciun eveniment înregistrat pentru acest sezon.','No recorded events for this season.'))}</div>${empty(tr('Evenimentele fără zi înregistrată sunt grupate pe sezon.','Events without a recorded day are grouped by season.'))}${dashLink('table',tr('Istoricul competițiilor','Competition history'),'r24106-history')}`;
}
function ax13LegacyPanel(s,r){
 const data=ax13LegacyModel(s,r),views=[['trophies',tr('Trofee','Trophies')],['records',tr('Recorduri','Records')],['timeline',tr('Cronologie','Timeline')],['path',tr('Parcurs','Career path')]];
 return `<section class="mfw-ax13-legacy" data-ax13-legacy><div class="mfw-ax13-toolbar"><div role="group" aria-label="${esc(tr('Palmares','Honours'))}">${views.map(([key,label],i)=>`<button type="button" class="r23-btn" data-ax13-tab="${key}" aria-pressed="${i===0}">${esc(label)}</button>`).join('')}</div><label><span>${tr('Sezon','Season')}</span><select data-ax13-season aria-label="${esc(tr('Filtrează sezonul','Filter season'))}"><option value="all">${tr('Toate','All')}</option>${data.seasons.slice().reverse().map(v=>`<option value="${v.season}">S${v.season}</option>`).join('')}</select></label></div><div data-ax13-body>${ax13LegacyBody(s,data,'trophies','all')}</div></section>`;
}
function ax13Setup(screen,s){
 const host=screen.querySelector('[data-ax13-legacy]');if(!host)return;
 const data=ax13LegacyModel(s),body=host.querySelector('[data-ax13-body]'),select=host.querySelector('[data-ax13-season]'),tabs=[...host.querySelectorAll('[data-ax13-tab]')];let view='trophies';
 const refresh=()=>{for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.ax13Tab===view));body.innerHTML=ax13LegacyBody(s,data,view,select.value);};
 for(const b of tabs)b.addEventListener('click',()=>{view=b.dataset.ax13Tab;refresh();});select.addEventListener('change',refresh);
}
function clubPanel(s){const {overview:o,summary:r,development}=readView(s,'club'),growth=C.clubJourney(s),h=s.journey?.history||[],completed=s.phase==='complete'?[...h,r]:h,c=s.world?.current,records=[...(s.world?.history||[]),...(c?[{...c,entrants:c.teams,winner:c.status==='complete'?c.rounds.at(-1)?.[0]?.winner:null}]:[])],region=C.worldNavigation(s).region;

 return `${s.identity?`<section class="r23-card r2411-club-identity"><h2>${tr('Identitatea clubului','Club identity')}</h2>${identityPreview(C.user(s).name,s.color,s.identity)}${clubIdentityEditor(s)}</section>`:''}<section class="r23-card r241-club" data-r24106-story ${s.basicEdition===1?'data-mfw-center-current=""':''}><h2>${brandLabel('Clubul meu','My club')}</h2><div class="r24131-club-preview">${crest(C.user(s).name,s.color,true,s.identity)}<div><strong>${esc(C.user(s).name)}</strong><small>${esc(s.manager)} · ${esc(countryLabel(countryOf(s)))} · ${tr('Divizia','Division')} ${s.tier}</small></div></div>${cx3ClubSummary(development)}${cpxProgressClub(s,growth)}<div class="r24106-league-summary"><div><b data-stat="seasons">${completed.length}</b><small>${tr('Campionate încheiate','Completed leagues')}</small></div><div><b data-stat="wins">${o.wins}</b><small>${tr('Victorii în campionat','League wins')}</small></div><div><b data-stat="promotions">${completed.filter(x=>x.to<x.tier).length}</b><small>${tr('Promovări','Promotions')}</small></div><div><b data-stat="titles">${completed.filter(x=>x.rank===1).length}</b><small>${tr('Titluri','League titles')}</small></div><div><b data-stat="cups">${records.filter(x=>x.winner===C.USER).length}</b><small>${tr('Cupe','Cups')}</small></div></div><div class="mfw-honours-links" role="group" aria-label="${tr('Palmares','Honours')}">${button('club-rivals',tr('Rivalități','Rivalries'))}${button('club-champions',tr('Campioane D1','D1 champions'))}${button('club-continental',tr('Cupe continentale','Continental cups'))}${button('club-world-titles',tr('Titluri mondiale','World titles'))}${s.academyEvolution?button('academy-selection',tr('Selecționata U20','U20 selection')):''}</div>${careerMilestones(cpxProgressTracks(o,growth))}${ax13LegacyPanel(s,r)}</section><section class="r23-card r2482-finance-link"><h2>${tr('Finanțe','Finances')}</h2>${dashLink('finance',tr('Vezi finanțele clubului','View club finances'))}</section>${clubDevelopment(s,development)}${s.basicEdition?academyPanel(s):''}`;
}
function ax14CopyCheck(previous=false){
 const state=current?.state,has=!!vault?.hasBackup(slotId);
 return `<section class="mfw-ax14-check" data-ax14-copy-check><h3>${tr('Continuitatea carierei','Career continuity')}</h3>${state?`<p class="r23-note" data-ax14-open-revision="${esc(state.rev)}">${esc(tr('Copia deschisă','Open copy')+' · '+sportingDate(C.calendarClock(state).day)+' · '+tr('Revizia','Revision')+' '+state.rev)}</p>`:''}<p class="r23-note">${esc(has?tr('Există o copie anterioară; integritatea se confirmă prin verificare.','A previous copy exists; integrity is confirmed by checking.'):tr('Nu este disponibilă o copie anterioară locală.','No previous local copy is available.'))}</p>${button('ax14-check-copies',tr('Verifică integritatea','Verify integrity'),false,`data-ax14-check-button ${stale?'disabled':''}`)}<div data-ax14-result role="status" aria-live="polite"></div>${previous?'':`<details class="mfw-ax14-transfer"><summary>${tr('Transfer pe alt dispozitiv','Transfer to another device')}</summary><p>${esc(tr('1. Exportă copia JSON. 2. Transferă fișierul pe celălalt dispozitiv (inclusiv prin Google Drive, manual). 3. Restaurează într-un slot liber. Nu șterge copia originală înainte de verificare.','1. Export the JSON copy. 2. Transfer the file to the other device (including manually through Google Drive). 3. Restore in an empty slot. Keep the original until verified.'))}</p><p data-ax14-cloud="manual">${esc(tr('Poți salva, compara și prelua manual copii din Google Drive. Nicio actualizare nu este automată.','Manually back up, compare and use copies from Google Drive. No automatic updates.'))}</p>${button('google-connect',tr('Conectare Google','Google connection'),false,'data-fr02-google-launch')}</details>`}</section>`;
}
function ax14CopyResult(q){
 const label=(title,d)=>{const status=d.status==='valid'?tr('Validă','Valid'):d.status==='empty'?tr('Indisponibilă','Unavailable'):tr('Nevalidă','Invalid');
 return `<div data-ax14-copy="${title}" data-ax14-copy-status="${esc(d.status)}"><span><b>${title==='current'?tr('Copia curentă','Current copy'):tr('Copia anterioară','Previous copy')}</b><small>${d.status==='valid'?esc(d.name+' · '+sportingDate(d.day)+' · '+tr('Revizia','Revision')+' '+d.revision):esc(tr('Nu restaura o copie nevalidă.','Do not restore an invalid copy.'))}</small></span><strong>${esc(status)}</strong></div>`;};
 return label('current',q.current)+label('previous',q.previous);
}
async function ax14CheckCopies(trigger){
 const target=trigger.closest('[data-ax14-copy-check]')?.querySelector('[data-ax14-result]');if(!target||storageBusy||stale)return;
 const opened=session,id=slotId,expected=current?.raw;trigger.disabled=true;target.textContent=tr('Se verifică salvările…','Checking saves…');
 try{
  const q=vault?await vault.inspectCopies(id,expected):{current:S.describeCopy(store.raw()),previous:S.describeCopy(null)};
  if(!active||opened!==session||slotId!==id||current?.raw!==expected||!target.isConnected)return;
  target.innerHTML=ax14CopyResult(q);target.dataset.ax14Checked='true';
 }catch(e){
  if(active&&opened===session&&target.isConnected){target.textContent=errorLabel(e);target.dataset.ax14Checked='error';}
 }finally{if(trigger.isConnected)trigger.disabled=stale;}
}
function storagePanel(q=S.info(current.raw)){const usage=S.usage(adapter),kb=n=>(n/1024).toFixed(1)+' KiB',slotSizes=usage.slots.map(v=>`<div class="r23-event"><span>${tr('Cariera','Career')} ${v.id}</span><b>${v.status==='unavailable'?tr('Indisponibil','Unavailable'):v.status==='empty'?tr('Liber','Empty'):kb(v.storedBytes)}</b></div>`).join('');return `<div data-r247b-storage>${ax14CopyCheck()}<h3>${tr('Spațiu de stocare','Storage space')}</h3>${notice(vault?.mode()==='indexeddb'?tr('IndexedDB · salvare tranzacțională','IndexedDB · transactional storage'):tr('Stocare locală clasică','Legacy local storage'))}${notice(tr('Format local: ','Local format: ')+(q.compact?tr('Compact','Compact'):tr('Standard','Standard'))+' · '+kb(q.storedBytes)+' / '+kb(q.portableBytes)+' '+tr('export JSON','JSON export'))}<section data-r25103-storage-usage><h4>${tr('Cele trei sloturi','All three slots')}</h4>${slotSizes}<div class="r23-event"><b>${usage.complete?tr('Total copii active','Total active copies'):tr('Total parțial','Partial total')}</b><strong data-r25103-total>${kb(usage.storedBytes)}</strong></div>${notice(tr('Dimensiuni UTF-8 ale copiilor active, fără copiile anterioare. Nu reprezintă cota disponibilă a browserului. Exportă fiecare carieră separat.','UTF-8 sizes of active copies, excluding previous copies. This is not the available browser quota. Export each career separately.'))}</section>${notice(q.compact?tr('Exportul rămâne JSON standard. O versiune incompatibilă nu poate deschide direct copia compactă. Poți reveni la standard dacă există spațiu.','Exports remain standard JSON. An incompatible version cannot directly open the compact copy. Revert to standard if space permits.'):tr('Compactarea păstrează întregul progres și istoricul. Exportă întâi un backup. Nu este necesară pentru carierele mici.','Compression preserves all progress and history. Export a backup first. It is not required for small careers.'))}${button(q.compact?'storage-standard':'storage-compact',q.compact?tr('Revino la standard','Restore standard storage'):tr('Compactează salvarea','Compact save'))}</div>`;}
async function changeStorage(compact){if(storageBusy)return;if(!current?.state||typeof current.raw!=='string')return;const question=compact?tr('Ai exportat o copie JSON de siguranță? Compactarea nu schimbă progresul, dar versiunile mai vechi nu pot deschide direct copia compactă. Confirmi?','Have you exported a JSON backup? Compression preserves progress, but older versions cannot directly open the compact copy. Confirm?'):tr('Revii la formatul standard? Este nevoie de mai mult spațiu local. Exportă înainte o copie.','Restore standard storage? More local space is required. Export a backup first.');if(!root.confirm(question))return;try{assertWritable();current=await durable(()=>store.reencode(current.raw,compact));error='';render();}catch(e){error=()=>errorLabel(e);render();}}
function previousActions(){return vault?.hasBackup(slotId)?'<div data-mfw134-backup>'+ax14CopyCheck(true)+notice(tr('Exportă copia anterioară înainte de restaurare.','Export the previous copy before recovery.'))+button('backup-previous',tr('Exportă copia anterioară','Export previous copy'))+button('recover-previous',tr('Restaurează copia anterioară','Restore previous copy'))+'</div>':'';}
async function previousAction(recover){if(storageBusy||!vault?.hasBackup(slotId))return;try{if(!recover){const id=slotId,opened=session,expected=current?.raw,raw=await vault.backup(id,expected);if(!active||session!==opened||slotId!==id||current?.raw!==expected)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download=`MFW-slot-${id}-previous.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}const id=slotId,opened=session,expected=current?.raw;assertWritable();storageBusy=true;const was=panel.inert;panel.inert=true;try{
 const plan=await vault.prepareRecovery(id,expected);
 if(!active||session!==opened||slotId!==id||current?.raw!==expected)return;
 const detail=plan.name+' · '+sportingDate(plan.day)+' · '+tr('Revizia','Revision')+' '+plan.revision;
 if(!root.confirm(tr('Restaurezi această copie confirmată?','Restore this confirmed copy?')+'\n'+detail+'\n'+tr('Progresul curent va fi înlocuit. Exportă-l înainte.','Current progress will be replaced. Export it first.')))return;
 assertWritable();current=await vault.recover(id,expected,plan);loadFailed=false;error='';store=L.forCurrentSlot(adapter,id);tab='manage';
 }finally{storageBusy=false;if(!was&&(!root.mfCanPlay2915||root.mfCanPlay2915()))panel.inert=false;}render();}catch(e){if(e.message==='conflict'||e.message==='storageDamaged')stale=true;error=()=>errorLabel(e);render();}}
function manageSave(damaged){
 const s=current?.state,u=s?C.user(s):null,q=!damaged&&typeof current?.raw==='string'?S.info(current.raw):null;
 return root.MFWManageWorkspace.render({tr,esc,button,damaged,storageHtml:damaged?'':storagePanel(q),recoveryHtml:previousActions(),summary:{statusLabel:stale?tr('Copia deschisă poate fi veche','Open copy may be stale'):damaged?tr('Salvare indisponibilă','Save unavailable'):tr('Salvat local','Saved locally'),name:u?.name,manager:s?.manager,country:s?countryLabel(countryOf(s)):'',tier:s?.tier,season:s?C.seasonNumber(s):null,sizeLabel:q?(q.storedBytes/1024).toFixed(1)+' KiB':'',slotId,crestHtml:u?crest(u.name,s.color,true,s.identity):''}});
}
function download(){try{const stored=current?.raw;if(typeof stored!=='string')return false;const {text:raw,bytes}=current?.state?S.portableInfo(stored):{text:stored};if(current?.state&&bytes>S.MAX_PORTABLE_BYTES&&!root.confirm(tr('Această copie depășește limita actuală de import JSON. O poți exporta pentru recuperare ulterioară. Continui?','This copy exceeds the current JSON import limit. You can export it for later recovery. Continue?')))return false;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=`MFW-slot-${slotId}-career.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return true;}catch(e){error=()=>errorLabel(e);render();return false;}}
// Read-only export of the confirmed open copy, including after a lost writer lock.
root.MFWCareerBackup=Object.freeze({available:()=>typeof current?.raw==='string',export:download});
async function deleteCareer(){if(storageBusy)return;if(typeof current?.raw!=='string')return;const who=current.state?C.user(current.state).name:tr('copia deteriorată','the damaged copy');if(!root.confirm(tr(`Ștergi ${who} din slotul ${slotId}? Exportă mai întâi o copie. Acțiunea nu poate fi anulată.`,`Delete ${who} from slot ${slotId}? Export a copy first. This cannot be undone.`)))return;try{assertWritable();await durable(()=>store.remove(current.raw));close();}catch(e){error=()=>errorLabel(e);render();}}
async function restartCareer(){if(storageBusy)return;if(!current?.state||typeof current.raw!=='string')return;const who=C.user(current.state).name;if(!root.confirm(tr(`Reîncepi cariera ${who} din slotul ${slotId}, de la sezonul 1? Tot progresul se pierde. Exportă o copie înainte.`,`Restart ${who} in slot ${slotId}, from season 1? All progress will be lost. Export a backup first.`)))return;try{assertWritable();current=await durable(()=>store.restart(current.raw,true));session++;root.MFWWorkspace?.reset();ax15ListPositions.clear();cx2InboxFilters.delete(slotId);ucxInboxOrders.delete(slotId);error='';tab='home';draftPlan=null;draftSubs={};draftXI=null;draftDuties={};draftMarket={};draftYears={};marketFilter='all';marketSort='gain';ax05Goal='all';squadFilter='all';squadSort='position';render();root.scrollTo(0,0);}catch(e){error=()=>errorLabel(e);render();}}
function fr02CloudBridge(){
 const opened=session,wasActive=active,id=slotId,allowed=wasActive?[id]:S.ids;let changed=false;
 function guard(slot){if(!storageReady||active!==wasActive||session!==opened||slot!==undefined&&!allowed.includes(slot))throw Error('cloudSlot');if(storageBusy||flowBusy||vault?.pending())throw Error('storageBusy');assertWritable();}
 function list(){
  if(!storageReady||active!==wasActive||session!==opened)return [];
  return S.summaryList(adapter,lang(),menuSummary).filter(r=>allowed.includes(r.id)).map(r=>({id:r.id,status:r.status,name:r.summary?.name,season:r.summary?.season}));
 }
 async function read(slot){
  guard(slot);const expected=adapter.getItem(S.key(slot));
  if(typeof expected!=='string')throw Error('cloudSlot');
  const raw=vault?await vault.verify(slot):expected;
  guard(slot);if(raw!==expected||adapter.getItem(S.key(slot))!==expected)throw Error('conflict');
  return raw;
 }
 async function restore(slot,raw){
  guard(slot);if(adapter.getItem(S.key(slot))!==null)throw Error('cloudSlot');
  const result=await durable(()=>L.forCurrentSlot(adapter,slot).restore(raw));
  // Restore is transactional and has an empty-slot CAS check; no engine action.
  changed=true;if(wasActive&&active&&session===opened&&slotId===slot){current=result;loadFailed=false;error='';tab='manage';}
 }
 function canReplace(){return vault?.mode()==='indexeddb'&&!stale;}
 async function replace(slot,expected,raw){
  guard(slot);if(!canReplace()||adapter.getItem(S.key(slot))!==expected)throw Error('cloudSlot');
  const result=await durable(()=>S.forSlot(adapter,slot).replace(expected,raw));
  changed=true;if(wasActive&&active&&session===opened&&slotId===slot){current=result;store=L.forCurrentSlot(adapter,slot);loadFailed=false;error='';tab='manage';}
 }
 function close(){if(!changed||active!==wasActive||session!==opened)return;if(wasActive)render();else entryText();}
 return Object.freeze({list,read,restore,canReplace,replace,close});
}
entry.addEventListener('click',e=>{const b=e.target.closest('[data-r23-act]');if(!b)return;if(b.dataset.r23Act==='google-connect'){root.MFWCurrentGoogle?.open(b,fr02CloudBridge());return;}if(b.dataset.r23Act==='open')open(Number(b.dataset.r23Slot));else if(b.dataset.r23Act==='manage'){open(Number(b.dataset.r23ManageSlot),'manage');}});
panel.addEventListener('submit',async e=>{if(e.target.id!=='r23-found')return;if(storageBusy){e.preventDefault();return;}e.preventDefault();e.stopPropagation();readFounder();try{if(loadFailed||current?.raw!==null)throw Error('conflict');assertWritable();const seed=root.crypto.getRandomValues(new Uint32Array(1))[0]||1;const s=C.createCurrent({...founder,identity:founderIdentity(),seed,inauguralWorldVersion:1,nationalBlockVersion:5,globalCapitalVersion:1,globalEconomyVersion:1,clubAppealVersion:1,tacticDepthVersion:1,balanceCD:1,tacticalContextVersion:1,tacticalShapeVersion:1,backgroundD1Version:1,rivalIntakeVersion:1,rpgVersion:1,pyramidVersion:1,leagueStrengthVersion:1,recruitmentVersion:1,retentionVersion:1,starterTalksVersion:1,promotionPlanVersion:1,academyPathVersion:1,basic:true,finance:true,squad:true,marketBasic:true,competitionBasic:true,clubBasic:true,balanceVersion:1,managementVersion:1,rosterVersion:1,termsVersion:1,registrationVersion:1,basicEdition:1,advancedDefaults:true});current=await durable(()=>store.commit(null,s));error='';tab='home';render();root.scrollTo(0,0);}catch(err){error=()=>errorLabel(err);render();}});
function setFounderStep(step){if(step==='colors')step='badge';if(!['identity','badge','kits'].includes(step))return;founderStep=step;const f=panel.querySelector('#r23-found');if(!f)return;f.dataset.step=step;for(const b of f.querySelectorAll('[data-r2411-step]'))b.setAttribute('aria-pressed',String(b.dataset.r2411Step===step));const fields=f.querySelector('.r2411-fields');if(fields)fields.scrollTop=0;}
function setKitEditor(side){if(!['home','away'].includes(side))return;kitEditor=side;const f=panel.querySelector('#r23-found');if(!f)return;f.dataset.kit=side;for(const b of f.querySelectorAll('[data-r2411-kit]'))b.setAttribute('aria-pressed',String(b.dataset.r2411Kit===side));}
panel.addEventListener('click',e=>{const step=e.target.closest('[data-r2411-step]'),kit=e.target.closest('[data-r2411-kit]');if(step)setFounderStep(step.dataset.r2411Step);if(kit)setKitEditor(kit.dataset.r2411Kit);});
panel.addEventListener('change',e=>{
 const input=e.target.closest('[data-r247d4-player]');
 if(!input||input.disabled)return;
 const list=input.closest('[data-r247d4-list]'),count=list.querySelectorAll('[data-r247d4-player]:checked').length,limit=Number(list.dataset.registrationLimit);
 input.closest('label').querySelector('[data-registration-missing]').hidden=input.checked;
 list.querySelector('[data-registration-count]').textContent=count;
 list.querySelector('[data-registration-status]').textContent=registrationHint(count,limit);
 list.querySelector('[data-r23-act="registration-set"]').disabled=count<13||count>limit;
});
panel.addEventListener('change',e=>{const el=e.target.closest('select[data-mfw-cc2-filter]');if(!el||!current?.state||competitionCenterState.level!=='calendar'||competitionCenterState.view!=='timeline')return;const x=competitionCenterState;if(el.dataset.mfwCc2Filter==='country'){if(!cat.countries.some(c=>c.code===el.value))return;x.country=el.value;x.tier=1;}else if(el.dataset.mfwCc2Filter==='tier'){const c=cat.forCareer(current.state).find(c=>c.code===(x.country||current.state.country));const tier=Number(el.value);if(!c?.divisions.some(d=>d.tier===tier))return;x.tier=tier;}else return;x.calendarPeriod=null;x.calendarFull=false;render();});
panel.addEventListener('change',e=>{const el=e.target.closest('[data-mfw129-select]');if(!el||!current?.state)return;if(competitionSelectValue(current.state,el.dataset.mfw129Select,el.value)){compactOpen='competition:choose';render();}});
panel.addEventListener('click',e=>{const b=e.target.closest('[data-mfw129-action]');if(!b||b.disabled||!current?.state)return;e.preventDefault();const s=current.state,a=b.dataset.mfw129Action,v=b.dataset.mfw129Value,x=competitionCenterState;if(a==='section'){const level=v==='competitions'?(['national','continental','world','explore'].includes(x.level)?x.level:'national'):v;if(level!==x.level)competitionSetLevel(s,level);compactOpen=null;}else if(a==='my-competition'){const level=['senior','youth','national','national-super'].includes(v)?'national':['world','intercontinental','club-world'].includes(v)?'world':'continental';competitionSetLevel(s,level);Object.assign(competitionCenterState,{kind:v,country:s.country,tier:s.tier,year:null,view:'table'});compactOpen=null;}else if(a==='level'){competitionSetLevel(s,v);compactOpen=null;}else if(a==='view'){if(x.level==='calendar'&&x.view!==v&&['calendar','timeline'].includes(v)){x.calendarPeriod=null;x.calendarFull=null;}x.view=v;x.more='overview';compactOpen=null;}else if(a==='more'){x.more=v;compactOpen=null;}else if(a==='kind'){competitionSelectValue(s,'kind',v);compactOpen='competition:choose';}else if(a==='round'){x.round=Number(v);compactOpen=null;}else if(a==='cup-phase'){x.cupPhase=v==='knockout'?'knockout':'groups';x.bracketStart=null;compactOpen=null;}else if(a==='bracket-window'){x.bracketStart=Math.max(0,Number(v));compactOpen=null;}else if(a==='timeline-year'){x.year=Math.max(s.competitionBasic?.openingSeason||1,Math.min(C.seasonNumber(s),Number(v)));x.calendarPeriod=null;x.calendarFull=null;compactOpen=null;}else if(a==='calendar-period'){x.calendarPeriod=Math.max(0,Math.min(Math.ceil((root.MFWCalendar?.SEASON_DAYS||365)/30)-1,Number(v)));x.calendarFull=false;compactOpen=null;}else if(a==='calendar-full'){x.calendarFull=v==='1';compactOpen=null;}else if(a==='calendar-home'){x.year=null;x.calendarPeriod=null;x.calendarFull=false;compactOpen=null;}else if(a==='calendar-competition'){const k=v,year=Number(b.dataset.mfwCc2Year),round=Number(b.dataset.mfwCc2Round),region=b.dataset.mfwCc2Region,level=['senior','youth','national','national-super'].includes(k)?'national':['world','intercontinental','club-world'].includes(k)?'world':'continental';competitionSetLevel(s,level);Object.assign(competitionCenterState,{kind:k,year:Number.isSafeInteger(year)?year:null,region:competitionRegions.includes(region)?region:null,country:level==='national'?(b.dataset.mfwCc2Country||s.country):null,tier:level==='national'&&b.dataset.mfwCc2Tier?Number(b.dataset.mfwCc2Tier):year===C.seasonNumber(s)?s.tier:s.journey?.history[year-1]?.tier??null,...cc4CalendarDestination(b.dataset.mfwCc2Status,round)});compactOpen=null;}else if(a==='history-year'){x.year=Number(v);x.view='table';x.round=null;x.cupPhase='groups';x.bracketStart=null;compactOpen=null;}else if(a==='apply'){compactOpen=null;}else if(a==='explore-league'){competitionSetLevel(s,'national');Object.assign(competitionCenterState,{kind:'senior',country:exploreCountry||s.country,year:exploreSeason??C.seasonNumber(s),tier:exploreTier??(exploreCountry&&exploreCountry!==s.country?1:s.tier)});compactOpen=null;}else return;render();const focus=[...panel.querySelectorAll('[data-mfw129-action]')].find(el=>el.dataset.mfw129Action===a&&el.dataset.mfw129Value===v&&el.getClientRects().length&&!el.disabled&&!el.closest('dialog:not([open])'));const target=focus||panel.querySelector('[data-mfw129-choose]')||panel.querySelector('[data-mfw129-center] button');const scrollTabs=focus?.parentElement.matches('.mfw129-levels, .mfw129-views, .mfw129-more, .mfw129-secondary, .mfw-cc1-primary');target?.focus({preventScroll:!scrollTabs});});
panel.addEventListener('invalid',e=>{const section=e.target.closest('[data-r2411-section]');if(section)setFounderStep(section.dataset.r2411Section);},true);
panel.addEventListener('input',e=>{if(e.target.closest('#r23-found'))updateFounderPreview();});
panel.addEventListener('click',e=>{const b=e.target.closest('[data-r24121-context]');if(!b||b.disabled||storageBusy)return;e.preventDefault();e.stopPropagation();const season=Number(b.dataset.r24121Season);const round=Number(b.dataset.r24121Round);openContext(b.dataset.r24121Context,{origin:b,id:b.dataset.r24121Id,competition:b.dataset.r24121Competition,...(Number.isSafeInteger(season)&&season>0?{season}:{}),...(Number.isSafeInteger(round)&&round>0?{round}:{})});});
panel.addEventListener('change',async e=>{if(storageBusy)return;const el=e.target;if(el.dataset.r23Import!==undefined){const f=el.files?.[0];if(!f)return;const opened=session,compact=panel.querySelector('[data-r247b-import-compact]')?.value==='compact';el.disabled=true;el.setAttribute('aria-busy','true');try{const imported=await S.readImportFile(f);if(!active||session!==opened||!panel.contains(el))return;if(imported.kind==='legacy')throw Error('legacyImport');if(current?.state||loadFailed)throw Error('conflict');assertWritable();current=await durable(()=>store.restore(imported.raw,compact));error='';await ensureAdvanced();tab=resumeTab(current.state);render();root.scrollTo(0,0);}catch(err){if(active&&session===opened&&panel.contains(el)){const problem=err.message==='save'?Error('importFile'):err;error=()=>errorLabel(problem);render();}}finally{el.value='';el.disabled=false;el.removeAttribute('aria-busy');}return;}if(el.closest('#r23-found')){updateFounderPreview();return;}const s=current?.state;if(!s)return;if(el.dataset.mfw115Mode!==undefined){if(['auto','semi','manual'].includes(el.value))assistantChoice=el.value;return;}if(el.dataset.mfw109Formation!==undefined){const m=cupActive(s)?.match||s.match;draftPlan={...(draftPlan||m[m.home.id===C.USER?'home':'away'].plan),formation:el.value};refreshLiveDuties(panel,m,m[C.userSide({match:m})]);syncMatchDraft();return;}if(el.dataset.mfw109Duty!==undefined){draftDuties[el.dataset.mfw109Duty]=el.value;syncMatchDraft();return;}if(el.dataset.r257Club!==undefined){scoutClub=el.value;rerenderControl(el);return;}if(el.dataset.r257Role!==undefined){scoutRole=el.value;rerenderControl(el);return;}if(el.dataset.r245Country!==undefined){exploreCountry=el.value;exploreTier=null;render();return;}if(el.dataset.r245Season!==undefined){exploreSeason=Number(el.value);render();return;}if(el.dataset.r245Tier!==undefined){exploreTier=Number(el.value);render();return;}if(el.dataset.transferPolicy!==undefined){
 const mode=el.value,enabled=mode!=='manual',auto=mode==='auto';
 const prompt=auto?tr('Asistentul poate aduce un jucător și poate lista și vinde o rezervă pe fereastră. Poți retrage rezerva din Vânzări înainte de următoarea etapă. Activezi modul automat?','The assistant can sign one player and list and sell one reserve per window. Remove the listing in Sales before the next round to stop a sale. Enable automatic mode?'):enabled?tr('Asistentul poate aduce un jucător și poate vinde o rezervă listată de tine pe fereastră. Activezi modul asistat?','The assistant can sign one player and sell one reserve you listed per window. Enable assisted mode?'):undefined;
 if(!await commit({type:'management-delegate',task:'transfers',enabled,...(auto?{listReserves:true}:{})},prompt))render();
 return;
}if(el.dataset.r247dCaptain!==undefined){commit({type:'management-captain',id:el.value||null});return;}if(el.dataset.mfw111Focus!==undefined){commit({type:'academy-training',id:el.dataset.mfw111Focus,focus:el.value});return;}if(el.dataset.mfw111Selection!==undefined){commit({type:'academy-lineup',mode:el.value});return;}if(el.dataset.mfw110Day!==undefined){commit({type:'training-week',day:Number(el.dataset.mfw110Day),session:el.value});return;}if(el.dataset.mfw110Talk!==undefined){if(el.value)commit({type:'player-talk',id:el.dataset.mfw110Talk,message:el.value});return;}if(el.dataset.r253TeamIntensity!==undefined){commit({type:'team-intensity',intensity:el.value});}else if(el.dataset.r253PlayerIntensity!==undefined){commit({type:'player-intensity',id:el.dataset.r253PlayerIntensity,intensity:el.value});}else if(el.dataset.r24TeamTraining!==undefined){commit({type:'squad-training',focus:el.value});}else if(el.dataset.r24PlayerTraining!==undefined){const id=el.dataset.r24PlayerTraining;await commit({type:'player-training',id,focus:el.value});const d=[...panel.querySelectorAll('[data-r24-player]')].find(x=>x.dataset.r24Player===id);if(d)d.open=true;}else if(el.dataset.r23Formation!==undefined){commit({type:cupActive(s)?'cup-formation':'formation',formation:el.value});}else if(el.dataset.r23Xi!==undefined){const i=Number(el.dataset.r23Xi),xi=(cupActive(s)?.lineup||s.lineup).slice(),other=xi.indexOf(el.value);if(other>=0)xi[other]=xi[i];xi[i]=el.value;commit({type:cupActive(s)?'cup-lineup':'lineup',xi});}else if(el.dataset.r23Plan){const k=el.dataset.r23Plan;const c=cupActive(s),m=c?.match||s.match;if(c?.status==='live'||['live','half'].includes(s.phase)){draftPlan={...(draftPlan||m[m.home.id===C.USER?'home':'away'].plan),[k]:el.value};syncMatchDraft();}else commit({type:c?'cup-plan':'plan',plan:{...(c?.plan||s.tactics),[k]:el.value}});}else if(el.dataset.r23Sub!==undefined){const i=Number(el.dataset.r23Sub);draftSubs[i]=el.value;syncMatchDraft();}else if(el.dataset.r24MarketRelease!==undefined){draftMarket[el.closest('[data-r24-target]').dataset.r24Target]=el.value;render();}else if(el.dataset.mfw112Buyer!==undefined){const card=el.closest('[data-r24-sale]');
 draftMarket['buyer:'+card.dataset.r24Sale]=el.value;
 const fee=card.querySelector('[data-r256-fee]');
 if(fee){fee.value=el.selectedOptions[0].dataset.pct;fee.dispatchEvent(new Event('change',{bubbles:true}));}
 const quick=card.querySelector('[data-mfw-trx-quick]');
 if(quick){
  const proposal=JSON.parse(quick.dataset.mfwTrxQuick),option=el.selectedOptions[0];
  proposal.clubId=option.value;proposal.quote=option.dataset.quote;proposal.negotiation.feePercent=Number(option.dataset.pct);
  quick.dataset.mfwTrxQuick=JSON.stringify(proposal);
  quick.closest('.mfw-trx-quick').querySelector('p').textContent=option.dataset.summary;
 }}else if(el.dataset.r24SaleReplacement!==undefined){draftMarket['sell:'+el.closest('[data-r24-sale]').dataset.r24Sale]=el.value;render();}else if(el.dataset.r24104SquadFilter!==undefined){squadFilter=el.value;rerenderControl(el);}else if(el.dataset.r24104SquadSort!==undefined){squadSort=el.value;rerenderControl(el);}else if(el.dataset.r24104MarketGoal!==undefined){if(['all','upgrade','budget','youth','national','global'].includes(el.value)){ax05Goal=el.value;rerenderControl(el);}}else if(el.dataset.r24104MarketSort!==undefined){if(s.basicEdition===1){const order=trxOfferOrder(el.value);if(!order)return;trxHeaderOrders.set(trxHeaderKey('offer'),order);}else marketSort=el.value;rerenderControl(el);}else if(el.dataset.r247d3Years!==undefined){const card=el.closest('[data-r24-target],[data-r24-sale]');if(card)draftYears[card.dataset.r24Target||'sell:'+card.dataset.r24Sale]=Number(el.value);}else if(el.dataset.r23MarketFilter!==undefined){marketFilter=el.value;rerenderControl(el);}else if(el.dataset.r23Release!==undefined){const card=el.closest('[data-r23-offer]'),id=card.dataset.r23Offer,v=C.market(s),offer=v.offers.find(o=>o.player.id===id),out=C.user(s).players.find(p=>p.id===el.value&&p.role===offer?.player.role);draftMarket[id]=el.value;card.querySelector('[data-r23-comparison]').textContent=out?comparison(offer.player,out):tr('Compară cu un fotbalist din lot.','Compare with a squad player.');card.querySelector('[data-r23-act=market-sign]').disabled=!out||!offer||offer.cost>v.budget;}});
panel.addEventListener('click',async e=>{const b=e.target.closest('[data-r23-act]');if(!b||b.disabled||storageBusy||flowBusy)return;e.stopPropagation();const a=b.dataset.r23Act;
 if(a==='management-tactics'){
  const mode=b.dataset.staffMode;
  if(await commit({type:a,mode,revision:Number(b.dataset.staffRev)})){
   const box=panel.querySelector('[data-dev02-staff]');
   box?.querySelector('button')?.focus({preventScroll:true});
  }
  return;
 }
 if(['club-home','club-cups','club-league','club-inbox','club-finance','club-desk'].includes(a)){
  clubPage={state:current.state,page:a.slice(5)};render();return;
 }
 if(a.startsWith('job-live-')){await jobLiveControl(a,b);return;}
 if(a.startsWith('office-')){await officeControl(a,b);return;}
 if(a==='job-open'){
  const state=current.state,squad=C.managerSquad(state);
  if(squad){jobDraft={...squad,state,slot:0};render();}
  return;
 }
 if(a.startsWith('job-')){
  const d=jobDraft;
  if(!d||d.state!==current.state)return;
  if(a==='job-cancel'){jobDraft=null;render();return;}
  if(a==='job-save'||a==='job-auto'){
   await commit({type:'manager-lineup',club:d.club,...(a==='job-auto'?{auto:true}:{shape:d.shape,xi:d.xi.slice()})});
   return;
  }
  const top=panel.querySelector('[data-job-starters]').scrollTop;
  changeJobXI(d,a,Number(b.dataset.index));
  render();
  const list=panel.querySelector('[data-job-starters]');
  if(list){
   list.scrollTop=a==='job-shape'?0:top;
   list.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  return;
 }
 if(a.startsWith('dynasty-')){
  const s=current.state,v=C.dynastyView(s);
  if(!v)return;
  const back=clubPage?.back||(tab==='messages'?'messages':'manager');
  const open=section=>{
   compactOpen=null;tab='manager';
   clubPage={state:current.state,page:'dynasty',section,back};render();
  };
  if(a==='dynasty-back'){tab=back;clubPage=null;render();return;}
  if(a==='dynasty-open'){open(b.dataset.section||'trust');return;}
  if(a==='dynasty-profile'){
   const person=Number(b.dataset.person);
   if(v.people[person]){clubPage={state:s,page:'profile',person,back};render();}
   return;
  }
  const action={type:a,revision:s.rev};
  let question;
  if(a==='dynasty-nominate'){
   const input=panel.querySelector('[data-dev08-name]');
   action.name=input.value.trim();action.role=panel.querySelector('[data-dev08-role]').value;
   if(!action.name){input.value='';input.reportValidity();return;}
   question=action.name+' · '+dynastyRole(action.role)+' · S'+(v.season+1)+'\n'+tr('Clubul își păstrează obligațiile. Noul manager începe cu reputația 15/100. Poți retrage desemnarea până la schimbarea sezonului.','Club obligations continue. The new manager starts with 15/100 reputation. Withdraw before the season changes.');
  }else if(a==='dynasty-cancel'){
   question=tr('Retragi desemnarea pentru sezonul următor?','Withdraw the nomination for next season?');
  }else if(a==='dynasty-promise'){
   action.kind=b.dataset.kind;
   if(action.kind==='minutes'){
    action.player=panel.querySelector('[data-dev08-player]').value;
    question=v.players.find(p=>p.id===action.player).name+tr(' · Promiți încă 90 de minute în campionat până la finalul S',' · Promise 90 more league minutes by the end of S')+v.season+'?';
   }else question=tr('Clubul se angajează să promoveze un junior la seniori în S','The club commits to promoting an academy player in S')+(v.season+1)+tr('. Obligația rămâne și după predare.','. The commitment survives a handover.');
  }else return;
  if(!s.dynasty)question+='\n'+tr('Exportă o copie JSON înainte de prima decizie. Versiunile vechi nu pot gestiona succesiunea.','Export a JSON backup before your first decision. Older versions cannot manage succession.');
  if(await commit(action,question))open(a==='dynasty-promise'?'trust':'next');
  return;
 }
 if(a==='manager-profile'||a==='manager-profile-back'){
  tab='manager';clubPage={state:current.state,page:a==='manager-profile'?'profile':'desk'};render();return;
 }
 if(a==='manager-open'||a==='manager-back'){
  compactOpen=null;tab=a==='manager-open'?'manager':'club';render();return;
 }
 if(a==='academy-selection'){openAcademySelection(current.state);return;}
 if(a==='cup-income'){openCupIncome(current.state);return;}
 if(a==='country-coefficients'){const x=competitionContext(current.state);openCoefficients(current.state,x.code,x.year);return;}
 if(a==='club-world-titles'){openWorldTitles(current.state);return;}
 if(a==='club-continental'){openContinentalHistory(current.state);return;}
 if(a==='club-champions'){openChampions(current.state);return;}
 if(a==='club-rivals'){openRivalries(current.state,C.USER);return;}
 if(a==='direct-record'){directDialog(current.state,b.dataset.other);return;}
 if(a==='offer-view'){
  const state=current.state,offer=C.managerJobs(state).offers.find(o=>o.id===b.dataset.club);
  if(offer){clubPage={state,page:'offer',html:offerPanel(state,offer)};render();}
  return;
 }
 if(a==='offer-back'){clubPage=null;render();return;}
 if(a==='jobs-local'||a==='jobs-abroad'){abroadOffers=a==='jobs-abroad';render();return;}
 if(a==='manager-extend'){
  const e=current.state.coaching?.extension,years=Number(b.dataset.years);
  if(e)await commit({type:a,club:e.club,season:e.season,years},!years&&e.through>e.season?tr('Renunți la contract?','Leave this contract?'):undefined);
  return;
 }
 if(a==='manager-season'){
  if(C.simulationStep(current.state).stop==='season'&&await commit({type:current.state.coaching?.extension?'manager-calendar':'season'})){tab='manager';render();}
  return;
 }
 if(a==='manager-step'){
  const step=C.simulationStep(current.state).action;
  if(step&&current.state.coaching&&current.state.coaching.current?.club!==C.USER)await commit(current.state.coaching.current||current.state.coaching.extension?{type:'manager-calendar'}:step);
  return;
 }
 if(a==='manager-plan'){if(current.state.coaching?.current?.plan!==b.dataset.plan&&await commit({type:a,plan:b.dataset.plan})){clubPage={state:current.state,page:'desk'};render();}return;}
 if(['manager-sign','manager-resign','manager-return'].includes(a)){
  const offer=C.managerJobs(current.state).offers.find(t=>t.id===b.dataset.club);
  if(a==='manager-sign'&&!offer)return;
  const question=offer?tr('Preiei până la finalul campionatului echipa ','Take charge until league end at ')+offer.name+'?':
   a==='manager-return'&&current.state.coaching?.extension?tr('Renunți la mandat și revii la clubul fondat?','Leave and return to your founding club?'):a==='manager-resign'?tr('Închei mandatul acum? Poți reveni la clubul fondat.','End this appointment now? You can return to your founding club.'):null;
  const leaving=current.state.dynasty&&C.dynastyView(current.state);
  const warning=leaving&&a!=='manager-return'&&!C.managerJobs(current.state).external&&
   (leaving.pending||leaving.promises.some(p=>p.kind==='minutes'&&p.status==='open'))?
   '\n'+tr('Plecarea anulează desemnarea succesorului și închide promisiunile personale în curs.','Leaving cancels succession plans and ends open personal promises.'):'';
  if(await commit(offer?{type:a,club:offer.id}:{type:a},warning?question+warning:question)){
   compactOpen=null;tab=a==='manager-return'?'home':'manager';render();
  }
  return;
 }
 if(b.hasAttribute('data-live-forward')){
  if(!current?.state||!liveHeaderStep(current.state,tab)||!b.isConnected)return;
  pauseSpatialForSuspend();
 }
 if(a==='market-time'||a==='market-talks'){await advanceMarketTime(b);return;}
 if(['career-flow','next','career-continue','start','kickoff','bye'].includes(a)&&!C.marketTime(current.state)&&current?.state?.globalEconomyVersion===1&&current.state.marketEvolution?.threads.length){
  compactOpen=null;tab='market';marketView='negotiations';render();return;
 }
 if(['next','career-continue','start','kickoff','bye'].includes(a)&&C.marketTime(current.state)){openCareerFlow();return;}
 if(a==='career-flow'){if(!openCareerFlow())await advanceCareer();return;}if(a==='career-flow-close'){b.closest('dialog')?.close();return;}if(a==='career-flow-play'){b.closest('dialog')?.close();await advanceCareer();return;}if(a==='career-flow-sim'){const d=b.closest('[data-mfw-flow-dialog]'),n=b.dataset.mfwFlowCount==='many'?Number(d?.querySelector('[data-mfw-flow-count-select]:checked')?.value):Number(b.dataset.mfwFlowCount);if(d)await runCareerFlow(n,d);return;}if(a==='career-continue'||a==='bye'&&b.hasAttribute('data-mfw-progress-skip')){if(await advanceCareer())root.scrollTo(0,0);return;}if(a==='google-connect'){root.MFWCurrentGoogle?.open(b,fr02CloudBridge());return;}if(a==='training-preset'){const preset=b.dataset.mfwRule3Preset;const e=C.squad(current.state)?.trainingEvolution;if(e?.presets.includes(preset)&&e.canManage)commit({type:a,preset},e.preset===null?tr('Înlocuiești programul personalizat cu programul ales?','Replace your customized week with the selected programme?'):undefined);return;}if(a==='close'){close();return;}if(a==='export'){download();return;}if(a==='ax14-check-copies'){await ax14CheckCopies(b);return;}if(a==='backup-previous'||a==='recover-previous'){await previousAction(a==='recover-previous');return;}if(a==='storage-compact'||a==='storage-standard'){changeStorage(a==='storage-compact');return;}if(a==='delete'){deleteCareer();return;}if(a==='restart'){restartCareer();return;}if(a==='calendar-toggle'){calendarAll=!calendarAll;render();panel.querySelector('[data-r23-act=calendar-toggle]')?.focus({preventScroll:true});return;}if(a==='more'){const nav=b.closest('.r2482-nav');const open=nav.classList.toggle('r2482-expanded');b.setAttribute('aria-expanded',String(open));if(open)nav.querySelector('.r2482-nav-secondary button')?.focus();return;}if(a==='native-back'){cpxReturnOrigin();return;}if(a==='tab'){spatialFocus=false;if(tab!==b.dataset.r23Tab)cpxRememberOrigin(b);compactOpen=null;tab=b.dataset.r23Tab;const anchor=b.dataset.r24101Jump;
 if(b.dataset.mfwHomeTile==='inbox')cx2InboxFilters.set(slotId,Number(b.dataset.homeUnread)>0?'unread':'all');
 if(anchor&&tab==='table'&&competitionNavigateAnchor(current?.state,anchor))return;render();if(tab==='finance'&&!anchor&&financeOverview())return;if(anchor){
  jumpTo(anchor);
  if(b.dataset.mfwHomeTile==='staff'||anchor==='dev02-personal'){
   const key=anchor==='dev02-personal'?'club:r259:staff':compactOpen;
   shortcutDialog([...panel.querySelectorAll('dialog[open]')].find(d=>d.dataset.r24112Key===key));
  }
 }else{panel.querySelector('.r2482-screen')?.focus({preventScroll:true});root.scrollTo(0,0);}return;}if(a==='jump'){jumpTo(b.dataset.r24101Jump);return;}if(a==='ax02-apply'){const s=current?.state,c=s?cupActive(s):null;if(!s||tab!=='match'||(c?c.status!=='ready':s.phase!=='ready'))return;const x=ax02OpponentContext(s,!!c),p=x&&ax02Proposal(x.plan,x.prediction,x.gap);if(!p||b.dataset.ax02Key!==p.key||b.dataset.ax02Value!==p.value)return;await commit({type:c?'cup-plan':'plan',plan:{...x.plan,...(p.patch||{[p.key]:p.value})}},p.patch?undefined:tr('Aplici recomandarea în planul de joc?','Apply the suggestion to the game plan?'));return;}if(a==='prepare-shape'){if(compactJump('r24-formation'))return;panel.querySelector('#r24-formation')?.scrollIntoView({block:'start'});focusControl(panel.querySelector('[data-r23-formation]'));return;}if(a==='coach-panel'){if(spatialPlayback){spatialPlayback.chain=false;spatialPlayback.chainLabel?.();if(spatialPlayback.playing)spatialPlayback.play();}if(compactJump('r23-decisions'))return;panel.querySelector('#r23-decisions')?.scrollIntoView({block:'start'});focusControl(panel.querySelector('#r23-decisions select'));return;}if(!current?.state)return;if(a==='advanced-enable'){commit({type:a},tr('Activezi modulele disponibile în această carieră? Exportă înainte o copie. Specializarea individuală rămâne alegerea ta.','Enable the available modules in this career? Export a backup first. Individual specialization remains your choice.'));return;}if(a==='match-engine-enable'){commit({type:a},tr('Activezi motorul Advanced pentru meciurile viitoare? Exportă înainte o copie compatibilă cu R25.4.','Enable the Advanced engine for future matches? Export a backup compatible with R25.4 first.'));return;}if(a==='advanced-tactics'){const s=current.state,c=cupActive(s);commit({type:c?'cup-plan':'plan',plan:{...(c?.plan||s.tactics),...M.advancedDefaults}});return;}if(a==='academy-start'){commit({type:a},tr('Deschizi lotul academiei? Exportă înainte o copie compatibilă cu versiunea anterioară.','Start the academy squad? Export a backup compatible with the previous version first.'));return;}if(a==='academy-promote'){const id=b.dataset.r252Id,v=C.academy(current.state).players.find(v=>v.player.id===id);if(v)commit({type:a,id},tr(`Promovezi ${C.playerDisplayName(v.player.name)}? Salariu ${euro(v.wage)} / 30 zile, contract până la finalul S${v.expires}.`,`Promote ${C.playerDisplayName(v.player.name)}? Wage ${euro(v.wage)} / 30 days, contract through S${v.expires}.`));return;}if(a==='enable-registration'){if(root.confirm(tr('Ai exportat o copie compatibilă? Activezi înscrierea?','Have you exported a compatible backup? Enable registration?')))commit({type:a});return;}if(a==='registration-set'){const card=b.closest('[data-r247d4-list]'),selected=new Set([...card.querySelectorAll('[data-r247d4-player]:checked')].map(e=>e.dataset.r247d4Player)),ids=C.user(current.state).players.filter(p=>selected.has(p.id)).map(p=>p.id);commit({type:a,competition:card.dataset.r247d4List,ids});return;}if(a==='loan-out'){const card=b.closest('[data-r247d4-out]');commit({type:'market-loan',mode:'outbound',out:card.dataset.r247d4Out,clubId:card.dataset.r247d4Club,quote:card.dataset.r247d4Quote},tr('Confirmi împrumutul până la final de sezon?','Confirm loan through season end?'));return;}if(a==='enable-terms'){if(root.confirm(tr('Ai exportat o copie compatibilă? Activezi regulile R24.7D.3?','Have you exported a compatible backup? Enable R24.7D.3 rules?')))commit({type:a});return;}if(a==='enable-roster'){if(root.confirm(tr('Ai exportat o copie compatibilă? Activezi lotul variabil și schimburile AI R24.7D.2?','Have you exported a compatible backup? Enable R24.7D.2 flexible squads and AI exchanges?')))commit({type:a});return;}if(a==='enable-management'){if(root.confirm(tr('Ai exportat o copie compatibilă? Activezi instrumentele R24.7D fără a schimba regulile alese?','Have you exported a compatible backup? Enable R24.7D tools without changing your chosen rules?')))commit({type:a});return;}if(a==='apply-training-advice'){const advice=C.trainingRecommendation(current.state);if(advice&&!C.management(current.state)?.autoTraining)commit(advice.action);return;}if(a==='management-delegate'){
 const task=b.dataset.r247dTask,enabled=b.dataset.r247dEnabled==='true';
 if(enabled&&(task==='campus'||task==='staff')){
  const scope=task==='staff'?tr('Asistentul poate dezvolta personalul și semna contracte cu specialiști.','The assistant can upgrade staff and hire specialists.'):tr('Asistentul poate dezvolta facilitățile și serviciile stadionului.','The assistant can upgrade facilities and stadium services.');
  commit({type:a,task,enabled},scope+' '+tr('La avansarea calendarului finalizează și proiectele existente din acest domeniu. Maximum două proiecte și două contracte de personal pe sezon în total. Fiecare decizie folosește până la 40% din surplusul rămas după rezerve. Activezi delegarea?','On calendar advance it also completes existing projects in this area. Up to two projects and two staff contracts per season in total. Each decision uses up to 40% of surplus after reserves. Enable delegation?'));
  return;
 }
 if(task==='transfers'&&enabled){
  commit({type:a,task,enabled},tr('Asistentul poate aduce un jucător și poate vinde o rezervă listată pe fereastră. Protejează titularii și păstrează bani pentru trei perioade de cheltuieli. Activezi transferurile automate?','The assistant can sign one player and sell one listed reserve per window. It protects starters and keeps three periods of expenses in reserve. Enable automatic transfers?'));
  return;
 }
 commit(task==='contracts'?{type:a,task,mode:enabled?'auto':'manual'}:{type:a,task,enabled});
 return;
}if(a==='management-read-all'){
 if(current.state.managementBasic?.inbox.some(m=>!m.read))await commit({type:a});
 return;
}if(a==='management-read'){commit({type:a,id:b.dataset.r247dId,read:b.dataset.r247dRead==='true'});return;}if(a==='world-enable'){commit({type:a},tr('Activezi lumea Advanced pentru acest sezon? Exportă înainte o copie compatibilă.','Enable the Advanced world for this season? Export a compatible backup first.'));return;}if(a==='scout-enable'){if(await commit({type:a},tr('Activezi scoutingul Advanced? Exportă înainte o copie compatibilă.','Enable Advanced scouting? Export a compatible backup first.'))){marketView='scouting';compactOpen=null;render();}return;}if(a==='scout-order'){const mode=b.dataset.r257Mode,q=C.market(current.state).scouting?.modes[mode];if(q)commit({type:a,id:b.dataset.r24Id,mode},tr(`Comanzi misiunea pentru ${euro(q.cost)}? Raport în ${q.days} zile sportive.`,`Order the assignment for ${euro(q.cost)}? Report in ${q.days} sporting days.`));return;}if(a==='management-scout'){commit({type:a,id:b.dataset.r24Id});return;}if(a==='training-advice'){const advice=store.view(current.state,'briefing').training;if(advice&&root.confirm(tr('Aplici planul colectiv recomandat?','Apply the recommended team plan?')))commit(advice.action);return;}if(a==='market-view'){const route=b.dataset.mfwTrxRoute||b.dataset.r24View;
 if(route==='starters'){openStarterTalks(b.dataset.r24Id);return;}
 marketView=route;compactOpen=null;if(b.hasAttribute('data-mfw-trx-primary')){marketFilter='all';ax05Goal='all';}render();return;}if(a==='market-need'){marketFilter=b.dataset.position;ax05Goal='all';compactOpen=null;render();focusControl(panel.querySelector('[data-r23-market-filter]'));return;}if(a==='enable-club'){if(root.confirm(tr('Activezi Club Basic? Exportă înainte.','Enable Club Basic? Export a backup first.')))commit({type:a});return;}if(a==='club-advanced-enable'){commit({type:a},tr('Activezi Club Advanced? Exportă înainte o copie compatibilă.','Enable Club Advanced? Export a compatible backup first.'));return;}if(a==='club-complete'){commit({type:a,project:Number(b.dataset.r259Id)});return;}if(a==='club-downsize'){const loss=b.dataset.r246Target==='stadium'&&C.clubBasic(current.state).investments.find(x=>x.target==='stadium')?.seatLoss;commit({type:a,target:b.dataset.r246Target},loss?tr('Elimini '+loss+' de locuri? Investiția nu se rambursează.','Remove '+loss+' seats? No refund is issued.'):tr('Reduci nivelul cu 1? Beneficiile și costurile viitoare scad. Investiția nu se rambursează.','Reduce by one level? Future benefits and costs decrease. The investment is not refunded.'));return;}if(a==='staff-contract'){commit({type:a,id:b.dataset.mfw113Id},tr('Confirmi contractul și costurile afișate?','Confirm the displayed contract and costs?'));return;}if(a==='staff-focus'){commit({type:a,priority:b.dataset.r259Priority});return;}if(a==='club-invest'||a==='club-sponsor'){commit(a==='club-invest'?{type:a,target:b.dataset.r246Target}:{type:a,plan:b.dataset.r246Plan},tr('Confirmi decizia afișată?','Confirm the displayed decision?'));return;}if(a==='enable-competition'){if(root.confirm(tr('Activezi Competition Basic? Exportă înainte.','Enable Competition Basic? Export a backup first.')))commit({type:a});return;}if(a==='enable-market'){if(root.confirm(tr('Activezi Market Basic? Exportă înainte.','Enable Market Basic? Export a backup first.')))commit({type:a});return;}if(a==='market-advanced-enable'){if(root.confirm(tr('Activezi negocierile? Exportă o copie înainte.','Enable negotiations? Export a backup first.')))commit({type:a});return;}if(a==='market-accept'){const proposal=JSON.parse(b.dataset.mfwTrxQuick);await commit({type:a,proposal});return;}if(a==='market-decline'){
 const card=b.closest('[data-r24-sale]'),choice=card.querySelector('[data-mfw112-buyer]')?.selectedOptions[0];
 const id=b.dataset.bidId;
 if(await commit({type:a,id,clubId:choice?.value||card.dataset.r24Club,quote:choice?.dataset.quote||card.dataset.r247d3Quote})){
  delete draftMarket['buyer:'+id];compactOpen=null;render();
 }
 return;
}if(a==='market-list-sale'){const id=b.dataset.r24Id,listed=b.dataset.mfwTrxSetListed==='true';const s=current.state;const first=listed&&s.marketBasic.saleList===undefined;const pending=!listed&&s.marketEvolution?.threads.some(t=>t.proposal.type==='market-sell'&&t.proposal.out===id);commit({type:a,id,listed},first?tr('Prima listare extinde formatul carierei. Exportă o copie înainte; versiunile mai vechi nu pot deschide noua salvare. Continui?','First listing extends the career format. Export a backup first; older builds cannot open the new save. Continue?'):pending?tr('Retragi jucătorul și anulezi negocierile sale de vânzare?','Remove this player and cancel their sale negotiations?'):undefined);return;}if(a==='market-watch'){commit({type:a,id:b.dataset.r24Id});return;}if(['market-counter','market-confirm','market-cancel'].includes(a)){commit({type:a,threadId:Number(b.dataset.mfw112Id)},a==='market-confirm'?tr('Confirmi tranzacția agreată?','Confirm the agreed deal?'):undefined);return;}if(['market-buy','market-free','market-loan','market-sell'].includes(a)){const sell=a==='market-sell',card=b.closest(sell?'[data-r24-sale]':'[data-r24-target]');const mode=b.dataset.r247d2Mode,id=mode==='reduce'?null:sell?card.querySelector('[data-r24-sale-replacement]').value:card.dataset.r24Target,out=mode==='expand'?null:sell?card.dataset.r24Sale:card.querySelector('[data-r24-market-release]').value;if((!id&&mode!=='reduce')||(!out&&mode!=='expand'))return;const choice=sell?card.querySelector('[data-mfw112-buyer]')?.selectedOptions[0]:null;const proposal={type:a,id,out,...(mode?{mode}:{}),...(sell?{clubId:choice?.value||card.dataset.r24Club}:{}),...(current.state.marketAdvanced&&a!=='market-loan'?{negotiation:{version:1,feePercent:Number(card.querySelector('[data-r256-fee]').value),wagePercent:sell?null:Number(card.querySelector('[data-r256-wage]').value)}}:{}),...(current.state.marketTerms?{quote:choice?.dataset.quote||card.dataset.r247d3Quote,...(a!=='market-loan'&&mode!=='reduce'?{years:Number(card.querySelector('[data-r247d3-years]').value)}:{})}:{})};if(current.state.marketEvolution&&a!=='market-loan'){if(await commit({type:'market-propose',proposal})){compactOpen=null;marketView='negotiations';render();}}else commit(proposal,tr('Confirmi tranzacția afișată?','Confirm the displayed transaction?'));return;}if(a==='enable-squad'){if(root.confirm(tr('Activezi managementul lotului? Exportă înainte.','Enable squad management? Export a backup first.')))commit({type:'enable-squad'});return;}if(a==='renew-contract'||a==='renew-expiring'){commit(a==='renew-expiring'?{type:a}:{type:a,id:b.dataset.r24Id,years:Number(b.dataset.r24Years),...(current.state.marketAdvanced?{quote:b.closest('[data-r256-renew]').dataset.r256Quote,wagePercent:Number(b.closest('[data-r256-renew]').querySelector('[data-r256-renew-wage]').value)}:{})},tr('Confirmi prelungirea și salariile actualizate?','Confirm extension and updated wages?'));return;}if(a==='enable-finance'){if(root.confirm(tr('Activezi soldul comun? Exportă înainte de actualizare.','Enable shared cash? Export a backup before updating.')))commit({type:'enable-finance'});return;}if(a==='enable-basic'){if(root.confirm(tr('Activezi regulile noi pentru meciurile viitoare? Exportă înainte de actualizare.','Enable updated rules for future matches? Export a backup before updating.')))commit({type:'enable-basic'});return;}if(a==='assistant-accept'){const c=cupActive(current.state),m=c?.match||current.state.match;if(!M.assistantAdvice(m))return;const question=draftXI||draftPlan||Object.values(draftSubs).some(Boolean)||Object.keys(draftDuties).length?tr('Propunerea va înlocui deciziile manuale nesalvate. Continui?','The proposal will replace unsaved manual decisions. Continue?'):undefined;if(question&&!root.confirm(question))return;spatialPending={from:M.minute(m),watch:spatialWatch,auto:true};if(await commit({type:c?'cup-advance':'advance',mode:'live',acceptAssistant:true}))root.scrollTo(0,0);return;}if(a==='finish'||a==='advance'||a==='coach-step'||a==='cup-advance'){const changes=Object.entries(draftSubs).filter(([,id])=>id).map(([slot,inside])=>({slot:Number(slot),in:inside}));if(draftXI)changes.unshift({positions:draftXI.slice()});const m=cupActive(current.state)?.match||current.state.match;if(m?.spatialVersion===1&&m.assistantMode!=='auto'&&['period','full'].includes(b.dataset.r23Mode)&&!root.confirm(tr('Avansezi fără intervenții automate. Propunerile din intervalele sărite nu vor fi aplicate. Continui?','Advance without automatic interventions. Proposals in skipped intervals will not be applied. Continue?')))return;if(m?.spatialVersion===1&&b.dataset.r23Mode==='live')spatialPending={from:M.minute(m),watch:b.dataset.mfw109Auto==='current'?spatialWatch:(b.dataset.mfw109Auto||'all'),auto:true};const applied=m?.spatialVersion===1?liveDecisions(m,m[C.userSide({match:m})]):[];if(await commit({type:a==='coach-step'?'advance':a,plan:draftPlan||((m)=>m[m.home.id===C.USER?'home':'away'].plan)(cupActive(current.state)?.match||current.state.match),changes,mode:b.dataset.r23Mode,...(m?.spatialVersion===1?{duties:liveDutyOrders(m,m[C.userSide({match:m})])}:{})})){root.scrollTo(0,0);liveApplied(m,applied);}}else if(a==='market-sign'){const card=b.closest('[data-r23-offer]');const out=card.querySelector('[data-r23-release]').value;if(!out){error=()=>errorLabel(Error('recruit'));render();return;}commit({type:'market-sign',id:card.dataset.r23Offer,out});}else if(['start','kickoff','next','bye','recommend','season','cup-open','cup-kickoff','cup-next'].includes(a)){const opening=['start','kickoff','cup-kickoff'].includes(a)&&current.state.matchEvolution===1&&(current.state.unifiedMatchVersion===1||current.state.worldEvolution?.balanceFromDay!==undefined),assistantMode=opening?(panel.querySelector('[data-mfw115-mode]')?.value||assistantChoice):undefined;if(opening&&assistantMode!=='auto'&&(a==='start'||['period','full'].includes(b.dataset.r23Mode))&&!root.confirm(tr('Simulare fără asistent automat: deciziile din intervalele sărite nu vor fi aplicate. Continui?','Simulation without automatic assistance: decisions in skipped intervals will not be applied. Continue?')))return;if(['kickoff','cup-kickoff'].includes(a)&&b.dataset.mfw109Auto)spatialPending={from:0,watch:b.dataset.mfw109Auto,auto:true};if(await commit({type:a==='recommend'&&cupActive(current.state)?'cup-recommend':a,...(a==='cup-open'?{kind:b.dataset.r23Kind}:{}),...(b.dataset.r23Mode?{mode:b.dataset.r23Mode}:{}),...(opening?{assistantMode}:{})})&&a!=='recommend')root.scrollTo(0,0);}});
panel.addEventListener('pointerdown',e=>{const nav=panel.querySelector('.r2482-expanded');if(nav&&!nav.contains(e.target)){nav.classList.remove('r2482-expanded');nav.querySelector('.r2482-more')?.setAttribute('aria-expanded','false');}});
// UX-03 · Move only between visible siblings. Selection stays on native Enter/Space.
function desktopListKey(e){
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||!e.target.matches('button'))return;
 if(!['desktop','desktop-wide'].includes(document.documentElement.dataset.mfwLayout))return;
 const button=e.target,staff=button.hasAttribute('data-staff-position');
 const player=button.classList.contains('r24114-player-line');
 const split=button.closest('.mfw-adaptive-player-split');
 if(split&&e.key==='ArrowRight'&&player&&button.getAttribute('aria-pressed')==='true'){
  const profile=split.querySelector(':scope > .mfw-adaptive-player-pane .mfw-adaptive-open');
  if(profile){e.preventDefault();profile.focus();}
  return;
 }
 if(split&&e.key==='ArrowLeft'&&button.matches('.mfw-adaptive-player-pane .mfw-adaptive-open')){
  const selected=split.querySelector(':scope > .r24114-player-table > .r24114-list-row > .r24114-player-line[aria-pressed=true]');
  if(selected){e.preventDefault();selected.focus();}
  return;
 }
 if(!staff&&!player&&!button.classList.contains('r24114-message-line'))return;
 const prev=staff?'ArrowLeft':'ArrowUp',next=staff?'ArrowRight':'ArrowDown';
 if(![prev,next,'Home','End'].includes(e.key))return;
 const group=staff?button.parentElement:button.parentElement.parentElement;
 const selector=staff?':scope > [data-staff-position]':player?':scope > .r24114-list-row > .r24114-player-line':':scope > .r24112-message-row > .r24114-message-line';
 const items=[...group.querySelectorAll(selector)].filter(b=>!b.disabled&&b.getClientRects().length);
 const i=items.indexOf(button);
 if(i<0)return;
 e.preventDefault();
 const dest=e.key==='Home'?0:e.key==='End'?items.length-1:i+(e.key===next?1:-1);
 items[dest]?.focus({preventScroll:!staff});
}
panel.addEventListener('keydown',desktopListKey);
// Native Shift+Tab can reveal a row behind the sticky sort controls.
panel.addEventListener('focusin',e=>{
 const button=e.target;
 if(!button.matches('.r24114-message-line,.r24114-player-line')||!['desktop','desktop-wide'].includes(document.documentElement.dataset.mfwLayout))return;
 const list=button.closest('.r24114-message-list,.r24114-player-table');
 if(!list)return;
 const head=list.querySelector(':scope > .mfw-inbox-heading,:scope > .r24114-list-heading');
 const bounds=list.getBoundingClientRect(),row=button.getBoundingClientRect();
 const top=Math.max(bounds.top+list.clientTop,head?.getBoundingClientRect().bottom||0);
 const bottom=bounds.top+list.clientTop+list.clientHeight;
 if(row.top<top)list.scrollTop-=Math.ceil(top-row.top);
 else if(row.bottom>bottom)list.scrollTop+=Math.ceil(row.bottom-bottom);
});
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){const nav=panel.querySelector('.r2482-expanded');if(nav){nav.classList.remove('r2482-expanded');const b=nav.querySelector('.r2482-more');b.setAttribute('aria-expanded','false');b.focus();}}});
document.getElementById('mf-language')?.addEventListener('change',()=>{if(active&&!current?.state&&!loadFailed)readFounder();entryText();render();});
document.getElementById('mf-currency')?.addEventListener('change',()=>{queueMicrotask(()=>render());});
// Suspended mobile tabs may not receive storage events promptly. Compare the
// raw confirmed value on resume; do not silently replace the open career or
// re-run validation/render on unchanged resumes.
async function verifyOpenSlot(){if(!active||!store||stale||storageBusy||flowBusy)return;const opened=session,expected=current?.raw;let changed;try{const raw=vault?.mode()==='indexeddb'?await vault.verify(slotId):store.raw();if(opened!==session||storageBusy||flowBusy)return;changed=raw!==current?.raw;}catch(_){changed=true;}if(opened!==session||storageBusy||flowBusy||current?.raw!==expected||!changed)return;stale=true;error=()=>tr('Salvarea locală s-a schimbat sau nu este accesibilă. Exportă copia deschisă dacă ai nevoie, apoi redeschide cariera.','The local save changed or is inaccessible. Export the open copy if needed, then reopen the career.');render();}
root.addEventListener('storage',e=>{if(e.key===null||S.ids.some(id=>S.key(id)===e.key)){if(active&&(e.key===null||e.key===store.key))verifyOpenSlot();else entryText();}});
root.addEventListener('pageshow',e=>{if(e.persisted)verifyOpenSlot();});
function pauseSpatialForSuspend(){const p=spatialPlayback;if(!p)return;p.playing=false;p.chain=false;p.last=0;p.chainLabel?.();const b=p.host.querySelector('[data-mfw109-play]');if(b)b.innerHTML=replayIcon('play');if(spatialAnimation)root.cancelAnimationFrame(spatialAnimation);spatialAnimation=0;}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')verifyOpenSlot();else pauseSpatialForSuspend();});
root.addEventListener('pagehide',pauseSpatialForSuspend);
if(storageReady)entryText();else{entry.inert=true;entry.innerHTML='<p role="status">'+esc(tr('Se verifică salvările…','Checking saves…'))+'</p>';root.addEventListener('mfw-writer-ready',startStorage);if(root.mfCanPlay2915?.())startStorage();}
})(globalThis);
