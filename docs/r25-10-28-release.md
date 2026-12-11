# R25.10.28 — Mobile UX Polish & Device Readiness

**Status: PASS local; HOLD publicare.** Baza exactă este arhiva cumulativă R25.10.27. R25.10.25 rămâne singurul motor sportiv curent, cu formatul de salvare `mf-r25.10.25`. Nu există opțiuni pentru motoare alternative. Nicio publicare, merge sau migrare suplimentară de salvări.

## 1. Scop și implementare

Compactarea continuă filosofia .26: acțiunile frecvente vizibile, detaliile la cerere. Am inspectat toate cele opt ecrane ale carierei la 732×292 CSS px, pe Chromium. Am ales să modific punctual Lot/Piață/Club/Finanțe/Clasament, nu să redesenez toate ecranele, care deja au workspace adaptiv. Layout-ul pre-match .26 rămâne identic ca funcționalitate.

- `js/r25-ui-workspace.js`: `quickMenu` construiește un dialog temporar din comenzile originale; etichetele, selecția și starea disabled sunt derivate din acestea. La alegere închide dialogul și invocă exact controlul original. Nu creează comenzi sportive, registre, setări sau salvări noi. Închidere Escape/Închide și focus returnat launcher-ului; focus după dialogul original și după redraw. `compactShortcuts` adaugă acces la secțiunile principale din Piață, Club și Finanțe; grila afișează toate destinațiile (în cazul testat Piață: 9 destinații + 3 acțiuni). Expand/collapse rămâne în antet. Păstrează rail-ul original și preferința sa. `showInRail` ține cont de înălțimea shortcut-ului sticky pentru a nu ascunde secțiunea selectată.
- `js/r23-manager-ui.js`: `focusControl` păstrează traseul autoritar al selectorului existent; când grupul de filtre este ascuns, focusul revine la noul launcher. Fără modificări sportive/persistență.
- `css/r25-ui-workspace.css`: la landscape, max-width 1100 și max-height 450 CSS px, unifică cele două selectoare de filtre/sortare în Lot și Piață. Meniul păstrează valorile curente în etichete; launcher indică filtre active dacă alegerea diferă de prima opțiune. Restul viewport-urilor păstrează controalele directe. Meniul secundar folosește grilă 3 coloane (2 sub 580 px) și scroll propriu dacă este necesar. Rândurile listelor și comenzile modificate din toolbar/Clasament au min-height 44 px în layout compact; nu pretindem că toate controalele aplicației măsoară 44×44, în special rail-ul îngust. Pe ecranele joase se văd mai puține rânduri simultan, în schimb țintele sunt mai mari. Filtrele grupate necesită un tap suplimentar.
- `index.html`, `start.html`, manifest și `sw.js`: release .28 și digesturi actualizate. Staging: aceeași listă de 76 fișiere din generatorul .27.

## 2. Validare locală, rezultate finale

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Regresie funcțională | 263/263 | `regression.log` |
| Static essentials | 4/4 | `regression.log` |
| Acțiuni compacte, RO/EN | 14/14 grupe | `browser/actions.json` |
| Matrice teme / limbi | 16/16 grupe, 64 geometrii | `browser/matrix.json` |
| Geometrii suplimentare, acțiuni | 8 | `browser/actions.json` |
| Acceptare UI .27 retestată | 12/12 grupe, 32 navigări | `acceptance-browser/report.json` |
| Staging local | 76 fișiere, 4.959.231 bytes; static 4/4 | `staging-build.json`, `staging-static.log` |
| Worker VM staging .27→.28 | 11/11 | `staging-worker.log` |
| Identitate resurse staging | 69/76 identice; 7 diferențe explicite | `runtime-identity.json` |

Dovezile sunt în `docs/r25-10-28-qa/`. Matrice: 8 teme × 2 limbi, 732×292 RO, 844×390 EN, 4 ecrane / sesiune. Acțiunile reale de DOM: 732×292 RO și 667×280 EN cu rail extins și nume lung de club, plus redimensionare 1366×768 și controalele directe. În ambele cazuri au fost testate filtre și sortare reale Lot/Piață, toate cele 9 destinații Piață, dialog buget, pagini Club/Sponsori/Academie și Campus dacă prezente, toggle rail și cele 2 pagini Finanțe. Toate 3 sloturile sintetice au fost comparate byte cu byte înainte/după navigare; nicio mutație la deschiderea meniurilor. Geometria verifică încadrarea launcher-ului, hit-test central, înălțime minimă 44, dialog în viewport, etichete și ID-uri unice; nu pretinde accesibilitate WCAG completă. Chromium 144, touch emulat, rețea blocată, resurse locale injectate, stocare sintetică. Capturile `.png` sunt randări reale din Chromium, nu mockup-uri. Testul .27 retestat include export JSON real în fișier, import valid/corupt, anulare restart/delete, compactare, 32 navigări și throttle CPU 4×. Niciuna dintre verificări nu accesează un cont sau salvare reală.

Prima rulare browser a identificat o omisiune reală: meniul Piață folosește un container diferit de `nav`; selectorul a fost extins la `.r251032-market-nav`, apoi acțiunile și matricea au trecut. După mutarea toggle-ului în antet, locatorul testului pentru butonul Închide a devenit ambiguu și a fost corectat; nu era un defect sportiv sau de runtime. Logurile inițiale sunt păstrate (`initial-*`, `pre-polish-*`, `header-test-locator.log`). Regresia finală, matricea și acțiunile au fost reluate integral, toate PASS.

## 3. Identitate și protecție

Comparație efectivă cu ZIP .27: 69 din 76 resurse de staging identice; schimbate exclusiv JS workspace, JS manager UI, CSS workspace, index/start, manifest, SW. Toate fișierele motorului, carierei, codec-ului, competițiilor și economiei sunt nemodificate byte cu byte. Nu se introduc formule sportive sau format nou; rezultatele istorice .27 rămân aplicabile. Nu am repetat simulări sportive noi deoarece modificarea este UI-only; regresia funcțională completă este testată. Cele 7 sezoane persistente din .27 rămân dovezi istorice, nu teste noi .28.

## 4. Reproducere și staging

```sh
npm test
python3 scripts/check-r25-10-28-compact.py . /tmp/mfw128/actions.json --actions
python3 scripts/check-r25-10-28-compact.py . /tmp/mfw128/matrix.json --matrix
python3 scripts/check-r25-10-27-browser.py . /tmp/mfw128/acceptance.json
node scripts/build-r25-10-27-staging.mjs . ../mfw-staging-25.10.28
node scripts/check-basic-project.mjs ../mfw-staging-25.10.28
node scripts/check-r25-10-6-worker.mjs /path/to/exact-27 ../mfw-staging-25.10.28
python3 scripts/check-r25-10-27-loopback.py ../mfw-staging-25.10.28 /tmp/mfw128/loopback.json
```

Generatorul produce numai fișierele necesare jocului, fără CNAME, fixture-uri, QA, laboratoare sau docs. Copia staging poate fi servită exclusiv pe o origine HTTPS de test aprobată. Arhiva locală de staging separată este o copie a inventarului validat, nu o publicare. Păstrează repository-ul complet pentru dezvoltare. Worker VM verifică release mixt, cache vechi și fallback/reparare; este simulare, nu instalare reală. HTTP loopback a eșuat cu `net::ERR_BLOCKED_BY_ADMINISTRATOR`, dovadă `loopback.json`. Niciun dispozitiv Android fizic conectat disponibil; măsurătorile RAM/FPS/baterie/quota reale, scalarea textului sistem și conflict între taburi reale nu au fost efectuate.

## 5. Gate-uri și NEXT

Checklist fizic: `docs/r25-10-28-device-checklist.md`, complementar celui .27. Exportă backup JSON pentru fiecare slot; nu folosi ștergerea datelor/uninstall ca prim pas; rollback la .27 cu resurse exacte (același format). Starea locală nu este acceptare fizică. Următoarea etapă: test proprietar pe Android/desktop pe staging HTTPS aprobat, capturi și raport PASS/FAIL/BLOCKED pe probe; rezolvarea defectelor observate, apoi GO/NO-GO explicit. Nu publica și nu face merge fără aprobare. Fără motoare noi, fără schimbări de balans în acest patch.
