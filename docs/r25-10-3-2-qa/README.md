# R25.10.3.2 — dovezi de verificare

Verificări executate la **11 decembrie 2026**, în Chromium Headless Shell **156.0.8078.129**, folosind aplicația și resursele locale ale candidatului. Raportul browser verifică geometria și acțiunile reale de interfață pe salvări sintetice Advanced; comparațiile de persistență folosesc șirurile brute din toate cele trei sloturi.

## Rezultate

| Dovadă | Scop și rezultat |
|---|---|
| `ui-browser.json` | **PASS**, 14 grupe de verificări și 104 măsurători: Start și Administrare în RO/EN × 8 teme × 3 rezoluții (96 măsurători), apoi cele 8 secțiuni principale. Această matrice a fost executată înaintea ultimelor corecții ale railurilor; regresiile lor finale sunt documentate mai jos. |
| `start-matrix-results.json` | **48/48** combinații pe CSS-ul Start final: RO/EN × 8 teme × 732×292, 844×390 și 1366×768. Include 16 selecții funcționale, 12 verificări la redimensionare, refresh idempotent, Escape cu refacerea focusului, Home/Enter și salvări identice. |
| `navigation-browser.json` | **PASS, 10 grupe**, pe codul final: 8 ecrane principale, profiluri, picker de ofertă cu redesenare, Scouting, Campus, Finanțe, Administrare și preferința de meniu. Zero erori JavaScript. |
| `touch/report.json` | **PASS, 12 grupe**, pe codul final într-un context cu `has_touch`, `is_mobile` și densitate 2. Include scenariile de navigare și atingeri reale Playwright pentru meniu, profil, moneda globală și railul Campus. Zero erori JavaScript. |
| `npm-test.log` | Verificarea finală a candidatului: **4/4 grupe statice și 165/165 teste funcționale**, după regenerarea inventarului PWA. |

Temele verificate în matrice sunt `classic`, `modern`, `mobile`, `elite`, `minimal`, `retro`, `stadium` și `compact`. Navigarea carierei și probele tactile finale sunt focalizate pe tema Compact la **732×292**; nu reprezintă o matrice completă a tuturor ecranelor carierei în toate temele.

## Regresii verificate pe interfața finală

- Start și Administrare încap în viewporturile matricei, fără derulare exterioară sau depășire orizontală. Acțiunile sloturilor au cel puțin 44 px înălțime; controalele globale sunt compacte, de 34 px.
- Meniul principal schimbă spațiul disponibil pentru conținut. Preferința `mf.interface.sidebar.v1` se păstrează la navigare și la o nouă inițializare a documentului, independent de cariere.
- Cele opt secțiuni principale sunt accesibile; după navigare, opțiunea activă este vizibilă în rail. Au fost măsurate 42 de cadre în contextul cu mouse și 45 în cel tactil: imediat după click, la primul și la al doilea cadru de animație. În toate, `document.scrollingElement.scrollTop` și `body.scrollTop` sunt **0**, înălțimea documentului este **292 px**, iar antetul începe la **y=6 px**.
- Profilurile suportă paginile laterale și săgețile tastaturii. Pickerul real pentru jucătorul înlocuit într-o ofertă modifică doar draftul temporar: după selectarea și apoi eliminarea înlocuitorului, redesenarea redeschide același profil și aceeași secțiune. Niciun șir brut al carierei nu se schimbă.
- Scouting păstrează conținutul de descoperire și rețea. Campus păstrează ilustrația originală, accesul la facilități și la dialogul Personal. Railul său se modifică **118 → 44 → 118 px** la restrângere și extindere, inclusiv prin atingeri.
- Finanțele au pagini accesibile pentru sold/scadență și tranzacții, fără depășire orizontală. Restartul și ștergerea din Administrare au fost declanșate și anulate prin confirmările existente; toate sloturile au rămas identice.

## Capturi finale

Capturile sunt rezultate ale aplicației, nu machete. Pentru dovezile finale de navigare, `screenshot(animations='disabled')` elimină cadrele intermediare ale tranzițiilor de culoare.

- Start final: `start-matrix-ro-732.png`, `start-matrix-en-732.png`, `start-matrix-theme-picker-732.png`.
- Administrare: `manage-ro-732.png`, `manage-en-732.png`, plus variantele la 844 și 1366 px.
- Piață și profiluri: `market-rail-732.png`, `player-profile-732.png`, `offer-redraw-732.png`.
- Campus: `campus-732.png` și `campus-collapsed-732.png`.
- Finanțe: `finance-732.png`.
- Capturile contextului tactil se află în `touch/`.

## Reproducere și limite

Scriptul principal este `scripts/check-r25-10-3-2-ui-browser.py`. Necesită Python, Playwright și un executabil Chromium compatibil. `MF_CHROMIUM` sau opțiunea `--chromium` permit indicarea executabilului disponibil.

```bash
MF_CHROMIUM=/cale/catre/chromium npm run test:browser
MF_CHROMIUM=/cale/catre/chromium npm run test:touch
```

Pentru repetarea exclusivă a regresiilor finale, fără matricea Start/Administrare:

```bash
python3 scripts/check-r25-10-3-2-ui-browser.py . /tmp/mfw-navigation/report.json --navigation-only --chromium /cale/catre/chromium
```

În această execuție, HTML/CSS și resursele locale au fost injectate într-un document izolat, rețeaua a fost blocată, iar stocarea locală a fost simulată. CSP a fost eliminat pentru injectare; scripturile Stability, Drive și cloud-save au fost excluse. Aceste rezultate nu validează HTTP, instalarea sau actualizarea PWA offline, autentificarea Drive, cota reală a stocării, dispozitive Android fizice ori conformitatea completă de accesibilitate. Probele tactile confirmă atingerile automatizate în contextul emulat; nu includ o validare fizică a gesturilor. Nu s-au efectuat tranzacții sportive sau financiare în aceste probe de interfață.
