# STATUS — Manager Fotbal / MF – Football World (branch Test)

## EVO-01c · Test · Recrutare după promovare

`r25.10.36-evo01c` adaugă o verificare a primului 11 la promovările din străinătate. În 23.712 promovări, rata de menținere a crescut de la 42,0% la 50,0%. Din 624 de campionate, 47 au avut o serie de cel puțin zece titluri consecutive, față de 40. Verificăm aceste serii înainte de producție. Urmează EVO-02 · Oamenii clubului. [Raport](docs/evo-01c.md) · [Plan EVO](docs/mfw-rpg-roadmap.md#evoluția-mfw).

## EVO-01b · Test · Generațiile rivalelor

Versiunea `r25.10.36-evo01b` schimbă recrutarea în D1 pentru carierele noi. [Rezultate și limite](docs/evo-01b.md). În 624 de campionate străine au scăzut seriile de zece titluri, de la 61 la 40 de campionate. Menținerea după promovare a scăzut de la 52,6% la 42,0% și cere o nouă verificare înainte de producție. Urmează [EVO-02](docs/mfw-rpg-roadmap.md#evoluția-mfw).

## EVO-01 · Test · D1 în fundal

[Comparația EVO-01](docs/evo-01.md) folosește un eșantion separat de 6.840 de meciuri. Lansarea de Test este `r25.10.36-evo01`. Pe Test, 61 din 624 de campionate străine au produs cel puțin zece titluri consecutive pentru același club. De verificat schimbul de generații înainte de producție. Urmează [EVO-02](docs/mfw-rpg-roadmap.md#evoluția-mfw). Verificarea Drive pe două dispozitive fizice rămâne deschisă.

## QA-01 · Test · Verificări de regresie

[QA-01](docs/qa-01.md) verifică reluarea, transferul JSON, recuperarea, navigarea offline și accesibilitatea în Chromium. Proba cu Drive pe două dispozitive fizice rămâne deschisă. Jocul de Test este în continuare la `r25.10.36-bal19`.

## BAL-21 · Test · Campioane și rivale

[BAL-21](docs/bal-21.md) acoperă 12.008 titluri cu un clasament anterior. În 40 din 52 de sezoane cu managerul în D1, campioana a păstrat titlul. În campionatele străine sunt prea multe surprize față de reperele din plan. Versiunea rămâne `r25.10.36-bal19`. Urmează QA-01.

## BAL-20 · Test · Joc manual și delegare

[Raportul pe cinci sezoane](docs/bal-20.md) acoperă 18 starturi și trei strategii. Prima promovare a venit în maximum trei sezoane în 53 din 54 de cariere. Rămân de verificat prioritatea academiei în investițiile delegate și viteza promovărilor în San Marino. Urmează BAL-21 pentru rivalități, surprize și cupe internaționale.

## BAL-19 · Test · r25.10.36-bal19

[Calibrarea tacticilor](docs/bal-19.md) se aplică doar carierelor noi de pe Test. RPG-01 rămâne activ. Sunt atinse 3 din 5 ținte. Mai verificăm 5-3-2 și atacul total pe un eșantion mai mare. BAL-20 compară promovările și dezvoltarea clubului la joc manual și delegat.

## RPG-01 · Test · r25.10.36-rpg01

[Progresia vizibilă](docs/rpg-01.md): niveluri pentru jucători, club și manager, trăsături și trei misiuni pe sezon, numai în carierele noi. Simularea a rămas neschimbată. Urmează RPG-02, efectele trăsăturilor, după măsurătorile BAL.


## UX-04 · Test · r25.10.36-ux04

În Chromium la 768 × 308 încap 8 jucători în Lot și Transferuri și 6 cluburi în Clasament. Palmares folosește tema selectată. Urmează BAL-19, verificarea opțiunilor tactice.

## UX-03b · Test · r25.10.36-ux03b

Meniurile de salvare și restaurare afișează opțiunile pentru carierele actuale. Formatul salvărilor și cheile de stocare sunt aceleași.

## UX-03 · Test · r25.10.36-ux03a

[Tastatură și contrast pe desktop](docs/ux-03.md). Am mărit rândurile din Lot, Transferuri și Mesaje și am separat posturile din Staff. Urmează UX-04 pentru terminologia RO/EN. Proba UX-02 pe telefon Android fizic rămâne deschisă.

## UX-02 · Test · r25.10.36-ux02

[Teme și ecrane tactile](docs/ux-02.md). Cele patru panouri folosesc tema activă. Rotația și comenzile tactile au fost verificate în Chromium. Rămâne proba pe telefon Android fizic. Urmează UX-03 pe desktop.

## UX-01 · Test · r25.10.36-ux01

[Staff și navigare contextuală](docs/ux-01.md). Cardurile deschid posturile, mesajele necitite și jucătorii urmăriți. Urmează UX-02 pentru ecranele tactile și rotația pe Android.

## LOG-03 · Test · r25.10.36-log03

[Rezumat și detalii la cerere](docs/log-03.md). Obiectivul rămâne la Clasament, reperele personale se consultă în Palmares, iar estimările financiare sunt grupate după termen. Urmează UX-01 pentru accesul direct din carduri și alerte.

## LOG-02 · Test · r25.10.36-log02

[Priorități și termene](docs/log-02.md). Verificarea offline acoperă lista blocată în S8 și rezolvarea unei alerte în S1, inclusiv după redeschiderea carierei. Urmează LOG-03 pentru obiectivele sezonului, reperele personale și soldul clubului.

## LOG-01 · Test · r25.10.36-log01

[Locul meciului, soldul, disponibilitatea și clasamentul](docs/log-01.md) au fost verificate pe carierele S8 și S28. Urmează LOG-02 pentru indicarea acțiunilor disponibile, a motivului blocării și a termenului în Priorități.

## OPT-03 · Test · r25.10.36-opt03

[Raportul salvărilor](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-03) compară șase stări din trei cariere. Exportul din slotul compact în S28 a folosit un maxim median de 138 MiB față de 170 MiB în OPT-02, în procese Node.js separate. [Verificări și limite](docs/opt-03.md). Urmează LOG-01 pentru concordanța informațiilor între ecrane.

## OPT-02 · Test · r25.10.36-opt02

[54 de probe](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-02) pe trei cariere. Cele nouă scenarii au produs salvări identice cu versiunea 1011b60. [Metoda și limitele măsurătorilor](docs/opt-02.md). Urmează OPT-03 pentru memorie și recuperare.

## OPT-01 · Test · r25.10.36-opt01

[Deschiderea carierei](docs/opt-01.md) a atins ținta de 2,5 s la mediană pentru S16 cu un slot pe profilul încetinit. O probă a depășit pragul, iar S28 a durat 4,78 s la mediană. [Compară timpii](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-01). Urmează OPT-02 pentru simulare. Măsurătorile pe Android real rămân deschise.

## AUD-01 · Test · audit pe r25.10.36-bal17b

[Auditul](docs/aud-01.md) acoperă 24 de probe de reluare și 36 de observații de interfață. [Raport interactiv](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html). Prioritatea OPT-01 este timpul până la lista carierelor cu mai multe sloturi ocupate. Verificarea Android pe hardware real rămâne deschisă.

## BAL-17b · Test · r25.10.36-bal17b

[Recrutarea după promovare](docs/bal-17b.md) se aplică managerului și rivalilor din campionatul intern în cariere noi. [Raportul pe Test](https://bkm2026-web.github.io/manager-football-test/docs/recrutare-u20.html) compară opt țări și urmărește patru academii pe 16 sezoane. E nevoie de mai multe cariere per țară pentru a estima frecvența convocărilor.

## BAL-17 · Test · r25.10.36-bal17

[Selecționata U20](docs/bal-17.md) este disponibilă în Palmares și în Promovări pentru carierele cu academii U20. [Comparația pe opt țări](https://bkm2026-web.github.io/manager-football-test/docs/academii.html) urmărește două variante de dezvoltare. Convocările sunt simulări la cerere. Naționalele de seniori și convocările oficiale rămân în afara calendarului curent.

## BAL-16 · Test · r25.10.36-bal16

[Venituri internaționale](docs/bal-16.md) este disponibil în Finanțe și în Palmares. Cele 24 de cariere de referință au adus 252.588 € din biletele la 153 de meciuri internaționale acasă. [Compară dezvoltarea cluburilor în opt țări](https://bkm2026-web.github.io/manager-football-test/docs/finantare-cupe.html). Urmează BAL-17.

## BAL-15 · Test · r25.10.36-bal15

[Coeficienții țărilor](docs/bal-15.md) sunt disponibili în Cupe continentale și Calificări. În [24 de cariere](https://bkm2026-web.github.io/manager-football-test/docs/coeficienti.html), 22.698 de poziții s-au schimbat între sezoane, iar cotele au rămas fixe. Urmează BAL-16.

## BAL-14 · Test · r25.10.36-bal14

[Titluri mondiale](docs/bal-14.md) este disponibil în Club → Palmares. În [101 ediții ale Mondialului](https://bkm2026-web.github.io/manager-football-test/docs/mondial.html), 62 de câștigătoare aveau titlu continental în ciclul de calificare. Alte 39 s-au calificat prin clasament. Urmează BAL-15.

## BAL-13 · Test · r25.10.36-bal13

[Cupe continentale](docs/bal-13.md) este disponibil în Club → Palmares. [Raportul interactiv](https://bkm2026-web.github.io/manager-football-test/docs/cupe.html) separă rezultatele de după cupă de cele din etapele fără cupă. Urmează BAL-14, competițiile mondiale ale cluburilor.

## BAL-12 · Test · r25.10.36-bal12

[Titulari](docs/bal-12.md) este disponibil în Transferuri → Cumpără. În 79 de piețe D5 am identificat 4.059 de titulari negociabili și 3.609 refuzuri sportive. Am încheiat câte un transfer în fiecare țară. [Compară ofertele pe Test](https://bkm2026-web.github.io/manager-football-test/docs/titulari.html). Urmează BAL-13 pentru impactul cupelor continentale.

## BAL-11 · Test · r25.10.36-bal11

[Campioane D1](docs/bal-11.md) este disponibil în Club → Palmares. [Compară cele 24 de cariere](https://bkm2026-web.github.io/manager-football-test/docs/campioane.html). În 420 de sezoane comparabile, 160 de titluri au fost surprize de pe locurile 3–10 și 54 de pe 11–20. Frecvența diferă mult între D1 activă și simularea de fundal. Motorul rămâne neschimbat. Urmează BAL-12 pentru negocierile de transfer.

## BAL-10 · Test · r25.10.36-bal10

[Istoricul rivalităților](docs/bal-10.md) este disponibil în Club → Palmares. [Vezi carierele simulate](https://bkm2026-web.github.io/manager-football-test/docs/rivalitati.html). În 444 de sezoane, 17 din 24 de cluburi fondate au avut cel puțin o rivalitate. Au rezultat 85 de perechi distincte în carierele lor, 17 cu serii de cel puțin cinci sezoane. Urmează BAL-11 pentru surprize, dinastii și declin.

## BAL-09 · Test · Primul deceniu în D1

[Raportul](docs/bal-09.md) urmărește 24 de cariere și 444 de sezoane. Din 18 cluburi promovate, 16 au rezistat primii patru ani, iar 12 au câștigat cel puțin un titlu. Toate titlurile cluburilor fondate provin din patru țări. Urmează BAL-10 pentru rivalități. [Vezi parcursul din România](https://bkm2026-web.github.io/manager-football-test/docs/d1.html?tara=ROU&start=7#alege).

## BAL-08d · Test · r25.10.36-bal08d

[Forța ligilor](docs/bal-08d.md) aplică aceeași formulă în toate cele 79 de țări. D4 este mai puternică în 19 țări, mai slabă în 49 și neschimbată în 11. [Comparația interactivă](https://bkm2026-web.github.io/manager-football-test/docs/forta-ligilor.html) citește valorile din catalogul jocului.

În 18 perechi de cariere, 10 cluburi au promovat în D3 până la finalul sezonului cinci, față de 8 anterior. Testele tehnice au trecut. Rămân de verificat avantajul formației 4-5-1, deficitul formației 3-5-2 și mentalitatea echilibrată în [raportul tactic](docs/bal-08d.md#tactici).

## BAL-08c · Test · r25.10.36-bal08c

[Primul sezon după promovare](docs/bal-08c.md) leagă transferurile delegate de nevoile lotului și de calendarul investițiilor. În 48 de comparații am observat 11 punctaje mai mari, 36 identice și unul mai mic. Toate promovările din D4 în D3 au rămas în Gibraltar. Urmează evaluarea diferențelor dintre ligi și sesiuni manuale.

## BAL-08b · Test · Raport de echilibrare

[Drumul spre D1](docs/bal-08b.md) compară primele promovări, investițiile și rezultatele pe țări. [Raportul interactiv](https://bkm2026-web.github.io/manager-football-test/docs/promovari.html) se deschide separat de joc. Versiunea jocului rămâne `r25.10.36-dev08`.

## DEV-08 · Test · r25.10.36-dev08

[Dynasty](docs/dev-08.md) leagă promisiunile de încredere, presă și memorie. Succesiunea opțională păstrează obligațiile clubului și separă rezultatele și reputația fiecărui manager. Evaluarea promovărilor BAL-08 rămâne deschisă. DEV-09 depinde de analiza premiilor externe din BAL-16.

## DEV-07 · Test · r25.10.36-dev07

[Finanțarea proiectelor](docs/dev-07.md) adaugă avansul din contract și creditul opțional. Parametrii rămân în evaluare pe Test. Urmează DEV-08 pentru relații, presă, memorie și succesiune. Continuă verificările BAL-08.

## DEV-06 · Test · r25.10.36-dev06

[Proiectele clubului](docs/dev-06.md) au un ecran comun pentru planificare, recepție și bilanț anual. Urmează DEV-07 pentru sursele de finanțare și impactul asupra bugetului. Evaluarea promovărilor BAL-08 rămâne deschisă.

## DEV-05 · Test · r25.10.36-dev05

[Comunitatea](docs/dev-05.md) este disponibilă în campusul clubului fondat cu economie globală și proiecte active. Programele sunt opționale. Urmează DEV-06 pentru unificarea proiectelor, în paralel cu evaluarea promovărilor BAL-08.

## DEV-04 · Test · r25.10.36-dev04

[Tribune, extindere și servicii](docs/dev-04.md) sunt disponibile în stadionul clubului fondat cu economie globală și proiecte. Locurile pentru parteneri se activează opțional. Urmează DEV-05 pentru comunitate și suporteri. Evaluarea promovărilor BAL-08 rămâne deschisă.

## DEV-03 · Test · r25.10.36-dev03

[MFW RPG Campus](docs/dev-03.md) compară efectele academiei, bazei de antrenament și centrului medical în carierele cu proiecte și trei niveluri vizibile. Urmează DEV-04 pentru stadion. Evaluarea promovărilor BAL-08 rămâne deschisă.

## DEV-02 · Test · r25.10.36-dev02

[Recomandările staffului](docs/dev-02.md) sunt în carieră, în **Acasă → Staff**. Planul de start se poate delega separat de selecția titularilor și de asistentul live. Succesiunea DEV-01 rămâne un prototip. Urmează DEV-03 pentru campus și continuarea evaluării promovărilor.

## BAL-08 și DEV-01 · Evaluare și proiectare

[Drumul din D5](https://bkm2026-web.github.io/manager-football-test/docs/drumul-din-d5.html) este o demonstrație interactivă separată de joc, cu promovări simulate și un exemplu de succesiune. Nu accesează salvările.

[Prima măsurătoare D5](docs/bal-08.md) acoperă 60 de cariere și 300 de sezoane. Cu staff au promovat în cel mult trei sezoane 14/20 de cluburi, cu tactică adaptată 20/20. [DEV-01](docs/dev-01.md) definește succesiunea și separarea patrimoniului. Urmează DEV-02 și continuarea evaluării BAL-08. Versiunea jocului rămâne `r25.10.36-bal07` și MF Store rămâne în modul catalog.

## BAL-07 · Test · r25.10.36-bal07

[Protecția titularilor](docs/bal-07.md) este activă la fondarea unei cariere. În eșantionul avansat, pierderea medie pe post a scăzut de la 9,42 la 2,40 puncte pe vânzare. În ambele cariere noi testate, prima promovare a întârziat. Urmează verificarea progresiei din D5 pe mai multe cariere. `npm test` a trecut. Evaluarea tactică rapidă a trecut de la 1/5 la 3/5 criterii îndeplinite. Avantajul formației 4-5-1 și jocul echilibrat rămân de analizat.

## BAL-06 · Test · r25.10.36-bal06

[Candidatul BAL-06](docs/bal-06.md) extinde recrutarea și investițiile AI în carierele noi. În două simulări de 40 de sezoane, rivalele au plătit în medie de 2,62 ori mai mult pe achiziții. În experimentul separat din S61–70, cluburile fondate au păstrat toate cele 20 de titluri. `npm test` a trecut. Evaluarea tactică rapidă a trecut de la 2/5 la 1/5 criterii îndeplinite. Echilibrul pe termen lung rămâne deschis.

## BAL-05 · Test · Analiză financiară

[Raportul BAL-05](docs/bal-05.md) urmărește soldurile și titlurile în cele cinci ligi din România. Cluburile AI acumulează bani, iar clubul fondat cheltuiește mult mai mult pe achiziții decât o rivală AI din prima ligă. Rămân de investigat recrutarea, diferențele de lot și, separat, importul fișierelor JSON de peste 32 MiB. Versiunea jocului rămâne `r25.10.36-pyr01`.

## PYR-01 · Test · r25.10.36-pyr01

[Structura 5 × 20](docs/pyr-01.md) este activă la fondarea unei cariere. Salvările anterioare continuă cu regulile proprii. Evaluarea tactică BAL-02 a trecut 2/5 criterii pe noul calendar. Rămâne de analizat diferența dintre 24 și 38 de meciuri în eșantionul din România.

## BAL-04 · Test · Profiluri istorice

[BAL-04](docs/bal-04.md) include seriile de titluri pentru 79 de țări. Canada are istoric parțial. Datele de meci acoperă 37 din 174 de divizii, inclusiv L1 și L2 din România. Rămân de investigat concentrarea titlurilor pe termen lung și relația cu bugetele. Jocul rămâne la `r25.10.36-bal02`.

## BAL-03 · Test · Instrumente de analiză

[Raportul pe divizii](docs/bal-03.md) urmărește echilibrul sportiv și financiar la 10, 25, 50 și 100 de sezoane. Versiunea jocului rămâne `r25.10.36-bal02`. Calibrarea pe date istorice și modificările motorului rămân etape separate.

## BAL-02 · 26.12.2026 · Test · r25.10.36-bal02

Cariere noi: recomandare opțională pentru campionat și Cupă, efect tactic plafonat în meciurile conduse, inclusiv mandate. Versiunile vechi rămân neschimbate. Teste locale: 744 Basic + 105 FREE. BAL-02 rapid 5/5, adaptare +6,5 puncte peste cea mai bună opțiune fixă. Antrenamentul ușor ales de manager reface ritmul până la 70%. Verifică separat eligibilitatea pentru Prod. [Versiunea precedentă BAL-01c/d](BAL-01cd.md).

## UI-02 · 23.12.2026

Reparat tremuratul meciului 2D pe desktop. Release `r25.10.36-bal1b-ui02`.

## BAL-01b · 23.12.2026

Cariere noi: mentalitatea și linia depind de calitatea adversarului (`tacticDepthVersion`, `TD` în `js/r23-match.js`). BAL-02: 3/5 ținte; rămân capcanele de formație și intensitate mare. Release `r25.10.36-bal1b`.

## BAL-01a · 22.12.2026

Instrumente BAL-01/BAL-02 (`scripts/bal-*.mjs`, `bal-checks.yml`). Linia de bază: atacul total dominant (+7,5), patru capcane, adaptarea nu contează; banii AI ×4,4 în 20 de sezoane. Runtime neschimbat (`r25.10.36-ui01`).

## FREE-04.22 · 22.12.2026

Tribune 2D proporționale cu ocuparea, estimare înainte de meci și prezență la final. Cererea crește la derby (+20%), rivalitate (+10% în lipsa derby-ului), finală (+30%) și în ultimele trei etape dacă titlul, promovarea sau menținerea sunt în joc (+15%). Plafon cumulat 40%. Pentru toate carierele, inclusiv cele existente, meciurile viitoare contabilizate acasă pot aduce venituri suplimentare din bilete, servicii și bonus de prezență. Evenimentele vechi rămân neschimbate. La gazdele AI cifrele sunt estimări fără venit suplimentar. Test dedicat în tests/free-04-22.cjs.

## FREE-04.21 · 22.12.2026

Meciuri directe în pregătire și în Mandat. Rival local opțional pentru clubul fondat, grupuri locale selectate în România și Anglia pentru AI. Rivalitate sportivă la minimum trei meciuri, cel puțin două treimi strânse și diferență de cel mult o victorie în ultimele șase întâlniri disponibile. Fără efect asupra simulării. Se păstrează scorurile ligii active de la următoarea trecere de sezon, inclusiv în cariere existente. Istoricul vechi folosește doar scorurile disponibile. Test dedicat în tests/free-04-21.cjs.

## FREE-04.20 · 22.12.2026

Doar carierele noi create din interfață primesc worldEvolution.clubAppealVersion 1. Prestigiul (60%) și suporterii (40%, plafon 50.000) adaugă maximum 0,5 la scorul ofertelor AI eligibile și maximum 3% la sponsorizările periodice naționale și ale cluburilor străine cu registru financiar. Fișa ofertei și Club și finanțe arată bonusul. Carierele existente păstrează regulile anterioare. Test dedicat în tests/free-04-20.cjs.

## FREE-04.19 · 22.12.2026

Ofertele și pagina Club și finanțe afișează stadionul, locurile, suporterii și prestigiul. Capacitatea depinde de identitatea inițială. Clasările din ultimele trei sezoane încheiate influențează prestigiul și suporterii. Date informative, fără modificarea salvărilor, economiei sau simulării. Test local dedicat în tests/free-04-19.cjs. Suita integrală rămâne pentru CI conform acordului proprietarului.


Document de stare. Actualizat la STAB-01, 2026-12-21, după rularea efectivă a testelor.

## Stare de livrare
- Branch Test: FREE-04.22 + STAB-02 + UI-01 (release `r25.10.36-ui01`). Producția rulează `r25.10.36-free04.22` (publicat 22.12.2026). `npm test` verde: static 4/4, părți motor, `test:basic`, `test:free`; verificările de browser din aeii-development aliniate (STAB-02).
- Producție (Prod): HOLD. Nu se publică și nu se face merge fără aprobarea proprietarului.
- Regula de 3 (Basic / Medium / Advanced): normativ obligatoriu; etapele A–C implementate în Test, auditul D rămâne deschis.

## Gate-uri deschise (din handover-uri)
- Validare integrată și verificare fizică pe dispozitive pentru mai multe UCX / UAT / CX.
- Calibrare externă pentru rata egalurilor, favoriți și avantajul de teren (vezi R25.10.16).
- Audit de campionate persistente și acceptare pe staging, înainte de orice publicare.

## Verificări
- Comanda principală: `npm test` (check static + teste de bază).
- Workflow-uri CI declanșate pe branch-ul Test: aeii-development, gscm-*, rule3-validation, worldlive-long-career.
- mf-checks.yml rulează `npm test` la push și pull request pe `Test` (STAB-01; înainte rula doar la pull request).

## Fișiere de intrare (păstrate intenționat)
- `index.html` — intrarea principală.
- `start.html` — alias identic pentru offline (inventar PWA în sw.js).
- `start2917p1.html` — redirect pentru linkuri vechi; referit în sw.js și în testele de upgrade offline.
- `index1.0.html` — prototipul original, arhivă cu chei localStorage separate.

## Sursa motorului (engine.js) — împărțită în părți
- `js/engine.js` este generat din `src/engine/parts/part-01.js … part-19.js` (ordinea din `MANIFEST.json`), prin concatenare exactă.
- Fluxul de lucru: editezi o parte → `npm run engine:parts` (rescrie `js/engine.js`) → `npm test`. `npm test` rulează și `engine:parts:check`, care eșuează dacă părțile și `engine.js` diverg.
- `src/engine/parts/INDEX.md` listează secțiunile și funcțiile fiecărei părți. Regenerare: `node scripts/engine-parts.mjs --index`.
- Părțile sunt felii ale unui script clasic cu scope comun (nu module ES); `engine.js` livrat la runtime rămâne identic octet cu octet (SHA-256 53cd9d63…), deci `sw.js`, scripturile de audit și testele care citesc `js/engine.js` nu sunt afectate.
- Blocul codec MF177 este în continuare generat din `src/engine/save-codec.js`; `engine-parts` îl re-aplică la build, deci există o singură sursă pentru el.
- Pas următor posibil: extragerea treptată de module reale (economie, meci, calendar) — separat, cu teste de regresie pe fiecare.
