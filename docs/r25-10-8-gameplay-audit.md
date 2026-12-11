# MFW R25.10.8 — Audit de profunzime a gameplay-ului

## Obiectiv și metodă

Audit de produs și de cod, fără modificarea repository-ului sau a salvărilor. Sursa: `MF-Football-World-R25.10.8-Repo-Complet.zip` (2.177 intrări). Au fost comparate byte-for-byte toate fișierele JavaScript din `js/` și notele de release R25 din copia extrasă cu intrările arhivei. Au fost inspectate implementările curente și limitele din `docs/advanced-roadmap.md` și rapoartele R25.1–R25.10, R25.10.4.1 și R25.10.8. Nivelurile de maturitate de mai jos sunt evaluări calitative de produs, nu procente de implementare sau benchmark față de un joc comercial.

## Rezultate noi, reproduse în această sesiune

- Carieră nouă ROU, seed 42, `advancedDefaults:true`, toate cele nouă module active. Primul kickoff: `engineVersion=1`, `calibration=1`, minutul 15, șase secvențe. Schimbarea formației 4-3-3 → 4-4-2 prin `M.coach` la minutul 15 a fost refuzată cu `formation`. Pauze 15/30/45/60/75/90, 36 secvențe finale, schimbări tactice AI numai la 45, zero substituții voluntare AI în acel meci.
- 128 seed-uri identice, loturi sintetice egale (atribute 55, stamina 65, energie 100), Basic v2 și Advanced calibrat. Aceeași bază de loturi, nu aceleași traiectorii RNG: simularea Advanced consumă RNG diferit și AI se adaptează la pauză. În fiecare variantă 128 meciuri valide conform `M.validateBasic`.

| Măsură | Basic | Advanced |
|---|---:|---:|
| Meciuri | 128 | 128 |
| Secvențe joc deschis | 4.608 | 4.608 |
| Goluri | 367 | 407 |
| Șuturi | 3.174 | 3.031 |
| Pase încercate explicit | nu se simulează individual | 8.530 |
| Modificări instrucțiuni AI în timpul meciului | 0 | 231 (toate la 45) |
| Substituții voluntare AI | 0 | 0 |
| Victorii gazde / egaluri / victorii oaspeți | 56 / 35 / 37 | 44 / 35 / 49 |

- Rulare `node scripts/check-r25-10-2-match-audit.mjs . 128 1`: 9 configurații × 128 seed-uri (4 scenarii de meci complet, 5 de repriză). Efecte reale în model: rata paselor gazdelor cu build scurt vs press ridicat 78,60%, vs press redus 85,86%; xG de joc deschis per atac contra 3/4/5 fundași 0,0896/0,0802/0,0711; la loturi egale 44 victorii gazde vs 49 oaspeți, iar cu gazde obosite (energie 55) 22 vs 83. În scenariul de forță 70 vs 40: 126 victorii gazde/128. Aceste rezultate demonstrează efectul parametrilor; nu validează realismul statistic al tuturor ligilor sau avantajul gazdelor. Proba neutră Advanced apare și în comparația de mai sus; nu se numără ca probă independentă.

## Inventar de maturitate

| Domeniu | Nivel actual (calitativ) | Ce există real | Ce lipsește pentru Advanced profund |
|---|---|---|---|
| Match Engine | Basic+ / Advanced incipient | Două pase contestate, xG, energie, acoperire, incidente, jurnal, reacție AI la pauză | Stare continuă a posesiei, zone, faze variate, tranziții, geometrie tactică, decizii frecvente, faze fixe configurabile, AI multi-etapă, prelungiri când regulamentul le cere, penalty-uri dependente de jucători |
| Tactici | Basic+ | Cinci formații, șase instrucțiuni, roluri generale, efecte reale | Formații live, repoziționare, roluri/sarcini individuale, familiaritate, planuri cu/fără minge și tranziții |
| Player Development | Advanced incipient | Șase atribute, specializări, potențial, aptitudine, progres, vârstă | Atribute diferențiate pe rol, curbe individuale, familiaritate și progres contextual, dezvoltarea AI pe reguli comparabile |
| Training & Dynamics | Basic+ | Trei intensități, cinci focusuri colective, specializare, trei personalități, formă/moral/coeziune | Calendar săptămânal, pregătirea cupei și adversarului, sarcină acumulată și riscuri de accidentare, relații, așteptări, discuții |
| Academy | Basic+ | Lot persistent de opt, intake anual, promovare, contract, potențial | Meciuri U20, selecție și scouting juvenil, programe de dezvoltare, loturi și academii AI |
| Transfers & Contracts | Advanced incipient | Ferestre, proprietate, împrumuturi, salarii, prelungiri, taxe negociabile și registre | Negociere în runde, cereri contextuale, oferte concurente, bonusuri și clauze, transferuri autonome AI la scară realistă, piață externă persistentă |
| Scouting | Advanced incipient | Misiuni plătite cu termene și niveluri de precizie, listă, interval POT | Rețea geografică și juvenilă, cunoaștere progresivă a atributelor, incertitudine și comparație de potrivire tactică |
| Football World | Avansat ca întindere, simplificat ca simulare | Piramide, clasamente arhivate, promovări, loturi proiectate și cupe | Calendar și rezultate externe sincronizate, loturi/contracte/transferuri/economie persistentă, simulare cu nivel de detaliu controlat |
| Club & Staff | Advanced incipient | Campus, proiecte datate, recepție, întreținere, reducere niveluri, efecte reale | Staff cu identitate și atribute utile, candidați și contracte, delegare, decizii autonome AI, bugete proprii de investiție |
| Finance | Avansat contabil, incomplet economic global | Registru, obligații, prognoză, redresare, formule de decontare comune User–AI domestic | Venituri și costuri dinamice comparabile, investiții autonome AI, economie externă persistentă, calibrare țări și eșaloane |

## Dovezi din sursă

- `js/r23-match.js`: `formations`, `adaptation`, `advancedChance`, `attackStats`, `aiHalfTime`, `incident`, `setPiece`, `runTo`, `coach`, `validateBasic`. Două faze/5 minute; maximum două pase; trasee fără coordonate; `coach` refuză schimbarea formației; AI voluntar numai la 45, cel mult o schimbare. Accidentări prin prag RNG fix 0,012 pentru fiecare echipă la fiecare interval eligibil, cu severități 14/21/28 zile; nu există legătură directă a probabilității din acest kernel cu sarcina individuală. Executanții fazelor fixe aleși automat. Statisticile pase/atacuri sunt eșantionate și UI le marchează ca atare.
- `js/r23-career.js`: `aiSelection` (alege XI/formația înainte de meci în funcție de calitate, energie și preferință de club), `setupMatch`/`cupSetup`, `penalties`/`cupResult` (egalitatea după 90 min duce direct la departajare, probabilitate fixă 0,75 pe lovitură pentru ambele echipe, fără alegerea executanților), `academyFill`/`academyAdvance`, `ageRoster`, `projectedRoster`, `fastTable`/`foreignRanked`, `preseason`. Restul diviziilor sunt simulate rapid la nivel de scor. AI are dezvoltare anuală, dar nu același regim individual de training și dinamică.
- `js/r24-squad.js`: `INTERVAL=28`, `MAX_GAINS=3`, `training`, `matchTeam`, `advance`, `wage`, `negotiatedWage`. Creșterile prin training se opresc la 30; `matchTeam` aplică factor de formă/moral/coeziune doar clubului utilizatorului, limitat între 0,94 și 1,06. Trainingul nu avansează în intervalele de cupă. Salariile sunt determinate în principal din OVR, cu plafon nominal comun 10–48 u.m. la 30 zile; negocierea salariului are prag determinist în funcție de durata 1–3 sezoane.
- `js/r24-market.js`: `value`, `purchaseFloor`, `saleCeiling`, `negotiatedTerms`, `aiWindow`, `syncContracts`, `scoutCandidates`, `scoutCommand`, `settleAccounts`. Taxa acceptată la cumpărare are prag fix 85/90/95% în funcție de vârstă/OVR. AI selectează cel mult un schimb între două cluburi din divizia activă per fereastră, cu diferență de valoare plătită. Candidatul de scouting este din divizia activă sau liber, raportul estimativ nu ascunde atributele publice. Există contracte și conturi AI domestice, nu o piață globală persistentă.
- `js/r24-club.js`: `specs`, `upkeepRates`, `projectDays`, `coachRate`, `model`. Niveluri și efecte reale, dar personalul reprezintă specialiști/niveluri, nu o piață de angajare cu profiluri și contracte autonome.
- `js/r24-finance.js`: `leagueTerms`, `clubProjection`; `js/r24-market.js`: `domesticMembership`, `applyAccountRollover`, `settleAccounts`. Reguli comune de bază; cluburile AI externe nu au registre persistente și AI domestic nu ia decizii de infrastructură/staff echivalente cu managerul.
- `js/r23-manager-ui.js`: `matchFeedback`, `report`, `matchControls`, `matchDecisions`, `subs`, `attackDetail`. Rapoartele arată xG, șuturi, momente, contribuții limitate și fazele jurnalate; nu există un Match Centre cu flux continuu și analiză spațială. Marcajul tehnic Advanced/calibration încă este afișat.

## Priorități recomandate (propunere, nu implementare)

### R25.10.9 — Advanced Gameplay Depth I: Match Engine & Tactics

1. Motor determinist bazat pe secvențe cu stare a posesiei, zone, tranziții, construcție, dueluri, dribling, șut, respingere, ricoșeu, faze fixe, evenimente cu timp sportiv. Numărul de evenimente să rezulte din joc, nu dintr-un buget rigid de atacuri. Statistici derivate exclusiv din simularea reală; fără posesie sau heatmap decorativă.
2. Tactică individuală (rol, sarcină, zonă, familiaritate), schimbare formație și repoziționare live fără substituție, executanți faze fixe; aceleași limite de eligibilitate și consecințe pentru User și AI. Pauze manuale/automate pe evenimente, viteză variabilă fără schimbarea rezultatului pentru decizii identice.
3. AI cu decizii în mai multe momente: scor, timp rămas, presiune, cartonașe, energie și calitatea rezervei; reacție la manager, nu doar la 45; schimbări legale până la final și recuperare defensivă după eliminare. Situații de prelungire și departajare configurate pe competiție și dependente de abilități.
4. Match Centre: pe mobil scor, cronologie, teren 2D schematic și acțiuni la cerere; pe desktop teren, statistici, XI, ratinguri și decizii simultan. Motorul nu depinde de animație/FPS. Fără suprapuneri, scroll blocat sau badge-uri tehnice de activare.
5. Acceptare: fiecare decizie influențează doar fazele ulterioare; paritate rapid/step; validarea jurnalului și a substituțiilor; migrare versionată la limita sigură (meciurile începute continuă cu regulile vechi); calibrare cu seturi de seed-uri identice pentru presing, bloc, tempo, formații, oboseală, roșii; benchmark CPU și dimensiune save pe cariere lungi. Nu se introduc jurnaluri complete pentru toate cele 2.591 de cluburi în fiecare minut; nivel de detaliu proporțional cu rolul meciului în carieră, fără a promite egalitate falsă a simulării.

### După Match & Tactics

- Player Development, Training & Dynamics: atribute, familiaritate, ritm individual, sarcină, interacțiuni și același model de dezvoltare pentru AI.
- Academy: competiții/partide, antrenament, scouting juvenil și ciclul real al lotului.
- Transfers/Scouting: piață mai dinamică, negocieri, observație progresivă, fluxuri AI și acces internațional legat de lumea persistentă.
- Football World/Economy/Staff: fluxuri persistente între cluburi, AI cheltuie realist, staff cu decizii, ligi externe sincronizate în timp. Buget de performanță și memorie definit înainte de extindere.

## Concluzie și limite

Roadmap-ul original are toate cele zece etape implementate în domeniul documentat. Nu rezultă automat că profunzimea de produs este Advanced în toate modulele. Auditul indică Match Engine și Tactics ca prima prioritate, nu o nouă serie de retușuri grafice. Stabilitatea, infrastructura, UI adaptivă, compatibilitatea și toate funcțiile existente trebuie păstrate. Evaluarea este statică plus probe sportive sintetice și o carieră nouă; nu reprezintă audit end-to-end nou al tuturor modulelor, calibrare pe fotbal real sau test hardware. Nu s-au modificat sursele sau publicat nimic.
