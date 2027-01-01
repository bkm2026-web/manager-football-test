import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {createEngineContext} from '../scripts/engine-harness.mjs';
const source=readFileSync(new URL('../js/mf-i18n.js',import.meta.url),'utf8');
function load(stored,language){const values=new Map([['mf.global.language.v1',stored],['career','unchanged']]);const c=vm.createContext({navigator:{language},localStorage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}});vm.runInContext(source,c);return [c.MFI18n,values];}
test('locale preference and browser defaults',()=>{assert.equal(load(null,'ro-RO')[0].getLanguage(),'ro');assert.equal(load(null,'en-GB')[0].getLanguage(),'en');assert.equal(load('ro','en-GB')[0].getLanguage(),'ro');assert.equal(load('invalid','fr-FR')[0].getLanguage(),'en');});
test('language changes are separate from save storage',()=>{const [a,v]=load('ro','ro');assert.equal(a.translate('Carieră nouă'),'Carieră nouă');a.setLanguage('en');assert.equal(a.translate('Carieră nouă'),'New career');assert.equal(a.translate('79 asociații'),'79 associations');assert.equal(a.translate('FC Example'),'FC Example');assert.equal(v.get('career'),'unchanged');assert.equal(v.get(a.key),'en');a.setLanguage('ro');assert.equal(a.translate('Carieră nouă'),'Carieră nouă');});
test('catalog labels available without changing country identifiers',()=>{const [a]=load('en','en');const c=createEngineContext(readFileSync(new URL('../js/engine.js',import.meta.url),'utf8'));const names=vm.runInContext('wizardWorld2917().map(x=>x[0])',c);assert.equal(names.length,79);for(const n of names)assert.ok(a.translate(n).length);assert.equal(a.translate('România'),'Romania');assert.equal(a.translate('SUA'),'United States');});
test('Beta 2 static gameplay and editor labels translate without modifying unknown names',()=>{
 const [a]=load('en','en');
 for(const [ro,en] of [['Piața de transferuri','Transfer market'],['Fluier de start','Kick-off'],['Finanțe detaliate','Detailed finances'],['Reguli competiții Sandbox','Sandbox competition rules'],['Joacă liber. Alege ce îți trebuie.','Play freely. Choose what you need.']]){assert.equal(a.translate(ro),en);assert.equal(a.translate(ro,'ro'),ro);}
 assert.equal(a.translate('FC Example United'),'FC Example United');
});
test('Beta 2 marks only literal text, not dynamic club or player names',()=>{
 for(const file of ['engine.js','ui.js','club-hq.js','mf-store.js','world-editor.js','launch-hq.js']){
  const source=readFileSync(new URL('../js/'+file,import.meta.url),'utf8');
  for(const match of source.matchAll(/<([a-z0-9]+)\b[^<>]*\bdata-mf-static\b[^<>]*>([^<]*)<\/\1>/g))assert.ok(!match[2].includes('${'));
 }
});
test('legacy match commentary localizes known event patterns without changing names or scores',()=>{
 const [a]=load('en','en');const raw='12′ GOL! Émile Laurent marchează pentru FC Viscri, după pasa lui Finn Weber. 1–0';
 assert.equal(a.commentary(raw),'12′ GOAL! Émile Laurent scores for FC Viscri, assisted by Finn Weber. 1–0');
 assert.equal(a.commentary(raw,'ro'),raw);assert.equal(a.commentary('Unknown legacy text'),'Unknown legacy text');
 assert.equal(a.commentary('45′ Pauză. 1–0'),'45′ Half-time. 1–0');
});
test('Beta 2B translates all 20 challenge descriptions and goals without mutating their definitions',()=>{
 const [a]=load('en','en');const c=vm.createContext({});vm.runInContext(readFileSync(new URL('../js/mf-challenges.js',import.meta.url),'utf8'),c);const defs=c.MFChallenges.definitions();assert.equal(defs.length,20);
 for(const x of defs){for(const key of ['desc','goal']){assert.notEqual(a.translate(x[key],'en'),x[key]);assert.equal(a.translate(x[key],'ro'),x[key]);}assert.equal(a.translate(x.goal+' · 0/1','en'),a.translate(x.goal,'en')+' · 0/1');}
 assert.equal(a.translate('Minute U23: 50% · 8 meciuri urmărite'),'U23 minutes: 50% · 8 matches tracked');assert.equal(a.translate('Recrutări nepermise: 2'),'Prohibited recruitment: 2');assert.equal(JSON.stringify(c.MFChallenges.definitions()),JSON.stringify(defs));
});
test('Beta 2C static audit has no remaining diacritic candidates in scanned elements',()=>{
 const [a]=load('en','en');
 for(const file of ['engine.js','ui.js','club-hq.js','mf-store.js','world-editor.js','launch-hq.js']){
  const s=readFileSync(new URL('../js/'+file,import.meta.url),'utf8');
  for(const m of s.matchAll(/<(h[234]|th|summary|dt|button|p|label)\b([^<>]*?)>([^<>{}$]+)<\/\1>/g)){
   const t=m[3].trim();if(!/[ăâîșțĂÂÎȘȚ]/u.test(t))continue;
   assert.notEqual(a.translate(t,'en'),t,file+': '+t);assert.equal(a.translate(t,'ro'),t);
  }
 }
});
test('RC2 live events and knockout summaries preserve names and Romanian originals',()=>{
 const [a]=load('en','en');
 for(const [ro,en] of [
 ['12′ 🟨 Galben: Émile Laurent.','12′ 🟨 Yellow card: Émile Laurent.'],
 ['14′ 🟥 Eliminare: Finn Weber.','14′ 🟥 Red card: Finn Weber.'],
 ['16′ Accidentare: Finn Weber părăsește terenul.','16′ Injury: Finn Weber leaves the pitch.'],
 ['22′ Fault · lovitură liberă: Finn Weber.','22′ Foul · free kick: Finn Weber.'],
 ['60′ Schimbare: Finn Weber → Émile Laurent.','60′ Substitution: Finn Weber → Émile Laurent.'],
 ['45′ Discurs: calmează echipa.','45′ Team talk: calm the team.'],
 ['45′ Discurs: motivează echipa.','45′ Team talk: motivate the team.'],
 ['Scor general: FC Viscri 2–1 FC Example.','Aggregate score: FC Viscri 2–1 FC Example.'],
 ['Penalty-uri: se califică FC Viscri.','Penalties: FC Viscri advances.'],
 ['Se califică FC Viscri.','FC Viscri advances.']]){assert.equal(a.commentary(ro),en);assert.equal(a.commentary(ro,'ro'),ro);}
});
test('RC6 actual live shot and opposition decisions preserve names and Romanian source',()=>{
 const [a]=load('en','en');
 const cases=[['23′ Ocazie: Ștefan Pop șutează pe poartă, fără gol.','23′ Chance: Ștefan Pop shoots on target, no goal.'],['31′ Atac advers: João Silva trimite pe lângă poartă.','31′ Opposition attack: João Silva shoots wide.'],['65′ Minutul 65. 1–0. Ultima ocazie pentru schimbări.','65′ Minute 65. 1–0. Last chance for substitutions.'],['58′ Adversar: Ștefan Pop → João Silva: Energie și eficiență.','58′ Opponent: Ștefan Pop → João Silva: Energy and efficiency.'],['61′ Adversar: Avantaj pe tabelă: protejează rezultatul.','61′ Opponent: Ahead: protect the lead.'],['Mingea este în joc','Ball in play'],['Fluier final','Final whistle']];
 for(const [ro,en] of cases){assert.equal(a.commentary(ro),en);assert.equal(a.commentary(ro,'ro'),ro);}
 assert.equal(a.commentary('61′ Adversar: Unknown reason.'),'61′ Adversar: Unknown reason.');
 assert.match(source,/details\.comm li, #keyLive/);
});

test('Final Build save transfer messages preserve slots, filenames and club names',()=>{
 const [a]=load('en','en');
 const cases=[['Se verifică salvarea…','Checking the save…'],['Pregătit: FC_Viscri.json.gz · 42 KiB.','Ready: FC_Viscri.json.gz · 42 KiB.'],['Destinație: slot 2 · FC Viscri · S4. Exportă cariera existentă înainte de înlocuire.','Destination: slot 2 · FC Viscri · S4. Export the existing career before replacing it.'],['Import reușit. Cariera a fost salvată în slotul 2 și este deschisă. Închide acest dialog pentru a continua.','Import successful. The career is saved in slot 2 and is open. Close this dialog to continue.']];
 for(const [ro,en] of cases){assert.equal(a.translate(ro),en);assert.equal(a.translate(ro,'ro'),ro);}
});

test('R15.1 native language selection survives unrelated DOM mutations and reloads',()=>{
 const store=new Map([['mf.global.language.v1','en'],['career','intact']]);
 function mount(){
  let selector={id:'mf-language',value:''};let change,mutate,renders=0,drafts=0;
  const node={nodeType:3,nodeValue:'Datorie totală'};
  const label={childNodes:[node],closest:()=>null,matches:()=>false};
  const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:id=>id==='mf-language'?selector:null,querySelectorAll:q=>q==='[data-mf-static]'?[label]:[],addEventListener:(type,fn,capture)=>{if(type==='change'){assert.equal(capture,true);change=fn;}}};
  const c=vm.createContext({document:doc,navigator:{language:'en-GB'},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},MutationObserver:class{constructor(fn){mutate=fn;}observe(){}},render(){renders++;},syncDraft171(){drafts++;}});
  vm.runInContext(source,c);
  return {c,doc,node,selector:()=>selector,replace:()=>{selector={id:'mf-language',value:''};},mutate:()=>mutate([{type:'childList'}]),change:()=>change({target:selector}),renders:()=>renders,drafts:()=>drafts};
 }
 const a=mount();assert.equal(a.selector().value,'en');assert.equal(a.node.nodeValue,'Total debt');
 // Native input can change before the final change event; a mutation must not reset it.
 a.selector().value='ro';a.mutate();assert.equal(a.selector().value,'ro');a.change();
 assert.equal(a.doc.documentElement.lang,'ro');assert.equal(a.node.nodeValue,'Datorie totală');assert.equal(a.renders(),1);assert.equal(a.drafts(),1);
 assert.equal(store.get('mf.global.language.v1'),'ro');assert.equal(store.get('career'),'intact');
 a.replace();a.mutate();assert.equal(a.selector().value,'ro');
 const b=mount();assert.equal(b.selector().value,'ro');assert.equal(b.node.nodeValue,'Datorie totală');
 b.selector().value='en';b.change();assert.equal(b.node.nodeValue,'Total debt');assert.equal(b.renders(),1);
 assert.equal(mount().selector().value,'en');assert.equal(store.get('career'),'intact');
});
test('R15.1 newly covered labels and dynamic match controls are translated without changing names',()=>{
 const [a]=load('en','en');
 for(const [ro,en] of [['Datorie totală','Total debt'],['Salariu/săpt.','Wage/week'],['Cariere în Google Drive','Careers in Google Drive'],['Investiții în curs','Ongoing investments'],['Începe sezonul 12','Start season 12'],['Etapa 4 · mod interactiv','Matchday 4 · interactive mode'],['3 ani','3 years'],['România · Liga 3, sezonul 2, etapa 4 din 24','Romania · Division 3, season 2, matchday 4 of 24'],['Mediana loturilor','Median squad rating']]){
  assert.equal(a.translate(ro,'en'),en);assert.equal(a.translate(ro,'ro'),ro);
 }
 assert.equal(a.translate('FC Ștefan cel Mare'),'FC Ștefan cel Mare');
 assert.equal(a.setLanguage('invalid'),'en');
});

test('R15.2 cloud statuses, empty lists and dynamic editor labels round trip',()=>{
 const [a]=load('en','en');
 const cases=[['Niciun jucător afișat.','No players displayed.'],['Nu există editări.','No edits.'],['Sezon 4 · Doar local','Season 4 · Local only'],['Șterge copiile slotului 3','Delete copies of slot 3'],['S4 · etapa 17','S4 · matchday 17'],['2 modificări','2 changes'],['3 sloturi cloud pentru legături noi. Copiile și legăturile existente rămân accesibile și după revenirea la FREE.','3 cloud slots for new links. Existing copies and links remain accessible after returning to FREE.']];
 for(const [ro,en] of cases){assert.equal(a.translate(ro,'en'),en);assert.equal(a.translate(ro,'ro'),ro);}
 assert.equal(a.translate('FC Ștefan cel Mare'),'FC Ștefan cel Mare');
});
test('R15.2 cloud presentation nodes react to mutations and restore Romanian',()=>{
 const nodes=['Se sincronizează…','Sezon 4 · Doar local','Șterge copiile slotului 3'].map(nodeValue=>({nodeType:3,nodeValue}));let change,mutate;const selector={id:'mf-language',value:''};
 const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:()=>selector,querySelectorAll:q=>q.startsWith('[data-mf-cloud-status]')?nodes.map(n=>({childNodes:[n]})):[],addEventListener:(type,fn)=>{if(type==='change')change=fn;}};
 const c=vm.createContext({document:doc,navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){mutate=fn;}observe(){}}});vm.runInContext(source,c);
 assert.equal(nodes[0].nodeValue,'Syncing…');assert.equal(nodes[1].nodeValue,'Season 4 · Local only');assert.equal(nodes[2].nodeValue,'Delete copies of slot 3');
 nodes[0].nodeValue='Progres sincronizat.';mutate([{type:'characterData'}]);assert.equal(nodes[0].nodeValue,'Progress synced.');
 selector.value='ro';change({target:selector});assert.equal(nodes[0].nodeValue,'Progres sincronizat.');assert.equal(nodes[1].nodeValue,'Sezon 4 · Doar local');assert.equal(nodes[2].nodeValue,'Șterge copiile slotului 3');
});

test('R15.3 current live goals and set pieces preserve names, score and source',()=>{
 const [a]=load('en','en');
 const cases=[['12′ GOL! Ștefan Pop. 1–0','12′ GOAL! Ștefan Pop. 1–0'],['27′ GOL! Ștefan Pop din corner după pasa lui João Silva. 2–0','27′ GOAL! Ștefan Pop from a corner assisted by João Silva. 2–0'],['45′ Gol FC Viscri, Émile Laurent din lovitură liberă. 2–1','45′ Goal for FC Viscri, Émile Laurent from a free kick. 2–1'],['77′ GOL! Ștefan Pop din penalty. 3–1','77′ GOAL! Ștefan Pop from a penalty. 3–1']];
 for(const [ro,en] of cases){assert.equal(a.commentary(ro),en);assert.equal(a.commentary(ro,'ro'),ro);}
});
test('R15.3 financial and inbox templates retain amounts and user names',()=>{
 const [a]=load('en','en');
 const cases=[['Ștefan Pop a fost vândut la FC Viscri pentru 25.000 €.','Ștefan Pop was sold to FC Viscri for 25.000 €.'],['Academia are 6 juniori. Vezi-i în tab-ul Lot.','The academy has 6 youth players. View them in the Squad tab.'],['Ștefan Pop s-a refacut dupa accidentare.','Ștefan Pop recovered from injury.'],['S3, Transfer: Ștefan Pop','S3, Transfer: Ștefan Pop'],['S5, Rambursare credit stadion','S5, Stadium loan repayment'],['S2, Impozit pe profit (10%)','S2, Profit tax (10%)'],['Sezonul 3 · după etapa 4','Season 3 · after matchday 4'],['Sancțiune financiară: −3 puncte.','Financial penalty: −3 points.'],['Fereastra de transferuri s-a închis. Până la următoarea poți semna doar jucători liberi de contract.','The transfer window has closed. Until the next window, only free agents can be signed.']];
 for(const [ro,en] of cases){assert.equal(a.message(ro),en);assert.equal(a.message(ro,'ro'),ro);}
 assert.equal(a.message('FC Ștefan cel Mare'),'FC Ștefan cel Mare');
});
test('R15.3 message DOM nodes localize on update and restore original on switch',()=>{
 const node={nodeType:3,nodeValue:'S5, Rambursare credit stadion'};let change,mutate;const selector={id:'mf-language',value:''};
 const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:()=>selector,querySelectorAll:q=>q==='[data-mf-message]'?[{childNodes:[node]}]:[],addEventListener:(type,fn)=>{if(type==='change')change=fn;}};
 const c=vm.createContext({document:doc,navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){mutate=fn;}observe(){}}});vm.runInContext(source,c);
 assert.equal(node.nodeValue,'S5, Stadium loan repayment');node.nodeValue='S2, Impozit pe profit (10%)';mutate([{type:'characterData'}]);assert.equal(node.nodeValue,'S2, Profit tax (10%)');selector.value='ro';change({target:selector});assert.equal(node.nodeValue,'S2, Impozit pe profit (10%)');selector.value='en';change({target:selector});assert.equal(node.nodeValue,'S2, Profit tax (10%)');
});

test('R15.4 form labels and explicit attribute markers restore RO and do not touch input values',()=>{
 const attrs=new Map([['placeholder','Ex. sponsor, presing, academie'],['aria-label','Tip ofertă'],['title','Prețul biletului']]);
 const control={value:'Ștefan Pop',hasAttribute:k=>attrs.has(k),getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v)};
 const node={nodeType:3,nodeValue:'  Salariu / săpt. (€) '};const label={childNodes:[node],closest:()=>null,matches:()=>false};
 let change,mutate,options;const selector={id:'mf-language',value:''};
 const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:()=>selector,querySelectorAll:q=>q==='[data-mf-static]'?[label]:q.startsWith('[data-mf-translate-')?[control]:[],addEventListener:(type,fn)=>{if(type==='change')change=fn;}};
 const c=vm.createContext({document:doc,navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){mutate=fn;}observe(_,o){options=o;}}});vm.runInContext(source,c);
 assert.equal(node.nodeValue,'  Weekly wage (€) ');assert.equal(attrs.get('placeholder'),'E.g. sponsor, pressing, academy');assert.equal(attrs.get('aria-label'),'Offer type');assert.equal(attrs.get('title'),'Ticket price');assert.equal(control.value,'Ștefan Pop');assert.equal(options.attributes,true);
 attrs.set('title','Următorul meci');mutate([{type:'attributes'}]);assert.equal(attrs.get('title'),'Next match');
 selector.value='ro';change({target:selector});assert.equal(node.nodeValue,'  Salariu / săpt. (€) ');assert.equal(attrs.get('placeholder'),'Ex. sponsor, presing, academie');assert.equal(attrs.get('title'),'Următorul meci');assert.equal(control.value,'Ștefan Pop');
 selector.value='en';change({target:selector});assert.equal(attrs.get('title'),'Next match');
});
test('R15.4 reviewed form and accessibility literals have English translations',()=>{
 const [a]=load('en','en');let count=0;
 for(const file of ['../index.html','../start.html',...['engine','ui','club-hq','world-editor','mf-profile','mf-store','launch-hq'].map(x=>'../js/'+x+'.js')]){
  const text=readFileSync(new URL(file,import.meta.url),'utf8');
  for(const m of text.matchAll(/data-mf-translate-(placeholder|aria-label|title)\s+\1="([^"<>${}]+)"/g)){assert.notEqual(a.translate(m[2],'en'),m[2],`${file}: ${m[2]}`);assert.equal(a.translate(m[2],'ro'),m[2]);count++;}
 }assert.ok(count>=55);
});

test('R15.7 overlapping static and message selectors write once and stabilize',()=>{
 let writes=0, value='S5, Rambursare credit stadion', change, mutate;
 const node={nodeType:3,get nodeValue(){return value;},set nodeValue(v){writes++;value=v;}};
 const label={childNodes:[node],closest:()=>null,matches:()=>false};const selector={id:'mf-language',value:''};
 const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:()=>selector,querySelectorAll:q=>q==='[data-mf-static]'||q==='[data-mf-message]'?[label]:[],addEventListener:(type,fn)=>{if(type==='change')change=fn;}};
 const c=vm.createContext({document:doc,navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){mutate=fn;}observe(){}}});vm.runInContext(source,c);
 assert.equal(value,'S5, Stadium loan repayment');assert.equal(writes,1);
 for(let i=0;i<5;i++)mutate([{type:'characterData'}]);assert.equal(writes,1);
 selector.value='ro';change({target:selector});assert.equal(value,'S5, Rambursare credit stadion');assert.equal(writes,2);
 selector.value='en';change({target:selector});assert.equal(value,'S5, Stadium loan repayment');assert.equal(writes,3);
});

test('R15.8 observer skips stable translation records but scans external changes and new nodes',()=>{
 let scans=0,mutate,change;const node={nodeType:3,nodeValue:'Datorie totală'};
 const attrs=new Map([['title','Prețul biletului']]);const control={hasAttribute:k=>attrs.has(k),getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,v)};
 const label={childNodes:[node],closest:()=>null,matches:()=>false};const selector={id:'mf-language',value:''};
 const doc={readyState:'complete',documentElement:{lang:'ro'},body:{},getElementById:()=>selector,querySelectorAll:q=>{scans++;return q==='[data-mf-static]'?[label]:q==='[data-mf-translate-title]'?[control]:[];},addEventListener:(type,fn)=>{if(type==='change')change=fn;}};
 const c=vm.createContext({document:doc,navigator:{language:'en'},localStorage:{getItem:()=>null,setItem(){}},MutationObserver:class{constructor(fn){mutate=fn;}observe(){}}});vm.runInContext(source,c);
 assert.equal(node.nodeValue,'Total debt');assert.equal(attrs.get('title'),'Ticket price');const initial=scans;
 for(let i=0;i<100;i++)mutate([{type:'characterData',target:node},{type:'attributes',target:control,attributeName:'title'}]);assert.equal(scans,initial);
 node.nodeValue='Investiții în curs';mutate([{type:'characterData',target:node}]);assert.equal(node.nodeValue,'Ongoing investments');assert.ok(scans>initial);
 attrs.set('title','Următorul meci');mutate([{type:'attributes',target:control,attributeName:'title'}]);assert.equal(attrs.get('title'),'Next match');
 const prior=scans;mutate([{type:'childList',target:doc.body}]);assert.ok(scans>prior);
 selector.value='ro';change({target:selector});assert.equal(node.nodeValue,'Investiții în curs');assert.equal(attrs.get('title'),'Următorul meci');
});
