# R25.10.22 - Incremental Match Engine Integration & Attacking Progression

**Status:** candidat cumulativ integrat, nepublicat. Bază exactă: R25.10.21 (runtime R25.10.18). Selecția contextuală a paselor este o funcționalitate efectivă, opțională, dezactivată implicit. Fără publicare sau merge fără aprobarea proprietarului.

## 1. Izolare și contract sportiv

Connected .19, Team-GK .20 și selective-risk-context .21 rămân variante de laborator. În .22 separăm alegerea destinatarului de geometria, execuția și finalizarea acțiunii. `scripts/progression-r25-10-22.cjs` conține cele șase variante candidate și controlul baseline. Coeficienții sunt fixați înaintea validării independente; `candidate.sha256` și `acceptance-criteria.json` documentează selecția. Nu se introduc cote de goluri/egaluri, bonusuri după țară, eșalon, proprietate sau scor, ori RNG suplimentar la alegerea paselor.

- **GK:** comparație între probabilitatea estimată de reușită, progres, culoar și preferința de distanță, cu benzi <=180, <=360, >360 unități. Plan direct, short sau balanced influențează alegerea; pasa scurtă riscantă sub presiune este penalizată. Se păstrează geometria GK existentă, fără retururi în joc deschis, rol individual sweeper, catch/parry sau relansare nouă după paradă.
- **DEF/MID/ATT:** se reevaluează opțiunea aleasă de motorul vechi, cu bonus moderat pentru culoar liber, probabilitatea estimată de execuție și legăturile DEF–MID/MID–ATT. În treimea finală, se poate combina cu un mijlocaș bine poziționat, iar pasele mult înapoi sunt penalizate. Se înlocuiește alegerea inițială numai dacă noua opțiune depășește un prag (GK 9; outfield 13 puncte ale scorului de selecție). Nicio penalizare directă nouă în execuția pasei, nicio formulă de xG modificată. Calibrarea .18 rămâne independentă. Nu se activează geometria Connected/Team-GK, pressingul nou sau retururile GK .21.
- Culoarul este evaluat din distanța minimă a adversarilor față de segmentul pasei, între fracțiile .12 și .88 din traiectorie; indicatorii QA sunt derivați din jurnal și geometria playback, nu din tracking extern. Eșantioanele sunt sintetice, nu date reale de meci.

## 2. Pilot (1.008 simulări)

9 grupe AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I, seed 22001, 16 scenarii pe grupă, context .18 off. 144 scenarii x 7 variante (șase noi + control). Aceleași intrări în fiecare pereche.

| Variantă | Meciuri | Goluri/meci | Egaluri | 0-0 | Pase MID | Culoare ocupate | Tranziții cu șut |
|---|---:|---:|---:|---:|---:|---:|---:|
| baseline | 144 | 3,19 | 31,25% | 12,50% | 9,79% | 57,51% | 21,11% |
| gk | 144 | 3,10 | 23,61% | 10,42% | 10,64% | 55,50% | 20,96% |
| def | 144 | 3,19 | 25,00% | 11,81% | 13,40% | 54,28% | 21,18% |
| mid | 144 | 3,15 | 31,94% | 10,42% | 10,03% | 57,58% | 21,05% |
| att | 144 | 3,07 | 31,25% | 15,28% | 9,63% | 56,19% | 21,41% |
| outfield | 144 | 3,03 | 31,94% | 11,11% | 13,39% | 53,07% | 21,27% |
| combined | 144 | 3,04 | 25,00% | 11,11% | 13,92% | 51,67% | 21,91% |

Candidații combined, def, gk au fost fixați în această ordine de preferință; combined a trecut toate criteriile agregate în ambele contexte și a fost selectat. def izolat nu a trecut limita de creștere a egalurilor în context on (+2,78 pp > +2,5 pp); gk izolat trece screeningul, însă nu este adoptat separat. Praguri inginerești provizorii: egaluri și 0-0 max +2,5 pp, goluri/meci diferență absolută <=0,35, tranziții cu șut max -1,5 pp, intrări în treimea finală max -2,5/meci, indicatori de componentă în direcția așteptată. Aceste praguri nu demonstrează echivalență statistică sau realism universal.

## 3. Validare independentă (2.592 simulări)

Seed-uri 22002 și 22003; 9 grupe x 18 scenarii x 2 seed-uri = 324 scenarii, în două contexte, patru variante (baseline, combined, def, gk). Toate jurnalele validate determinist; intrările pereche reconciliate. Comparație combinată:

### Context .18 dezactivat — 324 meciuri/variantă

| Indicator | Baseline | Combined |
|---|---:|---:|
| Goluri/meci | 3,23 | 3,24 |
| Egaluri | 22,22% | 23,46% |
| 0-0 | 8,33% | 7,10% |
| Victorii gazde | 41,98% | 42,90% |
| Marjă >=3 | 21,91% | 23,46% |
| Primul marcator pierde | 12,12% | 8,31% |
| Liderul la pauză pierde | 5,50% | 4,29% |
| Șuturi/meci | 26,92 | 27,19 |
| Pase MID | 11,50% | 15,54% |
| Pase MID–ATT/meci | 18,71 | 26,06 |
| Pase prin culoare ocupate | 56,73% | 51,69% |
| Reușită pase | 74,59% | 75,94% |
| Progresie treime proprie -> mijloc | 58,59% | 61,78% |
| Intrări treimea finală/meci | 42,11 | 42,42 |
| Acoperire locală DEF | 0,89 | 0,86 |
| DEF–MID (unități) | 210,45 | 210,90 |
| MID–ATT (unități) | 266,41 | 266,04 |
| Pase GK/meci | 23,78 | 24,06 |
| Reușită pase GK | 52,63% | 52,40% |
| Pase GK scurte | 0,00% | 0,00% |
| Pase GK medii | 1,38% | 6,40% |
| Pase GK lungi | 98,62% | 93,60% |
| Tranziții cu șut | 22,69% | 22,44% |
| Tranziții cu intrare treimea finală | 59,06% | 60,68% |
| Tranziții cu pierdere | 59,07% | 57,35% |

| Eșalon | N/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
|---|---:|---:|---:|---:|---:|
| AND-1 | 36 | 4,69 → 4,67 | 13,89% → 5,56% | 5,56% → 2,78% | 28,49% → 28,54% |
| AND-2 | 36 | 3,28 → 3,56 | 22,22% → 27,78% | 8,33% → 2,78% | 24,42% → 23,75% |
| ENG-1 | 36 | 3,36 → 3,25 | 25,00% → 22,22% | 5,56% → 5,56% | 22,96% → 23,76% |
| ENG-6 | 36 | 2,14 → 2,44 | 27,78% → 27,78% | 13,89% → 16,67% | 18,68% → 15,99% |
| GER-1 | 36 | 3,17 → 3,33 | 19,44% → 16,67% | 2,78% → 0,00% | 21,65% → 22,44% |
| GER-4 | 36 | 2,42 → 2,64 | 38,89% → 27,78% | 19,44% → 8,33% | 19,81% → 20,36% |
| GIB-1 | 36 | 5,00 → 4,44 | 8,33% → 19,44% | 2,78% → 2,78% | 30,41% → 30,11% |
| ROU-1 | 36 | 3,03 → 2,64 | 19,44% → 30,56% | 2,78% → 11,11% | 21,87% → 19,75% |
| ROU-4 | 36 | 2,03 → 2,17 | 25,00% → 33,33% | 13,89% → 13,89% | 17,45% → 18,87% |

### Context .18 activat — 324 meciuri/variantă

| Indicator | Baseline | Combined |
|---|---:|---:|
| Goluri/meci | 3,29 | 3,34 |
| Egaluri | 22,22% | 20,68% |
| 0-0 | 7,41% | 6,17% |
| Victorii gazde | 41,98% | 43,52% |
| Marjă >=3 | 23,77% | 25,00% |
| Primul marcator pierde | 11,67% | 9,87% |
| Liderul la pauză pierde | 5,31% | 5,24% |
| Șuturi/meci | 26,88 | 27,25 |
| Pase MID | 11,67% | 15,56% |
| Pase MID–ATT/meci | 19,04 | 26,02 |
| Pase prin culoare ocupate | 56,71% | 51,84% |
| Reușită pase | 74,72% | 75,98% |
| Progresie treime proprie -> mijloc | 58,63% | 62,04% |
| Intrări treimea finală/meci | 42,16 | 42,56 |
| Acoperire locală DEF | 0,89 | 0,86 |
| DEF–MID (unități) | 210,45 | 210,89 |
| MID–ATT (unități) | 266,38 | 266,08 |
| Pase GK/meci | 23,70 | 24,06 |
| Reușită pase GK | 52,68% | 52,76% |
| Pase GK scurte | 0,00% | 0,00% |
| Pase GK medii | 1,35% | 6,21% |
| Pase GK lungi | 98,65% | 93,79% |
| Tranziții cu șut | 22,60% | 22,49% |
| Tranziții cu intrare treimea finală | 59,24% | 60,87% |
| Tranziții cu pierdere | 59,00% | 57,29% |

| Eșalon | N/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
|---|---:|---:|---:|---:|---:|
| AND-1 | 36 | 4,78 → 4,89 | 13,89% → 0,00% | 5,56% → 0,00% | 28,49% → 28,41% |
| AND-2 | 36 | 3,72 → 4,42 | 19,44% → 22,22% | 8,33% → 2,78% | 24,14% → 23,91% |
| ENG-1 | 36 | 3,19 → 2,97 | 22,22% → 22,22% | 5,56% → 5,56% | 22,92% → 24,02% |
| ENG-6 | 36 | 2,39 → 2,50 | 33,33% → 33,33% | 11,11% → 16,67% | 18,62% → 15,57% |
| GER-1 | 36 | 2,56 → 2,64 | 16,67% → 13,89% | 2,78% → 0,00% | 21,45% → 22,94% |
| GER-4 | 36 | 2,64 → 2,72 | 33,33% → 25,00% | 16,67% → 8,33% | 19,57% → 20,50% |
| GIB-1 | 36 | 5,19 → 4,69 | 11,11% → 19,44% | 2,78% → 2,78% | 30,38% → 29,90% |
| ROU-1 | 36 | 2,75 → 2,36 | 19,44% → 25,00% | 2,78% → 11,11% | 21,88% → 19,74% |
| ROU-4 | 36 | 2,39 → 2,86 | 30,56% → 25,00% | 11,11% → 8,33% | 17,33% → 19,04% |

**Limită:** numărul de pase GK scurte rămâne aproape zero, din cauza geometriei și distanțelor existente. În holdout off, reușita GK scade marginal (52,63% -> 52,40%) și revenirile după primul gol sunt mai rare (12,12% -> 8,31% pentru înfrângerea primului marcator). Nu revendicăm o soluție completă pentru portar sau reveniri.

## 4. Cariere persistente (18 sezoane)

Seed 22004, câte un sezon per carieră: cinci țări în primul eșalon, context off, plus ROU/GIB primul eșalon context on, AND II și ROU IV naturale context off. 14 sezoane pornesc din stări QA pentru primul eșalon, patru naturale. 9 perechi de hash-uri inițiale identice. După rezultate diferite, loturile și pregătirea pot diverge; nu sunt perechi perfecte de meciuri după debut. Clasamente, puncte, identități, promovări/retrogradări și registru financiar validate. 3.408 meciuri seniori, 3.408 U20, 77 meciuri de cupă ale managerilor, 36 restaurări standard/compact de final sezon.

### Context .18 dezactivat — 1354 meciuri/variantă

| Indicator | Baseline | Combined |
|---|---:|---:|
| Goluri/meci | 3,22 | 3,21 |
| Egaluri | 25,41% | 25,04% |
| 0-0 | 7,39% | 5,83% |
| Victorii gazde | 42,17% | 42,10% |
| Marjă >=3 | 20,53% | 19,65% |
| Primul marcator pierde | 11,64% | 12,16% |
| Liderul la pauză pierde | 8,20% | 5,09% |
| Șuturi/meci | 29,86 | 30,28 |
| Pase MID | 7,34% | 11,32% |
| Pase MID–ATT/meci | 11,99 | 19,25 |
| Pase prin culoare ocupate | 56,60% | 52,29% |
| Reușită pase | 75,97% | 77,64% |
| Progresie treime proprie -> mijloc | 61,20% | 64,13% |
| Intrări treimea finală/meci | 43,78 | 44,30 |
| Acoperire locală DEF | 1,08 | 1,06 |
| DEF–MID (unități) | 209,02 | 209,50 |
| MID–ATT (unități) | 264,28 | 263,77 |
| Pase GK/meci | 25,77 | 26,19 |
| Reușită pase GK | 54,97% | 57,08% |
| Pase GK scurte | 0,00% | 0,01% |
| Pase GK medii | 0,99% | 9,07% |
| Pase GK lungi | 99,01% | 90,92% |
| Tranziții cu șut | 22,77% | 22,87% |
| Tranziții cu intrare treimea finală | 62,85% | 64,59% |
| Tranziții cu pierdere | 54,57% | 52,21% |

| Eșalon | N/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
|---|---:|---:|---:|---:|---:|
| AND-1 | 90 | 2,90 → 2,84 | 22,22% → 26,67% | 8,89% → 7,78% | 20,02% → 21,01% |
| AND-2 | 72 | 2,21 → 2,01 | 27,78% → 31,94% | 13,89% → 11,11% | 15,88% → 15,01% |
| ENG-1 | 380 | 3,79 → 3,75 | 21,32% → 20,79% | 5,26% → 2,37% | 26,01% → 26,13% |
| GER-1 | 306 | 3,04 → 3,08 | 24,84% → 24,51% | 5,23% → 5,23% | 24,15% → 24,59% |
| GIB-1 | 110 | 3,87 → 3,68 | 20,00% → 20,00% | 5,45% → 3,64% | 23,84% → 23,86% |
| ROU-1 | 240 | 3,55 → 3,66 | 27,92% → 24,58% | 5,42% → 3,75% | 23,28% → 23,76% |
| ROU-4 | 156 | 1,84 → 1,92 | 37,18% → 36,54% | 17,31% → 16,67% | 16,34% → 15,14% |

### Context .18 activat — 350 meciuri/variantă

| Indicator | Baseline | Combined |
|---|---:|---:|
| Goluri/meci | 3,50 | 3,41 |
| Egaluri | 24,57% | 25,43% |
| 0-0 | 6,57% | 6,57% |
| Victorii gazde | 46,00% | 43,43% |
| Marjă >=3 | 23,71% | 25,14% |
| Primul marcator pierde | 11,01% | 12,54% |
| Liderul la pauză pierde | 8,37% | 3,96% |
| Șuturi/meci | 30,74 | 31,10 |
| Pase MID | 6,32% | 9,78% |
| Pase MID–ATT/meci | 10,37 | 16,41 |
| Pase prin culoare ocupate | 58,08% | 53,28% |
| Reușită pase | 75,61% | 76,90% |
| Progresie treime proprie -> mijloc | 61,10% | 63,73% |
| Intrări treimea finală/meci | 43,71 | 44,25 |
| Acoperire locală DEF | 0,96 | 0,92 |
| DEF–MID (unități) | 209,29 | 209,61 |
| MID–ATT (unități) | 264,07 | 263,75 |
| Pase GK/meci | 26,71 | 26,99 |
| Reușită pase GK | 55,09% | 55,65% |
| Pase GK scurte | 0,00% | 0,04% |
| Pase GK medii | 0,86% | 6,22% |
| Pase GK lungi | 99,14% | 93,73% |
| Tranziții cu șut | 23,74% | 23,95% |
| Tranziții cu intrare treimea finală | 62,73% | 64,58% |
| Tranziții cu pierdere | 54,15% | 51,78% |

| Eșalon | N/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
|---|---:|---:|---:|---:|---:|
| GIB-1 | 110 | 3,96 → 3,89 | 19,09% → 21,82% | 4,55% → 2,73% | 24,06% → 24,58% |
| ROU-1 | 240 | 3,29 → 3,20 | 27,08% → 27,08% | 7,50% → 8,33% | 23,61% → 23,67% |

**Decizie:** combined trece toate criteriile agregate în ambele contexte, inclusiv cele persistente. Andorra I și II în context off au +4,44/+4,17 pp egaluri; România IV are în continuare 36,54% egaluri, 1,92 goluri/meci și o scădere a tranzițiilor cu șut (16,34% -> 15,14%). Nu se activează implicit. Mai multe seed-uri, eșaloane și tracking extern sunt necesare înainte de adoptare generală.

## 5. Integrare în aplicație

- `js/r23-match.js`: `progressiveOutlet` apelat numai când `m.progressionVersion === 1`. Versiunea, scope-ul senior league, originea și replay-ul determinist sunt validate. `progression:1` este respins în meciurile fără spatial/realism sau pe teren neutru. Nicio extragere RNG nouă; selecția diferită poate schimba succesiunea acțiunilor și RNG-ul ulterior.
- `js/r23-career.js`: comandă `progression:1` permisă numai la granița sigură start/kickoff/bye, fără cupă deschisă, după activarea realismului .16. Marker permanent `progressionVersion:1`; format `mf-r25.10.22`. Toate meciurile seniori ale eșalonului activ, inclusiv AI–AI, primesc aceleași reguli; cupele, U20 și ligile externe proiectate nu sunt schimbate. Vechile salvări și meciurile în curs nu se convertesc implicit. Cititorul vechi respinge noul format. Codec comun păstrat.
- `js/r24-core.js`: fapt `match.progression.enabled`. `js/r23-manager-ui.js`: selector RO/EN înainte de meci, off implicit, confirmare explicită, avertisment backup JSON, indicator activ. Opțiunea .18 rămâne independentă; nu se introduce un nou mod de joc sau motor paralel. Interfața de cupă nu oferă selectorul.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release comun .22, inventar verificat de 72 active SHA-256. Nicio publicare.
- Reproducerea integrării pe aceleași 9 sezoane ale candidatului: 1.704 meciuri seniori, 1.704 U20, 41 cupe manager, 18 round-trip. Toate rândurile sportive/diagnostice, clasamentele, promovările/retrogradările și soldurile din comparație sunt identice cu laboratorul (exceptând markerul de salvare, hash/dimensiune și timpul de rulare). Stările inițiale au hash identic. Observerul doar capturează rezultatele, nu înlocuiește engine-ul în această rulare.

## 6. Validare tehnică și reproducere

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională finală | 248/248 |
| Verificări statice | 4/4 |
| Teste dedicate | 4/4 |
| Auto-AI / live-full / Semi-Auto | 32/32 · 32/32 · 8/8 |
| Restaurări istorice .21 și fixtures | 48/48 |
| Continuări identice (meciuri vechi ligă/cupă) | 4/4 |
| Adoptări noi + refuz cititor vechi | 2/2 |
| Restaurări final sezon laborator / integrare | 36/36 · 18/18 |
| Rânduri seniori laborator -> runtime | 1.704/1.704 |
| Chromium RO/EN, 8 teme | 7 grupe · 16 geometrii |
| Service Worker VM | 11/11 |

Regresia inițială a raportat 14 eșecuri în generatoarele vechilor experimente, cauzate de o ancoră textuală duplicată în noul helper. Am separat textual expresia (doar spații în expresia de scor, fără modificare semantică), păstrând toate testele. Retestare 21/21; regresia integrală 248/248. Logurile inițiale sunt păstrate. Toate verificările sunt locale. Chromium folosește resurse injectate și stocare sintetică, worker-ul rulează în VM; Android fizic, PWA instalată, baterie, FPS, memorie și staging real nu sunt certificate.

Total audit: 1.008 pilot + 2.592 holdout + 3.408 persistent = 7.008 simulări seniori înainte de integrare; încă 1.704 reproducere în motorul integrat = 8.712 execuții de seniori (nu 8.712 scenarii independente). 5.112 U20 în cariere și reproducere; 118 meciuri de cupă ale managerilor. Testele unitare suplimentare nu sunt incluse în număr.

### Reproducere

Extrage arhiva exactă R25.10.21 în directorul `../r251021` (fără modificări runtime), rulează din repo .22; `docs/r25-10-22-qa/base.sha256` identifică motorul și cariera de bază. Păstrează laboratorul separat. `npm run test:progression-pilot`, `npm run test:progression-holdout`, `npm run test:progression-persistent` generează sub `/tmp/mfw122`. `npm run test:progression-production` rulează cu motorul nou și compară cu `/tmp/mfw122/persistent`. `python3 scripts/summarize-r25-10-21.py /tmp/mfw122 /tmp/mfw122/summary.json` agregă numitorii; copiază `acceptance-criteria.json` acolo și rulează `python3 scripts/check-r25-10-22-gates.py /tmp/mfw122`. `npm test`, `npm run test:progression`, `npm run test:progression-compat`, `npm run test:progression-browser`, `node scripts/check-r25-10-6-worker.mjs ../r251021 .`. Dovezi complete în `docs/r25-10-22-qa/`.

## 7. Next

R25.10.23 — Targeted Goalkeeper Support & Team Shape: izolare și integrare numai a componentelor validate (retur GK selectiv, distribuție scurtă/medie cu geometrie compatibilă, compactitate longitudinală și acoperire). Nu extinde automat Connected/Team-GK în runtime. Retestează tranzițiile, revenirile, diferențele între ligi și caracteristicile portarului. Urmează Final Acceptance & Staging, inclusiv dispozitive reale, PWA offline/update și aprobarea proprietarului. Păstrează RO/EN, cele opt teme, șase monede, trei sloturi, codec comun și istoria. Exportă backup JSON înainte de adoptare. Livrare ZIP complet, raport MD și HANDOVER.docx separat și în repo.
