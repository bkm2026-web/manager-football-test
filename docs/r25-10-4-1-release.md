# Manager Football World — R25.10.4.1
## UI/UX Polish & Economic Unification

Candidat cumulativ nepublicat, derivat din arhiva completă R25.10.4. Un singur patch reunește observațiile din capturile Android și modificarea economică solicitată. Nu este o nouă etapă din cele zece milestone-uri Advanced originale. Nu s-au publicat fișiere și nu s-a făcut merge.

## 1. Interfață

- **Manage Career:** eliminată întreaga secțiune tehnică Advanced Modules, inclusiv contorul 0/9, pagina și cardurile modulelor. Activarea automată și preferințele individuale din motor rămân intacte. Rămân Rezumat, Stocare și Restaurare.
- **Scroll:** containere cu înălțime efectiv limitată, `min-height:0`, `overflow:auto`, gesturi tactile verticale și separarea scrollului de pagină. Market, Squad, clasament și meniurile lateral principal/secundar au fiecare propriul flux; paginile fără tabel din Market au un fallback de derulare. Headerul nu se deplasează când derulezi lista. În proba inițială Market la 732×292, lista avea 651 px într-o zonă de 227 px, fără overflow intern. În candidat, lista are 165 px vizibili și aproximativ 636 px conținut derulabil (datele din fixture, dimensiunile variază cu tema și filtrul).
- **Market:** navigarea existentă pe stânga, inclusiv Buget și reguli, Analiză, negocieri; filtrele relevante rămân în bara de sus. Meniul principal și cel secundar se restrâng independent, cu preferințe de prezentare separate. Fără copierea comenzilor sau adăugarea unui al doilea tabel.
- **Squad:** filtrul și ordonarea mutate în antet, lângă analiză și acțiunile lotului; eliminată coloana laterală dedicată numai acestor două controale. Profilurile existente rămân disponibile.
- **Club:** listă laterală cu Rezumat, Povestea clubului, Finanțe, Sponsori, Academia U20; Identitate și Campus deschid uneltele existente, cu spațiul lor integral. În rezumat, indicatorii sunt linii compacte, nu un nou set de carduri mari. Conținutul selectat ocupă zona din dreapta.
- **Analysis & Preparation:** cinci pagini inline pe stânga, conținutul selectat pe dreapta; Starting XI/formation păstrează editorul tactic complet. Calendar & competitions are șapte pagini inline, acțiunile de echipă din Squad au două. Se păstrează datele și formularele originale.
- **Temă:** selector propriu MFW compact cu două coloane, etichete și opțiune activă, toate cele opt teme; nu deschide selector Android nativ. Se păstrează RO/EN, cele șase monede, trei sloturi și artwork-ul Campus.
- Selecția paginii se reține la rerender; preferințele `mf.interface.sidebar.v1` (principal) și `mf.interface.section-sidebar.v1` (secundar) sunt locale, nu parte din salvarea carierei. Dialogurile originale sunt folosite pentru uneltele mari. Comenzile mutate păstrează delegarea și confirmarea; nu se fac tranzacții din simpla navigare.

## 2. Unificarea economică — domeniul efectiv

`js/r24-finance.js` furnizează termenii comuni și decontarea; `js/r24-market.js` păstrează evidența persistentă a cluburilor AI domestice. Nu mai există, după migrare, o formulă alternativă de venit periodic bazată doar pe rating sau o alocare anuală automată pentru aceste cluburi. Fiecare club are cash propriu și datorii, iar transferurile și salariile contractuale existente rămân reconciliabile. Nu se injectează bani ca funcție a soldului și nu se șterg datoriile vechi.

Pentru eșalonul `tier`, numărul de echipe `clubs`, factorul `max(0,4-tier)` și o scadență de 30 zile sportive:

```
central = 1400 + 25 * max(0, 14 - (clubs - 1)) + 125 * factor
operating = 1500 + 100 * factor + upkeep
paid = min(cash, billed + arrears)
newCash = cash - paid
newArrears = billed + arrears - paid
leaguePrize = 500 + 200 * (clubs - rank)
```

Regulile din R25.10.4 pentru manager nu sunt recalibrate. AI persistent folosește aceleași valori pentru distribuție, operare, ordinea de plată (operațiuni înainte de salarii), prețurile și contractele deja comune, și premiul după locul real din clasamentul domestic. La promovare sau retrogradare, condițiile viitoare folosesc apartenența reală la divizie; la replay, apartenența este cea arhivată. Venitul comercial AI este calculat din aceeași bază de suporteri, capacitate, bilet și sponsor local folosite de clubul managerului la înființare. În locul jurnalului detaliat de meciuri/evenimente comerciale ale managerului, AI repartizează în scadențe suma anuală estimată pentru meciurile acasă; totalul anual estimat se distribuie în numere întregi. Rezerva de cumpărare AI include două scadențe de cheltuieli și trei deficite estimate (cu marja unui salariu de până la 48 €), plus datoriile. Strategia de rezervă este specifică deciziei AI; managerul primește avertismente, nu o interdicție identică. Soldul disponibil rămâne plafonul de tranzacționare.

**Limită explicită a implementării:** paritatea formulelor de bază acoperă clubul utilizatorului și toate cluburile AI persistente din țara carierei, nu o contabilitate completă pentru fiecare club din lume. AI nu are încă un jurnal comercial dinamic, investiții autonome în stadion/personal sau contracte individuale de sponsorizare, deci `upkeep=0` pentru baza AI; soldurile inițiale istorice AI sunt păstrate, iar AI poate avea altă strategie. Pentru cluburile externe (roster/competiție proiectate), `C.clubView(...).economy` oferă `projectedBaseline` prin aceleași formule, fără sold, datorie ori istoric fictiv. Pentru AI domestic, `domesticAccount` returnează soldul și restanțele reale, plus proiecția scadenței; pentru manager, `userLedger` returnează soldul și restanțele reale. Nu s-a adăugat un card tehnic în UI. Aceasta este unificare de reguli și decontare domestică, nu finalizarea integrală a unei economii globale persistente, care necesită model separat de stocare, simulare și audit.

### Compatibilitate

`marketBasic.aiAccounts.unifiedFromDay` este ziua de activare. `operatingArrears` este un registru nou, inițial zero; nu anulează `arrears` salarial și nu schimbă soldul inițial. Rândurile lunare vechi `[wages, paidWages]` rămân identice; numai scadențele ulterioare markerului au `[wages, paidWages, paidOperations]`. Reconcilierea folosește aceleași funcții ca decontarea. `prepareAdvanced()` migrează automat la starea `ready` fără cupă deschisă, nu în meci sau raport. `mf-r25.10.4.1` semnalizează schema nouă, iar cititorul vechi o refuză explicit; nu poate aplica în tăcere formula veche. La simpla citire/export, starea veche este păstrată. Exportul unui backup înainte de prima continuare este recomandat. Registrele vechi rămân validate cu regulile istorice. Formulele motorului sportiv nu au fost modificate; schimbarea bugetelor poate influența legitim transferurile AI și rezultatele ulterioare.

## 3. QA executat pe candidat

| Verificare | Rezultat |
|---|---:|
| `npm test` | 176/176 funcționale; 4/4 grupe statice; 69 digesturi cache |
| Teste noi dedicate | 4/4 (decontare/corupere registru, migrare, prize/promovare, proiecții fără sold fictiv) |
| Restaurări istorice | 30/30, 10 arhive R25.1–R25.10 |
| Comenzi comparative cu R25.10.4 extras exact | 33 identice, inclusiv 2 scadențe istorice și reluare meci; migrare păstrează soldurile, salariile, istoricul și rezultatele |
| Matrice UI | 192 verificări: 8 teme × 2 limbi × 3 rezoluții × 4 ecrane (Market, Squad, Clasament, Club) |
| Grupe verificări UI | 21/21 |
| Derulare tactilă emulată | 5/5 zone, până la capăt și înapoi |
| Acțiuni mutate | 5/5: sponsor anulare/confirmare, Buget, Analiză, Starting XI |
| Erori JS în probele noi | 0 |

Rezoluții: 732×292, 844×390, 1366×768 pixeli CSS. Browser Chromium izolat, stocare sintetică, fără acces la rețea și fără service worker. Gesturile de derulare au fost transmise prin `Input.dispatchTouchEvent`, nu înlocuite de `scrollIntoView`. În testul Market, derularea efectivă a ajuns la 470/471 px și a revenit la 0; rail Market 230/230; Squad 512/512; Clasament 239/239; rail principal 147/147. Navigarea nu a schimbat octeții salvării. Confirmarea sponsorului a produs o singură revizie, iar anularea nu a produs nicio modificare. Selecția paginii a rămas activă după comandă. Cele trei teste din Audit IV actualizate reflectă noul envelope, domeniul erorii de validare și testarea explicită a formulei istorice AI. Nu sunt teste eliminate.

### Simulări economice efective

Opt sezoane candidat, 574 comenzi, 152 meciuri de campionat și 11 meciuri de cupă. Fiecare an trece prin validatorul complet și salvarea finală standard/compact este restaurată. Nu au fost ajustate manual soldurile sau scorurile.

| Carieră | Sezoane | Cluburi AI persistente | Luni decontate | Cash manager | Restanțe manager | Restanțe AI totale | Cash AI total |
|---|---:|---:|---:|---:|---:|---:|---:|
| AND, seed 42, steady | 5 | 18 | 60 | 76.000 € | 0 € | 0 € | 1.187.054 € |
| ROU, seed 73, prudent | 3 | 62 | 36 | 9.284 € | 0 € | 0 € | 4.308.445 € |

AI avea inițial 539.000 €, respectiv 2.718.000 € în total. Rezultatele nu demonstrează echilibru universal: cluburile AI nu au încă investiții și costuri dinamice suplimentare, iar acumularea cash necesită urmărire în simulări de lungă durată. Nu sunt repetate cele 100 de sezoane din R25.10.4 ca rezultate ale acestui patch. Testul de insuficiență de cash verifică decontarea comună și păstrarea stocului de datorii, nu pretinde o campanie AI în faliment efectiv. România a încheiat trei sezoane cu cash manager pozitiv, dar mult redus prin proiecte și achiziții. Acest patch nu garantează profit, nici paritate a costurilor facultative.

## 4. Reproducere și distribuție

```
npm run pwa:generate
npm test
npm run test:unification
npm run test:patch-browser
python3 scripts/check-r25-10-4-1-actions.py . /tmp/mfw-1041/actions.json
node scripts/check-r25-10-4-1-compat.mjs /path/to/exact/R25.10.4
node scripts/check-r25-10-1-compatibility.mjs /path/to/historical/archives
node scripts/check-r25-10-4-economy.mjs . AND 42 5 steady /tmp/mfw-1041/and
node scripts/check-r25-10-4-economy.mjs . ROU 73 3 prudent /tmp/mfw-1041/rou
```

Capturi și rezultate: `docs/r25-10-4-1-qa/`. `index.html` și `start.html` identice; inventarul PWA regenerat pentru `r11-3-r25.10.4.1`. Limitări: Android fizic și cota reală localStorage, instalarea/actualizarea PWA offline și Google Drive/OAuth nu sunt validate. Matricea verifică cele patru ecrane corectate, nu toate stările posibile ale jocului. Testul sponsor și comenzile de navigare nu substituie verificări pentru fiecare tranzacție posibilă. Nu s-a publicat candidatul. Urmează auditul final numai după retestare pe dispozitiv și evaluarea domeniului economic global încă neimplementat.

Arhiva păstrează toate cele 2 007 căi din baza R25.10.4; 1 983 fișiere identice  24 modificate și 22 adăugate (total 2 029). Inventar: `docs/r25-10-4-1-qa/source-preservation.json`.
