# Manager Football World — R25.10.2 Advanced Audit II

**Candidat de mentenanță nepublicat.** Bază integrală: R25.10.1, 1.816 fișiere, SHA-256 `030fbbe20b391e079ff545a1e3a7acbae7add2df3d08b423a76bfd0c7b6d47fd`. Cele zece milestone-uri Advanced rămân implementate în scopul lor documentat. Auditul II nu este o etapă nouă și nu certifică lansarea.

## 1. Constatări și intervenții

| ID | Constatare | Intervenție / stare |
|---|---|---|
| AUD2-01 | Numărul fundașilor activi avea efect aproape nul asupra xG-ului advers per atac în proba Advanced cu atribute uniforme; apărarea formației nu era conectată la toate fazele. | Corectat: acoperire și inferioritate numerică în pase, acces la finalizare și xG; numai pentru meciuri Advanced noi. |
| AUD2-02 | În proba de dezvoltare, toți juniorii urmăriți atingeau plafonul de progres sezonier; intensitatea ridicată poate consuma energie fără progres suplimentar. | Retuș: avertisment contextual pentru intensitate ridicată dacă vârsta, potențialul, limita atributului ori plafonul blochează progresul. Nu modificăm progresul, plafonul sau intensitatea aleasă. |
| AUD2-03 | Un sold minim pozitiv nu înseamnă automat că rezerva recomandată este acoperită. | Retuș: diferență estimată sub rezervă și confirmare dacă o decizie agravează această diferență, inclusiv fără deficit; decizia rămâne la manager. |
| AUD2-04 | Diferențe de risc economic pe cariere lungi. | Diagnostic pe 12 cariere/36 sezoane. Nu schimbăm prețuri, salarii, venituri, praguri de negociere, dificultate sau economia AI. Risc deschis. |
| AUD2-05 | Realism și dificultate. | Probe controlate de direcționalitate a acoperirii, atributelor, energiei și presingului; nu calibrare statistică față de fotbalul real. |

## 2. Formula de meci și compatibilitatea

`js/r23-match.js`: pentru meciurile Advanced cu `calibration:1`, acoperirea adversă `cover=4.5*(număr fundași activi pe post-4)-3*(11-număr jucători activi)` reutilizează termenii de acoperire și inferioritate numerică Basic v2. Scădem acest termen din componenta de progresie a celei de-a doua pase, finalizare și xG, cu divizorii deja folosiți de modelul respectiv (245/280/470). Nu modificăm cronologia discretă, numărul de faze, RNG, atribuirea jucătorilor sau regulile meciului Basic. O formație cu mai mulți fundași nu garantează automat victoria: se modifică și distribuția pe posturi. Markerul este validat, nu permite alte valori.

`js/r23-career.js`: meciurile Advanced nou create primesc markerul; meciurile fără marker și celelalte partide AI din aceeași etapă deja începută păstrează formula veche. Salvarea în timpul unui meci calibrat sau în raportul lui folosește anvelopa tranzitorie `mf-r25.10.2`; după eliberarea meciului se revine la formatul determinat de modulele existente. Cititorul vechi refuză explicit anvelopa nouă, fără să continue silențios cu formula greșită. Nu se convertește automat o salvare la citire și nu se schimbă rezultatele istorice. Recomand export separat înainte de actualizare; revenirea la versiunea veche în timpul unui meci calibrat nu este suportată.

Proba `check-r25-10-2-resume.mjs` folosește motorul R25.10.1 extras direct din arhiva de bază: patru stări la minutele 15 și 45, campionat și cupă, 16 comenzi de continuare cu salvări identice octet cu octet. Meciul nou folosește anvelopa nouă, testat și refuzul cititorului vechi. Regresia pe motoarele originale R25.1–R25.10: 30/30 stări generate sintetic, restaurate și reîmpachetate identic, inclusiv codec compact. Nu reprezintă verificarea tuturor salvărilor reale ale utilizatorilor.

## 3. Eșantion controlat sportiv

`check-r25-10-2-match-audit.mjs`: 512 seed-uri amestecate determinist, aceleași echipe sintetice și seed-uri în fiecare pereche, nouă scenarii pe versiune. Total 9.216 trasee simulate (4 scenarii la 90 minute, 5 la 45 minute, pe fiecare versiune). SHA-256 al motorului baseline `a93098def92feacb8e8adc78a1ed528dcd9579d176a952010f86b61607e3a04c`, verificat identic cu fișierul din arhiva R25.10.1. Rezultate brute agregate per scenariu în `match-baseline.jsonl` și `match-candidate.jsonl`.

| Adversar (atribute uniforme 55, prima repriză) | xG din joc deschis per atac, R25.10.1 | R25.10.2 | Șuturi din joc deschis per atac, R25.10.2 |
|---|---:|---:|---:|
| 3 fundași (3-5-2) | 0,0791 | 0,0878 | 0,562 |
| 4 fundași (4-4-2) | 0,0790 | 0,0792 | 0,539 |
| 5 fundași (5-3-2) | 0,0789 | 0,0711 | 0,518 |

Diferența între cinci și trei fundași: aproximativ -19% xG per atac în candidat, față de -0,3% înainte. Nu este diferența de goluri sau probabilitatea de victorie; xG/atac măsoară inclusiv atacurile oprite. Echipe egale, 90 minute: goluri/meci 3,14 → 3,17; șuturi/meci 23,97 → 24,02. În candidat, echipa gazdă puternică (atribute 70 vs 40) câștigă 496/512, cea slabă 5/512; energia gazdei 55 vs 100 la adversar produce 86/512 victorii, față de 174/512 la echipe egale cu energie 100. AI-ul advers adaptiv și rolul managerului fac scenariul asimetric: egalitatea atributelor nu probează avantajul terenului propriu. Contra presingului intens vs redus, precizia paselor este 78,1% vs 86,7% în probele focalizate. Se confirmă efectul de direcție în model; nu se ajustează alte formule pe baza acestui eșantion restrâns.

## 4. Cariere comparative și economie

`check-r25-10-2-career-audit.mjs`: 12 cariere, AND/ROU/BRA, seed-uri 42 și 73, două politici pentru fiecare combinație, câte trei sezoane (36 total). 821 meciuri gestionate, 768 în campionat, restul cupe. Toate cele nouă module active. Politica agresivă acceptă investițiile fezabile; prudentă refuză cheltuielile discreționare dacă scenariul pe o copie de stare indică sold minim sub rezerva recomandată de motor. Este o politică sintetică de test, nu o regulă obligatorie nouă. Traiectoriile sportive se pot separa când diferă investițiile, selecția și ofertele. Nu este o comparație cauzală a veniturilor între patch-uri.

| Țară/seed | Numerar final agresiv EUR | Restanțe agresiv EUR | Numerar final prudent EUR | Restanțe prudent EUR |
|---|---:|---:|---:|---:|
| AND 42 | 8.046 | 0 | 6.142 | 0 |
| AND 73 | 0 | 502 | 5.179 | 0 |
| ROU 42 | 0 | 485 | 3.515 | 0 |
| ROU 73 | 0 | 3.229 | 1.037 | 0 |
| BRA 42 | 8.485 | 0 | 8.142 | 0 |
| BRA 73 | 6.680 | 0 | 9.442 | 0 |

Agresiv: 4/18 sezoane cu restanțe observate; 3/6 cariere cu restanțe finale, total 4.216 EUR; sold final mediu 3.868,50 EUR. Prudent: 0/18 sezoane cu restanțe observate, 0/6 cariere cu restanțe finale; sold final mediu 5.576,17 EUR; 15 decizii discreționare refuzate de politica de test. Sold mai mare în patru dintre șase perechi. Toate registrele s-au reconciliat și restaurările compacte la rollover au fost identice. 13 achiziții negociate (8/5), 11 prelungiri (6/5), 13 promovări de juniori (6/7). Pentru achizițiile efectuate, debitul clubului, creditul AI, intrarea unică în registru, salariul și durata contractului au fost verificate; pentru prelungiri, salariul și expirarea. 36 observații jucător-sezon cu câte trei creșteri (108 în total); nu înseamnă 108 puncte OVR. Energia minimă observată: 17%; nu există dovadă că a fost cauzată de antrenament intens. Toate validările de integritate și echilibrul promovări/retrogradări au trecut la rollover. Date brute `career-*.jsonl`.

Nu introducem bani artificiali, nu relaxăm obligațiile, nu blocăm deciziile managerului. Politica prudentă a avut rezultate mai sigure în acest eșantion, dar nu garantează evitarea restanțelor; simularea financiară nu include venituri neconfirmate din cupe, premii sau transferuri. Calibrarea prețurilor/contractelor, sustenabilitatea pe termen foarte lung și diversitatea profilurilor manageriale rămân deschise.

## 5. Interfață și QA

Retușuri RO/EN: notă contextuală în formație despre acoperirea defensivă, identificarea formulei în raportul de meci, avertisment în profilul de dezvoltare, diferență estimată sub rezervă în finanțe. În fixture-ul sintetic browser, soldul minim proiectat este 1.708 EUR, rezerva 1.808 EUR, deci lipsesc 100 EUR de rezervă chiar dacă deficitul este zero. Promovarea unui junior agravează diferența; confirmarea este declanșată și anularea nu modifică salvarea. Intensitatea jucătorului cu plafonul 3/3 produce avertisment; nu este schimbată automat. Nicio nouă preferință de salvare.

| Control | Rezultat |
|---|---|
| `npm test` | 157/157 funcționale, inclusiv 2 teste noi; 4/4 grupe statice; 63 digest-uri de cache |
| Compatibilitate istorică | 30/30 stări R25.1–R25.10 |
| Restaurare R25.10.1 la 15/45 | 4 stări, 16/16 comenzi identice |
| Teste sintetice sport | 9.216 trasee, inclusiv reprize |
| Cariere comparative | 36/36 sezoane; 821 meciuri gestionate |
| Browser local | Chromium 144.0.7559.96, 66 măsurători focalizate, 6 grupe; RO/EN, 8 teme, 732×292 și 1366×768; 0 erori JS |

Browserul folosește resurse locale injectate, stări sintetice, rețea blocată; scripturile Drive/stability nu sunt încărcate. În prima încercare scriptul nou nu avea helper-ul `raw`; corectat, ambele rulări finale trecute. Capturi inspectate. Scriptul de carieră a necesitat eliminarea unui apel la funcție neexportată înaintea probelor finale. Nu se pretinde testare exhaustivă a interfeței, PWA instalat, Drive, dispozitive fizice ori accesibilitate. Testele fizice, benchmark-ul memoriei și al carierelor foarte lungi, calibrarea pe date reale și testarea umană rămân deschise. Nu am măsurat accelerarea în acest audit; optimizările Audit I sunt păstrate.

## 6. Reproducere și continuitate

- `npm test`; `npm run test:advanced-audit` rulează eșantionul candidat; baseline: `node scripts/check-r25-10-2-match-audit.mjs /cale/catre/R25.10.1-extras 512 0`.
- `node scripts/check-r25-10-2-career-audit.mjs AND 42 3 guarded` (ROU/BRA, 42/73, aggressive/guarded).
- `node scripts/check-r25-10-2-resume.mjs /cale/catre/MF-Football-World-R25.10.1-Repo-Complet.zip`; `node scripts/check-r25-10-1-compatibility.mjs /cale/catre/arhive` pentru compatibilitate istorică.
- `python3 scripts/check-r25-10-2-audit-browser.py . /tmp/mfw-r25102/ro/browser.json --language ro` (sau en); `npm run pwa:generate` după schimbări runtime.
- Dovezi: `docs/r25-10-2-qa/`, inclusiv loguri, date agregate, rapoarte și capturi.

Runtime modificat: `js/r23-match.js`, `js/r23-career.js`, `js/r23-manager-ui.js`; versionare cache în `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`. Păstrate toate fișierele istorice, cele opt teme, RO/EN, șase monede, trei sloturi, Campus 3D Visual, design landscape/desktop. Păstrat roadmap-ul integral în `docs/advanced-roadmap.md`. R25.10.2 finalizează auditul focalizat, nu certifică echilibrul complet. Recomand Audit III pentru persistență pe cariere lungi și performanță end-to-end, inclusiv PWA/Drive pe dispozitive disponibile. Fără publicare sau merge.
