# R25.10.24 — Final Third Solutions & Goalkeeper Micro-Integration

**Status:** candidat cumulativ integrat opțional, nepublicat. Bază: arhiva exactă R25.10.23 (3.816 fișiere). Se integrează exclusiv Keeper-micro; Attack-lane rămâne QA. Fără publicare sau merge fără aprobarea proprietarului.

## 1. Mecanici și metodă

Toate comparațiile au `progression:1` și `teamShape:1` (.22/.23 active); `.18` este independentă. Se păstrează politica de pressing și compactitatea defensivă existentă, formula de execuție a paselor, șuturilor, RNG și regulile asistentului. Nu există bonusuri după țară, scor, manager sau eșalon.

* Pilot v1: mișcare în posesie (un FWD din partea opusă mingii, un MID de sprijin pentru pasă înapoi; un DEF eligibil pentru sprijin GK). Geometria GK singură nu a modificat rezultatele sportive pe pilot. Atacul a crescut prea mult culoarele ocupate.
* Pilot v2: mișcare ofensivă moderată (FWD max. 35 unități adâncime/18–38 lateral, MID max. 45/30); selecție alternativă doar când pasul inițial are culoar ocupat și alternativa oferă risc comparabil și progres util. Keeper-micro folosește un singur DEF apropiat cu sarcină diferită de attack, mutat maximum 105/55 unități spre poziția la 115 unități înaintea mingii și lateral 112. Numai când GK deține mingea în primii 175/1000 și construcția nu este directă. Distribuția alternativă are distanța ≤360, progres ≥65, culoar ≥45, spațiu ≥80, probabilitate estimată ≥0,80 și avantaj minim 0,10 (short) / 0,17 (balanced) față de pasul lung ales inițial. Se păstrează selecția .22 dacă pasul inițial ≤360 sau nu există alternativă. Nu se introduc pase înapoi către GK, sweep, parade distincte ori modificări de poziționare defensivă a portarului. Replay-ul folosește aceeași geometrie.

Indicatorii de zonă ofensivă măsoară acțiuni cu `progress(from)>=610` (61% din teren; prag de activare puțin înainte de treimea finală propriu-zisă). Progres reușit înseamnă pasă completată cu deplasare înainte ≥25. Culoar ocupat: apărător de câmp la <35 unități de segment, proiecție între 12% și 88% din pasă. Indicatorul consacrat de intrare în treimea finală păstrează pragul 667. Distanțele virtuale nu sunt metri sau tracking real. Pase scurte/medii/lungi au pragurile 180/360. Reveniri: pierderea echipei care marchează prima din meciurile cu gol sau a liderului de la pauză dintre meciurile cu lider. Surprize: înfrângerea favoritului cu ≥5 puncte diferență la calitatea XI; denominatoare mici pe unele eșaloane. Rapoartele sunt agregate pe numitori reali, nu medii neponderate.

## 2. Piloturi (1.296 execuții)

9 eșaloane AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I. V1 seed 24001, 12 scenarii/eșalon, patru variante = 432. V2 seed 24005, 16 scenarii/eșalon, șase variante = 864. Context off. Intrări și jurnale validate pereche; geometrie și selecție se modifică numai în laborator.

### V1

| Variantă | N | G/m | Egal % | 0–0 % | Pase progresive zonă ofensivă/m | Culoare ocupate ofensiv % | Reușită pase ofensiv % | GK reușită % | GK scurt % | GK mediu % | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 108 | 2,69 | 22,22 | 11,11 | 34,54 | 36,89 | 83,56 | 57,94 | 0,00 | 7,52 | 19,93 |
| attack | 108 | 3,06 | 23,15 | 11,11 | 40,82 | 42,30 | 80,68 | 57,44 | 0,00 | 6,53 | 20,63 |
| keeper | 108 | 2,69 | 22,22 | 11,11 | 34,54 | 36,89 | 83,56 | 57,94 | 0,00 | 7,52 | 19,93 |
| combined | 108 | 3,06 | 23,15 | 11,11 | 40,82 | 42,30 | 80,68 | 57,44 | 0,00 | 6,53 | 20,63 |

### V2

| Variantă | N | G/m | Egal % | 0–0 % | Pase progresive zonă ofensivă/m | Culoare ocupate ofensiv % | Reușită pase ofensiv % | GK reușită % | GK scurt % | GK mediu % | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| baseline | 144 | 2,62 | 29,86 | 9,72 | 32,90 | 32,76 | 84,71 | 60,10 | 0,03 | 11,68 | 20,68 |
| attack | 144 | 2,83 | 29,17 | 10,42 | 38,71 | 36,81 | 83,68 | 59,07 | 0,15 | 11,21 | 19,13 |
| lane | 144 | 2,62 | 29,17 | 10,42 | 32,80 | 32,22 | 84,65 | 60,16 | 0,03 | 11,66 | 20,69 |
| attack-lane | 144 | 2,80 | 28,47 | 9,72 | 38,87 | 36,05 | 83,87 | 59,05 | 0,14 | 11,09 | 19,28 |
| keeper-micro | 144 | 2,65 | 35,42 | 10,42 | 32,28 | 32,68 | 84,58 | 67,31 | 8,95 | 27,99 | 21,10 |
| combined | 144 | 2,58 | 29,86 | 14,58 | 36,74 | 35,80 | 83,67 | 67,68 | 10,09 | 26,28 | 19,87 |

## 3. Holdout independent (2.304 execuții)

Seed-uri 24002/24003, 9 eșaloane, 16 scenarii/eșalon/seed, patru variante și două contexte; 288 meciuri/variantă/context. Sursa și criteriile au fost înghețate înainte de holdout. Guardrails generale: egaluri/0–0 max. +2,5 pp, diferență goluri ≤0,35, tranziții cu șut max. −1,5 pp, intrări max. −2,5/meci, reveniri după primul gol/la pauză max. −4 pp, acoperire max. −0,15, marje ≥3 goluri max. +4 pp. Praguri specifice în `acceptance-criteria.json`; criterii inginerești provizorii, nu echivalență statistică. Ordine Attack-lane, lane, Keeper-micro. Lane nu atinge reducerea minimă de 0,3 pp a culoarelor ocupate în zona ofensivă. Attack-lane și Keeper-micro trec ambele contexte.

### Context .18 off

| Indicator | baseline | attack-lane | lane | keeper-micro |
|---|---:|---:|---:|---:|
| N | 288 | 288 | 288 | 288 |
| Goluri/meci | 3,11 | 2,95 | 3,12 | 3,14 |
| Egaluri (%) | 26,39 | 25,69 | 25,35 | 24,31 |
| 0–0 (%) | 8,68 | 10,76 | 9,38 | 8,68 |
| Victorii la ≥3 goluri (%) | 18,06 | 17,36 | 18,06 | 18,40 |
| Primul marcator pierde (%) | 11,79 | 10,51 | 12,64 | 13,31 |
| Liderul la pauză pierde (%) | 2,81 | 2,38 | 3,35 | 3,43 |
| Favoritul +5 OVR pierde (%) | 17,95 | 12,82 | 18,80 | 16,24 |
| Tranziții cu șut (%) | 22,53 | 21,75 | 22,54 | 22,98 |
| Intrări în treimea finală/meci | 44,16 | 44,68 | 44,08 | 43,71 |
| Culoare ocupate, toate pasele (%) | 57,37 | 56,86 | 57,21 | 55,34 |
| Reușită pase zona ofensivă (%) | 83,59 | 82,41 | 83,60 | 83,67 |
| Culoare ocupate zona ofensivă (%) | 41,00 | 39,82 | 40,72 | 41,29 |
| Pase progresive reușite zona ofensivă/meci | 33,30 | 38,68 | 33,19 | 33,21 |
| Șuturi zona ofensivă/meci | 23,34 | 23,16 | 23,26 | 23,33 |
| Acoperire locală DEF | 0,91 | 0,85 | 0,90 | 0,89 |
| Pase GK reușite (%) | 55,37 | 55,01 | 55,23 | 61,16 |
| Pase GK scurte (%) | 0,07 | 0,08 | 0,07 | 6,14 |
| Pase GK medii (%) | 6,49 | 5,66 | 6,49 | 18,23 |
| Pase GK lungi (%) | 93,45 | 94,26 | 93,44 | 75,62 |
| Retururi către GK/meci | 0,00 | 0,00 | 0,00 | 0,00 |

### Context .18 on

| Indicator | baseline | attack-lane | lane | keeper-micro |
|---|---:|---:|---:|---:|
| N | 288 | 288 | 288 | 288 |
| Goluri/meci | 3,24 | 3,08 | 3,26 | 3,25 |
| Egaluri (%) | 25,00 | 25,69 | 24,31 | 22,57 |
| 0–0 (%) | 8,33 | 10,07 | 8,68 | 7,64 |
| Victorii la ≥3 goluri (%) | 20,14 | 19,10 | 20,49 | 19,44 |
| Primul marcator pierde (%) | 14,02 | 11,58 | 14,45 | 13,53 |
| Liderul la pauză pierde (%) | 3,85 | 3,55 | 4,35 | 3,93 |
| Favoritul +5 OVR pierde (%) | 14,53 | 11,97 | 15,38 | 14,53 |
| Tranziții cu șut (%) | 22,46 | 21,77 | 22,49 | 23,11 |
| Intrări în treimea finală/meci | 43,98 | 44,65 | 43,95 | 43,67 |
| Culoare ocupate, toate pasele (%) | 57,48 | 56,80 | 57,36 | 55,33 |
| Reușită pase zona ofensivă (%) | 83,66 | 82,40 | 83,64 | 83,74 |
| Culoare ocupate zona ofensivă (%) | 41,18 | 39,86 | 40,94 | 41,25 |
| Pase progresive reușite zona ofensivă/meci | 33,14 | 38,44 | 33,08 | 33,07 |
| Șuturi zona ofensivă/meci | 23,31 | 23,18 | 23,29 | 23,37 |
| Acoperire locală DEF | 0,90 | 0,85 | 0,90 | 0,88 |
| Pase GK reușite (%) | 55,17 | 54,93 | 55,06 | 61,17 |
| Pase GK scurte (%) | 0,07 | 0,08 | 0,07 | 6,36 |
| Pase GK medii (%) | 6,34 | 5,76 | 6,40 | 18,02 |
| Pase GK lungi (%) | 93,59 | 94,16 | 93,53 | 75,62 |
| Retururi către GK/meci | 0,00 | 0,00 | 0,00 | 0,00 |

## 4. Attack-lane — 18 sezoane persistente (HOLD)

Seed 24004, nouă perechi: cinci țări în primul eșalon off, ROU/GIB I on, AND II și ROU IV naturale off. 3.408 seniori + 3.408 U20, 90 cupe manager, 36 restaurări. 14 sezoane pornesc din stări QA pentru primul eșalon și patru natural. Hash-uri de deschidere identice pe perechi. Folosite comenzi reale de carieră și validări financiare/clasament/promovare; motor experimental injectat exclusiv în laborator, salvările de laborator nu sunt distribuite ca salvări runtime. După divergență, pregătirea și loturile se pot modifica diferit. Fără perechi perfecte de meciuri pe tot sezonul.

### Context off

| Indicator | baseline | attack-lane |
|---|---:|---:|
| N | 1354 | 1354 |
| Goluri/meci | 3,21 | 3,32 |
| Egaluri (%) | 24,22 | 21,86 |
| 0–0 (%) | 7,24 | 7,02 |
| Victorii la ≥3 goluri (%) | 20,75 | 23,93 |
| Primul marcator pierde (%) | 11,54 | 11,68 |
| Liderul la pauză pierde (%) | 5,57 | 6,26 |
| Favoritul +5 OVR pierde (%) | 14,86 | 13,58 |
| Tranziții cu șut (%) | 22,97 | 22,01 |
| Intrări în treimea finală/meci | 44,67 | 45,50 |
| Culoare ocupate, toate pasele (%) | 55,23 | 55,46 |
| Reușită pase zona ofensivă (%) | 85,34 | 83,05 |
| Culoare ocupate zona ofensivă (%) | 42,17 | 39,20 |
| Pase progresive reușite zona ofensivă/meci | 35,74 | 40,38 |
| Șuturi zona ofensivă/meci | 25,32 | 24,91 |
| Acoperire locală DEF | 1,10 | 0,98 |
| Pase GK reușite (%) | 57,23 | 57,75 |
| Pase GK scurte (%) | 0,09 | 0,08 |
| Pase GK medii (%) | 10,65 | 10,40 |
| Pase GK lungi (%) | 89,26 | 89,52 |
| Retururi către GK/meci | 0,00 | 0,00 |

### Context on

| Indicator | baseline | attack-lane |
|---|---:|---:|
| N | 350 | 350 |
| Goluri/meci | 3,43 | 3,58 |
| Egaluri (%) | 22,00 | 20,29 |
| 0–0 (%) | 5,43 | 5,71 |
| Victorii la ≥3 goluri (%) | 23,14 | 28,86 |
| Primul marcator pierde (%) | 12,99 | 10,91 |
| Liderul la pauză pierde (%) | 5,86 | 7,05 |
| Favoritul +5 OVR pierde (%) | 16,25 | 11,80 |
| Tranziții cu șut (%) | 24,98 | 24,09 |
| Intrări în treimea finală/meci | 44,45 | 45,80 |
| Culoare ocupate, toate pasele (%) | 59,09 | 58,26 |
| Reușită pase zona ofensivă (%) | 85,25 | 83,66 |
| Culoare ocupate zona ofensivă (%) | 46,99 | 41,91 |
| Pase progresive reușite zona ofensivă/meci | 36,54 | 41,90 |
| Șuturi zona ofensivă/meci | 26,80 | 26,92 |
| Acoperire locală DEF | 1,00 | 0,90 |
| Pase GK reușite (%) | 56,03 | 58,05 |
| Pase GK scurte (%) | 0,01 | 0,03 |
| Pase GK medii (%) | 4,91 | 5,29 |
| Pase GK lungi (%) | 95,07 | 94,67 |
| Retururi către GK/meci | 0,00 | 0,00 |

**HOLD:** în off reușita paselor în zona ofensivă 85,34% → 83,05% (−2,29 pp, limită −2); în on marjele ≥3 goluri 23,14% → 28,86% (+5,72 pp, limită +4). Nu este integrat. Nu s-au relaxat pragurile și nu se combină candidații.

## 5. Keeper-micro — validare suplimentară distinctă (PASS)

După HOLD-ul Attack-lane, s-a înregistrat o etapă separată cu aceeași sursă înghețată și aceleași praguri numerice (`keeper-persistent-criteria.json`, SHA înainte de execuție), seed nou 24006, aceeași structură de 9 perechi de cariere. 18 sezoane, 3.408 seniori, 3.408 U20, 78 cupe manager și 36 restaurări. Toate pragurile trecute în ambele contexte. Se integrează numai GK.

### Context off

| Indicator | baseline | keeper-micro |
|---|---:|---:|
| N | 1354 | 1354 |
| Goluri/meci | 3,19 | 3,18 |
| Egaluri (%) | 23,41 | 22,08 |
| 0–0 (%) | 8,57 | 6,43 |
| Victorii la ≥3 goluri (%) | 20,68 | 20,46 |
| Primul marcator pierde (%) | 12,04 | 11,05 |
| Liderul la pauză pierde (%) | 6,22 | 4,59 |
| Favoritul +5 OVR pierde (%) | 14,62 | 14,13 |
| Tranziții cu șut (%) | 21,51 | 21,96 |
| Intrări în treimea finală/meci | 44,18 | 43,64 |
| Culoare ocupate, toate pasele (%) | 54,75 | 52,77 |
| Reușită pase zona ofensivă (%) | 85,39 | 85,46 |
| Culoare ocupate zona ofensivă (%) | 40,56 | 40,80 |
| Pase progresive reușite zona ofensivă/meci | 36,98 | 36,55 |
| Șuturi zona ofensivă/meci | 24,99 | 24,99 |
| Acoperire locală DEF | 1,11 | 1,09 |
| Pase GK reușite (%) | 59,14 | 64,83 |
| Pase GK scurte (%) | 0,09 | 4,85 |
| Pase GK medii (%) | 14,38 | 27,25 |
| Pase GK lungi (%) | 85,53 | 67,90 |
| Retururi către GK/meci | 0,00 | 0,00 |

### Context on

| Indicator | baseline | keeper-micro |
|---|---:|---:|
| N | 350 | 350 |
| Goluri/meci | 3,50 | 3,49 |
| Egaluri (%) | 23,71 | 23,43 |
| 0–0 (%) | 5,14 | 4,00 |
| Victorii la ≥3 goluri (%) | 23,71 | 24,29 |
| Primul marcator pierde (%) | 12,35 | 11,61 |
| Liderul la pauză pierde (%) | 5,88 | 6,22 |
| Favoritul +5 OVR pierde (%) | 11,11 | 10,70 |
| Tranziții cu șut (%) | 22,35 | 23,12 |
| Intrări în treimea finală/meci | 43,61 | 43,17 |
| Culoare ocupate, toate pasele (%) | 58,71 | 57,73 |
| Reușită pase zona ofensivă (%) | 85,66 | 85,53 |
| Culoare ocupate zona ofensivă (%) | 46,31 | 47,61 |
| Pase progresive reușite zona ofensivă/meci | 37,05 | 36,54 |
| Șuturi zona ofensivă/meci | 25,82 | 25,83 |
| Acoperire locală DEF | 1,00 | 0,99 |
| Pase GK reușite (%) | 57,42 | 63,57 |
| Pase GK scurte (%) | 0,09 | 5,80 |
| Pase GK medii (%) | 8,22 | 20,36 |
| Pase GK lungi (%) | 91,69 | 73,84 |
| Retururi către GK/meci | 0,00 | 0,00 |

### Rezultate pe eșaloane (Keeper-micro)

| Context / eșalon | N/variantă | Goluri/meci | Egaluri % | 0–0 % | Reușită GK % | Tranziții cu șut % |
|---|---:|---:|---:|---:|---:|---:|
| ctx0/AND-1 | 90 | 3,03 → 2,83 | 18,89 → 18,89 | 7,78 → 5,56 | 58,44 → 61,17 | 18,85 → 19,52 |
| ctx0/AND-2 | 72 | 1,86 → 2,00 | 34,72 → 29,17 | 20,83 → 11,11 | 61,15 → 70,86 | 14,08 → 13,78 |
| ctx0/ENG-1 | 380 | 3,59 → 3,61 | 19,47 → 22,63 | 6,58 → 4,21 | 60,05 → 65,86 | 24,77 → 25,42 |
| ctx0/GER-1 | 306 | 3,16 → 3,12 | 21,57 → 18,95 | 7,19 → 5,23 | 57,77 → 62,18 | 23,56 → 23,75 |
| ctx0/GIB-1 | 110 | 3,66 → 3,73 | 17,27 → 14,55 | 3,64 → 6,36 | 57,95 → 61,74 | 23,16 → 24,70 |
| ctx0/ROU-1 | 240 | 3,63 → 3,59 | 26,67 → 20,42 | 7,08 → 2,50 | 58,42 → 65,13 | 22,01 → 22,09 |
| ctx0/ROU-4 | 156 | 1,94 → 1,95 | 33,33 → 33,33 | 16,67 → 18,59 | 61,75 → 70,30 | 13,16 → 13,48 |
| ctx1/GIB-1 | 110 | 3,87 → 3,78 | 18,18 → 16,36 | 3,64 → 4,55 | 56,92 → 60,53 | 24,05 → 24,20 |
| ctx1/ROU-1 | 240 | 3,33 → 3,36 | 26,25 → 26,67 | 5,83 → 3,75 | 57,63 → 64,91 | 21,56 → 22,62 |

Limite: ENG I off egaluri 19,47% → 22,63%; GIB I off 0–0 3,64% → 6,36%; ROU IV 0–0 16,67% → 18,59%. În GIB I on primul marcator pierde 11,32% → 6,67%. Nu se pretinde îmbunătățire universală; distribuția GK încă predominant lungă, retururile și sweeper rămân QA.

## 6. Integrare și compatibilitate

`keeperSupport:1` adoptă `keeperSupportVersion:1` la start/kickoff/bye, în faza ready de campionat seniori, cu .23 activă și spațial .16/.22. `.18` rămâne independentă. RO/EN oferă selectorul doar după .23; implicit off, confirmare permanentă, recomandare explicită de backup JSON; format `mf-r25.10.24` doar după activare. Cititorii vechi refuză formatul nou; `C.validate` verifică concordanța carieră–meci și absența markerului la cupă, `M.validateBasic` reface jurnalul din origine/ordine cu markerul corect, `r24-core` emite `match.keeper-support.enabled`. Nu este permisă activarea în timpul meciului sau la cupă. Cupele și U20 păstrează regulile anterioare. Meciurile începute și salvările vechi păstrează regulile și formatul lor. PWA r25.10.24, 72 asset-uri.

Reproducere runtime: nouă sezoane ale candidatului pe motorul integrat, 1.704 seniori — toate rândurile individuale de diagnostic/scor identice, clasamente, promovări, rezumat manager, cash și cupe/U20 comparate identic, hash-uri de deschidere identice. Hash-urile salvărilor finale și dimensiunile nu sunt comparate identic deoarece markerul/formatul nou este diferit; 18 restaurări standard/compact validate. 1.704 U20, 36 cupe manager.

## 7. Validare tehnică și volum

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională | 256/256 |
| Static | 4/4 |
| Dedicate (incluse în regresie) | 4/4 |
| Auto–AI pe ambele părți / live–full / Semi–Auto | 32/32 · 32/32 · 8/8 |
| Identitate jurnal + geometrie lab/runtime | 16/16 |
| Restaurări istorice din .23 și fixture 20/50 ani | 48/48 |
| Continuări exacte meciuri vechi / adoptări + refuz cititor vechi | 4/4 · 2/2 |
| Restaurări de final sezon (36+36+18) | 90/90 |
| Reproducerea rezultatelor individuale din laborator | 1.704/1.704 |
| Chromium RO/EN / geometrii (8 teme × 2) | 7/7 · 16/16 |
| Service Worker VM | 11/11 |

**Total:** 432 + 864 + 2.304 + 3.408 + 3.408 + 1.704 = 12.120 execuții seniori; 45 sezoane (36 comparații + 9 reproducere), 8.520 U20, 204 cupe manager. Nu sunt 12.120 scenarii independente; includ simulări pereche și repetări. Testele unitare suplimentare și smoke nu sunt incluse. 35 dintre cele 45 de sezoane pornesc din stări QA de prim eșalon, 10 natural. Nu există validare pe dispozitiv fizic sau PWA instalată; Chromium resurse locale injectate și storage sintetic, worker VM simulat. Nicio publicare/merge.

## 8. Reproducere

Dovezi `docs/r25-10-24-qa/` (fișiere individuale, configurații, gates, surse congelate, hash-uri, loguri și browser). Din rădăcina repo:

```sh
npm run test:final-third-pilot
npm run test:final-third-holdout
npm run test:final-third-persistent
npm run test:keeper-support-persistent
npm run test:keeper-support-production
npm run test:final-third-summary
cp docs/r25-10-24-qa/acceptance-criteria.json /tmp/mfw124-reproduce/
cp docs/r25-10-24-qa/keeper-persistent-criteria.json /tmp/mfw124-reproduce/
python3 scripts/check-r25-10-24-gates.py /tmp/mfw124-reproduce holdout
python3 scripts/check-r25-10-24-gates.py /tmp/mfw124-reproduce persistent
python3 scripts/check-r25-10-24-gates.py /tmp/mfw124-reproduce keeper-persistent
npm test
npm run test:keeper-support-browser
npm run test:keeper-support-compat
node scripts/check-r25-10-6-worker.mjs /path/to/exact-previous-repo .
```

## 9. NEXT

**R25.10.25 — Final-Third Refinement & Consolidated Acceptance.** O ultimă rafinare țintită a progresiei ofensive, verificare a întregului lanț de reguli .18/.22/.23/.24 cu seed-uri independente, protejarea revenirilor și surprizelor și acceptare/staging locală. Nu se impune integrarea unui candidat dacă pragurile eșuează; nu se activează automat regulile opționale. Testarea Android fizic și PWA instalată rămâne poartă de acceptare a proprietarului. Backup JSON înainte de adoptare. Fără publicare/merge fără aprobare.
