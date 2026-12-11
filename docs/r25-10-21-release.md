# R25.10.21 - Selective Goalkeeper Distribution & Transition Efficiency

**Status:** candidat cumulativ de audit, HOLD pentru integrare. Baza exactă R25.10.20; runtime R25.10.18, UI, PWA, codec și formate de salvare identice. Fără publicare sau merge fără aprobarea proprietarului.

## 1. Obiectiv și implementare experimentală

Team-GK .20 a compactat liniile și a implicat GK, dar a frânat progresia după recuperare. Izolarea de astăzi folosește un singur motor de bază: variantele sunt module CommonJS compilate separat prin `scripts/organization-r25-10-21.cjs`, cu ancore verificate. Nu există un al doilea joc sau o schimbare a motorului instalabil.

- **Izolare:** `team-no-gk` păstrează pressingul/tranzițiile din Team-GK refined, fără modificările GK; `geometry-only` adaugă geometria și efectul geometric asupra șutului, fără retur/relansare; `restart-only` adaugă numai reluarea din locul paradei la acel control; `distribution-only` și v2 schimbă selecția paselor GK pe geometria și formula de execuție a runtime-ului, fără celelalte modificări. Aceste controale permit atribuiri mai precise decât compararea a două pachete întregi.
- **GK clasic/sweeper:** profil derivat din instrucțiunile curente (linie high sau construcție short fără linie low/mentalitate defensivă). În candidatul final adâncimea nominală în unități de teren este 35–86 pentru clasic, 50–142 pentru sweeper, ajustată după poziția mingii și posesie; la apărare păstrează limita față de minge. Profilul nu este un rol individual selectabil în UI și nu implementează ieșire distinctă la centrare, catch/parry sau tackling GK.
- **Distribuție:** scurt <=180, mediu <=360, lung >360; se compară spațiul receptorului, culoarul, riscul estimat de execuție, progresul și planul short/balanced/direct. Nu se impune o cotă de pase; execuția folosește RNG și formula existentă variantei Connected. În `distribution-only`, scorul de selecție penalizează culoarul ca estimare conservatoare, fără să modifice formula de execuție a runtime-ului.
- **Retur selectiv (`selective-risk-context`):** numai în treimea proprie, sub presiune <150, înapoi cu >=20 unități, lungime <=300, culoar >=45 și spațiu GK >=80. Nu există retur în aceeași secvență după ce GK a fost actor sau țintă; nu se repetă returul dacă secvența precedentă a aceleiași echipe (minut anterior) conținea o pasă spre GK. Se evită returul dacă există pasă cu progres >=70, culoar >=45 și probabilitate estimată >=0,84. Altfel, returul poate înlocui opțiunea preferată dacă probabilitatea sa este >=0,88 și avantajul de probabilitate >=0,10 pentru o pasă înainte de >=50, respectiv >=0,055 pentru celelalte. Nu este impus succesul: execuția păstrează RNG. Nu se adaugă extrageri RNG pentru outlet.
- **Tranziții și rest defense:** compresie longitudinală moderată, fundași centrali păstrați puțin mai adânc în atac, preferință de progresie în primele două acțiuni după intercepție, presor/ecranare și acoperire; se păstrează fereastra derivată din jurnal (nu tracking continuu). Aceeași politică AI/Auto/Semi. Candidatul nu interzice absolut returul după recuperare: o recuperare adâncă poate cere reconstrucție. Portarul nu șutează în joc deschis. Reluarea paradei din poziția intervenției, fără catch/parry distinct.

## 2. Pilot (2.016 simulări)

Nouă grupe AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I, seed de lot 21001, 16 scenarii per grupă, context .18 off. 14 variante x 144 scenarii. Primele filtre au fost prea restrictive: 2.950/2.964 retururi Team-GK aveau loc în primele două acțiuni după recuperare. Interdicția absolută a eliminat aproape toate retururile. Relaxarea geometrică singură (`selective-context`) a readus prea multe; comparația riscului estimat a păstrat un compromis. Toate piloturile păstrează aceleași intrări; niciun coeficient nu este modificat după blocarea candidatului.

| Variantă | Meciuri | Goluri/meci | Egaluri | 0-0 | Retur GK/meci | Reușită pase GK | Tranziții cu șut | Acoperire DEF |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| baseline | 144 | 3,28 | 22,92% | 9,03% | 0,00 | 52,42% | 22,36% | 0,89 |
| distribution-only | 144 | 3,00 | 32,64% | 13,89% | 0,00 | 78,92% | 22,98% | 0,83 |
| distribution-only-v2 | 144 | 3,00 | 31,94% | 13,89% | 0,02 | 78,90% | 23,05% | 0,83 |
| geometry-only | 144 | 3,29 | 22,22% | 9,72% | 0,00 | 65,00% | 23,69% | 0,88 |
| restart-only | 144 | 3,97 | 17,36% | 5,56% | 0,00 | 64,14% | 23,58% | 0,86 |
| selective-context | 144 | 3,10 | 29,17% | 6,94% | 16,90 | 77,12% | 21,78% | 0,86 |
| selective | 144 | 3,67 | 21,53% | 6,25% | 0,00 | 76,89% | 24,51% | 0,82 |
| selective-fast | 144 | 3,20 | 19,44% | 6,94% | 0,01 | 76,62% | 26,00% | 0,97 |
| selective-fast-v2 | 144 | 3,46 | 19,44% | 6,25% | 0,03 | 77,26% | 25,69% | 0,97 |
| selective-fast-v3 | 144 | 3,45 | 19,44% | 6,25% | 0,03 | 77,26% | 25,74% | 0,97 |
| selective-risk-context | 144 | 3,33 | 23,61% | 6,25% | 9,51 | 77,14% | 23,95% | 0,91 |
| selective-risk | 144 | 3,45 | 19,44% | 6,25% | 0,01 | 77,19% | 25,72% | 0,97 |
| team-gk-refined | 144 | 3,53 | 25,00% | 8,33% | 20,58 | 68,86% | 20,41% | 0,78 |
| team-no-gk | 144 | 3,76 | 22,22% | 7,64% | 0,00 | 64,23% | 24,24% | 0,87 |

Candidatul `selective-risk-context` este fixat după pilot: hash în `candidate.sha256`; guardrails în `acceptance-criteria.json`, înainte de holdout. Piloturile anterioare rafinărilor nu au toate coloanele noi de diagnostic; valorile neobservate rămân n/a în sumar. Pragurile sunt criterii inginerești provizorii, nu ținte impuse motorului și nu sunt calibrate pe tracking extern.

## 3. Holdout independent (1.944 jurnale)

Seed-uri 21002, 21003; 9 grupe x 18 scenarii x 2 seed-uri = 324 scenarii distincte, repetate în două contexte și trei variante. Total 1.944 jurnale validate determinist. Intrările pereche (cluburi, planuri, XI/seed din generator comun și calități) sunt reconciliate. Numerele de acțiuni sunt cumulate pentru ambele echipe; ratele sunt calculate cu numitorii agregați.


### Context .18 dezactivat

| Indicator | Baseline | Team-GK .20 | Candidat .21 |
| --- | --- | --- | --- |
| Goluri/meci | 2,81 | 2,88 | 2,79 |
| Egaluri | 24,07% | 23,46% | 26,85% |
| 0-0 | 9,26% | 8,33% | 8,95% |
| Victorii gazde | 45,37% | 44,75% | 40,74% |
| Marjă >=3 goluri | 16,67% | 17,59% | 18,21% |
| Primul marcator pierde | 9,18% | 7,74% | 11,19% |
| Liderul la pauză pierde | 5,42% | 5,45% | 6,64% |
| Șuturi/meci | 25,88 | 25,52 | 26,48 |
| Pase MID | 12,38% | 26,35% | 24,60% |
| Pase MID-FWD/meci | 19,95 | 41,07 | 38,29 |
| Pase prin culoare ocupate | 57,21% | 50,26% | 51,48% |
| DEF-MID (unități) | 211,99 | 169,11 | 184,91 |
| MID-ATT (unități) | 264,99 | 225,71 | 230,86 |
| Acoperire locală DEF | 1,01 | 0,90 | 1,04 |
| Presiune apropiată | 92,30% | 80,40% | 85,28% |
| Ecranare condiționată | 66,89% | 67,17% | 69,99% |
| Pase GK/meci | 23,46 | 45,36 | 34,17 |
| Reușită pase GK | 53,88% | 70,93% | 76,98% |
| Retur GK/meci | 0,00 | 20,53 | 8,19 |
| Reușită retur GK | n/a | 96,83% | 96,50% |
| Pase GK scurte | 0,00% | 2,10% | 23,61% |
| Pase GK medii | 1,43% | 42,80% | 34,43% |
| Pase GK lungi | 98,57% | 55,10% | 41,96% |
| Reușită GK scurte | n/a | 92,21% | 91,32% |
| Reușită GK medii | 77,98% | 83,15% | 86,91% |
| Reușită GK lungi | 53,53% | 60,63% | 60,75% |
| Pase GK reușite cu progres >=100 | 53,88% | 70,29% | 65,36% |
| Reluări comparabile din locul paradei | 0,00% | 100,00% | 100,00% |
| Adâncime GK | 52,48 | 83,59 | 72,84 |
| Tranziții cu intrare în treimea finală | 60,71% | 51,30% | 54,24% |
| Tranziții cu șut | 20,21% | 18,15% | 21,72% |
| Tranziții cu gol | 1,94% | 1,99% | 2,08% |
| Tranziții cu pierdere | 57,38% | 51,68% | 52,60% |
| Prima pasă de tranziție reușită, progres >=35 | 65,01% | 31,91% | 56,42% |
| Secvențe A-B-C/meci | 31,65 | 59,10 | 55,04 |
| Șuturi DEF | 0,03% | 0,00% | 0,00% |
| Șuturi MID | 1,15% | 4,66% | 5,74% |
| Șuturi ATT | 98,82% | 95,34% | 94,26% |

| Țară/eșalon | Meciuri/variantă | Goluri/meci baseline → .21 | Egaluri baseline → .21 | 0-0 baseline → .21 | Tranziții cu șut baseline → .21 |
| --- | --- | --- | --- | --- | --- |
| AND-1 | 36 | 3,94 → 3,81 | 11,11% → 19,44% | 0,00% → 8,33% | 24,80% → 28,23% |
| AND-2 | 36 | 2,89 → 3,00 | 25,00% → 22,22% | 2,78% → 5,56% | 20,92% → 23,29% |
| ENG-1 | 36 | 2,53 → 2,47 | 25,00% → 33,33% | 8,33% → 11,11% | 20,00% → 21,96% |
| ENG-6 | 36 | 2,03 → 2,00 | 27,78% → 33,33% | 11,11% → 11,11% | 15,20% → 14,43% |
| GER-1 | 36 | 3,11 → 2,58 | 16,67% → 22,22% | 5,56% → 8,33% | 21,56% → 23,35% |
| GER-4 | 36 | 2,44 → 1,94 | 30,56% → 30,56% | 11,11% → 11,11% | 17,45% → 18,78% |
| GIB-1 | 36 | 4,19 → 4,47 | 5,56% → 19,44% | 2,78% → 5,56% | 26,49% → 29,55% |
| ROU-1 | 36 | 2,36 → 3,00 | 44,44% → 33,33% | 16,67% → 8,33% | 20,00% → 21,36% |
| ROU-4 | 36 | 1,78 → 1,83 | 30,56% → 27,78% | 25,00% → 11,11% | 15,87% → 16,06% |


### Context .18 activat

| Indicator | Baseline | Team-GK .20 | Candidat .21 |
| --- | --- | --- | --- |
| Goluri/meci | 2,91 | 3,04 | 2,99 |
| Egaluri | 22,84% | 24,38% | 26,54% |
| 0-0 | 8,33% | 8,02% | 6,48% |
| Victorii gazde | 44,75% | 46,30% | 41,67% |
| Marjă >=3 goluri | 16,05% | 17,28% | 18,21% |
| Primul marcator pierde | 9,76% | 9,06% | 11,22% |
| Liderul la pauză pierde | 6,40% | 5,47% | 7,11% |
| Șuturi/meci | 25,96 | 25,56 | 26,61 |
| Pase MID | 12,26% | 26,49% | 24,65% |
| Pase MID-FWD/meci | 19,96 | 41,25 | 38,37 |
| Pase prin culoare ocupate | 57,18% | 50,23% | 51,45% |
| DEF-MID (unități) | 211,99 | 169,22 | 184,86 |
| MID-ATT (unități) | 264,96 | 225,66 | 230,85 |
| Acoperire locală DEF | 1,01 | 0,91 | 1,04 |
| Presiune apropiată | 92,30% | 80,46% | 85,42% |
| Ecranare condiționată | 66,72% | 67,16% | 70,03% |
| Pase GK/meci | 23,42 | 45,12 | 34,03 |
| Reușită pase GK | 54,22% | 71,20% | 77,04% |
| Retur GK/meci | 0,00 | 20,43 | 8,21 |
| Reușită retur GK | n/a | 96,93% | 96,80% |
| Pase GK scurte | 0,00% | 2,09% | 23,58% |
| Pase GK medii | 1,40% | 43,20% | 34,63% |
| Pase GK lungi | 98,60% | 54,71% | 41,79% |
| Reușită GK scurte | n/a | 92,46% | 91,19% |
| Reușită GK medii | 78,30% | 83,34% | 86,86% |
| Reușită GK lungi | 53,88% | 60,80% | 60,92% |
| Pase GK reușite cu progres >=100 | 54,22% | 70,55% | 65,49% |
| Reluări comparabile din locul paradei | 0,00% | 100,00% | 100,00% |
| Adâncime GK | 52,46 | 83,54 | 72,78 |
| Tranziții cu intrare în treimea finală | 60,42% | 51,24% | 54,19% |
| Tranziții cu șut | 20,11% | 18,06% | 21,71% |
| Tranziții cu gol | 2,08% | 2,19% | 2,28% |
| Tranziții cu pierdere | 57,78% | 51,58% | 52,70% |
| Prima pasă de tranziție reușită, progres >=35 | 64,66% | 31,88% | 56,27% |
| Secvențe A-B-C/meci | 31,60 | 59,25 | 54,95 |
| Șuturi DEF | 0,03% | 0,00% | 0,00% |
| Șuturi MID | 1,02% | 4,61% | 5,72% |
| Șuturi ATT | 98,95% | 95,39% | 94,28% |

| Țară/eșalon | Meciuri/variantă | Goluri/meci baseline → .21 | Egaluri baseline → .21 | 0-0 baseline → .21 | Tranziții cu șut baseline → .21 |
| --- | --- | --- | --- | --- | --- |
| AND-1 | 36 | 4,19 → 4,08 | 11,11% → 13,89% | 0,00% → 5,56% | 24,57% → 28,52% |
| AND-2 | 36 | 3,33 → 3,92 | 13,89% → 25,00% | 0,00% → 2,78% | 21,25% → 22,95% |
| ENG-1 | 36 | 2,28 → 2,42 | 27,78% → 27,78% | 11,11% → 11,11% | 20,08% → 21,27% |
| ENG-6 | 36 | 2,33 → 2,19 | 27,78% → 30,56% | 8,33% → 5,56% | 14,96% → 14,93% |
| GER-1 | 36 | 2,69 → 2,33 | 22,22% → 27,78% | 5,56% → 11,11% | 21,19% → 23,05% |
| GER-4 | 36 | 2,47 → 1,94 | 27,78% → 30,56% | 11,11% → 11,11% | 17,41% → 18,78% |
| GIB-1 | 36 | 4,47 → 4,89 | 5,56% → 11,11% | 2,78% → 0,00% | 26,51% → 29,58% |
| ROU-1 | 36 | 2,19 → 2,75 | 44,44% → 30,56% | 22,22% → 8,33% | 20,14% → 22,59% |
| ROU-4 | 36 | 2,25 → 2,42 | 25,00% → 41,67% | 13,89% → 2,78% | 15,36% → 15,20% |

## 4. Cariere persistente (18 sezoane)

Seed 21004, câte un sezon per carieră: AND/ROU/ENG/GER/GIB primul eșalon context off (10 sezoane); ROU/GIB primul eșalon context on (4); AND II și ROU IV cariere naturale context off (4). Baseline și candidat au 9 hash-uri inițiale identice. Stările QA de prim eșalon sunt sintetice, respectă validatorul de carieră și apartenența domestică; nu reprezintă promovări naturale. Toate comenzile ulterioare sunt cele reale ale jocului. După rezultate diferite, loturile și pregătirea pot diverge: acestea sunt comparații de cariere, nu perechi de meciuri perfect identice pe toată durata.

3.408 meciuri seniori, 3.408 U20, 83 meciuri de cupă ale managerilor; 36 round-trip standard/compact ale stărilor de final sezon. Clasamente, puncte, identități, promovări/retrogradări și registru financiar validate. În lab, cupele și U20 păstrează regulile originale. Salvările experimentale sunt neversionate, exclusiv în laborator, nu pentru distribuție sau migrare în runtime.


### Context .18 dezactivat

| Indicator | Baseline | Candidat |
| --- | --- | --- |
| Meciuri | 1354 | 1354 |
| Goluri/meci | 3,25 | 3,11 |
| Egaluri | 22,60% | 23,41% |
| 0-0 | 7,02% | 7,24% |
| Victorii gazde | 41,65% | 42,32% |
| Marjă >=3 goluri | 20,97% | 20,97% |
| Primul marcator pierde | 11,20% | 10,67% |
| Liderul la pauză pierde | 6,36% | 6,25% |
| Șuturi/meci | 29,88 | 28,76 |
| Pase MID | 7,91% | 23,75% |
| Pase MID-FWD/meci | 12,96 | 39,67 |
| Pase prin culoare ocupate | 56,39% | 48,11% |
| DEF-MID (unități) | 209,34 | 181,71 |
| MID-ATT (unități) | 264,63 | 230,08 |
| Acoperire locală DEF | 1,08 | 1,05 |
| Presiune apropiată | 91,48% | 83,91% |
| Ecranare condiționată | 69,91% | 73,17% |
| Pase GK/meci | 25,73 | 33,87 |
| Reușită pase GK | 54,07% | 82,22% |
| Retur GK/meci | 0,00 | 8,38 |
| Reușită retur GK | n/a | 97,33% |
| Pase GK scurte | 0,00% | 46,28% |
| Pase GK medii | 0,98% | 30,17% |
| Pase GK lungi | 99,02% | 23,55% |
| Reușită GK scurte | n/a | 91,03% |
| Reușită GK medii | 83,63% | 87,09% |
| Reușită GK lungi | 53,78% | 58,69% |
| Pase GK reușite cu progres >=100 | 54,07% | 60,32% |
| Reluări comparabile din locul paradei | 0,00% | 100,00% |
| Adâncime GK | 52,54 | 70,95 |
| Tranziții cu intrare în treimea finală | 62,65% | 55,58% |
| Tranziții cu șut | 22,93% | 23,88% |
| Tranziții cu gol | 2,24% | 2,47% |
| Tranziții cu pierdere | 54,14% | 48,46% |
| Prima pasă de tranziție reușită, progres >=35 | 66,07% | 56,62% |
| Secvențe A-B-C/meci | 34,92 | 61,74 |
| Șuturi DEF | 0,03% | 0,02% |
| Șuturi MID | 0,37% | 4,10% |
| Șuturi ATT | 99,60% | 95,88% |

| Țară/eșalon | Meciuri/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
| --- | --- | --- | --- | --- | --- |
| AND-1 | 90 | 3,51 → 3,27 | 20,00% → 23,33% | 7,78% → 7,78% | 22,86% → 26,47% |
| AND-2 | 72 | 2,04 → 2,04 | 27,78% → 27,78% | 20,83% → 12,50% | 15,74% → 17,58% |
| ENG-1 | 380 | 3,68 → 3,53 | 19,74% → 21,58% | 2,63% → 3,95% | 25,74% → 27,26% |
| GER-1 | 306 | 3,46 → 3,15 | 20,92% → 19,28% | 3,27% → 5,23% | 24,59% → 25,51% |
| GIB-1 | 110 | 4,01 → 4,34 | 16,36% → 14,55% | 5,45% → 4,55% | 26,65% → 27,34% |
| ROU-1 | 240 | 3,09 → 3,05 | 22,50% → 29,58% | 5,83% → 7,50% | 22,55% → 23,17% |
| ROU-4 | 156 | 1,90 → 1,60 | 36,54% → 30,77% | 21,15% → 17,95% | 15,14% → 13,86% |


### Context .18 activat

| Indicator | Baseline | Candidat |
| --- | --- | --- |
| Meciuri | 350 | 350 |
| Goluri/meci | 3,37 | 3,32 |
| Egaluri | 20,86% | 20,86% |
| 0-0 | 5,43% | 6,00% |
| Victorii gazde | 42,00% | 44,29% |
| Marjă >=3 goluri | 21,14% | 25,43% |
| Primul marcator pierde | 11,18% | 7,90% |
| Liderul la pauză pierde | 3,06% | 4,59% |
| Șuturi/meci | 30,54 | 29,83 |
| Pase MID | 8,68% | 22,01% |
| Pase MID-FWD/meci | 14,02 | 35,97 |
| Pase prin culoare ocupate | 58,61% | 52,42% |
| DEF-MID (unități) | 209,58 | 183,23 |
| MID-ATT (unități) | 265,07 | 229,99 |
| Acoperire locală DEF | 0,96 | 0,96 |
| Presiune apropiată | 90,98% | 84,60% |
| Ecranare condiționată | 65,04% | 68,40% |
| Pase GK/meci | 26,59 | 35,53 |
| Reușită pase GK | 55,10% | 81,26% |
| Retur GK/meci | 0,00 | 8,53 |
| Reușită retur GK | n/a | 97,02% |
| Pase GK scurte | 0,00% | 41,58% |
| Pase GK medii | 0,60% | 31,30% |
| Pase GK lungi | 99,40% | 27,12% |
| Reușită GK scurte | n/a | 91,26% |
| Reușită GK medii | 82,14% | 86,66% |
| Reușită GK lungi | 54,94% | 59,70% |
| Pase GK reușite cu progres >=100 | 55,10% | 64,15% |
| Reluări comparabile din locul paradei | 0,00% | 100,00% |
| Adâncime GK | 52,50 | 74,27 |
| Tranziții cu intrare în treimea finală | 62,21% | 56,07% |
| Tranziții cu șut | 23,82% | 24,62% |
| Tranziții cu gol | 2,28% | 2,58% |
| Tranziții cu pierdere | 54,23% | 48,11% |
| Prima pasă de tranziție reușită, progres >=35 | 65,75% | 55,93% |
| Secvențe A-B-C/meci | 34,68 | 60,33 |
| Șuturi DEF | 0,01% | 0,01% |
| Șuturi MID | 0,51% | 3,79% |
| Șuturi ATT | 99,48% | 96,19% |

| Țară/eșalon | Meciuri/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
| --- | --- | --- | --- | --- | --- |
| GIB-1 | 110 | 4,17 → 4,19 | 17,27% → 14,55% | 3,64% → 3,64% | 26,58% → 27,94% |
| ROU-1 | 240 | 3,00 → 2,92 | 22,50% → 23,75% | 6,25% → 7,08% | 22,65% → 23,24% |

## 5. Evaluare și decizie de release

**HOLD.** Holdout off: retur GK 20,53 → 8,19/meci (-60,1%) față de .20; tranziții cu șut 18,15% → 21,72%, peste baseline 20,21%. Reușita paselor GK crește de la 53,88% la 76,98%, cele trei benzi sunt observate. DEF-MID rămâne mai mică decât baseline (211,99 → 184,91); acoperirea locală 1,015 → 1,041. În schimb, intrarea în treimea finală după recuperare rămâne sub baseline (60,71% → 54,24%). Presiunea apropiată scade 92,30% → 85,28%. Egalurile depășesc guardrail-ul de +2,5 pp în ambele contexte (+2,78 pp off, +3,70 pp on).

În carierele persistente off, 1.354 meciuri/variantă: 22,60% → 23,41% egaluri, 7,02% → 7,24% 0-0, 3,25 → 3,11 goluri/meci, 22,93% → 23,88% tranziții cu șut. În ROU I, egalurile 22,50% → 29,58%; în ROU IV, golurile 1,90 → 1,60, deși egalurile/0-0 scad. În context on, 350 meciuri/variantă: egalurile rămân 20,86%, dar marjele de >=3 goluri cresc 21,14% → 25,43%. O singură carieră/țară/context și grupe mici în holdout nu certifică realismul universal.

Reluările comparabile din poziția paradei sunt 6.353/6.353 în holdout și 21.786/21.786 în carierele candidatului. Nu implică automat toate paradele (exclude pauza și cazurile fără următoarea secvență comparabilă). Retururile sunt tot mai des după recuperare, însă nu au o probabilitate de succes impusă. Nu atribui întregul rezultat unei singure componente: profilul GK, geometria, pressingul, distribuția și progresia interacționează.

Criterii înghețate: creștere max +2,5 pp la egaluri și 0-0; schimbare absolută goluri/meci max 0,35; scădere max 1,5 pp la tranzițiile cu șut; acoperire locală cel puțin 90% din baseline; reducere retururi GK cel puțin 35% față de .20 în holdout; reușita paselor GK nu scade; toate cele 3 benzi observate. Verificări separat pe contexte și cohorte; `acceptance-results.json` păstrează valorile și pragurile. Compararea retururilor cu .20 nu se aplică pe cariere (nu există control .20 pe același seed persistent). Nu se ajustează rezultatele pentru a satisface pragurile.

Niciun patch sportiv nou nu este activat. `distribution-only` nu a trecut pilotul (egaluri 32,64% vs 22,92% baseline), iar v2 rămâne similar (31,94%); `geometry-only` și `restart-only` folosesc baza Team experimentală, deci nu există dovadă de adoptare independentă în runtime. Se păstrează toate variantele și nu se declară integrare incrementală finalizată. Nu se creează format nou de salvare.

## 6. Definiții

Teren 1000 x 600 unități, nu metri. DEF-MID/MID-ATT = distanța medianelor longitudinale ale liniilor defensive; acoperire locală DEF = fundași spre propria poartă la sub 170 de unități de minge; presiune apropiată = adversar non-GK la sub 100; ecranare = alt adversar non-GK la sub 170 spre poartă, condiționată de presiune; culoar ocupat = adversar la sub 45 unități de segment între 12% și 88%. Sunt proxy-uri geometrice, nu date de tracking real. GK scurt <=180, mediu <=360, lung >360; reușită = pase ok / pase. Tranziție = posesie din minutul imediat următor intercepției adverse (exclude pauza); intrare = acțiune reușită care traversează limita treimii finale. A-B-C = două pase consecutive către trei ID-uri distincte în aceeași posesie. Prima pasă de tranziție progresivă = pasă efectuată în prima acțiune, reușită și progres >=35. Ratele de șut după recuperare sunt șuturi/posesii de tranziție (maximum un șut/posesie). Shot role = rolul slotului în cadrul reconstruit.

## 7. Validare tehnică și reproducere

- 244/244 regresie funcțională (6 teste noi), 4/4 static.
- 32/32 Auto vs. AI (identitate sportivă), 32/32 live pas cu pas vs. full, 8/8 Semi cu toate propunerile aprobate vs. Auto, contexte on/off. Teste read-only, geometrie replay, maximum un retur per secvență, limite propriei treimi și presiunii, toate cele 3 benzi și continuarea după paradă. `validateBasic` reface fiecare jurnal izolat.
- 36/36 round-trip de final sezon plus 10/10 round-trip stări QA inițiale. Nu este un audit nou al tuturor arhivelor istorice.
- 84/84 fișiere runtime identice SHA-256 cu arhiva .20. 11/11 Service Worker VM (.16 -> runtime .18); nu este instalare fizică. UI, Android fizic, PWA instalată, FPS, baterie, memorie nu au fost retestate.
- 7.368 simulări seniori total: 2.016 pilot + 1.944 holdout + 3.408 persistente; 3.408 U20 și 83 cupe manager separat. Nu sunt 7.368 de intrări independente: același scenariu rulează pe mai multe variante.

Dovezi: `docs/r25-10-21-qa/` (configurații, rânduri/meci, sezoane, loguri, diffs, hash-uri, sumar și evaluare guardrails). Reproducere, Node.js 22 și Python 3, din rădăcina repo:

```sh
npm test
npm run test:selective-gk-pilot
npm run test:selective-gk-holdout
npm run test:selective-gk-persistent
npm run test:selective-gk-summary
# Pentru evaluarea unei noi rulări, copiază criteria JSON nemodificat în folderul de rezultate.
cp docs/r25-10-21-qa/acceptance-criteria.json /tmp/mfw121/
python3 scripts/check-r25-10-21-gates.py /tmp/mfw121
node scripts/check-r25-10-6-worker.mjs /cale/catre/runtime-r25.10.16 .
```

**NEXT: R25.10.22 - Incremental Match Engine Integration & Attacking Progression.** Izolați pe runtime nealterat reluarea după paradă, geometria GK și distribuția, fără pressing/compactitate; folosiți aceleași guardrails și un eșantion confirmator independent. Rezolvați pierderea de progresie către treimea finală și ROU I/IV. Integrați doar subcomponente care trec testele cu marker versionat, migrare sigură și UI RO/EN dacă există control; nu activați integral laboratorul. Final Acceptance & Staging rămâne blocată până la validare fizică și aprobare. Export backup JSON înainte de activarea .18 existentă.
