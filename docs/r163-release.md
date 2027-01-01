# R16.3 candidat — localizare RO/EN extinsă

Bază exactă: `Manager-Football-World-v1.0-Beta-R16.2-Candidat.zip`. SHA-256: `a0c3236ade58b6b32c10ade8c5329abd13949eb324793f687661d694f7b918d2`. Data: 8 decembrie 2026. Arhivă locală, fără commit, merge sau publicare. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-3`.

## Modificări
- Dicționarul RO/EN extins, inclusiv 83 de definiții de lecții (398 câmpuri testate), 108 câmpuri tactice, roluri, faze, realizări, reguli de competiții, staff, obiective, mesaje și valori dinamice. Formularea în engleză urmărește textul sursă, nu o rescriere a regulilor jocului. Corecții la afișarea comentariului live și rezumatul de partajare.
- Marcaje explicite pentru textul funcțional și câmpurile dinamice; numele, codurile, valorile salvate, definițiile sportive și formulele economice nu sunt rescrise. Româna rămâne sursa. Schimbarea limbii nu este migrare de salvare. Numele de club, jucători și sponsori nu sunt traduse în mod intenționat.
- Teste de localizare integrate în `test:unit:archive` și `test:localization`. `scripts/check-localization-full.py` necesită Python Playwright și Chromium local; este o probă izolată, nu înlocuiește testul PWA oficial.

## QA
- Static: 299/299 pe pachetul final; PWA regenerat, aliasul și configurația Drive protejate.
- Node 22.16.0: 29/29 localizare și 3/3 community pe pachetul final. 68/68 regresie țintită înaintea ultimelor marcaje și a corecției de afișare community (include aceleași teste de localizare, deci nu se adună).
- Manual: 83 definiții, 398 câmpuri testate (grup, titlu, explicații și recomandări; inclusiv lecții condiționale). Tactică: 108 câmpuri testate; denumiri internaționale identice sunt exceptate.
- Chromium izolat: 89 scenarii, 8740 observații de noduri text (repetițiile sunt incluse), zero erori JavaScript observate. Carieră sintetică România, De la zero, Accesibil, seed 2917; schimbare repetată RO/EN cu verificarea bugetului, sezonului, etapei și datelor urmărite ale jucătorilor; secțiuni principale, submeniuri, șase pagini tactice, meci 0/15/45/90, analiză și Master în probe selectate. Nu s-au rulat toate permutările de țări, provocări, sezoane sau stări rare. Fără CSS, rețea, Drive, service worker sau date de utilizator în browser.
- Inventar euristic: 84 texte unice candidate cu diacritice sau traducere disponibilă; 0 texte pentru care dicționarul produce o traducere, dar textul inventariat rămâne nemodificat. Majoritatea sunt nume proprii, abrevieri de club și nume în propoziții englezești. Această metodă nu detectează toate textele românești fără diacritice și nu dovedește acoperire integrală. Vezi `remaining-candidates.json`, inventarul brut și logurile din `r163-qa/`.
- Master complet: limita de execuție depășită; log parțial cu 12 subteste trecute, fără rezultat final. Nu este declarată suită verde. Rămân de executat `npm test` pe Node 24, migrările istorice cu Git, update PWA, browser cu CSS complet, Android fizic și Drive real.

## Instalare și continuare
Exportă carierele importante înainte de actualizare și nu șterge datele browserului. Nu modifica domeniul/originea de stocare dacă dorești acces la salvările locale. Urmează auditul de scenarii rare și verificarea pe dispozitive, apoi simulările economice de 10/25 sezoane (propunere R16.4). Nu activa magazinul sau nu modifica economia înaintea probelor relevante.
