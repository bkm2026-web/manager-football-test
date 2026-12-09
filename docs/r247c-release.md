# R24.7C - Sports & Financial Balance (candidat, nepublicat)

**Baza exacta:** `MF-Football-World-R24.7B-Candidat.zip`, SHA-256 `2daebdbc3fe6502cbfc03a48808bd749f3558bd02f16c851cdb2a8b858e70c6a`. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.7c`. ZIP de lucru, nu checkout Git. Nicio conectare la repo live sau la cariere reale. Regulile experimentale sunt parametri propusi in acest increment, nu aprobati de proprietar si nu calibrare pe fotbal real.

## Decizie de implementare si protectia salvarilor

- La fondarea unei cariere noi, selector RO/EN: Basic standard (R24.6, implicit) sau Basic echilibrat experimental (R24.7C). A doua optiune fixeaza `balanceVersion:1` si formatul `mf-r24.7c`. Nu se convertesc cariere existente si nu exista comanda de schimbare a editiei. Regulile sunt conservate la restart. Antetul carierei si administrarea afiseaza editia/avertismentul de compatibilitate. Cele cinci taburi raman.
- `js/r23-match.js`: pentru meciurile editiei noi (liga inclusiv AI-AI, meciuri de cupa simulate de acelasi nucleu; simularile externe bazate doar pe rating raman neschimbate), avantajul teritorial este temperat prin numitor 180 -> 210, diferenta constructie/aparare 110 -> 140, sansa de baza la sut .14 -> .13, termenii finalizare/aparare 420 -> 520, pasator 650 -> 750, efectul portarului 120 -> 150. Se pastreaza incidenta, energia, forma, planul, spatiul pentru joc direct, eligibilitatea, RNG determinist si pasul 15 minute. xG pentru editia noua reprezinta probabilitatea modelata de gol inclusiv portarul, rotunjita la 3 zecimale, inclusiv faze fixe; nu este model statistic extern. Fazele fixe nu isi schimba probabilitatea de gol. Nu se modifica formula veche. Meciurile noi au acelasi marcaj ca starea carierei; validatorul respinge versiuni necunoscute si nepotriviri, inclusiv in cupa.
- `js/r24-finance.js`: venitul periodic 2000 -> 1500 EUR per 30 zile, costul operational 1500 neschimbat, deci subventia nu mai creeaza automat surplus de 500 EUR/scadenta in editia noua. Costul este acoperit chiar la sold zero; salariile sunt platite din disponibil conform regulilor existente si restantele raman explicite. Prognoza si validarea registrului folosesc aceeasi editie.
- `js/r24-club.js`: pret modelat bilet 4 -> 3 EUR in editia noua. Venitul si reconstructia istorica raman legate de suporteri/capacitate, fara injectii de numerar, taxe retrospective, reducerea contractelor active sau o a doua contabilitate. Rezerva 1500 EUR, lotul fix 18, costurile investitiilor si piata neschimbate.
- `js/r23-career.js`, `js/r23-slots.js`, `js/r23-manager-ui.js`: editie noua explicita, marker persistent, format distinct, restart si export pastrate. R24.7B poate citi exporturile standard ale carierelor necalibrate; nu poate citi `mf-r24.7c` nici in anvelopa compacta, nici dupa revenirea la stocare standard. Pastrati exportul nou pentru R24.7C sau ulterior compatibil si un backup vechi pentru rollback. Nu stergeti datele site-ului; nu rescrieti formatul manual. Cheile celor trei sloturi, codec-ul `mfw-local-lz1`, exportul portabil si R22/Drive/OAuth raman. 14 fisiere protejate identice byte cu baza, vezi `protected.json`.

## Laborator sportiv pereche

`docs/r247c-qa/sports.json`: exact kernel R24.7B fata de kernel R24.7C, 32 scenarii (7 profiluri/planuri + 25 perechi de formatii), 160 seed-uri comune per scenariu, loturi sintetice 18, incidente Basic. 5120 meciuri per editie, 10240 simulari total. Indicatori: goluri gazde/oaspeti per meci, PPM gazde, energie. Fara date reale.

| Scenariu | R24.7B goluri H/A | R24.7C goluri H/A | R24.7B / R24.7C puncte gazde |
|---|---:|---:|---:|
| Loturi egale 60 | 1.72 / 1.39 | 1.64 / 1.34 | 1.70 / 1.63 |
| Puternic 72 vs 48 | 4.73 / 0.33 | 3.81 / 0.47 | 2.92 / 2.83 |
| Slab 48 vs 72 | 0.43 / 4.39 | 0.54 / 3.52 | 0.06 / 0.14 |
| Direct, adversar linie inalta | 2.08 / 1.41 | 1.98 / 1.39 | 1.87 / 1.84 |
| Direct, adversar linie joasa | 1.46 / 1.46 | 1.38 / 1.38 | 1.41 / 1.36 |

Puncte medii gazde pe toate 25 perechi, in editia noua: 4-3-3 1.565; 4-4-2 1.56625; 4-5-1 1.5225; 3-5-2 1.500; 5-3-2 1.5725. Plaja nu demonstreaza lipsa unei tactici dominante in toate loturile. Presing intens vs redus pe lot obosit: energie medie finala 70.42 vs 84.68; PPM 1.51 vs 1.49. Avantajul valoric ramane, dar diferenta scorului este redusa. xG total in scenariul egal: 3.54 -> 3.13, goluri observate 3.11 -> 2.98; nu este predictie validata pe meciuri reale. Tactici si strategii de transfer mai variate, validare cu oameni si echilibrul AI global raman deschise.

## Cariere naturale (comenzi existente)

A/B, aceleasi seed-uri si strategie; traiectoriile pot diverge prin rezultat, investitii si promovari, deci efectele financiare si sportive nu sunt izolate cauzal. Strategia balanced = sponsor local, investitii accesibile stadion/academie (la S1 si pregatire/antrenor), reinnoiri colective la fiecare al doilea sezon; passive = fara sponsor, investitii, reinnoiri. Niciuna nu face transferuri. Verificare registru, identitati, calendar, istoric, round-trip la fiecare sezon.

| Cariera | Sezoane | Sold standard EUR | Sold calibrat EUR | Loc standard / calibrat in ultimul sezon |
|---|---:|---:|---:|---:|
| AND 2026 pasiva | 10 | 138774 | 78684 | 7 / 4 |
| GIB 17 pasiva | 10 | 150022 | 82661 | 10 / 6 |
| AND 2026 investitii | 10 | 152527 | 100811 | 5 / 10 |
| CAN 42 investitii | 5 | 26084 | 13671 | 8 / 8 |

Primele trei comparatii standard reproduc soldurile istorice R24.7A/R24.7B. In probele pasive, reducerea este 43.30% si 44.90%, dar soldul tot creste fara manager activ. Nu am eliminat exploatarile, acumularea la plafon sau toate sursele de exces. CAN investitii termina cu mai putine facilitati cumparate (77500 vs 109500 EUR investiti cumulativ); in AND investitii locul 10 vs 5 arata ca nu garantam succes pentru retentie. Zero restante la checkpoint-urile anuale in cele patru scenarii calibrate, nu dovada universala de sustenabilitate.

AND 2026 balanced extins la 25 sezoane: prefixul primelor 10 sezoane identic semantic cu rularea de 10 (fara timpi), 1565 comenzi, 1980 rezultate liga, 175 cupa, sold 570200 EUR, loc 4, divizia 2, sezon 26. R24.7A istoric acelasi seed/strategie: 1004848 EUR (raport reutilizat, nu a doua rulare noua de 25). Total fara dublarea prefixului: 35 sezoane standard, 50 calibrate (3171 comenzi, 4160 rezultate liga, 350 cupa), 85 sezoane de calibrare A/B. Rularea distincta de paritate de mai jos nu este inclusa in acest total. Prima incercare de 25 a fost intrerupta de wrapper la 18, a doua la 24; raportul final provine dintr-o rulare completa, fara cumularea prefixelor.

Checkpoint nou S26, revizie 1565, SHA in `storage.json`: 1323969 bytes UTF-8 -> 668091 compact (-49.54%), round-trip exact, export nou citibil de candidat. 3 copii ar reprezenta 4008546 bytes UTF-16 (fara chei sau alte date), nu quota reala. Masurare Node punctuala, nu performanta pe telefon. Salvarea sintetica completa nu este distribuita in ZIP; scriptul o reproduce.

## Verificari efectuate

- Node 22.16.0: static 419/419 PASS; 9 teste unitare noi; 197 regresii anterioare (opt suite finalizate) + 10 integrare r247 rulate separat + 12 persistenta + 16 extra; total 244 teste distincte, PASS. Prima comanda agregata r247 a fost intrerupta dupa cele opt suite complete, integrarea a fost executata separat cu 10/10. Nu este `npm test` integral.
- Teste noi: marker/fondare, forecast si registru/pret bilet, respingere modificari in ledger si versiuni invalide, rapid vs segmentat, cupa/rollover, compact/standard/restart/export/retry, sold zero si continuare, statistici si xG. Testul de sold zero este fixture sintetic, nu cariera naturala.
- Paritate cu R24.7B exact: 1378 comenzi identice byte, 9 cariere (AND2026/GIB17/CAN42 x legacy/Basic/Club Basic) cate 2 sezoane, verificare pack/unpack in ambele sensuri, compact la checkpoint si respingere explicita a noului format de vechiul runtime. Fara promisiunea compatibilitatii tuturor arhivelor istorice.
- Chromium izolat 10/10, zero page errors, click-uri reale, 390px, RO/EN, selectarea regulilor, forecast, compact/retry, paritate Node exacta la kickoff, resume minut 15 -> 30, export Blob si import, restart, izolare sloturi. Assets injectate, localStorage simulata, CSP/Drive/stability excluse, nu HTTP/PWA reale si nu telefon fizic.
- Service worker Node VM: 8/8, inventar/hash real al celor doua arhive, 59 -> 59 assets; CacheStorage/fetch simulate. Nu demonstreaza PWA reala. Quota reala, CI Node24, Git migrations, Drive si feedback real: NOT RUN in acest increment; blocajul HTTP/HTTPS al probelor anterioare ramane neinchis.

## Reproducere

```sh
npm run pwa:generate
npm run check:static
npm run test:r247c
npm run test:r247
npm run test:r247b
node scripts/check-r247c-sports.mjs /cale/catre/R24.7B docs/r247c-qa/sports.json 160
node scripts/check-r247c-long.mjs /tmp/and-standard.json AND 2026 10 passive standard
node scripts/check-r247c-long.mjs /tmp/and-calibrat.json AND 2026 10 passive calibrated
MFW_QA_FINAL_SAVE=/tmp/mfw-r247c-25.json node scripts/check-r247c-long.mjs /tmp/and-long.json AND 2026 25 balanced calibrated
node scripts/check-r247c-storage.mjs /tmp/mfw-r247c-25.json docs/r247c-qa/storage.json
node scripts/check-r247c-compat.mjs /cale/catre/R24.7B docs/r247c-qa/compat.json
python scripts/check-r247c-browser-isolated.py . docs/r247c-qa/browser.json
node scripts/check-r247c-upgrade.mjs /cale/catre/R24.7B docs/r247c-qa/upgrade.json
```

## Urmatorul increment

R24.7D: completari Basic pe matricea B01-B46, nu Advanced. B14/B16/B27/B40 raman partiale, calibrarile sunt opt-in; validati cu mai multe strategii (transferuri, antrenament, tactici, mai multe tari/seed-uri si niveluri) si masurati efectele pe dispozitive. Dupa completari, R24.8 acceptanta reala. Totale neschimbate 15 D / 29 P / 2 N; O01-O12 online nevalidate. Nicio publicare fara acceptanta proprietarului.
