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
