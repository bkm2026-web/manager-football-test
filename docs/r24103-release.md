# R24.10.3 - Sporting Calibration

Candidat nepublicat. Baza exacta `MF-Football-World-R24.10.2-Candidat.zip`, SHA-256 `6f118a3f1e9529711cabeabf057007d68e48cf806378b6f8d5a3dd29068f196f`, CRC verificat. A treia etapa Basic Refinement; fara Advanced sau gate-uri noi.

## Decizii implementate

- `js/r23-career.js`: pregatire determinista AI pentru fiecare meci nou al Basic unificat. Pentru fiecare dintre cele cinci formatii se evalueaza primul 11 eligibil prin calitate ponderata cu energie; o preferinta stabila a clubului de +1,1 puncte medii departajeaza optiunile apropiate. Formatiile fara jucatori suficienti sunt excluse. Fara acces la decizii ascunse ale managerului, fara consum de RNG. AI decide constructia din comparatia paselor mijlocasilor cu viteza atacantilor (prag 7), altfel foloseste preferinta clubului. Presing redus sub 78 energie medie; intens coborat la mediu sub 87 energie sau 58 rezistenta; linie inalta coborata la medie daca fundasii au viteza medie sub 48 sau energia este sub 80. Pragurile sunt parametri provizorii de joc, nu reguli reale de fotbal.
- `js/r23-match.js`: revizia de meci `balanceVersion:2` (doar pentru meciurile Basic unificat). Bonus per mijlocas suplimentar 4 -> 3,5; fundas 5 -> 4,5; prezenta atacantilor 0,016 -> 0,020 in probabilitatea ocaziei. Sansele initiale de teritoriu gazda 0,52 -> 0,535, inclusiv selectia echipei la cornere generate. Presingul intens: 9 * clamp((energia medie stocata a jucatorilor de pe teren - 50)/50, 0, 1) fata de +5 constant; consum per pas de 5 minute 1,45 -> 1,65, ajustat cu rezistenta existenta. Presingul redus si echilibrat pastreaza consumul 0,75 / 1,05. Pasele scurte: (constructie - 55)/5 fata de (constructie - 45)/8; valoare pozitiva sau negativa in sansa de ocazie. Linia inalta adauga vulnerabilitate +0,010 in calitatea ocaziei adversarului; jocul direct pastreaza bonusul contra liniei inalte legat de viteza. Celelalte reguli, accidentari, sanctiuni, schimbari, calendare si economia nu sunt schimbate. Avantajul gazdei ramane legat de pozitia home din fixture, inclusiv in cupe; nu se introduce model de stadioane neutre.
- `js/r23-manager-ui.js`: scouting pre-meci RO/EN afiseaza formatia si tactica pregatita de aceeasi functie folosita de motor (campionat si cupa). Indicatorii de formatie folosesc coeficientii noi. Textul explica eficienta presingului cu echipa proaspata. Nu sunt noi optiuni de joc, roluri individuale, modificari autonome in timpul meciului sau sisteme Advanced. AI decide la start, nu reactioneaza la scor in timpul jocului. Modelul diviziilor inactive/ligilor straine ramane simplificat.

## Continuitate

Un singur Basic pentru fondari noi, opt teme, identitate R24.9, acces gratuit. Regula noua se aplica viitoarelor meciuri ale carierelor Basic unificate, fara conversie a salvarilor la citire. Un meci deja inceput pastreaza revizia inregistrata pana la final; celelalte meciuri ale acelui tur folosesc aceeasi revizie. Editiile pre-unificare pastreaza regulile lor. Cheile, codec-ul si formatul exterior `mf-r24.8.3` sunt pastrate. Marcajul de meci 2 nu este inteles de versiunile precedente, deci nu promitem downgrade al salvarilor cu meci nou activ sau in raport. Revenirea la build vechi necesita backup anterior. Nu sterge datele; nu se scrie nimic la simpla previzualizare. Nu sunt schimbari de solduri sau contracte; rezultatele sportive viitoare pot schimba veniturile prin regulile existente.

## Calibrare focalizata

`docs/r24103-qa/sports.json`, laborator sintetic in acelasi nucleu, revizii de meci 1 si 2, 38 scenarii (13 tactice/echipe + 25 perechi de formatii), 240 seed-uri pereche/scenariu, total 18.240 meciuri (9.120 per revizie). Nu se ruleaza un motor istoric. Echipe sintetice egale au atribute 60 si energie 100, rezistenta 65, cu variatii controlate; nu sunt date reale. Rezultatele finale de mai jos sunt pe esantionul complet, nu pe proba exploratorie de 160 seed-uri.

| Scenariu | Revizia 1: scor mediu | Revizia 2: scor mediu |
|---|---:|---:|
| Echipe egale | 1,62 - 1,42 | 1,67 - 1,38 |
| Gazda puternica (72 vs 48) | 3,63 - 0,49 | 3,76 - 0,45 |
| Gazda slaba (48 vs 72) | 0,51 - 3,43 | 0,53 - 3,29 |
| Direct, atacanti rapizi vs linie inalta | 1,92 - 1,47 | 2,06 - 1,43 |
| Direct, atacanti rapizi vs linie joasa | 1,31 - 1,42 | 1,36 - 1,35 |

Echipe egale: 102 victorii gazda / 70 egaluri / 68 victorii oaspeti in revizia 2 (99/70/71 anterior). Favorita gazda castiga 219/240, favorita oaspete 208/240. Avantajul gazdei este modest ajustat, diferentele mari de calitate raman mari. Nu dovedeste calibrarea pe fotbal real.

| Formatie | Puncte medii/meci, revizia 1 | Revizia 2 |
|---|---:|---:|
| 4-3-3 | 1,349 | 1,381 |
| 4-4-2 | 1,385 | 1,366 |
| 4-5-1 | 1,378 | 1,332 |
| 3-5-2 | 1,353 | 1,371 |
| 5-3-2 | 1,391 | 1,380 |

Medii simetrice gazda/oaspete, toate adversitatile, echipe egale si plan mixt/mediu/linie medie. Intervalul anterior este 0,042 puncte, nou 0,049. Pe esantionul final diferentele sunt mici, dar NU s-au redus; 4-5-1 este usor sub celelalte. Nu dovedeste absenta unei strategii dominante pe alte loturi/tactici.

Pressing revizia 2 (energie 100 initial): energie finala medie 70,60 intens / 81,27 echilibrat / 86,63 redus. Diferenta xG gazda-oaspete in prima repriza: +0,185 intens vs +0,157 echilibrat; repriza a doua +0,032 vs +0,092. Intens pe echipa initial obosita (energie 65): 35,58 energie finala fata de 46,28 echilibrat; scor mediu 1,10-1,93 vs 1,15-1,81. Pressingul intens nu este superior pe meci complet in acest esantion. Pase scurte cu pase 75: xG gazda 2,561 vs 2,484 mixt; cu pase 40: 0,859 vs 0,897. Aceste diferente sunt proprietati observate ale modelului, nu efecte garantate in orice meci.

AI, fondari seed 2026, 28 cluburi adverse din diviziile active initiale AND/CAN/ROU: 9 x 4-3-3, 6 x 4-4-2, 3 x 4-5-1, 4 x 3-5-2, 6 x 5-3-2. Toate cinci apar in AND si ROU, patru in CAN. Pressing intens la 3 cluburi (CAN), zero in celelalte doua, din cauza pragurilor si preferintelor. Esantion limitat; nu pretindem diversitate universala.

## Verificari minimale executate

- `npm test`: static 4/4 categorii, 60/60 teste functionale Basic (55 existente + 5 noi), Node 22.16.0. Testele noi acopera previzualizare fara scriere/RNG, selectie eligibila inclusiv suspendari, lot obosit, profiluri si energie, meci inceput revizia 1 cu trecere la revizia 2 abia la urmatorul meci, cupa si restaurare. Verificarile de forma si fast/segmentat existente trec. `docs/r24103-qa/tests.log`.
- Un sezon natural AND seed 2026, politica activa, complet inclusiv cupa si rollover: 93 comenzi, 16 restaurari minutul 15, 2 verificari codec, 324 contracte AI, salarii AI 89.142 EUR, sold manager 34.581 EUR, fara restante manager/AI la checkpoint. Loc 8/9, 20-24 goluri in campionat. Rezultat sportiv natural, fara victorie sau promovare garantata. `season-and.json`. Nu este o noua calibrare financiara multianuala.
- Smoke browser `scripts/check-r24102-match-isolated.py`: 5/5, zero erori de pagina; 8 teme, mobil 320/390, desktop EN, flux campionat/cupa, interventii si reluare; resurse injectate, localStorage simulata. Nu este PWA sau telefon fizic. Capturile din `docs/r24103-qa/`.
- Inventar cache regenerat. Fara suite istorice/migrari, audit multianual economic sau gate-uri noi. Nu se pretinde acceptanta proprietarului sau publicare.

Reproducere, numai cand este relevanta: `node scripts/check-r24103-sports.mjs /tmp/sports.json 240`, `npm test`, `npm run test:season`, `npm run test:browser`.

## Continuare

R24.10.4 - Squad & Market Refinement: profil comun al fotbalistului, dezvoltare si contracte, compararea ofertelor si costul total, scouting contextual; audit inainte de schimbarea valorilor. Apoi R24.10.5 economic, R24.10.6 career/world si R24.10.7 optimizare masurata. Nu introduce Advanced fara aprobarea proprietarului. Cele doua conditii de aprobare raman economia/contractele AI si politica sanctiunilor.
