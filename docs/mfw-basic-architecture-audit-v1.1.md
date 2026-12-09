# MFW Basic Architecture 1.1 — audit si amendamente

**Complete management. Simple gameplay. Endless ambition.**

Statut: propunere de standard arhitectural, nu build de gameplay. Data: 2026-12-09.
Baza: MFW Basic Architecture 1.0, MFW Basic Acceptance 1.0 si arhiva R24.1.3 (891 fisiere, SHA-256 `48106f1d664358538bd545f82121bf7ec6549345f23f9da7af849bca0cf4353d`, integritate ZIP OK). Cele cinci module r23 si AGENTS.md din copia inspectata au fost comparate byte-for-byte cu arhiva. Nu am schimbat codul activ, formatul salvarilor sau repository-ul live. Nu s-au rulat noi teste de executie in acest audit.

## 1. Decizia de produs

Manager de club, single-player, offline-first, mobile-first. Cinci sectiuni: Match, Squad, Market, Competition, Club. Meniul principal ramane locul preferintelor si administrarii salvarilor. Basic este o etapa de maturitate, nu o dificultate sau un produs platit. Toate domeniile esentiale devin jucabile, cu optiuni putine, consecinte reale si valori implicite rezonabile. Nu transformam utilizatorul intr-un contabil sau intr-un antrenor care trebuie sa gestioneze fiecare minut. Ambitia de a deveni reper al genului se verifica ulterior prin calitatea jocului, nu prin numarul de functii.

Acest document completeaza standardul 1.0. In caz de contradictie, se aplica amendamentele de aici dupa aprobarea proprietarului. Nu impune rescrierea motorului existent. Punctele marcate Extensie sunt rezervate conceptual prin limitele domeniilor; nu se implementeaza clase, campuri goale sau framework-uri doar pentru un viitor ipotetic.

## 2. Audit de acoperire

Legenda: A = descris explicit in arhitectura 1.0; P = partial, trebuie clarificat; L = lipseste ca responsabilitate explicita; E = extensie de scop, nu Basic. Statusul se refera la document, nu la implementarea R24.1.3. Coloana Basic reprezinta cerinte propuse; valorile numerice se calibreaza ulterior.

| ID | Arie | 1.0 | Basic 1.1 | Extensie posibila |
|---|---|---|---|---|
| M01 | Selectie, formatii, tactica | A | Plan, XI, banca, schimbari, compatibilitate posturi | Roluri, instructiuni individuale, tranzitii |
| M02 | Motor, interventii si ritm | A | Rapid/detaliat, acelasi motor si jurnal | Highlights 2D/3D, reprezentare spatiala |
| M03 | Disciplina, arbitraj, faze fixe | A | Cartonase, suspendari, penalty, corner, libere, executanti | Arbitri cu profil, VAR, scheme elaborate |
| M04 | Pregatire si analiza | P | Raport adversar, raport post-meci, indicii cu date observate | Data Hub, scouting tactic, analize spatiale |
| M05 | Meciuri amicale, pregatire sezon | L | Optiune simpla de pregatire intre sezoane; amicalele sunt extensie calendaristica | Amicale, turnee de pregatire, cantonamente |
| S01 | Identitate si atribute | A | ID, varsta, nationalitate, posturi compatibile, OVR derivat, potential | Trasaturi, roluri, picior preferat |
| S02 | Antrenament si recuperare | A | Obiectiv colectiv, intensitate simpla, odihna, efecte | Program individual, invatarea posturilor |
| S03 | Medicina si disponibilitate | A | Accidentare, recuperare in timp sportiv, suspendare | Istoric medical, tratament, preventie |
| S04 | Moral si dinamica vestiar | P | Moral individual, coeziune simpla, capitan, motivatie | Ierarhii, personalitati, grupuri, promisiuni |
| S05 | Contracte si lot | A | Durata, salariu, expirare, eligibilitate, lot variabil | Clauze, prime, cerinte de inregistrare complexe |
| S06 | Juniori, rezerve, retragere | P | Candidati tineri persistenti, promovare, istoric la retragere; nu echipa U19 completa | Echipe de tineret/rezerve si competitii |
| S07 | Profil si planificare lot | P | Istoric individual, minute, goluri, forma, posturi deficitare | Comparatii avansate, recorduri, planificare multianuala |
| T01 | Cumparare, vanzare, imprumut, liber | A | Proprietate unica, oferta, accept/refuz, termen | Schimburi, bonusuri, agenti |
| T02 | Scouting, cautare si urmarire | P | Filtre, lista de interes, raport cu sursa/data; incertitudine simpla | Atribute mascate, retea, regiuni, scaderea certitudinii |
| T03 | Valoare si atractivitate | P | Valoare orientativa, cerere/oferta si motivatie de acceptare | Licitatii, interese multiple, renegociere |
| T04 | Piete si tranzactii AI | P | Decizii de lot la ferestre, oferte cu club/jucator real | Lichiditate si negocieri avansate |
| C01 | Ligi, cupe, calificari | A | Reguli versionate, rezultate unice, departajari, miscari | Coeficienti, faze de liga, formate speciale |
| C02 | Calendar si reguli de inscriere | P | Date sportive, eligibilitate, termene, fara suprapuneri | Calendare zilnice, amanari, inregistrari complexe |
| C03 | Univers persistent si explorabil | P | Profiluri cluburi, ligi, loturi cunoscute, rezultate persistente | Simulare detaliata globala, cautare transcontinentala |
| C04 | Istoric si statistici | A | Recorduri club/jucator, rezultate si trofee cu provenienta | Statistici detaliate, premii, clasamente istorice |
| C05 | Rivalitati si context | P | Derby/rivalitate cu legatura stabila, repere si stiri din fapte | Cultura fanilor, rivalitati emergente |
| U01 | Finante si bugete | A | Sold unic, obligatii, venituri, cheltuieli, avertismente | Credite limitate, datorii, contabilitate, reguli financiare |
| U02 | Stadion si cerere | A | Capacitate, preturi sau politica de bilete simpla, asistenta, investitii | Constructie granulara, intretinere, venituri comerciale |
| U03 | Academie si facilitati | A | Nivel, cost, efect si moment de intrare in functiune | Centre regionale, infrastructura detaliata |
| U04 | Staff si delegare | P | Roluri, cost, responsabilitate, recomandari, automatizare optionala | Angajare piata staff, contracte, director sportiv |
| U05 | Suporteri, reputatie, sponsori | A | Audienta, satisfactie si venituri pe baza performantelor | Segmente suporteri, contracte, merchandising |
| U06 | Viziune, obiective si conducere | P | Obiectiv sezonier si directie club; evaluare clara, fara demitere fortata | Consiliu, patronat, schimbare de club optionala |
| U07 | Identitate si patrimoniu | A | Nume, culori, palmares, momente cheie | Embleme, echipamente, muzeu, personalizare |
| X01 | Comunicari si decizii | L | Mesaje relevante, actiuni si termene, legate de obiectul real | Presa, interviuri, retele sociale simulate |
| X02 | Manager si parcurs personal | P | Identitate distincta, rezultate, recorduri si filozofie optionala | Trasaturi, reputatie personala, mandate la alte cluburi |
| X03 | Usurinta de utilizare | P | Incepere asistata, sarcini sugerate, explicatii, cautare, accesibilitate | Tutorial adaptiv, configurare detaliata |
| X04 | Echilibru si diagnostic | P | Scenarii comparative, invarianti, audit de formule, reproducere | Laborator de simulare si calibrare automatizata |
| X05 | Date si extensibilitate | P | Catalog separat de stare, reguli si scheme versionate, surse/licente | Editor, baze alternative, pachete de date validate |
| X06 | Salvare, performanta, localizare | A | Offline, restore, update, conflict, formatare locala, teste fizice | IndexedDB daca justificat, Drive optional, transfer dispozitive |
| X07 | Moduri si continuitate | E | Cariera fondatorului, single-player; niciun mod nou obligatoriu | Alte cluburi, nationale, fotbal feminin, scenarii, multiplayer |

## 3. Constatari din codul activ (R24.1.3)

- `js/r23-career.js:create` creeaza clubul cu `clubId: USER`; `validate` cere acelasi ID. Pentru cariera de fondator aceasta este suficient, dar blocam viitoarele mandate daca ID-ul utilizatorului este confundat cu ID-ul clubului in contracte noi. Separarea trebuie facuta gradual, cu adaptor pentru datele existente.
- `roster` atribuie ID-uri bazate pe club si pozitia initiala; `youth`/`marketOffers` folosesc alte scheme. Transferurile nu exista inca drept mutari intre doua loturi persistente; `marketSign` inlocuieste un fotbalist pe acelasi post. Pastram ID-urile istorice; adaugam generare fara reutilizare in cariera si relatie club-proprietar/club-activ pentru imprumut.
- `aiPlan` alege trei axe tactice din caracterele ID-ului; `setupMatch` foloseste acea politica si recomandarea XI. Este un default determinist, nu analiza de lot/adversar. Contractul AI trebuie sa accepte starea cunoscuta si o politica versionata.
- `schedule` produce perechi home/away si runde; nu este calendar global datat, cu ID de fixture, eligibilitate si scadente. `finalizeRound` joaca runda si recupereaza energia. `preseason` inchide sezonul si `fastTable` simuleaza divizii inactive. Un calendar comun este necesar inainte de salarii, imprumuturi, cupe interne si indisponibilitati cu termen.
- `projectedRoster` modeleaza loturi internationale determinist; `clubHistory` pastreaza intalniri relevante. Nu rezulta un registru global complet de jucatori si rezultate. Pentru explorarea lumii se separa datele materializate, cele derivate si informatiile neobservate; un fapt oficial devine autoritar odata fixat.
- `playerRecord` pastreaza ID/nume/varsta/post/ability/apps/goals/minutes, nu profil medical, contract sau statistici complete. `seasonPlayers` include jucatori iesiti prin market. Nu inventam pase decisive sau statistici ale meciurilor rapide necalculate.
- `scout` si `matchFeedback` din UI dau deja indicii; nu lipseste integral analiza. Mutam calculele de recomandari si provenienta intr-un contract de query; UI afiseaza rezultatele.
- `clubPanel` afiseaza palmares si buget; nu este management institutional complet. `storage` foloseste un check al valorii brute inainte de `setItem`; UI are protectii suplimentare, dar nu avem o garantie tranzactionala demonstrata intre file sau dispozitive. Nu vindem aceasta limitare drept cloud sync.
- `pack/unpack` valideaza checksum si formate istorice. Checksum nu este autentificare; importurile sunt date neprivilegiate, nu cod executabil. `command` cloneaza si valideaza, bun punct de pornire pentru atomicitate logica; un format nou necesita migrare si probe specifice.

## 4. Arhitectura tinta (amendament 1.0)

Pastram monolitul modular si cele cinci sectiuni. Nu introducem un framework, backend sau event bus generic. Responsabilitatile sunt logice; extragem fizic numai ceea ce urmatorul increment foloseste.

```
Main menu: preferences / slots / backup / restart / delete
                  Club career UI
        Match | Squad | Market | Competition | Club
                   query / command
   Career core: lifecycle, validation, revision, commit
   Shared foundations: identity, football clock, ruleset,
       ledger, facts/history, knowledge and reports
   Domain modules + AI policies (same essential rules)
   Local persistence / PWA / localization / diagnostics
```

### 4.1 Identitate, drepturi si cicluri de viata

- Separare intre careerId, managerId, clubId, playerId, staffId, competitionId, editionId, fixtureId si transactionId. Nu migrati mecanic toate campurile in patch-ul de refactorizare. ID-urile pot fi string-uri existente, scoped pe cariera; nu folosim nume sau index de array ca identificator.
- Managerul fondator controleaza clubul creat; o posibila relatie manager/mandat/club este o limita conceptuala. Fara demitere sau transfer obligatoriu de manager la Basic. Separati rolul de manager de proprietatea asupra jucatorilor.
- Starile de viata ale jucatorului: junior, lot activ, imprumut, liber, retras. Mutarile nu sterg identitatea si istoricul. Campurile de nationalitate/eligibilitate nu se deduc din nume. Posibila extindere spre nationale si fotbal feminin presupune reguli de eligibilitate si continut separat; nu este promisa de Basic.
- Staff are rol, responsabilitate si cost; un profil individual complex nu este necesar acum. Facilitatile au nivel/capacitate, cost, stare si data de disponibilitate; extinderea cu durata se poate adauga fara duplicarea soldului.

### 4.2 Timp sportiv si reguli

- Un ceas sportiv explicit, cu sezon/slot/moment si ordine determinista. O runda existenta poate fi mapata la slot; nu impunem calendar zilnic sau cronometru real. Meciurile au fixtureId, status si versiune de motor/reguli; finalizarea este idempotenta.
- Regulile de competitie, promovare, departajare, calificare, eligibilitate, limite lot, ferestre, suspendari, scadente si venituri sunt declarate/versionate. Reguli fictive afisate clar. Separati datele de competitie de algoritmii care le aplica.
- `advance`/`play` trece explicit granitele: pregatire -> scadente/recuperare -> meci -> finalizare -> rezultate/efecte -> urmatorul slot -> final de sezon. Ordinea exacta a scadentelor fata de ferestre se decide si se testeaza; nu exista doua ceasuri independente.
- Contractele, salariile, transferurile cu termene si suspendarile nu se activeaza inaintea suportului minim de calendar, eligibilitate si resurse. Meciul in curs isi conserva regulile; modificarile formulelor intra la o granita documentata.

### 4.3 Tranzactii, resurse, fapte

- Comanda valideaza revision/identitate/conditii, calculeaza noua stare, reconciliaza efectele, valideaza si abia apoi permite persistenta. Fara plati duble la retry: tranzactiile cu efecte economice si sportive au cheie stabila. O eroare nu avanseaza RNG sau ceasul.
- Sold unic in moneda interna; transfer budget = limita, nu portofel independent. Separati disponibilul, angajamentele viitoare si soldul; salariile scad la termen. Incasarile, investitiile, premiile si transferurile au sursa, suma si moment. Fara contabilitate dubla completa la Basic, dar totalurile se reconciliaza.
- Faptele istorice (rezultat, contract, mutare, investitie, trofeu) sunt persistente cu ID si sursa; clasamentele, rapoartele si mesajele sunt proiectii ale faptelor. Nu implementam event sourcing complet. Datele de rezolutie redusa au granularitate declarata; nu completam artificial statistici individuale.
- Catalogul de start si starea carierei sunt distincte; catalogul si versiunile de reguli/fundare au identificatori, nu depind de ultima versiune a fisierului online. Restartul foloseste versiunea/snapshot-ul fondarii. Datele importate sunt validate, limite de marime si campuri, fara executie de cod.

### 4.4 Cunostinte, feedback si comunicare

- Separati starea reala din motor de ceea ce poate afla managerul. Basic: raport observat/data, estimare simpla pentru potential si valoare de piata, incertitudine indicata unde exista, scouting persistent; ulterior se pot masca atribute, fara a schimba motorul de meci.
- O lista de atentie/mesaje mica, nu al saselea tab: in antet sau in Match, cu legatura spre sectiunea responsabila. Oferte, contracte, accidentari, termene, obiective si rezultate importante se deriva din fapte reale. Citit/necitit si actionat sunt stari distincte. Notificarea nu aplica efectul de doua ori. Numai deciziile indispensabile blocheaza avansarea; nu obligam utilizatorul sa confirme fiecare raport.
- Analiza pre/post-meci, de lot si financiara prezinta observatii si recomandari explicabile, nu cauzalitate falsa. In Basic oferim scurte indicii, valori si comparatii. Nu promitem ca managerul stie sigur cauza unui rezultat stochastic.
- Obiective de sezon, satisfactie suporteri, filozofie si palmares au provenienta. Your journey ramane in Match. Profilul jucatorului este unic, accesibil contextual din toate sectiunile; fara a dubla istoricul sau banii.

### 4.5 Politici AI, delegare si univers

- O politica primeste o vedere limitata si intoarce intentii valide; aceleasi restrictii esentiale pentru manager si AI. Recomandarea pentru utilizator nu executa o tranzactie fara consimtamant. Setari de delegare simple (ex. XI recomandat, antrenament automat); actiunile scumpe/ireversibile raman explicite.
- AI cluburi: plan de lot, formatie, selectie, contracte, buget de baza si schimbari la termene. Niveluri de detaliu: meci utilizator detaliat, meci AI apropiat la rezolutie adecvata, restul lumii la runde/sezon. Datele observate raman consistente dupa materializare; acelasi club nu apare cu doua loturi simultane.
- Politicile sunt deterministe la seed si stare cunoscuta; fluxurile RNG separate unde este necesar. O alta ordine a deschiderii ecranelor nu modifica universul; nu folosim starea ascunsa/zarul viitor pentru avantaj AI. Echilibrul se testeaza pe mai multe niveluri si stiluri, nu se ajusteaza rezultatul pentru retentie.

### 4.6 Platforma si verificare

- Pastram offline-first, localStorage cat timp este masurat suficient; adapter versionat pentru o eventuala migrare IndexedDB cu tranzactii si rollback. Evitam migrari de stocare fara nevoie demonstrata. Concurenta intre file cere un mecanism verificabil (lock/lease adecvat sau single writer, plus revision) inainte de a declara siguranta deplina. Drive al noului motor nu este implementat prin acest audit.
- UI: aceleasi 5 taburi, pagini contextuale, informatia in locul unic potrivit, text lizibil, contrast, tastatura si touch, traduceri si formatare moneda fara efect in simulare. Meniu principal pentru Language/Currency/Theme si Manage career; codul R22 ramane in spate.
- Stabilim teste pentru determinism, paritate la refactorizare, invarianti in multi-sezon, calibrare comparativa, timp pana la primul meci, latenta, marime salvare si RAM pe telefoane reale. Pragurile numerice trebuie masurate; nu inventam rezultate. Feedback voluntar al comunitatii, fara telemetrie noua neaprobata. Protectia datelor, integritatea update-ului, importul ostil, conflictele si rollback sunt gate-uri de lansare.
- Modurile online, editorul public, bazele licentiate, alte categorii de fotbal si 3D sunt extensii distincte. Multiplayer competitiv necesita arhitectura de autoritate/server, securitate si sincronizare suplimentare; nu este rezolvat de separarea modulelor locale. Licentele si continutul necesita verificare separata. Nu compromitem single-player offline pentru ele.

## 5. Ordinea de implementare revizuita

| Pas | Increment vertical | Gate |
|---|---|---|
| R24.2A | Audit contracte, extrageri minimale, query/command, identitate si versiuni | Paritate cu R24.1.3; aceleasi salvaturi; dependinte explicite |
| R24.2B | Calendar si eligibilitate minime, Match Basic (faze fixe, disponibilitate, analiza) | Un rezultat unic, ordine determinista, rapid/detaliat coerent |
| R24.3A | Resurse comune minime, scadente si migrare financiara aprobata | Sold reconciliat, fara recreditare; datorii/angajamente explicate |
| R24.3B | Squad Basic: contracte, antrenament, moral, juniori, dinamica, delegare | Timp/cost/eligibilitate reale; lot jucabil |
| R24.4 | Market Basic: scouting, proprietate, oferte, transferuri, AI | Tranzactii atomice si jucatori unici |
| R24.5 | Competition Basic: cupe, calendar extins, explorare lume si istoric | Calificari corecte, persistenta la reintalnire |
| R24.6 | Club Basic: obiective, staff, academie, facilitati, stadion, suporteri si venituri | Alegeri cu compromisuri; cale de redresare |
| R24.7 | Integrare, mesaje/rapoarte complete, UX, calibrare si QA real | B01-B40, testare fizica, CI si acceptanta proprietarului |

Mesajele, rapoartele, AI, testele si modelele de citire cresc impreuna cu fiecare increment. Nu sunt faze cosmetice lasate integral la final. Calendarul minim si resursele comune au fost mutate inainte de functionalitatile care depind de ele, spre deosebire de ordinea orientativa 1.0. Numarotarea este propusa, nu calendar de livrare.

## 6. Surse de benchmarking si limite

Surse consultate: documentatie publica si descrieri ale produselor; nu inspectie a codului competitorilor, testare a tuturor versiunilor, studiu de piata sau clasament de popularitate. Comparatia acopera arii de design, nu dovedeste superioritatea jocului nostru.

- Football Manager 2024 manual: https://community.sports-interactive.com/sigames-manual/football-manager-2024/ ; dinamica si analiza: https://community.sports-interactive.com/sigames-manual/football-manager-2024/your-squad-team-report-and-dynamics-r4957/ ; staff: https://community.sports-interactive.com/sigames-manual/football-manager-2024/staff-r4959/ ; inbox: https://community.sports-interactive.com/sigames-manual/football-manager-2024/inbox-and-news-r4956/ ; club: https://community.sports-interactive.com/sigames-manual/football-manager-2024/club-details-and-board-performance-r4963/
- Championship Manager 01/02, arhiva comunitatii: https://cm0102.net/ si https://www.cm0102.net/help/
- FIFA Manager 13, reproducere manual: https://manualzz.com/doc/9456225/ea-fifa-manager-13-video-game-user-manual
- Premier Manager 1992, reproducere manual: https://www.gamesdatabase.org/Media/SYSTEM/Commodore_Amiga/Manual/formated/Premier_Manager_-_1992_-_Gremlin_Graphics.htm
- Top Eleven, coeziune/pregatire: https://nordeus.helpshift.com/hc/en/3-top-eleven-be-a-soccer-manager/faq/1412-what-is-teamplay-form/
- Soccer Manager 2026, dezvoltator: https://invinciblesstudio.com/soccer-manager-2026-open-beta-now-available/
- OSM, descriere dezvoltator: https://apps.apple.com/us/app/online-soccer-manager-osm/id400201466
- Hattrick: https://www.hattrick.org/en-us/?langID=40
- Football Club Management 2026: https://play.google.com/store/apps/details?id=com.GoPlayGames.FCM26
- WE ARE FOOTBALL 2024: https://store.steampowered.com/app/1951410/ si https://steamcommunity.com/app/1951410/announcements/
- Football Chairman: https://www.football-chairman.com/ si https://apps.apple.com/us/app/football-chairman-pro/id992140496

Concluzie: arhitectura 1.0 este o baza buna, dar 1.1 clarifica golurile de acoperire, dependintele si limitele. Toate deciziile de produs marcate ca propuneri trebuie acceptate. Nu promitem ca o singura arhitectura locala rezolva orice mod viitor; extensiile majore necesita validare proprie.
