# MFW Basic Architecture 1.2 — Multiplayer readiness

**Complete management. Simple gameplay. Endless ambition.**

Statut: amendament de arhitectura, 2026-12-09. Multiplayer este o cerinta explicita de extensibilitate; nu este o functie disponibila si nu devine conditie de a juca offline. Documentul completeaza Architecture 1.0 si Audit 1.1 (X07, sectiunile 4.1-4.6 si planul de implementare). Detaliile modurilor online de mai jos sunt propuneri, nu decizii comerciale sau angajamente de lansare.

## 1. Decizia de produs

- Un singur motor modular de management: Match, Squad, Market, Competition, Club. Aceleasi reguli de domeniu si aceleasi modele de date, cu politici de competitie configurabile. Niciun al saselea tab obligatoriu.
- Single Player ramane offline-first, mobile-first, fara cont obligatoriu, server sau cronometru real. Cele trei sloturi locale, preferintele, exportul/restartul si recuperarea istorica sunt protejate.
- Multiplayer inseamna mai multi manageri reali care controleaza cluburi distincte intr-un univers comun, impreuna cu cluburi AI. Viziunea include cariere persistente, campionate, cupe si transferuri intre cluburi, nu doar dueluri izolate.
- Meniul principal va permite alegerea modului si a lumii. In cariera se pastreaza aceleasi cinci sectiuni. Comunicarea online, invitatiile si administrarea sesiunii sunt contextuale.
- Separarea universurilor: salvarea offline nu devine stare competitiva autoritara. Eventualele meciuri amicale cu snapshot-uri importate sunt neclasate, intr-un spatiu izolat. Un club online se fondeaza ori se preia prin reguli validate de server, fara import de bani, atribute, trofee sau rezultate offline.

## 2. Baza verificata si golurile

Sursa: arhiva MF-Football-World-R24.1.3-Candidat.zip si cele patru documente din MFW-Basic-Architecture-v1.1-Docs.zip. Inspectie de sursa, nu executie de teste:

| Element | Ce avem | Ce trebuie sa permita noul contract |
|---|---|---|
| `js/r23-match.js` | Motor cu seed explicit si doua echipe; export CommonJS si browser | Executie headless, rezultat reproductibil, fara UI sau stocare |
| `js/r23-career.js` | `command(input,action)` cloneaza/valideaza; `USER='r23:club'`, selectia si tactica sunt centrate pe clubul unic | Manager si club distincte, context de actor si lume, mai multe planuri simultane, tranzactii validate |
| `setupMatch`/`finalizeRound` | Clubul USER joaca; celelalte echipe sunt simulate automat; runda finalizata local | Pregatirea ambelor cluburi, blocare planuri, finalizare de catre coordonator, exact un rezultat oficial |
| `marketSign` | Inlocuire locala pe acelasi post | O singura proprietate asupra jucatorului, tranzactie intre doua cluburi, fonduri si contracte atomice |
| `js/r23-slots.js`, `storage` | Sloturi locale si comparatie a valorii brute | Adaptor local si adaptor online distincte; revizii, conflict, confirmare, snapshot si recuperare |
| `pack/unpack` | Validare format si checksum | Separarea integritatii locale de autentificare; datele clientului nu sunt autoritare |

Nu refactorizam codul doar pentru a redenumi USER sau a adauga campuri nefolosite. Introducem limitele si testele odata cu incrementul care le foloseste. Identitatile si rezultatele existente raman neschimbate.

## 3. Arhitectura comuna

```
                  Interfata celor 5 sectiuni
                      intentii / vizualizari
                 Career Session (contract comun)
                  /                           \
     Local session adapter              Online session adapter
     coordonator local                  API autentificat
                  \\                      /   (viitor: server)
               MFW domain core (headless, versionat)
               identitati / timp / reguli / tranzactii
               Match / Squad / Market / Competition / Club
               AI / queries / fapte / validare
                  /                           \
        persistenta locala             persistenta autoritara
```

Diagrama reprezinta reutilizarea codului de domeniu in doua medii de executie, nu accesul clientului online la starea completa a serverului. In online, clientul trimite intentii si primeste doar datele permise. Serverul ruleaza nucleul si decide ce devine oficial. Un monolit modular este suficient initial; separarea in servicii apare numai daca masuratorile de incarcare o justifica.

### 3.1 Identitati si autoritate

- `worldId` delimiteaza universul. `managerId`, `clubId`, `playerId`, `staffId`, `competitionId`, `editionId`, `fixtureId` si `transactionId` nu se confunda. Referinta globala poate fi perechea `(worldId, entityId)`; nu cerem UUID peste tot.
- `careerId`/slotul local nu este cont. `accountId` este exclusiv identitate de autentificare online. Mandatul managerului la club are rol, perioada si permisiuni. In offline, adaptorul local furnizeaza actorul fondator implicit. ID-urile istorice se conserva in migrari.
- Un club are cel mult un manager principal activ in prima versiune online; AI sau delegatul actioneaza numai cand politica lumii permite. Administratorul lumii configureaza regulile, dar nu poate modifica arbitrar rezultate sau resurse in competitiile clasate. Drepturile administrative sunt separate si auditate.
- Separati starea reala, vizualizarile publice, informatiile managerului si secretele adversarului. Atributele mascate, planurile nepublicate, ofertele private si seed-ul viitor nu se trimit clientului online.

### 3.2 Contracte de comanda si query

Contract logic, numele finale se decid la implementare. R24.2A pastreaza API-ul vechi prin adaptor si teste de paritate.

```
Intent = { commandId, worldId, expectedRevision, type, payload }
Context = { actorId, permissions, worldId, rulesetVersion }
execute(state, intent, trustedContext) -> nextState, facts | error
query(state, request, trustedContext) -> authorizedView
Session.submit(intent) -> confirmedRevision, visibleChanges | error
Session.read(request) -> authorizedView, revision
```

Contextul online este obtinut din sesiunea autentificata, nu dintr-un actorId furnizat de client. In offline contextul este implicit. Comenzile vizeaza obiecte prin ID, nu pozitii in liste. Un retry cu acelasi commandId si acelasi continut returneaza efectul deja confirmat; reutilizarea cu alt continut se respinge. Reviziile si tranzactiile asigura preconditii, serializare sau conflict explicit. Nu impunem respingerea tuturor comenzilor independente pe o revizie globala: politica de concurenta poate fi rafinata pe agregate. Persistenta si jurnalul deduplicarii trebuie sa fie atomice pentru efectele oficiale. Esuarea nu avanseaza RNG, timp sau sold. Query-urile nu muta starea.

### 3.3 Timp comun, sincronizare si simulare

- Ceasul sportiv este independent de ceasul real. Offline avanseaza la decizia utilizatorului; online coordonatorul lumii avanseaza dupa reguli explicite: toti pregatiti, termen de runda sau combinatie. Serverul foloseste ora sa pentru termene, nu ora telefonului. Timpul real decide cand, nu cum se calculeaza meciul.
- Online asincron este prima optiune recomandata: planuri pregatite inainte de termen, blocare la start, meci rezolvat de server; managerii absenti pot folosi planul salvat sau AI autorizat. Nicio obligatie de conectare zilnica. Termenele sunt transparente, configurabile in ligi private. Reguli clare de pauza, abandon, revenire si preluare AI.
- Interventiile live ale ambilor manageri se adauga ulterior prin ferestre comune de decizie, blocare simultana si reguli de timeout; viteza conexiunii nu decide rezultatul. Meciurile rapide si cele detaliate folosesc acelasi motor, cu aceleasi intentii/seed/versiuni, daca nu exista interventii suplimentare.
- Seed-urile si ordinea comenzilor relevante sunt stabilite de autoritate. Reproducerea necesita date de intrare canonice, versiune motor/reguli/catalog, RNG si ordine de aplicare. Rezultatul oficial are fixtureId si nu se aplica de doua ori. Determinismul intre browser si server se verifica, nu se presupune.
- Catalog, scheme, reguli, protocol API si motor au versiuni distincte. Un meci inceput nu se recalculeaza dupa update; update-urile online se fac la granite convenite, clientul incompatibil nu poate emite comenzi oficiale. Citirea istoricului nu depinde de recalcularea cu regulile noi.

### 3.4 Piata, resurse si lume comuna

- Un jucator are o identitate si o apartenenta autoritara in lume. Transferul valideaza ambele cluburi, mandatul, fondurile, eligibilitatea, oferta si termenul; proprietatea, contractul, soldurile si faptele se confirma atomic. Doua acceptari concurente pentru acelasi jucator nu pot produce doua transferuri.
- Fiecare club are soldul sau unic; nu exista portofele locale care se pot copia online. Politicile anti-abuz pentru transferuri intre conturi, conturi multiple si aranjamente de rezultate sunt separate de AI sportiv. Evaluarile de piata se calibreaza pentru cluburi umane si AI.
- Competitiile si clasamentele se deriva din rezultate oficiale persistente, cu aceeasi eligibilitate si reguli esentiale pentru cluburi umane si AI. Granularitatea simularii lumii se fixeaza inaintea competitiei si nu inventeaza statistici; cluburile AI participante pot fi simulate la nivelul necesar echitatii.

### 3.5 Persistenta, securitate si operare online (viitor)

- Server autoritar, stocare tranzactionala, backup si restaurare testata, jurnal de comenzi/evenimente critice cu retentie definita. Nu cerem event sourcing integral, blockchain sau microservicii.
- Conexiune criptata, autentificare, autorizare la fiecare actiune, izolare intre lumi, validare schema/limite de intrare, rate limiting, protectie contra replay, revocarea accesului, monitorizarea abuzului. Un checksum sau RNG determinist nu reprezinta anti-cheat.
- Clientul poate pastra cache de citire si drafturi neconfirmate la deconectare. La revenire citeste revizia oficiala, revalideaza drafturile si afiseaza conflictul/termenul expirat; nu simuleaza offline rezultate online si nu afiseaza tranzactii neconfirmate drept finalizate.
- Backup/restore online mentine un istoric consecvent pentru toti participantii, nu permite rollback individual pentru rejucarea unui rezultat. Politici de operare, recuperare in caz de incident, monitorizare, latenta, consum, costuri si limite de incarcare se stabilesc prin probe.
- Conturi, consimtamant, minimizarea datelor personale, stergere/export date, politica de retentie, raportare si moderare daca exista comunicare intre jucatori. Mesajele nu contin date personale inutile. Cerintele legale/licentele si costurile sunt verificate inaintea lansarii online.

## 4. Ce construim acum si ce amanam

| In Basic, incepand cu R24.2A | Numai pentru lansarea multiplayer |
|---|---|
| Contract de executie headless, determinism si paritate | Backend gazduit si API public |
| Identitati separate, context local implicit, referinte scoped | Conturi, invitatii si autentificare |
| O singura cale de comanda/query, validare, conflicte | Autoritate server, sincronizare si persistenta tranzactionala online |
| Ceas sportiv explicit, rezultate unice si versiuni | Scheduler online, deadline si absente |
| Proprietate si transferuri atomice la introducerea pietei | Transferuri intre manageri reali si anti-abuz |
| Vizualizari separate de starea reala | Autorizare online si filtre de informatii private |
| Adaptor local testabil, export/restore si sloturi pastrate | Infrastructura, operare, backup server, moderare |

Nu introducem server, login, dependinte de internet, mesagerie reala, campuri goale sau doua motoare in patch-ul Basic. Nu schimbam ordinea funcionala R24.2A-R24.7 decat pentru dependinte explicite. Criteriile B41-B46 sunt gate-uri de pregatire si nu inseamna ca multiplayer este lansabil.

## 5. Parcurs online propus dupa Basic

1. Prototip headless cu doua cluburi/doi actori si un arbitru autoritar simulat; teste de izolare si concurenta. Fara publicare.
2. Pilot privat: 2-10 manageri invitati, cluburi AI completeaza liga, calendar asincron, cele 5 sectiuni, salvare server, reconnect si transferuri controlate. Numarul de manageri este tinta de pilot, nu capacitate masurata.
3. Ligi private persistente cu sezoane, promovare/retrogradare si cupe; reguli privind absenta, retragerea si preluarea clubului de AI. Testare cu acordul comunitatii.
4. Universuri publice si competitii intre manageri, inclusiv continentale/mondiale daca echilibrul, costul si capacitatea sunt validate. Lumea poate fi partitionata in universuri; nu promitem un server unic pentru toti.
5. Interventii simultane live, turnee, cooperare sau roluri multiple sunt extensii separate. Nu conditioneaza pilotul asincron.

Fiecare etapa necesita acceptanta proprietarului, testare de securitate si operare inaintea accesului public. Multiplayerul nu este o scuza pentru a amana stabilitatea offline sau a introduce pay-to-win.

## 6. Limite si decizii deschise

Alegem ulterior modelul de calendar online (ready/deadline/hibrid), numarul si dimensiunea lumilor, politica de intrare/iesire, interventiile live, costul gazduirii si eventualul model comercial. In aceasta etapa nu este ales un furnizor, nu exista backend, nu sunt garantate capacitati/latente, nu s-a publicat nimic. Inspectia confirma puncte bune pentru reutilizare, nu compatibilitate multiplayer demonstrata. Codul si salvarile R24.1.3 raman nemodificate.
