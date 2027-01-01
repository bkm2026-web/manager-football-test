# R24.7D.4 — Registration & Competition Rules (candidat, nepublicat)

**Bază exactă:** `MF-Football-World-R24.7D.3-Candidat.zip`, 1.237 fișiere, SHA-256 `bdcf7b615cb4d75975c83099e88ba5e4817b8462d808fd7bd84ca2f7d66e4d06`, CRC verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.7d4`. Arhivă, nu checkout Git. Nicio accesare a repository-ului live, a datelor reale sau a cloud-ului. Regulile numerice noi sunt propuneri tehnice fictive, nu regulamente reale ori aprobări ale proprietarului.

## 1. Înscriere competițională

- Competition/Competiție → Înscriere competițională → activare R24.7D.4 numai la început curat de sezon, `ready`, runda 0, fără cupă curentă și cu `marketTerms` activ. Export înainte de activare. Format portabil `mf-r24.7d4`; `registrationBasic.version=1`, `openingSeason`, `season`, liste independente, sancțiuni amânate și rezerve de împrumut. Fără migrare automată, fără schimbarea RNG, soldului sau lotului la activare. Restart păstrează opțiunea. Downgrade numai cu backup anterior activării, nu prin simpla revenire la stocare standard. Nu șterge datele site-ului.
- Lot manager 18–24; liste distincte pentru campionat (max. 24), cupa națională (22), cupe internaționale (20), fiecare cu minimum 18 și acoperire 2 GK / 6 DEF / 6 MID / 4 FWD. Limitele sunt alese pentru cele cinci formații Basic și regula actuală de indisponibilitate. Lista se editează în primele trei etape ale ferestrelor de început și mijloc de sezon, între meciuri. Transferurile scot plecările și completează acoperirea, apoi înscriu automat sosirile dacă există loc. La sezon nou listele se reconstruiesc, nu se păstrează arhivă completă a listelor/edițiilor per fereastră. Arhivele de rezultate și minute nu se rescriu. Nu există regulă homegrown, vârstă U21, liste A/B, înscriere separată pentru fiecare turneu internațional sau sistem configurabil per federație.
- `js/r24-calendar.js`, `js/r23-career.js`, `js/r24-core.js` separă lotul deținut de rosterul meciului. Jucătorii neînscriși rămân sub contract, antrenament și salariu; sunt excluși de la selecția XI și schimbări. Snapshotul de meci, restaurarea minutului 15, contabilitatea minutelor și arhiva cupelor respectă rosterul filtrat; în arhiva cupei apar și cei neînscriși cu zero minute. Vizualizarea listelor nu consumă RNG sau revizie. UI RO/EN cu checkbox, motiv de neeligibilitate, fereastră deschisă/închisă și briefing. `js/r23-match.js` adaugă doar `absentRoles` condițional: o restricție a unui neînscris contează în plafonul de incidente pe post. Nu se schimbă formulele de scor, calendarul, calificările sau clasamentele. În versiunile fără activare, câmpul nu apare.

## 2. Împrumut unilateral de ieșire

- Piață → Împrumuturi de ieșire: `market-loan`, `mode:'outbound'`, `out`, `clubId`, `quote`. Surplus permanent, jucător eligibil sub 36 ani, contract care continuă după sezon, fonduri suficiente la clubul AI. Clubul beneficiar din divizia activă acceptă doar dacă poate îmbunătăți același post. Taxa 10% din valoare se transferă o singură dată în registrul comun. Clubul beneficiar suportă salariul în modelul Basic (nu se facturează managerului, nici nu există registru salarial AI complet). Originalul contractului și profilul se păstrează; ID-ul rămâne unic. Un jucător AI înlocuit temporar este păstrat în `loanReserves`, nu transferat în pool și nu simulat cât este rezervă. Beneficiarul rămâne la 18 jucători activi. Locul pentru revenirea fotbalistului este rezervat din plafonul de 24; nu se poate vinde acoperirea permanentă sub 2/6/6/4.
- La rollover, fotbalistul revine la clubul managerului cu salariul și expirarea contractului original, dezvoltarea anuală și statisticile combinate; jucătorul AI rezervat revine în lotul său. `sizeAt`, validarea proprietății și ledgerul reconciliază tranzacțiile și slotul de revenire. Împrumuturile de intrare și reciproce existente rămân. Fără recall, prelungire, contracte/negocieri AI persistente, împrumuturi în ligi inactive sau simulare globală. Nu se schimbă taxa existentă de împrumut, rezerva 1.500 EUR ori regulile de revânzare a liberilor.

## 3. Continuitatea sancțiunilor — politică provizorie

Pentru jucătorii reali mutați înapoi la club la rollover, sancțiunile neexecutate nu mai sunt resetate când ediția este activă. Accidentările respectă ziua absolută; înlocuitorul AI temporar din pool pentru împrumutul de intrare rămâne o excepție la resetare. Pentru a păstra invariantul vechi de maximum o restricție activă per post, dacă revenirea creează două restricții, se păstrează accidentarea activă ori primul ID sortat, iar sancțiunile celorlalți se pun în `deferred` pe competiție. Când postul nu mai are altă restricție, se activează următoarea sancțiune în ordine deterministă. Două suspendări de campionat suprapuse au fost păstrate și executate succesiv în fixture; revenirea împrumutului de intrare a păstrat suspendarea. O sancțiune amânată nu este încă în vigoare: fotbalistul poate juca până la activare dacă este altfel eligibil. Restricțiile unui jucător neînscris ori într-o competiție fără meciuri pot întârzia serviciul cozii. Nu se amână accidentări: două accidentări active simultane la același post la revenire produc refuzul tranzacției `registrationInjuryConflict`, caz rar neprobat natural; necesită redesign al eligibilității înainte de acceptanță completă. Nu există acumulare galbene, reguli disciplinare reale sau simulare a executării sancțiunilor în toate ligile inactive. Nu declara B05/B25/B26 complete.

## 4. Simulări naturale

3 cariere × 5 sezoane, comenzi publice, fără editarea scorurilor, loturilor, soldurilor sau contractelor. Sponsor local, reînnoiri, rotația formațiilor, delegare, cumpărări/liberi/vânzări, împrumuturi și înscrieri la ferestre. 1.459 comenzi, 117 tranzacții (7 cumpărări, 30 liberi, 22 vânzări, 28 împrumuturi de ieșire, 15 de intrare și 15 reciproce), 30 schimburi AI-AI, 260 restaurări minut 15, 30 verificări anuale standard/compact + 3 finale. Toate 28 de împrumuturi de ieșire au revenit cu salariu/scadență originală; 15 de intrare au revenit, cu mărimea lotului corectă și zero rezerve de împrumut rămase la rollover. La fiecare checkpoint: ID-uri unice inclusiv rezervele, lot valid, liste valide, sold și fonduri AI reconciliate. 25 prezențe ale unor sancțiuni păstrate la rollover (nu jucători unici); nu toate combinațiile de sancțiuni au apărut natural.

| Carieră | Ediție | S1 EUR | S2 EUR | S3 EUR | S4 EUR | S5 EUR | Out / In |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| AND 2026 | standard | 46.892 | 67.434 | 101.716 | 125.978 | 150.425 | 9 / 5 |
| GIB 17 | calibrată | 47.721 | 57.479 | 83.034 | 105.008 | 127.967 | 9 / 5 |
| CAN 42 | calibrată | 49.207 | 58.127 | 88.551 | 114.597 | 132.171 | 10 / 5 |

Soldurile excedentare persistă și nu sunt un rezultat de calibrare A/B. Loturi la final de sezon 22–23 în aceste scenarii; testul unitar demonstrează plafonul 24. Nu restanțe salariale la checkpoint-urile anuale. Dimensiuni finale standard/compact în bytes: AND 382.934/177.646; GIB 352.808/164.314; CAN 335.684/158.826. Nu măsurare quota reală.

## 5. Dovezi și reproducere

Node 22.16.0. Static 419/419, 291 teste unitare distincte (280 anterioare + 11 noi). Teste cu fixture: înscriere separată, limite/ferestre, refuz XI/sub neînscris, cupă, restaurare, restricție pe post neînscris, împrumut și revenire, cote și retry, sancțiuni suprapuse, validare împotriva modificărilor. Prima regresie a avut șase eșecuri offline din cauza hash-urilor neregenerate după o corecție UI; regenerare și rerulare pe candidat. 2.482 comenzi identice byte cu arhiva R24.7D.3 în 30 trasee (3 asociații × 10 ediții anterioare, câte un sezon), inclusiv formatul compact și respingerea formatului nou de motorul vechi. 12 fișiere protejate identice byte; kernel-ul modificat doar în scope-ul eligibilității. 8/8 upgrade VM pe inventarele reale (59→59 assets), 8/8 Chromium izolat la 390 px, zero erori de pagină, click-uri reale, paritate Node, opt-in anulare/eroare quota simulată/retry, liste, împrumut, compact, minut 15→30, RO/EN, restart și alt slot intact. Assets injectate, fără CSP/HTTP/PWA reală sau Drive; screenshotul ilustrează DOM izolat, nu telefon fizic.

```sh
npm run pwa:generate
npm run check:static
npm run test:r247d4
node --test tests/r23*.test.mjs tests/r24*.test.mjs tests/global-offline.test.mjs tests/r19-codec.test.mjs tests/r22-localization.test.mjs
node scripts/check-r247d4-compat.mjs /cale/catre/R24.7D.3 docs/r247d4-qa/compat.json
node scripts/check-r247d4-upgrade.mjs /cale/catre/R24.7D.3 docs/r247d4-qa/upgrade.json
node scripts/check-r247d4-long.mjs docs/r247d4-qa/AND-active.json AND 2026 5 standard active terms
node scripts/check-r247d4-long.mjs docs/r247d4-qa/GIB-active.json GIB 17 5 calibrated active terms
node scripts/check-r247d4-long.mjs docs/r247d4-qa/CAN-active.json CAN 42 5 calibrated active terms
python scripts/check-r247d4-browser-isolated.py . docs/r247d4-qa/browser.json
```

## 6. Gate următor

Audit Basic 1.2 rămâne 17 D / 27 P / 2 N; O01–O12 nevalidate. R24.8 = audit și gate de acceptanță, nu declarație automată de Basic complet. Priorități: decizie proprietar asupra limitelor și politicii de sancțiuni (inclusiv conflict de două accidentări), continuitate AI și contracte, calibrare economie, verificare reală a tuturor formatelor și CI Node24/migrări Git, staging pe origine separată, PWA update/offline/rollback, quota reală și telefon fizic, Drive clasic autorizat, feedback voluntar. Nu adăuga Advanced sau online înainte de decizia asupra Basic. Nicio publicare sau merge fără acord.
