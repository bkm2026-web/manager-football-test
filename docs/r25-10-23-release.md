# R25.10.23 - Targeted Goalkeeper Support & Team Shape

**Status:** candidat cumulativ integrat opțional, nepublicat. Bază exactă: ZIP R25.10.22, 3.619 fișiere. Se adoptă numai componenta Compact; sprijinul GK cu retururi rămâne laborator. Fără publicare sau merge fără aprobarea proprietarului.

## 1. Contract și separarea mecanicilor

Toate comparațiile au `progression:1` (.22 activ). Contextul de finalizare .18 este independent. Varianta Compact este strict defensivă, fără minge. `teamPositions` folosește pozițiile motorului anterior și aplică deplasări moderate doar dacă `teamShapeVersion===1`: DEF înainte cu maximum 24 unități în funcție de adâncimea mingii, MID înapoi cu maximum 22 unități la apărare adâncă, FWD înapoi cu 30 unități, cu excepția sarcinii individuale attack. Mică apropiere laterală (4% din distanța față de centru). Presorul cel mai apropiat rezultat din geometria existentă și portarul nu sunt mutați de această componentă. Poziția purtătorului rămâne cea a mingii. Nu se introduc RNG, modificări ale formulei de execuție a paselor sau xG, bonusuri după țară, eșalon, proprietate ori scor. Replay-ul 2D utilizează aceeași funcție.

Experimentul GK (neintegrat) adaptează adâncimea portarului după linie și plan, oferă două soluții de construcție prin fundași, selectează distanța după riscul estimat și permite un retur numai în treimea proprie sub presiune, dacă nu există opțiuni progresive/laterale suficient de sigure și diferența de risc justifică returul. Fără retur repetat în aceeași posesie sau după o posesie imediat anterioară cu același GK. Nu a trecut toate criteriile de acceptare. Codul experimental integral este înghețat în `experimental-match.js.txt` (SHA-256 în `candidate.sha256` / `delivered.sha256`), încărcat numai de scriptul de laborator.

## 2. Pilot (540 simulări)

9 eșaloane AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I; seed 23001, 12 scenarii/eșalon, cinci variante. Toate intrările pereche reconciliate. Context .18 off.

| Variantă | N | Goluri/meci | Egaluri % | 0-0 % | GK scurt % | GK mediu % | Retururi GK/meci | DEF–MID | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 108 | 2,85 | 20,37 | 7,41 | 0,00 | 6,17 | 0,00 | 211,32 | 22,10 |
| keeper | 108 | 2,92 | 31,48 | 13,89 | 6,65 | 48,47 | 0,00 | 212,16 | 22,38 |
| compact | 108 | 3,23 | 22,22 | 5,56 | 0,11 | 8,76 | 0,00 | 192,61 | 22,17 |
| keeper-return | 108 | 3,08 | 24,07 | 6,48 | 7,26 | 46,45 | 6,43 | 211,80 | 20,83 |
| combined | 108 | 3,10 | 27,78 | 10,19 | 9,17 | 44,72 | 7,89 | 192,59 | 21,61 |

Candidatul complet combined a avut +7,41 pp egaluri în pilot; varianta keeper fără retururi +11,11 pp. Aceste două rămân pilot. Ordinea de evaluare pentru holdout a fost keeper-return, apoi compact, fixată înainte de rularea seed-urilor 23002/23003 în `acceptance-criteria.json`. Pragurile sunt guardrails inginerești provizorii, nu demonstrație de echivalență statistică: max +2,5 pp egaluri/0-0, diferență goluri <=0,35, scădere tranziții cu șut <=1,5 pp, intrări treimea finală <=2,5/meci, scădere reveniri victorioase după primul gol/pauză <=4 pp, scădere acoperire locală <=0,15. Compact trebuie să reducă ambele distanțe cu cel puțin 8 unități. GK are praguri distincte pentru distribuție și retururi.

## 3. Validare independentă (1.728 simulări)

Două seed-uri noi, aceleași 9 eșaloane, 16 scenarii/eșalon/seed, trei variante și două contexte: 288 meciuri per variantă per context. Jurnale validate determinist. Analiza agregată:

### Context .18 dezactivat

| Indicator | Baseline .22 | Compact | Keeper-return |
|---|---:|---:|---:|
| Goluri/meci | 3,24 | 3,19 | 3,23 |
| Egaluri (%) | 25,35 | 22,92 | 27,08 |
| 0-0 (%) | 8,68 | 6,25 | 6,94 |
| DEF–MID (unități) | 212,35 | 194,25 | 212,74 |
| MID–ATT (unități) | 263,11 | 245,16 | 263,65 |
| Acoperire locală DEF | 0,89 | 0,92 | 0,81 |
| Pase prin culoare ocupate (%) | 51,49 | 55,92 | 46,85 |
| Pondere pase MID (%) | 13,94 | 13,69 | 16,08 |
| Intrări treimea finală/meci | 42,53 | 43,29 | 40,95 |
| Tranziții cu șut (%) | 22,96 | 22,48 | 21,56 |
| Primul marcator pierde (%) | 16,73 | 14,07 | 10,82 |
| Liderul la pauză pierde (%) | 7,98 | 8,33 | 5,35 |
| Reușită pase GK (%) | 55,96 | 57,11 | 69,97 |
| Pase GK scurte (%) | 0,04 | 0,01 | 5,44 |
| Pase GK medii (%) | 6,84 | 6,93 | 41,27 |
| Pase GK lungi (%) | 93,11 | 93,06 | 53,29 |
| Retururi GK/meci | 0,00 | 0,00 | 6,23 |
| Reușită retururi GK (%) | n/a | n/a | 95,93 |

### Context .18 activat

| Indicator | Baseline .22 | Compact | Keeper-return |
|---|---:|---:|---:|
| Goluri/meci | 3,37 | 3,44 | 3,33 |
| Egaluri (%) | 22,57 | 22,92 | 25,69 |
| 0-0 (%) | 6,25 | 5,90 | 5,90 |
| DEF–MID (unități) | 212,39 | 194,29 | 212,78 |
| MID–ATT (unități) | 263,06 | 245,12 | 263,64 |
| Acoperire locală DEF | 0,89 | 0,91 | 0,81 |
| Pase prin culoare ocupate (%) | 51,55 | 56,07 | 46,70 |
| Pondere pase MID (%) | 13,92 | 13,84 | 16,09 |
| Intrări treimea finală/meci | 42,47 | 43,35 | 40,99 |
| Tranziții cu șut (%) | 22,88 | 22,58 | 21,54 |
| Primul marcator pierde (%) | 14,07 | 14,39 | 9,23 |
| Liderul la pauză pierde (%) | 7,03 | 8,06 | 4,71 |
| Reușită pase GK (%) | 55,66 | 57,18 | 69,98 |
| Pase GK scurte (%) | 0,00 | 0,01 | 5,34 |
| Pase GK medii (%) | 6,81 | 6,92 | 41,44 |
| Pase GK lungi (%) | 93,19 | 93,07 | 53,23 |
| Retururi GK/meci | 0,00 | 0,00 | 6,23 |
| Reușită retururi GK (%) | n/a | n/a | 95,93 |

Decizia GK HOLD: cu .18 off, primul marcator pierde în 16,73% din meciurile cu gol în baseline, față de 10,82% în keeper-return (−5,91 pp; limita −4 pp). Cu .18 on, egalurile +3,12 pp și revenirile după primul gol −4,84 pp depășesc limitele. Reușita paselor GK crește la aproximativ 70%, iar retururile sunt 6,23/meci, dar această îmbunătățire nu este suficientă pentru activare. Compact trece toate criteriile în ambele contexte.

## 4. Cariere persistente (18 sezoane, motor candidat integrat)

Seed 23004: 9 perechi de cariere, câte un sezon fiecare. Cinci țări în primul eșalon context off, ROU/GIB I context on, AND II și ROU IV naturale context off. 14 sezoane pornesc din stări QA pentru primul eșalon, patru din cariere naturale. Hash-uri inițiale identice pe perechi. Se folosesc comenzi reale de carieră, iar observatorul citește jurnalele: clasamente, scoruri, puncte, goluri, promovări/retrogradări și registru financiar verificate. După prima divergență, loturile și pregătirea pot evolua diferit. Nu sunt perechi perfecte de meciuri pe tot sezonul. 3.408 seniori, 3.408 U20, 67 cupe manager, 36 restaurări standard/compact.

### Context .18 dezactivat — 1354 meciuri/variantă

| Indicator | Baseline .22 | Compact .23 |
|---|---:|---:|
| Goluri/meci | 3,18 | 3,16 |
| Egaluri (%) | 22,30 | 22,16 |
| 0-0 (%) | 7,98 | 7,68 |
| DEF–MID (unități) | 209,54 | 191,31 |
| MID–ATT (unități) | 263,92 | 245,68 |
| Acoperire locală DEF | 1,07 | 1,09 |
| Pase prin culoare ocupate (%) | 50,64 | 54,71 |
| Pondere pase MID (%) | 12,26 | 12,54 |
| Intrări treimea finală/meci | 43,88 | 44,25 |
| Tranziții cu șut (%) | 22,60 | 22,96 |
| Primul marcator pierde (%) | 12,20 | 11,60 |
| Liderul la pauză pierde (%) | 7,20 | 7,99 |
| Reușită pase GK (%) | 57,00 | 58,01 |
| Pase GK scurte (%) | 0,01 | 0,12 |
| Pase GK medii (%) | 13,72 | 15,02 |
| Pase GK lungi (%) | 86,27 | 84,86 |
| Retururi GK/meci | 0,00 | 0,00 |
| Reușită retururi GK (%) | n/a | n/a |

| Eșalon | N/variantă | Goluri/meci | Egaluri % | 0-0 % | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|
| AND-1 | 90 | 3,26 → 3,01 | 17,78 → 26,67 | 5,56 → 7,78 | 23,47 → 22,59 |
| AND-2 | 72 | 2,07 → 2,39 | 30,56 → 23,61 | 19,44 → 6,94 | 15,41 → 15,81 |
| ENG-1 | 380 | 3,82 → 3,79 | 18,68 → 16,84 | 3,42 → 4,47 | 25,79 → 26,02 |
| GER-1 | 306 | 3,25 → 3,36 | 17,32 → 19,28 | 4,25 → 4,58 | 24,50 → 24,56 |
| GIB-1 | 110 | 3,52 → 3,44 | 15,45 → 19,09 | 7,27 → 9,09 | 23,78 → 24,68 |
| ROU-1 | 240 | 3,35 → 3,03 | 25,00 → 21,25 | 5,83 → 7,50 | 22,82 → 23,34 |
| ROU-4 | 156 | 1,43 → 1,66 | 40,38 → 41,03 | 26,28 → 21,15 | 13,89 → 15,10 |

### Context .18 activat — 350 meciuri/variantă

| Indicator | Baseline .22 | Compact .23 |
|---|---:|---:|
| Goluri/meci | 3,16 | 3,27 |
| Egaluri (%) | 25,14 | 23,43 |
| 0-0 (%) | 6,57 | 7,43 |
| DEF–MID (unități) | 209,46 | 191,08 |
| MID–ATT (unități) | 263,24 | 245,39 |
| Acoperire locală DEF | 0,95 | 0,98 |
| Pase prin culoare ocupate (%) | 53,72 | 58,53 |
| Pondere pase MID (%) | 10,98 | 11,08 |
| Intrări treimea finală/meci | 44,14 | 45,16 |
| Tranziții cu șut (%) | 23,20 | 23,83 |
| Primul marcator pierde (%) | 12,84 | 11,73 |
| Liderul la pauză pierde (%) | 7,49 | 6,33 |
| Reușită pase GK (%) | 56,23 | 57,93 |
| Pase GK scurte (%) | 0,00 | 0,14 |
| Pase GK medii (%) | 11,84 | 11,25 |
| Pase GK lungi (%) | 88,16 | 88,62 |
| Retururi GK/meci | 0,00 | 0,00 |
| Reușită retururi GK (%) | n/a | n/a |

| Eșalon | N/variantă | Goluri/meci | Egaluri % | 0-0 % | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|
| GIB-1 | 110 | 3,72 → 3,75 | 13,64 → 13,64 | 2,73 → 1,82 | 24,45 → 24,86 |
| ROU-1 | 240 | 2,90 → 3,06 | 30,42 → 27,92 | 8,33 → 10,00 | 22,64 → 23,36 |

Compact trece toate criteriile agregate în ambele contexte. Limite sportive: culoare ocupate +4,07 pp off/+4,81 pp on; în AND I context off egaluri +8,89 pp (90 meciuri/variantă), ROU IV rămâne la circa 41% egaluri, iar 0-0 ROU I context on crește. Indicatorii sunt derivați din geometria virtuală, nu tracking real. Nu se pretinde îmbunătățire universală sau calibrare completă.

## 5. Rezultatul criteriilor înghețate

| Fază | Context | Variantă | N/variantă | Rezultat | Criterii eșuate |
|---|---:|---|---:|---|---|
| holdout | 0 | keeper-return | 288 | HOLD | firstScorerLoss |
| holdout | 0 | compact | 288 | PASS | — |
| holdout | 1 | keeper-return | 288 | HOLD | draw, firstScorerLoss |
| holdout | 1 | compact | 288 | PASS | — |
| persistent | 0 | compact | 1354 | PASS | — |
| persistent | 1 | compact | 350 | PASS | — |

## 6. Integrare, compatibilitate și UI

Formatul `mf-r25.10.23` se activează numai prin `teamShape:1` la start/kickoff/bye, în faza ready de campionat seniori, cu .22 activă și regulile .16. `.18` este independentă. Interfața RO/EN oferă selectorul doar după activarea .22; implicit off, confirmare explicită, avertisment backup JSON și format incompatibil cu cititorii vechi. Odată activată, regula rămâne în carieră. Nu se poate modifica la mijlocul meciului, la cupă sau într-o comandă arbitrară. `M.create` și `validateSpatial` cer același marker; replay reconstruiește din origine și ordine. `C.validate` verifică concordanța markerului carieră/meci, `C.unpack` formatul; `r24-core` emite `match.team-shape.enabled`. Cupele și U20 nu folosesc regula nouă; salvările vechi păstrează regulile exacte.

## 7. Validare tehnică

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională | 252/252 |
| Static | 4/4 |
| Teste dedicate (incluse în regresie) | 4/4 |
| Auto–AI pe ambele părți | 32/32 |
| Live–full | 32/32 |
| Semi–Auto | 8/8 |
| Identitate completă jurnal + geometrie candidat congelat/runtime | 16/16 |
| Restaurări istorice din .22 și fixture 20/50 ani | 48/48 |
| Continuări exacte meciuri vechi | 4/4 |
| Adoptări noi + refuz cititor vechi | 2/2 |
| Restaurări de final sezon | 36/36 |
| Chromium RO/EN, verificări | 7/7 |
| Chromium geometrii (8 teme × 2) | 16/16 |
| Service Worker VM | 11/11 |

Prima retestare a identificat 10 eșecuri în generatoarele .20/.21 cauzate de două ancore textuale schimbate de wrapperul geometric. Generatorul acceptă acum atât semnătura veche cât și wrapperul, transmisia flag-ului de tranziție fiind păstrată; retestarea a trecut 21/21, regresia integrală 252/252. O încercare de pornire a carierelor înaintea instalării reducerii Compact a fost oprită și exclusă integral din statistici; rularea persistentă finală a folosit doar codul candidat Compact. Logurile inițiale și finale sunt păstrate.

Total audit sportiv: 540 + 1.728 + 3.408 = **5.676 execuții seniori**, plus 3.408 U20 și 67 meciuri cupă manager. Nu sunt 5.676 scenarii independente; aceleași intrări sunt comparate pe variante. Testele unitare suplimentare nu sunt incluse în număr.

## 8. Reproducere și predare

Dovezi complete în `docs/r25-10-23-qa/`: `pilot/`, `holdout/`, `persistent/`, `browser/`, `logs/`, `summary.json`, criterii/gates, sursa experimentală și SHA. Din rădăcina repo:

```sh
npm run test:team-shape-pilot
npm run test:team-shape-holdout
npm run test:team-shape-persistent
npm run test:team-shape-summary
cp docs/r25-10-23-qa/acceptance-criteria.json /tmp/mfw123-reproduce/
python3 scripts/check-r25-10-23-gates.py /tmp/mfw123-reproduce holdout
python3 scripts/check-r25-10-23-gates.py /tmp/mfw123-reproduce persistent
npm test
npm run test:team-shape-browser
npm run test:team-shape-compat
node scripts/check-r25-10-6-worker.mjs /path/to/exact-previous-repo .
```

Validarea Chromium folosește resurse locale injectate și storage sintetic; Service Worker este VM simulat. Nu constituie certificare PWA instalată sau dispozitive Android fizice. Nu s-au efectuat publicare/merge.

## 9. NEXT

**R25.10.24 — Final Third Solutions & Goalkeeper Micro-Integration.** Prioritate: soluții împotriva blocurilor compacte, păstrarea revenirilor, verificarea separată a geometriei de sprijin GK fără schimbarea politicii de selecție și distribuție; apoi integrare numai dacă trece criteriile. După stabilizarea variantelor, Final Acceptance & Staging, inclusiv dispozitive reale și backup/restore.
