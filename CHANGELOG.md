# R24.13.2 - Campus 3D Visual

Candidat nepublicat, baza integrala R24.13.1 SHA-256 `7da897ed652f8f48831da340c1c696280419a4c458a19424c4c92e536754fb97`.

Interventie grafica punctuala inainte de R25 Advanced: inlocuit desenul SVG schematic din Campus MFW cu o ilustratie originala generata, stil 3D izometric, salvata local in `assets/mfw-campus-3d.webp` (1672x941, 637022 bytes). Aceeasi resursa este folosita pentru preview-ul desktop din Club (decupat ca banner) si pentru vederea completa din Campus. Imaginea completa este afisata proportional, fara decupare, iar cele patru butoane de facilitati sunt alaturate in zona de informatii si comenzi cu scroll intern. Etichetele, nivelurile, capacitatea, preturile si investitiile reale raman furnizate de motor. Imaginea este ilustrativa, nu se schimba cu nivelul facilitatilor si nu reprezinta capacitatea exacta. Nu este un motor 3D, nu se adauga mecanici sau servicii externe. Toate temele, RO/EN, landscape obligatoriu, motor, economie si salvare sunt pastrate.

## Verificari efectuate
- Static: 4/4 grupe trecute; 63 resurse cu digesturi PWA (inclusiv noua imagine).
- Chromium 144 local izolat, Compact Manager / RO, 732x292, 844x390, 1366x768: decodare imagine WebP, incadrare, patru carduri de facilitati deschise/inchise la fiecare dimensiune (12 probe), salvare identica in toate cazurile, zero erori JS. Preview desktop verificat. Capturi inspectate. Dovezi in `docs/r24-13-2-qa/`.
- `python3 scripts/check-r24-13-2-campus-browser.py . /tmp/mfw-campus/report.json`
- Niciun fisier al motorului, economiei, stocarii sau orientarilor nu este schimbat. Nu se repeta suitele istorice sau simularile sportive pentru un patch vizual.

Limite: probe sintetice, asset-uri locale injectate si retea blocata; fara proba pe telefon fizic sau instalare PWA. Nu s-au reverificat toate temele pentru aceasta schimbare. Nu s-a executat o investitie noua, fiind neschimbata mecanica. Pachet integral cu documentatia istorica. R25 este aprobat ca directie, dar implementarea Advanced nu face parte din acest patch. Nu se publica fara acord explicit.

---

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

---

# Manager Football World — R24.13 Basic Visual Edition

**Candidat nepublicat.** Bază integrală: `MF-Football-World-R24.12.1-Repo-Complet.zip`, SHA-256 `c061c416a77defc696eb53a2625e28bce6d490711ff0c019f17a28ac0cfd1ad4` (1.590 fișiere). Obiectiv: așezare coerentă a carierei Basic, în primul rând pe telefon în landscape; Advanced rămâne în așteptare.

## Interfața implementată

- **Acasă:** compoziție diferită după spațiul real disponibil. Pe landscape scund, meciul ocupă partea stângă, prioritățile și rezumatele Clasament, Finanțe, Lot sunt în dreapta. Pe desktop există un panou principal, priorități și trei rezumate cu date suplimentare reale. Acțiunile și informațiile detaliate sunt accesibile la cerere. Scorul din raport rămâne cel efectiv disputat.
- **Identitate:** antet universal și meniu retractabil păstrate. Compact Manager folosește un aspect navy/verde în carieră. Restul celor șapte palete păstrează culorile proprii și adoptă regulile comune de compoziție. Meniul de start, preferințele globale, sigla și editorul clubului nu sunt refăcute în această etapă.
- **Lot/Piață:** liste cu rânduri uniforme, coloane aliniate, indicatori de post și OVR, energie individuală vizualizată în Lot. Sortările și datele R24.12.1 sunt păstrate. În Piață, categoria, filtrele, analiza și accesul la buget/reguli sunt în aceeași bară la landscape scund; soldul este în antet. Explicația comparației OVR rămâne în listă. Informația completă a bugetului rămâne în dialog.
- **Profil:** deschidere pe întreaga suprafață, identitate și stare în stânga, sumar și taburi în dreapta; fără panou permanent lângă listă. Datele, taburile și acțiunile provin din starea curentă.
- **Tactică:** teren cu marcaje mai simple. Atingerea titularului afișează alternativele eligibile pentru acel post, cu OVR și energie, distingând rezervele de schimburile între titulari. Alegerea folosește comanda existentă. Lista se deschide la începutul alternativelor; revenirea la toți titularii păstrează controlul original. Nu se introduc poziții, formule sau reguli noi.
- **Meci:** fundalul local existent al stadionului, scor și comenzi separate, informațiile reale despre meci. **Finanțe:** spațiu complet pentru sold, scadență, total și explicația acoperirii, în paralel cu registrul recent. Rezerva rămâne opțională.
- **Competiții, Club/Campus, Mesaje:** structura funcțională R24.12.1 păstrată, cu stil comun și acces la detaliile existente. Nu sunt rescrise integral aceste fluxuri. Campusul rămâne 2D; nu au fost introduse imagini demonstrative cu funcții inexistente.

## Domeniu tehnic și conservare

Schimbările runtime sunt limitate la `js/r23-manager-ui.js`, `css/r23-manager.css`, actualizarea versiunii în `index.html`, `start.html`, manifest și inventarul `sw.js`. Toate celelalte module JS, resursele, catalogul și formatul/cheile salvărilor sunt identice cu baza. Nu se introduc monede premium, U19, personal individual, statistici inexistente sau funcții Advanced. Nu se publică și nu se modifică repository-ul remote.

## Verificări

- `npm test`: 86/86 teste Basic și 4/4 grupe statice trecute. După ultimele ajustări strict vizuale/de focus, verificările statice și proba browser au fost reluate.
- `npm run test:ui-info`: 8/8 probe Acasă/Finanțe, 9/9 Lot/Piață pe implementarea integrată; ultimele ajustări de layout/focus nu schimbă proiecțiile.
- Chromium 144, local, headless: 8 grupuri de sarcini, 80 măsurători geometrice, zero erori JS. Opt secțiuni la 732×292, 844×390, 1366×768 și 640×360; Acasă, Lot, Finanțe în opt teme, RO/EN, la 732×292; probă portrait Lot. Navigare contextuală, scor efectiv, scadență, sortări, profiluri, trei schimbări consecutive de XI și selecție directă din alternative, fără scrieri la navigare/citire. Capturile sunt realizate în aplicația executată, cu cariere sintetice.
- PWA: 62 digesturi actualizate și verificate static. Nicio suită istorică redundantă și nicio simulare nouă de sezon; motorul este neschimbat.

## Limite

Probele Chromium folosesc documentul și resursele locale injectate, stocare sintetică, rețea blocată; nu includ instalarea PWA, Drive/OAuth sau sincronizarea cloud. Geometria nu certifică toate dialogurile și combinațiile de teme și nici calitatea percepută pe telefon fizic. Zonele de listă, alternative tactice și detalii lungi au scroll intern. Capturile desktop și landscape sunt dovezi de implementare, nu o aprobare vizuală a proprietarului. Iterația păstrează părți din structura UI anterioară; nu este o rescriere integrală a front-endului. Advanced rămâne separat.

---

# Manager Football World — R24.12.1

## Basic: informație clară și așezare în landscape

**Candidat nepublicat, 10 decembrie 2026.** Corecțiile de prezentare sunt implementate, iar verificările funcționale locale au trecut. Verificarea într-un browser a noii așezări este **blocată în acest mediu**; această livrare nu declară aprobarea vizuală a interfeței.

Bază: arhiva exactă `MF-Football-World-R24.12-Candidat.zip`, SHA-256 `d85f11873a9ae0848e2b906ab83e49654123688a15b696731c68d3df041113d5`.

Intervenția închide problemele identificate în auditul Basic care țin de informația existentă, navigarea către ea și prezentarea ei. Datele afișate provin din cariera curentă și din regulile existente. Advanced rămâne în așteptare.

## 1. Acasă: meci, priorități, trei rezumate

Ecranul principal este organizat în jurul meciului și al lucrurilor de urmărit acum. În landscape, cele două ocupă zona principală, iar dedesubt se află trei obiecte: **Clasament și rezultate**, **Finanțe**, **Lot**. Acestea arată o informație concretă înainte de deschidere: poziția și punctele, soldul, respectiv jucătorii disponibili. Rezultatele recente și obiectivul sezonului sunt păstrate în detaliile clasamentului.

Prioritățile sunt vizibile direct. La înălțime foarte mică, interfața afișează primele două; toate rămân accesibile prin „Toate informările”. Se păstrează ordinea de prioritate existentă: restanțe și scadență, contracte, indisponibilități, sponsor, piață, cupă. Fiecare informare deschide destinația relevantă.

Am corectat rezumatul după meci: în faza de raport, adversarul și scorul se citesc din meciul disputat. Funcția care oferă următoarea partidă indică deja următoarea etapă, de aceea nu era potrivită pentru rezultatul tocmai încheiat. Scorul rămâne cu echipa utilizatorului prima, inclusiv în deplasare. După continuarea etapei, interfața revine la următorul adversar și la „VS”.

Acțiunea principală din antet explică acum destinația: „Pregătește meciul”, „Reia meciul”, „Vezi rezultatul”, „Vezi bilanțul” sau „Vezi etapa”, după context. Acțiunea deschide secțiunea Meci; timpul avansează prin comenzile existente din acea secțiune.

## 2. Lot și profil: coloanele explică sortarea

Jucătorii rămân în listă, cu profil pe toată suprafața. Rândurile folosesc metadate provenite din datele carierei pentru nume, post, vârstă, OVR, energie, contract și statut. Citirea valorilor principale nu mai depinde de extragerea textului formatat din interiorul profilului.

La sortarea după contract, lista arată **sezonul expirării și salariul la 30 de zile**, astfel încât ordinea să poată fi înțeleasă. Filtrele includ contractele permanente scadente, împrumutații din lot și indisponibilii. Un împrumut care se termină nu este prezentat drept contract propriu de prelungit.

Prima vedere a profilului conține disponibilitatea pentru competiția curentă și motivul restricției, energia individuală, forma, moralul, aparițiile/golurile/minutele din campionat, contractul, salariul și pregătirea. O sancțiune în așteptare este distinctă de indisponibilitatea activă. Atributele și comenzile de antrenament/contract rămân în taburile lor.

Numele accesibil al rândului include valorile și statutul relevante, nu doar numele jucătorului. Lista își păstrează mecanismul de revenire și scroll intern, iar controalele originale de contract, ofertă și selecție sunt menținute în context.

## 3. Piață: câștigul OVR are un reper declarat

Când lista este ordonată după câștig, coloana **Δ OVR** este vizibilă. Nota listei explică reperul: titularul din primul XI de campionat cu cel mai mic OVR pe același post. Același reper este folosit la ordonare și în valoarea afișată.

Oferta păstrează comparația cu jucătorul ales pentru tranzacție. Alegerea altui jucător de schimb sau a altei durate contractuale nu schimbă pe ascuns reperul sortării. Se păstrează selecțiile ofertei și durata aleasă.

Rapoartele de scouting arată data sportivă și vechimea lor. Deschid oferta actuală dacă aceasta există sau profilul din lot dacă jucătorul a fost semnat. Când nu există ofertă actuală, situația este explicată.

## 4. Finanțe: soldul și următoarea plată sunt în prima vedere

Pagina principală arată soldul disponibil, data următoarei scadențe, venitul periodic și **totalul de achitat**, inclusiv restanțele. Dacă soldul actual și venitul periodic nu acoperă totalul, este afișată suma lipsă. Rezumatul nu include încasări ipotetice din bilete sau transferuri.

Registrul recent are spațiu propriu, cu data în format sezon/zi și semnul sumei. Veniturile și plățile efective ale sezonului sunt separate de obligațiile viitoare.

Cardul „Scadență, costuri și rezervă” descompune suma în costuri operaționale, salarii, restanțe operaționale și salarii restante. Explicația precizează că **1.500 EUR reprezintă costul operațional la fiecare 30 de zile sportive**, la care se adaugă salariile.

**Rezerva recomandată rămâne opțională.** Ea însumează următoarele costuri și restanțele, fără să blocheze bani sau să reducă soldul disponibil. Politica economică existentă se păstrează: venitul periodic intră înaintea plăților, iar sumele neacoperite rămân datorii. Această livrare clarifică prezentarea regulii; nu o modifică.

Informarea de pe Acasă distinge suma lipsă de totalul obligațiilor. Dacă există restanțe operaționale, dar următoarea scadență este deja acoperită, informarea arată restanțele, fără să sugereze un deficit inexistent.

## 5. Informări, calendar și legături directe

Datele folosesc același format: **S2 · Ziua 1** / **S2 · Day 1**. Conversia folosește durata sezonului din motor. Sunt acoperite calendarul, informările, rapoartele și operațiunile financiare. Zilele sportive nu sunt prezentate drept date din calendarul real.

Destinațiile informărilor sunt concrete:

| Subiect | Destinație |
|---|---|
| Scadență sau restanțe | Finanțe, cu focalizare pe următoarea scadență |
| Contracte scadente | Lotul filtrat la contractele proprii care expiră |
| Accidentare sau suspendare | Profilul jucătorului indicat |
| Jucător neînscris | Lista competiției relevante și rândul jucătorului |
| Sponsor | Cardul Sponsori |
| Raport scouting | Oferta actuală sau profilul actual |
| Tranzacție / plecare | Înregistrarea tranzacției, când există |
| Rezultat de cupă | Competiția curentă sau înregistrarea păstrată în istoric |

Calendarul separă **contractele permanente de prelungit**, **împrumutații care pleacă** și **jucătorii care revin**. Un împrumut reciproc contribuie corect la ambele sensuri.

Mesajele istorice își păstrează situația și data de la înregistrare. Starea actuală a jucătorului este prezentată separat: un mesaj vechi despre o accidentare nu devine o afirmație că jucătorul este încă accidentat. Un jucător plecat nu duce la un profil inexistent. Numărul mesajelor necitite continuă să reprezinte lectura mesajelor, nu numărul problemelor nerezolvate.

## 6. Tactică, meci și Campus

În Tactică se păstrează tabul ales, postul selectat pe teren, poziția de scroll din tab și controlul activ după o schimbare a formației sau a unui titular. Contextul este temporar, separat pe carieră și competiție. Este curățat la închiderea/deschiderea carierei. Se folosesc în continuare selecțiile și comenzile originale.

Lângă tabela meciului apar șuturile, șuturile pe poartă și ultimul moment relevant disponibil. Raportul complet, evenimentele și contribuțiile individuale rămân accesibile în detalii. Valorile sunt cele ale simulării curente.

La Campus, etichetele facilităților sunt așezate în afara desenului. Fiecare obiect deschide propriul card. Nivelul actual și următorul nivel sunt prezentate explicit, împreună cu prețul și efectul deja prevăzut de motor. Situația de sold insuficient este explicată. Stafful și sponsorizarea își păstrează acțiunile existente.

## 7. Așezare și limitele verificării vizuale

Blocul final de stiluri pentru Acasă, Tactică, Campus și Finanțe a fost reorganizat într-o implementare comună. Pragurile de lățime pentru landscape sunt aliniate la 640/639 px; pragurile de înălțime sunt tratate separat. Profilurile și detaliile păstrează întreaga suprafață, iar listele lungi folosesc scroll intern.

Ținta rămâne o singură suprafață principală în landscape, cu informație secundară la cerere și spațiu mai generos pe desktop. Cele opt teme, RO/EN și modul portrait existent sunt păstrate în cod.

**Această țintă nu este declarată validată vizual în R24.12.1.** În mediul curent lipsește executabilul Chromium. Încercarea de instalare din sursa oficială a primit HTTP 403. Revizuirea automată a refuzat alternativa de deschidere a proiectului local în browserul cloud, deoarece ar transmite codul privat către un serviciu extern fără acord explicit. Acțiunea nu a fost ocolită.

Prin urmare, nu există capturi noi și nu sunt declarate măsurători noi de geometrie, contrast, ținte tactile sau focus. Capturile și rapoartele din livrările R24.12 anterioare sunt dovezi istorice, nu verificări pentru R24.12.1. Scriptul focalizat pentru noua versiune este pregătit pentru un mediu cu Chromium.

## 8. Verificări executate pe versiunea integrată

| Verificare | Rezultat și limită |
|---|---|
| `npm test` | **86/86 teste trecute**, 0 eșecuri; include cele 5 teste noi de contexte și date |
| Control static esențial | **4/4 grupe trecute**: pornire, resurse, sintaxă, cache |
| Proiecții Acasă / Finanțe | **8/8 probe trecute**, folosind funcțiile exacte și date ale motorului, în RO/EN |
| Proiecții Lot / Piață | **9/9 probe trecute**, inclusiv contracte, comparații, selecții și împrumuturi |
| Păstrarea datelor la randare | Zero scrieri localStorage în probele țintite; octeții salvării sunt păstrați |
| Integritatea bazei | **14 fișiere de motor, economie, catalog, stocare și configurare Drive identice** cu R24.12 |
| Cache PWA | **62 digesturi regenerate și verificate static**; nu reprezintă probă de instalare PWA |
| Browser | **BLOCKED — 0 probe UI executate** pe noua versiune |

Probe relevante: rezultat real acasă și în deplasare, trecere de la raport la pregătirea următoarei etape, scadență acoperită, sold zero cu lipsă de 774 EUR, descompunerea restanțelor, contract permanent separat de împrumut reciproc, raport scouting înainte și după semnarea jucătorului. Cazul financiar cu două restanțe folosește explicit o proiecție sintetică pentru verificarea randării; nu este prezentat drept o carieră jucată.

Nu s-a repetat simularea completă a unui sezon pentru această schimbare de prezentare. Probele Acasă folosesc trei partide reale ale motorului. Node v24.22.3 este versiunea disponibilă în acest mediu de verificare; nu a fost introdusă o cerință nouă de Node 24 în proiect.

## 9. Pentru continuarea verificării

Cu Python Playwright și un executabil Chromium disponibile:

```sh
npm run test:browser
```

Variabila `MF_CHROMIUM` poate indica executabilul. Proba pregătită verifică rute contextuale, scor, scadență, profiluri, comparații, schimbări tactice repetate și dimensiunile landscape/desktop relevante. Ea folosește date sintetice și resurse locale injectate; nu certifică telefonul fizic, instalarea PWA sau sincronizarea Drive.

Probe locale de informație, fără browser:

```sh
npm run test:ui-info
```

Dovezile acestei livrări sunt în `docs/r24-12-1-qa/`. Arhiva include întregul cod al aplicației, toate resursele, scripturile, testele și documentația text. Capturile și rapoartele voluminoase ale versiunilor istorice nu sunt duplicate în acest pachet; sunt păstrate dovezile curente R24.12.1. Codul livrat nu este publicat și nu include sisteme Advanced.


---

## Istoric al livrărilor anterioare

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

---

# R24.11.4 — Landscape Native Design

Candidat nepublicat, 10 decembrie 2026. Baza R24.11.3: SHA-256 `7bbc3887308b2b698b0e2ba92e3fd65152a0c761fff1d079bb64f091cf3f233c`.

## Modificari

- Lot si Piata: lista unica de randuri interactive, antet de tabel fix, coloane aliniate, fara carduri individuale sau buton Details redundant. Filtre si sortare compacte, scroll intern al listei. Profilurile folosesc intreaga suprafata, identitatea in stanga si taburile in dreapta; comenzile existente raman in context. Revenirea pastreaza pozitia listei.
- Meci: tabela si echipele in stanga, comenzile in dreapta; aceeasi separare pentru live, pauza si rezultat. Pregatirea, adversarul, tacticile si statisticile se acceseaza contextual. Nu se modifica simularea.
- Competitii: clasamentul primeste spatiul principal, calendarul si istoricul se deschid separat. Mesaje: lista cronologica interactiva. Dashboard si Club: redistribuirea spatiului. Navigarea foloseste denumiri scurte, fara ruperea cuvintelor, antetul pe o banda.
- La inaltime mica, selector compact pentru categoriile Pietei; pe desktop raman taburile. Meniul si fondarea sunt reorganizate pentru viewport scund, cu previzualizare si comanda de pornire. Se pastreaza identitatea, cele opt teme, preferintele si Portrait fallback.
- Se pastreaza Financial Freedom R24.11.3; textul de buget din Piata este aliniat cu regula existenta. Nu se schimba motorul, formatul salvarilor, economia, contractele sau catalogul. Schimbarea este in stratul de prezentare, nu o rescriere completa a CSS.

## Verificari efectuate

- Static: 4/4 grupe, 62 digesturi PWA; cache regenerat.
- Chromium izolat: 531 masuratori cariera fara depasiri/coliziuni detectate de probe si fara erori JS. Matricea principala acopera 8 teme, RO/EN, 4 dimensiuni si 8 sectiuni. Probe punctuale pentru pregatire/live/pauza/final, filtre, randuri Lot/Piata, profil, contract, oferta, mesaj, calendar si revenirea la pozitia listei.
- Meniu cu sloturi libere si fondare: 240 masuratori, 8 teme, 2 limbi, 3 dimensiuni (732x292, 740x360, 1366x768), meniu si 4 etape, zero depasiri detectate / erori JS.
- Regresie Financial Freedom: 32 combinatii de layout si 4 confirmari (RO investitie / EN transfer, anulare fara scriere, confirmare la sold zero).
- Dovezi complete: `docs/r24-11-4-qa/`. Teste browser curente: `npm run test:browser`. Teste financiare separate: `python3 scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`.

## Limite

Chromium izolat cu date sintetice, asset-uri injectate, retea blocata. 732x292 este o aproximare a spatiului util din captura Android, nu o masuratoare directa a dispozitivului. Nu s-au testat telefon fizic, instalare PWA, Drive, meniul cu toate sloturile ocupate sau toate starile unei cariere lungi. Listele si detaliile lungi folosesc scroll intern; pe ecranul foarte scund sunt vizibile doar cateva randuri simultan. Probele de geometrie nu inlocuiesc evaluarea vizuala pe telefon. Portrait este pastrat ca fallback, nu a fost reverificat exhaustiv. Nu se declara aprobarea vizuala a proprietarului. Nu s-a repetat simularea de sezon pentru schimbari strict de prezentare. Advanced ramane in asteptare.

---

# R24.11.3 — Financial Freedom

Candidat nepublicat, 10 decembrie 2026. Baza: R24.11.2, SHA-256 `0a6edcbe795878013b985d0d92315848879d025266c8285881f23af4f971c2ed`.

## Reguli financiare

- Rezerva obligatorie fixa de 1.500 EUR a fost eliminata din toate verificarile active de disponibilitate si din reconcilierea istoricului financiar. Bugetul discretionar = soldul real nenegativ. Transferurile si investitiile sunt atomice; nu exista sume blocate separat pentru oferte in asteptare in acest Basic. Restantele nu sunt sterse si nu mai blocheaza cheltuielile managerului daca exista numerar real. Nu se permite sold negativ si nu se adauga credite.
- Rezerva recomandata = costuri operationale estimate pentru 30 zile (1.500 EUR) + salariile curente pentru 30 zile + restantele salariale si operationale. Este un reper brut de prudenta, nu taxa si nu suma rezervata. Venitul periodic estimat se afiseaza separat.
- Inainte de transfer, imprumut, semnare sau prelungire de contract ori investitie care consuma numerar sau agraveaza un deficit fata de rezerva, se calculeaza efectul comenzii pe o copie, inclusiv salariile rezultate. Dialogul nativ de confirmare existent devine o singura avertizare RO/EN: sold dupa decizie, rezerva recomandata, diferenta si deficitul estimat dupa venitul periodic. Renuntarea nu scrie nimic; confirmarea aplica aceeasi comanda prin stocarea autoritativa, cu reverificare. Nu se presupun venituri viitoare din meciuri.
- In Basic unificat ramane venitul periodic normal de 1.100 EUR/30 zile. Se elimina suplimentul vechi dependent de sold (pana la 400 EUR), care acoperea automat deficitul de functionare. Cheltuielile operationale de 1.500 EUR/30 zile raman datorate: se platesc din numerarul disponibil, diferentele raman restante, apoi se achita din numerarul disponibil la scadentele urmatoare. Ordinea existenta ramane costuri operationale (inclusiv restante), apoi salarii (inclusiv restante). Moralul pentru salarii restante continua sa foloseasca regula existenta. Nu se adauga faliment, imprumuturi, sanctiuni noi sau bani de salvare.
- Cluburile AI pastreaza veniturile, granturile periodice si salariile deja existente. Limita lor discretionara de prudenta este soldul minus restantele proprii si deficitul net de salarii pentru luna urmatoare, dupa venitul periodic propriu. Calculata o singura data per cautare de oferte sau fereastra de schimb; nu rezerva fixa si nu bani suplimentari. Afecteaza ofertele de cumparare, imprumuturile de iesire si schimburile autonome; bugetele se reconciliaza ca inainte. Nu se adauga un model de costuri operationale AI separat.
- Finantele afiseaza rezerva neobligatorie si ambele tipuri de restante in ecranul principal compact; Piata arata soldul disponibil si detaliile in cardul de buget; informarea de scadenta include restantele operationale. Cele opt teme, RO/EN, cele sase monede, cardurile full-screen si orientarea Landscape raman.

## Persistenta si domeniul modificarii

Nu se schimba formatul exterior `mf-r24.8.3`, cheile locale sau codec-ul. Inregistrarile de suport viitoare folosesc `policy:2`, astfel incat inregistrarile vechi cu suplimentul lor efectiv se valideaza prin formula veche si nu se rescriu. Restanta operationala se deduce din registrul existent, nu necesita conversie sau cont nou. Nu se modifica salvarea la deschidere. O salvare care foloseste noua libertate de cheltuiala sau plata partiala poate sa nu fie acceptata de versiunea anterioara: exporta o copie JSON inainte de actualizarea site-ului daca doresti posibilitatea de revenire.

Fisiere runtime modificate: `js/r24-club.js`, `js/r24-finance.js`, `js/r24-market.js`, `js/r24-core.js`, `js/r23-manager-ui.js`. Versiunea din `index.html`, `start.html`, manifest si inventarul PWA `sw.js` actualizate. Motorul meciurilor, calendarul sportiv, valorile jucatorilor, formulele de salarii, regulile contractelor/inscrierilor, identitatea, CSS si serviciile externe sunt neschimbate. Alegerile AI de transfer se pot modifica datorita noii prudente financiare. Advanced ramane in asteptare.

## Verificari efectuate

- Static 4/4 grupe, 62 digesturi PWA; `npm test` a trecut 81/81 teste Basic (Node 22.16.0). Scenarii suplimentare: transfer/imprumut si investitie la sold exact, refuz pentru fonduri insuficiente, pastrare datorii, recalcul rezerva, acumulare si achitare restante, prudenta AI si citirea nemodificata a unei salvari curente R24.11.2 cu perioade deja platite.
- GIB seed 2026: sold initial sintetic 616 EUR; comenzi reale de joc pana in ziua 29, investitie medicala de 2.200 EUR care lasa sold zero; restanta operationala 400 EUR la ziua 36, 1.200 EUR si restante salariale la ziua 92. La scadenta 120 se platesc 2.700 EUR pentru operatiuni, se sting integral restantele operationale si se reduc restantele salariale. Nu apare sold negativ. Testul include export/reimport si integritatea registrului.
- Sezon natural AND seed 2026: 93 comenzi, 16 restaurari din meci live, transferuri, imprumuturi si rollover. PASS. Un singur sezon, nu calibrare economica multianuala.
- Chromium izolat: 3 grupe de probe, 32 combinatii pentru ecranul Finante in situatie de restanta (8 teme × RO/EN × 740x360/1366x768), zero erori JS. Investitie RO si transfer EN: anularea pastreaza exact salvarea, confirmarea ajunge la sold zero. Testul de browser specific este `python scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`.
- Dovezi: `docs/r24-11-3-qa/` (raport combinat, jurnal Basic, raport sezon, raport browser si captura).

Limite: Chromium injectat, stocare sintetica, nu teste pe telefon fizic, HTTP/PWA registration sau Drive. Nu se afirma echilibru garantat in toate tarile/sezoanele. Se mentin veniturile periodice normale; nu se introduce un sistem de faliment. Candidatul ramane nepublicat.

---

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

---

# R24.11.1 - Landscape First & Auto-Size

Base: R24.11, SHA-256 `3bf7bd4fb00419eb947da3734f70f8d8a13a0ccab213a8f29ca08c50e99411ab`.

- Manifest requests landscape for installed PWA. Mobile standalone attempts orientation lock at launch. Browser portrait offers an explicit landscape/fullscreen control; when unsupported, manual rotation and the functional portrait layout remain available. No reload or forced overlay.
- Landscape viewport from 650 px wide with height up to 650 px: sticky scrollable sidebar, two-column dashboard and founder editor, compact menu and safe-area-aware spacing. Narrower viewports retain the responsive fallback. Desktop from 900 px uses available width for career, founder and main menu. Vertical scrolling remains available.
- Language, six currencies, eight themes and all founder customization retained. No engine, save schema, economy or competition changes.
- Static essentials 4/4. Isolated Chromium: 7/7 checks, including 40 founder theme/viewport combinations (390x844, 844x390, 740x360, 1366x768, 1920x1080), compact founder fit at 1280x720 and 1366x768, all eight career sections at 844x390, resize during active match with unchanged save until next command, preferences and separate restore. Zero page errors. Browser tests use injected assets and synthetic storage, not real HTTP/PWA registration or physical rotation. Orientation lock is not verified on hardware. No historical or engine suites rerun for presentation-only change.
- No publication or new approval conditions. Advanced remains on hold.

---

# R24.11 - Create Your Football World

Editor de fondare responsive, sigla/text/simbol, trei culori, doua echipamente personalizate, previzualizare live, persistenta identitatii vizuale si afisare in meniu/antet/Club/meci. Import JSON mutat in administrarea slotului liber. Fara schimbari de mecanica, opt teme si Basic unificat pastrate. Static 4/4, functional 76/76, Chromium izolat 5/5. `docs/r24-11-release.md`. Candidat nepublicat.

---

# R24.10.8.1 - Main Menu Preferences (9 decembrie 2026)

Corectie CSS: antetul vechi nu mai ascunde bara de preferinte din meniul manager; layout adaptat, 8 teme, RO/EN si monede pastrate. Static 4/4, Chromium izolat 3/3, 48 combinatii, zero erori. `docs/r241081-release.md`. Niciun JS runtime modificat.

---

# R24.10.8 - Basic Precision (9 decembrie 2026)

Corectii punctuale: sincronizare inscrieri/XI dupa reducere, progres antrenament pastrat, selectie locala identica fara scriere, informari ordonate, rezumate slot cache exact-byte si status piata ieftin. Evaluari energie/rotatie AI fara activare. Static 4/4, functional 73/73, sezon 1/1, Chromium izolat 4/4. `docs/r24108-release.md`. Fara publicare sau gate nou.

---

# R24.10.7 - Performance & Final Polish (9 decembrie 2026)

Optimizari in validarea istoricului, proiectia Club si checksum compact; fara modificari de reguli/format/UI. Benchmark comparativ pe checkpoint-uri de 1 si 5 sezoane; paritate exacta a salvarilor si a comenzii recommend. Static 4/4, functional 67/67, sezon 1/1. `docs/r24107-release.md`. Basic Refinement incheiat; Advanced dupa acord explicit. Candidat nepublicat.

---

# R24.10.6 - Career & Football World (9 decembrie 2026)

Calendar read-only cu meciuri confirmate, tururi neconfirmate si termene, clasament cu zone, istoric de sezon expandabil si povestea clubului cu milestone-uri din date existente. Motor si salvari intacte. Static 4/4, Chromium izolat 5/5, fixture natural un sezon (74 comenzi). `docs/r24106-release.md`. Candidat nepublicat.

---

# R24.10.5 - Economic Calibration (9 decembrie 2026)

Valori de transfer varsta/OVR/perspectiva, salarii noi progresive, buget protejat pentru restante, estimare stadion. `pricingVersion:2` pe tranzactiile noi, contracte/istoric intacte. 25 sezoane distincte comparativ, static 4/4, functional 65/65, Chromium izolat 6/6. Vezi `docs/r24105-release.md`. Candidat nepublicat.

---

# R24.10.4 - Squad & Market Refinement (9 decembrie 2026)

Identitate comuna in Lot, Piata si rapoarte, filtre/sortare, profil extins la cerere, OVR, comparatii cu titularul sau jucatorul selectat, taxa si salariu separat, draft contractual pastrat la redraw. Actiuni de transfer grupate, imprumuturi de iesire in sectiune dedicata. Motor, formule si format neschimbate. Static 4/4, Chromium izolat 5/5. Diagnostic read-only in trei cariere: 48/48 oferte de club accesibile individual ca taxa, evaluare insensibila la varsta. Vezi `docs/r24104-release.md`. Candidat nepublicat.

---

# R24.10.3 - Sporting Calibration (9 decembrie 2026)

Selectie AI eligibila dintre cinci formatii, constructie/pressing/linie adaptate lotului; revizie de meci 2 pentru viitoarele meciuri Basic unificate, fara schimbare in timpul unui meci inceput. Scouting RO/EN coerent cu kickoff; coeficienti sportivi ajustati, economie si sanctiuni neschimbate. Static 4/4, functional 60/60, laborator 18.240 meciuri sintetice, un sezon natural, Chromium izolat 5/5. Vezi `docs/r24103-release.md`. Candidat nepublicat.

---

# R24.10.2 - Match Experience (9 decembrie 2026)

Tabela comuna campionat/cupe, actiuni rapide, energie/schimbari, statistici reale si cronologie, feedback si validare UI a deciziilor. Opt teme si motor/salvari intacte. Static 4/4, Chromium izolat 5/5. Vezi `docs/r24102-release.md`. Candidat nepublicat.

---

# R24.10.1 - Visual & UX Polish (9 decembrie 2026)

Antet de cariera unic, emblema comuna, actiune de meci contextuala, clasament prioritar, scurtaturi la calendar, inscrieri, lot, antrenament si delegare. Opt teme si semnatura R24.9 intacte. Motor si salvari nemodificate. Static 4/4, Chromium izolat 5/5. Vezi `docs/r24101-release.md`. Candidat nepublicat.

---

# R24.9 - Semnatura vizuala (9 decembrie 2026)

Meniu principal compact cu identitatea MF, sloganul si ilustratia locala a tunelului spre teren, comuna celor opt teme. Restul jocului neschimbat. Static 4/4, smoke UI 4/4. Vezi `docs/r249-release.md`. Candidat nepublicat, Advanced suspendat.

---

# R24.8.3 — QA Minimal (9 decembrie 2026)

Control static fără dubluri (patru grupe pentru pornire, resurse, sintaxă, cache); 55/55 funcționale; patru erori sintetice detectate; un sezon natural implicit AND. QA proporțional cu schimbarea, fără verificări istorice și fără teste de interfață repetate pe runtime identic. Vezi `docs/r2483-qa-minimal.md`. Candidat nepublicat, motor neschimbat.

---

# R24.8.3 — QA Essential (9 decembrie 2026)

Doar verificări și documentație: `npm test` curent, fără suite istorice; smoke UI și sezoane naturale numai când sunt relevante. Runtime și format de salvare identice. 413 static, 55 funcționale, două sezoane, 7 Chromium izolat. Vezi `docs/r2483-qa-essential.md`. Nu este o nouă versiune a motorului sau o aprobare de publicare.

---

# R24.8.3 — Unified Basic (9 decembrie 2026)

Fondare fără selector tehnic, toate extensiile Basic, economie recalibrată, contracte și salarii AI domestice, sancțiuni pe competiție și coadă deterministă. Opt teme neschimbate. 419 static, 333 regresii, 7 Chromium izolat, 55 sezoane noi distincte. Vezi `docs/r2483-release.md`. Candidat nepublicat, două puncte de aprobare; fără migrări istorice.

---

# R24.8.2 — Compact UI & Seven Worlds Evolution (9 decembrie 2026)

Opt teme, layout responsive comun, dashboard real, meniu lateral desktop și bară inferioară mobil, selector global păstrat. Motor și salvări neschimbate. Static 419/419, regresie 298/298, teme 5/5, Chromium izolat 80/80 layouturi în două rulări, upgrade VM 8/8. Vezi `docs/r2482-release.md`. Candidat nepublicat; numai economia/contractele AI și politica sancțiunilor rămân condiții de aprobare.

---

# R24.8 — Basic Final Acceptance (9 decembrie 2026)

Candidat de audit, nepublicat, NO-GO. Corectează importul explicit Standard al envelope-ului compact, fără modificare payload/format. Motor, chei, catalog și Drive intacte; build r24.8, format maxim mf-r24.7d4. Matrice completă 19 D/25 P/2 N; B30 și B45 demonstrate în scope local. Calendar bound 174 divizii × 2 mărimi, accidentări naturale expiră până la prima zi a sezonului următor în catalogul curent; sancțiuni amânate rămân provizorii. Static 419, regresii 298, suite arhivă 637 execuții (87 Master; B30 ulterior în regresia finală), 195 comenzi exacte în 39 trasee, 10 Chromium izolat, 8 upgrade VM, 3 sezoane motor clasic și 45 sezoane cu ediția Basic complet activată; excedentul persistă. Migrări Git și origine HTTP blocate, CI Node24/PWA fizic/telefon/quota/Drive/feedback restante. Vezi `docs/r248-release.md`, `docs/r248-acceptance.md`, `docs/r248-staging-checklist.md`. Nicio publicare până la gate și acord proprietar.

---

# R24.7D.4 — Registration & Competition Rules (9 decembrie 2026)

Opt-in înscriere competițională separată 24/22/20, limite/ferestre și roster de meci, împrumut de ieșire cu taxă și contract păstrat la revenire; coadă provizorie de sancțiuni la suprapuneri pe post. Format mf-r24.7d4, backup anterior activării, fără migrare automată. Static 419/419, 291 unitare distincte, 2482 comenzi vechi identice în 30 trasee, 8 Chromium izolat, 8 upgrade VM, 15 sezoane naturale / 117 tranzacții / 43 împrumuturi unilaterale cu revenire / 260 restaurări minut 15. 17 D/27 P/2 N; două accidentări simultane pe post la rollover pot bloca tranzacția, sancțiunile amânate pot întârzia, AI și economie incomplete; gate-uri reale restante. Vezi `docs/r247d4-release.md`. Candidat nepublicat.

---

# R24.7D.3 — Market, Contracts & Eligibility (9 decembrie 2026)

Opt-in piață: quote cu expirare la zi sportivă, contract nou 1–3 sezoane, împrumut de intrare fără schimb și revenire, verificare acoperire permanentă; revânzare liberi noi după un sezon încheiat și 900 minute ligă, păstrare sancțiuni la rollover cu excepția revenirilor. Format mf-r24.7d3, backup anterior activării, cariere vechi neconvertite. Static 419/419, 280 unitare distincte, 1966 comenzi vechi identice, 9 Chromium izolat, 8 upgrade VM; 35 sezoane (25 opt-in, 10 control), 28 împrumuturi de intrare, 620 restaurări minut 15. Solduri flip mai mici dar excedentul rămâne. 17 D/27 P/2 N, înscriere/competiții, împrumut de ieșire, contracte AI și gate-uri reale restante. Vezi `docs/r247d3-release.md`. Candidat nepublicat.

---

# R24.7D.2 — Squad & World Completion (9 decembrie 2026)

Opt-in lot 18–24 cu acoperire pe post, cumpărare/semnare fără plecare și vânzare fără înlocuitor pentru surplus eligibil. AI-AI local autonom, max. un schimb/fereastră, diferență de valoare, jurnal și fonduri reconciliate. Format mf-r24.7d2, backup înainte de activare, cariere vechi neconvertite. Static 419/419, 268 unitare distincte, 1450 comenzi vechi identice, 8 Chromium izolat, 8 update VM, 15 sezoane naturale / 75 tranzacții proprii / 30 schimburi AI. 17 D/27 P/2 N, excedent în strategia testată, împrumut unilateral/eligibilitate rollover/contracte AI, piață globală și gate-uri reale restante. Vezi `docs/r247d2-release.md`. Candidat nepublicat.

---

# R24.7D - Basic Completion / Manager Tools (9 decembrie 2026)

Opt-in la Club Basic, capitan cu bonus de pregatire plafonat la kickoff, delegare XI/antrenament cu override manual, 80 informari persistente, 32 rapoarte scouting datate. Format mf-r24.7d, reguli standard/calibrate pastrate; backup inainte de activare. Static 419/419, 256 unitare distincte, 934 comenzi paritate, 11 Chromium izolat, 8 update VM, 25 sezoane naturale / 50 tranzactii. 17 D/27 P/2 N, lot fix 18, AI global si gate-uri reale restante. Vezi `docs/r247d-release.md`. Candidat nepublicat, R24.7D.2 urmeaza.

---

# R24.7C - Sports & Financial Balance (9 decembrie 2026)

Editie experimentala optionala, numai la fondarea unei cariere noi; reguli existente pastrate. Venit periodic 1500 EUR, bilet 3 EUR; sansele de meci ajustate, xG incluzand portarul. Format mf-r24.7c incompatibil cu R24.7B. 1378 comenzi vechi identice; 10240 meciuri sintetice; 85 sezoane A/B distincte. Static 419/419, 244 unitare distincte, Chromium izolat 10/10, upgrade VM 8/8. Excedentul pasiv ramane; PWA/CI/telefon/quota/Drive reale si feedback nevalidate. Vezi `docs/r247c-release.md`. Candidat nepublicat.

---

# R24.7B - Persistence & Storage Scaling (9 decembrie 2026)

Compactare locala voluntara, reversibila, lossless; export JSON standard, import direct compact, aceleasi chei si motor. Cariera 25 sezoane: 1323343 -> 665559 bytes (-49.71%); trei sloturi in model quota 5 MiB. Rezerva 1500 EUR neschimbata. Vezi `docs/r247b-release.md` si `docs/r247b-persistence-acceptance.md`. Quota reala/PWA/CI/telefon restante. Candidat nepublicat. Static 419/419, 235 teste unitare distincte (207+12+16), Chromium izolat 11/11, upgrade VM 8/8, model stocare 7/7.

---

# R24.7A - Basic Integration & Quality Audit (9 decembrie 2026)

Manager briefing derivat, recomandare de antrenament cu confirmare, audit B01-B46, laborator 2000 meciuri, 45 sezoane naturale. Format mf-r24.6 neschimbat. 411 static, 223 teste unitare distincte, 10 Chromium izolat, 8 upgrade VM. Persistenta reala si echilibrare restante; fara acceptanta integrala sau publicare. Vezi `docs/r247-release.md` si `docs/r247-acceptance.md`.

---

# R24.6 - Club Basic (9 decembrie 2026)

Stadion, suporteri, reputatie, academie, pregatire, centru medical, staff si sponsori conectati la calendar si soldul unic. Format `mf-r24.6`, activare confirmata. Static 411, unitare 213 distincte, Chromium izolat 10, upgrade VM 8. 9 sezoane naturale, 31 investitii, 9 sponsori, 124 comenzi fara activare identice. Limite in `docs/r246-release.md`. Nicio publicare.

---

# R24.5 - Competition Basic (9 decembrie 2026)

Cupa Nationala (8 cluburi, obligatorie in noua editie), calendar comun, sanctiuni separate, arhiva clasamentelor nationale si a primelor ligi externe, explorer. Format `mf-r24.5`, opt-in pentru cariere existente. Static 403, unitare 200 distincte, Chromium izolat 12, upgrade VM 8. 9 sezoane naturale, 63 rezultate cupa, 702 clasamente externe; 114 comenzi vechi identice. Limite in `docs/r245-release.md`.

---

# R24.4 - Market Basic (9 decembrie 2026)

Transferuri intre cluburi, liberi persistenti, imprumuturi reciproce, scouting si watchlist; fonduri AI reconciliate, format mf-r24.4 cu activare confirmata. Static 395, unitare 190, Chromium izolat 16, upgrade VM 8. 9 sezoane naturale, 110 comenzi vechi identice. Vezi `docs/r244-release.md` pentru decizii si limite.

---

# R24.3B - Squad Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.3b`. Potential, antrenament, forma/moral/coeziune, contracte si salarii din soldul unic, restante explicite, prelungire si expirare la rollover. Format `mf-r24.3b` la fondare sau activare confirmata. Static 387/387, unitare 174/174, Chromium izolat 22/22, upgrade VM 8/8, 9 sezoane naturale si 110 comenzi vechi identice. Limite si decizii in `docs/r243b-release.md`. CI/PWA/telefon restante.

---

# R24.3A - Financial Core Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.3a`. Sold unic cu reportare, venituri si cheltuieli periodice, bilete acasa, premiu de clasament, rezerva operationala, costul recrutarii si istoric reconciliat. Format `mf-r24.3a` numai la cariere noi sau activare confirmata. Static 379/379, unitare 160/160, Chromium izolat 17/17, upgrade VM 8/8, 11 sezoane naturale si 110 comenzi precedente identice. Fara salarii/transferuri multi-club/infrastructura in acest increment. CI/PWA/telefon restante. Vezi `docs/r243a-release.md`.

---

# R24.2B - Calendar si Match Basic (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.2b`. Calendar comun, eligibilitate, accidentari, disciplina si faze fixe reale in motorul determinist. Format `mf-r24.2b` la cariere noi sau activare explicita la granita sigura; carierele vechi raman neschimbate fara activare. Static 371/371, unitare 148/148, Chromium izolat 18/18, upgrade VM 8/8, 11 sezoane naturale Basic si 110 comenzi identice cu baza legacy. Reguli provizorii, CI/PWA/telefon restante. Vezi `docs/r242b-release.md`.

---

# R24.2A — Basic Foundation (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.2a`. Core headless + Career Session local, contracte comune de comenzi/query/fapte, scope manager/club/lume, revizie si confirmare locala. Cele cinci domenii folosesc noul contract, fara schimbari de reguli sau format. Documentatia Basic 1.2 integrata. Static 363/363, regresii 105/105 + 16/16, Core 14/14, Chromium izolat 12/12, upgrade VM 8/8, paritate 25 sezoane/1375 tranzitii. Nu multiplayer functional; CI/PWA/telefon restante. Vezi `docs/r242a-release.md`.

---

# R24.1.3 — Fara informatii duplicate in cariera (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.3`. Manage career exclusiv din meniul principal, Club palmares si buget, Your journey numai in Match, istoric competitional detaliat doar in Competition. Static 347/347, R23/R24 105/105, regresii 16/16, raport Chromium izolat 21 probe fara erori, update VM 8/8. Limita wrapperului si verificari reale restante documentate. Nicio publicare. Vezi `docs/r2413-release.md`.

---

# R24.1.2 — Preferinte globale in meniul principal (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.2`. Ascunde limba, moneda si tema in cariera; revenire explicita la meniul principal si redeschidere din slot. Static 347/347, R23/R24 105/105, regresii 16/16, Chromium izolat 17/17, update VM 8/8. CI real si telefon restante. Nicio publicare. Vezi `docs/r2412-release.md`.

---

# R24.1.1 — Club, restart si stergere cariera (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1.1`. Sectiunea Club, administrarea carierei, restart determinist si stergere explicita, fara expunerea interfetei istorice in jocul standard. Chei si formate neschimbate; ruta de recuperare separata `index.html?recovery=1` pentru proprietar. Exportati carierele inainte de actualizare. Static 347/347, R23/R24 105/105, offline/localizare/codec 16/16, Chromium izolat 13/13, update VM 8/8. CI real si telefon restante. Nicio publicare. Vezi `docs/r2411-release.md`.

---

# R24.1 — Profunzime sportiva: formatii (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.1`. Cinci formatii pentru manager, selectie pe posturi, efecte asupra constructiei, apararii si calitatii ocaziilor; diagrame si acces rapid la primul 11. Formatie stabila in meci, AI inca 4-3-3. Marcaj/format nou `mf-r24.1` numai dupa alegerea explicita a formatiei. Exportati backup RC1 inainte de upgrade. Static 347/347, R23/R24 99/99, offline/localizare/codec 16/16, Chromium izolat 24/24, upgrade VM 8/8, 360 stari si 400 meciuri implicite identice cu RC1. Coeficienti provizorii, 2.000 meciuri sintetice. Teste reale si CI restante. Nicio publicare. Vezi `docs/r241-release.md`.

---

# R23.7 — 1.0 Beta RC1 (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.7`. Inghet functional: niciun mecanism sportiv/economic sau format de salvare schimbat. Identitate build/PWA sincronizata, selectori CI clasici delimitati, nou test real R23 in CI, pachet staging fara CNAME. Static 347/347, R23 91/91, suita principala anterioara 303/303 + 30 teste din grupe finalizate; test:unit:archive incomplet (limita in MON04). Offline VM 8/8, upgrade VM 8/8 pentru fiecare baza R22 si R23.6.1, sloturi Chromium izolat 16/16. HTTP blocat; gate real si aprobare proprietar restante. Vezi `docs/r237-release.md`.

---

# R23.6.1 - Continuitatea cluburilor internationale (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6.1`, candidat peste arhiva R23.6. Loturi externe deterministe dupa club si sezon, reinnoire sportiva si memorie a intalnirilor; loturi domestice reale pentru co-calificati, pana la doua cluburi pe asociatie. Politica fictiva: >=12 cluburi in prima liga din catalog -> doua pozitii eligibile pe cupa; celelalte una. Meciurile si economia nu se schimba. Turneele vechi continua exact, format `mf-r23.6.1` numai la intrarea intr-o cupa noua. Static 347/347, R23 91/91, R22 25/25, offline/upgrade VM 8/8 + 8/8, Chromium izolat 33/33, 24 sezoane naturale si 1.900 stari domestice identice. HTTP blocat; testarea reala si publicarea raman restante. Vezi `docs/r2361-release.md`.

---

# R23.6 — Integrare 1.0 Beta (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.6`, candidat local peste arhiva R23.5.1. Trei sloturi R23 locale, cheia veche pentru slotul 1, fondare/restaurare fără suprascriere, export individual, ștergere confirmată, conflicte și recitire. Noul motor pe primul plan, scurtătură și cariere clasice R22 păstrate; moneda de prezentare folosește conversia existentă. Nucleu sportiv, economie, catalog, codec și Drive/OAuth neschimbate. Static 347/347, R23 82/82, R22 țintit 25/25, offline VM 8/8, upgrade VM 8/8 și Chromium izolat 53/53. HTTP blocat, PWA/Drive/telefon real și npm test integral restante. Vezi `docs/r236-release.md`. Nicio publicare.

---

# R23.5.1 — Universul competițional internațional (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.5.1`, candidat local peste R23.5. Trei cupe europene, Supercupa Europei, cinci cupe continentale și acces mondial prin titlul continental. Formate fictive post-sezon, opt/patru/două echipe; adversari și rezultate de calificare simulate. Format mf-r23.5.1 doar la intrarea într-un turneu nou; cupa R23.5 deja începută continuă. R22, meci, economie, Drive neschimbate. 339/339 static, 72/72 R23, 12/12 R22 țintit, 37/37 Chromium izolat, 24 sezoane, 1.900 instantanee domestice identice. HTTP blocat. Vezi `docs/r2351-release.md`. Nu este aprobare pentru producție.

---

# R23.5 — Cucerește lumea fotbalului (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.5`, candidat peste R23.4. Cupă mondială fictivă după titlul primei divizii, 8 campioane din 6 regiuni, 3 tururi, penalty-uri, control managerial și istoric separat. Format mf-r23.5 doar la intrare. Fără modificarea campionatului, economiei, motorului de meci, R22 sau Drive. Static 339/339, R23 62/62, R22 țintit 12/12, Chromium izolat 32/32 (9 noi), 20 sezoane naturale și 845 stări identice înaintea cupei. HTTP blocat. Vezi `docs/r235-release.md`. Nu este aprobare pentru producție.

---

# R23.4 — Construiește-ți echipa (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.4`, candidat nepublicat peste R23.3. Piață din S1, două ferestre, opt candidați fictivi/fereastră, filtru și comparație înainte de înlocuire, buget unic și istoric pentru jucătorii plecați. Fără administrație economică nouă. Format mf-r23.4 numai după semnare explicită; R22, Drive/codec și motorul de meci neschimbate. 339/339 static, 53/53 R23, 12/12 regresii R22, 23/23 probe Chromium izolat, 366 stări fără semnări identice cu R23.3 și 9 sezoane cu recrutare. HTTP blocat. Vezi `docs/r234-release.md`. Nu este aprobare pentru producție.

---

# R23.3 — Managerul pe banca tehnică (9 decembrie 2026)

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.3`, candidat nepublicat peste R23.2. Intervenții la 15/30/45/60/75, maximum 5 schimbări pe meci, ritm rapid opțional, feedback observat și contribuții nominale, context la revenire. Formule de meci, R22/Drive nemodificate. Format R23.3 numai la intrarea explicită în modul segmentat. 339/339 static, 42/42 R23, 12/12 regresii R22 țintite, 25/25 probe Chromium izolat, 366 stări rapide identice cu R23.2, 6 sezoane segmentate. Fișa `docs/r233-release.md`. Nu este aprobare pentru producție.

---

# R23.2 — O carieră care continuă

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.2` (candidat, nepublicat). Sezoane succesive, promovări/retrogradări simplificate, istoric și dezvoltare lot, recrutare cu un buget, restaurare JSON în slot liber. R22 și motorul de meci R23.1 neschimbate. 339/339 static, 30/30 R23, 12/12 regresii R22, 14/14 Chromium izolat, 15 sezoane simulate și 79 tranziții controlate. Fișa `docs/r232-release.md` consemnează limitele; nu este aprobare pentru producție.

---

# R23.1 — 9 decembrie 2026, candidat nepublicat

Prima secțiune integrată a noului motor: identitate de manager, fondare în ultima divizie, loturi fictive, selecție și tactici cu recomandări opționale, meci în două reprize cu intervenții, clasament, progres și continuare locală. Fără economie/staff individual în nucleul nou. R22 rămâne intact și separat. Resurse PWA actualizate, fără validare de upgrade. Static 339/339, R23.1 19/19, regresii R22 19/19, Chromium izolat 10/10; HTTP blocat. Vezi `docs/r231-release.md`.

---

# R23.0 — resetare de produs (documentație, fără release)

- Inventar pe 23 de sisteme, plan de motor nou și priorități de experiență.
- R22 neschimbat, fără modificare ID PWA, codec, chei, Drive sau gameplay.
- Static pe baza R22: 300/300. Fără teste de joc noi.

## V 1.0 Beta · R22 candidat de localizare · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r22`, bazat pe arhiva completă R21. Fără publicare sau merge.

- Extinde localizarea engleză pentru textele românești rămase în capturile Android: lot, antrenament, competiții, statistici, coeficienți, istoric, realizări, staff, finanțe, facilități, mandat și ferestre de ajutor.
- Include etichete din selectoare, mesaje dinamice și valori numerice afișate; păstrează valorile selectoarelor, identitățile și datele carierei. Elimină nivelul repetat pentru personalul intern în recomandarea de dinaintea meciului.
- Motorul, codec-ul, schema salvărilor și Drive nu sunt modificate. Inventarul PWA este regenerat pentru R22.
- QA: 32/32 teste de localizare, 300/300 verificări statice; probă Chromium izolată în RO/EN la 390 px, 42 de ecrane/stări. Nu reprezintă certificare Android, Drive sau acoperirea tuturor stărilor multisezoniere. [Fișa R22](docs/r22-release.md).

## V 1.0 Beta · R21 beta publică · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r21`, bazat pe R20-C.1. Doar interfață și localizare; motorul sportiv, economia, codec MF177, Drive și cheile de salvare nu sunt schimbate.

- Bara de limbă, monedă și temă apare doar pe ecranul de start. În carieră, limba și moneda se schimbă din **Meniul jocului → Afișare**, lângă tema interfeței; controalele noi transmit valoarea selectoarelor existente.
- Modul englez: 131 de texte și 45 de tipare care rămâneau în română (facilități, realizări, presă, analiza meciului, oferte, lot, profil), aplicate doar când tabelele existente nu traduc textul. Literele formei urmează limba: V/E/Î în română, W/D/L în engleză.
- Club → Istoric: realizările blocate sunt pliate într-o listă (pagina scade de la ~6.800 px la ~1.800 px pe telefon).
- Ecranul de start explică unde se salvează carierele și cum se păstrează o copie.
- Ghidul rapid și manualul nu mai afișează „undefined” pentru lecțiile fără „Cum funcționează” sau „Decizie practică”.
- QA: 300/300 static, 209/209 teste unitare (profil arhivă), motor ROU/ENG/CAN PASS, 53–56 de pagini (după țară) la 390 px în RO și EN și la 1.366 px, fără erori sau depășiri, 600 de click-uri aleatorii fără erori, salvare și reîncărcare identice, pornire offline. [Fișa R21](docs/r21-release.md).

## V 1.0 Beta · R20-C.1 candidat experimental · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r20-c1`, bazat pe R20-C Audit. Fără publicare sau merge.

- Corecție inițializare Original/Master: 74 bugete locale rotunjite la zero devin pozitive (14.000–66.150 EUR); celelalte 2.516 sunt păstrate. Nu recapitalizează salvările vechi, nu schimbă contractele sau schema salvărilor.
- 9 sezoane candidat și 5 bază, 559.934 simulări AI, zero erori/avertismente; 36.246 decontări reconciliate. 8/8 subprobe inițializare/codec, 2/2 migrări și paritate după prima etapă. 300/300 static, 63/63 regresie țintită. [Fișa R20-C.1](docs/r20c1-release.md). Gate 25 sezoane, teste integrale și dispozitive deschis; rezultatele economice sunt mixte.

## R20-C · auditul sustenabilității financiare · 8 decembrie 2026

Runtime/PWA identice R20-B. Observare contabilă QA, separarea creditelor stadion, deficitului, arieratelor, refinanțării, redresării și reducerilor de datorie. 14 sezoane de bază reconciliate și comparate cu R20-B; 3 sezoane experimentale distincte. Scanarea bugetelor detectează 74 valori zero din 2590; prototipul de precizie păstrează celelalte 2516, nu este activat în joc. [Rezultate R20-C](docs/r20c-release.md). Fără publicare sau merge.

## V 1.0 Beta · R20-B candidat experimental · 8 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3-r20-b`, bazat pe R20-A exact (runtime R19.1). Fără publicare sau merge.

- Master: contractele noi/reînnoite ale antrenorilor AI sunt plafonate în funcție de venitul domestic recurent estimat și nivelul antrenorului. Contractele active și grila implicită veche până la expirare sunt păstrate. Original, codec, Drive, salariile jucătorilor și formulele sportive nu sunt schimbate direct.
- R20-B: 19 sezoane candidat (16 Master, 3 Original), 293 meciuri utilizator, 759.851 simulări AI, zero erori/avertismente în audit; 41.424 club-sezoane Master AI reconciliate. Comparație A/B pe 4 configurații, la S10 CAN seed2917: 96 → 62 cluburi peste 70% salarii/venituri, 256 → 214 îndatorate; efectele nu sunt universale. Paritate Original pe 3 sezoane, indicatorii comparați exact.
- QA: 300/300 static, 7/7 teste ofertare/contracte, 4/4 comparator, 80/80 Master preexistent, 25/25 regresie țintită, compatibilitate codec bidirecțională și reînnoire izolată. Loguri și comparații în `docs/r20b-qa/`. [Fișă de verificare R20-B](docs/r20b-release.md). Gate-ul de lansare rămâne deschis (25 de sezoane, replicare suplimentară la 10, testele complete și dispozitive).

## R20-A · audit economic și sportiv · 8 decembrie 2026

Pachet QA bazat pe arhiva exactă R19.1. Runtime-ul și buildul PWA rămân identice cu R19.1; fără publicare, merge sau modificări ale formulelor.

- Cohortă: 6 traiectorii, 28 sezoane complete (inclusiv 10 Original și 10 Master, Canada, seed 2917), 430 meciuri utilizator și 1.119.758 simulări AI, fără erori sau avertismente în auditul motorului. Două repetări de decontare nu sunt dublate în total.
- Instrumente noi de comparare a cohortelor și observare a salariilor decontate, staffului, loturilor și rezultatelor sportive. Mecanism salarial confirmat în două probe Master S1: 34 și 29 cluburi AI trec pragul de 70% prin includerea antrenorului. Nicio formulă nouă activată.
- QA: 300/300 static, 10/10 teste noi, 29/29 regresie țintită înaintea ultimelor două teste, 80/80 Master integral; 6/6 instantanee R16.1 reproduse exact și 2/2 paritate pentru instrumentare. Gate-ul de calibrare rămâne închis: 25 sezoane și replicarea la 10 pe alte configurații nefinalizate. [Raport R20](docs/r20-audit.md).

## V 1.0 Beta · R19.1 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r19-1`, bazat pe arhiva exactă R19. Fără publicare sau merge.

- Fluxul Ajutor și diagnostic: exportul, copierea și partajarea raportului tehnic nu mai necesită descriere. GitHub are link nativ și alternativă în aceeași fereastră, cu validări localizate; descrierea este necesară doar pentru raportul public. Nu se trimite JSON-ul tehnic către GitHub.
- Corecție navigație documente juridice în subdirector și intrare EN direct în secțiunea engleză; mesaje și contoare diagnostic RO/EN.
- QA: 300/300 static, 60/60 Node țintite, 21/21 grupuri de probe Chromium izolat, inclusiv descărcarea nativă verificată; zero erori JavaScript în rularea finală. Share și clipboard simulate, navigare externă capturată, fără publicare. Motor, codec și Drive identice cu R19. [Fișă de verificare R19.1](docs/r191-release.md).

## V 1.0 Beta · R19 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r19`, bazat pe arhiva exactă R18. Fără publicare sau merge.

- Codec MF177 optimizat fără schimbarea formatului, a măștilor sau a datelor. Hash-ul celor 12 atribute implicite reutilizează prefixul ID-ului; benchmark comparativ Original/Master și probe de încărcare 1/3/6 sloturi. Timpii sunt Node VM, nu rezultate pe telefon.
- Sursă separată pentru codec, bloc generat în motorul autonom, verificare statică și teste de sincronizare. Worker de salvare și suport packed18 păstrate.
- QA: 300/300 static, 5/5 codec, 50/50 regresie țintită, 2/2 paritate și citire încrucișată R18/R19, worker Chromium real și round-trip validate în mediu izolat. Vezi [fișa R19](docs/r19-release.md) pentru măsurători, probe de paritate și limite. Formulele, cheile, Drive și UI nu sunt modificate. Node 24, suita integrală, migrările istorice și verificările pe dispozitive rămân deschise.

## V 1.0 Beta · R18 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r18`, bazat pe arhiva R16.4. Proprietarul a cerut R18 înaintea simulărilor multianuale; R17 este parțial validat de proprietar. Fără publicare sau merge.

- Ecran de start compact: carierele ocupate sunt primele, sloturile păstrează numerele și controalele originale; grilă desktop, carduri mobile. Profilul și ajutorul rămân accesibile, catalogul devine secundar și menționează activările/plățile suspendate.
- Configurare rapidă opțională: Carieră liberă + Accesibil, continuă direct la alegerea țării. Nu creează cariera înainte de confirmarea existentă. Asistentul complet și editarea tuturor pașilor rămân disponibile. Progres accesibil, numele pasului și focus pe titlu la trecerea între pași.
- La primul meci: îndrumare opțională către primul 11, sponsor (dacă lipsește) și ghid. Nu blochează jocul sau simularea și dispare după prima etapă. Textele noi sunt RO/EN.
- QA: 299/299 static, 54/54 teste Node țintite (4 noi), 286/286 probe responsive, 8/8 grupuri de verificări prin clickuri reale în Chromium izolat. Motorul, persistența și Drive sunt identice la nivel de fișier. Vezi [fișa R18](docs/r18-release.md). Testele integrale și probele reale R17 rămân deschise.

## V 1.0 Beta · R16.4 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-4`, bazat pe R16.3. Fără publicare sau merge.

- Repară cardurile de carieră, suprapunerea textului din bara de meci și linkurile cu lățime completă pe mobil și desktop. Continuă este acțiunea vizuală principală; ștergerea păstrează confirmarea.
- Traduce țara, divizia și sezonul din sloturile ocupate fără schimbarea datelor.
- QA: 286/286 combinații responsive, 44/44 teste Node țintite, 299/299 static. Motorul și Drive sunt neschimbate. [Fișa R16.4](docs/r164-release.md).

## V 1.0 Beta · R16.3 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-3`, bazat pe arhiva R16.2. Fără publicare sau merge.

- Localizare extinsă a manualului, tacticii, regulilor, meciului live, realizărilor și textelor dinamice.
- Teste noi: acoperirea tuturor definițiilor manualului, tactică, reguli și păstrarea numelor.
- QA: 299/299 static, 29/29 localizare și 3/3 community, 89 scenarii Chromium izolat, 68/68 regresie înaintea ultimelor corecții. Master integral nefinalizat (timeout). [Fișa R16.3](docs/r163-release.md).

## V 1.0 Beta · R16.2 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-2`, bazat pe arhiva R16.1. Fără publicare sau merge.

- RO/EN: corectate textele din capturile Android ale utilizatorului, inclusiv antet, sume, stare salvare, competiții, ferestre transferuri, înscriere lot, centrul de comandă și meniul Club. Extinse etichetele și regulile dinamice în submeniuri, staff, finanțe, facilități, realizări și ghid.
- Prezentare: traducerea se aplică nodurilor de interfață identificate; datele și numele proprii nu trebuie înlocuite prin traducerea globală a carierei. Afișarea EUR în engleză utilizează k/m/bn; moneda contabilă și cursurile fixe ale jocului rămân neschimbate.
- QA: teste de regresie pentru textele capturilor și formatarea sumelor; probă Chromium izolată cu schimbări RO/EN și inventar de rute. Rezultate și limite în [fișa R16.2](docs/r162-release.md). Nu constituie certificarea traducerii integrale a jocului sau testarea PWA/Drive pe telefon.

## V 1.0 Beta · R16.1 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-1`, bazat pe arhiva exactă R16, fără merge, tag sau publicare.

- Audit economic global: asociațiile și diviziile efective ale carierei (79/174 în universul extins), monitorizare permanentă a transferurilor după cumpărător, salarii, datorii, numerar, vârstă și U21. Filtrul diagnostic acceptă toate diviziile disponibile, inclusiv 5/6. Nu se activează dashboardul developer în distribuția publică.
- Migrare: observațiile parțiale pentru piețele nou acoperite nu intră în indicii tranzacțiilor; datele vechi rămân nemodificate. Marker aditiv, același codec și aceleași chei de salvare.
- Politicile financiare și mecanica sportivă rămân neschimbate; noul runner sintetic `audit:economy` permite 1–25 sezoane pe profil și seed, cu rapoarte pe divizii și checkpointuri.
- QA: 299/299 static, 6/6 teste noi, 40/40 regresie țintită, 80/80 Master; câte trei sezoane Canada Original/Master fără erori sau avertismente. Node 24, Git, browser/PWA, Android și Drive real rămân nevalidate în această etapă. [Fișa R16.1](docs/r161-release.md).

## V 1.0 Beta · R16 candidat · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16`, bazat pe arhiva R15.9 (`36ec5b362a1d5d2064e09d77542da42021e4db07`, comentariul ZIP). Candidat local, fără commit remote, merge, tag sau publicare.

- Master: specialiștii AI pot fi reînnoiți la expirare când bugetul permite, fără a consuma angajarea nouă anuală. Se păstrează identitatea, nivelul, experiența și salariul; contractele active, limitele salariale, rezerva și pensionarea rămân respectate. Nivelurile și bonusurile sportive nu sunt recalibrate.
- Manual: corectate regulile De la zero și sloturile, localizate în engleză șapte lecții de început și salvare/ajutor, inclusiv căutarea în acestea. Restul manualului rămâne parțial localizat.
- README: catalog, editor și restaurare demo suspendate, drepturile deja activate și exportul explicate distinct. Plata rămâne dezactivată.
- QA: suitele de reziliență cloud și offline sunt integrate în verificarea normală. `test:archive` separă explicit cazul fără istoric Git, iar `test:migration` rămâne obligatoriu în `npm test`. Scriptul de migrare R15.9 → R16 verifică exact sursa din arhiva de bază. Proba MON04 pentru 20 de activări și sezonul U23 este separată în două teste; aserțiunile rămân obligatorii.
- Identificator PWA distinct și inventar regenerat. Cheile și formatul salvărilor, versiunea 1.0, catalogul, Google Drive/OAuth și Cloudflare păstrate.
- Rezultate și limite: [fișa R16](docs/r16-release.md). Testele istorice, browserul real, dispozitivele fizice și Drive real trebuie închise înainte de publicare. Nu este o validare completă de producție.

## V 1.0 Beta · R15.9 · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r15-8`, integrat peste `9d01186`. [Jocul în producție](https://managerfootballworld.com/)

- Interfața grupează traducerile care vizează același text și evită o nouă scanare completă când modificările vin din propria traducere. Textele și atributele schimbate de joc continuă să fie localizate.
- Auditul de localizare include paginile de pornire și atributele de accesibilitate. Motorul, formatul salvărilor și configurația Google Drive sunt identice cu R15.5.
- Au trecut 299 de verificări statice, 55 de teste țintite și 76 de teste Master în Node 24. Chromium a confirmat comutarea română–engleză, traducerea actualizărilor dinamice și păstrarea limbii la reîncărcare offline. Actualizarea PWA din R15.5 a păstrat trei cariere de test, inclusiv una Master.
- Verificările folosesc cariere sintetice. Testarea pe un dispozitiv fizic și sincronizarea cu un cont Drive real rămân de făcut.

## V 1.0 Beta · R15.5 · 8 decembrie 2026

Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r15-4`, integrat peste `ebbb7b7`. [Jocul în producție](https://managerfootballworld.com/)

- Selecția română sau engleză se păstrează la reîncărcare. Schimbarea limbii redă interfața fără să reseteze datele introduse în formularul de carieră.
- Traducerile acoperă mai multe controale, mesaje de meci, zone financiare și ecrane de salvare. Mesajele dinamice rămase se verifică separat.
- Pachetul optimizează validarea și comprimarea salvărilor și refolosește formatul de salvare anterior.
- În Node 24 au trecut 299 de verificări statice și 45 de teste țintite pentru localizare, interfață, offline și simularea Google Drive. Au trecut toate cele 76 de teste Master. În Chromium, limba s-a păstrat la reîncărcare online și offline, iar actualizarea PWA din R11 a păstrat cele trei cariere sintetice testate, inclusiv una Master. Sincronizarea cu un cont Drive real și instalarea pe un dispozitiv fizic rămân de verificat.

## R15.1 - Romanian / English localization hotfix (candidate)

- Persist explicit language selection independently of career state; stop mutation-driven resets of the native selector. Refresh rendered presentation on a language change, retaining wizard draft inputs.
- Add 342 exact-label translations across two passes and mark additional source-owned static text, with targeted match controls and header patterns. Dynamic messages and other unrecognized text may still require localization.
- Use distinct PWA release ID ending in r15-1; no changes to save schema or sporting formulas.
- Validation: localization/interface tests, Master regression, static checks and simulated offline/cloud tests; real Chromium navigation blocked by environment policy.

## R14.2 - PWA release identity (candidate)

- Assign a distinct PWA release ID after R13 asset changes to prevent rejection of an update over the previous cache. Regenerate verified inventory; keep save schema, keys and engine unchanged. Browser and device validation remain outstanding.

## R13.3 - Snapshot allocation optimization (candidate)

- Release the raw JSON reference before packing and reuse the compact Blob for gzip. Preserve size limits and save format. Three snapshot samples per version: median 1330 to 1243 ms; process peak RSS 824508 to 493592 KiB. Identical compact and gzip hashes, fallback and Unicode roundtrip passed. Master 76/76; static 299/299. No browser or deployment validation.

## R13.2c - Main save validation optimization (candidate)

- Cache value type and filter forbidden keys by exact length. Ten differential fixtures match baseline; six paired validator measurements show median 683.39 to 663.98 ms. No schema change or deployment.

## R13.2b - Validation traversal optimization (candidate)

- Reduce temporary entry allocations and filter identifier key lengths before regex. Preserve validation rules and save format. Mixed single-sample benchmarks; Master run interrupted, R7/R8 17/17 and static 299/299 passed. No production deployment.

## V 1.0 Beta · R11 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r11-3`, integrat peste `22e2fcf`. [Jocul în producție](https://managerfootballworld.com/)

- În profilul Master, ofertele rămân disponibile dacă un meci în desfășurare sau un lot prea mic împiedică transferul. După o vânzare reușită, ofertele concurente se închid.
- Motorul verifică bugetul și comisioanele înainte de transfer. Dacă operațiunea eșuează, reface în memorie starea carierei. Jurnalele financiare verifică decontările la cent.
- Au trecut 299 de verificări statice și 76 de teste Master. În Chromium, actualizarea din R10 QA3 a păstrat trei cariere sintetice, inclusiv una Master, iar o carieră Master a fost redeschisă offline după un meci.
- Simularea Master din Canada a încheiat primul sezon și a trecut în sezonul al doilea. O salvare sintetică R10 QA3 din România a trecut din sezonul 3 în sezonul 4 sub R11. Sincronizarea prin Google Drive și simulările de 10 sau 25 de sezoane rămân de verificat.

## V 1.0 Beta · R10 QA3 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r10-qa3`, integrat peste `6af8eec`. [Jocul în producție](https://managerfootballworld.com/)

- În profilul Master, decontarea transferurilor AI include clauzele eligibile de revânzare. Cluburile AI recrutează antrenori și specialiști cu contracte, iar salariile lor intră în buget. Factorul TV se actualizează la expirarea contractelor de trei sezoane.
- Rundele europene deja încheiate sunt protejate împotriva rejucării și acordării repetate a premiilor. Bara de navigare se adaptează spațiului rămas sub antet pe ecrane joase.
- Au trecut 299 de verificări statice și 64 de teste Master în Node 24. Am reluat checkpointul sintetic din România, seed 2917, și am confirmat trecerea din sezonul 3 în sezonul 4 și validarea salvării. Echilibrul pe 10 sau 25 de sezoane rămâne de verificat.
- Chromium a verificat activarea Master, salvarea după un meci, reîncărcarea offline și actualizarea din R5 cu trei cariere sintetice, inclusiv una cu Master activ.

## R11.3 - Financial journal reconciliation (candidate)

- Validate cumulative AI transfer fees and commissions against all retained events (exact for complete histories; lower bounds for truncated histories). Reject missing or malformed journal records; verify cash leg sums with exact integer arithmetic. No new save schema or sporting formula changes.
- Targeted suite: 16/16 passed. Historical save migration, full Master suite and seasonal acceptance remain outstanding.

## R11.2 - Avoid unnecessary transfer snapshots (candidate)

- Master only: missing targets, live match and minimum roster rejection skip the full career snapshot where the existing operation would be a no-op. Valid operations retain full rollback; no change to Original.
- Added a traversal guard regression test. Full-career performance and seasonal acceptance remain unmeasured.

## R11 - Master transfer consistency (candidate)

- Preserve offers when minimum roster or live match prevents transfer; reject invalid offer actions.
- Use common AI signing path for Master offer acceptance, clear former-club terms and record outgoing wage before repricing.
- Remove competing offers after successful sale. Original profile retains previous behavior.
- Targeted transaction suite: 13/13 passed. Full Master, long-running gameplay and real browser/cloud acceptance remain outstanding.

## 2026-12-07 — R10 QA6 user transaction rollback

- Master purchase, sale and offer resolution use a synchronous in-memory rollback boundary, preserving object references and random/identity counters. Save/render calls inside the operation are deferred until commit.
- Fault-injection tests cover generic rollback and the purchase path with a counterparty mutation followed by accounting failure. Persistence failures after commit remain handled by existing RC8 save recovery; no claim of durable cross-service atomicity. Full-season tests need rerun.

## R10 QA6 user transfer preflight - candidate (not final)

- Master only: validate user transfer cash journal, sell-on beneficiary, roster identity and buyer fee plus commission before moving funds or players. Reject expired offers and keep invalid financial offers unconsumed. Existing Original path retained.
- Added two targeted tests for read-only preflight and rejected operations. This is not a full atomic commit or rollback; actual user transfer integration and full seasonal acceptance remain open.
- Build `3.1-seven-worlds-rc8-master-integration-r10-qa6-user1`; no deployment.

## R10 QA6 - candidate (not final)

- Master AI paid transfer: allow buyer as sell-on beneficiary, with gross affordability retained and exact net cents in the journal and audit. Existing third-party events remain compatible.
- New test covers netting, journal tampering and replay. User-initiated transfer atomicity and real browser/Drive acceptance remain open. Prior multiseason checkpoints apply only to the earlier engine hash; rerun required for final acceptance. No deployment.

## R9 - Production compatibility

- Header edge recalculated on mobile scroll and viewport resize; bottom navigation constrained to available height.
- Added offline legal-page and cross-version asset isolation tests. No OAuth, save schema or sporting formula changes.

## V 1.0 Beta - Master Engine R8 QA2 candidate - 7 decembrie 2026

- TV snapshot reads the supplied career rather than global state; country reports reject stale/future seasons and negative observations. Seasonal report history cannot move backwards. Added 12-season synthetic TV contract regression and country snapshot tests.
- Full gameplay multi-season, browser, offline and Drive pending. No deployment.

## V 1.0 Beta - Master Engine R8 QA1 candidate - 7 decembrie 2026

- Master European round replay protection checks saved fixtures/results; completed rounds are skipped, partial or duplicate rounds rejected. Stage reward replay uses recorded progression. Original profile unchanged.
- R8 tests 5/5, including two new reward/round regression tests. Full season, full unit suite, browser, offline and Drive pending. No deployment.

## V 1.0 Beta - Master Engine R8 candidate - 7 decembrie 2026

- Three-season TV factor contracts in Master, renewed at season boundary; RC8 distribution and general economic factor retained. First contract starts next season.
- Complete SPI rating cohorts and explicit freshness diagnostics. No fabricated country indices.
- Pending: multiseason, live browser, offline, Drive, complete WLD acceptance.

## V 1.0 Beta - Master Engine R7 QA2 candidate - 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r7-qa2`, based on R7 QA1 / 6af8eec. No deployment.

- AI coaches have explicit two-season terms, with replacement at expiry or retirement. Existing QA1 saves receive a term without retroactive departure.
- Validate coach terms on save; retain compatibility with QA1 records without an explicit term. Recruited user staff use the existing RC8 term convention.
- Unemployed staff age without employment experience. Annual coach processing is guarded against repeat execution.
- Remaining: full specialist AI labor market, AI coach wage accounting, multi-season and production acceptance.

## V 1.0 Beta - Master Engine R6 candidate - 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r6`, base `6af8eec`. No deployment.

- Master AI paid transfer stages third-party sell-on settlement and new wage/year terms before balance and roster updates. Legacy journal entries remain readable.
- Unknown beneficiaries and buyer-as-beneficiary claims are rejected; user-initiated transactions and post-sale roster refill remain outside this scope.

## V 1.0 Beta · Navigare și activări demo · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-lock1`, aplicat peste `c1d7d2e`. [Jocul în producție](https://managerfootballworld.com/)

- Meniul lateral de desktop urmărește marginea antetului, inclusiv la derularea paginii.
- MF Store afișează catalogul. Activările demo și restaurarea lor sunt suspendate, iar World Studio Full Control și editarea prin produse sunt blocate. Edițiile și activările deja salvate se păstrează în registrul local. Instrumentele PRO rămân disponibile celor care aveau deja o ediție eligibilă.
- Chromium a verificat poziția meniului la derulare, blocarea accesului la editor și actualizarea PWA cu trei cariere sintetice și drepturi demo deja înregistrate.

## V 1.0 Beta · Documente legale · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-legal1`, aplicat peste `07ddcad`. [Jocul în producție](https://managerfootballworld.com/)

- Termenii și condițiile și Politica de confidențialitate sunt disponibile în română și engleză de pe ecranul de pornire și din **Joc → Despre joc**. Aplicația le stochează și pentru citire offline.

## V 1.0 Beta · Corecție de afișare · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5-ui1`, aplicat peste R5 (`cf1dd7b`). [Jocul în producție](https://managerfootballworld.com/)

- Ecranul cu sloturile de carieră afișează **V 1.0 Beta**. Mesajul despre plăți este disponibil în română și engleză.

## V 1.0 Beta · Master Engine v21 R5 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r5`, aplicat peste R2 (`00ea81b`). [Jocul în producție](https://managerfootballworld.com/)

- **Joc → Despre joc** afișează **V 1.0 Beta**. Identificatorul tehnic R5 rămâne disponibil în diagnostice.
- În profilul Master, plata principală și mutarea jucătorului se confirmă împreună în cele două fluxuri de transfer între cluburi AI. Clauzele de revânzare, actualizarea contractului și completarea lotului rămân operațiuni separate.
- R5 include prioritizarea angajărilor după strategia delegată, protecția staffului activ împotriva retrogradărilor automate în criză și validarea istoricului financiar Master.
- Au trecut 297 de verificări statice și 43 de teste Master. O carieră sintetică din Canada a trecut în sezonul 2, cu seed 2917. Actualizarea PWA din R2 a păstrat toate cele șase cariere sintetice, inclusiv una cu Master activ și cu jurnal financiar.

## MF 3.1 Seven Worlds RC8 · Master Engine v21 R2 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8-master-integration-r2`, integrat peste `715793b`. [Jocul în producție](https://managerfootballworld.com/)

- Poți activa profilul experimental **Master** din **Club → Facilități → Planul de investiții și condițiile strategice → Motorul carierei**. Carierele existente pornesc cu profilul RC8.
- Master folosește o rezervă de șase luni la cheltuielile eligibile, înregistrează fluxurile de numerar și ajustează regulile salariale la retrogradare și recuperarea între sezoane. Indicatorii economici și sportivi se actualizează pentru asociațiile cu date suficiente.
- Verificările statice și suita Master au trecut în Node 24. Profilurile Original din RC8 și R2 au avut rezultate identice pentru datele comparate în opt etape, cu seed 2917. [Detalii și limite](docs/master-integration-r2.md)
- Câte un sezon complet Master și trecerea la sezonul 2 au trecut în România, Anglia și Canada. Chromium a verificat activarea Master, salvarea jurnalului după un meci, reîncărcarea offline și păstrarea celor șase cariere sintetice la actualizarea din RC8.

## 2026-12-07 - 3.1-seven-worlds-rc8-master-integration (local candidate)

Explicit Master profile, cent-based cash journal, AI wage protection, negotiated renewal floor, differentiated asset priorities and measured SPI persistence. Static 297/297; Master 22/22; selected RC5/RC7/RC8 8/8. Full season, browser, historical saves and cloud acceptance pending. See docs/master-integration.md. No deployment.

## 3.1-seven-worlds-rc8-master-unified (candidate)

Base 9e7d89a; cumulative local patch, not deployed. Two paid AI-to-AI paths use checked cent settlement for modern economy profiles. Seasonal diagnostic reports are retained for the last five seasons and displayed in the strategic plan. Original profile retains legacy behavior. Existing player, staff, league and competition engines retained. Full transaction/contract and migration acceptance pending; see docs/master-unified.md.

- Includes CNT v1.9 reference indices and observed SPI; six optional delegated project priorities; bounded paired-transfer journal and codec checks.
- Tests: static 297/297; Master 15/15; selected existing RC8 9/9. Romania full-season test interrupted (25 s); browser/cloud/history acceptance pending. Node 22.16.0. No deployment.

## MF 3.1 Seven Worlds RC8 – Master IMP-01 (local candidate)

Base archive `9e7d89a`; build `3.1-seven-worlds-rc8-master-imp01`. Not deployed.

- Added a pure integer-cent transfer quote/commit contract, preserving RC8 4% commission rounding.
- Added developer-only opt-in shadow audit for the AI buyer debit in modern economy profiles. Original and non-opt-in careers retain existing settlement; no visible player-facing changes.
- Static 297/297 before and after; targeted baseline 9/9; candidate 14/14 (5 new). Node 22.16.0. Full engine, historical-save, browser, physical PWA and real Drive checks not run. See `docs/master-imp01.md`.

## MF 3.1 Seven Worlds RC8 · 7 decembrie 2026

Build `3.1-seven-worlds-rc8`, aplicat peste RC7 (`b6e25d0`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- **Competiții → Fotbal mondial → Clasament mondial al cluburilor** afișează coeficientul calculat din participări, rezultate și bonusuri de finală. Noua scară pornește după primul sezon încheiat în RC8. Poți vedea evoluția clubului pe ultimele cinci sezoane înregistrate.
- Cupele regionale și mondiale și departajările simulate la penalty-uri folosesc aceeași formulă pentru puterea nominală a echipelor. Loviturile interactive păstrează evaluarea individuală a jucătorilor.
- Forma și moralul se afișează cu o zecimală când este necesar. Valorile din salvări își păstrează precizia. [Formula coeficientului și limitele verificărilor](docs/rc8-international-balance.md)
- Au trecut 297 de verificări statice, 15 teste țintite și câte un sezon în România, Anglia și Canada, cu seed 2917. Chromium a verificat afișarea valorilor și apariția istoricului după primul sezon. Actualizarea PWA din RC7 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC7 · 7 decembrie 2026

Build `3.1-seven-worlds-rc7`, aplicat peste RC6 (`7f87274`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- Directorul general coordonează prioritățile de recrutare și investiții. Fizioterapeutul contribuie la recuperare alături de medic. Profilurile economice moderne prioritizează posturile esențiale și protejează jucătorii necesari lotului.
- **Club → Responsabilități** și **Club → Facilități → Planul de investiții și condițiile strategice** afișează priorități, motivele amânărilor și progresul pe ultimele cinci sezoane înregistrate. Indicele este orientativ. Aprobările rămân obligatorii pentru acțiunile setate pe **Cu aprobare**.
- Au trecut 297 de verificări statice și câte un sezon simulat în România, Anglia și Canada, cu seed 2917. Echilibrul pe termen lung rămâne de măsurat. [Detaliile patchului și formula indicelui](docs/rc7-governance.md)
- Chromium a verificat panoul pe mobil, înregistrarea progresului la final de sezon și păstrarea lui după reîncărcare. Actualizarea PWA din RC6 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC6 · 7 decembrie 2026

Build `3.1-seven-worlds-rc6`, aplicat peste RC5 (`68326d1`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/)

- Modul Turbo este activ implicit în **Joc → Instrumente PRO → Simulare** pentru 1, 5 sau 10 sezoane. Progresul se actualizează mai rar. Simularea se oprește în continuare la deciziile manuale și păstrează obiectivul când o reiei.
- Motorul reutilizează calculele economice de bază ale ligilor. Regulile personalizate folosesc în continuare numărul curent de cluburi.
- Au trecut 297 de verificări statice. Într-un sezon sintetic canadian, seed 2917, RC5 și RC6 au produs aceeași stare finală. Workerul a trimis 14 actualizări de progres în RC5 și 7 în RC6. Timpul pe telefoane rămâne de măsurat. [Detaliile patchului](docs/rc6-turbo.md)
- Chromium a verificat oprirea și reluarea simulării PRO. Actualizarea PWA din RC5 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds RC5 · 7 decembrie 2026

Build `3.1-seven-worlds-rc5`, aplicat peste RC2 (`74b015c`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Clasament mondial gratuit, cu filtre și comparații între cluburi. Indicele global al finalelor documentate este experimental și separat de coeficienții de calificare. [Regulile clasamentului](docs/rc4-global-rankings.md)
- Fișele staffului arată efectul nivelului curent și diferența salarială pentru nivelul următor. Profilurile economice moderne protejează titularii și adaptează propunerile de transfer și reînnoire. [Regulile staffului](docs/rc5-smart-staff.md)
- Include optimizările RC3 pentru simulare și păstrează corecțiile pentru Anglia D6 și navigarea cu tastatura. [Benchmarkul RC3](docs/rc3-high-speed.md)
- Căutarea din clasamentul mondial găsește cluburile după numele afișat și după numele original.
- Node 24 a trecut 297 de verificări statice și câte un sezon simulat în România, Anglia și Canada. Chromium a verificat clasamentul, fișele staffului și actualizarea PWA din RC2 cu șase cariere sintetice.

## MF 3.1 Seven Worlds RC2 · 6 decembrie 2026

Build `3.1-seven-worlds-rc2`, aplicat peste RC1 (`8e2edcb`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Căutare după nume în lot, contracte, piață, academie, împrumuturi și loturile AI. Istoricul are filtre după sezon și club și afișează cinci înregistrări odată.
- Clasamentul coeficienților folosește ultimele cinci sezoane înregistrate. La egalitate are prioritate sezonul cel mai recent care departajează asociațiile. Calificările europene folosesc aceeași formulă pentru titularii cluburilor gestionate și ai cluburilor AI.
- Sunt păstrate compatibilitatea cu salvările Anglia D6, navigarea cu tastatura și selectorul accesibil de temă. [Detaliile pachetului](docs/rc2-smart-interface.md).
- Node 24: 282 verificări statice. Chromium a verificat paginarea istoricului, căutarea în lot și piață, coeficienții și salvarea Anglia D6. Actualizarea PWA din RC1 a păstrat toate cele șase cariere sintetice. Un test cu seed 2917 a confirmat 36 de cluburi per cupă europeană și 108 cluburi distincte.

## MF 3.1 Seven Worlds RC1 · 6 decembrie 2026

Build `3.1-seven-worlds-rc1`, aplicat peste Preview 10 (`ae783ff`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Profilul economic și rezerva se salvează automat. Profilul ales este vizibil și în finanțele detaliate, la birou și în simularea PRO.
- Raportul de meci permite comutarea între terenul 2D și Match Centre 2.0. Biroul se poate restrânge, patrimoniul afișează istoricul în tranșe, iar World Studio grupează instrumentele.
- Păstrează corecția pentru salvările Anglia D6, accesul la culorile clubului și etichetele accesibile ale selectorului de temă.
- Node 24: 282 verificări statice și 63 de teste țintite. Chromium a verificat salvarea automată a mandatului, comenzile meciului în ambele afișări, paginarea patrimoniului și grupurile World Studio. Actualizarea PWA din Preview 10 a păstrat șase cariere sintetice.

## MF 3.1 Seven Worlds Preview 10 · 6 decembrie 2026

Build `3.1-seven-worlds-preview10`, aplicat peste Preview 2 (`bcfb0b4`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Adaugă biroul configurabil, centrul de meci, ilustrații pentru stadioane și panorame ale patrimoniului clubului, managerului și lumii, bazate pe datele carierei.
- Îmbunătățește simularea PRO cu raportul staffului și reluarea până la ținta aleasă în cadrul aceleiași sesiuni. Deciziile manuale opresc rularea.
- Extinde mandatul financiar cu rezervă protejată și plafon comun pentru cheltuielile delegate. Păstrează activările demo și compatibilitatea cu carierele Anglia D6.
- Node 24: 282 verificări statice. Am simulat câte un sezon în România, Anglia și Canada, cu seed 2917. Chromium a verificat modulele noi, reluarea simulării PRO în aceeași sesiune și actualizarea PWA din Preview 2 cu șase cariere sintetice.

## 3.1 Seven Worlds - Preview 9 (2026-12-06)

- Base: supplied Preview 8 ZIP. Living Club adds four original offline SVG stadium illustrations based on current capacity (below 3,000; 3,000–19,999; 20,000–59,999; 60,000+). These are visual categories, not league or professional status. Current capacity, fans, estimated occupancy, academy and training levels are read from the active career. Ongoing stadium projects show current versus projected capacity and remaining steps; no historical data is invented.
- Available in the optional Club & Stadium office module and the existing Facilities stadium card. Updates on render and dashboard customization; no editing controls, new save keys, or engine changes. Existing investment controls are untouched. RO/EN, existing seven theme styles and offline inventory retained.
- Verification: 267/267 static checks; 25 targeted Node tests (6 Living Club tests including mock DOM route refresh; 19 regression tests across office, themes, match centre, command centre and offline). Eight core files byte-identical to Preview 8. Browser, physical device, real PWA upgrade, full economic audit and commercial licensing not validated in this patch. No deployment. Historical stadium timeline is not implemented.

## 3.1 Seven Worlds - Preview 8 (2026-12-06)

- Base: supplied Preview 7 archive. PRO Command Centre adds read-only cash, squad value and recent staff log during long simulation and session-local report. Removes manual-decision bypass from UI and worker. Resume retains target end season within current career object and page session; cancellation still discards uncommitted worker run. No changes to sport/economic engine, save schema or entitlement policy.
- Advanced editor remains separate; tool dialog accepts only navigation, backup, reporting and simulation actions. Existing simulations and manual staff controls elsewhere remain available. 252/252 static checks; 22 targeted tests passed (2 simulation worker, 2 command-centre, 18 regression). First command-centre test setup lacked MF Challenges; loaded dependency and reran. Full browser, real long seasons, commercial licensing and resume after reload not validated.

## 3.1 Seven Worlds - Preview 4 (2026-12-06)

- Base: supplied Preview 3 ZIP; no Git history. Non-original profiles with dynamic limits and automatic finance can propose essential academy promotions or zero-fee free-agent recruitment when squad size is under 18 or a starting position is uncovered. Cost of the full two/three-year wage commitment plus projected baseline deficit must fit above the protected floor; recurring payroll and profile-specific revenue caps and existing signing rules remain in force. Buy/youth approval modes retain their normal approval workflow; manual finance does not enable the exception.
- Preventive sale proposals target surplus non-starters with significant wages in a recurring deficit, only in transfer windows and with delegated finance and sale authority. Existing market execution and approval rules apply. No forced sale or automatic infrastructure reduction added. Financial policy wage-growth checks also cover approval-mode contracts. Original profile retains existing rules.
- Verification: 222/222 static checks; five distinct targeted tests passed (three prior regression tests, two new policy tests using synthetic Canadian careers seed 2917 and mocked financial inputs). An initial sale test failed due to a test fixture attempting to overwrite a const; corrected and rerun successfully. Full transfer execution, season transitions, long-run financial results, browser and commercial billing not validated. No production deployment. Existing emergency season rollover recruitment is unchanged.

## 3.1 Seven Worlds - Preview 3 (2026-12-06)

- Base: supplied Preview 2 archive (not a Git checkout). Retains seven themes and local demo activation persistence; no real commerce integration.
- Optional fixed capital reserve per career (0–10 billion EUR), with new editor equity injections recorded separately. Existing careers default to Original and a zero configured reserve; historical equity is not reconstructed. Non-original profiles apply when finance is delegated. Existing wages, mandatory costs, manual transactions and sporting outcomes can still reduce cash below the reserve.
- Shared annual discretionary spending ceiling across staff, transfers and facilities; checks immediate cash and incremental annual wage exposure. Staff wages were already included in weeklyWages and are not deducted twice. Recovery renewal offers can use an existing wage as the ceiling instead of the zero growth allowance, subject to existing affordability/contract rules. Conservative and Balanced may decline optional staff renewals at natural expiry when both staff hiring and finance are automatic, estimated operations are in deficit and staff payroll exceeds 8% of recurring revenue. Core roles and explicitly assigned specialists are excluded from this new rule.
- Original economy mandate unchanged. No promise of profit, no retroactive refund, no new independent world economy. Essential recruitment under a zero discretionary envelope and full long-term sustainability remain open.
- Verification: 222/222 static checks; 3/3 targeted Node tests (synthetic Canadian career seed 2917, codec persistence, original parity, reserve and annual cap, local demo activation). Real supplied FC Ambitia S138 save parsed, validated and migrated in memory; five profile snapshots and fixed-reserve check passed. No full season, browser, physical mobile, actual purchases or cloud validation. No deployment. Audit command: node scripts/audit-mf31-capital.mjs /path/to/save.json.gz.

## MF 3.1 Seven Worlds Preview 2 · 6 decembrie 2026

Build `3.1-seven-worlds-preview2`, aplicat peste Preview 1 (`cd4ffb4`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazinul MF păstrează ediția și activările demo permanente pe dispozitiv. **Export demo** și **Restaurare demo** transferă activările între dispozitive. Pachetele de capital rămân în afara exportului.
- În **Club → Responsabilități → Mandat**, profilurile Conservator, Echilibrat, Ambițios și Agresiv stabilesc plafoane pentru cheltuielile delegate. Carierele existente pornesc cu **Motor original**.
- Păstrează cele șapte teme, simularea PRO și compatibilitatea cu salvările Anglia D6.
- Node 24: 222 verificări statice și 32 de teste țintite. Chromium a verificat preferința economică, transferul activărilor demo, cele șapte teme, o carieră din Anglia D6 și simularea PRO. Actualizarea PWA din Preview 1 a păstrat toate cele șase cariere sintetice.

## MF 3.1 Seven Worlds Preview 1 · 6 decembrie 2026

Build `3.1-seven-worlds-preview1`, aplicat peste Global PRO Simulation (`ad4186e`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Șapte teme gratuite, selectabile din bara de sus, meniul Club HQ și **Joc → Afișare**. Modern Football este implicită. Mobile First mută navigarea jos și pe desktop.
- Tema se salvează pe dispozitiv. Preferința rămâne separată de carieră și de accentele premium. Sunt păstrate simularea PRO și corecțiile pentru salvările din Anglia D6.
- Node 24: 222 verificări statice și 37 de teste țintite. Chromium a verificat toate cele șapte teme pe mobil și desktop, sincronizarea selectoarelor, persistența și salvarea carierei. Actualizarea PWA din Global PRO Simulation a păstrat șase cariere sintetice.

## MF 3.0 Global PRO Simulation · 6 decembrie 2026

Build `3.0-global-pro-simulation`, pornind de la Global Final Build (`835a96b`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- **Joc → Instrumente PRO → Simulare** oferă simulare continuă de 1, 5 sau 10 sezoane, cu trecere automată între sezoane și decizii ale staffului în limitele mandatului.
- Simularea se oprește la decizii manuale sau la aprobări și salvează progresul valid. Anularea abandonează rularea curentă. Motorul folosește regulile și formatul existent al carierelor.
- 207 verificări statice. În Chromium, simularea a fost anulată, oprită la pauză, redeschisă și reluată până la sfârșitul sezonului. Actualizarea PWA din Global Final Build a păstrat toate cele șase cariere sintetice și a respins resursele lipsă sau amestecate.
- PRIV-01 rămâne pe TEST.

## MF 3.0 Global Final Build · 6 decembrie 2026

Build `3.0-global-final-build`, publicat ca beta peste producția `724b3ca`, cu buildul TEST `d590fe9` ca sursă.

- Extinde piramida fotbalistică și permite fondarea unui club în ultima divizie disponibilă, inclusiv în divizia 6 din Anglia. Adaugă interfața RO/EN și afișarea orientativă a sumelor în alte monede, cu bugetele contabilizate în EUR.
- Corectează redeschiderea carierelor din ligi cu peste 90 de cluburi interne, redeschide accesul direct la culorile clubului și așază legătura către conținut prima în ordinea navigării cu tastatura.
- Node 24: 207 verificări statice. Cinci verificări Chromium au trecut, inclusiv culorile clubului, navigarea cu tastatura și redeschiderea carierei din Anglia D6. Actualizarea PWA din Alpha 1 a păstrat șase cariere sintetice și a respins resursele lipsă sau amestecate. [GitHub Pages](https://bkm2026-web.github.io/manager-football/).
- PRIV-01 rămâne pe TEST. Completarea traducerii, instalarea pe telefoane și verificarea Drive pe două dispozitive sunt urmărite în [planul de acceptare](docs/final-build/acceptance.md).

# 3.0-global-final-build — 2026-12-06

- Base: RC8 archive; no Git history. Public-beta test candidate, not stable production.
- Financial and league audit tools now enumerate the expanded pyramid, validate the actual starting division, and reject incomplete financial runs. Added a configurable short AI financial stress test.
- English localization of save transfer status, destination, and format messages; no sporting engine or save schema changes.
- Geographic uniqueness and rural classification improvements deferred to 3.1 by owner agreement.
- Node 22: 207 static checks, 24 targeted tests, one English D6 financial season and separate D6 rollover audit passed; 69 AI clubs in nine associations passed two synthetic settlement cycles. 500-cycle stress run timed out. Browser, physical mobile, real Drive, historic saves and complete dynamic localization remain open. See docs/final-build/acceptance.md.

# Global RC 8 — Release readiness (2026-12-06)

- Updated release metadata and offline inventory; no gameplay or save schema changes. Static 207/207 and targeted tests 23/23 passed on Node 22.16.0. Chromium navigation blocked by administrator policy. Geographic gates remain open. Added manual acceptance matrix in docs/rc8/release-gates.md. No deployment; NO-GO.

# Global RC 7 — Production validation

- Release identifier updated; no sporting engine changes.
- 207 static checks and 74 selected unit tests passed on Node 22.16.0. Two synthetic migrations from the original supplied archive passed. Browser suite blocked by missing playwright-core. Geographic gates remain unmet. No deployment or production approval. See docs/rc7/release-gates.md.

## 3.0-global-rc6 — English live polish (2026-12-06)

- Localize the live key-moment display, shots, opposition tactical decisions, substitution reasons and replay fallback labels; retain original saved strings and unknown events.
- Base RC5 Preparation ZIP SHA-256 ebb4c4d8862324beea3a9d13578da018b769372c9bc35ec704139c525ea6243e. Node 22.16.0: static 207/207, localization 10/10, offline simulated 4/4. Static audit 628 marked nodes, zero candidates under its limited heuristic. Browser, full dynamic coverage, historic saves and real Drive not verified. Geographic gates remain open. No deployment.

# RC5 geographic preparation (runtime RC4)

- Added a read-only replacement planner and a 380-entry geographic backlog. No catalog replacements made: source extracts unavailable. Existing release gates remain open. See docs/rc5.

## 3.0-global-rc4 — Final release audit (2026-12-06)

- Updated release metadata, offline inventory and README. No sporting, storage or Drive code changes.
- Base RC3 ZIP SHA-256 dbe545d14a25761586a2884901ac29ac1e9f0a30438ab6d5e82c380a9a6675ef. Node 22.16.0. Static 207/207; selected unit tests including offline 73/73; England season 50 matches, no reported errors or warnings. Strict geographic audit fails two gates; production approval withheld. See docs/rc4. No deployment.

## 3.0-global-rc2 — Targeted release validation (2026-12-06)

- Ten additional English match commentary patterns; original saved text and sporting engine unchanged. Added repeated synthetic lower-pyramid exchange test (10 cycles, 160 moves).
- Base RC1 ZIP SHA-256 59f50551096dd679325e56c609ff59a6c1effeddf94ff645444119745f4ce6c2; Node 22.16.0. Targeted tests 15/15; static 207/207; heuristic static audit zero candidates. No full season, browser, historical migration or real Drive validation. See docs/rc2. No deployment.

## 3.0-global-rc1 — Release preparation (2026-12-06)

- English PWA metadata, release ID and asset versions, refreshed README and release gate checklist with draft store copy. No engine, save schema or Drive configuration changes.
- Base Beta 5 ZIP (SHA-256 f404ac996ada02c1a578a75b942a10f6bb8dfbc020a416cdf7621b49b2387606); no Git history. Node 22.16.0. Static 207/207; selected global, engine, lineup, catalog and feedback tests 67/67; heuristic i18n audit zero candidates, 628 marked nodes. Logs in docs/rc1. Full suite, engine seasons, browser, historical saves, phone installation and real Drive not rerun. Production gates remain open; no deployment.

## 3.0-global-beta5 — AI selection optimization (2026-12-06)

- Cache effective player rating within each AI lineup sort only; retain stable order, tie-breaks and all sporting formulas.
- Base: Beta 4 ZIP (no Git history). Node 22.16.0, seed 2917. Benchmark 200 clubs, 6000 plans per sample, five samples: median 250.66 ms baseline, 122.29 ms candidate; all sampled plans exactly equal. England D6 one-season audit 23 matches, 40067 AI matches, no errors/warnings; three-season audit 69 matches, no errors/warnings. Static 207/207; selected engine, lineup and activation tests 26/26. Raw reports in docs/beta5. No claims of mobile, memory, historical save or Drive validation; no deployment.

## 3.0-global-beta4 — Stability validation (2026-12-06)

- Added `--lowest` to the engine audit for From Scratch careers; report now includes season rows and AI match count. Added expansion identity tests to the default unit suite (suite not rerun here). No sporting engine or save changes.
- Base: Beta 3 ZIP; no Git history. Node 22.16.0, seed 2917, accesibil. England top division and lowest division each completed one season (50 and 23 club matches respectively), no audit errors/warnings. Multi-country three-season command exceeded 240-second process limit; no completed report. Static 207/207. Raw reports in docs/beta4. No performance optimization demonstrated, browser, historical saves, phone or Drive validation; no deployment.

## 3.0-global-beta2b — Challenge localization (2026-12-06)

- English descriptions and goals for all 20 challenges, categories, eligibility, status and known progress details; preserve Romanian source strings, filter values and certification logic. Additional static gameplay labels localized.
- Static audit: 432 marked nodes, 193 remaining heuristic candidates (previously 240). Not full English coverage.
- Base: Beta 2 ZIP; Git SHA unavailable. Static 207/207; localization 7/7; full MON-04 run timed out after seven activation/codec cases. Browser, historical saves, full seasons and real Drive not verified. No deployment.

## 3.0-global-beta2 — International localization candidate (2026-12-06)

- Expanded the English dictionary by 386 entries compared with Beta 1; 372 literal interface elements explicitly marked for translation, plus controlled navigation labels and 14 legacy match-commentary templates. Original Romanian text, state values and IDs remain unchanged; unmatched commentary is preserved.
- Added `node scripts/audit-i18n.mjs`, a heuristic inventory of untranslated static literals with Romanian diacritics (240 unique candidates remain; excludes dynamic text and strings without diacritics). English localization remains incomplete.
- Base: Beta 1 ZIP, Git SHA unavailable. Node 22.16.0. Static 207/207; Global tests 33/33; core/lineup/catalog/feedback 31/31. Chromium launched but local HTTP navigation failed with ERR_BLOCKED_BY_ADMINISTRATOR. Full seasons, historical saves, offline phone installation and real Drive not tested. No deployment.

## 3.0-global-beta1 — Stability candidate (2026-12-06)

- Updated engine audit to include 19 expansion leagues and 228 provisional clubs; catalog gate now checks 174 leagues and 2590 unique names. No sporting or save schema changes.
- Base: Alpha 7 ZIP; Git SHA unavailable. Node 22.16.0 (documented target Node 24). Global tests 30/30, core/catalog/lineup/feedback tests 31/31; catalog audit 5/5. Romania season seed 2917, accesibil, timed out at 9000 ms; no completed season established. Historical saves, browser, phone PWA and real Drive not verified. No deployment.

## 3.0-global-alpha7 - Global Community (2026-12-06)

- Public career summary in Club / Career, bilingual text sharing and JSON export, without account identifiers or financial data. Self-reported, sandbox and partial-history labels. No server or leaderboard.
- Base: Alpha 6 archive; Git commit unavailable. Static 207/207 and community tests 3/3 passed. Browser sharing, historical saves, phone installation and Drive not tested. No deployment.

## 3.0-global-alpha6 (2026-12-06) — From Village to World Champion

- Free milestone journal in the existing From Scratch career screen, tracking the founding club, first promotion, top tier, academy level 3, 10,000-seat stadium, national, continental and world titles. RO/EN panel; observed milestones retain their season and stop updating after leaving the founding club. No gameplay or monetary rewards. Unknown legacy origins are not inferred.
- Base: supplied Alpha 5B archive; no Git history. Static 199/199; dedicated tests 3/3 including English tier six, seed 2917, and synthetic milestones. Full seasons, browser, historical saves, phone PWA and Drive not verified; no deployment.

## 3.0-global-alpha5b (2026-12-06)

- Lower-tier recurring revenue ceilings derive from national second-tier ceilings (42% per additional tier); Romanian ceilings unchanged. Wage scaling uses the same base. New non-Romanian lower-tier clubs receive smaller starting budgets and venues. Existing balances and contracts are not rewritten; future revenue and wage offers can change. Parameters are fictional, not calibrated against real accounts.
- Base: Alpha 5 ZIP, no Git commit available. Static 199/199; economy and currency tests 4/4; activation test passed (England tier 6, seed 2917). No full season, browser, historical saves, phone or Drive validation; no deployment.

## 3.0-global-alpha5 — International Economy (display foundation)

- Optional EUR equivalents in GBP, USD, BRL, JPY and RON on main engine-rendered screens; fixed fictional rates, not live FX. EUR remains the primary amount, accounting and input currency. Preference separate from saves. Historical messages and hard-coded EUR fields unchanged.
- No changes to sporting or economic balance formulas. Base: supplied Alpha 4D archive; no Git history.
- Static 199/199; global tests 22/22 (including English tier-six initialization, seed 2917). English full-season command timed out; browser, historical saves, phone PWA and Drive not verified. No deployment.

## 3.0-global-alpha4d — Expanded World

- New careers use 174 leagues and 2,590 clubs, including 19 additional divisions and 228 provisional fictional clubs. Existing careers without deepPyramidVersion retain the original structure.
- Dynamic domestic and foreign fixtures, onboarding and tier 5/6 economic defaults. Save validation permits up to 99 domestic clubs (IDs below 100).
- Node VM: 12 focused tests passed, seed 2917; English sixth-tier career, calendar and save validation. Full seasons, browser, historical saves and Drive remain unverified.

## 3.0-global-alpha4b — Deep Football Pyramid (foundation)

- Generic adjacent lower-tier exchanges for domestic and foreign season settlement, excluding clubs already selected for tier 1/2 exchange; two direct exchanges per boundary. Romanian special rules unchanged.
- Cup preliminary selection includes all domestic tiers.
- No new divisions activated: catalog, career construction, finance, save validation and UI still require versioned integration. Existing IDs and catalog unchanged.
- Checks: static 191/191; synthetic pyramid 5/5; catalog identity, onboarding and localization 8/8. Full seasons, browser, historical saves, phone PWA and real Drive not run. No deployment. Base: supplied Alpha 4 ZIP, no Git history.

## 3.0-global-alpha4 — National identity (partial expansion)

- 405 display-only club aliases across 10 associations using existing GeoNames localities; Romanian labels, engine keys and geography catalog unchanged. Fictional combinations, not licensed real clubs. Existing geographic careers also display the updated aliases; custom names take precedence.
- Expanded player first/surname pools in the same 10 associations; existing saved player names are not rewritten. Future generated names may differ for identical seeds.
- No league expansion or promotion/relegation changes: requires a separate versioned simulation migration.
- Checks: 191 static, 7 catalog/onboarding/localization tests, 2 identity tests (see test run). Browser, historical saves, full seasons and real Drive not verified. Base: supplied Alpha 3 ZIP; no Git history or deployment.

## 3.0 Global Alpha 3 - 2026-12-06

- From Scratch now supports all 79 associations and starts in their lowest playable tier. Romania retains four tiers. Promotion achievements only credit tiers actually reached from below; existing achievement IDs and legacy defaults remain.
- Shared division lookup for onboarding and career creation; removed the inactive zero-valued continental boost. RO/EN onboarding wording updated.
- Base: supplied Alpha 2 ZIP; Git commit unavailable. Static checks 191/191; localization/onboarding 6/6; synthetic career creation (seed 2917, Realist, Romania, England, Canada) 3/3. No full season, browser, historical save or cloud verification. No deployment. Country economy and competition rules remain partly Romania-based.

## 3.0 Global Alpha 2 — 2026-12-06

- Base: supplied MF-3.0-Global-Alpha1.zip (no Git history).
- RO/EN selector, browser-language default, independent local preference, presentation-only dictionary and English country labels. Initial onboarding and main navigation partially localized; untranslated strings retain Romanian. No simulation or save schema changes.
- Offline inventory includes the localization module; active entry aliases and release URLs updated. Legacy entry and Drive configuration unchanged.
- Checks: 191/191 static; 5/5 focused localization/onboarding tests. Six historical save tests blocked by missing Git history. Chromium navigation blocked by administrator policy; real browser, offline installation and cloud acceptance remain outstanding.
- No deployment or merge. Full gameplay localization remains a separate task.

# Changelog

Istoricul patch-urilor pentru Manager Fotbal, cu modificările, testele executate și linkurile GitHub.

## 3.0 Global Alpha 1 · 6 decembrie 2026

Build local `3.0-global-alpha1`, bază `01affac186121a0795b3e7996ac035e4cb8b9e4e`; nepublicat.

- Identitate de lansare MF – Football World; selecție explicită a țării, grupată pe șase regiuni, cu alegere aleatorie. Fără țară preselectată pentru carierele obișnuite.
- Catalogul, motorul sportiv, cheile și formatele salvărilor și accesul offline sunt păstrate. Provocarea existentă De la zero rămâne legată de România și Liga 4.
- Verificări: 183/183 statice PASS; 3/3 teste catalog și onboarding PASS; un sezon România PASS (seed 2917, 53 meciuri, fără erori sau avertismente). Auditul Anglia/Canada nu a fost finalizat; browser, PWA pe dispozitiv, migrare istorică și Drive real nevalidate. Nu este o versiune de producție.
- Interfața rămâne în română, cu branding englezesc; traducerea integrală, economia, extinderea ligilor și Road to Glory global rămân etape următoare. Vezi `docs/global-roadmap.md`.

## 2.9.5 Complete RC2 · 6 decembrie 2026

Build `2.9.5-complete-rc2`, pe baza `6fa1d02`, cu modificarea de interfață validată în TEST la `08e634b`. [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazinul MF, pachetele tematice, centrul Provocări și World Studio afișează edițiile și produsele demo fără prețuri comerciale. Activările demo păstrează drepturile din Complete Edition.
- Au trecut 183 de verificări statice, 10 teste Studio, două verificări de catalog și drepturi și șase teste Chromium de interfață și PWA. Actualizarea de la `2.9.5-complete` a păstrat toate cele șase sloturi locale de test.

## 2.9.5 Complete · 6 decembrie 2026

Build `2.9.5-complete`, cu MON-04–MON-07 portate din `5071e64` peste `58d3b25`. [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Magazin demo cu 20 de provocări, World Studio Full Control separat și COMPLETE cu acces la World Builder.
- World Builder extinde ligile regulate eligibile, regenerează calendarul și aplică fondul de premiere într-o carieră Sandbox. Profilul global local se poate exporta și importa separat de cariere.
- PRO, ULTIMATE și COMPLETE oferă până la șase sloturi locale și Drive. Legăturile existente se păstrează și după revenirea la FREE.
- Au trecut 183 de verificări statice și simulări în România, Anglia și Canada. Actualizarea PWA din Early Access a păstrat toate cele șase sloturi locale populate cu cariere sintetice.
- PRIV-01 rămâne în TEST. Pentru verificările reale și dependențele de lansare, vezi [roadmapul actual](docs/roadmap.md).

## 2.9.5 Early Access · 6 decembrie 2026

Build `2.9.5-early-access`, pe baza UX-01 (`97d42be`). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Centru de comandă compact, cu alerte grupate, tutorial, recorduri și suport.
- Magazin MF demo și World Studio, cu ediții demonstrative, produse de personalizare și simulare avansată. Jocul de bază rămâne gratuit.
- Șase sloturi locale în PRO/ULTIMATE demo. Google Drive sincronizează sloturile 1–3. Carierele existente în sloturile 4–6 se pot deschide și exporta și în FREE.
- Au trecut verificările statice (167/167), testele unitare și simulările din România, Anglia și Canada. Actualizarea PWA de la LW33 a păstrat toate cele trei sloturi din proba sintetică.

## UX-01 · Centru de comandă compact · 6 decembrie 2026

Build `2.9.5-ux01-centru-rc1` · candidat TEST pe baza `b80dfd09` (MON-03).

- Patru panouri: următorul meci, necesită atenție, clubul tău și centrul meciului.
- O singură listă de priorități, cu maximum trei alerte vizibile și acces la restul prin extindere. Elimină dublurile de contracte și oferte, păstrează avertismentele de lot și deciziile staffului.
- Antet mobil compact; păstrează accesul la ghid, meniul Joc și secțiunile meciului. Provocările premium și identitatea vizuală sunt grupate în rezumatul clubului.
- Motorul, salvările și monetizarea rămân neschimbate. Inventarul PWA actualizat. Detalii și limite: [UX-01](docs/ux01-centru.md).

## MON-03 · Pregătirea produsului · 6 decembrie 2026

Build `2.9.5-mon03-launch-rc1` · candidat TEST pe baza `a73efe21`.

- Editor Sandbox: club AI nou prin înlocuirea unui loc, schimbarea componenței ligilor inferioare și mutări de jucători fără taxe de transfer.
- PRO/ULTIMATE: șase sloturi locale, cu acces la carierele existente și după revenirea la FREE.
- Tutorial, recorduri, obiective de 50/100 sezoane, identitate Club HQ și suport. Fără plăți.
- Detalii și limite: [MON-03](docs/mon03-launch.md).

## MON-02 · Produse premium funcționale · 5 decembrie 2026

Build `2.9.5-mon02-products-rc1`, candidat TEST pe baza MON-01 (`4fd3a53`).

- Toate cele 12 pachete individuale din catalog pot fi activate și folosite: 4 provocări, 4 colecții vizuale și 4 pachete de capital Sandbox. Fără plăți reale.
- PRO: editare în masă, analiză istorică/CSV, simulare avansată; ULTIMATE: PRO plus provocările și colecțiile. Motorul și funcțiile normale rămân gratuite.
- Metadate validate în salvare, confirmare și registru financiar. Motor identic. Detalii și verificări: [MON-02](docs/mon02-products.md).

## MON-01 · World Studio PRO și MF Store · 5 decembrie 2026

Build `2.9.5-mon01-studio-rc1`, candidat pentru testare, bazat pe `d4146a0`.

- Magazin Club HQ cu ediții demonstrative și catalog de extensii; fără plăți reale.
- Editor extins, șabloane Sandbox, analiză, jurnal și anularea ultimei editări în condiții sigure.
- Motor identic cu baza; inventar PWA cu 23 de resurse.
- Detalii, validări și limitări: [MON-01 Studio](docs/mon01-studio.md).

## Curățenie în repository · 5 decembrie 2026

- Eliminate 27 de capturi de validare DES-00–DES-08 din copia curentă. Capturile rămân accesibile în [istoricul Git](https://github.com/bkm2026-web/manager-football/tree/eaa7ed1851eaf6468b05a4978191093005098ca8/docs/codex/evidence).
- Verificările statice confirmă integritatea fișierelor jocului și a inventarului PWA pentru `2.9.5-lw33-hq-rc1`.

## LW33 HQ RC1 · Club HQ · 5 decembrie 2026

Build `2.9.5-lw33-hq-rc1`, pe baza `09b9c25` (LW32 RC5). [Jocul pe GitHub Pages](https://bkm2026-web.github.io/manager-football/).

- Temă Club HQ pentru desktop și mobil; centru de comandă cu datele carierei, priorități, clasament, calendar, presă și mesaje.
- Meniu complet și 1–5 scurtături ordonabile, stocate separat de carieră. Ajutorul contextual RC5 și acțiunile existente rămân disponibile.
- Cardul „Clubul tău” din Centrul de comandă oferă acces la bugetul echipei și Finanțe detaliate.
- Verificări statice 137/137, opt teste unitare Club HQ, simulări în România, Anglia și Canada și verificări Chromium pe mobil și desktop. Vezi [validarea LW33](docs/lw33-club-hq.md).

## LW32 RC5 · Buget pe înțelesul jucătorului · 5 decembrie 2026

Build `2.9.5-lw32-rc5`, pe baza `2.9.5-lw32-rc4`.

- Club și Finanțe arată soldul de azi al echipei, identic cu suma din antet.
- În Finanțe detaliate, fila Sold explică variațiile din registru. Prognoza, rezerva, creditele și registrul extins se deschid separat.

## LW32 RC4 · Clasament, lot și coeficienți · 5 decembrie 2026

Build `2.9.5-lw32-rc4`, pe baza `2.9.5-lw32-rc3`.

- Clasamentul mobil afișează meciurile și punctele. Finanțele clubului sunt accesibile din Club.
- Antrenamentul afișează fiecare jucător din lot și situația dezvoltării lui.
- Coeficienții europeni afișează calculele sezonului și ale clasamentului cu valorile din carieră.

## LW32 RC3 · Ajutor lângă acțiuni · 5 decembrie 2026

Build `2.9.5-lw32-rc3`, pe baza `2.9.5-lw32-rc2`.

- Recomandările de tactică, finanțare, transferuri și investiții se deschid din butonul „?” de lângă decizie.
- La o ofertă sau o lucrare, dialogul arată costul și datele pentru opțiunea selectată.

## LW32 RC2 · Motor și sprijin pentru decizie · 5 decembrie 2026

Build `2.9.5-lw32-rc2`. Bază GitHub `dd8c055e0fe99881a9eab50aa6e5c961b5e6085d` (DES-08).

- Integrează motorul LW31-D3 și păstrează designul din main, fonturile și inventarul PWA actual. Fără resetarea reputației, încrederii sau carierei existente; clubul fondat nu mai poate demite utilizatorul. Obiectivele, retrogradarea și FFP rămân active.
- Reputație și încredere de început după scenariu/dificultate; De la zero are reputație 0. Stafful superior poate compara planuri tactice fezabile, fără bonusuri noi de putere.
- Priorități vizibile la meci; comparație atac/apărare, energie, plan și mandat; necesarul lotului și expirări; costul estimat al transferului pe 52 săptămâni; spațiu salarial și rezervă; costul staffului; priorități de investiții și academie. Nicio decizie nu este executată automat de panourile de informare.
- Simularea sezonului în PRO folosește noul motor în fundal. Anularea păstrează cariera la etapa curentă.
- Importul pe baza GitHub a verificat hashurile pachetului și a regenerat inventarul PWA. Au trecut 122 de verificări statice, 22 de probe LW31, 6 probe LW32 și câte un sezon simulat în România, Anglia și Canada cu seed 2917.
- Actualizarea PWA din DES-08 a păstrat trei cariere sintetice. Testul Chromium a verificat panourile și navigarea la dimensiuni de mobil și desktop. Verificarea pe un telefon fizic și Google Drive real rămâne separată. Validarea LW30 de 100 de sezoane precedă D3. Vezi `docs/lw32-release.md` și `docs/lw32-checklist.md`.

## DES-08 · Fonturi incluse · 4 decembrie 2026

Build `2.9.5-des08-beta`.

- Big Shoulders și Barlow sunt incluse cu licența OFL și se încarcă inclusiv offline.

## DES-07 · Facilități · 4 decembrie 2026

Build `2.9.5-des07-beta`.

- Stadionul are un plan cu extinderea marcată. Facilitățile sunt grupate, iar lucrările, treptele și motivele blocării sunt afișate lângă acțiuni.

## DES-06 · Club și finanțe · 4 decembrie 2026

Build `2.9.5-des06-beta`.

- Clubul arată conducerea, prognoza pe un an și limita salarială din aceleași calcule ca Finanțe. Toate secțiunile sunt disponibile într-o listă.

## DES-05 · Clasament · 4 decembrie 2026

Build `2.9.5-des05-beta`.

- Clasamentul evidențiază clubul, locurile de promovare directă și obiectivul conducerii. Pe mobil apar cele patru coloane esențiale.

## DES-04 · Meci live · 4 decembrie 2026

Build `2.9.5-des04-beta`.

- Ecranul live mobil prioritizează tabela, terenul, cele trei faze recente și comenzile existente. Viteza, vizualizările și raportul complet sunt în panoul de detalii.

## DES-03 · Echipa · 4 decembrie 2026

Build `2.9.5-des03-beta`.

- Primul 11 apare pe teren pe formația curentă, cu posturile adaptate și cele fixate. Fișele jucătorilor se deschid din teren sau din liste.

## DES-02 · Centrul de comandă · 4 decembrie 2026

Build `2.9.5-des02-beta`.

- Cardul meciului are o comandă principală. Lista de pregătire se bazează pe situația carierei și duce direct la secțiunile relevante.

## DES-01 · Navigare pe mobil · 4 decembrie 2026

Build `2.9.5-des01-beta`.

- Bara mobilă are cinci secțiuni. Mesajele cu insignă și Ghidul sunt în antet. Desktop păstrează bara laterală completă.

## 2.9.5 beta · Tema „Nocturnă de stadion” · 4 decembrie 2026

Build `2.9.5-beta`, bază `2.9.4-beta`. Doar stil, în `css/game.css`: structura paginilor, datele și salvările nu se schimbă.

- Culori noi pentru modul întunecat (gazon închis, text „cretă”) și pentru modul luminos.
- Un singur accent, galbenul reflectoarelor, pentru acțiunea principală: bara „Intră în meci”, butoanele principale și rândul clubului tău în clasament.
- Antetul nu mai e o bară verde plină; navigarea de jos și bara laterală de pe desktop marchează secțiunea activă.
- Font condensat pentru cifre și titluri, cu fonturi de sistem ca rezervă; jocul nu încarcă fonturi din rețea.
- [Tokenii, fonturile și fazele următoare (DES-01–DES-08)](docs/design.md)

## 2.9.4 beta · Pornirea meciului · 4 decembrie 2026

Build `2.9.4-beta`.

- PLAY-04 ignoră o comandă de pornire a meciului dacă între timp cariera a fost închisă. Ecranul cu sloturi și asistentul de carieră rămân disponibile.
- PLAY-02 este documentat în [inventarul datelor pentru Google Play](docs/data-safety.md).

## Planificare Google Play · 4 decembrie 2026

- Roadmap-ul Android include șase etape, sarcinile PLAY-01–PLAY-16 și evaluarea externă a build-ului 2.9.2 beta. [Planul Google Play](docs/play-store.md) · [Evaluarea](docs/evaluare-2.9.2-beta.md)
- PLAY-02 documentează datele locale și fluxurile către GitHub Pages, Google Drive, Cloudflare și GitHub Issues. [Inventarul datelor](docs/data-safety.md)

## 2.9.3 beta · Primul 11 · 4 decembrie 2026

Build `2.9.3-beta`, bază `c78d2a5` (2.9.2 beta).

- În modul **Manual**, jucătorii aleși și disponibili au prioritate la locurile rămase după fixările din Tactică. Pot juca și în afara postului. Locurile libere se completează automat.
- Titularii păstrează postul natural de la meciul precedent, dacă formația și fixările permit. Jocul memorează posturile efective la primul fluier.
- Pozițiile fixate în **Tactică → Primul 11** nu mai sunt șterse când stafful alege titularii.
- **Lot → Lot principal** arată când Primul 11 este delegat staffului și ce jucători sunt în afara postului.
- Teste noi în `tests/lineup.test.mjs`. Salvările vechi se încarcă fără modificări. [Detalii și limite](docs/primul-11.md)

## 2.9.2 beta · Interfață și navigare · 4 decembrie 2026

Build `2.9.2-beta`, bază `c7f0cd3`.

- Opțiunile din Antrenament și Patrimoniu se așază pe mai multe rânduri pe ecrane înguste. Numele lungi ale cluburilor au spațiu pentru două rânduri pe mobil.
- Meniurile, fișele, ghidul și legăturile din mesaje deschid direct informația indicată. Bugetul duce la Finanțe, iar indicatorii de pe desktop duc la clasament, finanțe, conducere și rezultate. Adresele pot fi copiate. Fișele jucătorilor folosesc datele carierei selectate.
- Auditul Chromium acoperă 59 de destinații la patru dimensiuni, inclusiv emulare Android. Un dispozitiv Android fizic rămâne de verificat.

## 2.9.17 Preview 1 · MF-015 hotfix 1 · 4 decembrie 2026

Build `2.9.17-preview1-mf015-hotfix1`, bază `d11004c`.

- **Sezon încheiat → Trofee** afișează Supercupa câștigată în sezonul curent, inclusiv în cariere deja salvate la final de sezon. Trofeul apare o singură dată. [Issue #14](https://github.com/bkm2026-web/manager-football/issues/14)
- Regresia a fost verificată cu și fără trofeul în sezonul curent. Suita de motor a încheiat câte un sezon în România, Anglia și Canada cu seed 2917.

## 2.9.17 Preview 1 · MF-015 — Rapoarte și recuperare · 4 decembrie 2026

Build `2.9.17-preview1-mf015`, commitul codului de joc `d68669d`.

- **Raportează o problemă** deschide un raport public precompletat pe GitHub cu descrierea, rezultatul așteptat, tipul și versiunea build-ului. Trimiterea se confirmă în GitHub.
- GitHub Actions etichetează și confirmă primirea. Retrimiterile identice de la același autor pot fi închise automat când raportul inițial este deschis.
- PR-urile marcate ca gata de aprobare trimit proprietarului o mențiune GitHub, disponibilă și prin e-mail conform preferințelor contului.
- Dacă scrierea locală a carierei curente a eșuat, formularul oferă reîncercarea și confirmă rezultatul după recitire.

[Detalii și verificări](docs/mf-015.md) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-012 — Editor PRO · 4 decembrie 2026

Build `2.9.17-preview1-mf012`, commitul codului de joc `3f39218`.

- **Joc → Editor carieră → PRO demo** arată valorile actuale și propuse înainte să salvezi numele unui club sau al unei competiții, ori datele unui jucător.
- Poți reveni la denumirea implicită pentru clubul sau competiția selectată. Căutarea combină țara și numele clubului și acceptă termeni fără diacritice.
- Editorul confirmă salvarea după recitirea copiei locale. Dacă scrierea eșuează, o poți reîncerca în aceeași carieră.

[Teste și limite](docs/mf-012.md) · [PR #12](https://github.com/bkm2026-web/manager-football/pull/12) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-010 și MF-011 · 4 decembrie 2026

Build `2.9.17-preview1-mf010-011`, commitul codului de joc `babfbb8`.

- **MF-010** adaugă progresul către următorul punct de rating în fișa jucătorului și la **Lot → Antrenament**. La meciurile de campionat, minutele jucate influențează progresul. Facilitățile, accentul pe juniori și mentorii contribuie în continuare.
- **MF-011** deschide același meniu **Lot** și **Piață** pe mobil și desktop. Navigarea cu tastatura mută focalizarea la conținutul destinației. Numele de club lungi și cardurile de progres se adaptează la ecrane înguste.

[Teste și limite](docs/mf-010-011.md) · [PR #11](https://github.com/bkm2026-web/manager-football/pull/11) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-009 hotfix 1 · 4 decembrie 2026

Build `2.9.17-preview1-mf009-hotfix1`, bază `a90dae1`.

- Simularea până la finalul sezonului este în **Joc → Editor carieră → PRO demo → Simulare sezon**. Simularea unui singur meci rămâne disponibilă în **Meci**.
- Cele 2.362 de cluburi din catalogul GeoNames folosesc denumiri scurte, precum **FC Șirnea** și **FC Port Hood**. **AFC** diferențiază etichetele care altfel s-ar repeta. Localitățile, cheile interne și denumirile personalizate din cariere sunt păstrate.
- În Chromium au fost verificate numele în carieră, accesul FREE și PRO și anularea simulării fără avansarea carierei. Verificarea motorului a încheiat câte un sezon în România, Anglia și Canada cu seed 2917. Accesul PRO folosește modul demo existent.

[PR #10](https://github.com/bkm2026-web/manager-football/pull/10) · [Catalog și surse](catalog/README.md) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-009 — Transferurile AI · 3 decembrie 2026

Build `2.9.17-preview1-mf009`, commitul codului de joc `764e6fa`.

- Cluburile AI caută întăriri pe toate posturile, în funcție de formație. Pot alege un titular, o rezervă mai bună sau un jucător de perspectivă.
- Un club AI păstrează titularul dacă prima rezervă este prea slabă. Achizițiile respectă bugetul, rezerva de numerar și plafonul salarial.
- Motivul apare în **Piață → Transferuri AI**, în detaliile tranzacției. Patru cariere de test au încheiat câte trei sezoane fără erori. [Teste și limite](docs/mf-009.md)

[PR #9](https://github.com/bkm2026-web/manager-football/pull/9) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-007 și MF-008 · 3 decembrie 2026

Build `2.9.17-preview1-mf007-008`, commitul codului de joc `f786768`.

- Economia folosește venituri și costuri mai apropiate de calendarul clubului. Abonamentele se încasează o singură dată, iar cluburile AI foarte îndatorate pot trece prin restructurare.
- Cupele folosesc confederațiile sportive în carierele noi. Australia concurează în Asia, iar Mondialul fictiv are locuri rezervate tuturor celor șase confederații.
- **Joc → Despre joc** afișează versiunea patch-ului și un rezumat scurt. Auditul a comparat 79 de asociații și a încheiat o carieră completă de 100 de sezoane. Proba de 500 de ani izolează modelul financiar AI. [Teste și limite](docs/mf-007-008.md)

[PR #8](https://github.com/bkm2026-web/manager-football/pull/8) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-006 — Regulamentele campionatelor · 3 decembrie 2026

Build `2.9.17-preview1-mf006`, commitul codului de joc `7b24a37`.

- În carierele noi, Liga 1 folosește play-off de șase și play-out de zece, cu punctele înjumătățite. Liga 2 are un sezon regulat de 21 de etape, play-off și două grupe de play-out. Barajele se joacă tur-retur, iar România păstrează patru niveluri.
- Calendarele pot programa etape libere, iar clasamentele explică formatul și regulile de promovare. Carierele existente păstrează regulile anterioare. Catalogul are 79 de asociații, 155 de ligi și 2.362 de cluburi.
- Auditul a trecut din sezonul 1 în sezonul 2 pentru toate cele 79 de asociații. Verificarea sezonieră a regulamentelor reale rămâne deschisă pentru 60 de asociații. [Teste și limite](docs/mf-006.md) · [Matrice și surse](docs/league-rules.md)

[PR #7](https://github.com/bkm2026-web/manager-football/pull/7) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-002, MF-003 și MF-005 · 3 decembrie 2026

Build `2.9.17-preview1-mf002-003-005`, commitul codului de joc `673a8fa`.

- **MF-002** afișează starea Drive pentru fiecare slot și validează răspunsul înainte să confirme o copie. Limita de 4 MiB include corpul cererii multipart. Erorile temporare amână cererile următoare și divergențele păstrează ambele copii.
- **MF-003** reutilizează cariera deja validată la pornire și rezumatele sloturilor. Benchmarkul urmărește crearea, citirea, filtrarea transferurilor, avansarea, simularea, salvarea și exportul.
- **MF-005** adaugă 2.362 de nume de club fictive, legate de localități GeoNames, pentru carierele noi. Numele proprii și carierele existente își păstrează identitatea.
- Proprietarul a confirmat salvarea în Google Drive și transferul carierei între două dispozitive reale. Testele automate au verificat și sincronizarea celor trei sloturi, restaurarea și păstrarea copiilor divergente. Măsurătorile pe Android și după 100 și 500 de sezoane simulate integral, precum și confirmarea rurală a celor 152 de localități marcate, rămân deschise. [Dovezi și limite](docs/mf-002-003-005.md)

[PR #6](https://github.com/bkm2026-web/manager-football/pull/6) · [Publicare GitHub Pages](https://github.com/bkm2026-web/manager-football/deployments/github-pages)

## 2.9.17 Preview 1 · MF-004 — Actualizări PWA · 3 decembrie 2026

Build `2.9.17-preview1-mf004`, commit de producție `d22b256`.

- Service worker-ul verifică amprentele SHA-256 ale celor 14 resurse înainte să ofere actualizarea. Păstrează o copie offline completă a versiunii anterioare și o poate folosi când cache-ul curent este incomplet.
- Activarea din joc așteaptă confirmarea salvărilor locale. Comanda **Joc → Salvări și sloturi → Verifică actualizările** permite reîncercarea după reconectare.
- Verificat în Chromium cu service worker și IndexedDB reale. Au trecut instalarea curată, actualizarea lentă, respingerea resurselor lipsă sau din altă versiune, intrarea veche offline și păstrarea celor trei sloturi la actualizare. În producție, toate cele 14 resurse au corespuns amprentelor așteptate. Instalarea și actualizarea pe Android fizic rămân de validat.

[PR #4](https://github.com/bkm2026-web/manager-football/pull/4) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47123525249) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47124804278)

## 2.9.17 Preview 1 · Meniul Joc · 3 decembrie 2026

Build `2.9.17-preview1-menu1`, commit de producție `9143a6f`.

- Meniul **Joc** este disponibil din ecranul cu sloturi și din bara de sus a carierei. Aici se deschid **Contul meu**, **Editor carieră**, **Salvări și sloturi**, **Afișare** și **Despre joc**. Raportarea problemelor este la **Despre joc** și în **Ghid → Ajutor și feedback**. Jucătorul partajează, copiază sau descarcă raportul și îl trimite către dezvoltator.
- **Club → Identitatea clubului** grupează numele și culorile. Pentru a fonda un club, deschide un slot liber și parcurge **Carieră nouă → Carieră liberă → Alege clubul → Fondează**. Dacă ești într-o carieră, ajungi la sloturi din **Joc → Salvări și sloturi → Schimbă cariera**.
- Verificat în Chromium pe desktop și pe mobil la 320 px. Un test separat la 390 px a confirmat că noul club se salvează în slotul ales și că prima carieră rămâne în slotul ei. Conectarea la un cont Google real nu a fost verificată în acest patch.

[PR #3](https://github.com/bkm2026-web/manager-football/pull/3) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47100548066) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47102714772)

## 2.9.17 Preview 1 · MF-001 — Protecția salvărilor · 3 decembrie 2026

Build `2.9.17-preview1-mf001`, commit de producție `224fc9f`.

- Jocul validează datele și limitele de decomprimare la import. Confirmă scrierea după recitirea copiei stocate și permite reîncercarea în caz de eroare.
- IndexedDB păstrează o copie confirmată anterioară și permite recuperarea ei când copia principală este deteriorată. Testele au acoperit întreruperea scrierii, spațiul insuficient, recitirea eșuată, importul trunchiat, exportul gzip și blocarea scrierii simultane din două file.
- Migrarea a fost verificată cu cariere sintetice din 2.9.15 S1, 2.9.16 R2 și 2.9.17 Preview 1. Compatibilitatea cu 2.9.16 R3 rămâne de verificat cu sursa exactă.

[PR #2](https://github.com/bkm2026-web/manager-football/pull/2) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47095012275) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47095549569)

## 2.9.17 Preview 1 · MF-013 — Infrastructură GitHub · 3 decembrie 2026

Build `2.9.17-preview1-repo1`, commit de producție `61af821`.

- A introdus verificări statice, de motor și de browser, un workflow CI pentru PR-uri și documentație de dezvoltare, lansare și rollback.
- Au trecut 89 de verificări statice, 3 teste unitare, câte un sezon în România, Anglia și Canada și 2 teste Chromium. Verificarea de browser a inclus salvarea unei cariere sintetice în IndexedDB și restaurarea după reîncărcare.

[PR #1](https://github.com/bkm2026-web/manager-football/pull/1) · [Teste CI](https://github.com/bkm2026-web/manager-football/actions/runs/47090888140) · [Publicare](https://github.com/bkm2026-web/manager-football/actions/runs/47091687116)

## 2.9.17 Preview 1 — Catalogul extins

- Carierele noi au 79 de țări și 155 de ligi, numărând toate diviziile. Lista **Străine** afișează 78 de țări, deoarece țara în care joci are propria secțiune. Carierele începute în catalogul anterior păstrează acel univers.
- Catalogul de preview conține 1.604 denumiri provizorii. Detaliile versiunii și limitele testelor anterioare sunt documentate separat. [README](README.md) · [Teste istorice](docs/tests.md)

## 3.0-global-alpha4c - expansion inventory preview
- Based on the supplied Alpha 4B archive (Git commit unavailable).
- Added deterministic, isolated inventory of 19 proposed leagues and 228 provisional fictional clubs. No live league activation or save migration. Existing club keys and Romanian competitions unchanged.
- Blocking issue: domestic team IDs must remain below 100 in the existing lookup; England's planned 92 teams fit, but Argentina's planned 90 teams also need capacity checks, and all career setup, save and economic paths require integration. The current career builder handles only four tiers, and its lower tiers are Romania-specific.
- Provisional labels are not real localities and are not GeoNames records. Browser, full-season and historic-save verification remain outstanding.

## 3.0-global-beta2c — 2026-12-06
- Base: supplied MF-3.0-Global-Beta2B.zip (no Git history available).
- Added 193 English translations for the remaining static audit candidates and marked their literal presentation nodes; Romanian source text and save values retained. Updated release identifiers and PWA inventory.
- Static checks 207/207; localization tests 8/8; heuristic static audit zero remaining candidates in its scanned elements. This is not a comprehensive UI or dynamic-message audit.
- No sporting or financial formula changes intended. Browser, offline installation, historical saves, Drive and full seasons not verified. No deployment or merge performed.

## 3.0-global-beta3 — Authentic Football World (partial)
- Added 228 country-style display aliases for expansion clubs, using 224 existing attributed GeoNames localities; unchanged engine names, keys, ratings, and save schema. Shared localities are explicitly provisional.
- Audit includes expansion aliases but strict release gate still rejects shared-locality placeholders and pending rural classifications.
- No new source extracts or external rural verification; 152 pending classifications remain. Browser, full seasons and historical saves not verified.

## 3.0-global-rc3 - 2026-12-06

- Stage SHA-256 verified PWA resources sequentially during installation and repair to limit concurrent response buffering. Publish the release marker only after success; failed new installations delete the new cache, not the previous cache.
- Added `npm run test:offline`: four synthetic service-worker tests for offline navigation/assets, rejected corrupt update, cache repair and previous-release fallback.
- Static checks: 207/207 PASS; synthetic offline tests: 4/4 PASS (Node 22.16.0). Real browser/Android installation, historical migration, Drive and memory benchmark NOT RUN. Engine and save formats unchanged. Base: supplied RC2 ZIP; no Git history or deployment.

## Master v21 integration continuation r2 — 2026-12-07 (local candidate)

- Master profile only: six-month recurring-cost reserve for discretionary paid acquisitions and projects, including incremental wages; original RC8 path unchanged by this revision.
- AI annual operating settlement in integer euro cents, with five reconciled legs, repeat-settlement protection and saved per-club record. European receipts already credited by RC8 are not credited twice. Debt service, dividends and project cash movements remain RC8-controlled.
- Funded domestic receipts attributed in cents; FEI updates with CNT 40/35/25 weights for complete observed country cohorts. RC8 AI credits domestic income as one capped aggregate, so its breakdown is explicitly proportional accounting attribution, not an independently measured contract or a new source of money. No additional economic multiplier.
- Master only: preserve existing player injuries across season transitions, recover idle free agents on elapsed annual intervals, avoid an automatic year-end sale of a contracted managed-club player, and apply explicit relegation clauses rather than blanket wage reductions. Staff limits and recovery remain RC8-controlled.
- Added `tests/master-operating.test.mjs` and `scripts/check-master-season.mjs`. Build identifier and PWA inventory refreshed. See packaged QA logs for results; real Drive, historical migration, phone PWA and complete v21 acceptance remain separate checks.

## R7 preview - staff market (not accepted)

Persistent staff identities, free coach pool and recruitment hooks. Syntax checked only; full acceptance pending. Do not deploy without tests.

## R7 QA1 - staff lifecycle (candidate)

- Free staff ages without accumulating employment experience; active coaches age and gain experience annually.
- Prevent repeated coach market processing in the same season; use the managed club identity rather than array position.
- Added four tests for free staff identity, retirement, duplicate identity, annual cycle and codec. Full global specialist AI market and multi-season acceptance remain outstanding. No deployment.

## R7 QA3
- Master AI payroll includes coach wages using the existing staff wage scale; active terms retain their wage. Original profile unchanged. Global specialist market and multi-season acceptance remain outstanding.

## R7 QA4 - AI specialist market

- Shared individual staff market extends to every existing RC8 role. AI clubs appoint at most one specialist per season, essential roles first, subject to payroll and reserves. Active contracts retain wages; expired staff return to the market. Master only.
- Initial level 1, two-season expiry, 5% revenue specialist budget and 70% total payroll guard are provisional. No additional sporting effects.
- Full season, browser, real Drive and offline acceptance remain outstanding.

## R15.2 - localization audit candidate

- Extended cloud, empty lists and editor history presentation localization; 39 new dictionary entries, six dynamic patterns. Release suffix r15-2.
- QA: localization 15/15, Master 76/76, static 299/299, offline/cloud 17/17. Real browser and full dynamic localization remain unverified.

## R15.3 - Dynamic localization

- Localize inbox and finance ledger at display time; support current goal and set-piece commentary. PWA suffix r15-3.
- Tests: localization 18/18, static 299/299, offline/cloud 17/17; browser and full Master regression not run.

## R15.4 - Bilingual interface coverage
- Add 93 dictionary entries and explicit presentation markers for 84 attributes, 72 form labels and 13 other literal elements. Observe changes to marked attributes and preserve original values on language switch.
- PWA suffix r15-4; regenerate inventory. Localization 20/20, interface/onboarding 16/16, static 299/299, offline/cloud 17/17. No live browser or full Master regression in this stage. Coverage remains targeted.

## R15.7
- Coalesce overlapping localization writes; prioritize specialized translators.
- PWA release r15-7; localization 21/21 and static 299/299 passed. Browser verification outstanding.

## R15.8 - Localization scan efficiency (candidate)

- Skip full scans for stable translated mutation targets; preserve external updates and language switching. Extend literal audit to active HTML and accessibility/form attributes. Localization 22/22, static 299/299, offline/cloud 17/17; no browser timing or full translation guarantee. PWA r15-8.
