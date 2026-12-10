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
