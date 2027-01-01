# R24.11 - Create Your Football World

Candidat nepublicat, baza exacta R24.10.8.1 SHA-256 `54e557047c166e1882666cfeb79e8a5c31ed17eca2a8005495674837bd6416b3`. Implementarea urmeaza conceptul vizual aprobat de proprietar, cu grafica dinamica SVG pentru sigle si tricouri si o imagine WebP locala decupata din conceptul aprobat (tunel/stadion, fara text sau controale). Nu este o copie pixel-cu-pixel a mockup-ului.

## Functionalitati
- Fondare compacta in doua zone pe desktop: identitate, sigla, culori si echipamente alaturi de previzualizarea live. Pe telefon, trei sectiuni de editare, previzualizare si butonul de fondare, cu scroll natural la inaltimi mici.
- Sase forme de sigla (scut, cerc, clasic, romb, hexagon, oval), cinci optiuni de simbol (minge, stea, coroana, dunga, fara simbol). Text pana la 48 de caractere; daca este gol, se foloseste numele clubului. Trei culori personalizabile si coduri afisate.
- Tricouri acasa/deplasare independente, sase modele si alegerea culorii de baza dintre cele trei culori oficiale. Previzualizare SVG locala si actualizare imediata. Sigla personalizata apare in meniu, antetul carierei si meci; ambele echipamente apar in sectiunea Club, iar in meci se afiseaza echipamentul aferent pozitiei acasa/deplasare. Aspectul nu influenteaza jocul.
- Limba RO/EN, cele sase monede si toate opt temele raman in meniul principal si sunt vizibile si in editor. Alegerea lor nu pierde draftul si nu rescrie cariera.
- Importul JSON si alegerea formatului local (Standard/Compact) nu mai fac parte din fondare. Pentru un slot liber, butonul separat «Restaureaza o cariera» din meniul principal deschide administrarea acelui slot. Restaurarea nu suprascrie alte sloturi. Administrarea carierelor existente ramane separata.
- Nu exista selector de reguli sportive. Toate optiunile de identitate sunt gratuite. Se aplica la carierele noi; nu a fost adaugat editor retroactiv pentru carierele existente.

## Date si continuitate
Camp optional `identity` (version:1) in starea carierei, validat strict: shape, symbol, text, secondary, accent, home/away (pattern, base). Culoarea principala foloseste `color` existent. Motorul nu consuma acest camp pentru RNG, calitate, bani sau rezultate. Formatul exterior `mf-r24.8.3`, cheile sloturilor si codec-ul compact raman neschimbate; nu se rescriu sau migreaza automat salvarile existente. Restartul explicit pastreaza identitatea, dar reseteaza progresul conform comportamentului existent. Export/import standard si compact pastreaza identitatea. Carierele fara campul optional folosesc emblema anterioara. Afisarea personalizarii in versiuni mai vechi nu este garantata.

## Verificari efectuate
- `npm test` final, Node 22.16.0: 4/4 grupe statice; 76/76 teste Basic (3 teste noi, identitate optionala si validata, stare sportiva/economica identica in probe, persistenta la comanda, export/import, restart, sloturi izolate). Rezultatul este in `docs/r24-11-qa/essential.log`.
- Chromium izolat: 5/5 grupe, 24 combinatii tema/latime (320,390,1366 px, toate 8 temele), RO/EN, valuta si draft, creare si restaurare in slot separat, zero erori de pagina. Compact Manager: inaltime de formular pana la 720.52 px in viewport 1366x768 si 719.03 px in 1280x720, calculata de la marginea superioara a viewportului. La 1280x720 pagina are o mica zona de padding sub formular, insa butonul principal se incadreaza. Capturi si raport: `docs/r24-11-qa/`.
- Testarea browserului este izolata (localStorage simulat, resurse injectate, CSP eliminat in harness, retea blocata); nu inseamna verificare PWA/telefon fizic/GitHub live. Nu s-au rulat simulari multianuale, suite istorice sau teste ale motoarelor abandonate.

Motorul de meci, formulele sportive si economice, calendarul, politica sanctiunilor, contractele si codec-ul nu au fost modificate; in modulul carierei s-au schimbat doar crearea/validarea metadatelor vizuale. Cache-ul a fost regenerat, index.html si start.html raman identice. Fara publicare/merge. Advanced in asteptare, fara checkpoint-uri suplimentare de aprobare.
