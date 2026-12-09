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
