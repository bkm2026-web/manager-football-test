# MFW R25.10.33 — Competition Calendar & Long-Career Scalability

**Candidat cumulativ nepublicat. PASS local / HOLD publicare.** Baza: arhiva exactă R25.10.32. Motorul unic R25.10.25 rămâne identic SHA-256. Formatul de carieră este extins la `mf-r25.10.33`; codec-ul comun suportă și compresia DEFLATE. Nicio publicare, merge sau utilizare a unui motor alternativ.

## 1. Calendar și trageri

- `calendarGovernanceFromSeason`: activare automată la rollover după un sezon cu guvernanță mondială activă. Carieră nouă: S4; cariera AND de test, importată la începutul S6: S7. Edițiile și meciurile istorice rămân identice.
- `js/r24-calendar.js`: date absolute comune prin `cupDate` și `cupOffset`. Păstrează cele 21 de ferestre post-campionat: Cupa Națională 0–2, continental 3–9, Supercupa Europei 10, Intercontinentală 11–13, Mondial 14–20. În edițiile noi cu Mondial se rezervă minimum 3 zile între ferestre, apoi zilele disponibile suplimentare, maximum 4 per interval, sunt alocate începând cu ultimele faze. În afara ediției mondiale rămâne pasul de 4 zile. Supercupa Națională ziua 1, ligă din ziua 6. Verificate 174 de divizii în configurația cu clubul fondator și fără el (348 combinații). Cel mai mic spațiu rămas după ligă în această matrice: 65 de zile; nicio depășire a sezonului de 365 de zile.
- Trageri canonice, aceleași pentru manager și AI: competițiile continentale ordonează după poziția de calificare (fără rang D1 inventat pentru câștigătoarea cupei), egalități randomizate determinist, acces direct pentru cei mai bine clasați; celelalte echipe împărțite în două jumătăți și împerecheate în primul tur. Intercontinentala folosește ratingul de catalog. Mondial: patru urne de opt cluburi, ordonate după numărul titlurilor, puncte/ediție și rating; câte un club din fiecare urnă în fiecare grupă. Cotele și regulile de calificare .32 nu se modifică. Nu există încă restricții per asociație, coeficienți inter-asociații sau protecția capilor de serie în toate rundele ulterioare.
- `competitionTimeline`: în Competition Center > Calendar > Calendar global, listează ferestrele asociației active (seniori/U20, Cupa și Supercupa Națională) și turneele continentale/mondiale canonice. Ediții guvernate continental, navigare pe sezon, stări distincte programat/rezervat/tragere confirmată/încheiat, număr de meciuri doar când disponibil. Proiecție read-only, fără noi rezultate sau modificări în salvare. Nu este calendarul fiecărei ligi externe; sezoanele pre-guvernanță continentală rămân în vizualizările istorice existente.
- `r24-club.js` validează zilele istorice conform regulii ediției. `r24-core.js` emite fact-ul de activare. Motorul, formula de recuperare a energiei și calculul financiar nu sunt schimbate. Intervalele de calendar nu introduc fiziologie zilnică. Turneele externe AI continuă să fie calculate în loturi după închiderea prerechizitelor; nu se pretinde sincronizare live în fiecare zi a universului. Nu s-au introdus meciuri continentale în timpul ligii interne.

## 2. Scalabilitate și codec

`validationMemo` păstrează rezultate ale calificărilor și accesului la arhive strict în cadrul unei singure validări a aceleiași stări; resetare în `finally`. Nu există cache de încredere persistent între comenzi. Pentru calificări externe istorice se folosesc aceiași identificatori din clasamentele arhivate, care sunt validați în continuare de sistem. Aceleași verificări detectează modificarea tragerii și a markerului.

`mfw-local-deflate1`: compresie sincronică zlib/DEFLATE nivel 3, pako 1.0.11 distribuit local în `js/vendor/pako-1.0.11.min.js` (notificări MIT/zlib incluse). Fără CDN, fără cereri de rețea la comprimare/decomprimare. SHA-256 vendor: `a48af4a9de23353a273895de9b20b22da17eeb8ffc72f1bca736588c6a65d031`. Inclus în lista de 73 de resurse cu digest verificat a Service Worker-ului. Formatul portabil JSON, checksum-ul și sloturile rămân comune. Compresia nouă se selectează automat la comprimarea formatului .33; pentru carierele anterioare scrierea LZ1 rămâne identică. Citirea ambelor envelope, exportul exact al JSON-ului, limită portabilă 16 MiB. Decodare incrementală în buffer cu dimensiune declarată, verificarea checksum-ului, a finalului fluxului, a lungimii, a UTF-8 și refuzul datelor suplimentare sau incomplete. Compresia nu se activează forțat pentru salvările Standard. Păstrarea istoricului complet implică creștere continuă; nu există încă stocare IndexedDB sau arhivare externă. La viitoarele formate de carieră se va extinde explicit selecția encoderului.

Benchmark identic .32, 30 validări intercalate per versiune după încălzire, salvare AND după 10 sezoane (2.039.239 bytes): 38,54 ms mediană .32 vs 21,83 ms .33 (-43,4%). Nu este benchmark al motorului, Android sau vitezei unei cariere întregi.

## 3. Execuție și rezultate

Cariera naturală AND a fost continuată din fixture-ul .32 la începutul S6 până la începutul S51: **45 sezoane suplimentare, 50 în istoric**. Primele cinci provin din auditul .32, nu sunt numărate ca execuții noi. Puncte de control după 10, 25 și 50 de sezoane; fiecare rollover a trecut verificarea datelor, validarea portabilă, restaurarea și roundtrip-ul compact LZ1 (procesul de durată a pornit înainte de schimbarea codec-ului). Punctele de control au fost apoi verificate separat cu encoderul DEFLATE final. AND a folosit un lot natural, CAN un lot manager întărit artificial la începutul S6, exclusiv QA. Patru sezoane CAN suplimentare (S6–S9), inclusiv calificări și 5 probe live–rapid în turnee cu noile trageri. Toate rezultatele generate prin comenzile reale, fără injectare de scoruri. Nu se revendică trei cariere independente de 10/25/50 de sezoane.

Total execuții noi în candidat: **49 sezoane, 3.546 partide seniori în divizia activă, 16.779 partide de cupă arhivate, 2.019 comenzi** (nu include probele live–rapid, regresia și compatibilitatea). Cinci sezoane .32 de referință din același checkpoint AND, separate de total. Calendarul propriu al fiecărui sezon este în 1–365 și nu are două partide proprii în aceeași zi. Intervalul minim observat în cariere: 4 zile. Nu sunt simulate toate ligile externe cu loturi persistente.

| Sezoane finalizate | JSON standard (bytes) | LZ1 (bytes) | DEFLATE (bytes) | Reducere vs LZ1 |
|---:|---:|---:|---:|---:|
| 10 | 2.039.344 | 892.215 | 534.132 | 40.13% |
| 25 | 4.758.869 | 2.115.907 | 1.266.856 | 40.13% |
| 50 | 9.281.699 | 4.147.003 | 2.480.980 | 40.17% |

| Total 3 sloturi | 16.079.912 | 7.155.125 | 4.281.968 | 40.16% |

Cele trei sloturi se restaurează simultan sub o cotă sintetică de 5 Mi unități de cod (5.242.880; consum inclusiv chei: 4.282.041). Cu reprezentarea LZ1 intră numai 2/3; sub un model separat de cotă 5 MiB contabilizată în octeți UTF-16, noul format permite 2/3. Nu se garantează stocarea simultană pe orice dispozitiv. Refuzul de cotă la conversie, importul deteriorat și conflictul de sesiune nu schimbă sloturile confirmate. Exportul fiecărei salvări reproduce exact JSON-ul. Timpul și dimensiunea pe Android rămân de măsurat.

Durata AND în container, inclusiv pack/unpack, codec LZ1 și verificări: S10 6.93 s, S25 19.50 s, S50 19.95 s; sarcini QA paralele, timpi orientativi, nu comparație controlată. RSS maxim observat la final de sezon 714.9 MB; nu este memorie măsurată pe telefon. Limita de 16 MiB portabil rămâne aplicată. Auditul demonstrează funcționarea până la 50 de sezoane, nu capacitate nelimitată.

## 4. Validare

| Control | Rezultat |
|---|---:|
| Regresie funcțională | 286/286 |
| Verificări statice | 4/4 |
| Teste dedicate noi (incluse în regresie) | 5/5 |
| Compatibilitate .32: comenzi pereche | 157 |
| Stări identice înaintea adoptării | 161/161 |
| Restaurări istorice standard/compact | 322/322 |
| Continuări live identice cu .32 | 4/4 |
| Adoptări / refuz format nou de cititor vechi | 4/4 / 4/4 |
| Live–rapid CAN în ediții noi | 5/5 |
| Probele de stocare sintetică | 6/6 |
| Chromium, verificări / geometrii | 18/18 / 18/18 |
| Teme | 8/8 |
| Service Worker VM | 11/11 |

Ultima suită funcțională a trecut 286/286 după toate modificările sportive, codec și API. Ulterior s-a compactat numai textul explicativ al calendarului; verificările statice, Chromium și Service Worker VM au fost reluate integral. Motorul unic `js/r23-match.js` identic SHA-256 cu .32: `710d51530d44ed2a3cf37c0fd4ad784e4f21876413b92c809695ca939d74a6a9`. 73 de resurse offline. Nu există verificare fizică a PWA, cotă reală a browserului, consum de baterie sau performanță Android.

## 5. Reproducere și predare

Din rădăcina repository-ului:

```sh
npm test
npm run test:calendar-scalability
node --expose-gc scripts/check-r25-10-33-long.cjs docs/r25-10-32-qa/fixtures/ai-archived.json 50 /tmp/mfw133-long
node --expose-gc scripts/check-r25-10-33-managed.cjs docs/r25-10-32-qa/fixtures/managed-archived.json 9 /tmp/mfw133-can
node scripts/check-r25-10-33-compat.mjs /path/to/exact-32.zip /tmp/mfw133-compat
node scripts/check-r25-10-33-storage.cjs /path/to/extracted-32 /tmp/mfw133-long /tmp/storage.json
node scripts/check-r25-10-33-validation.cjs /path/to/extracted-32 docs/r25-10-33-qa/fixtures/baseline-season-10.json /tmp/validation.json
python3 scripts/check-r25-10-33-browser.py . /tmp/mfw133-ui/report.json
node scripts/check-r25-10-6-worker.mjs /path/to/extracted-32 .
```

Dovezi: `docs/r25-10-33-qa/`, scripturi și fixture-uri. Auditul de durată original a utilizat encoderul LZ1 încărcat înainte de schimbarea codec-ului; o reluare din versiunea finală va înregistra dimensiunile DEFLATE direct, nu LZ1. Rezultatele sportive sunt independente de reprezentarea locală.

**Migrare:** export JSON înainte de update. Regula .33 intră la rollover eligibil; fără schimbare de meci în curs. Cititorul .32 refuză .33; revenire numai cu arhiva .32 și backup pre-adoptare. Codex: repository complet, raport MD și HANDOVER.docx. Nu publica sau merge fără aprobarea owner-ului. Staging intern, nu livrabil separat obligatoriu.

**NEXT .34 — Storage Resilience & Device Acceptance:** verificarea stocării reale pe telefon, strategie de persistare pe termen lung (inclusiv IndexedDB, migrare atomică, recuperare backup), experiența la salvări mature și testare PWA instalată. Intercalarea internațională etapă cu etapă și recuperarea sportivă zilnică rămân o etapă distinctă, nu sunt pretinse finalizate.
