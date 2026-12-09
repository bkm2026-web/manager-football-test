# R24.9 - Semnatura vizuala / meniul principal

Candidat nepublicat, baza exacta `MF-Football-World-R24.8.3-QA-Minimal.zip`, SHA-256 `8c2da0e66dc5674a0b7dcd6d3fca446764ed462cd08022a584dd48b890a70cfb`. Proprietarul doreste un prim impact vizual memorabil, fara schimbari de motor. A ales numai primul meniu din propunerea Visual First Impression. Advanced ramane in asteptare pana cand proprietarul decide asupra intrarii in cariera.

## Identitate

- Semnatura comuna: monograma MF originala (icon-192), titlul Manager Football World, sloganul englezesc constant `Start small. Dream big. Conquer the football world.` si ilustratia vectoriala locala a tunelului spre terenul luminat (`assets/mfw-tunnel.svg`). Este o ilustratie stilizata, nu o fotografie sau un stadion real. Fara servicii externe pentru aceasta grafica, fara animatii obligatorii, fara intro sau click suplimentar.
- Meniul pastreaza 3 sloturi, carierele ocupate inaintea celor libere, reluare si administrare, backup si linkuri legale. Primul slot liber este evidentiat daca nu exista o cariera citibila; celelalte sunt compacte pe telefon. Limba, moneda si tema raman in acelasi meniu; pe telefon sunt asezate intr-un rand cu etichete. Toate cele opt teme raman disponibile, gratuite, cu aceleasi ID-uri si preferinte. Hero-ul comun nu schimba paleta restului interfetei.
- Formularul de fondare, dashboardul, economia, contractele, sanctiunile si toate comenzile raman neschimbate. Niciun camp, cheie de stocare sau editie de reguli noua; format `mf-r24.8.3` pastrat. JS in afara modulului UI identic cu baza. Release cache `3.1-seven-worlds-rc8-master-integration-r11-3-r24.9` pentru a livra noile resurse, fara migrare.

## Verificari proportionale

- `npm run check:static`: 4/4 categorii, inventar cu 60 resurse; regenerat dupa ultima modificare.
- `python scripts/check-r249-menu-isolated.py . docs/r249-qa/browser.json`: 4/4 grupuri, 0 erori de pagina. Date sintetice, active DOM si CSS reale in Chromium injectat; stocare simulata, nu test PWA sau telefon fizic. Opt teme la 390px, proba la 320px, desktop EN 1440px. Verificare a imaginii de fundal aplicate, butoane de cel putin 44px, lipsa depasirii orizontale, prioritate cariere ocupate, fondare noua si administrare/reluare cu bytes neschimbati. Prima inspectie vizuala a descoperit ca gradientul vechi Compact suprascria ilustratia; selectorul CSS a fost restrans si probele refacute pe varianta finala.
- Inspectie vizuala a capturilor din implementare, nu mockup. Nu s-au rulat simulari de sezoane, suite de motor sau teste istorice, deoarece motorul nu s-a modificat. Nu s-a masurat memorabilitatea ori revenirea reala a utilizatorilor. Capturile folosesc cariere sintetice.

Cele doua puncte de aprobare Basic stabilite de proprietar raman neschimbate, documentate in R24.8.3; nicio noua conditie tehnica. Advanced ramane suspendat conform deciziei recente. Nu publica fara acord explicit. Urmatorul pas este reactia proprietarului la noul meniu, inaintea oricarei modificari suplimentare de onboarding.
