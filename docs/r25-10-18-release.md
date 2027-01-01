# R25.10.18 — Contextual Chance Quality & League Diversity

Candidat cumulativ nepublicat, 11 decembrie 2026. Baza: R25.10.17 (runtime R25.10.16). Modelul contextual este implementat **opțional, experimental**, dezactivat implicit. Nu este o calibrare universală și nu există aprobare de distribuție.

## 1. Metodă și dovezi

Auditul R25.10.17 a arătat variații importante ale golurilor între țări. Am păstrat motorul 2D și politica de reacție AI/Auto/Semi, fără modificarea rezultatelor după simulare. Patru piloturi (A–D), 5 țări, seed 17000, câte un sezon complet; 650 meciuri seniori/variantă, 2.600 noi. Baseline de 650 meciuri este reutilizat din .17. Criteriul a fost îmbunătățirea țărilor cu goluri puține fără amplificare materială a ligilor deja productive. B a fost aleasă înaintea validării independente deoarece include atât contextul valoric, cât și abilitatea apărătorului apropiat; nu am retunat coeficienții după holdout.

| Pilot | Meciuri | Goluri/meci | Egaluri | 0–0 | Goluri/meci GIB |
|---|---:|---:|---:|---:|---:|
| Baseline .16 (din .17) | 650 | 2,44 | 30,62% | 11,69% | 3,81 |
| contextA | 650 | 2,71 | 28,92% | 8,77% | 4,07 |
| contextB | 650 | 2,75 | 25,69% | 8,46% | 4,16 |
| contextC | 650 | 2,75 | 29,38% | 8,77% | 4,05 |
| contextD | 650 | 2,85 | 27,85% | 8,00% | 4,15 |

## 2. Validare independentă persistentă

10 perechi de cariere (5 țări × 2 seed-uri noi 18004/18005), 2 sezoane per carieră și per regulă; 20 sezoane/variantă, 40 în total. În fiecare ramură: 2.576 meciuri seniori și 2.576 U20. Aceleași stări de pornire și politică de management, dar promovările, loturile și fixture-urile pot diverge după rezultate diferite. Nu este o comparație pereche strictă pe fiecare fixture. Toate sezoanele au trecut aserțiunile de clasament, finanțe, apartenență, tranziții și restaurare (80 round-trip-uri standard/compact în acest holdout).

| Indicator | .16 | B |
|---|---:|---:|
| Meciuri seniori | 2576 | 2576 |
| Goluri | 5903 | 6501 |
| Goluri/meci | 2,29 | 2,52 |
| Egaluri | 833 (32,34%) | 750 (29,11%) |
| 0–0 | 366 (14,21%) | 261 (10,13%) |
| Victorii gazde | 38,74% | 39,71% |
| Victorii oaspeți | 28,92% | 31,17% |
| Șuturi/meci | 25,59 | 25,56 |
| xG/meci | 2,31 | 2,56 |
| Diferență de ≥3 goluri | 11,65% | 11,76% |
| Primul marcator pierde | 183/2210 (8,28%) | 205/2315 (8,86%) |
| Liderul la pauză pierde | 60/1429 (4,20%) | 66/1492 (4,42%) |

| Țară | Meciuri .16 / B | Goluri/meci .16 → B | Egaluri .16 → B | 0–0 .16 → B |
|---|---:|---:|---:|---:|
| Andorra | 288 / 288 | 2,06 → 2,46 | 32,99% → 28,12% | 12,50% → 9,38% |
| România | 624 / 600 | 1,88 → 2,27 | 37,82% → 32,83% | 18,91% → 11,83% |
| Anglia | 600 / 624 | 1,93 → 2,15 | 36,50% → 33,17% | 20,50% → 14,74% |
| Germania | 624 / 624 | 2,17 → 2,26 | 33,33% → 30,13% | 11,06% → 8,97% |
| Gibraltar | 440 / 440 | 3,69 → 3,81 | 17,05% → 17,50% | 4,55% → 3,41% |

**Decizie:** reducere a egalurilor și a 0–0 în agregat și în patru țări; GIB înrăutățește ușor golurile și egalurile. Numărul de reveniri și marjele mari nu indică o deteriorare agregată în acest eșantion. 83 de egaluri și 105 rezultate de 0–0 mai puține; 598 goluri în plus. Reperul istoric GIB 3,50 goluri/meci din .17 rămâne sub 3,81. Rezultatele susțin un candidat de playtest explicit, nu activarea implicită. Nicio țintă națională sau cotă de scor nu este inclusă în motor.

## 3. Diversitatea ligilor și eșaloane superioare

În auditul .17, diferența absolută medie a calității XI-ului final: AND 4,22, ROU 3,67, ENG 3,69, GER 4,11, GIB 7,52. GIB are și mai multe șuturi (31,57/meci față de ROU 23,51), deci o corecție universală a conversiei nu este justificată. Ratingurile de bază ale cluburilor din catalog: GIB I 38–58, AND II 30–40, ROU IV 35–42, ENG VI 33–42, GER IV 47–56. Aceste intervale și stilurile pot explica o parte a diferenței; corelația nu dovedește cauzalitatea. Nu am schimbat catalogul, transferurile sau distribuția ratingurilor.

500 scenarii pereche independente (100/țară, două loturi generate cu seed-uri 18101 și 18102, cluburi din primul eșalon, XI recomandat și plan AI inițial, AI vs AI). 1.000 jurnale validate determinist. Acestea sunt meciuri izolate de început, nu sezoane persistente în eșalonul superior.

| Țară | Goluri/meci .16 → B | Egaluri .16 → B | 0–0 .16 → B |
|---|---:|---:|---:|
| Andorra | 4,54 → 4,79 | 18,00% → 15,00% | 6,00% → 5,00% |
| România | 3,39 → 3,04 | 26,00% → 27,00% | 5,00% → 7,00% |
| Anglia | 3,51 → 3,14 | 18,00% → 22,00% | 3,00% → 7,00% |
| Germania | 3,00 → 2,94 | 28,00% → 26,00% | 6,00% → 6,00% |
| Gibraltar | 4,86 → 4,95 | 19,00% → 17,00% | 0,00% → 0,00% |
| **Total** | **3,86 → 3,77** | **21,80% → 21,40%** | **4,00% → 5,00%** |

Rezultatele superioare agregate nu cresc ca volum de goluri, dar 0–0 crește de la 4% la 5%; AND/GIB rămân productive. Eșantionul pe țară este mic. Nu declarăm echilibru final. Reperele reale și URL-urile istorice rămân în `docs/r25-10-17-qa/reference-2024-25.json`; nu sunt noi măsurători externe.

## 4. Implementare și compatibilitate

- `js/r23-match.js`: `contextualChance(m,def,gap)` adaugă la xG brut doi termeni limitați, numai când `chanceQualityVersion === 1`. H/A = medie a calității (funcția `quality`) pentru XI-ul inițial, pe atribute brute. Primul termen: `0.028 * clamp((65-max(H,A))/20,0,1) * clamp(1-abs(H-A)/12,0,1)`. Al doilea: `0.012 * clamp((55-def.defend)/30,-1,1) * clamp((170-gap)/120,0,1)`. Corecția totală este în [-0.012, +0.040], apoi xG final rămâne în [0.018, 0.55]. Distanța, unghiul, finalizarea, portarul, energia și ceilalți termeni existenți rămân activi. Nu există dependență de scor, țară, eșalon, proprietar sau RNG suplimentar. Faza fixă are regulile anterioare.
- `js/r23-career.js`: comandă `chanceQuality:1` doar la start/bye de campionat sigur, cu realism .16 activ sau activat în aceeași comandă. Marker de carieră și de meci `chanceQualityVersion:1`; `mf-r25.10.18` numai după adoptare. Regula este permanentă în acea salvare; revenirea la .16 necesită backup. Seniorii din liga activă, inclusiv jocurile AI, folosesc aceeași regulă; cupele, U20 și eșaloanele inactive pe motor rapid nu folosesc corecția. Istoricul vechi nu este rescris.
- `js/r24-core.js`: fapt de domeniu `match.chance-quality.enabled` emis la prima activare. Validare de replay a markerului în motor. Cititoarele vechi refuză explicit formatul .18.
- `js/r23-manager-ui.js`: selector RO/EN înaintea meciului de campionat, dezactivat implicit, confirmare explicită, avertisment backup și status activ. UI nu oferă activare în cupă.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release .18 și 72 digests SHA-256 regenerate.

## 5. Validare tehnică

| Probă | Rezultat |
|---|---:|
| `npm test` după integrare | 227/227 funcționale; 4/4 statice |
| Teste dedicate incluse în regresie | 4/4 |
| AI vs Auto (ambele părți) | 32/32 comparații |
| Semi acceptă toate propunerile vs Auto | 8/8 |
| Restaurări din arhiva exactă .17 și fixture-uri istorice | 48/48 |
| Continuări exacte ale meciurilor vechi | 4/4 |
| Adoptări sigure, cititor vechi refuză formatul | 2/2 |
| Browser Chromium RO/EN | 7 grupe; 16 geometrii |
| Service Worker VM | 11/11 |
| Replay scenarii eșalon superior | 1.000/1.000 |
| Reproducere integrată a B din holdout | 2.576/2.576 rânduri sportive; 20/20 rânduri de sezon |

Rularea integrată are markerul nou și validează round-trip-urile standard/compact (40); nu comparăm byte-for-byte pachetele .18 cu pilotul fără marker. Am comparat toate rândurile sportive și câmpurile de sezon (clasament, mutări, cash, cupă, U20). Testul de compatibilitate folosește arhiva .17 exactă și două fixture-uri mature deja existente. Regresia pre-integrare 223/223 este inclusă separat. Browser cu resurse locale și storage sintetic; worker VM, nu PWA instalată.

## 6. Reproducere

```sh
npm test
npm run test:contextual
node scripts/check-r25-10-18-compat.mjs /path/to/MF-Football-World-R25.10.17-Repo-Complet.zip
python3 scripts/check-r25-10-18-pilots.py /path/to/MF-Football-World-R25.10.17-Repo-Complet.zip /tmp/mfw118-pilots 4
python3 scripts/check-r25-10-18-integration.py . /tmp/mfw118-integrated /tmp/mfw118-pilots/holdout/contextB 4
node scripts/check-r25-10-18-upper.cjs . /tmp/mfw118-upper.json
python3 scripts/check-r25-10-18-browser.py . /tmp/mfw118-browser/report.json
node scripts/check-r25-10-6-worker.mjs /path/to/previous .
python3 scripts/summarize-r25-10-18.py docs/r25-10-18-qa
```

Dovezi: `docs/r25-10-18-qa/` (diff-uri, rulări pilot și holdout, integrare, summary, upper-tier, compat, browser și loguri).

## 7. Limitări și NEXT

Efectele rămân dependente de liga simulată, două seed-uri/country în holdout și numai 2 sezoane. Nu este o validare longitudinală de zeci de sezoane. Loturile și eșaloanele sunt cele ale jocului, nu replici complete ale ligilor reale. Android fizic, PWA instalată, baterie, memorie și FPS nu au fost validate. Nu modificați ratinguri sau cote per țară pentru a forța statistici. Următorul pas recomandat: **R25.10.19 — Chance Creation & Defensive Organization Audit**, analiza jurnalelor pe stiluri, diferențe de valoare, distanțe, presiune și volum al șuturilor, cu validare persistentă pe eșaloane superioare și mai multe seed-uri; decideți dacă modelul contextual trebuie promovat la implicit. Apoi Final Acceptance & Staging. Fără publicare sau merge fără aprobarea proprietarului. Exportați backup JSON înainte de adoptarea opțiunii.
