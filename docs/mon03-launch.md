# MON-03 — Pregătirea produsului

Build `2.9.5-mon03-launch-rc1` · candidat TEST · bază `a73efe21b399b1b33dfcc2055e4558ed3323a8f2`.

## Livrare

1. World Studio: club AI nou prin înlocuirea unui loc eligibil din ligile inferioare înainte de debutul carierei (identitate, capital, rating orientativ, 22 jucători noi). Configurarea componenței ligilor prin schimbul a două cluburi AI din ligi inferioare diferite, cu regenerarea calendarului și cupei. Numărul echipelor, cheile interne, regulamentele și locurile europene rămân fixe. Nu este un editor de formate competiționale arbitrare. Mutarea directă a jucătorilor între loturi păstrează ID-ul, salariul și contractul, fără taxe, cu verificări de eligibilitate și acoperire; operațiunile sunt Sandbox, au previzualizare și folosesc circuitul de salvare și jurnalizare Studio.
2. PRO/ULTIMATE demo: 6 sloturi locale, 3 în FREE. Carierele suplimentare existente rămân accesibile și exportabile după resetarea ediției. Importul într-un slot suplimentar liber necesită PRO/ULTIMATE. Google Drive păstrează sloturile 1–3; 4–6 sunt locale. Nu există plăți sau licențe comerciale.
3. Tutorial în șase capitole cu linkuri către ecranele reale, valori din carieră, progres local pe dispozitiv și opțiune de ascundere/reluare; nu impune cumpărături sau meciuri. Nu acordă bonusuri.
4. Panou recorduri bazat pe jurnalul existent, distinct pentru Sandbox; obiective noi pentru 50 și 100 de sezoane. Datele istorice lipsă rămân marcate drept necunoscute. Recordurile și realizările deja obținute se păstrează.
5. Navigare Club HQ extinsă cu tutorial, recorduri și suport; carduri responsive. Identitate MF originală, iconuri 192/512/maskable/Apple, ecran de pornire cu acces la magazin demo, versiune și suport. Service worker regenerat (25 resurse). Prezentarea este Early Access TEST.
6. Suport: versiune exactă din HTML, conexiune, stare salvare, ediție demo, raport de diagnostic și export de backup separat. Nicio încărcare automată a salvării; utilizatorul este avertizat înaintea partajării unui backup.

## Verificări efectuate în această etapă

- 167/167 verificări statice, inclusiv protecția `index1.0.html` și `js/drive-config.js`, inventarul PWA și sintaxa.
- `npm run test:launch`: 3/3 teste, inclusiv planuri reale Studio în motorul Node VM (România, Accesibil, seed 2917), creare club, calendar și cupă după schimbul ligilor, mutări în/din lotul utilizatorului, integritate salvare/codec, sloturi FREE/PRO, un pas real de simulare după modificări, praguri 50/100 verificate prin contoare sintetice. Testul de recorduri nu simulează 100 sezoane.
- `npm run test:studio`: 10/10; `npm run test:hq`: 8/8; `npm run test:lw32`: 22/22 LW31 + 5/5 LW32.
- Chromium cu DOM real, carieră sintetică România, seed 2917, codec real și stocare simulată: apariția celor șase sloturi, intrare în configurarea slotului 4, tutorial fără schimbarea stării, recorduri și suport, confirmare și anulare creare club, schimb între ligi, transfer, redeschiderea slotului 4 în FREE, verificarea versiunii din raport și butonul backup, lățimi ghid 320/390/768/1536 px. Prima probă extinsă a atins limita de timp după crearea clubului; proba separată pentru schimbul ligilor, transfer și acces FREE a trecut fără erori JavaScript. Nu este validarea IndexedDB, Service Worker sau Google Drive reale.
- Motorul sportiv/economic nu a fost recalibrat; modificările engine.js privesc sloturile și obiectivele de durată, nu calculele meciurilor, finanțelor, AI sau competițiilor. Editorul poate modifica explicit datele universului Sandbox.

## Verificări la instalarea în Cloud

- Au trecut verificările statice (167/167), suita unitară completă și simularea unui sezon în România, Anglia și Canada, cu seed `2917`.
- În Chromium, după activarea PRO demo, am creat o carieră în slotul 4. La reîncărcare offline a revenit ediția FREE, iar cariera a fost redeschisă din IndexedDB și exportată local în format gzip. Proba include tutorialul, recordurile, pagina de suport și identificatorul versiunii.
- Verificările pentru ramura de test au rulat în Cloud. Workflow-ul GitHub rulează la pull request către `main`. Validarea pe dispozitive fizice și cu Google Drive real rămâne separată.

## În afara acestei livrări

QA-FINAL, testul integral de anduranță al versiunii finale, validare pe dispozitive fizice, CI pe GitHub, validarea Google Drive, auditul tuturor butoanelor și optimizarea integrală, publicarea și comercializarea rămân etape separate. Nu sunt implementate extinderea numărului de echipe, ligi noi sau formate arbitrare, nici sincronizarea sloturilor 4–6. Pachetul se aplică pe TEST, nu pe main. Instalarea în Cloud folosește ramura de test.
