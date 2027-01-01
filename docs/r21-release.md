# R21 · beta publică

Data: 8 decembrie 2026. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r21`, pe baza R20-C.1 (`…-r20-c1`), live pe managerfootballworld.com.

Schimbări doar de interfață și localizare. Motorul sportiv, economia, codec MF177, Drive/OAuth, cheile de salvare și `index1.0.html` nu sunt schimbate. Carierele existente se încarcă fără migrare.

## Ce s-a schimbat

| Zonă | Schimbare | Fișiere |
| --- | --- | --- |
| Bara de limbă și monedă | Apare doar pe ecranul de start. În carieră e ascunsă prin CSS (`html:has(#top:not([hidden]))`), iar Meniul jocului → Afișare are selectoare de limbă și monedă care setează valoarea selectoarelor originale și le trimit evenimentul `change`, deci logica existentă rămâne singura sursă. | `js/mf-interface.js`, `css/mf-interface.css` |
| Traduceri EN | `R21_EN` (131 de texte) și `R21_PATTERNS` (45 de tipare) în `js/mf-i18n.js`. `translate()` apelează întâi tabelele existente (`translateBase`) și folosește R21 doar dacă acestea lasă textul neschimbat. O trecere DOM nouă în `#view` atinge doar nodurile pe care R21 le recunoaște; în română restaurează textul original. | `js/mf-i18n.js` |
| Forma rezultatelor | `formLetter21()`: V/E/Î în română, W/D/L în engleză, în cele trei locuri care afișau litere. | `js/engine.js` |
| Club → Istoric | Realizările obținute rămân vizibile; cele blocate sunt într-un `<details>` pliat. | `js/engine.js`, `js/mf-i18n.js` |
| Ecranul de start | Notă: carierele sunt în acest browser; ștergerea datelor site-ului le șterge; Export sau Google Drive păstrează o copie. | `js/launch-hq.js`, `js/mf-i18n.js` |
| Ghid rapid și manual | Secțiunile „Cum funcționează” și „Decizie practică” apar doar dacă lecția le are (înainte afișau „undefined”). | `js/engine.js`, `js/ui.js` |
| Release | ID nou în `index.html`, `start.html`, `manifest.webmanifest`; inventarul PWA regenerat cu `npm run pwa:generate`. | `sw.js` |

## Verificări

Mediu: Linux, Node 22, Chromium headless, server HTTP local. Arhivă fără istoric Git.

| Verificare | Rezultat |
| --- | --- |
| `npm run check:static` | 300/300 PASS |
| `node scripts/engine-codec.mjs --check` | PASS |
| `test:unit:archive` (45 de fișiere) | 209/209 PASS |
| `test:engine` (ROU, ENG, CAN, seed 2917) | PASS, fără erori sau avertismente |
| 53–56 de pagini (după țară) la 390 px (EN și RO) și 1.366 px | 0 erori, 0 pagini goale, 0 depășiri orizontale, 0 „undefined”/„NaN” |
| 600 de click-uri aleatorii | 0 erori JavaScript |
| Salvare, reîncărcare | aceeași etapă, același buget, același club |
| Service worker, offline | cache complet (46 de fișiere), pornire offline cu cariera |
| Comparație RO/EN pe aceleași pagini | textele rămase identice sunt nume de cluburi și jucători |
| `test:migration`, `test:browser` | NOT RUN (cer istoric Git și `playwright-core`) |
| Telefoane reale, Drive real | NOT RUN |

## Ce rămâne deschis

- Starea carierei: ~35 MB în memorie, ~0,8 s de serializat pe desktop; salvarea comprimată ~2,3 MB. Necesită salvare pe părți.
- Pagini lungi pe mobil: Club → Provocări (~4.700 px) și Club → Facilități (~3.000 px).
- Economia: gate-ul de 25 de sezoane din R20 rămâne deschis.
- Google Play: `.well-known/assetlinks.json` cu amprentele SHA-256 din Play Console, apoi testul închis.
