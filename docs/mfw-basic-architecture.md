# Manager Football World — Basic Architecture 1.0

**Start small. Dream big. Build your club. Conquer the football world.**

Status: standard de proiectare propus pentru implementare incrementala, aprobat conceptual de proprietar; nu este un build nou de gameplay. Baza verificata: R24.1.3. Deciziile de implementare si parametrii de echilibru de mai jos sunt propuneri tehnice, nu functii deja livrate.

## 1. Promisiunea produsului

Simulator complet de manager de club, single-player, offline-first, mobile-first. Managerul isi fondeaza clubul in ultima divizie disponibila si il dezvolta pe teren si in afara lui. Are acces la toate responsabilitatile esentiale, fara a fi obligat sa administreze detalii repetitive. Succesul este castigat, nu garantat. Cariera continua dupa primul trofeu mondial. Revenirea este voluntara, sustinuta de obiective, fotbalisti recognoscibili si progres real, fara sanctiuni pentru absenta.

Basic = toate cele cinci domenii sunt jucabile, coerente si legate intre ele. Advanced si Professional sunt etape ulterioare de dezvoltare, nu dificultati sau pachete comerciale. Nu implementam sisteme avansate ca infrastructura goala. Nu masuram profunzimea prin numarul de atribute ori meniuri.

## 2. Baza reala si decizia de reutilizare

Arhiva `MF-Football-World-R24.1.3-Candidat.zip`, SHA-256 `48106f1d664358538bd545f82121bf7ec6549345f23f9da7af849bca0cf4353d`.

| Modul existent | Responsabilitate reala | Decizie |
|---|---|---|
| `js/r23-match.js` | Kernel determinist, sase atribute relevante, energie, 5 formatii, 3 axe tactice, evenimente, pauze si schimbari | Pastram API-ul si extragem extensii numai cand sunt necesare. |
| `js/r23-career.js` | Fondare, stare comuna, comenzi, loturi, sezoane, market, cupe, istoric, validare, codec | Pastram punctul unic `command`; extragem regulile pe domenii in pasi mici. |
| `js/r23-manager-ui.js` | Interfata celor cinci sectiuni, comenzi, preferinte globale, management sloturi | Pastram navigarea si aspectul; folosim modele de afisare citite din nucleu. |
| `js/r23-catalog.js` | 79 asociatii, 174 divizii, 2590 cluburi | Pastram ID-urile si catalogul; nu regeneram identitatea cluburilor la fiecare sezon. |
| `js/r23-slots.js` | Trei sloturi, salvare, export/restaurare, restart si delete cu confirmare in UI | Pastram cheile si compatibilitatea. |
| Motorul istoric R22 | Cod si cariere arhivate | Nu il reactivam in navigarea standard. Pastram recuperarea tehnica si datele vechi. |

Constatari concrete din sursa:
- `MFR23Career.command` valideaza intrarea, cloneaza starea, aplica o comanda, creste `rev`, valideaza rezultatul. `pack`/`unpack` verifica formatul si checksum-ul. Aceasta este baza tranzactionala, nu o baza de date distribuita.
- `validate` si `checkXI` impun loturi de 18, respectiv posturile din formatia aleasa. Aceste constrangeri trebuie evoluate inainte de transferuri fara inlocuire pe acelasi post.
- `marketOffers`, `marketSign` si `openingBudget` descriu o alocare sportiva sezoniera, nu numerar, salarii ori contabilitate. Ofertele provin din candidati generati separat; semnarea inlocuieste un jucator din acelasi post.
- `ageRoster` aplica evolutia sezoniera si inlocuirea la retragere. `fastTable` simuleaza diviziile inactive la rezolutie redusa. `projectedRoster` modeleaza loturile internationale determinist; `clubHistory` reflecta participari si meciuri din cariera. Nu exista inca o simulare completa, persistenta a tuturor ligilor externe.
- `finalizeRound` joaca meciurile diviziei active si recupereaza energia. `preseason` inchide sezonul si actualizeaza loturile si diviziile. Cupele internationale sunt distincte de campionatul intern. Nu exista calendar global unificat cu cupe nationale.
- `restart` regenereaza fondarea din seed si identitate. Daca generatorul se schimba, trebuie pastrata versiunea de fondare sau un snapshot de referinta pentru ca restartul sa ramana fidel.

## 3. Structura tinta: monolit modular local

Nu microservicii, backend obligatoriu, framework nou, plugin engine sau baza de date separata pe sectiune. Folosim JavaScript si mecanismele PWA existente. Structura de mai jos este o impartire logica; fisierele se extrag numai in patch-ul care are nevoie de ele.

```text
Main menu: preferences, slots, backup, restart, delete
                         |
    Match | Squad | Market | Competition | Club
                         |
      query(state) / command(state, action)
                         |
           Career core + shared rules
      identity | calendar | club resources | history
                         |
     match   squad   market   competition   club
                         |
          AI policy + world simulation
                         |
          validation + versioned saves
```

Reguli de dependenta:
1. Interfata trimite intentii si afiseaza raspunsuri; nu modifica direct jucatori, bani, rezultate sau calendar.
2. Nucleul de cariera coordoneaza tranzitiile. Domeniile calculeaza reguli si rezultate; nu apeleaza DOM, storage sau alte sectiuni UI.
3. Modulele citesc ID-uri si datele comune. Nicio copie independenta a banilor, jucatorului sau rezultatului oficial nu devine a doua sursa de adevar.
4. Rezultatele si consecintele sunt validate impreuna inainte de commit. O comanda respinsa nu modifica salvarea, RNG sau starea curenta.
5. Simularea nu depinde de ora reala ori de deschiderea unui meniu. Folosim timpul fotbalistic al carierei. RNG sportiv separat de ofertele, previzualizarile si calculele fara efect sportiv.
6. UI foloseste modele de citire derivate: clasament, forma, sold, obiective, palmares. Vizualizarile pot fi memoizate sau recalculate, nu salvate ca adevar paralel.
7. Fara migrari de format doar pentru reorganizare de fisiere. Fiecare extragere pur tehnica trebuie sa pastreze comportamentul anterior.

API tinta (pseudocod, nu cod activ):

```js
// read-only, no RNG or writes
query(state, { section: 'market', filters: {} })
// transition without side effects; storage commits only validated state
command(state, { type: 'market.buy', offerId, expectedRevision })
// result: nextState, notices derived from committed facts
// Existing command/pack/unpack are adapted incrementally.
```

Nu introducem un event bus general sau event sourcing. Evenimentele relevante pentru joc (rezultat, transfer, accidentare, promovare, trofeu, upgrade) au ID si moment sportiv, sunt pastrate in registrele carierei; nucleul orchestreaza explicit consecintele acestora. Nu salvam mii de evenimente administrative AI inutile.

## 4. Model comun al carierei

| Entitate logica | Date Basic minime | Proprietar |
|---|---|---|
| Career | manager, clubId, seed, rev, format, reguli active, timp sportiv, identitate initiala | Core |
| Club | id, asociatie, divizie, nume, culori, reputatie, stadion, academie, facilitati | Club + Competition pentru apartenenta sportiva |
| Player | id persistent, clubId sau liber, nume, varsta, post, atribute, potential, moral, energie, forma, disponibilitate, contract | Squad |
| Contract | playerId, clubId, salariu, expirare | Squad; Market valideaza mutarile |
| Fixture | id, competitie, sezon, faza, homeId, awayId, moment, status | Competition |
| Match | fixtureId, versiune reguli, RNG, minut, planuri, titulari, schimbari, jurnal | Match |
| Finance | sold, intrari/iesiri agregate si limite de cheltuieli | Club |
| Market | oferte, fereastra, status, tranzactii | Market |
| Record | rezultate oficiale, performante de sezon, trofee, recorduri individuale | Competition + Core |

Acesta este un model logic, nu cerinta de a rescrie azi toate salvarile in dictionare. Migrarile se fac numai cand o functionalitate are nevoie de campuri noi. ID-urile existente nu se schimba. Numele nu sunt chei. Jucatorul exista intr-un singur club (sau in lista de liberi); imprumutul separa proprietarul de clubul la care joaca, fara a duplica identitatea. Un club poate participa la mai multe competitii, dar are un singur lot activ la aceeasi data.

## 5. Cele cinci domenii: Basic acum, extindere ulterior

| Domeniu | Decizia managerului la Basic | Efect direct | Posibilitati ulterioare (nu implementam acum) |
|---|---|---|---|
| Match | primul 11, formatie, constructie, presing, linie, schimbari; ritm rapid sau detaliat | ocazii, goluri, energie, disciplina, disponibilitate | roluri individuale, tranzitii, faze detaliate, AI adaptiv, vizualizare |
| Squad | selectie, obiectiv de antrenament, odihna, contracte, promovare junior | dezvoltare, moral, forma, pregatire, continuitate | antrenamente individualizate, personalitati, leadership, versatilitate |
| Market | cumpara, vinde, imprumuta, recruteaza liber; oferta simpla | schimbare de lot, cost, salariu si istoricul jucatorului | scouting cu incertitudine, negocieri, clauze, transferuri concurente |
| Competition | pregateste urmatoarea provocare, urmareste clasament/tablouri/calendar | calificari, promovari, retrogradari, recorduri | coeficienti, faze de liga, calendare complexe, statistici globale |
| Club | decide investitii, gestioneaza resurse, staff esential si sponsori | venituri, conditii de antrenament, juniori, recuperare, scouting | infrastructura granulara, contracte comerciale, administratie delegata |

### Match

Faze fixe simple (corner, lovitura libera, penalty), accidentari si cartonase cu consecinte reale asupra disponibilitatii. Evenimentul care produce rezultatul alimenteaza scorul, raportul si statisticile. Nu inventam animatii ca dovezi ale unor cauze necalculate. Regulile de eliminare trebuie sa permita jocul in inferioritate numerica; validatorul nu poate cere mereu 11 jucatori pe teren dupa cartonase. Match nu este obligat sa consume timp real. AI poate folosi un plan rezonabil pentru lotul si adversarul sau, fara citirea viitoarelor zaruri ale motorului. Nu schimbam scorul unui meci deja inceput la actualizarea motorului.

### Squad

Mentine atributele existente si OVR derivat, nu al doilea atribut independent. Potentialul este o limita orientativa de evolutie, nu o promisiune. Forma se bazeaza pe prestatii recente, moralul pe rezultate si utilizare, energia pe efort/recuperare. Antrenamentul colectiv are cateva obiective clare si cost de energie; jocul propune o setare implicita. Salariile si durata contractelor sunt inteligibile. Lotul poate varia intr-un interval validat (propunere initiala: 16–25; echilibrarea si acoperirea posturilor trebuie testate); pot exista jucatori indisponibili, dar cariera nu trebuie blocata din cauza unei singure accidentari. Un mecanism limitat de completare a lotului, explicit si simetric, poate fi necesar. Juniorii au identitate stabila, apar la intervale sportive si pot fi promovati voluntar.

### Market

Doua ferestre, oferte explicabile, comparatie intre jucatori. O tranzactie valideaza proprietatea, disponibilitatea, contractul, locul in lot si fondurile inainte sa schimbe toate registrele o singura data. Vanzarile elibereaza lotul si resursele, nu sterg istoricul. Imprumutul are termen si revenire, fara schimbarea ID-ului. Jucatorii liberi nu au taxa de transfer, dar pot avea salariu. AI foloseste aceleasi restrictii esentiale pentru tranzactiile reale, nu aceeasi complexitate de decizie. Browsing-ul nu regenereaza candidatii ori RNG sportiv. Nu introducem agenti, bonusuri contractuale multiple sau licitatii la Basic.

### Competition

Un singur calendar logic cu sloturi de campionat, cupa nationala, cupa continentala, supercupa si mondial; initial folosim un calendar de runde, nu un calendar zilnic complet. Fiecare meci are ID unic si este finalizat o singura data. Clasamentul rezulta din rezultate, cupa din tabloul eliminatoriu, calificarea din performanta inregistrata. Nu permit doua meciuri ale aceluiasi club in acelasi slot. Pastram 79 de asociatii, 6 regiuni si traseul de la ultima divizie pana la succes mondial. Competitiile sunt fictive si regulile trebuie afisate clar. Cluburile si loturile externe au continuitate; nu pretindem statistici individuale din partide simulate numai la nivel de scor.

### Club

Un panou cu identitate in antet, palmares, reputatie, suporteri si resurse. Stadion (capacitate, cerere, extindere), academie (nivel si recrutare juniori), facilitati (impact vizibil in antrenament/recuperare), staff esential (initial: antrenor, scout, responsabil medical, cu efecte limitate; rolurile exacte se calibreaza). Sponsor simplu periodic, venituri din bilete, premii, vanzari. Salarii, transferuri, costuri de operare agregate si investitii. Nu modelam pietele globale individuale de staff, FFP detaliat, dobanda compusa sau zeci de contracte comerciale la Basic.

## 6. Economia Basic: un singur adevar

Propunere pentru implementarea ulterioara: sold in EUR intern, bani in unitati intregi, moneda aleasa in meniu doar pentru afisare. Veniturile si cheltuielile au categorii scurte si perioade explicite in calendarul sportiv. Bugetul de transfer este o limita de cheltuire din fondurile disponibile, nu un al doilea portofel. Evitam dubla creditare a premiilor, vanzarilor, sponsorilor sau meciurilor. Nu permitem o oferta care produce angajamente neacoperite in mod previzibil. Daca veniturile scad sub costuri, jocul avertizeaza, limiteaza cheltuielile discretionare si permite redresare prin decizii sportive/financiare simple, nu reset obligatoriu sau credit infinit. Regulile concrete de dificultate si alocarile se stabilesc prin teste, nu aici.

Exemplu conceptual: 45.000 EUR disponibili; un transfer de 25.000 concureaza cu investitia de 20.000 in academie si cu extinderea stadionului de 30.000. Fiecare optiune are consecinte, niciuna nu este implicit optima in orice situatie.

Migrare: alocarea sezoniera R24.1.3 NU este echivalenta contabil cu numerarul real. Propunerea minima este conservarea valorii necheltuite ca resursa de pornire la o granita de sezon, fara a recredita transferuri trecute. Conversia exacta, initializarea contractelor si momentul primei plati trebuie aprobate si probate inainte de activare. Nu activam prin document aceasta conversie.

## 7. Legaturile care fac jocul complet

| Eveniment | Consecinte validate, in aceeasi tranzitie |
|---|---|
| Final de meci | rezultat oficial, energie, disponibilitate, minute/statistici, clasament; incasari legitime si impact asupra moralului |
| Trecere la urmatoarea etapa | odihna/antrenament, actualizare forma si disponibilitate, scadente financiare ajunse la termen |
| Transfer confirmat | unicitate jucator, contract, sold, lot, disponibilitate pentru selectie, istoric |
| Investitie club | sold, nivel/capacitate, efect sportiv sau financiar la momentul corect |
| Final de sezon | istoric inainte de reset, promovari/retrogradari, calificari, expirari contracte, evolutie, retrageri, juniori, calendar urmator |
| Reluare cariera | nicio simulare suplimentara bazata pe timpul real; aceleasi obiective si aceeasi stare confirmata |

Ordinea acestor actiuni este determinista. Modulul care calculeaza efectul nu decide singur cand este aplicat; Core este responsabil de ordonare. Alegem actiuni compacte pentru manager si valori implicite pentru sarcinile pe care nu vrea sa le repete.

## 8. Scalarea universului sportiv

- Divizia managerului si meciurile lui: rezolutie detaliata, jurnal sportiv.
- Restul lumii: rezultate, clasamente, identitati si schimbari de lot la granita de sezon sau de fereastra; generarea determinista la cerere este acceptabila daca respecta continuitatea, unicitatea si istoricul deja stabilit.
- Participarea la o competitie nu reinventeaza clubul ori lotul. Cluburile noi intalnite primesc identitati stabile. Rezultatele inregistrate sunt autoritare; nu se rescriu atunci cand deschidem un ecran.
- Pastram regulile esentiale comune (eligibilitate, rezultate, proprietate, resurse pentru tranzactii) si diferentele de rezolutie explicite. Nu avem nevoie sa jucam minut cu minut fiecare meci din lume pentru a oferi un univers coerent.
- Masuram latenta, marimea salvarilor si memoria la 1, 5, 10, 25 de sezoane si pe dispozitive mobile. Stabilim pragurile din masuratori reale; nu inventam bugete de performanta. Optimizarile se justifica prin probleme masurate.

## 9. Compatibilitate, UI si siguranta datelor

- Meniu principal: Language, Currency, Interface theme, trei cariere; Manage career, export, restart, delete. Fara etichete Classic Mode/R22 in interfata standard. Recuperarea tehnica ramane separata.
- Cariera: Match, Squad, Market, Competition, Club. Your journey numai in Match; istoric de competitie in Competition; Club arata palmares sumar si resurse. Link contextual catre sectiunea potrivita este permis, nu copierea intregului ecran.
- Match rapid si detaliat folosesc acelasi motor si aceleasi rezultate pentru aceleasi decizii. Recomandarile sunt optionale si nu impun selectia sau investitia managerului.
- Preferintele nu modifica salvarea sportiva sau RNG. Aplicarea si confirmarea modificarilor sunt explicite. Reluarea meciului pastreaza minutul si jurnalul.
- Pastreaza cheile sloturilor. Pentru reguli noi, foloseste un numar de versiune explicit si migrare pura, validata; salveaza originalul inainte de conversie. Fisierele mai noi neacceptate sunt respinse explicit, nu inlocuite. Nu presupune rollback de cod = rollback de date. Testeaza deschiderea salvaturilor existente, restaurarea, stocarea plina, conflictele si izolarea sloturilor. Verificarea readback si compararea raw existente nu sunt garantie de tranzactie atomica intre file; trateaza aceasta limitare atunci cand apar scrieri concurente.
- Cariera noua continua cu regulile versiunii din care a fost inceput meciul, apoi adopta regulile noi la granita documentata. Pentru restart, conserva seed-ul si versiunea/snapshot-ul fondarii. Nu schimba datele vechi in fundal.
- Nicio publicare fara acceptanta proprietarului. Teste pe staging, export voluntar pentru utilizatori si plan de rollback. Nu modificam automat CNAME, OAuth, Drive, analytics, URL-urile istorice. R23/R24 are salvare locala si export; Drive pentru noul motor ramane o integrare separata de validat, nu o promisiune deja indeplinita.

## 10. Implementare incrementala

Numerele patch-urilor sunt propuse. Nu sunt estimari de timp si nu reprezinta versiuni deja implementate.

| Etapa | Livrabil | Conditie de iesire |
|---|---|---|
| A0 | Acest standard si audit R24.1.3 | Baza si limite documentate. |
| R24.2A | Contract comun: extragere fara schimbare de gameplay; queries/commands, calendar si ID-uri documentate | Paritate cu R24.1.3 pe traseele existente, inclusiv restart si reluare; niciun format nou fara nevoie. |
| R24.2B | Match Basic | Accidentari, disciplina, faze fixe; rezultate/jurnal reconciliate; disponibilitate folosita de Squad. |
| R24.3 | Squad Basic | Antrenament, moral, forma, potential, contracte; lotul si titularii raman valizi. |
| R24.4A | Resurse comune minime + Club/Market bridge | O singura sursa pentru bani, costuri, scadente; transferurile existente nu crediteaza de doua ori. |
| R24.4B | Market Basic | Cumparare/vanzare/imprumut/liberi si proprietate unica; istoric pastrat. |
| R24.5 | Competition Basic | Cupa nationala si calendar coerent, calificari, continuitate AI. |
| R24.6 | Club Basic complet | Academia, stadion, staff, facilitati, reputatie, suporteri, sponsori legati de sport si resurse. |
| R24.7 | Basic integrat | Cariera completa, toate domeniile interactioneaza; QA si acceptanta reala. |

Secventa poate fi ajustata pentru dependinte (de exemplu, contractele si costurile recurente se activeaza impreuna cu resursele comune). Nu lasam o cariera cu contracte active si salarii pur decorative. Fiecare patch ramane jucabil, are teste, explicatii si plan de compatibilitate. Nu aprofundam vreun domeniu la Advanced inainte de completarea Basic.

## 11. Criteriul de produs

Inspiratia din jocurile discutate anterior: libertate si tactica (Football Manager), ritm si atasament (Championship Manager), dezvoltarea clubului (FIFA Manager), ascensiune (Premier Manager), identitate (Top Eleven), accesibilitate (Soccer Manager/OSM), planificare multianuala (Hattrick). Acestea sunt lectii de design sintetizate din discutia de produs, nu o noua cercetare de piata sau dovada de retentie.

Basic este complet cand managerul poate crea clubul, juca si interveni, antrena, recruta/vinde, administra contracte si resurse, investi in dezvoltarea clubului, participa la competitii, incheia sezonul si continua fara pierderea progresului. Consecintele trebuie sa fie vizibile si coerente. Nu folosim numarul de mecanisme drept KPI.

Cu utilizatorii existenti, verificam voluntar: timpul pana la primul meci, intelegerea optiunilor, decizii preferate, blocaje, obiectivul urmator, intentia si revenirea reala. Un feedback individual nu reprezinta o masurare reprezentativa; cele 10 persoane sunt o oportunitate de testare calitativa. Nu introducem telemetrie noua fara decizie explicita si informarea utilizatorilor. Respectam libertatea, timpul si intimitatea.

**Complete management. Simple gameplay. Endless ambition.**
