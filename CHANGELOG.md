## EVO-01c · Test · Recrutare după promovare

În cariere noi, cluburile străine promovate în D1 pot înlocui încă o rezervă veterană cu un titular mai bun pe același post. Regulile de meci, recrutarea în țara managerului și salvările existente își păstrează comportamentul.

[Rezultate](docs/evo-01c.md) · `r25.10.36-evo01c`

## EVO-01b · Test · Generațiile rivalelor

Din sezonul 2 al carierelor noi, valoarea jucătorilor care intră la cluburile rivale din D1 depinde de club, de nivelul ligii și de generația de recrutare. În ligile străine D1, cluburile pot înlocui anual un veteran în plus față de retrageri. Formula scorurilor și regulile carierelor existente rămân aceleași.

[Detalii și măsurători](docs/evo-01b.md) · `r25.10.36-evo01b`

## EVO-01 · Test · D1 și finalul de sezon

În carierele noi, diferența dintre echipe influențează mai mult scorurile din D1 simulată în fundal. Rezultatele pot schimba calificările. Meciurile managerului și regulile cupelor își păstrează mecanismele. Carierele existente păstrează simularea anterioară.

În toate carierele, cardul Clasament arată miza unui final strâns în locul obiectivului generic. [Detalii și măsurători](docs/evo-01.md) · `r25.10.36-evo01`

## QA-01 · Test · Reluarea și transferul carierei

[Raportul interactiv](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#qa-01) compară reluarea S8, S16 și S28 cu AUD-01. [QA-01](docs/qa-01.md) adaugă o probă offline între două profiluri, inclusiv refuzul unui fișier incomplet și recuperarea după o scriere întreruptă. Versiunea, regulile jocului și salvările rămân neschimbate.

## BAL-21 · Test · Campioane și rivale

[Raportul interactiv](https://bkm2026-web.github.io/manager-football-test/docs/bal-21.html) compară 79 de țări, rivalitățile și trofeele externe în opt cariere de câte 20 de sezoane. [Metoda și rezultatele](docs/bal-21.md) separă D1 cu managerul de campionatele din fundal. Versiunea jocului, regulile și salvările rămân neschimbate.

## BAL-20 · Test · Joc manual și delegare

[BAL-20](docs/bal-20.md) adaugă un [raport interactiv](https://bkm2026-web.github.io/manager-football-test/docs/bal-20.html) pentru șase țări și trei strategii. Compară prima promovare, divizia atinsă, soldul, costurile recurente, personalul și juniorii în 270 de sezoane. Raportul rulează separat de joc. Motorul, interfața jocului și salvările rămân pe BAL-19.

## BAL-19 · Test · r25.10.36-bal19

[Tactici și sprijin în atac](docs/bal-19.md). În carierele noi, un vârf marcat de doi fundași beneficiază de sprijinul unui mijlocaș ofensiv. În 3-5-2, mijlocașii pot proteja flancurile. Linia defensivă și mentalitatea influențează împreună riscul de contraatac. În **Adversar și plan**, indiciul se adaptează tacticii. Carierele existente își păstrează regulile și rezultatele. Repornirea din slot păstrează regulile inițiale de meci, atractivitatea clubului și activarea RPG, cu progresul reluat de la început.

## RPG-01 · Test · r25.10.36-rpg01

[Progresia vizibilă](docs/rpg-01.md). În carierele noi, Acasă → Priorități are banda **Progres**. Jucătorii urcă în nivel din minute, meciuri și goluri și deblochează trăsături la nivelurile 3, 6, 10 și 15. Clubul și managerul au niveluri proprii, iar managerul are un rang, de la „Antrenor de sat” la „Legendă a fotbalului”. Fiecare sezon are trei misiuni, verificate la final. **Carierele existente nu se schimbă:** stratul se activează prin marcajul `rpgVersion:1` doar la fondarea unei cariere noi. Meciurile, finanțele și transferurile dau aceleași rezultate ca înainte (verificat pe un sezon complet, cu și fără RPG). Curățenie: am scos din `docs/` dovezile QA pe care nu le folosește niciun test, script sau workflow (lista STAB-01, 351 MB → 144 MB). Ele rămân în istoricul git.

## UX-04 · Test · r25.10.36-ux04

Pe telefon în poziție orizontală, Lot, Transferuri, Mesaje și Clasament afișează mai multe rânduri. În Primul 11, marcajele se adaptează vertical la spațiul terenului. În timpul meciului, butonul „Aplică și continuă” încape integral în bara de acțiuni. Ferestrele din Palmares, inclusiv coeficienții țărilor, preiau tema carierei. Am uniformizat denumirile din Acasă și meniuri în română și engleză. Regulile de joc și salvările rămân neschimbate.

## UX-03b · Test · r25.10.36-ux03b

Am eliminat secțiunea R22 din meniul de salvări și legătura spre importul istoric din „Restaurează o carieră”. La alegerea unui fișier incompatibil, jocul explică ce copie poți folosi. Salvările existente, exportul, importul JSON și gzip pentru carierele actuale și Google Drive rămân neschimbate.

## UX-03 · Test · r25.10.36-ux03a

[Desktop](docs/ux-03.md). Am mărit comenzile și am separat vizual rândurile din liste. Săgețile, Home și End mută cursorul între jucători, mesaje și posturile din Staff. Conturul arată unde va acționa Enter. UX-03a realiniază rândurile cu antetul coloanelor. Am ajustat contrastul diferenței de valoare, al prețurilor și al stării delegării în tema Retro. Regulile de joc și salvările rămân neschimbate.

## UX-02 · Test · r25.10.36-ux02

[Temele și comenzile pe telefon](docs/ux-02.md). Campus, Stadion, Comunitate și Proiecte folosesc paleta aleasă la începutul jocului. În Stadion, filele rămân la vedere când derulezi detaliile. Pe ecranele tactile am mărit comenzile din antet, liste, meniuri și alerte. Motorul și salvările rămân neschimbate.

## UX-01 · Test · r25.10.36-ux01

[Scurtături din Acasă](docs/ux-01.md). Staff arată separat posturile ocupate și responsabilitățile delegate. Un post deschide fișa sau proiectul în curs. Agenda deschide mesajele necitite, iar Transferuri deschide lista de urmărire când ai salvat jucători. „Înapoi” te readuce la butonul de plecare. Regulile de joc și formatul salvărilor rămân aceleași.

## LOG-03 · Test · r25.10.36-log03

[Obiectivul sezonului și soldul](docs/log-03.md). Acasă arată ținta din clasament și soldul curent al clubului. În Club → Palmares → Repere personale poți consulta victoriile din campionat, investițiile finalizate și juniorii promovați pe toată durata carierei. În Finanțe, calculul la scadență și prognoza de final de sezon se deschid separat. O alertă de plată deschide direct calculul. Modificările de afișare se aplică și în carierele existente. Regulile de joc, sumele, pragurile și formatul salvărilor rămân neschimbate.

## LOG-02 · Test · r25.10.36-log02

În [Priorități](docs/log-02.md) vezi competiția, locurile ocupate, numărul de jucători neînscriși și perioada de editare. Lista îi afișează întâi pe cei neînscriși și verifică numărul de selecții înainte de confirmare. Calendarul și înscrierile folosesc ferestrele carierei. Alertele de contracte, indisponibilitate și plată indică termenele relevante. Schimbările se aplică și în carierele existente. Regulile sportive, ordinea de salvare a jucătorilor și formatul salvărilor rămân aceleași.

## LOG-01 · Test · r25.10.36-log01

[Locul meciului](docs/log-01.md) apare consecvent în Acasă, la pregătire, în calendar și în istoricul confruntărilor. Meciurile de cupă indică terenul neutru. În campionat se păstrează stadionul gazdei. Suma de la recrutare este etichetată „Buget transferuri”. Corecțiile de afișare se aplică și în carierele existente, fără schimbări de scoruri, economie sau format al salvării.

## OPT-03 · Test · r25.10.36-opt03

[Export și recuperare](docs/opt-03.md). Jocul decomprimă o singură dată salvarea compactă la exportul copiei curente sau anterioare. La import folosește dimensiunea UTF-8 deja verificată. Se păstrează validarea copiei anterioare, confirmarea restaurării, limitele de import și formatul JSON. Carierele existente își păstrează istoricul și regulile sportive.

## OPT-02 · Test · r25.10.36-opt02

[Simularea și salvarea](docs/opt-02.md) refolosesc în cadrul aceleiași verificări calculele de atractivitate pe sezon și caută investițiile după club. Verificarea transferurilor externe păstrează o listă limitată de loturi. Pentru carierele noi și existente se păstrează aceleași reguli, rezultate sportive și chei de salvare.

## OPT-01 · Test · r25.10.36-opt01

[Meniul și reluarea carierei](docs/opt-01.md) refolosesc date deja verificate. În aceeași filă, cardurile pot fi reconstruite din rezumate temporare păstrate în `sessionStorage`. Dacă acestea lipsesc, jocul citește salvările ca înainte. Funcționează și pentru carierele existente, fără conversie sau modificări ale regulilor sportive.

## AUD-01 · Test · documentație și verificări

Am publicat [auditul de performanță și interfață](docs/aud-01.md), datele măsurate și scripturile de reproducere. Am introdus etapa de stabilizare înainte de evaluarea MF Store. Versiunea jocului, salvările și regulile sportive rămân cele din BAL-17b.

## BAL-17b · Test · r25.10.36-bal17b

În carierele noi, [academiile cluburilor promovate](docs/bal-17b.md) pot atrage juniori mai buni. Divizia și nivelul academiei la recrutare influențează generația care vine. La retrogradare, baza se recalculează. Estimarea este disponibilă în Selecționata U20 și în comparația proiectelor. Jucătorii existenți își păstrează atributele. Carierele vechi păstrează regulile anterioare, inclusiv după import sau repornire.

## BAL-17 · Test · r25.10.36-bal17

[Selecționata U20](docs/bal-17.md) compară jucătorii formați în țară, arată pragurile pe post și progresul generațiilor clubului. Amicalul opțional folosește un lot de referință din simulările BAL-17. Funcționează offline. Calendarul oficial, energia, regulile de creștere și salvările rămân neschimbate.

## BAL-16 · Test · r25.10.36-bal16

[Venituri internaționale](docs/bal-16.md) arată încasările pe sezon și competiție, contribuția proprie și finanțările primite la semnare. Detaliile se deschid din registrul financiar și din istoricul cupelor continentale, inclusiv offline. Soldul, premiile, rezultatele și salvările existente rămân neschimbate.

## BAL-15 · Test · r25.10.36-bal15

[Coeficienții țărilor](docs/bal-15.md) afișează clasamentul continental pe cel mult cinci sezoane, calculul pe cluburi, locurile în cupe și media atractivității cluburilor AI din D1. Datele se citesc din carieră, inclusiv offline. Clasamentul este informativ. Cotele, regulile jocului și salvările rămân neschimbate.

## BAL-14 · Test · r25.10.36-bal14

[Palmares → Titluri mondiale](docs/bal-14.md) separă Mondialul Cluburilor de Cupa Intercontinentală. Afișează finalele, rezultatele pe continente și campioanele rămase în afara cotelor. Funcționează offline cu edițiile arhivate. Regulile de calificare, rezultatele și formatul salvărilor rămân neschimbate.

## BAL-13 · Test · r25.10.36-bal13

[Cupe continentale](docs/bal-13.md) în Club → Palmares arată încasările directe, jucătorii folosiți, scorurile și punctele din etapele imediat următoare. Funcționează offline inclusiv cu arhivele existente. Datele lipsă rămân indisponibile. Motorul, regulile financiare și formatul salvărilor rămân neschimbate.

## BAL-12 · Test · r25.10.36-bal12

În carierele noi poți negocia [titulari din liga ta](docs/bal-12.md) la 95% sau 100% din preț, în funcție de înlocuitor. Refuzurile includ motivul și alternative disponibile. Carierele existente păstrează condițiile de transfer, inclusiv la import și repornire.

## BAL-11 · Test · r25.10.36-bal11

[Campioane D1](docs/bal-11.md) în Club → Palmares arată titlurile, surprizele, dinastiile, retrogradările și revenirile fiecărui club. Istoricul se calculează la cerere, inclusiv offline și în carierele existente cu sezoane arhivate. Formatul salvărilor și rezultatele meciurilor rămân neschimbate.

## BAL-10 · Test · r25.10.36-bal10

În Club → Palmares → Rivalități și din Meciuri directe poți urmări podiumurile comune, meciurile eliminatorii, finalele și revenirile unei rivale. [Istoricul](docs/bal-10.md) folosește datele deja arhivate în carierele vechi și noi. Alegerea rivalului local, formatul salvărilor și regulile sportive și financiare rămân neschimbate.

## BAL-09 · Test · Analiza primului deceniu în D1

[Raportul interactiv](docs/d1.html) urmărește stabilizarea, podiumurile, titlurile și accesul în competițiile continentale în 24 de cariere simulate. Include și cluburile rămase în afara D1 la finalul celor 18 sezoane de ascensiune. Jocul păstrează versiunea BAL-08d, regulile sportive și salvările existente.

## BAL-08d · Test · r25.10.36-bal08d

[Forța ligilor](docs/bal-08d.md) redistribuie valoarea de start a cluburilor din D2, D3 și D4. În Gibraltar, diferența medie dintre D5 și D4 crește de la 4 la 7 puncte de valoare, iar în România scade de la 8,85 la 6,85. D1, D5, sumele inițiale, numele și identitatea echipelor rămân neschimbate.

Regula se aplică numai carierelor noi. Poate modifica jucătorii disponibili pe piață, costurile salariale și parcursul sportiv. Salvările anterioare păstrează distribuția lor, inclusiv după import sau repornire. Promovarea depinde în continuare de clasament.

## BAL-08c · Test · r25.10.36-bal08c

În [primul sezon după promovare](docs/bal-08c.md), stafful poate prioritiza întăririle pe posturile deficitare. Investițiile delegate pot aștepta prima sosire sau sfârșitul ferestrei inițiale. În Acasă → Staff poți deschide explicația și poți prelua deciziile manual.

Regula intră în vigoare pentru cariere noi. Salvările existente, inclusiv la repornire, păstrează regulile anterioare. Formatul de export și cheile de stocare rămân aceleași.

## BAL-08b · Test · Analiza promovărilor

[Drumul spre D1](docs/bal-08b.md) extinde simulările la zece sezoane și adaugă delegarea investițiilor în campus și în personal. Raportul separă promovările în termen, întârzierile, retrogradările și perioadele încă deschise. Verificarea financiară include ordinele executate la schimbarea anului. Regulile de joc, salvările și versiunea `r25.10.36-dev08` rămân neschimbate.

## DEV-08 · Test · r25.10.36-dev08

[Dynasty](docs/dev-08.md) adaugă promisiuni personale și ale clubului, încrederea jucătorilor și academiei, presă locală și istoricul managerilor. Poți desemna un fost căpitan, un director sau un membru al familiei pentru sezonul următor.

Carierele existente păstrează regulile actuale până la prima decizie explicită. După predare, noua persoană pornește cu 15/100 reputație și propriul palmares pentru ofertele de contract. Finanțarea, proiectele și angajamentele clubului continuă. Exportă o copie JSON înainte de activare. Versiunile anterioare nu gestionează succesiunea.

## DEV-07 · Test · r25.10.36-dev07

În [Proiecte](docs/dev-07.md) compari plata din buget, avansul de la sponsor și creditul pe 12 scadențe. Vezi efectul asupra soldului, salariilor și întreținerii înainte de confirmare. Finanțele reflectă reținerile din sponsorizări și ratele, inclusiv după trecerea în alt sezon.

Carierele existente păstrează plata din buget și regulile inițiale până alegi o finanțare. Exportă o copie JSON înainte să confirmi primul avans sau credit. Din acel moment, încasările sau cheltuielile viitoare se modifică și versiunile anterioare nu mai pot deschide salvarea.

## DEV-06 · Test · r25.10.36-dev06

[Proiecte](docs/dev-06.md) reunește investițiile în campus și personal. Poți vedea responsabilul, costul, soldul după comandă, termenul, riscurile și rezultatele primelor 365 de zile de la recepție. Istoricul se afișează și în carierele compatibile deja începute. Regulile de joc și formatul salvărilor rămân neschimbate.

## DEV-05 · Test · r25.10.36-dev05

[Comunitate](docs/dev-05.md) arată de unde vin suporterii și cum se schimbă asistența, fidelitatea și încasările când alegi abonamente, transport sau școli. Carierele existente păstrează regulile anterioare până la confirmare. După activare, programul se aplică meciurilor viitoare acasă, inclusiv în cupe. Oprirea păstrează istoricul, iar fidelitatea scade treptat. Exportă o copie JSON înainte de activare pentru a putea reveni la o versiune anterioară.

## DEV-04 · Test · r25.10.36-dev04

[Stadionul](docs/dev-04.md) arată ocuparea și efectul extinderilor și serviciilor asupra încasărilor și întreținerii. Rezervările pentru parteneri pornesc la 0%. După confirmare, partenerii cumpără până la 100 de locuri la jumătate din tariful mediu. La meciurile de acasă se pot schimba încasările din bilete, servicii și bonusul de audiență. Meciurile încheiate păstrează încasările originale. Carierele existente nu sunt convertite automat. Exportă o copie înainte de prima rezervare pentru a putea reveni la o versiune anterioară.

## DEV-03 · Test · r25.10.36-dev03

[Impact în lot](docs/dev-03.md) arată cum se schimbă cele trei clădiri, care jucători pot progresa și cât durează recuperarea după o accidentare nouă. Poți deschide clădirea sau urmări proiectul deja plătit. Previzualizarea este gratuită. Regulile sportive, costurile și formatul salvărilor se păstrează.

## DEV-02 · Test · r25.10.36-dev02

În [Staff](docs/dev-02.md), antrenorul propune o tactică în funcție de adversar, energia titularilor și specializare. Poți aproba sau refuza pentru o etapă ori delega planurile de campionat. În carierele compatibile, alegerea este opțională și poate schimba desfășurarea meciurilor. Fără o decizie, comportamentul rămâne același. Nu se convertesc salvările.

## BAL-08 și DEV-01 · Promovare și succesiune

[Drumul din D5](https://bkm2026-web.github.io/manager-football-test/docs/drumul-din-d5.html) este o demonstrație interactivă separată de joc, cu promovări simulate și un exemplu de succesiune. Nu accesează salvările.

Am adăugat [comparația parcursurilor din D5](docs/bal-08.md) în patru țări și [un exemplu de predare a clubului](docs/dev-01.md) care separă promisiunile managerului de cele ale clubului. Sunt instrumente de testare și proiectare. Jocul și carierele noi sau existente păstrează regulile BAL-07 sau regulile versiunii la care au fost create.

## Documentație · MFW RPG · Football Dynasty

Am publicat [roadmapul RPG](docs/mfw-rpg-roadmap.md) cu șase componente, etapele BAL-08–18 și DEV-01–11, dependențele și un exemplu de investiție în D5. Jocul și salvările rămân neschimbate.

## BAL-07 · Test · r25.10.36-bal07

În carierele noi, cluburile își păstrează titularii greu de înlocuit. Când un jucător rămâne la club, în lista de transferuri poate apărea un coleg de pe același post. Regula se aplică și staffului. Carierele existente păstrează piața anterioară. [Cum decid cluburile și ce am verificat](docs/bal-07.md).

## BAL-06 · Test · r25.10.36-bal06

În carierele noi, mai multe cluburi AI pot face transferuri în aceeași etapă. Cluburile din țara ta pot investi surplusul în baza de antrenament și în antrenori dacă le rămân bani pentru un an de cheltuieli. Carierele existente își păstrează regulile la încărcare, import și repornire cu regulile curente. [Rezultate și limite](docs/bal-06.md).

## BAL-05 · Test · Economia cluburilor și titlurile

Am adăugat o [analiză a economiei cluburilor](docs/bal-05.md) pe cariere delegate. Registrul verifică soldurile AI și compară resursele campioanei cu cele ale rivalelor la începutul sezonului. Jocul, versiunea și salvările rămân neschimbate.

## PYR-01 · Test · r25.10.36-pyr01

Carierele noi pornesc în Divizia 5, cu 20 de echipe și 38 de etape în fiecare divizie. Cele 79 de țări au împreună 395 de divizii și 7.900 de cluburi, inclusiv clubul fondat. Am extins tabelele financiare și am păstrat structura inițială pentru salvările anterioare. [Detalii](docs/pyr-01.md).

## BAL-04 · Test · Repere istorice pentru campionate

Raportul de carieră compară ultimele zece sezoane cu istoricul țării și al diviziei. Am inclus 78 de profiluri de titluri și 120.880 de rezultate din 37 de divizii. Calculele sunt exclusiv pentru analiză. Jocul și salvările existente rămân neschimbate. [Surse și metodă](docs/bal-04.md).

## BAL-03 · Test · Măsurarea echilibrului

Fiecare divizie are propria serie de titluri și folosește toate sezoanele arhivate. Raportul separă anii cu și fără clubul condus în ligă. Include promovări, reveniri, favorite, restanțe și rezerva în luni. Pragurile universale BAL-01 au fost retrase. Fără schimbări de joc, salvări sau versiune. [Metoda BAL-03](docs/bal-03.md).

## BAL-02 · 26.12.2026 · Test · r25.10.36-bal02

În carierele noi, „Adversar și plan” compară titularii aleși cu primul 11 estimat al adversarului. „Aplică tactica” schimbă mentalitatea, linia, presingul și ritmul la cerere. Formația, titularii, lățimea și construcția rămân la alegerea managerului. Planul de Cupă este independent de cel de campionat.

În meciurile conduse, combinația ofensivă cu linie înaltă valorifică superioritatea titularilor. În inferioritate, blocul defensiv jos favorizează contraatacul, în special când adversarul urcă linia. Efectul asupra ocaziilor este plafonat și simetric. La un club preluat, instrucțiunile managerului pentru mentalitate și ritm se aplică și când selecția AI pornește dintr-un plan simplu.

La intensitate ușoară aleasă de manager, jucătorii păstrează recuperarea de energie. Pot câștiga ritm de joc până la 70% din aceste ședințe. Ritmul deja peste 70% se păstrează în ședință. Meciurile și antrenamentele normale ori intense pot crește ritmul peste prag. Protecția automată la oboseală rămâne neschimbată.

Carierele existente, inclusiv BAL-01c/d, își păstrează regulile și jurnalul de meci. Nicio conversie automată. Exportă o copie JSON înainte de actualizare. Pentru BAL-01c/d vezi [nota versiunii](BAL-01cd.md).

## UI-02 · 23.12.2026

Reparație: meciul 2D tremura pe desktop și pe ferestre late. Fără schimbări de joc sau salvări. Release Test: `r25.10.36-bal1b-ui02` (aceeași reparație ca `r25.10.36-ui02` din prod, peste BAL-01b).

- **Cauza:** bara de redare de sub teren (▷ ↻ 2× Tot Faze ⛶) e mereu joasă când e orizontală, așa că era tratată ca „bandă scurtă” (`data-short-strip`). Modul ăsta mută terenul în coloana îngustă de 88 px. Bara devenea atunci înaltă, modul se oprea și bucla relua: aranjamentul se schimba la fiecare cadru (44 de comutări pe secundă). Pe ecran se vedea un teren minuscul și butoane uriașe, alternând cu ecranul normal. Problema exista dinainte de UI-01.
- **Reparația** (`js/r23-manager-ui.js`): banda scurtă se activează doar când bara e o coloană verticală, adică telefon în landscape, ca înainte. În plus, comutarea se oprește după 4 schimbări în 2 secunde, ca o buclă de acest tip să nu mai poată reapărea.

Verificat în Chrome headless: 60/60 de cadre cu același aranjament la 1366×768, 1707×960, 1920×1080 și 1024×600 (înainte: 2 aranjamente, 30/30). La 858×390, 780×313 și 732×292 aranjamentul e identic cu cel de dinainte.

## BAL-01b · 23.12.2026

Tactica depinde acum de adversar. Doar carierele **noi**, fondate din interfață (`tacticDepthVersion: 1`); carierele existente și `createCurrent` fără opțiune păstrează motorul vechi (testele golden-hash sunt neschimbate). Release: `r25.10.36-bal1b`.

- **Mentalitatea și linia defensivă sunt compromisuri, nu bonusuri.** În motorul spațial, șansa de șut și calitatea ocaziei (xG) depind de diferența de calitate dintre cele două 11-uri (`tacticEdge` în `js/r23-match.js`). Ofensiv și linie sus: mai multe ocazii contra unei echipe mai slabe, dar expunere la contraatac contra uneia mai puternice. Defensiv și linie joasă: blocul frânează favoritele, dar irosește meciurile cu adversari mai slabi. Contra unui adversar egal, echilibrul e de obicei cel mai sigur.
- **Deplasarea pe teren a liniei și a mentalității este mai mică** (45 → 18 și 28 → 10 unități), ca o singură setare să nu mai decidă singură meciul.
- **Explicația din Tactică** spune jucătorului regula nouă (RO/EN), doar în carierele noi.
- Constantele sunt într-un singur loc (`TD`), calibrate cu `npm run bal:depth`.
- `bal:depth` are un al doilea scenariu, `matur` (carieră delegată până când clubul are cel puțin 4 rivali mai slabi), ca deciziile să fie măsurate și din poziția de favorit. O decizie e „fără efect” doar dacă nu schimbă nimic nici pe total, nici în vreun context.

**Măsurat (`bal:depth`, 15 variante × 10 cariere × 2 scenarii):**

| | Înainte (UI-01) | Acum |
| --- | --- | --- |
| Atac total față de bază | +7,5, cel mai bun peste tot | −4,3; cel mai bun doar contra echipelor mai slabe |
| Apărare totală | −19,6 | −7,5; cea mai bună contra celor mai puternice |
| Se adaptează la adversar | −10,6 | +5,2 (+3,9 față de cea mai bună alegere fixă) |
| Ținte BAL-02 trecute | 1/5 | 3/5 |

Rămân FAIL: capcanele de formație (4-4-2 −8,6, 3-5-2 −9,1) și intensitatea mare (−9,7), adică BAL-01c/d. Adaptarea are +3,9 față de ținta de +4, în marja de zgomot (±2,3).
`bal:balance` pe 2 × 10 sezoane: fără crash; banii AI ×2,2; egaluri 26,8% / 27,4%; goluri 2,36 / 2,54.

`npm test`: 744/744 + 98/98 (test nou `tests/free-bal01b.cjs`: marcaj opțional și validat, salvare/încărcare, doar meciurile carierei marcate, determinism), static 4/4.

Test only. Producția HOLD.

## BAL-01a · 22.12.2026

Instrumente de măsurare pentru Etapa 1 din roadmap (balans și adâncimea deciziilor). Fără schimbări de joc, salvări sau runtime: release ID neschimbat (`r25.10.36-ui01`).

- **`scripts/bal-depth.mjs` (BAL-02)** joacă aceleași 10 cariere de mai multe ori, schimbând câte o singură decizie (tactică, formație, intensitate, antrenament, rotație, adaptare la adversar), și compară punctele cu managerul de bază. Raportează punctele pe meci în funcție de adversar (mai slab, egal, mai puternic) și verifică țintele: nicio alegere dominantă, nicio capcană, adaptarea contează, fiecare mentalitate câștigă într-un context.
- **`scripts/bal-balance.mjs` (BAL-01)** joacă cariere delegate pe 50 de sezoane și verifică seriile de titluri, campionii diferiți, banii AI, golurile și egalurile.
- `npm run bal:depth`, `bal:depth:quick`, `bal:balance`, `bal:balance:quick`; ambele scripturi rulează în paralel pe toate nucleele.
- CI nou `bal-checks.yml`: rapid la push pe `Test` când se schimbă `js/**`, complet săptămânal sau manual. Doar raport (rezultatele apar în sumarul job-ului) până la Poarta 1.
- `AGENTS.md`: principiile de produs (§8) și regulile BAL (§9).

**Linia de bază (cod UI-01):**
- BAL-02, 15 variante × 10 cariere: atacul total aduce +7,5 ±1,5 puncte/sezon și e cel mai bun în toate contextele; apărarea totală −19,6, intensitatea mare −12,8, 4-4-2 −8,3, antrenamentul avansat −8,1; adaptarea la adversar −10,6. Trec doar controlul (lotul slăbit, −20,8). 4/5 ținte FAIL.
- BAL-01, 2 × 20 de sezoane: fără crash; banii AI ×4,4 (țintă ≤ ×3); goluri 2,45 / 2,76; egaluri 28,2% / 26,4%. Rularea de 50 de sezoane (din STAB-01) arăta serii de 23 și 14 titluri.

`npm test`: 744/744 + 97/97, static 4/4.

## UI-01 · 22.12.2026

Patch de afișare pentru ecranul de pre-meci, raportat de pe telefon în landscape (aproximativ 780–860 × 310–345 px CSS). Fără schimbări de joc, salvări sau simulare. Release: `r25.10.36-ui01`.

- **Butoanele Live 2D / Simulare / Pregătire nu mai sunt tăiate.** Banda de spectatori (FREE-04.22) și butonul de meciuri directe (FREE-04.21) ocupau două rânduri sub card, care rămânea mai scund decât conținutul și se derula intern. Acum stau pe un singur rând: spectatorii în stânga, meciurile directe în dreapta (`css/mfw-cx-live.css`).
- **„MFW” nu mai acoperă numele echipelor.** Panourile veneau din `mfw-stadium-signage.svg`, suprapus cu `cover` peste fundal, deci poziția lor față de nume depindea de raportul ecranului. Stratul e scos din fundalul cardului (pre-meci, final și varianta generală). Fotografia stadionului și branding-ul din antet rămân; fișierul SVG rămâne în cache.
- **Meciuri directe fără istoric:** butonul arată „Meciuri directe · primul meci” în loc de „0 / 0 / 0”.
- **Spectatori:** „Atmosferă: calmă” / „Atmosphere: quiet” în loc de „Atmosferă Calmă” / „Atmosphere · Quiet”.
- **Dialogul de meciuri directe:** scorul V/E/Î și butonul de rival local stau pe un rând propriu, separate.
- **Versiunea apare în antetul meniului principal** (`r25.10.36-ui01`, lângă numărul de opțiuni), citită din `mf-release` și inserată ca text; nu ocupă înălțime din grila meniului.

Verificat în Chrome headless la 780×313, 858×344, 858×390, 732×292 și 1366×768, în română și engleză; `npm test` complet; verificările de browser din aeii-development. Nu e verificat pe un telefon fizic.

Test only. Producția HOLD.

## STAB-02 · 22.12.2026

Fără funcții noi și fără schimbări de runtime: release ID neschimbat. Pe HEAD fc174923 (FREE-04.22) CI-ul pica la `npm test` (MF checks și Test – Advanced development). Cauza: testele nu fuseseră actualizate pentru dependențele noi din FREE-03.2C–04.22. Niciun bug de joc găsit.

**Node (`npm test`):** FR04A acceptă handler-ul propriu al dialogului de meciuri directe (`direct-close`, `direct-local`, FREE-04.21), verificând că fiecare acțiune are `a==='…'`; DESIGN-04 primește `C.matchCrowd` și `crowdText` (tribune FREE-04.22); MATCHART-02 folosește `C.clubVenueName` real (FREE-04.19), deci regulile numelor de stadion sunt verificate pe funcția reală; MGMT23 primește modulul de piață `T`; free-04 și free-04-2 primesc helperii de spectatori și meciuri directe.

**Browser (job-ul „Club growth practical UI”):** vânzarea „reduce” e permisă peste lotul minim de 13 (FREE-03.2a); palmaresul are patru tab-uri, inclusiv Parcurs; numărul de runde e un grup radio 3/5/10; rezultatul simulării e lista „Rezultate simulare”; formația live se editează din tab-ul Plan, iar rezumatul deciziilor live e o listă de modificări anulabile, cu numărul egal cu cel din camera meciului.

**Rulat local pe acest commit:** `npm test` complet; regresiile r246/mf-living-club, AX15, FR02 portable, `pwa:generate` fără diferențe în `sw.js`, staging; 16 din 17 verificări de browser din workflow (Chrome headless). Tranziția R22 nu a fost rulată local: are nevoie de copia de producție pregătită în CI. `.gitignore` exclude acum `__pycache__/`, generat de scripturile Python de browser.

Test only. Producția HOLD.


## FREE-04.22 · 22.12.2026

Tribune 2D proporționale cu ocuparea, estimare înainte de meci și prezență la final. Cererea crește la derby (+20%), rivalitate (+10% în lipsa derby-ului), finală (+30%) și în ultimele trei etape dacă titlul, promovarea sau menținerea sunt în joc (+15%). Plafon cumulat 40%. Pentru toate carierele, inclusiv cele existente, meciurile viitoare contabilizate acasă pot aduce venituri suplimentare din bilete, servicii și bonus de prezență. Evenimentele vechi rămân neschimbate. La gazdele AI cifrele sunt estimări fără venit suplimentar. Test dedicat în tests/free-04-22.cjs.

## FREE-04.21 · 22.12.2026

Meciuri directe în pregătire și în Mandat. Rival local opțional pentru clubul fondat, grupuri locale selectate în România și Anglia pentru AI. Rivalitate sportivă la minimum trei meciuri, cel puțin două treimi strânse și diferență de cel mult o victorie în ultimele șase întâlniri disponibile. Fără efect asupra simulării. Se păstrează scorurile ligii active de la următoarea trecere de sezon, inclusiv în cariere existente. Istoricul vechi folosește doar scorurile disponibile. Test dedicat în tests/free-04-21.cjs.

## FREE-04.20 · 22.12.2026

Doar carierele noi create din interfață primesc worldEvolution.clubAppealVersion 1. Prestigiul (60%) și suporterii (40%, plafon 50.000) adaugă maximum 0,5 la scorul ofertelor AI eligibile și maximum 3% la sponsorizările periodice naționale și ale cluburilor străine cu registru financiar. Fișa ofertei și Club și finanțe arată bonusul. Carierele existente păstrează regulile anterioare. Test dedicat în tests/free-04-20.cjs.

## FREE-04.19 · 22.12.2026

Ofertele și pagina Club și finanțe afișează stadionul, locurile, suporterii și prestigiul. Capacitatea depinde de identitatea inițială. Clasările din ultimele trei sezoane încheiate influențează prestigiul și suporterii. Date informative, fără modificarea salvărilor, economiei sau simulării. Test local dedicat în tests/free-04-19.cjs. Suita integrală rămâne pentru CI conform acordului proprietarului.

# STAB-01 — Stabilizare: teste verzi, versiune scurtă, CI pe push · 21 decembrie 2026

Fără funcții noi. O corecție de joc, restul aliniază testele la regulile FREE-02/03 deja livrate.

**Corecție de joc (r24-calendar.js):** cu toată gestiunea delegată, trecerea în sezonul 2 arunca `registration` și cariera se bloca. Lista de înscriere era refăcută la rollover cu juniorii promovați, apoi promovarea automată îi adăuga din nou ca „sosiri”, rezultând duplicate. `syncRegistration` elimină acum duplicatele la combinare; fără duplicate, rezultatul e identic octet cu octet. Reprodus și verificat pe calendarele 4 și 5 până la finalul S3.

**Teste aliniate la regulile FREE (comportament intenționat, nu regresii):** fără prag de revânzare 900 minute (FREE-02.2b), fără plafon 24 pentru manager — staff-ul delegat păstrează 24 (FREE-03.1), lot minim 13 și fără cote pe posturi la înscriere (FREE-03.2a), orice senior poate apăra în tactica avansată (FREE-03.2b), fără plafon sezonier de scouting (FREE-02.1), selector de transferuri compact (FREE-03.2c6), semnarea managerului din panoul ofertei (FREE-04.18). Fișiere: academy, econ08, econ09, mgmt12, mgmt23, precision, scouting, tactics, trx-01/03/05, free-04.

**Harness-uri de test actualizate** (UI-ul a primit dependențe noi): flow02 (vizualizare live a simulării), fr01-actions (rutare prin prefix `office-`/`job-live-`, helperi de desen 2D), global-market (`transferRisk`), matchart-01 (verificare limitată la blocul propriu), free03-2c31.

**Hash-uri re-fixate după verificare:** PERF-01 și GSCM-06B (rezultate deterministe la rulări repetate, identice cu și fără corecția STAB-01; schimbarea vine din regulile FREE, care nu sunt condiționate de un marcaj în salvare, deci afectează și carierele vechi). Global governance: singura diferență față de fixture este marcajul `flexKeeperVersion:1`.

**Release și cache:** `mf-release` = `r25.10.36-stab1` în loc de un șir de 2.274 de caractere repetat de 69 de ori; `index.html` 171 KB → 13 KB. Iconițele din manifest aveau versiunea veche; cache-ul service worker regenerat. Static 4/4. Testele entryart-01, entryart-hoverfix, routecx-01 și worldlive-02 căutau tag-uri de patch în versiune; verifică acum că release-ul paginii coincide cu cel din service worker.

**Proces:** `npm test` include acum testele FREE (`test:free`); `mf-checks.yml` rulează și la push pe `Test` (înainte doar pe pull request, deci nu rula pe commit-urile directe). `AGENTS.md` rescris scurt (reguli); versiunea veche în `docs/history/`. Script opțional `tools/stab01-curata-dovezi-qa.sh` pentru 100 de foldere QA nefolosite (~207 MB).

Test only. Producția HOLD.

---

# MGMT-19 — Pregătirea seniorilor AI · 18 decembrie 2026

Seniorii AI din competițiile interne simulate individual păstrează ritmul și încărcarea între meciuri. Validarea sezonului permite și anii cu șase sau șapte trofee confirmate. Motorul de meci și OVR rămân neschimbate.

---

# ROUTECX-02 — 15 decembrie 2026

Meniuri laterale desktop cu etichete întregi și aliniere comună în Club. Competițiile nu mai au un fundal suplimentar în interiorul butonului selectat; secțiunea și categoria au marcaje distincte. Meniurile extinse din pregătire, profilul jucătorului și Finanțe au spațiu pentru cuvinte complete. Auditul verifică textul efectiv, meniurile principale și interioare și navigarea din Home. PWA actualizat; Match și regulile carierei păstrate. Test only. [Dovezi și handover](docs/advanced-evolution-ii/HANDOVER-ROUTECX-02-LEFT-NAVIGATION.md).

---

# CX-NEWS-02 — 14 decembrie 2026

Știri din finalele internaționale arhivate și campionatele externe, record de puncte pe meci din sezoane încheiate, acces contextual la ediția și tranzacția reală. Maximum șapte informări în cele trei grupuri Inbox, fără date inventate sau motor nou. Test only.

---

# CX-DESKTOP-01 — 14 decembrie 2026

Optimizare desktop: list-first Market cu secțiuni integrate în bara existentă și categorie activă, profil jucător secundar la aproximativ 20%, toate cele nouă rute păstrate. Audit separat pentru listă și listă+profil, inclusiv regresie mobilă. Test only.

---

# CX-AUDIT-FINAL — 14 decembrie 2026
Audit documentar al runtime responsive1: CI #96 și Pages PASS, 24/24 măsurători mobile în zona de lucru, backlog desktop/știri/acceptare. Fără modificări runtime, versiune PWA sau producție.
---

# CX-RESPONSIVE-01 — 14 decembrie 2026

Interfață mobilă cu mai mult spațiu pentru lot, piață și Inbox; comenzi Inbox pe o singură bară, meniu contextual integrat în toolbar pentru listele de transferuri, profil desktop secundar dimensionat la spațiul disponibil, margini PWA safe-area. Audit de suprafață 70/30 și redimensionare fără modificări ale carierelor. Test only.

---

# CX-IMMERSION-01 — 14 decembrie 2026

Știri de fotbal bazate pe rezultate salvate din campionat și cupe, golgheterul lotului, schimburi AI confirmate și repere ale clubului. Buletin opțional în Inbox, fără o destinație principală suplimentară și fără modificări ale carierelor. Test only.

---

# CX-NAV-01 — 14 decembrie 2026

Meniu de carieră landscape cu trei grupuri și 11 destinații directe, navigare contextuală Home către Campus și piața de jucători. Păstrează comenzile existente și salvările. Test only.

---

# CX-VISUAL-01 — 14 decembrie 2026

Identitate MFW coerentă în carieră: antet și navigare tematice, simboluri stadion/academie/staff, detalii grafice sportive și stări financiare reale. Grila Home landscape corectată pentru cardul central, fără relaxarea testelor. Test only.

---

# CX-HOME-03 / CX-ENTRY-01 — 14 decembrie 2026

Dashboard ierarhizat: meci central, clasament și Inbox cu date concrete, transferuri confirmate și carduri compacte. Ecran de intrare cu identitate MFW și cariere evidențiate. RO/EN, salvări, Google și navigare existente. Test only.

---

# CX-HOME-01 — Club Overview · 14 decembrie 2026

Home: nou dashboard compact, 9 zone cu date reale din sport, business și dezvoltarea clubului. Acces direct prin apăsarea cardului; acțiunile prioritare nu mai ocupă spațiu când sunt absente. Fără modificări de motor sau salvări. Test only.

---

# CX-MATCH-01 — Schimbare intuitivă a titularilor · 14 decembrie 2026

Selectează titularul, apoi apasă un înlocuitor marcat ⇄. Contur auriu, diferențe de OVR, energie și formă, feedback după salvarea efectivă. Păstrează regula 70/30 și selecția existentă pentru campionat/cupe. Test only; motorul și schema salvărilor neschimbate.

---

# CX-MATCH-01 — Match Studio · 14 decembrie 2026

Design sportiv rafinat: teren vectorial complet, marcaje pe posturi, indicatori de energie, statut vizual, diferențe OVR la comparație, tactică și analiză adversar compactate vizual. Păstrează cele trei file și criteriul 70/30. Corectat locatorul vechi din testul Opponent. Test only; motorul și salvările neschimbate.

---
# CX-MATCH-01 — Regula 70/30 · 14 decembrie 2026

O singură bandă pentru navigare și comenzi. Terenul și tabelul primesc minimum 70% din zona utilă, conform criteriului geometric adăugat în testele browser. Butoane tactile 44px. Motorul și salvările neschimbate. Test only.

---

# CX-MATCH-01 — Teren compact landscape · 14 decembrie 2026

Teren pe orizontală cu patru coloane, marcaje compacte fără suprapuneri, OVR pe un singur rând, energia în tabel și detalii la apăsarea indicatorului XI. Bară unică de 44px pentru formație, recomandare și pregătire. Motorul și salvările neschimbate. Test only.

---

# CX-MATCH-01 layout hotfix — 14 December 2026

Fix stretched Match Day tabs and collapsed roster by isolating layout and assigning the tab band a fixed 44px height. Remaining content is independently bounded and scrollable. No game engine or save changes. Test only.

---

# CX-MATCH-01 — Ziua meciului și lotul de selecție · 14 decembrie 2026

Pregătirea meciului: trei file directe (Echipă, Tactică, Adversar), teren și lista completă a jucătorilor alăturate, comparație pe postul selectat cu OVR adaptat, acțiuni de joc accesibile din antet. Refolosește selecția și regulile existente, fără schimbări de motor/salvări. Contextul secundar rămâne opțional. Test only; producția HOLD.

---

# UAT — Google Drive landscape · 13 decembrie 2026

Zona Google Drive folosește întreaga lățime pentru sloturi, două acțiuni de backup alăturate și un singur scroll vertical sub antetul fix. Contul și acțiunile de conectare sunt compacte. Fără modificări la salvări, autorizare sau motor. Test only; producția HOLD.

---

# UAT — Importul copiilor R22 comprimate · 13 decembrie 2026

Formularul de restaurare permite selectarea copiilor JSON/gzip și recunoaște exporturile R22. Afișează ruta „Importă cariera R22”, cu explicația compatibilității; cariera continuă în versiunea istorică. Recuperarea R22 are buton direct de import, previzualizare și alegerea slotului înainte de salvare. Testele acoperă recunoașterea, importul comprimat și protejarea celorlalte cariere. Detalii și limite în [HANDOVER](HANDOVER.md). Test only; producția HOLD.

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

# Campus2 — hartă interactivă ancorată de clădiri

Facilități ancorate pe imaginea completă, niveluri și proiecte reale, acces la personal și revenire corectă în dialoguri. Runtime `39aaed2`: Campus2 8/8 profiluri, audit comun CX5 16/16, Node selectat 83/83, static 4/4 și PWA 78 resurse — toate PASS. [CI complet verde](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112924327). Documentația finală nu modifică runtime-ul testat. Detalii, capturi și limite: [HANDOVER-CAMPUS2](docs/advanced-evolution-ii/HANDOVER-CAMPUS2.md). Producția rămâne HOLD.

---

# R25.10.36 · Pass 3 — Meniuri Secțiuni

Meniurile din Club, Finanțe și Transferuri folosesc spații mai mici și accentul temei pentru selecție. Dialogurile Secțiuni și Filtre păstrează grila și comenzile existente, cu ținte tactile de minimum 44 × 44 px pentru opțiuni. Patch-ul este inclus în actualizarea offline a site-ului de test.

---

# R25.10.36 · Pass 2 — Competiții

Filele și selectorul de competiție ocupă mai puțin spațiu, cu zone tactile de 44 × 44 px. Rândurile informative din lista de meciuri și clasament au minimum 23 px în landscape scund. Clasamentul păstrează cele zece coloane și poate fi derulat și cu tastatura. Echipa proprie este marcată cu accentul temei. Navigarea carierei și acțiunea principală din antet folosesc un marcaj mai compact.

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

# R25.10.3.2 — Advanced UI/UX Redesign

**Implementat; candidat nepublicat.** Continuare cumulativă pe R25.10.3.1, la cererea proprietarului.

### Interfață și navigare

- Start și cardurile celor trei cariere au compoziție compactă și comenzi scurte, păstrând monograma, artwork-ul și sloganul existente.
- Administrarea carierei are antet compact și patru carduri de acțiune: export, stocare, restart, ștergere. Informațiile detaliate se accesează prin subpaginile Stocare, Advanced și Restaurare.
- Meniu lateral retractabil pentru cele opt ecrane ale carierei și componentă reutilizabilă pentru subpagini, profiluri și detalii. Starea pictograme/pictograme cu etichete se sincronizează și se salvează în preferința separată `mf.interface.sidebar.v1`.
- Filtrele și navigarea Transferuri/Scouting, secțiunile profilului, pregătirea meciului, Finanțe și Campus folosesc spațiul lateral și păstrează comenzile originale.
- Selectoare globale tematice pentru limbă, monedă și interfață, cu stare selectată, tastatură, Escape și revenirea focusului. Opt teme, RO/EN și șase monede păstrate.
- Deschiderea unui context intern dezvăluie subpagina necesară; selecția secțiunii supraviețuiește reafișării în aceeași sesiune.
- Resursele noilor module sunt înregistrate în intrările aplicației și inventarul PWA al versiunii.

### Compatibilitate și verificare

Motorul sportiv, formulele economice și formatele salvărilor păstrează implementarea existentă. Advanced rămâne implicit, fără comutatoare tehnice noi. Acțiunile de restart, ștergere și format local păstrează confirmările și handler-ele existente. Modificările de navigare nu sunt comenzi sportive.

Regresia funcțională de integrare: **165/165**. Raportul principal browser: **104 măsurători**, **14 verificări**, **0 erori JavaScript**, cu verificarea identității octeților salvărilor la navigare. Rezultatele finale ale validării, inclusiv retușurile ulterioare de layout, sunt documentate în `docs/r25-10-3-2-release.md` și `docs/r25-10-3-2-qa/`. Emularea nu constituie test pe Android fizic sau validare Drive/PWA offline. Fără publicare sau merge; cele zece milestone-uri originale sunt păstrate.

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

# R24.11 - Create Your Football World

Editor de fondare responsive, sigla/text/simbol, trei culori, doua echipamente personalizate, previzualizare live, persistenta identitatii vizuale si afisare in meniu/antet/Club/meci. Import JSON mutat in administrarea slotului liber. Fara schimbari de mecanica, opt teme si Basic unificat pastrate. Static 4/4, functional 76/76, Chromium izolat 5/5. `docs/r24-11-release.md`. Candidat nepublicat.

---

# R24.10.8.1 - Main Menu Preferences (9 decembrie 2026)

Corectie CSS: antetul vechi nu mai ascunde bara de preferinte din meniul manager; layout adaptat, 8 teme, RO/EN si monede pastrate. Static 4/4, Chromium izolat 3/3, 48 combinatii, zero erori. `docs/r241081-release.md`. Niciun JS runtime modificat.

---

# R24.10.8 - Basic Precision (9 decembrie 2026)

Corectii punctuale: sincronizare inscrieri/XI dupa reducere, progres antrenament pastrat, selectie locala identica fara scriere, informari ordonate, rezumate slot cache exact-byte si status piata ieftin. Evaluari energie/rotatie AI fara activare. Static 4/4, functional 73/73, sezon 1/1, Chromium izolat 4/4. `docs/r24108-release.md`. Fara publicare sau gate nou.

---

# R24.10.7 - Performance & Final Polish (9 decembrie 2026)

Optimizari in validarea istoricului, proiectia Club si checksum compact; fara modificari de reguli/format/UI. Benchmark comparativ pe checkpoint-uri de 1 si 5 sezoane; paritate exacta a salvarilor si a comenzii recommend. Static 4/4, functional 67/67, sezon 1/1. `docs/r24107-release.md`. Basic Refinement incheiat; Advanced dupa acord explicit. Candidat nepublicat.

---

# R24.10.6 - Career & Football World (9 decembrie 2026)

Calendar read-only cu meciuri confirmate, tururi neconfirmate si termene, clasament cu zone, istoric de sezon expandabil si povestea clubului cu milestone-uri din date existente. Motor si salvari intacte. Static 4/4, Chromium izolat 5/5, fixture natural un sezon (74 comenzi). `docs/r24106-release.md`. Candidat nepublicat.

---

# R24.10.5 - Economic Calibration (9 decembrie 2026)

Valori de transfer varsta/OVR/perspectiva, salarii noi progresive, buget protejat pentru restante, estimare stadion. `pricingVersion:2` pe tranzactiile noi, contracte/istoric intacte. 25 sezoane distincte comparativ, static 4/4, functional 65/65, Chromium izolat 6/6. Vezi `docs/r24105-release.md`. Candidat nepublicat.

---

# R24.10.4 - Squad & Market Refinement (9 decembrie 2026)

Identitate comuna in Lot, Piata si rapoarte, filtre/sortare, profil extins la cerere, OVR, comparatii cu titularul sau jucatorul selectat, taxa si salariu separat, draft contractual pastrat la redraw. Actiuni de transfer grupate, imprumuturi de iesire in sectiune dedicata. Motor, formule si format neschimbate. Static 4/4, Chromium izolat 5/5. Diagnostic read-only in trei cariere: 48/48 oferte de club accesibile individual ca taxa, evaluare insensibila la varsta. Vezi `docs/r24104-release.md`. Candidat nepublicat.

---

# R24.10.3 - Sporting Calibration (9 decembrie 2026)

Selectie AI eligibila dintre cinci formatii, constructie/pressing/linie adaptate lotului; revizie de meci 2 pentru viitoarele meciuri Basic unificate, fara schimbare in timpul unui meci inceput. Scouting RO/EN coerent cu kickoff; coeficienti sportivi ajustati, economie si sanctiuni neschimbate. Static 4/4, functional 60/60, laborator 18.240 meciuri sintetice, un sezon natural, Chromium izolat 5/5. Vezi `docs/r24103-release.md`. Candidat nepublicat.

---

# R24.10.2 - Match Experience (9 decembrie 2026)

Tabela comuna campionat/cupe, actiuni rapide, energie/schimbari, statistici reale si cronologie, feedback si validare UI a deciziilor. Opt teme si motor/salvari intacte. Static 4/4, Chromium izolat 5/5. Vezi `docs/r24102-release.md`. Candidat nepublicat.

---

# R24.10.1 - Visual & UX Polish (9 decembrie 2026)

Antet de cariera unic, emblema comuna, actiune de meci contextuala, clasament prioritar, scurtaturi la calendar, inscrieri, lot, antrenament si delegare. Opt teme si semnatura R24.9 intacte. Motor si salvari nemodificate. Static 4/4, Chromium izolat 5/5. Vezi `docs/r24101-release.md`. Candidat nepublicat.

---

# R24.9 - Semnatura vizuala (9 decembrie 2026)

Meniu principal compact cu identitatea MF, sloganul si ilustratia locala a tunelului spre teren, comuna celor opt teme. Restul jocului neschimbat. Static 4/4, smoke UI 4/4. Vezi `docs/r249-release.md`. Candidat nepublicat, Advanced suspendat.

---

# R24.8.3 — QA Minimal (9 decembrie 2026)

Control static fără dubluri (patru grupe pentru pornire, resurse, sintaxă, cache); 55/55 funcționale; patru erori sintetice detectate; un sezon natural implicit AND. QA proporțional cu schimbarea, fără verificări istorice și fără teste de interfață repetate pe runtime identic. Vezi `docs/r2483-qa-minimal.md`. Candidat nepublicat, motor neschimbat.

---

# R24.8.3 — QA Essential (9 decembrie 2026)

Doar verificări și documentație: `npm test` curent, fără suite istorice; smoke UI și sezoane naturale numai când sunt relevante. Runtime și format de salvare identice. 413 static, 55 funcționale, două sezoane, 7 Chromium izolat. Vezi `docs/r2483-qa-essential.md`. Nu este o nouă versiune a motorului sau o aprobare de publicare.

---

# R24.8.3 — Unified Basic (9 decembrie 2026)

Fondare fără selector tehnic, toate extensiile Basic, economie recalibrată, contracte și salarii AI domestice, sancțiuni pe competiție și coadă deterministă. Opt teme neschimbate. 419 static, 333 regresii, 7 Chromium izolat, 55 sezoane noi distincte. Vezi `docs/r2483-release.md`. Candidat nepublicat, două puncte de aprobare; fără migrări istorice.

---

# R24.8.2 — Compact UI & Seven Worlds Evolution (9 decembrie 2026)

Opt teme, layout responsive comun, dashboard real, meniu lateral desktop și bară inferioară mobil, selector global păstrat. Motor și salvări neschimbate. Static 419/419, regresie 298/298, teme 5/5, Chromium izolat 80/80 layouturi în două rulări, upgrade VM 8/8. Vezi `docs/r2482-release.md`. Candidat nepublicat; numai economia/contractele AI și politica sancțiunilor rămân condiții de aprobare.

---

# R24.8 — Basic Final Acceptance (9 decembrie 2026)

Candidat de audit, nepublicat, NO-GO. Corectează importul explicit Standard al envelope-ului compact, fără modificare payload/format. Motor, chei, catalog și Drive intacte; build r24.8, format maxim mf-r24.7d4. Matrice completă 19 D/25 P/2 N; B30 și B45 demonstrate în scope local. Calendar bound 174 divizii × 2 mărimi, accidentări naturale expiră până la prima zi a sezonului următor în catalogul curent; sancțiuni amânate rămân provizorii. Static 419, regresii 298, suite arhivă 637 execuții (87 Master; B30 ulterior în regresia finală), 195 comenzi exacte în 39 trasee, 10 Chromium izolat, 8 upgrade VM, 3 sezoane motor clasic și 45 sezoane cu ediția Basic complet activată; excedentul persistă. Migrări Git și origine HTTP blocate, CI Node24/PWA fizic/telefon/quota/Drive/feedback restante. Vezi `docs/r248-release.md`, `docs/r248-acceptance.md`, `docs/r248-staging-checklist.md`. Nicio publicare până la gate și acord proprietar.

---

# R24.7D.4 — Registration & Competition Rules (9 decembrie 2026)

Opt-in înscriere competițională separată 24/22/20, limite/ferestre și roster de meci, împrumut de ieșire cu taxă și contract păstrat la revenire; coadă provizorie de sancțiuni la suprapuneri pe post. Format mf-r24.7d4, backup anterior activării, fără migrare automată. Static 419/419, 291 unitare distincte, 2482 comenzi vechi identice în 30 trasee, 8 Chromium izolat, 8 upgrade VM, 15 sezoane naturale / 117 tranzacții / 43 împrumuturi unilaterale cu revenire / 260 restaurări minut 15. 17 D/27 P/2 N; două accidentări simultane pe post la rollover pot bloca tranzacția, sancțiunile amânate pot întârzia, AI și economie incomplete; gate-uri reale restante. Vezi `docs/r247d4-release.md`. Candidat nepublicat.

---

# R24.7D.3 — Market, Contracts & Eligibility (9 decembrie 2026)

Opt-in piață: quote cu expirare la zi sportivă, contract nou 1–3 sezoane, împrumut de intrare fără schimb și revenire, verificare acoperire permanentă; revânzare liberi noi după un sezon încheiat și 900 minute ligă, păstrare sancțiuni la rollover cu excepția revenirilor. Format mf-r24.7d3, backup anterior activării, cariere vechi neconvertite. Static 419/419, 280 unitare distincte, 1966 comenzi vechi identice, 9 Chromium izolat, 8 upgrade VM; 35 sezoane (25 opt-in, 10 control), 28 împrumuturi de intrare, 620 restaurări minut 15. Solduri flip mai mici dar excedentul rămâne. 17 D/27 P/2 N, înscriere/competiții, împrumut de ieșire, contracte AI și gate-uri reale restante. Vezi `docs/r247d3-release.md`. Candidat nepublicat.

---

# R24.7D.2 — Squad & World Completion (9 decembrie 2026)

Opt-in lot 18–24 cu acoperire pe post, cumpărare/semnare fără plecare și vânzare fără înlocuitor pentru surplus eligibil. AI-AI local autonom, max. un schimb/fereastră, diferență de valoare, jurnal și fonduri reconciliate. Format mf-r24.7d2, backup înainte de activare, cariere vechi neconvertite. Static 419/419, 268 unitare distincte, 1450 comenzi vechi identice, 8 Chromium izolat, 8 update VM, 15 sezoane naturale / 75 tranzacții proprii / 30 schimburi AI. 17 D/27 P/2 N, excedent în strategia testată, împrumut unilateral/eligibilitate rollover/contracte AI, piață globală și gate-uri reale restante. Vezi `docs/r247d2-release.md`. Candidat nepublicat.

---

# R24.7D - Basic Completion / Manager Tools (9 decembrie 2026)

Opt-in la Club Basic, capitan cu bonus de pregatire plafonat la kickoff, delegare XI/antrenament cu override manual, 80 informari persistente, 32 rapoarte scouting datate. Format mf-r24.7d, reguli standard/calibrate pastrate; backup inainte de activare. Static 419/419, 256 unitare distincte, 934 comenzi paritate, 11 Chromium izolat, 8 update VM, 25 sezoane naturale / 50 tranzactii. 17 D/27 P/2 N, lot fix 18, AI global si gate-uri reale restante. Vezi `docs/r247d-release.md`. Candidat nepublicat, R24.7D.2 urmeaza.

---

# R24.7C - Sports & Financial Balance (9 decembrie 2026)

Editie experimentala optionala, numai la fondarea unei cariere noi; reguli existente pastrate. Venit periodic 1500 EUR, bilet 3 EUR; sansele de meci ajustate, xG incluzand portarul. Format mf-r24.7c incompatibil cu R24.7B. 1378 comenzi vechi identice; 10240 meciuri sintetice; 85 sezoane A/B distincte. Static 419/419, 244 unitare distincte, Chromium izolat 10/10, upgrade VM 8/8. Excedentul pasiv ramane; PWA/CI/telefon/quota/Drive reale si feedback nevalidate. Vezi `docs/r247c-release.md`. Candidat nepublicat.

---

# R24.7B - Persistence & Storage Scaling (9 decembrie 2026)

Compactare locala voluntara, reversibila, lossless; export JSON standard, import direct compact, aceleasi chei si motor. Cariera 25 sezoane: 1323343 -> 665559 bytes (-49.71%); trei sloturi in model quota 5 MiB. Rezerva 1500 EUR neschimbata. Vezi `docs/r247b-release.md` si `docs/r247b-persistence-acceptance.md`. Quota reala/PWA/CI/telefon restante. Candidat nepublicat. Static 419/419, 235 teste unitare distincte (207+12+16), Chromium izolat 11/11, upgrade VM 8/8, model stocare 7/7.

---

# R24.7A - Basic Integration & Quality Audit (9 decembrie 2026)

Manager briefing derivat, recomandare de antrenament cu confirmare, audit B01-B46, laborator 2000 meciuri, 45 sezoane naturale. Format mf-r24.6 neschimbat. 411 static, 223 teste unitare distincte, 10 Chromium izolat, 8 upgrade VM. Persistenta reala si echilibrare restante; fara acceptanta integrala sau publicare. Vezi `docs/r247-release.md` si `docs/r247-acceptance.md`.

---

# R24.6 - Club Basic (9 decembrie 2026)

Stadion, suporteri, reputatie, academie, pregatire, centru medical, staff si sponsori conectati la calendar si soldul unic. Format `mf-r24.6`, activare confirmata. Static 411, unitare 213 distincte, Chromium izolat 10, upgrade VM 8. 9 sezoane naturale, 31 investitii, 9 sponsori, 124 comenzi fara activare identice. Limite in `docs/r246-release.md`. Nicio publicare.

---

# R24.5 - Competition Basic (9 decembrie 2026)

Cupa Nationala (8 cluburi, obligatorie in noua editie), calendar comun, sanctiuni separate, arhiva clasamentelor nationale si a primelor ligi externe, explorer. Format `mf-r24.5`, opt-in pentru cariere existente. Static 403, unitare 200 distincte, Chromium izolat 12, upgrade VM 8. 9 sezoane naturale, 63 rezultate cupa, 702 clasamente externe; 114 comenzi vechi identice. Limite in `docs/r245-release.md`.

---

# R24.4 - Market Basic (9 decembrie 2026)

Transferuri intre cluburi, liberi persistenti, imprumuturi reciproce, scouting si watchlist; fonduri AI reconciliate, format mf-r24.4 cu activare confirmata. Static 395, unitare 190, Chromium izolat 16, upgrade VM 8. 9 sezoane naturale, 110 comenzi vechi identice. Vezi `docs/r244-release.md` pentru decizii si limite.

---

# R24.3B - Squad Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.3b`. Potential, antrenament, forma/moral/coeziune, contracte si salarii din soldul unic, restante explicite, prelungire si expirare la rollover. Format `mf-r24.3b` la fondare sau activare confirmata. Static 387/387, unitare 174/174, Chromium izolat 22/22, upgrade VM 8/8, 9 sezoane naturale si 110 comenzi vechi identice. Limite si decizii in `docs/r243b-release.md`. CI/PWA/telefon restante.

---

# R24.3A - Financial Core Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.3a`. Sold unic cu reportare, venituri si cheltuieli periodice, bilete acasa, premiu de clasament, rezerva operationala, costul recrutarii si istoric reconciliat. Format `mf-r24.3a` numai la cariere noi sau activare confirmata. Static 379/379, unitare 160/160, Chromium izolat 17/17, upgrade VM 8/8, 11 sezoane naturale si 110 comenzi precedente identice. Fara salarii/transferuri multi-club/infrastructura in acest increment. CI/PWA/telefon restante. Vezi `docs/r243a-release.md`.

---

# R24.2B - Calendar si Match Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.2b`. Calendar comun, eligibilitate, accidentari, disciplina si faze fixe reale in motorul determinist. Format `mf-r24.2b` la cariere noi sau activare explicita la granita sigura; carierele vechi raman neschimbate fara activare. Static 371/371, unitare 148/148, Chromium izolat 18/18, upgrade VM 8/8, 11 sezoane naturale Basic si 110 comenzi identice cu baza legacy. Reguli provizorii, CI/PWA/telefon restante. Vezi `docs/r242b-release.md`.

---

# R24.2A — Basic Foundation (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.2a`. Core headless + Career Session local, contracte comune de comenzi/query/fapte, scope manager/club/lume, revizie si confirmare locala. Cele cinci domenii folosesc noul contract, fara schimbari de reguli sau format. Documentatia Basic 1.2 integrata. Static 363/363, regresii 105/105 + 16/16, Core 14/14, Chromium izolat 12/12, upgrade VM 8/8, paritate 25 sezoane/1375 tranzitii. Nu multiplayer functional; CI/PWA/telefon restante. Vezi `docs/r242a-release.md`.

---

# R24.1.3 — Fara informatii duplicate in cariera (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.3`. Manage career exclusiv din meniul principal, Club palmares si buget, Your journey numai in Match, istoric competitional detaliat doar in Competition. Static 347/347, R23/R24 105/105, regresii 16/16, raport Chromium izolat 21 probe fara erori, update VM 8/8. Limita wrapperului si verificari reale restante documentate. Nicio publicare. Vezi `docs/r2413-release.md`.

---

# R24.1.2 — Preferinte globale in meniul principal (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.2`. Ascunde limba, moneda si tema in cariera; revenire explicita la meniul principal si redeschidere din slot. Static 347/347, R23/R24 105/105, regresii 16/16, Chromium izolat 17/17, update VM 8/8. CI real si telefon restante. Nicio publicare. Vezi `docs/r2412-release.md`.

---

# R24.1.1 — Club, restart si stergere cariera (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.1`. Sectiunea Club, administrarea carierei, restart determinist si stergere explicita, fara expunerea interfetei istorice in jocul standard. Chei si formate neschimbate; ruta de recuperare separata `index.html?recovery=1` pentru proprietar. Exportati carierele inainte de actualizare. Static 347/347, R23/R24 105/105, offline/localizare/codec 16/16, Chromium izolat 13/13, update VM 8/8. CI real si telefon restante. Nicio publicare. Vezi `docs/r2411-release.md`.

---

# R24.1 — Profunzime sportiva: formatii (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1`. Cinci formatii pentru manager, selectie pe posturi, efecte asupra constructiei, apararii si calitatii ocaziilor; diagrame si acces rapid la primul 11. Formatie stabila in meci, AI inca 4-3-3. Marcaj/format nou `mf-r24.1` numai dupa alegerea explicita a formatiei. Exportati backup RC1 inainte de upgrade. Static 347/347, R23/R24 99/99, offline/localizare/codec 16/16, Chromium izolat 24/24, upgrade VM 8/8, 360 stari si 400 meciuri implicite identice cu RC1. Coeficienti provizorii, 2.000 meciuri sintetice. Teste reale si CI restante. Nicio publicare. Vezi `docs/r241-release.md`.

---

# R23.7 — 1.0 Beta RC1 (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.7`. Inghet functional: niciun mecanism sportiv/economic sau format de salvare schimbat. Identitate build/PWA sincronizata, selectori CI clasici delimitati, nou test real R23 in CI, pachet staging fara CNAME. Static 347/347, R23 91/91, suita principala anterioara 303/303 + 30 teste din grupe finalizate; test:unit:archive incomplet (limita in MON04). Offline VM 8/8, upgrade VM 8/8 pentru fiecare baza R22 si R23.6.1, sloturi Chromium izolat 16/16. HTTP blocat; gate real si aprobare proprietar restante. Vezi `docs/r237-release.md`.

---

# R23.6.1 - Continuitatea cluburilor internationale (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6.1`, candidat peste arhiva R23.6. Loturi externe deterministe dupa club si sezon, reinnoire sportiva si memorie a intalnirilor; loturi domestice reale pentru co-calificati, pana la doua cluburi pe asociatie. Politica fictiva: >=12 cluburi in prima liga din catalog -> doua pozitii eligibile pe cupa; celelalte una. Meciurile si economia nu se schimba. Turneele vechi continua exact, format `mf-r23.6.1` numai la intrarea intr-o cupa noua. Static 347/347, R23 91/91, R22 25/25, offline/upgrade VM 8/8 + 8/8, Chromium izolat 33/33, 24 sezoane naturale si 1.900 stari domestice identice. HTTP blocat; testarea reala si publicarea raman restante. Vezi `docs/r2361-release.md`.

---

# R23.6 — Integrare 1.0 Beta (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6`, candidat local peste arhiva R23.5.1. Trei sloturi R23 locale, cheia veche pentru slotul 1, fondare/restaurare fără suprascriere, export individual, ștergere confirmată, conflicte și recitire. Noul motor pe primul plan, scurtătură și cariere clasice R22 păstrate; moneda de prezentare folosește conversia existentă. Nucleu sportiv, economie, catalog, codec și Drive/OAuth neschimbate. Static 347/347, R23 82/82, R22 țintit 25/25, offline VM 8/8, upgrade VM 8/8 și Chromium izolat 53/53. HTTP blocat, PWA/Drive/telefon real și npm test integral restante. Vezi `docs/r236-release.md`. Nicio publicare.

---

# R23.5.1 — Universul competițional internațional (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.5.1`, candidat local peste R23.5. Trei cupe europene, Supercupa Europei, cinci cupe continentale și acces mondial prin titlul continental. Formate fictive post-sezon, opt/patru/două echipe; adversari și rezultate de calificare simulate. Format mf-r23.5.1 doar la intrarea într-un turneu nou; cupa R23.5 deja începută continuă. R22, meci, economie, Drive neschimbate. 339/339 static, 72/72 R23, 12/12 R22 țintit, 37/37 Chromium izolat, 24 sezoane, 1.900 instantanee domestice identice. HTTP blocat. Vezi `docs/r2351-release.md`. Nu este aprobare pentru producție.

---

# R23.5 — Cucerește lumea fotbalului (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.5`, candidat peste R23.4. Cupă mondială fictivă după titlul primei divizii, 8 campioane din 6 regiuni, 3 tururi, penalty-uri, control managerial și istoric separat. Format mf-r23.5 doar la intrare. Fără modificarea campionatului, economiei, motorului de meci, R22 sau Drive. Static 339/339, R23 62/62, R22 țintit 12/12, Chromium izolat 32/32 (9 noi), 20 sezoane naturale și 845 stări identice înaintea cupei. HTTP blocat. Vezi `docs/r235-release.md`. Nu este aprobare pentru producție.

---

# R23.4 — Construiește-ți echipa (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.4`, candidat nepublicat peste R23.3. Piață din S1, două ferestre, opt candidați fictivi/fereastră, filtru și comparație înainte de înlocuire, buget unic și istoric pentru jucătorii plecați. Fără administrație economică nouă. Format mf-r23.4 numai după semnare explicită; R22, Drive/codec și motorul de meci neschimbate. 339/339 static, 53/53 R23, 12/12 regresii R22, 23/23 probe Chromium izolat, 366 stări fără semnări identice cu R23.3 și 9 sezoane cu recrutare. HTTP blocat. Vezi `docs/r234-release.md`. Nu este aprobare pentru producție.

---

# R23.3 — Managerul pe banca tehnică (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.3`, candidat nepublicat peste R23.2. Intervenții la 15/30/45/60/75, maximum 5 schimbări pe meci, ritm rapid opțional, feedback observat și contribuții nominale, context la revenire. Formule de meci, R22/Drive nemodificate. Format R23.3 numai la intrarea explicită în modul segmentat. 339/339 static, 42/42 R23, 12/12 regresii R22 țintite, 25/25 probe Chromium izolat, 366 stări rapide identice cu R23.2, 6 sezoane segmentate. Fișa `docs/r233-release.md`. Nu este aprobare pentru producție.

---

# R23.2 — O carieră care continuă

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.2` (candidat, nepublicat). Sezoane succesive, promovări/retrogradări simplificate, istoric și dezvoltare lot, recrutare cu un buget, restaurare JSON în slot liber. R22 și motorul de meci R23.1 neschimbate. 339/339 static, 30/30 R23, 12/12 regresii R22, 14/14 Chromium izolat, 15 sezoane simulate și 79 tranziții controlate. Fișa `docs/r232-release.md` consemnează limitele; nu este aprobare pentru producție.

---

# R23.1 — 9 decembrie 2026, candidat nepublicat

Prima secțiune integrată a noului motor: identitate de manager, fondare în ultima divizie, loturi fictive, selecție și tactici cu recomandări opționale, meci în două reprize cu intervenții, clasament, progres și continuare locală. Fără economie/staff individual în nucleul nou. R22 rămâne intact și separat. Resurse PWA actualizate, fără validare de upgrade. Static 339/339, R23.1 19/19, regresii R22 19/19, Chromium izolat 10/10; HTTP blocat. Vezi `docs/r231-release.md`.

---

# R23.0 — resetare de produs (documentație, fără release)

- Inventar pe 23 de sisteme, plan de motor nou și priorități de experiență.
- R22 neschimbat, fără modificare ID PWA, codec, chei, Drive sau gameplay.
- Static pe baza R22: 300/300. Fără teste de joc noi.

## V 1.0 Beta · R22 candidat de localizare · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r22`, bazat pe arhiva completă R21. Fără publicare sau merge.

- Extinde localizarea engleză pentru textele românești rămase în capturile Android: lot, antrenament, competiții, statistici, coeficienți, istoric, realizări, staff, finanțe, facilități, mandat și ferestre de ajutor.
- Include etichete din selectoare, mesaje dinamice și valori numerice afișate; păstrează valorile selectoarelor, identitățile și datele carierei. Elimină nivelul repetat pentru personalul intern în recomandarea de dinaintea meciului.
- Motorul, codec-ul, schema salvărilor și Drive nu sunt modificate. Inventarul PWA este regenerat pentru R22.
- QA: 32/32 teste de localizare, 300/300 verificări statice; probă Chromium izolată în RO/EN la 390 px, 42 de ecrane/stări. Nu reprezintă certificare Android, Drive sau acoperirea tuturor stărilor multisezoniere. [Fișa R22](docs/r22-release.md).

## V 1.0 Beta · R21 beta publică · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r21`, bazat pe R20-C.1. Doar interfață și localizare; motorul sportiv, economia, codec MF177, Drive și cheile de salvare nu sunt schimbate.

- Bara de limbă, monedă și temă apare doar pe ecranul de start. În carieră, limba și moneda se schimbă din **Meniul jocului → Afișare**, lângă tema interfeței; controalele noi transmit valoarea selectoarelor existente.
- Modul englez: 131 de texte și 45 de tipare care rămâneau în română (facilități, realizări, presă, analiza meciului, oferte, lot, profil), aplicate doar când tabelele existente nu traduc textul. Literele formei urmează limba: V/E/Î în română, W/D/L în engleză.
- Club → Istoric: realizările blocate sunt pliate într-o listă (pagina scade de la ~6.800 px la ~1.800 px pe telefon).
- Ecranul de start explică unde se salvează carierele și cum se păstrează o copie.
- Ghidul rapid și manualul nu mai afișează „undefined” pentru lecțiile fără „Cum funcționează” sau „Decizie practică”.
- QA: 300/300 static, 209/209 teste unitare (profil arhivă), motor ROU/ENG/CAN PASS, 53–56 de pagini (după țară) la 390 px în RO și EN și la 1.366 px, fără erori sau depășiri, 600 de click-uri aleatorii fără erori, salvare și reîncărcare identice, pornire offline. [Fișa R21](docs/r21-release.md).

## V 1.0 Beta · R20-C.1 candidat experimental · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r20-c1`, bazat pe R20-C Audit. Fără publicare sau merge.

- Corecție inițializare Original/Master: 74 bugete locale rotunjite la zero devin pozitive (14.000–66.150 EUR); celelalte 2.516 sunt păstrate. Nu recapitalizează salvările vechi, nu schimbă contractele sau schema salvărilor.
- 9 sezoane candidat și 5 bază, 559.934 simulări AI, zero erori/avertismente; 36.246 decontări reconciliate. 8/8 subprobe inițializare/codec, 2/2 migrări și paritate după prima etapă. 300/300 static, 63/63 regresie țintită. [Fișa R20-C.1](docs/r20c1-release.md). Gate 25 sezoane, teste integrale și dispozitive deschis; rezultatele economice sunt mixte.

## R20-C · auditul sustenabilității financiare · 8 decembrie 2026

Runtime/PWA identice R20-B. Observare contabilă QA, separarea creditelor stadion, deficitului, arieratelor, refinanțării, redresării și reducerilor de datorie. 14 sezoane de bază reconciliate și comparate cu R20-B; 3 sezoane experimentale distincte. Scanarea bugetelor detectează 74 valori zero din 2590; prototipul de precizie păstrează celelalte 2516, nu este activat în joc. [Rezultate R20-C](docs/r20c-release.md). Fără publicare sau merge.

## V 1.0 Beta · R20-B candidat experimental · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r20-b`, bazat pe R20-A exact (runtime R19.1). Fără publicare sau merge.

- Master: contractele noi/reînnoite ale antrenorilor AI sunt plafonate în funcție de venitul domestic recurent estimat și nivelul antrenorului. Contractele active și grila implicită veche până la expirare sunt păstrate. Original, codec, Drive, salariile jucătorilor și formulele sportive nu sunt schimbate direct.
- R20-B: 19 sezoane candidat (16 Master, 3 Original), 293 meciuri utilizator, 759.851 simulări AI, zero erori/avertismente în audit; 41.424 club-sezoane Master AI reconciliate. Comparație A/B pe 4 configurații, la S10 CAN seed2917: 96 → 62 cluburi peste 70% salarii/venituri, 256 → 214 îndatorate; efectele nu sunt universale. Paritate Original pe 3 sezoane, indicatorii comparați exact.
- QA: 300/300 static, 7/7 teste ofertare/contracte, 4/4 comparator, 80/80 Master preexistent, 25/25 regresie țintită, compatibilitate codec bidirecțională și reînnoire izolată. Loguri și comparații în `docs/r20b-qa/`. [Fișă de verificare R20-B](docs/r20b-release.md). Gate-ul de lansare rămâne deschis (25 de sezoane, replicare suplimentară la 10, testele complete și dispozitive).

## R20-A · audit economic și sportiv · 8 decembrie 2026

Pachet QA bazat pe arhiva exactă R19.1. Runtime-ul și buildul PWA rămân identice cu R19.1; fără publicare, merge sau modificări ale formulelor.

- Cohortă: 6 traiectorii, 28 sezoane complete (inclusiv 10 Original și 10 Master, Canada, seed 2917), 430 meciuri utilizator și 1.119.758 simulări AI, fără erori sau avertismente în auditul motorului. Două repetări de decontare nu sunt dublate în total.
- Instrumente noi de comparare a cohortelor și observare a salariilor decontate, staffului, loturilor și rezultatelor sportive. Mecanism salarial confirmat în două probe Master S1: 34 și 29 cluburi AI trec pragul de 70% prin includerea antrenorului. Nicio formulă nouă activată.
- QA: 300/300 static, 10/10 teste noi, 29/29 regresie țintită înaintea ultimelor două teste, 80/80 Master integral; 6/6 instantanee R16.1 reproduse exact și 2/2 paritate pentru instrumentare. Gate-ul de calibrare rămâne închis: 25 sezoane și replicarea la 10 pe alte configurații nefinalizate. [Raport R20](docs/r20-audit.md).

## V 1.0 Beta · R19.1 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r19-1`, bazat pe arhiva exactă R19. Fără publicare sau merge.

- Fluxul Ajutor și diagnostic: exportul, copierea și partajarea raportului tehnic nu mai necesită descriere. GitHub are link nativ și alternativă în aceeași fereastră, cu validări localizate; descrierea este necesară doar pentru raportul public. Nu se trimite JSON-ul tehnic către GitHub.
- Corecție navigație documente juridice în subdirector și intrare EN direct în secțiunea engleză; mesaje și contoare diagnostic RO/EN.
- QA: 300/300 static, 60/60 Node țintite, 21/21 grupuri de probe Chromium izolat, inclusiv descărcarea nativă verificată; zero erori JavaScript în rularea finală. Share și clipboard simulate, navigare externă capturată, fără publicare. Motor, codec și Drive identice cu R19. [Fișă de verificare R19.1](docs/r191-release.md).

## V 1.0 Beta · R19 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r19`, bazat pe arhiva exactă R18. Fără publicare sau merge.

- Codec MF177 optimizat fără schimbarea formatului, a măștilor sau a datelor. Hash-ul celor 12 atribute implicite reutilizează prefixul ID-ului; benchmark comparativ Original/Master și probe de încărcare 1/3/6 sloturi. Timpii sunt Node VM, nu rezultate pe telefon.
- Sursă separată pentru codec, bloc generat în motorul autonom, verificare statică și teste de sincronizare. Worker de salvare și suport packed18 păstrate.
- QA: 300/300 static, 5/5 codec, 50/50 regresie țintită, 2/2 paritate și citire încrucișată R18/R19, worker Chromium real și round-trip validate în mediu izolat. Vezi [fișa R19](docs/r19-release.md) pentru măsurători, probe de paritate și limite. Formulele, cheile, Drive și UI nu sunt modificate. Node 24, suita integrală, migrările istorice și verificările pe dispozitive rămân deschise.

## V 1.0 Beta · R18 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r18`, bazat pe arhiva R16.4. Proprietarul a cerut R18 înaintea simulărilor multianuale; R17 este parțial validat de proprietar. Fără publicare sau merge.

- Ecran de start compact: carierele ocupate sunt primele, sloturile păstrează numerele și controalele originale; grilă desktop, carduri mobile. Profilul și ajutorul rămân accesibile, catalogul devine secundar și menționează activările/plățile suspendate.
- Configurare rapidă opțională: Carieră liberă + Accesibil, continuă direct la alegerea țării. Nu creează cariera înainte de confirmarea existentă. Asistentul complet și editarea tuturor pașilor rămân disponibile. Progres accesibil, numele pasului și focus pe titlu la trecerea între pași.
- La primul meci: îndrumare opțională către primul 11, sponsor (dacă lipsește) și ghid. Nu blochează jocul sau simularea și dispare după prima etapă. Textele noi sunt RO/EN.
- QA: 299/299 static, 54/54 teste Node țintite (4 noi), 286/286 probe responsive, 8/8 grupuri de verificări prin clickuri reale în Chromium izolat. Motorul, persistența și Drive sunt identice la nivel de fișier. Vezi [fișa R18](docs/r18-release.md). Testele integrale și probele reale R17 rămân deschise.

## V 1.0 Beta · R16.4 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-4`, bazat pe R16.3. Fără publicare sau merge.

- Repară cardurile de carieră, suprapunerea textului din bara de meci și linkurile cu lățime completă pe mobil și desktop. Continuă este acțiunea vizuală principală; ștergerea păstrează confirmarea.
- Traduce țara, divizia și sezonul din sloturile ocupate fără schimbarea datelor.
- QA: 286/286 combinații responsive, 44/44 teste Node țintite, 299/299 static. Motorul și Drive sunt neschimbate. [Fișa R16.4](docs/r164-release.md).

## V 1.0 Beta · R16.3 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-3`, bazat pe arhiva R16.2. Fără publicare sau merge.

- Localizare extinsă a manualului, tacticii, regulilor, meciului live, realizărilor și textelor dinamice.
- Teste noi: acoperirea tuturor definițiilor manualului, tactică, reguli și păstrarea numelor.
- QA: 299/299 static, 29/29 localizare și 3/3 community, 89 scenarii Chromium izolat, 68/68 regresie înaintea ultimelor corecții. Master integral nefinalizat (timeout). [Fișa R16.3](docs/r163-release.md).

## V 1.0 Beta · R16.2 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-2`, bazat pe arhiva R16.1. Fără publicare sau merge.

- RO/EN: corectate textele din capturile Android ale utilizatorului, inclusiv antet, sume, stare salvare, competiții, ferestre transferuri, înscriere lot, centrul de comandă și meniul Club. Extinse etichetele și regulile dinamice în submeniuri, staff, finanțe, facilități, realizări și ghid.
- Prezentare: traducerea se aplică nodurilor de interfață identificate; datele și numele proprii nu trebuie înlocuite prin traducerea globală a carierei. Afișarea EUR în engleză utilizează k/m/bn; moneda contabilă și cursurile fixe ale jocului rămân neschimbate.
- QA: teste de regresie pentru textele capturilor și formatarea sumelor; probă Chromium izolată cu schimbări RO/EN și inventar de rute. Rezultate și limite în [fișa R16.2](docs/r162-release.md). Nu constituie certificarea traducerii integrale a jocului sau testarea PWA/Drive pe telefon.

## V 1.0 Beta · R16.1 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-1`, bazat pe arhiva exactă R16, fără merge, tag sau publicare.

- Audit economic global: asociațiile și diviziile efective ale carierei (79/174 în universul extins), monitorizare permanentă a transferurilor după cumpărător, salarii, datorii, numerar, vârstă și U21. Filtrul diagnostic acceptă toate diviziile disponibile, inclusiv 5/6. Nu se activează dashboardul developer în distribuția publică.
- Migrare: observațiile parțiale pentru piețele nou acoperite nu intră în indicii tranzacțiilor; datele vechi rămân nemodificate. Marker aditiv, același codec și aceleași chei de salvare.
- Politicile financiare și mecanica sportivă rămân neschimbate; noul runner sintetic `audit:economy` permite 1–25 sezoane pe profil și seed, cu rapoarte pe divizii și checkpointuri.
- QA: 299/299 static, 6/6 teste noi, 40/40 regresie țintită, 80/80 Master; câte trei sezoane Canada Original/Master fără erori sau avertismente. Node 24, Git, browser/PWA, Android și Drive real rămân nevalidate în această etapă. [Fișa R16.1](docs/r161-release.md).

## V 1.0 Beta · R16 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16`, bazat pe arhiva R15.9 (`36ec5b362a1d5d2064e09d77542da42021e4db07`, comentariul ZIP). Candidat local, fără commit remote, merge, tag sau publicare.

- Master: specialiștii AI pot fi reînnoiți la expirare când bugetul permite, fără a consuma angajarea nouă anuală. Se păstrează identitatea, nivelul, experiența și salariul; contractele active, limitele salariale, rezerva și pensionarea rămân respectate. Nivelurile și bonusurile sportive nu sunt recalibrate.
- Manual: corectate regulile De la zero și sloturile, localizate în engleză șapte lecții de început și salvare/ajutor, inclusiv căutarea în acestea. Restul manualului rămâne parțial localizat.
- README: catalog, editor și restaurare demo suspendate, drepturile deja activate și exportul explicate distinct. Plata rămâne dezactivată.
- QA: suitele de reziliență cloud și offline sunt integrate în verificarea normală. `test:archive` separă explicit cazul fără istoric Git, iar `test:migration` rămâne obligatoriu în `npm test`. Scriptul de migrare R15.9 → R16 verifică exact sursa din arhiva de bază. Proba MON04 pentru 20 de activări și sezonul U23 este separată în două teste; aserțiunile rămân obligatorii.
- Identificator PWA distinct și inventar regenerat. Cheile și formatul salvărilor, versiunea 1.0, catalogul, Google Drive/OAuth și Cloudflare păstrate.
- Rezultate și limite: [fișa R16](docs/r16-release.md). Testele istorice, browserul real, dispozitivele fizice și Drive real trebuie închise înainte de publicare. Nu este o validare completă de producție.

## V 1.0 Beta · R15.9 · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r15-8`, integrat peste `9d01186`. [Jocul în producție](https://managerfootballworld.com/)

- Interfața grupează traducerile care vizează același text și evită o nouă scanare completă când modificările vin din propria traducere. Textele și atributele schimbate de joc continuă să fie localizate.
- Auditul de localizare include paginile de pornire și atributele de accesibilitate. Motorul, formatul salvărilor și configurația Google Drive sunt identice cu R15.5.
- Au trecut 299 de verificări statice, 55 de teste țintite și 76 de teste Master în Node 24. Chromium a confirmat comutarea română–engleză, traducerea actualizărilor dinamice și păstrarea limbii la reîncărcare offline. Actualizarea PWA din R15.5 a păstrat trei cariere de test, inclusiv una Master.
- Verificările folosesc cariere sintetice. Testarea pe un dispozitiv fizic și sincronizarea cu un cont Drive real rămân de făcut.

## V 1.0 Beta · R15.5 · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r15-4`, integrat peste `ebbb7b7`. [Jocul în producție](https://managerfootballworld.com/)

- Selecția română sau engleză se păstrează la reîncărcare. Schimbarea limbii redă interfața fără să reseteze datele introduse în formularul de carieră.
- Traducerile acoperă mai multe controale, mesaje de meci, zone financiare și ecrane de salvare. Mesajele dinamice rămase se verifică separat.
- Pachetul optimizează validarea și comprimarea salvărilor și refolosește formatul de salvare anterior.
- În Node 24 au trecut 299 de verificări statice și 45 de teste țintite pentru localizare, interfață, offline și simularea Google Drive. Au trecut toate cele 76 de teste Master. În Chromium, limba s-a păstrat la reîncărcare online și offline, iar actualizarea PWA din R11 a păstrat cele trei cariere sintetice testate, inclusiv una Master. Sincronizarea cu un cont Drive real și instalarea pe un dispozitiv fizic rămân de verificat.

## R15.1 - Romanian / English localization hotfix (candidate)

- Persist explicit language selection independently of career state; stop mutation-driven resets of the native selector. Refresh rendered presentation on a language change, retaining wizard draft inputs.
- Add 342 exact-label translations across two passes and mark additional source-owned static text, with targeted match controls and header patterns. Dynamic messages and other unrecognized text may still require localization.
- Use distinct PWA release ID ending in r15-1; no changes to save schema or sporting formulas.
- Validation: localization/interface tests, Master regression, static checks and simulated offline/cloud tests; real Chromium navigation blocked by environment policy.

## R14.2 - PWA release identity (candidate)

- Assign a distinct PWA release ID after R13 asset changes to prevent rejection of an update over the previous cache. Regenerate verified inventory; keep save schema, keys and engine unchanged. Browser and device validation remain outstanding.

## R13.3 - Snapshot allocation optimization (candidate)

- Release the raw JSON reference before packing and reuse the compact Blob for gzip. Preserve size limits and save format. Three snapshot samples per version: median 1330 to 1243 ms; process peak RSS 824508 to 493592 KiB. Identical compact and gzip hashes, fallback and Unicode roundtrip passed. Master 76/76; static 299/299. No browser or deployment validation.

## R13.2c - Main save validation optimization (candidate)

- Cache value type and filter forbidden keys by exact length. Ten differential fixtures match baseline; six paired validator measurements show median 683.39 to 663.98 ms. No schema change or deployment.

## R13.2b - Validation traversal optimization (candidate)

- Reduce temporary entry allocations and filter identifier key lengths before regex. Preserve validation rules and save format. Mixed single-sample benchmarks; Master run interrupted, R7/R8 17/17 and static 299/299 passed. No production deployment.

## V 1.0 Beta · R11 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3`, integrat peste `22e2fcf`. [Jocul în producție](https://managerfootballworld.com/)

- În profilul Master, ofertele rămân disponibile dacă un meci în desfășurare sau un lot prea mic împiedică transferul. După o vânzare reușită, ofertele concurente se închid.
- Motorul verifică bugetul și comisioanele înainte de transfer. Dacă operațiunea eșuează, reface în memorie starea carierei. Jurnalele financiare verifică decontările la cent.
- Au trecut 299 de verificări statice și 76 de teste Master. În Chromium, actualizarea din R10 QA3 a păstrat trei cariere sintetice, inclusiv una Master, iar o carieră Master a fost redeschisă offline după un meci.
- Simularea Master din Canada a încheiat primul sezon și a trecut în sezonul al doilea. O salvare sintetică R10 QA3 din România a trecut din sezonul 3 în sezonul 4 sub R11. Sincronizarea prin Google Drive și simulările de 10 sau 25 de sezoane rămân de verificat.

## V 1.0 Beta · R10 QA3 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r10-qa3`, integrat peste `6af8eec`. [Jocul în producție](https://managerfootballworld.com/)

- În profilul Master, decontarea transferurilor AI include clauzele eligibile de revânzare. Cluburile AI recrutează antrenori și specialiști cu contracte, iar salariile lor intră în buget. Factorul TV se actualizează la expirarea contractelor de trei sezoane.
- Rundele europene deja încheiate sunt protejate împotriva rejucării și acordării repetate a premiilor. Bara de navigare se adaptează spațiului rămas sub antet pe ecrane joase.
- Au trecut 299 de verificări statice și 64 de teste Master în Node 24. Am reluat checkpointul sintetic din România, seed 2917, și am confirmat trecerea din sezonul 3 în sezonul 4 și validarea salvării. Echilibrul pe 10 sau 25 de sezoane rămâne de verificat.
- Chromium a verificat activarea Master, salvarea după un meci, reîncărcarea offline și actualizarea din R5 cu trei cariere sintetice, inclusiv una cu Master activ.

## R11.3 - Financial journal reconciliation (candidate)

- Validate cumulative AI transfer fees and commissions against all retained events (exact for complete histories; lower bounds for truncated histories). Reject missing or malformed journal records; verify cash leg sums with exact integer arithmetic. No new save schema or sporting formula changes.
- Targeted suite: 16/16 passed. Historical save migration, full Master suite and seasonal acceptance remain outstanding.

## R11.2 - Avoid unnecessary transfer snapshots (candidate)

- Master only: missing targets, live match and minimum roster rejection skip the full career snapshot where the existing operation would be a no-op. Valid operations retain full rollback; no change to Original.
- Added a traversal guard regression test. Full-career performance and seasonal acceptance remain unmeasured.

## R11 - Master transfer consistency (candidate)

- Preserve offers when minimum roster or live match prevents transfer; reject invalid offer actions.
- Use common AI signing path for Master offer acceptance, clear former-club terms and record outgoing wage before repricing.
- Remove competing offers after successful sale. Original profile retains previous behavior.
- Targeted transaction suite: 13/13 passed. Full Master, long-running gameplay and real browser/cloud acceptance remain outstanding.

## 2026-12-07 — R10 QA6 user transaction rollback

- Master purchase, sale and offer resolution use a synchronous in-memory rollback boundary, preserving object references and random/identity counters. Save/render calls inside the operation are deferred until commit.
- Fault-injection tests cover generic rollback and the purchase path with a counterparty mutation followed by accounting failure. Persistence failures after commit remain handled by existing RC8 save recovery; no claim of durable cross-service atomicity. Full-season tests need rerun.

## R10 QA6 user transfer preflight - candidate (not final)

- Master only: validate user transfer cash journal, sell-on beneficiary, roster identity and buyer fee plus commission before moving funds or players. Reject expired offers and keep invalid financial offers unconsumed. Existing Original path retained.
- Added two targeted tests for read-only preflight and rejected operations. This is not a full atomic commit or rollback; actual user transfer integration and full seasonal acceptance remain open.
- Build `3.1-seven-worlds-rc8-master-integration-r10-qa6-user1`; no deployment.

## R10 QA6 - candidate (not final)

- Master AI paid transfer: allow buyer as sell-on beneficiary, with gross affordability retained and exact net cents in the journal and audit. Existing third-party events remain compatible.
- New test covers netting, journal tampering and replay. User-initiated transfer atomicity and real browser/Drive acceptance remain open. Prior multiseason checkpoints apply only to the earlier engine hash; rerun required for final acceptance. No deployment.

## R9 - Production compatibility

- Header edge recalculated on mobile scroll and viewport resize; bottom navigation constrained to available height.
- Added offline legal-page and cross-version asset isolation tests. No OAuth, save schema or sporting formula changes.

## V 1.0 Beta - Master Engine R8 QA2 candidate - 7 decembrie 2026

- TV snapshot reads the supplied career rather than global state; country reports reject stale/future seasons and negative observations. Seasonal report history cannot move backwards. Added 12-season synthetic TV contract regression and country snapshot tests.
- Full gameplay multi-season, browser, offline and Drive pending. No deployment.

## V 1.0 Beta - Master Engine R8 QA1 candidate - 7 decembrie 2026

- Master European round replay protection checks saved fixtures/results; completed rounds are skipped, partial or duplicate rounds rejected. Stage reward replay uses recorded progression. Original profile unchanged.
- R8 tests 5/5, including two new reward/round regression tests. Full season, full unit suite, browser, offline and Drive pending. No deployment.

## V 1.0 Beta - Master Engine R8 candidate - 7 decembrie 2026

- Three-season TV factor contracts in Master, renewed at season boundary; RC8 distribution and general economic factor retained. First contract starts next season.
- Complete SPI rating cohorts and explicit freshness diagnostics. No fabricated country indices.
- Pending: multiseason, live browser, offline, Drive, complete WLD acceptance.

## V 1.0 Beta - Master Engine R7 QA2 candidate - 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r7-qa2`, based on R7 QA1 / 6af8eec. No deployment.

- AI coaches have explicit two-season terms, with replacement at expiry or retirement. Existing QA1 saves receive a term without retroactive departure.
- Validate coach terms on save; retain compatibility with QA1 records without an explicit term. Recruited user staff use the existing RC8 term convention.
- Unemployed staff age without employment experience. Annual coach processing is guarded against repeat execution.
- Remaining: full specialist AI labor market, AI coach wage accounting, multi-season and production acceptance.

## V 1.0 Beta - Master Engine R6 candidate - 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r6`, base `6af8eec`. No deployment.

- Master AI paid transfer stages third-party sell-on settlement and new wage/year terms before balance and roster updates. Legacy journal entries remain readable.
- Unknown beneficiaries and buyer-as-beneficiary claims are rejected; user-initiated transactions and post-sale roster refill remain outside this scope.

## V 1.0 Beta · Navigare și activări demo · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-lock1`, aplicat peste `c1d7d2e`. [Jocul în producție](https://managerfootballworld.com/)

- Meniul lateral de desktop urmărește marginea antetului, inclusiv la derularea paginii.
- MF Store afișează catalogul. Activările demo și restaurarea lor sunt suspendate, iar World Studio Full Control și editarea prin produse sunt blocate. Edițiile și activările deja salvate se păstrează în registrul local. Instrumentele PRO rămân disponibile celor care aveau deja o ediție eligibilă.
- Chromium a verificat poziția meniului la derulare, blocarea accesului la editor și actualizarea PWA cu trei cariere sintetice și drepturi demo deja înregistrate.

## V 1.0 Beta · Documente legale · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-legal1`, aplicat peste `07ddcad`. [Jocul în producție](https://managerfootballworld.com/)

- Termenii și condițiile și Politica de confidențialitate sunt disponibile în română și engleză de pe ecranul de pornire și din **Joc → Despre joc**. Aplicația le stochează și pentru citire offline.

## V 1.0 Beta · Corecție de afișare · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-ui1`, aplicat peste R5 (`cf1dd7b`). [Jocul în producție](https://managerfootballworld.com/)

- Ecranul cu sloturile de carieră afișează **V 1.0 Beta**. Mesajul despre plăți este disponibil în română și engleză.

## V 1.0 Beta · Master Engine v21 R5 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5`, aplicat peste R2 (`00ea81b`). [Jocul în producție](https://managerfootballworld.com/)

- **Joc → Despre joc** afișează **V 1.0 Beta**. Identificatorul tehnic R5 rămâne disponibil în diagnostice.
- În profilul Master, plata principală și mutarea jucătorului se confirmă împreună în cele două fluxuri de transfer între cluburi AI. Clauzele de revânzare, actualizarea contractului și completarea lotului rămân operațiuni separate.
- R5 include prioritizarea angajărilor după strategia delegată, protecția staffului activ împotriva retrogradărilor automate în criză și validarea istoricului financiar Master.
- Au trecut 297 de verificări statice și 43 de teste Master. O carieră sintetică din Canada a trecut în sezonul 2, cu seed 2917. Actualizarea PWA din R2 a păstrat toate cele șase cariere sintetice, inclusiv una cu Master activ și cu jurnal financiar.

## MF 3.1 Seven Worlds RC8 · Master Engine v21 R2 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r2`, integrat peste `715793b`. [Jocul în producție](https://managerfootballworld.com/)

- Poți activa profilul experimental **Master** din **Club → Facilități → Planul de investiții și condițiile strategice → Motorul carierei**. Carierele existente pornesc cu profilul RC8.
- Master folosește o rezervă de șase luni la cheltuielile eligibile, înregistrează fluxurile de numerar și ajustează regulile salariale la retrogradare și recuperarea între sezoane. Indicatorii economici și sportivi se actualizează pentru asociațiile cu date suficiente.
- Verificările statice și suita Master au trecut în Node 24. Profilurile Original din RC8 și R2 au avut rezultate identice pentru datele comparate în opt etape, cu seed 2917. [Detalii și limite](docs/master-integration-r2.md)
- Câte un sezon complet Master și trecerea la sezonul 2 au trecut în România, Anglia și Canada. Chromium a verificat activarea Master, salvarea jurnalului după un meci, reîncărcarea offline și păstrarea celor șase cariere sintetice la actualizarea din RC8.

## 2026-12-07 - 3.1-seven-worlds-rc8-master-integration (local candidate)

Explicit Master profile, cent-based cash journal, AI wage protection, negotiated renewal floor, differentiated asset priorities and measured SPI persistence. Static 297/297; Master 22/22; selected RC5/RC7/RC8 8/8. Full season, browser, historical saves and cloud acceptance pending. See docs/master-integration.md. No deployment.

## 3.1-seven-worlds-rc8-master-unified (candidate)

Base 9e7d89a; cumulative local patch, not deployed. Two paid AI-to-AI paths use checked cent settlement for modern economy profiles. Seasonal diagnostic reports are retained for the last five seasons and displayed in the strategic plan. Original profile retains legacy behavior. Existing player, staff, league and competition engines retained. Full transaction/contract and migration acceptance pending; see docs/master-unified.md.

- Includes CNT v1.9 reference indices and observed SPI; six optional delegated project priorities; bounded paired-transfer journal and codec checks.
- Tests: static 297/297; Master 15/15; selected existing RC8 9/9. Romania full-season test interrupted (25 s); browser/cloud/history acceptance pending. Node 22.16.0. No deployment.

## MF 3.1 Seven Worlds RC8 – Master IMP-01 (local candidate)

Base archive `9e7d89a`; build `3.1-seven-worlds-rc8-master-imp01`. Not deployed.

- Added a pure integer-cent transfer quote/commit contract, preserving RC8 4% commission rounding.
- Added developer-only opt-in shadow audit for the AI buyer debit in modern economy profiles. Original and non-opt-in careers retain existing settlement; no visible player-facing changes.
- Static 297/297 before and after; targeted baseline 9/9; candidate 14/14 (5 new). Node 22.16.0. Full engine, historical-save, browser, physical PWA and real Drive checks not run. See `docs/master-imp01.md`.

## MF 3.1 Seven Worlds RC8 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8`, aplicat peste RC7 (`b6e25d0`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- **Competiții → Fotbal mondial → Clasament mondial al cluburilor** afișează coeficientul calculat din participări, rezultate și bonusuri de finală. Noua scară pornește după primul sezon încheiat în RC8. Poți vedea evoluția clubului pe ultimele cinci sezoane înregistrate.
- Cupele regionale și mondiale și departajările simulate la penalty-uri folosesc aceeași formulă pentru puterea nominală a echipelor. Loviturile interactive păstrează evaluarea individuală a jucătorilor.
- Forma și moralul se afișează cu o zecimală când este necesar. Valorile din salvări își păstrează precizia. [Formula coeficientului și limitele verificărilor](docs/rc8-international-balance.md)
- Au trecut 297 de verificări statice, 15 teste țintite și câte un sezon în România, Anglia și Canada, cu seed 2917. Chromium a verificat afișarea valorilor și apariția istoricului după primul sezon. Actualizarea PWA din RC7 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC7 · 7 decembrie 2026

Build `3.1-seven-worlds-rc7`, aplicat peste RC6 (`7f87274`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- Directorul general coordonează prioritățile de recrutare și investiții. Fizioterapeutul contribuie la recuperare alături de medic. Profilurile economice moderne prioritizează posturile esențiale și protejează jucătorii necesari lotului.
- **Club → Responsabilități** și **Club → Facilități → Planul de investiții și condițiile strategice** afișează priorități, motivele amânărilor și progresul pe ultimele cinci sezoane înregistrate. Indicele este orientativ. Aprobările rămân obligatorii pentru acțiunile setate pe **Cu aprobare**.
- Au trecut 297 de verificări statice și câte un sezon simulat în România, Anglia și Canada, cu seed 2917. Echilibrul pe termen lung rămâne de măsurat. [Detaliile patchului și formula indicelui](docs/rc7-governance.md)
- Chromium a verificat panoul pe mobil, înregistrarea progresului la final de sezon și păstrarea lui după reîncărcare. Actualizarea PWA din RC6 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC6 · 7 decembrie 2026

Build `3.1-seven-worlds-rc6`, aplicat peste RC5 (`68326d1`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- Modul Turbo este activ implicit în **Joc → Instrumente PRO → Simulare** pentru 1, 5 sau 10 sezoane. Progresul se actualizează mai rar. Simularea se oprește în continuare la deciziile manuale și păstrează obiectivul când o reiei.
- Motorul reutilizează calculele economice de bază ale ligilor. Regulile personalizate folosesc în continuare numărul curent de cluburi.
- Au trecut 297 de verificări statice. Într-un sezon sintetic canadian, seed 2917, RC5 și RC6 au produs aceeași stare finală. Workerul a trimis 14 actualizări de progres în RC5 și 7 în RC6. Timpul pe telefoane rămâne de măsurat. [Detaliile patchului](docs/rc6-turbo.md)
- Chromium a verificat oprirea și reluarea simulării PRO. Actualizarea PWA din RC5 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC5 · 7 decembrie 2026

Build `3.1-seven-worlds-rc5`, aplicat peste RC2 (`74b015c`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Clasament mondial gratuit, cu filtre și comparații între cluburi. Indicele global al finalelor documentate este experimental și separat de coeficienții de calificare. [Regulile clasamentului](docs/rc4-global-rankings.md)
- Fișele staffului arată efectul nivelului curent și diferența salarială pentru nivelul următor. Profilurile economice moderne protejează titularii și adaptează propunerile de transfer și reînnoire. [Regulile staffului](docs/rc5-smart-staff.md)
- Include optimizările RC3 pentru simulare și păstrează corecțiile pentru Anglia D6 și navigarea cu tastatura. [Benchmarkul RC3](docs/rc3-high-speed.md)
- Căutarea din clasamentul mondial găsește cluburile după numele afișat și după numele original.
- Node 24 a trecut 297 de verificări statice și câte un sezon simulat în România, Anglia și Canada. Chromium a verificat clasamentul, fișele staffului și actualizarea PWA din RC2 cu șase cariere sintetice.

## MF 3.1 Seven Worlds RC2 · 6 decembrie 2026

Build `3.1-seven-worlds-rc2`, aplicat peste RC1 (`8e2edcb`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Căutare după nume în lot, contracte, piață, academie, împrumuturi și loturile AI. Istoricul are filtre după sezon și club și afișează cinci înregistrări odată.
- Clasamentul coeficienților folosește ultimele cinci sezoane înregistrate. La egalitate are prioritate sezonul cel mai recent care departajează asociațiile. Calificările europene folosesc aceeași formulă pentru titularii cluburilor gestionate și ai cluburilor AI.
- Sunt păstrate compatibilitatea cu salvările Anglia D6, navigarea cu tastatura și selectorul accesibil de temă. [Detaliile pachetului](docs/rc2-smart-interface.md).
- Node 24: 282 verificări statice. Chromium a verificat paginarea istoricului, căutarea în lot și piață, coeficienții și salvarea Anglia D6. Actualizarea PWA din RC1 a păstrat toate cele șase cariere sintetice. Un test cu seed 2917 a confirmat 36 de cluburi per cupă europeană și 108 cluburi distincte.

## MF 3.1 Seven Worlds RC1 · 6 decembrie 2026

Build `3.1-seven-worlds-rc1`, aplicat peste Preview 10 (`ae783ff`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Profilul economic și rezerva se salvează automat. Profilul ales este vizibil și în finanțele detaliate, la birou și în simularea PRO.
- Raportul de meci permite comutarea între terenul 2D și Match Centre 2.0. Biroul se poate restrânge, patrimoniul afișează istoricul în tranșe, iar World Studio grupează instrumentele.
- Păstrează corecția pentru salvările Anglia D6, accesul la culorile clubului și etichetele accesibile ale selectorului de temă.
- Node 24: 282 verificări statice și 63 de teste țintite. Chromium a verificat salvarea automată a mandatului, comenzile meciului în ambele afișări, paginarea patrimoniului și grupurile World Studio. Actualizarea PWA din Preview 10 a păstrat șase cariere sintetice.

## MF 3.1 Seven Worlds Preview 10 · 6 decembrie 2026

Build `3.1-seven-worlds-preview10`, aplicat peste Preview 2 (`bcfb0b4`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Adaugă biroul configurabil, centrul de meci, ilustrații pentru stadioane și panorame ale patrimoniului clubului, managerului și lumii, bazate pe datele carierei.
- Îmbunătățește simularea PRO cu raportul staffului și reluarea până la ținta aleasă în cadrul aceleiași sesiuni. Deciziile manuale opresc rularea.
- Extinde mandatul financiar cu rezervă protejată și plafon comun pentru cheltuielile delegate. Păstrează activările demo și compatibilitatea cu carierele Anglia D6.
- Node 24: 282 verificări statice. Am simulat câte un sezon în România, Anglia și Canada, cu seed 2917. Chromium a verificat modulele noi, reluarea simulării PRO în aceeași sesiune și actualizarea PWA din Preview 2 cu șase cariere sintetice.

## 3.1 Seven Worlds - Preview 9 (2026-12-06)

- Base: supplied Preview 8 ZIP. Living Club adds four original offline SVG stadium illustrations based on current capacity (below 3,000; 3,000–19,999; 20,000–59,999; 60,000+). These are visual categories, not league or professional status. Current capacity, fans, estimated occupancy, academy and training levels are read from the active career. Ongoing stadium projects show current versus projected capacity and remaining steps; no historical data is invented.
- Available in the optional Club & Stadium office module and the existing Facilities stadium card. Updates on render and dashboard customization; no editing controls, new save keys, or engine changes. Existing investment controls are untouched. RO/EN, existing seven theme styles and offline inventory retained.
- Verification: 267/267 static checks; 25 targeted Node tests (6 Living Club tests including mock DOM route refresh; 19 regression tests across office, themes, match centre, command centre and offline). Eight core files byte-identical to Preview 8. Browser, physical device, real PWA upgrade, full economic audit and commercial licensing not validated in this patch. No deployment. Historical stadium timeline is not implemented.

## 3.1 Seven Worlds - Preview 8 (2026-12-06)

- Base: supplied Preview 7 archive. PRO Command Centre adds read-only cash, squad value and recent staff log during long simulation and session-local report. Removes manual-decision bypass from UI and worker. Resume retains target end season within current career object and page session; cancellation still discards uncommitted worker run. No changes to sport/economic engine, save schema or entitlement policy.
- Advanced editor remains separate; tool dialog accepts only navigation, backup, reporting and simulation actions. Existing simulations and manual staff controls elsewhere remain available. 252/252 static checks; 22 targeted tests passed (2 simulation worker, 2 command-centre, 18 regression). First command-centre test setup lacked MF Challenges; loaded dependency and reran. Full browser, real long seasons, commercial licensing and resume after reload not validated.

## 3.1 Seven Worlds - Preview 4 (2026-12-06)

- Base: supplied Preview 3 ZIP; no Git history. Non-original profiles with dynamic limits and automatic finance can propose essential academy promotions or zero-fee free-agent recruitment when squad size is under 18 or a starting position is uncovered. Cost of the full two/three-year wage commitment plus projected baseline deficit must fit above the protected floor; recurring payroll and profile-specific revenue caps and existing signing rules remain in force. Buy/youth approval modes retain their normal approval workflow; manual finance does not enable the exception.
- Preventive sale proposals target surplus non-starters with significant wages in a recurring deficit, only in transfer windows and with delegated finance and sale authority. Existing market execution and approval rules apply. No forced sale or automatic infrastructure reduction added. Financial policy wage-growth checks also cover approval-mode contracts. Original profile retains existing rules.
- Verification: 222/222 static checks; five distinct targeted tests passed (three prior regression tests, two new policy tests using synthetic Canadian careers seed 2917 and mocked financial inputs). An initial sale test failed due to a test fixture attempting to overwrite a const; corrected and rerun successfully. Full transfer execution, season transitions, long-run financial results, browser and commercial billing not validated. No production deployment. Existing emergency season rollover recruitment is unchanged.

## 3.1 Seven Worlds - Preview 3 (2026-12-06)

- Base: supplied Preview 2 archive (not a Git checkout). Retains seven themes and local demo activation persistence; no real commerce integration.
- Optional fixed capital reserve per career (0–10 billion EUR), with new editor equity injections recorded separately. Existing careers default to Original and a zero configured reserve; historical equity is not reconstructed. Non-original profiles apply when finance is delegated. Existing wages, mandatory costs, manual transactions and sporting outcomes can still reduce cash below the reserve.
- Shared annual discretionary spending ceiling across staff, transfers and facilities; checks immediate cash and incremental annual wage exposure. Staff wages were already included in weeklyWages and are not deducted twice. Recovery renewal offers can use an existing wage as the ceiling instead of the zero growth allowance, subject to existing affordability/contract rules. Conservative and Balanced may decline optional staff renewals at natural expiry when both staff hiring and finance are automatic, estimated operations are in deficit and staff payroll exceeds 8% of recurring revenue. Core roles and explicitly assigned specialists are excluded from this new rule.
- Original economy mandate unchanged. No promise of profit, no retroactive refund, no new independent world economy. Essential recruitment under a zero discretionary envelope and full long-term sustainability remain open.
- Verification: 222/222 static checks; 3/3 targeted Node tests (synthetic Canadian career seed 2917, codec persistence, original parity, reserve and annual cap, local demo activation). Real supplied FC Ambitia S138 save parsed, validated and migrated in memory; five profile snapshots and fixed-reserve check passed. No full season, browser, physical mobile, actual purchases or cloud validation. No deployment. Audit command: node scripts/audit-mf31-capital.mjs /path/to/save.json.gz.

## MF 3.1 Seven Worlds Preview 2 · 6 decembrie 2026

Build `3.1-seven-worlds-preview2`, aplicat peste Preview 1 (`cd4ffb4`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazinul MF păstrează ediția și activările demo permanente pe dispozitiv. **Export demo** și **Restaurare demo** transferă activările între dispozitive. Pachetele de capital rămân în afara exportului.
- În **Club → Responsabilități → Mandat**, profilurile Conservator, Echilibrat, Ambițios și Agresiv stabilesc plafoane pentru cheltuielile delegate. Carierele existente pornesc cu **Motor original**.
- Păstrează cele șapte teme, simularea PRO și compatibilitatea cu salvările Anglia D6.
- Node 24: 222 verificări statice și 32 de teste țintite. Chromium a verificat preferința economică, transferul activărilor demo, cele șapte teme, o carieră din Anglia D6 și simularea PRO. Actualizarea PWA din Preview 1 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds Preview 1 · 6 decembrie 2026

Build `3.1-seven-worlds-preview1`, aplicat peste Global PRO Simulation (`ad4186e`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Șapte teme gratuite, selectabile din bara de sus, meniul Club HQ și **Joc → Afișare**. Modern Football este implicită. Mobile First mută navigarea jos și pe desktop.
- Tema se salvează pe dispozitiv. Preferința rămâne separată de carieră și de accentele premium. Sunt păstrate simularea PRO și corecțiile pentru salvările din Anglia D6.
- Node 24: 222 verificări statice și 37 de teste țintite. Chromium a verificat toate cele șapte teme pe mobil și desktop, sincronizarea selectoarelor, persistența și salvarea carierei. Actualizarea PWA din Global PRO Simulation a păstrat șase cariere sintetice.

## MF 3.0 Global PRO Simulation · 6 decembrie 2026

Build `3.0-global-pro-simulation`, pornind de la Global Final Build (`835a96b`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- **Joc → Instrumente PRO → Simulare** oferă simulare continuă de 1, 5 sau 10 sezoane, cu trecere automată între sezoane și decizii ale staffului în limitele mandatului.
- Simularea se oprește la decizii manuale sau la aprobări și salvează progresul valid. Anularea abandonează rularea curentă. Motorul folosește regulile și formatul existent al carierelor.
- 207 verificări statice. În Chromium, simularea a fost anulată, oprită la pauză, redeschisă și reluată până la sfârșitul sezonului. Actualizarea PWA din Global Final Build a păstrat toate cele șase cariere sintetice și a respins resursele lipsă sau amestecate.
- PRIV-01 rămâne pe TEST.

## MF 3.0 Global Final Build · 6 decembrie 2026

Build `3.0-global-final-build`, publicat ca beta peste producția `724b3ca`, cu buildul TEST `d590fe9` ca sursă.

- Extinde piramida fotbalistică și permite fondarea unui club în ultima divizie disponibilă, inclusiv în divizia 6 din Anglia. Adaugă interfața RO/EN și afișarea orientativă a sumelor în alte monede, cu bugetele contabilizate în EUR.
- Corectează redeschiderea carierelor din ligi cu peste 90 de cluburi interne, redeschide accesul direct la culorile clubului și așază legătura către conținut prima în ordinea navigării cu tastatura.
- Node 24: 207 verificări statice. Cinci verificări Chromium au trecut, inclusiv culorile clubului, navigarea cu tastatura și redeschiderea carierei din Anglia D6. Actualizarea PWA din Alpha 1 a păstrat șase cariere sintetice și a respins resursele lipsă sau amestecate. [GitHub Pages](https://bkm2026-web.github.io/manager-football/).
- PRIV-01 rămâne pe TEST. Completarea traducerii, instalarea pe telefoane și verificarea Drive pe două dispozitive sunt urmărite în [planul de acceptare](docs/final-build/acceptance.md).

# 3.0-global-final-build — 2026-12-06

- Base: RC8 archive; no Git history. Public-beta test candidate, not stable production.
- Financial and league audit tools now enumerate the expanded pyramid, validate the actual starting division, and reject incomplete financial runs. Added a configurable short AI financial stress test.
- English localization of save transfer status, destination, and format messages; no sporting engine or save schema changes.
- Geographic uniqueness and rural classification improvements deferred to 3.1 by owner agreement.
- Node 22: 207 static checks, 24 targeted tests, one English D6 financial season and separate D6 rollover audit passed; 69 AI clubs in nine associations passed two synthetic settlement cycles. 500-cycle stress run timed out. Browser, physical mobile, real Drive, historic saves and complete dynamic localization remain open. See docs/final-build/acceptance.md.

# Global RC 8 — Release readiness (2026-12-06)

- Updated release metadata and offline inventory; no gameplay or save schema changes. Static 207/207 and targeted tests 23/23 passed on Node 22.16.0. Chromium navigation blocked by administrator policy. Geographic gates remain open. Added manual acceptance matrix in docs/rc8/release-gates.md. No deployment; NO-GO.

# Global RC 7 — Production validation

- Release identifier updated; no sporting engine changes.
- 207 static checks and 74 selected unit tests passed on Node 22.16.0. Two synthetic migrations from the original supplied archive passed. Browser suite blocked by missing playwright-core. Geographic gates remain unmet. No deployment or production approval. See docs/rc7/release-gates.md.

## 3.0-global-rc6 — English live polish (2026-12-06)

- Localize the live key-moment display, shots, opposition tactical decisions, substitution reasons and replay fallback labels; retain original saved strings and unknown events.
- Base RC5 Preparation ZIP SHA-256 ebb4c4d8862324beea3a9d13578da018b769372c9bc35ec704139c525ea6243e. Node 22.16.0: static 207/207, localization 10/10, offline simulated 4/4. Static audit 628 marked nodes, zero candidates under its limited heuristic. Browser, full dynamic coverage, historic saves and real Drive not verified. Geographic gates remain open. No deployment.

# RC5 geographic preparation (runtime RC4)

- Added a read-only replacement planner and a 380-entry geographic backlog. No catalog replacements made: source extracts unavailable. Existing release gates remain open. See docs/rc5.

## 3.0-global-rc4 — Final release audit (2026-12-06)

- Updated release metadata, offline inventory and README. No sporting, storage or Drive code changes.
- Base RC3 ZIP SHA-256 dbe545d14a25761586a2884901ac29ac1e9f0a30438ab6d5e82c380a9a6675ef. Node 22.16.0. Static 207/207; selected unit tests including offline 73/73; England season 50 matches, no reported errors or warnings. Strict geographic audit fails two gates; production approval withheld. See docs/rc4. No deployment.

## 3.0-global-rc2 — Targeted release validation (2026-12-06)

- Ten additional English match commentary patterns; original saved text and sporting engine unchanged. Added repeated synthetic lower-pyramid exchange test (10 cycles, 160 moves).
- Base RC1 ZIP SHA-256 59f50551096dd679325e56c609ff59a6c1effeddf94ff645444119745f4ce6c2; Node 22.16.0. Targeted tests 15/15; static 207/207; heuristic static audit zero candidates. No full season, browser, historical migration or real Drive validation. See docs/rc2. No deployment.

## 3.0-global-rc1 — Release preparation (2026-12-06)

- English PWA metadata, release ID and asset versions, refreshed README and release gate checklist with draft store copy. No engine, save schema or Drive configuration changes.
- Base Beta 5 ZIP (SHA-256 f404ac996ada02c1a578a75b942a10f6bb8dfbc020a416cdf7621b49b2387606); no Git history. Node 22.16.0. Static 207/207; selected global, engine, lineup, catalog and feedback tests 67/67; heuristic i18n audit zero candidates, 628 marked nodes. Logs in docs/rc1. Full suite, engine seasons, browser, historical saves, phone installation and real Drive not rerun. Production gates remain open; no deployment.

## 3.0-global-beta5 — AI selection optimization (2026-12-06)

- Cache effective player rating within each AI lineup sort only; retain stable order, tie-breaks and all sporting formulas.
- Base: Beta 4 ZIP (no Git history). Node 22.16.0, seed 2917. Benchmark 200 clubs, 6000 plans per sample, five samples: median 250.66 ms baseline, 122.29 ms candidate; all sampled plans exactly equal. England D6 one-season audit 23 matches, 40067 AI matches, no errors/warnings; three-season audit 69 matches, no errors/warnings. Static 207/207; selected engine, lineup and activation tests 26/26. Raw reports in docs/beta5. No claims of mobile, memory, historical save or Drive validation; no deployment.

## 3.0-global-beta4 — Stability validation (2026-12-06)

- Added `--lowest` to the engine audit for From Scratch careers; report now includes season rows and AI match count. Added expansion identity tests to the default unit suite (suite not rerun here). No sporting engine or save changes.
- Base: Beta 3 ZIP; no Git history. Node 22.16.0, seed 2917, accesibil. England top division and lowest division each completed one season (50 and 23 club matches respectively), no audit errors/warnings. Multi-country three-season command exceeded 240-second process limit; no completed report. Static 207/207. Raw reports in docs/beta4. No performance optimization demonstrated, browser, historical saves, phone or Drive validation; no deployment.

## 3.0-global-beta2b — Challenge localization (2026-12-06)

- English descriptions and goals for all 20 challenges, categories, eligibility, status and known progress details; preserve Romanian source strings, filter values and certification logic. Additional static gameplay labels localized.
- Static audit: 432 marked nodes, 193 remaining heuristic candidates (previously 240). Not full English coverage.
- Base: Beta 2 ZIP; Git SHA unavailable. Static 207/207; localization 7/7; full MON-04 run timed out after seven activation/codec cases. Browser, historical saves, full seasons and real Drive not verified. No deployment.

## 3.0-global-beta2 — International localization candidate (2026-12-06)

- Expanded the English dictionary by 386 entries compared with Beta 1; 372 literal interface elements explicitly marked for translation, plus controlled navigation labels and 14 legacy match-commentary templates. Original Romanian text, state values and IDs remain unchanged; unmatched commentary is preserved.
- Added `node scripts/audit-i18n.mjs`, a heuristic inventory of untranslated static literals with Romanian diacritics (240 unique candidates remain; excludes dynamic text and strings without diacritics). English localization remains incomplete.
- Base: Beta 1 ZIP, Git SHA unavailable. Node 22.16.0. Static 207/207; Global tests 33/33; core/lineup/catalog/feedback 31/31. Chromium launched but local HTTP navigation failed with ERR_BLOCKED_BY_ADMINISTRATOR. Full seasons, historical saves, offline phone installation and real Drive not tested. No deployment.

## 3.0-global-beta1 — Stability candidate (2026-12-06)

- Updated engine audit to include 19 expansion leagues and 228 provisional clubs; catalog gate now checks 174 leagues and 2590 unique names. No sporting or save schema changes.
- Base: Alpha 7 ZIP; Git SHA unavailable. Node 22.16.0 (documented target Node 24). Global tests 30/30, core/catalog/lineup/feedback tests 31/31; catalog audit 5/5. Romania season seed 2917, accesibil, timed out at 9000 ms; no completed season established. Historical saves, browser, phone PWA and real Drive not verified. No deployment.

## 3.0-global-alpha7 - Global Community (2026-12-06)

- Public career summary in Club / Career, bilingual text sharing and JSON export, without account identifiers or financial data. Self-reported, sandbox and partial-history labels. No server or leaderboard.
- Base: Alpha 6 archive; Git commit unavailable. Static 207/207 and community tests 3/3 passed. Browser sharing, historical saves, phone installation and Drive not tested. No deployment.

## 3.0-global-alpha6 (2026-12-06) — From Village to World Champion

- Free milestone journal in the existing From Scratch career screen, tracking the founding club, first promotion, top tier, academy level 3, 10,000-seat stadium, national, continental and world titles. RO/EN panel; observed milestones retain their season and stop updating after leaving the founding club. No gameplay or monetary rewards. Unknown legacy origins are not inferred.
- Base: supplied Alpha 5B archive; no Git history. Static 199/199; dedicated tests 3/3 including English tier six, seed 2917, and synthetic milestones. Full seasons, browser, historical saves, phone PWA and Drive not verified; no deployment.

## 3.0-global-alpha5b (2026-12-06)

- Lower-tier recurring revenue ceilings derive from national second-tier ceilings (42% per additional tier); Romanian ceilings unchanged. Wage scaling uses the same base. New non-Romanian lower-tier clubs receive smaller starting budgets and venues. Existing balances and contracts are not rewritten; future revenue and wage offers can change. Parameters are fictional, not calibrated against real accounts.
- Base: Alpha 5 ZIP, no Git commit available. Static 199/199; economy and currency tests 4/4; activation test passed (England tier 6, seed 2917). No full season, browser, historical saves, phone or Drive validation; no deployment.

## 3.0-global-alpha5 — International Economy (display foundation)

- Optional EUR equivalents in GBP, USD, BRL, JPY and RON on main engine-rendered screens; fixed fictional rates, not live FX. EUR remains the primary amount, accounting and input currency. Preference separate from saves. Historical messages and hard-coded EUR fields unchanged.
- No changes to sporting or economic balance formulas. Base: supplied Alpha 4D archive; no Git history.
- Static 199/199; global tests 22/22 (including English tier-six initialization, seed 2917). English full-season command timed out; browser, historical saves, phone PWA and Drive not verified. No deployment.

## 3.0-global-alpha4d — Expanded World

- New careers use 174 leagues and 2,590 clubs, including 19 additional divisions and 228 provisional fictional clubs. Existing careers without deepPyramidVersion retain the original structure.
- Dynamic domestic and foreign fixtures, onboarding and tier 5/6 economic defaults. Save validation permits up to 99 domestic clubs (IDs below 100).
- Node VM: 12 focused tests passed, seed 2917; English sixth-tier career, calendar and save validation. Full seasons, browser, historical saves and Drive remain unverified.

## 3.0-global-alpha4b — Deep Football Pyramid (foundation)

- Generic adjacent lower-tier exchanges for domestic and foreign season settlement, excluding clubs already selected for tier 1/2 exchange; two direct exchanges per boundary. Romanian special rules unchanged.
- Cup preliminary selection includes all domestic tiers.
- No new divisions activated: catalog, career construction, finance, save validation and UI still require versioned integration. Existing IDs and catalog unchanged.
- Checks: static 191/191; synthetic pyramid 5/5; catalog identity, onboarding and localization 8/8. Full seasons, browser, historical saves, phone PWA and real Drive not run. No deployment. Base: supplied Alpha 4 ZIP, no Git history.

## 3.0-global-alpha4 — National identity (partial expansion)

- 405 display-only club aliases across 10 associations using existing GeoNames localities; Romanian labels, engine keys and geography catalog unchanged. Fictional combinations, not licensed real clubs. Existing geographic careers also display the updated aliases; custom names take precedence.
- Expanded player first/surname pools in the same 10 associations; existing saved player names are not rewritten. Future generated names may differ for identical seeds.
- No league expansion or promotion/relegation changes: requires a separate versioned simulation migration.
- Checks: 191 static, 7 catalog/onboarding/localization tests, 2 identity tests (see test run). Browser, historical saves, full seasons and real Drive not verified. Base: supplied Alpha 3 ZIP; no Git history or deployment.

## 3.0 Global Alpha 3 - 2026-12-06

- From Scratch now supports all 79 associations and starts in their lowest playable tier. Romania retains four tiers. Promotion achievements only credit tiers actually reached from below; existing achievement IDs and legacy defaults remain.
- Shared division lookup for onboarding and career creation; removed the inactive zero-valued continental boost. RO/EN onboarding wording updated.
- Base: supplied Alpha 2 ZIP; Git commit unavailable. Static checks 191/191; localization/onboarding 6/6; synthetic career creation (seed 2917, Realist, Romania, England, Canada) 3/3. No full season, browser, historical save or cloud verification. No deployment. Country economy and competition rules remain partly Romania-based.

## 3.0 Global Alpha 2 — 2026-12-06

- Base: supplied MF-3.0-Global-Alpha1.zip (no Git history).
- RO/EN selector, browser-language default, independent local preference, presentation-only dictionary and English country labels. Initial onboarding and main navigation partially localized; untranslated strings retain Romanian. No simulation or save schema changes.
- Offline inventory includes the localization module; active entry aliases and release URLs updated. Legacy entry and Drive configuration unchanged.
- Checks: 191/191 static; 5/5 focused localization/onboarding tests. Six historical save tests blocked by missing Git history. Chromium navigation blocked by administrator policy; real browser, offline installation and cloud acceptance remain outstanding.
- No deployment or merge. Full gameplay localization remains a separate task.

# Changelog

Istoricul patch-urilor pentru Manager Fotbal, cu modificările, testele executate și linkurile GitHub.

## 3.0 Global Alpha 1 · 6 decembrie 2026

Build local `3.0-global-alpha1`, bază `01affac186121a0795b3e7996ac035e4cb8b9e4e`; nepublicat.

- Identitate de lansare MF – Football World; selecție explicită a țării, grupată pe șase regiuni, cu alegere aleatorie. Fără țară preselectată pentru carierele obișnuite.
- Catalogul, motorul sportiv, cheile și formatele salvărilor și accesul offline sunt păstrate. Provocarea existentă De la zero rămâne legată de România și Liga 4.
- Verificări: 183/183 statice PASS; 3/3 teste catalog și onboarding PASS; un sezon România PASS (seed 2917, 53 meciuri, fără erori sau avertismente). Auditul Anglia/Canada nu a fost finalizat; browser, PWA pe dispozitiv, migrare istorică și Drive real nevalidate. Nu este o versiune de producție.
- Interfața rămâne în română, cu branding englezesc; traducerea integrală, economia, extinderea ligilor și Road to Glory global rămân etape următoare. Vezi `docs/global-roadmap.md`.

## 2.9.5 Complete RC2 · 6 decembrie 2026

Build `2.9.5-complete-rc2`, pe baza `6fa1d02`, cu modificarea de interfață validată în TEST la `08e634b`. [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazinul MF, pachetele tematice, centrul Provocări și World Studio afișează edițiile și produsele demo fără prețuri comerciale. Activările demo păstrează drepturile din Complete Edition.
- Au trecut 183 de verificări statice, 10 teste Studio, două verificări de catalog și drepturi și șase teste Chromium de interfață și PWA. Actualizarea de la `2.9.5-complete` a păstrat toate cele șase sloturi locale de test.

## 2.9.5 Complete · 6 decembrie 2026

Build `2.9.5-complete`, cu MON-04–MON-07 portate din `5071e64` peste `58d3b25`. [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazin demo cu 20 de provocări, World Studio Full Control separat și COMPLETE cu acces la World Builder.
- World Builder extinde ligile regulate eligibile, regenerează calendarul și aplică fondul de premiere într-o carieră Sandbox. Profilul global local se poate exporta și importa separat de cariere.
- PRO, ULTIMATE și COMPLETE oferă până la șase sloturi locale și Drive. Legăturile existente se păstrează și după revenirea la FREE.
- Au trecut 183 de verificări statice și simulări în România, Anglia și Canada. Actualizarea PWA din Early Access a păstrat toate cele șase sloturi locale populate cu cariere sintetice.
- PRIV-01 rămâne în TEST. Pentru verificările reale și dependențele de lansare, vezi [roadmapul actual](docs/roadmap.md).

## 2.9.5 Early Access · 6 decembrie 2026

Build `2.9.5-early-access`, pe baza UX-01 (`97d42be`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Centru de comandă compact, cu alerte grupate, tutorial, recorduri și suport.
- Magazin MF demo și World Studio, cu ediții demonstrative, produse de personalizare și simulare avansată. Jocul de bază rămâne gratuit.
- Șase sloturi locale în PRO/ULTIMATE demo. Google Drive sincronizează sloturile 1–3. Carierele existente în sloturile 4–6 se pot deschide și exporta și în FREE.
- Au trecut verificările statice (167/167), testele unitare și simulările din România, Anglia și Canada. Actualizarea PWA de la LW33 a păstrat toate cele trei sloturi din proba sintetică.

## UX-01 · Centru de comandă compact · 6 decembrie 2026

Build `2.9.5-ux01-centru-rc1` · candidat TEST pe baza `b80dfd09` (MON-03).

- Patru panouri: următorul meci, necesită atenție, clubul tău și centrul meciului.
- O singură listă de priorități, cu maximum trei alerte vizibile și acces la restul prin extindere. Elimină dublurile de contracte și oferte, păstrează avertismentele de lot și deciziile staffului.
- Antet mobil compact; păstrează accesul la ghid, meniul Joc și secțiunile meciului. Provocările premium și identitatea vizuală sunt grupate în rezumatul clubului.
- Motorul, salvările și monetizarea rămân neschimbate. Inventarul PWA actualizat. Detalii și limite: [UX-01](docs/ux01-centru.md).

## MON-03 · Pregătirea produsului · 6 decembrie 2026

Build `2.9.5-mon03-launch-rc1` · candidat TEST pe baza `a73efe21`.

- Editor Sandbox: club AI nou prin înlocuirea unui loc, schimbarea componenței ligilor inferioare și mutări de jucători fără taxe de transfer.
- PRO/ULTIMATE: șase sloturi locale, cu acces la carierele existente și după revenirea la FREE.
- Tutorial, recorduri, obiective de 50/100 sezoane, identitate Club HQ și suport. Fără plăți.
- Detalii și limite: [MON-03](docs/mon03-launch.md).

## MON-02 · Produse premium funcționale · 5 decembrie 2026

Build `2.9.5-mon02-products-rc1`, candidat TEST pe baza MON-01 (`4fd3a53`).

- Toate cele 12 pachete individuale din catalog pot fi activate și folosite: 4 provocări, 4 colecții vizuale și 4 pachete de capital Sandbox. Fără plăți reale.
- PRO: editare în masă, analiză istorică/CSV, simulare avansată; ULTIMATE: PRO plus provocările și colecțiile. Motorul și funcțiile normale rămân gratuite.
- Metadate validate în salvare, confirmare și registru financiar. Motor identic. Detalii și verificări: [MON-02](docs/mon02-products.md).

## MON-01 · World Studio PRO și MF Store · 5 decembrie 2026

Build `2.9.5-mon01-studio-rc1`, candidat pentru testare, bazat pe `d4146a0`.

- Magazin Club HQ cu ediții demonstrative și catalog de extensii; fără plăți reale.
- Editor extins, șabloane Sandbox, analiză, jurnal și anularea ultimei editări în condiții sigure.
- Motor identic cu baza; inventar PWA cu 23 de resurse.
- Detalii, validări și limitări: [MON-01 Studio](docs/mon01-studio.md).

## Curățenie în repository · 5 decembrie 2026

- Eliminate 27 de capturi de validare DES-00–DES-08 din copia curentă. Capturile rămân accesibile în [istoricul Git](https://github.com/bkm2026-web/manager-football/tree/eaa7ed1851eaf6468b05a4978191093005098ca8/docs/codex/evidence).
- Verificările statice confirmă integritatea fișierelor jocului și a inventarului PWA pentru `2.9.5-lw33-hq-rc1`.

## LW33 HQ RC1 · Club HQ · 5 decembrie 2026

Build `2.9.5-lw33-hq-rc1`, pe baza `09b9c25` (LW32 RC5). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Temă Club HQ pentru desktop și mobil; centru de comandă cu datele carierei, priorități, clasament, calendar, presă și mesaje.
- Meniu complet și 1–5 scurtături ordonabile, stocate separat de carieră. Ajutorul contextual RC5 și acțiunile existente rămân disponibile.
- Cardul „Clubul tău” din Centrul de comandă oferă acces la bugetul echipei și Finanțe detaliate.
- Verificări statice 137/137, opt teste unitare Club HQ, simulări în România, Anglia și Canada și verificări Chromium pe mobil și desktop. Vezi [validarea LW33](docs/lw33-club-hq.md).

## LW32 RC5 · Buget pe înțelesul jucătorului · 5 decembrie 2026

Build `2.9.5-lw32-rc5`, pe baza `2.9.5-lw32-rc4`.

- Club și Finanțe arată soldul de azi al echipei, identic cu suma din antet.
- În Finanțe detaliate, fila Sold explică variațiile din registru. Prognoza, rezerva, creditele și registrul extins se deschid separat.

## LW32 RC4 · Clasament, lot și coeficienți · 5 decembrie 2026

Build `2.9.5-lw32-rc4`, pe baza `2.9.5-lw32-rc3`.

- Clasamentul mobil afișează meciurile și punctele. Finanțele clubului sunt accesibile din Club.
- Antrenamentul afișează fiecare jucător din lot și situația dezvoltării lui.
- Coeficienții europeni afișează calculele sezonului și ale clasamentului cu valorile din carieră.

## LW32 RC3 · Ajutor lângă acțiuni · 5 decembrie 2026

Build `2.9.5-lw32-rc3`, pe baza `2.9.5-lw32-rc2`.

- Recomandările de tactică, finanțare, transferuri și investiții se deschid din butonul „?” de lângă decizie.
- La o ofertă sau o lucrare, dialogul arată costul și datele pentru opțiunea selectată.

## LW32 RC2 · Motor și sprijin pentru decizie · 5 decembrie 2026

Build `2.9.5-lw32-rc2`. Bază GitHub `dd8c055e0fe99881a9eab50aa6e5c961b5e6085d` (DES-08).

- Integrează motorul LW31-D3 și păstrează designul din main, fonturile și inventarul PWA actual. Fără resetarea reputației, încrederii sau carierei existente; clubul fondat nu mai poate demite utilizatorul. Obiectivele, retrogradarea și FFP rămân active.
- Reputație și încredere de început după scenariu/dificultate; De la zero are reputație 0. Stafful superior poate compara planuri tactice fezabile, fără bonusuri noi de putere.
- Priorități vizibile la meci; comparație atac/apărare, energie, plan și mandat; necesarul lotului și expirări; costul estimat al transferului pe 52 săptămâni; spațiu salarial și rezervă; costul staffului; priorități de investiții și academie. Nicio decizie nu este executată automat de panourile de informare.
- Simularea sezonului în PRO folosește noul motor în fundal. Anularea păstrează cariera la etapa curentă.
- Importul pe baza GitHub a verificat hashurile pachetului și a regenerat inventarul PWA. Au trecut 122 de verificări statice, 22 de probe LW31, 6 probe LW32 și câte un sezon simulat în România, Anglia și Canada cu seed 2917.
- Actualizarea PWA din DES-08 a păstrat trei cariere sintetice. Testul Chromium a verificat panourile și navigarea la dimensiuni de mobil și desktop. Verificarea pe un telefon fizic și Google Drive real rămâne separată. Validarea LW30 de 100 de sezoane precedă D3. Vezi `docs/lw32-release.md` și `docs/lw32-checklist.md`.

## DES-08 · Fonturi incluse · 4 decembrie 2026

Build `2.9.5-des08-beta`.

- Big Shoulders și Barlow sunt incluse cu licența OFL și se încarcă inclusiv offline.

## DES-07 · Facilități · 4 decembrie 2026

Build `2.9.5-des07-beta`.

- Stadionul are un plan cu extinderea marcată. Facilitățile sunt grupate, iar lucrările, treptele și motivele blocării sunt afișate lângă acțiuni.

## DES-06 · Club și finanțe · 4 decembrie 2026

Build `2.9.5-des06-beta`.

- Clubul arată conducerea, prognoza pe un an și limita salarială din aceleași calcule ca Finanțe. Toate secțiunile sunt disponibile într-o listă.

## DES-05 · Clasament · 4 decembrie 2026

Build `2.9.5-des05-beta`.

- Clasamentul evidențiază clubul, locurile de promovare directă și obiectivul conducerii. Pe mobil apar cele patru coloane esențiale.

## DES-04 · Meci live · 4 decembrie 2026

Build `2.9.5-des04-beta`.

- Ecranul live mobil prioritizează tabela, terenul, cele trei faze recente și comenzile existente. Viteza, vizualizările și raportul complet sunt în panoul de detalii.

## DES-03 · Echipa · 4 decembrie 2026

Build `2.9.5-des03-beta`.

- Primul 11 apare pe teren pe formația curentă, cu posturile adaptate și cele fixate. Fișele jucătorilor se deschid din teren sau din liste.

## DES-02 · Centrul de comandă · 4 decembrie 2026

Build `2.9.5-des02-beta`.

- Cardul meciului are o comandă principală. Lista de pregătire se bazează pe situația carierei și duce direct la secțiunile relevante.

## DES-01 · Navigare pe mobil · 4 decembrie 2026

Build `2.9.5-des01-beta`.

- Bara mobilă are cinci secțiuni. Mesajele cu insignă și Ghidul sunt în antet. Desktop păstrează bara laterală completă.

## 2.9.5 beta · Tema „Nocturnă de stadion” · 4 decembrie 2026

Build `2.9.5-beta`, bază `2.9.4-beta`. Doar stil, în `css/game.css`: structura paginilor, datele și salvările nu se schimbă.

- Culori noi pentru modul întunecat (gazon închis, text „cretă”) și pentru modul luminos.
- Un singur accent, galbenul reflectoarelor, pentru acțiunea principală: bara „Intră în meci”, butoanele principale și rândul clubului tău în clasament.
- Antetul nu mai e o bară verde plină; navigarea de jos și bara laterală de pe desktop marchează secțiunea activă.
- Font condensat pentru cifre și titluri, cu fonturi de sistem ca rezervă; jocul nu încarcă fonturi din rețea.
- [Tokenii, fonturile și fazele următoare (DES-01–DES-08)](docs/design.md)

## 2.9.4 beta · Pornirea meciului · 4 decembrie 2026

Build `2.9.4-beta`.

- PLAY-04 ignoră o comandă de pornire a meciului dacă între timp cariera a fost închisă. Ecranul cu sloturi și asistentul de carieră rămân disponibile.
- PLAY-02 este documentat în [inventarul datelor pentru Google Play](docs/data-safety.md).

## Planificare Google Play · 4 decembrie 2026

- Roadmap-ul Android include șase etape, sarcinile PLAY-01–PLAY-16 și evaluarea externă a build-ului 2.9.2 beta. [Planul Google Play](docs/play-store.md) · [Evaluarea](docs/evaluare-2.9.2-beta.md)
- PLAY-02 documentează datele locale și fluxurile către GitHub Pages, Google Drive, Cloudflare și GitHub Issues. [Inventarul datelor](docs/data-safety.md)

## 2.9.3 beta · Primul 11 · 4 decembrie 2026

Build `2.9.3-beta`, bază `c78d2a5` (2.9.2 beta).

- În modul **Manual**, jucătorii aleși și disponibili au prioritate la locurile rămase după fixările din Tactică. Pot juca și în afara postului. Locurile libere se completează automat.
- Titularii păstrează postul natural de la meciul precedent, dacă formația și fixările permit. Jocul memorează posturile efective la primul fluier.
- Pozițiile fixate în **Tactică → Primul 11** nu mai sunt șterse când stafful alege titularii.
- **Lot → Lot principal** arată când Primul 11 este delegat staffului și ce jucători sunt în afara postului.
- Teste noi în `tests/lineup.test.mjs`. Salvările vechi se încarcă fără modificări. [Detalii și limite](docs/primul-11.md)

## 2.9.2 beta · Interfață și navigare · 4 decembrie 2026

Build `2.9.2-beta`, bază `c7f0cd3`.

- Opțiunile din Antrenament și Patrimoniu se așază pe mai multe rânduri pe ecrane înguste. Numele lungi ale cluburilor au spațiu pentru două rânduri pe mobil.
- Meniurile, fișele, ghidul și legăturile din mesaje deschid direct informația indicată. Bugetul duce la Finanțe, iar indicatorii de pe desktop duc la clasament, finanțe, conducere și rezultate. Adresele pot fi copiate. Fișele jucătorilor folosesc datele carierei selectate.
- Auditul Chromium acoperă 59 de destinații la patru dimensiuni, inclusiv emulare Android. Un dispozitiv Android fizic rămâne de verificat.

## 2.9.17 Preview 1 · MF-015 hotfix 1 · 4 decembrie 2026

Build `2.9.17-preview1-mf015-hotfix1`, bază `d11004c`.

- **Sezon încheiat → Trofee** afișează Supercupa câștigată în sezonul curent, inclusiv în cariere deja salvate la final de sezon. Trofeul apare o singură dată. [Issue #14](https://github.com/bkm2026-web/manager-football/issues/14)
- Regresia a fost verificată cu și fără trofeul în sezonul curent. Suita de motor a încheiat câte un sezon în România, Anglia și Canada cu seed 2917.

## 2.9.17 Preview 1 · MF-015 — Rapoarte și recuperare · 4 decembrie 2026

Build `2.9.17-preview1-mf015`, commitul codului de joc `d68669d`.

- **Raportează o problemă** deschide un raport public precompletat pe GitHub cu descrierea, rezultatul așteptat, tipul și versiunea build-ului. Trimiterea se confirmă în GitHub.
- GitHub Actions etichetează și confirmă primirea. Retrimiterile identice de la același autor pot fi închise automat când raportul inițial este deschis.
- PR-urile marcate ca gata de aprobare trimit proprietarului o mențiune GitHub, disponibilă și prin e-mail conform preferințelor contului.
- Dacă scrierea locală a carierei curente a eșuat, formularul oferă reîncercarea și confirmă rezultatul după recitire.

[Detalii și verificări](docs/mf-015.md) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-012 — Editor PRO · 4 decembrie 2026

Build `2.9.17-preview1-mf012`, commitul codului de joc `3f39218`.

- **Joc → Editor carieră → PRO demo** arată valorile actuale și propuse înainte să salvezi numele unui club sau al unei competiții, ori datele unui jucător.
- Poți reveni la denumirea implicită pentru clubul sau competiția selectată. Căutarea combină țara și numele clubului și acceptă termeni fără diacritice.
- Editorul confirmă salvarea după recitirea copiei locale. Dacă scrierea eșuează, o poți reîncerca în aceeași carieră.

[Teste și limite](docs/mf-012.md) · [PR #12](https://github.com/bkm2026-web/manager-football/pull/12) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-010 și MF-011 · 4 decembrie 2026

Build `2.9.17-preview1-mf010-011`, commitul codului de joc `babfbb8`.

- **MF-010** adaugă progresul către următorul punct de rating în fișa jucătorului și la **Lot → Antrenament**. La meciurile de campionat, minutele jucate influențează progresul. Facilitățile, accentul pe juniori și mentorii contribuie în continuare.
- **MF-011** deschide același meniu **Lot** și **Piață** pe mobil și desktop. Navigarea cu tastatura mută focalizarea la conținutul destinației. Numele de club lungi și cardurile de progres se adaptează la ecrane înguste.

[Teste și limite](docs/mf-010-011.md) · [PR #11](https://github.com/bkm2026-web/manager-football/pull/11) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-009 hotfix 1 · 4 decembrie 2026

Build `2.9.17-preview1-mf009-hotfix1`, bază `a90dae1`.

- Simularea până la finalul sezonului este în **Joc → Editor carieră → PRO demo → Simulare sezon**. Simularea unui singur meci rămâne disponibilă în **Meci**.
- Cele 2.362 de cluburi din catalogul GeoNames folosesc denumiri scurte, precum **FC Șirnea** și **FC Port Hood**. **AFC** diferențiază etichetele care altfel s-ar repeta. Localitățile, cheile interne și denumirile personalizate din cariere sunt păstrate.
- În Chromium au fost verificate numele în carieră, accesul FREE și PRO și anularea simulării fără avansarea carierei. Verificarea motorului a încheiat câte un sezon în România, Anglia și Canada cu seed 2917. Accesul PRO folosește modul demo existent.

[PR #10](https://github.com/bkm2026-web/manager-football/pull/10) · [Catalog și surse](catalog/README.md) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-009 — Transferurile AI · 3 decembrie 2026

Build `2.9.17-preview1-mf009`, commitul codului de joc `764e6fa`.

- Cluburile AI caută întăriri pe toate posturile, în funcție de formație. Pot alege un titular, o rezervă mai bună sau un jucător de perspectivă.
- Un club AI păstrează titularul dacă prima rezervă este prea slabă. Achizițiile respectă bugetul, rezerva de numerar și plafonul salarial.
- Motivul apare în **Piață → Transferuri AI**, în detaliile tranzacției. Patru cariere de test au încheiat câte trei sezoane fără erori. [Teste și limite](docs/mf-009.md)

[PR #9](https://github.com/bkm2026-web/manager-football/pull/9) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-007 și MF-008 · 3 decembrie 2026

Build `2.9.17-preview1-mf007-008`, commitul codului de joc `f786768`.

- Economia folosește venituri și costuri mai apropiate de calendarul clubului. Abonamentele se încasează o singură dată, iar cluburile AI foarte îndatorate pot trece prin restructurare.
- Cupele folosesc confederațiile sportive în carierele noi. Australia concurează în Asia, iar Mondialul fictiv are locuri rezervate tuturor celor șase confederații.
- **Joc → Despre joc** afișează versiunea patch-ului și un rezumat scurt. Auditul a comparat 79 de asociații și a încheiat o carieră completă de 100 de sezoane. Proba de 500 de ani izolează modelul financiar AI. [Teste și limite](docs/mf-007-008.md)

[PR #8](https://github.com/bkm2026-web/manager-football/pull/8) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-006 — Regulamentele campionatelor · 3 decembrie 2026

Build `2.9.17-preview1-mf006`, commitul codului de joc `7b24a37`.

- În carierele noi, Liga 1 folosește play-off de șase și play-out de zece, cu punctele înjumătățite. Liga 2 are un sezon regulat de 21 de etape, play-off și două grupe de play-out. Barajele se joacă tur-retur, iar România păstrează patru niveluri.
- Calendarele pot programa etape libere, iar clasamentele explică formatul și regulile de promovare. Carierele existente păstrează regulile anterioare. Catalogul are 79 de asociații, 155 de ligi și 2.362 de cluburi.
- Auditul a trecut din sezonul 1 în sezonul 2 pentru toate cele 79 de asociații. Verificarea sezonieră a regulamentelor reale rămâne deschisă pentru 60 de asociații. [Teste și limite](docs/mf-006.md) · [Matrice și surse](docs/league-rules.md)

[PR #7](https://github.com/bkm2026-web/manager-football/pull/7) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-002, MF-003 și MF-005 · 3 decembrie 2026

Build `2.9.17-preview1-mf002-003-005`, commitul codului de joc `673a8fa`.

- **MF-002** afișează starea Drive pentru fiecare slot și validează răspunsul înainte să confirme o copie. Limita de 4 MiB include corpul cererii multipart. Erorile temporare amână cererile următoare și divergențele păstrează ambele copii.
- **MF-003** reutilizează cariera deja validată la pornire și rezumatele sloturilor. Benchmarkul urmărește crearea, citirea, filtrarea transferurilor, avansarea, simularea, salvarea și exportul.
- **MF-005** adaugă 2.362 de nume de club fictive, legate de localități GeoNames, pentru carierele noi. Numele proprii și carierele existente își păstrează identitatea.
- Proprietarul a confirmat salvarea în Google Drive și transferul carierei între două dispozitive reale. Testele automate au verificat și sincronizarea celor trei sloturi, restaurarea și păstrarea copiilor divergente. Măsurătorile pe Android și după 100 și 500 de sezoane simulate integral, precum și confirmarea rurală a celor 152 de localități marcate, rămân deschise. [Dovezi și limite](docs/mf-002-003-005.md)

[PR #6](https://github.com/bkm2026-web/manager-football/pull/6) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-004 — Actualizări PWA · 3 decembrie 2026

Build `2.9.17-preview1-mf004`, commit de producție `d22b256`.

- Service worker-ul verifică amprentele SHA-256 ale celor 14 resurse înainte să ofere actualizarea. Păstrează o copie offline completă a versiunii anterioare și o poate folosi când cache-ul curent este incomplet.
- Activarea din joc așteaptă confirmarea salvărilor locale. Comanda **Joc → Salvări și sloturi → Verifică actualizările** permite reîncercarea după reconectare.
- Verificat în Chromium cu service worker și IndexedDB reale. Au trecut instalarea curată, actualizarea lentă, respingerea resurselor lipsă sau din altă versiune, intrarea veche offline și păstrarea celor trei sloturi la actualizare. În producție, toate cele 14 resurse au corespuns amprentelor așteptate. Instalarea și actualizarea pe Android fizic rămân de validat.

[PR #4](https://github.com/bkm2026-web/manager-football/pull/4) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47123525249) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47124804278)

## 2.9.17 Preview 1 · Meniul Joc · 3 decembrie 2026

Build `2.9.17-preview1-menu1`, commit de producție `9143a6f`.

- Meniul **Joc** este disponibil din ecranul cu sloturi și din bara de sus a carierei. Aici se deschid **Contul meu**, **Editor carieră**, **Salvări și sloturi**, **Afișare** și **Despre joc**. Raportarea problemelor este la **Despre joc** și în **Ghid → Ajutor și feedback**. Jucătorul partajează, copiază sau descarcă raportul și îl trimite către dezvoltator.
- **Club → Identitatea clubului** grupează numele și culorile. Pentru a fonda un club, deschide un slot liber și parcurge **Carieră nouă → Carieră liberă → Alege clubul → Fondează**. Dacă ești într-o carieră, ajungi la sloturi din **Joc → Salvări și sloturi → Schimbă cariera**.
- Verificat în Chromium pe desktop și pe mobil la 320 px. Un test separat la 390 px a confirmat că noul club se salvează în slotul ales și că prima carieră rămâne în slotul ei. Conectarea la un cont Google real nu a fost verificată în acest patch.

[PR #3](https://github.com/bkm2026-web/manager-football/pull/3) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47100548066) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47102714772)

## 2.9.17 Preview 1 · MF-001 — Protecția salvărilor · 3 decembrie 2026

Build `2.9.17-preview1-mf001`, commit de producție `224fc9f`.

- Jocul validează datele și limitele de decomprimare la import. Confirmă scrierea după recitirea copiei stocate și permite reîncercarea în caz de eroare.
- IndexedDB păstrează o copie confirmată anterioară și permite recuperarea ei când copia principală este deteriorată. Testele au acoperit întreruperea scrierii, spațiul insuficient, recitirea eșuată, importul trunchiat, exportul gzip și blocarea scrierii simultane din două file.
- Migrarea a fost verificată cu cariere sintetice din 2.9.15 S1, 2.9.16 R2 și 2.9.17 Preview 1. Compatibilitatea cu 2.9.16 R3 rămâne de verificat cu sursa exactă.

[PR #2](https://github.com/bkm2026-web/manager-football/pull/2) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47095012275) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47095549569)

## 2.9.17 Preview 1 · MF-013 — Infrastructură GitHub · 3 decembrie 2026

Build `2.9.17-preview1-repo1`, commit de producție `61af821`.

- A introdus verificări statice, de motor și de browser, un workflow CI pentru PR-uri și documentație de dezvoltare, lansare și rollback.
- Au trecut 89 de verificări statice, 3 teste unitare, câte un sezon în România, Anglia și Canada și 2 teste Chromium. Verificarea de browser a inclus salvarea unei cariere sintetice în IndexedDB și restaurarea după reîncărcare.

[PR #1](https://github.com/bkm2026-web/manager-football/pull/1) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47090888140) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47091687116)

## 2.9.17 Preview 1 — Catalogul extins

- Carierele noi au 79 de țări și 155 de ligi, numărând toate diviziile. Lista **Străine** afișează 78 de țări, deoarece țara în care joci are propria secțiune. Carierele începute în catalogul anterior păstrează acel univers.
- Catalogul de preview conține 1.604 denumiri provizorii. Detaliile versiunii și limitele testelor anterioare sunt documentate separat. [README](README.md) · [Teste istorice](docs/tests.md)

## 3.0-global-alpha4c - expansion inventory preview
- Based on the supplied Alpha 4B archive (Git commit unavailable).
- Added deterministic, isolated inventory of 19 proposed leagues and 228 provisional fictional clubs. No live league activation or save migration. Existing club keys and Romanian competitions unchanged.
- Blocking issue: domestic team IDs must remain below 100 in the existing lookup; England's planned 92 teams fit, but Argentina's planned 90 teams also need capacity checks, and all career setup, save and economic paths require integration. The current career builder handles only four tiers, and its lower tiers are Romania-specific.
- Provisional labels are not real localities and are not GeoNames records. Browser, full-season and historic-save verification remain outstanding.

## 3.0-global-beta2c — 2026-12-06
- Base: supplied MF-3.0-Global-Beta2B.zip (no Git history available).
- Added 193 English translations for the remaining static audit candidates and marked their literal presentation nodes; Romanian source text and save values retained. Updated release identifiers and PWA inventory.
- Static checks 207/207; localization tests 8/8; heuristic static audit zero remaining candidates in its scanned elements. This is not a comprehensive UI or dynamic-message audit.
- No sporting or financial formula changes intended. Browser, offline installation, historical saves, Drive and full seasons not verified. No deployment or merge performed.

## 3.0-global-beta3 — Authentic Football World (partial)
- Added 228 country-style display aliases for expansion clubs, using 224 existing attributed GeoNames localities; unchanged engine names, keys, ratings, and save schema. Shared localities are explicitly provisional.
- Audit includes expansion aliases but strict release gate still rejects shared-locality placeholders and pending rural classifications.
- No new source extracts or external rural verification; 152 pending classifications remain. Browser, full seasons and historical saves not verified.

## 3.0-global-rc3 - 2026-12-06

- Stage SHA-256 verified PWA resources sequentially during installation and repair to limit concurrent response buffering. Publish the release marker only after success; failed new installations delete the new cache, not the previous cache.
- Added `npm run test:offline`: four synthetic service-worker tests for offline navigation/assets, rejected corrupt update, cache repair and previous-release fallback.
- Static checks: 207/207 PASS; synthetic offline tests: 4/4 PASS (Node 22.16.0). Real browser/Android installation, historical migration, Drive and memory benchmark NOT RUN. Engine and save formats unchanged. Base: supplied RC2 ZIP; no Git history or deployment.

## Master v21 integration continuation r2 — 2026-12-07 (local candidate)

- Master profile only: six-month recurring-cost reserve for discretionary paid acquisitions and projects, including incremental wages; original RC8 path unchanged by this revision.
- AI annual operating settlement in integer euro cents, with five reconciled legs, repeat-settlement protection and saved per-club record. European receipts already credited by RC8 are not credited twice. Debt service, dividends and project cash movements remain RC8-controlled.
- Funded domestic receipts attributed in cents; FEI updates with CNT 40/35/25 weights for complete observed country cohorts. RC8 AI credits domestic income as one capped aggregate, so its breakdown is explicitly proportional accounting attribution, not an independently measured contract or a new source of money. No additional economic multiplier.
- Master only: preserve existing player injuries across season transitions, recover idle free agents on elapsed annual intervals, avoid an automatic year-end sale of a contracted managed-club player, and apply explicit relegation clauses rather than blanket wage reductions. Staff limits and recovery remain RC8-controlled.
- Added `tests/master-operating.test.mjs` and `scripts/check-master-season.mjs`. Build identifier and PWA inventory refreshed. See packaged QA logs for results; real Drive, historical migration, phone PWA and complete v21 acceptance remain separate checks.

## R7 preview - staff market (not accepted)

Persistent staff identities, free coach pool and recruitment hooks. Syntax checked only; full acceptance pending. Do not deploy without tests.

## R7 QA1 - staff lifecycle (candidate)

- Free staff ages without accumulating employment experience; active coaches age and gain experience annually.
- Prevent repeated coach market processing in the same season; use the managed club identity rather than array position.
- Added four tests for free staff identity, retirement, duplicate identity, annual cycle and codec. Full global specialist AI market and multi-season acceptance remain outstanding. No deployment.

## R7 QA3
- Master AI payroll includes coach wages using the existing staff wage scale; active terms retain their wage. Original profile unchanged. Global specialist market and multi-season acceptance remain outstanding.

## R7 QA4 - AI specialist market

- Shared individual staff market extends to every existing RC8 role. AI clubs appoint at most one specialist per season, essential roles first, subject to payroll and reserves. Active contracts retain wages; expired staff return to the market. Master only.
- Initial level 1, two-season expiry, 5% revenue specialist budget and 70% total payroll guard are provisional. No additional sporting effects.
- Full season, browser, real Drive and offline acceptance remain outstanding.

## R15.2 - localization audit candidate

- Extended cloud, empty lists and editor history presentation localization; 39 new dictionary entries, six dynamic patterns. Release suffix r15-2.
- QA: localization 15/15, Master 76/76, static 299/299, offline/cloud 17/17. Real browser and full dynamic localization remain unverified.

## R15.3 - Dynamic localization

- Localize inbox and finance ledger at display time; support current goal and set-piece commentary. PWA suffix r15-3.
- Tests: localization 18/18, static 299/299, offline/cloud 17/17; browser and full Master regression not run.

## R15.4 - Bilingual interface coverage
- Add 93 dictionary entries and explicit presentation markers for 84 attributes, 72 form labels and 13 other literal elements. Observe changes to marked attributes and preserve original values on language switch.
- PWA suffix r15-4; regenerate inventory. Localization 20/20, interface/onboarding 16/16, static 299/299, offline/cloud 17/17. No live browser or full Master regression in this stage. Coverage remains targeted.

## R15.7
- Coalesce overlapping localization writes; prioritize specialized translators.
- PWA release r15-7; localization 21/21 and static 299/299 passed. Browser verification outstanding.

## R15.8 - Localization scan efficiency (candidate)

- Skip full scans for stable translated mutation targets; preserve external updates and language switching. Extend literal audit to active HTML and accessibility/form attributes. Localization 22/22, static 299/299, offline/cloud 17/17; no browser timing or full translation guarantee. PWA r15-8.
