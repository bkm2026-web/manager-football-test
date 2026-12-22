# UAT02 — Campus Experience · 13 decembrie 2026

Campus: un singur control nativ pentru Proiecte și Personal, fără rail duplicat; lista celor patru facilități rămâne accesibilă, imaginea primește înălțimea disponibilă. Regula de 3, costuri, personal, investiții și motor neschimbate. CI UAT01: success; UAT02 CI și verificare fizică pending. [HANDOVER-UAT02](docs/advanced-evolution-ii/HANDOVER-UAT02.md). Producția HOLD.

---
# Regula globală MFW — Rule of 3 (decizia owner 12.12.2026)

Regulă obligatorie de produs pentru toate funcționalitățile vizibile, propunerile și dezvoltarea viitoare: maximum trei niveluri de progresie/complexitate, cu etichete canonice **Basic, Medium, Advanced**. Unul/două sunt valide; fără niveluri 4+, subniveluri mascate sau upgrade-uri redundante. Nu sunt ediții separate: o singură carieră, un singur motor, departamente independente. Nu confunda listele de date, opțiunile neierarhice sau stările de proiect cu nivelurile. Simplifică înainte de a adăuga. Document normativ: [Rule of 3](docs/advanced-evolution-ii/RULE-OF-3.md). Acesta prevalează asupra descrierilor istorice ale scărilor de dezvoltare, fără a autoriza rescrierea automată a salvărilor ori pierderea beneficiilor existente. Etapele A–C implementate în Test; verifică [auditul D și gate-urile restante](docs/advanced-evolution-ii/HANDOVER-RULE3-D.md). Menține verificările automate Rule of 3 pentru orice propunere și schimbare. Nu declara implementare completă înaintea testelor. Direct Test conform autorizării existente; producția HOLD.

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

# R25.10.21 - Selective Goalkeeper Distribution & Transition Efficiency

Candidat cumulativ de audit HOLD, nepublicat; baza exactă .20, runtime/UI/PWA/codec nemodificate. 14 variante pilot, izolare poziționare/relansare GK și distribuție, profil GK clasic/sweeper derivat din plan, 3 benzi de pase, retur sub presiune prin comparație de risc, rest defense și tranziții. Candidat `selective-risk-context` blocat înainte de holdout. 2.016 pilot + 1.944 holdout + 3.408 seniori în 18 sezoane persistente (14 QA prim eșalon, 4 naturale), total 7.368 seniori, 3.408 U20 și 83 cupe manager. Holdout off: retururi GK .20 20,53 -> .21 8,19/meci; reușită pase GK baseline 53,88% -> 76,98%; tranziții cu șut .20 18,15% -> .21 21,72%; DEF-MID baseline 211,99 -> 184,91. HOLD: egaluri holdout +2,78/+3,70 pp, peste prag +2,5 pp; în cariere off ROU I 22,50% -> 29,58%, ROU IV goluri 1,90 -> 1,60, progresie treimea finală sub baseline. 244/244 funcțional, 4/4 static, 6/6 dedicate, 32/32 Auto-AI, 32/32 live-full, 8/8 Semi-Auto, 36 restaurări finale + 10 inițiale QA, 11/11 worker VM, 84/84 runtime identice. Dovezi `docs/r25-10-21-qa/`, raport `docs/r25-10-21-release.md`. NEXT: R25.10.22 Incremental Match Engine Integration & Attacking Progression; numai componente izolate validate, marker și migrare sigură. Android/PWA fizic nevalidate; nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și în repo; păstrează HANDOVER.md.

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

# R25.10.13 — World, Economy & Staff Evolution

Candidat cumulativ nepublicat, bază R25.10.12, etapa 5/6 din Advanced Gameplay Evolution. Clasamente externe intermediare deterministe sincronizate cu cariera; investiții reale AI în academii domestice, cu nivel 1–5, cost, întreținere și efect U20; sponsor AI ajustat după clasarea anterioară; trei candidați de staff specializați, un contract/sezon, taxă și salariu prin registrul comun. Marker `worldEvolution.version:1`, format `mf-r25.10.13`, migrare la limită sigură. 208/208 funcționale, 4/4 statice, 4/4 dedicate incluse, 24 restaurări din sursa exactă .12, 6 migrări/6 amânate, 6 grupe UI staff și 16 geometrii, 11/11 worker VM. Exteriorul rămâne proiecție, investițiile AI acoperă doar academia; fără staff AI, certificare Android/PWA reală sau dovadă de echilibru universal. Vezi `docs/r25-10-13-release.md` și `docs/r25-10-13-qa/`. Exportă backup JSON înainte de migrare. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md. Urmează R25.10.14 — Integration & Balancing, etapa 6/6.

---

# R25.10.12 — Transfer Market & Scouting Evolution

Candidat cumulativ nepublicat pe R25.10.11, etapa 4/6 din Advanced Gameplay Evolution. Birou de negocieri persistent (max. 8 propuneri), concesii deterministe în mai multe runde, confirmare atomică prin registrul comercial existent; până la 3 cumpărători AI eligibili pentru vânzările managerului. Scouting cu intervale OVR 10/6/3, filtre U23 și absolvenți, potențial păstrat pentru viitorii absolvenți AI. Marker `marketEvolution.version:1`, format `mf-r25.10.12`, migrare la limită sigură, fără rescriere la citire. 204/204 funcționale, 4/4 statice, 7/7 dedicate incluse, 24 restaurări din 12 stări ale sursei exacte .11, 6 migrări și 6 amânate, 8 grupe browser / 16 geometrii, 11/11 worker VM. Nu sunt licitații autonome, scouting global persistent sau certificare Android/PWA real. Vezi `docs/r25-10-12-release.md` și `docs/r25-10-12-qa/`. Exportă backup JSON înainte de migrare. Nu publica/merge fără aprobare. Livrează ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează HANDOVER.md. Urmează R25.10.13 — World, Economy & Staff Evolution, apoi R25.10.14 integrare și echilibrare.

---

# R25.10.11 — Academy & Youth Football Evolution

Candidat cumulativ nepublicat pe R25.10.10. Academii domestice persistente cu 18 juniori, campionat U20 automat 11 contra 11 în eșalonul activ pe motorul spațial comun, RNG separat, selecție performanță/rotație, cinci planuri individuale, XP și progres limitat de potențial, statistici și istoric. Promovare manager cu identitate și pregătire păstrate, juniori AI integrați în seniori și contracte reale la retragerea seniorilor. Marker `academyEvolution.version:1`, format `mf-r25.10.11`, migrare la limită sigură de campionat, fără rescrierea rezultatelor. 197/197 funcționale, 4/4 statice, 56/56 restaurări din 14 arhive, 3 migrări, 528 meciuri U20 în 5 sezoane și 113 promovări AI, 8 grupe browser, 48 geometrii, 11 worker VM. Cost de simulare și stocare suplimentar măsurat; numai eșalonul activ dispută U20, fără redare live juniori sau ligi externe persistente. Android/PWA real nevalidate. Vezi `docs/r25-10-11-release.md` și `docs/r25-10-11-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.12 — Transfer Market & Scouting Evolution.

---

# R25.10.10 — Player Development, Training & Dynamics Evolution

Candidat cumulativ nepublicat pe R25.10.9. Program săptămânal repetitiv (șase sesiuni), tehnică/decizii/calm persistente, ritm/încărcare/minute recente, discuții cu cooldown 14 zile, dezvoltare pe vârstă și potențial, pregătire aplicată în motorul spațial și risc de accidentare. Marker `squad.trainingEvolution.version:1`, format `mf-r25.10.10`, migrare automată sigură, meciuri vechi păstrate. 192/192 funcționale, 4/4 statice, 52/52 restaurări, 512 simulări, 32 comparații full/live identice, 6 probe browser, 16 geometrii, 11 worker VM. AI are proiecție de pregătire, nu planificare autonomă persistentă; Android/PWA real nevalidate. Vezi `docs/r25-10-10-release.md` și `docs/r25-10-10-qa/`. Exportă backup înainte de migrare. Nu publica/merge fără aprobare. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo (păstrează HANDOVER.md). Următoarea etapă R25.10.11 — Academy & Youth Football Evolution.

---

# R25.10.9 — Match Engine & Tactics Evolution (Spatial 2D)

Candidat cumulativ nepublicat pe R25.10.8. Meci 2D cu poziții calculate, posesie între intervale, 90 de intervale sportive, unul pe minut, până la 3–5 acțiuni/interval în funcție de tempo, pase/dribling/șut dependente de spațiu și atribute; vizualizare Canvas din jurnalul motorului. Live 5′, highlights, pauză, 1/2/4×, focus, Auto voluntar cu oprire la pauză/suspendare/decizie, simulare completă campionat/cupă pe același motor. Formații modificabile în meci, patru sarcini individuale, AI reacționează la 15/30/45/60/75 și schimbă jucători la 45/60/75. Marker `matchEvolution:1`, `mf-r25.10.9`: activare automată la limite sigure, jocuri vechi în curs păstrate, vechiul reader refuză noul format; backup înaintea continuării. 186/186 funcționale, 4/4 statice, 48/48 restaurări, 32 comparații deterministe, 1.024 simulări controlate, 15/15 grupe browser, 16/16 geometrii, 11/11 worker VM. Motor 2D discret, nu fizică continuă; cost suplimentar măsurat, Android/PWA real nevalidate. Detalii și dovezi `docs/r25-10-9-release.md`, `docs/r25-10-9-qa/`. Nu publica/merge fără aprobare. Următoarea aprofundare propusă R25.10.10.

---

# R25.10.8 — Device Acceptance & Launch Polish

Candidat cumulativ nepublicat pe R25.10.7. Dialog MFW vizibil la refuz/pierderea writer lock-ului, export read-only al copiei confirmate deschise; lease verificat la revenire/pageshow, eliberat la plecare non-persisted în runtime-ul curent; comparație raw la revenirea carierei, refuz comenzi stale; verificări automate PWA deduplicate la 5 minute, manual disponibil; resize comasat și fără rescrieri inutile. Motor, economie, codec și format identice cu baza. 182/182 funcționale, 4/4 statice, 32/32 restaurări, 11/11 worker simulat, 14 grupe lifecycle, 48 geometrii dialog lock, 24 update, 36 smoke adaptiv, 5 zone scroll, 6 sesiuni CPU throttle 4x. Android fizic și PWA real rămân de validat; HTTP blocat. Protocol D01–D09 și probe în `docs/r25-10-8-release.md`, `docs/r25-10-8-qa/`. Nu declara certificare comercială; fără publicare/merge, APK/Drive nou. Următoarea acțiune este acceptarea pe dispozitive/staging.

---

# R25.10.7 — Adaptive UI/UX & Platform Optimization

Candidat cumulativ nepublicat, baza exactă R25.10.6. Politică de prezentare separată mobil/tabletă/desktop, selectată după dimensiunile CSS și pointerul principal, nu după user-agent. Pe mobil: navigare retractată implicit, filtre compacte, profil complet la cerere; preferințele manuale memorate au prioritate. Pe desktop suficient de mare: context selectabil în Lot/Piață, buget și registru plus prognoză, rezumat Club și secțiune selectată, clasament și obiectiv, scor și statistici/evenimente, gestionarea și stocarea carierei. Start pe desktop larg are cele 3 sloturi alăturate. Niciun formular duplicat și nicio modificare la motorul sportiv/economic, codec sau formatul carierei. Redimensionarea nu scrie în sloturi. Se păstrează landscape, 8 teme, RO/EN, 6 monede, 3 sloturi, Campus, branding MFW și optimizările anterioare. Detalii și dovezi: `docs/r25-10-7-release.md`, `docs/r25-10-7-qa/`. Teste: `npm test`, `npm run test:adaptive-ui`, `npm run test:adaptive-smoke`. Scouting comparativ dedicat, editor tactic cu panouri noi și profil dual Academy nu sunt implementate distinct în această etapă; funcțiile existente sunt păstrate. Android fizic și instalarea PWA reală rămân de validat; fără APK/Drive nou sau publicare/merge. Următoarea etapă: R25.10.8 — Device Acceptance & Launch Polish.

---

# R25.10.6 — Release Candidate & Performance

Candidat cumulativ nepublicat. Optimizări runtime web comun PWA/Android/desktop: validator istoric cu index temporar, proiecții validate pe copie și reutilizate numai pe durata afișării, formatatoare monetare reutilizate, codec Base64 nativ cu fallback și octeți identici, boot fără inițializare legacy inutilă (recuperarea explicită păstrată), update SW cu reutilizare a activelor numai după verificare SHA-256. Nu se schimbă regulile sportive/economice, formatul sau istoria salvărilor. Benchmark local pe carieră de 50 sezoane: validare −53,3%, comandă standard −18,5%, compactă −7,1%, compresie Chromium −37,0%; update simulat −82,5% octeți față de inventarul complet. 180/180 funcționale, 4/4 statice, 62/62 restaurări, 189 comenzi identice pe 3 sezoane, 11/11 scenarii worker și 7/7 probe sloturi sintetice. Android fizic și PWA real rămân nevalidate; HTTP blocat. Fără APK, Drive nou sau publicare/merge. Vezi `docs/r25-10-6-release.md` și `docs/r25-10-6-qa/`.

---

# R25.10.5 — Advanced Final Audit & Validation

Candidat cumulativ nepublicat. Actualizări MFW integrate în Salvări și ajutor; markerul cache trebuie să corespundă semnăturii, reparația cache-ului neconfirmat reverifică toate activele. Fără schimbări în motor, economie sau formatul carierei. Probe noi: 176/176 funcționale, 4/4 statice, 62 stări din 18 arhive, 10 scenarii worker simulate, 192 geometrie UI + 24 dialog update, 5 gesturi tactile și 7 verificări de stocare cu cotă sintetică; 8 sezoane noi, inclusiv continuarea carierei mature până la 53. Android fizic, PWA real și quota reală rămân deschise (HTTP blocat); Drive nu este disponibil pentru carierele curente; AI extern persistent și investițiile autonome AI rămân incomplete. Fără publicare/merge; nu confunda auditul local cu certificarea distribuției. Vezi `docs/r25-10-5-release.md`, `docs/r25-10-5-qa/`.

---

# R25.10.4.2 — MFW Brand Identity & Immersion

Candidat cumulativ nepublicat. Identitatea canonică MFW – Manager Football World apare în Start/Manage, antetele tuturor secțiunilor carierei și dialogurilor, tabela meciului, panourile fictive din stadion, etichetele modulelor reale și pictogramele/manifestul PWA. Branding vizibil și discret, fără stimuli ascunși, panouri redundante, reclame interstițiale sau tracking. Păstrează identitatea cluburilor, UI compact, opt teme, RO/EN, șase monede, trei sloturi, Campus, regulile User–AI și formatele salvărilor. Retuș de geometrie la tabela meciului pe landscape scund și eticheta globală a temei. Nu modifica motorul/economia pentru branding. Detalii și dovezi QA în [raport](docs/r25-10-4-2-release.md) și `docs/r25-10-4-2-qa/`. Teste: `npm run test:brand`, `npm test`, `npm run pwa:generate`. Fără publicare/merge fără aprobare; următorul R25.10.5 Advanced Final Audit & Validation.

---

# R25.10.4.1 — UI/UX Polish & Economic Unification

Candidat cumulativ nepublicat. Înlocuiește prezentarea tehnică Advanced Modules din Manage Career, repară scrollul Market/Squad/Leagues/railuri, mută filtrele Lot/Piață în antet, folosește submeniuri retractabile pentru Club, pregătire, competiții și acțiunile lotului, compactează selectorul temelor. Registrele AI domestice trec automat la decontarea comună cu managerul, fără alocări anuale artificiale după markerul `unifiedFromDay`; soldurile/contractele/istoricul vechi rămân neschimbate. `mf-r25.10.4.1` refuzat de cititorii vechi. Exportă backup înainte de continuare. AI extern are proiecție, nu registru persistent; AI domestic nu are investiții autonome/fan events/sponsori dinamici. Nu prezenta economia globală complet persistentă drept finalizată. Păstrează toate mecanicile Advanced, cele 8 teme, RO/EN, șase monede, trei sloturi și Campus. Probe noi: 176/176 funcționale, 4/4 statice, 30/30 istorice, 33 comenzi identice cu baza înainte de migrare, 192 măsurători UI, 5 gesturi derulare, 5 verificări comenzi mutate, 8 sezoane în 2 cariere. Detalii: [raport](docs/r25-10-4-1-release.md), `docs/r25-10-4-1-qa/`. Nu publica fără aprobare.

# Manager Football World — R25.10.4 Advanced Audit IV

**Candidat cumulativ nepublicat.** Audit economic pe baza R25.10.3.2: distribuție periodică după eșalon și număr de meciuri, costuri recurente ale dezvoltărilor, reducerea voluntară a nivelurilor fără rambursare, agenți liberi cu salariu redus pe post și rezervă de cumpărare AI domestic. Formulele sportive și prețurile/salariile negociate rămân neschimbate. Politica v3 se activează automat la limita sportivă sigură, fără anularea restanțelor sau rescrierea istoricului. Înveliș `mf-r25.10.4` după activare; versiunile vechi îl refuză explicit. Exportă copia înainte de prima continuare. Păstrează UI compact, 8 teme, RO/EN, șase monede, trei sloturi, toate mecanicile Advanced și documentația anterioară.

Rezultate efective: 172/172 funcționale, 4/4 statice, 30/30 restaurări istorice; 100 sezoane candidat în șase trasee, încă 10 repetate identic, 30 sezoane baseline. Proba BRA de recuperare stinge restanțele prin vânzări, înlocuiri ieftine și reducerea costurilor, fără garanție universală. Toate detaliile, limitele și comenzile sunt în [raportul R25.10.4](docs/r25-10-4-release.md) și `docs/r25-10-4-qa/`. Teste noi: `npm run test:economy`, `npm run test:economy-browser`; `npm test` și `npm run pwa:generate` rămân obligatorii la modificări runtime. Nu reutiliza rezultate istorice drept probe noi. Nu publica fără aprobare.

# Manager Football World — R25.10.3.2 Advanced UI/UX Redesign

R25.10.3.2 este implementarea de interfață cerută de proprietar pe baza R25.10.3.1: **candidat cumulativ nepublicat**, Start și Administrare compacte, meniu lateral retractabil global și intern, selectoare globale tematice. Păstrează cele opt teme, RO/EN, cele șase monede, cele trei sloturi, artwork-ul original, landscape obligatoriu, desktop și Advanced implicit din R25.10.3.1. Nu modifica formulele sportive, economia sau schemele salvărilor în numele acestui redesign.

Componentele curente sunt `js/r25-ui-workspace.js`, `js/r25-manage-workspace.js`, `js/r25-start-workspace.js` și foile CSS cu aceleași nume. `mf.interface.sidebar.v1` este exclusiv o preferință de prezentare, independentă de salvări; nu o introduce în starea carierei. Păstrează comenzile și controalele originale în profiluri, tranzacții și contexte interne. Deschiderea unui context trebuie să facă vizibilă subpagina părinte. Selecția secțiunilor este temporară, iar preferința de restrângere este persistentă.

Administrarea/exportul rămân numai citire până la o comandă explicită a utilizatorului. Restartul, ștergerea și schimbarea formatului local păstrează confirmările existente. Nu adăuga pași de activare pentru fiecare modul Advanced sau un selector de ediție. Păstrează integral documentația și probele istorice.

Probe de integrare executate: `test:basic` **165/165**, primele grupe statice **4/4**; raportul principal browser are **104 măsurători** pentru Start/Administrare și opt ecrane, cu salvări identice la navigare. Pentru rezultatele finale după ajustările CSS, citește `docs/r25-10-3-2-release.md` și raportul curent din `docs/r25-10-3-2-qa/`. Nu reutiliza numerele de teste istorice ca dovezi noi. QA automatizat/emulat nu confirmă Android fizic, Drive, quota reală sau instalare/actualizare PWA offline.

Verificare proporțională: `npm test` pentru candidatul final; `npm run test:browser` pentru navigarea și geometria interfeței; `npm run test:touch` pentru scenariile tactile existente în noul script. Regenerarea inventarului după modificări runtime se face cu `npm run pwa:generate`. Nu extinde automat la simulări economice sau campanii istorice pentru schimbări de prezentare.

Cele zece milestone-uri originale rămân neschimbate. Fără publicare sau merge fără autorizare explicită, fără un checkpoint suplimentar pentru lucrarea deja cerută. Instrucțiunile istorice despre activare manuală, meniul în drawer și selectorii globali neschimbați sunt depășite de implementarea curentă în măsura în care descriu interfața actuală.

---

# Manager Football World — R25.10.3.1 UI/UX Fix & Polish

Candidat nepublicat, la cererea proprietarului după capturile Android R25.10.2. Corectează suprapunerea Standings și fluxul de derulare Squad, retușează comenzile pre-match și introduce picker tematic compact în panoul carierei. Advanced este implicit în carierele noi; cele existente unificate se actualizează automat la limita sportivă sigură, fără debit/RNG/reset, fără rescrierea meciurilor începute; lumea la început de sezon. Administrarea/exportul înainte de joc sunt read-only; exportă o copie pentru compatibilitate înapoi. Motorul istoric și formatele sunt păstrate. 165/165 funcționale, 4/4 statice, 30/30 stări istorice, 129/129 măsurători browser, 4/4 probe tactile emulate. Nu confunda emularea cu testul Android fizic. Vezi `docs/r25-10-3-1-release.md` și `docs/r25-10-3-1-qa/`. Mentenanță, 10/10 milestone-uri originale, fără publicare/merge; Audit IV economic rămâne următorul după acceptarea UI/UX.

Reproducere: `npm test`, `npm run test:browser`, `npm run test:touch`. Instrucțiunile istorice de activare manuală sunt înlocuite de politica de mai sus în interfața curentă; rămân valabile în API-ul istoric pentru reproducerea testelor.

---

# Manager Football World — R25.10.3 Advanced Audit III

R25.10.3 — Advanced Audit III, candidat nepublicat. Reduce parcurgerile istoricului extern și copiile de navigare, optimizează măsurarea salvărilor, afișează dimensiunile celor trei sloturi și eliberează DOM/referințe la închiderea carierei. Formatele, codec-ul, economia și regulile sportive sunt neschimbate. 160/160 funcționale, 4/4 statice, 30/30 stări istorice, 32/32 geometrie în Chromium izolat; 20 salvări anuale identice, carieră candidat 30 sezoane. Restanțe S30: 32.567 EUR într-un singur traseu QA. HTTP localhost blocat; PWA, cota reală, Drive și dispozitive fizice nevalidate. Vezi `docs/r25-10-3-release.md` și `docs/r25-10-3-qa/`. 10/10 milestone-uri originale rămân neschimbate; fără merge/publicare fără acord explicit.

Instrucțiunile de versiune de mai jos sunt istorice unde au fost înlocuite.

---

# Manager Football World — R25.10.2 Advanced Audit II

Candidat nepublicat de mentenanță pe R25.10.1. Corectează efectul acoperirii defensive în meciurile Advanced noi, păstrează formula meciurilor deja începute și marchează explicit salvările care conțin un meci calibrat. Retușuri: avertisment de progres blocat la intensitate ridicată și diferență proiectată sub rezervă; nu schimbă economia sau limitele de dezvoltare. 157/157 funcționale, 4/4 statice, 30 stări istorice, 16 comenzi de continuare identice, 66 măsurători browser focalizate, 9.216 trasee sportive și 36 sezoane comparative. Risc economic, calibrare reală, dispozitive fizice și PWA/Drive rămân deschise. Vezi `docs/r25-10-2-release.md` și `docs/r25-10-2-qa/`. Cele zece milestone-uri rămân neschimbate; fără publicare/merge fără acord explicit. Instrucțiunile de versiune de mai jos sunt istorice unde au fost înlocuite.

---

# Manager Football World — R25.10.1 Primul audit Advanced

Candidat de mentenanță nepublicat pe R25.10, fără milestone suplimentar. Corectează validarea specializării și intensității profilului de împrumut, reduce calcule repetate ale pieței și istoricului, clarifică inventarul Advanced și scenariul financiar. Formatele de salvare și economia rămân neschimbate. 155/155 funcționale, 4/4 statice, 30 stări istorice, 464 măsurători browser locale, echivalență pe 257 comenzi și 11 proiecții; 12 sezoane comparative de risc financiar. Performanța start/bye este mixtă, calibrarea economică, dispozitivele fizice, PWA/Drive rămân deschise. Vezi `docs/r25-10-1-release.md` și `docs/r25-10-1-qa/`. Păstrează cele zece milestone-uri, toate modulele și documentele istorice; nu publica/merge fără acord explicit. Instrucțiunile de versiune de mai jos sunt istorice unde au fost înlocuite.

---

# Manager Football World – R25.10 Advanced Integration

Toate cele 10 milestone-uri originale sunt implementate in scopul documentat. Candidat nepublicat, nu aprobare de lansare. Panoul Advanced din administrarea carierei activeaza modulele disponibile atomic, fara editie separata; pastreaza formatele si optiunile existente. Proiectie financiara numai citire si avertisment de deficit estimat; nu modifica economia. Probe de integrare pe 16 sezoane Advanced si 10 Basic, cu restante in scenariile Advanced. Vezi `docs/r25-10-release.md`, `docs/advanced-roadmap.md` si `docs/r25-10-qa/`. Nu publica/merge fara acordul explicit al proprietarului; nu inventa o etapa noua si nu declara echilibru multianual complet. Instructiunile de versiune de mai jos sunt istorice acolo unde au fost inlocuite.

---

# Current Advanced milestone - R25.9

R25.9 Club Development & Staff is implemented; next R25.10 Advanced Integration. Preserve the ten owner-confirmed stages in `docs/advanced-roadmap.md`, all cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. `club-advanced-enable` explicitly activates `clubAdvanced.version:1` and save `mf-r25.9`. On opt-in, `club-invest` creates a prepaid project (one facility and one staff category), `club-complete` applies level only after due day and only in ready league phase without current cup, without second debit. Preserve old investments and dated scouting receipts. `staff-focus` uses real training progress and recovery, coach level required, +/-10 percentage points according to age group; no new payroll. Preserve the existing ledger, historical results, IDs, compact/standard exports, three slots and all earlier formats. R25.10 should verify cumulative integration and durability; report actual evidence and outstanding scope. See `docs/r25-9-release.md`. Run `npm test`, `npm run test:browser` for current relevant changes, regenerate cache on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.8

R25.8 Football World is implemented; next R25.9 Club Development & Staff. Preserve the ten owner-confirmed stages in `docs/advanced-roadmap.md`, all cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. `world-enable` explicitly activates `worldAdvanced.version:1` only at season start; save `mf-r25.8`. The existing top-tier foreign archives plus new lower-tier tables determine promotion/relegation and future cup entry, independent of the manager RNG. Never rewrite pre-activation archives or invent historical tiers. Preserve foreign IDs and deterministic projected rosters, earlier formats, finance and scouting semantics. See `docs/r25-8-release.md`. Run `npm test` and focused `npm run test:browser`; use `node scripts/check-r25-8-world-season.mjs` for relevant world durability changes, regenerate cache on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.7

R25.7 Scouting Network is implemented; next R25.8 Football World. Preserve all ten owner-confirmed stages in `docs/advanced-roadmap.md`, all cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. `scout-enable` explicitly activates `scoutingAdvanced.version:1` and save `mf-r25.7`; preserve older formats and receipts. Eligible active-division and free-agent discovery uses the existing watchlist and market offers; scouting orders are paid, dated snapshots unlocked by the sporting clock. Preserve capacity by existing scout staff level, seasonal limits, historical reports, no RNG, atomic refusal and one-to-one financial ledger reconciliation. No global discovery, AI scouting or youth scouting yet. See `docs/r25-7-release.md`. Run `npm test` and focused `npm run test:browser`, regenerate cache inventory on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.6

R25.6 Transfer & Contract System is implemented; next R25.7 Scouting Network. Preserve all ten owner-confirmed stages in `docs/advanced-roadmap.md`, all cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. `market-advanced-enable` explicitly activates `marketAdvanced.version:1` and save `mf-r25.6`; preserve older formats and receipts. Permanent transfers negotiate fees/wages, individual renewals carry dated terms; loan terms unchanged. Maintain atomic refusals, cash and payroll reconciliation, eligibility, three slots and compact/standard export. See `docs/r25-6-release.md`. Run `npm test` and focused `npm run test:browser`, regenerate cache inventory on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.5

R25.5 Advanced Match Engine is implemented; next R25.6 Transfer & Contract System. Preserve all ten owner-confirmed stages in `docs/advanced-roadmap.md`, all cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. Explicit pre-match `match-engine-enable` sets `matchEngineVersion:1` and save `mf-r25.5`; future full matches carry `engineVersion:1`, `aiSides`, 36 sampled attack sequences per 90 minutes and deterministic half-time AI changes. Old match/save formats remain readable without migration. Keep existing legal substitutions, incident and registration rules, secondary roles, academy, training, finance and save semantics. See `docs/r25-5-release.md`. Run `npm test` and focused `npm run test:browser` for relevant changes; regenerate cache inventory on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.4

R25.4 Advanced Tactics is implemented, next R25.5 Advanced Match Engine. Preserve all ten owner-confirmed stages in `docs/advanced-roadmap.md`, all earlier cumulative mechanics, same career, no new approval gate, no publication/merge without explicit permission. Explicit preparation-plan activation sets `advancedTacticsVersion:1`, plan `advancedVersion:1`, save `mf-r25.4`; read earlier formats without migration. Neutral instructions preserve existing match behavior with natural XI. Secondary field roles use actual lineup slots and factor 0.90; natural identity and registration remain unchanged. Live instructions apply only when continuing at existing 15-minute breaks and are journaled; no live formation change. See `docs/r25-4-release.md`. Run `npm test`, focused `npm run test:browser` for relevant changes, regenerate cache inventory on runtime changes. Earlier release instructions below are historical where superseded.

---

# Current Advanced milestone - R25.3

The owner reconfirmed all 10 Advanced milestones in `docs/advanced-roadmap.md`. That roadmap supersedes historical milestone names and scopes. R25.3 is Training & Dynamics, implemented, next R25.4 Advanced Tactics. Preserve cumulative mechanics and all 10 stages, update roadmap on each release, no new approval gates, no publication/merge without explicit permission. Explicit intensity activates `squad.dynamics.version:1` and save `mf-r25.3`; keep R24.8.3/R25.1/R25.2 readable without conversion or writes. Team/player intensity uses real energy and training units, high load falls back below 60% energy, recovery overrides, stable player personality adjusts existing morale only. See `docs/r25-3-release.md`. Current checks: `npm test` and focused `npm run test:browser`.

# Manager Football World - current development scope

Work on the reconstructed manager career and its unified foundation; the owner has explicitly approved Advanced starting R25.1. Historical Basic-only scope below is superseded by this decision. Use the supplied candidate archive as the base when no Git checkout is available; record its SHA-256. Keep one unified career and no edition selector for new UI careers and eight free interface themes, selectable in the main menu. Preserve existing careers, local save keys, IDs and progress; no automatic conversion or deletion. Keep existing entry aliases, free sporting features, RO/EN, offline assets and Drive/OAuth configuration intact unless explicitly asked otherwise.

## Visual direction / current scope

R24.9 is the owner-selected first-menu visual signature: preserve the original MF monogram, tunnel-to-pitch artwork and slogan across all eight themes. The owner chose only the main menu, not a new tutorial or gameplay flow. The owner approved Basic Refinement R24.10. Visual & UX Polish R24.10.1 and Match Experience R24.10.2 are implemented; match UI is read-only except existing commands, with a pre-match/live/final board shared by league and cups. Sporting Calibration R24.10.3 is implemented: match revision 2 for future unified Basic fixtures, deterministic eligible AI formation/plan selection, preview matches kickoff; started matches retain their recorded revision. R24.10.4 Squad & Market Refinement: shared read-only identity cards, filtered/ordered roster and offers, existing contract drafts preserved, positional comparisons and grouped deal controls; engine, player development and market formulas unchanged. Initial-market snapshot exposes age-insensitive OVR pricing and all 48 paid offers individually affordable in three test careers. R24.10.5 Economic Calibration implemented: age/OVR public growth premium, progressive new wages, arrears-aware spending, versioned transaction receipts and read-only stadium payback estimate. R24.10.6 Career & Football World implemented: read-only confirmed/conditional calendar and deadlines, dynamic table zones, expandable league archive, existing explorer and earned milestones in club story. R24.10.7 Performance & Final Polish implemented: scoped ownership index, allocation-reduced standings validation, direct club-budget projection and identical codec checksum. Seven refinement stages complete. R24.10.8 Basic Precision is an owner-requested focused patch: repair registration before XI after surplus transfers, preserve unchanged individual focus, avoid local unchanged-selection writes, prioritize briefing and cache menu summaries only by exact raw bytes. Cup energy and AI rotation were evaluated but not activated. No new mandatory refinement stages. Advanced remains on hold until explicit owner approval. Do not introduce new systems or approval checkpoints during refinement.

## Essential verification only

Follow `docs/development.md`. Run `npm test` once for changes affecting engine/save rules or final candidates; use `npm run check:static` and `npm run test:browser` for strictly visual changes. Documentation-only changes need no runtime checks. Static checks use four deduplicated control groups for current startup, local resources, syntax and cache inventory. Use `npm run test:season` only for relevant engine/economy/calendar changes (one season in one relevant country by default; add cases only when justified). Avoid repeating checks on unchanged runtime. Regenerate the asset inventory when runtime resources change. Additional tests must be justified by the changed code. Do not automatically run old-engine, Master, Challenge, historical migration, archive parity, full PWA, Drive or exhaustive historical suites. Existing files and evidence are retained as history only. Report executed tests and limits accurately. Node/Git/CI/browser/device validation is not an approval gate. Use synthetic test data.

## Approval

Only the two owner-selected Basic approval checkpoints apply: economic balance/AI contracts and sanctions policy. Their implementation and evidence are documented in `docs/r2483-acceptance.md`; the owner decides acceptance. No extra approval checkpoints. No merge or publication without explicit owner approval. Do not change runtime release IDs for a QA-only change. Record meaningful changes in CHANGELOG and HANDOVER. Older docs are historical and do not override these instructions.

R24.10.8.1 main-menu hotfix: preference-bar visibility must depend on current manager menu/career state, not the CSS-hidden legacy header. For main-menu UI changes use `scripts/check-r241081-preferences-isolated.py` to check actual visibility of language, currency and all eight themes, including when the old header has hidden=false. No new approval gate.

R24.11 owner-approved creation editor: preserve live custom badge/kit identity, optional validated `identity.version=1` in current saves, all eight themes, independent presentation preferences, and one Basic ruleset. JSON restore and local-format controls belong to empty-slot management, not founding. Existing careers are never automatically rewritten. Match/economic formulas unchanged. Use `scripts/check-r24-11-founder-isolated.py` for relevant changes to the editor or its preferences; no additional approval checkpoints.

R24.11.1 owner-approved Landscape First: installed manifest landscape preference, graceful orientation-lock fallback, portrait remains functional; responsive short landscape and full-width desktop. Preserve preference visibility, founder draft, all eight themes, and active match on resize. Use current browser layout smoke test for visual changes only. No additional approval gate.

R24.11.2 owner-approved Smart Compact Interface: one-screen main sections on Landscape and desktop, full-screen contextual cards, internal scroll only for long lists/details, four founder tabs, all eight themes. Preserve data/actions and save semantics. Use current compact isolated Chromium check for relevant UI changes. No new approval gate.

R24.11.3 owner-approved Financial Freedom: no mandatory reserve, full real cash available, optional gross 30-day reserve with arrears, financial-risk confirmation, no cash-dependent rescue top-up, operations arrears derived from ledger, AI prudent net payroll buffer. Preserve previous ledger entries and local save keys; use new policy marker only on future support entries. For targeted finance UI use `scripts/check-r24-11-3-finance-isolated.py`; no new approval gate.

R24.11.4 owner-approved Landscape Native Design: design for usable short landscape viewport first, with real single-row tables for collections, full-screen contextual details, and match board/actions side by side. Avoid overlapping controls and clipped content, not just outer scroll. Keep eight themes, RO/EN, desktop and portrait fallback. Use current native and founder isolated browser checks; no new approval gate. Preserve Financial Freedom and all engine/save rules.

R24.12 owner-approved Native Game Interface: use retractable career navigation and universal header, preserve original MFW identity, real table rows, full-screen contextual details, visual tactics and 2D interactive facilities from existing data. Continue opens Match without auto-advancing. Keep eight themes, RO/EN, existing career/save rules, Financial Freedom. Browser checks use current R24.12 native scenario and current founder geometry; no new approval gate. Advanced remains on hold.

R24.13 Basic Visual Edition: owner-requested visual composition refinement, short landscape first, desktop adapts information hierarchy, true collection rows, full-screen profiles, direct eligible XI alternatives using original commands. Preserve all Basic mechanics, saves and preferences. Current browser scenario: `scripts/check-r24-13-interface-browser.py`. No new approval gate; Advanced remains on hold.

R24.13.1 owner decision supersedes all earlier Portrait fallback instructions: landscape only, mandatory portrait rotation gate across entry, founder and career; no automatic reload or save writes on orientation change. Desktop has its own horizontal quick navigation and workspace, short landscape retains retractable navigation. Preserve eight themes and Basic engine/save semantics. Targeted current browser and orientation tests, no new approval gate. Do not publish without approval.

R24.13.2 owner-requested visual-only campus patch before R25: original local 3D-style WebP illustration, live facility data and existing investment commands beside the illustration, landscape-only unchanged. Owner approved moving to Advanced after this visual adjustment; no Advanced mechanics in this patch. Targeted campus browser scenario and static essentials only. Preserve existing careers and full historical documentation. Do not publish without approval.

R25.1 - Player Development: explicit attribute-focused training, deterministic learning aptitude, role-derived sport profile and read-only alternate OVR estimates; no eligibility change. New format `mf-r25.1` only upon choosing a specialized focus, existing saves readable without conversion or writes. Preserve the current match/economic kernel, profile full-screen, mandatory landscape, eight themes and campus artwork. Current focused browser scenario `scripts/check-r25-1-development-browser.py`; five new current tests include one natural season. Advanced is approved, next R25.2 Advanced Academy. Personality/dynamics R25.3 and actual secondary-position eligibility R25.4 are not implemented. No new approval gates, no publication without explicit owner approval.


R25.2 - Advanced Academy: separate persistent eight-player U20 squad, explicit activation and promotion, deterministic isolated intake, annual age/development, existing senior wages, roster limits, registration and resale rules. New format `mf-r25.2` only on academy-start, retain older formats without rewrite. Basic senior rollover replacements remain unchanged. Current focused browser scenario `scripts/check-r25-2-academy-browser.py`; six new functional tests include natural rollover to S2 and cohort aging to S4. Next R25.3 Personality & Dynamics. No publication or merge without explicit owner approval.
