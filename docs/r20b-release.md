# R20-B — calibrarea salariilor antrenorilor AI Master (candidat experimental)

**Data:** 8 decembrie 2026. **Bază:** arhiva exactă R20-A Audit candidat, runtime R19.1. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r20-b`. Fără publicare sau comparație cu main. Node v22.16.0, cariere sintetice Node VM. Baza SHA-256 `c0be1f84c751874f19dcdd89a151217712cf1511f0ae4e22de2e59fc846416d2`, candidat `58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae`.

## 1. Modificarea

`masterCoachNewWage20B` limitează salariul săptămânal propus la minimul dintre grila veche și plafonul aferent venitului domestic recurent estimat de `q1Recurring`. Estimatorul exclude garanțiile europene și plățile de tip parachute, dar include estimarea premiilor interne. Nu folosește soldul de numerar drept venit. Pentru nivelurile 1–5, ponderile experimentale sunt 2%, 3,5%, 5%, 6,5%, 8%; plafonul anual se convertește la săptămână, rotunjit în jos la 25 EUR, cu salariu minim păstrat de 50 EUR/săptămână. Minimul poate depăși ponderea pentru un club cu venituri foarte mici; nu este o regulă de licențiere. Dacă estimarea este invalidă/nepozitivă, păstrează grila veche.

Se schimbă exact trei puncte de ofertare: reînnoire la expirare, recrutare din piața liberă și generare de înlocuitor. `masterCoachAnnualPay21` și `masterCoachRecord21` păstrează fallback-ul vechi pentru contractele implicite existente și salariul explicit pe durata contractului. Managerii inițiali sunt tratați prudent ca angajați deja sub contract; nu se recalculează salariul înainte de prima expirare. Nu se introduc câmpuri de salvare, nu se schimbă contractele utilizatorului, salariile jucătorilor sau ale specialiștilor, OVR, formulele de meci, codec-ul, configurația Drive sau plățile. Nu se schimbă direct Original.

## 2. A/B — rezultate

Comparații separate, nu amestec de motoare în aceeași cohortă. Raportul `ab-comparison.json` validează SHA-urile, status PASS, configurație, orizont, componență identică a universului și numitorii. Fiecare sezon acoperă 79 asociații/174 divizii/2590 cluburi; 2589 cluburi AI în decontări. Pragul de 70% este semnal de audit, nu țintă absolută. Datorie nu înseamnă insolvență.

| Configurație | Profil | Sezoane candidat | Salarii >70% la S3 A → B | Datorii S3 A → B |
|---|---|---:|---:|---:|
| CAN seed 2917 accesibil | master | 10 | 41 → 7 | 166 → 160 |
| CAN seed 42 accesibil | master | 3 | 43 → 9 | 187 → 193 |
| AND seed 2026 realist | master | 3 | 47 → 8 | 170 → 163 |
| CAN seed 42 accesibil | original | 3 | 5 → 5 | 175 → 175 |

Cohorta nouă: **19 sezoane candidat, 293 meciuri utilizator, 759,851 apeluri de simulare AI**. Include 16 sezoane Master și 3 Original. Separat, repetarea baseline Andorra pe 3 sezoane (instrumentare completă) nu intră în totalul candidat. Toate sezoanele candidat au PASS și zero erori structurale; avertismente în audit: 0. Nu se dublează rapoarte istorice. În toate cele trei perechi Master, primele două sezoane au rânduri economice, indicatori ai utilizatorului, număr de meciuri și acoperire identice. În Original CAN seed42, toate 3 sezoanele au paritate exactă pentru acești indicatori și dimensiunea JSON compact. Acesta nu este un hash al întregii stări după fiecare etapă.

### Canada seed 2917 — Master

| Sezon | Salarii >70% A | B | Datorii A | B | Doar jucători >70% B | Trec pragul cu staff B |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 25 | 25 | 85 | 85 | 0 | 25 |
| 2 | 34 | 34 | 127 | 127 | 1 | 33 |
| 3 | 41 | 7 | 166 | 160 | 4 | 3 |
| 4 | 55 | 30 | 188 | 175 | 16 | 14 |
| 5 | 78 | 36 | 199 | 184 | 24 | 12 |
| 6 | 97 | 70 | 209 | 188 | 47 | 23 |
| 7 | 89 | 52 | 224 | 193 | 30 | 22 |
| 8 | 97 | 67 | 238 | 202 | 47 | 20 |
| 9 | 89 | 57 | 244 | 206 | 40 | 17 |
| 10 | 96 | 62 | 256 | 214 | 38 | 24 |

La S10: 96 → 62 cluburi peste prag; 256 → 214 cluburi cu datorii. Transferuri cu plată: 1032 → 1074; valoare nominală 3,243,980,000 → 2,907,944,000 EUR. Numerar negativ: 0 → 0. JSON compact înainte de compresie 32.37 → 32.51 MB (nu RAM și nu gzip). Efectul indirect asupra loturilor și tranzacțiilor este real: nu se pretinde paritate Master după reînnoire.

### Diviziile vizate, S3

| Divizie | Canada 2917 A → B | Canada 42 A → B | Andorra 2026 A → B |
|---|---:|---:|---:|
| AND-1 | 4 → 0 | 4 → 0 | 3 → 0 |
| AND-2 | 5 → 0 | 3 → 2 | 1 → 0 |
| SMR-1 | 6 → 0 | 8 → 0 | 8 → 0 |

### Decontare efectivă — Andorra Realist seed 2026, Master S3

| Grup | Salariu anual antrenori A (EUR) | B (EUR) |
|---|---:|---:|
| AND-1 | 1,414,400 | 302,900 |
| AND-2 | 126,100 | 35,100 |
| SMR-1 | 2,137,200 | 465,400 |
| ENG-1 | 16,461,900 | 16,461,900 |
| ESP-1 | 12,123,800 | 12,123,800 |
| GER-1 | 10,475,400 | 10,475,400 |
| ITA-1 | 9,145,500 | 9,145,500 |
| FRA-1 | 8,739,900 | 8,739,900 |

Global AI: **242,751,600 → 227,965,400 EUR**, reducere 6.09%. Cluburi cu rezultat operațional negativ: 124 → 77. În această configurație, utilizatorul termină pe locul 1 în baseline (promovare) și pe locul 8 în candidat. Deși formulele sportive nu sunt schimbate, traseul economic afectează deciziile AI și RNG ulterior. Nici o concluzie de echilibru sportiv nu se bazează pe acest caz unic. La S3 seed42 CAN, datoriile cresc de la 187 la 193; nu se pretinde că patch-ul reduce datoriile în orice carieră.

În total, decontările Master candidat reconciliază **41,424 club-sezoane AI**: jucători + antrenor + specialiști = cheltuiala contabilizată. Numărul nu reprezintă cluburi unice. Baseline-urile CAN din R20-A nu au split complet pe toate sezoanele, deci comparația detaliată de salarii A/B se limitează la Andorra. La S6 Canada 2917, 47 din 70 cluburi depășesc pragul doar cu salariile jucătorilor; la S10 38 din 62. Nu se schimbă salariile jucătorilor în acest patch.

## 3. QA

| Verificare | Rezultat |
|---|---|
| Static și inventar PWA | 300/300 PASS |
| Teste noi ofertare / contracte | 7/7 PASS |
| Teste comparator A/B | 4/4 PASS |
| Suita Master preexistentă integrală | 80/80 PASS |
| Regresie țintită incluzând comparatorul, economia, codec, cohorta | 25/25 PASS |
| Paritate Original CAN42 | 3/3 instantanee sezon PASS |
| Codec R20-A ↔ R20-B și contract activ | PASS, ambele direcții, bytes identici |
| Reînnoire izolată după încărcare | PASS, aceeași identitate; salariu fixture 5000 → 425 EUR/săptămână |
| Probe de oferte pentru toate cluburile AI și 5 niveluri | 12.945/12.945, 1.690 reduse, 11.255 identice; 168 la minim, zero peste plafon din cauza minimului în acest eșantion |
| Simulări R20-B | 19/19 sezoane PASS |

Grila de ofertare sintetică nu este distribuția contractelor efective. În acea probă toate cele 480 de oferte din cele cinci prime divizii ENG/ESP/GER/ITA/FRA sunt neschimbate; nu se generalizează la toate carierele. 7 teste de ofertare și 4 comparator sunt integrate în verificarea unit:archive. Numerele suitei de regresie și comparator se suprapun. Prima probă de reînnoire izolată a eșuat pentru că a fost fixat `Math.random`, dar RNG-ul motorului folosește `state.rs`; testul a fost corectat prin controlul explicit al `rng` în mediul izolat. Codul motorului nu a fost relaxat, logul inițial este păstrat. Salariul de 5000 din fixture este artificial și nu trebuie interpretat ca salariu tipic.

**NOT RUN / gate deschis:** Node 24, `npm test` integral, migrările istorice Git, PWA update, browser și telefon fizic, Drive real și conflicte. Nu avem pereche completă la 25 sezoane, a doua pereche Master la 10, takeover într-o ligă bogată sau cohorte sportive detaliate multi-seed la 10/25. Am devansat experimentul de calibrare față de gate-ul multianual complet din R20-A, fără a-l aproba pentru producție. Nu publica în main ca versiune stabilă înaintea acestor verificări. Revizuiește ponderile dacă rezultatele din cohortele restante contrazic ipoteza.

## 4. Reproducere

```sh
npm run check:static
npm run test:coach-wages
npm run test:master
node scripts/check-r20b-contracts.mjs /path/to/R20-A/js/engine.js /tmp/contracts.json
npm run audit:economy -- --country CAN --profile master --seed 2917 --seasons 10 --report /tmp/can-m2917-b.json
npm run audit:coach-ab -- /tmp/ab.json docs/r20-qa/can-master-2917.json /tmp/can-m2917-b.json
```

Pentru baseline Andorra, rulează `audit:economy` din R20-A cu `--country AND --profile master --difficulty realist --seed 2026 --seasons 3`; repetă exact în R20-B. Pentru toate perechile executate vezi `docs/r20b-qa/ab-comparison.json`. Folosește raport complet, fără concatenarea prefixelor din rulări diferite. R20-C va separa serviciul datoriei, restructurarea, arieratele și pierderea operațională de simpla existență a datoriei înainte de a recalibra alte formule.
