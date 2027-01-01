# R22 — corecție de localizare RO/EN

Candidat bazat pe arhiva `MF-Football-World-R21-complet.zip`, fără publicare. ID PWA: `3.1-seven-worlds-rc8-master-integration-r11-3-r22`.

## Scop

Cele 30 de capturi Android indică o interfață în principal engleză cu fragmente românești. Sursa interfeței este în principal română; corecția extinde traducerea în engleză și păstrează textul românesc la revenirea în RO. Sunt vizate navigarea, filtrele, vestiarul, antrenamentele, competițiile și coeficienții, realizările, patrimoniul, personalul, mandatul, finanțele, redresarea, facilitățile și recomandările înainte de meci. Numele de cluburi și jucători, codurile și valorile de selecție nu se traduc. Titlul comun `Centurion` rămâne identic în ambele limbi.

## Modificări

- `js/mf-i18n.js`: dicționar și tipare dinamice R22, extinderea zonelor de afișare traduse (inclusiv opțiuni cu valori explicite și dialoguri), formatarea localizată a coeficienților. Sursa textului DOM este păstrată pentru comutarea limbii.
- `js/ui.js`: eliminarea nivelului duplicat din recomandarea pentru personalul intern.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: ID nou și inventar PWA regenerat.
- Teste de regresie și documentație. Motorul sportiv, economiile, salvările, codec-ul și integrarea Drive rămân intacte.

## Verificări

- `npm run test:localization`: 32/32; inclusiv cele 100 de definiții de realizări (titluri și descrieri, inclusiv cele din alte moduri decât cariera liberă), etichete din capturi, valori dinamice și nume proprii.
- `npm run check:static`: 300/300.
- `python scripts/check-r22-localization.py . /tmp/mf-r22`: test Chromium izolat la 390 × 844, carieră sintetică România D4, seed 2917, 42 de ecrane/stări în ambele limbi; verificări țintite ale textelor și comutare repetată cu păstrarea sezonului, etapei, bugetului, lotului, salariilor și diviziei. Fără acces la rețea ori stocare reală; nu este test PWA/Drive pe dispozitiv. Necesită Python Playwright și Chromium (executabil setabil prin `MF_CHROMIUM`).

## Limite

Nu s-au efectuat teste pe telefon Android fizic, sincronizare Drive reală, toate stările după mai multe sezoane ori suita integrală a motorului. Nu se certifică traducerea fiecărei stări posibile. R22 nu este aprobat sau publicat automat; se recomandă retestarea în ambele limbi înaintea publicării.
