# MFW Basic Acceptance 1.2 — Multiplayer readiness si gate online

Completeaza B01-B40. Cele sase criterii B41-B46 sunt cerinte ale arhitecturii Basic (testate la momentul incrementului relevant); cele 12 criterii O01-O12 sunt distincte, obligatorii pentru pilot/lansare online, nu pentru livrarea single-player. Nu sunt teste executate in acest audit.

## A. Basic: contracte pregatite pentru extindere

| ID | Scenariu | Rezultat obligatoriu |
|---|---|---|
| B41 | Executarea aceluiasi scenariu headless in Node si browser, cu aceleasi date, seed, ordine si versiuni | Rezultate/fapte identice semantic; fara DOM, retea, ora reala ori preferinte necesare nucleului; paritate cu versiunea precedenta la refactorizare |
| B42 | Doua lumi cu acelasi ID local si doi manageri cu cluburi distincte intr-un fixture de test | Identitati scoped, actor/club distinct; contextul limiteaza actiunile; API-ul vechi ramane compatibil; fara modificare a ID-urilor istorice |
| B43 | Comanda valida, repetata, invalida, conflict de revizie si esec de persistenta | Preconditii explicite; efect aplicat o singura data prin calea de commit; eroare fara efect partial, RNG sau timp avansat; readback/rollback local testat |
| B44 | Meci cu doua planuri pregatite independent si calendar comun, finalizare repetata | Acestea sunt parametri expliciti; rezultatul oficial se aplica o singura data; ordinea este determinista; ceasul sportiv nu depinde de ceasul real |
| B45 | Query public, query al managerului, query al altui actor; apoi schimbare a preferintelor | Vizualizarile se separa de starea autoritara; datele rezervate nu apar in view-ul nepermis din fixture; query-urile nu muta starea. Aceasta nu este o garantie de secretizare a salvarilor locale |
| B46 | Toate traseele locale, offline complet, export/import, restart, sloturi si update | Fara cont sau server obligatoriu; salvari istorice citite; formatul nou doar daca necesar, migrare explicita si original recuperabil; fara import competitiv automat |

B42/B44 se probeaza minimal cu fixture/adaptor de test; nu implica existenta unei ligi multiplayer in Basic. B43 se verifica conform tranzactiilor locale disponibile; o comparatie localStorage nu demonstreaza atomicitate distribuita.

## B. Gate multiplayer — numai inaintea pilotului/lansarii online

| ID | Scenariu | Rezultat obligatoriu |
|---|---|---|
| O01 | Login, revocare, actor falsificat si actiune asupra altui club/unei alte lumi | Serverul deriva autoritatea din sesiune, verifica rolul si scope-ul la fiecare actiune; accesul nepermis nu produce efect |
| O02 | Client modificat, upload de salvare offline, rezultat sau bani falsi, cereri invalide | Starea oficiala deriva exclusiv din comenzi validate pe server; nicio importare de resurse offline in competitie |
| O03 | Doua comenzi simultane, retry dupa timeout, restart server | Preconditii si deduplicare persistente; rezultat unic si reconciliere; conflict explicat; commandId cu alt payload respins |
| O04 | Doi cumparatori pentru acelasi jucator, plata si esec la commit | Cel mult o mutare eligibila; contracte, solduri si proprietate atomice; niciun debit/credit dublu |
| O05 | Ambii manageri pregatiti, unul absent, termen expirat, client cu ora gresita | Un singur rezultat autoritar; termen controlat de server; fallback conform politicii anuntate; planuri blocate echitabil |
| O06 | Pierdere conexiune, draft vechi, reconnect pe alt dispozitiv | Vizualizare actualizata la revizia oficiala; drafturile se revalideaza; nicio confirmare falsa sau replay neautorizat |
| O07 | Inspectarea raspunsurilor, erorilor si evenimentelor pentru adversar si spectator | Nu sunt expuse atribute mascate, seed viitor, planuri nepublicate, oferte private sau date din alte lumi |
| O08 | Upgrade cu meci in curs, client incompatibil si reluare din snapshot | Versiuni negociate, rezultat/meci existent conservat; comenzi incompatibile respinse sigur; istoricul ramane citibil |
| O09 | Multi-sezon: manageri intra/ies, AI preia, promovari si cupe | Mandate, loturi, identitati, rezultate si calificari persistente; nicio blocare permanenta a lumii din cauza unui absent |
| O10 | Testare de securitate, abuz, limitare trafic, conturi multiple si transferuri suspecte | Controale testate, actiuni administrative auditate, procedura de raportare/contestare, protectia datelor si limite documentate |
| O11 | Incident server, pierdere partiala de date, restore si test de incarcare | Backup recuperabil, deduplicare si istoric coerent dupa restore; bugete de latenta/capacitate/cost masurate si acceptate inaintea extinderii |
| O12 | Pilot cu manageri reali, 5 sectiuni, mai multe sezoane si offline separat | Acceptanta produsului, fair play evaluat, feedback voluntar; experienta offline nemodificata. Lansarea publica necesita aprobare distincta |

Daca se adauga interventii live, se adauga o proba specifica de sincronizare simultana si timeout inaintea activarii acelei functii. O10 nu promite eliminarea tuturor formelor de frauda; O11 nu stabileste capacitati fictive. Pragurile si politica de moderare se decid inaintea pilotului real.
