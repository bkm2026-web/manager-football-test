# MFW — Manager Football World | R25.10.9
## Match Engine & Tactics Evolution — Spatial 2D, prima versiune

**Candidat cumulativ nepublicat, baza exactă R25.10.8** (2.177 fișiere, SHA-256 `d4914869f30cca69b0b3b72aa3a0cd6fee76cec88d8918ea54f4483a19ab1358`). Continuă auditul de profunzime funcțională (`r25-10-8-gameplay-audit.md`). Nu este o simplă schimbare de prezentare. Modifică regulile sportive pentru meciurile viitoare din carierele Advanced și introduce un jurnal spațial versionat. Nu este o certificare de realism comercial și nu pretinde simulare fizică continuă.

### 1. Noul motor sportiv

- **90 de intervale de posesie**, câte unul pe minut sportiv, în loc de 36 de secvențe de joc deschis per meci. Fiecare interval are până la 3/4/5 acțiuni, în funcție de tempo. Posesia poate continua în minutul următor; după pierderea mingii, șut sau gol se schimbă starea mingii conform rezultatului. Fazele fixe, faulturile, accidentările și cartonașele sunt păstrate, cu verificări la interval de 5 minute. Meciul are 90 de minute; fără prelungiri sportive suplimentare.
- **Teren 1000×600 unități interne**: coordonate ale jucătorilor și mingii, blocuri de echipă, linii decalate, deplasări spre minge, sprijin și presing. Deciziile de pasă, dribling și șut folosesc efectiv distanța, spațiul, poziția și calitatea jucătorilor, inclusiv apărarea și portarul. Șuturile iau în calcul distanța de poartă, unghiul aproximat și acoperirea. Valorile afișate sunt derivate din jurnal, nu adăugate cosmetic.
- AI schimbă instrucțiunile la 15/30/45/60/75 minute, poate schimba formația la 60/75, și caută înlocuitori la 45/60/75 în funcție de scor, energie, eligibilitate și calitate. Maximum cinci schimbări pe echipă; accidentările respectă limitările existente. Este o politică bazată pe reguli, nu un agent care învață. Pentru loviturile de departajare din cupă, noua probabilitate folosește finalizarea executantului, calitatea portarului și energia. Se păstrează schema perechilor de lovituri și raportul anterior, nu un shootout 2D separat.
- Managerul poate interveni la fiecare 5 minute și la pauză, inclusiv cu una dintre cele cinci formații existente și sarcini individuale: echilibrat, susținere, atac, apărare. Repoziționarea redistribuie XI existent; schimbările folosesc posturile formației curente, apoi se aplică noua formă. Sarcinile sunt specifice meciului. Nu s-au introdus în această versiune roluri detaliate noi (inverted winger, false nine etc.), formații separate cu/fără minge ori familiaritate dinamică pe post.
- `js/r23-match.js`: `spatialVersion:1`, jurnal de posesii/șuturi, origine RNG/XI/energie/plan și ordinele managerului. Validarea reface determinist jurnalul și compară starea completă; validatorul vechi rămâne separat pentru formatul anterior. `js/r23-career.js` păstrează integrarea cu lot, competiții, cupă, salarizare, dezvoltare și economie. Schimbarea rezultatelor sportive afectează natural veniturile și progresul, însă formulele financiare nu sunt modificate.

### 2. MFW Match Centre — vizualizare 2D

Canvas 2D cu gazon în benzi, marcaje, porți, umbre, tricouri numerotate, paleta clubului/contrast pentru adversar și branding MFW pe marginea terenului. Mingea și jucătorii sunt animați între poziții reconstruite din acțiunile efectiv calculate de motor. La fiecare acțiune se afișează minutul, jucătorul, tipul fazei și scorul redat. Nu se inventează faze vizuale după scor. Tabela de sus afișează scorul și minutul **salvate**, iar suprapunerea de pe teren arată faza redată; acestea pot diferi până la încheierea redării segmentului.

| Mod | Comportament |
|---|---|
| Live 2D | Pornire și continuare în segmente de 5 minute sportive, cu redare animată a acțiunilor calculate |
| Highlights / Faze | Redă posesii care se încheie cu șut și șuturile la faze fixe, fără a modifica RNG sau rezultatul |
| Auto | Opțiune voluntară pentru continuarea segmentelor după redare; se oprește la pauză, final, navigare, blocarea scrierii, decizii în așteptare și suspendare |
| Simulează repriza | Calculează până la pauză sau final, folosind aceeași simulare |
| Simulează meciul complet | O singură comandă calculează meciul până la 90′ și înregistrează rezultatul; disponibilă la pornire și din meciul în curs, campionat și cupă |

Transport: play/pause, reluare, 1×/2×/4×, toate fazele sau highlights, focus pentru mărirea terenului. Numai continuarea explicită sau opțiunea Auto comandă motorul; vizionarea și redimensionarea nu scriu în salvare. `prefers-reduced-motion` oprește pornirea automată a redării. Canvas limitează DPR și frecvența desenării (țintă de aproximativ 30 fps), nu complexitatea sportivă. Redare cu RAF și ResizeObserver oprite la rerandare/închidere. Desktop: teren + comenzi + statistici; mobil landscape: teren și comenzi, cu focus pentru teren și bara de transport verticală la înălțime mică. Opt teme, RO/EN.

Limită de profunzime: este un motor 2D **discret** bazat pe intervale de posesie și poziții. Mișcarea dintre acțiuni este interpolată vizual, nu calculată la fiecare cadru. Nu există fizică de contact continuă, coliziuni individuale, arbitraj spațial complet, animații 3D, tribune 3D sau sistem integral de centrări/faze fixe multi-acțiune. Posesia procentuală este raportul intervalelor de posesie, nu măsurarea duratei exacte în secunde. Numărul de pase este cel al acțiunilor modelate, nu toate pasele unui meci real. Calibrarea este sintetică, nu comparată cu o bază de date reală de competiții.

### 3. Calibrare controlată și verificări sportive

1.024 de simulări sintetice, 128 seed-uri distincte × 8 scenarii; fiecare meci trece validarea jurnalului refăcut. Loturi cu atribute uniforme pe scenariu, energie și adversar controlate. Rezultatele sunt măsurate local, fără o garanție de echilibru pentru toate țările.

| Scenariu | Victorii acasă / egal / deplasare | Goluri/meci | Șuturi/meci |
|---|---:|---:|---:|
| Echilibrat | 29 / 43 / 56 | 3,00 | 29,97 |
| Acasă puternic (70 vs 40) | 120 / 6 / 2 | 5,35 | 36,66 |
| Acasă slab (40 vs 70) | 0 / 3 / 125 | 3,82 | 30,78 |
| Acasă obosit (55% energie) | 15 / 29 / 84 | 2,70 | 28,95 |
| Adversar presing high | 36 / 39 / 53 | 2,84 | 29,55 |
| Adversar presing low | 32 / 48 / 48 | 3,22 | 30,84 |
| Adversar 3 fundași | 46 / 40 / 42 | 2,85 | 29,84 |
| Adversar 5 fundași | 44 / 46 / 38 | 2,49 | 28,69 |

Echilibrat: 179,15 pase simulate/meci, 78,98% pase reușite, 16,77 driblinguri reușite, 1,375 schimbări voluntare/medicale la AI per meci (contor total AI). În acest test numai o echipă are reacțiile automate AI; distribuția victoriilor nu este dovada unui avantaj teren propriu. Formațiile și presingul pot fi schimbate de AI după pornire; comparația surprinde strategia integrală adaptivă, nu un efect cauzal izolat. În 32 de seed-uri separate, full, reprize și pași de 5 minute au produs exact același jurnal și RNG; formația/sarcina aplicată la minutul 5 schimbă fazele ulterioare, nu pe cele deja jucate. Test de carieră: full vs segmented identic după normalizarea exclusivă a reviziei; cupă națională și rollover S2 parcurse efectiv, cu restaurare compactă.

### 4. Compatibilitate și performanță

Marker persistent `matchEvolution:1`, format portabil `mf-r25.10.9`. Activarea este implicită pentru carierele noi și automată la o limită sportivă sigură pentru cele existente. Un meci deja început și celelalte partide ale aceleiași etape continuă cu regulile vechi; vechiul raport se păstrează până la trecerea la etapa următoare. În cupă se poate migra înaintea unui meci nou, nu în timpul lui. Nu se rescriu istoricul, lotul, soldurile și RNG la migrare. Vechii cititori refuză explicit învelișul nou; **exportă o copie JSON înainte de prima deschidere/continuare**. Formatele istorice rămân lizibile, inclusiv codec-ul compact existent. 48 stări (12 arhive × 4 stări) restaurate byte-identic; reluări comparative cu runtime-urile arhivate reale până la final. Migrare separată R25.10.8 → R25.10.9 verificată, inclusiv refuzul de către cititorul vechi.

Benchmark Node, România, prima etapă, seed 42, 7 repetări după două încălziri. Timpul baseline este `start` + `finish`, candidatul o comandă `kickoff/full`. Timpii includ integrarea tuturor partidelor etapei, nu sunt timpi FPS și rezultatele sportive diferă între versiuni:

| Operație | R25.10.8 | R25.10.9 |
|---|---:|---:|
| Simulare etapă până la raport, mediană | 40,45 ms | 73,28 ms |
| Pack + compresie + verificare expand, mediană | 24,15 ms | 42,08 ms |
| Salvare raport, standard | 385.296 B | 421.100 B |
| Salvare raport, compact | 109.642 B | 121.694 B |

Costul noului jurnal spațial și al refacerii lui la validare este real; nu se declară accelerare față de R25.10.8. Jurnalul integral este păstrat pentru meciul curent și raport până la trecerea la următoarea etapă, nu replicat pentru toate meciurile istorice. Teste pe cariere de zeci de sezoane cu motorul nou, FPS pe telefon fizic, baterie, memorie și cotă reală de stocare rămân de efectuat. La update worker VM: 7/72 resurse descărcate, 508.337 B din 4.820.297 B inventar integral, cu resursă alterată intenționat pentru test. Nu echivalează cu instalare PWA reală.

### 5. Rezultatele efective

| Verificare | Rezultat |
|---|---:|
| Funcționale (182 anterioare + 4 noi) | 186/186 |
| Statice | 4/4 |
| Comparare full/half/live (seed-uri) | 32/32 |
| Calibrare sintetică, validare jurnal | 1.024/1.024 |
| Restaurări istorice | 48/48 |
| Grupe browser | 15/15 |
| Geometrie browser (8 teme × RO/EN, 732×292 și 1366×768) | 16/16 |
| Worker VM | 11/11 |
| Erori JavaScript observate în proba browser finală | 0 |

Browser Chromium 144, resurse locale injectate, rețea blocată, sloturi sintetice; mouse/atingere emulată, selectoare tematice reale în testul final. Proba inițială a suspendării comparase greșit cu snapshot-ul de dinaintea reactivării voluntare Auto pe un segment terminat, care comandă imediat următorul segment; testul corectat reia redarea înainte de activare și verifică stop la pagehide și după așteptare. Nu s-a validat instalarea PWA reală, Android fizic sau OAuth Drive. Nicio publicare, merge sau APK nou. Toate fișierele anterioare se păstrează. Dovezi în `docs/r25-10-9-qa/`.

### 6. Reproducere și continuare

- `npm test` (statice + funcționale), `npm run test:spatial`.
- `npm run test:spatial-audit` (128 seed-uri × opt scenarii).
- `node scripts/check-r25-10-9-compat.mjs /cale/catre/arhive` (arhive originale R25.10.1–8 inclusiv patch-uri).
- `python3 scripts/check-r25-10-9-browser.py . /tmp/mfw-spatial-browser/report.json` (Python Playwright + Chromium; `MF_CHROMIUM` opțional).
- `node scripts/check-r25-10-9-performance.mjs /cale/catre/R25.10.8 .` și `node scripts/check-r25-10-6-worker.mjs /cale/catre/R25.10.8 .`.
- `npm run pwa:generate` după editări de runtime. `index.html` și `start.html` identice, release `r11-3-r25.10.9`.

Faza de aprofundare Gameplay continuă conform propunerii aprobate: R25.10.10 Player Development, Training & Dynamics Evolution; R25.10.11 Academy & Youth Football Evolution; R25.10.12 Transfer Market & Scouting Evolution; R25.10.13 Football World, Economy & Staff Evolution; R25.10.14 Advanced Gameplay Integration & Balancing. Nu presupune că acestea sunt deja implementate. Recomandarea rămâne testarea efectivă a meciului 2D de către utilizator înaintea extinderii.
