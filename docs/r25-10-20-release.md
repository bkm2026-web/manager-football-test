# R25.10.20 - Full Team Coordination & Goalkeeper Organization

**Status:** candidat cumulativ de audit, nepublicat. Baza exactă R25.10.19; motorul activ, UI, PWA, codec-ul și formatele de salvare rămân identice cu .19 (runtime .18). Variantele noi rulează exclusiv în laboratorul QA. Nu se activează Team-GK în aplicație; nu se publică sau merge fără aprobarea proprietarului.

## 1. Obiectiv și diagnostic

Extindere explicită GK + DEF + MID + ATT. Connected .19 a îmbunătățit construcția prin mijloc, dar distanța longitudinală DEF-MID și acoperirea locală nu s-au rezolvat. În runtime portarul este exclus din lista destinatarilor unei pase; în joc deschis, atât parada cât și ratarea declanșează aceeași repunere din poziție fixă. Geometria sa era aproape fixă. Auditul separă aceste probleme de finalizarea ocaziilor și de diversitatea tactică.

## 2. Implementări experimentale

- **DEF / pressing:** compactare longitudinală a liniilor (fundașii avansează controlat, atacanții coboară fără minge). Presor principal limitat, al doilea jucător deplasat către o zonă de ecranare spre propria poartă; păstrează instrucțiunile tactice. Nu garantează acoperirea locală.
- **MID / ATT / tranziții:** moștenește Connected (.19). Fereastră de două acțiuni la posesia imediat următoare unei intercepții adverse din minutul anterior, nu după pauză. Mijlocașii și atacanții echipei care recuperează avansează, echipa care pierde se repliază. Preferință moderată pentru progresie și un al treilea jucător. Varianta rafinată intensifică presorul apropiat la pressing high în această fereastră. Nu reprezintă tracking continuu al curselor sau o acțiune nouă de joc.
- **GK:** adâncime de sprijin dependentă de poziția mingii, linia defensivă și posesie; limite pentru a nu trece dincolo de mingea aflată lângă propria poartă. Poziționare laterală în funcție de unghi; ajustare xG de maximum +/-0,018 față de reperul geometric, nu înlocuiește atributul save. Refolosește evenimentele existente: un portar eligibil poate primi o pasă înapoi în treimea proprie, prin culoar liber, sub presiune; cel mult o dată în secvență și nu după ce a pasat în acea secvență. Când construiește non-direct, portarul preferă DEF/MID. După o paradă din joc deschis, mingea revine portarului din poziția intervenției; ratarea rămâne repunere. Portarul nu șutează în joc deschis. Nu există distincție catch/parry, mingi aeriene, ieșiri la centrări, plonjon sau rol sweeper-keeper selectabil.

Implementarea folosește `scripts/organization-r25-10-20.cjs`, cu ancore verificate exact o dată; varianta experimentală se compilează separat. `spatialFrames` reface fereastra de tranziție din jurnal și reproduce geometria pasei și a paradei. Nu se modifică fișierele aplicației, jucătorii, regulile AI/Auto/Semi sau formatul de salvare. Alegerea destinatarului poate consuma extrageri RNG diferite în varianta nouă, dar replay-ul rămâne determinist în interiorul fiecărei variante.

## 3. Pilot și alegerea candidatului

9 grupe (AND I/II, ROU I/IV, ENG I/VI, GER I/IV, GIB I), seed de lot 20001, 18 scenarii/grupă. Formații și tactici inițiale variate, aceleași XI, planuri și seed-uri pentru variante. Context .18 dezactivat. În prima rulare 7 variante (1.134 jurnale), apoi 2 variante rafinate (324 jurnale). Total pilot: 1.458. Scorurile nu sunt forțate.

Prima opțiune de retur la portar nu a fost selectată niciodată. Refinarea extinde criteriul la 333 unități de progres, distanță maximă 300, presiune sub 170 și favorizează culoarul liber. Pentru Team-GK refined s-a adăugat și contrapressingul condiționat de tactică high și proximitate, numai în fereastra de tranziție. Coeficienții au fost fixați după pilot, înainte de holdout. Hash-ul candidatului este în `candidate.sha256`. Denumirea scurtă Team-GK din raport se referă la `team-gk-refined`.

| Variantă | Meciuri | Goluri/meci | Egaluri | 0-0 | Pase GK/meci | Retur GK/meci | DEF-MID |
| --- | --- | --- | --- | --- | --- | --- | --- |
| baseline | 162 | 2,95 | 30,25% | 11,11% | 23,72 | 0,00 | 212,7 |
| connected | 162 | 2,86 | 24,07% | 8,64% | 24,03 | 0,00 | 213,8 |
| pressing | 162 | 3,06 | 26,54% | 9,26% | 25,10 | 0,00 | 180,2 |
| transitions | 162 | 3,04 | 24,07% | 9,88% | 24,55 | 0,00 | 206,1 |
| goalkeeper | 162 | 2,75 | 35,80% | 9,88% | 24,05 | 0,00 | 213,8 |
| team | 162 | 2,96 | 29,63% | 13,58% | 26,35 | 0,00 | 172,9 |
| team-gk | 162 | 3,24 | 27,16% | 6,79% | 27,23 | 0,00 | 172,5 |
| goalkeeper-refined | 162 | 2,76 | 22,84% | 11,11% | 41,91 | 19,15 | 213,6 |
| team-gk-refined | 162 | 2,87 | 24,07% | 11,73% | 46,27 | 20,93 | 169,9 |


## 4. Holdout independent

Seed-uri 20002 și 20003, 20 scenarii/grupă/seed, 360 scenarii distincte, ambele contexte .18, trei variante: baseline, Connected și Team-GK. Total 2.160 de jurnale validate. Inputurile sunt reconciliate per pereche. Indicatorii pentru ambele echipe sunt cumulați pe meci; ratele folosesc numitorii agregați.


### Context .18 dezactivat

| Indicator | Baseline | Connected | Team-GK |
| --- | --- | --- | --- |
| Goluri/meci | 2,81 | 3,06 | 2,86 |
| Egaluri | 28,06% | 22,78% | 29,44% |
| 0-0 | 9,44% | 8,89% | 11,39% |
| Victorii gazde | 36,94% | 37,22% | 33,61% |
| Marjă de minimum 3 goluri | 16,39% | 15,56% | 18,06% |
| Primul marcator pierde | 9,82% | 13,41% | 9,72% |
| Liderul la pauză pierde | 6,10% | 10,39% | 4,61% |
| Șuturi/meci | 26,60 | 26,49 | 26,27 |
| Pase MID | 11,00% | 29,03% | 26,04% |
| Pase prin culoare ocupate | 55,61% | 45,40% | 49,17% |
| DEF-MID | 211,69 | 212,28 | 168,75 |
| MID-ATT | 264,54 | 264,05 | 225,50 |
| Acoperire locală DEF | 0,99 | 0,95 | 0,88 |
| Presiune apropiată | 92,36% | 91,40% | 80,82% |
| Ecranare condiționată de presiune | 67,46% | 66,05% | 67,28% |
| Pase GK/meci | 23,97 | 23,44 | 45,64 |
| Reușită pase GK | 53,67% | 68,76% | 70,87% |
| Retur GK/meci | 0,00 | 0,00 | 20,80 |
| Retur GK din total pase | 0,00% | 0,00% | 10,75% |
| Reușită retur GK | n/a | n/a | 96,98% |
| Pase GK scurte | 0,00% | 1,85% | 2,22% |
| Reluare din poziția paradei | 0,00% | 0,00% | 100,00% |
| Adâncime GK (unități) | 52,53 | 52,89 | 83,03 |
| Tranziții cu intrare în treimea finală | 59,77% | 57,75% | 50,32% |
| Tranziții cu șut | 21,30% | 19,59% | 18,22% |
| Tranziții cu gol | 1,91% | 2,09% | 1,78% |
| Tranziții cu pierdere | 57,62% | 55,70% | 53,04% |
| Secvențe A-B-C/meci | 32,69 | 50,00 | 60,80 |


### Context .18 activat

| Indicator | Baseline | Connected | Team-GK |
| --- | --- | --- | --- |
| Goluri/meci | 2,96 | 3,16 | 2,97 |
| Egaluri | 26,39% | 23,33% | 27,78% |
| 0-0 | 9,17% | 8,33% | 10,28% |
| Victorii gazde | 37,78% | 37,50% | 35,00% |
| Marjă de minimum 3 goluri | 16,39% | 16,39% | 16,11% |
| Primul marcator pierde | 9,48% | 13,33% | 11,76% |
| Liderul la pauză pierde | 4,61% | 10,21% | 6,05% |
| Șuturi/meci | 26,65 | 26,61 | 26,23 |
| Pase MID | 10,96% | 29,11% | 26,01% |
| Pase prin culoare ocupate | 55,67% | 45,47% | 49,22% |
| DEF-MID | 211,69 | 212,29 | 168,78 |
| MID-ATT | 264,55 | 264,03 | 225,53 |
| Acoperire locală DEF | 0,99 | 0,95 | 0,88 |
| Presiune apropiată | 92,32% | 91,40% | 80,87% |
| Ecranare condiționată de presiune | 67,40% | 65,96% | 67,19% |
| Pase GK/meci | 23,82 | 23,45 | 45,44 |
| Reușită pase GK | 53,95% | 68,71% | 70,72% |
| Retur GK/meci | 0,00 | 0,00 | 20,59 |
| Retur GK din total pase | 0,00% | 0,00% | 10,66% |
| Reușită retur GK | n/a | n/a | 97,10% |
| Pase GK scurte | 0,00% | 1,84% | 2,27% |
| Reluare din poziția paradei | 0,00% | 0,00% | 100,00% |
| Adâncime GK (unități) | 52,53 | 52,89 | 82,99 |
| Tranziții cu intrare în treimea finală | 59,81% | 57,66% | 50,31% |
| Tranziții cu șut | 21,24% | 19,81% | 18,13% |
| Tranziții cu gol | 2,08% | 2,14% | 1,86% |
| Tranziții cu pierdere | 57,68% | 55,60% | 52,95% |
| Secvențe A-B-C/meci | 32,58 | 49,96 | 60,56 |


## 5. Validare persistentă

14 cariere QA de câte un sezon din primul eșalon: AND/ROU/ENG/GER/GIB cu .18 dezactivat (10 sezoane), ROU/GIB cu .18 activat (4 sezoane). Seed nou 20004; câte un baseline și candidat cu hash inițial identic. Stările QA mută clubul managerului și un club de catalog între eșaloane, păstrând dimensiunile, identitățile și validatorul; nu sunt promovări naturale sau funcții noi. Comenzile reale continuă cariera; sezonul, clasamentul, retrogradarea/promovarea, finanțele și encodarea sunt verificate. Cupele și U20 rulează regulile originale. După primele rezultate diferite, loturile și stările pot diverge: comparație de cariere, nu meciuri perfect pereche la final.

**2.952 meciuri seniori, 2.952 U20, 79 meciuri de cupă ale managerilor; 28 round-trip standard/compact ale stărilor de final de sezon.** Nu se distribuie salvări experimentale neversionate.


### Context .18 dezactivat (toate cele 5 țări)

| Indicator | Baseline | Team-GK |
| --- | --- | --- |
| Meciuri | 1126 | 1126 |
| Goluri/meci | 3,56 | 3,24 |
| Egaluri | 21,05% | 24,51% |
| 0-0 | 4,09% | 7,02% |
| Victorii gazde | 41,56% | 41,21% |
| Marjă de minimum 3 goluri | 24,16% | 20,07% |
| Primul marcator pierde | 13,61% | 11,65% |
| Liderul la pauză pierde | 6,60% | 5,04% |
| Șuturi/meci | 31,11 | 28,86 |
| Pase MID | 7,15% | 24,53% |
| Pase prin culoare ocupate | 56,22% | 50,25% |
| DEF-MID | 209,32 | 165,88 |
| MID-ATT | 264,22 | 224,29 |
| Acoperire locală DEF | 1,02 | 0,88 |
| Presiune apropiată | 91,16% | 79,58% |
| Ecranare condiționată de presiune | 68,33% | 67,80% |
| Pase GK/meci | 26,65 | 47,28 |
| Reușită pase GK | 54,06% | 70,18% |
| Retur GK/meci | 0,00 | 21,74 |
| Retur GK din total pase | 0,00% | 11,33% |
| Reușită retur GK | n/a | 97,14% |
| Pase GK scurte | 0,00% | 2,82% |
| Reluare din poziția paradei | 0,00% | 100,00% |
| Adâncime GK (unități) | 52,66 | 82,63 |
| Tranziții cu intrare în treimea finală | 62,56% | 55,78% |
| Tranziții cu șut | 24,41% | 18,20% |
| Tranziții cu gol | 2,50% | 1,78% |
| Tranziții cu pierdere | 54,19% | 50,11% |
| Secvențe A-B-C/meci | 35,00 | 62,19 |


| Țară / eșalon | Meciuri/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
| --- | --- | --- | --- | --- | --- |
| AND-1 | 90 | 3,34 -> 2,84 | 21,11% -> 26,67% | 6,67% -> 11,11% | 20,07% -> 14,68% |
| ENG-1 | 380 | 3,76 -> 3,46 | 18,42% -> 22,89% | 2,63% -> 4,47% | 25,73% -> 19,54% |
| GER-1 | 306 | 3,22 -> 2,88 | 22,22% -> 26,14% | 4,58% -> 7,84% | 24,13% -> 16,68% |
| GIB-1 | 110 | 4,47 -> 4,54 | 15,45% -> 18,18% | 1,82% -> 3,64% | 26,70% -> 22,59% |
| ROU-1 | 240 | 3,34 -> 2,91 | 26,25% -> 27,08% | 5,83% -> 10,00% | 23,38% -> 17,53% |


### Context .18 activat (ROU, GIB)

| Indicator | Baseline | Team-GK |
| --- | --- | --- |
| Meciuri | 350 | 350 |
| Goluri/meci | 3,53 | 3,38 |
| Egaluri | 25,43% | 20,00% |
| 0-0 | 4,00% | 6,86% |
| Victorii gazde | 40,29% | 46,29% |
| Marjă de minimum 3 goluri | 24,57% | 24,29% |
| Primul marcator pierde | 10,42% | 12,27% |
| Liderul la pauză pierde | 5,83% | 5,65% |
| Șuturi/meci | 31,17 | 29,70 |
| Pase MID | 7,79% | 23,02% |
| Pase prin culoare ocupate | 57,73% | 51,53% |
| DEF-MID | 209,73 | 167,71 |
| MID-ATT | 264,50 | 223,96 |
| Acoperire locală DEF | 0,91 | 0,80 |
| Presiune apropiată | 91,10% | 79,45% |
| Ecranare condiționată de presiune | 64,11% | 62,95% |
| Pase GK/meci | 26,92 | 47,68 |
| Reușită pase GK | 54,56% | 69,71% |
| Retur GK/meci | 0,00 | 20,89 |
| Retur GK din total pase | 0,00% | 10,88% |
| Reușită retur GK | n/a | 96,98% |
| Pase GK scurte | 0,00% | 1,94% |
| Reluare din poziția paradei | 0,00% | 100,00% |
| Adâncime GK (unități) | 52,41 | 84,08 |
| Tranziții cu intrare în treimea finală | 63,10% | 57,52% |
| Tranziții cu șut | 24,45% | 19,26% |
| Tranziții cu gol | 2,60% | 1,97% |
| Tranziții cu pierdere | 53,05% | 48,51% |
| Secvențe A-B-C/meci | 34,81 | 60,62 |


| Țară / eșalon | Meciuri/variantă | Goluri/meci | Egaluri | 0-0 | Tranziții cu șut |
| --- | --- | --- | --- | --- | --- |
| GIB-1 | 110 | 4,50 -> 4,63 | 20,91% -> 14,55% | 3,64% -> 2,73% | 26,39% -> 21,81% |
| ROU-1 | 240 | 3,08 -> 2,81 | 27,50% -> 22,50% | 4,17% -> 8,75% | 23,62% -> 18,17% |


## 6. Interpretarea metricilor și decizia

- Teren 1000 x 600 unități, nu metri. DEF-MID/MID-ATT = distanța dintre medianele longitudinale ale liniilor defensive. Acoperire locală: fundași aflați spre propria poartă și la mai puțin de 170 de unități de minge. Presiune apropiată: adversar non-GK la sub 100; ecranare: alt adversar non-GK la sub 170 spre poartă, condiționată de presiune. Culoar ocupat: adversar la sub 45 unități de segment, între 12% și 88%. Sunt proxy-uri geometrice, nu observații de tracking real.
- GK short = pasă de maximum 180 unități; restul mai lungi. Retur = pasă spre rolul GK; nu semnifică neapărat pasă de la fundaș. Reluare comparabilă = secvență din minutul imediat următor unei parade de joc deschis, cu același portar proprietar al mingii; se exclude pauza și se verifică locul intervenției. Adâncime GK = distanța longitudinală normalizată față de propria poartă în cadrele de joc deschis.
- Tranziție = posesie din minutul imediat următor pierderii de minge a adversarului; intrare = acțiune reușită care traversează limita treimii finale. A-B-C = două pase consecutive reușite către trei ID-uri distincte în aceeași posesie; nu certifică demarcarea intenționată a celui de-al treilea jucător.

**Decizie de release:** Team-GK rămâne numai în QA. Holdout context off: DEF-MID 211,69 -> 168,75, MID-ATT 264,55 -> 225,50; retururi GK 0 -> 20,80/meci; 3.310/3.310 reluări comparabile din locul intervenției. Beneficii structurale clare, dar acoperirea locală scade (0,99 -> 0,88) și șuturile după recuperare scad (21,30% -> 18,22%). În carierele cu context off, 0-0 crește 4,09% -> 7,02%, egalurile 21,05% -> 24,51%, goluri/meci 3,56 -> 3,24; nici în context on 0-0 nu este rezolvat (4,00% -> 6,86%). Distribuția GK rămâne predominant lungă, chiar și cu noua preferință. Volumul retururilor (aprox. 11% din toate pasele în cariere) justifică verificarea selecției selective. Nu se poate atribui cauzal tuturor retururilor o scădere a atacului: candidatul schimbă simultan geometria și pressingul. Un singur seed persistent/țară nu certifică echilibrul general.

## 7. Validare tehnică

- 238/238 regresie funcțională (6 teste noi incluse), 4/4 static.
- 32/32 Auto vs. AI (identitate sportivă), 32/32 pas cu pas vs. full, 8/8 Semi cu toate propunerile aprobate vs. Auto, contexte on/off. Teste de geometrie la replay, highlights, maximum un retur GK per secvență, rol și distribuție. Verificare deterministă `validateBasic` pentru fiecare jurnal izolat.
- 28/28 restaurări standard/compact la finalul celor 14 cariere, plus 10 round-trip pentru cele cinci stări QA de pornire (test dedicat). Nu este un nou audit de migrare al tuturor arhivelor istorice.
- 11/11 service worker VM (.16 -> runtime .18), 84/84 fișiere runtime identice SHA-256 cu arhiva .19. Browser fizic, UI, Android, PWA instalată, FPS, baterie și memorie nu au fost retestate.
- 6.570 meciuri seniori în total: 1.458 pilot + 2.160 holdout + 2.952 persistente. Meciurile din cupe și U20 sunt numărate separat. Același scenariu poate fi folosit în variante distincte; nu reprezintă 6.570 de intrări independente.

## 8. Reproducere și continuare

Dovezi: `docs/r25-10-20-qa/` (configurații, rânduri per meci, sezoane, loguri, diffs, hash-uri, agregări). Codul de laborator nu trebuie aplicat direct în runtime; integrarea necesită reguli versionate, migrare și testare. Comenzi din rădăcina repo, Node.js 22 și Python 3:

```sh
npm test
npm run test:team-gk-pilot
npm run test:team-gk-holdout
npm run test:team-gk-persistent
npm run test:team-gk-summary
node scripts/check-r25-10-6-worker.mjs /cale/catre/runtime-r25.10.16 .
```

**NEXT: R25.10.21 - Selective Goalkeeper Distribution & Transition Efficiency.** Izolați geometria GK și reluarea după intervenție de alegerea returului; modelați decizia scurt/lung și selecția paselor înapoi numai când opțiunile de progresie sunt slab disponibile. Verificați acoperirea locală, pressingul, contraatacul, șuturile pe roluri și 0-0 separat pe țări și eșaloane. Integrați incremental doar componente validate. Final Acceptance & Staging rămâne blocată până la acceptare și validare fizică. Exportați backup JSON înainte de orice activare a calibrării .18 existente.

