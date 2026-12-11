# MFW R25.10.26 — Compact Match Command Center

**Status:** patch UI implementat și verificat local, candidat cumulativ nepublicat. Baza este arhiva exactă R25.10.25. Motorul unic, regulile sportive și formatul `mf-r25.10.25` rămân neschimbate. Nu se face merge sau publicare fără aprobarea proprietarului.

## 1. Cerința de produs

În capturile Android landscape ale proprietarului, panoul drept acumula explicațiile asistentului, patru moduri de redare/simulare, pregătirea și ajutorul. Comenzile principale ieșeau din zona vizibilă la derulare. Soluția aprobată: patru acțiuni permanente, cu funcționalități secundare accesibile la cerere.

| Acțiune principală (RO / EN) | Comportament |
|---|---|
| Meci 2D / Live 2D | Pornește direct jurnalul 2D prin comanda existentă de kickoff. |
| Simulare / Simulation | Dialog cu Faze importante, Simulează repriza și Simulează meciul complet. |
| Pregătire / Preparation | Workspace-ul existent: primul 11, rezerve, formație, tactică, analiza adversarului și celelalte secțiuni pregătitoare. |
| Asistent: Auto / Assistant: Auto | Dialog cu Automat, Semiautomat, Manual; eticheta afișează imediat alegerea. |
| Pictogramă info | Ajutorul și informațiile despre motor, fără text permanent în panoul principal. |

## 2. Implementare

- `js/r23-manager-ui.js`: `compactPrematch` reorganizează DOM-ul în etapa ready a carierei cu asistent spațial disponibil. Reutilizează acțiunile kickoff/start/cup-kickoff și `compactDialog`. Butonul Pregătire reutilizează workspace-ul `match:more`, inclusiv secțiunea `#r24-formation`; se retrage doar scurtătura redundantă către aceeași secțiune.
- Dialogul asistentului oferă trei opțiuni directe, nu un selector în alt selector. Valoarea selectului existent `data-mfw115-mode` este păstrată ca sursă unică pentru handlerul de kickoff; opțiunile declanșează evenimentul change existent. Alegerea nu scrie cariera și persistă în sesiune, conform regulii anterioare; la redeschiderea slotului revine Auto.
- Dialogurile nu introduc comenzi sportive noi, stări paralele, selectori de motor sau o preferință persistentă nouă. Confirmările existente pentru simularea rapidă în Manual/Semiautomat rămân operative. Escape închide dialogurile, iar mecanismul existent de revenire a focusului se păstrează.
- `css/r23-manager.css`: patru comenzi verticale și info lângă asistent; pentru landscape cu înălțime ≤350 px, grilă 2×2 cu info separat. Butoanele principale au minimum 44 px înălțime (54 px la viewport joasă); iconul info are minimum 40×44 px în configurațiile joase. Se păstrează temele și aspectul stadionului. Dialogurile mici folosesc scroll intern dacă este necesar; nu există derulare a panoului principal în matricea măsurată.
- Schimbarea este comună campionat/cupe înainte de meci. Ecranele live, pauză, final, bye, arhive istorice fără asistent și celelalte pagini păstrează organizarea existentă. Nav-ul lateral poate derula independent; nu a fost reproiectat.
- Release web R25.10.26: index/start/manifest și SW regenerate. Codec, motor, carieră, sesiune și modulele economice neschimbate. 38 fișiere JavaScript (toate JS existente, cu excepția UI modificat) comparate SHA-256 cu arhiva .25; identitate integrală. Dovezi în `runtime-identity.json`.

## 3. Acceptare UI și tehnică

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională `npm test` | 263/263 |
| Static startup/syntax/cache | 4/4 |
| Chromium, test standard | 23/23 grupe |
| Chromium, cazuri extreme | 2/2 grupe |
| Geometrii standard + edge | 48 + 16 = 64/64 |
| Erori de pagină | 0 |
| Service Worker VM, .25 → .26 | 11/11 |
| Inventar SW | 72 resurse |

Matricea standard: RO 732×292, EN 732×292, RO 844×390, EN 1024×600, RO 1366×768, EN 1920×1080; câte opt teme (classic, modern, mobile, elite, minimal, retro, stadium, compact). Cazuri extreme: RO 667×280 și EN 732×292, cu meniul lateral extins, echipament și stemă personalizate, nume lung de club, opt teme fiecare. Pentru fiecare configurație, toate cele patru acțiuni și info sunt vizibile, în viewport, accesibile prin hit-testing; panoul de comenzi și tabela meciului au overflow vertical 0 px. Configurațiile standard folosesc context tactil pentru mobil/tabletă și mouse pentru desktop. Trei sloturi sintetice sunt prezente; navigarea, tema, deschiderea/închiderea dialogurilor și alegerea asistentului nu schimbă octeții salvărilor.

În fiecare dintre cele șase configurații standard: deschidere Simulare/Info/Asistent/Pregătire/Primul 11, schimbarea asistentului, anularea confirmării de simulare și simularea completă Semi. Cele șase comenzi de simulare completă sunt comparate exact cu `C.commandCurrent`. Alte cinci trasee executate prin UI și comparate octet cu octet: kickoff live Auto, highlights Manual, start repriză Auto, cup-kickoff full Auto, cup-kickoff period Auto. În toate cele 11 comparații, slotul 1 coincide cu comanda autoritară și celelalte două rămân identice.

Testul browser standard a fost întrerupt de limita de timp a execuției după finalizarea celor 48 geometrii și a primei acțiuni suplimentare. Cele patru acțiuni rămase au fost reluate din checkpoint prin `--resume-actions`; raportul final PASS conține cele 23 verificări efectiv finalizate, fără dublare. Nu s-au extrapolat rezultate. Testul edge este separat.

## 4. Reproducere și dovezi

- `npm test`
- `npm run test:compact-match-browser` (rulare completă; CLI `--resume-actions` numai pentru checkpoint RUNNING cu matricea completă)
- `npm run test:compact-match-edge`
- `node scripts/check-r25-10-6-worker.mjs <repo-extras-R25.10.25> .`
- `docs/r25-10-26-qa/`: loguri de regresie și SW, raportul browser, raportul edge, capturi ale runtime-ului, identitatea JS. Scripturile browser ale etapelor vechi păstrează selectorii/formatul versiunilor respective și se reproduc pe arhiva lor; noua suită este referința UI a .26.

Capturi runtime în `docs/r25-10-26-qa/browser/centre-ro-732.png`, `centre-ro-844.png`, `simulation-ro-732.png`, `assistant-ro-732.png` și `preparation-ro-732.png`. Nu sunt machete sau simulări vizuale generate.

## 5. Limite, migrare și staging

Nu s-a modificat politica unică de meci și nu s-a introdus un format de salvare nou. Export JSON înaintea actualizării rămâne recomandat. Testarea browser folosește resurse reale locale injectate, stocare sintetică, rețea blocată; SW testat în VM, nu într-o PWA instalată. Android fizic, scalarea accesibilă extremă a textului, toate dimensiunile posibile, performanța/bateria și staging-ul HTTPS rămân de verificat. Nu s-a repetat rularea masivă sportivă .25 deoarece motorul este identic. Acceptarea compactării nu se extinde automat la ecranele live sau restul produsului. Următoarea etapă: Final Acceptance & Staging, inclusiv test de proprietar pe telefon, offline/update/rollback; orice reglaj sportiv ulterior se face în motorul unic.
