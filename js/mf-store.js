/* MON-04: persistent local demo grants. No checkout, payment or production licence. */
(function(){
 'use strict';
 const editions=[
  {id:'free',name:'FREE',price:0,tag:'Carieră completă',desc:'Motorul integral și toate funcțiile normale de management.',features:['Sezoane nelimitate · toate țările și dificultățile','Staff 1–5, ghid și navigare personalizată','3 sloturi gratuite · export și Drive']},
  {id:'pro',name:'PRO',price:4999,tag:'Manager avansat',desc:'Instrumente de analiză și simulare, fără editor artificial.',features:['6 sloturi locale și cloud','Analiză istorică integrală și CSV','Simulare avansată: 1, 5 sau 10 sezoane cu staff delegat']},
  {id:'ultimate',name:'ULTIMATE',price:8999,tag:'Experiență extinsă',desc:'PRO plus toate provocările și colecțiile vizuale actuale.',features:['Toate funcțiile PRO','20 de provocări și palmares','4 colecții vizuale']},
  {id:'complete',name:'COMPLETE EDITION',price:17999,tag:'Pachet complet',desc:'ULTIMATE + World Studio Full Control.',features:['PRO + toate provocările și colecțiile actuale','Full Control: editor Sandbox și editare în masă','Nu include tranzacții reale; activare demo']}
 ];
 const C=globalThis.MFChallenges;
 if(!C)throw Error('Modulul MF Challenges lipsește.');
 const packs=C.definitions();
 const cosmetics=[
  {id:'kits',name:'Echipamente',price:499,tag:'Identitate',desc:'Cinci modele de tricouri originale pentru clubul propriu.'},
  {id:'badges',name:'Embleme premium',price:499,tag:'Identitate',desc:'Cinci forme de emblemă originale, afișate pentru clubul propriu.'},
  {id:'themes',name:'Teme vizuale',price:499,tag:'Afișare',desc:'Cinci accente cromatice alternative pentru Club HQ.'},
  {id:'stadiums',name:'Designuri stadion',price:499,tag:'Infrastructură',desc:'Cinci modele vizuale ale stadionului, fără bonus sportiv.'}
 ];
 const moneyRO=cents=>cents===0?'Gratuit':(cents/100).toLocaleString('ro-RO',{minimumFractionDigits:2,maximumFractionDigits:2})+' lei';
 const knownEdition=id=>editions.some(x=>x.id===id);
 const capital=[[500000,499,'Investitor local'],[2000000,999,'Investitor regional'],[10000000,1999,'Investitor național'],[50000000,3999,'Magnat']].map(([amount,price,name],i)=>({id:'capital'+i,amount,price,name,tag:'Capital Sandbox',desc:'Adaugă '+amount.toLocaleString('ro-RO')+' € în club, prin registrul financiar.'}));
 const editor={id:'editor',name:'World Studio Full Control',price:13999,tag:'Licență individuală demo',desc:'Editor Sandbox: finanțe, loturi, cluburi, staff, componență ligi, infrastructură, scenarii și editare în masă. World Builder: extinderea ligilor regulate, manșe, fond de premiere și reguli de cupă.'};
 const bundles=[{id:'identity',name:'Club Identity Pack',price:1499,tag:'4 colecții',desc:'Toate colecțiile vizuale actuale.',members:cosmetics.map(x=>x.id)},...C.categories().map(([id,name])=>({id:'challenge-'+id,name,price:2499,tag:'4 provocări',desc:'Cele patru provocări ale categoriei.',members:packs.filter(x=>x.category===id).map(x=>x.id)})),{id:'all-challenges',name:'Toate provocările',price:6999,tag:'20 provocări',desc:'Acces la toate provocările actuale.',members:packs.map(x=>x.id)}];
 const catalog=[editor,...packs,...cosmetics,...capital,...bundles];
 const licenseKey='mf.entitlements.demo.v1';
 const catalogOnly=globalThis.document?.querySelector?.('meta[name="mf-store-mode"]')?.content==='catalog';
 const activationLocked='Activările demo sunt suspendate.';
 function requireDemoActivation(){if(catalogOnly)throw Error(activationLocked);}
 const permanentIds=new Set(catalog.filter(x=>!x.amount).map(x=>x.id));
 const grants=new Set();
 function readDemo(raw){const r=JSON.parse(raw);if(!r||r.schema!==1||r.mode!=='demo'||!knownEdition(r.edition)||!Array.isArray(r.products)||!r.products.every(x=>permanentIds.has(x)))throw Error('Registru demo invalid');return r;}
 function snapshotDemo(){return {schema:1,mode:'demo',edition:selected,products:[...grants].filter(x=>permanentIds.has(x))};}
 function persistDemo(){try{globalThis.localStorage.setItem(licenseKey,JSON.stringify(snapshotDemo()));return true;}catch(_){return false;}}
 function restoreDemo(raw){requireDemoActivation();const r=readDemo(raw);const rank=['free','pro','ultimate','complete'];if(rank.indexOf(r.edition)>rank.indexOf(selected))selected=r.edition;for(const id of r.products)grants.add(id);return persistDemo();}
 function loadDemo(){try{const raw=globalThis.localStorage.getItem(licenseKey);if(raw){const r=readDemo(raw);selected=r.edition;for(const id of r.products)grants.add(id);}}catch(_){} }

 // AX16: catalog mode suspends use as well as activation; stored demo grants remain exportable.
 const hasAdvanced=()=>!catalogOnly&&['pro','ultimate','complete'].includes(selected);
 const hasEditor=()=>!catalogOnly&&(selected==='complete'||grants.has('editor'));
 const included=id=>id==='editor'?selected==='complete':['ultimate','complete'].includes(selected)&&[...packs,...cosmetics].some(x=>x.id===id);
 function hasProduct(id){if(catalogOnly)return false;if(id==='editor')return hasEditor();const x=catalog.find(x=>x.id===id);if(!x)return false;if(x.members)return x.members.every(hasProduct);return included(id)||grants.has(id)||bundles.some(b=>grants.has(b.id)&&b.members.includes(id));}
 function grant(id){requireDemoActivation();if(!catalog.some(x=>x.id===id))throw Error('Produs necunoscut.');if(!hasProduct(id))grants.add(id);persistDemo();return id;}
 const product=id=>{const x=catalog.find(x=>x.id===id);return x?JSON.parse(JSON.stringify(x)):null;};
 const styleOptions={kits:[['classic','Clasic'],['stripes','Dungi verticale'],['sash','Diagonală'],['halves','Două culori'],['hoops','Dungi orizontale'],['chevron','Chevron']],badges:[['classic','Implicit'],['shield','Scut'],['round','Circular'],['diamond','Romb'],['hexagon','Hexagon'],['pennant','Fanion']],themes:[['classic','Club HQ'],['ocean','Ocean'],['amber','Chihlimbar'],['violet','Amethyst'],['ruby','Rubin'],['ice','Gheață']],stadiums:[['classic','Implicit'],['arena','Arena'],['heritage','Tradițional'],['modern','Modern'],['oval','Oval'],['terrace','Tribune']]};
 const choices=k=>(Object.hasOwn(styleOptions,k)?styleOptions[k]:[]).map(x=>x.slice());
 const validChoice=(k,v)=>choices(k).some(x=>x[0]===v);
 const clubKey=s=>s?.teams?.[0]?.clubKey176||((s?.teams?.[0]?.cc||s?.country||'')+'|'+(s?.teams?.[0]?.name||''));
 function appearance(s){const x=s?.mfStudioProducts?.style||{};return {themes:x.themes||'classic',...Object.fromEntries(['kits','badges','stadiums'].map(k=>[k,x.club===clubKey(s)?x[k]||'classic':'classic']))};}
 function productMetadataValid(s){const x=s?.mfStudioProducts;if(x===undefined)return;if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!['style','challenge'].includes(k)))throw Error('Metadate produse invalide.');if(x.style!==undefined){const t=x.style;if(!t||typeof t!=='object'||Array.isArray(t)||typeof t.club!=='string'||t.club.length>200||Object.keys(t).some(k=>k!=='club'&&!validChoice(k,t[k])))throw Error('Identitate vizuală invalidă.');}if(x.challenge!==undefined&&(!x.challenge||!packs.some(p=>p.id===x.challenge.id)||Object.keys(x.challenge).some(k=>k!=='id')))throw Error('Provocare invalidă.');}
 const challengeProgress=C.progress;
 let selected='free',dialog=null;loadDemo();
 function setDemo(id){requireDemoActivation();if(!knownEdition(id))throw Error('Ediție necunoscută.');selected=id;persistDemo();return selected;}
 const entitlementSnapshot=()=>({mode:catalogOnly?'catalog':'demo',edition:catalogOnly?'free':selected,products:catalog.filter(x=>hasProduct(x.id)).map(x=>x.id),advanced:hasAdvanced(),editor:hasEditor(),paymentEnabled:false});
 const hasPro=hasEditor; // compatibility alias for the original editor entitlement
 function careerType(s){return s?.worldEditor2913?.simulation?'sandbox':s?.worldEditor2913?.custom?'identity':'authentic';}
 function safeInt(v,min,max,label){if(v===null||v===undefined||typeof v==='boolean'||String(v).trim()==='')throw Error('Completează '+label+'.');const n=Number(v);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error(`${label}: număr întreg între ${min} și ${max}.`);return n;}
 function historyValid(s){productMetadataValid(s);C.validate(s);const h=s?.mfStudioHistory;if(h===undefined)return; if(!Array.isArray(h)||h.length>50)throw Error('Jurnal Studio invalid.');for(const e of h){if(!e||!Number.isSafeInteger(e.season)||e.season<1||!Number.isSafeInteger(e.step)||e.step<0||typeof e.subject!=='string'||e.subject.length>200||!Array.isArray(e.changes)||e.changes.length>40||e.changes.some(c=>!Array.isArray(c)||c.length!==3||c.some(v=>typeof v!=='string'||v.length>300)))throw Error('Înregistrare Studio invalidă.');}}
 function appendHistory(s,subject,changes){const entry={season:s.season,step:Math.max(0,Number(s.stepN)||0),subject:String(subject).slice(0,200),changes:changes.slice(0,40).map(c=>c.map(v=>String(v??'—').slice(0,300)))};s.mfStudioHistory=[entry,...(s.mfStudioHistory||[])].slice(0,50);return entry;}
 // Scenario blueprints are intentionally limited to safe starting parameters.
 const scenarioKeys=['name','budget','owner','training','academy','scouting','reputation','confidence'];
 const presetRows=[
  {name:'Road to Glory · Sandbox',budget:126000,owner:'business',training:1,academy:1,scouting:1,reputation:0,confidence:50},
  {name:'Fallen Giants · Sandbox',budget:100000,owner:'ambitious',training:2,academy:2,scouting:2,reputation:15,confidence:35},
  {name:'Academy Challenge · Sandbox',budget:250000,owner:'investor',training:3,academy:4,scouting:2,reputation:5,confidence:55}
 ];
 function scenario(v){
  if(!v||typeof v!=='object'||Array.isArray(v)||v.format!=='MF-STUDIO-SCENARIO-1'||Object.keys(v).some(k=>k!=='format'&&!scenarioKeys.includes(k)))throw Error('Format scenariu necunoscut.');
  if(typeof v.name!=='string'||v.name.trim().length<2||v.name.length>80||/[<>\x00-\x1f]/u.test(v.name))throw Error('Denumire scenariu invalidă.');
  if(!['business','investor','ambitious'].includes(v.owner))throw Error('Proprietar invalid.');
  return {format:'MF-STUDIO-SCENARIO-1',name:v.name.trim(),budget:safeInt(v.budget,0,10000000000,'Sold'),owner:v.owner,training:safeInt(v.training,1,5,'Antrenamente'),academy:safeInt(v.academy,1,5,'Academie'),scouting:safeInt(v.scouting,1,5,'Scouting'),reputation:safeInt(v.reputation,0,30,'Reputație inițială'),confidence:safeInt(v.confidence,0,100,'Încredere')};
 }
 function parseScenario(text){if(typeof text!=='string'||text.length>8192)throw Error('Fișierul scenariu este prea mare.');let v;try{v=JSON.parse(text);}catch(_){throw Error('JSON de scenariu invalid.');}return scenario(v);}
 const presets=()=>presetRows.map(v=>scenario({format:'MF-STUDIO-SCENARIO-1',...v}));
 function productScenario(id){const d=C.get(id);if(!d)throw Error('Provocare necunoscută.');return scenario(d.preset);}
 function graphic(kind,value,label='MF'){
  const name=String(label).replace(/[^\p{L}\p{N}]/gu,'').slice(0,4)||'MF';
  if(kind==='kits'){const pattern=value==='stripes'?'<path d="M35 23v63M50 23v63M65 23v63" stroke="#d9f36b" stroke-width="6"/>':value==='sash'?'<path d="M28 34 71 80" stroke="#d9f36b" stroke-width="13"/>':value==='halves'?'<path d="M50 25v62h20V30z" fill="#d9f36b"/>':value==='hoops'?'<path d="M28 42h44m-44 18h44m-44 18h44" stroke="#d9f36b" stroke-width="6"/>':value==='chevron'?'<path d="M28 35 50 53 72 35M28 55 50 73 72 55" stroke="#d9f36b" stroke-width="6" fill="none"/>':'';return `<svg viewBox="0 0 100 100" role="img" data-mf-translate-aria-label aria-label="Model echipament"><path d="M29 12 41 8Q50 22 59 8L71 12 93 29 80 46 72 39V90H28V39L20 46 7 29Z" fill="#285d45" stroke="#a2b5a9" stroke-width="2"/><g>${pattern}</g><path d="M41 8Q50 26 59 8" fill="none" stroke="#eef4ee" stroke-width="3"/><text x="50" y="60" text-anchor="middle" fill="#fff" stroke="#183328" stroke-width=".45" paint-order="stroke" font-size="14" font-weight="800">${name}</text></svg>`;}
  if(kind==='badges'){const shape=value==='round'?'M50 5A45 45 0 1 1 49.9 5Z':value==='diamond'?'M50 4 94 42 50 96 6 42Z':value==='hexagon'?'M50 4 92 27 92 73 50 96 8 73 8 27Z':value==='pennant'?'M13 8H87V67L50 96 13 67Z':'M8 8H92V48Q92 80 50 96Q8 80 8 48Z';return `<svg viewBox="0 0 100 100" role="img" data-mf-translate-aria-label aria-label="Emblemă personalizată"><path d="${shape}" fill="#285d45" stroke="#d9f36b" stroke-width="4"/><path d="M50 18 55 31 69 32 58 41 61 54 50 46 39 54 42 41 31 32 45 31Z" fill="#d9f36b"/><text x="50" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${name}</text></svg>`;}
  if(kind==='stadiums'){const seat={classic:'#16523b',arena:'#366f80',heritage:'#9b794b',modern:'#7565a2',oval:'#386858',terrace:'#a3544d'}[value]||'#16523b';return `<svg viewBox="0 0 160 100" role="img" data-mf-translate-aria-label aria-label="Design stadion"><rect x="5" y="5" width="150" height="90" rx="${value==='oval'?44:value==='terrace'?7:25}" fill="#14251e" stroke="#a2b5a9"/><rect x="12" y="12" width="136" height="76" rx="${value==='oval'?36:value==='terrace'?4:20}" fill="${seat}"/><rect x="35" y="22" width="90" height="56" rx="4" fill="#28744a" stroke="#eef4ee"/><path d="M80 22v56M35 38h15v24H35m90-24h-15v24h15" stroke="#eef4ee" fill="none"/><circle cx="80" cy="50" r="10" stroke="#eef4ee" fill="none"/></svg>`;}
  const accent={classic:'#d9f36b',ocean:'#73dbed',amber:'#ffc46c',violet:'#d0b1ff',ruby:'#ffa1aa',ice:'#a7c7ff'}[value]||'#d9f36b';return `<svg viewBox="0 0 160 100" role="img" data-mf-translate-aria-label aria-label="Temă vizuală"><rect width="160" height="100" rx="8" fill="#101a16"/><rect x="8" y="8" width="144" height="15" rx="4" fill="#1a2821"/><rect x="96" y="11" width="52" height="9" rx="3" fill="${accent}"/><rect x="8" y="30" width="86" height="34" rx="4" fill="#1a2821"/><rect x="102" y="30" width="50" height="34" rx="4" fill="#1a2821"/><rect x="8" y="72" width="144" height="20" rx="4" fill="#1a2821"/><path d="M16 40h46M16 48h30M110 40h32M16 82h120" stroke="${accent}" stroke-width="3"/></svg>`;
 }
 function simulationSpec(v){if(v?.type==='long'){const count=Number(v.count);if(![1,5,10].includes(count))throw Error('Alege 1, 5 sau 10 sezoane.');return {type:'long',count,rollover:true,skipManual:false,turbo:v.turbo===true};}const type=v?.type;if(!['matches','seasons','promotion','trophy'].includes(type))throw Error('Obiectiv de simulare invalid.');return {type,count:safeInt(v.count,1,type==='matches'?100:3,'Limită de simulare'),rollover:v.rollover===true};}
 // This function is serialized into the engine worker, never called in the page.
 function planWorker(event){try{const data=event.data;state=JSON.parse(data.raw);uidCounter=data.uid;configureCountry(state.country);const p=data.plan;if(p.type==='long'){return longSeasonWorker(p);}let steps=0,completed=0,reason='Limită de siguranță';const firstSeason=state.season;const blocked=()=>state.offers?.length?'Oferte de transfer de rezolvat':delegation241().pending.length?'Decizii staff de aprobat':null;const goals=()=>{const h=state.history?.[0];return p.type==='promotion'&&h?.season===state.season&&h.move==='up'||p.type==='trophy'&&state.lastSeason?.won?.length;};
  while(steps<300){if(state.fired){reason='Manager demis';break;}if(state.live)throw Error('Meci activ.');const wait=blocked();if(wait){reason=wait;break;}if(p.type==='matches'&&steps>=p.count){reason='Numărul de meciuri atins';break;}
   if(state.seasonOver){completed=state.season-firstSeason+1;if(goals()){reason='Obiectiv atins';break;}if(p.type!=='matches'&&completed>=p.count){reason='Limita de sezoane atinsă';break;}if(!p.rollover){reason='Sezon încheiat · confirmă sezonul următor';break;}const old=state.season;newSeason();if(state.season<=old||state.seasonOver)throw Error('Trecere de sezon fără progres.');const pending=blocked();if(pending){reason=pending;break;}continue;}
   const step=state.stepN;runStep();if(state.stepN===step)throw Error('Simulare fără progres.');steps++;if(steps===1||steps%3===0)self.postMessage({progress:Math.min(99,Math.round(p.type==='matches'?100*steps/p.count:100*((state.season-firstSeason)+Math.min(1,state.week/Math.max(1,seasonLen())))/p.count)),steps,season:state.season,week:state.week});
  }
  self.postMessage({raw:JSON.stringify(state),uid:uidCounter,steps,reason,completed:state.season-firstSeason+(state.seasonOver?1:0)});
 }catch(err){self.postMessage({error:String(err.stack||err)});}}
 // Long simulation uses the normal staff mandate, not an artificial override.
 function longSeasonWorker(p){
  let steps=0,completed=0,reason='';
  const first=state.season+(state.seasonOver?1:0);
  const manual=(keys)=>{const d=delegation241();for(const k of keys){if(d.modes[k]==='manual'){const q=staffCandidate241(k);if(q)return 'Decizie manuală: '+q.text;}}return null;};
  const decisions=()=>{const d=delegation241();if(d.pending.length)return 'Decizii staff de aprobat';if(!state.live&&state.offers?.length){if(d.modes.sell!=='auto'||d.paused===state.stepN)return 'Oferte de transfer de rezolvat';for(const o of [...state.offers]){const q=staffCandidate241('sell');if(q?.args?.id===o.id)executeStaff241(q);if(state.offers.some(x=>x.id===o.id)){resolveOffer(o.id,'reject');delegationLog241({task:'sell',text:'Ofertă refuzată în limitele mandatului',role:staffFor241('sell').role},'Executat');}}}return null;};
  let lastProgress=0;
  while(steps<2000){
   if(state.fired){reason='Manager demis';break;}
   if(delegation241().paused===state.stepN){reason='Delegarea staffului este suspendată';break;}
   if(state.seasonOver){if(state.season>=first)completed=state.season-first+1;if(completed>=p.count){reason='Limita de sezoane atinsă';break;}reviewStaff241('post');reason=decisions()||manual(['renew','hire']);if(reason)break;const old=state.season;newSeason();if(state.season<=old||state.seasonOver)throw Error('Trecere de sezon fără progres.');continue;}
   if(!state.live){reviewStaff241('pre');reason=decisions()||manual(['lineup','tactic','fixed','training','dressing','scout','buy','renew','youth','loan','sponsor','tickets','projects','hire','finance','press']);if(reason)break;}
   else if(delegation241().pending.length){reason='Decizii staff de aprobat';break;}
   const before=state.stepN,d=delegation241();
   if(state.live||['tactic','subs','mark','talk'].some(k=>d.modes[k]!=='auto')){
    if(!state.live&&!startLive23())throw Error('Meci indisponibil.');
    while(state.live){const m=state.live.minute23;advanceLive23(1,false);if(!state.live)break;if(state.live.minute23===m)throw Error('Meci fără progres.');const n=state.live.minute23;if(d.pending.length){reason='Decizii staff de aprobat';break;}const incident=priorCards().some(c=>c.us&&c.min===n&&c.type!=='yellow');if([15,30,45,60,75,85].includes(n)||incident){reason=manual(n===45?['talk','subs','tactic','mark']:['subs','tactic','mark']);if(reason)break;}}
   }else runStep();
   if(state.stepN!==before)steps++;else if(!reason)throw Error('Simulare fără progres.');
   if(reason)break;
   if(steps===1||Date.now()-lastProgress>=(p.turbo?1000:250)){lastProgress=Date.now();self.postMessage({progress:Math.min(99,Math.round(100*((state.season-first)+Math.min(1,state.week/Math.max(1,seasonLen())))/p.count)),steps,season:state.season,week:state.week,completed:Math.max(0,state.season-first+(state.seasonOver?1:0)),balance:state.club?.budget,squadValue:state.squad?.reduce((a,p)=>a+(Number(p.value)||0),0),staffLog:(delegation241().log||[]).slice(-5)});}
  }
  self.postMessage({raw:JSON.stringify(state),uid:uidCounter,steps,reason:reason||'Limită de siguranță',completed:Math.max(0,state.season-first+(state.seasonOver?1:0))});
 }
 const workerSource=()=>"\n"+longSeasonWorker.toString()+"\nself.onmessage="+planWorker.toString()+";";
 const api=Object.freeze({catalogOnly,entitlementSnapshot,snapshotDemo,restoreDemo,graphic,simulationSpec,workerSource,product,hasProduct,grant,hasAdvanced,hasEditor,bundles:()=>JSON.parse(JSON.stringify(bundles)),choices,validChoice,appearance,clubKey,productMetadataValid,challengeProgress,productScenario,capital:()=>capital.map(x=>({...x})),individual:()=>Array.from(grants),editions:()=>JSON.parse(JSON.stringify(editions)),packs:()=>JSON.parse(JSON.stringify(packs)),cosmetics:()=>JSON.parse(JSON.stringify(cosmetics)),price:moneyRO,edition:()=>selected,setDemo,hasPro,careerType,safeInt,historyValid,appendHistory,scenario,parseScenario,presets});
 globalThis.MFStudio=api;
 if(typeof document==='undefined'||typeof nav173==='undefined')return;
 nav173.joc.items.push(['magazin','Magazin MF','▣','Ediții, Full Control și extensii'],['instrumente-pro','Instrumente PRO','↗','Analiză istorică și simulare avansată']);
 nav173.club.items.push(['provocari','Provocări MF','🏆','Obiective, progres și palmares']);
 const baseMenu=menuTarget173;menuTarget173=function(t,v){if(t==='joc'&&v==='magazin')return 'data-mf-store-open';if(t==='joc'&&v==='instrumente-pro')return 'data-mf-tools-open';return baseMenu(t,v);};
 const baseRoute=infoRoute;infoRoute=function(t,v){return t==='joc'&&['magazin','instrumente-pro'].includes(v)?null:baseRoute(t,v);};
 const statusLabel=p=>({done:'🏆 Obținută',active:'În desfășurare',failed:'Eșuată',invalid:'Necertificată',legacy:'Versiune veche',available:'Disponibilă'})[p?.status]||'';
 function progressHTML(p){return p?`<div class="mfchallenge-progress"><b data-mf-challenge-text>${esc(statusLabel(p))}</b><p data-mf-challenge-text>${esc(p.goal)} · ${p.value}/${p.target}</p><progress max="${p.target}" value="${Math.min(p.value,p.target)}" data-mf-translate-aria-label aria-label="Progres provocare" data-mf-challenge-text></progress>${p.detail?`<p data-mf-challenge-text>${esc(p.detail)}</p>`:''}${p.reason?`<p class="note" data-mf-challenge-text>${esc(p.reason)}${p.certified?' · S'+p.completed:''}</p>`:''}</div>`:'';}
 let category='all',difficulty='all';
 const categories=C.categories();
 function challengeFilters(){return `<div class="mfchallenge-filters"><label><span data-mf-static>Categorie</span><select data-mf-category><option value="all" ${category==='all'?'selected':''} data-mf-static>Toate categoriile</option>${categories.map(([id,n])=>`<option value="${id}" ${category===id?'selected':''} data-mf-challenge-text>${esc(n)}</option>`).join('')}</select></label><label><span data-mf-static>Dificultate</span><select data-mf-difficulty><option value="all" ${difficulty==='all'?'selected':''} data-mf-static>Toate dificultățile</option>${['Medie','Dificilă','Expert','Legendară'].map(n=>`<option value="${n}" data-mf-challenge-text ${difficulty===n?'selected':''}>${n}</option>`).join('')}</select></label></div>`;}
 const filtered=()=>packs.filter(x=>(category==='all'||category===x.category)&&(difficulty==='all'||difficulty===x.difficulty));
 const pausedAction='<span data-mf-static>Activare suspendată</span>';
 const action=(id,label,cls='btn hq-primary')=>`<button type="button" class="${cls}" data-mf-product="${id}" ${catalogOnly?'disabled':''}>${catalogOnly?pausedAction:label}</button>`;
 function challengeCenter(){
  const active=state?.mfStudioProducts?.challenge?.id,p=active?C.progress(state):null;
  return `<section class="panel mfchallenge-center"><span class="mfstore-tag" data-mf-static>MANAGER FOTBAL / PROVOCĂRI</span><h2 data-mf-static>Provocări MF</h2><p data-mf-static>Un parcurs per carieră. Începe o carieră nouă pentru a relua o provocare sau a alege alta.</p>${p?`<article class="mfchallenge-current"><h3>${esc(C.get(active).name)}</h3>${progressHTML(p)}</article>`:'<p class="note" data-mf-static>Nicio provocare premium activă în această carieră.</p>'}<details><summary>Palmares certificat · ${p?.certified?1:0}</summary>${p?.certified?`<p>🏆 ${esc(C.get(active).name)} · Sezon ${p.completed}</p>`:'<p data-mf-static>Trofeul provocării apare aici după îndeplinirea obiectivului fără intervenții artificiale.</p>'}</details><p class="note" data-mf-static>Activările sunt demo de sesiune. Provocarea și rezultatul se păstrează în salvare. Nicio recompensă financiară sau sportivă.</p><button class="btn ghost" data-mf-store-open="packs" data-mf-static>MF Store · provocări</button></section><section class="panel mfchallenge-center">${challengeFilters()}<div class="mfstore-grid">${filtered().map(x=>`<article class="mfstore-card"><span class="mfstore-tag" data-mf-challenge-text>${esc(x.difficulty)}</span><h3>${esc(x.name)}</h3><p data-mf-challenge-text>${esc(x.desc)}</p>${active===x.id?progressHTML(p):''}${active===x.id?'':hasProduct(x.id)?action(x.id,'Deschide provocarea'):action(x.id,'Vezi în magazin','btn ghost')}</article>`).join('')||'<p data-mf-static>Nicio provocare pentru filtrele alese.</p>'}</div></section>`;
 }
 const previousClub=viewClub;viewClub=function(){return current173('club')==='provocari'?page173('club','provocari',challengeCenter()):previousClub();};
 function openStore(first='editions',focusId=null){
  if(dialog?.open)return;
  if(typeof seasonWorker176!=='undefined'&&seasonWorker176){alert('Oprește simularea înainte de a deschide magazinul.');return;}
  const d=document.createElement('dialog');dialog=d;d.className='mfstore-dialog';d.setAttribute('aria-labelledby','mfStoreTitle');d.dataset.mfEditor='1';
  let section=['editions','editor','packs','club','sandbox'].includes(first)?first:'editions';
  const tabs=[['editions','Ediții'],['editor','Editor'],['packs','Provocări'],['club','Club'],['sandbox','Sandbox']];
  const productButton=x=>{
   if(catalogOnly)return action(x.id,'','btn ghost');
   if(x.amount&&hasEditor())return '<button class="btn ghost" data-mf-finance data-mf-static>Ai deja editor de capital</button>';
   if(x.members)return hasProduct(x.id)?'<span class="mfstore-owned" data-mf-static>✓ Colecție inclusă sau activată</span>':action(x.id,'Activează pachet demo');
   if(x.id==='editor')return action(x.id,hasEditor()?'Deschide Full Control':'Activează Full Control demo');
   return action(x.id,hasProduct(x.id)?'Deschide produsul':'Activează demo și deschide');
  };
  const card=(x,body='',button='')=>`<article class="mfstore-card ${['pro','complete','editor'].includes(x.id)?'mfstore-pro':''}" data-mf-card="${x.id}" data-mf-availability="${catalogOnly?'historical':'demo'}"><span class="mfstore-tag" data-mf-challenge-text>${esc(x.tag)}</span><h3>${esc(x.name)}</h3>${choices(x.id).length?`<div class="mfproduct-art">${graphic(x.id,choices(x.id)[1][0])}</div>`:''}<p data-mf-challenge-text>${esc(x.desc)}</p>${body}${button||productButton(x)}</article>`;
  const bundle=id=>catalog.find(x=>x.id===id);
  function paint(){
   let body='';
   if(section==='editions')body=`<div class="mfstore-grid mfstore-editions">${editions.map(x=>card(x,`<ul>${x.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`,`<button type="button" class="btn ${selected===x.id?'ghost':'hq-primary'}" data-mf-edition="${x.id}" ${catalogOnly?'disabled':selected===x.id&&!(x.id==='free'&&grants.size)?'disabled':''}>${catalogOnly?pausedAction:selected===x.id&&!(x.id==='free'&&grants.size)?'Activ local':x.id==='free'?'Testează FREE':'Testează '+x.name}</button>`)).join('')}</div>${hasAdvanced()?'<button class="btn ghost" data-mf-tools-open data-mf-static>Instrumente PRO</button>':''}`;
   if(section==='editor')body=`<div class="mfstore-grid mfstore-editor">${card(editor,'<p class="note" data-mf-static>Licență separată: PRO și ULTIMATE nu includ editorul. Complete Edition îl include.</p><p class="note" data-mf-static>World Builder extinde ligile regulate cu cluburi reale în simulare și permite reguli de cupă și promovare în limitele validate. Grupele fixe și alocările continentale sunt protejate.</p>')}<article class="mfstore-card"><span class="mfstore-tag">CONTROL</span><h3 data-mf-static>Carieră autentică / Sandbox</h3><p data-mf-static>Denumirile rămân cosmetice. Modificările sportive sau economice marchează salvarea ca Sandbox și invalidează certificarea provocării active.</p><p data-mf-static>Exportă o copie înainte de editare. Jurnalul se păstrează în carieră.</p></article></div>`;
   if(section==='packs')body=`<p class="note">20 de provocări, cinci categorii. ULTIMATE și Complete Edition le includ pe toate. ${state?.mfStudioProducts?.challenge?'<button class="btn ghost small" data-mf-challenge-center data-mf-static>Progresul meu</button>':''}</p><div class="mfstore-grid mfstore-bundles">${card(bundle('all-challenges'))}</div>${challengeFilters()}<details class="mfstore-theme-bundles" ${category!=='all'?'open':''}><summary data-mf-static>Pachete tematice</summary><div class="mfstore-grid">${bundles.filter(b=>b.id.startsWith('challenge-')&&(category==='all'||b.id==='challenge-'+category)).map(x=>card(x)).join('')}</div></details><div class="mfstore-grid">${filtered().map(x=>card(x,`<p class="mfstore-goal" data-mf-challenge-text>${esc(x.goal)} · ${x.target}</p>`)).join('')||'<p data-mf-static>Nicio provocare pentru filtrele alese.</p>'}</div>`;
   if(section==='club')body=`<p class="note" data-mf-static>Colecții vizuale fără efect sportiv. Incluse în ULTIMATE și Complete Edition.</p>${card(bundle('identity'))}<div class="mfstore-grid">${cosmetics.map(x=>card(x)).join('')}</div>`;
   if(section==='sandbox')body=`<p class="note">Pachete demo reutilizabile. Intră în registru și marchează cariera Sandbox. ${hasEditor()?'Full Control oferă deja capital editabil: nu ai nevoie de aceste pachete.':'Alternative la editorul Full Control.'}</p><div class="mfstore-grid">${capital.map(x=>card(x)).join('')}</div>`;
   d.innerHTML=`<header class="mfstore-head"><div><span class="mfstore-tag" data-mf-static>MANAGER FOTBAL / CLUB HQ</span><h2 id="mfStoreTitle">MF STORE</h2></div><button class="btn ghost" type="button" data-mf-store-close data-mf-translate-aria-label aria-label="Închide magazinul">✕</button></header><div class="mfstore-body"><section class="mfstore-hero"><span class="mfstore-tag">${catalogOnly?'CATALOG ISTORIC · INACTIV':'EDIȚIA TA · '+esc(selected.toUpperCase())+' DEMO'+(hasEditor()?' + FULL CONTROL':'')}</span>${catalogOnly?'<h3 data-mf-static>Activările demo sunt suspendate.</h3><p data-mf-static>Catalog istoric: aceste produse nu sunt disponibile pentru carierele actuale. Registrul demo existent poate fi exportat. Nu există plăți sau licențe comerciale active.</p>':'<h3 data-mf-static>Joacă liber. Alege ce îți trebuie.</h3><p data-mf-static>Testare demonstrativă, fără plăți. Prețurile comerciale nu sunt afișate în această etapă. Activările demo permanente se păstrează local la actualizare. Nu sunt licențe comerciale. Exportă o copie pentru restaurare pe alt dispozitiv.</p>'}</section><nav class="mfstore-tabs" data-mf-translate-aria-label aria-label="Categorii magazin">${tabs.map(([k,label])=>`<button type="button" class="btn ghost" data-mf-store-tab="${k}" aria-pressed="${section===k}">${label}</button>`).join('')}</nav><div class="mfstore-tabs"><button class="btn ghost" data-mf-license-export data-mf-static>Export demo</button><button class="btn ghost" data-mf-license-restore ${catalogOnly?'disabled':''} data-mf-static>Restaurare demo</button></div>${body}</div><footer class="mfstore-foot">Motorul și managementul normal rămân gratuite.</footer>`;
  }
  d.addEventListener('change',e=>{if(e.target.matches('[data-mf-category]')){category=e.target.value;paint();d.querySelector('[data-mf-category]')?.focus();}else if(e.target.matches('[data-mf-difficulty]')){difficulty=e.target.value;paint();d.querySelector('[data-mf-difficulty]')?.focus();}});
  d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.hasAttribute('data-mf-store-close'))d.close();
   else if(b.hasAttribute('data-mf-license-export')){const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(snapshotDemo())],{type:'application/json'}));a.href=url;a.download='MF-demo-entitlements.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
   else if(b.hasAttribute('data-mf-license-restore')){const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const f=input.files[0];if(!f)return;if(f.size>16384)throw Error('Fișier prea mare');const ok=restoreDemo(await f.text());paint();alert(ok?'Activări demo restaurate.':'Restaurate în sesiune; stocarea locală nu este disponibilă.');}catch(e){alert('Restaurare demo eșuată: '+e.message);}};input.click();}
   else if(b.dataset.mfStoreTab){section=b.dataset.mfStoreTab;paint();d.querySelector(`[data-mf-store-tab="${section}"]`)?.focus();}
   else if(b.dataset.mfEdition){setDemo(b.dataset.mfEdition);paint();d.querySelector('.mfstore-tabs button[aria-pressed="true"]')?.focus();}
   else if(b.dataset.mfProduct){const id=b.dataset.mfProduct,x=product(id);if(!x)return;grant(id);if(x.members){paint();return;}d.close();globalThis.mfOpenWorldStudio?.(id==='editor'?'club':'product',id==='editor'?null:id);}
   else if(b.hasAttribute('data-mf-finance')){d.close();globalThis.mfOpenWorldStudio?.('finance');}
   else if(b.hasAttribute('data-mf-tools-open')){e.stopPropagation();d.close();globalThis.mfOpenWorldStudio?.('tools');}
   else if(b.hasAttribute('data-mf-challenge-center')){d.close();goCenter();}
  });
  d.addEventListener('close',()=>{d.remove();dialog=null;if(!state&&!setup171)render();},{once:true});document.body.append(d);paint();d.showModal();if(focusId){const el=[...d.querySelectorAll('[data-mf-card]')].find(x=>x.dataset.mfCard===focusId);el?.scrollIntoView({block:'center'});}
 }
 function goCenter(){if(!state)return;const route=infoRoute('club','provocari');if(route){selectInfoRoute(route);render();window.scrollTo(0,0);}}
 globalThis.mfOpenStore=openStore;globalThis.mfChallengeCenter=goCenter;globalThis.mfChallengeProgressHTML=progressHTML;
 document.addEventListener('change',e=>{if(e.target.closest('.mfstore-dialog'))return;if(e.target.matches('[data-mf-category]')){category=e.target.value;render();document.querySelector('#view [data-mf-category]')?.focus();}else if(e.target.matches('[data-mf-difficulty]')){difficulty=e.target.value;render();document.querySelector('#view [data-mf-difficulty]')?.focus();}});
 document.addEventListener('click',e=>{if(e.target.closest('.mfstore-dialog'))return;const b=e.target.closest?.('[data-mf-store-open],[data-mf-tools-open],[data-mf-challenge-center],.mfchallenge-center [data-mf-product]');if(!b)return;e.preventDefault();if(b.hasAttribute('data-mf-tools-open'))globalThis.mfOpenWorldStudio?.('tools');else if(b.hasAttribute('data-mf-challenge-center'))goCenter();else if(b.dataset.mfProduct){const id=b.dataset.mfProduct;if(hasProduct(id))globalThis.mfOpenWorldStudio?.('product',id);else{category='all';difficulty='all';openStore('packs',id);}}else openStore(b.dataset.mfStoreOpen||'editions');});
})();
