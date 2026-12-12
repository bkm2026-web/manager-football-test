# MFW — Rule of 3 (12.12.2026)

Direcția globală a produsului: maximum trei niveluri de progresie vizibile — **Basic / Medium / Advanced** — pentru fiecare funcționalitate, fără subniveluri mascate. Una sau două trepte sunt suficiente dacă au sens. Toate propunerile noi urmează [regula normativă și planul de audit](advanced-evolution-ii/RULE-OF-3.md). Inventarul inițial identifică scările 1–5 ale stadionului, academiei, antrenamentului și centrului medical; acestea necesită consolidare reală și compatibilitate istorică. P2C: maximum trei strategii alternative de sponsorizare, fără creșteri fictive de suporteri. O singură carieră și un singur motor. Conformitatea runtime nu este încă implementată; producția HOLD și gate-urile existente neschimbate.

---

# R25.10.35 — Native Storage Acceptance & Release Gate

Candidat cumulativ, baza exactă .34 (4.546 fișiere, CRC PASS). Motor unic .25, carieră .33, codec, schema IndexedDB și economie neschimbate. Remediere pornire fail-closed după notificări repetate și anulare upgrade IDB întârziat. Panou compact de recuperare, retry și exporturi brute vechi per slot, avertisment explicit, RO/EN, 8 teme. Regresie 297/297, static 4/4, teste dedicate noi 3/3 (0/3 înainte de remediere), Chromium model IDB 18/18 noi + 18/18 regresie, 11/11 worker VM, 68/74 resurse cache identice SHA-256. S10/S25/S50 deschise și navigate fără mutații, benchmark CPU local. Gate nativ .33→.34→.35 pregătit, dar blocat la prima navigare `ERR_BLOCKED_BY_ADMINISTRATOR`, 0 probe native; fără Android, HTTPS/PWA instalată sau cotă reală validată. Raport `docs/r25-10-35-release.md`, dovezi `docs/r25-10-35-qa/`, procedură `docs/r25-10-35-release-gate.md`. HOLD până la acceptare nativă și acord explicit. Backup JSON înainte/după; nu șterge datele site-ului. NEXT: test efectiv Codex pe mediu autorizat + feedback telefon, remedieri doar pe dovezi. ZIP cumulativ, raport MD și HANDOVER.docx separat și în repo. Fără publicare sau merge.

---

# R25.10.34 — Storage Resilience & Device Acceptance

Candidat cumulativ, baza exactă .33 (4.518 fișiere, CRC PASS). Motor unic .25, carieră .33, codec și sesiune identice SHA-256 (13/13 core). IndexedDB `mfw-current-careers` cu trei sloturi, copie anterioară per slot, migrare reluabilă marker pending/final + indicatori locali, CAS atomic și readback, publicare UI numai după commit; export JSON portabil, recuperare confirmată, delete elimină ambele copii. RO/EN, tema compactă retestată, opt teme păstrate. 294/294 regresie, 4/4 static, 8/8 dedicate model IDB, 3/3 fixture-uri S10/S25/S50, 18/18 Chromium DOM model IDB, 11/11 worker VM. Native HTTP blocat `ERR_BLOCKED_BY_ADMINISTRATOR`; Android fizic, PWA reală, quota/RAM/performanță nevalidate. Migrarea automată schimbă locul stocării, nu formatul sportiv; .33 nu citește indicatorii. Export JSON înainte și după, nu șterge datele site-ului, rollback prin export pe profil separat. Raport `docs/r25-10-34-release.md`, dovezi `docs/r25-10-34-qa/`, checklist `docs/r25-10-34-device-checklist.md`. GO/NO-GO HOLD până la acceptare nativă și aprobare owner. NEXT .35 Native Storage Acceptance & Release Gate. ZIP cumulativ, raport MD și HANDOVER.docx separat și în repo. Fără publicare sau merge.

---

# R25.10.33 — Competition Calendar & Long-Career Scalability

Candidat cumulativ nepublicat, baza exactă .32. Motor unic .25 identic SHA-256. Calendar global RO/EN, capi de serie continentali/intercontinentali, patru urne Mondial; 21 ferestre comune cu minimum 3 zile în anii mondiali. Marker `calendarGovernanceFromSeason` la rollover, format `mf-r25.10.33`, istoric păstrat. Codec comun DEFLATE fără pierderi pentru .33, citire LZ1, pako local cu licențe, limită portabilă 16 MiB. AND continuat natural S6–S50, CAN 4 sezoane cu lot QA întărit, 49 sezoane noi; trei checkpoint-uri 10/25/50, compresie totală 4,28 MB vs 7,16 MB LZ1. Cotă 5 Mi unități sintetice 3/3, UTF-16 5 MiB 2/3. 286/286 regresie, 4/4 static, 5/5 dedicate, 161 stări identice .32, 322 restaurări, 4 continuări, 4 adoptări, 5 live–rapid, 6/6 storage, 18/18 Chromium, 8 teme, 11/11 worker VM. Android/PWA fizic nevalidate; calendar AI încă în loturi după ligă; fără recuperare fiziologică nouă. Raport `docs/r25-10-33-release.md`, dovezi `docs/r25-10-33-qa/`. NEXT .34 Storage Resilience & Device Acceptance. Backup JSON; ZIP cumulativ, raport MD și HANDOVER.docx separat și în repo. Fără publicare sau merge.

---

# R25.10.32 — Global Club Competitions

Candidat cumulativ nepublicat, baza exactă .31. Motor unic .25 și codec identice SHA-256. Intercontinentală anuală (6 campioane continentale, 5 meciuri); Mondialul Cluburilor la patru ediții continentale (32 cluburi, cote 12/6/4/4/4/2, 8 grupe de 4, 63 meciuri). Clasament multianual canonic, fără gazdă automată, fără rezultate fictive. Vechiul mondial rămâne istoric. Calendar comun, adoptare automată la rollover după guvernanța continentală; marker `globalGovernanceFromSeason`, format `mf-r25.10.32`. RO/EN, 8 teme, Competition Center. 10 sezoane CAN/AND, 156 meciuri globale noi, reproducere S5 exactă; 281/281 regresie, 4/4 static, 5/5 dedicate, 167 stări identice .31, 334 restaurări, 3 continuări live, 4 adoptări, 32 verificări Chromium, 18 geometrii, 11/11 worker VM. Android/PWA fizic și scalabilitate pe 50+ sezoane deschise. Raport `docs/r25-10-32-release.md`, dovezi `docs/r25-10-32-qa/`. NEXT .33 Competition Calendar & Long-Career Scalability. Backup JSON; ZIP cumulativ, raport MD, HANDOVER.docx separat și în repo. Fără publicare/merge.

---

# R25.10.31 — Continental Competition Governance

Candidat cumulativ nepublicat, baza exactă .30. Motor unic .25 și codec identice. Calificări continentale din sezonul precedent, toate cotele (321 cluburi, 79 asociații), tablouri cu preliminare și acces direct fără scor fictiv. Opt turnee continentale și Supercupa Europei arhivate canonic, inclusiv AI–AI; turneul mondial existent reutilizează aceste surse. Adoptare automată la rollover după guvernanța domestică; format `mf-r25.10.31`. Calendar comun după ligă; fazele de ligă, competițiile mondiale noi și acceptarea fizică rămân deschise. Raport `docs/r25-10-31-release.md`, dovezi `docs/r25-10-31-qa/`. NEXT .32 Global Club Competitions. Fără publicare sau merge.

---

# R25.10.30 — Domestic Competition Governance

Candidat cumulativ nepublicat, baza exactă .29. Motor unic .25 și codec identice SHA-256. Cupa Națională păstrează 8 cluburi; loc european în Cupa Federațiilor pentru câștigătoare dacă nu e deja eligibilă pentru Liga de Elită, fără cote suplimentare și fără rang D1 inventat. Supercupa Națională `national-super` separată de `super` (Europa): campioana D1 vs câștigătoarea cupei din sezonul precedent, vicecampioana la dublă; ziua 1, teren neutru, penalty-uri, manager prin fluxul de cupă, AI–AI arhivat automat. Campionatul începe ziua 6 în sezoanele ulterioare adoptării. Marker `domesticGovernanceFromSeason` numai la prima Cupă Națională deschisă sub noua regulă; format `mf-r25.10.30`, fără rescriere retroactivă, backup înainte de update. D1 inactiv propriu: clasament statistic determinist comun calificării și arhivei. RO/EN, Competition Center, 8 teme. 272/272 regresie, 4/4 static, 5/5 dedicate, 170 stări identice .29, 340 restaurări, 166 comenzi, 4 continuări exacte, 2 adoptări și refuzuri citire veche, 28 grupe Chromium, 19 geometrii, 11/11 worker VM la retestare (prima probă de reparare a eșuat, cauză nestabilită). Patru sezoane AND/ROU și deschideri, 450 seniori + 450 U20 și 46 partide de cupă arhivate; AND întărit exclusiv QA. Asociația proprie, cupa 8, turneele continentale rămân în sezonul curent; .31 va consolida calificările și calendarul continental, .32 mondial. Android/PWA fizic nevalidate; publicare HOLD. Raport `docs/r25-10-30-release.md`, dovezi `docs/r25-10-30-qa/`. Nu publica/merge fără aprobare. ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.29 — MFW Competition Center

Candidat cumulativ nepublicat, baza exactă .28. Motor unic .25, codec și format `mf-r25.10.25` neschimbate. Competiții: Naționale/Continentale/Mondiale/Calendar/Lume; Clasament sau Tablou/Meciuri/Calificări/Mai multe (Prezentare, Statistici, Istoric, Regulament). Selector compact RO/EN, 8 teme; rezultate persistate sau proiecții statistice externe din același algoritm, replay istoric numai dacă tabelul complet coincide. Fără scoruri inventate, fără nou motor sau calendar. Supercupa Națională, Intercontinentală anuală și Mondialul Cluburilor 32 sunt explicit propuneri neactive; păstrează Cupa Mondială a Campionilor 8. 267/267 funcțional, 4/4 static, 174 divizii, 19 replay-uri externe arhivate, 75 stări identice .28, 73 comenzi și 150 restaurări, 34 grupe Chromium și 19 geometrii, 11/11 worker VM. Android/PWA fizic nevalidate; publicare HOLD. Raport `docs/r25-10-29-release.md`, arhitectură `docs/r25-10-29-competition-architecture.md`, dovezi `docs/r25-10-29-qa/`. NEXT .30: Domestic Competition Governance & Super Cup, apoi calificări continentale și mondiale. Nu publica/merge fără aprobare. Export backup JSON; ZIP cumulativ, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.28 — Mobile UX Polish & Device Readiness

Candidat cumulativ nepublicat, baza exactă .27; motor unic .25, codec și format `mf-r25.10.25` neschimbate. Layout scurt landscape (≤1100×450 CSS px): shortcut sticky Secțiuni în Piață/Club/Finanțe, grilă cu destinații și expand/collapse, filtre+sortare grupate Lot/Piață, indicator activ, focus restore, ținte min-height 44 px pentru comenzile modificate/rânduri. Păstrează rail-ul și controlul direct pe desktop; .26 pre-match intact. 263/263 funcțional, 4/4 static, 14/14 grupe acțiuni și 16/16 grupe matrice, 72 geometrii, 12/12 grupe acceptare .27 + 32 navigări, 11/11 worker VM, 69/76 resurse identice, staging 76 fișiere/4.959.231 bytes. Prima omisiune selector Piață și locator ambiguu de test remediate, loguri păstrate. HTTP local blocat; Android fizic/PWA reală/performanță reală nevalidate. Raport `docs/r25-10-28-release.md`, dovezi `docs/r25-10-28-qa/`, checklist `docs/r25-10-28-device-checklist.md`. NEXT: test pe dispozitiv fizic și staging HTTPS aprobat, apoi GO/NO-GO. Fără publicare sau merge; export backup JSON înainte de update. ZIP cumulativ, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.27 — Final Acceptance & Staging Readiness

Candidat cumulativ nepublicat, baza exactă .26. Motor unic .25, format mf-r25.10.25 și UI compact .26 nemodificate; 75/79 fișiere runtime/deploy identice SHA-256, doar index/start/manifest/SW cu release .27. 263/263 funcțional, 4/4 static, 104 restaurări istorice, 16 continuări exacte, 22 migrări, 70 refuzuri comenzi motor retrase; 7 sezoane noi (AND 3, ROU 2, istorice 20→21 și 50→51), 672 seniori campionat + 672 U20, 8 cupe manager, 581 comenzi, 14 restaurări de sezon, 7 comparații live-full. Stocare simulată 9/9 cu trei cariere (51/21/2 sezoane) compacte, 12/12 grupe Chromium cu export/import real de fișier și 32 navigări, update UI simulat 9/9 și 24 geometrii, 11/11 worker VM. Generator staging local: 76 fișiere, 4.949.740 bytes, exclude CNAME/QA/docs; static 4/4 și worker VM 11/11. HTTP real blocat de administrator; Android fizic, HTTPS, PWA reală, quota/Web Locks reale și aprobarea proprietarului rămân deschise. Local PASS; publicare HOLD. Dovezi docs/r25-10-27-qa/, raport docs/r25-10-27-release.md, gate-uri docs/r25-10-27-staging-checklist.md. NEXT: acceptare pe dispozitive fizice și staging HTTPS aprobat, apoi GO/NO-GO explicit. Nu publica/merge fără aprobare. Export backup JSON. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.26 — Compact Match Command Center

Candidat cumulativ nepublicat, baza exactă .25. Patru comenzi înainte de meci: Meci 2D, Simulare, Pregătire, Asistent + info; landscape ≤350 px grilă 2×2. Dialoguri existente, fără comenzi sportive sau format nou; motor unic .25 neschimbat, selectori experimentali în continuare retrași. 38 fișiere JS nemodificate SHA-256 (exclus UI), 263/263 funcțional, 4/4 static, 23+2 grupe Chromium, 48+16 geometrii (8 teme, RO/EN, 667×280–1920×1080), 11 comparații UI/commandCurrent exacte, 11/11 worker VM. 3 sloturi neschimbate la navigare. Prima rulare browser a atins limita execuției după matrice; acțiunile rămase reluate din checkpoint. Android/PWA fizic nevalidate; live/pauză/final și restul paginilor neschimbate. Dovezi `docs/r25-10-26-qa/`, raport `docs/r25-10-26-release.md`. NEXT: Final Acceptance & Staging. Nu publica/merge fără aprobare. Export backup JSON. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.25 — Unified Match Engine & Consolidated Acceptance

Candidat cumulativ nepublicat, baza exactă .24. Decizie obligatorie: un singur motor pentru toate meciurile noi complet simulate (seniori, AI, cupe neutre, U20), profil .16+.18+.22+.23+.24 fix, `unifiedMatchVersion:1`, format `mf-r25.10.25`. Nu mai există selectori de motor sau activări experimentale în cariera curentă. Manual/Semiautomat/Automat sunt control tactic, nu motoare. Intrări autoritare `createCurrent`, `prepareCurrent`, `commandCurrent`, `executeCurrent`, `forCurrentSlot`; adoptare automată la limită sigură, meciuri/runde istorice exacte, Manage/Export fără migrare. Salvările pre-Basic unificate sunt arhive consultabile/exportabile, cu finalizarea meciului început, fără meciuri noi până la restart/carieră curentă. API/marker istoric doar pentru compatibilitate și QA; Attack-lane și variantele respinse rămân în laborator. Export JSON înainte de adoptare. 1296 meciuri selecție (432×3) + 3552 seniori campionat + 220 cupe = 5068 seniori; 3552 U20; 20 sezoane comparative, 1776/1776 scoruri seniori identice .24 integral vs .25. U20 marje ≥3 cresc 8,22% → 18,47%; cupele au mai puține reveniri, eșantion mic. 263/263 regresie, 4/4 static, 7/7 dedicate, 48/48 Auto–AI, 48/48 live-full, 8/8 semi-auto, 104 restaurări istorice, 16 continuări exacte, 22 adoptări, 70 refuzuri, 40 restaurări sezon, 7/7 Chromium și 16 geometrii, 11/11 worker VM. HTTP real blocat de administrator în Chromium; Android/PWA fizic nevalidate. Dovezi `docs/r25-10-25-qa/`, raport `docs/r25-10-25-release.md`. NEXT: Final Acceptance & Staging, fără motoare selectabile noi. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.24 — Final Third Solutions & Goalkeeper Micro-Integration

Candidat cumulativ nepublicat, baza exactă .23. Keeper-micro integrat opțional după .23, implicit off; marker `keeperSupportVersion:1`, format `mf-r25.10.24`, adoptare la start/kickoff/bye de campionat seniori, fără cupă deschisă. Sprijin DEF apropiat la distribuția GK, alternativă scurtă/medie doar când riscul estimat este semnificativ mai mic; fără retururi GK, fără schimbarea execuției, .18 independentă. Attack-lane HOLD: reușită pase zonă ofensivă −2,29 pp off, marje ≥3 goluri +5,72 pp on. Keeper-micro PASS pe holdout și validare persistentă separată: off, reușită pase GK 59,14% → 64,83%, egaluri 23,41% → 22,08%, 0–0 8,57% → 6,43%, G/m 3,187 → 3,177. 12.120 execuții seniori, 45 sezoane (9 reproducere), 8.520 U20, 204 cupe manager; 1.704/1.704 rânduri lab/runtime identice. 256/256 funcțional, 4/4 static, 4/4 dedicate, 48 restaurări istorice, 4 continuări exacte, 2 adoptări, 90 restaurări sezon, 7 verificări browser/16 geometrii, 11/11 worker VM. Dovezi `docs/r25-10-24-qa/`, raport `docs/r25-10-24-release.md`. NEXT: R25.10.25 Final-Third Refinement & Consolidated Acceptance. Android/PWA fizic nevalidate; nu publica/merge fără aprobare. Export backup JSON. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.23 - Targeted Goalkeeper Support & Team Shape

Candidat cumulativ nepublicat, baza exactă .22. Compactitatea defensivă integrată opțional în runtime, dezactivată implicit, cu .22 activă; marker `teamShapeVersion:1`, format `mf-r25.10.23`, activare explicită la start/kickoff/bye numai în campionat seniori. GK sprijin, distribuție scurtă/medie și retururi selective rămân în laborator: criteriile revenirilor și egalurilor nu au trecut. 540 pilot + 1.728 holdout + 3.408 seniori în 18 sezoane persistente = 5.676 execuții seniori, 3.408 U20, 67 cupe manager. În persistent off, DEF–MID 209,54 → 191,31, MID–ATT 263,92 → 245,68, goluri/meci 3,18 → 3,16, egaluri 22,30% → 22,16%, 0-0 7,98% → 7,68%, tranziții cu șut 22,60% → 22,96%, culoare ocupate 50,64% → 54,71%. 252/252 funcțional, 4/4 static, 4/4 dedicate, 48 restaurări istorice, 4 continuări exacte, 2 adoptări, 36 restaurări de sezon, 7 verificări browser/16 geometrii, 11/11 worker VM. Dovezi `docs/r25-10-23-qa/`, raport `docs/r25-10-23-release.md`. NEXT: R25.10.24 Final Third Solutions & Goalkeeper Micro-Integration, apoi acceptare fizică/staging. Android/PWA fizic nevalidate; nu publica/merge fără aprobare. Export backup JSON. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.22 - Incremental Match Engine Integration & Attacking Progression

Candidat cumulativ nepublicat; baza exactă .21. Selecție contextuală a paselor GK/DEF/MID/ATT integrată opțional în runtime, dezactivată implicit; marker `progressionVersion:1`, format `mf-r25.10.22`, adoptare explicită la start/kickoff/bye de campionat, fără cupă deschisă. Cupele/U20 și meciurile vechi neschimbate; .18 independentă. 1.008 pilot, 2.592 holdout, 3.408 seniori în 18 sezoane persistente, 1.704 seniori reproduși în 9 sezoane runtime; 8.712 execuții seniori, 5.112 U20, 118 cupe manager. În persistent off, MID 7,34% → 11,32%, pase MID–ATT 11,99 → 19,25/meci, culoare ocupate 56,60% → 52,29%, goluri/meci 3,216 → 3,213, egaluri 25,41% → 25,04%, 0-0 7,39% → 5,83%. GK medii 0,99% → 9,07%, pase scurte aproape absente; retururile/poziționarea GK și pressingul colectiv rămân QA. 248/248 funcțional, 4/4 static, 4/4 dedicate, 48 restaurări istorice, 4 continuări exacte, 2 adoptări, 54 restaurări de sezon, 7 grupe browser/16 geometrii, 11/11 worker VM. Regresia inițială cu 14 ancore conflictuale rezolvată prin separare textuală fără schimbare sportivă. Dovezi `docs/r25-10-22-qa/`, raport `docs/r25-10-22-release.md`. NEXT: R25.10.23 Targeted Goalkeeper Support & Team Shape, apoi acceptare fizică/staging. Android/PWA fizic nevalidate; nu publica/merge fără aprobare. Export backup JSON. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.20 - Full Team Coordination & Goalkeeper Organization

Candidat cumulativ de audit, nepublicat; baza exactă .19, runtime/UI/PWA/codec nemodificate. Extindere GK + DEF + MID + ATT, pressing cu presor/ecran, compactare longitudinală, tranziții din jurnal, contrapressing condiționat, portarul ca sprijin, reluare din locul paradei. 1.458 pilot + 2.160 holdout + 2.952 seniori în 14 sezoane persistente (2.952 U20, 79 cupe), total 6.570 seniori. Holdout context off DEF-MID 211,69 -> 168,75, MID-ATT 264,55 -> 225,50, pase MID 11,00% -> 26,04%, pase GK 23,97 -> 45,64/meci, retururi GK 0 -> 20,80/meci. În cariere context off egaluri 21,05% -> 24,51%, 0-0 4,09% -> 7,02%, șuturi după recuperare 24,41% -> 18,20%, acoperire locală DEF 1,02 -> 0,88. Team-GK refined rămâne QA, nu se activează; izolarea componentelor este necesară. 238/238 funcțional, 4/4 static, 6/6 dedicate, 32/32 Auto-AI, 32/32 live-full, 8/8 Semi-Auto, 28 restaurări de final sezon și 10 inițiale QA, 11/11 worker VM, 84/84 fișiere runtime identice. Dovezi `docs/r25-10-20-qa/`, raport `docs/r25-10-20-release.md`. NEXT: R25.10.21 Selective Goalkeeper Distribution & Transition Efficiency, apoi acceptare fizică/staging. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.19 — Full Team Organization & Chance Creation

Candidat cumulativ de audit, nepublicat; baza exactă .18, runtime/UI/PWA/codec nemodificate. Extindere Defense + Midfield + Attack. Șase variante QA, Connected moderat blocat înainte de holdout. 1.296 pilot + 2.160 holdout + 7.512 seniori în 40 sezoane persistente (32 în primul eșalon), total 10.968 meciuri seniori; 7.512 U20. În carierele de nivel superior, context dezactivat, MID pase 7,19% → 27,99%, culoare ocupate 56,64% → 43,62%, 0–0 5,24% → 6,57%; context activat, egaluri 21,05% → 22,69%. Gibraltar, marjele mari și acoperirea longitudinală rămân riscuri. Connected rămâne laborator, fără activare în aplicație. 232/232 funcțional, 4/4 static, 5/5 dedicate, 32/32 Auto–AI, 32/32 pas cu pas–full, 8/8 Semi–Auto, 80 restaurări de sezon și 10 inițiale, 11/11 worker VM, 84/84 fișiere runtime identice. Dovezi `docs/r25-10-19-qa/`, raport `docs/r25-10-19-release.md`. NEXT: R25.10.20 Coordinated Pressing, Transitions & Attacking Balance, apoi acceptare fizică/staging. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.18 — Contextual Chance Quality & League Diversity

Candidat cumulativ nepublicat. Calibrare contextuală B implementată opțional, experimental, dezactivată implicit. 4 piloturi × 650 meciuri; holdout 40 sezoane, 5.152 meciuri seniori: egaluri 32,34% → 29,11%, 0–0 14,21% → 10,13%, goluri/meci 2,29 → 2,52. GIB 3,69 → 3,81; motiv pentru neactivarea implicită. 500 scenarii pereche eșalon superior (1.000 jurnale); integrare exactă 2.576 rânduri sportive / 20 sezoane. Marker `chanceQualityVersion:1`, format `mf-r25.10.18` numai la opt-in sigur, seniori liga activă. Fără bonus național, cupele și U20 păstrează regulile, meciuri vechi neschimbate. 227/227 funcțional, 4/4 static, 4/4 dedicate, 48 restaurări, 4 continuări exacte, 2 adoptări, 7 grupe browser / 16 geometrii, 11/11 worker VM. Dovezi `docs/r25-10-18-qa/`, raport `docs/r25-10-18-release.md`. NEXT: R25.10.19 Chance Creation & Defensive Organization Audit, apoi acceptare fizică/staging. Exportă backup JSON înainte de adoptare. Fără publicare/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.17 — League Realism & Statistical Calibration

Pachet cumulativ de audit, nepublicat; runtime, UI, PWA și format de salvare identice cu R25.10.16. 100 sezoane persistente (20 cariere × 5), AND/ROU/ENG/GER/GIB; 12.850 meciuri seniori + 12.850 U20, 133 meciuri cupă manager, 480 promovări/480 retrogradări domestice, 200 restaurări standard/compact, 5 hash-uri identice fără/cu observer. 30,54% egaluri, 2,38 goluri/meci, 13,43% 0–0; diferențe mari pe eșaloane (ROU IV 1,88 goluri, GIB I 3,90). Repere reale 2024/25 și două piloturi separate (650 meciuri fiecare): modificarea uniformă xG reduce egalurile, dar amplifică golurile GIB; nu se adoptă. 223/223 funcțional, 4/4 static, 71/71 fișiere runtime identice. Dovezi `docs/r25-10-17-qa/`, raport `docs/r25-10-17-release.md`. NEXT: R25.10.18 Contextual Chance Quality & League Diversity, apoi acceptare fizică/staging. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.16 — Match Realism & Tactical Diversity

Candidat cumulativ nepublicat, baza exacta R25.10.15. Politica reactiva comuna AI/Auto/Semi: patru profiluri derivate din tactica initiala, reactii diferentiate la scor si energie, avantaj de teren prin pase (+/-0,018), cupe neutre. Marker `matchRealismVersion:1`, format `mf-r25.10.16`, adoptare explicita la start sigur; meciuri vechi neschimbate, U20 ramane pe regulile vechi. Audit pereche 10.000: egaluri 34,84% -> 25,56%, loturi MFW 39,27% -> 29,10%; holdout 2.000: 33,15% -> 25,65%. 223/223 functional, 4/4 static, 5/5 dedicate incluse, 48 restaurari, 4 continuari exacte, 4 adoptari, 11 grupe browser / 16 geometrii, 11/11 worker VM. 0-0 creste 7,66% -> 8,39%; favoritii puternici si avantajul de teren necesita calibrare externa. Dovezi `docs/r25-10-16-qa/`, raport `docs/r25-10-16-release.md`. Exporta backup JSON inainte de adoptare. Urmeaza audit de campionate persistente si calibrare independenta, acceptare fizica/staging. Fara publicare/merge fara aprobarea proprietarului. Livreaza ZIP complet, raport MD si HANDOVER.docx separat si inclus in repo; pastreaza HANDOVER.md.

---

# R25.10.15 — Tactical Assistant & Fair Play Balance

Candidat cumulativ nepublicat pe baza exactă R25.10.14; extensie aprobată după Advanced Gameplay Evolution 6/6. Asistent tactic Manual / Semiautomat / Automat la start de campionat și cupă, politica deterministă AI comună fără bonusuri. Automat implicit în UI; semiautomat aprobă explicit propunerile la 15/30/45/60/75′, schimbări la 45/60/75′. Mod fix pe meci, intervenții manuale posibile; redarea auto este distinctă. `assistantVersion:1`, `match.assistantMode`, format `mf-r25.10.15` numai după prima adoptare, citire .14 neschimbată, meciuri în curs păstrate. 218/218 funcționale, 4/4 statice, 6/6 dedicate incluse, 384/384 comparații .14 nemodificate, 256/256 Auto identice sportiv cu ambele AI pe aceleași seed-uri, 48/48 restaurări, 4 continuări exacte, 4 adoptări, 11 grupe browser / 16 geometrii, 11/11 worker VM. Vezi `docs/r25-10-15-release.md` și `docs/r25-10-15-qa/`. Exportă backup JSON înainte de adoptare. Android/PWA real, playtest extins și echilibrul universal necertificate. NEXT: Final Acceptance & Staging, fără publicare/merge fără aprobarea proprietarului. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

---

# R25.10.14 — Integration & Balancing

Candidat cumulativ nepublicat, baza exactă R25.10.13, etapa 6/6 din Advanced Gameplay Evolution. Politică AI de investiții în academii datată: rezervă 6 perioade, excedentul scadenței ×48 sau capital cu rezervă extinsă; costuri, întreținere și istoricul existent păstrate. Marker `worldEvolution.balanceFromDay`, format `mf-r25.10.14`, migrare la limită sigură, meciurile/cupa în curs păstrate. 212/212 funcționale, 4/4 statice, 4/4 dedicate incluse, 124 restaurări (3 arhive exacte + 2 fixture-uri), 24 migrări/36 amânări, 12 continuări live identice. 14 sezoane noi AND/ROU, 1.344 meciuri U20 și 256 absolvenți AI; două cariere mature continuate după 20/50 sezoane. 49 grupe browser, 128 geometrii, 11/11 worker VM. Economia externă rămâne proiecție; testul sportiv relevă avantaj față de managerul pasiv, fără recalibrare a motorului. Vezi `docs/r25-10-14-release.md` și `docs/r25-10-14-qa/`. Exportă backup JSON înainte de migrare. Android/PWA real și echilibrul universal necertificate. Urmează acceptare pe dispozitive/staging și aprobarea proprietarului; fără publicare/merge. Livrează ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md.

---

# Manager Football World — Advanced Roadmap, R25.10.3.2

**Cele 10 milestone-uri originale rămân implementate.** R25.10.3.2 — **Advanced UI/UX Redesign** este mentenanța de interfață cerută de proprietar, implementată ca livrare cumulativă, candidat nepublicat. Nu este milestone 11 și nu schimbă ordinea, numele sau scopul celor zece etape din tabelul original de mai jos.

Start și Administrare sunt compacte; navigarea laterală globală și internă este retractabilă, cu preferință separată de salvări; selectorii globali pentru limbă, monedă și temă folosesc prezentarea jocului. Cele opt teme, RO/EN, șase monede, trei sloturi, landscape obligatoriu, desktop, artwork-ul Campus și politica Advanced implicit sunt păstrate. Interfața folosește motorul, economia și formatele existente.

Regresia funcțională de integrare are 165/165 teste trecute, iar raportul principal browser acoperă 104 măsurători, inclusiv matricea Start/Administrare și cele opt secțiuni ale carierei, cu verificarea conservării octeților salvării. Dovezile finale și limitele sunt în `docs/r25-10-3-2-release.md`. QA automatizat și emularea nu certifică dispozitivul Android fizic, Drive sau PWA offline.

Audit IV economic rămâne lucrarea de mentenanță economică deja identificată; acest redesign nu o declară realizată și nu introduce un checkpoint nou. Nu s-a publicat și nu s-a făcut merge. Istoricul roadmap-ului este păstrat integral mai jos.

---

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.10 |
|---|---|---|
| R25.1 | Player Development | Implementat, candidat nepublicat |
| R25.2 | Advanced Academy | Implementat, candidat nepublicat |
| R25.3 | Training & Dynamics | Implementat, candidat nepublicat |
| R25.4 | Advanced Tactics | Implementat, candidat nepublicat |
| R25.5 | Advanced Match Engine | Implementat, candidat nepublicat |
| R25.6 | Transfer & Contract System | Implementat, candidat nepublicat |
| R25.7 | Scouting Network | Implementat, candidat nepublicat |
| R25.8 | Football World | Implementat, candidat nepublicat |
| R25.9 | Club Development & Staff | Implementat, candidat nepublicat |
| R25.10 | Advanced Integration | Implementat, candidat nepublicat |

**Progres implementare: 10 din 10 milestone-uri (100% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.10 Advanced Integration incheie cele zece etape originale. Progresul de 100% reprezinta etape implementate in scopul documentat, nu certificare comerciala, calibrare integrala sau aprobarea publicarii. Vezi `docs/r25-10-release.md` pentru dovezi si limite. Nicio etapa suplimentara nu este introdusa automat.


## Mentenanță după încheierea roadmap-ului

R25.10.1 este primul audit, optimizări și retușuri cerut de proprietar, nu milestone 11. Cele zece etape originale rămân neschimbate. Vezi `docs/r25-10-1-release.md` pentru defectul corectat, probe și limite deschise; candidat nepublicat.

R25.10.2 — Advanced Audit II, mentenanță: acoperire defensivă, diagnostic sportiv și economic, retușuri de dezvoltare și rezervă. Vezi `docs/r25-10-2-release.md`. Nu este milestone suplimentar; 10/10 rămân implementate, candidat nepublicat.


R25.10.3 — Advanced Audit III: performanță, stocare, memorie și carieră de 30 sezoane. Vezi `docs/r25-10-3-release.md`. Mentenanță, 10/10 milestone-uri neschimbate, nepublicat. Riscul economic și testarea reală PWA/Drive rămân deschise.

R25.10.3.1 — UI/UX Fix & Polish, solicitată după capturile Android: corecții de layout și derulare, pickere compacte, Advanced implicit la fondare și activare automată sigură în carierele unificate existente. Nu adaugă un milestone. Vezi `docs/r25-10-3-1-release.md`. Candidat nepublicat; urmează Audit IV economic după acceptarea corecțiilor pe telefon.


### R25.10.4 — Advanced Audit IV, economie și sustenabilitate

Implementat, candidat nepublicat pe R25.10.3.2. Politică economică datată, întreținere și redresare, AI domestic prudent, simulări comparative și regresie UI. 172/172 teste; limite de distribuție/validare fizică rămase. Vezi [raport](r25-10-4-release.md). Cele zece milestone-uri Advanced originale nu se schimbă. R25.10.5 propus pentru audit final și validare de distribuție.


## R25.10.4.1 — retuș UI/UX și unificare economică domestică

Candidat cumulativ nepublicat. Înlocuiește prezentarea tehnică Advanced Modules din Manage Career, repară scrollul Market/Squad/Leagues/railuri, mută filtrele Lot/Piață în antet, folosește submeniuri retractabile pentru Club, pregătire, competiții și acțiunile lotului, compactează selectorul temelor. Registrele AI domestice trec automat la decontarea comună cu managerul, fără alocări anuale artificiale după markerul `unifiedFromDay`; soldurile/contractele/istoricul vechi rămân neschimbate. `mf-r25.10.4.1` refuzat de cititorii vechi. Exportă backup înainte de continuare. AI extern are proiecție, nu registru persistent; AI domestic nu are investiții autonome/fan events/sponsori dinamici. Nu prezenta economia globală complet persistentă drept finalizată. Păstrează toate mecanicile Advanced, cele 8 teme, RO/EN, șase monede, trei sloturi și Campus. Probe noi: 176/176 funcționale, 4/4 statice, 30/30 istorice, 33 comenzi identice cu baza înainte de migrare, 192 măsurători UI, 5 gesturi derulare, 5 verificări comenzi mutate, 8 sezoane în 2 cariere. Detalii: [raport](r25-10-4-1-release.md), `docs/r25-10-4-1-qa/`. Nu publica fără aprobare.


Etapă de mentenanță, nu milestone nou. Economie externă complet persistentă, hardware Android și PWA/Drive rămân de validat; R25.10.5 rămâne auditul final.


## R25.10.4.2 — identitate de brand

Mentenanță de prezentare, nu milestone Advanced nou. MFW – Manager Football World devine identitatea vizibilă consecventă în joc. Se păstrează cele zece etape originale, motorul, economia și salvările. Vezi [raportul R25.10.4.2](r25-10-4-2-release.md). Următoarea etapă: R25.10.5 – Advanced Final Audit & Validation.


### R25.10.5 — Advanced Final Audit & Validation

Candidat cumulativ nepublicat. Actualizări MFW integrate în Salvări și ajutor; markerul cache trebuie să corespundă semnăturii, reparația cache-ului neconfirmat reverifică toate activele. Fără schimbări în motor, economie sau formatul carierei. Probe noi: 176/176 funcționale, 4/4 statice, 62 stări din 18 arhive, 10 scenarii worker simulate, 192 geometrie UI + 24 dialog update, 5 gesturi tactile și 7 verificări de stocare cu cotă sintetică; 8 sezoane noi, inclusiv continuarea carierei mature până la 53. Android fizic, PWA real și quota reală rămân deschise (HTTP blocat); Drive nu este disponibil pentru carierele curente; AI extern persistent și investițiile autonome AI rămân incomplete. Fără publicare/merge; nu confunda auditul local cu certificarea distribuției. Vezi `docs/r25-10-5-release.md`, `docs/r25-10-5-qa/`.



## R25.10.6 — Release Candidate & Performance

Mentenanță și optimizare, nu milestone Advanced original nou. Candidat cumulativ nepublicat. Optimizări runtime web comun PWA/Android/desktop: validator istoric cu index temporar, proiecții validate pe copie și reutilizate numai pe durata afișării, formatatoare monetare reutilizate, codec Base64 nativ cu fallback și octeți identici, boot fără inițializare legacy inutilă (recuperarea explicită păstrată), update SW cu reutilizare a activelor numai după verificare SHA-256. Nu se schimbă regulile sportive/economice, formatul sau istoria salvărilor. Benchmark local pe carieră de 50 sezoane: validare −53,3%, comandă standard −18,5%, compactă −7,1%, compresie Chromium −37,0%; update simulat −82,5% octeți față de inventarul complet. 180/180 funcționale, 4/4 statice, 62/62 restaurări, 189 comenzi identice pe 3 sezoane, 11/11 scenarii worker și 7/7 probe sloturi sintetice. Android fizic și PWA real rămân nevalidate; HTTP blocat. Fără APK, Drive nou sau publicare/merge. Vezi `docs/r25-10-6-release.md` și `docs/r25-10-6-qa/`.


## R25.10.7 — Adaptive UI/UX & Platform Optimization

Mentenanță de prezentare, nu milestone Advanced original nou. Candidat cumulativ nepublicat, baza exactă R25.10.6. Politică de prezentare separată mobil/tabletă/desktop, selectată după dimensiunile CSS și pointerul principal, nu după user-agent. Pe mobil: navigare retractată implicit, filtre compacte, profil complet la cerere; preferințele manuale memorate au prioritate. Pe desktop suficient de mare: context selectabil în Lot/Piață, buget și registru plus prognoză, rezumat Club și secțiune selectată, clasament și obiectiv, scor și statistici/evenimente, gestionarea și stocarea carierei. Start pe desktop larg are cele 3 sloturi alăturate. Niciun formular duplicat și nicio modificare la motorul sportiv/economic, codec sau formatul carierei. Redimensionarea nu scrie în sloturi. Se păstrează landscape, 8 teme, RO/EN, 6 monede, 3 sloturi, Campus, branding MFW și optimizările anterioare. Detalii și dovezi: `docs/r25-10-7-release.md`, `docs/r25-10-7-qa/`. Teste: `npm test`, `npm run test:adaptive-ui`, `npm run test:adaptive-smoke`. Scouting comparativ dedicat, editor tactic cu panouri noi și profil dual Academy nu sunt implementate distinct în această etapă; funcțiile existente sunt păstrate. Android fizic și instalarea PWA reală rămân de validat; fără APK/Drive nou sau publicare/merge. Următoarea etapă: R25.10.8 — Device Acceptance & Launch Polish.


## R25.10.8 — Device Acceptance & Launch Polish

Candidat cumulativ nepublicat pe R25.10.7. Dialog MFW vizibil la refuz/pierderea writer lock-ului, export read-only al copiei confirmate deschise; lease verificat la revenire/pageshow, eliberat la plecare non-persisted în runtime-ul curent; comparație raw la revenirea carierei, refuz comenzi stale; verificări automate PWA deduplicate la 5 minute, manual disponibil; resize comasat și fără rescrieri inutile. Motor, economie, codec și format identice cu baza. 182/182 funcționale, 4/4 statice, 32/32 restaurări, 11/11 worker simulat, 14 grupe lifecycle, 48 geometrii dialog lock, 24 update, 36 smoke adaptiv, 5 zone scroll, 6 sesiuni CPU throttle 4x. Android fizic și PWA real rămân de validat; HTTP blocat. Protocol D01–D09 și probe în `docs/r25-10-8-release.md`, `docs/r25-10-8-qa/`. Nu declara certificare comercială; fără publicare/merge, APK/Drive nou. Următoarea acțiune este acceptarea pe dispozitive/staging.




## R25.10.9 — Aprofundarea gameplay-ului

Candidat cumulativ nepublicat pe R25.10.8. Meci 2D cu poziții calculate, posesie între intervale, 90 de intervale sportive, unul pe minut, până la 3–5 acțiuni/interval în funcție de tempo, pase/dribling/șut dependente de spațiu și atribute; vizualizare Canvas din jurnalul motorului. Live 5′, highlights, pauză, 1/2/4×, focus, Auto voluntar cu oprire la pauză/suspendare/decizie, simulare completă campionat/cupă pe același motor. Formații modificabile în meci, patru sarcini individuale, AI reacționează la 15/30/45/60/75 și schimbă jucători la 45/60/75. Marker `matchEvolution:1`, `mf-r25.10.9`: activare automată la limite sigure, jocuri vechi în curs păstrate, vechiul reader refuză noul format; backup înaintea continuării. 186/186 funcționale, 4/4 statice, 48/48 restaurări, 32 comparații deterministe, 1.024 simulări controlate, 15/15 grupe browser, 16/16 geometrii, 11/11 worker VM. Motor 2D discret, nu fizică continuă; cost suplimentar măsurat, Android/PWA real nevalidate. Detalii și dovezi `docs/r25-10-9-release.md`, `docs/r25-10-9-qa/`. Nu publica/merge fără aprobare. Următoarea aprofundare propusă R25.10.10.

Propunere de continuare, distinctă de cele zece milestone-uri originale: R25.10.10 dezvoltare/antrenament/dinamică; R25.10.11 academie; R25.10.12 transferuri/scouting; R25.10.13 lume/economie/staff; R25.10.14 integrare și echilibrare. Vezi `r25-10-8-gameplay-audit.md` și `r25-10-9-release.md`.


# R25.10.10 — Player Development, Training & Dynamics Evolution

Candidat cumulativ nepublicat pe R25.10.9. Program săptămânal repetitiv (șase sesiuni), tehnică/decizii/calm persistente, ritm/încărcare/minute recente, discuții cu cooldown 14 zile, dezvoltare pe vârstă și potențial, pregătire aplicată în motorul spațial și risc de accidentare. Marker `squad.trainingEvolution.version:1`, format `mf-r25.10.10`, migrare automată sigură, meciuri vechi păstrate. 192/192 funcționale, 4/4 statice, 52/52 restaurări, 512 simulări, 32 comparații full/live identice, 6 probe browser, 16 geometrii, 11 worker VM. AI are proiecție de pregătire, nu planificare autonomă persistentă; Android/PWA real nevalidate. Vezi `docs/r25-10-10-release.md` și `docs/r25-10-10-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.11 — Academy & Youth Football Evolution.

---


# R25.10.11 — Academy & Youth Football Evolution

Candidat cumulativ nepublicat pe R25.10.10. Academii domestice persistente cu 18 juniori, campionat U20 automat 11 contra 11 în eșalonul activ pe motorul spațial comun, RNG separat, selecție performanță/rotație, cinci planuri individuale, XP și progres limitat de potențial, statistici și istoric. Promovare manager cu identitate și pregătire păstrate, juniori AI integrați în seniori și contracte reale la retragerea seniorilor. Marker `academyEvolution.version:1`, format `mf-r25.10.11`, migrare la limită sigură de campionat, fără rescrierea rezultatelor. 197/197 funcționale, 4/4 statice, 56/56 restaurări din 14 arhive, 3 migrări, 528 meciuri U20 în 5 sezoane și 113 promovări AI, 8 grupe browser, 48 geometrii, 11 worker VM. Cost de simulare și stocare suplimentar măsurat; numai eșalonul activ dispută U20, fără redare live juniori sau ligi externe persistente. Android/PWA real nevalidate. Vezi `docs/r25-10-11-release.md` și `docs/r25-10-11-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.12 — Transfer Market & Scouting Evolution.

---



## R25.10.12 — Transfer Market & Scouting Evolution

Candidat cumulativ nepublicat pe R25.10.11, etapa 4/6 din Advanced Gameplay Evolution. Birou de negocieri persistent (max. 8 propuneri), concesii deterministe în mai multe runde, confirmare atomică prin registrul comercial existent; până la 3 cumpărători AI eligibili pentru vânzările managerului. Scouting cu intervale OVR 10/6/3, filtre U23 și absolvenți, potențial păstrat pentru viitorii absolvenți AI. Marker `marketEvolution.version:1`, format `mf-r25.10.12`, migrare la limită sigură, fără rescriere la citire. 204/204 funcționale, 4/4 statice, 7/7 dedicate incluse, 24 restaurări din 12 stări ale sursei exacte .11, 6 migrări și 6 amânate, 8 grupe browser / 16 geometrii, 11/11 worker VM. Nu sunt licitații autonome, scouting global persistent sau certificare Android/PWA real. Vezi `docs/r25-10-12-release.md` și `docs/r25-10-12-qa/`. Exportă backup JSON înainte de migrare. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md. Urmează R25.10.13 — World, Economy & Staff Evolution, apoi R25.10.14 integrare și echilibrare.



## R25.10.13 — World, Economy & Staff Evolution

Candidat cumulativ nepublicat, bază R25.10.12, etapa 5/6 din Advanced Gameplay Evolution. Clasamente externe intermediare deterministe sincronizate cu cariera; investiții reale AI în academii domestice, cu nivel 1–5, cost, întreținere și efect U20; sponsor AI ajustat după clasarea anterioară; trei candidați de staff specializați, un contract/sezon, taxă și salariu prin registrul comun. Marker `worldEvolution.version:1`, format `mf-r25.10.13`, migrare la limită sigură. 208/208 funcționale, 4/4 statice, 4/4 dedicate incluse, 24 restaurări din sursa exactă .12, 6 migrări/6 amânate, 6 grupe UI staff și 16 geometrii, 11/11 worker VM. Exteriorul rămâne proiecție, investițiile AI acoperă doar academia; fără staff AI, certificare Android/PWA reală sau dovadă de echilibru universal. Vezi `docs/r25-10-13-release.md` și `docs/r25-10-13-qa/`. Exportă backup JSON înainte de migrare. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md. Urmează R25.10.14 — Integration & Balancing, etapa 6/6.



---

# R25.10.21 - Selective Goalkeeper Distribution & Transition Efficiency

Candidat cumulativ de audit HOLD, nepublicat; baza exactă .20, runtime/UI/PWA/codec nemodificate. 14 variante pilot, izolare poziționare/relansare GK și distribuție, profil GK clasic/sweeper derivat din plan, 3 benzi de pase, retur sub presiune prin comparație de risc, rest defense și tranziții. Candidat `selective-risk-context` blocat înainte de holdout. 2.016 pilot + 1.944 holdout + 3.408 seniori în 18 sezoane persistente (14 QA prim eșalon, 4 naturale), total 7.368 seniori, 3.408 U20 și 83 cupe manager. Holdout off: retururi GK .20 20,53 -> .21 8,19/meci; reușită pase GK baseline 53,88% -> 76,98%; tranziții cu șut .20 18,15% -> .21 21,72%; DEF-MID baseline 211,99 -> 184,91. HOLD: egaluri holdout +2,78/+3,70 pp, peste prag +2,5 pp; în cariere off ROU I 22,50% -> 29,58%, ROU IV goluri 1,90 -> 1,60, progresie treimea finală sub baseline. 244/244 funcțional, 4/4 static, 6/6 dedicate, 32/32 Auto-AI, 32/32 live-full, 8/8 Semi-Auto, 36 restaurări finale + 10 inițiale QA, 11/11 worker VM, 84/84 runtime identice. Dovezi `docs/r25-10-21-qa/`, raport `docs/r25-10-21-release.md`. NEXT: R25.10.22 Incremental Match Engine Integration & Attacking Progression; numai componente izolate validate, marker și migrare sigură. Android/PWA fizic nevalidate; nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

