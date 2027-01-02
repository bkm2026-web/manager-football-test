## EVO-01c · Test · Recrutare după promovare

[Metodă și reproducere](docs/evo-01c.md). Păstrează `rivalIntakeVersion` din fiecare slot, inclusiv la repornire. Profilul 1 reproduce EVO-01b, iar profilul 2 activează selecția suplimentară la promovare. Pentru BAL-21 folosește `EVO_01B=1` și `EVO_01C=1` în directoare diferite. Verifică separat proiecțiile după transferuri și arhivele ambelor profiluri. Menținerea a ajuns la 50,0%. Înainte de producție revizuiește seriile de titluri, surprizele și cazul San Marino. Urmează EVO-02.

## EVO-01b · Test · Generațiile rivalelor

[Reproducere și limite](docs/evo-01b.md). Pentru comparația pe 20 de sezoane folosește `EVO_01=1` și `EVO_01B=1` în directoare separate. Marcajul `rivalIntakeVersion: 1` se pune la fondare. Importul și repornirea păstrează regulile slotului. Proiecțiile străine depind de istoricul participărilor în D1. Verifică și arhivele când schimbi regulile de promovare.

## EVO-01 · Test · Lume și progres

[Reproducere și limite](docs/evo-01.md). Rulează `npm run bal:evo01` și compară aceleași opt starturi BAL-21 cu și fără `EVO_01=1`. Fondarea din interfață activează `backgroundD1Version: 1`. La repornire păstrează profilul slotului. Nu adăuga marcajul la import. Înainte de DEV-09 urmează [EVO-02–08](docs/mfw-rpg-roadmap.md#evoluția-mfw).

## QA-01 · Test · Verificări de regresie

[Procedură și rezultate](docs/qa-01.md). Rulează `npm run qa:01 -- /cale/ROU-7-projects.json.gz` cu exportul sintetic S28 din BAL-16. Cele două profiluri izolate folosesc fișiere JSON. Rămâne de repetat proba cu Android și Drive pe două dispozitive fizice. Următoarea etapă din plan este evaluarea DEV-09. MF Store rămâne blocat.

## BAL-21 · Test · Campioane și rivale

[Metodă și comenzi](docs/bal-21.md) · [Raport](docs/bal-21.html). Folosește `npm run bal:21` și `npm run bal:21:report` cu un director temporar. Trei starturi contribuie cu 41 din cele 52 de sezoane jucate în D1. Repetă măsurarea cu loturi comparabile înainte de a regla simularea din fundal. Urmează QA-01.

## BAL-20 · Test · Comparația pe cinci sezoane

[Raport](docs/bal-20.md) și [comparație interactivă](docs/bal-20.html). Comenzile `npm run bal:20` și `npm run bal:20:report` folosesc numai starturi generate. Păstrează inițializările 2, 7, 11 pentru comparații și folosește un eșantion independent înainte de a regla motorul. Verifică primul sezon pe toate profilurile cu `--strict` când se schimbă codul de simulare rapidă. Raportul este independent de cache-ul jocului. Urmează BAL-21 pentru rivalități, surprize și parcursul extern.

## BAL-19 · Test · r25.10.36-bal19

[Metodă și rezultate](docs/bal-19.md). La fondare, interfața setează `tacticalShapeVersion: 1` împreună cu `tacticalContextVersion: 1`. Verifică reluarea în ligă, cupă și mandatele interne și externe. Compară `BAL_17B=1 npm run bal:depth:quick` cu `npm run bal:depth:quick`, apoi `node scripts/bal-19-paired.mjs 20` pentru partide cu loturi identice. Testele specifice sunt în `tests/free-bal19.test.mjs`.

## RPG-01 · Test · r25.10.36-rpg01

[Detalii](docs/rpg-01.md). Reguli în `js/mfw-rpg.js` (pure, fără RNG), afișare în `js/mfw-rpg-ui.js`. Punctul unic de actualizare: `rpgObserve` în `commandCurrent` și în `openSimulation().run` din `js/r23-career.js`. Marcaj `rpgVersion:1` trimis de interfață la fondare. Test: `tests/basic-current-rpg01.test.mjs`. Dovezile QA din lista `tools/stab01-curata-dovezi-qa.sh` au fost scoase din arbore.

## UX-04 · Test · r25.10.36-ux04

[Verificări UX-04](docs/ux-04.md). Verifică primul și ultimul rând după sortare, apoi schimbă tema cu Palmares deschis. În modul orizontal scurt, comenzile repetate din liste și barele laterale au dimensiuni adaptive. Păstrează spațiul pentru acțiunile principale și verifică separat grilele de pe desktop.

## UX-03b · Test · r25.10.36-ux03b

În meniul de salvări verifică opțiunile de actualizare și stocare în română și engleză. Într-un slot liber verifică respingerea unei copii istorice, apoi importul unei copii actuale. Păstrează datele istorice și accesul prin adrese deja salvate. Interfața curentă nu oferă legături spre recuperarea R22.

## UX-03 · Test

[Reproducere](docs/ux-03.md). UX-03a păstrează marginile comune ale coloanelor. Verifică alinierea inclusiv la 1366 × 768. În `desktopListKey`, navigarea respectă ordinea curentă din listă și ignoră rândurile ascunse. La schimbarea focusului, măsoară antetul fix și derulează numai lista. Profilul lateral folosește selecția din `MFWAdaptive`. Păstrează Enter și Spațiu pe acțiunile native. UX-04 va verifica etichetele și explicațiile în română și engleză.

## UX-02 · Test

[Reproducere](docs/ux-02.md). Păstrează culorile cardurilor în variabilele UDS. La Stadion, numai `.dev04-scroll` trebuie să deruleze conținutul de sub file. Nu aplica înălțimea `max-content` a vechiului panou pe `.mfw-dev04`. Verificarea pe un dispozitiv Android real rămâne deschisă. UX-03 urmărește navigarea cu tastatura și contrastul pe desktop.

## UX-01 · Test

[Trasee și verificări](docs/ux-01.md). Acasă și Staff folosesc împreună `staffPositions`. Pentru scurtături, `shortcutDialog` asociază fereastra cu ultima intrare din istoricul interfeței. Păstrează navigarea obișnuită între Campus și Personal. La UX-02 repetă pe Android verificările de dimensiune, rotație și revenire din fișele celor trei posturi.

## LOG-03 · Test

[Reproducere și valori de control](docs/log-03.md). Păstrează obiectivul din `clubJourney(s).goal` separat de victoriile cumulative din `overview(s).wins`. Pentru Finanțe, intrarea normală deschide rezumatul, iar linkul explicit către scadență deschide calculul. La UX-01 verifică traseul Acasă → Staff în S8. Cele 0/3 posturi ocupate și cele 4/7 responsabilități delegate descriu lucruri diferite. Verifică și revenirea la ecranul anterior.

## LOG-02 · Test

[Reproducere](docs/log-02.md). În Acasă, păstrează separarea dintre înscrierea în competiția curentă, filtrul de indisponibili și analiza pe post. Verifică S8 cu lista Cupei blocată și S1 după confirmarea înscrierii. La LOG-03 folosește aceeași zi din S8 pentru a separa reperul de 132/200 victorii de obiectivul sezonului și soldul de 25.425 EUR de estimarea de 25.021 EUR.

## LOG-01 · Test

[Reproducere și rezultate](docs/log-01.md). În `js/r23-manager-ui.js`, `fixtureLocation` alege eticheta după competiție. Păstrează ordinea echipelor pentru scor și lovituri de departajare. În LOG-02 folosește cazul S8, ziua 237, cu doi neînscriși și lista de Cupă blocată la 22/22. Distinge filtrul pe post deschis din analiza lotului de filtrul jucătorilor neînscriși.

## OPT-03 · Test

[Reproducere](docs/opt-03.md). Păstrează verificarea integrală la exportul copiei anterioare și cazul separat al exportului brut dintr-un slot deteriorat. În S28 starea temporară a meniului a ocupat circa 42 MiB până la expirare în Node.js. La QA-01 repetă proba pe telefon cu trei cariere mari. În LOG-01 compară locul meciului, soldul, disponibilitatea jucătorilor și clasamentul la aceeași revizie a salvării.

## OPT-02 · Test

[Reproducere](docs/opt-02.md). În `r24-market.js`, datele pentru verificarea conturilor trăiesc doar în apelul `validate`. Atractivitatea se reia la schimbarea anului și proiecțiile se golesc la fiecare plată. Păstrează ordinea investițiilor și limita de timp din `r24-club.js`. În OPT-03 măsoară memoria și cu mai mult de 256 de cluburi tranzacționate. Verifică exportul, importul și recuperarea pe stările de dinainte și după `season`.

## OPT-01 · Test

[Reproducere și limite](docs/opt-01.md). `menuPreviews` păstrează în filă doar datele pentru cardurile meniului. Protejează calea alternativă când Web Crypto sau stocarea sunt indisponibile. `inspectForHome` și `openLocal` pregătesc prima afișare după validare. Pentru OPT-02 păstrează probele S8, S16, S28 și trei sloturi. Măsoară separat timpul de simulare față de scrierea în IndexedDB.

## AUD-01 · Test

Pentru OPT-01, pornește de la [probele de reluare](docs/aud-01.md) și repetă cele patru scenarii cu aceleași fișiere. Verifică separat costul listei în `summaryList` și al deschiderii în `inspect`. Protejează sloturile deteriorate, schimbarea limbii și scrierile din altă filă. Comenzile și limitele măsurătorilor sunt în raport. Capturile și exporturile rămân în afara Git.

## BAL-17b · Test

`academyPathVersion: 1` activează `academyRecruitment` la crearea carierei. `academyFill` și `youthFillAI` folosesc aceeași regulă pentru locurile libere. La repornire se păstrează opțiunea originală. [Comenzile de reproducere](docs/bal-17b.md) folosesc separat datele BAL-17, comparația cu noul motor și carierele de 16 sezoane. Loturile de referință din amicale rămân cele publicate în BAL-17.

## BAL-17 · Test

`js/mfw-academy-selection.js` citește loturile și promovările. [Regenerarea raportului](docs/bal-17.md) produce și loturile de referință pentru amicale în `js/mfw-u20-references.js`. Dacă se schimbă loturile, regenerează PWA. Pentru o competiție oficială ar mai trebui definite eligibilitatea internațională, calendarul și istoricul convocărilor.

## BAL-16 · Test

Modulul `js/mfw-cup-income.js` citește registrul și păstrează participările fără încasări din istoricul clubului. [Raportul](docs/bal-16.md) combină arhivele BAL-13 cu simulările pereche din `npm run bal:cup-economy`. Nu există premiu separat pentru trofeele externe. O eventuală schimbare cere verificări și la cluburile AI. BAL-17 va urmări academiile și convocările.

## BAL-15 · Test

Modulul `js/mfw-coefficients.js` citește edițiile încheiate și folosește `qualificationSlots` și `clubAppeal` din motorul curent. [Raportul](docs/bal-15.md) se regenerează cu `npm run bal:coefficients -- ../arhive` din arhivele BAL-11. BAL-16 va verifica premiile externe și diferențele de buget.

## BAL-14 · Test

Modulul `js/mfw-world-titles.js` citește edițiile încheiate din arhiva managerului și din fundal. [Raportul BAL-14](docs/bal-14.md) se regenerează cu `npm run bal:world -- ../arhive` din arhivele BAL-11 și verifică fiecare calificare cu motorul. BAL-15 va urmări coeficienții, locurile și atractivitatea ligilor.

## BAL-13 · Test

Modulul `js/mfw-continental.js` citește istoricul și registrul financiar la deschiderea dialogului. Observatorul din `scripts/bal-annual.mjs` înregistrează separat titularii și accidentările în simulările QA. Pentru regenerarea raportului, [urmează pașii BAL-13](docs/bal-13.md) și verifică egalitatea cu BAL-09. BAL-14 va compara șansele campioanelor continentale la titlul mondial.

## BAL-12 · Test

[Titulari](docs/bal-12.md) folosește marcajul opțional `starterTalksVersion`, dependent de BAL-07. În `js/r24-market.js`, `starterTargets` citește loturile la cerere, iar `arrivalOffer` recalculează eligibilitatea în negocierea standard. Regenerează `docs/titulari.csv` cu `npm run bal:starters -- docs/titulari.csv`. BAL-13 va urmări efectele cupelor continentale asupra veniturilor, accidentărilor, rotației și formei.

## BAL-11 · Test

Modulul `js/mfw-champions.js` citește clasamentele din arhivă și folosește rivalitățile BAL-10 formate înainte de titlu. Pentru a regenera raportul, repetă `bal:rivals` cu scriptul actualizat care păstrează clasamentele complete, apoi rulează `bal:champions`. [Metoda și comenzile](docs/bal-11.md) separă D1 activă, D1 de fundal din țara fondatoare și campionatele externe. BAL-12 privește negocierile pentru titulari greu de înlocuit.

## BAL-10 · Test

În [Rivalități](docs/bal-10.md), `js/mfw-rivalries.js` calculează seriile la cerere. `collect` și `trace` sunt comune jocului și auditului. Istoricul citește exclusiv sezoanele încheiate. Păstrează separat funcția `directRecord` folosită de interesul spectatorilor.

`npm run bal:rivals` reia starturile BAL-09 și verifică identitatea parcursurilor. `npm run bal:rivals:report` generează `docs/rivalitati-data.js` și CSV-ul. Pentru BAL-11, clasifică echipele după clasamentul anterior și rivalitățile formate până la acel moment. Evită folosirea rezultatelor viitoare. Pentru locurile 4–20 va fi necesar clasamentul integral, dincolo de podiumurile BAL-09.

## BAL-09 · Test

[Metoda și comenzile](docs/bal-09.md) folosesc observatorul opțional de la finalul sezonului din `scripts/bal-promotion.mjs`. `npm run bal:d1` urmărește ascensiunea până în S18, apoi zece ani de la debutul în D1, inclusiv retrogradările. `npm run bal:d1:report` generează `docs/d1-data.js` pentru [raport](docs/d1.html) din rulările complete. Păstrează fișierele brute în afara Git.

Pentru BAL-10, folosește identificatorii din `podium` din datele brute și urmărește clasările consecutive, adversarele și revenirea după întreruperi. Numele afișate în pagina publică pot coincide. Lipsa calificării prin campionat nu exclude accesul prin cupă.

## BAL-08d · Test

[Recalibrarea](docs/bal-08d.md) se activează la fondare prin `leagueStrengthVersion: 1` și necesită `pyramidVersion: 1`. Catalogul păstrează separat cele două distribuții și varianta cu 19 cluburi automate în D5 pentru țara fondatoare. Modifică `scripts/catalog-pyramid.mjs` și regenerează catalogul cu `node scripts/catalog-pyramid.mjs`. Păstrează tabelele de capital și venituri ale PYR-01.

Pentru simulările anterioare folosește `BAL_08C=1`. Experimentul `scripts/bal-promoted.mjs` fixează explicit vechea distribuție ca să izoleze efectul recrutării BAL-08c. Pentru teste manuale, fondează un club nou și păstrează separat copiile JSON existente.

## BAL-08c · Test

[Recrutarea după promovare](docs/bal-08c.md) se activează la fondare prin `promotionPlanVersion: 1`, dependent de `retentionVersion: 1`. Restartul păstrează marcajul inițial. `promotionNeeds` compară posturile numai în sezonul următor unei promovări confirmate. `promotionAdvice` citește aceeași evaluare. La deficit de cel puțin șase puncte, `investmentPlan` poate întoarce `reinforce` pentru prima fereastră de transferuri. Nu modifică bugetul și nu blochează investițiile manuale.

Folosește `node scripts/bal-promoted.mjs` pentru perechile din D4 și `BAL_08B=1` pentru comparații cu vechiul profil. [Raportul interactiv BAL-08b](docs/promovari.html) rămâne referința de dinaintea schimbării.

## BAL-08b · Test

[Analiza promovărilor](docs/bal-08b.md) folosește profilurile `staff,adaptive,projects`. Pentru acest lot, `bal-progress-report.mjs` compară starturile din `runs`. Câmpul istoric `pairs` rămâne rezervat comparației cu BAL-06. La schimbarea anului, scriptul citește poziția din registru înaintea primei comenzi, ca să includă o investiție făcută în timpul tranziției o singură dată. Raportul HTML se regenerează numai din loturi complete. Nu schimba regulile pe baza mediilor cumulate între țări.

## DEV-08 · Test

[Dynasty](docs/dev-08.md) folosește un jurnal opțional cu versiunea 1. Comenzile de promisiune, nominalizare și retragere verifică revizia. La schimbarea sezonului, închide angajamentele scadente înaintea predării. Separă istoricul persoanelor după sezonul de început, inclusiv în cupe și la calculul ofertelor. Schimbarea clubului în același mandat personal păstrează reputația. Acoperirea pe termen lung rămâne la DEV-11.

## DEV-07 · Test

[Finanțarea](docs/dev-07.md) trece prin comanda existentă `club-invest` cu sursă și revizie doar pentru avans și credit. În jurnal, `funding` v1 precedă proiectul și în registru încasarea precedă plata. Păstrează formulele v1 pentru reconstituirea salvărilor. Scadențele se refac din zile absolute. Operațiunile includ rata și sponsorizările sunt nete de rețineri. În DEV-08 verifică și predarea clubului cu obligații încă active.

## DEV-06 · Test

[Proiecte](docs/dev-06.md) reconstituie istoricul complet din evenimentele clubului. Păstrează ordinea evenimentelor din aceeași zi și separarea între încasările din servicii și totalul biletelor. Comenzile existente rămân singura cale de plată și recepție. DEV-07 va trata finanțarea.

## DEV-05 · Test

[Comunitate](docs/dev-05.md) folosește `communityReport` și `partnerGate` pentru estimări și decontare. Comanda `club-community` verifică revizia și salvează doar alegerile. Asistența, fidelitatea și încasările se refac cronologic. Păstrează ordinea locurilor la modificările de stadion. DEV-06 va unifica proiectele și bilanțul lor.

## DEV-04 · Test

[Stadionul](docs/dev-04.md) folosește `stadiumTerms` pentru estimări și `partnerGate` pentru locuri și bilete. Comanda `club-partners` este opțională și verifică revizia. Jurnalul se reia în ordine, iar registrul financiar înregistrează o singură încasare din bilete pe meci acasă. În DEV-05 păstrează separat cererea publicului, locurile deja rezervate și asistența finală. Verifică și scenariile cu tribune pline, cupe și bonus de audiență.

## DEV-03 · Test

[Impact în lot](docs/dev-03.md) pornește din harta campusului, clădire sau registrul de proiecte. Modulul `js/mfw-campus-impact.js` citește `facilityPreview`, lotul și agenda lucrărilor la deschidere. Navigarea refolosește dialogurile din `js/r23-manager-ui.js`. DEV-04 va extinde stadionul pornind de la capacitatea, serviciile, proiecția și întreținerea existente. Păstrează confirmarea unică pentru comenzi.

## DEV-02 · Test

[Verifică planul de start](docs/dev-02.md) în cariera clubului fondat. Comanda `management-tactics` trece prin sesiunea de carieră și verifică revizia. Decizia se consumă doar la startul etapei de campionat. Păstrează separat intervențiile live și cupele. În DEV-03 folosește costurile și termenele existente pentru proiectele campusului. La reluarea BAL-08 măsoară delegarea DEV-02 pe aceleași starturi cu celelalte scenarii.

## BAL-08 și DEV-01 · Test

[Drumul din D5](https://bkm2026-web.github.io/manager-football-test/docs/drumul-din-d5.html) este o demonstrație interactivă separată de joc, cu promovări simulate și un exemplu de succesiune. Nu accesează salvările.

Repetă [comparația din D5](docs/bal-08.md) cu `npm run bal:promotion -- --annual --json ../bal-08.json`. Toate intrările în D1 au venit din Gibraltar. Extinde observația înainte de BAL-09. Pentru DEV-02 verifică recomandările tactice ale staffului și păstrează controlul managerului. [DEV-01](docs/dev-01.md) se poate testa separat prin `npm run dev:succession`. Exemplul nu se conectează la salvări.

`npm test` a trecut cu verificările statice 4/4, părțile motorului identice, 177 teste de bază și 60 în suita free. [Roadmapul RPG](docs/mfw-rpg-roadmap.md) păstrează deschise deciziile comerciale.

## BAL-07 · Test · r25.10.36-bal07

La fondare, `retentionVersion: 1` necesită `recruitmentVersion: 1`. Pentru [comparația cu BAL-06](docs/bal-07.md), folosește `BAL_06=1`. Urmărește separat transferurile, promovările din diviziile inferioare și titlurile în carierele avansate. În raportul de economie compară valoarea efectivă a înlocuitorului de pe post, inclusiv rezervele, cu cea a jucătorului cedat. Importul peste 32 MiB rămâne un subiect separat.

## BAL-06 · Test · Recrutare și investiții AI

La fondare, interfața setează `recruitmentVersion: 1`. Păstrează marcajul opțional. Pentru comparație folosește `BAL_PYR01=1` pe profilul anterior și [protocolul BAL-06](docs/bal-06.md). Urmărește promovarea din Liga 2, titularii cedați și înlocuitorii lor. Repetă evaluarea tactică pe cariere cu adversari de nivel comparabil. BAL-02 REV și importul peste 32 MiB rămân deschise.

## BAL-05 · Test · Verificarea economiei

Rulează `npm run bal:economy -- --seeds 7 --seasons 1` pentru control și consultă [metoda și limitele](docs/bal-05.md) pentru seriile lungi. Înainte de a modifica veniturile, verifică ce oferte și ocazii de recrutare primește fiecare club și cum se schimbă valoarea primului 11. Tratează separat limita de import a salvărilor. BAL-02 REV rămâne pentru recalibrarea reperelor tactice la 38 de etape.

## PYR-01 · Test · r25.10.36-pyr01

Interfața și profilul curent BAL folosesc `pyramidVersion: 1`. Pentru competiții și economie, alege catalogul cu `Catalog.forCareer(s)`. Respectă locul rezervat clubului fondat în D5. [Generatoare și verificări](docs/pyr-01.md). Înainte de publicare, revizuiește abaterile BAL-02 și dimensiunea salvărilor pentru cariere foarte lungi.

## BAL-04 · Test · Verificarea reperelor

Rulează `npm run bal:history` pentru acoperire și `npm run bal:balance:quick` pentru comparația României. Tabelul principal rămâne cumulativ. Câmpul `historical` compară ultimele zece sezoane. Folosește [instrucțiunile de audit](docs/bal-04.md) la actualizarea surselor. Urmează BAL-05, analiza economiei cluburilor.

## BAL-03 · Test · Verificarea carierelor

Rulează `npm run bal:balance:quick` pentru două cariere de câte zece sezoane. Formatul JSON BAL-03 înlocuiește lista de verdicte cu indicatori pe divizii, perioade și mod de administrare. Compară aceeași țară, același număr de ani și aceleași valori inițiale. Rezervele de 3 și 12 luni sunt repere provizorii. Vezi [metoda și limitele](docs/bal-03.md). BAL-04 rămâne pentru datele istorice.

## BAL-02 · 26.12.2026 · Test · r25.10.36-bal02

Reguli noi numai la fondare cu tacticalContextVersion=1, balanceCD=1 și tacticDepthVersion=1. Verifică și o carieră veche. La Pregătire → Adversar și plan, schimbă titularii, verifică estimarea, aplică sugestia și reia un meci salvat. Verifică separat Cupa și un mandat internațional. Păstrează Prod separat până la validarea experienței pe mobil și desktop. Vezi și [BAL-01c/d](BAL-01cd.md).

Local, npm test integral (744 Basic, 105 FREE), static 4/4 și motor conforme. npm run bal:depth:quick înainte și după, 15 variante în două scenarii, 4 cariere: 4/5 → 5/5. Adaptare +1,4 → +6,5 puncte peste cea mai bună alegere fixă. 3-5-2 −7,1 → −2,9 și intensitate ușoară +2,6 → +0,9 față de bază. Verifică ritmul la 70% în antrenament ușor. Modul de siguranță automat rămâne separat.

Pe încă 6 cariere (5–10), am rulat separat start și matur. După reglajul ședințelor ușoare am reluat pe acestea baza, intensitatea ușoară și adaptarea, păstrând rezultatele variantelor neafectate. Agregat 10 cariere × 2 scenarii: adaptare 38,6 vs. 33,9 puncte pentru 4-5-1, baza 31,7. Avantaj +4,7 puncte. Sunt simulări pentru România, cu adversari și parcursuri care pot diferi între versiunile motorului. Strategia de simulare folosește forța lotului, iar sugestia din interfață folosește titularii. Verifică manual experiența înainte de promovare.

## UI-02 · 23.12.2026

Meciul 2D nu mai tremură pe desktop (bucla `data-short-strip`). Pe Test: `r25.10.36-bal1b-ui02`; în prod aceeași reparație e `r25.10.36-ui02`.

## BAL-01b · 23.12.2026

Tactică dependentă de adversar pentru carierele noi (`tacticDepthVersion`). Atacul nu mai e dominant, apărarea ajută contra favoritelor, adaptarea aduce +5,2 puncte pe sezon. 3/5 ținte BAL-02. Urmează BAL-01c (intensitate și antrenament) și BAL-01d (formații). Release `r25.10.36-bal1b`. Detalii în CHANGELOG.

## BAL-01a · 22.12.2026

Doar instrumente, fără runtime. `npm run bal:depth` și `npm run bal:balance` măsoară balansul și adâncimea deciziilor pe cariere reale; CI `bal-checks.yml` raportează la fiecare push în `js/**`. Linia de bază: 4/5 ținte BAL-02 și 3/5 ținte BAL-01 (pe 20 de sezoane) FAIL. Următorul patch (BAL-01b) schimbă motorul pentru cariere noi, prin marcaj de versiune. Detalii în CHANGELOG.

## UI-01 · 22.12.2026

Afișare pre-meci pe telefon în landscape: butoane netăiate, fără „MFW” peste nume, meciuri directe „primul meci”, „Atmosferă: calmă”, versiunea în antetul meniului principal. Release `r25.10.36-ui01`. Detalii în CHANGELOG.

## STAB-02 · 22.12.2026

Doar teste, fără runtime. CI-ul pica pe fc174923 din cauza harness-urilor neactualizate după FREE-03.2C–04.22 (5 teste Node, 2 FREE, 4 scripturi de browser). Toate sunt aliniate; detalii în CHANGELOG. Regulă: o funcție care primește o dependență nouă (de exemplu `C.matchCrowd`, `T`, un tab nou) cere actualizarea testelor care o extrag, în același commit, plus `npm test` verde înainte de commit.


## FREE-04.22 · 22.12.2026

Tribune 2D proporționale cu ocuparea, estimare înainte de meci și prezență la final. Cererea crește la derby (+20%), rivalitate (+10% în lipsa derby-ului), finală (+30%) și în ultimele trei etape dacă titlul, promovarea sau menținerea sunt în joc (+15%). Plafon cumulat 40%. Pentru toate carierele, inclusiv cele existente, meciurile viitoare contabilizate acasă pot aduce venituri suplimentare din bilete, servicii și bonus de prezență. Evenimentele vechi rămân neschimbate. La gazdele AI cifrele sunt estimări fără venit suplimentar. Test dedicat în tests/free-04-22.cjs.

## FREE-04.21 · 22.12.2026

Meciuri directe în pregătire și în Mandat. Rival local opțional pentru clubul fondat, grupuri locale selectate în România și Anglia pentru AI. Rivalitate sportivă la minimum trei meciuri, cel puțin două treimi strânse și diferență de cel mult o victorie în ultimele șase întâlniri disponibile. Fără efect asupra simulării. Se păstrează scorurile ligii active de la următoarea trecere de sezon, inclusiv în cariere existente. Istoricul vechi folosește doar scorurile disponibile. Test dedicat în tests/free-04-21.cjs.

## FREE-04.20 · 22.12.2026

Doar carierele noi create din interfață primesc worldEvolution.clubAppealVersion 1. Prestigiul (60%) și suporterii (40%, plafon 50.000) adaugă maximum 0,5 la scorul ofertelor AI eligibile și maximum 3% la sponsorizările periodice naționale și ale cluburilor străine cu registru financiar. Fișa ofertei și Club și finanțe arată bonusul. Carierele existente păstrează regulile anterioare. Test dedicat în tests/free-04-20.cjs.

## FREE-04.19 · 22.12.2026

Ofertele și pagina Club și finanțe afișează stadionul, locurile, suporterii și prestigiul. Capacitatea depinde de identitatea inițială. Clasările din ultimele trei sezoane încheiate influențează prestigiul și suporterii. Date informative, fără modificarea salvărilor, economiei sau simulării. Test local dedicat în tests/free-04-19.cjs. Suita integrală rămâne pentru CI conform acordului proprietarului.

# STAB-01 — Stabilizare (21.12.2026)

Fără funcții noi. Detalii complete în CHANGELOG (intrarea STAB-01). Pe scurt:
- Corecție: blocarea la trecerea în sezonul 2 cu gestiunea complet delegată (înscrieri duplicate) — `js/r24-calendar.js`, `syncRegistration`.
- 28 de teste roșii din `test:basic` și 2 din testele FREE: aliniate la regulile FREE-02/03 sau harness-uri actualizate; hash-uri de determinism re-fixate după verificare.
- `mf-release` scurt `r25.10.36-stab1`; cache SW regenerat; CI pe push; `npm test` include FREE.
- Deschis: bundling/minificare (prima încărcare ~1,4 MB gzip), calibrarea egalurilor, testare pe telefon, decizia dacă regulile FREE trebuie condiționate de un marcaj pentru carierele vechi.

---

# ROUTECX-02 — Left navigation audit

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-ROUTECX-02-LEFT-NAVIGATION.md). Desktop main-menu whole words and Club rail alignment; single competition-button face with clear section/category selection; expanded native detail rails fit Team, Finance and Player Profile labels. 485 current regressions and four static groups passed; 36 expanded-detail states and 152 labels checked, Match images identical before/after at three viewports. Final integration: 16/16 theme/device profiles, 134 Home route observations, 24/24 mobile content targets and 16/16 desktop content targets passed, with zero JavaScript errors. Test only.

# UCX-04 — Campus, Staff & Academy CX

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-UCX-04-CAMPUS-STAFF-ACADEMY-CX.md). Compact Academy and Campus rails, sortable junior and staff views; fixed two earlier test integration errors. Three isolated checks passed; integrated and physical-device verification pending. Match unchanged. Test only.

# UCX-03 — Inbox Center CX

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-UCX-03-INBOX-CX.md). Compact inbox rail with real counts, sortable Date/Message/Status, preserved explicit read actions. Three isolated checks passed; integrated and physical-device acceptance pending. Match unchanged. Test only.

# UCX-02 — Competition Center CX

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-UCX-02-COMPETITION-CX.md). Compact competition navigation and raw sortable league/group standings; official rank/qualification preserved. User explicitly approved Match Preparation and Match Center 2D as-is, excluded from redesign. Three focused checks pass; integrated visual/browser validation pending. Test only.

# UCX-01 — Global Center CX: Finance and Club

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-UCX-01-GLOBAL-CENTER-CX.md). Standardize compact direct center navigation and sortable data. First expansion implements current Club and Finance rails and Finance ledger sorting. TRX-08 integrated jobs succeeded; SQX-01 and this exact revision still require integrated validation. Remaining centers listed in handover. Test only.

# SQX-01 — Squad Center CX

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-SQX-01-SQUAD-CX.md). List-first Squad, compact direct left navigation, all sortable columns, Age in contracts, existing management tools preserved, new focused tests. Test only; integrated CI/device acceptance pending.

# TRX-08 — Transfer validation and date coverage

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-08-TRANSFER-VALIDATION.md). Exact TRX-07 regression 443/443 + 19/19 and PWA 79/79; focused Market browser step passed, including previous Sell geometry gate. Four new isolated date tests pass; stronger all-route and exact date browser tests pending. No runtime changes. Test only.

# TRX-07 — Transfer Center CX

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-07-TRANSFER-CX.md). Direct contextual rail, no redundant list filter toolbar or large budget strip, actual aligned history dates, updated geometry and journey tests. Test only; integrated CI/device validation pending.

# TRX-06 — Responsive transfer tables and unified sort controls

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-06-TRANSFER-RESPONSIVE.md). Compact tracks, synchronized direct header/picker sort, true buyer order, new actual geometry tests on short and extended landscape and desktop. Two isolated tests PASS; browser and full CI pending. Test only.

# TRX-05 — Interactive transfer columns and direct offers

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-05-SORT-AND-QUICK-ACCEPT.md). TRX-03/04 CI green; sortable Age/OVR/gain/fee/club/name/position, other transfer records, direct agreed purchase/sale. 3/3 isolated engine/sort tests, browser pending. Test only.

# TRX-04 — Persistent sale list

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-04-PERSISTENT-SALE-LIST.md). Own-player list toggle, real additional funded youth demand, no forced sales; versioned optional save, prune on departure, reversible. Isolated engine 6/6 PASS, browser/full CI pending. Test only.

# TRX-03 — Transfer write journeys

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-03-TRANSFER-WRITE-JOURNEYS.md). TRX-02 CI #135 green. Three isolated engine tests PASS; actual visible Buy/Sell/Loan, cash/contract/roster and slot isolation browser coverage added to existing Market job. Browser CI pending; no runtime changes. Test only.

# TRX-02 — Transfer stabilization

Date: 2026-12-15. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-02-TRANSFER-STABILIZATION.md). Compact current desktop Transfer layout; align existing actual browser tests with All offers and three destinations, verify full own roster, keep geometry and write gates. PWA inventory synchronized. Full CI pending; Test only.

# TRX-01 — Three transfer destinations

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-TRX-01-THREE-TRANSFER-DESTINATIONS.md). Buy / Sell / Activity, full own squad with real bids and loans, independent sale first where permitted, advanced terms optional. Two isolated helper tests and syntax PASS; integrated geometry and write journeys pending. Test only.

# CPX-07E — Content visibility and scroll

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-07E-CONTENT-VISIBILITY.md). Scoped natural-height pages and existing scroll owner for plan/opponent/training; removed nested readiness scroll only there. Isolated Chromium 8/8; actual last-player and optional Market action integrated into existing journeys. Previous 07B integrated PASS; newer practical CI pending. Test only.

# CPX-07D — Content calibration

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-07D-CONTENT-CALIBRATION.md). CPX-07B exact integrated run SUCCESS; 430/430 +19/19, 16/16 profiles, 24/24 mobile list share and 16/16 desktop useful area. Training 1-3 columns and profile facts 1-2 columns use actual width. Isolated Chromium 5/5 PASS; full game CI pending. Corrected observer's false dialog geometry comparison and desktop profile locator. Remaining training/opponent clipping candidates require actual validation. Test only.

# CPX-07C — Desktop full-width workspaces

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-07C-DESKTOP-FILL.md). Removed five legacy desktop width caps in original declarations; mobile rules untouched. Isolated Chromium comparison 5/5 PASS; fixed Campus audit selector and recorded shell/profile fit. CPX-07B integrated run in progress at inspection. Exact game CI and physical Android UAT pending. Test only.

# CPX-07B — Responsive / Auto Size

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-07B-RESPONSIVE-AUDIT.md). CPX-06E 15/16; mobile 24/24 and desktop useful area 16/16. CPX-07A 430/430 +19/19 and owner landscape PASS; integrated matrix pending at inspection. Bounded detail sizing, sticky-list reveal padding, desktop list allocation and actual secondary-route geometry evidence across existing tests. New CI and Android physical UAT pending. Test only.

# CPX-07A — Compact Club Identity

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-07A-IDENTITY-ONE-PAGE.md). Owner screenshot addressed with narrow live preview + all three edit groups + actions on one landscape page. All ten original fields and two actions retained; isolated round-trip and JS parse PASS. Browser geometry and physical UAT pending. Test only.

# CPX-06E — Direct Club rail navigation

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-06E-CLUB-RAIL.md). CPX-06D: 428/428 + 19/19, Academy landscape PASS; 14/16 theme/device profiles, remaining Classic facility route. Reveal now restores Club overview only for targets in Academy-suppressed rail. Isolated executable test and JS syntax PASS. Build cpx06e. Integrated CI and physical device checks pending; Test only.

# CPX-06D — Academy promotion and Campus route

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-06D-ACADEMY-CAMPUS.md). CPX-06C 426/426 + 19/19 passed; 14/16 UI profiles passed, mobile 70/30 21/21 and desktop useful area 14/14 measured. Corrected receipt placement and exact Campus parent/child route; two isolated executable tests PASS. Integrated acceptance pending. Test only.

# CPX-06C — One Squad Analysis workspace

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-06C-SQUAD-ANALYSIS.md). CPX-06B full regression and inventory passed: 425/425 + 19/19, browser still in progress at inspection. Removed unintended recruitment subpage in existing analysis; original links preserved, direct first recommendation and caller-focus checks. Detached executable and syntax checks PASS. Build cpx06c. Test only; integrated CI, 70/30 and physical-device acceptance pending.

# CPX-06B — Hit targets and truthful CX gates

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-06B-HIT-TARGETS.md). Prior CI 423/424 current and 19/19 legacy; four practical steps failed. Candidate fixes AX04 sticky overlap, Academy tab placement and leaf modal test contract, strengthens scoped-scroll and recruitment diagnostics. Build cpx06b. Integrated CI and physical devices pending. Production HOLD.

# CPX-06 / STAFF1 — CX stabilization

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-06-STAFF1.md). Fix merged Staff rows and scroll, exact Campus routes, same-wage contract feedback, context-aware header Back. Expanded practical geometry and navigation tests. Base CPX-05 regression 420/420 plus 19 legacy passed; practical UI failed. New build cpx06-staff1 requires CI and device confirmation. Stop feature expansion pending CX acceptance. Test only.

# CPX-05 — Genuine progression

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-05.md). Existing Home and Club summaries show personal cumulative milestones, real wins, completed upgrades and youth promotions. Ten synthetic checks and real engine five-country founder/progression checks passed; full CI/browser pending. Build cpx05. Next CPX-06 integrated CX acceptance. Test only.

# CPX-04 — Decision impact

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-04.md). Single compact inline receipt after successful durable management actions, actual before/after effects; max three visible. 10 synthetic checks and 8 real engine transactions checked; full CI/browser pending. Build cpx04. Next CPX-05 progression milestones. Test only.

# CPX-03 — Recruitment alternatives

Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-03.md). Existing Squad page compares up to one actual academy/free/paid offer, conservative wage and fee forecast, internal priority, direct existing player routes. Five detached checks passed; integration tests added, full CI/browser pending. Build cpx03. Next CPX-04: decision impact in existing views. Test only.

# CPX-02 — Squad Intelligence
Date: 2026-12-14. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-02.md). [Evidence](docs/advanced-evolution-ii/cpx-02-evidence.json). 25 actual formation/country combinations; coverage, bench alternatives, natural depth and positional OVR. Existing Home Squad tile opens existing role filter, roster summary shows eligible XI and reserves. CPX-01 single growth note retained. Build cpx02. Full CI/browser pending. Next CPX-03: eligible affordable academy/free/paid alternatives against identified role. No new engine or save changes; production HOLD.

---

# CPX-01 — Contextual club growth advice
Date: 2026-12-14. Test only. [Handover](docs/advanced-evolution-ii/HANDOVER-CPX-01.md). [Evidence](docs/advanced-evolution-ii/cpx-01-evidence.json). One read-only next step in existing Finance/Campus Home tile, nine destinations retained. Actual projected risk, existing projects and prudent facility quotes; optional reserve, no automatic expenditure or new engine. 15 actual founding cases over five countries and all three economic policies; project lifecycle and no-write checks passed headlessly. Added browser and RO/EN regression coverage; full CI pending. Build cpx01. Next CPX-02 squad weak-position and depth analysis. Production unchanged.

---

# GSCM-07B — Technical acceptance completed in Test
Date: 2026-12-14. [Final handover](docs/advanced-evolution-ii/HANDOVER-GSCM-07B-FINAL.md). [Season-by-season evidence](docs/advanced-evolution-ii/gscm-07b-season-audit.json). Validated game commit 309d0340783ae5fbab9c7dc8bf5683dffa435c77, build gscm7a. All three CI workflows 49287309097 / 49287309128 / 49287309118 passed. 406 current + 19 legacy tests, 16 browser profiles; 24/24 mobile list observations >=70% (min 76%), desktop list + detail 16/16 >=70% (88.2–91.8%, list alone 68–70%). 130 comparative career-seasons, 65 paired rows, no observed user/AI arrears or zero user cash steps. Progression is not uniformly improved; AND recruitment and CAN sporting stagnation remain playability signals. No runtime changes in this documentation commit, no release bump, no new engine. GSCM technical scope closed; owner UAT on Test (physical device, real Drive, live hosting and actual progression) pending before production. Next: existing manager advice and affordable club progression, not another economic rewrite.

---

# GSCM-07A — Transaction audit and CX reconciliation
Date 2026-12-14. Test only. [Handover](docs/advanced-evolution-ii/HANDOVER-GSCM-07A-TRANSACTIONS.md). [Evidence](docs/advanced-evolution-ii/gscm-07a-transactions.json). 34 actual scenarios / 211 accepted commands / 76 league rounds, AND/ROU/CAN, plus Andorran season/cup rollover and loan return, verified ledger/atomicity/save parity. Commercial expansion estimates use correct policy, obsolete fixed sponsor tariff removed RO/EN, desktop Market shortcut radius fallback 12px. No save/rules change. PWA gscm7a. Earlier GSCM-06C first-season holdout five jobs PASS; complete 10-season and current browser CI not yet certified. Production HOLD. Next GSCM-07B: final integrated calibration and visual acceptance.

---

# GSCM-06C — Recurring economy activated for new careers
Date: 2026-12-14. Test only. [Handover](docs/advanced-evolution-ii/HANDOVER-GSCM-06C-RECURRING.md). [Evidence](docs/advanced-evolution-ii/gscm-06c-eco-evidence.json). New founding form selects capital1 + economy1, envelope mf-r25.10.42-gscm-eco1. Frozen GSCM-03 factors shared by domestic user/AI, actual country projections, no new UI or spending lock. Legacy and capital-only saves maintain original byte/rounding behavior in five founding/first-match probes. Five marked pilots exactly match prior isolated candidate after removing markers; three prudent first-period runs reproduce candidate, no arrears. All 79 founder and 2590 AI reference reserves cover six scaled due periods with positive headroom; original capital retained. Full CI, slot import/restart, long-run runtime and individual transaction acceptance pending. Open CX5 desktop Market shortcut radius regression across eight themes. No production deployment. Build gscm6eco1. Next: GSCM-07 integrated QA and remaining CX repair.

---

# GSCM-06B — Global opening capital in new careers
Date: 2026-12-14. Test only. [Handover](docs/advanced-evolution-ii/HANDOVER-GSCM-06B-CAPITAL.md). [Evidence](docs/advanced-evolution-ii/gscm-06b-capital-evidence.json). Founding UI now selects frozen GSCM-01 opening capital for founder and AI via `globalCapitalVersion:1`, new envelope `mf-r25.10.41-gscm-capital1`. 79 associations, 174 divisions, 2590 clubs. Legacy careers and explicit restart policy preserved. Five actual engine pilot pairs passed old-byte parity at founding/first command, candidate parity, exact roundtrips and fail-closed new-envelope reading by the old parent. No recurring economy activation; no new menus/mandatory reserve, no sporting, storage or Drive changes. Build gscm6capital1; full CI/browser/device pending. Production HOLD. Next: recurring policy versioning and transaction-path QA; do not silently migrate legacy or capital-only careers.

---

# GSCM-06A — CX regression repairs before activation
Date: 2026-12-14. Test only. Base 187800c6e9db201f5638e24d9c624bede45ba58d.
- GSCM-05 run 49282645725: five paired first-season holdouts completed, 10 additional career-seasons, seed 73. AND/CAN/NGA/ROU/ENG: zero peak user and AI arrears. ROU and ENG each had one fewer approved purchase under candidate with the same prudent script; NGA one more. Review balance of recruitment and facilities before activation, no mandatory spending reserve.
- Direct live coach action now owns its original decision controls in a dedicated modal, no detour through More and no duplicated forms. Keeps delegated playback pause and original commands/draft; no saved-state changes.
- Rule of 3 investment confirmation restores one concise, estimated remaining-season pending-project upkeep amount when positive. It remains advice only; the risk sentence and original confirmation stay intact.
- Squad energy uses one rounded clamped value for bar, text and status; browser check now targets actual player cells, not the sticky column header, and checks all rendered rows for exact agreement.
- JavaScript syntax and extracted advisory tests passed; old hashes for five changed PWA resources and existing manifest signature verified, new hashes and release regenerated. Full CI/browser acceptance pending. No new economic formulas active, no save/storage/Drive changes, production HOLD.
Next: review actual browser CI; implement explicit new-career economic policy marker and legacy compatibility with reconciled opening reserve and coverage of all recurring transaction paths. Never enable candidate rules on old saves or silently migrate. Keep 70/30, Rule of 3, one match engine and simple RO/EN UX.

---

# GSCM-05 — Activation preflight (partial, 2026-12-14)

Test only. GSCM-03 GitHub Actions run 49279967477: all six 10-season paired cohorts completed, 120 career-seasons (opening-only vs opening+recurring, seed 42). Runner checks ledger reconciliation, nonnegative cash and exact same-arm pack/unpack per season; not cross-policy compatibility. All 60 paired rows show zero peak user arrears and zero ending AI debt. S10 cash (EUR, opening-only → ecosystem): AND steady 91316→49541, prudent 24018→14317; ROU steady 120309→99381, prudent 17661→35277; CAN steady 44006→61757, prudent 2232→10439. AND prudent cumulative purchases 3→1, projects 6→5, refused actions 9→15; runner voluntarily retains three expense periods, not a game rule. Sporting trajectories may differ. Seed 42 and three nations are not universal balance evidence.

Added .github/workflows/gscm-activation-preflight.yml (commit b8b47c540f93911276fff0352dacdafee069c5c5): five paired first-season holdouts, seed 73, prudent, AND/ROU/CAN/NGA/ENG; validates coverage, reports playability differences, preserves artifacts. Results pending; no runtime changes, no activation, no production deployment.

GSCM-04 run 49280324302: full functional/PWA inventory PASS, practical UI FAIL: live coach dialog timeout, campus confirmation missing expected upkeep/risk text, energy label/bar mismatch across 16 profiles. Fix separately without weakening meaningful checks. 70/30 not measured in that final audit. Activation HOLD: review holdouts, reconcile opening reserve against recurring costs, version policy on new careers only, audit all transaction/replay paths and verify legacy byte-exact roundtrips; no automatic migration or mandatory reserve. Keep one sporting engine and simple RO/EN finance UX.

---

# GSCM-04 — Simple financial decisions
Date: 2026-12-14. [Detailed handover](docs/advanced-evolution-ii/HANDOVER-GSCM-04-SIMPLE-FINANCE.md). Owner product rule: economic depth in the engine, plain financial decision UX. Three advisory states and one concise confirmation now integrated into current UI; unchanged full spendable cash and reserve, no new menus/financial rules. Targeted RO/EN tests and PWA integrity PASS; full CI/browser acceptance pending. GSCM-03 candidate remains isolated; production HOLD.

---

# GSCM-03 — Global economic ecosystem candidate
Date: 2026-12-14. [Design and evidence](docs/advanced-evolution-ii/HANDOVER-GSCM-03-ECOSYSTEM.md). Added third isolated test-engine arm for shared country/tier recurring economics, no runtime or PWA changes. Eight opening pairs and three first-period prudent pairs executed, full season calibration configured, not yet verified. GSCM-02 all six jobs completed successfully. Owner rule: simple financial decisions, optional detailed analysis, no reserve lock or additional accounting UI. Production HOLD.

---

# GSCM-02 — Paired calibration
Date: 2026-12-14. [Design, method and evidence](docs/advanced-evolution-ii/HANDOVER-GSCM-02-CALIBRATION.md). First-period actual 3 paired steady cohorts executed; Andorra steady 5 seasons and Romania prudent 1 season completed per arm (12 career-seasons), no arrears, identical sporting results in these pilots. Direct S10 exceeded execution limit. Full 120 career-season matrix configured, not yet validated. No runtime or PWA changes. Previous practical UI failures still open; production HOLD.

---

# GSCM-01 — Global starting capital candidate
Date: 2026-12-14. Test only. [Design, data, evidence and activation gate](docs/advanced-evolution-ii/HANDOVER-GSCM-01-OPENING-CAPITAL.md).

Implemented pure global formula and isolated actual-engine A/B for founders and AI, 79 associations / 174 divisions / 2590 clubs. Eleven real career creation and save roundtrip pilots passed, all formula invariants passed. No runtime, current save, PWA or production change; experimental saves must not be used by the normal app. Long-career calibration and versioned activation remain open.

---

# DESIGN-06 — Visual quality gate
Date: 2026-12-14. Test only; base 2b8cb2cc28e7eb704864a11fe70a1b48c7008520. [Detailed handover](docs/advanced-evolution-ii/HANDOVER-DESIGN-06-VISUAL-GATE.md).

Extended existing real-browser audit for DESIGN-03/04/05, including all 11 pitch glyphs/OVRs, actual saved and replay values, computed stat shares, formation and tactical draft edit/revert without career writes. No runtime/PWA change. DESIGN-05 Pages deployment succeeded; full practical/FR01 CI pending at inspection. Prior filter failure remains open until verified. Production HOLD.

---

# DESIGN-05 — Tactical preparation and live intervention
Date: 2026-12-14. Test only; base 325ff1829d0e19091560101e17cb915fb336d679. [Detailed handover](docs/advanced-evolution-ii/HANDOVER-DESIGN-05-TACTICS.md).

Formation miniature from actual roles, saved-vs-pending field markers and decision summary, clearer estimated opponent comparisons. No engine/save changes. Prior DESIGN-03/04 practical CI failed at CX5 filter capsule assertion in all 16 profiles; fixed competing radius declarations without weakening assertion. Two targeted executable regressions and JS parse PASS, PWA signature regenerated. Full CI/browser acceptance pending; production HOLD.

---

# DESIGN-04 — Live match broadcast and command polish
Date: 2026-12-14. Test only; base 47b9c8c35b5c82e35de7e9ae95ff282ca52a0441. See [detailed handover](docs/advanced-evolution-ii/HANDOVER-DESIGN-04-MATCH-LIVE.md). Continues [DESIGN-03](docs/advanced-evolution-ii/HANDOVER-DESIGN-03-PITCH.md).

Saved checkpoint vs recorded replay separated visually; actual shot/on-target/estimated-possession shares, clear own-side identity, softer controls and timeline. No new engine, save or layout changes. Two targeted executable regressions and JS parse PASS; PWA integrity regenerated. Browser/mobile validation and full CI pending. Production HOLD.

---

# DESIGN-02 — Studio detail system / filters and player data
Date: 2026-12-14. Test only. Base e70317af437828555f04f61945700c8306547fb7; production HOLD.

Follow owner feedback on retro, heavy chrome and square outlines. Reuse DESIGN-01 palette-aware tokens, not a ninth theme. Cohesive 1.65 stroke icons, shared wallet geometry for Finance and a sliders icon for filters, system typography and tabular digits, capsules for filter/sort triggers and rating values; lighter unselected picker rows, retain selected/keyboard focus states. Existing player list ratings keep their original classifications (base/mid/high), energy keeps actual fill and thresholds. Existing player-profile Energy, Form and Morale gain a thin progress accent from their already displayed real numeric percentages, only when finite and within 0..100. No new metric when unavailable; no additional list columns or larger rows. Softer profile surfaces and dividers, no nested decorative frames, keep pitch, tactical swap/status signals and touch hit sizes. No engine, save schema, economy, account or route change. No external fonts or images.

Two isolated executable tests against extracted production functions PASS (finite-percent validation, rendered RO/EN values and absent-data case). JS parse passed for two changed presentation scripts and service worker. Prior six asset digests/signature verified; index/start alias, three manifest icon URLs and 79-resource signature aligned; suffix design2. Existing cross-theme audit extended with rating/filter computed-radius and actual energy-label/fill assertions; existing 70/30 and navigation checks retained. CI #105 on design1 code job succeeded at inspection, practical browser job still running, no observed failed steps at that point. Full design2 CI and visual screenshot/physical Android verification not performed yet; aesthetic acceptance and computed CSS remain provisional. Do not equate style changes with verified user-facing deployment. Commit only to Test; no production write. Next: review actual Test screenshots and prioritize measured weak spots (main menu typography and nested controls; Home hierarchy and consistent match/profile styling). No more broad overlays without reviewing existing cascade.

---

# DESIGN-01 — Soft Studio / modernized visual chrome
Date: 2026-12-14. Test only. Base 9f8cb4efd2cb48faf01191897352cb960470d49c; production HOLD.

Owner feedback: interface still feels retro; square frames, filters, menus and submenus visually too heavy. Chosen solution: one theme-aware visual refresh in the existing last-loaded CSS, 14px card corners, 11px controls, 18px dialogs; low-contrast borders, quiet inactive rows, softly tinted selected items, consistent filter and section triggers, lighter menu group headings, softer Home/entry cards and existing match-preparation chrome. Preserve eight theme palettes (including intentional retro palette), all routes, existing visual status colors, pitch/roster geometry, 44px touch targets, scroll owners and data. No new theme, extra screen, animation/blur, or change to engine/economy/storage. This is a styling pass, not a claim of final art direction or physical-device usability. Existing CSS cascade is extensive; exact computed style and 70/30 gate must pass. Add measured Home and Market radius checks to existing eight-theme audit and real main-menu radius checks to landscape test; retain existing navigation, hit-size, density and byte-identical save assertions.

Prior completed CI #104 (FLOW-06): 379/379 current and 19/19 retained legacy tests, responsive mobile 24/24 (minimum 76%) passed. Archived EN transfer route now passed including actual Inbox navigation and milestone; only short-dialog step failed later because a desktop Finance test attempted a hidden section rail in deliberately paired view. Update that test to use real visible ledger filters on paired desktop, assert both panes and hidden redundant rail, retain actual tab selection on single-pane/mobile, preserve due-date focus, data and read-only assertions. RO archive path still needs integrated confirmation. No forced clicks or hidden-control execution. Original asset digests/signature verified; changed CSS and entry/manifest digests regenerated, index/start exact match and all three manifest icon URLs aligned; 79 worker assets. New release suffix design1. Integrated browser, screenshots and CI not yet verified; no claim of deployed HTTPS or production approval. Local Git network unavailable, so no local full-browser execution. Review Test on phone before further design decisions.
 
---

# CX-FLOW-06 — History is a primary workspace, not a nested modal
Date: 2026-12-14. Test only. Base 4440ec85cc798c83c648debd0448dc96616930f5; production HOLD.

Observed completed CI #103 on FLOW-05: current career 378/378, legacy 19/19, static 4/4 PASS; landscape match/academy and measured cross-theme audit PASS. Only short-dialog browser step fails. #101/#102/#103 all fail at archive geometry diagnostic: TypeError reading getBoundingClientRect on null at column 217, specifically the expected Market body ancestor. Source trace confirms compactLayout wrapped both history sections as r24112-launcher dialogs; filters(panel) then relocated the strip to the Market rail. fr01RevealFocus opened the containing modal, so FLOW-03's body-local scroll branch did not apply and primary navigation was blocked. FLOW-06 leaves both primary history sections inline before generic compactSection, so the existing market-body scroll and focus rules can operate on their real owner. Preserve club/AI records, existing menu destinations, finance, economy, engine and save behavior; no new layer or page. CSS keeps history sections full-width, natural-height and independently reachable by the one scrolling body. Add explicit assertions for direct history children, zero open modals, exact focused archive card, geometry and original unforced Inbox click; direct History menu checked in existing scouting test even on a fresh career. One extracted behavior test and JS syntax passed; previous digests, alias, three manifest icon URLs and 79-resource signature aligned; integrated CI/Chromium still required. No claim that browser regression is closed until new exact SHA passes. Production and physical-device/live OAuth acceptance remain HOLD. Release suffix flow6.

---

# CX-FLOW-05 — explicit finance deadline selection on paired desktop
Date: 2026-12-14. Test only. Base 724473e2ca349f3595a1fe5f52ca11e00bd8e5a8; production HOLD.

CI #101 static 4/4, current career 377/377, legacy 19/19 PASS; browser job remains running at inspection, with failed short-dialog and landscape steps; detailed browser log not yet accessible. #102 pending at inspection. No claim that archived AI navigation is fixed or that those failures arise from Finance. Source review identified a separate definite selection inconsistency: in paired desktop Finance both overview and ledger pages remain visible, while MFWWorkspace.reveal only selects hidden pages. Explicit finance deadline previously relied on reveal and could retain the ledger as active. Route through existing financeOverview selector first for both summary and deadline; deadline uses existing contextual focus without subsequent summary scroll reset. Legacy fallback retained. No new action, data or navigation level. Actual-click progressed-career test now deliberately leaves ledger selected before explicit calendar deadline on both layouts. Two extracted function checks (existing overview and new paired deadline), JavaScript parsing, prior asset hash/signature and new icon/alias alignment passed; full browser/CI not yet run on this commit. Update release suffix flow5 and worker inventory of 79 assets. No changes to gameplay, finances calculations, career storage, cloud or production. Next: inspect actual CI #101/#102 detailed failures before claiming any fix or proceeding to Advanced. Physical Android, live Google and explicit owner acceptance remain open.

---

# CX-FLOW-04 — reconcile navigation contracts and measured acceptance
Date: 2026-12-14. Test only. Base 952ae77851a98c7b9b63f57705c4da6c9faa4170; production HOLD.

Observed completed CI #100 on f2976264 (FLOW-02): full regression SUCCESS, static 4/4, current career 375/375, retained legacy 19/19, PWA inventory/regeneration SUCCESS. Browser overall FAILURE: (1) desktop archived AI exchange still intercepted Inbox click at 1366x768; FLOW-03 already changed the scroll owner and added geometry diagnostics, so do not stack another speculative CSS fix before #101 evidence; (2) landscape test expected due-date focus when Home Finance now intentionally opens the overview. The latter is a stale test contract, not evidence that the explicit due-date route is broken. Preserve original meaningful focus assertion for actual calendar deadline and test date against career reader, selected summary and unchanged career. Home tile must select overview, expose cash, focus summary and reset scroll, retaining touch swipe, detail dialog and ledger tests. Progressed-career test also asserts explicit due focus. No forced clicks, skips, weaker generic visibility checks or gameplay changes. Test edits pending actual CI verification.

Measured cross-theme audit #100 passed: 24/24 mobile list observations >=70% of workspace (minimum 76%); desktop useful area (list plus profile) 16/16 >=70%, 88.2–91.8%. Desktop list-only still 68–70%, 12/16 below 70%. These measurements are not whole-screen percentages or physical Android certification. No new runtime or PWA release: this commit only updates two browser tests and this handover, preserving FLOW-03 release and its cache signature. #101 on FLOW-03 running at inspection; its outcome, then exact FLOW-04 CI, determine next steps. No production authorization. Finish remaining archive navigation regression, actual Android and live Google continuity UAT before release.

---

# CX-FLOW-03 — meaningful Market empty states and archive-local scrolling
Date: 2026-12-14. Test only. Base f2976264be4ffd4f2958b1a8fad989c87299e176; production HOLD.

Observed completed CI #99: full regression stopped at stale manifest icon URL (corrected in flow2), practical browser job failed at actual desktop Inbox click after archived AI exchange, same pointer interception as #98 despite CSS-only fix. CI #100 running at inspection. Change historic deal/AI exchange focus to scroll only owning Market body, never global scrollIntoView; constrain history body grid column and paint, retain ordinary touch scroll and exact read-only route. Add actual geometry diagnostics and preserve original unforced navigation click in progressed-career RO/EN test. Narrow UX cleanup: distinguish empty watchlist, existing offers excluded by position/goal filters, and no available source offers; retain watched players with no current offer without a misleading empty message; hide gain hint when no result and comparison when fewer than two comparable offers. Empty watchlist, negotiations and reports now have one useful Browse players action reusing existing market context; filter-empty route reuses existing market-need action for position=all and goal=all. No new pages, no new game commands, no engine/economy/storage change. Two extracted behavior tests executed successfully, JS parsing, prior digest verification, current icon/alias alignment and new 79-resource signature checked; full Node/Chromium/physical device validation still pending. Extended existing scouting UI tests for actual empty-watchlist and report navigation without career writes. This is a bounded Market audit, not a claim that every screen or 70/30 metric passed. Next: verify CI, fix residual regressions before further development, finish cross-theme/device acceptance and explicit owner UAT. Release suffix flow3.

---

# CX-FLOW-02 — direct own standings and finance overview
Date: 2026-12-14. Test only. Base 7446ea42b87f252f00970d952b5eae1fd801c890; production HOLD.

CI #99 full regression stopped at stale versioned manifest icon URLs (manifest missed in previous release increment); JavaScript syntax and all 79 asset hashes passed, retained legacy tests 19/19 PASS, practical browser job still running at inspection. Align manifest icon URLs, index/start alias, worker release and four changed asset digests/signature; verified preceding asset digests. Normal Finance entry (primary nav/header and Home Finance tile) selects existing cash & due-date overview and resets its owning scroll position, rather than retaining last ledger page; explicit due-date context links retain the due-date focus. No new finance section, calculation, action, payment or schema. Home standings shortcut directly selects the user's own current association, division and season and renders once instead of rendering previous competition and then rerendering; focus stays on the actual scrollable standings, with historic routes unchanged. Two isolated behavior tests executed against actual extracted functions, JS parsing passed, manifest URL and alias checks passed; integrated Node/browser checks pending. Expanded existing RO/EN archived-career actual-click test to verify current league rows after foreign archive, finance overview after ledger, header if visible, and calendar due-date route; career bytes unchanged throughout. Do not equate this narrow flow improvement with full product acceptance; empty/error and physical UAT remain. No production, engine, economic policy, cloud or save change. Release suffix news2-fix1-flow2.

---

# CX-NEWS-02-FIX1 — archived news navigation regression
Date: 2026-12-14. Test only. Base 0926b744b38ca4916554bd7cb6a577b5bb604de1; production HOLD.

CI #98 failed: 372/373 current tests (historic cup route static assertion matched an obsolete object literal); practical browser test reached the archived AI exchange, then the desktop Market content intercepted the real Inbox rail click. The news routes reached before that click remain tested. Replace obsolete source-string assertion with executed route behavior for domestic archived cup, different-region continental final, global final and foreign league, retaining the read-only destination and history checks. Constrain desktop Market to the primary grid screen, isolate it from the primary rail, clip the containing shell so focus cannot scroll it over the rail, and retain vertical scrolling in the AI exchange history. Keep the existing browser test's actual Inbox click and its byte-for-byte career assertions; no forced click, skip or weakened test. No engine, save schema, cloud, economy or new navigation level change. Release suffix news2-fix1; verified original hashes and regenerated changed hashes and signature. New browser and full CI run pending; no physical Android or publication claim. Next: verify CI, then CX-FLOW-02 direct Finance and standings routes.

---

# CX-NEWS-02 — archived football world and contextual stories
Date: 2026-12-14. Test only. Base 064c541c26439922efe8d5864649319aa7fea3fd; production HOLD.

Observed CI #97 full current-career/PWA job PASS; practical browser job still running at inspection, not yet validated. Extend existing Inbox bulletin to max seven actual stories across same three groups: retain domestic league/cup and current player spotlight; add one confirmed archived AI continental/world final (most recent recorded season, world-priority tie break, exact score/winner/penalties) and a foreign D1 champion from latest completed archived season (association rotated deterministically, not global ranking). No simulation invoked merely to produce news: read persisted continentalRecords/globalRecords and one archived league via C.leagueView. Add completed-season best points per match to club milestone if history exists; no invented dates, matches or individual statistics. International final opens exact region/edition/round in current Competition Center, foreign champion opens exact archived league, AI deal links to the exact visible last-12 exchange, milestone opens existing Club story. All existing commands remain, no new main page, no state writes or economy/engine/schema change. Home may prefer a confirmed international story from current season when priorities permit. Existing RO/EN and compact styles retained. Added actual UI navigation verification with a retained natural S10 archive prepared through the real current reader; compare source/season/score/winner, standings points, latest milestone and completed-season PPG, check AI route when source exists, career bytes unchanged and no invented records. New test has not yet run; if fixture lacks qualifying AI exchange, explicitly report coverage false. New CI, physical Android/Google UAT remain pending. PWA suffix news2, prior five asset hashes and signature checked and regenerated.

---

# CX-DESKTOP-01 — one Market command band and wider player lists
Date: 2026-12-14. Test only. Base cce31cfd16e26ebc0ec30b53ee83fc0f53a9717d; audited runtime 806100cd92d38562826067b99f5a1b341dbc574e. Production HOLD.

CI #96 exact responsive1 baseline PASS, 24/24 mobile workspace/list observations >=70%; desktop list-only Market 55–58%, Squad 68–69%. On split desktop list-first Market views, reuse the existing grouped Sections launcher in the toolbar, with actual selected category label and accessible name. Preserve all nine source buttons and commands, original modal ancestry, filters, budget/analysis/extra actions and section preference outside these views; non-list Market pages retain their direct rail. No duplicate buttons or new routes. Existing selected player pane stays visible and readable, target 20% of host (200–300px), original full profile opens via 44px action. Refined selected-player spacing. Focus restoration can find the newly rendered visible section source after a menu route switches from list-first to non-list. No change to mobile layout or touch minimum, engine, economic policy, career data, cloud or save schema.
Browser audit: baseline comparison and screenshots, measure list-only and union of visible list plus profile / workspace separately, gate >=70% combined on desktop and >=65% Market list-only / >=68% Squad list-only as minimum non-regression/improvement floors; report list-only 70% misses separately. Enforce previously observed 24 mobile >=70% cases, check 16 desktop list/pane measurements, all nine actual Market routes and original full profile in two desktop languages, no career writes, selected category label and non-overlap. Newly proposed assertions not executed here; CI and visual/physical UAT pending. PWA suffix desktop1, prior five asset hashes/signature checked and regenerated. No production change.

---

# CX-AUDIT-FINAL — responsive1 evidence and prioritized backlog
Date: 2026-12-14. Runtime 806100cd92d38562826067b99f5a1b341dbc574e. Test only, production HOLD.
CI #95 and #96 SUCCESS; 373 current + 19 legacy Node PASS, browser steps PASS, 16 cross-theme profiles, 79 PWA assets, exact Pages #49248032994 SUCCESS. Mobile list/workspace 24/24 >=70%, minimum 76%; desktop Market list 55–58% and squad 68–69%, useful profile area separate. Rule3 current core gates PASS; historical recovery excluded from universal certification. Source-reviewed qualitative maturity and explicit unresolved areas in [audit](docs/advanced-evolution-ii/AUDIT-CX-FINAL-RESPONSIVE1.md). Physical Android/actual OAuth/reconnect/transfer and owner release gates remain open. No runtime, asset, schema or cache change; docs-only commit. Next development: CX-DESKTOP-01, then progressed news coverage and targeted flow acceptance; physical continuity acceptance remains P0. 
---

# CX-RESPONSIVE-01 — content-first mobile and desktop
Date: 2026-12-14. Test only. Base 9aef8519a2da7751cc27b5dd09ebca5d55b0e3f6; production HOLD.

Observed CI #94 both jobs PASS (including 16 theme/device/language profiles). CI #95 full career/PWA job PASS; practical browser job still running at inspection. Changes: one Inbox toolbar containing existing briefing/news launchers and filters, no duplicate footer band; reduced panel padding; list-first short-landscape Market views share the 48px section launcher with the list toolbar, while other market views keep a narrower rail; desktop selected-player context constrained to 24% of available list host (200–320px); standalone landscape safe-area padding. Existing controls, dialogs, menu source actions, career, engine, finances and schema preserved. Expanded bounded browser audit to report actual visible list area relative to workspace, rows in view, workspace share and desktop context share; verifies Inbox toolbar and 44px controls, mobile resize without save changes, and emits explicit BELOW_TARGET/MET rather than claiming universal 70/30. The 70% threshold is observational for now; CI and measured new results remain pending. Only simulated Chromium coverage, not physical Android/installed-device certification. Regenerated PWA release with responsive1 suffix, five prior asset digests and signature verified. Production untouched.

---

# CX-IMMERSION-01 — Living Football World
Date: 2026-12-14. Test only. Base e0d0c02e0ba1bd40afc470aa4d9093d5eb746ec7; production HOLD.

Observed CI #93 both jobs PASS. CI #94 current-career and PWA job PASS and reported-short-dialogs including direct Campus route PASS; remaining practical UI steps pending at inspection. Added read-only football news derived from current save: most decisive recorded rival result in latest available league round; recent recorded cup result from retained career cup rounds; current squad spotlight ranked by recorded league goals then minutes (no invented match award); last identifiable recorded AI club exchange; latest existing club milestone with actual promotion/title/cup counters. No claim of live real-world news or coverage of every simulated foreign competition. Three groups, max five items; no empty news destination and no extra main Home tile. Home Inbox shows one compact headline only when no urgent action takes priority. News is reachable from existing Inbox and links to existing competition, player, market history and club screens. No RNG, new save schema, fake dates, news marked-read flags, engine or economic change. Retained all nine Home destinations and existing Inbox filters/read-state. Browser regression compares real simulated fixture and player statistics to persisted state, checks no career write from viewing or navigation, captures screenshots in RO/EN. Cup, transfer and milestone cases still need dedicated progressed-career coverage. PWA suffix immersion1; five prior asset hashes and prior signature verified, changed asset hashes regenerated. New CI, actual Android and production approval pending.

---

# CX-NAV-01 — three-group main menu and direct Home destinations
Date: 2026-12-14. Test only. Base 0525e01a2f30acc3337f85eab31d909342931275; production HOLD.

CI #93 observed full current-career and PWA job PASS and previously failing short-dialogs/landscape Home geometry step PASS; remaining practical UI job still running at inspection. New scope: mobile landscape >=620x270 main menu groups all eleven existing destinations in a three-column one-screen grid (Sport: Home, Match, Squad, Competitions; Club: Market, Finance, Club, Inbox; Administration: Export, Settings, Exit). No additional submenu, unchanged source buttons and commands, 44px controls and narrow/short fallback vertical scroll; arrow left/right follows adjacent group in grid. Home Campus opens existing interactive campus via read-only context; Market opens the existing club-player market instead of whichever subsection was last viewed. Preserve current career, settings, exports, desktop rail, and original navigation fallback. Updated landscape regression for all eleven visible, no overlap, group ordering, minimum target size and keyboard focus; short-dialog test checks direct campus and Back plus Market default. No game state, motor or save schema changes. PWA suffix nav1, verified six prior asset hashes and prior signature, regenerated changed hashes. New CI, physical Android and actual screenshot review pending. Rule 3 remains design target beyond these scoped routes, not certified for entire app.

---

# CX-VISUAL-01 — Game Identity and Home track correction
Date: 2026-12-14. Test only. Base 00a76196fb0760bdd28bd76ed729f523368a2205; production HOLD.

CI #91 passed both jobs. CI #92: full current-career and PWA regression PASS, Google/Drive mocks, recovery R22, growth, campus, navigation, landscape and cross-theme audit PASS. Only short-dialogs test failed: 812x310 hero 317x137.609 vs staff 156x75.688, height ratio 1.818 instead of required 1.9; prior 732x292 passed. Root UI issue: the optional priority panel selected content-sized Home rows. Fix reserves three equal first-screen tracks at landscape >=620px, optional real-priority panel below in existing scroll; original 1.9 width/height and all-nine-visible assertions remain. Added hero area-ratio evidence. Shared game identity: theme-aware stadium-inspired shell/header and navigation paint, preserved logo, focused action styling, existing match board/own standings emphasis, distinctive stadium/academy/staff SVG symbols, fixture pitch markings, finance shortfall and agenda attention indicators. No new UI bands, assets, invented data, or state writes. The eight existing theme palettes, R22/import, career/save engine, Google, commands and monetization are not modified. Added visual identity/section and icon assertions to retained browser tests. PWA suffix visual1-gridfix1; verified prior changed asset digests and signature and regenerated the five changed asset hashes. New CI, physical Android, screenshots, and measured 70/30 gate remain pending.

---

# CX-HOME-03 / CX-ENTRY-01 — hierarchy and MFW welcome polish
Date: 2026-12-14. Test only. Base 705b6f7db8b504e895d65a8e7918d114f12f3509; production HOLD.

Owner supplied two Soccer Manager landscape references and approved a distinct MFW visual direction. Replaced equal tiles at landscape >=620px with a 5-column 3-row hierarchy: match hero spans 2x2, league and inbox span two rows, market spans two columns; compact squad, finance, campus, academy and staff remain direct destinations. Portrait/narrow fallback remains. Larger MFW crests, green pitch visual, phase-specific match CTA, actual average squad OVR where player data exist; no fabricated numbers for unavailable opposition. League preview shows real top three only after a played fixture; actual persisted inbox events and actual latest confirmed club deals/watch count are bounded previews, with explicit no-data states. Existing actions, finance jump, delegation, priorities and save flow retained. Welcome polish uses existing MFW artwork, visible franchise label and visually distinct career cards; retains existing Google connection, preferences, all slots, restore and recovery controls rather than inventing unsupported game modes. No new assets, data schema, engine or monetization change. PWA release suffix homehero1-entry2; old hashes and signature checked before regenerating changed hashes. Added automated live preview and match hierarchy assertions, retained all nine tiles and screenshot evidence at multiple viewports. Browser CI, actual 70/30 measurement and physical Android remain to be verified. No production merge.

---

# CX-HOME-02 — Club Overview regression alignment
Date: 2026-12-14. Test only. Base 901ec6ebd09106ad43078a73e138074cc15eba0d; production HOLD.

CI #90: FR01 full current-career regression and PWA inventory passed. Dedicated Home browser checks passed for EN 732x292, RO 800x360, both 812x310 and 1366x768, including all nine visible tiles, live values and read-only navigation. Two existing practical UI scripts failed because they expected the removed nested match button and three-panel Home structure. This patch updates those scripts to the actual nine-tile contract, retaining existing career isolation, live finance/league/squad values, match navigation, delegation, due-date focus, and priority uniqueness checks. Adds assertions for all nine destinations, groups and conditional priority panel. No runtime, engine, world, PWA assets or save-schema changes. No change to production. Full CI on this commit and physical Android validation remain pending.

---

# CX-HOME-01 — Club Overview
Date: 2026-12-14. Test only. Base 694dfdbb7d586f9df7862083045a55e27b3ceb0c; production HOLD.

Owner identified Home as the second impression of the game; requested concise visibility into each important part of the club, not a match shortcut and empty priorities. Replaced the former three large panels with a 3x3 data-first dashboard in landscape. Sport: match context (including live/result/rest), league position/goal/recent form, squad availability/energy. Business: cash and estimated after-due or shortfall, real market window, manager agenda (actions and unread). Development: stadium capacity/supporters/projects, academy youth and promotions, occupied staff roles and delegation. Every tile is an existing read-only destination link. Actual priority actions remain reachable in a compact panel only when nonempty; original priority grouping and commands retained. No fictitious values or new state; missing legacy modules show unavailable or a destination. Header remains unchanged, 44px main touch minimum; nine data tiles target a single screen with mobile/desktop sizing. Rule 70/30 stays the design objective, not yet verified on physical Android. Added browser tests for nine visible tiles, live values, navigation without writes, screenshot evidence at both original mobile sizes, 812x310 and desktop. Existing Match Studio tests retained. New PWA release suffix homeclub1; asset digests and JS syntax verified. Browser validation pending. Production untouched.

---

# CX-MATCH-01 — explicit two-tap lineup replacement
Date: 2026-12-14. Test only. Base f930e90a76b8dcc8a07b54203eb6e5aa6b3a6d69; production HOLD.

Owner approved clearer selection: the roster title explicitly requests a starter, then names the replacement target; selected starter has gold focus; actionable, eligible replacement/swap rows show ⇄ and a distinct accent; non-actionable candidates are subdued. Existing OVR comparison now includes energy percentage-point and form differences; missing form remains unknown. Selecting another starter already on the pitch swaps positions only when the original native XI selector permits it. Selecting a reserve replaces one starter. Retained existing native selector change event, league/cup command and durable storage flow. Transient success feedback is derived from the committed XI on redraw; no new persistent data. No confirmation dialog, extra page, additional layout band or engine change. Retained 70/30 and 44px main touch controls. Added QA assertions for action affordances, metric deltas, actual two-tap reserve replacement, exact persisted XI, pitch redraw, success feedback and other-slot isolation. Existing 70/30 tests retained. Parent Match Studio published; its focused browser step passed at inspection. New release suffix swapcx1, syntax and PWA integrity checked; full CI and Android physical validation pending.

---

# CX-MATCH-01 — Match Studio visual refinement
Date: 2026-12-14. Test only. Base d3697e1022687fcd4db78471d10c2958c11d8a12; production HOLD.

Owner requested a more advanced design while retaining the 70/30 content budget and three direct tabs. Match Studio adds a vector pitch with goal/penalty areas and center markings, role-colored compact markers, selection and eligibility accents, alternating roster rows, energy gauges with explicit percentages, XI/reserve/unavailable labels and actual positional OVR deltas against the selected starter. Tactics retains the existing controls in a compact visual grid; Opponent highlights the real own/estimated comparison and puts the existing advice alongside it at suitable landscape widths. All sporting values remain authoritative; colors and the additional 90% energy display threshold are presentation only, not engine policy. No changes to saves, engine, player selection, commands, or monetization. Existing 48px command/navigation band and 44px main touch controls retained. Small pitch markers remain an alternative to the 44px roster rows.

Previous cx7030 publication succeeded; English area checks passed at 732x292, 812x310 and 1366x768. The focused browser job failed afterward because a test still looked for Opponent within the old body, after navigation moved into the header. Fixed that stale locator; kept all geometry and 70/30 assertions. Added assertions that energy bars, pitch marker IDs and positional rating deltas match the existing roster values. JS syntax and asset digests/signature verified. Browser validation of this new release (matchstudio1) and physical Android acceptance pending at commit. No production modification.

---
# CX-MATCH-01 — enforce MFW 70/30 content budget
Date: 2026-12-14. Test only. Base 757bee09c5824f218cf10b8bf76050e7263ee18a; production HOLD.

Owner reiterated the global rule: at least 70% of available workspace for primary content, at most 30% for controls/navigation (especially mobile landscape). Match Day now moves Team/Tactics/Opponent into the existing single 48px header band with Back, Play 2D, Simulate and MFW branding; touch controls remain 44px. The title remains accessible; the full brand is retained and can wrap in its allotted width. The pitch and squad table remain side by side, with the local team controls only above the pitch. No engine, save, command or selection rule changed. Added actual rendered area tests: visible pitch plus squad table including data headings, subtract visible clear-selection control; denominator is dialog usable area excluding safe padding. Require >=70% on both language/mobile fixtures, 812x310 and desktop 1366x768, and when comparing a selected starter. This verifies Match Day only; the rule remains a global MFW requirement, not a claim that every screen has been re-audited. Prior pitchfix1 full workflow and publication SUCCESS. New release suffix cx7030; asset digests and JS syntax checked, new browser and physical Android validation pending.

---

# CX-MATCH-01 — Horizontal pitch density correction
Date: 2026-12-14. Test only. Base 74a9a02e68bba7a5a65eee5f290e443fb8f7edc2; production HOLD.

Owner's Android screenshot 08:25 confirms direct tabs and roster are visible after layoutfix1, but the four stacked pitch rows overlap, OVR wraps, and GK is clipped. Prior focused short-dialog and full-career regression steps succeeded on layoutfix1. Match Day now reverses the existing position rows into four horizontal columns (GK, DEF, MID, FWD), uses compact single-line labels and OVR markers without duplicate energy, and retains full accessible marker names. The readiness data remains accessible through the compact XI energy button. The formation control, recommend XI and readiness control share a single 44px toolbar. Existing player table and selection commands are unchanged. Compact pitch markers are smaller than 44px to fit five players in a line; 44px roster rows provide the alternative interaction. No changes to engine or career schema. PWA suffix pitchfix1; hashes and JS syntax verified. Added geometry checks for eleven visible non-overlapping markers at prior mobile and desktop sizes. Full browser run and Android acceptance pending.

---

# CX-MATCH-01 layout hotfix — 14 December 2026
Test only. Base d5afed6841aabd46b335eff6238bb54f9e4bddd8; production HOLD.

Owner's physical Android screenshot shows three stretched tabs and missing pitch/roster. Prior focused browser step also failed; exact log unavailable while its job was running. Removed the generic section-grid class from Match Day and prevent generic detail regrouping. Dedicated bounded flex column: fixed 44px three-tab band, remaining body, independent roster scroll, actual pitch. Existing UI/data/actions unchanged. Added geometry checks for original short mobile sizes, 812x310 and desktop 1366x768, checking real row visibility rather than only DOM existence. PWA suffix layoutfix1, hashes and syntax checked. Full browser run and Android acceptance pending at commit. No production modification.

---

# CX-MATCH-01 — Direct match preparation and squad comparison
Date: 2026-12-14. Test only. Base 615976d15a1893636112ae71f8acf4e137a60ddd; production HOLD.

Owner requested a preparation workspace organized around manager decisions, including a visible player list to compare the starting XI. Existing Preparation action now opens a three-page Match Day workspace (Team / Tactics / Opponent), initially Team. The pitch and independently scrollable full roster show actual position, OVR, energy, form when recorded, XI/reserve/unavailable state. Select a starter on the pitch or list to compare the original eligible replacement options using role-adjusted OVR; choosing an option dispatches the same existing XI change handler, including cup commands. Full squad restores the unfiltered read-only view. Existing recommendation, formation and kickoff/simulation commands are reused. The previous ancillary career context is retained under optional Other career context; it has not been relocated or removed. Advanced tactics are collapsed by default.

No new engine, eligibility rule, career schema, stored tactical policy or premium feature. Match Day is the direct existing preparation dialog, not a reconstruction of the entire match screen. PWA suffix cxmatch1; parent asset digests and signature verified and regenerated; changed JS parsed. Existing real-browser suite now asserts three tabs, actual roster metrics, independent scrolling and read-only selection. Full CI and physical Android validation pending at commit time. Production unchanged.

---

# UAT hotfix — Google Drive landscape workspace
Date: 2026-12-13. Test only. Base 524312382c69443048594c0591791151e7c5dc78; production HOLD.

- Owner screenshot: connected Google account dialog used a generic two-column grid; the backups section was confined to half of the width and its actions were clipped at the bottom of short landscape screens.
- Scoped the native Google Drive dialog to an independent, bounded vertical scroll body with fixed header, full-width slot grid, side-by-side backup/list actions, compact account band and full-width long remote/compare results. Hidden controls remain hidden; touch actions retain at least 44 CSS pixels. Applies to both entry and career-panel dialog hosts. No OAuth, Drive API, import, save or engine logic changed.
- PWA release suffix driveux1; changed asset hashes and signature regenerated using the official block format, preserving the unchanged inventory and entry aliases.
- Existing mock Google browser suite now checks actual connected dialog geometry, scrolling reachability and header stability at 812x369 and 732x292. Browser/physical Android checks are not yet confirmed at commit time. No user account data in tests. Production unchanged.

---

# UAT hotfix — Restore exported R22 gzip careers
Date: 2026-12-13. Test only. Base f1e55912b2d4ad5b3cca15e643416e92ae9bf3ab; production HOLD.

- Owner reported that an R22 `.json.gz` export could not be selected in the current Restore career form. The picker filtered out gzip and the handler read compressed bytes as text. The decoded `MF177` format is also distinct from current career formats; decompression alone is not a conversion.
- Current restore now reads JSON/gzip backups with bounded decoding, identifies R22 exports, and explains the compatible recovery path without writing to current slots. An explicit Import R22 career link is visible before file selection. Current-career validation, representation choice, empty-slot protection and transactional persistence are retained.
- The recovery header exposes Import R22 beside Export R22 and Current MFW. The explicit `index.html?recovery=1&transfer=import` link opens the existing import preview once after historical slots and the writer are ready. File selection, destination choice and any occupied-slot replacement still require user actions. No uploaded file is carried in a URL or automatically stored.
- The supplied 60-season export passed the existing gzip decoder, MF177 parser and R22 validator. It is below the existing limits. No user save or attachment is included in this repository. Historical import still uses its existing migration routine; do not claim persisted bytes stay identical, or that R22 becomes a current-engine career.
- Extended the existing portable-import tests and U07 real-browser transition script. U07 checks JSON and gzip recognition, both stores unchanged before confirmation, explicit occupied-slot replacement, actual gzip import into a free historical slot, preservation of other careers, portrait controls and rollback.
- Local validation: `npm test` PASS (4 static groups and 373 current regression tests), including six focused portable-import tests; worker VM upgrade from exact f1e55912 PASS 11/11; modified JavaScript syntax, Python compile and `git diff --check` PASS. Both the original decoder/validator and the new file classifier accepted the supplied gzip. Local Chromium is unavailable in this workspace; the existing Test workflow runs the extended U07 in real Chromium, which must be checked on the exact new commit.
- Owner's final direction: continue building the current engine and world; do not recreate or migrate the R22 engine/world. Retain the playable historical recovery/import/export path for old careers. This repair does not convert them into current-engine careers. Do not silently clip, regenerate or drop historical data. Existing production HOLD and physical-device acceptance remain separate from this Test-only repair.

---

# UAT mobile UX — Correct identity acceptance navigation
Date: 2026-12-13. Test only. Base c3f6d81f1ca63d3e58b01ce7932acde60dec8c32; production HOLD.
- Exact CI #80 [run](https://github.com/bkm2026-web/manager-football-test/actions/runs/49158070376) completed with core SUCCESS: static 4/4, 369/369 current-career + 19/19 retained legacy tests (388/388), including the new durable cosmetic transaction. Practical browser job failed only in Owner landscape screenshots — match and academy, at line 536 waiting for ".r24112-identity-tile > .r24112-open:visible".
- Root cause in test navigation: identity is a rail action that the existing mobile Sections menu exposes while hiding the original rail control. The previous selector incorrectly required that source button to be visible. Use existing mfw_cx_navigation.section() with the actual identity source (assert one), which routes via the visible Sections menu when necessary. Do not force clicks, use synthetic game actions, skip the preview/cancel/save assertions or relax geometry/scroll checks.
- The script reached identity navigation after passing the EN iteration's finance touch-scroll and standings density/touch-scroll assertions; RO iteration and real identity UI save were not reached in this run. Other practical job steps passed. No Android physical validation claimed.
- Documentation and one test script only. Runtime, release signature, PWA inventory, monetisation, game data and production are unchanged. Re-run existing CI on exact new head to prove both language iterations including actual cosmetic save.

---

# UAT mobile UX — Identity, standings, finances
Date: 2026-12-13. Test only. Base 3c8f45a7dbf28996f97f8b196023888ba06555ad; production HOLD.
- Owner mobile screenshots: identity page was read-only; standings allocated too much height to controls; financial summary clipped below the visible area. CI #78 passed both jobs including actual portrait R22 export, rollback and regression. #79 branding still requires exact CI confirmation.
- Current careers with an existing identity gain Edit identity, live preview, Cancel and Save appearance. Edit badge text/shape/symbol, three colours, home/away patterns and base colours using existing renderer/enums. Owner authority, revision, validation and local storage transaction reused; isolated current command updates only existing color/identity fields and rev; bypasses sporting/economic advancement. No schema expansion, RNG, player/club-name, match, economy, or legacy R22 change. Visual edits enabled for Test evaluation only; no real payments, prices or entitlement changes. Explicit production release blocker: agree free/paid gating before production; historical current careers without identity keep prior behaviour.
- On short mobile landscape standings (640–1100px, <=500px tall), group all existing navigation and filters into one control band with independent table scroll and 44px button heights. Aim >=70% of competition center for content; actual rendered table and touch measurements in CI required. Desktop and non-standings views unchanged.
- Finance summary uses one scroll owner (pages body); content intrinsic height, no nested clipped summary. Detailed costs launcher now inside scrollable summary, rather than a fixed footer. Keep transactions/desktop pairing, existing detail dialog and actual model values.
- Extended existing tests: durable cosmetic edit/invalid payload/stale revision/isolation; mobile live preview/cancel/save and exact saved-state comparison; actual touch swipe finance and standings, content/table geometry, detail reachable. Existing economy test uses relocated launcher. Exact CI/browser/Android results pending. Verified old and new SHA-256 asset inventory, equal entry aliases, 64 versioned entry URLs, 79 cached assets; new signature 7629df068063bc7694b4f16d052d13c3ebc39159aacf2eae07303c4ee391b543.

---

# UAT hotfix — Canonical MFW name
Date: 2026-12-13. Test only. Base 7b92186176dece472152cd05762fa4486424be03. Owner exact spelling: **MFW - Manager Football World**.
- Unified installation manifest name/short_name, both HTML titles/application metadata, current UI brand constants, header/dialog/match marks, writer and offline messages, and accessible entry/rotation names. Retain the current large two-line welcome artwork and MFW logo. No app ID, scope, start URL, orientation policy, save format, engine, or account change.
- Inspected actual repository icon-192.png and icon-maskable-512.png visually: both already show MFW. Keep existing artwork and refresh version references with the release. Android launchers may retain a prior icon or truncate the long app label; physical refresh not certified. Never uninstall or clear site data to force update.
- Adjust existing branding assertions and performance probe to exact name. Verified base asset byte hashes, equal entry aliases, manifest fields, 64 versioned entry URLs, 79-entry inventory. New signature de12d9f19c4faeeedff0088b6aa6a33604b5b393fe91ed55b0526adaaa7a2e6c. New exact CI not yet executed.
- Remaining reported issues are separate: identity editor/monetization policy, competitions content target 70%, finance scrolling. Not addressed by this naming-only patch. Production HOLD; no production write.

---

# UAT hotfix — R22 portrait recovery and direct export
Date: 2026-12-13. Test only. Base 38a33006c10fd185c0df057f85959f401986fcfa; previous runtime passed CI #77. Owner reported installed R22 Recovery forced landscape despite the old portrait-oriented UI, making career export difficult. Production HOLD.
- Root cause: orientation was locked globally by both manifest orientation landscape and js/mf-landscape.js; recovery already removes mf-manager-only but still invoked the native portrait gate/landscape lock. Manifest now allows any orientation while retaining the same app id, start_url, scope, standalone display, and icons. Explicit recovery=1 bypasses the JS gate and attempts to unlock screen orientation on load/pageshow. Normal Advanced entry retains existing mandatory portrait blocking and landscape lock. This is a platform-level orientation policy adjustment, not permission to play Advanced in portrait.
- Add a direct bilingual Export R22 button alongside the existing Current MFW return in the active historical header or historical startup preferences bar. It invokes the existing legacy slot selector, file preparation, download/share flow via its existing delegated handler. Compact wrapping and scrollable portrait transfer modal; no automatic export, save conversion, new engine, Drive change, or change to normal current-career UI. Direct export remains available in landscape if a device retains old manifest orientation.
- Extend existing U07 rather than add suites: verify both buttons' bounds/44px targets desktop, mobile landscape and portrait, no R22 portrait gate, actual export button and JSON download in portrait, decode/validate downloaded career and compare identity/progress, assert current records unchanged, then return while portrait and require the current landscape-only gate until viewport rotates. Keep all original upgrade/rollback checks. Update manifest policy assertion. Physical installed PWA orientation updates can be delayed by platform; real Android retest needed. Never clear data or uninstall to force refresh.
- Verified previous asset byte hashes, generated 79 asset inventory, all 64 versioned entry URLs and 3 manifest icons; unchanged installation identity. New release suffix portrait1, worker signature e5740263de6ff9b005d94b7cc1c4096f1d80d399ef22323fd92c02128c363f69. Tests pending new exact CI. Prior 387/387 PASS applies to previous runtime, not this patch. Owner real Google connection evidence retained; backup/restore and production authorization still open.

---

# UAT — Real Google connection and final CI #77
Date: 2026-12-13. Test only. Production HOLD.
- Exact runtime e9cfaaeeaaa0b5a50241da277f2eaf3de8fc9c62: [CI #77](https://github.com/bkm2026-web/manager-football-test/actions/runs/49153076202) completed SUCCESS in both full regression/PWA and practical browser jobs, including U07, all growth, Rule of 3 and CX smoke steps. 368 current + 19 historical regression tests, 4/4 static groups, 79 PWA assets. Latest documentation-only head 9f96949a133f6f4713783cddbdab80c90cebb641 preserves the tested runtime.
- Owner supplied two real phone screenshots on 2026-12-13: Test-version landscape start page with Google connected indicator, occupied first career and two empty slots; Google Drive dialog displays account connected and Drive access confirmed. U04 actual connection/access happy path PASS by owner evidence. No account identifier, screenshot or credential stored in the repository. Exact served runtime/origin, OAuth denial and disconnect/reconnect not independently certified.
- Screenshot shows local career and selectable backup slots, not a confirmed uploaded Drive copy. Real backup, restore, compare and two-device transfer still NOT RUN in available evidence (U05); do not infer them from connected status. U02/U03 physical acceptance remains partial. Historical Drive recovery, full owner approval and other release gates remain open.
- Next: use a disposable career or independent export; on phone choose the occupied slot and Back up to Drive, verify a listed confirmed cloud copy. Then connect the same account on desktop, restore into an empty slot and check club/season/progress. Do not overwrite an existing career. Record actual results before proceeding to reverse transfer and occupied-slot comparison. Production observed unchanged da8f736fca4125d401db1f95a6c726768f345ab2.
- Documentation only; no runtime, Google settings, save schema or production changes.

---

# U07 — Local R22 continuity automated acceptance
Date: 2026-12-13. Exact audited runtime e9cfaaeeaaa0b5a50241da277f2eaf3de8fc9c62. Test only. Production HOLD.
- CI #77 [run](https://github.com/bkm2026-web/manager-football-test/actions/runs/49153076202): U07 exact R22 transition and rollback step SUCCESS, core job SUCCESS. The existing browser script completes actual exact pinned Prod R22 -> staged candidate, old save-byte retention, separate current founder career, historical recovery and export offline, visible return control and actual click, exact R22 rollback and offline restart. Desktop and 812x369 landscape return geometry passed by the same step. This is disposable Chromium loopback evidence, not actual user data, physical device, public HTTPS or Drive recovery.
- Core exact-head logs: 4/4 static groups, 368/368 current-career + 19/19 retained legacy tests, zero failures; 79 cached resources, official regeneration/staging, long-career and portable size gates succeeded. Browser job still running at this review; overall CI #77 not yet certified green.
- No automatic conversion between the two distinct career schemas. Historical recovery is a restricted compatibility route, not a second selectable current engine. Production head independently observed unchanged da8f736fca4125d401db1f95a6c726768f345ab2.
- U07 automated local continuity gate PASS; owner acceptance of the retention/export policy and historical Drive recovery remain open. No new runtime or test change in this documentation-only checkpoint.
## Next
Confirm final CI #77 and exact deployed Test release. Complete owner U02-U06/U08-U09, including actual Google consent, two-device backup/restore, physical Android/desktop/HTTPS and historical Drive recovery. Do not clear site data. Production HOLD until all required gates and explicit owner authorization. No additional feature work without an observed blocker or owner requirement.

---

# U07 — R22 recovery return control correction
Date: 2026-12-13. Test only. Base 1c65e7458dbbe6776cc53c60da8782f9615fb52e. Production HOLD.
- Exact CI #76 [run](https://github.com/bkm2026-web/manager-football-test/actions/runs/49152350671) completed: full core job SUCCESS (static 4/4, 368/368 current-career + 19/19 legacy, official PWA inventory and staging), practical job FAILURE solely at U07 return control. Actual browser log confirms four U07 stages passed: exact Prod R22 engine created a valid durable IndexedDB career and old-format fallback export; explicit service-worker update retained legacy storage bytes; real founder created a separate current career without touching R22; offline historical recovery opened the R22 career, exported valid state and left Advanced records unchanged. Return and rollback not reached.
- Root cause reproduced from log and source: return button was in .mf-language-bar, which css/mf-interface.css hides when the historical #top header is active. The DOM contained the button but Playwright timed out waiting for visibility. Move the single return action between the legacy preferences bar and active #top according to its hidden state, observe header changes, provide compact bilingual label, accessible name and 44px target. Existing confirmation, writer flush and navigation retained. No engine, save schema or cloud changes.
- Extended only the existing U07 return step: assert one real button in active header, visible and within desktop and 812x369 landscape viewport, then click and continue original rollback. New UI and rollback execution pending CI. No claim of physical-device validation.
- Verified base asset hashes and exact worker signature, all 64 versioned HTML refs, 3 manifest icon refs, identical entry aliases, regenerated 79-entry inventory. New release suffix r22-recovery-entry1-fix1-return1; signature f5949ed739f6b5ae9789de45528d8d92e5560e6b9205257e672dadb17ee3f4a2. Full exact new-head CI required.
## Next
Review U07 return, rollback and offline restart. If green, close automated R22 local continuity gate only; owner approval, historical Drive recovery, actual Google consent, two-device transfer, physical Android/desktop/HTTPS acceptance and production approval remain open. No production writes, no automatic conversion, no new branch.

---

# U07 — R22 transition rehearsal and PWA manifest correction
Date: 2026-12-13. Test only. Base 58b72de23936b219ac15501d539c2c189788780d. Production HOLD.
- CI #75 [run](https://github.com/bkm2026-web/manager-football-test/actions/runs/49151921115): core job failed at static resource validation before current-career tests, because all three manifest icon URLs still referred to UAT13. Other static groups (startup, JS syntax, 79 cache digests) passed; 19 retained legacy tests passed. Browser job remained in progress at review. This is a regression introduced in the previous release bump, not an engine failure.
- Corrected version coherence in index/start, manifest and generated worker. New immutable release suffix r22-recovery-entry1-fix1 avoids reusing an existing release identifier with different manifest bytes. Verified all three icon version references, all HTML version query strings, identical aliases, unchanged other manifest fields and SHA-256 base/updated inventory (79 assets; signature f40f1ce464d00a3ccb8d0f316ea3db5bb0559d0ae71ff1bcbd7f02944d10bdbc). No engine, save schema, recovery logic, payments or production changes.
- Added one focused browser rehearsal to the existing Advanced CI practical job, using the exact pinned public Prod R22 commit da8f736fca4125d401db1f95a6c726768f345ab2 and the current 83-file staging builder. It creates a disposable old career via the real R22 engine, confirms IndexedDB and a valid exported legacy fallback, exercises the explicit old-worker update, checks old bytes before recovery, creates a new current career via the founder, opens recovery offline, checks old identity/progress and legacy export, returns via the real button, rehearses exact source rollback and offline restart. Checks current DB digests for isolation. All results pending actual execution; no local clone because container network access unavailable.
- The old boot can rewrite its selected historical record during load; exact byte preservation is asserted before explicit recovery, not after historical migration. Fallback slot is a valid old-format fixture, not a forced quota failure. No real Drive account or historical Drive snapshot recovery test, actual device/HTTPS certification or automatic conversion. Final compatibility/recovery policy remains owner decision.
## Next
Inspect new exact CI and the U07 report; fix observed failures only. Finish historical Drive and physical Google/device acceptance; production remains HOLD until FR04G U01-U09 and explicit owner approval.

---

# R22 continuity — explicit recovery entry (U07, partial)
Date: 2026-12-13. Test only. Base 8a7813666b742daae5f3cf88cdff49017d745497. Production HOLD.
- Exact UAT14 CI run [74](https://github.com/bkm2026-web/manager-football-test/actions/runs/49149836368) completed SUCCESS; both practical browser and full regression/PWA inventory jobs succeeded. Prod observed unchanged at da8f736fca4125d401db1f95a6c726768f345ab2.
- Conservative continuity option implemented for evaluation: existing entry help renamed Saves & recovery (RO/EN); explicit R22 help section is available even when no historical local slot is visible (cloud-only users). It explains separate save formats, no automatic conversion, backup/export and existing historical-load side effects. Link navigates to the already-existing recovery=1 path in the same tab. Historical recovery gets a return-to-current button with explicit confirmation and writer flush when available. No engine, save schema, cloud logic, permissions, production, payments or automatic conversion changes. Not a second selectable current engine.
- Browser regression added: help/link visible in RO and EN, correct route, no changes to current slots or historical local keys during inspection. Historical boot/return, real R22 IndexedDB and Drive data, exact same-origin upgrade and rollback are NOT yet proven. The old engine's boot can call migrate/save; preserve an independent R22 export before upgrade. Owner has not approved the final continuity policy or production deployment.
- Verified exact base asset hashes and base worker signature, identical entry aliases, new SHA-256 inventory of 79 resources; signature 8bcc3e10a2bcf8b462e856978cb656283e401fa4fe602f9b30a0305ef2dcaf55. Full exact new-head CI required; no physical/browser execution claimed in this patch.
## Next
Rehearse exact Prod R22 -> staged candidate on one isolated origin using disposable R22 saves (including IndexedDB/fallback and old Drive fixture); verify byte retention before explicit recovery, old export, current slot isolation, return, offline and rollback. Validate actual Google consent and desktop/Android transfer and owner-device UAT. Keep production HOLD until FR04G U01-U09 and owner approval. Do not clear site data.

---

# UAT14 — Integrated Acceptance / release gate

Date: 2026-12-13. Audited runtime: 8b7e566aa2cd53b6963d0424ba4d013090b7470d (UAT13), branch Test, repository bkm2026-web/manager-football-test. **Production HOLD.** UAT14 changes a browser assertion and handover only; runtime, worker, engine, save schema and production unchanged. No new branch or feature.

## Verified evidence
- UAT12 CI run [72](https://github.com/bkm2026-web/manager-football-test/actions/runs/49148948271) completed SUCCESS in both jobs. Current-career regression 367/367, retained legacy club regressions 19/19. Exact replay of historical global cup, late sponsor signing, automatic Basic and renewal at rollover all PASS. Official worker regeneration matched; 79 cached resources. Long-career read-only performance, portable and Drive size audits, local staging allowlist generation all PASS.
- UAT12 browser job passed: mocked Google OAuth and Drive actual UI, independent browser-profile transfer, installation/persistent storage, actual loopback service-worker offline and update gate, long-career mobile/desktop browser performance, campus, short dialogs, new/progressed career, scouting, medical, stadium services, campus/sporting/commercial Rule of 3, landscape match and academy, bounded cross-theme smoke. Not real account consent, hardware or live HTTPS certification.
- UAT13 CI [73](https://github.com/bkm2026-web/manager-football-test/actions/runs/49149283707): regression job SUCCESS, 368/368 current-career + 19/19 retained legacy tests (387 total, zero failures). Dashboard priority and sponsor rollover tests PASS. Browser job still running at review. Do not treat UAT12 browser evidence as final-head CI.
- Additional direct UAT13 probe on exact repository modules: created ROU seed 42, exercised fresh, live, full report and next round. Extracted actual dashboard renderer and briefing used real model/engine; presentation helpers stubbed. All eight phase/language combinations passed three-section count, max-three priorities, rank, phase, after-due cash and shortfall against model, byte-identical packed state after reads. Fresh/live rank null; report/next rank 6. Cash after due 25593/25853/26353/26353 EUR respectively. Basic sponsor auto-signed at kickoff, not on initial page visit. Not browser geometry.
- Corrected UAT13 browser assertion to accept empty rank attribute only when authoritative rank is null; all other numerical comparisons retained. Fresh career rank null was reproduced on actual engine, and renderer shows unranked rather than fake position. New regression run needed. No runtime change or PWA rehash required.
- Current PWA signature 57a6aa514b9ea0272ee6e58d72683b6bad843dccb43be4d075d6034c31f7054c (79 resources). Production observed unchanged during previous UAT14 review at da8f736fca4125d401db1f95a6c726768f345ab2, Prod/R22; no production writes. Exact public served bytes not verified.

## Consolidated gate (reference HANDOVER-FR04G U01–U09)
| Area | State |
| --- | --- |
| Exact final candidate automated CI | OPEN: final UAT14 run needed |
| Current/legacy engine and sponsor regressions | PASS at UAT13; final CI required |
| Google entry and backup/restore | Mock PASS; real Google account/consent/origins/Drive OPEN |
| Independent profile transfer and save integrity | Browser PASS at UAT12; actual desktop–Android roundtrip OPEN |
| PWA offline/update/persistent storage | Loopback/browser PASS; actual Test HTTPS install/restart OPEN |
| Mobile and desktop UX | Bounded browser PASS at UAT12; exact UAT14 and owner hardware acceptance OPEN |
| R22 -> current transition | BLOCKER: no proven automatic conversion. Decide explicit legacy retention/export/recovery vs verified conversion; rehearse exact release with disposable R22 saves and clear returning-user instructions |
| Production package/rollback | OPEN: freeze approved exact candidate; regenerate staging allowlist, preserve CNAME, back up Prod and rehearse rollback without deleting browser data |
| Owner approval/privacy | OPEN: explicit approval only, actual Google settings and current Drive deletion limitation review |

## Next (no speculative milestone)
1. Confirm both jobs on UAT14 exact HEAD and correct only actual failures.
2. Resolve R22 continuity before production. Existing recovery mode is historical, not a second selectable current engine. Do not promise conversion or silently discard R22 careers.
3. Owner device UAT on Test: install and launch, optional real Google sign-in, create/advance disposable career, backup on desktop then restore on Android and return a newer revision; verify untouched slots and logout/denial. Check landscape, scrolling, dashboard, player comparison, sponsor, finance and calendar. Never clear site data.
4. Production remains HOLD until exact final CI, real device/Google/legacy transition and owner authorization. Follow HANDOVER-FR04G package and rollback protocol. No changes to DNS, production, payments or OAuth configuration.

---

# UAT13 — Dashboard Experience

Base 6326d508cc7404a72202f50f295512abd0da58a4; Test only, production HOLD.

- Three existing areas retained: next match or current match/result, actionable priorities, club status. Desktop wide layout three columns; landscape mobile keeps two-column arrangement. Existing links and navigation retained; no additional cards.
- Prioritize finance, availability and contracts (contracts before availability at completed season), manual training, optional sponsor. At most three actions. Routine transfer-window and cup-result topics remain in briefing, delegated training remains visible via briefing/delegation. Count reflects actionable topics; other topic count on all-updates link. No message read mutations, automatic actions or new persistence.
- Finance summary shows estimated cash after next due, due date, obligations and deficit; current cash remains in header. All values from existing read models. Three status rows: rank/points, available squad, after-due cash. RO/EN.
- Extracted helpers verified priority grouping/order, exclusion of routine and delegated topics, no mutation, covered/exact/deficit/null cash and JS syntax. Added actual-browser comparisons against six saved-state values and existing navigation/geometry checks, plus node regression. CI and physical device checks pending. UAT12 run 72 was still running when inspected. PWA inventory 79 resources; signature 57a6aa514b9ea0272ee6e58d72683b6bad843dccb43be4d075d6034c31f7054c.

Next UAT14 integrated UAT: verify CI, fix failures before production consideration, test rollover, sponsor renewal, real device landscape and user workflows; do not merge or deploy production without explicit decision. Keep one engine, three levels, existing Test branch. Do not clear local storage.

---

# UAT12 — Financial Experience + UAT11 regression correction

Base d415faadecc98af421de7b3fb8270280265ff5e1; Test only, production HOLD.

- Cash, estimated season-end cash, arrears, next due date, income, obligations, post-due cash and actual shortfall prioritized. Remaining receipts/costs and peak projected deficit displayed directly, full canonical forecast expandable. Recurring breakdown expandable, original full financial detail and ledger retained. No new economic formulas, save fields, currency logic or match engine. Forecast conditional on signed sponsor and existing contracts; no forecast invented for legacy career. RO/EN.
- UAT11 CI run 71 completed: browser job success; core 364 pass, 2 fail: historical global cup exact replay and deliberately unsigned late-signing commercial test. Corrected policy to automatic Basic on league start/bye or opening national Super Cup only; post-league historical cup replay remains unchanged. Late-signing regression now constructs a historically unsigned state using historical command before testing the same commercial assertions. Added rollover renewal test. These fixes require CI confirmation, not claimed PASS. UAT09/10 CI success.
- Extracted real UI renderer passed ten numeric metrics in RO/EN including negative closing, peak deficit, zero post-due cash, missing forecast and single forecast instance; JS syntax parsed. Browser regression compares ten values against actual saved state and verifies no mutations. Physical devices and full CI pending. PWA inventory 79 resources, signature f01d0f5338713e02648f3b474fdec2841e18884b9da8d24b0cd93d43e52244c5.

Next UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels, existing Test branch. Do not deploy production or clear local storage.

---

# UAT11 — Sponsors Experience

Base 38a9fce17832756b8d02a1bf4dee21efd1b2d4df. Test only; production HOLD.

- Three existing commercial offers displayed side by side where space permits, with fixed rate, variable bonus, remaining fixed revenue, conditional scenario, actual receipts and signing buttons. No changed commercial amounts; compact layout, RO/EN, disabled reason, 44px signing controls. Existing estimates and histories retained.
- Current-career sporting command signs the existing Basic/local contract on first kick-off (league or cup) or bye if no sponsor exists. Same private state transaction and revision; no duplicate, no retroactive income; previous contracts/financial entries remain intact. Manual choice overrides fallback; manual signing also allowed before national Super Cup without unlocking other club actions. Raw historical command retains previous automatic-signing behaviour (none). No new save fields or match-engine changes. Existing unsigned mid-season careers adopt on the next eligible action, not at load. No automatic retroactive reimbursement. No automatic contract replacement.
- Exact base asset hashes and PWA signature checked; new JS syntax parsed. Real source modules executed in isolated JS: automatic Basic, 3 manual choices, one revision, save roundtrip, historical command unchanged, later signing from day 36, receipt €262 on day 60, receipts only after signing, preserved earlier ledger, no duplicates. Dedicated Node and browser regressions added; full CI, rollover/Super Cup acceptance, Android/desktop layout pending. Inventory 79 assets, signature 324b6767e7dd6565f1fc6c17dd4c649ad738208a0412ab888ac556d2658bafb0.
- UAT09 CI success; UAT10 CI 70 in progress at preparation.

Next UAT12 finance, UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels, existing Test branch. Do not deploy production or clear local storage.

---

# UAT10 — Player Comparison

Base cc8daf7bb9f50ac75fac9ded53ecba3813a467e9. Test only; production HOLD.

- Squad selector uses denser 32px minimum rows on mobile (36px desktop), responsive columns where space permits, full names/positions/OVR and its own scroll. Market watch comparison is unchanged.
- Empty state explains the next action. One selection shows actual player metrics, two/three use the same comparative table. Existing maximum of three, removal, disabled state, real statistics, and read-only behaviour preserved.
- RO/EN, existing details for league/contract/attributes, and unavailable values retained. No engine, save schema, authentication or production changes.
- Verified exact base asset hashes and signature, JS syntax, synthetic renderer for 0/1/2/3 records in both languages including zero, missing and escaped values. Existing browser regression now checks empty state, one-player OVR against save, max three, removal to zero, and byte-identical save. Browser execution and physical mobile/desktop acceptance pending CI. PWA inventory 79 assets; signature f3cf048517ba617be15f11ef592e85819c3ed63a974bd2b991b2744ebbaaf925.
- UAT09 CI run 69 was in progress at preparation.

Next: UAT11 sponsors, UAT12 finance, UAT13 dashboard, UAT14 integrated UAT. Keep one engine, three levels and existing Test branch. Do not deploy production or clear local storage.

---

# UAT09 — Season rollover report

Test only; production HOLD. Base 2c12ac1e90b0096ab9f140717ea6ac076b8eaf20.
Four actual counters (improved, declined, expired, replacements/signings); three expandable sections (OVR development, expired contracts and replacements, retirements and signings). Recorded events shown once; growth ordered by absolute change. No estimates or engine/save changes. Report remains visible in round zero, as before. Renderer syntax and synthetic example checked; actual season regression added but execution pending CI. PWA inventory updated: 79 assets, signature d3e21f438eb1e78fefad398b6045b063f13208758fa5e971b88f33767cda565d.
UAT07 CI 67 passed both jobs; UAT08 CI 68 regression passed, browser job still running at last check. Physical device validation remains open.
Next UAT10 comparison, UAT11 sponsors, UAT12 finance, UAT13 dashboard, UAT14 integrated UAT.

---

# UAT08 — Team preparation and delegation

Base 12622d410634ee568973987499db9f65d0a70d15. Test only; production HOLD.

- Preparation shows four actual squad metrics: cohesion, average morale, match sharpness, and count of players below 60% energy. Unavailable legacy metrics use a dash, not invented values.
- Training focus and team intensity share a compact row, followed by the existing seven-day calendar and three presets. Optional rules, expiry and wages are grouped in details.
- Manager tools prioritize the existing two delegateable responsibilities: starting XI and collective training. The captain and recommendation remain accessible. Disabled management controls have contextual explanations.
- Existing commands, sporting calculations and save schema unchanged. Manual/mixed/auto delegation semantics retained.
- Browser regression extended to compare the rendered KPIs and delegation state with the actual saved career. JavaScript syntax checked; PWA inventory regenerated (79 assets; signature 6218287af871fa30ce11890ff3b0e06fa73f9130756ab006e371b10408f23bf0).
- AUTH1/UAT03–06 CI run 66 passed both jobs. UAT07 CI run 67 passed the full regression and inventory job; browser job still running at preparation. UAT08 CI not yet executed at preparation. Physical Android/desktop validation remains open.

Next: UAT09 season rollover (development, expired contracts and replacements from real season report); UAT10 comparison; UAT11 sponsors; UAT12 finance; UAT13 dashboard; UAT14 integrated UAT. Keep one engine, three levels and existing Test branch.

---

# UAT07 — Layout and installation branding
Base 7a3acffa404aaf5540ceaebc4888583fc7f0cb8e. Test only; production HOLD.
Full name and short_name: MFW- Manager Football World. HTML title, application-name and Apple title aligned. PWA identity, scope, start URL and icons retained; OS may truncate launcher label.
Detail navigation narrower on landscape; header and content bounded separately. Deliberate detail switches reset the outer scroll; independent roster and table scroll retained. Existing short-dialog regression extended; branding assertions added. JS syntax and PWA inventory (79 assets) checked. CI and physical installation not yet validated.
Next: UAT08 team preparation and delegation; UAT09 season rollover; UAT10 comparison; UAT11 sponsors; UAT12 finance; UAT13 dashboard; UAT14 integrated UAT. No engine or save schema changes.

---

# AUTH1 / UAT03–06 — 13 decembrie 2026

# AUTH1 / UAT03–06 — Android feedback, 13 December 2026

Base dd5dd93a98f441298a1d3d4718b4a408dd2ccbff. Test only. Production HOLD. Previous CI #65 failed two browser checks targeting the removed campus rail; both selectors updated to exercise the existing staff actions directly.

- AUTH1: optional remembered Google email, user-triggered reconnect with login hint and account mismatch rejection; no persisted bearer token. Real persistent OAuth requires backend. No automatic backup or reconciliation.
- UAT03: direct three-slot career buttons; single occupied slot preselected. Existing backup/restore guards unchanged.
- UAT04: compact facility comparison, cost and timing facts; UAT06: explicit reasons for blocked investments. Full disabled-control audit still pending.
- UAT05: current cup screen reuses bracket renderer with actual recorded results and confirmed draw; rules collapsible. No fabricated results.
- PWA inventory regenerated: 79 assets, signature 5cf8da58cec96ba3b245fdc1167d0383fdb04564cc0af72a3533d29fccb16dab. Syntax checked for changed JS and worker. Browser and Node regression execution pending CI; actual Android and live Google reconnection pending.
- No changes to engine or save schema.

## Next milestones from owner Android screenshots
UAT07: shared header/scroll containment and narrow collapsible section navigation; prevent clipped first and last content.
UAT08: team preparation KPI strip, weekly programme and existing delegation controls, explicit locked reasons.
UAT09: season rollover summary and compact categorization of actual progression/expiry/replacements.
UAT10: player comparison list density and useful initial empty state.
UAT11: three comparable sponsor offers, real amounts and disabled reasons; verify sponsor obligation separately.
UAT12: due date, recurring costs and projected season closing cash, compact summaries and collapsible explanations.
UAT13: dashboard immediate actions and club status; preserve real focus and scroll.
UAT14: integrated Android and desktop UAT. Keep rule of three; no new engine, no new branch.

Resume from Test HEAD, inspect CI before expanding scope. Never clear site data or deploy production without approval.

---

# APPNAME1 — PWA installation branding · 13 decembrie 2026

Denumirea completă cerută de owner: `MFW- Manager Football World`; `short_name` rămâne `MFW`. Manifest, title și Apple web app title aliniate. Cele patru iconuri din Test sunt deja MFW și rămân identice. ID/scope/start URL, orientare, motor și salvări neschimbate. Inventar PWA regenerat, 79 resurse, semnătură 1234e9caae22ee12fc5a4696d7bb8ead8d117062c64bc5463d2c33c5c1c337b2. SHA-256 bază, alias HTML, manifest și sintaxă worker: verificate. CI și actualizarea iconului pe Android real rămân neconfirmate; Prod R22 nemodificat. Nu șterge datele aplicației; exportă cariera înainte de orice reinstalare.

---
# UAT02 — Campus Experience · 13 decembrie 2026

Campus: un singur control nativ pentru Proiecte și Personal, fără rail duplicat; lista celor patru facilități rămâne accesibilă, imaginea primește înălțimea disponibilă. Regula de 3, costuri, personal, investiții și motor neschimbate. CI UAT01: success; UAT02 CI și verificare fizică pending. [HANDOVER-UAT02](docs/advanced-evolution-ii/HANDOVER-UAT02.md). Producția HOLD.

---
# UAT01 — Android landscape owner feedback · 13 decembrie 2026

Selector competiții 2 coloane și acțiuni alăturate; U20 clasament compact cu numele clubului și header fix; My Club și Campus densitate redusă fără acțiuni eliminate. Google: captură cont conectat, backup/restore real încă neconfirmate. [HANDOVER-UAT01](docs/advanced-evolution-ii/HANDOVER-UAT01.md). CI și retest fizic pending; producția HOLD.

---
# FR04G — Production Readiness · 13 decembrie 2026

Audit FR04 A–G parcurs; Test separat de Prod R22, comparație 83 fișiere runtime (29 identice/19 schimbate/35 noi înainte de corecția politicilor). Corectate descrierile RO/EN ale Google Drive: cariera curentă are backup/restore manual, fără auto-sync/pruning/delete; modul istoric separat. HOLD: CI final, acceptare Android/Google real, tranziția R22→candidat și acord explicit proprietar. [HANDOVER-FR04G](docs/advanced-evolution-ii/HANDOVER-FR04G.md) conține gate U01–U09, pachet și rollback. Fără modificări de engine sau producție.

---

# FR04F — Security & Save Integrity · 13 decembrie 2026

Recuperarea locală confirmă clubul, ziua și revizia copiei anterioare; plan unic verifică exact ambele copii în tranzacție. Cazul schimbării copiei anterioare cu aceeași copie curentă este respins. Test izolat PASS; CI FR04D–E verde, CI nou și dispozitive reale de confirmat. [HANDOVER-FR04F](docs/advanced-evolution-ii/HANDOVER-FR04F.md). Producția HOLD.

---

# FR04D–E — Engine audit & Performance/PWA · 13 decembrie 2026

FR04D: documentat auditul anterior (85 sezoane istorice + 2 noi pereche AND; 11→20 puncte, loc 8→5, zero restanțe; fără schimbarea formulelor). FR04E: CI FR04C integral verde (361+19 teste), 79 resurse PWA, 83 fișiere staging/5.588.082 B, offline/update și benchmark Chromium 25 sezoane PASS; 50 sezoane fixture 9.281.699 B standard/2.480.980 B compact. Raportul existent va afișa și metricile profilurilor în logurile CI, fără test nou. Google real și dispozitiv fizic rămân de validat. [FR04D](docs/advanced-evolution-ii/HANDOVER-FR04D.md) · [FR04E](docs/advanced-evolution-ii/HANDOVER-FR04E.md). Fără modificări runtime; producția HOLD.

---

# FR04C — Google Drive continuity · 13 decembrie 2026

Izolate copiile cu metadate nevalide, fără blocarea copiilor valide și fără ștergeri; avertisment RO/EN și identificare prin slot/data-ora UTC. Protecțiile de integritate și reconciliere manuală păstrate. FR03C.1 și FR04A CI verde; noul test mock a trecut, CI nou și Google real rămân de confirmat. [HANDOVER-FR04C](docs/advanced-evolution-ii/HANDOVER-FR04C.md). Producția HOLD.

---

# FR04B — List density and position · 13 decembrie 2026

Lot/Transferuri: eliminat spațiul redundant dintre rânduri și separat scroll-ul pe filtre/ordonări, inclusiv orizontal; îmbunătățit auditul CX existent pentru măsurători reale. Testul funcției de scroll a trecut pe sursa exactă; CI și verificarea vizuală rămân de confirmat. Detalii: [HANDOVER-FR04B](docs/advanced-evolution-ii/HANDOVER-FR04B.md). Producția HOLD.

---

# FR04A — Functional audit, pass 1 · 13 decembrie 2026

Audit static pe baza ae8ac16: 77 comenzi carieră (inclusiv 7 expresii dinamice) și 17 comenzi Competition Center cu ramuri de dispatch identificate. Consolidat testul FR01B existent; fără schimbări runtime. CI 4b8483b verde; CI FR03C.1 și noul commit rămân de confirmat. Detalii și limite: [HANDOVER-FR04A](docs/advanced-evolution-ii/HANDOVER-FR04A.md). Producția HOLD.

---

# Campus2 — Test, 13 decembrie 2026

Facilități ancorate pe imaginea completă, niveluri și proiecte reale, acces la personal și revenire corectă în dialoguri. Runtime `39aaed2`: Campus2 8/8 profiluri, audit comun CX5 16/16, Node selectat 83/83, static 4/4 și PWA 78 resurse — toate PASS. [CI complet verde](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112924327). Documentația finală nu modifică runtime-ul testat. Detalii, capturi și limite: [HANDOVER-CAMPUS2](docs/advanced-evolution-ii/HANDOVER-CAMPUS2.md). Producția rămâne HOLD.

---

# R25.10.36 · Pass 3 — Meniuri Secțiuni

Patch UI pentru ramura `Test` din `bkm2026-web/manager-football-test`, peste Pass 2 (`49d4e69`). Am adaptat cele două resurse din pachetul de instalare ca să folosească marcaje explicite în meniurile reale ale carierei. Dialogurile existente păstrează destinațiile, filtrarea și revenirea focusului. Clasamentul păstrează cele zece coloane și derularea locală. Intrările `index.html` și `start.html` folosesc același inventar PWA. Advanced OPEN · release HOLD pentru producție.

Au trecut `npm test`, 12 configurații din pachetul original, 144 de scenarii în Chromium pentru meniurile jocului și 11 verificări ale service workerului în VM. Actualizarea dintre cele două versiuni a păstrat cariera de probă S10 în IndexedDB, cu export JSON identic înainte și după. Meniul Finanțe s-a deschis din aceeași carieră după reîncărcare offline pe localhost. Verificarea fizică Android rămâne deschisă.

Pentru verificare, rulează `npm run pwa:generate`, `npm test` și `python3 scripts/check-r25-10-36-pass3.py . /tmp/mfw-pass3-qa`. Poți inspecta marcajele cu `MFWUiDensityPass3.status()` și dezactiva stilurile în sesiunea curentă cu `MFWUiDensityPass3.disable()`. Pentru revenirea site-ului, inversează commitul Pass 3 și regenerează inventarul cu un identificator PWA nou. Datele locale ale carierelor se păstrează la actualizare și revenire.

---

# R25.10.36 · Pass 2 — Competiții

Candidatul local pornește din `b45f23d`, versiunea R25.10.36 publicată pe ramura `Test`. Interfața folosește datele, temele și acțiunile existente din carieră. Modificările PWA au identificatorul `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-pass2`.

`npm test` a trecut. Matricea Chromium a trecut 1.024 verificări în opt teme, RO/EN și opt dimensiuni. Pentru aceeași etapă cu șase meciuri, la 732 × 292 se văd cinci integral, față de patru în R25.10.36. Proba de previzualizare a redeschis offline o carieră de test. Testul vechi `npm run test:browser` a reprodus eroarea de comparare a salvărilor documentată în [logul R25.10.36](docs/r25-10-36-qa/legacy-nav-candidate.log).

Pentru reproducere, rulează `npm run pwa:generate`, `npm test` și `python3 scripts/check-r25-10-36-ui.py . /tmp/mfw-pass2-qa`. Matricea verifică meciurile vizibile la 732 × 292, filele la lățimile de referință, zonele tactile și accesul cu tastatura la clasament.

---

# R25.10.36 — Interfață adaptivă pentru carieră

Candidat local peste f24f93c din bkm2026-web/manager-football-test, ramura Test. Interfața folosește navigare jos în portret, rail compact pe două coloane în landscape scund și afișează patru meciuri complete la 732 × 292. Actualizarea nativă .35 → .36 și recuperarea au trecut în Chromium local.

Advanced OPEN · release HOLD. Pentru acceptarea completă sunt necesare arhiva exactă .34, testarea pe Android/HTTPS și aprobarea proprietarului. Păstrează exporturile JSON și datele browserului. Raport, matrice, capturi și loguri în docs/r25-10-36-release.md și docs/r25-10-36-qa/.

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

# Predare R25.10.3.2 — Advanced UI/UX Redesign

**Implementare cumulativă; candidat nepublicat.** Bază: R25.10.3.1, SHA-256 `43c2ab5ed35d0ad9ac4c650743fd60c6c2880a2555d2d9ea2572094d3ac2cc4d`, 1.935 fișiere în arhiva sursă. Versiunea curentă păstrează istoricul, cele trei sloturi, Advanced implicit, opt teme, RO/EN, șase monede, orientarea landscape obligatorie și imaginea Campus.

## Ce s-a implementat

- Start compact: identitatea vizuală existentă, trei cariere și setări globale, cu etichete scurte pentru continuare, administrare, creare și restaurare.
- Administrare compactă: identitate și indicatori în antet, patru acțiuni principale, subpagini pentru stocare, inventarul Advanced și restaurare.
- Navigare reutilizabilă: meniu lateral global și meniuri interioare retractabile, pictograme cu etichete sau numai pictograme; conținutul folosește lățimea eliberată.
- Profiluri, filtre, detalii financiare, pregătirea meciului și Campus: secțiuni selectabile cu comenzile și nodurile originale păstrate.
- Selectoare globale tematice pentru limbă, monedă și toate cele opt interfețe; select-urile originale rămân sursa valorii și a handler-elor de schimbare.

## Puncte de integrare

`js/r25-ui-workspace.js` expune `MFWWorkspace.career`, `enhance`, `reveal` și `reset`. Preferința `mf.interface.sidebar.v1` are valorile `collapsed` și `expanded`; în lipsa unei preferințe, meniul este restrâns la lățimi de cel mult 900 px. Această cheie este independentă de cariere. Selecția subpaginii se păstrează în memorie la reafișare și se resetează la deschiderea/închiderea carierei. `reveal` face vizibilă pagina părinte înainte de deschiderea unui context intern.

`js/r25-manage-workspace.js` generează numai prezentarea administrării. Comenzile `export`, `restart`, `delete`, `storage-standard` și `storage-compact` continuă să folosească handler-ele existente. Copiile deteriorate și importul în slotul gol rămân în fluxurile de recuperare originale.

`js/r25-start-workspace.js` compactează intrarea și adaugă proxy-uri tematice pentru selectoarele globale. Schimbările trec prin evenimentele `input`/`change` ale controalelor sursă; selectarea valorii deja active nu emite o schimbare suplimentară. Dialogul restabilește focusul și se închide cu Escape. Cele trei module au foi CSS separate, încărcate după stilurile istorice.

## Dovezi și limite

Verificarea finală `npm test`, după regenerarea inventarului PWA și ultimele corecții runtime, a încheiat **165/165** teste funcționale și **4/4** grupe statice; jurnalul este `docs/r25-10-3-2-qa/npm-test.log`. Raportul principal `docs/r25-10-3-2-qa/ui-browser.json` consemnează **PASS**, Chromium **156.0.8078.129**, **14 verificări**, **104 măsurători** și **0 erori de pagină**. Matricea include Start și Administrare în RO/EN, opt teme, la 732×292, 844×390 și 1366×768. Navigarea, preferințele și anularea restartului/ștergerii păstrează octeții salvărilor în scenariile verificate.

Probele finale suplimentare consemnează **10 verificări de navigare** și **12 verificări cu atingere emulată**, inclusiv reafișarea profilului unei oferte după schimbarea unei selecții, păstrarea subpaginii și octeții salvărilor identici. Vezi [raportul de versiune](docs/r25-10-3-2-release.md). Rapoartele istorice nu se adună la rezultatele versiunii curente. Browserul este automatizat cu resurse locale și stocare sintetică; Android fizic, Drive, cota reală și instalarea/actualizarea PWA offline nu au fost validate prin aceste probe.

Reproducere: `npm test`, `npm run test:browser`, `npm run test:touch`; setează `MF_CHROMIUM` dacă executabilul Chromium nu este în locația implicită. La schimbări runtime, regenerează inventarul cu `npm run pwa:generate` înaintea verificării statice finale.

Nu s-a efectuat publicare sau merge. Roadmap-ul original rămâne 10/10; această livrare este mentenanța UI/UX cerută de proprietar, fără un milestone sau checkpoint suplimentar.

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

# R25.9 - Club Development & Staff

Candidat nepublicat, baza integrala R25.8 SHA-256 `418f70df02676d8b3490dd3d574630d3cc6795bebd21372f42a68b5bfe90e42c`. Acelasi joc, aceeasi cariera, aceleasi 10 milestone-uri. Nu rescrie arhivele sportive, loturile, contractele, preturile de transfer sau mecanicile de scouting anterioare.

## Mecanici implementate

- Opt-in gratuit din Club > Campus MFW, numai in faza ready de campionat, fara cupa curenta. `club-advanced-enable` nu schimba bugetul, RNG, nivelurile, contractele sau rezultatele. Nu exista selector de editie sau cariera separata. Inaintea activarii, investitiile Basic raman instantanee si nemodificate.
- Dupa activare, `club-invest` comanda proiecte platite cu termen sportiv: un proiect de infrastructura (stadion, academie, antrenament, medical) si unul de personal (antrenor asistent, fizioterapeut, scout) pot fi active simultan. Costurile si nivelurile maxime sunt cele deja existente; nu se introduce alta moneda sau alt cont. Pentru infrastructura durata este `21+7*nivelCurent` zile, deci 28/35/42/49 zile pentru nivelurile 1->2 ... 4->5. Pentru staff durata este `14+7*nivelCurent` zile, deci 14/21/28 zile pentru 0->1 ... 2->3.
- Exemple la nivelul initial: stadion 4.000 EUR/28 zile, academie 3.000/28, antrenament 2.500/28, medical 2.200/28; antrenor asistent 2.000 EUR/14 zile, fizioterapeut 1.800/14, scout 1.800/14. Taxele urmatoare se dubleaza conform regulii existente. Suma se plateste integral la comanda prin `clubInvestment` si `club-invest:<indexEveniment>` in registrul financiar existent. Un proiect ocupa categoria pana cand este finalizat, inclusiv daca termenul a expirat.
- Proiectele avanseaza dupa ceasul sportiv, nu dupa timpul real. La termen devin gata; comanda explicita `club-complete` este permisa numai in pregatirea unei etape, fara cupa in curs. Cresterea nivelului si beneficiul se aplica exact de la finalizare, fara retroactivitate si fara a doua plata. Un proiect poate traversa un rollover; nu se pierde sau finalizeaza automat la sezon nou. Comanda prematura, duplicata, categoria ocupata si soldul insuficient sunt refuzate atomic. Nu exista anulare/rambursare in acest milestone.
- Beneficiile efective ale nivelurilor sunt pastrate: capacitatea stadionului se dubleaza la fiecare nivel, cu venitul calculat din asistenta reala; academia imbunatateste generatiile urmatoare conform R25.2; pregatirea are +10 puncte procentuale la fiecare nivel; medicalul reduce cu 1 zi, fizioterapeutul cu 2 zile pe nivel durata indisponibilitatii; scoutul creste capacitatea si imbunatateste durata/precizia misiunilor. Proiectul de scout in curs nu modifica misiunile. Rapoartele anterioare pastreaza nivelul de la comanda; validatorul numara atat investitiile Basic, cat si completarile Advanced, nu comenzile nefinalizate.
- Personal: trei posturi permanente; nume fictive stabile proiectate determinist din seed, rol si ID-ul evenimentului primei angajari, fara RNG de meci. Nivelul 0 este vacant; prima finalizare recruteaza, nivelurile ulterioare reprezinta perfectionarea aceluiasi specialist. Personalul Basic deja angajat primeste o proiectie de nume si data din primul eveniment, fara mutatie a istoricului. Numele nu reprezinta un lot de candidati sau contracte individuale. Costurile recurente raman incluse in operatiunile Basic.
- Prioritatea antrenorului asistent (`staff-focus`) necesita nivelul coach >=1 si o alegere diferita de cea activa. Echilibrat pastreaza bonusul normal de +10 pp/nivel la fiecare jucator. Tineri (<=23) adauga +10 pp la bonusul coach pentru grupa aleasa si scade 10 pp pentru restul; Seniori (>=24) inverseaza grupurile. Nu exista rata negativa. Aceasta redistribuie bonusul per jucator, nu garanteaza acelasi total al unitatilor la nivelul lotului. Formula de progres zilnic si energia recuperarii folosesc rata efectiva; raman plafoanele R25.1, aptitudinea, intensitatea, accidentarile si calendarul de antrenament existente. Nu se modifica direct OVR, motorul de meci sau RNG.

## UI

Campus 3D Visual si actiunile de infrastructura raman. La activare apar doua lansatoare compacte: Proiecte (active/2 si gata) si Personal (posturi ocupate/3). Fiecare deschide un card dedicat, landscape si desktop; proiectele au termen, cost, status, actiune de finalizare si ultimele opt finalizari, iar personalul are nivel, nume, data angajarii, recrutare/perfectionare, prioritate si bonusuri efective pe grupe. In timpul lucrarii butonul este dezactivat; selectia activa a prioritatii este marcata. Previzualizarea Campus din Club afiseaza proiectele gata. RO/EN, opt teme, sase monede, offline, landscape obligatoriu, workspace desktop si identitatea clubului raman.

## Persistenta si compatibilitate

`clubAdvanced:{version:1,openingDay,firstEvent}` marcheaza activarea; jurnalul existent `clubBasic.events` primeste tipurile `project`, `completion`, `staff-focus`. Format exterior `mf-r25.9` numai dupa opt-in. Validatorul reface niveluri, proiecte, categorii, date, cost, legatura unica comanda-finalizare, prioritate si cheltuieli; registrul financiar verifica corespondenta unu-la-unu a costului platit. Istoricul proiectelor si numele sunt proiectii de citire; nu se scrie la navigare. Nu exista schema de plata duplicata, schimbari de chei locale sau conversie automata. R24.8.3 si R25.1-R25.8 raman citibile fara activare. R25.8 nu intelege formatul nou; exporta o copie inainte de activare pentru revenire. Nu sterge datele site-ului. Validarea structurala nu este o semnatura criptografica sau replay integral al tuturor meciurilor istorice.

## Probe executate

- `npm test`: 4/4 grupe statice (63 resurse cache) si 146/146 teste functionale curente, sase noi in `tests/basic-current-club-advanced.test.mjs`. Log: `docs/r25-9-qa/npm-test.log`. Probele acopera activare, restaurare compacta, niveluri si finante neschimbate inainte de finalizare, comenzi simultane, refuzuri, reconciliere financiara, identitate personal, prioritate reala, scouting la nivel datat, date invalide, Cupa Nationala si rollover. Prima proba focalizata a esuat din cauza apelului gresit al helperului schedule in test; a fost corectat, proba si regresia finala au trecut.
- In cariera naturala AND seed 42, comanda stadion+coach a debitat 6.000 EUR, termene de 28/14 zile, capacitatea a crescut de la 500 la 1.000 numai dupa finalizare. In comparatia pe doua etape cu acelasi seed, 10 jucatori <=23 ani au acumulat fiecare o unitate suplimentara cu prioritate Tineri fata de Echilibrat; cei patru jucatori 24-29 au primit fiecare o unitate suplimentara cu prioritate Seniori. Testul verifica si scaderea progresului pentru grupa neprioritara. Rezultatele si RNG au ramas identice in comparatia Tineri vs Echilibrat; nu se generalizeaza dupa ce atributele se modifica. Scoutul a crescut de la nivel 0 la 1 si 2, capacitatea de la 1 la 2 si 3, iar numele a ramas identic; rapoartele deja comandate s-au pastrat.
- Proba cumulativa naturala AND activeaza academia, motorul de meci, negocierea, scoutingul, lumea si clubul Advanced, finalizeaza medical si physio, parcurge campionatul si cupa, apoi restaureaza proiectul academiei la S2 si il finalizeaza fara a doua plata. Reducerea medicala cumulata: 3 zile; nivelul academiei: 2; 8 juniori pastrati. Este inclusa in suita functionala, nu o calibrare multianuala separata. Nu s-a repetat proba globala de 10 sezoane R25.8.
- Chromium 144.0.7559.96 local izolat, doua rulari finale (`--language ro`, `--language en`), 6 grupe fiecare, 133 masuratori fiecare, 266 in total (245 combinatii distincte element/configuratie, geometria de baza RO repetata). Toate cele opt teme, 732x292, 844x390, 1366x768, matrice 8 teme x RO/EN x 2 dimensiuni. Opt-in, comenzi reale de stadion si coach, refuz de finalizare inainte de termen prin buton dezactivat, avansare prin comenzi sportive reale in date sintetice, finalizare prin UI, prioritate, restaurare, zero scrieri la navigare si zero erori JS. Capturi inspectate. Panoul initial a fost separat in proiecte si personal pentru ergonomie landscape; ultimele doua rulari sunt pe buildul final. Dovezi in `docs/r25-9-qa/ro/` si `en/`. Teste cu localStorage sintetic, asset-uri locale injectate si retea blocata; nu valideaza instalarea PWA, Drive/OAuth, dispozitive fizice sau confortul tactil. `npm run test:browser` executa numai proba R25.9, cu ambele limbi implicit; pentru dovezile finale s-a rulat separat pe limbi.

## Decizii si limite

Termenele, doua categorii, plata integrala, receptia explicita si redistribuirea de 10 pp sunt parametri initiali alesi pentru R25.9, nu calibrati economic/sportiv multianual. Upgrade-urile au aceleasi efecte, costuri, plafoane si operatiuni periodice ca Basic. Stafful nu are piata autonoma, contracte de munca individuale, concedieri, salarii separate, specializari ale medicului/scoutului sau angajari AI. Nu exista anulari, extinderi fizice ale ilustratiei, simulare de santier sau finantare in rate. R25.10 Advanced Integration ramane urmatorul milestone; include audit cumulativ, regresii, calibrare si integrare, nu se declara deja finalizat. Nicio publicare sau merge.

---

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.9 |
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
| R25.10 | Advanced Integration | Urmatorul |

**Progres implementare: 9 din 10 milestone-uri (90% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.10 Advanced Integration este etapa urmatoare; pastreaza toate mecanicile R25.1-R25.9, inclusiv motorul versionat, jurnalul, negocierile, contractele, scoutingul datat, piramidele externe, proiectele clubului si registrul financiar. Progresul de 90% reprezinta etape implementate, nu dovada de acceptare finala sau de calibrare integrala.

---

# R25.8 - Football World

Candidat nepublicat, baza integrala R25.7, SHA-256 `e21ff373ee59f407f91e3d70de3e4c15fc0cce8efc0f01fa3d0aa01ac7ea94df`. Acelasi joc, aceeasi cariera, aceleasi zece milestone-uri; dezvoltare cumulativa. Nu schimba regulile economice, transferurile, contractele, scoutingul datat sau motorul meciurilor jucate.

## Mecanici implementate

- Activare gratuita si explicita din Competitii > Calendar si competitii > Exploreaza fotbalul, numai la inceputul unui sezon (etapa 0, pregatire, fara cupa in curs), intr-o cariera unificata cu Competition Basic. Nu este selector de editie sau cariera noua. Inaintea activarii si in sezoanele istorice anterioare, lumea externa conserva vechea prima divizie fixa si arhivele existente. Nu inventeaza clasamente vechi.
- Toate cele 79 de asociatii, 174 de divizii si 2.590 cluburi fictive din catalog, plus clubul managerului (2.591), au acum piramide consultabile si rezultate anuale. Tara carierei isi pastreaza campionatul jucat, diviziile si regulile nationale existente. Toate diviziile externe folosesc aceeasi simulare rapida determinista folosita anterior pentru prima divizie externa: tur-retur, forta XI calculata din atributele lotului proiectat pentru sezon, avantaj gazda si goluri Poisson limitate. Seed distinct pe asociatie, sezon si divizie; seed-ul primei divizii ramane identic. Nu consuma RNG-ul meciurilor managerului. Rezultatele externe finale pot fi consultate dupa incheierea campionatului activ si se arhiveaza la rollover, nu sunt rezultate live ale fiecarei etape.
- Intre doua divizii vecine se muta in ambele directii `min(2, floor(nSuperior/3), floor(nInferior/3))` cluburi: cele mai slab clasate sus retrogradeaza, cele mai bine clasate jos promoveaza. Aceeasi regula ca piramida nationala Basic. Mutarile simultane conserva numarul de cluburi si identitatile; niciun club nu isi schimba asociatia. Clasamentul arhivat este sursa pentru componenta sezonului urmator. Cluburile promovate intra in simularea primei divizii si, daca obtin pozitie eligibila, in tragerea la sorti a cupelor internationale. Calificarea si arhiva folosesc aceeasi simulare, nu o tabela separata sau o bonusare fictiva.
- Cluburile externe isi pastreaza ID, nume, rating de catalog si proiectia determinista de lot pe sezon deja existenta (imbatranire, dezvoltare si inlocuiri); promovarea nu regenereaza lotul. Cluburile de divizie inferioara pot fi inspectate, dar nu sunt adaugate automat in piata de transfer a managerului. Profilul clubului afiseaza divizia curenta, lotul proiectat, nivelul si ultimele pana la cinci sezoane de istoric Advanced cu pozitia, punctele, divizia si miscarea dupa ultimul sezon. Nu dezvaluie potential ascuns.
- Exploratorul existent permite selectarea asociatiei, sezonului si oricarei divizii disponibile; etichetele disting componenta curenta, clasamentul simulat final si arhiva. Afiseaza totalurile lumii, anul activarii, numarul de sezoane arhivate si totalurile promovarilor/retrogradarilor externe din ultimul sezon. RO/EN, cele opt teme, trei sloturi, sase monede, offline, landscape obligatoriu, shell desktop si Campus 3D Visual raman.

## Persistenta si compatibilitate

Comanda `world-enable` adauga `worldAdvanced:{version:1,openingSeason,seasons:[]}` si formatul exterior `mf-r25.8`. Topurile externe se pastreaza in arhiva Competition Basic existenta (`competitionBasic.seasons[].foreign`); numai clasamentele diviziilor inferioare sunt stocate suplimentar, ca `[clubId,W,D,GF,GA]`, in `worldAdvanced.seasons[].lower`. Clasamentul decodat deriva P, L si punctele din aceste date. Componenta diviziilor se reconstruieste de la catalogul initial si mutarile din fiecare sezon arhivat, fara registru duplicat de cluburi sau loturi. Validatorul verifica versiunea, continuitatea, asociatiile si diviziile, membrii unici si dimensiunile, punctele, ordinea clasamentelor, conservarea golurilor, victoriilor si remizelor si concordanta cu urmatoarea arhiva. Verifica participantii la cupele moderne folosind componenta primei divizii din sezonul relevant, inclusiv cluburile promovate; arhivele externe verifica rangurile istorice. Aceste verificari nu sunt o semnatura criptografica sau replay integral al fiecarei ligi istorice.

R24.8.3 si R25.1-R25.7 raman citibile fara activare automata. Opt-in la sezonul 2 conserva byte-for-byte arhiva Basic precedenta; diviziile externe inferioare nu sunt disponibile retroactiv. Activarea nu debiteaza bani, modifica lotul, genereaza transferuri sau consuma RNG. In testele de primul sezon, rezultatele managerului, RNG, cupele, echipele, bugetul si arhiva de prima divizie externa au fost identice cu controlul fara opt-in. Explorarea nu scrie in salvare. Se pastreaza cheile locale, codec-ul compact si exportul JSON. R25.7 nu intelege formatul `mf-r25.8`; exporta o copie inainte de activare pentru revenire. Nu sterge datele site-ului.

## Dovezi

- `npm test`: 140/140 teste functionale curente (opt noi) si 4/4 grupe statice; 63 resurse cache. Log `docs/r25-8-qa/npm-test.log`. Probele noi acopera opt-in, restaurare compacta, acoperirea celor 174 divizii si 2.591 cluburi, proiectii detasate, doua sezoane naturale AND seed 42, conservare si promovari pentru toate asociatiile externe, profilul clubului promovat, validare, activare intarziata si egalitatea primului sezon fata de controlul fara activare.
- Proba GIB seed 7, lotul managerului intarit sintetic la atribute 85 si potential 95 pentru a obtine calificarea: doua sezoane, Cupa Nationala, Liga de Elita, 7 participanti externi in Liga de Elita S2, dintre care un club promovat din HUN D2 (`HUN:2:1`, rang 2 in D1); concordanta cu arhiva si restaurare. Nu este proba de dificultate sau echilibru competitiv natural.
- `node scripts/check-r25-8-world-season.mjs`: 10 sezoane naturale AND seed 42, 160 de meciuri de campionat ale managerului, 10 cupe nationale, 1.720 sezoane-divizie externe, 1.880 promovari si 1.880 retrogradari externe. Verificate unicitatea cluburilor, dimensiunile diviziilor, restaurarea JSON si compacta la fiecare rollover. La S11: 1.030.673 octeti export portabil, 558.583 octeti local compact. Log `docs/r25-8-qa/ten-seasons.log`. O singura cariera lunga, nu calibrare a tuturor tarilor si nu benchmark de performanta pe dispozitive.
- `npm run test:browser`: Chromium 144.0.7559.96 local, 7 grupe de probe, 210 masuratori de geometrie (6 elemente x 35 configuratii), RO/EN, 8 teme, 732x292, 844x390, 1366x768. Activare prin comanda reala, selectarea celor sase divizii ENG, profil lot, rollover prin comenzi reale de cariera in stocare sintetica, arhiva, club promovat, persistenta la redeschidere si lipsa scrierilor la navigare. Zero erori JS observate. Prima proba a esuat fiindca harness-ul incerca sa apese un control din dialogul parinte inchis; dupa corectarea navigarii testului, toate probele au trecut. Capturi inspectate. Dovezi in `docs/r25-8-qa/`.
- Proba Chromium foloseste localStorage sintetic, resurse locale injectate si retea blocata. Nu valideaza instalarea sau actualizarea PWA live, Drive/OAuth, cloud-save, telefoane fizice, confortul tactil, accesibilitatea completa sau performanta globala multianuala. Cache-ul a fost regenerat, fara publicare.

## Decizii si limite

Am extins simularea rapida si regula nationala de promovare existente, nu am introdus alt motor global. Alegerile initiale de implementare sunt opt-in la start de sezon, rollover anual al ligilor externe, stocarea compacta a clasamentelor si reconstructia componentei, istoricul vizibil limitat la cinci sezoane. Loturile externe raman proiectii deterministe, nu stari individuale cu meciuri, contracte, minute, salarii, transferuri autonome si academii AI persistente. Nu sunt implementate transferurile/scoutingul global, cupele nationale autonome ale tuturor asociatiilor, competitiile de echipe nationale, clasamentele live externe sau o economie globala noua. Nu s-au calibrat formulele de forta pe fiecare tara. R25.9 Club Development & Staff este urmatorul milestone; nu a fost anticipat. Nicio publicare, merge sau modificare a datelor reale ale utilizatorilor.

---

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.8 |
|---|---|---|
| R25.1 | Player Development | Implementat, candidat nepublicat |
| R25.2 | Advanced Academy | Implementat, candidat nepublicat |
| R25.3 | Training & Dynamics | Implementat, candidat nepublicat |
| R25.4 | Advanced Tactics | Implementat, candidat nepublicat |
| R25.5 | Advanced Match Engine | Implementat, candidat nepublicat |
| R25.6 | Transfer & Contract System | Implementat, candidat nepublicat |
| R25.7 | Scouting Network | Implementat, candidat nepublicat |
| R25.8 | Football World | Implementat, candidat nepublicat |
| R25.9 | Club Development & Staff | Urmatorul |
| R25.10 | Advanced Integration | Planificat |

**Progres implementare: 8 din 10 milestone-uri (80% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.9 Club Development & Staff este etapa urmatoare; pastreaza toate mecanicile R25.1-R25.8, inclusiv motorul versionat, jurnalul, negocierile, contractele, scoutingul datat, piramidele externe si registrul financiar.

---

# R25.7 - Scouting Network

Candidat nepublicat, baza integrala R25.6, SHA-256 `453b8ebc129770132f8445305e401452ee7616e69c42e9c43a9cded39b630502`. Acelasi joc, aceeasi cariera, aceleasi zece milestone-uri; dezvoltare cumulativa. Nu se modifica formulele sportive, taxele de transfer, negocierile, contractele sau rezultatele istorice.

## Mecanici implementate

- Activare explicita din Piata cand managementul lotului este permis intr-o cariera unificata cu Market Basic si Club Basic. Activarea este gratuita si nu schimba bugetul, RNG, lotul, atributele sau rapoartele Basic existente. Nu se introduce un selector de editie sau o cariera paralela. Sistemul R25.6 ramane independent si poate fi activat ulterior fara pierderea scoutingului.
- Descoperire: catalogul jucatorilor eligibili din divizia activa si al jucatorilor liberi, filtrabil pe club si post, cu nume, varsta, OVR si statut de urmarire. Managerul poate adauga un jucator eligibil din acest catalog la lista de urmarire; mecanismul existent de oferte include atunci acel fotbalist. Limita listei ramane 32. In cazul sintetic AND seed 42, 156 de jucatori eligibili la pornire fata de 28 de oferte initiale. Acesta nu este un numar fix al jocului. Nu se schimba numarul de oferte implicite sau regulile tranzactiilor; nu se fac automat oferte sau transferuri. Jucatorii blocati prin regulile existente nu sunt candidati eligibili.
- Din profilul ofertei, observarea initiala costa 200 EUR interne; raportul detaliat costa 450 EUR interne si necesita observarea finalizata in acelasi sezon. Costurile se afiseaza in moneda aleasa. Maxim 12 misiuni pe sezon (ambele tipuri cumulate) si una de fiecare tip pentru fiecare jucator in acel sezon. Capacitatea simultana si durata depind de nivelul specialistului Scout deja existent in Club. Misiunile folosesc zile sportive, nu ceasul real; nu necesita internet si nu ruleaza in fundal. Nu se introduce o plata noua periodica a staffului.

| Nivel scout | Misiuni simultane | Observare (zile / puncte nominale) | Detaliat (zile / puncte nominale) |
|---|---:|---:|---:|
| 0 | 1 | 14 / 12 | 28 / 6 |
| 1 | 2 | 12 / 10 | 24 / 5 |
| 2 | 3 | 10 / 8 | 20 / 4 |
| 3 | 4 | 8 / 6 | 16 / 3 |

- Raportul este o fotografie la data comenzii: identitate, club, varsta, OVR, valoare estimata si pret indicat, plus interval de potential derivat din potentialul din profilul existent (sau din potentialul memorat la plecarea din lot). Intervalul este cuantizat in benzi nominale, limitat de OVR si de plafonul 95, nu o valoare exacta sau o estimare centrata pe valoarea secreta. La limitele OVR/95, intervalul poate fi mai ingust; OVR 95 implica plafonul deja public. Nivelul specialistului la comanda este pastrat. Raportul detaliat are banda nominala mai mica, dar rapoartele pot descrie momente diferite. Nu este o predictie a evolutiei viitoare.
- Pana la termen, proiectia pietei si a retelei nu afiseaza estimarea misiunii; la termen raportul devine consultabil automat la urmatoarea deschidere, fara comanda de incasare sau mutatie la citire. In regimul activ, estimarea instantanee Basic si generarea de rapoarte Basic noi sunt dezactivate; rapoartele vechi raman accesibile in sectiunea Rapoarte. Profilul ofertei arata ultima estimare datata, starea misiunii in curs si optiunile de observare sau detaliere. O oferta fara raport finalizat nu arata potential estimat; OVR si atributele publice raman vizibile. Datele locale ale unui joc offline nu sunt o protectie antifrauda; un interval inca in lucru exista in salvarea tehnica, dar nu este expus prin proiectiile normale ale jocului.
- La confirmarea misiunii, registrul financiar inregistreaza exact o cheltuiala `scouting` cu identificator `scout:N`; nu exista un cont de scouting separat. Bugetul insuficient, capacitatea ocupata, limita de sezon, lipsa ofertei, comanda duplicata sau raportul detaliat prematur resping comanda fara debit, revizie sau modificare de salvare. Nicio misiune nu consuma o tranzactie de transfer. Cumpararea, vanzarea si imprumutul nu necesita un raport. Daca fotbalistul este transferat inaintea termenului, misiunea ramane platita si raportul devine consultabil la termen, cu datele istorice; nu rezerva jucatorul si nu creeaza o oferta garantata. Link catre oferta actuala daca exista sau catre profilul din lot daca a fost cumparat. Nu exista anulare sau rambursare in aceasta etapa.
- Reteaua din Piata arata capacitatea, limita sezonului, durata si costul misiunilor, lista descoperirii si ultimele 24 de misiuni (cu starea in lucru/finalizat). Intregul istoric al misiunilor si cheltuielilor ramane in salvare. Lista este compacta in landscape; controalele RO/EN folosesc temele si moneda existente. La sezon nou, contorul anual se reseteaza; identitatea rapoartelor, cheltuielile, lista de urmarire conform regulii existente si nivelul specialistului raman persistente.

## Persistenta si compatibilitate

Comanda `scout-enable` adauga `scoutingAdvanced:{version:1,openingDay,assignments:[]}` si formatul exterior `mf-r25.7`; `scout-order` pastreaza o inregistrare datata, tipul, nivelul, referinta la evenimentele clubului, costul, data limita, OVR, valoarea, pretul si intervalul de potential. Starea afisata este derivata din ceasul sportiv. Validatorul verifica formatul, ordinea temporala, limitele, nivelul istoric al scoutului, durata, costul, plauzibilitatea benzii si preturilor, precedenta observare/detaliat, capacitatea si reconcilierea unu-la-unu cu registrul financiar. Verificarile nu sunt o semnatura criptografica sau validarea independenta a fiecarui detaliu dintr-o fotografie istorica.

Salvari R24.8.3 si R25.1-R25.6 raman citibile fara activare automata. In testul nou, salvarea R25.6 cu raport Basic a ramas identica byte-for-byte, iar activarea a fost probata si pe slot compact. R25.6 nu intelege formatul nou; exporta o copie inainte de activare pentru revenire. Nu sterge datele site-ului. Se pastreaza cele trei sloturi, export/restore JSON si codec-ul local. Cache-ul PWA a fost regenerat pentru R25.7, fara a testa instalarea sau actualizarea PWA live.

## Dovezi

- `npm test`: 132/132 teste functionale curente (opt noi) si 4/4 grupe statice; 63 resurse in inventarul cache. Log `docs/r25-7-qa/npm-test.log`.
- Testele noi acopera activarea opt-in, formatul vechi, restaurarea compacta, descoperirea si urmarirea, costul exact, pastrarea RNG, ascunderea estimarii in proiectii pana la termen, observare si raport detaliat, nivelul si capacitatea, refuzurile atomice, validarea datelor si registrului, cumpararea fara scouting sau in timpul misiunii, mentinerea fotografiei istorice si comparatia a doua cariere identice finantate (rezultate si RNG identice in doua etape). Proba naturala AND seed 42: 16 meciuri de campionat, o Cupa Nationala, 12 misiuni in sezonul 1, inca una in sezonul 2; 13 debite persistente, contor sezonier corect, motorul si negocierile Advanced raman active. Aceste scenarii fac parte din suita curenta, nu sunt calibrare economica multianuala.
- `npm run test:browser`: proba focalizata R25.7, Chromium local, 8 grupe de verificari, 210 masuratori de geometrie (6 elemente x 35 configuratii), RO/EN, 8 teme, 732x292, 844x390 si 1366x768. Activarea, filtrele, adaugarea pe lista, observarea, debitul, raportul in lucru, inchiderea/redeschiderea, raportul finalizat, linkul contextual si comanda detaliata au fost probate. Pentru trecerea timpului sportiv, scriptul executa comenzi reale de cariera in stocare sintetica, nu pretinde parcurgerea fiecarui meci prin UI. Zero erori JavaScript observate. Raport JSON, log si capturi in `docs/r25-7-qa/`; capturile landscape au fost inspectate. Matricea verifica geometria si lipsa scrierilor la navigare, nu confortul tactil manual sau conformitatea de accesibilitate.
- Proba Chromium foloseste localStorage sintetic, resurse locale injectate si retea blocata; exclude Drive/OAuth, cloud-save, instalare PWA, telefoane fizice, stabilitatea externa si performanta in toate tarile sau pe cariere lungi.

## Decizii si limite

Costurile de 200/450 EUR interne, plafonul 12, capacitatea 1-4 si formulele duratei/benzilor sunt parametri initiali alesi pentru acest milestone, nu valori calibrate economic multianual. Reteaua acopera divizia activa si liberii; nu extinde in aceasta etapa universul de transfer la alte divizii sau tari. Nu introduce agenti, scouting juvenil, academii AI, delegare autonoma, contracte de scout individuale, misiuni regionale, sistem probabilistic de eroare, notificari noi sau cautare globala. Rapoartele sunt fotografii la comanda deblocate dupa o durata sportiva, nu simulari ale observatiilor reale din meciuri. Nu se modifica regulile financiare ale staffului. R25.8 Football World este urmatorul milestone; nu a fost anticipat. Nicio publicare, merge sau modificare a datelor reale ale utilizatorilor.

---

# R25.6 - Transfer & Contract System

Candidat nepublicat, baza integrala R25.5, SHA-256 `4cece681abaed9fd5d70e4b82365e7c8e89547b255283fd65d38f745854fc5e5`. Acelasi joc, aceeasi cariera, aceleasi zece milestone-uri; dezvoltare cumulativa. Nu se modifica motorul meciurilor, academia, antrenamentul, tactica sau rezultatele istorice.

## Mecanici implementate

- Activare explicita din piata, cand managementul lotului este permis si cariera unificata are Market Basic si termenii activi. Marcajul `marketAdvanced.version:1` pastreaza ziua activarii, indexul primei tranzactii supuse regulilor noi si istoricul prelungirilor. Activarea nu modifica bugetul, contractele existente, jucatorii sau RNG.
- Transfer permanent: managerul alege taxa la 85/90/95/100% din pretul afisat. Pragul minim acceptat de club este 85% de la 30 de ani, 95% pana la 23 de ani sau la OVR >=70 (daca nu intra in prima categorie), 90% in celelalte cazuri. Calculele folosesc numai varsta si OVR public, nu potentialul ascuns. La jucatorul liber taxa ramane zero, 100% din zero.
- Vanzare: propunerea managerului poate fi 100/105/110% din oferta de baza. Cumpărătorul accepta pana la 110% cand diferenta de OVR fata de inlocuitorul sau este cel putin 5 puncte, altfel 105%; bugetul disponibil AI poate reduce pragul. Sunt pastrate vanzarea cu inlocuitor si cea din surplus. Salariul inlocuitorului liber ramane fix in aceasta etapa.
- Semnarea unui contract permanent: 1-3 sezoane, inclusiv sezonul curent; salariul propus 90/95/100/105/110% din salariul de baza calculat anterior. Cererea minima este 110% pentru un sezon, 100% pentru doua, 90% pentru trei. Salariile se rotunjesc si raman intre 10 si 48 de unitati monetare interne la 30 de zile. Acceptarea compara sumele dupa rotunjire si plafonare; procentul nominal nu este singurul criteriu. Pretul si salariul negociate sunt afisate si pastrate in moneda jocului.
- Prelungiri individuale in tabul Contract: managerul alege dintre duratele care prelungesc efectiv acordul existent si propune un salariu. Oferta identifica ziua sportiva, jucatorul, varsta, OVR, expirarea si salariul precedent. Acordul acceptat schimba numai contractul si salariul si inregistreaza oferta, suma, durata, ziua, indexul tranzactiilor si termenii anteriori. In regimul avansat se dezactiveaza reinnoirea colectiva automata. Profilul afiseaza ultima prelungire negociata.
- Propunerile neacceptate, ofertele expirate, bugetul insuficient si termenii nevalizi nu debiteaza bani, nu modifica contractele, nu consuma o tranzactie si nu schimba salvarea. Interfata arata cauza in profil si pastreaza selectiile la refuz; managerul poate ajusta oferta. Refuzul este determinist, nu un dialog cu agenti si nu foloseste RNG.
- Taxa acceptata este cea inscrisa o singura data in registrul financiar; soldul clubului contraparte primeste suma corespunzatoare. Salariul acceptat intra in mecanismul existent de plata periodica, nu este debitat anticipat. Sunt pastrate limitele lotului, regulile de inscriere, ferestrele, eligibilitatea, avertismentul de rezerva, regula revanzarii si bugetul AI. Imprumuturile pastreaza termenii anteriori; nu sunt renegociate.
- Istoricul pietei indica tranzactiile negociate si termenii contractuali; interfata RO/EN foloseste controalele existente din profil. Ofertele si calculele de consultare nu scriu in salvare.

## Persistenta si compatibilitate

Comanda `market-advanced-enable` adauga schema `marketAdvanced` si formatul exterior `mf-r25.6`; tranzactiile permanente noi pastreaza `negotiation:{version:1,feePercent,wagePercent}`. Pentru vanzare `wagePercent` este null; taxa efectiva este in `amount`, salariul si expirarea in `terms`. Prelungirile au propriul jurnal versionat prin markerul pietei. Validatorul verifica data activarii, pozitia in istoric, procentele, pretul/salariul calculat, relatia cu registrele existente, oferta datata si coerenta contractelor active cu acordurile aplicabile. Nu este o semnatura criptografica sau un sistem antifrauda online.

Salvari anterioare raman citibile fara activare automata si fara rescrierea tranzactiilor vechi. Au fost probate formatele standard si compact, pastrarea byte-for-byte a unei salvari R25.5, activarea prin sesiunea locala si restaurarea. R25.5 nu citeste formatul nou; exporta o copie inainte de activare pentru revenire. Nu sterge datele site-ului. Se pastreaza cele trei sloturi, export/restore JSON si codec-ul local. Cache-ul PWA a fost regenerat pentru R25.6; instalarea PWA si Drive nu au fost testate.

## Dovezi

- `npm test`: 124/124 teste functionale curente (6 noi), 4/4 grupe statice; 63 resurse in inventarul cache. Log `docs/r25-6-qa/npm-test.log`.
- Testele noi acopera activarea, salvarea veche, sesiunea locala compacta, cumpararea, semnarea liberului, vanzarea, salariul fix al inlocuitorului, imprumutul de intrare, refuzurile atomice, ofertele expirate, prelungirile, respingerea datelor nevalide si continuarea naturala. AND seed 42: 16 meciuri de campionat, o cupa, 12 inregistrari de plata, sezonul 2; salariul si durata negociate au ramas corecte, iar o prelungire a ajuns pana in sezonul 4.
- `npm run test:browser`: proba focalizata R25.6, Chromium local, 8 grupe de verificari, 105 masuratori de geometrie (3 controale x 35 configuratii), RO/EN, 8 teme, 732x292, 844x390 si 1366x768. Activare, refuz afisat fara scriere, achizitie reala, prelungire reala, istoric, inchidere/redeschidere si zero erori JavaScript observate. Raport JSON, log si capturi in `docs/r25-6-qa/`. Testul complet final a iesit cu cod 0. Prima rulare integrala a atins limita de timp a mediului; proba finala optimizata a trecut. Verificarile repetitive de geometrie folosesc click-uri DOM native, nu sunt testare tactila manuala. Scriptul accepta si `--language ro` / `--language en` pentru rulare separata.
- Proba Chromium foloseste localStorage sintetic, resurse locale injectate si retea blocata; exclude stabilitatea externa, Drive si cloud-save. Nu dovedeste instalarea PWA, functionarea pe telefoane fizice, conformitatea de accesibilitate sau performanta in toate tarile si carierele lungi.

## Decizii si limite

Pragurile de acceptare, procentele, intervalul salarial si politica duratelor sunt o extensie initiala, transparenta si determinista, aleasa pentru acest milestone. Nu au fost calibrate economic multianual. Nu sunt implementate agenti, bonusuri la semnatura, clauze, rate de plata, salarii negociabile pentru inlocuitorul din vanzarea combinata, transferuri internationale extinse, licitatii intre mai multe cluburi, negocieri asincrone sau un sistem nou de contracte autonome AI. Oferta poate fi acceptata ori refuzata imediat; nu exista contraoferta persistenta in mai multe runde. AI continua sa foloseasca schimburile si conturile deja existente. R25.7 Scouting Network este urmatorul milestone; nu a fost anticipat. Nicio publicare, merge sau modificare a datelor reale ale utilizatorilor.

# Manager Football World - Advanced Roadmap

Planul original de 10 milestone-uri, reconfirmat explicit de proprietar dupa R25.2. Acesta este planul curent si sursa de adevar pentru ordinea si denumirile etapelor Advanced. Documentele istorice raman neschimbate; denumirea istorica Personality & Dynamics este inlocuita de R25.3 Training & Dynamics.

| Versiune | Milestone | Stadiu dupa R25.6 |
|---|---|---|
| R25.1 | Player Development | Implementat, candidat nepublicat |
| R25.2 | Advanced Academy | Implementat, candidat nepublicat |
| R25.3 | Training & Dynamics | Implementat, candidat nepublicat |
| R25.4 | Advanced Tactics | Implementat, candidat nepublicat |
| R25.5 | Advanced Match Engine | Implementat, candidat nepublicat |
| R25.6 | Transfer & Contract System | Implementat, candidat nepublicat |
| R25.7 | Scouting Network | Urmatorul |
| R25.8 | Football World | Planificat |
| R25.9 | Club Development & Staff | Planificat |
| R25.10 | Advanced Integration | Planificat |

**Progres implementare: 6 din 10 milestone-uri (60% din numarul etapelor, nu estimare a volumului de lucru).**

Continua cumulativ pe ultima arhiva completa in acelasi joc si aceeasi cariera, fara selector de editie sau motor paralel. Pastreaza salvarea existenta, trei sloturi, export/restore JSON, codec local, opt teme, RO/EN, sase monede, offline, landscape obligatoriu, workspace desktop si Campus 3D Visual. Nu declara implementari fara dovezi. Nu elimina sau redenumi milestone-uri, nu introduce un checkpoint suplimentar si nu publica/merge fara acordul explicit al proprietarului. La fiecare livrare actualizeaza tabelul, documentatia, testele proportionale si arhiva completa. R25.7 Scouting Network este etapa urmatoare; pastreaza toate mecanicile R25.1-R25.6, inclusiv motorul versionat, jurnalul, negocierile, contractele si registrul financiar.

---

# R25.5 - Advanced Match Engine

Candidat nepublicat, baza integrala R25.4, SHA-256 `a7c618f269481956d4f18e66efbaff121612860fbb62a0b35e109ddfcc3dbfd8`. Acelasi joc, aceeasi cariera, aceleasi module si cele zece milestone-uri originale. Nu s-au modificat contractele, transferurile, economia, taxele, inscrierea sau mecanicile academiei si antrenamentului.

## Mecanica implementata
- Inaintea unui meci de campionat sau de cupa se poate activa explicit motorul Advanced. Toate meciurile viitoare simulate integral in divizia activa si cupe (inclusiv AI vs AI) folosesc aceeasi extensie a motorului sportiv. Simularile usoare din celelalte divizii/lumi si rezultatele istorice raman neschimbate. Activarea nu simuleaza un meci, nu modifica jucatori si nu consuma RNG.
- Fiecare interval de 5 minute are doua atacuri de joc deschis, deci 36 de secvente per meci complet. Alegerea echipei foloseste controlul mijlocului, efectivul, presingul in functie de energie, linia defensiva, mentalitatea, latimea si avantajul de acasa. Nu sunt 36 de posesii reale complete: sunt oportunitati esantionate de model.
- Fiecare atac poate avea doua pase: initiere (preferinta fundas spre mijlocas sau, la constructia directa, atacant) si progresie spre finalizator. Se aleg jucatori distincti aflati efectiv pe teren; un adversar eligibil contesta fiecare pasa. Probabilitatea de reusita foloseste pasele emitatorului, apararea si viteza adversarului, viteza destinatarului, energie/moral/adaptare si tactica. Interceptia incheie faza; dupa doua pase reusite, un ultim duel poate opri atacul sau genera un sut. Jurnalul consemneaza ruta scurta/directa/centrala/flanc, ID-urile participantilor si rezultatul fiecarei pase. Latimea si tipul constructiei actioneaza separat chiar daca eticheta rutei privilegiaza flancul.
- Probabilitatile sunt initiale: baza pasei 0,85/0,83, limitata 0,40-0,96; presingul ingreuneaza mai ales constructia scurta; linia inalta poate fi exploatata prin joc direct; ritmul rapid reduce usor precizia paselor, dar creste probabilitatea de sut dupa progresie si costul energetic. Calitatea ocaziei depinde de finalizare, duelul cu aparatorul, pasa finala, tacticile si portarul. xG este probabilitatea de gol din model (rotunjita). Set-piece-urile, incidentele, disciplina, limita de cinci schimbari si minutele raman in mecanismul existent. Nu sunt introduse xG artificial, offside sau actiuni simulate fictiv doar pentru UI.
- AI primeste un plan avansat neutru la start, peste alegerea de formatie/constructie/presing/linie existenta. La 45 de minute modifica mentalitatea dupa scor: ofensiv daca pierde, defensiv daca conduce, echilibrat la egalitate. Ritmul si presingul tin cont de energia medie; sub 68% reduce ritmul si presingul. Poate adapta constructia la linia inalta sau presingul rivalului si cobori linia cand conduce. Evalueaza planurile adverse dinaintea interventiei, nu pe cele deja modificate in aceeasi pauza. Poate face maximum o schimbare tactica de jucator la pauza (jucator de camp sub 75% energie, rezerva naturala eligibila, minimum 10 puncte de energie in plus si calitate efectiva apropiata), in limita celor cinci schimbari. Schimbarile si tacticile sunt jurnalate; nu se fac automat schimbari pentru echipa utilizatorului, in afara mecanismului medical existent. Interventia AI la pauza se executa o singura data indiferent de viteza de joc.
- Interventiile utilizatorului continua la pauzele de 15 minute si nu rescriu jurnalul anterior sau planul pregatit. Posturile secundare si penalizarea de adaptare R25.4 se pastreaza; dezvoltarea, intensitatea, moralul, promovarea si contractele raman cumulative.

## UI si statistici
Inainte de meci: buton de activare si indicator de motor Advanced. In raportul live/final: sase statistici noi derivate din jurnal (atacuri simulate, pase incercate, pase reusite, intrari in treimea finala, interceptii, atacuri oprite), detalierea paselor si numele interceptorului/defensivului in jurnal. Acestea sunt numaratori ale fazelor simulate, nu toate pasele dintr-un meci real sau posesia cronometric masurata. Raportul existent pastreaza scorul, suturile, xG, evenimentele, contributorii si comenzile. UI RO/EN, opt teme, landscape obligatoriu, desktop, offline si preferinte existente.

## Persistenta si compatibilitate
`match-engine-enable` este comanda versionata, disponibila numai in pregatire (cariera unificata, inaintea meciului de campionat sau cupa). Adauga `matchEngineVersion:1` si formatul exterior `mf-r25.5`; fiecare meci nou are `engineVersion:1`, `aiSides` si metadate `attack` pe suturile din joc deschis si turnover. Markerul nu se elimina. Nu se activeaza automat la deschidere sau in timpul meciului. Formatele R24.8.3 si R25.1-R25.4 sunt citite fara conversie; un meci vechi inceput se termina cu regulile sale. Validatorul verifica formatul, markerul, apartenenta AI, ruta conform planului la acel moment, ID-urile active, lantul paselor, coerenta rezultatului, exact doua secvente la fiecare 5 minute, jurnalul interventiilor si restrictiile sportive existente. Nu se pretinde reexecutare criptografica a intregului RNG. Checksum, codec local compact, trei sloturi si export JSON raman. R25.4 nu citeste formatul nou; exporta o copie inainte de activare daca vrei sa poti reveni. Nu sterge datele site-ului.

## Probe executate
- `npm test`: static 4/4 (63 resurse cache) si 118/118 teste functionale curente, inclusiv sapte probe noi. Probe pentru activare/restore compact, formate vechi si meci vechi activ, coerenta numaratorilor, paritate fast/step (jurnal, RNG, jucatori si scor), interventii live, validarea jurnalului, AI si cariera cumulativa. Log integral in `docs/r25-5-qa/npm-test.log`.
- Probe controlate: sase variante de cate 96 seed-uri (1000-1095), pe aceleasi loturi sintetice AND. Sunt totaluri pentru echipa gazda, nu medii globale sau calibrare fotbalistica. Atributele de pase 85/35 au fost aplicate artificial tuturor jucatorilor gazda in variantele respective.

| Varianta | Pase reusite / incercate | Intrari / atacuri | Suturi | Goluri | xG |
|---|---:|---:|---:|---:|---:|
| Pase 85 | 4438/4620 | 2179/2361 | 1793 | 284 | 293.50 |
| Pase 35 | 2557/3026 | 1137/1606 | 1077 | 104 | 89.15 |
| Constructie scurta vs presing ridicat | 2120/2744 | 913/1537 | 896 | 86 | 76.86 |
| Constructie scurta vs presing redus | 2607/3099 | 1186/1678 | 1060 | 79 | 85.61 |
| Nou neutru | 2450/2981 | 1091/1622 | 1041 | 101 | 88.26 |
| Vechi neutru | n/a | n/a | 1050 | 85 | 85.35 |

- AI: 60 meciuri sintetice cu titularii adversi la 74% si rezerve la 100% la start. La pauza adversarul conduce in 21, pierde in 20, este la egalitate in 19; toate cele 60 au declansat reducerea presingului si o schimbare eligibila. Nu este o estimare a frecventei schimbarilor in cariere reale.
- Cariera naturala AND seed 42, 18 etape programate (16 meciuri ale utilizatorului, doua pauze), Cupa Nationala (un meci utilizator), rollover S2: junior promovat, specializare, intensitate usoara, fundas natural folosit ca mijlocas si motor Advanced. Probe incluse in suita, nu simulari separate de calibrare multianuala.
- `npm run test:browser`: Chromium 144.0.7559.96 izolat, cinci grupe de probe, 70 masuratori (statistici si jurnal in 732x292/844x390/1366x768 si matrice 8 teme x RO/EN x 2 dimensiuni). Activare reala, 6 secvente dupa 15 minute, numaratori identice motorului, zero scrieri la navigare, salvare/restaurare la pauza, raport final cu 36 secvente, zero erori JS. Capturi inspectate. Dovezi in `docs/r25-5-qa/`.

## Decizii si limite
Cele 36 de secvente esantionate, formulele de duel, pragurile AI si maximum o schimbare tactica la pauza sunt decizii initiale de implementare, nu o calibrare a unui meci profesionist real sau a tuturor tarilor. Nu s-au introdus simulare continua pe secunde, posesie cronometrică, geometrie reala a jucatorilor, animatie 2D/3D a meciului, offside, roluri tactice individuale detaliate, reprize suplimentare, noi reguli de departajare ori reactii AI la fiecare 15 minute. Celelalte divizii raman pe simularile rapide existente. Browserul a folosit date sintetice si resurse locale injectate, fara retea; nu valideaza instalarea PWA, Drive/OAuth, dispozitive fizice, confortul tactil sau fiecare situatie de joc. Nicio publicare, merge sau modificare a salvarilor reale. Arhiva integrala pastreaza documentatia istorica. Urmatorul milestone: **R25.6 - Transfer & Contract System**.

---

# R25.4 - Advanced Tactics

Candidat nepublicat, baza integrala R25.3, SHA-256 `fd3a2375ee05160926bfb8893c919b6effca3ab89cb3d4d6bc0452332d5c6f0a`. Aceeasi cariera, fara selector de editie sau motor paralel. Roadmap-ul original de zece etape ramane in `docs/advanced-roadmap.md`.

## Mecanica implementata
- Trei instructiuni independente: mentalitate defensiva/echilibrata/ofensiva, latime ingusta/echilibrata/larga, ritm lent/echilibrat/rapid. Constructia, presingul si linia defensiva existente raman, impreuna cu cele cinci formatii. Se pot pregati planuri pentru campionat si cupe; planul de cupa este separat, preluat initial din cel de campionat. Optiunile neutre pastreaza comportamentul motorului anterior atunci cand toti jucatorii sunt pe post natural.
- Mentalitate ofensiva: +3 la initiativa si +0,012 la calitatea bruta a ocaziei in joc deschis pentru ambele echipe; defensiva: efect invers. Latime ingusta: +3 la controlul central; larga: -2 la control, dar +0,010 la calitatea bruta a ocaziei contra planului neutru (+0,018 contra ingust, +0,004 contra larg). Ritm rapid: +0,035 la probabilitatea de a finaliza atacul, -0,010 la calitatea bruta a ocaziei si +0,25 consum energie la fiecare interval de 5 minute; lent: -0,035, +0,010 si -0,20 consum. Efectele se aplica in formulele existente, cu limitele lor, nu sunt garantii de rezultat sau procente finale de gol. Nu se introduc apeluri RNG noi in mecanismul de selectie.
- Posturi secundare efectiv jucabile: orice fundas, mijlocas sau atacant poate ocupa alt post de camp dupa activare; portarul ramane exclusiv portar. Identitatea, atributele, postul natural, contractul si regulile de inscriere raman. In simulare se foloseste rolul slotului ocupat, cu factor de adaptare 0,90 asupra atributelor sportive efective, inclusiv in faze fixe. OVR-ul afisat pentru slot este calculat pentru rolul tinta si ajustat cu acelasi factor; nu modifica profilul permanent. Minutele si evenimentele sunt atribuite ID-ului real. Recomandarea prefera posturile naturale, iar repararea unui XI avansat pastreaza sloturile valide unde este posibil. Limitele de inscriere sunt evaluate dupa postul natural, nu cel temporar de pe teren.
- Schimbarile de mentalitate, latime si ritm intra in vigoare la continuarea meciului, la pauzele existente de 15 minute; sunt inregistrate in jurnal cu valorile inainte/dupa, fara efect retroactiv. Schimbarile de jucatori pot folosi posturi secundare eligibile. Accidentarile, suspendarile, limita de cinci schimbari si regulile de inscriere raman active. Formatiile se aleg inainte de meci, nu in timpul lui. Interventiile live nu rescriu planul pregatit pentru etapa urmatoare.
- La rollover raman planul avansat de campionat si sloturile valide; planul de cupa urmeaza ciclul existent. Dezvoltarea individuala R25.1, academia R25.2 si Training & Dynamics R25.3 raman cumulative. Nu se modifica formula economica sau contractele.

## UI
In pregatirea meciului, buton explicit de activare si trei selectoare noi alaturi de cele existente, cu explicarea compromisurilor RO/EN. Pe teren, lista de candidati permite alegerea jucatorilor eligibili pentru slotul selectat si arata OVR-ul ajustat si marcajul de post secundar. Asezarea pe teren reflecta slotul efectiv; profilul jucatorului pastreaza postul natural. In meci, aceleasi optiuni active pot fi schimbate in draft si aplicate la continuare; jurnalul arata interventiile. Opt teme, landscape obligatoriu, desktop, offline si preferinte existente raman.

## Persistenta si compatibilitate
R24.8.3 si R25.1-R25.3 sunt citite fara conversie. Activarea explicita a planului avansat in pregatire adauga `advancedTacticsVersion:1` la cariera, `advancedVersion:1` la planul relevant si formatul exterior `mf-r25.4`. Markerul ramane; selectarea unor optiuni neutre nu inseamna downgrade. Validatorul refuza valori necunoscute, plan avansat fara marker, plan AI avansat si activarea in mijlocul unui meci. Jurnalul avansat este verificat la restaurare. Selectiile identice si navigarea nu produc scrieri suplimentare. Codec-ul local, checksum, trei sloturi si exportul JSON raman. R25.3 nu poate citi formatul activat R25.4; exporta o copie JSON inainte de activare pentru revenire. Nu sterge datele site-ului.

## Probe executate
- `npm test`: static 4/4 (63 resurse cache) si 111/111 teste functionale curente, inclusiv sapte probe noi. Se verifica formatele vechi/noi, neutralitatea cu XI natural, validarea, codec, comenzi, roluri secundare, limita de portar, schimbari live, jurnal/restaurare, selectie eligibila, inscriere, compatibilitate cumulativa.
- Probe controlate cu acelasi set de 64 seed-uri pentru fiecare varianta, pe aceleasi loturi sintetice: defensiv 718 suturi / 51,05 xG; ofensiv 744 / 67,59; rapid 770 / 56,55; lent 700 / 62,42; ingust 744 / 60,30; larg 722 / 64,14. Ritmul rapid consuma mai multa energie in proba pereche; jocul larg are xG mediu per sut mai mare decat cel ingust. Planul neutru cu posturi naturale produce jurnal, jucatori si RNG identice planului vechi in proba dedicata. Aceste rezultate sunt verificari de mecanism, nu calibrare globala.
- Scenariu natural AND seed 42: sezon de campionat, Cupa Nationala si rollover S2 cu junior promovat, specializare si intensitate usoara, folosit efectiv ca mijlocas desi este fundas natural. Planul de campionat se pastreaza, planul de cupa poate fi diferit, modificarea live nu rescrie planul de campionat, academia se completeaza. Acest scenariu este inclus in suita.
- Chromium 144.0.7559.96 izolat: sase grupe de probe, 70 masuratori (plan si teren la 732x292, 844x390, 1366x768 si matrice 8 teme x RO/EN x 2 dimensiuni), activare reala, selectie reala de post secundar, zero scrieri la consultare, draft live fara scriere pana la continuare, jurnal la minutul 15 si restaurare la minutul 30, zero erori JS. Dovezi in `docs/r25-4-qa/`. `npm run test:browser` executa proba focalizata R25.4.

## Decizii si limite
Factorul 0,90, grilele de mentalitate/latime/ritm si coeficientii sunt alegeri initiale de implementare, necalibrate multianual. Posturile secundare sunt cele trei roluri de camp generale, nu roluri individuale detaliate precum fals nouar sau fundas lateral inversat. Nu sunt introduse familiaritate progresiva pe post, schimbari de formatie live sau rearanjare live fara substitutie. AI continua sa foloseasca planul existent, fara decizii avansate; interactiunea contra latimii avansate a adversarului este prevazuta in formula, nu activata la AI. Motorul de meci complet este urmatorul milestone R25.5, nu declarat implementat aici. Probele browser folosesc date sintetice si resurse locale, fara retea; nu valideaza instalare PWA, Drive/OAuth, dispozitive fizice, toate scenariile posibile sau confortul tactil. Nicio publicare, merge sau modificare a salvarilor reale. Arhiva integrala pastreaza documentatia istorica.

---

# R25.3 - Training & Dynamics

Candidat nepublicat. Baza integrala R25.2, SHA-256 `963730dedf5bf15124f993872aae44d9a973e3f43860e22190b25243fc2ad994`. Aceeasi cariera, fara selector de editie si fara motor paralel. Planul original de 10 etape a fost reconfirmat de proprietar; `docs/advanced-roadmap.md` este roadmap-ul curent. R25.3 se numeste Training & Dynamics, nu Personality & Dynamics.

## Mecanica implementata
- Intensitate colectiva (usoara, normala, intensa), cu optiune individuala separata per senior sau mostenire de la echipa. Intensitatea nu schimba focusul individual/colectiv (inclusiv specializarea pe atribut R25.1) si nu reseteaza progresul. Recuperarea are prioritate fata de intensitate. Comenzile sunt permise la aceleasi limite ca antrenamentul existent, intre meciuri si inainte sau dupa turnee; nu in meci activ. Delegarea asistentului ramane pentru focusul colectiv, nu pentru noua intensitate.
- Efect real pe zile sportive sanatoase intre etapele de campionat: usoara scade o unitate de progres pentru fiecare prag de trei zile absolute si adauga +1 energie/zi; intensa adauga o unitate la fiecare prag de trei zile si scade -2 energie/zi; normala nu modifica ritmul si energia fata de mecanica anterioara. Pragurile sunt calculate din calendar, nu din numarul de clickuri, deci nu se obtine progres prin schimbarea repetata a planului. Bonusurile facilitatilor si aptitudinii R25.1 raman separate. Energia este limitata 0-100 si este cea folosita deja de motorul de meci, fara o formula de scor noua. Intensitatea ridicata devine usoara pentru intervalul curent daca energia la inceputul antrenamentului (dupa recuperarea normala a meciului) este sub 60; selectia ramane intensa si se reevalueaza la urmatorul interval. Nu se consuma energie noua prin antrenament in cupe sau in zilele cu accidentare. Sarcina poate influenta energia si cand plafonul de crestere a fost atins sau jucatorul are 30+ ani. Plafoanele existente 28 unitati/+1, maximum trei cresteri/sezon, atribut 95, potential OVR si limita de varsta raman.
- Personalitate determinista (competitiv, colectiv, rezilient) derivata prin hash versionat din seed si ID, fara RNG de meci sau scrieri la consultare. Dupa activare, reactia la fiecare meci incheiat al clubului completeaza moralul existent (0-100): competitiv +1 la minimum 45 minute, -2 daca nu a jucat; colectiv +1 la victorie, -1 la infrangere; rezilient +1 fata de reactia normala la infrangere. Juniorii promovati primesc profilul in functie de acelasi ID; jucatorii accidentati la inceputul meciului nu primesc reactia suplimentara. In cupe, personalitatea foloseste castigatorul, inclusiv penalty-urile, daca este disponibil. Efectul asupra performantelor vine doar prin formula de conditionFactor deja existenta, care utilizeaza forma, moralul, coeziunea si capitanul; nu exista multiplicator ascuns suplimentar. Nu se adauga personalitate la piata inainte de semnare. Nu exista ierarhii sociale, discutii cu jucatorii, promisiuni sau relatie noua cu staff-ul.
- La rollover raman intensitatea colectiva, alegerea individuala si personalitatea derivata pentru jucatorii pastrati; energia, forma, progresul si numarul cresterilor sunt resetate prin regulile existente. Jucatorii noi mostenesc intensitatea echipei; cei iesiti din lot pierd setarea individuala conform ciclului de viata al profilului R25.1. R25.2 Academy, economia, transferurile, contractele, AI, inscrierea, RNG-ul si formulele meciurilor nu sunt rescrise.

## UI
Lot > Echipa > Pregatirea echipei: selectorul intensitatii colective, moral mediu, numar jucatori sub 60% energie, explicatia ritmurilor si pragului. Profil full-screen > Dezvoltare: selector individual, personalitate si reactia ei, intensitatea la energia actuala, energie si moral. Profil/atribute/dezvoltare/contract, specializarile R25.1 si academia R25.2 raman. Interfata RO/EN, opt teme, landscape obligatoriu si desktop; continutul detaliat poate derula intern. Piata nu expune personalitatea sau intensitatea. Nu exista un ecran/meniu pentru alegerea unei editii.

## Persistenta si compatibilitate
R24.8.3, R25.1 si R25.2 se citesc fara conversie; proiectiile de consultare nu scriu. Prima comanda colectiva `team-intensity` cu o intensitate valida sau individuala `player-intensity` cu alta valoare decat `team` activeaza `squad.dynamics:{version:1,intensity:...}` si formatul exterior `mf-r25.3`; markerul ramane si la revenirea la intensitatea normala. Alegerea individuala este un camp optional `intensity` in profilul seniorului; valoarea `team` il sterge. Validatorul refuza marker incompatibil/necunoscut, intensitate invalida sau override fara marker. Alegerea identica in sesiunea locala nu rescrie salvarea; simpla navigare este read-only. Sloturi, checksum, codec compact si export JSON neschimbate. R25.2 nu intelege formatul activat R25.3. Exporta o copie JSON inainte de prima activare daca vrei sa poti reveni. Nu sterge datele site-ului.

## Probe executate
- `npm test`: static 4/4 (63 resurse cache) si 104/104 teste functionale curente, inclusiv sapte probe noi pentru intensitate/dinamica. Acopera proiectii fara mutatii, format vechi si nou, comenzi explicite, codec, selectii identice, validare, diferenta reala de progres/energie, recuperare, accidentare, varsta, protectie sub 60%, reactie la un meci efectiv si aplicare o singura data.
- Scenariu natural AND seed 42, un sezon de campionat, Cupa Nationala si rollover S2 cu junior promovat, specializare R25.1 si intensitate individuala ridicata: trei cresteri, energie minima 46,05% in campionat cu protectie; se pastreaza ID, personalitate, specializare si intensitate, progresul/energia se reseteaza, lotul academiei se completeaza. Acesta este un scenariu inclus in suita, nu calibrare multianuala.
- Chromium 144.0.7559.96 local izolat, cinci grupe de probe, 70 masuratori: doua dialoguri (colectiv si individual), fiecare la 732x292/844x390/1366x768 si matrice 8 teme x RO/EN x 2 dimensiuni. Comenzi reale de activare si schimbare, pastrarea tabului, contract separat, piata fara personalitate privata, zero scrieri la navigare, zero erori JS. Dovezi in `docs/r25-3-qa/`.
- `npm run test:browser` executa numai proba R25.3. Probele folosesc cariere sintetice, asset-uri locale injectate si retea blocata; nu certifica instalarea PWA, Drive/OAuth, dispozitive fizice, confort tactil sau fiecare situatie de cariera.

## Decizii si limite
Cele trei personalitati, reactiile de moral, ratele de sarcina si pragul 60% sunt parametri initiali de implementare, nu o calibrare a intregii lumi fotbalului. In scenariul initial, fara prag, energia unui junior folosit continuu a scazut pana la 3%, ceea ce a motivat protectia actuala; aceasta nu garanteaza ca energia nu poate cobori sub 60% din efortul real al meciurilor. Nu exista antrenament pe ore, probabilitate noua de accidentare, competitii U20, dinamica AI, pozitii secundare jucabile sau o simulare sociala completa. Nu s-au rulat audituri istorice sau simulari de calibrare multianuala suplimentare. Nu s-a publicat si nu s-a facut merge. Urmeaza **R25.4 - Advanced Tactics**. Roadmap integral: `docs/advanced-roadmap.md`, 3/10 implementate.

---

# R25.2 - Advanced Academy

Candidat nepublicat. Baza integrala R25.1, SHA-256 `f2bd71226e4e69ccf3aee043403ff810429ae02b2a222cf15ec0e7efde0b6e82`. Continuarea Advanced in aceeasi cariera, fara selector de editie sau motor separat. Mecanica R25.1 Player Development ramane activa.

## Mecanica implementata
- Club > Academie U20: lot separat, persistent, cu maximum opt juniori, initial cate doi pe fiecare post de baza. Managerul formeaza primul lot printr-o comanda explicita; simpla navigare este read-only. Jucatorii sunt generati din seed-ul carierei si un serial propriu, cu RNG separat de meciuri. Au ID, nume, post, sase atribute reale, OVR calculat prin formula existenta, potential si sezon de intrare. Nu exista eligibilitate in prima echipa sau salariu de senior inainte de promovare.
- Juniorii intra la 17 ani si pot ramane la academie pana la 19 ani inclusiv. La rollover cresc cu un an; primesc pana la +1 la atributul principal postului si +1 la rezistenta, cu plafonul de 95 si potentialul OVR. Cei care implinesc 20 de ani parasesc academia, fara introducere automata in piata libera. Locurile vacante sunt completate pana la opt la inceputul sezonului; nu exista regenerare imediata dupa promovare. Distributia posturilor la completare favorizeaza posturile mai putin reprezentate.
- Nivelul facilitatii academie influenteaza numai calitatea si potentialul noilor juniori: +2 atribute si +2 in formula plafonului de potential pentru fiecare nivel peste primul (cu limitele existente). Nu se retro-modifica lotul. Parametrii sunt initiali, nu o calibrare a echilibrului pe termen lung.
- Promovarea explicita este disponibila numai in ferestrele de inscriere, in faza ready de campionat. Fara taxa de transfer; se pastreaza identitatea, atributele si potentialul, iar contractul se incheie pana la finalul sezonului urmator, cu salariul real calculat prin formula existenta si platit prin registrul normal. Confirmarea arata salariul si durata (avertismentul de risc financiar existent se aplica). Lotul de seniori respecta plafonul de 24 inclusiv locurile rezervate revenirilor din imprumut; regulile 24/22/20 pentru inscrierea in competitii raman neschimbate. Dupa promovare jucatorul poate intra in XI si folosi antrenamentul R25.1, in functie de eligibilitate. Promovarea se inregistreaza distinct, fara tranzactie fictiva de piata. Regula existenta pentru revanzarea sosirilor gratuite (cel mai devreme sezonul urmator, minimum 900 minute din sezoane incheiate) se aplica si absolventilor, pentru a evita vanzarea imediata gratuita.
- Istoricul promovarilor pastreaza ID, date sportive, sezonul si ziua, atribute la promovare, potential, nivelul de intake si ordinea fata de tranzactii. Validarea lotului si arhivele cupelor/campionatului includ promovarile; istoricul formatelor anterioare nu se rescrie. Cheile de stocare, formulele de meci, salarii, taxe, AI si mecanismul de inlocuire Basic a seniorilor la expirare/retragere sunt pastrate. Academia nu are meciuri U20, personal propriu sau cost nou de operare; acestea nu sunt simulate.

## UI
Academia este o sectiune distincta in Club, cu dialog full-screen, nivel, numar juniori/seniori/promovati, lista pe randuri cu nume, post, varsta, OVR, POT, salariul dupa promovare, atribute la cerere si actiune explicita. Afiseaza motivul blocarii si istoricul promovarilor. Promovarea deschide posibilitatea de a gestiona jucatorul in Lotul de seniori, prin profilul si contractul existente. Opt teme, RO/EN, sase monede, landscape obligatoriu, workspace desktop si Campus 3D Visual raman.

## Persistenta si compatibilitate
Candidatul citeste salvarile R24.8.3 si R25.1 fara conversie. Numai comanda `academy-start` adauga `academy.version:1` si schimba formatul exterior in `mf-r25.2`. Formatul R25.2 include markerul independent `squad.developmentVersion:1` daca antrenamentul specializat a fost activat. Codec local, cele trei sloturi, checksum si exportul JSON raman. Validarea refuza versiuni necunoscute, juniori duplicati sau nevalizi, ID-uri lipsa/duplicate la promovare, zile/ordini de promovare nevalide si depasirea capacitatii. R25.1 nu intelege formatul nou; exporta o copie JSON inainte de activarea academiei daca vrei sa poti reveni. Nu sterge datele site-ului.

## Probe executate
- `npm test`: static 4/4 (63 resurse cache) si 97/97 teste functionale curente, inclusiv sase probe noi R25.2. Acopera compatibilitate R24.8.3/R25.1, activare explicita, determinism, fara RNG sau cost la intake, promovare reala, contract, inscriere, blocarea la capacitate/ferestre si imprumuturi, comenzi compact/restaurare/retry, restrictia revanzarii si validare.
- Probe naturale AND seed 42: campionat de 18 etape, Cupa Nationala si rollover S2 cu jucator promovat utilizat efectiv; in a doua proba evolutia a continuat pana in S4, cu doua promovari, tranzactie intre ele, cresterea juniorilor si iesirea generatiei initiale la 20 de ani. Aceste scenarii sunt incluse in suita functionala, nu simulari separate de calibrare economica multianuala.
- Chromium 144.0.7559.96 local izolat, patru grupe de probe, 35 masuratori: trei dimensiuni 732x292/844x390/1366x768 si matrice 8 teme x RO/EN x 2 dimensiuni. Activare, consultare atribute fara scriere, promovare prin comanda reala, verificare profil senior/contract, persistenta la navigare, zero erori JS. Capturi landscape si desktop inspectate. Dovezi in `docs/r25-2-qa/`.
- `npm run test:browser` executa numai proba R25.2. Testele folosesc cariere sintetice, asset-uri locale injectate si retea blocata; nu valideaza instalarea PWA, Drive/OAuth, dispozitive fizice, confortul tactil sau fiecare situatie de cariera.

## Decizii si limite
Lotul de opt juniori, varsta 17-19, ritmul anual, completarea la rollover, durata contractului, lipsa unui cost nou de operare si aplicarea regulii de revanzare existente sunt decizii initiale de implementare, necalibrate economic multianual. Inlocuirile automate Basic ale seniorilor raman separate de lotul academiei; nu sunt consumati juniori fara comanda de promovare. Nu sunt introduse competitie U20, antrenament individual in academie, scouting juvenil, academii AI, personalitate sau posturi secundare jucabile. Urmatorul milestone conform planului Advanced: R25.3 Personality & Dynamics. Nicio publicare sau merge. Pachet integral cu documentatia istorica.

---

# R25.1 - Player Development

Candidat nepublicat. Baza integrala R24.13.2, SHA-256 `099732816a07a0e7f2f644cd3e6354718da38f885f658e4b487cddb6f4b33eba`. Proprietarul a aprobat trecerea la Advanced, in acelasi joc. R25.1 introduce primul mecanism de dezvoltare individuala, nu un selector de editie sau un nou motor.

## Mecanica implementata
- Profilul sportiv deriva din atributele existente: primele doua atribute relevante postului si OVR ipotetic pe celelalte doua posturi de camp. Portarii nu primesc posturi alternative. Calculele folosesc formula de OVR existenta, fara eligibilitate suplimentara sau bonus fictiv de meci. Profilul de piata foloseste numai atributele deja publice, fara aptitudine sau potential ascuns.
- Antrenament individual explicit pe atribut. Portari: interventii si rezistenta; fundasi: aparare, viteza, pase, finalizare, rezistenta; mijlocasi: pase, aparare, finalizare, rezistenta; atacanti: finalizare, viteza, pase, rezistenta. Toate planurile colective si individuale Basic raman disponibile. Planurile noi nu pot fi alese pentru echipa sau pe un post incompatibil.
- Aptitudine de invatare stabila, determinata prin hash versionat din seed-ul carierei si ID-ul jucatorului. Daca focusul individual specializat coincide cu aptitudinea, se acorda o unitate suplimentara de progres la fiecare prag de patru zile sportive sanatoase (25% in medie, separat de bonusul facilitatilor). Nu se consuma RNG de meci si nu se adauga un bonus la OVR. Schimbarea focusului reseteaza progresul; alegerea identica il pastreaza. Nu se modifica date la simpla deschidere a profilului.
- O crestere de +1 la atribut necesita 28 de unitati de progres, cu plafonul existent de maximum trei cresteri individuale pe sezon si oprirea cresterilor prin antrenament la 30 de ani. Limita 95 pe atribut si plafonul potentialului OVR sunt respectate. Daca OVR rotunjit ramane identic, atributul poate totusi creste; efectul de +1 este explicat in tabel. Accidentarea suspenda progresul pe perioada indisponibila. Calendarul de antrenament ramane cel existent, inclusiv absenta progresului de antrenament in cupe. Meciurile folosesc atributele reale actualizate prin mecanismul existent. Nu se schimba formulele de scor, AI, taxe, salarii, economie sau regulile de inscriere.
- La inceputul sezonului urmator, un jucator ramas in lot pastreaza ID, aptitudine si plan individual; progresul si numarul cresterilor sunt resetate conform regulii existente. Plecarile/revenirile urmeaza semantica de profil si contract existenta, fara un registru nou de antrenament pentru AI sau imprumutati.

## UI
Lotul ramane lista de jucatori; profilul full-screen are patru taburi: Profil, Atribute, Dezvoltare, Contract. In Dezvoltare: selector specializare, OVR/potential, aptitudine, atribut tinta, progres, cresteri din sezon si motivul blocarii. Comparatia specializarilor arata exact valoarea curenta si OVR dupa un singur punct, daca acea crestere este permisa, nu o prognoza de sezon. Pe desktop tabelul este deschis implicit, pe landscape scund este la cerere. Market arata puncte forte si OVR ipotetic, fara a dezvalui aptitudinea inaintea semnarii. Opt teme, RO/EN, sase monede, offline, landscape obligatoriu, Campus 3D Visual si shell desktop raman.

## Persistenta si compatibilitate
O cariera unificata R24.8.3 se poate deschide fara conversie. Profilul si aptitudinea sunt proiectii de citire; la fondarea unei cariere noi nu se introduce un selector. Numai prima alegere efectiva a unui focus specializat adauga `squad.developmentVersion:1` si schimba formatul exterior in `mf-r25.1`. Markerul ramane si daca jucatorul revine la focusul echipei. Validatorul refuza focus nou fara marker, focus incompatibil, marker necunoscut si focus specializat colectiv. Cheile celor trei sloturi, checksum-ul, codec-ul local si exportul JSON raman. R24.13.2 nu intelege formatul nou; exporta o copie inainte de actualizare daca vrei sa poti reveni. Nu sterge datele site-ului.

## Probe executate
- `npm test`: static 4/4 (63 resurse cache) si 91/91 teste functionale curente, inclusiv cinci noi. Probele noi acopera proiectii fara mutatii, validare, activarea versiunii la comanda, compact/restaurare, selectie identica, progres real, factorul de aptitudine, actualizarea atributului, limite, accidentare, rollover.
- In testul natural AND seed 42, 18 etape de campionat si Cupa Nationala pana in S2, un jucator a obtinut trei puncte pe atributul specializat, cu maximum 3/3 cresteri in sezon. Aptitudinea si planul au ramas identice la rollover; progresul s-a resetat. Proba este inclusa in testele curente; nu s-a repetat separat o simulare Basic neschimbata.
- Chromium 144 local izolat, cinci grupe de probe, 35 masuratori: trei dimensiuni 732x292/844x390/1366x768 si matrice 8 teme x RO/EN x 2 dimensiuni. Selectarea specializarii prin comanda reala, tabul pastrat, contract separat, comparator accesibil, restaurarea focusului, piata fara potential/aptitudine ascunsa, zero scrieri la navigare, zero erori JS. Capturi inspectate. Dovezi in `docs/r25-1-qa/`.
- `npm run test:browser` executa numai proba R25.1. Testele folosesc cariere sintetice, asset-uri locale injectate si retea blocata; nu valideaza instalarea PWA, Drive, dispozitive fizice sau confortul tactil pentru fiecare tema.

## Decizii si limite
Aptitudinea de +25%, pastrarea plafonului de trei cresteri si grila de atribute pe post sunt parametri initiali alesi pentru R25.1; exista o singura proba de sezon, nu o calibrare multianuala a progresului. Nu s-au introdus pozitionarea reala pe posturi secundare, personalitatea, antrenamentele cu intensitate, oboseala avansata sau dezvoltarea AI. Pozitiile secundare efectiv jucabile apartin R25.4 Advanced Tactics; personalitatea si dinamica sunt in R25.3. Urmatorul milestone: R25.2 Advanced Academy, lot persistent si promovare in prima echipa. Nicio publicare sau merge. Pachet integral cu documentatia istorica.

---

# R24.13.2 - Campus 3D Visual

Candidat nepublicat, baza integrala R24.13.1 SHA-256 `7da897ed652f8f48831da340c1c696280419a4c458a19424c4c92e536754fb97`.

Interventie grafica punctuala inainte de R25 Advanced: inlocuit desenul SVG schematic din Campus MFW cu o ilustratie originala generata, stil 3D izometric, salvata local in `assets/mfw-campus-3d.webp` (1672x941, 637022 bytes). Aceeasi resursa este folosita pentru preview-ul desktop din Club (decupat ca banner) si pentru vederea completa din Campus. Imaginea completa este afisata proportional, fara decupare, iar cele patru butoane de facilitati sunt alaturate in zona de informatii si comenzi cu scroll intern. Etichetele, nivelurile, capacitatea, preturile si investitiile reale raman furnizate de motor. Imaginea este ilustrativa, nu se schimba cu nivelul facilitatilor si nu reprezinta capacitatea exacta. Nu este un motor 3D, nu se adauga mecanici sau servicii externe. Toate temele, RO/EN, landscape obligatoriu, motor, economie si salvare sunt pastrate.

## Verificari efectuate
- Static: 4/4 grupe trecute; 63 resurse cu digesturi PWA (inclusiv noua imagine).
- Chromium 144 local izolat, Compact Manager / RO, 732x292, 844x390, 1366x768: decodare imagine WebP, incadrare, patru carduri de facilitati deschise/inchise la fiecare dimensiune (12 probe), salvare identica in toate cazurile, zero erori JS. Preview desktop verificat. Capturi inspectate. Dovezi in `docs/r24-13-2-qa/`.
- `python3 scripts/check-r24-13-2-campus-browser.py . /tmp/mfw-campus/report.json`
- Niciun fisier al motorului, economiei, stocarii sau orientarilor nu este schimbat. Nu se repeta suitele istorice sau simularile sportive pentru un patch vizual.

Limite: probe sintetice, asset-uri locale injectate si retea blocata; fara proba pe telefon fizic sau instalare PWA. Nu s-au reverificat toate temele pentru aceasta schimbare. Nu s-a executat o investitie noua, fiind neschimbata mecanica. Pachet integral cu documentatia istorica. R25 este aprobat ca directie, dar implementarea Advanced nu face parte din acest patch. Nu se publica fara acord explicit.

---

# R24.13.1 — Landscape Only & Desktop Workspace

Candidat nepublicat. Baza integrala R24.13, SHA-256 `c0028479f704166972dae2af433e5d28a9469a02e45c9ded9b6eccdb9cb3a895`. Proprietarul a cerut eliminarea modului portrait si o asezare desktop proprie.

## Orientare obligatorie
- Manifestul instalabil pastreaza `orientation: landscape`. In contextul acceptat se solicita blocarea orientarii. Butonul din ecranul de rotire incearca fullscreen si blocarea landscape.
- Daca viewportul este portrait (inclusiv fereastra desktop mai inalta decat lata), jocul nu este accesibil: apare exclusiv ecranul de rotire, in RO/EN. Dialogul modal blocheaza interactiunile cu meniul, cariera si dialogurile deja deschise; Escape nu il poate ocoli. La revenirea in landscape se pastreaza cariera, profilul/fondarea sau meciul deschis. Nu exista refresh, resetare sau scriere de salvare la rotire.
- Browserul si sistemul de operare pot refuza rotirea fortata; in aceasta situatie jucatorul roteste manual telefonul sau largeste fereastra. Nu se afirma blocare hardware garantata pe toate telefoanele.

## Desktop
- Workspace propriu de la 1000 px latime si 540 px inaltime in landscape; antet, navigare rapida orizontala pentru cele opt sectiuni, latime maxima 1580 px. Meniul retractabil ramane pentru administrare si este singura navigare generala pe telefon. Viewportul scund ramane in layout landscape compact.
- Acasa: meciul dominant, prioritati, program confirmat cu maximum trei partide reale, clasament, finante si lot. Nu sunt inventate partide sau date.
- Lot si Piata: latime de lucru completa, randuri individuale pe o singura coloana si antet aliniat. Corectata constrangerea veche a listei Pietei. Profil full-screen cu zona centrata pe desktop si taburile pastrate.
- Finante: sinteza si registrul pe doua coloane reale, explicarea costurilor operationale, salariilor si restantelor, lista operatiunilor adaptata continutului. Rezerva ramane optionala.
- Club: identitate, palmares, sold, scadenta, sponsor activ sau oferte existente si previzualizarea schematica 2D a Campusului cu niveluri reale. Cardurile deschid actiunile existente. Meci, tactica, competitii si mesaje folosesc acelasi shell desktop; nu se introduce mecanica noua.
- Meniul si fondarea au fost probate, nu rescrise. Cele opt palete, RO/EN, sase monede, fisierele motorului, economia si salvarea raman neschimbate.

## Probe executate
- `npm test`: 86/86 Basic, 4/4 grupe statice; 62 digesturi PWA regenerate.
- `npm run test:ui-info`: 8/8 Acasa/Finante si 9/9 Lot/Piata.
- Chromium local izolat: 144 masuratori de geometrie si 8 grupe de sarcini. Opt sectiuni la 640x360, 732x292, 844x390, 1280x720, 1366x768 si 1920x1080; Acasa/Lot/Finante in opt teme, RO/EN, la 732x292 si 1366x768. Probe de latime reala a randurilor, finante alaturate, navigare desktop, deschidere profil, rotire si revenire fara scriere, refuz Escape.
- Proba separata orientare: 2/2 grupe, pornire portrait, refuz simulat fullscreen/orientation lock, editor fondare, meci live, revenire fara modificare de salvare. Zero erori JS observate in ambele scenarii.
- Dovezi: `docs/r24-13-1-qa/`. Scenarii `npm run test:browser` si `python3 scripts/check-r24-13-1-orientation-browser.py . /tmp/mfw-orientation/report.json`.

## Limite
Probele folosesc Chromium headless, resurse locale injectate si cariere sintetice. Nu sunt probe pe telefon fizic sau de instalare PWA, nu garanteaza acceptarea blocarii de orientare pe toate browserele. Matricea vizuala nu demonstreaza toate starile de cariera sau calitatea perceputa de utilizator. Desktopul este o rafinare concreta a compozitiei si navigarii, nu rescrierea integrala a fiecarui detaliu. Nu se modifica serverul sau repo-ul remote. Advanced ramane in asteptare.

---

# Manager Football World — R24.13 Basic Visual Edition

**Candidat nepublicat.** Bază integrală: `MF-Football-World-R24.12.1-Repo-Complet.zip`, SHA-256 `c061c416a77defc696eb53a2625e28bce6d490711ff0c019f17a28ac0cfd1ad4` (1.590 fișiere). Obiectiv: așezare coerentă a carierei Basic, în primul rând pe telefon în landscape; Advanced rămâne în așteptare.

## Interfața implementată

- **Acasă:** compoziție diferită după spațiul real disponibil. Pe landscape scund, meciul ocupă partea stângă, prioritățile și rezumatele Clasament, Finanțe, Lot sunt în dreapta. Pe desktop există un panou principal, priorități și trei rezumate cu date suplimentare reale. Acțiunile și informațiile detaliate sunt accesibile la cerere. Scorul din raport rămâne cel efectiv disputat.
- **Identitate:** antet universal și meniu retractabil păstrate. Compact Manager folosește un aspect navy/verde în carieră. Restul celor șapte palete păstrează culorile proprii și adoptă regulile comune de compoziție. Meniul de start, preferințele globale, sigla și editorul clubului nu sunt refăcute în această etapă.
- **Lot/Piață:** liste cu rânduri uniforme, coloane aliniate, indicatori de post și OVR, energie individuală vizualizată în Lot. Sortările și datele R24.12.1 sunt păstrate. În Piață, categoria, filtrele, analiza și accesul la buget/reguli sunt în aceeași bară la landscape scund; soldul este în antet. Explicația comparației OVR rămâne în listă. Informația completă a bugetului rămâne în dialog.
- **Profil:** deschidere pe întreaga suprafață, identitate și stare în stânga, sumar și taburi în dreapta; fără panou permanent lângă listă. Datele, taburile și acțiunile provin din starea curentă.
- **Tactică:** teren cu marcaje mai simple. Atingerea titularului afișează alternativele eligibile pentru acel post, cu OVR și energie, distingând rezervele de schimburile între titulari. Alegerea folosește comanda existentă. Lista se deschide la începutul alternativelor; revenirea la toți titularii păstrează controlul original. Nu se introduc poziții, formule sau reguli noi.
- **Meci:** fundalul local existent al stadionului, scor și comenzi separate, informațiile reale despre meci. **Finanțe:** spațiu complet pentru sold, scadență, total și explicația acoperirii, în paralel cu registrul recent. Rezerva rămâne opțională.
- **Competiții, Club/Campus, Mesaje:** structura funcțională R24.12.1 păstrată, cu stil comun și acces la detaliile existente. Nu sunt rescrise integral aceste fluxuri. Campusul rămâne 2D; nu au fost introduse imagini demonstrative cu funcții inexistente.

## Domeniu tehnic și conservare

Schimbările runtime sunt limitate la `js/r23-manager-ui.js`, `css/r23-manager.css`, actualizarea versiunii în `index.html`, `start.html`, manifest și inventarul `sw.js`. Toate celelalte module JS, resursele, catalogul și formatul/cheile salvărilor sunt identice cu baza. Nu se introduc monede premium, U19, personal individual, statistici inexistente sau funcții Advanced. Nu se publică și nu se modifică repository-ul remote.

## Verificări

- `npm test`: 86/86 teste Basic și 4/4 grupe statice trecute. După ultimele ajustări strict vizuale/de focus, verificările statice și proba browser au fost reluate.
- `npm run test:ui-info`: 8/8 probe Acasă/Finanțe, 9/9 Lot/Piață pe implementarea integrată; ultimele ajustări de layout/focus nu schimbă proiecțiile.
- Chromium 144, local, headless: 8 grupuri de sarcini, 80 măsurători geometrice, zero erori JS. Opt secțiuni la 732×292, 844×390, 1366×768 și 640×360; Acasă, Lot, Finanțe în opt teme, RO/EN, la 732×292; probă portrait Lot. Navigare contextuală, scor efectiv, scadență, sortări, profiluri, trei schimbări consecutive de XI și selecție directă din alternative, fără scrieri la navigare/citire. Capturile sunt realizate în aplicația executată, cu cariere sintetice.
- PWA: 62 digesturi actualizate și verificate static. Nicio suită istorică redundantă și nicio simulare nouă de sezon; motorul este neschimbat.

## Limite

Probele Chromium folosesc documentul și resursele locale injectate, stocare sintetică, rețea blocată; nu includ instalarea PWA, Drive/OAuth sau sincronizarea cloud. Geometria nu certifică toate dialogurile și combinațiile de teme și nici calitatea percepută pe telefon fizic. Zonele de listă, alternative tactice și detalii lungi au scroll intern. Capturile desktop și landscape sunt dovezi de implementare, nu o aprobare vizuală a proprietarului. Iterația păstrează părți din structura UI anterioară; nu este o rescriere integrală a front-endului. Advanced rămâne separat.

---

# Manager Football World — R24.12.1

## Basic: informație clară și așezare în landscape

**Candidat nepublicat, 10 decembrie 2026.** Corecțiile de prezentare sunt implementate, iar verificările funcționale locale au trecut. Verificarea într-un browser a noii așezări este **blocată în acest mediu**; această livrare nu declară aprobarea vizuală a interfeței.

Bază: arhiva exactă `MF-Football-World-R24.12-Candidat.zip`, SHA-256 `d85f11873a9ae0848e2b906ab83e49654123688a15b696731c68d3df041113d5`.

Intervenția închide problemele identificate în auditul Basic care țin de informația existentă, navigarea către ea și prezentarea ei. Datele afișate provin din cariera curentă și din regulile existente. Advanced rămâne în așteptare.

## 1. Acasă: meci, priorități, trei rezumate

Ecranul principal este organizat în jurul meciului și al lucrurilor de urmărit acum. În landscape, cele două ocupă zona principală, iar dedesubt se află trei obiecte: **Clasament și rezultate**, **Finanțe**, **Lot**. Acestea arată o informație concretă înainte de deschidere: poziția și punctele, soldul, respectiv jucătorii disponibili. Rezultatele recente și obiectivul sezonului sunt păstrate în detaliile clasamentului.

Prioritățile sunt vizibile direct. La înălțime foarte mică, interfața afișează primele două; toate rămân accesibile prin „Toate informările”. Se păstrează ordinea de prioritate existentă: restanțe și scadență, contracte, indisponibilități, sponsor, piață, cupă. Fiecare informare deschide destinația relevantă.

Am corectat rezumatul după meci: în faza de raport, adversarul și scorul se citesc din meciul disputat. Funcția care oferă următoarea partidă indică deja următoarea etapă, de aceea nu era potrivită pentru rezultatul tocmai încheiat. Scorul rămâne cu echipa utilizatorului prima, inclusiv în deplasare. După continuarea etapei, interfața revine la următorul adversar și la „VS”.

Acțiunea principală din antet explică acum destinația: „Pregătește meciul”, „Reia meciul”, „Vezi rezultatul”, „Vezi bilanțul” sau „Vezi etapa”, după context. Acțiunea deschide secțiunea Meci; timpul avansează prin comenzile existente din acea secțiune.

## 2. Lot și profil: coloanele explică sortarea

Jucătorii rămân în listă, cu profil pe toată suprafața. Rândurile folosesc metadate provenite din datele carierei pentru nume, post, vârstă, OVR, energie, contract și statut. Citirea valorilor principale nu mai depinde de extragerea textului formatat din interiorul profilului.

La sortarea după contract, lista arată **sezonul expirării și salariul la 30 de zile**, astfel încât ordinea să poată fi înțeleasă. Filtrele includ contractele permanente scadente, împrumutații din lot și indisponibilii. Un împrumut care se termină nu este prezentat drept contract propriu de prelungit.

Prima vedere a profilului conține disponibilitatea pentru competiția curentă și motivul restricției, energia individuală, forma, moralul, aparițiile/golurile/minutele din campionat, contractul, salariul și pregătirea. O sancțiune în așteptare este distinctă de indisponibilitatea activă. Atributele și comenzile de antrenament/contract rămân în taburile lor.

Numele accesibil al rândului include valorile și statutul relevante, nu doar numele jucătorului. Lista își păstrează mecanismul de revenire și scroll intern, iar controalele originale de contract, ofertă și selecție sunt menținute în context.

## 3. Piață: câștigul OVR are un reper declarat

Când lista este ordonată după câștig, coloana **Δ OVR** este vizibilă. Nota listei explică reperul: titularul din primul XI de campionat cu cel mai mic OVR pe același post. Același reper este folosit la ordonare și în valoarea afișată.

Oferta păstrează comparația cu jucătorul ales pentru tranzacție. Alegerea altui jucător de schimb sau a altei durate contractuale nu schimbă pe ascuns reperul sortării. Se păstrează selecțiile ofertei și durata aleasă.

Rapoartele de scouting arată data sportivă și vechimea lor. Deschid oferta actuală dacă aceasta există sau profilul din lot dacă jucătorul a fost semnat. Când nu există ofertă actuală, situația este explicată.

## 4. Finanțe: soldul și următoarea plată sunt în prima vedere

Pagina principală arată soldul disponibil, data următoarei scadențe, venitul periodic și **totalul de achitat**, inclusiv restanțele. Dacă soldul actual și venitul periodic nu acoperă totalul, este afișată suma lipsă. Rezumatul nu include încasări ipotetice din bilete sau transferuri.

Registrul recent are spațiu propriu, cu data în format sezon/zi și semnul sumei. Veniturile și plățile efective ale sezonului sunt separate de obligațiile viitoare.

Cardul „Scadență, costuri și rezervă” descompune suma în costuri operaționale, salarii, restanțe operaționale și salarii restante. Explicația precizează că **1.500 EUR reprezintă costul operațional la fiecare 30 de zile sportive**, la care se adaugă salariile.

**Rezerva recomandată rămâne opțională.** Ea însumează următoarele costuri și restanțele, fără să blocheze bani sau să reducă soldul disponibil. Politica economică existentă se păstrează: venitul periodic intră înaintea plăților, iar sumele neacoperite rămân datorii. Această livrare clarifică prezentarea regulii; nu o modifică.

Informarea de pe Acasă distinge suma lipsă de totalul obligațiilor. Dacă există restanțe operaționale, dar următoarea scadență este deja acoperită, informarea arată restanțele, fără să sugereze un deficit inexistent.

## 5. Informări, calendar și legături directe

Datele folosesc același format: **S2 · Ziua 1** / **S2 · Day 1**. Conversia folosește durata sezonului din motor. Sunt acoperite calendarul, informările, rapoartele și operațiunile financiare. Zilele sportive nu sunt prezentate drept date din calendarul real.

Destinațiile informărilor sunt concrete:

| Subiect | Destinație |
|---|---|
| Scadență sau restanțe | Finanțe, cu focalizare pe următoarea scadență |
| Contracte scadente | Lotul filtrat la contractele proprii care expiră |
| Accidentare sau suspendare | Profilul jucătorului indicat |
| Jucător neînscris | Lista competiției relevante și rândul jucătorului |
| Sponsor | Cardul Sponsori |
| Raport scouting | Oferta actuală sau profilul actual |
| Tranzacție / plecare | Înregistrarea tranzacției, când există |
| Rezultat de cupă | Competiția curentă sau înregistrarea păstrată în istoric |

Calendarul separă **contractele permanente de prelungit**, **împrumutații care pleacă** și **jucătorii care revin**. Un împrumut reciproc contribuie corect la ambele sensuri.

Mesajele istorice își păstrează situația și data de la înregistrare. Starea actuală a jucătorului este prezentată separat: un mesaj vechi despre o accidentare nu devine o afirmație că jucătorul este încă accidentat. Un jucător plecat nu duce la un profil inexistent. Numărul mesajelor necitite continuă să reprezinte lectura mesajelor, nu numărul problemelor nerezolvate.

## 6. Tactică, meci și Campus

În Tactică se păstrează tabul ales, postul selectat pe teren, poziția de scroll din tab și controlul activ după o schimbare a formației sau a unui titular. Contextul este temporar, separat pe carieră și competiție. Este curățat la închiderea/deschiderea carierei. Se folosesc în continuare selecțiile și comenzile originale.

Lângă tabela meciului apar șuturile, șuturile pe poartă și ultimul moment relevant disponibil. Raportul complet, evenimentele și contribuțiile individuale rămân accesibile în detalii. Valorile sunt cele ale simulării curente.

La Campus, etichetele facilităților sunt așezate în afara desenului. Fiecare obiect deschide propriul card. Nivelul actual și următorul nivel sunt prezentate explicit, împreună cu prețul și efectul deja prevăzut de motor. Situația de sold insuficient este explicată. Stafful și sponsorizarea își păstrează acțiunile existente.

## 7. Așezare și limitele verificării vizuale

Blocul final de stiluri pentru Acasă, Tactică, Campus și Finanțe a fost reorganizat într-o implementare comună. Pragurile de lățime pentru landscape sunt aliniate la 640/639 px; pragurile de înălțime sunt tratate separat. Profilurile și detaliile păstrează întreaga suprafață, iar listele lungi folosesc scroll intern.

Ținta rămâne o singură suprafață principală în landscape, cu informație secundară la cerere și spațiu mai generos pe desktop. Cele opt teme, RO/EN și modul portrait existent sunt păstrate în cod.

**Această țintă nu este declarată validată vizual în R24.12.1.** În mediul curent lipsește executabilul Chromium. Încercarea de instalare din sursa oficială a primit HTTP 403. Revizuirea automată a refuzat alternativa de deschidere a proiectului local în browserul cloud, deoarece ar transmite codul privat către un serviciu extern fără acord explicit. Acțiunea nu a fost ocolită.

Prin urmare, nu există capturi noi și nu sunt declarate măsurători noi de geometrie, contrast, ținte tactile sau focus. Capturile și rapoartele din livrările R24.12 anterioare sunt dovezi istorice, nu verificări pentru R24.12.1. Scriptul focalizat pentru noua versiune este pregătit pentru un mediu cu Chromium.

## 8. Verificări executate pe versiunea integrată

| Verificare | Rezultat și limită |
|---|---|
| `npm test` | **86/86 teste trecute**, 0 eșecuri; include cele 5 teste noi de contexte și date |
| Control static esențial | **4/4 grupe trecute**: pornire, resurse, sintaxă, cache |
| Proiecții Acasă / Finanțe | **8/8 probe trecute**, folosind funcțiile exacte și date ale motorului, în RO/EN |
| Proiecții Lot / Piață | **9/9 probe trecute**, inclusiv contracte, comparații, selecții și împrumuturi |
| Păstrarea datelor la randare | Zero scrieri localStorage în probele țintite; octeții salvării sunt păstrați |
| Integritatea bazei | **14 fișiere de motor, economie, catalog, stocare și configurare Drive identice** cu R24.12 |
| Cache PWA | **62 digesturi regenerate și verificate static**; nu reprezintă probă de instalare PWA |
| Browser | **BLOCKED — 0 probe UI executate** pe noua versiune |

Probe relevante: rezultat real acasă și în deplasare, trecere de la raport la pregătirea următoarei etape, scadență acoperită, sold zero cu lipsă de 774 EUR, descompunerea restanțelor, contract permanent separat de împrumut reciproc, raport scouting înainte și după semnarea jucătorului. Cazul financiar cu două restanțe folosește explicit o proiecție sintetică pentru verificarea randării; nu este prezentat drept o carieră jucată.

Nu s-a repetat simularea completă a unui sezon pentru această schimbare de prezentare. Probele Acasă folosesc trei partide reale ale motorului. Node v24.22.3 este versiunea disponibilă în acest mediu de verificare; nu a fost introdusă o cerință nouă de Node 24 în proiect.

## 9. Pentru continuarea verificării

Cu Python Playwright și un executabil Chromium disponibile:

```sh
npm run test:browser
```

Variabila `MF_CHROMIUM` poate indica executabilul. Proba pregătită verifică rute contextuale, scor, scadență, profiluri, comparații, schimbări tactice repetate și dimensiunile landscape/desktop relevante. Ea folosește date sintetice și resurse locale injectate; nu certifică telefonul fizic, instalarea PWA sau sincronizarea Drive.

Probe locale de informație, fără browser:

```sh
npm run test:ui-info
```

Dovezile acestei livrări sunt în `docs/r24-12-1-qa/`. Arhiva include întregul cod al aplicației, toate resursele, scripturile, testele și documentația text. Capturile și rapoartele voluminoase ale versiunilor istorice nu sunt duplicate în acest pachet; sunt păstrate dovezile curente R24.12.1. Codul livrat nu este publicat și nu include sisteme Advanced.


---

## Istoric al livrărilor anterioare

# R24.12 — Native Game Interface

Candidat nepublicat. Baza R24.11.4: SHA-256 `2303837518e24c53338c74de016c4f2df5aa2e84ad9414ee4a4e3939da3deacb`.

## Implementare

- Antet universal in cariera: navigare retractabila, revenire intre sectiuni, sigla si numele clubului, sectiune, divizie, sold, mesaje si comanda Continua, cu sezon/zi. Continua deschide sectiunea Meci; nu avanseaza timpul automat. Meniul foloseste dialog nativ, se inchide la selectie/Escape/apasa in exterior; exportul si intoarcerea la meniul principal sunt acolo. La viewport foarte scund, navigarea are doua coloane.
- Dashboard modular: previzualizare clasament cu trei randuri reale, urmatorul meci, indicatori si sase module contextuale (inclusiv legatura directa spre piata). Nicio valoare demonstrativa introdusa in cariera.
- Lot, Piata, Competitii, Mesaje pastreaza listele compacte si profilurile full-screen; actiunile echipei se deschid intr-un card contextual pentru a elibera spatiu listei. Meci pastreaza structura separata board/comenzi.
- Teren tactic 2D cu titularii reali din salvare, rating si energie, rezerve, taburi Titulari/Analiza. Atingerea titularului selecteaza controlul original de modificare a primului XI; nu schimba automat echipa. Formatiile si comenzile existente raman aceleasi.
- Campus 2D original, accesibil in Club: stadion, academie, antrenament, centru medical sunt obiecte interactive, cu nivel/capacitate din motor si actiunile originale de investitie. Staff si sponsori raman accesibili. Fara motor 3D sau functionalitati noi; harta este schematica.
- Finante: sinteza si ultimele operatiuni reale alaturate; scadentele si detaliile raman accesibile in card. Nicio prognoza inventata. Rezerva recomandata R24.11.3 ramane neobligatorie.
- Meniul principal: extinderea zonei cinematice existente; cariere, restaurare, limba, moneda, opt teme raman accesibile. Editorul de fondare ramane cel existent. Editarea identitatii dupa fondare nu a fost introdusa in aceasta versiune.
- Landscape prioritar, desktop adaptiv si Portrait fallback. Identitate originala MFW, fara grafica sau monetizarea jocului de referinta.

## Verificari efectuate

- Static: 4/4 grupe, 62 digesturi PWA regenerate.
- 384 masuratori cariera: 8 teme x RO/EN x 3 rezolutii (732x292, 844x390, 1366x768) x 8 sectiuni. Zero depasiri/coliziuni detectate, zero erori JS. Click real pentru navigare si revenire, actiuni echipa, profil, oferta, teren tactic, campus si stadion, finante. Navigarea simpla nu a modificat salvarea. Comenzile existente kickoff/advance/finish au functionat. Proba punctuala Portrait 390x844.
- 240 masuratori meniu/fondare: 8 teme x RO/EN x 3 rezolutii (732x292, 740x360, 1366x768) x 5 ecrane. Zero depasiri detectate, zero erori JS.
- Fisierele de motor, economie, catalog, stocare si codificare salvare au ramas identice cu baza. Nu se ruleaza din nou simularea de sezon pentru schimbare de prezentare.
- Dovezi: `docs/r24-12-qa/`; `npm run test:browser` executa scenariul curent.

## Limite

Chromium izolat cu date sintetice, asset-uri injectate, retea blocata. 732x292 aproximeaza viewportul util Android, nu masoara dispozitivul fizic. Geometria nu certifica singura calitatea vizuala sau toate starile unei cariere lungi. Nu s-au testat instalarea PWA si toate sloturile ocupate. Listele si detaliile lungi folosesc scroll intern. Campusul este 2D schematic, fara 3D, iar editarea identitatii in cariere existente ramane in afara acestei iteratii. Candidatul ramane nepublicat, Advanced in asteptare.

---

# R24.11.4 — Landscape Native Design

Candidat nepublicat, 10 decembrie 2026. Baza R24.11.3: SHA-256 `7bbc3887308b2b698b0e2ba92e3fd65152a0c761fff1d079bb64f091cf3f233c`.

## Modificari

- Lot si Piata: lista unica de randuri interactive, antet de tabel fix, coloane aliniate, fara carduri individuale sau buton Details redundant. Filtre si sortare compacte, scroll intern al listei. Profilurile folosesc intreaga suprafata, identitatea in stanga si taburile in dreapta; comenzile existente raman in context. Revenirea pastreaza pozitia listei.
- Meci: tabela si echipele in stanga, comenzile in dreapta; aceeasi separare pentru live, pauza si rezultat. Pregatirea, adversarul, tacticile si statisticile se acceseaza contextual. Nu se modifica simularea.
- Competitii: clasamentul primeste spatiul principal, calendarul si istoricul se deschid separat. Mesaje: lista cronologica interactiva. Dashboard si Club: redistribuirea spatiului. Navigarea foloseste denumiri scurte, fara ruperea cuvintelor, antetul pe o banda.
- La inaltime mica, selector compact pentru categoriile Pietei; pe desktop raman taburile. Meniul si fondarea sunt reorganizate pentru viewport scund, cu previzualizare si comanda de pornire. Se pastreaza identitatea, cele opt teme, preferintele si Portrait fallback.
- Se pastreaza Financial Freedom R24.11.3; textul de buget din Piata este aliniat cu regula existenta. Nu se schimba motorul, formatul salvarilor, economia, contractele sau catalogul. Schimbarea este in stratul de prezentare, nu o rescriere completa a CSS.

## Verificari efectuate

- Static: 4/4 grupe, 62 digesturi PWA; cache regenerat.
- Chromium izolat: 531 masuratori cariera fara depasiri/coliziuni detectate de probe si fara erori JS. Matricea principala acopera 8 teme, RO/EN, 4 dimensiuni si 8 sectiuni. Probe punctuale pentru pregatire/live/pauza/final, filtre, randuri Lot/Piata, profil, contract, oferta, mesaj, calendar si revenirea la pozitia listei.
- Meniu cu sloturi libere si fondare: 240 masuratori, 8 teme, 2 limbi, 3 dimensiuni (732x292, 740x360, 1366x768), meniu si 4 etape, zero depasiri detectate / erori JS.
- Regresie Financial Freedom: 32 combinatii de layout si 4 confirmari (RO investitie / EN transfer, anulare fara scriere, confirmare la sold zero).
- Dovezi complete: `docs/r24-11-4-qa/`. Teste browser curente: `npm run test:browser`. Teste financiare separate: `python3 scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`.

## Limite

Chromium izolat cu date sintetice, asset-uri injectate, retea blocata. 732x292 este o aproximare a spatiului util din captura Android, nu o masuratoare directa a dispozitivului. Nu s-au testat telefon fizic, instalare PWA, Drive, meniul cu toate sloturile ocupate sau toate starile unei cariere lungi. Listele si detaliile lungi folosesc scroll intern; pe ecranul foarte scund sunt vizibile doar cateva randuri simultan. Probele de geometrie nu inlocuiesc evaluarea vizuala pe telefon. Portrait este pastrat ca fallback, nu a fost reverificat exhaustiv. Nu se declara aprobarea vizuala a proprietarului. Nu s-a repetat simularea de sezon pentru schimbari strict de prezentare. Advanced ramane in asteptare.

---

# R24.11.3 — Financial Freedom

Candidat nepublicat, 10 decembrie 2026. Baza: R24.11.2, SHA-256 `0a6edcbe795878013b985d0d92315848879d025266c8285881f23af4f971c2ed`.

## Reguli financiare

- Rezerva obligatorie fixa de 1.500 EUR a fost eliminata din toate verificarile active de disponibilitate si din reconcilierea istoricului financiar. Bugetul discretionar = soldul real nenegativ. Transferurile si investitiile sunt atomice; nu exista sume blocate separat pentru oferte in asteptare in acest Basic. Restantele nu sunt sterse si nu mai blocheaza cheltuielile managerului daca exista numerar real. Nu se permite sold negativ si nu se adauga credite.
- Rezerva recomandata = costuri operationale estimate pentru 30 zile (1.500 EUR) + salariile curente pentru 30 zile + restantele salariale si operationale. Este un reper brut de prudenta, nu taxa si nu suma rezervata. Venitul periodic estimat se afiseaza separat.
- Inainte de transfer, imprumut, semnare sau prelungire de contract ori investitie care consuma numerar sau agraveaza un deficit fata de rezerva, se calculeaza efectul comenzii pe o copie, inclusiv salariile rezultate. Dialogul nativ de confirmare existent devine o singura avertizare RO/EN: sold dupa decizie, rezerva recomandata, diferenta si deficitul estimat dupa venitul periodic. Renuntarea nu scrie nimic; confirmarea aplica aceeasi comanda prin stocarea autoritativa, cu reverificare. Nu se presupun venituri viitoare din meciuri.
- In Basic unificat ramane venitul periodic normal de 1.100 EUR/30 zile. Se elimina suplimentul vechi dependent de sold (pana la 400 EUR), care acoperea automat deficitul de functionare. Cheltuielile operationale de 1.500 EUR/30 zile raman datorate: se platesc din numerarul disponibil, diferentele raman restante, apoi se achita din numerarul disponibil la scadentele urmatoare. Ordinea existenta ramane costuri operationale (inclusiv restante), apoi salarii (inclusiv restante). Moralul pentru salarii restante continua sa foloseasca regula existenta. Nu se adauga faliment, imprumuturi, sanctiuni noi sau bani de salvare.
- Cluburile AI pastreaza veniturile, granturile periodice si salariile deja existente. Limita lor discretionara de prudenta este soldul minus restantele proprii si deficitul net de salarii pentru luna urmatoare, dupa venitul periodic propriu. Calculata o singura data per cautare de oferte sau fereastra de schimb; nu rezerva fixa si nu bani suplimentari. Afecteaza ofertele de cumparare, imprumuturile de iesire si schimburile autonome; bugetele se reconciliaza ca inainte. Nu se adauga un model de costuri operationale AI separat.
- Finantele afiseaza rezerva neobligatorie si ambele tipuri de restante in ecranul principal compact; Piata arata soldul disponibil si detaliile in cardul de buget; informarea de scadenta include restantele operationale. Cele opt teme, RO/EN, cele sase monede, cardurile full-screen si orientarea Landscape raman.

## Persistenta si domeniul modificarii

Nu se schimba formatul exterior `mf-r24.8.3`, cheile locale sau codec-ul. Inregistrarile de suport viitoare folosesc `policy:2`, astfel incat inregistrarile vechi cu suplimentul lor efectiv se valideaza prin formula veche si nu se rescriu. Restanta operationala se deduce din registrul existent, nu necesita conversie sau cont nou. Nu se modifica salvarea la deschidere. O salvare care foloseste noua libertate de cheltuiala sau plata partiala poate sa nu fie acceptata de versiunea anterioara: exporta o copie JSON inainte de actualizarea site-ului daca doresti posibilitatea de revenire.

Fisiere runtime modificate: `js/r24-club.js`, `js/r24-finance.js`, `js/r24-market.js`, `js/r24-core.js`, `js/r23-manager-ui.js`. Versiunea din `index.html`, `start.html`, manifest si inventarul PWA `sw.js` actualizate. Motorul meciurilor, calendarul sportiv, valorile jucatorilor, formulele de salarii, regulile contractelor/inscrierilor, identitatea, CSS si serviciile externe sunt neschimbate. Alegerile AI de transfer se pot modifica datorita noii prudente financiare. Advanced ramane in asteptare.

## Verificari efectuate

- Static 4/4 grupe, 62 digesturi PWA; `npm test` a trecut 81/81 teste Basic (Node 22.16.0). Scenarii suplimentare: transfer/imprumut si investitie la sold exact, refuz pentru fonduri insuficiente, pastrare datorii, recalcul rezerva, acumulare si achitare restante, prudenta AI si citirea nemodificata a unei salvari curente R24.11.2 cu perioade deja platite.
- GIB seed 2026: sold initial sintetic 616 EUR; comenzi reale de joc pana in ziua 29, investitie medicala de 2.200 EUR care lasa sold zero; restanta operationala 400 EUR la ziua 36, 1.200 EUR si restante salariale la ziua 92. La scadenta 120 se platesc 2.700 EUR pentru operatiuni, se sting integral restantele operationale si se reduc restantele salariale. Nu apare sold negativ. Testul include export/reimport si integritatea registrului.
- Sezon natural AND seed 2026: 93 comenzi, 16 restaurari din meci live, transferuri, imprumuturi si rollover. PASS. Un singur sezon, nu calibrare economica multianuala.
- Chromium izolat: 3 grupe de probe, 32 combinatii pentru ecranul Finante in situatie de restanta (8 teme × RO/EN × 740x360/1366x768), zero erori JS. Investitie RO si transfer EN: anularea pastreaza exact salvarea, confirmarea ajunge la sold zero. Testul de browser specific este `python scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`.
- Dovezi: `docs/r24-11-3-qa/` (raport combinat, jurnal Basic, raport sezon, raport browser si captura).

Limite: Chromium injectat, stocare sintetica, nu teste pe telefon fizic, HTTP/PWA registration sau Drive. Nu se afirma echilibru garantat in toate tarile/sezoanele. Se mentin veniturile periodice normale; nu se introduce un sistem de faliment. Candidatul ramane nepublicat.

---

# R24.11.2 — Smart Compact Interface

Candidat nepublicat. Baza: R24.11.1, SHA-256 `025c19925f701a576a55f46cbe29f82f865ce8e42677f099ae048b43f4c13af3`.

## Implementare
- One Screen Layout pentru meniul principal, fondare si cele opt sectiuni ale carierei. In Landscape (de la 650 px) si desktop (de la 900 px), navigarea si antetul sunt fixe; listele de lot, piata si clasament au propriul viewport derulabil. Nu se ascund informatii prin simpla taiere a continutului.
- Full-Screen Interactive Cards cu dialoguri native, inchidere/intoarcere si taburi pentru profilul jucatorului, atribute/evolutie, antrenament/contract si oferte. Nodurile originale ale formularelor si comenzilor sunt mutate in carduri, nu se rescrie logica de joc. Cardurile imbricate permit revenirea la parinte (probat pentru mesaje). Selectia tabului si scrollul listei sunt pastrate la rerandari in aceeasi sectiune; la navigarea spre alta sectiune lista se poate reseta.
- Dashboard cu informatii prioritare si carduri interactive, lot/piata cu randuri compacte fara suprapuneri, buget si filtre, competitie cu reguli/calendar/arhiva in carduri, finante si dezvoltare la cerere, club cu sigla si echipamente vizibile, istoric de mesaje si mesaje individuale. Meciul live afiseaza scorul si comenzile alaturat, statistici si contributii separat. Meniul de salvare are explicatia intr-un card pe tot ecranul; administrarea si restaurarea raman accesibile separat.
- Fondare: patru taburi Identitate / Sigla / Culori / Echipamente, previzualizare live, buton de fondare, aceleasi optiuni si persistenta. Meniul are preferintele si sloturile vizibile; portrait este fallback functional cu scroll disponibil.
- Nu se modifica motorul, formulele sportive/economice, schema salvare, cheile, formatul local, catalogul, Drive, manifest orientation sau identitatea deja salvata. Cele opt teme, RO/EN si sase monede raman.

## Verificari efectuate
- Static: 4/4 categorii; inventar PWA regenerat, 62 digesturi.
- Basic: 76/76 teste, zero esecuri.
- Chromium izolat: 555 masuratori layout, zero depasiri detectate prin criteriile testului si zero erori JS. In EN: toate cele opt teme la 740x360, 844x390, 1366x768 si 1920x1080 pentru meniu, cele 4 taburi ale fondarii si cele 8 sectiuni ale unei cariere noi; meci live la trei rezolutii. In RO: 740x360, toate cele opt teme, meniu, fondare, cele opt sectiuni intr-o cariera cu meci incheiat. Include 7 taburi ale pietei, pauza, final si meniu cu un slot ocupat. Randuri fara suprapuneri la 844x390, profil si oferta, schimbare draft contract fara scriere in salvare, tactica live, carduri de statistici read-only, identitate persistata, mesaje imbricate si fallback portrait.
- Scriptul curent: `scripts/check-r24-11-2-compact-isolated.py`; `npm run test:browser`. Dovezi: `docs/r24-11-2-qa/result.json` si capturile Chromium.

## Limite
Probele sunt sintetice, cu assets injectate in Chromium, stocare locala sintetica, fara HTTP/PWA registration, Drive sau dispozitive fizice. Nu reprezinta validare exhaustiva a tuturor starilor de joc, tuturor tarilor, carierelor lungi, a celor trei sloturi ocupate sau a tuturor dimensiunilor. Cardurile si listele detaliate pot derula intern. Ecranele de administrare/restaurare si alte fluxuri auxiliare nu sunt incluse in matricea one-screen. Portrait si viewports foarte mici pot derula. Orientarea hardware ramane dependenta de browser/dispozitiv. Nu publica fara aprobare; Advanced in asteptare.

---

# R24.11.1 - Landscape First & Auto-Size

Base: R24.11, SHA-256 `3bf7bd4fb00419eb947da3734f70f8d8a13a0ccab213a8f29ca08c50e99411ab`.

- Manifest requests landscape for installed PWA. Mobile standalone attempts orientation lock at launch. Browser portrait offers an explicit landscape/fullscreen control; when unsupported, manual rotation and the functional portrait layout remain available. No reload or forced overlay.
- Landscape viewport from 650 px wide with height up to 650 px: sticky scrollable sidebar, two-column dashboard and founder editor, compact menu and safe-area-aware spacing. Narrower viewports retain the responsive fallback. Desktop from 900 px uses available width for career, founder and main menu. Vertical scrolling remains available.
- Language, six currencies, eight themes and all founder customization retained. No engine, save schema, economy or competition changes.
- Static essentials 4/4. Isolated Chromium: 7/7 checks, including 40 founder theme/viewport combinations (390x844, 844x390, 740x360, 1366x768, 1920x1080), compact founder fit at 1280x720 and 1366x768, all eight career sections at 844x390, resize during active match with unchanged save until next command, preferences and separate restore. Zero page errors. Browser tests use injected assets and synthetic storage, not real HTTP/PWA registration or physical rotation. Orientation lock is not verified on hardware. No historical or engine suites rerun for presentation-only change.
- No publication or new approval conditions. Advanced remains on hold.

---

# HANDOVER - R24.11 / Create Your Football World (prioritate actuala)

Baza exacta R24.10.8.1 SHA-256 `54e557047c166e1882666cfeb79e8a5c31ed17eca2a8005495674837bd6416b3`. Editor de fondare aprobat, compact pe desktop (1366x768 si 1280x720 in Compact Manager) si cu trei sectiuni pe telefon. 6 forme de sigla, 5 optiuni simbol, text pana la 48 caractere, 3 culori, doua echipamente independente cu 6 modele, previzualizare live. Grafica locala SVG/WebP din concept; nu este copie pixel-cu-pixel. Identitatea vizuala optionala `identity.version=1` este salvata si validata, ramane la restart, export/import si comenzi; apare in meniu, antet, Club si meci (echipamentul acasa/deplasare). Fara schimbari de reguli sau economie, fara selector de motor, fara migrare automata. Carierele existente fara identitate folosesc emblema anterioara. Importul JSON/format local mutat in administrarea slotului liber din meniu. Limba, moneda si 8 teme disponibile in meniu si editor. Static 4/4, Basic 76/76, Chromium izolat 5/5, zero erori, 24 combinatii latime/tema. `docs/r24-11-release.md`, `docs/r24-11-qa/`. Nu publica/merge. Advanced dupa decizia proprietarului; nu adauga conditii de aprobare si nu reactiva suite istorice.

---

# HANDOVER - R24.10.8.1 / Main menu preferences hotfix (prioritate actuala)

Baza R24.10.8 SHA-256 `f6531846a3e50f647b8bbae8ccb29487f7f6bc7316c20735332a0467a0705dd9`. Corectie CSS a vizibilitatii limbii/monedei/temei in meniul principal: antetul vechi ascuns prin CSS nu mai decide vizibilitatea barei. Layout explicit pe mobil si desktop, tema pe rand separat sub 351px. Cele opt teme si preferintele pastrate; bara ramane ascunsa in cariera. Static 4/4, Chromium izolat 3/3 (48 combinatii, zero erori de pagina), proba defect pe baza 1/1. Toate JS runtime identice; motor, format, chei si salvari nemodificate. Vezi `docs/r241081-release.md`. Nu sterge datele site-ului; nu publica fara acord. Advanced ramane in asteptare.

---

# HANDOVER - R24.10.8 / Basic Precision (prioritate actuala)

Baza R24.10.7 SHA-256 `ebc8f5b5478a5b604aa749d42bf642172971e9c625faccf18d76a93ded8564f7`. Corectie sincronizare inscrieri/XI dupa vanzare sau imprumut de iesire, pastrare progres focus identic, selectii locale neschimbate fara scriere/revizie (submit explicit si preluare manuala intacte), prioritati briefing si rezumat meniu cache pe bytes identici, fara generare oferte inutile. Static 4/4, Basic 73/73, sezon 1/1 (93 comenzi/16 restaurari), Chromium izolat 4/4. Reconsultare 3 sloturi compacte de 5 sezoane in memorie 32.31->0.0037 ms (numai warm cache; prima citire/deschidere valideaza integral), briefing latenta mixta. Energie cupa si rotatie AI evaluate, nu activate (model separat si beneficiu sportiv nedemonstrat). Motor scor/economie/sanctiuni, format, codec, chei si opt teme pastrate. Vezi `docs/r24108-release.md` si `docs/r24108-qa/`. Patch punctual, fara gate nou. Nu publica fara acord. Advanced ramane in asteptare pana la decizia proprietarului. Nu relua automat probele istorice.

---

# HANDOVER - R24.10.7 / Performance & Final Polish (prioritate actuala)

Baza R24.10.6 SHA-256 `9c8dff1e7263ceea760f0032fca602f41ba777e5eeda32eb25306dcb02f09c1d`. Index temporar de apartenenta la club in validarea cupelor, seturi reutilizate in aceeasi validare a clasamentelor, proiectie Club fara constructia ofertelor, checksum indexat identic. Motor sportiv/economic si formate/chei, UI, opt teme, slogan si tunel intacte. 29/34 JS identice. Benchmark alternat Node22 pe doua checkpoint-uri naturale; la 5 sezoane: apartenenta 1.016->0.111 ms, validare 6.640->5.164, Club 6.990->3.873, comanda recommend compacta 48.921->40.381; bytes, proiectii si comanda identice. La un sezon validarea integrala a fost usor mai lenta. Static 4/4, functional 67/67, sezon 1/1 (93 comenzi, 16 restaurari); fara Chromium repetat sau audituri istorice. Vezi `docs/r24107-release.md` si `docs/r24107-qa/`.

**Next: decizia proprietarului privind Basic si R25 Advanced.** R24.10.1-7 rafinare implementata, nu mai adauga etape obligatorii. Pastreaza cele doua conditii aprobate de proprietar, QA minimal si identitatea. R25.1 numai dupa acord explicit; nu publica fara acord. Nu confunda probele sintetice cu retentia reala.

---

# HANDOVER - R24.10.6 / Career & Football World (prioritate actuala)

Baza R24.10.5 SHA-256 `bee347b22fdaee95354e44e629021e7833469e599389abc6e8e463556b72ba68`. Calendar read-only: ultimele doua meciuri si maximum cinci viitoare confirmate, repaus in programul complet, tururi posibile distincte si fara fantome dupa eliminare; scadente, ferestre, contracte. Clasament cu zone reale, obiectiv, arhiva expandabila, explorator pastrat. Club: poveste din istoric, titluri/cupe separate, milestone-uri numai obtinute, fara noua stare. 33 JS protejate identice, motor/format/chei, opt teme si meniu R24.9 intacte. Static 4/4, Chromium izolat 5/5, zero erori, fixture natural AND seed2026 74 comenzi pana la S2 (3 victorii, loc 9/9 S1, eliminare nationala; fara promovare/trofeu/penalty natural). QA minimal. Vezi `docs/r24106-release.md`, `docs/r24106-qa/`. Nu publica.

**Next: R24.10.7 - Performance & Final Polish.** Profileaza proiectiile, validarea, DOM si salvarea lunga inainte de optimizare, nu modifica regulile si nu adauga conditii de aprobare. Advanced numai cu acord explicit al proprietarului.

---

# HANDOVER - R24.10.5 / Economic Calibration (prioritate actuala)

Baza exacta R24.10.4 SHA-256 `2e1b4ed9a4461da930020dad102b4213a22be5015184e76ac9d939a3f690c1c8`. Calibrare Basic unificat: valoarea OVR cu premium de crestere public bazat pe varsta/OVR si depreciere dupa 28 ani, rotunjire 50 EUR; salarii noi/reinnoiri mai progresive, plafon 48 EUR/30 zile. Contracte semnate si tranzactii vechi intacte; `pricingVersion:2` pe tranzactii noi, validator istoric pe snapshot, format mf-r24.8.3/chei pastrate; downgrade dupa tranzactii noi neasigurat. Buget discretionar scade rezerva 1500 si restantele, fara stergerea datoriei. Proiectie read-only amortizare stadion la cererea curenta. Motor sportiv, sanctiuni, opt teme, meniu, finantarea si costurile recurente pastrate. 25 sezoane distincte (14 candidat/11 control), 34 executii cu repetitii; CAN stres S1 restante 1334, S2 zero/sold 23057; GIB crestere S5 14291 fara restante; AND stadion 4000 cost, fara plus de bilete in trei sezoane. Nicio retrogradare in probe. Static 4/4, functional 65/65, Chromium izolat 6/6, zero erori. Nu relua suite istorice. Vezi `docs/r24105-release.md` si `docs/r24105-qa/`. Nu publica.

**Next: R24.10.6 - Career & Football World**, calendar/competitii/progres/poveste folosind motorul si datele existente; apoi R24.10.7 Performance & Final Polish. Nu adauga conditii de aprobare; Advanced doar cu acord explicit al proprietarului.

---

# HANDOVER - R24.10.4 / Squad & Market Refinement (prioritate actuala)

Baza exacta R24.10.3 SHA-256 `9eb462bd43338d4502ec78b864f76f0b8c28ef87dfc7bed00efc3874d4e5128e`. Profil comun pentru lot/oferte/vanzari/rapoarte, filtre post si sortari, statistici si contracte reale, comparatii cu titularul de OVR minim pe post sau jucatorul selectat, separare taxa/salariu/rezerva; reguli si actiuni complexe pliate la cerere, sectiune imprumuturi iesire. Remediat resetarea duratei contractului la redraw din selectie/monitorizare. Nicio schimbare de motor/dezvoltare/preturi/contracte/sanctiuni/codec/chei, format `mf-r24.8.3` si revizie meci 2 pastrate. Static 4/4, Chromium izolat 5/5, opt teme pe 390px plus 320px si desktop EN, zero erori, transfer liber verificat fata de comanda exacta a motorului. Snapshot AND/GIB/CAN seed 2026: 48/48 oferte club incapeau individual in bugetul de taxa initial, 36 liberi, 24 perechi OVR egal cu varste diferite. Exemple GIB 23/34 ani OVR69 ambele 17.700 EUR; CAN OVR81 ambele 21.300 EUR. Nu demonstreaza accesibilitatea salariilor viitoare sau echilibrul pe termen lung. `docs/r24104-release.md` si `docs/r24104-qa/`. QA minimal, fara rulari istorice sau simulari pentru UI. Nu publica.

**Next: R24.10.5 - Economic Calibration**: verifica valoarea jucatorilor fata de varsta/OVR/potential, recrutarea si costul salarial, investitii, redresare si retrogradare, economie AI. Ajusteaza numai dupa probe, fara rescriere retroactiva a soldurilor/contractelor. Apoi R24.10.6 Career & Football World si R24.10.7 Performance & Final Polish. R25 Advanced doar dupa acordul explicit al proprietarului. Nu adauga conditii de aprobare.

---

# HANDOVER - R24.10.3 / Sporting Calibration (prioritate actuala)

Baza exacta R24.10.2 SHA-256 `6f118a3f1e9529711cabeabf057007d68e48cf806378b6f8d5a3dd29068f196f`. AI alege dintre cele cinci formatii eligibile si adapteaza constructia, presingul si linia la lot. `balanceVersion:2` doar in meciuri noi ale Basic unificat; meci inceput si restul turului pastreaza revizia, editii pre-unificare intacte; format exterior mf-r24.8.3 si chei pastrate, downgrade in meci nou necompatibil. Fara conversie la citire. Economie/contracte/sanctiuni, opt teme si meniu R24.9 pastrate. Static 4/4, functional 60/60, 18.240 meciuri sintetice (38 x 240 x 2), 28 adversari initiali AND/CAN/ROU, toate cinci formatii in ansamblu, diferente mici nu absenta dominatiei. Un sezon natural AND, 93 comenzi/16 reluari minutul 15, Chromium izolat 5/5, zero erori. Nu este validare empirica pe fotbal real. Vezi `docs/r24103-release.md` si `docs/r24103-qa/`. Nu publica.

**Next: R24.10.4 - Squad & Market Refinement**, apoi economie, career/world, performance. R25 Advanced doar dupa acord explicit. QA proportional, fara verificari istorice si fara conditii noi de aprobare.

---

# HANDOVER - R24.10.2 / Match Experience (prioritate actuala)

Baza exacta R24.10.1 SHA-256 `833b2590eea61a28f978d999b315d154b45a573fc2d0eea0bbcb615299444e22`. Centru de meci comun campionat/cupe, tabela cu embleme, scor si minut, actiuni imediat accesibile, energie/schimbari ramase, statistici reale comparative, momente recente si jurnal complet, indicator decizii pregatite si protectie UI pentru rezerva duplicata sau prea multe schimbari. Feedback-ul exclude schimbarile medicale automate din interventiile managerului; intervalele nu dovedesc cauzalitate. Motor, economie, comenzi, salvari `mf-r24.8.3`, opt teme, RO/EN si meniul R24.9 intacte. Build R24.10.2. Static 4/4, Chromium izolat 5/5, zero erori, toate opt teme la 390px, Compact 320px, desktop EN 1440px. Cupa testata prin fixture obtinut natural. Vezi `docs/r24102-release.md`, `docs/r24102-qa/`. Fara suite istorice sau simulari de calibrare pentru UI. Nu publica.

**Next: R24.10.3 - Sporting Calibration**, apoi R24.10.4 Squad & Market Refinement, R24.10.5 Economic Calibration, R24.10.6 Career & Football World, R24.10.7 Performance & Final Polish. Etapele pot fi comasate daca sunt mici; nu sunt gate-uri suplimentare. Nu trece la Advanced fara acordul proprietarului.

---

# HANDOVER - R24.10.1 / Visual & UX Polish (prioritate actuala)

Baza exacta R24.9 SHA-256 `b00d5059ae2b65cee01cc93fe04980e41abea2d34f4f557ed1108101283ca832`. Proprietarul a aprobat etapa de rafinare Basic inainte de Advanced. Antet compact, emblema determinista din identitatea clubului, CTA de meci contextual, clasament prioritar si scurtaturi Lot/Competitii, Mai multe cu stare activa si inchidere in exterior/Escape. Semnatura R24.9, cele opt teme, RO/EN, acces gratuit si fondare unificata pastrate. Niciun modul al motorului sau al salvarilor schimbat; format `mf-r24.8.3`, build R24.10.1. Static 4/4, Chromium izolat 5/5, zero erori de pagina; 8 teme mobil, 320px Compact, desktop EN, navigare fara scrieri, reluare 15-30. Vezi `docs/r24101-release.md` si `docs/r24101-qa/`. Teste minimale, fara simulari si migrari istorice pentru schimbari vizuale. Nu publica.

**Next: R24.10.2 - Match Experience**, foloseste datele si comenzile existente; apoi R24.10.3 Sporting Calibration, R24.10.4 Squad & Market Refinement, R24.10.5 Economic Calibration, R24.10.6 Career & Football World, R24.10.7 Performance & Final Polish. Etapele pot fi comasate daca sunt mici; nu sunt gate-uri suplimentare. Nu trece la Advanced fara acordul proprietarului.

---

# HANDOVER - R24.9 / Semnatura vizuala (prioritate actuala)

Proprietarul a ales numai meniul principal din Visual First Impression, cu o amprenta memorabila, nu o noua mecanica. Monograma MF, sloganul si tunelul spre terenul luminat formeaza semnatura comuna celor opt teme. Sloturile ocupate primele, selectorul de tema/limba/moneda in acelasi meniu, fondarea si restul jocului nemodificate. Format `mf-r24.8.3` pastrat, build R24.9. Baza QA Minimal SHA-256 `8c2da0e66dc5674a0b7dcd6d3fca446764ed462cd08022a584dd48b890a70cfb`. Static 4/4, smoke UI 4/4, 0 erori de pagina, Chromium injectat, date sintetice. Vezi `docs/r249-release.md`, `docs/r249-qa/`. Verificarile raman minime. Nu confunda impactul vizual propus cu memorabilitate masurata. Nu adauga pasi de tutorial sau Advanced pana la decizia proprietarului privind intrarea in cariera. Nu publica.

---

# HANDOVER — R24.8.3 / QA Minimal (prioritate actuală)

Decizie proprietar: simplifică și staticul și toate verificările. Patru grupe statice fără dubluri, 55 teste Basic pentru motor/salvări și candidat final; modificări vizuale: static + smoke UI; documentație: fără QA runtime; sezon natural doar pentru schimbări relevante, un singur sezon implicit AND, alte cazuri explicit. `npm test` a trecut 4 grupe statice și 55/55 funcționale; patru probe negative ale verificatorului respinse corect, un sezon AND 101 comenzi și 16 restaurări. Nu relua testele dacă runtime-ul este neschimbat. Nu reintroduce verificări istorice sau condiții noi de aprobare. Runtime identic; fără publicare. Vezi `docs/r2483-qa-minimal.md` și `docs/development.md`.

---

# HANDOVER — R24.8.3 / QA Essential (prioritate actuală)

Decizie proprietar: păstrează doar verificările absolut necesare noului cod și motor. `npm test` = static curent + 55 teste funcționale; `test:season` pentru schimbări relevante de motor/economie/calendar, `test:browser` pentru UI. Eliminat fluxul automat vechi (migrări istorice, Master, Challenge, audituri și verificări legacy), păstrat ca istoric. 413/413 static, 55/55 teste, două sezoane naturale AND/CAN, 7/7 Chromium izolat. Runtime-ul R24.8.3 rămâne identic, inclusiv formatul salvărilor și buildul. Vezi `docs/r2483-qa-essential.md`. Doar cele două puncte de aprobare stabilite anterior; nicio publicare.

---

# HANDOVER — R24.8.3 / Unified Basic (prioritate actuală)

Bază exactă R24.8.2 SHA-256 `3d17385400791763429b6563f749ef6f57e85ca508491b02802124e2c821612f`. Candidat nepublicat. O singură ediție nouă Basic, fără selector de reguli la fondare, toate extensiile active; opt teme și selector principal păstrate. Cariere existente fără conversie automată, restart păstrează ediția. Format nou `mf-r24.8.3`, marker intern `basicEdition:1`. Model sportiv calibrat păstrat. Două puncte de aprobare: economie/contracte AI (suport 1100, bilet 2, sponsor și premii reduse, vânzare 50%, ieșire 5%, rezervă 1500; contracte AI domestice 2–3 ani și salarii lunar, fonduri reconciliate); sancțiuni pe categorie, coadă pe post, accidentări prioritare, fără reset automat, numai meci efectiv. 55 sezoane noi și 45 control distincte, 120 execuții inclusiv prefixe repetate. Static 419, regresii 333, 11 noi, Chromium 7, 79 asociații, 195 comenzi exacte R24.8.2/39 trasee. ROU10 54.796 EUR; AND25 97.045 EUR. Vezi `docs/r2483-release.md`, `docs/r2483-acceptance.md`, `docs/r2483-qa/`.

**Următorul pas:** proprietarul decide acceptarea celor două puncte, inclusiv politica de sancțiuni propusă și limitele economiei AI domestice. Fără selector de versiuni, fără migrări istorice sau alte gate-uri reintroduse. Nu declara toate criteriile istorice Basic 1.2 demonstrate. Nu publica/merge fără acord explicit. Restul handover este istoric, iar instrucțiunile de mai sus prevalează.

---

# HANDOVER — R24.8.2 / Compact UI & Seven Worlds Evolution (prioritate actuală)

Bază exactă R24.8 SHA-256 `41327baf5735e642f6a9e240f1717a2d8e3670a452b561af9085654453d83df1`; build r24.8.2, candidat nepublicat. Șapte teme originale + Compact Manager, selector în meniul principal cu aceeași preferință locală, Modern Football implicit. Dashboard cu date reale, opt secțiuni, meniu lateral desktop de la 900 px și bară inferioară mobil. RO/EN, acces gratuit, motor și salvări neschimbate, format maxim mf-r24.7d4. Static 419, regresii 298, teme 5, Chromium izolat 21 verificări/80 layouturi în două rulări/32 cicluri/zero erori, upgrade VM 8. Vezi `docs/r2482-release.md` și `docs/r2482-qa/`.

**Următorul pas:** economia și contractele AI, respectiv politica sancțiunilor (scope-ul R24.8.1 încă restant, deși UI R24.8.2 a fost prioritizată). Numai aceste două puncte condiționează aprobarea, conform deciziei proprietarului. Checklist curent `docs/r248-approval-revised.md`. Nu reintroduce migrări istorice sau alte gate-uri eliminate. Auditul istoric 19 D/25 P/2 N nu se modifică artificial. Nu publica fără acord explicit. Restul documentului este istoric, iar instrucțiunile de mai sus prevalează.

---

# DECIZIA PROPRIETARULUI — 9 decembrie 2026 (prioritate actuală)

Checklistul de aprobare R24.8 are **numai două puncte restante**: (1) echilibrare economică și contracte AI; (2) decizie privind politica sancțiunilor. Toate celelalte gate-uri din checklistul anterior sunt scoase din condițiile obligatorii de aprobare, inclusiv CI/Git/Node24/migrări, PWA, quota/conflicte între file, telefon/desktop, Drive și feedback. Nu le reintroduce ca blocaje de aprobare fără o nouă decizie a proprietarului. Nu declara probele neexecutate ca trecute și nu modifica retrospectiv auditul 19 D / 25 P / 2 N. Vezi `Manager-Football-World-R24.8-Checklist-Aprobare-Revizuit.md` (document separat, decizie ulterioară arhivei R24.8).

**Următorul pas R24.8.1 — Economic Balance, AI Contracts & Sanctions Policy:** investighează și calibrează economia, implementează continuitatea contractelor AI și prezintă opțiunile de politică a sancțiunilor pentru decizie explicită. Testează modificările, păstrează salvările și nu publica/merge fără acord. Această decizie înlocuiește propunerea anterioară de gate tehnic; documentația de mai jos rămâne istorică.

---

# HANDOVER — R24.8 / Basic Final Acceptance (candidat de audit, NO-GO)

Bază exactă R24.7D.4 SHA-256 `6d6d72d2b0f1b842fd96e99a83dcec5b53c7f89aa7bd6704fd7214b27e721099`, build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.8`. Corecție `js/r23-slots.js`: import envelope compact + alegere explicită Standard scrie JSON portabil exact; omiterea parametrului păstrează API vechi, alegere compact păstrată, quota/refuz/retry fără pierdere. Format maxim rămâne `mf-r24.7d4`, nicio migrare, motor/finanțe/catalog/codec/Drive byte identice, 58/59 fișiere runtime protejate. Calendar actual 174 divizii × 2 mărimi: ultima zi maximă 338, accidentarea de 28 zile expiră cel târziu ziua 366; conflictul de două accidentări la rollover nu rezultă natural din calendarul actual, refuz defensiv păstrat; coada sancțiunilor rămâne provizorie. Matrice consolidată 19 D / 25 P / 2 N (B30 scouting/quote și B45 proiecții locale promovate pe probe integrate; online 12/12 nevalidate). Static 419, regresii 298/298 (7 noi), suită arhivă 637/637 (87 Master; pornită cu 6/7 teste noi, B30 trecut separat în regresia finală), 39 trasee și 195 comenzi exacte R24.7D.4, 10 Chromium izolat fără erori, 8 upgrade VM, 3 sezoane motor clasic ROU/ENG/CAN. 45 sezoane executate (AND25/GIB10/CAN10; CAN primele 5 reiau configurație D.4), 4.308 comenzi, 274 tranzacții manager, 103 împrumuturi unilaterale cu revenire, 90 schimburi AI, 784 roundtrip minut 15, 90 checkpoint-uri anuale + 3 finale. Sold AND S25 479.110 EUR; 1.502.827/722.919 bytes standard/compact după rollover. Excedentul persistă, quota 5 MiB doar model/proiecție. HTTP loopback BLOCKED, migrările istorice 0/6 din lipsă Git, Node22 nu Node24; CI/PWA/telefon/quota/Drive/feedback reale restante. Vezi `docs/r248-release.md`, `docs/r248-acceptance.md`, `docs/r248-staging-checklist.md`, `docs/r248-qa/`.

**Pas următor propus R24.8.1:** gate tehnic real + decizie explicită proprietar privind standardul Basic (strict sau revizuire versionată), eligibilitatea strictă vs coada provizorie, limitele lumii AI și obiectivele de calibrare. Corectează blocajele demonstrate și validează pe staging separat; nu declara Basic complet, nu trece la Advanced/online și nu publica/merge fără acord. Nu șterge salvări, export înainte de update. Candidatul ZIP nu este checkout Git; nu atribui SHA de commit.

---

# HANDOVER — R24.7D.4 / Registration & Competition Rules (candidat)

Bază exactă R24.7D.3 SHA-256 `bdcf7b615cb4d75975c83099e88ba5e4817b8462d808fd7bd84ca2f7d66e4d06`. Opt-in Competiție→Înscriere la început curat de sezon cu marketTerms, `registrationBasic.version:1`, format `mf-r24.7d4`. Lot 18–24; liste independente 24 campionat / 22 cupă națională / 20 cupe internaționale, minim 18 și 2/6/6/4, ferestre existente, refuz XI/sub neînscris, reset liste la sezon nou fără arhivă completă de înscrieri. Împrumut unilateral de ieșire în divizia activă cu taxă 10% valoare, rezervă loc pentru revenire, AI temporar rezervat, contract original păstrat; salariul presupus plătit de beneficiar, fără registru AI complet. Sancțiunile realilor reveniți nu se șterg; coada provizorie amână suprapunerile pe post (jucătorul poate juca înaintea activării, serviciul poate întârzia); două accidentări active simultane la același post pot bloca rollover `registrationInjuryConflict`, neprobat natural. Nu declară eligibilitate completă. Kernel modificat condițional doar pentru roster/restricții (`absentRoles`), formule scor/finanțe, rezerva 1500 EUR, catalog, chei, codec și Drive păstrate. Static 419, 291 unitare distincte, 2482 comenzi identice în 30 trasee fără opt-in, 8 Chromium izolat fără erori, 8 upgrade VM, 15 sezoane naturale noi / 1459 comenzi / 117 tranzacții proprii / 28 ieșiri + 15 intrări unilaterale cu revenire / 30 schimburi AI / 260 restaurări minut 15 / 30 checkpoint-uri anuale + 3 finale. Solduri S5 127.967–150.425 EUR, excedentul rămâne. Vezi `docs/r247d4-release.md`, `docs/r247d4-registration-acceptance.md`, `docs/r247d4-qa/`. 17 D/27 P/2 N, online nevalidat. Urmează R24.8: audit consolidat B01–B46 și acceptanță, decizie explicită proprietar privind limitele Basic, coada sancțiunilor, conflictul accidentărilor și AI; nu promovare automată. CI/Git/Node24/PWA/quota/telefon/Drive/feedback reale restante. Nu Advanced/online și nu publica fără acord. Backup anterior activării pentru downgrade; nu șterge datele site-ului.

---

# HANDOVER — R24.7D.3 / Market, Contracts & Eligibility (candidat)

Bază exactă R24.7D.2 SHA-256 `be4426fd3848c9c7f9c7c6584e57724462258f544a815f03ff1da67a7b8973cf`. Opt-in Market→Oferte, contracte și eligibilitate, lot variabil activ; `marketTerms.version:1`, format `mf-r24.7d3`, `firstDeal` păstrează prefixul istoric. Quote valabil în ziua sportivă, contract permanent 1–3 sezoane ales, termeni confirmați în jurnal, împrumut de intrare fără schimb (AI temporar liber, revine la rollover), acoperirea permanentă obligatorie. Noii liberi revandabili după sezon încheiat și 900 minute ligă în sezoane încheiate; contractele/soldurile vechi nemodificate. Sancțiunile rămân pe competiție la rollover cu excepția celor mutați la revenirea împrumuturilor; fără înscriere separată, acumulare galbene, împrumut unilateral de ieșire sau contracte AI complete. Kernel, rezerva 1500 EUR, formule financiare, chei, codec, Drive păstrate. Static 419, 280 unitare distincte, 1966 comenzi identice în 24 trasee fără opt-in, 9 Chromium izolat, 8 update VM, 35 sezoane naturale noi (25 opt-in + 10 control), 3161 comenzi, 112 tranzacții opt-in, 28 împrumuturi unilaterale returnate, 70 schimburi AI incluzând control, 620 restaurări minut 15. AND flip sold S5 197.131→155.490, GIB 188.354→136.599 EUR, excesul rămâne. Vezi `docs/r247d3-release.md`, `docs/r247d3-market-acceptance.md`, `docs/r247d3-qa/`. 17 D/27 P/2 N; O01–O12 nevalidate. Urmează R24.7D.4 propus (înscriere/competiții, eligibilitate la reveniri, împrumuturi de ieșire, delimitare AI Basic), R24.8 după lacune și gate-uri reale (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nu Advanced/online și nu publica fără acord. Backup anterior activării pentru downgrade; nu șterge datele site-ului.

---

# HANDOVER — R24.7D.2 / Squad & World Completion (candidat)

Bază exactă R24.7D SHA-256 `eb34f04b071708a54fd6b8899f85c37b3fd657caf4cca26f56fee17717d73dd5`. Lot manager 18–24 opt-in Market→Lot variabil, prag 2/6/6/4, format `mf-r24.7d2`, `rosterBasic.version:1`; cumpărări/liberi fără plecare, vânzări surplus fără înlocuitor, împrumuturile rămân reciproce. AI-AI în divizia domestică activă, max. un schimb/fereastră, diferență de valoare, identități și statistici păstrate, fonduri reconciliate. Nu migrare automată, rezervă 1500 EUR, formule/kernel și reset eligibilitate păstrate, backup anterior necesar la downgrade. Static 419, 268 unitare distincte, 1450 comenzi identice în 18 trasee fără activare, 8 Chromium izolat, 8 update VM, 15 sezoane naturale / 1372 comenzi / 75 tranzacții proprii / 30 schimburi AI / 260 restaurări minut 15 / 30 checkpoint-uri anuale. Solduri S5 145.666–154.971 EUR, excedentul este o limită reală în strategia de lichidare a surplusului. Vezi `docs/r247d2-release.md`, `docs/r247d2-squad-world-acceptance.md`, `docs/r247d2-qa/`. 17 D/27 P/2 N, online nevalidat. Urmează R24.7D.3 propus: contracte/termene, eligibilitate la rollover, înscriere/împrumuturi, reguli competiționale și calibrare piață; R24.8 după lacune și gate-uri reale (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nu Advanced/online și nu publica fără acord. Nu șterge datele site-ului.

---

# HANDOVER - R24.7D / Basic Completion (increment 1)

Baza exacta R24.7C SHA-256 `7551f1ab4e25900049c771b1c65db7b23f6a0f8393541c8b7eca61cbca3f9e44`. Instrumente management opt-in, Club Basic intre meciuri: format `mf-r24.7d`, `managementBasic.version:1`, capitan +0.005 la kickoff daca titular (cap 1.06), delegare XI/antrenament opt-out, inbox 80 si scouting datat 32. Nicio conversie automata; balanceVersion si formatul vechi raman pentru neactivat; backup anterior necesar la downgrade. Restart pastreaza editia, reseteaza deciziile. R22/Drive/OAuth/codec/calendar/market/finante/kernel si rezerva 1500 EUR neschimbate, lot 18. Static 419/419, 256 unitare distincte, 934 comenzi paritate cu R24.7C, 11 Chromium izolat, 8 update VM, 25 sezoane naturale noi / 2681 comenzi / 50 tranzactii / 452 resume la minut 15 / 57 checkpoint-uri. B28 si B34 D scope: 17 D,27 P,2 N, online nevalidat. Vezi `docs/r247d-release.md`, `docs/r247d-management-acceptance.md`, `docs/r247d-qa/`. Urmeaza **R24.7D.2**, contract lot variabil si eligibilitate/transferuri/contracte, continuitate AI minima, termene si lacune Basic ramase; nu reduce matricea si nu trece la Advanced/online. R24.8 numai dupa completari si gate-uri (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nicio publicare fara acceptanta proprietarului. Nu sterge datele site-ului.

---

# HANDOVER - R24.7C / Sports & Financial Balance

Baza exacta R24.7B SHA-256 `2daebdbc3fe6502cbfc03a48808bd749f3558bd02f16c851cdb2a8b858e70c6a`. Editie experimentala opt-in NUMAI la fondare: `balanceVersion:1`, format `mf-r24.7c`; standard implicit si toate carierele vechi neschimbate. Rezerva 1500 EUR si lot fix 18 pastrate. Venit periodic 2000->1500, bilet 4->3; diferente sportive moderate, xG include portarul in noua editie. Restart pastreaza editia; exportul calibrat nu este citibil de R24.7B, nici dupa revenirea la stocare standard. 1378 comenzi identice pe reguli vechi, 10240 meciuri sintetice, 35 sezoane standard/50 calibrate distincte, AND25 sold 570200 EUR, compact 668091 bytes. Static 419, unitare 244 distincte, Chromium izolat 10/10, update VM 8/8. Exces pasiv redus dar nu eliminat; nu pretinde echilibru universal. Vezi `docs/r247c-release.md`, `docs/r247c-balance-acceptance.md`, `docs/r247c-qa/`. R24.7D completari Basic, apoi R24.8 acceptanta; 15 D/29 P/2 N, online nevalidat. CI/telefon/PWA/quota/Drive reale si feedback restante. Nicio publicare fara acceptanta proprietarului.

---

# HANDOVER - R24.7B / Persistence

Baza R24.7A SHA-256 `5d394deb7df4061897405bfd7a34f03cf7cdcf7eb615763fc60f49d28de51404`. Codec local `mfw-local-lz1` opt-in, export portabil `mf-r24.6`, reversibil cu spatiu suficient, import direct compact. 49.71% reducere pe checkpoint AND 2026 dupa 25 sezoane, quota 5 MiB doar simulata, motor/progres neschimbate. Vezi `docs/r247b-release.md`, `docs/r247b-persistence-acceptance.md`, `docs/r247b-qa/`. Urmeaza R24.7C echilibrare, apoi completari Basic si acceptanta. CI/PWA/telefon/Drive reale restante. Nu publica fara aprobarea proprietarului. Static 419/419, 235 teste unitare distincte (207+12+16), Chromium izolat 11/11, upgrade VM 8/8, model stocare 7/7.

---

# HANDOVER - R24.7A / Basic Integration

Baza R24.6 SHA-256 `226667eb8810abad909c39c5f9e5c0315e65d0dfa8bd3f9e3540ee30d7b5fd1c`. Core query briefing, UI contextuala si recomandare de antrenament prin comanda existenta; format mf-r24.6 si motor sport/economie neschimbate, 17 fisiere identice byte. 411 static, 223 teste distincte, 10 Chromium izolat, 8 upgrade VM, 45 sezoane naturale, 2000 meciuri artificiale. Audit 15 D, 29 P, 2 N. Vezi `docs/r247-release.md`, `docs/r247-acceptance.md` si `docs/r247-qa/`. Test quota browser BLOCKED, sold excedentar in scenarii pasive; urmatorul increment R24.7B persistenta/scalare, apoi echilibrare si completari Basic. CI/PWA/telefon/Drive/feedback utilizatori restante. Nu publica fara acceptanta proprietarului.

---

# HANDOVER - R24.6 / Club Basic

Baza R24.5 SHA-256 `438bcba8552c1880403d4a2768feb06f178f374c69a0bb74d779ceb557144140`. Modul `js/r24-club.js`, jurnal determinist, comenzi Career Core si finante reconciliate. Format `mf-r24.6`, activare confirmata la inceput curat de sezon; restart pastreaza editia. Rezerva 1500 si lot fix 18 neschimbate. Static 411/411, unitare 213 distincte, Chromium izolat 10/10, upgrade VM 8/8, 9 sezoane / 884 rezultate liga / 63 cupa / 31 investitii / 9 sponsori; 124 comenzi fara activare identice. Vezi `docs/r246-release.md` si `docs/r246-qa/`. Urmeaza R24.7 Basic Integration, audit 46 criterii, completare sisteme transversale si echilibrare. CI/PWA/telefon/Drive reale restante. Nicio publicare fara acceptanta.

---

# HANDOVER - R24.5 / Competition Basic

Baza R24.4 SHA-256 `acf2fb92a14b23ee4ccafcde41d3e0117d375f671d8effeb8dd09e1b3336bac1`. Modul `js/r24-competition.js`, Career Core, national cup kind `national`, arhiva anuala domestic si foreign top league, read-only league/club explorer. Format `mf-r24.5`, opt-in la inceput curat de sezon, restart pastreaza editia. Calendar cupa pas 5 zile; rezerva 1500 EUR neschimbata. Static 403/403, unitare 200 distincte, Chromium izolat 12/12, upgrade VM 8/8, 9 sezoane / 884 rezultate campionat / 63 cupa / 702 tabele externe, 114 comenzi fara activare identice. Vezi `docs/r245-release.md`, `docs/r245-qa/`; model extern limitat la prima liga, loturi proiectate, fara AI-AI complet; lot fix 18, reset indisponibilitati. Arhiva creste, quota telefon si CI/PWA/Drive reale restante. Urmeaza R24.6 Club Basic si R24.7 Integration; nu publica fara acceptanta.

---

# HANDOVER - R24.4 / Market Basic

Baza R24.3B SHA-256 `6c5b6844ecc5339b3a77520f0b55b9d5d15a083ffbb96b5f740a4b4a97643ef7`. Modul `js/r24-market.js`, comenzi Career Core, identitati persistente, tranzactii cu doua contraparti, contracte si sold comun, rezerva 1500 EUR. Format `mf-r24.4` la fondare UI sau activare explicita la inceput curat de sezon, cu Squad Basic. Lot fix 18, imprumut reciproc, reset indisponibilitati la rollover doar cu Market. Piata locala, fonduri AI partiale, fara multiplayer. Static 395/395, unitare 190/190, Chromium izolat 16/16, upgrade VM 8/8, 9 sezoane naturale / 884 rezultate / 36 tranzactii; 110 comenzi fara activare identice byte. Detalii si limite: `docs/r244-release.md`, `docs/r244-qa/`. CI/PWA/telefon/Drive reale restante. Urmeaza R24.5 Competition Basic; nu publica fara acceptanta.

---

# HANDOVER - R24.3B / Squad Basic

Baza exacta R24.3A SHA-256 `33e17cddbbc275baa8815d0cea32f01ed52d4c3dcbd970a0982a4c9973e7ea5d`. Modul `js/r24-squad.js` headless, profiluri pe ID, antrenament determinist, contracte/expirare, plata salariilor si restante in tranzactia comuna. Factor de forma/moral/coeziune la startul meciului. Format `mf-r24.3b` numai la fondare UI sau activare explicita intre meciuri. Rezerva 1500 EUR neschimbata. Static 387, unitare 174, Chromium 22, upgrade VM 8; 9 sezoane naturale / 884 rezultate / 108 scadente; 110 comenzi fara Squad identice byte. Detalii, QA si limite in `docs/r243b-release.md` si `docs/r243b-qa/`. Nu publica fara acceptanta. CI/PWA/telefon/Drive reale restante. Urmeaza R24.4 Market Basic (transferuri multi-club, vanzari, imprumuturi, liberi, scouting); apoi Competition si Club Basic. Tranzitii conservatoare, pastrare ID-uri si progres, lot 18 doar pana la modelul de eligibilitate extins. Multiplayer pregatit contractual, nu functional.

---

# HANDOVER - R24.3A / Financial Core Basic

Baza exacta R24.2B SHA-256 `5f41fc2285975da59de884828fc8307ecb0aee86cca9ce512bf8ba74639a667e`. Modul `js/r24-finance.js` headless; `finance` registru unic EUR, disponibil derivat, scadente din calendar, costuri si venituri aplicate atomic in comanda carierei. `mf-r24.3a` activat numai explicit pentru cariere existente Basic sau la fondare UI. Restart pastreaza regulile. Fara buget paralel. Vezi `docs/r243a-release.md` si `docs/r243a-qa/`. Static 379, unitare 160, Chromium izolat 17, upgrade VM 8; 11 sezoane naturale / 1066 rezultate, 110 comenzi fara finante identice byte cu baza. Parametri provizorii; niciun server/multiplayer, salariu individual sau PWA/CI/telefon/Drive real validate. Nu publica fara acceptanta. Urmeaza R24.3B Squad Basic: potential, antrenament, forma, moral, contracte, salarii si scadente prin soldul comun. Apoi Market/Competition/Club Basic.

---

# HANDOVER - R24.2B / Calendar, eligibility and Match Basic

Baza exacta R24.2A SHA-256 `06c01599cc4fb3c791a8bdda28e8b86b8814499c5552ea77fec84510dc799a15`. Contract headless `js/r24-calendar.js`, registru rar basic.availability, match.basic, noul format `mf-r24.2b` numai la cariere noi din UI ori activare explicita; meciurile/turneele vechi nu sunt migrate in curs. Vezi `docs/r242b-release.md` si QA. Teste 371 statice, 148 unitare, 18 Chromium izolat, 8 upgrade VM; 11 sezoane naturale Basic / 1066 rezultate si 110 comenzi pe vechile reguli identice byte. Parametri de model provizorii; protectia lotului fix (o restrictie activa pe post), suspendare un meci in categorie, fara acumulare galbene intre meciuri. Nu pretinde Basic complet, PWA/CI/telefon/Drive real sau multiplayer functional. Urmatorul pas R24.3A - Financial Core Basic, utilizeaza `calendar.advanced` si contractele Career Core, apoi Squad/Market/Competition/Club Basic. Nu aprofunda un domeniu inainte de completarea Basic. Nicio publicare fara acceptanta.

---

# HANDOVER — R24.2A / Basic Foundation

Baza exacta R24.1.3 SHA-256 `48106f1d664358538bd545f82121bf7ec6549345f23f9da7af849bca0cf4353d`. Arhitectura aprobata Basic 1.2 (46 criterii Basic + 12 online, nu toate implementate). Contractul nou este in `js/r24-core.js`, `js/r24-local-session.js`; UI foloseste noua cale de comenzi si read models. Reguli r23, save keys/schema si legacy intacte. Verificari: static 363/363, motor 105/105, Core 14/14, extra 16/16, Chromium izolat 12/12, upgrade VM 8/8, 25 sezoane / 1375 tranzitii identice. Scope local per slot, dedup in sesiune, nu autoritate multiplayer persistenta. Calendar proiectat din starea veche, nu calendar nou de scadente. Fara publicare. Urmatorul increment R24.2B — Calendar/eligibilitate/Match Basic; continua etapele Basic din `docs/r242a-release.md`, nu vechiul roadmap de aprofundare prematura. CI Node24, HTTP/HTTPS PWA, telefon si Drive reale restante.

---

# HANDOVER — R24.1.3 / Eliminarea repetitiilor

Baza R24.1.2 SHA-256 `f7df898c4f3313e81dce8cb2fef869c7f0ab4bdc44a6d3fe236e13833184f84d`. Manage career doar din meniul principal; Club nu mai afiseaza administrarea, Your journey sau istoricul duplicat. Identitatea este in antet. Match pastreaza obiectivul sezonului, Competition istoricul complet, Club palmaresul si bugetul. Motorul, datele salvarilor, Drive si recuperarea istorica sunt intacte. Verificari: static 347/347, motor 105/105, regresii 16/16, raport final Chromium 21 probe fara erori (timeout wrapper, exit neconfirmat), upgrade VM 8/8. Vezi `docs/r2413-release.md` si `docs/r2413-qa/`. CI/PWA/telefon reale restante. Nu publica fara acceptanta proprietarului. Urmatorul pas sportiv: R24.2.

---

# HANDOVER — R24.1.2 / Preferinte globale

Baza exacta R24.1.1, SHA-256 `d0cb455f6f470526fc8ac31b4f65885008911b120486033363e82bd4c1b189a8`. Bara de limba/moneda/tema este vizibila in meniul principal, ascunsa cat timp cariera este activa. Butonul Main menu / Meniu principal revine la inceputul meniului. Nicio modificare de motor sau salvare. Teste: static 347/347; R23/R24 105/105; offline/localizare/codec 16/16; Chromium izolat 17/17; actualizare VM 8/8. Testul real PWA extins dar neexecutat. Vezi `docs/r2412-release.md` si `docs/r2412-qa/`. Urmeaza R24.2 roluri individuale, opozitie tactica. Nu publica fara acceptanta proprietarului.

---

# HANDOVER — R24.1.1 / Club si administrarea carierei

Baza exacta R24.1, SHA-256 `4e48aa75b9517b5740eba3258d6a5b6913d4e5a5ba87cf5ef0df7a936f11c721`. Cerinta proprietarului: adauga Club, Delete si Restart, scoate orice referinta vizibila la Classic Mode R22 din interfata standard. Realizat fara modificarea motorului sportiv, a cheilor ori a formatului de salvare. Ruta tehnica separata `index.html?recovery=1` pe aceeasi origine, fara link in interfata. Inainte de productie: exporturi, verificarea carierelor reale, comunicarea rutei de recuperare utilizatorilor existenti, CI si testare telefon/PWA. Nu sterge datele browserului.

Dovezi si limite: `docs/r2411-release.md`, `docs/r2411-qa/`. Static 347/347; R23/R24 105/105; offline/localizare/codec 16/16; Chromium izolat 13/13; update VM 8/8. Navigarea reala spre recuperare a fost blocata, testata separat in VM si cu DOM echivalent. Nu declara PWA/Drive/CI reale validate. Nicio publicare. Urmatorul pas: R24.2, roluri individuale si adversari tactici.

---

# HANDOVER — R24.1 / Profunzime sportiva (prioritate actuala)

**Start small. Dream big.** Baza: R23.7 RC1 livrat (SHA-256 `b14252d94de625fed05a7ce0fc19a7d84874017ce3c514bdd0604ca7198ab17e`). Proprietarul a declarat acceptanta RC1; nu am inspectat independent acceptanta sau starea repo-ului live. Nu publica fara acord. R24.1 ofera cinci formatii, numai pre-meci; AI 4-3-3, roluri de grup GK/DEF/MID/FWD. Marcaj `tacticalVersion:1`, format `mf-r24.1`; backup exportat RC1 pentru downgrade. Nu sterge datele site-ului. R22, economie, piata, Drive, sloturi si catalog nemodificate.

Dovezi: `docs/r241-release.md`, `docs/r241-qa/`, `tests/r241-tactics.test.mjs`, `scripts/check-r241-shapes.mjs`, `scripts/check-r241-browser-isolated.py`, `scripts/check-r241-upgrade.mjs`. Node22: static 347/347, R23/R24 99/99, offline/localizare/codec 16/16, Chromium izolat 8+16, update VM 8/8, 360 stari cariera si 400 meciuri de baza identice cu RC1, laborator 2.000 meciuri. Nu confunda VM si browser injectat cu PWA real. Node24, CI, telefon si Drive reale restante pentru noul candidat.

**Pas concret urmator:** R24.2, roluri fotbalistice si opozitie tactica (adversar AI cu formatii diverse si reactii explicabile); testam daca alegerea jucatorului potrivit si planul managerului schimba coerent fazele, fara formula dominanta sau complexitate administrativa. Inaintea integrarii publice a R24.1: testeaza noul candidat pe telefon, export si restaurare in slot liber, compatibilitatea R22, CI si upgrade. Nu considera user acceptance pe RC1 ca acceptanta R24.1.

---

# HANDOVER — R23.7 / 1.0 Beta RC1

Baza exacta R23.6.1 (SHA-256 `17d7e00649d82e3f4bbd4ee3cf04e51e78c8f48d28160858336b3f51a417fcab`). Inghet functional. Nicio publicare. Urmatorul pas este acceptanta reala din `docs/r237-staging-checklist.md`, nu inca un prototip economic sau sportiv. Dovezi in `docs/r237-qa/`, rezultate si limite in `docs/r237-release.md`. Candidatul complet se compara cu main in PR, staging foloseste pachetul fara CNAME pe origine separata. Node24, Git/CI, migrari, browser/PWA real, Drive clasic autorizat si backup R23 acceptat sunt restante. Nu sterge salvari; R22 ramane clasic; carierele R23 nu sunt migrate in R22.

---

# HANDOVER - R23.6.1 / 1.0 Beta (prioritate actuala; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** Managerul si povestea clubului in centru. Aproximativ 10 jucatori live; nu publica/merge, nu rescrie datele existente fara acord. Baza: arhiva R23.6, SHA-256 `c53dcc2b7e2c2ff148becc3a5e4344d4e5c834384c5593c155fd33d1b31eb747`.

R23.6.1: loturi externe deterministe pe seed/ID club/sezon, dezvoltare pe varsta, pensionari si reinnoire sportiva, fara piata globala complexa. Cupa foloseste clasamentul si lotul real al rivalilor din tara managerului. Politica provizorie >=12 cluburi in prima liga din catalog: 2 locuri eligibile per competitie; 58 asociatii cu 2, 21 cu 1. Europa 1-2/3-4/5-6 sau 1/2/3; alte regiuni 1-2 sau 1. Maximum 2 cluburi per asociatie, cupa 8/4/2; selectia AI este un esantion din eligibili, nu calificarea tuturor. Istoric al cupelor urmarite, memorie intalniri si loturi, nu univers complet extern etapa cu etapa. Marcaj `poolVersion:1`, format `mf-r23.6.1` numai dupa deschiderea cupei noi; turneele vechi si arhivele lor intacte. R23.6 nu citeste noul format; backup inainte de upgrade/downgrade. Nu inventa vechile loturi externe lipsa din istoric. Nicio schimbare la R22, codec, Drive/OAuth, chei sloturi, catalog, formule meci si economie.

Probe: Node22.16.0, static 347/347, R23 91/91 (9 noi), R22 25/25, offline VM 8/8, upgrade VM 8/8, Chromium izolat 33/33. 24 sezoane CAN/GIB/AND seed2026, 2.086 meciuri liga, 12 turnee/72 meciuri, 19 calificari externe, 1.900 stari domestice identice cu R23.6, 119 restaurari, 2 reaparitii cluburi straine si 31/36 identitati pastrate. HTTP loopback ERR_BLOCKED_BY_ADMINISTRATOR; stocarea simulata/VM NU certifica PWA/Drive/telefon. Vezi `docs/r2361-release.md` si `docs/r2361-qa/`.

**Pas urmator:** inghet functional. Staging separat (alta origine), Node24 si CI complet, testare reala telefon/desktop, actualizare/offline/restart/rollback, protectia carierelor R22/R23, Drive clasic cu cont autorizat si decizie explicita privind backup-ul manual R23. Feedback voluntar privind experienta manageriala. Fara economie noua si fara publicare pana la acceptanta proprietarului. Nu sterge datele site-ului.

---

# HANDOVER — R23.6 / 1.0 Beta (prioritate actuală; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** Fotbalul și managerul înaintea administrației. Aproximativ 10 jucători live: păstrează toate carierele, nu publica sau merge fără acord. Bază: arhiva completă R23.5.1 SHA-256 `405136a7db862e45c9d0bcf31f7bd20c92427103aa66c94c369acb3bb83dac9a`.

R23.6 integrează pagina principală și 3 sloturi R23 independente (`mf.r23.1.preview.career`, `.2`, `.3`), cu cariera ocupată înaintea sloturilor libere, adversar/minut, scurtătură clasic, export/restore numai individual și ștergere confirmată. Nicio migrare automată și nicio schimbare de format. Recitirea scrierii, conflictele, blocarea update/writer, erorile de cotă și starea deteriorată sunt gestionate explicit. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, R23 match/career, codec, catalog, Drive/OAuth identice. R23 nu are Drive; exportă toate sloturile înainte de downgrade (R23.5.1 vede doar slotul 1). Nu șterge datele browserului.

Probe Node 22.16.0: 347/347 static, 82/82 R23 (10 noi), 25/25 regresii R22 țintite, 8/8 offline VM, 8/8 upgrade VM pe resursele exacte R23.5.1/R23.6 (49/50 asset-uri), 53/53 Chromium izolat (16 noi + 37 regresii), zero erori de pagină. HTTP `ERR_BLOCKED_BY_ADMINISTRATOR`. Simularea cache-ului și a stocării NU validează PWA/browser/telefon/Drive reale. Node24, checkout Git, migrări și npm test integral, dispozitive, OAuth/Drive real, feedback rămân restante. Fișa `docs/r236-release.md`, dovezi `docs/r236-qa/`.

**Pas concret R23.6.1:** îngheț funcțional; candidat de staging pe origine separată, checkout Git/CI integral, acceptanță reală pe telefon/desktop, păstrarea carierelor R22 și R23 la actualizare/offline/restart/rollback, cont Drive clasic autorizat; confirmare explicită privind backup-ul manual R23 sau integrare separată. Feedback voluntar cu date de test. Corectează problemele constatate, nu extinde economia. Publicare numai după poarta de lansare și aprobarea proprietarului. Citește `AGENTS.md`, `docs/r236-release.md` și carta de design.

---

# HANDOVER — R23.5.1 (prioritate actuală; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** 1.0 Beta, fotbalul și managerul înaintea administrației. Aproximativ 10 jucători live: păstrează toate carierele, nu publica sau merge fără acord. Bază exactă: arhiva completă R23.5.

R23.5.1 adaugă Liga de Elită (loc 1), Cupa Federațiilor (loc 2), Cupa Orizont (loc 3), Supercupa Europei (opțională după trofeu Elite/Federații), cinci cupe continentale pentru campioni naționali și Mondialul după trofeul continental principal. Meci unic, post-sezon, 8/4/2 echipe; adversari din ligile externe simulate, șase campioane continentale și două finaliste la Mondial. Calificări externe consultabile. Fără coeficienți sau administrație nouă. Format mf-r23.5.1 doar la intrarea într-un turneu nou; cupa veche directă R23.5 poate continua, apoi noile reguli. Cheia R23 păstrată, exportă backup compatibil înainte de downgrade. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, match R23, codec, Drive/OAuth, catalog identice.

Probe Node22.16.0: static 339/339, 72/72 R23 (10 noi), 12/12 regresii R22 țintite, 37/37 Chromium izolat (14 noi + 23 regresii); 24 sezoane CAN/GIB/AND seed2026, 2.086 meciuri ligă (422 manager), 47 semnări, 1.900 instantanee domestice paritate R23.5, 12 turnee/72 meciuri (16 manager), 19 calificări externe, 112 roundtrip/replay. CAN trofeu continental S8 și semifinală mondială; GIB participări Orizont S4, Federații S6, finală Elite S8; AND promovare S5, Orizont S6, Elite S7. Trofeele europene/Supercupa verificate în fixture controlat, nu natural. HTTP BLOCKED (administrator); Node24/Git/migrări/npm test integral/PWA actualizare-rollback/offline/dispozitive/Drive și feedback real restante. Fișa `docs/r2351-release.md`, dovezi `docs/r2351-qa/`. Testele istorice R23.5 folosesc snapshot legacy pentru intrare, apoi motorul actual; scripturile vechi de parcurs/browser se rulează pe arhiva veche.

**Pas concret R23.6:** candidat 1.0 Beta; închide extinderea funcțională, integrează și simplifică accesul, protejează carierele R22, gestionează sloturi R23 și export/restore, verifică PWA update/offline/rollback, mobil și Drive. Staging separat, backup cu acord, feedback voluntar de la jucători, plan rollback. Nu activa public fără aprobarea proprietarului. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.5 (prioritate actuală)

**Start small. Dream big. Conquer the football world.** Proprietarul dorește 1.0 Beta, nu complexitate economică. Aproximativ 10 jucători live: păstrează carierele, nu publica sau merge fără acord. Bază exactă: arhiva R23.4.

R23.5 adaugă Cupa Mondială a Campionilor fictivă, opțională după titlu în prima divizie, 8 campioane/6 regiuni, simulare externă rating-based, trei tururi, penalty-uri, meciuri cu același nucleu sportiv și comenzi `cup-*`. Cupa după campionat, stare/RNG/statistici separate, istoric persistent, fără efect domestic sau economic. Format mf-r23.5 numai după intrare, cheia veche neschimbată, exportă backup înainte de downgrade. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, match R23, codec, Drive/OAuth, catalog identice.

Probe Node22.16.0: 339/339 static, 62/62 R23 (9 noi), 12/12 R22 țintit, 32/32 Chromium izolat (9 cupă + 23 regresii fără cupă), 20 sezoane naturale CAN/GIB/AND seed2026 cu 1.780 meciuri ligă, 356 user, 41 semnări, 845 instantanee identice R23.4 înainte de cupă; 3 turnee/21 meciuri, 3 user, 7 departajări, 21 roundtrip-uri. Titluri CAN S5, GIB S8, AND S7 după promovare S5; toate eliminate în sferturi final-runtime. Proba CAN finală preliminară a fost înlocuită după corecția seed-urilor internaționale; nu dubla. Victorie mondială doar fixture controlat. HTTP BLOCKED; Node24/Git/migrări/npm test integral/PWA actualizare-rollback/offline/dispozitive/Drive real și nou restante. Nicio validare a retenției. Fișa `docs/r235-release.md`, dovezi `docs/r235-qa/`.

**Pas concret R23.6:** candidat 1.0 Beta, integrare și simplificarea accesului, protecția carierelor R22, sloturi R23 și export/restore, compatibilitate reală pe telefon, PWA update/rollback și Drive. Nu adăuga sisteme economice. Păstrează R22 accesibil și datele intacte, nu efectua migrare automată. Pregătește staging, checklist release, feedback voluntar de la jucători, plan rollback. Nu activa public fără aprobarea proprietarului. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.4 (prioritate actuală)

**Start small. Dream big.** Obiectiv confirmat: 1.0 Beta, managerul ca protagonist, profunzime sportivă, simplitate administrativă și revenire voluntară. Aproximativ 10 jucători live: păstrează carierele, nu publica sau merge fără acord. Bază exactă: arhiva completă R23.3 a proprietarului.

R23.4 adaugă Piață și recrutare din S1, ferestre în primele trei etape și trei la mijloc, opt candidați fictivi per fereastră, un buget EUR de sezon, filtru și comparație, înlocuire pe același post (18 jucători), jurnal și statistici ale plecărilor. Vizitarea nu modifică salvarea/RNG. Prag minim 20.000 pentru alocările noi, alocările legacy strict la valoarea rămasă. Fără contabilitate, vânzări, negocieri, staff sau efecte sportive noi. `market-sign` activează formatul mf-r23.4 și dezactivează vechile oferte/buget, nu îl creează la citire. Cheia R23 păstrată, formatul nou nu este citit de R23.3; exportă backup compatibil înainte de test. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, R23 match, codec, Drive/OAuth, cloud și catalog identice.

Probe Node22.16.0: static 339/339, 53/53 R23 (11 noi), 12/12 R22 țintite, 23/23 Chromium izolat (12 piață + 11 touchline), 237 fondări (79 × 3 seed-uri), 1.896 oferte, minim 6 accesibile în eșantion; 366 stări/6 sezoane paritate fără semnări față de R23.3; 9 sezoane cu recrutare, 168 meciuri manager, 900 meciuri ligă, 17 recrutări (8 la mijloc), 857 roundtrip-uri, goluri/minute și buget reconciliate. HTTP BLOCKED (administrator). Node24, Git, npm test integral, PWA upgrade/rollback, dispozitive, Drive real/nou și migrare istorică restante. Nicio validare reală a retenției. Fișa `docs/r234-release.md` și dovezi `docs/r234-qa/`.

**Pas concret R23.5:** competiții internaționale simple, calificare câștigată prin rezultate, calendar și parcurs credibil spre gloria internațională. Nu relua audituri economice sofisticate; păstrează formulele și salvările sportului, explică regulile simplificate și verifică conflictele de calendar. Apoi beta gate: mod clasic accesibil, RO/EN, offline, export/restore și testare reală update/rollback/PWA/Drive pe telefon, feedback voluntar al jucătorilor. Fără publicare. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.3 (prioritate actuală)

**Start small. Dream big.** Obiectiv confirmat: 1.0 Beta cu utilizatorul ca manager de fotbal, revenire voluntară și simplitate. Aproximativ 10 jucători live: păstrează carierele lor, nu publica sau merge fără acord.

R23.3 adaugă meci în intervale de 15 minute și intervenții la 15/30/45/60/75, avans rapid opțional, planul activ distinct de planul pre-meci, 5 schimbări totale, feedback înainte/după din jurnal (nu cauzalitate), contribuții și context de revenire. Formulele sportive și parcursul rapid sunt identice cu R23.2. Meciurile AI fără reacție tactică nouă. `js/r23-match.js`, `js/r23-career.js`, `js/r23-manager-ui.js`, `css/r23-manager.css`. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, Drive/codec neschimbate. Cheia R23 păstrată; format mf-r23.3 doar după comanda explicită de meci segmentat, nu la citire; exportă backup înainte de downgrade. Nu importa R22 în slotul R23. Nu declara compatibilitate cu versiunea R23.2 în sens invers pentru formatul 3.

Probe Node22.16.0: static 339/339, R23 42/42 (12 noi), R22 țintit 12/12, 11/11 Chromium nou +14/14 anterior, 366 instantanee rapide identice cu arhiva R23.2, șase sezoane segmentate AND2026/ROU42/CAN2917 (112 user, 600 meciuri ligă, 336 intervenții, 560 roundtrip-uri). Capturi și rapoarte `docs/r233-qa/`, fișa `docs/r233-release.md`. Nu sunt probe ale retenției sau calibrării. HTTP/PWA real, dispozitive, Drive nou/real, Node24, migrări istorice și npm test integral restante. Nicio publicare.

**Pas concret R23.4:** recrutare simplă și buget din S1, o decizie clară pentru lot; posibilități minimale de îmbunătățire a lotului în sezon fără administrare de contracte individuale complexe. Păstrează jucătorii și identitatea, verifică ce înțelege managerul, nu adăuga sistem economic sofisticat. Apoi competiții internaționale minimale și candidat beta cu mod clasic accesibil, RO/EN, offline, export/restore și verificare reală update/rollback. Nu extinde automat simularea economică, nu publica, declară numai probe executate. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.2 (prioritate actuală)

Decizia proprietarului: continuăm spre 1.0 Beta, jocul actual este live cu aproximativ 10 jucători. Nu reseta, nu suprascrie și nu publica fără acord. **Start small. Dream big.** Cariera managerului și dorința voluntară de a continua sunt prioritare, nu economia perfectă.

R23.2 adaugă continuitate pe sezoane, piramidă națională (reguli uniforme top/bottom 2), dezvoltare/îmbătrânire, istoric, recrutare opțională din S2 cu un buget simplu și import în slotul R23 liber. Nucleul de meci R23.1 și motorul R22/Drive sunt identice. Cheia R23.1 păstrată; extensia mf-r23.2 apare la sezon nou, fără migrare automată. R22 accesibil separat, fără conversie sau pierdere. Vezi `docs/r232-release.md` și `docs/r232-qa/`.

Probe executate: static 339/339, R23 30/30, regresii R22 12/12, 14/14 Chromium izolat cu stocare simulată, 15 sezoane complete (1.518 meciuri în liga activă) și 79 tranziții controlate de asociație. AND promovare naturală S4 în politica automată de test. Node22.16.0. Nu sunt probe ale retenției, PWA/Drive fizic, Node24 sau migrări istorice. Nicio publicare.

**Pas concret R23.3:** experiența meciului și feedback-ul deciziilor managerului; ecran de revenire cu obiective, parcurs și jucători, fără birocrație. Apoi recrutare/finanțe simple din primul sezon și competiții internaționale minimale. Prioritizăm beta jucabilă, protejarea celor zece cariere existente, test pe telefon și rollback. Nu extinde automat simularea economică. Nu schimba main fără aprobare. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.1 (prioritate actuală)

9 decembrie 2026. Proprietarul a confirmat că Manager Football World este despre **utilizatorul ca manager de fotbal**, nu patron/contabil. „Start small. Dream big.” Fondarea clubului oferă identitatea și începutul unei cariere; managerul decide primul 11, tactica, schimbările, dezvoltarea lotului și recrutarea. Jocul ajută prin recomandări opționale și clare. Succesul se câștigă, revenirea este voluntară. Vezi `docs/r23-principii-de-design.md`.

**R23.1 candidat integrat**: deschide `index.html` prin server HTTP local, cardul „Carieră managerială R23.1”. Nucleu nou `js/r23-match.js`, `js/r23-career.js`, `js/r23-catalog.js`, interfață `js/r23-manager-ui.js` + CSS. 79 asociații din catalog, o ligă locală tur-retur, club nou la nivelul minim, 18 fotbaliști, 4–3–3, tactici, două reprize, schimbări la pauză, clasament și progres. Schimbările din meci nu suprascriu planul pre-meci. Salvare locală izolată `mf.r23.1.preview.career`, export JSON, fără import sau Drive pentru noul slot. Nicio migrare. R22 rămâne accesibil, SHA motor `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`. Fișa `docs/r231-release.md`.

Verificări Node22.16.0: static 339/339, 19/19 R23.1, 19/19 regresii R22 țintite, catalog 79/174/2590 verificat, două sezoane locale ROU/AND complete. Chromium HTTP BLOCKED `ERR_BLOCKED_BY_ADMINISTRATOR`, fallback DOM cu stocare simulată 10/10, zero page errors, capturi și export nativ. Nu declara PWA/Drive/Android, Node24 sau migrări validate. Probă experimentală, nu motor complet. Niciun efect financiar nou, nu există progresie permanentă a jucătorilor/promovare/sezon2 sau univers simultan complet.

**Pas concret R23.2:** validează întâi parcursul de manager (proprietarul și utilizatori reali), apoi îmbunătățește motorul de meci: ritmul, opțiunile tactice cu compromis, intervențiile și feedback-ul. Nu crea o simulare economică sofisticată, nu reintroduce funcțiile eliminate doar pentru că existau. R23.3 dezvoltare lot și continuitate sezoane/promovare. Protejează R22 și datele, RO/EN, offline, acces gratuit. Fără publicare sau merge fără aprobarea proprietarului.

Prompt: „Continuă din R23.1, citește AGENTS.md, HANDOVER.md, docs/r231-release.md și docs/r23-principii-de-design.md. R23.2: managerul pe banca tehnică, decizii sportive, claritate și revenire voluntară. Lucrează în același joc, nu alt prototip autonom. Nu modifica carierele R22 și nu publica. Declară doar probele executate.”

---

# HANDOVER — R23.0 (prioritate actuală)

Decizie explicită a proprietarului: reset de motor pornind din R22, simplificare radicală chiar prin eliminarea funcționalităților, pentru experiența fotbalistică și revenirea voluntară la joc. Nu continua automat R21-D.2.1, economiile experimentale sau F1 ca produs separat.

Bază: `MF-Football-World-R22-complet.zip`, 583 fișiere. SHA-256 motor efectiv `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`. Nu presupune identitate cu amprentele R20 din istoricul de mai jos. R23.0 este numai inventar și proiectare, nu motor modificat. `docs/r23-reconstructie.md` conține inventarul (23 sisteme), propunerile de eliminare/simplificare, arhitectura și criteriile de experiență. Node v22.16.0, `npm run check:static` 300/300 pe R22; nu s-au rulat simulări noi sau probe browser/Drive. Nicio publicare.

**Pas concret R23.1:** construiește în același proiect prima secțiune verticală: club din catalogul R22 și lotul său de joc, titulari/tactică, meci cu intervenții, raport, clasament și salvare/continuare. Nucleu nou modular, nu refolosire a întregului motor economic și nu joc HTML autonom. Candidat cu salvare de test izolată; nu suprascrie, nu migra automat și nu șterge salvări, chei, datorii, contracte sau identități existente. Păstrează R22 accesibil până la conversie sigură, RO/EN, offline, Drive și acces gratuit. Citește AGENTS.md. Nu schimba main și nu publica fără acord. Declară doar probele efectuate.

**Prompt de continuare:** „Continuă Manager Football World din R23.0, cu arhiva R22 și `docs/r23-reconstructie.md`. Începe R23.1 în proiectul existent: nucleul sportiv și bucla unui meci care contează, simplificare reală, nu doar UI, fără economie complexă sau staff AI individual. Protejează salvările și nu publica. Nu readăuga funcții fără valoare demonstrată.”

---

## Istoric R22 (instrucțiuni de roadmap vechi, înlocuite de prioritatea R23 de mai sus; constrângerile de siguranță rămân)

# HANDOVER — Manager Football World

**Stadiu candidat:** R22 localizare RO/EN, build `3.1-seven-worlds-rc8-master-integration-r11-3-r22`, fără publicare sau merge. Vezi `docs/r22-release.md`.

**Stadiu anterior (documentația R21):** R21 beta publică, 8 decembrie 2026, live pe managerfootballworld.com, build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r21`, pe baza R20-C.1. Schimbări doar de interfață și localizare, vezi `docs/r21-release.md`; motorul sportiv, economia, codec MF177, Drive/OAuth și cheile de salvare sunt neschimbate. Fișa istorică R20-C.1: R20-C.1 candidat experimental, 8 decembrie 2026, pe baza arhivei R20-C Audit (runtime R20-B), build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r20-c1`. SHA motor `7f024f32b330b956db2f01e13ab869bdcc8d4a9f4112c85970af16366c5c700c`, exact prototipul R20-C. R20-B moștenit rămâne experimental. Nu publica/merge fără aprobarea proprietarului. Chatul folosește pragul orientativ de 85%, nu un contor exact; acesta este checkpoint preventiv.

## Decizii de păstrat

- Nu schimba cheile de salvare, codec MF177, identitățile, Drive/OAuth, aliasurile istorice sau accesul gratuit la competiții. Nu activa plăți/demo. Păstrează RO/EN și offline. Citește `AGENTS.md`.
- R16: verificări omise integrate, corecția reînnoirilor staff AI Master, documentație și 7 lecții RO/EN; nu schimba nivelurile/efectele sportive ale staffului fără audit.
- R16.1: auditul acoperă 79 asociații/174 divizii/2.590 cluburi ale universului standard. Formulele și cele 17 profiluri economice sunt intacte; nu recalibra pe baza unei singure cariere. Markerul parțial protejează trendurile după migrare. Nu inventa istoric economic.
- R16.1 a trecut 299/299 static, 6/6 teste noi, 40/40 regresie, 80/80 Master; două cariere Canada, De la zero, Accesibil, seed 2917, câte 3 sezoane, zero erori/avertismente în audit. Migrarea exactă R16 → R16.1 a trecut în Original și Master, inclusiv păstrarea istoricului economic și paritatea de gameplay la prima etapă. Toate rezultatele din `docs/r161-qa/`. Nu confunda probele Node VM cu testare browser/telefon/Drive.

- R16.2: intervenție urgentă la cererea utilizatorului după cinci capturi Android cu texte RO în modul EN. Corecția privește afișarea, nu formulele. Vezi `docs/r162-release.md` și logurile din `docs/r162-qa/`. Manualul și unele subfluxuri dinamice rămân parțial localizate.

- R16.3: audit extins RO/EN, 83 lecții, 398 câmpuri, 108 câmpuri tactice, 89 scenarii browser izolat; 299/299 static, 29/29 localizare, 3/3 community, 68/68 regresie înaintea ultimelor marcaje, Master integral timeout. Vezi `docs/r163-release.md` și `docs/r163-qa/`. Nu certifica toate stările jocului.

- R16.4: corecție responsivă carduri de carieră (Șterge/Continuă), bara de meci, linkuri de navigare cu lățime completă; localizarea metadatelor de slot. Motorul și Drive sunt identice la nivel de fișier cu R16.3. 286/286 combinații de layout, 44/44 teste Node țintite, 299/299 static. Vezi `docs/r164-release.md`.
- R17: utilizatorul a confirmat personal instalarea PWA pe mobil, funcționarea pe mobil și sincronizarea Google Drive. Nu confunda aceste confirmări cu probe de restaurare, offline, actualizare și conflict pe două dispozitive.

- R18: carierele ocupate primele, catalog secundar, configurare rapidă explicită în draft și ghid opțional pentru primul meci. 299/299 static, 54/54 regresie țintită, 286/286 layout, 8/8 grupuri de probe prin clickuri. Motor, salvări, Drive identice cu R16.4 la nivel de fișier. Vezi `docs/r18-release.md`, `docs/r18-qa/`. Ținta de onboarding cu utilizatori reali nu a fost măsurată.

- R19: prima extracție de sursă (`src/engine/save-codec.js`, bloc generat în motor), optimizare hash implicit pentru extra. 300/300 static, 5/5 codec, 50/50 regresie, 2/2 paritate după o etapă și citire încrucișată R18/R19, worker Chromium real trecut în harness izolat. Benchmark 5 probe/profil: pack -18,7% Original/-18,3% Master, unpack -11,0%/-20,6%; date compactate și expandate identice la nivel SHA-256. Încărcare simulată 1/3/6 sloturi: o probă/caz; nu sunt măsurători pe telefon. Nu s-au schimbat formulele, cheile, formatul, Drive sau UI. Vezi `docs/r19-release.md` și `docs/r19-qa/`. Profilarea RAM și dispozitivele rămân deschise.

- R19.1: hotfix înainte de R20, raport tehnic fără descriere, link GitHub real și fallback, documente juridice cu revenire relativă, RO/EN diagnostic. 300/300 static, 60/60 Node, 21/21 grupuri Chromium, download nativ cu bytes verificați, zero erori finale. Clipboard/share simulate; navigarea HTTP a fost blocată. Repository public confirmat prin conector, nicio publicare sau raport real. Motor și Drive identice cu R19. Vezi `docs/r191-release.md`.

- R20-A: 6 traiectorii, 28 sezoane complete, 430 meciuri ale utilizatorului, 1.119.758 simulări AI, fără erori/avertismente ale motorului. CAN seed 2917: 10/10 Original și 10/10 Master; seed 42: 3/3 fiecare; AND Realist seed 2026: 1/1 fiecare. La S10: 21/96 cluburi peste 70% salarii/venituri, 246/256 îndatorate, zero numerar negativ, JSON compact 28,20/32,37 MB (Original/Master). Două probe S1 Master reconciliate integral (2589 cluburi AI fiecare): toate cele 34 (AND) și 29 (CAN) depășiri apar după includerea antrenorului, fără specialiști în S1. Nu dovedesc aceeași cauză în toate sezoanele. `masterCoachWage21` folosește plafonul `domesticCap176` ca bază de scalare, care poate depăși mult venitul recurent realizat. Recomandare: A/B pentru salarii noi/reînnoiri, cu venit recurent estimat prudent, fără reducerea retroactivă a contractelor active. Nicio formulă modificată. 300/300 static, 10/10 teste noi, 29/29 regresie țintită înaintea ultimelor două teste, 80/80 Master integral. Detalii și dovezi: `docs/r20-audit.md`, `docs/r20-qa/`. R20-A nu necesită actualizare PWA.

- R20-B: `masterCoachNewWage20B` limitează doar noile contracte/reînnoiri ale antrenorilor AI Master la minimul dintre grila veche și cotele 2/3,5/5/6,5/8% din venitul domestic recurent estimat de `q1Recurring`; minim 50 EUR/săptămână, rotunjire în jos la 25 EUR, fallback vechi dacă estimarea nu este validă. Salariile explicite active și grila implicită veche până la expirare sunt păstrate. Nu schimba salariile jucătorilor, specialiștilor sau contractele utilizatorului în acest patch. Nu schimba Original, codec, Drive, OVR sau formulele sportive. 19 sezoane candidat: CAN Master seed2917 10/10, seed42 3/3, AND Realist seed2026 3/3, CAN Original seed42 3/3; 293 meciuri utilizator, 759.851 simulări AI, 41.424 club-sezoane AI Master reconciliate, zero erori/avertismente. S3 Master A→B: CAN2917 41→7, CAN42 43→9, AND2026 47→8 peste 70%; S10 CAN2917 96→62 și datorii 256→214. La S3 CAN42 datoriile 187→193; rezultatele sportive Master pot diverge. La S10, 38 dintre 62 depășesc doar din salariile jucătorilor. Primele 2 sezoane Master și toate 3 Original au paritate exactă a rândurilor economice, indicatorilor utilizatorului, numărului meciurilor și acoperirii, nu hash global al fiecărei etape. A/B detaliat Andorra: salariile antrenorilor global 242.751.600→227.965.400 EUR; top 5 prime ligi neschimbate în probă. Static 300/300, ofertare/contracte 7/7 (12.945 oferte evaluate), comparator 4/4, Master preexistent 80/80, regresie 25/25, codec în ambele direcții PASS; corecție a RNG în testul izolat, nu în motor. Detalii `docs/r20b-release.md`, `docs/r20b-qa/`. Calibrarea este experimentală, devansată față de gate-ul multianual complet. Nu publica încă în main ca versiune stabilă. SHA motor `58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae`.

- R20-C: runtime identic R20-B, 14 sezoane instrumentate, 36.246 decontări AI reconciliate, 559.896 simulări AI, 218 meciuri utilizator, paritate exactă 14/14 prefixe R20-B. 99,86% din principalul celor patru instantanee finale (orizonturi 3/5 diferite) este credit stadion; 175.988.073 EUR rate scadente achitate integral; zero arierate finale/reduceri în aceste cariere. AND Realist: 6 cluburi cu deficit repetat, 2 cu datorie și pierdere 3 sezoane consecutive. Două probe de stres sintetice reconciliate. `clubStart` rotunjește la 100.000 EUR și generează 74 bugete zero din 2590 intrări locale (WAL/GIB/AND/SMR/SOL/PNG). Prototip QA rotunjește mai fin doar valorile zero, 2516 pozitive identice; AND Master seed2026 3/3 sezoane experimentale, 0→21.000 EUR buget utilizator, S3 alte datorii bancare 8→5, pierderi operaționale 77→61, deficite noi 2→4, datorie totală +8,03 mil. EUR. **Nu este activat în runtime.** Vezi `docs/r20c-release.md`, `docs/r20c-qa/debt-summary.json`, `opening-cash-scan.json`, `opening-cash-comparison.json`. Nu considera rezultatele dovadă a echilibrului universal și nu dubla prefixele R20-B.

- R20-C.1: integrează formula de precizie exclusiv când rotunjirea legacy produce zero. Catalog: 74/2590 corectate (14.000–66.150 EUR), 2516 identice. Probe: 9 sezoane candidat, 5 de bază în acest turn, zero erori/avertismente; perechea AND Master reproduce exact prototipul istoric. 6 preluări în piețe afectate și 2 fondări AND, 8/8 citiri codec încrucișate, 2/2 migrări sintetice fără recapitalizare cu paritate după prima etapă. 300/300 static, 63/63 regresie țintită (4 teste noi), replay istoric R20-C 14/14 și comparator R20-B 1/1. Rezultatele financiare sunt mixte; nu modifica soldurile vechi. [Fișa R20-C.1](docs/r20c1-release.md), `docs/r20c1-qa/`.

## Priorități restante

1. Gate de stabilitate: Node 24, checkout Git complet și `npm test`, inclusiv 6 migrări istorice; Chromium/PWA update, offline și restore; Android fizic și Drive real pe două dispozitive, conturi și conflicte. Exportă carierele înainte de update; nu șterge datele browserului. Nu publica dacă apare risc de pierdere a progresului.
2. R20-A continuare: CAN seed 2917 10/10 în ambele profiluri este complet; CAN seed 42 la 10, AND seed 2026 la 10, o pereche la 25 și configurații takeover/alte dificultăți rămân deschise. Folosește `npm run audit:economy` cu `--report` și `npm run audit:cohort -- /tmp/cohort.json ...`. Vezi `docs/r20-audit.md`. Nu combina rapoarte din motoare diferite și nu număra de două ori prefixele.
3. R19 continuare: măsurători RAM și performanță pe Android/desktop, extracții după profilare, cu paritate. În paralel, localizare în scenarii rare, validare R18 cu utilizatori reali (8–12 testeri, țintă 80% în maximum 5 minute fără ajutor) și măsurători pe mobil. Testează performanța pe dispozitive; costul JSON compact nu este consum RAM și nu este gzip.
4. R20-B: candidatul experimental este implementat și comparat la 3/10 sezoane; înainte de acceptare, completează perechi 10/25 și scenarii takeover, verifică dacă beneficiul persistă și că efectele sportive/financiare sunt acceptabile. R20-C: diagnostichează datoriile și sustenabilitatea separat — datorie nominală, venituri recurente, arierate, serviciul datoriei, restructurare și rezultat operațional. Nu reduce datoriile automat și nu modifica mai multe sisteme în același patch. Urmează R20-D transferuri/dezvoltarea jucătorilor, R20-E competitivitate AI, R20-F validare finală. Păstrează Original și contractele active; nu modifica istoricul.
5. Nu extinde numărul de ligi, nu rescrie motorul și nu activa monetizarea până la închiderea riscurilor urgente.

## Prioritate imediată după R20-C.1

R20-D: investighează salariile jucătorilor și costurile recurente, recrutarea, reînnoirile, rotația loturilor, dezvoltarea și îmbătrânirea. Separă aceste mecanisme de împrumuturile de stadion și nu reduce retroactiv contractele. R20-E competitivitate AI, R20-F cohortă 25 și gate complet rămân deschise. Nu confunda o calibrare experimentală cu stabilitatea aprobată.

## Prompt de continuare

„Continuă Manager Football World de la arhiva R20-C.1. Citește AGENTS.md, HANDOVER.md, docs/r20c1-release.md și docs/r20b-release.md. Corecția bugetelor inițiale zero este integrată, păstrează 2516 valori pozitive, nu injectează bani în salvări. R20-B plafonează experimental salariile antrenorilor AI Master, iar în S10 38 dintre 62 depășiri de prag apar deja din salariile jucătorilor. Continuă R20-D cu audit înaintea oricărei calibrări, pe ambele profiluri și mai multe seed-uri. Nu schimba retroactiv contractele, nu șterge datorii, păstrează codec-ul, Drive, offline, RO/EN și accesul gratuit. Nu publica/merge fără aprobarea proprietarului. Actualizează HANDOVER și raportează doar verificările executate.”
