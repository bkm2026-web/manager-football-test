# R25.10.17 — League Realism & Statistical Calibration

**Statut:** pachet cumulativ de audit și calibrare experimentală, nepublicat. Motorul și interfața de joc rămân exact R25.10.16. Nu există un format nou de salvare și nu se activează automat nicio variantă pilot. Data: 11 decembrie 2026.

## 1. Obiectiv și metodă

Auditul de 10.000 de meciuri izolate din R25.10.16 a arătat 25,56% egaluri, 2,90 goluri/meci și 8,39% rezultate 0–0. Testul curent examinează dacă acea distribuție se menține în cariere persistente. Eșantionul este deliberat diferit; comparația nu este pereche și nu măsoară o modificare a motorului.

- 5 țări, 4 cariere independente în fiecare, 5 sezoane consecutive per carieră: 20 de cariere și 100 de sezoane. Seed-uri 17000–17003, reutilizate între țări. Profiluri inițiale pentru manager: echilibrat, inițiativă, precaut, contraatac.
- Clubul managerului începe în ultimul eșalon disponibil și la ratingul minim al eșalonului, conform jocului. Politică fixă: sponsor local, recomandare XI la începutul sezonului, promovare de junior eligibil când lotul are sub 21 de jucători, asistent Auto, fără achiziții proactive sau injecții de bani; AI și automatizările normale rămân active.
- Toate etapele de campionat din eșalonul activ, inclusiv meciurile AI vs. AI și etapele de pauză, trec prin comenzile publice `C.command`. Cupele obligatorii și cele disponibile sunt parcurse înainte de sezonul următor. Celelalte eșaloane și ligile externe folosesc modelele simplificate deja existente; nu intră în totalul de 12.850 meciuri analizate.
- Telemetria citește rezultatul returnat de `M.advance` / `M.playHalf`, fără modificări ale stării sau ale RNG. Verifică fiecare scor față de rândul oficial al etapei. Cinci sezoane independente fără observer reproduc SHA-256 al salvărilor cu observer. Meciurile U20 sunt numărate, nu incluse în indicatorii sportivi seniori.
- Clasamentul reconciliat cu programul, numărul partidelor, punctele, golurile, promovările/retrogradările și registrul financiar; restaurări standard și compacte după fiecare sezon. Nu se inventează rezultate și nu se alterează istoricul.

## 2. Rezultate sportive — baseline R25.10.16

| Indicator | Rezultat |
|---|---:|
| Sezoane / cariere | 100 / 20 |
| Meciuri seniori | 12.850 |
| Meciuri U20 | 12.850 |
| Meciuri de cupă ale managerului | 133 |
| Victorii gazde | 4.884 (38,01%) |
| Egaluri | 3.924 (30,54%) |
| Victorii oaspeți | 4.042 (31,46%) |
| Goluri | 30.591 |
| Goluri/meci | 2,38 |
| 0–0 | 1.726 (13,43%) |
| Șuturi/meci | 25,56 |
| xG/meci | 2,39 |
| Avantaj gazde (victorii gazde minus victorii oaspeți) | 6,55 pp |
| Ambele echipe marchează | 44,12% |
| Peste 2,5 goluri | 40,02% |
| Diferență de scor ≥3 goluri | 12,88% |
| Interval egaluri între sezoane | 12,73% – 46,15% |

### Pe țări

| Țară | Sezoane | Meciuri | Gazde | Egaluri | Oaspeți | Goluri/meci | 0–0 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Andorra | 20 | 1.458 | 36,56% | 32,51% | 30,93% | 2,09 | 15,29% |
| România | 20 | 3.096 | 36,21% | 34,43% | 29,36% | 1,89 | 17,05% |
| Anglia | 20 | 3.072 | 36,23% | 34,83% | 28,94% | 1,92 | 17,38% |
| Germania | 20 | 3.024 | 37,83% | 29,70% | 32,47% | 2,38 | 10,81% |
| Gibraltar | 20 | 2.200 | 44,23% | 18,91% | 36,86% | 3,90 | 5,18% |

### Pe eșaloanele active

| Eșalon | Sezoane | Meciuri | Egaluri | Goluri/meci | 0–0 | Gazde − oaspeți |
|---|---:|---:|---:|---:|---:|---:|
| AND:1 | 1 | 90 | 24,44% | 3,02 | 7,78% | 6,67 pp |
| AND:2 | 19 | 1.368 | 33,04% | 2,03 | 15,79% | 5,56 pp |
| ENG:5 | 2 | 264 | 31,44% | 2,22 | 13,26% | 3,41 pp |
| ENG:6 | 18 | 2.808 | 35,15% | 1,89 | 17,77% | 7,66 pp |
| GER:3 | 4 | 528 | 25,00% | 2,49 | 9,28% | 6,82 pp |
| GER:4 | 16 | 2.496 | 30,69% | 2,36 | 11,14% | 5,05 pp |
| GIB:1 | 20 | 2.200 | 18,91% | 3,90 | 5,18% | 7,36 pp |
| ROU:3 | 1 | 132 | 31,82% | 2,17 | 13,64% | 6,06 pp |
| ROU:4 | 19 | 2.964 | 34,55% | 1,88 | 17,21% | 6,88 pp |

Scorurile cele mai frecvente sunt 0–0 (1.726), 1–1 (1.597), 1–0 (1.584), 0–1 (1.373) și 2–1 (859). Diferențele dintre țări sunt substanțiale. În AND II, ENG VI și ROU IV volumul ocaziilor și calitatea medie per șut sunt mai reduse decât în GIB I. Golurile observate sunt apropiate de xG-ul însumat; indiciul este modelul de ocazii și/sau distribuția forțelor, nu o discrepanță globală între probabilitățile de gol și realizările lor. Nicio concluzie de cauzalitate nu este trasă din această corelație.

## 3. Repere externe — sezonul 2024/25

| Competiție reală | N | Gazde | Egaluri | Oaspeți | Goluri/meci | 0–0 | Lider la pauză câștigă |
|---|---:|---:|---:|---:|---:|---:|---:|
| Andorra — Segona Divisio | 40 | 47,50% | 15,00% | 37,50% | 3,55 | — | — |
| Andorra — Primera Divisio | 137 | 43,80% | 21,17% | 35,04% | 3,20 | 8,03% | 82,29% |
| România — Liga II | 264 | 42,42% | 25,00% | 32,58% | 2,38 | 11,36% | 76,58% |
| România — Liga I | 319 | 41,38% | 31,03% | 27,59% | 2,32 | 10,34% | 69,66% |
| Anglia — National League North | 552 | 43,66% | 23,01% | 33,33% | 2,57 | — | — |
| Anglia — National League | 552 | 42,21% | 28,44% | 29,35% | 2,70 | 6,70% | — |
| Germania — Regionalliga West | 240 | 40,00% | 22,92% | 37,08% | 3,05 | 6,67% | 73,24% |
| Germania — 3. Liga | 380 | 45,26% | 25,26% | 29,47% | 2,90 | 5,00% | 73,71% |
| Gibraltar — Gibraltar Football League | 125 | 46,40% | 12,00% | 41,60% | 3,50 | — | — |

Datele sunt observații istorice, nu ținte obligatorii. Sursele au formate diferite (grupe, play-off, competiții regionale), iar catalogul MFW este o piramidă de joc, nu o reproducere identică. AND II are doar 40 de meciuri reale în sursa folosită. ROU IV nu are un comparator național direct verificat în această rundă; Liga II și Liga I sunt doar context. AND I are un scor neclasificat în sursă: media calculată din totalul nominal este 3,20, față de 3,23 afișat de furnizor. Nu combinăm aceste referințe într-o țintă globală.

Diferențe orientative pe eșaloane: AND II MFW 33,04% egaluri vs 15,0% real; ENG VI 35,15% vs 23,01%; GER IV 30,69% vs 22,92%; GIB I 18,91% vs 12,0%. GIB produce deja 3,90 goluri/meci față de 3,50 real, pe când ENG VI are 1,89 vs 2,57. O creștere uniformă a conversiei nu este justificată.

Surse publice consultate la 11 decembrie 2026 (numărători extrase în `reference-2024-25.json`, nu dataset integral de meciuri):

- Andorra — Segona Divisio: https://live4sport.net/soccer/league/andorra-2a-divisio-1071/ — 40 results, small sample; table lists 5 active sides, 1 with no games. Not same league format as MFW.
- Andorra — Primera Divisio: https://www.futbol24.com/national/Andorra/Primera-Divisio/2024-2025/statistics — Source includes promotion/relegation playoff and one unclassified score; use as broad comparator, not exact regular-season count.
- România — Liga II: https://www.futbol24.com/national/Romania/Liga-II/2024-2025/statistics — Source includes multiple competition stages. Higher tier than most MFW ROU observations; context only.
- România — Liga I: https://www.futbol24.com/national/Romania/Liga-I/2024-2025/statistics/ — Includes additional competition stages. Context only; no verified Liga IV comparator.
- Anglia — National League North: https://www.besoccer.com/competition/info/conference_north/2025/group1 — Regular-season group 1; match count derived from outcome totals. One regional league, not MFW synthetic national pyramid.
- Anglia — National League: https://www.soccerstats.com/home/leagues/england/national-league/england5/season/2024-2025/matchlist — Regular season; 0-0 derived as 552 minus 515 over 0.5 goals.
- Germania — Regionalliga West: https://www.futbol24.com/national/Germany/Regionalliga-West/2024-2025/statistics — One region, as reported by provider.
- Germania — 3. Liga: https://www.futbol24.com/national/Germany/3-Liga/2024-2025/statistics — Higher tier; context and possible promotions.
- Gibraltar — Gibraltar Football League: https://www.playmakerstats.com/edition/liga-gibraltar-2024-25/189070/stats — Full season including championship group. Nominal home/away and the competition format are not directly equivalent to MFW.

## 4. Reveniri, surprize și dinamica clasamentului

| Condiție | Meciuri eligibile | Câștigă | Egal | Pierde |
|---|---:|---:|---:|---:|
| Primul marcator | 11.124 | 7.923 (71,22%) | 2.198 (19,76%) | 1.003 (9,02%) |
| Lider la pauză | 7.290 | 5.742 (78,77%) | 1.188 (16,30%) | 360 (4,94%) |
| Favorit după PPG anterior | 3.150 | 1.798 (57,08%) | 823 (26,13%) | 529 (16,79%) |

Favoritul după formă este definit înainte de meci: minimum cinci jocuri per echipă în sezonul curent și diferență absolută de minimum 0,75 puncte/meci. Nu sunt cote reale sau OVR pre-meci; câmpurile de calitate din telemetrie măsoară XI-ul de la final, nu sunt folosite pentru această clasificare. Comparativ, sursele reale arată 73,24% lideri la pauză câștigători în Regionalliga West, 73,71% în 3. Liga, 76,58% în Liga II și 69,66% în Liga I. Păstrarea avantajului din MFW (78,77%) este în partea superioară a acestor repere, dar nu demonstrăm că este sistematic excesivă în fiecare ligă.

- 480 promovări și 480 retrogradări domestice, inclusiv eșaloanele inactive pe motorul rapid; verificare egalitate și apartenență unică. Managerul: 8 promovări, 6 retrogradări și 4 titluri de eșalon. 
- Manager: 2.148 partide, 573 victorii, 659 egaluri, 916 înfrângeri. Clubul pornește la rating minim, fără politică de transfer activă; această distribuție nu demonstrează dezavantaj algoritmic în modul Auto. 
- Campion: 2,17 puncte/meci în medie; ultima echipă: 0,63. Rezultate detaliate, clasamente și mutări: `runs/*/seasons.json`.

## 5. Experimente de calibrare — neactivate

Două variante separate, câte 5 sezoane de început (650 meciuri seniori fiecare), aceleași cinci țări, seed 17000, politică echilibrată. Baseline 650 meciuri preluat din cele 100 de sezoane. Se pornește din aceeași stare inițială; evoluția ligii diverge natural odată cu rezultatele. Nu este comparație pereche a aceluiași jurnal după prima divergență. Fără cote de goluri sau rescrierea scorului.

- **Decision:** reduce influența absolută a atributului de finalizare asupra alegerii șutului (numitor 520 → 1040), numai seniori cu realism activ și teren de campionat.
- **Quality:** +0,015 la termenul brut al probabilității de gol (xG) înainte de limitare, în aceleași condiții. Se păstrează decizia de șut și tragerea aleatoare existentă.

| Variantă | Meciuri | Goluri/meci | Egaluri | 0–0 | Lider la pauză câștigă |
|---|---:|---:|---:|---:|---:|
| Baseline | 650 | 2,44 | 30,62% | 11,69% | 73,92% |
| Decision | 650 | 2,33 | 32,15% | 13,38% | 79,14% |
| Quality | 650 | 2,79 | 26,00% | 9,23% | 76,22% |

### Quality: descompunere pe țări (primul sezon)

| Țară | Meciuri | Goluri/meci înainte → după | Egaluri înainte → după |
|---|---:|---:|---:|
| Andorra | 72 | 2,06 → 2,53 | 34,72% → 22,22% |
| Anglia | 156 | 1,95 → 2,46 | 30,13% → 29,49% |
| Germania | 156 | 2,62 → 2,86 | 29,49% → 22,44% |
| Gibraltar | 110 | 3,81 → 4,20 | 21,82% → 18,18% |
| România | 156 | 1,96 → 2,18 | 36,54% → 33,33% |

**Decizie:** Decision nu îmbunătățește agregatul pilot. Quality îmbunătățește agregatul și majoritatea eșaloanelor cu puține goluri, dar GIB urcă de la 3,81 la 4,20 goluri/meci, iar 0–0 în ROU crește de la 12,82% la 16,03%. Un singur seed pe țară este insuficient pentru adopție și există efecte adverse. Ambele variante sunt păstrate doar ca diff-uri reproductibile în `docs/r25-10-17-qa/pilots/`. Motorul livrat nu este niciuna dintre ele.

## 6. Validare și compatibilitate

- 100/100 sezoane validate: clasament, dublă manșă, contabilitate, apartenență, tranziții între sezoane. 200/200 round-trip-uri (100 standard + 100 compacte) din aceste stări. Cinci comparații SHA-256 observer vs. rulare independentă fără observer; toate egale.
- `npm test`: 223/223 funcționale, 4/4 statice. Nu există cod runtime nou și nu pretindem o nouă rulare de browser, worker VM sau Android fizic.
- Arhiva .16: 2.389 fișiere păstrate. Toate fișierele runtime verificate din arhiva de bază sunt identice (71/71, inclusiv motor, codec, CSS, HTML, manifest și SW); detalii în `runtime-identity.json`. SHA-256 motor: `7e13d2632ec7a8e0aa3e2d0fb132912e9b1b46c58ab694ca83bc92f1f80342d7`.
- Formatul activ rămâne `mf-r25.10.16`; nu există migrare .17. Salvările și meciurile începute nu sunt afectate. Exportul de backup JSON înaintea testelor rămâne recomandat. 
- Dimensiune maximă la rollover în eșantion: 1.913.876 octeți standard, 626.331 octeți compact. Nu reprezintă certificare de memorie sau stocare fizică.

## 7. Reproducere

Din rădăcina repository-ului (Node, Python 3; fără servicii externe pentru simulare). Folosiți un director de ieșire separat, de exemplu:

```sh
npm test
python3 scripts/check-r25-10-17-batch.py . /tmp/mfw117 4
python3 scripts/check-r25-10-17-pilots.py . /tmp/mfw117/pilots 4
python3 scripts/summarize-r25-10-17-leagues.py /tmp/mfw117
node scripts/check-r25-10-17-observer.cjs . AND /tmp/mfw117
```

`runs/`: 20 seturi de `matches.json`, `seasons.json`, `run.jsonl`. `pilots/`: 10 sezoane experimentale, 2 diff-uri și configurație. `summary.json` conține agregate și scoruri complete. `reference-2024-25.json` păstrează valorile istorice și URL-urile. `observer-*.json` confirmă lipsa efectului observării asupra salvărilor. Scripturile nu sunt încărcate de aplicație și variantele nu sunt executate în producție.

## 8. Următoarea etapă recomandată

**R25.10.18 — Contextual Chance Quality & League Diversity.** Măsurarea distribuțiilor de atribute și ocazii pe eșaloane; separarea valorii relative a apărării/portarului, spațiului și alegerii de șut de penalizarea absolută a finalizării. Teste cu seed-uri și ligi noi, inclusiv eșaloane superioare; model comun, fără bonus de scor național, fără plafon de egaluri. Compararea distanței față de repere pe fiecare ligă, nu doar agregatul; garduri pentru echitate AI/Auto/Semi, reveniri și surprize. Dacă o variantă este acceptată, versiune de motor distinctă și adoptare la limite sigure, cu păstrarea meciurilor în curs.

Nu se declară motorul calibrat universal. Cele 100 de sezoane sunt 20 de cariere de cinci sezoane, nu o carieră de 100 de ani; celelalte eșaloane și ligile externe rămân modele simplificate. Comparatoarele externe sunt un singur sezon în fiecare competiție, fără loturi echivalente. Teste pe Android fizic, PWA instalată, playtest uman și staging rămân deschise. Fără publicare sau merge fără aprobarea proprietarului.
