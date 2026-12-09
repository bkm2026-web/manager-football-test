# R24.4 — Market Basic (candidat, nepublicat)

Baza exacta: R24.3B, SHA-256 `6c5b6844ecc5339b3a77520f0b55b9d5d15a083ffbb96b5f740a4b4a97643ef7`.
Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.4`. Format nou `mf-r24.4`.

## Functionalitate si reguli
- `js/r24-market.js`: modul headless, proprietate persistenta pe ID, lista de liberi, fonduri AI, watchlist si registru de tranzactii. `r24-core.js` valideaza comenzi; UI nu aplica tranzactii direct.
- Cumparare din divizia activa: jucatorul AI intra in lotul utilizatorului, cel inlocuit pe acelasi post devine liber, AI primeste un liber pe postul respectiv. Vanzare catre AI interesat si solvabil, cu inlocuitor liber ales de utilizator. Semnare libera fara taxa; jucatorul inlocuit devine liber. Expirarile ajung in lista de liberi; identitatile si statisticile istorice sunt conservate.
- Imprumut reciproc pe acelasi post pana la rollover, taxa 10% din valoare, revenirea ambelor identitati, fara prelungire a contractului imprumutat. Lot fix 18, maximum 8 tranzactii per fereastra (primele 3 si cele 3 runde de la mijlocul sezonului), un jucator implicat o singura data per sezon; fara tranzactii in timpul meciului sau cupei. Watchlist maximum 32, scouting si consultare oricand.
- Valoare provizorie `max(1000,(ability-10)*300)` EUR, pret vanzare 70%, taxa imprumut 10%. Rezerva operationala de 1500 EUR neschimbata. Debit/credit contraparti in aceeasi comanda; sold AI pentru transferuri, nu buget complet. Fonduri initiale AI in functie de rating, grant anual determinist 25% din nivelul initial. Nu exista inca piata globala, tranzactii autonome AI-AI, salarii/venituri complete AI sau multiplayer.
- Market: cluburi, liberi, vanzari, watchlist, istoric; filtre pe post si profiluri cu potential estimat, atribute, contract si salariu. Club afiseaza operatiunile financiare; Squad marcheaza imprumuturile. Nu se introduc taburi principale noi.
- Decizie provizorie de design: in carierele Market Basic, indisponibilitatile (inclusiv accidentarile) se reseteaza la rollover pentru a evita blocarea lotului fix la revenirea imprumuturilor. De revizuit odata cu eligibilitatea si loturile flexibile. Regulile vechi sunt neschimbate.

## Compatibilitate
UI activeaza Market la fondarea unei cariere noi; carierele existente cu Squad Basic il activeaza explicit numai la inceput curat de sezon, runda 0, stare ready, fara recrutari in sezon sau cupa activa. Export de backup inainte. Versiunile precedente nu citesc mf-r24.4. Restart pastreaza regulile. Fisierele protejate legacy, Drive, stabilitate si codec comparate byte cu baza unde exista. Nu se modifica repository-ul live.

## Validare
- Static 395/395; regresie motor/fundatie/finance/squad 158/158; Market 16/16; extra 16/16. Total 190 teste unitare distincte.
- Chromium izolat 16/16, fara erori de pagina, viewport 390px. Click-uri reale, stocare simulata, retry dupa esec, activare si izolare slot, comparare Node/browser. Nu este PWA reala, nu valideaza CSP, Drive, cloud sau stability.
- Upgrade service worker 8/8 in VM cu fisiere reale si CacheStorage/fetch simulate.
- 9 sezoane naturale AND/GIB/ARG, 589 comenzi, 884 rezultate domestice, 36 tranzactii (9 din fiecare tip), 9 reveniri de imprumut. Identitati unice si reconciliere financiara. Fara calificari internationale naturale in aceste rulari; test separat controlat cu cupa Elite si jucator transferat.
- Paritate R24.3B: 110 comenzi, 144 rezultate, 2 sezoane fara activare Market, salvare identica byte.
- Node 22.16.0. CI integral Node24, PWA HTTP/HTTPS, telefon si Drive reale restante. Loguri in `docs/r244-qa/`.

## Urmatorul increment
R24.5 Competition Basic: calendar integrat, cupe interne, univers AI persistent, reguli de eligibilitate si extensie a loturilor fara regresii. Apoi R24.6 Club si R24.7 Integration. Nu se aprofundeaza niciun domeniu inainte de completarea Basic. Nicio publicare fara acceptanta.
