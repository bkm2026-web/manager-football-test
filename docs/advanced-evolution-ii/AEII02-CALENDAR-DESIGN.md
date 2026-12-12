# AEII-02 — Calendar & Sporting Time Advanced / proiect de contract

Status DESIGN ONLY, fără runtime schimbat. Dependență AEII-01 OPEN. Acest document pregătește implementarea fără a declara acceptarea baseline-ului.

## 1. Puncte de integrare constatate în surse

Bază citită: 23ed6ae3f998a58675ec30c9f3e889f2726a5927; runtime HOTFIX6 identic cu Test 3786990485dad095a5a1e379dee6ce1657613abf.

- `r24-calendar.js`: SEASON_DAYS=365; leagueDay derivează ziua din rundă și leagueStep; cupDate rezervă ferestre după leagueLastDay, exceptând supercupa națională în ziua 1. cupSlot: national 0..2, continental 3..9, super 10, intercontinental 11..13, club-world 14..20. Păstrează regulile actuale pentru edițiile istorice.
- `clock(s)` alege între cupa curentă și rundă de ligă. Acesta nu este încă un ceas independent. Nu poate fi folosit neschimbat pentru revenirea la ligă între rundele unei cupe.
- `r23-career.js`: cupCommand permite cupa după faza league complete, exceptând national-super; world.current deține o singură cupă activă. cupRound, cupResult, setupMatch și settle folosesc datele furnizate de B.cupDay/B.leagueDay. Nu duplicăm motorul.
- După comanda sportivă: H.advance, academyAdvance, Q.advance, F.advance, T.advanceAccounts, T.advanceEvolution, managementAdvance și validare. T.aiWindow și T.syncContracts sunt legate de next. Înainte de schimbarea timpului trebuie verificată ordinea tuturor efectelor, inclusiv sealContinentalBackground/sealEuropeanSuper/sealGlobalBackground.
- `r24-finance.js`: F.advance folosește intervalul (before.day,after.day]; finance.throughDay trebuie să fie egal cu clock.day; registru cu ID-uri unice.
- `r24-club.js`: proiecte, contracte staff, sponsori și întreținere dependente de intervalul clock(before),clock(after).
- `r24-squad.js`: advanceTrainingEvolution, Q.advance și bill depind de timp și componența lotului.
- `r24-market.js`: ferestre dependente de rundă, oferte cu expirare la zi, advanceAccounts decontează periodic; schimbarea calendarului nu trebuie să schimbe implicit politica economică sau eligibilitatea.
- `r24-core.js`: command intent/revision/facts și fixtureRef; sesiunea are receipts numai în memorie, nu garanție persistentă exactly-once.

## 2. Ordinea livrărilor interne (după acceptare AEII-01)

### 02A — Planner pur, înainte de integrare
Construiește un plan determinist pentru sezonul nou, cu regulile MFW existente. Nu adaugă meciuri sau schimbă calificări. Planul conține zile absolute, tip de competiție, rundă, ID stabil de slot și dependențe de rezultat. Rezervă supercupa națională ziua 1 unde se aplică și începe liga în ziua 6 conform politicii actuale. Intercalează ferestrele naționale/continentale/globale cu liga, cu minimum 3 zile între ferestrele seniorilor care se pot suprapune pentru același club; păstrează ordinele de calificare. Distinge rezervat/confirmat/jucat; un bye nu este meci și nu consumă sancțiune. Nu atribui adversar înainte de tragerea/rezultatul autoritar. Dacă nu există plan valid, respinge explicit, fără mutație.
Teste: toate cele 174 divizii x cu/fără founder = 348 combinații, ediție normală și mondială; monotonicitate, limite [1,365], unicitate, dependențe, rest minim, determinism. Include variante de ligă impară și calificări necunoscute. Comparație cu date istorice, fără modificare a fixture-urilor.

### 02B — Ceas și evenimente autoritare
Adaugă starea minimă versionată doar la rollover eligibil: marker de politică, cursor/zi confirmată și plan determinist sau referință suficientă pentru reproducerea lui. Specificația exactă a schemei se decide după 02A și auditul codec/validate. Nu modifica zilele vechi prin reinterpretarea markerului calendarGovernanceFromSeason. Păstrează funcțiile B.clock/B.leagueDay/B.cupDate ca interfețe compatibile, cu ramură legacy pentru ediții neadoptate. O singură funcție de avans procesează intervalul și refuză regresul datei. Evenimentul are identitate stabilă (sezon, tip, slot, entitate), fără wall-clock sau ID temporar de click.

### 02C — Cup state, liga și programul real
Separă progresul tabloului fiecărei competiții de selecția meciului activ, folosind structurile canonice de cupe și rezultate existente. O singură partidă live/report a managerului la un moment dat. Un tablou în curs poate fi reluat la următoarea fereastră după rundele de ligă, fără a-l marca drept finalizat. Nu crea un al doilea registru de rezultate. Meciurile AI și U20 păstrează motorul și sursa actuale; AI–AI trebuie procesate la momentul corect, nu sigilate prematur. Nu modifica calificările sau cotele din etapele .30–.33.

### 02D — Dispecer și integrare cumulativă
Proiectează, validează și îngheață ordinea efectelor din aceeași zi înainte de activare. Propunere de lucru, nu politică adoptată: închiderea evenimentelor anterioare, scadențe/proiecte și disponibilitate la începutul zilei conform termenilor actuali, pregătirea fixture-ului, simulare, settlement, rezultat și post-match. Clarifică separat plățile scadente exact în ziua meciului, expirarea ofertelor/împrumuturilor, recuperarea și grantul de sezon prin comparații cu contractele actuale. Un eveniment nu poate fi executat de două ori după reload/retry; CAS/revizie plus identitatea efectului persistent. Avansul în mai mulți pași versus avansul echivalent produce aceleași obligații și rezultate unde nu intervin decizii. Fiziologia zilnică nouă este AEII-07, nu introdusă implicit în 02.

### 02E — UI, migrare și acceptare
Calendar unic cu program confirmat/rezervat, următoarea acțiune, zile până la meci/scadențe și rezultat. Nu adăuga subpagini fără scop. MFW landscape only, RO/EN, 8 teme, fără vizualizări care scriu salvarea. Migrare la rollover sigur, format versionat numai dacă schema o cere, refuz explicit versiuni incompatibile, export/restore și rollback pe profil separat. Păstrează zile, rezultate, trofee, contracte și sume istorice. Teste naturale AND/ROU și o ligă impară sau mare; cupa națională, toate nivelurile continentale, ciclul mondial, suspendări distincte, meci live vs full, cupă întreruptă/continuată, fixture AI și juniori, perioade financiare, proiecte, negocieri, restore în mijloc de sezon și rollover. Măsoară S10/S25/S50 înainte/după.

## 3. Criteriul de GO pentru implementare
02A poate fi proiectat pe hârtie acum; codul și activarea noului calendar încep doar după acceptarea AEII-01 conform ROADMAP. Nu folosi un patch vizual ca înlocuitor de mecanică. Nu modifica Test, producție sau schema de salvare prin acest document.

## 4. Checkpoint de pregătire executabilă izolată
Fundația automată a trecut, dar gate-ul complet AEII-01 rămâne OPEN. Pentru a avansa proiectarea fără modificări sportive, există o implementare experimentală exclusiv în `scripts/lib/aeii02-planner.mjs` (nu este importată de runtime), plus teste. Aceasta este o alegere de implementare a designului, nu GO de integrare și nu închide 02A. Nicio derogare de la gate-ul de mai sus pentru codul runtime. National 3, continental 7 și super 1 sunt ferestre intercalate în ligă; intercontinental 3 și mondial 7 (unde se aplică) după ligă. Procentele de inserție 12/20/28/34/42/50/58/66/74/82/90 sunt propunerea tehnică testată, nu regulament aprobat. Gap minim 3 zile, preferință 7 între două etape de ligă, 3/4 în jurul cupelor; distribuție deterministă a zilelor suplimentare. Datele istorice rămân neschimbate. Vezi RAPORT-AEII02A.md pentru rezultate și limite.

## 5. Reducer de ceas experimental (02B)
`scripts/lib/aeii02-clock.mjs` este un model executabil QA, nu ceas autoritar al carierei. State propus minim: version, planKey, day, cursor, revision. Planul se regenerează determinist; ziua 0 este numai frontiera de inițializare a reducerului, nu o zi sportivă prezentată utilizatorului. O comandă advance se oprește la următoarea fereastră nerezolvată, emite day.opened pentru fiecare zi nouă și window.due la atingerea ferestrei. Acknowledge consumă numai fereastra curentă și cere o referință furnizată de adaptorul autoritar. Nu simulează și nu validează rezultatul sportiv din acea referință; testele folosesc referințe sintetice QA. Stare/revizie validate, comenzi stale respinse, no-op fără evenimente. Nicio stocare sau efect secundar. Evenimentele trebuie ulterior namespaced per carieră/world, iar confirmarea de rezultat, obligațiile, starea ceasului și revizia trebuie comise atomic de orchestratorul existent, cu refuz la retry/stale. Nu pretinde exactly-once persistent înainte de aceste probe. Nu înlocui calendarul istoric și nu implementa încă migrarea. Vezi RAPORT-AEII02B.md.
