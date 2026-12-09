# Manager Football World — R24.1.3

**Start small. Dream big.** O singura destinatie pentru fiecare tip de informatie; mai putina repetitie, mai mult fotbal.

## Modificari de interfata

- Club afiseaza palmaresul (victorii, promovari, titluri/cupe) si bugetul clubului. Identitatea managerului si a clubului apare deja in antetul comun, deci nu se repeta in card. Nu mai exista ecranul de administrare a carierei in Club. Exportul rapid din cariera ramane disponibil.
- Manage career / Administreaza cariera se deschide exclusiv din cardul slotului din meniul principal, intr-un ecran dedicat, fara cele cinci taburi sportive. Exportul, restartul confirmat, stergerea confirmata si izolarea sloturilor sunt pastrate. Restartul confirmat porneste cariera din nou; anularea nu scrie date.
- Your journey / Drumul tau apare numai in Match, in pregatirea etapei si dupa raportul meciului. Nu este repetat in Club. La final de sezon, Match afiseaza bilantul si actiunile relevante, fara cardul duplicat sau istoric repetat.
- Competition pastreaza clasamentul, calificarea/tabloul international si istoricul campionatelor si rezultatele internationale, inclusiv marcatorii. Nu se pierde nicio informatie din salvare. Panoul de turneu activ ramane disponibil la meciurile internationale pentru context.
- Language, Currency, Interface theme raman exclusiv in meniul principal; Main menu permite reluarea carierei cu preferintele alese. Classic Mode R22 ramane ascuns in interfata standard.
- Motorul sportiv, economia, competitiile, cheile si formatul salvarilor, R22 si configuratia Drive nu se modifica. Nu este necesara migrare. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.3`; inventarul PWA regenerat.

## Baza si verificari

Baza exacta: `MF-Football-World-R24.1.2-Candidat.zip`, SHA-256 `f7df898c4f3313e81dce8cb2fef869c7f0ab4bdc44a6d3fe236e13833184f84d`.

- Static: 347/347.
- R23/R24: 105/105; offline/localizare/codec: 16/16. Aceste suite au fost rulate pe patch-ul de interfata inaintea ultimei ajustari pur vizuale a cardului Club; niciun modul testat de motor nu a fost modificat ulterior.
- Chromium izolat: raport final cu 21 probe PASS, 0 erori de pagina. Patru latimi (320/390/768/1440), RO/EN, pozitionarea unica a informatiilor, administrare separata, export/restaurare exacta, restart/delete, blocaje de scriere, istoric de sezon si cupa. O executie extinsa a atins limita inainte de ultimul test; scriptul a fost ajustat pentru importul fixture-ului fara deschiderea unui browser suplimentar. Raportul rerularii contine toate cele 21 verificari fara erori, dar wrapperul de executie a raportat timeout, deci nu se declara un exit code final confirmat.
- Actualizare simulata R24.1.2 -> R24.1.3: 8/8 probe raportate (inclusiv fallback si resurse exacte). Testul real PWA din `tests/pwa.test.mjs` a fost adaptat la administrarea din meniul principal, dar nu a fost rulat aici.

Dovezi: `docs/r2413-qa/`. Chromium a utilizat resurse injectate, stocare simulata, CSP eliminat pentru fixture, fara module reale Drive. Testarea pe telefon, HTTP/PWA real, Node 24, CI, migrarile istorice si Drive real raman restante. Nu s-a rulat integral `npm test`. Nicio publicare.

## Continuare

R24.2: roluri individuale si opozitie tactica. Pastreaza interfața sportiva concentrata: setari si administrare din meniul principal, Match pentru meci si obiectivul curent, Squad pentru lot, Market pentru recrutare, Competition pentru clasamente si istoric, Club pentru palmares si buget. Exporta carierele inainte de actualizare si valideaza candidatul pe dispozitiv real inainte de publicare.
