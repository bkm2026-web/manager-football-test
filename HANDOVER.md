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

# HANDOVER - R24.11 / Create Your Football World (prioritate actuala)

Baza exacta R24.10.8.1 SHA-256 `54e557047c166e1882666cfeb79e8a5c31ed17eca2a8005495674837bd6416b3`. Editor de fondare aprobat, compact pe desktop (1366x768 si 1280x720 in Compact Manager) si cu trei sectiuni pe telefon. 6 forme de sigla, 5 optiuni simbol, text pana la 48 caractere, 3 culori, doua echipamente independente cu 6 modele, previzualizare live. Grafica locala SVG/WebP din concept; nu este copie pixel-cu-pixel. Identitatea vizuala optionala `identity.version=1` este salvata si validata, ramane la restart, export/import si comenzi; apare in meniu, antet, Club si meci (echipamentul acasa/deplasare). Fara schimbari de reguli sau economie, fara selector de motor, fara migrare automata. Carierele existente fara identitate folosesc emblema anterioara. Importul JSON/format local mutat in administrarea slotului liber din meniu. Limba, moneda si 8 teme disponibile in meniu si editor. Static 4/4, Basic 76/76, Chromium izolat 5/5, zero erori, 24 combinatii latime/tema. `docs/r24-11-release.md`, `docs/r24-11-qa/`. Nu publica/merge. Advanced dupa decizia proprietarului; nu adauga conditii de aprobare si nu reactiva suite istorice.

---

# HANDOVER - R24.10.8.1 / Main menu preferences hotfix (prioritate actuala)

Baza R24.10.8 SHA-256 `f6531846a3e50f647b8bbae8ccb29487f7f6bc7316c20735332a0467a0705dd9`. Corectie CSS a vizibilitatii limbii/monedei/temei in meniul principal: antetul vechi ascuns prin CSS nu mai decide vizibilitatea barei. Layout explicit pe mobil si desktop, tema pe rand separat sub 351px. Cele opt teme si preferintele pastrate; bara ramane ascunsa in cariera. Static 4/4, Chromium izolat 3/3 (48 combinatii, zero erori de pagina), proba defect pe baza 1/1. Toate JS runtime identice; motor, format, chei si salvari nemodificate. Vezi `docs/r241081-release.md`. Nu sterge datele site-ului; nu publica fara acord. Advanced ramane in asteptare.

---

# HANDOVER - R24.10.8 / Basic Precision (prioritate actuala)

Baza R24.10.7 SHA-256 `ebc8f5b5478a5b604aa749d42bf642172971e9c625faccf18d76a93ded8564f7`. Corectie sincronizare inscrieri/XI dupa vanzare sau imprumut de iesire, pastrare progres focus identic, selectii locale neschimbate fara scriere/revizie (submit explicit si preluare manuala intacte), prioritati briefing si rezumat meniu cache pe bytes identici, fara generare oferte inutile. Static 4/4, Basic 73/73, sezon 1/1 (93 comenzi/16 restaurari), Chromium izolat 4/4. Reconsultare 3 sloturi compacte de 5 sezoane in memorie 32.31->0.0037 ms (numai warm cache; prima citire/deschidere valideaza integral), briefing latenta mixta. Energie cupa si rotatie AI evaluate, nu activate (model separat si beneficiu sportiv nedemonstrat). Motor scor/economie/sanctiuni, format, codec, chei si opt teme pastrate. Vezi `docs/r24108-release.md` si `docs/r24108-qa/`. Patch punctual, fara gate nou. Nu publica fara acord. Advanced ramane in asteptare pana la decizia proprietarului. Nu relua automat probele istorice.

---

# HANDOVER - R24.10.7 / Performance & Final Polish (prioritate actuala)

Baza R24.10.6 SHA-256 `9c8dff1e7263ceea760f0032fca602f41ba777e5eeda32eb25306dcb02f09c1d`. Index temporar de apartenenta la club in validarea cupelor, seturi reutilizate in aceeasi validare a clasamentelor, proiectie Club fara constructia ofertelor, checksum indexat identic. Motor sportiv/economic si formate/chei, UI, opt teme, slogan si tunel intacte. 29/34 JS identice. Benchmark alternat Node22 pe doua checkpoint-uri naturale; la 5 sezoane: apartenenta 1.016->0.111 ms, validare 6.640->5.164, Club 6.990->3.873, comanda recommend compacta 48.921->40.381; bytes, proiectii si comanda identice. La un sezon validarea integrala a fost usor mai lenta. Static 4/4, functional 67/67, sezon 1/1 (93 comenzi, 16 restaurari); fara Chromium repetat sau audituri istorice. Vezi `docs/r24107-release.md` si `docs/r24107-qa/`.

**Next: decizia proprietarului privind Basic si R25 Advanced.** R24.10.1-7 rafinare implementata, nu mai adauga etape obligatorii. Pastreaza cele doua conditii aprobate de proprietar, QA minimal si identitatea. R25.1 numai dupa acord explicit; nu publica fara acord. Nu confunda probele sintetice cu retentia reala.

---

# HANDOVER - R24.10.6 / Career & Football World (prioritate actuala)

Baza R24.10.5 SHA-256 `bee347b22fdaee95354e44e629021e7833469e599389abc6e8e463556b72ba68`. Calendar read-only: ultimele doua meciuri si maximum cinci viitoare confirmate, repaus in programul complet, tururi posibile distincte si fara fantome dupa eliminare; scadente, ferestre, contracte. Clasament cu zone reale, obiectiv, arhiva expandabila, explorator pastrat. Club: poveste din istoric, titluri/cupe separate, milestone-uri numai obtinute, fara noua stare. 33 JS protejate identice, motor/format/chei, opt teme si meniu R24.9 intacte. Static 4/4, Chromium izolat 5/5, zero erori, fixture natural AND seed2026 74 comenzi pana la S2 (3 victorii, loc 9/9 S1, eliminare nationala; fara promovare/trofeu/penalty natural). QA minimal. Vezi `docs/r24106-release.md`, `docs/r24106-qa/`. Nu publica.

**Next: R24.10.7 - Performance & Final Polish.** Profileaza proiectiile, validarea, DOM si salvarea lunga inainte de optimizare, nu modifica regulile si nu adauga conditii de aprobare. Advanced numai cu acord explicit al proprietarului.

---

# HANDOVER - R24.10.5 / Economic Calibration (prioritate actuala)

Baza exacta R24.10.4 SHA-256 `2e1b4ed9a4461da930020dad102b4213a22be5015184e76ac9d939a3f690c1c8`. Calibrare Basic unificat: valoarea OVR cu premium de crestere public bazat pe varsta/OVR si depreciere dupa 28 ani, rotunjire 50 EUR; salarii noi/reinnoiri mai progresive, plafon 48 EUR/30 zile. Contracte semnate si tranzactii vechi intacte; `pricingVersion:2` pe tranzactii noi, validator istoric pe snapshot, format mf-r24.8.3/chei pastrate; downgrade dupa tranzactii noi neasigurat. Buget discretionar scade rezerva 1500 si restantele, fara stergerea datoriei. Proiectie read-only amortizare stadion la cererea curenta. Motor sportiv, sanctiuni, opt teme, meniu, finantarea si costurile recurente pastrate. 25 sezoane distincte (14 candidat/11 control), 34 executii cu repetitii; CAN stres S1 restante 1334, S2 zero/sold 23057; GIB crestere S5 14291 fara restante; AND stadion 4000 cost, fara plus de bilete in trei sezoane. Nicio retrogradare in probe. Static 4/4, functional 65/65, Chromium izolat 6/6, zero erori. Nu relua suite istorice. Vezi `docs/r24105-release.md` si `docs/r24105-qa/`. Nu publica.

**Next: R24.10.6 - Career & Football World**, calendar/competitii/progres/poveste folosind motorul si datele existente; apoi R24.10.7 Performance & Final Polish. Nu adauga conditii de aprobare; Advanced doar cu acord explicit al proprietarului.

---

# HANDOVER - R24.10.4 / Squad & Market Refinement (prioritate actuala)

Baza exacta R24.10.3 SHA-256 `9eb462bd43338d4502ec78b864f76f0b8c28ef87dfc7bed00efc3874d4e5128e`. Profil comun pentru lot/oferte/vanzari/rapoarte, filtre post si sortari, statistici si contracte reale, comparatii cu titularul de OVR minim pe post sau jucatorul selectat, separare taxa/salariu/rezerva; reguli si actiuni complexe pliate la cerere, sectiune imprumuturi iesire. Remediat resetarea duratei contractului la redraw din selectie/monitorizare. Nicio schimbare de motor/dezvoltare/preturi/contracte/sanctiuni/codec/chei, format `mf-r24.8.3` si revizie meci 2 pastrate. Static 4/4, Chromium izolat 5/5, opt teme pe 390px plus 320px si desktop EN, zero erori, transfer liber verificat fata de comanda exacta a motorului. Snapshot AND/GIB/CAN seed 2026: 48/48 oferte club incapeau individual in bugetul de taxa initial, 36 liberi, 24 perechi OVR egal cu varste diferite. Exemple GIB 23/34 ani OVR69 ambele 17.700 EUR; CAN OVR81 ambele 21.300 EUR. Nu demonstreaza accesibilitatea salariilor viitoare sau echilibrul pe termen lung. `docs/r24104-release.md` si `docs/r24104-qa/`. QA minimal, fara rulari istorice sau simulari pentru UI. Nu publica.

**Next: R24.10.5 - Economic Calibration**: verifica valoarea jucatorilor fata de varsta/OVR/potential, recrutarea si costul salarial, investitii, redresare si retrogradare, economie AI. Ajusteaza numai dupa probe, fara rescriere retroactiva a soldurilor/contractelor. Apoi R24.10.6 Career & Football World si R24.10.7 Performance & Final Polish. R25 Advanced doar dupa acordul explicit al proprietarului. Nu adauga conditii de aprobare.

---

# HANDOVER - R24.10.3 / Sporting Calibration (prioritate actuala)

Baza exacta R24.10.2 SHA-256 `6f118a3f1e9529711cabeabf057007d68e48cf806378b6f8d5a3dd29068f196f`. AI alege dintre cele cinci formatii eligibile si adapteaza constructia, presingul si linia la lot. `balanceVersion:2` doar in meciuri noi ale Basic unificat; meci inceput si restul turului pastreaza revizia, editii pre-unificare intacte; format exterior mf-r24.8.3 si chei pastrate, downgrade in meci nou necompatibil. Fara conversie la citire. Economie/contracte/sanctiuni, opt teme si meniu R24.9 pastrate. Static 4/4, functional 60/60, 18.240 meciuri sintetice (38 x 240 x 2), 28 adversari initiali AND/CAN/ROU, toate cinci formatii in ansamblu, diferente mici nu absenta dominatiei. Un sezon natural AND, 93 comenzi/16 reluari minutul 15, Chromium izolat 5/5, zero erori. Nu este validare empirica pe fotbal real. Vezi `docs/r24103-release.md` si `docs/r24103-qa/`. Nu publica.

**Next: R24.10.4 - Squad & Market Refinement**, apoi economie, career/world, performance. R25 Advanced doar dupa acord explicit. QA proportional, fara verificari istorice si fara conditii noi de aprobare.

---

# HANDOVER - R24.10.2 / Match Experience (prioritate actuala)

Baza exacta R24.10.1 SHA-256 `833b2590eea61a28f978d999b315d154b45a573fc2d0eea0bbcb615299444e22`. Centru de meci comun campionat/cupe, tabela cu embleme, scor si minut, actiuni imediat accesibile, energie/schimbari ramase, statistici reale comparative, momente recente si jurnal complet, indicator decizii pregatite si protectie UI pentru rezerva duplicata sau prea multe schimbari. Feedback-ul exclude schimbarile medicale automate din interventiile managerului; intervalele nu dovedesc cauzalitate. Motor, economie, comenzi, salvari `mf-r24.8.3`, opt teme, RO/EN si meniul R24.9 intacte. Build R24.10.2. Static 4/4, Chromium izolat 5/5, zero erori, toate opt teme la 390px, Compact 320px, desktop EN 1440px. Cupa testata prin fixture obtinut natural. Vezi `docs/r24102-release.md`, `docs/r24102-qa/`. Fara suite istorice sau simulari de calibrare pentru UI. Nu publica.

**Next: R24.10.3 - Sporting Calibration**, apoi R24.10.4 Squad & Market Refinement, R24.10.5 Economic Calibration, R24.10.6 Career & Football World, R24.10.7 Performance & Final Polish. Etapele pot fi comasate daca sunt mici; nu sunt gate-uri suplimentare. Nu trece la Advanced fara acordul proprietarului.

---

# HANDOVER - R24.10.1 / Visual & UX Polish (prioritate actuala)

Baza exacta R24.9 SHA-256 `b00d5059ae2b65cee01cc93fe04980e41abea2d34f4f557ed1108101283ca832`. Proprietarul a aprobat etapa de rafinare Basic inainte de Advanced. Antet compact, emblema determinista din identitatea clubului, CTA de meci contextual, clasament prioritar si scurtaturi Lot/Competitii, Mai multe cu stare activa si inchidere in exterior/Escape. Semnatura R24.9, cele opt teme, RO/EN, acces gratuit si fondare unificata pastrate. Niciun modul al motorului sau al salvarilor schimbat; format `mf-r24.8.3`, build R24.10.1. Static 4/4, Chromium izolat 5/5, zero erori de pagina; 8 teme mobil, 320px Compact, desktop EN, navigare fara scrieri, reluare 15-30. Vezi `docs/r24101-release.md` si `docs/r24101-qa/`. Teste minimale, fara simulari si migrari istorice pentru schimbari vizuale. Nu publica.

**Next: R24.10.2 - Match Experience**, foloseste datele si comenzile existente; apoi R24.10.3 Sporting Calibration, R24.10.4 Squad & Market Refinement, R24.10.5 Economic Calibration, R24.10.6 Career & Football World, R24.10.7 Performance & Final Polish. Etapele pot fi comasate daca sunt mici; nu sunt gate-uri suplimentare. Nu trece la Advanced fara acordul proprietarului.

---

# HANDOVER - R24.9 / Semnatura vizuala (prioritate actuala)

Proprietarul a ales numai meniul principal din Visual First Impression, cu o amprenta memorabila, nu o noua mecanica. Monograma MF, sloganul si tunelul spre terenul luminat formeaza semnatura comuna celor opt teme. Sloturile ocupate primele, selectorul de tema/limba/moneda in acelasi meniu, fondarea si restul jocului nemodificate. Format `mf-r24.8.3` pastrat, build R24.9. Baza QA Minimal SHA-256 `8c2da0e66dc5674a0b7dcd6d3fca446764ed462cd08022a584dd48b890a70cfb`. Static 4/4, smoke UI 4/4, 0 erori de pagina, Chromium injectat, date sintetice. Vezi `docs/r249-release.md`, `docs/r249-qa/`. Verificarile raman minime. Nu confunda impactul vizual propus cu memorabilitate masurata. Nu adauga pasi de tutorial sau Advanced pana la decizia proprietarului privind intrarea in cariera. Nu publica.

---

# HANDOVER — R24.8.3 / QA Minimal (prioritate actuală)

Decizie proprietar: simplifică și staticul și toate verificările. Patru grupe statice fără dubluri, 55 teste Basic pentru motor/salvări și candidat final; modificări vizuale: static + smoke UI; documentație: fără QA runtime; sezon natural doar pentru schimbări relevante, un singur sezon implicit AND, alte cazuri explicit. `npm test` a trecut 4 grupe statice și 55/55 funcționale; patru probe negative ale verificatorului respinse corect, un sezon AND 101 comenzi și 16 restaurări. Nu relua testele dacă runtime-ul este neschimbat. Nu reintroduce verificări istorice sau condiții noi de aprobare. Runtime identic; fără publicare. Vezi `docs/r2483-qa-minimal.md` și `docs/development.md`.

---

# HANDOVER — R24.8.3 / QA Essential (prioritate actuală)

Decizie proprietar: păstrează doar verificările absolut necesare noului cod și motor. `npm test` = static curent + 55 teste funcționale; `test:season` pentru schimbări relevante de motor/economie/calendar, `test:browser` pentru UI. Eliminat fluxul automat vechi (migrări istorice, Master, Challenge, audituri și verificări legacy), păstrat ca istoric. 413/413 static, 55/55 teste, două sezoane naturale AND/CAN, 7/7 Chromium izolat. Runtime-ul R24.8.3 rămâne identic, inclusiv formatul salvărilor și buildul. Vezi `docs/r2483-qa-essential.md`. Doar cele două puncte de aprobare stabilite anterior; nicio publicare.

---

# HANDOVER — R24.8.3 / Unified Basic (prioritate actuală)

Bază exactă R24.8.2 SHA-256 `3d17385400791763429b6563f749ef6f57e85ca508491b02802124e2c821612f`. Candidat nepublicat. O singură ediție nouă Basic, fără selector de reguli la fondare, toate extensiile active; opt teme și selector principal păstrate. Cariere existente fără conversie automată, restart păstrează ediția. Format nou `mf-r24.8.3`, marker intern `basicEdition:1`. Model sportiv calibrat păstrat. Două puncte de aprobare: economie/contracte AI (suport 1100, bilet 2, sponsor și premii reduse, vânzare 50%, ieșire 5%, rezervă 1500; contracte AI domestice 2–3 ani și salarii lunar, fonduri reconciliate); sancțiuni pe categorie, coadă pe post, accidentări prioritare, fără reset automat, numai meci efectiv. 55 sezoane noi și 45 control distincte, 120 execuții inclusiv prefixe repetate. Static 419, regresii 333, 11 noi, Chromium 7, 79 asociații, 195 comenzi exacte R24.8.2/39 trasee. ROU10 54.796 EUR; AND25 97.045 EUR. Vezi `docs/r2483-release.md`, `docs/r2483-acceptance.md`, `docs/r2483-qa/`.

**Următorul pas:** proprietarul decide acceptarea celor două puncte, inclusiv politica de sancțiuni propusă și limitele economiei AI domestice. Fără selector de versiuni, fără migrări istorice sau alte gate-uri reintroduse. Nu declara toate criteriile istorice Basic 1.2 demonstrate. Nu publica/merge fără acord explicit. Restul handover este istoric, iar instrucțiunile de mai sus prevalează.

---

# HANDOVER — R24.8.2 / Compact UI & Seven Worlds Evolution (prioritate actuală)

Bază exactă R24.8 SHA-256 `41327baf5735e642f6a9e240f1717a2d8e3670a452b561af9085654453d83df1`; build r24.8.2, candidat nepublicat. Șapte teme originale + Compact Manager, selector în meniul principal cu aceeași preferință locală, Modern Football implicit. Dashboard cu date reale, opt secțiuni, meniu lateral desktop de la 900 px și bară inferioară mobil. RO/EN, acces gratuit, motor și salvări neschimbate, format maxim mf-r24.7d4. Static 419, regresii 298, teme 5, Chromium izolat 21 verificări/80 layouturi în două rulări/32 cicluri/zero erori, upgrade VM 8. Vezi `docs/r2482-release.md` și `docs/r2482-qa/`.

**Următorul pas:** economia și contractele AI, respectiv politica sancțiunilor (scope-ul R24.8.1 încă restant, deși UI R24.8.2 a fost prioritizată). Numai aceste două puncte condiționează aprobarea, conform deciziei proprietarului. Checklist curent `docs/r248-approval-revised.md`. Nu reintroduce migrări istorice sau alte gate-uri eliminate. Auditul istoric 19 D/25 P/2 N nu se modifică artificial. Nu publica fără acord explicit. Restul documentului este istoric, iar instrucțiunile de mai sus prevalează.

---

# DECIZIA PROPRIETARULUI — 9 decembrie 2026 (prioritate actuală)

Checklistul de aprobare R24.8 are **numai două puncte restante**: (1) echilibrare economică și contracte AI; (2) decizie privind politica sancțiunilor. Toate celelalte gate-uri din checklistul anterior sunt scoase din condițiile obligatorii de aprobare, inclusiv CI/Git/Node24/migrări, PWA, quota/conflicte între file, telefon/desktop, Drive și feedback. Nu le reintroduce ca blocaje de aprobare fără o nouă decizie a proprietarului. Nu declara probele neexecutate ca trecute și nu modifica retrospectiv auditul 19 D / 25 P / 2 N. Vezi `Manager-Football-World-R24.8-Checklist-Aprobare-Revizuit.md` (document separat, decizie ulterioară arhivei R24.8).

**Următorul pas R24.8.1 — Economic Balance, AI Contracts & Sanctions Policy:** investighează și calibrează economia, implementează continuitatea contractelor AI și prezintă opțiunile de politică a sancțiunilor pentru decizie explicită. Testează modificările, păstrează salvările și nu publica/merge fără acord. Această decizie înlocuiește propunerea anterioară de gate tehnic; documentația de mai jos rămâne istorică.

---

# HANDOVER — R24.8 / Basic Final Acceptance (candidat de audit, NO-GO)

Bază exactă R24.7D.4 SHA-256 `6d6d72d2b0f1b842fd96e99a83dcec5b53c7f89aa7bd6704fd7214b27e721099`, build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.8`. Corecție `js/r23-slots.js`: import envelope compact + alegere explicită Standard scrie JSON portabil exact; omiterea parametrului păstrează API vechi, alegere compact păstrată, quota/refuz/retry fără pierdere. Format maxim rămâne `mf-r24.7d4`, nicio migrare, motor/finanțe/catalog/codec/Drive byte identice, 58/59 fișiere runtime protejate. Calendar actual 174 divizii × 2 mărimi: ultima zi maximă 338, accidentarea de 28 zile expiră cel târziu ziua 366; conflictul de două accidentări la rollover nu rezultă natural din calendarul actual, refuz defensiv păstrat; coada sancțiunilor rămâne provizorie. Matrice consolidată 19 D / 25 P / 2 N (B30 scouting/quote și B45 proiecții locale promovate pe probe integrate; online 12/12 nevalidate). Static 419, regresii 298/298 (7 noi), suită arhivă 637/637 (87 Master; pornită cu 6/7 teste noi, B30 trecut separat în regresia finală), 39 trasee și 195 comenzi exacte R24.7D.4, 10 Chromium izolat fără erori, 8 upgrade VM, 3 sezoane motor clasic ROU/ENG/CAN. 45 sezoane executate (AND25/GIB10/CAN10; CAN primele 5 reiau configurație D.4), 4.308 comenzi, 274 tranzacții manager, 103 împrumuturi unilaterale cu revenire, 90 schimburi AI, 784 roundtrip minut 15, 90 checkpoint-uri anuale + 3 finale. Sold AND S25 479.110 EUR; 1.502.827/722.919 bytes standard/compact după rollover. Excedentul persistă, quota 5 MiB doar model/proiecție. HTTP loopback BLOCKED, migrările istorice 0/6 din lipsă Git, Node22 nu Node24; CI/PWA/telefon/quota/Drive/feedback reale restante. Vezi `docs/r248-release.md`, `docs/r248-acceptance.md`, `docs/r248-staging-checklist.md`, `docs/r248-qa/`.

**Pas următor propus R24.8.1:** gate tehnic real + decizie explicită proprietar privind standardul Basic (strict sau revizuire versionată), eligibilitatea strictă vs coada provizorie, limitele lumii AI și obiectivele de calibrare. Corectează blocajele demonstrate și validează pe staging separat; nu declara Basic complet, nu trece la Advanced/online și nu publica/merge fără acord. Nu șterge salvări, export înainte de update. Candidatul ZIP nu este checkout Git; nu atribui SHA de commit.

---

# HANDOVER — R24.7D.4 / Registration & Competition Rules (candidat)

Bază exactă R24.7D.3 SHA-256 `bdcf7b615cb4d75975c83099e88ba5e4817b8462d808fd7bd84ca2f7d66e4d06`. Opt-in Competiție→Înscriere la început curat de sezon cu marketTerms, `registrationBasic.version:1`, format `mf-r24.7d4`. Lot 18–24; liste independente 24 campionat / 22 cupă națională / 20 cupe internaționale, minim 18 și 2/6/6/4, ferestre existente, refuz XI/sub neînscris, reset liste la sezon nou fără arhivă completă de înscrieri. Împrumut unilateral de ieșire în divizia activă cu taxă 10% valoare, rezervă loc pentru revenire, AI temporar rezervat, contract original păstrat; salariul presupus plătit de beneficiar, fără registru AI complet. Sancțiunile realilor reveniți nu se șterg; coada provizorie amână suprapunerile pe post (jucătorul poate juca înaintea activării, serviciul poate întârzia); două accidentări active simultane la același post pot bloca rollover `registrationInjuryConflict`, neprobat natural. Nu declară eligibilitate completă. Kernel modificat condițional doar pentru roster/restricții (`absentRoles`), formule scor/finanțe, rezerva 1500 EUR, catalog, chei, codec și Drive păstrate. Static 419, 291 unitare distincte, 2482 comenzi identice în 30 trasee fără opt-in, 8 Chromium izolat fără erori, 8 upgrade VM, 15 sezoane naturale noi / 1459 comenzi / 117 tranzacții proprii / 28 ieșiri + 15 intrări unilaterale cu revenire / 30 schimburi AI / 260 restaurări minut 15 / 30 checkpoint-uri anuale + 3 finale. Solduri S5 127.967–150.425 EUR, excedentul rămâne. Vezi `docs/r247d4-release.md`, `docs/r247d4-registration-acceptance.md`, `docs/r247d4-qa/`. 17 D/27 P/2 N, online nevalidat. Urmează R24.8: audit consolidat B01–B46 și acceptanță, decizie explicită proprietar privind limitele Basic, coada sancțiunilor, conflictul accidentărilor și AI; nu promovare automată. CI/Git/Node24/PWA/quota/telefon/Drive/feedback reale restante. Nu Advanced/online și nu publica fără acord. Backup anterior activării pentru downgrade; nu șterge datele site-ului.

---

# HANDOVER — R24.7D.3 / Market, Contracts & Eligibility (candidat)

Bază exactă R24.7D.2 SHA-256 `be4426fd3848c9c7f9c7c6584e57724462258f544a815f03ff1da67a7b8973cf`. Opt-in Market→Oferte, contracte și eligibilitate, lot variabil activ; `marketTerms.version:1`, format `mf-r24.7d3`, `firstDeal` păstrează prefixul istoric. Quote valabil în ziua sportivă, contract permanent 1–3 sezoane ales, termeni confirmați în jurnal, împrumut de intrare fără schimb (AI temporar liber, revine la rollover), acoperirea permanentă obligatorie. Noii liberi revandabili după sezon încheiat și 900 minute ligă în sezoane încheiate; contractele/soldurile vechi nemodificate. Sancțiunile rămân pe competiție la rollover cu excepția celor mutați la revenirea împrumuturilor; fără înscriere separată, acumulare galbene, împrumut unilateral de ieșire sau contracte AI complete. Kernel, rezerva 1500 EUR, formule financiare, chei, codec, Drive păstrate. Static 419, 280 unitare distincte, 1966 comenzi identice în 24 trasee fără opt-in, 9 Chromium izolat, 8 update VM, 35 sezoane naturale noi (25 opt-in + 10 control), 3161 comenzi, 112 tranzacții opt-in, 28 împrumuturi unilaterale returnate, 70 schimburi AI incluzând control, 620 restaurări minut 15. AND flip sold S5 197.131→155.490, GIB 188.354→136.599 EUR, excesul rămâne. Vezi `docs/r247d3-release.md`, `docs/r247d3-market-acceptance.md`, `docs/r247d3-qa/`. 17 D/27 P/2 N; O01–O12 nevalidate. Urmează R24.7D.4 propus (înscriere/competiții, eligibilitate la reveniri, împrumuturi de ieșire, delimitare AI Basic), R24.8 după lacune și gate-uri reale (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nu Advanced/online și nu publica fără acord. Backup anterior activării pentru downgrade; nu șterge datele site-ului.

---

# HANDOVER — R24.7D.2 / Squad & World Completion (candidat)

Bază exactă R24.7D SHA-256 `eb34f04b071708a54fd6b8899f85c37b3fd657caf4cca26f56fee17717d73dd5`. Lot manager 18–24 opt-in Market→Lot variabil, prag 2/6/6/4, format `mf-r24.7d2`, `rosterBasic.version:1`; cumpărări/liberi fără plecare, vânzări surplus fără înlocuitor, împrumuturile rămân reciproce. AI-AI în divizia domestică activă, max. un schimb/fereastră, diferență de valoare, identități și statistici păstrate, fonduri reconciliate. Nu migrare automată, rezervă 1500 EUR, formule/kernel și reset eligibilitate păstrate, backup anterior necesar la downgrade. Static 419, 268 unitare distincte, 1450 comenzi identice în 18 trasee fără activare, 8 Chromium izolat, 8 update VM, 15 sezoane naturale / 1372 comenzi / 75 tranzacții proprii / 30 schimburi AI / 260 restaurări minut 15 / 30 checkpoint-uri anuale. Solduri S5 145.666–154.971 EUR, excedentul este o limită reală în strategia de lichidare a surplusului. Vezi `docs/r247d2-release.md`, `docs/r247d2-squad-world-acceptance.md`, `docs/r247d2-qa/`. 17 D/27 P/2 N, online nevalidat. Urmează R24.7D.3 propus: contracte/termene, eligibilitate la rollover, înscriere/împrumuturi, reguli competiționale și calibrare piață; R24.8 după lacune și gate-uri reale (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nu Advanced/online și nu publica fără acord. Nu șterge datele site-ului.

---

# HANDOVER - R24.7D / Basic Completion (increment 1)

Baza exacta R24.7C SHA-256 `7551f1ab4e25900049c771b1c65db7b23f6a0f8393541c8b7eca61cbca3f9e44`. Instrumente management opt-in, Club Basic intre meciuri: format `mf-r24.7d`, `managementBasic.version:1`, capitan +0.005 la kickoff daca titular (cap 1.06), delegare XI/antrenament opt-out, inbox 80 si scouting datat 32. Nicio conversie automata; balanceVersion si formatul vechi raman pentru neactivat; backup anterior necesar la downgrade. Restart pastreaza editia, reseteaza deciziile. R22/Drive/OAuth/codec/calendar/market/finante/kernel si rezerva 1500 EUR neschimbate, lot 18. Static 419/419, 256 unitare distincte, 934 comenzi paritate cu R24.7C, 11 Chromium izolat, 8 update VM, 25 sezoane naturale noi / 2681 comenzi / 50 tranzactii / 452 resume la minut 15 / 57 checkpoint-uri. B28 si B34 D scope: 17 D,27 P,2 N, online nevalidat. Vezi `docs/r247d-release.md`, `docs/r247d-management-acceptance.md`, `docs/r247d-qa/`. Urmeaza **R24.7D.2**, contract lot variabil si eligibilitate/transferuri/contracte, continuitate AI minima, termene si lacune Basic ramase; nu reduce matricea si nu trece la Advanced/online. R24.8 numai dupa completari si gate-uri (CI/Git/Node24/PWA/quota/telefon/Drive/feedback). Nicio publicare fara acceptanta proprietarului. Nu sterge datele site-ului.

---

# HANDOVER - R24.7C / Sports & Financial Balance

Baza exacta R24.7B SHA-256 `2daebdbc3fe6502cbfc03a48808bd749f3558bd02f16c851cdb2a8b858e70c6a`. Editie experimentala opt-in NUMAI la fondare: `balanceVersion:1`, format `mf-r24.7c`; standard implicit si toate carierele vechi neschimbate. Rezerva 1500 EUR si lot fix 18 pastrate. Venit periodic 2000->1500, bilet 4->3; diferente sportive moderate, xG include portarul in noua editie. Restart pastreaza editia; exportul calibrat nu este citibil de R24.7B, nici dupa revenirea la stocare standard. 1378 comenzi identice pe reguli vechi, 10240 meciuri sintetice, 35 sezoane standard/50 calibrate distincte, AND25 sold 570200 EUR, compact 668091 bytes. Static 419, unitare 244 distincte, Chromium izolat 10/10, update VM 8/8. Exces pasiv redus dar nu eliminat; nu pretinde echilibru universal. Vezi `docs/r247c-release.md`, `docs/r247c-balance-acceptance.md`, `docs/r247c-qa/`. R24.7D completari Basic, apoi R24.8 acceptanta; 15 D/29 P/2 N, online nevalidat. CI/telefon/PWA/quota/Drive reale si feedback restante. Nicio publicare fara acceptanta proprietarului.

---

# HANDOVER - R24.7B / Persistence

Baza R24.7A SHA-256 `5d394deb7df4061897405bfd7a34f03cf7cdcf7eb615763fc60f49d28de51404`. Codec local `mfw-local-lz1` opt-in, export portabil `mf-r24.6`, reversibil cu spatiu suficient, import direct compact. 49.71% reducere pe checkpoint AND 2026 dupa 25 sezoane, quota 5 MiB doar simulata, motor/progres neschimbate. Vezi `docs/r247b-release.md`, `docs/r247b-persistence-acceptance.md`, `docs/r247b-qa/`. Urmeaza R24.7C echilibrare, apoi completari Basic si acceptanta. CI/PWA/telefon/Drive reale restante. Nu publica fara aprobarea proprietarului. Static 419/419, 235 teste unitare distincte (207+12+16), Chromium izolat 11/11, upgrade VM 8/8, model stocare 7/7.

---

# HANDOVER - R24.7A / Basic Integration

Baza R24.6 SHA-256 `226667eb8810abad909c39c5f9e5c0315e65d0dfa8bd3f9e3540ee30d7b5fd1c`. Core query briefing, UI contextuala si recomandare de antrenament prin comanda existenta; format mf-r24.6 si motor sport/economie neschimbate, 17 fisiere identice byte. 411 static, 223 teste distincte, 10 Chromium izolat, 8 upgrade VM, 45 sezoane naturale, 2000 meciuri artificiale. Audit 15 D, 29 P, 2 N. Vezi `docs/r247-release.md`, `docs/r247-acceptance.md` si `docs/r247-qa/`. Test quota browser BLOCKED, sold excedentar in scenarii pasive; urmatorul increment R24.7B persistenta/scalare, apoi echilibrare si completari Basic. CI/PWA/telefon/Drive/feedback utilizatori restante. Nu publica fara acceptanta proprietarului.

---

# HANDOVER - R24.6 / Club Basic

Baza R24.5 SHA-256 `438bcba8552c1880403d4a2768feb06f178f374c69a0bb74d779ceb557144140`. Modul `js/r24-club.js`, jurnal determinist, comenzi Career Core si finante reconciliate. Format `mf-r24.6`, activare confirmata la inceput curat de sezon; restart pastreaza editia. Rezerva 1500 si lot fix 18 neschimbate. Static 411/411, unitare 213 distincte, Chromium izolat 10/10, upgrade VM 8/8, 9 sezoane / 884 rezultate liga / 63 cupa / 31 investitii / 9 sponsori; 124 comenzi fara activare identice. Vezi `docs/r246-release.md` si `docs/r246-qa/`. Urmeaza R24.7 Basic Integration, audit 46 criterii, completare sisteme transversale si echilibrare. CI/PWA/telefon/Drive reale restante. Nicio publicare fara acceptanta.

---

# HANDOVER - R24.5 / Competition Basic

Baza R24.4 SHA-256 `acf2fb92a14b23ee4ccafcde41d3e0117d375f671d8effeb8dd09e1b3336bac1`. Modul `js/r24-competition.js`, Career Core, national cup kind `national`, arhiva anuala domestic si foreign top league, read-only league/club explorer. Format `mf-r24.5`, opt-in la inceput curat de sezon, restart pastreaza editia. Calendar cupa pas 5 zile; rezerva 1500 EUR neschimbata. Static 403/403, unitare 200 distincte, Chromium izolat 12/12, upgrade VM 8/8, 9 sezoane / 884 rezultate campionat / 63 cupa / 702 tabele externe, 114 comenzi fara activare identice. Vezi `docs/r245-release.md`, `docs/r245-qa/`; model extern limitat la prima liga, loturi proiectate, fara AI-AI complet; lot fix 18, reset indisponibilitati. Arhiva creste, quota telefon si CI/PWA/Drive reale restante. Urmeaza R24.6 Club Basic si R24.7 Integration; nu publica fara acceptanta.

---

# HANDOVER - R24.4 / Market Basic

Baza R24.3B SHA-256 `6c5b6844ecc5339b3a77520f0b55b9d5d15a083ffbb96b5f740a4b4a97643ef7`. Modul `js/r24-market.js`, comenzi Career Core, identitati persistente, tranzactii cu doua contraparti, contracte si sold comun, rezerva 1500 EUR. Format `mf-r24.4` la fondare UI sau activare explicita la inceput curat de sezon, cu Squad Basic. Lot fix 18, imprumut reciproc, reset indisponibilitati la rollover doar cu Market. Piata locala, fonduri AI partiale, fara multiplayer. Static 395/395, unitare 190/190, Chromium izolat 16/16, upgrade VM 8/8, 9 sezoane naturale / 884 rezultate / 36 tranzactii; 110 comenzi fara activare identice byte. Detalii si limite: `docs/r244-release.md`, `docs/r244-qa/`. CI/PWA/telefon/Drive reale restante. Urmeaza R24.5 Competition Basic; nu publica fara acceptanta.

---

# HANDOVER - R24.3B / Squad Basic

Baza exacta R24.3A SHA-256 `33e17cddbbc275baa8815d0cea32f01ed52d4c3dcbd970a0982a4c9973e7ea5d`. Modul `js/r24-squad.js` headless, profiluri pe ID, antrenament determinist, contracte/expirare, plata salariilor si restante in tranzactia comuna. Factor de forma/moral/coeziune la startul meciului. Format `mf-r24.3b` numai la fondare UI sau activare explicita intre meciuri. Rezerva 1500 EUR neschimbata. Static 387, unitare 174, Chromium 22, upgrade VM 8; 9 sezoane naturale / 884 rezultate / 108 scadente; 110 comenzi fara Squad identice byte. Detalii, QA si limite in `docs/r243b-release.md` si `docs/r243b-qa/`. Nu publica fara acceptanta. CI/PWA/telefon/Drive reale restante. Urmeaza R24.4 Market Basic (transferuri multi-club, vanzari, imprumuturi, liberi, scouting); apoi Competition si Club Basic. Tranzitii conservatoare, pastrare ID-uri si progres, lot 18 doar pana la modelul de eligibilitate extins. Multiplayer pregatit contractual, nu functional.

---

# HANDOVER - R24.3A / Financial Core Basic

Baza exacta R24.2B SHA-256 `5f41fc2285975da59de884828fc8307ecb0aee86cca9ce512bf8ba74639a667e`. Modul `js/r24-finance.js` headless; `finance` registru unic EUR, disponibil derivat, scadente din calendar, costuri si venituri aplicate atomic in comanda carierei. `mf-r24.3a` activat numai explicit pentru cariere existente Basic sau la fondare UI. Restart pastreaza regulile. Fara buget paralel. Vezi `docs/r243a-release.md` si `docs/r243a-qa/`. Static 379, unitare 160, Chromium izolat 17, upgrade VM 8; 11 sezoane naturale / 1066 rezultate, 110 comenzi fara finante identice byte cu baza. Parametri provizorii; niciun server/multiplayer, salariu individual sau PWA/CI/telefon/Drive real validate. Nu publica fara acceptanta. Urmeaza R24.3B Squad Basic: potential, antrenament, forma, moral, contracte, salarii si scadente prin soldul comun. Apoi Market/Competition/Club Basic.

---

# HANDOVER - R24.2B / Calendar, eligibility and Match Basic

Baza exacta R24.2A SHA-256 `06c01599cc4fb3c791a8bdda28e8b86b8814499c5552ea77fec84510dc799a15`. Contract headless `js/r24-calendar.js`, registru rar basic.availability, match.basic, noul format `mf-r24.2b` numai la cariere noi din UI ori activare explicita; meciurile/turneele vechi nu sunt migrate in curs. Vezi `docs/r242b-release.md` si QA. Teste 371 statice, 148 unitare, 18 Chromium izolat, 8 upgrade VM; 11 sezoane naturale Basic / 1066 rezultate si 110 comenzi pe vechile reguli identice byte. Parametri de model provizorii; protectia lotului fix (o restrictie activa pe post), suspendare un meci in categorie, fara acumulare galbene intre meciuri. Nu pretinde Basic complet, PWA/CI/telefon/Drive real sau multiplayer functional. Urmatorul pas R24.3A - Financial Core Basic, utilizeaza `calendar.advanced` si contractele Career Core, apoi Squad/Market/Competition/Club Basic. Nu aprofunda un domeniu inainte de completarea Basic. Nicio publicare fara acceptanta.

---

# HANDOVER — R24.2A / Basic Foundation

Baza exacta R24.1.3 SHA-256 `48106f1d664358538bd545f82121bf7ec6549345f23f9da7af849bca0cf4353d`. Arhitectura aprobata Basic 1.2 (46 criterii Basic + 12 online, nu toate implementate). Contractul nou este in `js/r24-core.js`, `js/r24-local-session.js`; UI foloseste noua cale de comenzi si read models. Reguli r23, save keys/schema si legacy intacte. Verificari: static 363/363, motor 105/105, Core 14/14, extra 16/16, Chromium izolat 12/12, upgrade VM 8/8, 25 sezoane / 1375 tranzitii identice. Scope local per slot, dedup in sesiune, nu autoritate multiplayer persistenta. Calendar proiectat din starea veche, nu calendar nou de scadente. Fara publicare. Urmatorul increment R24.2B — Calendar/eligibilitate/Match Basic; continua etapele Basic din `docs/r242a-release.md`, nu vechiul roadmap de aprofundare prematura. CI Node24, HTTP/HTTPS PWA, telefon si Drive reale restante.

---

# HANDOVER — R24.1.3 / Eliminarea repetitiilor

Baza R24.1.2 SHA-256 `f7df898c4f3313e81dce8cb2fef869c7f0ab4bdc44a6d3fe236e13833184f84d`. Manage career doar din meniul principal; Club nu mai afiseaza administrarea, Your journey sau istoricul duplicat. Identitatea este in antet. Match pastreaza obiectivul sezonului, Competition istoricul complet, Club palmaresul si bugetul. Motorul, datele salvarilor, Drive si recuperarea istorica sunt intacte. Verificari: static 347/347, motor 105/105, regresii 16/16, raport final Chromium 21 probe fara erori (timeout wrapper, exit neconfirmat), upgrade VM 8/8. Vezi `docs/r2413-release.md` si `docs/r2413-qa/`. CI/PWA/telefon reale restante. Nu publica fara acceptanta proprietarului. Urmatorul pas sportiv: R24.2.

---

# HANDOVER — R24.1.2 / Preferinte globale

Baza exacta R24.1.1, SHA-256 `d0cb455f6f470526fc8ac31b4f65885008911b120486033363e82bd4c1b189a8`. Bara de limba/moneda/tema este vizibila in meniul principal, ascunsa cat timp cariera este activa. Butonul Main menu / Meniu principal revine la inceputul meniului. Nicio modificare de motor sau salvare. Teste: static 347/347; R23/R24 105/105; offline/localizare/codec 16/16; Chromium izolat 17/17; actualizare VM 8/8. Testul real PWA extins dar neexecutat. Vezi `docs/r2412-release.md` si `docs/r2412-qa/`. Urmeaza R24.2 roluri individuale, opozitie tactica. Nu publica fara acceptanta proprietarului.

---

# HANDOVER — R24.1.1 / Club si administrarea carierei

Baza exacta R24.1, SHA-256 `4e48aa75b9517b5740eba3258d6a5b6913d4e5a5ba87cf5ef0df7a936f11c721`. Cerinta proprietarului: adauga Club, Delete si Restart, scoate orice referinta vizibila la Classic Mode R22 din interfata standard. Realizat fara modificarea motorului sportiv, a cheilor ori a formatului de salvare. Ruta tehnica separata `index.html?recovery=1` pe aceeasi origine, fara link in interfata. Inainte de productie: exporturi, verificarea carierelor reale, comunicarea rutei de recuperare utilizatorilor existenti, CI si testare telefon/PWA. Nu sterge datele browserului.

Dovezi si limite: `docs/r2411-release.md`, `docs/r2411-qa/`. Static 347/347; R23/R24 105/105; offline/localizare/codec 16/16; Chromium izolat 13/13; update VM 8/8. Navigarea reala spre recuperare a fost blocata, testata separat in VM si cu DOM echivalent. Nu declara PWA/Drive/CI reale validate. Nicio publicare. Urmatorul pas: R24.2, roluri individuale si adversari tactici.

---

# HANDOVER — R24.1 / Profunzime sportiva (prioritate actuala)

**Start small. Dream big.** Baza: R23.7 RC1 livrat (SHA-256 `b14252d94de625fed05a7ce0fc19a7d84874017ce3c514bdd0604ca7198ab17e`). Proprietarul a declarat acceptanta RC1; nu am inspectat independent acceptanta sau starea repo-ului live. Nu publica fara acord. R24.1 ofera cinci formatii, numai pre-meci; AI 4-3-3, roluri de grup GK/DEF/MID/FWD. Marcaj `tacticalVersion:1`, format `mf-r24.1`; backup exportat RC1 pentru downgrade. Nu sterge datele site-ului. R22, economie, piata, Drive, sloturi si catalog nemodificate.

Dovezi: `docs/r241-release.md`, `docs/r241-qa/`, `tests/r241-tactics.test.mjs`, `scripts/check-r241-shapes.mjs`, `scripts/check-r241-browser-isolated.py`, `scripts/check-r241-upgrade.mjs`. Node22: static 347/347, R23/R24 99/99, offline/localizare/codec 16/16, Chromium izolat 8+16, update VM 8/8, 360 stari cariera si 400 meciuri de baza identice cu RC1, laborator 2.000 meciuri. Nu confunda VM si browser injectat cu PWA real. Node24, CI, telefon si Drive reale restante pentru noul candidat.

**Pas concret urmator:** R24.2, roluri fotbalistice si opozitie tactica (adversar AI cu formatii diverse si reactii explicabile); testam daca alegerea jucatorului potrivit si planul managerului schimba coerent fazele, fara formula dominanta sau complexitate administrativa. Inaintea integrarii publice a R24.1: testeaza noul candidat pe telefon, export si restaurare in slot liber, compatibilitatea R22, CI si upgrade. Nu considera user acceptance pe RC1 ca acceptanta R24.1.

---

# HANDOVER — R23.7 / 1.0 Beta RC1

Baza exacta R23.6.1 (SHA-256 `17d7e00649d82e3f4bbd4ee3cf04e51e78c8f48d28160858336b3f51a417fcab`). Inghet functional. Nicio publicare. Urmatorul pas este acceptanta reala din `docs/r237-staging-checklist.md`, nu inca un prototip economic sau sportiv. Dovezi in `docs/r237-qa/`, rezultate si limite in `docs/r237-release.md`. Candidatul complet se compara cu main in PR, staging foloseste pachetul fara CNAME pe origine separata. Node24, Git/CI, migrari, browser/PWA real, Drive clasic autorizat si backup R23 acceptat sunt restante. Nu sterge salvari; R22 ramane clasic; carierele R23 nu sunt migrate in R22.

---

# HANDOVER - R23.6.1 / 1.0 Beta (prioritate actuala; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** Managerul si povestea clubului in centru. Aproximativ 10 jucatori live; nu publica/merge, nu rescrie datele existente fara acord. Baza: arhiva R23.6, SHA-256 `c53dcc2b7e2c2ff148becc3a5e4344d4e5c834384c5593c155fd33d1b31eb747`.

R23.6.1: loturi externe deterministe pe seed/ID club/sezon, dezvoltare pe varsta, pensionari si reinnoire sportiva, fara piata globala complexa. Cupa foloseste clasamentul si lotul real al rivalilor din tara managerului. Politica provizorie >=12 cluburi in prima liga din catalog: 2 locuri eligibile per competitie; 58 asociatii cu 2, 21 cu 1. Europa 1-2/3-4/5-6 sau 1/2/3; alte regiuni 1-2 sau 1. Maximum 2 cluburi per asociatie, cupa 8/4/2; selectia AI este un esantion din eligibili, nu calificarea tuturor. Istoric al cupelor urmarite, memorie intalniri si loturi, nu univers complet extern etapa cu etapa. Marcaj `poolVersion:1`, format `mf-r23.6.1` numai dupa deschiderea cupei noi; turneele vechi si arhivele lor intacte. R23.6 nu citeste noul format; backup inainte de upgrade/downgrade. Nu inventa vechile loturi externe lipsa din istoric. Nicio schimbare la R22, codec, Drive/OAuth, chei sloturi, catalog, formule meci si economie.

Probe: Node22.16.0, static 347/347, R23 91/91 (9 noi), R22 25/25, offline VM 8/8, upgrade VM 8/8, Chromium izolat 33/33. 24 sezoane CAN/GIB/AND seed2026, 2.086 meciuri liga, 12 turnee/72 meciuri, 19 calificari externe, 1.900 stari domestice identice cu R23.6, 119 restaurari, 2 reaparitii cluburi straine si 31/36 identitati pastrate. HTTP loopback ERR_BLOCKED_BY_ADMINISTRATOR; stocarea simulata/VM NU certifica PWA/Drive/telefon. Vezi `docs/r2361-release.md` si `docs/r2361-qa/`.

**Pas urmator:** inghet functional. Staging separat (alta origine), Node24 si CI complet, testare reala telefon/desktop, actualizare/offline/restart/rollback, protectia carierelor R22/R23, Drive clasic cu cont autorizat si decizie explicita privind backup-ul manual R23. Feedback voluntar privind experienta manageriala. Fara economie noua si fara publicare pana la acceptanta proprietarului. Nu sterge datele site-ului.

---

# HANDOVER — R23.6 / 1.0 Beta (prioritate actuală; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** Fotbalul și managerul înaintea administrației. Aproximativ 10 jucători live: păstrează toate carierele, nu publica sau merge fără acord. Bază: arhiva completă R23.5.1 SHA-256 `405136a7db862e45c9d0bcf31f7bd20c92427103aa66c94c369acb3bb83dac9a`.

R23.6 integrează pagina principală și 3 sloturi R23 independente (`mf.r23.1.preview.career`, `.2`, `.3`), cu cariera ocupată înaintea sloturilor libere, adversar/minut, scurtătură clasic, export/restore numai individual și ștergere confirmată. Nicio migrare automată și nicio schimbare de format. Recitirea scrierii, conflictele, blocarea update/writer, erorile de cotă și starea deteriorată sunt gestionate explicit. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, R23 match/career, codec, catalog, Drive/OAuth identice. R23 nu are Drive; exportă toate sloturile înainte de downgrade (R23.5.1 vede doar slotul 1). Nu șterge datele browserului.

Probe Node 22.16.0: 347/347 static, 82/82 R23 (10 noi), 25/25 regresii R22 țintite, 8/8 offline VM, 8/8 upgrade VM pe resursele exacte R23.5.1/R23.6 (49/50 asset-uri), 53/53 Chromium izolat (16 noi + 37 regresii), zero erori de pagină. HTTP `ERR_BLOCKED_BY_ADMINISTRATOR`. Simularea cache-ului și a stocării NU validează PWA/browser/telefon/Drive reale. Node24, checkout Git, migrări și npm test integral, dispozitive, OAuth/Drive real, feedback rămân restante. Fișa `docs/r236-release.md`, dovezi `docs/r236-qa/`.

**Pas concret R23.6.1:** îngheț funcțional; candidat de staging pe origine separată, checkout Git/CI integral, acceptanță reală pe telefon/desktop, păstrarea carierelor R22 și R23 la actualizare/offline/restart/rollback, cont Drive clasic autorizat; confirmare explicită privind backup-ul manual R23 sau integrare separată. Feedback voluntar cu date de test. Corectează problemele constatate, nu extinde economia. Publicare numai după poarta de lansare și aprobarea proprietarului. Citește `AGENTS.md`, `docs/r236-release.md` și carta de design.

---

# HANDOVER — R23.5.1 (prioritate actuală; restul documentului este istoric)

**Start small. Dream big. Conquer the football world.** 1.0 Beta, fotbalul și managerul înaintea administrației. Aproximativ 10 jucători live: păstrează toate carierele, nu publica sau merge fără acord. Bază exactă: arhiva completă R23.5.

R23.5.1 adaugă Liga de Elită (loc 1), Cupa Federațiilor (loc 2), Cupa Orizont (loc 3), Supercupa Europei (opțională după trofeu Elite/Federații), cinci cupe continentale pentru campioni naționali și Mondialul după trofeul continental principal. Meci unic, post-sezon, 8/4/2 echipe; adversari din ligile externe simulate, șase campioane continentale și două finaliste la Mondial. Calificări externe consultabile. Fără coeficienți sau administrație nouă. Format mf-r23.5.1 doar la intrarea într-un turneu nou; cupa veche directă R23.5 poate continua, apoi noile reguli. Cheia R23 păstrată, exportă backup compatibil înainte de downgrade. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, match R23, codec, Drive/OAuth, catalog identice.

Probe Node22.16.0: static 339/339, 72/72 R23 (10 noi), 12/12 regresii R22 țintite, 37/37 Chromium izolat (14 noi + 23 regresii); 24 sezoane CAN/GIB/AND seed2026, 2.086 meciuri ligă (422 manager), 47 semnări, 1.900 instantanee domestice paritate R23.5, 12 turnee/72 meciuri (16 manager), 19 calificări externe, 112 roundtrip/replay. CAN trofeu continental S8 și semifinală mondială; GIB participări Orizont S4, Federații S6, finală Elite S8; AND promovare S5, Orizont S6, Elite S7. Trofeele europene/Supercupa verificate în fixture controlat, nu natural. HTTP BLOCKED (administrator); Node24/Git/migrări/npm test integral/PWA actualizare-rollback/offline/dispozitive/Drive și feedback real restante. Fișa `docs/r2351-release.md`, dovezi `docs/r2351-qa/`. Testele istorice R23.5 folosesc snapshot legacy pentru intrare, apoi motorul actual; scripturile vechi de parcurs/browser se rulează pe arhiva veche.

**Pas concret R23.6:** candidat 1.0 Beta; închide extinderea funcțională, integrează și simplifică accesul, protejează carierele R22, gestionează sloturi R23 și export/restore, verifică PWA update/offline/rollback, mobil și Drive. Staging separat, backup cu acord, feedback voluntar de la jucători, plan rollback. Nu activa public fără aprobarea proprietarului. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.5 (prioritate actuală)

**Start small. Dream big. Conquer the football world.** Proprietarul dorește 1.0 Beta, nu complexitate economică. Aproximativ 10 jucători live: păstrează carierele, nu publica sau merge fără acord. Bază exactă: arhiva R23.4.

R23.5 adaugă Cupa Mondială a Campionilor fictivă, opțională după titlu în prima divizie, 8 campioane/6 regiuni, simulare externă rating-based, trei tururi, penalty-uri, meciuri cu același nucleu sportiv și comenzi `cup-*`. Cupa după campionat, stare/RNG/statistici separate, istoric persistent, fără efect domestic sau economic. Format mf-r23.5 numai după intrare, cheia veche neschimbată, exportă backup înainte de downgrade. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, match R23, codec, Drive/OAuth, catalog identice.

Probe Node22.16.0: 339/339 static, 62/62 R23 (9 noi), 12/12 R22 țintit, 32/32 Chromium izolat (9 cupă + 23 regresii fără cupă), 20 sezoane naturale CAN/GIB/AND seed2026 cu 1.780 meciuri ligă, 356 user, 41 semnări, 845 instantanee identice R23.4 înainte de cupă; 3 turnee/21 meciuri, 3 user, 7 departajări, 21 roundtrip-uri. Titluri CAN S5, GIB S8, AND S7 după promovare S5; toate eliminate în sferturi final-runtime. Proba CAN finală preliminară a fost înlocuită după corecția seed-urilor internaționale; nu dubla. Victorie mondială doar fixture controlat. HTTP BLOCKED; Node24/Git/migrări/npm test integral/PWA actualizare-rollback/offline/dispozitive/Drive real și nou restante. Nicio validare a retenției. Fișa `docs/r235-release.md`, dovezi `docs/r235-qa/`.

**Pas concret R23.6:** candidat 1.0 Beta, integrare și simplificarea accesului, protecția carierelor R22, sloturi R23 și export/restore, compatibilitate reală pe telefon, PWA update/rollback și Drive. Nu adăuga sisteme economice. Păstrează R22 accesibil și datele intacte, nu efectua migrare automată. Pregătește staging, checklist release, feedback voluntar de la jucători, plan rollback. Nu activa public fără aprobarea proprietarului. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.4 (prioritate actuală)

**Start small. Dream big.** Obiectiv confirmat: 1.0 Beta, managerul ca protagonist, profunzime sportivă, simplitate administrativă și revenire voluntară. Aproximativ 10 jucători live: păstrează carierele, nu publica sau merge fără acord. Bază exactă: arhiva completă R23.3 a proprietarului.

R23.4 adaugă Piață și recrutare din S1, ferestre în primele trei etape și trei la mijloc, opt candidați fictivi per fereastră, un buget EUR de sezon, filtru și comparație, înlocuire pe același post (18 jucători), jurnal și statistici ale plecărilor. Vizitarea nu modifică salvarea/RNG. Prag minim 20.000 pentru alocările noi, alocările legacy strict la valoarea rămasă. Fără contabilitate, vânzări, negocieri, staff sau efecte sportive noi. `market-sign` activează formatul mf-r23.4 și dezactivează vechile oferte/buget, nu îl creează la citire. Cheia R23 păstrată, formatul nou nu este citit de R23.3; exportă backup compatibil înainte de test. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, R23 match, codec, Drive/OAuth, cloud și catalog identice.

Probe Node22.16.0: static 339/339, 53/53 R23 (11 noi), 12/12 R22 țintite, 23/23 Chromium izolat (12 piață + 11 touchline), 237 fondări (79 × 3 seed-uri), 1.896 oferte, minim 6 accesibile în eșantion; 366 stări/6 sezoane paritate fără semnări față de R23.3; 9 sezoane cu recrutare, 168 meciuri manager, 900 meciuri ligă, 17 recrutări (8 la mijloc), 857 roundtrip-uri, goluri/minute și buget reconciliate. HTTP BLOCKED (administrator). Node24, Git, npm test integral, PWA upgrade/rollback, dispozitive, Drive real/nou și migrare istorică restante. Nicio validare reală a retenției. Fișa `docs/r234-release.md` și dovezi `docs/r234-qa/`.

**Pas concret R23.5:** competiții internaționale simple, calificare câștigată prin rezultate, calendar și parcurs credibil spre gloria internațională. Nu relua audituri economice sofisticate; păstrează formulele și salvările sportului, explică regulile simplificate și verifică conflictele de calendar. Apoi beta gate: mod clasic accesibil, RO/EN, offline, export/restore și testare reală update/rollback/PWA/Drive pe telefon, feedback voluntar al jucătorilor. Fără publicare. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.3 (prioritate actuală)

**Start small. Dream big.** Obiectiv confirmat: 1.0 Beta cu utilizatorul ca manager de fotbal, revenire voluntară și simplitate. Aproximativ 10 jucători live: păstrează carierele lor, nu publica sau merge fără acord.

R23.3 adaugă meci în intervale de 15 minute și intervenții la 15/30/45/60/75, avans rapid opțional, planul activ distinct de planul pre-meci, 5 schimbări totale, feedback înainte/după din jurnal (nu cauzalitate), contribuții și context de revenire. Formulele sportive și parcursul rapid sunt identice cu R23.2. Meciurile AI fără reacție tactică nouă. `js/r23-match.js`, `js/r23-career.js`, `js/r23-manager-ui.js`, `css/r23-manager.css`. R22 engine SHA `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, Drive/codec neschimbate. Cheia R23 păstrată; format mf-r23.3 doar după comanda explicită de meci segmentat, nu la citire; exportă backup înainte de downgrade. Nu importa R22 în slotul R23. Nu declara compatibilitate cu versiunea R23.2 în sens invers pentru formatul 3.

Probe Node22.16.0: static 339/339, R23 42/42 (12 noi), R22 țintit 12/12, 11/11 Chromium nou +14/14 anterior, 366 instantanee rapide identice cu arhiva R23.2, șase sezoane segmentate AND2026/ROU42/CAN2917 (112 user, 600 meciuri ligă, 336 intervenții, 560 roundtrip-uri). Capturi și rapoarte `docs/r233-qa/`, fișa `docs/r233-release.md`. Nu sunt probe ale retenției sau calibrării. HTTP/PWA real, dispozitive, Drive nou/real, Node24, migrări istorice și npm test integral restante. Nicio publicare.

**Pas concret R23.4:** recrutare simplă și buget din S1, o decizie clară pentru lot; posibilități minimale de îmbunătățire a lotului în sezon fără administrare de contracte individuale complexe. Păstrează jucătorii și identitatea, verifică ce înțelege managerul, nu adăuga sistem economic sofisticat. Apoi competiții internaționale minimale și candidat beta cu mod clasic accesibil, RO/EN, offline, export/restore și verificare reală update/rollback. Nu extinde automat simularea economică, nu publica, declară numai probe executate. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.2 (prioritate actuală)

Decizia proprietarului: continuăm spre 1.0 Beta, jocul actual este live cu aproximativ 10 jucători. Nu reseta, nu suprascrie și nu publica fără acord. **Start small. Dream big.** Cariera managerului și dorința voluntară de a continua sunt prioritare, nu economia perfectă.

R23.2 adaugă continuitate pe sezoane, piramidă națională (reguli uniforme top/bottom 2), dezvoltare/îmbătrânire, istoric, recrutare opțională din S2 cu un buget simplu și import în slotul R23 liber. Nucleul de meci R23.1 și motorul R22/Drive sunt identice. Cheia R23.1 păstrată; extensia mf-r23.2 apare la sezon nou, fără migrare automată. R22 accesibil separat, fără conversie sau pierdere. Vezi `docs/r232-release.md` și `docs/r232-qa/`.

Probe executate: static 339/339, R23 30/30, regresii R22 12/12, 14/14 Chromium izolat cu stocare simulată, 15 sezoane complete (1.518 meciuri în liga activă) și 79 tranziții controlate de asociație. AND promovare naturală S4 în politica automată de test. Node22.16.0. Nu sunt probe ale retenției, PWA/Drive fizic, Node24 sau migrări istorice. Nicio publicare.

**Pas concret R23.3:** experiența meciului și feedback-ul deciziilor managerului; ecran de revenire cu obiective, parcurs și jucători, fără birocrație. Apoi recrutare/finanțe simple din primul sezon și competiții internaționale minimale. Prioritizăm beta jucabilă, protejarea celor zece cariere existente, test pe telefon și rollback. Nu extinde automat simularea economică. Nu schimba main fără aprobare. Citește AGENTS.md și carta de design.

---

# HANDOVER — R23.1 (prioritate actuală)

9 decembrie 2026. Proprietarul a confirmat că Manager Football World este despre **utilizatorul ca manager de fotbal**, nu patron/contabil. „Start small. Dream big.” Fondarea clubului oferă identitatea și începutul unei cariere; managerul decide primul 11, tactica, schimbările, dezvoltarea lotului și recrutarea. Jocul ajută prin recomandări opționale și clare. Succesul se câștigă, revenirea este voluntară. Vezi `docs/r23-principii-de-design.md`.

**R23.1 candidat integrat**: deschide `index.html` prin server HTTP local, cardul „Carieră managerială R23.1”. Nucleu nou `js/r23-match.js`, `js/r23-career.js`, `js/r23-catalog.js`, interfață `js/r23-manager-ui.js` + CSS. 79 asociații din catalog, o ligă locală tur-retur, club nou la nivelul minim, 18 fotbaliști, 4–3–3, tactici, două reprize, schimbări la pauză, clasament și progres. Schimbările din meci nu suprascriu planul pre-meci. Salvare locală izolată `mf.r23.1.preview.career`, export JSON, fără import sau Drive pentru noul slot. Nicio migrare. R22 rămâne accesibil, SHA motor `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`. Fișa `docs/r231-release.md`.

Verificări Node22.16.0: static 339/339, 19/19 R23.1, 19/19 regresii R22 țintite, catalog 79/174/2590 verificat, două sezoane locale ROU/AND complete. Chromium HTTP BLOCKED `ERR_BLOCKED_BY_ADMINISTRATOR`, fallback DOM cu stocare simulată 10/10, zero page errors, capturi și export nativ. Nu declara PWA/Drive/Android, Node24 sau migrări validate. Probă experimentală, nu motor complet. Niciun efect financiar nou, nu există progresie permanentă a jucătorilor/promovare/sezon2 sau univers simultan complet.

**Pas concret R23.2:** validează întâi parcursul de manager (proprietarul și utilizatori reali), apoi îmbunătățește motorul de meci: ritmul, opțiunile tactice cu compromis, intervențiile și feedback-ul. Nu crea o simulare economică sofisticată, nu reintroduce funcțiile eliminate doar pentru că existau. R23.3 dezvoltare lot și continuitate sezoane/promovare. Protejează R22 și datele, RO/EN, offline, acces gratuit. Fără publicare sau merge fără aprobarea proprietarului.

Prompt: „Continuă din R23.1, citește AGENTS.md, HANDOVER.md, docs/r231-release.md și docs/r23-principii-de-design.md. R23.2: managerul pe banca tehnică, decizii sportive, claritate și revenire voluntară. Lucrează în același joc, nu alt prototip autonom. Nu modifica carierele R22 și nu publica. Declară doar probele executate.”

---

# HANDOVER — R23.0 (prioritate actuală)

Decizie explicită a proprietarului: reset de motor pornind din R22, simplificare radicală chiar prin eliminarea funcționalităților, pentru experiența fotbalistică și revenirea voluntară la joc. Nu continua automat R21-D.2.1, economiile experimentale sau F1 ca produs separat.

Bază: `MF-Football-World-R22-complet.zip`, 583 fișiere. SHA-256 motor efectiv `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`. Nu presupune identitate cu amprentele R20 din istoricul de mai jos. R23.0 este numai inventar și proiectare, nu motor modificat. `docs/r23-reconstructie.md` conține inventarul (23 sisteme), propunerile de eliminare/simplificare, arhitectura și criteriile de experiență. Node v22.16.0, `npm run check:static` 300/300 pe R22; nu s-au rulat simulări noi sau probe browser/Drive. Nicio publicare.

**Pas concret R23.1:** construiește în același proiect prima secțiune verticală: club din catalogul R22 și lotul său de joc, titulari/tactică, meci cu intervenții, raport, clasament și salvare/continuare. Nucleu nou modular, nu refolosire a întregului motor economic și nu joc HTML autonom. Candidat cu salvare de test izolată; nu suprascrie, nu migra automat și nu șterge salvări, chei, datorii, contracte sau identități existente. Păstrează R22 accesibil până la conversie sigură, RO/EN, offline, Drive și acces gratuit. Citește AGENTS.md. Nu schimba main și nu publica fără acord. Declară doar probele efectuate.

**Prompt de continuare:** „Continuă Manager Football World din R23.0, cu arhiva R22 și `docs/r23-reconstructie.md`. Începe R23.1 în proiectul existent: nucleul sportiv și bucla unui meci care contează, simplificare reală, nu doar UI, fără economie complexă sau staff AI individual. Protejează salvările și nu publica. Nu readăuga funcții fără valoare demonstrată.”

---

## Istoric R22 (instrucțiuni de roadmap vechi, înlocuite de prioritatea R23 de mai sus; constrângerile de siguranță rămân)

# HANDOVER — Manager Football World

**Stadiu candidat:** R22 localizare RO/EN, build `3.1-seven-worlds-rc8-master-integration-r11-3-r22`, fără publicare sau merge. Vezi `docs/r22-release.md`.

**Stadiu anterior (documentația R21):** R21 beta publică, 8 decembrie 2026, live pe managerfootballworld.com, build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r21`, pe baza R20-C.1. Schimbări doar de interfață și localizare, vezi `docs/r21-release.md`; motorul sportiv, economia, codec MF177, Drive/OAuth și cheile de salvare sunt neschimbate. Fișa istorică R20-C.1: R20-C.1 candidat experimental, 8 decembrie 2026, pe baza arhivei R20-C Audit (runtime R20-B), build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r20-c1`. SHA motor `7f024f32b330b956db2f01e13ab869bdcc8d4a9f4112c85970af16366c5c700c`, exact prototipul R20-C. R20-B moștenit rămâne experimental. Nu publica/merge fără aprobarea proprietarului. Chatul folosește pragul orientativ de 85%, nu un contor exact; acesta este checkpoint preventiv.

## Decizii de păstrat

- Nu schimba cheile de salvare, codec MF177, identitățile, Drive/OAuth, aliasurile istorice sau accesul gratuit la competiții. Nu activa plăți/demo. Păstrează RO/EN și offline. Citește `AGENTS.md`.
- R16: verificări omise integrate, corecția reînnoirilor staff AI Master, documentație și 7 lecții RO/EN; nu schimba nivelurile/efectele sportive ale staffului fără audit.
- R16.1: auditul acoperă 79 asociații/174 divizii/2.590 cluburi ale universului standard. Formulele și cele 17 profiluri economice sunt intacte; nu recalibra pe baza unei singure cariere. Markerul parțial protejează trendurile după migrare. Nu inventa istoric economic.
- R16.1 a trecut 299/299 static, 6/6 teste noi, 40/40 regresie, 80/80 Master; două cariere Canada, De la zero, Accesibil, seed 2917, câte 3 sezoane, zero erori/avertismente în audit. Migrarea exactă R16 → R16.1 a trecut în Original și Master, inclusiv păstrarea istoricului economic și paritatea de gameplay la prima etapă. Toate rezultatele din `docs/r161-qa/`. Nu confunda probele Node VM cu testare browser/telefon/Drive.

- R16.2: intervenție urgentă la cererea utilizatorului după cinci capturi Android cu texte RO în modul EN. Corecția privește afișarea, nu formulele. Vezi `docs/r162-release.md` și logurile din `docs/r162-qa/`. Manualul și unele subfluxuri dinamice rămân parțial localizate.

- R16.3: audit extins RO/EN, 83 lecții, 398 câmpuri, 108 câmpuri tactice, 89 scenarii browser izolat; 299/299 static, 29/29 localizare, 3/3 community, 68/68 regresie înaintea ultimelor marcaje, Master integral timeout. Vezi `docs/r163-release.md` și `docs/r163-qa/`. Nu certifica toate stările jocului.

- R16.4: corecție responsivă carduri de carieră (Șterge/Continuă), bara de meci, linkuri de navigare cu lățime completă; localizarea metadatelor de slot. Motorul și Drive sunt identice la nivel de fișier cu R16.3. 286/286 combinații de layout, 44/44 teste Node țintite, 299/299 static. Vezi `docs/r164-release.md`.
- R17: utilizatorul a confirmat personal instalarea PWA pe mobil, funcționarea pe mobil și sincronizarea Google Drive. Nu confunda aceste confirmări cu probe de restaurare, offline, actualizare și conflict pe două dispozitive.

- R18: carierele ocupate primele, catalog secundar, configurare rapidă explicită în draft și ghid opțional pentru primul meci. 299/299 static, 54/54 regresie țintită, 286/286 layout, 8/8 grupuri de probe prin clickuri. Motor, salvări, Drive identice cu R16.4 la nivel de fișier. Vezi `docs/r18-release.md`, `docs/r18-qa/`. Ținta de onboarding cu utilizatori reali nu a fost măsurată.

- R19: prima extracție de sursă (`src/engine/save-codec.js`, bloc generat în motor), optimizare hash implicit pentru extra. 300/300 static, 5/5 codec, 50/50 regresie, 2/2 paritate după o etapă și citire încrucișată R18/R19, worker Chromium real trecut în harness izolat. Benchmark 5 probe/profil: pack -18,7% Original/-18,3% Master, unpack -11,0%/-20,6%; date compactate și expandate identice la nivel SHA-256. Încărcare simulată 1/3/6 sloturi: o probă/caz; nu sunt măsurători pe telefon. Nu s-au schimbat formulele, cheile, formatul, Drive sau UI. Vezi `docs/r19-release.md` și `docs/r19-qa/`. Profilarea RAM și dispozitivele rămân deschise.

- R19.1: hotfix înainte de R20, raport tehnic fără descriere, link GitHub real și fallback, documente juridice cu revenire relativă, RO/EN diagnostic. 300/300 static, 60/60 Node, 21/21 grupuri Chromium, download nativ cu bytes verificați, zero erori finale. Clipboard/share simulate; navigarea HTTP a fost blocată. Repository public confirmat prin conector, nicio publicare sau raport real. Motor și Drive identice cu R19. Vezi `docs/r191-release.md`.

- R20-A: 6 traiectorii, 28 sezoane complete, 430 meciuri ale utilizatorului, 1.119.758 simulări AI, fără erori/avertismente ale motorului. CAN seed 2917: 10/10 Original și 10/10 Master; seed 42: 3/3 fiecare; AND Realist seed 2026: 1/1 fiecare. La S10: 21/96 cluburi peste 70% salarii/venituri, 246/256 îndatorate, zero numerar negativ, JSON compact 28,20/32,37 MB (Original/Master). Două probe S1 Master reconciliate integral (2589 cluburi AI fiecare): toate cele 34 (AND) și 29 (CAN) depășiri apar după includerea antrenorului, fără specialiști în S1. Nu dovedesc aceeași cauză în toate sezoanele. `masterCoachWage21` folosește plafonul `domesticCap176` ca bază de scalare, care poate depăși mult venitul recurent realizat. Recomandare: A/B pentru salarii noi/reînnoiri, cu venit recurent estimat prudent, fără reducerea retroactivă a contractelor active. Nicio formulă modificată. 300/300 static, 10/10 teste noi, 29/29 regresie țintită înaintea ultimelor două teste, 80/80 Master integral. Detalii și dovezi: `docs/r20-audit.md`, `docs/r20-qa/`. R20-A nu necesită actualizare PWA.

- R20-B: `masterCoachNewWage20B` limitează doar noile contracte/reînnoiri ale antrenorilor AI Master la minimul dintre grila veche și cotele 2/3,5/5/6,5/8% din venitul domestic recurent estimat de `q1Recurring`; minim 50 EUR/săptămână, rotunjire în jos la 25 EUR, fallback vechi dacă estimarea nu este validă. Salariile explicite active și grila implicită veche până la expirare sunt păstrate. Nu schimba salariile jucătorilor, specialiștilor sau contractele utilizatorului în acest patch. Nu schimba Original, codec, Drive, OVR sau formulele sportive. 19 sezoane candidat: CAN Master seed2917 10/10, seed42 3/3, AND Realist seed2026 3/3, CAN Original seed42 3/3; 293 meciuri utilizator, 759.851 simulări AI, 41.424 club-sezoane AI Master reconciliate, zero erori/avertismente. S3 Master A→B: CAN2917 41→7, CAN42 43→9, AND2026 47→8 peste 70%; S10 CAN2917 96→62 și datorii 256→214. La S3 CAN42 datoriile 187→193; rezultatele sportive Master pot diverge. La S10, 38 dintre 62 depășesc doar din salariile jucătorilor. Primele 2 sezoane Master și toate 3 Original au paritate exactă a rândurilor economice, indicatorilor utilizatorului, numărului meciurilor și acoperirii, nu hash global al fiecărei etape. A/B detaliat Andorra: salariile antrenorilor global 242.751.600→227.965.400 EUR; top 5 prime ligi neschimbate în probă. Static 300/300, ofertare/contracte 7/7 (12.945 oferte evaluate), comparator 4/4, Master preexistent 80/80, regresie 25/25, codec în ambele direcții PASS; corecție a RNG în testul izolat, nu în motor. Detalii `docs/r20b-release.md`, `docs/r20b-qa/`. Calibrarea este experimentală, devansată față de gate-ul multianual complet. Nu publica încă în main ca versiune stabilă. SHA motor `58cc43007fdde03af6d90921bb9b45fb0e0adef9079ccef50a25c5f863e69dae`.

- R20-C: runtime identic R20-B, 14 sezoane instrumentate, 36.246 decontări AI reconciliate, 559.896 simulări AI, 218 meciuri utilizator, paritate exactă 14/14 prefixe R20-B. 99,86% din principalul celor patru instantanee finale (orizonturi 3/5 diferite) este credit stadion; 175.988.073 EUR rate scadente achitate integral; zero arierate finale/reduceri în aceste cariere. AND Realist: 6 cluburi cu deficit repetat, 2 cu datorie și pierdere 3 sezoane consecutive. Două probe de stres sintetice reconciliate. `clubStart` rotunjește la 100.000 EUR și generează 74 bugete zero din 2590 intrări locale (WAL/GIB/AND/SMR/SOL/PNG). Prototip QA rotunjește mai fin doar valorile zero, 2516 pozitive identice; AND Master seed2026 3/3 sezoane experimentale, 0→21.000 EUR buget utilizator, S3 alte datorii bancare 8→5, pierderi operaționale 77→61, deficite noi 2→4, datorie totală +8,03 mil. EUR. **Nu este activat în runtime.** Vezi `docs/r20c-release.md`, `docs/r20c-qa/debt-summary.json`, `opening-cash-scan.json`, `opening-cash-comparison.json`. Nu considera rezultatele dovadă a echilibrului universal și nu dubla prefixele R20-B.

- R20-C.1: integrează formula de precizie exclusiv când rotunjirea legacy produce zero. Catalog: 74/2590 corectate (14.000–66.150 EUR), 2516 identice. Probe: 9 sezoane candidat, 5 de bază în acest turn, zero erori/avertismente; perechea AND Master reproduce exact prototipul istoric. 6 preluări în piețe afectate și 2 fondări AND, 8/8 citiri codec încrucișate, 2/2 migrări sintetice fără recapitalizare cu paritate după prima etapă. 300/300 static, 63/63 regresie țintită (4 teste noi), replay istoric R20-C 14/14 și comparator R20-B 1/1. Rezultatele financiare sunt mixte; nu modifica soldurile vechi. [Fișa R20-C.1](docs/r20c1-release.md), `docs/r20c1-qa/`.

## Priorități restante

1. Gate de stabilitate: Node 24, checkout Git complet și `npm test`, inclusiv 6 migrări istorice; Chromium/PWA update, offline și restore; Android fizic și Drive real pe două dispozitive, conturi și conflicte. Exportă carierele înainte de update; nu șterge datele browserului. Nu publica dacă apare risc de pierdere a progresului.
2. R20-A continuare: CAN seed 2917 10/10 în ambele profiluri este complet; CAN seed 42 la 10, AND seed 2026 la 10, o pereche la 25 și configurații takeover/alte dificultăți rămân deschise. Folosește `npm run audit:economy` cu `--report` și `npm run audit:cohort -- /tmp/cohort.json ...`. Vezi `docs/r20-audit.md`. Nu combina rapoarte din motoare diferite și nu număra de două ori prefixele.
3. R19 continuare: măsurători RAM și performanță pe Android/desktop, extracții după profilare, cu paritate. În paralel, localizare în scenarii rare, validare R18 cu utilizatori reali (8–12 testeri, țintă 80% în maximum 5 minute fără ajutor) și măsurători pe mobil. Testează performanța pe dispozitive; costul JSON compact nu este consum RAM și nu este gzip.
4. R20-B: candidatul experimental este implementat și comparat la 3/10 sezoane; înainte de acceptare, completează perechi 10/25 și scenarii takeover, verifică dacă beneficiul persistă și că efectele sportive/financiare sunt acceptabile. R20-C: diagnostichează datoriile și sustenabilitatea separat — datorie nominală, venituri recurente, arierate, serviciul datoriei, restructurare și rezultat operațional. Nu reduce datoriile automat și nu modifica mai multe sisteme în același patch. Urmează R20-D transferuri/dezvoltarea jucătorilor, R20-E competitivitate AI, R20-F validare finală. Păstrează Original și contractele active; nu modifica istoricul.
5. Nu extinde numărul de ligi, nu rescrie motorul și nu activa monetizarea până la închiderea riscurilor urgente.

## Prioritate imediată după R20-C.1

R20-D: investighează salariile jucătorilor și costurile recurente, recrutarea, reînnoirile, rotația loturilor, dezvoltarea și îmbătrânirea. Separă aceste mecanisme de împrumuturile de stadion și nu reduce retroactiv contractele. R20-E competitivitate AI, R20-F cohortă 25 și gate complet rămân deschise. Nu confunda o calibrare experimentală cu stabilitatea aprobată.

## Prompt de continuare

„Continuă Manager Football World de la arhiva R20-C.1. Citește AGENTS.md, HANDOVER.md, docs/r20c1-release.md și docs/r20b-release.md. Corecția bugetelor inițiale zero este integrată, păstrează 2516 valori pozitive, nu injectează bani în salvări. R20-B plafonează experimental salariile antrenorilor AI Master, iar în S10 38 dintre 62 depășiri de prag apar deja din salariile jucătorilor. Continuă R20-D cu audit înaintea oricărei calibrări, pe ambele profiluri și mai multe seed-uri. Nu schimba retroactiv contractele, nu șterge datorii, păstrează codec-ul, Drive, offline, RO/EN și accesul gratuit. Nu publica/merge fără aprobarea proprietarului. Actualizează HANDOVER și raportează doar verificările executate.”
