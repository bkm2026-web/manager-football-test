# R25.10.3 — Advanced Audit III

**Candidat nepublicat.** Mentenanță după cele zece milestone-uri originale, pe arhiva completă R25.10.2 (SHA-256 `167b25f8dcde955d22b7789123528675c5cae467c55cdedeb575b717fac2f9b5`). Auditul urmărește performanța, creșterea salvărilor, consumul de memorie și experiența carierelor lungi. Nu modifică economia, formulele sportive, RNG-ul, schema salvărilor, codec-ul de compresie sau identitatea cluburilor. Nu introduce un milestone nou. Nu publică și nu migrează automat sloturile.

## 1. Constatări și intervenții

| Zonă | Constatări | Intervenție |
|---|---|---|
| Lume externă | Reconstituiri repetate ale apartenenței la divizii | Cursor cronologic local validării, reutilizarea componenței pe țară, verificarea apartenenței printr-un singur set; fără cache persistent între stări |
| Navigare | Copii ale istoricului complet pentru câteva câmpuri | Proiecție `worldNavigation` cu `qualified`, `next`, `region`; API-ul complet `worldView` păstrat |
| Administrare salvări | Lipsa totalului pentru cele trei sloturi | Dimensiuni UTF-8 individuale și agregate; citire fără scrieri, marcarea măsurătorilor incomplete |
| Codec | Recalcularea lungimii după decodare | `expandInfo` reutilizează lungimea verificată; algoritmul `mfw-local-lz1` și octeții comprimați sunt neschimbați |
| Memorie | DOM-ul carierei și referințe rămase după închidere | Eliminarea copiilor DOM și referințelor după închiderea efectivă, fără scriere în slot |
| Interfață | Alinierea etichetelor și valorilor dimensiunii | Retușuri flex, spațiere și păstrarea unităților pe un singur rând în landscape |

Fișiere runtime: `js/r24-competition.js`, `js/r23-career.js`, `js/r24-core.js`, `js/r23-manager-ui.js`, `js/r23-slots.js`, `js/r24-save-codec.js`, `css/r23-manager.css`, `index.html`, `start.html`, manifest și `sw.js`. Intrările HTML identice și inventarul PWA regenerat. Nu este necesar un format R25.10.3 separat; rămân valabile toate formatele anterioare, inclusiv markerul calibrării din Audit II. Dimensiunile afișate sunt ale datelor, nu cota disponibilă a browserului.

## 2. Benchmark pe aceeași salvare matură

Node v22.16.0, AND, seed 42, după 20 de sezoane. Șapte loturi intercalate de măsurători, după încălzire, aceleași intrări; toate cele șapte rezultate sunt identice. Mediane în milisecunde. Dovezi: `r25-10-3-qa/benchmark-serial.jsonl`.

| Operație | R25.10.2 | R25.10.3 | Reducere timp |
|---|---:|---:|---:|
| Validare carieră | 14,962 | 12,975 | 13,3% |
| Navigare lume | 0,659359 | 0,000270 | microbenchmark, nu estimare UX |
| Sumar lume | 5,259 | 3,052 | 42,0% |
| Model de citire campionat | 14,803 | 11,658 | 21,2% |
| Comandă completă, standard | 116,266 | 111,073 | 4,5% |
| Comandă completă, compact | 202,651 | 196,808 | 2,9% |
| Informare dimensiune compactă | 17,396 | 16,064 | 7,7% |

Comenzile complete includ pipeline-ul sesiunii locale cu adaptor în memorie, nu I/O de dispozitiv. Probele inițiale au evidențiat costuri suplimentare de calcul al lungimii; acestea au fost corectate. O rulare concurentă a avut și o încetinire de aproximativ 5,3% la comanda compactă. Nu se garantează accelerarea tuturor comenzilor sau pe telefoane. Navigarea foarte scurtă beneficiază de evitarea copiilor, dar măsurarea la nivel sub-microsecundă este sensibilă la JIT/timer.

## 3. Carieră naturală pe termen lung

AND, seed 42, toate cele nouă module sportive activate, promovare junior, specializare, investiție scout, misiune scouting și sponsor. Același traseu automatizat cu comenzi reale de motor pentru campionat și cupe. Politica este fixă, limitată, nu manager autonom optimizat economic. Baseline și candidat: 20 de sezoane fiecare, 1.226 comenzi, 320 meciuri de campionat și 30 de cupă, 3.440 sezoane-divizie externe, 3.760 promovări și tot atâtea retrogradări. Toate cele 20 de hash-uri SHA-256 ale salvărilor anuale coincid; cele cinci perechi de fișiere standard și cinci perechi compacte sunt identice octet cu octet. Nu pretindem comparația fiecărei comenzi. Timpii celor două bucle: 55,650 s versus 51,511 s, indicativi, nu benchmark controlat de UI.

Candidatul a fost restaurat la începutul sezonului 21 și continuat încă zece sezoane. Total candidat: **30 sezoane, 1.824 comenzi, 480 meciuri de campionat + 42 de cupă, 30 cupe, 5.160 sezoane-divizie externe, 5.640 promovări și 5.640 retrogradări**. Verificate anual: unicitatea și numărul cluburilor, dimensiunea diviziilor, modulele active, lotul academiei, registrul financiar și restaurarea standard/compactă. Compararea cu versiunea anterioară se oprește la sezonul 20. Cele 50 de sezoane-rulare cumulate nu sunt 50 de cariere independente.

| După sezonul | Standard (octeți) | Compact (octeți) | Heap JS după GC (octeți) |
|---:|---:|---:|---:|
| 1 | 209617 | 91998 | 9694280 |
| 5 | 586944 | 305030 | 12765280 |
| 10 | 1050267 | 563199 | 14390632 |
| 15 | 1508552 | 818919 | 17085920 |
| 20 | 1964590 | 1072771 | 20096296 |
| 25 | 2412432 | 1324099 | 21921304 |
| 30 | 2858243 | 1574339 | 25126056 |

La S30 formatul compact existent este cu 44,9% mai mic decât standard; aceasta nu este o îmbunătățire a compresiei față de R25.10.2. Istoricul nu a fost șters. Hash final S30: `4077615782f81e9cbb0e6f6c757f24c13ebb16209ed7c277af26751678ccb268`.

Heap-ul după GC crește cu istoricul. La S20 baseline: 20.135.200 B heap și 226.205.696 B RSS; candidat: 20.096.296 B heap și 238.055.424 B RSS. La S30 candidat RSS 283.774.976 B. Nu se revendică reducere globală a memoriei. RSS include alte alocări ale procesului Node.

## 4. Stocare și memorie în interfață

Chromium 144.0.7559.96, resurse locale injectate, rețea blocată, adaptor cu cotă sintetică de 5 Mi unități UTF-16 (inclusiv cheile). Salvarea standard S20 are 1.963.904 unități UTF-16, cea compactă 1.072.771. În adaptor: primele două salvări standard încap, a treia este respinsă; toate trei compacte încap. Conversia compact → standard respinsă din lipsă de spațiu lasă toate cele trei sloturi identice. Nu se confundă octeții UTF-8 afișați cu unitățile modelului de cotă. Fără compactare automată. Trei copii compacte S30 ar însuma 4.723.017 unități, înainte de chei și alte date; nu reprezintă o garanție de capacitate reală.

Probă de închidere (un eșantion, GC forțat): baseline 66 noduri descendente ale panoului rămase; candidat 81 → 0. Heap înainte de deschidere / deschis / închis: baseline 5.797.608 / 9.756.660 / 8.742.596 B; candidat 6.880.616 / 10.845.184 / 6.630.108 B. Diagnosticul confirmă eliberarea DOM-ului, nu consumul total al dispozitivului. Deschiderea și continuarea carierei compacte mature au funcționat prin UI, fără modificarea celorlalte două sloturi.

**Blocaj:** încercarea HTTP localhost a fost respinsă de Chromium cu `net::ERR_BLOCKED_BY_ADMINISTRATOR` (vezi `http-blocked.json`). Proba alternativă nu testează service worker, instalare PWA, actualizare offline reală, cota reală a browserului, Drive sau dispozitive fizice. Scriptul HTTP rămâne opțional, nevalidat dincolo de pasul de acces. Matricea izolată: 32/32 măsurători de geometrie (opt teme × două limbi × două dimensiuni 732×292 și 1366×768), șapte grupuri de verificări, zero erori JS observate.

## 5. Risc economic observat

Numerar S10: 42.928 EUR; S15: 25.384 EUR; S20: 6.740 EUR; S21: 2.500 EUR. Primele restanțe la final S22: 1.284 EUR; S25: 13.287 EUR; S30: 32.567 EUR (30.194 salarii + 2.373 operaționale). Registrele rămân corecte. Proba este o singură traiectorie, cu o politică de management limitată; nu demonstrează că toate carierele ajung la deficit. Nu schimbăm venituri, salarii, prețuri sau dificultatea pentru a obține un rezultat favorabil. Sustenabilitatea multianuală rămâne deschisă; recomand audit economic dedicat pe mai multe politici, seed-uri și țări.

## 6. Verificări și reproducere

- 160/160 teste funcționale, inclusiv trei noi: lookup cronologic și invalidări, proiecții fără referințe mutabile, măsurare UTF-8/sloturi cu Unicode și citiri parțiale.
- 4/4 verificări statice, 63 hash-uri de resurse. 30/30 stări sintetice istorice restaurate din motoarele R25.1–R25.10.
- 20/20 salvări anuale identice; zece fișiere de snapshot identice; șapte benchmark-uri cu rezultate identice; 30 sezoane candidat verificate.
- 32/32 măsurători interfață, șapte grupuri de probe, zero erori JS observate în Chromium izolat.

Dovezile sunt în `docs/r25-10-3-qa/`. `fixture-AND-20.json` este o salvare sintetică QA, nu date personale sau resursă de runtime. `benchmark.jsonl` și `benchmark-final.jsonl` păstrează măsurările preliminare, iar `benchmark-serial.jsonl` reprezintă comparația finală. `equivalence.json` consemnează verificarea fișierelor și hash-urilor.

```sh
npm test
npm run test:advanced-long
npm run test:browser
node --expose-gc scripts/check-r25-10-3-long-career.mjs . AND 42 30 /tmp/mfw-audit3/extended docs/r25-10-3-qa/fixture-AND-20.json
node scripts/check-r25-10-3-benchmark.mjs /path/to/r25.10.2 . docs/r25-10-3-qa/fixture-AND-20.json
python3 scripts/check-r25-10-3-storage-browser.py . docs/r25-10-3-qa/fixture-AND-20.json /tmp/mfw-audit3/browser/report.json --baseline /path/to/r25.10.2
```

Pentru browser este necesar Python Playwright și Chromium local (`MF_CHROMIUM` dacă diferă calea implicită). Testarea istorică necesită arhivele originale. Nu sunt incluse arhivele precedente ca ZIP-uri imbricate; fișierele lor sunt păstrate cumulativ.

## 7. Roadmap și decizii

| Versiune | Milestone original | Stadiu |
|---|---|---|
| R25.1 | Player Development | Implementat |
| R25.2 | Advanced Academy | Implementat |
| R25.3 | Training & Dynamics | Implementat |
| R25.4 | Advanced Tactics | Implementat |
| R25.5 | Advanced Match Engine | Implementat |
| R25.6 | Transfer & Contract System | Implementat |
| R25.7 | Scouting Network | Implementat |
| R25.8 | Football World | Implementat |
| R25.9 | Club Development & Staff | Implementat |
| R25.10 | Advanced Integration | Implementat |

10/10 milestone-uri în scopul documentat. R25.10.1 Audit I, R25.10.2 Audit II și R25.10.3 Audit III sunt mentenanță, nu milestone-uri noi. Am ales optimizări fără schimbarea regulilor, cotă sintetică pentru probele izolate și o singură carieră de 30 sezoane. Testarea de durată nu este un audit exhaustiv. PWA/Drive, dispozitive fizice, calibrarea pe date reale și sustenabilitatea economică rămân nevalidate. Propunere pentru R25.10.4: Advanced Audit IV, sustenabilitate economică și verificări reale de distribuție atunci când mediul permite. Candidat nepublicat; fără merge/publicare fără acordul explicit al proprietarului.
