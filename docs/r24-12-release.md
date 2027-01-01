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
