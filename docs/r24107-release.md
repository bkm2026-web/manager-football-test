# R24.10.7 - Performance & Final Polish (candidat nepublicat)

Baza exacta: `MF-Football-World-R24.10.6-Candidat.zip`, SHA-256 `9c8dff1e7263ceea760f0032fca602f41ba777e5eeda32eb25306dcb02f09c1d`, 1422 fisiere, CRC integral verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.10.7`. Arhiva, nu checkout Git. Nicio publicare.

## Optimizari focalizate

- `r24-market.js`, `r23-career.js`: index temporar al tranzactiilor pe ID de fotbalist, construit o singura data in cadrul validarii istoricului cupelor. Pastreaza ordinea stabila dupa zi si regulile de apartenenta pentru cumparari, vanzari, schimburi AI, imprumuturi si reveniri. Nu este cache persistent sau validare inlocuita cu un indicator de revizie; o noua validare reciteste starea. Functia individuala `registeredFor` pastreaza traseul direct. Validarea tranzactiilor/contractelor continua integral.
- `r24-competition.js`: reutilizeaza seturile de cluburi eligibile din catalog numai in aceeasi validare, evita tablourile temporare pentru fiecare rand strain. Pastreaza controalele de tip, unicitate, ordine, puncte, meciuri, goluri, reconciliere si apartenenta. Randurile sparse sunt respinse explicit.
- `r24-core.js`: proiectia Club nu mai construieste toate ofertele de transfer pentru a obtine bugetul. In Basic Market foloseste aceleasi valori deja derivate de finante (disponibil si sold initial). Fara schimbare de autorizare, rezultat sau decizie sportiva.
- `r24-save-codec.js`: checksum FNV-1a pe bytes prin iteratie indexata, aceeasi aritmetica si anvelopa compacta. Nu elimina limitele, verificarea lungimii, checksum, round-trip sau readback. 29 dintre cele 34 de fisiere JS din baza sunt identice byte cu byte. Cele 5 modificate contin doar optimizarile descrise. UI, CSS, teme, meniu, catalog, scor, tactici, preturi, contracte si sanctiuni nu s-au schimbat. Chei, format `mf-r24.8.3` si `mfw-local-lz1` pastrate. Nicio migrare.

## Masuratori comparative

Node 22.16.0, aceeasi masina si proces, 7 esantioane per implementare, ordine alternata, warm-up, GC explicit in afara intervalului masurat. Stocare in memorie, nu quota/I/O de browser. Aceleasi doua checkpoint-uri naturale: un sezon AND 2026 din R24.10.6 (74 comenzi, 166543 bytes standard / 64190 compact); cinci sezoane AND 2026, politica growth, 333 comenzi noi de pregatire pe baza R24.10.6 (403402 bytes standard / 181078 compact). Cariera de cinci sezoane a promovat in S1 si a retrogradat in S2, fara restante la checkpoint-uri; nu este un audit complet al redresarii. 733 verificari de apartenenta istorica, fata de 144 la primul checkpoint. Un benchmark exploratoriu neintercalat a avut rezultate mixte; tabelul foloseste exclusiv proba finala alternata. Nicio schimbare de dimensiune sau reprezentare a salvarilor. Date complete si esantioane in `docs/r24107-qa/performance.json`.

| Operatie | 1 sezon baza -> candidat (ms) | 5 sezoane baza -> candidat (ms) | Reducere timp, 5 sezoane |
|---|---:|---:|---:|
| Apartenenta in istoric (tot lotul de interogari) | 0.051 -> 0.020 | 1.016 -> 0.111 | 89.1% |
| Validare integrala | 1.961 -> 2.106 | 6.640 -> 5.164 | 22.2% |
| Proiectie Club | 2.959 -> 1.644 | 6.990 -> 3.873 | 44.6% |
| Export/pack | 3.480 -> 3.258 | 9.225 -> 8.450 | 8.4% |
| Import/unpack | 3.064 -> 3.062 | 8.554 -> 6.900 | 19.3% |
| Compactare | 3.218 -> 2.819 | 9.204 -> 7.850 | 14.7% |
| Decompactare | 1.549 -> 1.078 | 4.608 -> 3.328 | 27.8% |
| Comanda recommend + salvare compacta (local session) | 17.615 -> 15.271 | 48.921 -> 40.381 | 17.5% |

Validarea integrala a checkpoint-ului scurt a fost cu 7.4% mai lenta in acest esantion; nu toate operatiile sunt mai rapide. Datele de benchmark sunt locale si punctuale, nu promisiuni pentru telefon. Fara profilare RAM, paint DOM sau I/O real. Nu a fost necesara rescrierea UI, a formatului sau cresterea limitei de stocare. Comanda masurata este `recommend`, nu simularea completa a unui meci. Comparatia A/B punctuala verifica byte-identitatea pack/compact/expand, egalitatea proiectiei Club, tuturor apartenentelor consultate si rezultatului comenzii cu facts si revizie. Aceasta este proba optimizarilor, nu o noua obligatie de compatibilitate istorica.

## QA minimal executat

- `npm test`: static 4/4 (60 digests cache, 61 fisiere citite distinct), functional 67/67 (65 existente + doua probe noi). Probele noi acopera indexul de apartenenta/expirare imprumut/schimb AI si proiectia Club inainte si dupa transfer; un test natural deja existent a fost completat cu refuzul apartenentei istorice invalide, randului negativ si ID-ului duplicat. Testele existente de coruptie, checksum, Unicode, fuzz, quota/retry, reluare minut 15 si celelalte sloturi au trecut.
- `npm run test:season -- AND`: 1/1 sezon al candidatului, 93 comenzi, 16 restaurari in meci, sold 39155 EUR si rollover. Rapoarte `docs/r24107-qa/`.
- Nu am repetat Chromium (UI si CSS neschimbate), vechile suite, migrari, verificari PWA/Drive fizice sau calibrari sportive/economice. Nu am facut probe de performanta pe telefon fizic. Formatul si mecanica raman aceleasi; nu se elimina verificarile de siguranta a scrierii. Nu exista gate-uri noi.

## Reproducerea benchmarkului optional

Din candidat, cu BASE extras din arhiva exacta R24.10.6, intr-un mediu Node 22:

```sh
node "$BASE/scripts/check-r24106-fixtures.mjs" /tmp/mfw-fixtures.json
node -e 'const fs=require("fs");fs.writeFileSync("/tmp/mfw-one.save",JSON.parse(fs.readFileSync("/tmp/mfw-fixtures.json","utf8")).snapshots.season2)'
MFW_FINAL_SAVE=/tmp/mfw-five.save node scripts/check-r24105-economy.mjs "$BASE" /tmp/mfw-growth.json AND 2026 5 growth
node --expose-gc scripts/check-r24107-performance.mjs "$BASE" . /tmp/mfw-one.save /tmp/mfw-five.save /tmp/mfw-performance.json
```

Salvarile sintetice nu sunt incluse in arhiva; scripturile le genereaza. Aceasta proba se ruleaza doar cand o optimizare o justifica, nu la fiecare schimbare.

## Next

Cele sapte etape R24.10.1-7 Basic Refinement sunt implementate. Nu se introduc etape suplimentare de rafinare obligatorii. Aprobare Basic ramane la proprietar, cu cele doua puncte deja implementate (economie/contracte AI, politica sanctiunilor) si decizia lui explicita privind trecerea la Advanced. Interesul real al utilizatorilor si experienta de intrare sunt chestiuni de produs, nu rezultate demonstrate prin simulare. Dupa acord: R25.1 Advanced Match & Tactical Engine, pornind din aceasta arhiva, nu dintr-un motor vechi. Nicio publicare fara acord separat.
