# R20-A — audit economic și sportiv, candidat QA

**Data:** 8 decembrie 2026. **Bază exactă:** arhiva R19.1 candidat, fără comparație cu ramura main. **Build runtime/PWA:** R19.1 neschimbat (`3.1-seven-worlds-rc8-master-integration-r11-3-r19-1`). Nicio publicare, commit, merge sau modificare de gameplay.

**Motor SHA-256:** `c0be1f84c751874f19dcdd89a151217712cf1511f0ae4e22de2e59fc846416d2`. Node 22.16.0, VM, cariere sintetice; nu se citesc salvări reale, nu se accesează Drive.

## 1. Rezultatele efectiv executate

În cohorta fără dublarea probelor: **6 traiectorii, 28 sezoane de carieră încheiate, 430 meciuri ale utilizatorului, 1.119.758 apeluri de simulare AI**. Două repetări de câte un sezon Master pentru instrumentarea decontărilor sunt evidențiate separat și nu măresc cohorta.

| Țară | Profil | Seed | Dificultate | Încheiate / cerute | Stare | Erori audit | Avertismente audit |
| --- | --- | ---: | --- | ---: | --- | ---: | ---: |
| CAN | original | 2917 | accesibil | 10/10 | PASS | 0 | 0 |
| CAN | master | 2917 | accesibil | 10/10 | PASS | 0 | 0 |
| CAN | original | 42 | accesibil | 3/3 | PASS | 0 | 0 |
| CAN | master | 42 | accesibil | 3/3 | PASS | 0 | 0 |
| AND | original | 2026 | realist | 1/1 | PASS | 0 | 0 |
| AND | master | 2026 | realist | 1/1 | PASS | 0 | 0 |

Toate traiectoriile folosesc `lowest` (De la zero). Fiecare sezon complet are 79 asociații, 174 divizii și 2.590 cluburi. Avertismentele motorului privesc inclusiv clubul utilizatorului; lipsa lor nu înseamnă că niciun club AI nu depășește un prag economic. Numărul de apeluri de simulare AI nu este un număr de meciuri reale.

### Canada — seed 2917, traiectoriile lungi

| Sezon | Salarii >70% Original | Master | Datorii Original | Master | Numerar negativ O/M | JSON compact O/M (MB, 10^6 bytes) |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 25 | 55 | 85 | 0/0 | 24.41/25.23 |
| 2 | 0 | 34 | 116 | 127 | 0/0 | 28.53/30.05 |
| 3 | 4 | 41 | 158 | 166 | 0/0 | 28.52/30.41 |
| 4 | 6 | 55 | 183 | 188 | 0/0 | 28.11/30.35 |
| 5 | 9 | 78 | 196 | 199 | 0/0 | 27.68/30.36 |
| 6 | 16 | 97 | 206 | 209 | 0/0 | 27.55/30.80 |
| 7 | 18 | 89 | 217 | 224 | 0/0 | 27.58/31.19 |
| 8 | 14 | 97 | 226 | 238 | 0/0 | 27.70/31.62 |
| 9 | 18 | 89 | 235 | 244 | 0/0 | 27.91/31.93 |
| 10 | 21 | 96 | 246 | 256 | 0/0 | 28.20/32.37 |

La orizontul comun S10, cluburi peste prag: Original 21/2590 (0.81%), Master 96/2590 (3.71%). Cluburi cu datorii: Original 246 (9.50%), Master 256 (9.88%). Datoria include restructurare și nu este echivalentă cu insolvența.

La S10: transferuri permanente cu plată 1.292 / 1.032, valoare nominală 3.907 / 3.244 mld. EUR; mediană neponderată între diviziile cu minimum 3 tranzacții a primei față de valoarea de referință 1.019 / 1.012. Acestea nu măsoară inflația pură. U21 (≤21 ani): 9.426 / 9.599 din eșantioanele de vârstă 56.667 / 55.950. Mediana neponderată a medianelor de rating pe divizie: 54 / 54; nu este mediana globală a tuturor jucătorilor. JSON compact nu reprezintă gzip sau RAM.

### Replicare între seed-uri, orizont comun S3

Regulă de triere QA propusă: minimum 25% dintre cluburile din divizie, minimum 2 cluburi afectate, eșantion complet și minimum 2 seed-uri pereche la același orizont. Nu este prag de insolvență, criteriu de licențiere sau țintă de design confirmată.

| Profil | Divizie | Indicator | Seed 2917 | Seed 42 |
| --- | --- | --- | ---: | ---: |
| original | JPN-3 | Datorii | 3/12 | 5/12 |
| master | ENG-5 | Datorii | 3/12 | 3/12 |
| master | ESP-4 | Datorii | 3/12 | 3/12 |
| master | ITA-3 | Datorii | 3/12 | 3/12 |
| master | ITA-4 | Datorii | 4/12 | 3/12 |
| master | AND-1 | Salarii >70% | 4/10 | 4/10 |
| master | AND-2 | Salarii >70% | 5/8 | 3/8 |
| master | SMR-1 | Salarii >70% | 6/16 | 8/16 |
| master | JPN-3 | Datorii | 3/12 | 5/12 |

## 2. Mecanism salarial confirmat în două probe

În Master, `aiPayroll178` include salariile jucătorilor, antrenorului și specialiștilor. `masterCoachWage21` scalează grila `STAFF_WAGE` după `domesticCap176`, nu după veniturile efectiv obținute. `globalTierCap` folosește profiluri explicite pentru 17 țări și fallback pentru celelalte. În primul sezon după activarea Master, specialistul este absent înaintea ciclului anual; antrenorul are totuși cost calculat inclusiv prin fallback. Acesta este un comportament al motorului, nu o concluzie despre fotbalul real.

| Probă Master, S1 | Cluburi AI reconciliate | Total salarii >70% | Doar jucători >70% | Trec pragul după includerea antrenorului |
| --- | ---: | ---: | ---: | ---: |
| AND, Realist, seed 2026 | 2589/2589 | 34 | 0 | 34 |
| CAN, Accesibil, seed 42 | 2589/2589 | 29 | 0 | 29 |

Ambele probe au zero specialiști în S1 și reconciliere integrală a salariului anual: jucători + antrenor + specialiști = `t.payroll`. În fiecare repetare, toate rândurile economice, acoperirea și rezultatele utilizatorului coincid exact cu rularea inițială; vezi `settlement-parity.json`. Acest calcul confirmă contribuția aritmetică la depășire, nu rezultatul contrafactual al unei schimbări de salariu. Nu dovedește că orice depășire în sezoanele ulterioare are aceeași cauză.

| Grup, AND seed 2026 Master S1 | Venit total | Salarii jucători | Salarii antrenori | Antrenori / venit |
| --- | ---: | ---: | ---: | ---: |
| AND-1 | 5.482.725 € | 1.762.800 € | 1.266.200 € | 23.09% |
| AND-2 | 995.468 € | 400.400 € | 135.200 € | 13.58% |
| SMR-1 | 8.901.526 € | 3.034.200 € | 2.243.800 € | 25.21% |
| JPN-3 | 42.840.000 € | 3.629.600 € | 200.200 € | 0.47% |

## 3. Instrumente implementate

- `scripts/summarize-economy-cohort.mjs`: validarea SHA-256 motor, componență identică a universului, numitori, rapoarte incomplete, duplicate, orizonturi comparabile. Mediane etichetate; rezultatele din alte motoare sunt respinse. Pragurile sunt semnale de revizuire, nu acțiuni automate.
- `scripts/audit-season-details.mjs`: observații read-only despre vârstă, rating, titluri, performanță sportivă, staff și costuri. `settlement20` reconciliază costul contractual observat cu cheltuiala anuală contabilizată; cazurile nereconciliate rămân explicite. `details20` separă contractele curente de cheltuieli realizate. Câmpurile lipsă în rapoartele pornite înainte de introducere rămân `null` în agregator, nu zero.
- `npm run test:cohort` în verificarea unit:archive. Runtime-ul (engine, codec, CSS, JS, HTML, manifest, sw, Drive/OAuth, aliasuri, chei de salvare) rămâne identic R19.1. Nu există un build PWA nou de instalat.

## 4. QA și limite

- 300/300 verificări statice. 10/10 teste noi agregator și observații. O aserțiune nouă a eșuat inițial din cauza partajării aceleiași liste de chei de către două fixture-uri; fixture-ul copiază acum lista, iar aserțiunea trece. Logul inițial este păstrat.
- 29/29 regresie țintită, efectuată înainte de adăugarea ultimelor două teste ale agregatorului; suita finală nouă 10/10. 80/80 suita Master integrală, Node 22, concurrency 1. Numerele nu se adună, există suprapuneri.
- Seed 2917, S1–S3, Original/Master: egalitate exactă a rândurilor celor 174 divizii, acoperirii și indicatorilor utilizatorului față de R16.1 (6/6 instantanee). `reproduction-r161.json`. Două probe de paritate a instrumentării decontărilor (AND 2026 și CAN 42).
- NOT RUN: Node 24, `npm test` integral, migrările istorice Git, dispozitive, Drive real și PWA update; R17 rămâne parțial validat de proprietar. Probe sintetice, nu playtesting cu utilizatori. Nu există cohortă completă de 25 de sezoane, nici a doua pereche de 10 sezoane validată. Instrumentul nu salvează starea completă a carierei la checkpoint, doar raportul; continuarea unei rulări întrerupte necesită reluarea de la seed.

## 5. R20-B — calibrare controlată (propunere, NU implementată)

Prioritatea este salariul antrenorilor în Master, în special piețele mici, nu o reducere universală a salariilor jucătorilor. Ipoteza: folosește venitul intern recurent estimat prudent, cu plafonul existent drept limită superioară, nu drept bază unică. Testează grilele pe nivel de competență și un plafon raportat la venituri; nu alege coeficienți finali fără A/B. Contractele active păstrează salariul până la expirare, inclusiv migrare; nu se rescriu bilanțuri, jurnal, identități sau date istorice. Original trebuie să rămână identic la aceleași seed-uri.

1. Completează seed 42 CAN la 10 sezoane în ambele profiluri; extinde AND Realist la 10; testează și club existent într-o ligă bogată (ENG, `takeover`) și România (piramidă profundă). Rulare 25 de sezoane în ambele profiluri pe cel puțin o configurație. Păstrează raportul fiecărei traiectorii, fără dublarea intervalelor prefix.
2. Captează decontările anuale și staff pe toate sezoanele, nu numai S1; verifică separarea efectului antrenorului, specialiștilor, salariilor jucătorilor, venitului și datoriilor. Monitorizează titlurile, promovările, ratingurile și contractele.
3. Compară aceeași configurație înainte/după într-un patch separat: ținte de acceptare propuse — reducerea ponderii depășirilor nejustificate, fără pierderea salariului contractual activ, fără salarii negative, fără efect direct de OVR, fără erori structurale, fără deteriorare generală a cluburilor mari. Verifică și cadru salarial realist prin arhetipuri; distribuțiile trebuie aprobate, nu doar pragurile.
4. Abia apoi se decide integrarea. Calibrarea datoriilor, transferurilor și dezvoltării loturilor rămâne separată de salariul antrenorilor. Nu se activează plăți și nu se extinde universul.

### Reproducere

```sh
npm run check:static
npm run test:cohort
npm run test:master
npm run audit:economy -- --country CAN --profile original --seed 2917 --seasons 10 --report /tmp/can-o2917.json
npm run audit:economy -- --country CAN --profile master --seed 2917 --seasons 10 --report /tmp/can-m2917.json
npm run audit:economy -- --country CAN --profile original --seed 42 --seasons 10 --report /tmp/can-o42.json
npm run audit:economy -- --country CAN --profile master --seed 42 --seasons 10 --report /tmp/can-m42.json
npm run audit:cohort -- /tmp/cohort.json /tmp/can-o2917.json /tmp/can-m2917.json /tmp/can-o42.json /tmp/can-m42.json
```

Raportul agregat efectiv: `docs/r20-qa/cohort.json`. Rapoartele sursă: `can-original-2917.json`, `can-master-2917.json`, `can-original-42.json`, `can-master-42.json`, `and-original-2026.json`, `and-master-2026-settlement.json`. Probele de instrumentare repetate: `and-master-2026.json` (inițial), `and-master-2026-settlement.json` (în cohortă o singură dată), `can-master-42-settlement.json` (doar pentru paritate/decontări, nu ca traiectorie suplimentară).

Gate automat de revizuire: fără erori structurale și fără rapoarte incomplete, cel puțin două seed-uri pereche la 10 sezoane într-o configurație, minimum o pereche la 25, și cel puțin două configurații cu pereche la 10. Chiar și PASS al acestui gate nu substituie acceptarea umană sau verificarea pe dispozitive. În acest audit gate-ul rămâne închis.
