# R16.4 — Responsive UI Fix (mobil + desktop)

8 decembrie 2026. Baza: R16.3 candidat, SHA-256 ZIP `41f64678212b8cdebd4cfba20fb7035e6c40d2a57d0a59bde38b367ae49767cb`. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r16-4`. Nepublicat.

## Corecții

- Cardurile de carieră: grid cu două coloane flexibile, fără conflict între `.start .btn` (width 100%) și flex-basis al butonului ghost. Butonul Continuă are prioritate vizuală și mai mult spațiu; Șterge păstrează confirmarea, funcționalitatea și poziția. Slotul liber rămâne cu un singur buton pe toată lățimea. Numele lungi și metadatele se pot împărți pe rânduri.
- Bara de meci: zone separate pentru acțiune și adversar, text împărțit pe rânduri, emblemă fără comprimare; păstrează layoutul vertical al sidebarului desktop normal, inclusiv tema Mobile First pe desktop.
- Linkurile de navigare care înlocuiesc butoane: lățimea include paddingul (border-box), fără ieșire din card. Proba explicită pentru detaliile naționalei deschise.
- RO/EN: traducerea metadatelor din slot ocupat (țară/divizie/sezon). Se păstrează numele clubului și traducerea separată a slotului liber. Nicio schimbare de date.

## Măsurători (CSS px, Modern Football, EN)

| Ecran | Continuă înainte | Continuă după | Lățimea rândului / conținut după |
|---|---:|---:|---:|
| 390 | 18 | 189 | 337 / 337 |
| 1440 | 18 | 150 | 268 / 268 |

Înainte: documentul la 390 px se extindea la 414 px. După: 390 px. Testul scurt inițial a semnalat 50 de abateri (inclusiv repetări pe limbi, lățimi și pagini), nu 50 de defecte independente.

## Rezultate

- **286/286 combinații** de ecran/stare/rezoluție/limbă/temă trecute; 98 etichete de scenariu, 126 combinații la lățimi desktop >=1100 px. Lățimi CSS: 320, 390, 768, 844, 1024, 1100, 1440, 1920 px. Include landscape la start, slot lung și confirmarea ștergerii, wizard, toate rutele accesibile inventariate în EN, RO pe traseele cheie, meci live, Master și probe Market în toate cele șapte teme. Zero abateri conform criteriilor geometrice urmărite, zero erori JavaScript observate și zero scenarii cu excepții. Nu înseamnă fiecare stare sau limbă x temă x lățime.
- **44/44 teste Node țintite** (localizare, responsive, interfață, offline). **299/299 static**. Node 22.16.0.
- Motorul, cloud-save.js, drive-config.js, stability.js, aliasurile istorice rămân identice byte cu byte. Motor SHA-256 `fecf00f8bb711361d452678dea4ecde389b57e8a32a0aa6daf24ac17c808af25`. Nu sunt schimbate formule, chei de salvare, configurări OAuth sau drepturi.
- Inventar PWA și amprente regenerate. Nu s-a executat actualizarea PWA reală.

## Limite

Chromium izolat cu CSS și fonturi reale, fără navigare de producție, imagini externe, cloud sau service worker; pentru pornire au fost folosite metadate sintetice de slot și pentru joc o carieră România De la zero, seed 2917, Accesibil. Browserul a blocat navigarea chiar și la origine interceptată; se folosește injectarea resurselor locale. Controlul geometriei privește mai ales ieșirea orizontală și textul tăiat; scrollul orizontal intenționat este exclus, precum și detaliile închise. Nu reprezintă inspecție vizuală umană a fiecărei stări. Nu s-a rerulat npm test complet / Node 24, migrările istorice ori suita Master integrală. Proprietarul a confirmat deja instalarea și funcționarea PWA pe mobil și sincronizarea Drive; offline real, update, restaurare și conflicte rămân verificări distincte.

## Reproducere și continuitate

`npm run test:responsive` (Python Playwright + Chromium), `node --test tests/r164-responsive.test.mjs`, `npm run check:static`. Vezi `docs/r164-qa/summary.json`, rapoartele JSON, loguri și capturi sintetice. Următorul pas propus: R16.5 simulări 10–25 sezoane; R17 rămâne parțial validat de proprietar. Export înaintea actualizării; nu șterge datele browserului. Nu s-a publicat.
