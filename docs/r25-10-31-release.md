# R25.10.31 — Continental Competition Governance

**Status: PASS local; HOLD publicare și merge.**

Bază exactă: `MF-Football-World-R25.10.30-Repo-Complet.zip`, 126.865.319 bytes, SHA-256 `7bc43ec4f035822cd41b8a829c17f1f6a75d100e3d8707d91d597a61156e34f9`, 4.421 fișiere. Motorul unic `js/r23-match.js` și codec-ul `js/r24-save-codec.js` sunt identice octet cu octet. Nu există un motor alternativ, un calendar independent sau un selector de reguli pentru utilizator.

## 1. Reguli sportive active

- Calificarea pentru ediția continentală S+1 se bazează pe clasamentele finale și, unde este implementată, Cupa Națională din sezonul S. Pentru asociația europeană a carierei se păstrează ruta prin cupă din .30, inclusiv clubul dintr-o divizie inferioară și redistribuirea locurilor în cazul suprapunerilor. Asociațiile străine inactive și cele extraeuropene folosesc cotele D1 existente, deoarece nu există încă o arhivă completă a cupelor lor naționale. Nu sunt inventați câștigători ai cupelor externe.
- Toate cluburile eligibile intră în tabloul continental. Nicio calificare confirmată nu este anulată de o selecție aleatorie premergătoare turneului. Păstrăm dimensiunile cotelor MFW, nu reproducem integral regulamentele confederațiilor reale.

| Regiune | Competiție | Asociații în regiune | Participanți | Meciuri | Acces direct preliminar |
|---|---|---:|---:|---:|---:|
| EU | Liga de Elită | 54 | 92 | 91 | 36 |
| EU | Cupa Federațiilor | 54 | 92 | 91 | 36 |
| EU | Cupa Orizont | 54 | 92 | 91 | 36 |
| SA | Principală | 5 | 10 | 9 | 6 |
| NA | Principală | 5 | 8 | 7 | 0 |
| AF | Principală | 5 | 10 | 9 | 6 |
| AS | Principală | 5 | 10 | 9 | 6 |
| OC | Principală | 5 | 7 | 6 | 1 |
| Total | 8 competiții | 79 distincte | 321 | 313 | 127 |

Regiunile urmează catalogul MFW existent, inclusiv asocierea AUS cu OC; nu reprezintă o actualizare a afilierilor reale. Tragerea deterministă distribuie egal șansa de acces direct. Pentru n=92, 56 de cluburi joacă 28 de meciuri preliminare, 36 trec direct, apoi 64/32/16/8/4/2. Fiecare turneu are n−1 meciuri efective. Fără scoruri, minute, bonusuri sau înregistrări de meci inventate pentru bye. Un singur meci neutru, 90 de minute și penalty-uri la egalitate. Nu există încă fază de ligă, capi de serie sau restricții de tragere pe țări.

## 2. Integrare în carieră și calendar

`continentalGovernanceFromSeason` se adoptă automat prin `commandCurrent` la rollover după un sezon cu guvernanță domestică activă. Format: `mf-r25.10.31`. Se păstrează citirea vechilor formate, istoricul și meciurile deja începute. Sezonul de tranziție poate utiliza clasamentul aceleiași ediții de două ori (ultima calificare veche și prima calificare nouă); nu rescriem rezultatele vechi. Cotele provin din arhiva D1 autoritară, nu din clasamentul live. Turneul calificat trebuie terminat înainte de rollover, inclusiv partidele AI rămase după eliminarea managerului.

Calendarul rămâne același sistem de 365 de zile. Supercupa Națională: ziua 1, ligă și U20 din ziua 6. După ultima etapă, prima fereastră la +4 zile; Cupa Națională ocupă ferestrele 0–2, turneele continentale 3–9, Supercupa Europei 10, turneul mondial vechi 11–13. Un turneu regional mai scurt nu umple artificial ferestrele rămase. Datele istorice anterioare .31 păstrează pasul vechi; `r24-club.js` validează evenimentele la datele versiunii respective. Programul managerului și proiectarea zilelor din Competition Center folosesc aceeași convenție, fără suprapuneri. Acest calendar rămâne post-campionat; nu simulează încă competițiile continentale în paralel cu etapele ligii.

Toate celelalte turnee continentale sunt simulate integral la închiderea Cupei Naționale, prin `cupRound` și motorul unificat, cu loturi reale/proiectate conform carierei și cu un context scratch de disponibilitate. Rezultatele canonice sunt păstrate în `world.continentalRecords`. Nu se avansează ceasul carierei pentru simulările AI și nu se introduc tranzacții financiare fictive pentru manager. Rezultatele AI pot fi vizibile înaintea datei virtuale a meciului; acesta este un compromis de sincronizare și performanță, nu un calendar live complet. Supercupa Europei AI–AI este simulată după disponibilitatea ambilor câștigători; dacă managerul câștigă Liga de Elită sau Cupa Federațiilor, joacă Supercupa existentă contra câștigătorului canonic. Turneul mondial existent de 8 cluburi, atunci când managerul este eligibil, reutilizează înregistrările continentale canonice, fără retragere. Competițiile secundare și supercupele din afara Europei nu sunt inventate: catalogul actual are acolo câte o competiție principală.

## 3. Competition Center

- Clasament/Tablou și Meciuri: tururi, rezultate reale, penaltiuri, câștigători, accesuri directe distincte și paginare pe rundă pentru tablourile mari. Edițiile și proveniența rezultatelor sunt afișate separat.
- Calificări: lista cluburilor confirmate pe asociație, ediția sursă S → S+1, numărul de locuri reale din regiune, ruta națională prin cupă. Supercupa Europei indică sursa trofeelor din aceeași ediție.
- Istoric, participanți, statistici colective și date individuale disponibile ale clubului managerului. Nu sunt calculate retrospectiv statistici individuale pentru toate cluburile AI. RO/EN, opt teme, flux compact landscape.

## 4. Validare executată

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională / static | 276/276 · 4/4 |
| Teste dedicate noi (incluse în regresie) | 4/4 |
| Comenzi comparative cu arhiva exactă .30 | 166/166 |
| Stări identice înaintea adoptării | 168/168 |
| Restaurări standard/compact | 336/336 |
| Continuări exacte ale meciurilor vechi | 4/4 |
| Adoptări sigure + refuz citire .31 în .30 | 2/2 + 2/2 |
| Chromium: grupe / geometrii / teme | 26/26 · 18/18 · 8/8 |
| Service Worker VM | 11/11 |

Cazurile persistente principale: două sezoane AND și două CAN, 306 meciuri de campionat seniori și 306 U20; loturi QA întărite la 90 atribute și potențial 95, nu eșantioane de echilibru. În AND S2, clubul intră în Cupa Federațiilor pe baza Cupei Naționale S1, joacă 2 partide, apoi turneul continuă până la final (91 meciuri, câștigător ESP:1:3). Compararea live/rapid a unei partide folosește aceeași stare completă, în afara reviziei. În CAN S2, campionul din sezonul anterior câștigă competiția regională de 8 cluburi, apoi turneul mondial existent de 8 cluburi. Cele cinci surse continentale externe ale acelui mondial sunt identice cu înregistrările canonice. Pentru fiecare dintre cele două sezoane guvernate, cele 8 turnee însumează 313 meciuri, plus Supercupa Europei AI (1); total 628 meciuri continentale și Supercupe Europene în cele două ediții S2. Aceste totaluri nu includ cupele de tranziție S1, meciurile mondiale sau naționale. La S3, salvarea AND măsoară 597.903 bytes standard și 233.514 compact; CAN 477.128 și 199.410. Nu extrapolăm această creștere pe 50 de sezoane.

Testele dedicate verifică toate cele 321 locuri, unicitatea cluburilor și acoperirea celor 79 de asociații, dimensiunea tablourilor, respingerea unei arhive incomplete, înghețarea eligibilității în timpul ligii, obligativitatea finalizării competiției, paritatea live/rapid și restaurarea. Testele .30 existente acoperă în continuare traseul domestic. Retestarea după schimbarea formatului .31 a necesitat actualizarea unei așteptări de test din .25; prima regresie a trecut 271/272. O eroare de validare a metadatelor câștigătorilor Supercupei și o eroare în helperul nou de test au fost corectate; logurile sunt păstrate. Testele Chromium folosesc resurse injectate local și stocare sintetică, nu PWA instalată. Nu au scris în sloturi în timpul navigării. Capturile sunt probe UI reale.

### Reproducere

```sh
npm test
MFW131_QA=/tmp/mfw131/fixtures node --test tests/basic-current-continental-governance.test.mjs
node scripts/check-r25-10-31-compat.mjs /path/to/MF-Football-World-R25.10.30-Repo-Complet.zip /tmp/mfw131/compat
node scripts/check-r25-10-30-career.cjs CAN 42 strong 2 /tmp/mfw131/careers
python3 scripts/check-r25-10-31-browser.py . /tmp/mfw131/browser/report.json /tmp/mfw131/fixtures
node scripts/check-r25-10-6-worker.mjs /path/to/extracted-r25.10.30 .
```

Dovezi: `docs/r25-10-31-qa/`. Testul Service Worker VM verifică actualizare, cache coerent și rollback, nu performanță sau instalare reală. Inventarul web rămâne 72 de resurse. Codul motorului și codec-ul nu au fost schimbate.

## 5. Limite și predare

- Cupele naționale păstrează formatul simplificat de 8 cluburi. Nu există încă un calendar continental desfășurat în paralel cu liga sau calificări matematice live; faza de ligă și capii de serie rămân de proiectat. Cupa Intercontinentală anuală și Mondialul Cluburilor la patru sezoane sunt încă în proiect. Nu există supercupe fictive pentru continente fără a doua competiție în catalog.
- Simulările tuturor turneelor AI într-o singură comandă și creșterea arhivei pot afecta latența și cota de stocare pe telefon. Acestea trebuie măsurate în PWA reală; nu au fost validate pe Android fizic. Salvările de 20/50 de sezoane nu au fost rulate din nou cu noul format .31. Testarea browserului este locală, nu HTTPS real. Mecanica de arhivare AI nu gestionează o economie globală persistentă; loturile externe rămân proiectate.
- Export JSON pentru fiecare slot înaintea actualizării. Rollback: arhiva .30 și backup-ul de dinaintea migrării, deoarece cititorul .30 refuză formatul .31. Codex trebuie să primească repository-ul complet, nu staging-ul. Nu se face publicare sau merge fără aprobarea proprietarului.

**NEXT R25.10.32 — Global Club Competitions:** Intercontinentală anuală, Campionatul Mondial al Cluburilor (32 de cluburi la patru sezoane), cote și clasament multianual bazate pe înregistrările continentale canonice, migrare și calendar. Un singur motor, o singură carieră, fără variante selectabile.
