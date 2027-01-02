# EVO-01 · D1 și miza ultimelor etape

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/) · [Compară campionatele](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#evo-01) · [Planul EVO](mfw-rpg-roadmap.md#evoluția-mfw)

## Ce vede managerul

În **Acasă → Clasament**, „Promovare +1 pct · 8 et.” înseamnă că ai un punct peste prima echipă din afara locurilor de promovare și mai ai opt etape. Când ești sub linie vezi diferența față de ultimul loc care promovează. La egalitate de puncte, poziția din clasament reflectă departajarea. Apăsarea cardului deschide clasamentul.

Indiciul apare în ultimele zece etape, la cel mult trei puncte de prag, dacă echipele au același număr de meciuri. În D1 urmărim titlul. La coada clasamentului urmărim salvarea unde există retrogradare. Folosim rândul obiectivului de sezon, care revine în celelalte situații și la bilanț. Indiciul nu schimbă cerințele conducerii.

## Ce schimbă simularea

[BAL-21](bal-21.md) a găsit o rotație foarte mare a campioanelor în D1 din fundal. În carierele noi, diferența de valoare dintre cele două echipe influențează mai mult șansele de gol. Contează primul 11 estimat din lotul disponibil pentru simulare. Clasarea anterioară, rivalitatea și numărul titlurilor nu intră în calculul scorului.

Se aplică ligilor străine D1 și primei ligi interne atunci când clubul fondat e mai jos. Meciurile conduse de manager folosesc motorul detaliat. D2–D5 și cupele își păstrează regulile. La trecerea dintre sezoane se pot schimba echipele retrogradate, participantele în cupe și traseul managerului. Evoluția diverge inclusiv prin interacțiunile dintre cluburi.

**Compatibilitate.** Interfața setează `backgroundD1Version: 1` doar la fondare. Importul, reluarea și repornirea unui slot păstrează regulile lui. Indiciul de pe card este disponibil și în cariere vechi. Nu se recalculează sezoane arhivate.

## Comparație cu meciurile detaliate

Am folosit câte 20 de cluburi din România, Gibraltar, Anglia, Canada, San Marino, Brazilia, Japonia, Noua Zeelandă și Maroc. Pentru fiecare start am păstrat loturile și calendarul tur-retur. Am separat calibrarea (31, 32) de verificare (41, 42). Fiecare pereche acoperă 18 campionate, adică 6.840 de meciuri pentru fiecare metodă. Referința folosește două echipe controlate de calculator, cu loturi fixe, fără oboseală acumulată sau transferuri. Cifrele descriu jocul.

| Verificare pe 41 și 42 | Înainte | EVO-01 | Detaliat |
| --- | ---: | ---: | ---: |
| Goluri pe meci | 2,51 | 3,12 | 3,01 |
| Egaluri | 25,2% | 19,8% | 22,4% |
| Victorii ale favoritei la cel puțin 3 puncte diferență de valoare | 46,2% | 66,8% | 63,0% |
| Puncte medii ale campioanei | 71,3 | 90,3 | 90,1 |

În 5.132 de meciuri cu favorită clară, aceasta a câștigat 2.370 înainte, 3.429 cu EVO-01 și 3.232 în simularea detaliată. EVO-01 supraestimează încă avantajul favoritei cu 3,8 puncte procentuale și produce mai puține egaluri decât referința.

Pentru diferența de valoare gazde minus oaspeți `d`, folosim `r = exp(clamp(0,06 × d, −1, 1))`. Mediile distribuțiilor Poisson sunt `1,42 × r + 0,13` acasă și `1,42 / r − 0,13` în deplasare. Plafonarea limitează efectul dezechilibrelor extreme. Generatorul aleatoriu al ligii se inițializează pe țară și sezon. Rezultatele jucate într-un mandat au prioritate față de cele simulate.

## Opt cariere de câte 20 de sezoane

În fiecare lume am urmărit 79 de țări. Pentru fiecare dintre cele 12.640 de titluri verificăm dacă avem clasamentul anterior. După excluderea primului sezon rămân 12.008 titluri comparabile. În cele 11.856 din ligile străine, clasificarea folosește exclusiv podiumurile pentru rivalități. Separăm nou-promovatele și rivalele consacrate de cele două categorii de surprize. Reperele de 10% și 5% sunt orientative.

| Campioana în sezonul precedent, ligi străine | Înainte | EVO-01 |
| --- | ---: | ---: |
| Campioană | 1.922 (16,2%) | 5.546 (46,8%) |
| Vicecampioană | 1.567 (13,2%) | 2.939 (24,8%) |
| Rivală consacrată din afara primelor două locuri | 153 (1,3%) | 886 (7,5%) |
| Locurile 3–10 | 6.336 (53,4%) | 2.474 (20,9%) |
| Locurile 11–20 | 1.746 (14,7%) | 11 (0,1%) |
| Nou-promovată | 132 (1,1%) | 0 |

**Rivalitățile durează mai mult, dar apar și serii prea lungi.** În toate cele 79 de țări din opt cariere, 2.211 perechi de cluburi au împărțit podiumul cel puțin trei sezoane consecutive, față de 423 înainte. Pentru concentrarea titlurilor folosim doar cele 624 de campionate străine (78 × 8). Includem și sezonul 1, deci 12.480 de ediții.

| În 20 de sezoane | Înainte | EVO-01 |
| --- | ---: | ---: |
| Campioane distincte în medie pe campionat | 7,91 | 3,96 |
| Campionate cu o serie de cel puțin 5 titluri | 14 | 370 |
| Campionate cu o serie de cel puțin 10 titluri | 0 | 61 |
| Campionate cu o singură campioană în toți cei 20 de ani | 0 | 1 |
| Ediții cu maximum 3 puncte între primele două | 6.038 (48,4%) | 4.303 (34,5%) |
| Diferența medie între primele două | 4,80 pct | 6,62 pct |

**Cariera managerului.** Șapte dintre cele opt cluburi au atins D1 în ambele variante. În România, debutul a trecut din S20 în S13, iar în Maroc clubul a rămas în afara D1. În San Marino apar 13 titluri consecutive în ambele variante. Eșantionul de câte un start pe țară nu permite estimarea unui ritm tipic de promovare. Titlul a fost apărat în 44 din 63 de ediții cu managerul în D1, față de 40 din 52 anterior. Componența eșantionului s-a schimbat.

**Cupe externe.** După gruparea BAL-21 bazată pe forța inițială a ligilor, favoritele au luat 750 din 960 de cupe continentale principale (înainte 746) și 27 din 40 de Mondiale ale Cluburilor (înainte 30). La Mondial, un singur rezultat mută rata cu 2,5 puncte procentuale.

**Înainte de producție.** Rezultatele pe meci sunt mai apropiate de referință, dar surprizele din jumătatea inferioară au devenit prea rare. De verificat cum schimbă generațiile academiei, transferurile și politica de recrutare valoarea primului 11 al rivalelor și al nou-promovatelor. Măsurăm aceleași ligi pe mai multe starturi. Păstrăm rezultatele sportive libere, fără bonusuri de clasament sau înfrângeri programate.

## Verificări

Pe exporturile sintetice S8, S16 și S28, salvarea, șase clasamente și progresul imediat au fost identice cu versiunea anterioară. În Chromium offline am verificat cardul la 640, 768, 844 și 1.440 px lățime, inclusiv deschiderea clasamentului și păstrarea salvării. QA-01 a verificat transferul între profiluri, blocarea scrierii simultane și recuperarea după o scriere întreruptă. Proba nu folosește Drive sau dispozitive fizice.

În `npm test` au trecut verificările statice (4/4), concordanța motorului, 178 de teste Basic și 87 Free. Cele patru verificări EVO-01 au trecut și separat.

**Tactici.** `npm run bal:depth:quick` a comparat 15 variante în patru cariere, la început și la maturitate. Au fost atinse 3 din 5 repere înainte și 4 din 5 după. Sunt repere de echilibru, separate de testele de funcționare.

| Puncte medii pe sezon față de referința indicată | Înainte | EVO-01 |
| --- | ---: | ---: |
| 5-3-2 față de planul de bază | +3,1 | −1,5 |
| Atac total față de bază | −9,0 | −13,0 |
| 4-4-2 față de bază | −5,6 | −9,0 |
| 4-5-1 față de bază | −5,9 | −8,9 |
| Adaptarea la adversar față de cel mai bun plan fix | +7,3 | +7,0 |
| Primul 11 slăbit față de bază | −25,5 | −28,8 |

Rămâne deschis pragul de −8 puncte pentru planurile fixe. Fiecare mentalitate a câștigat cel puțin un context în ambele probe. În primul start matur din S6, numărul rivalelor mai slabe a trecut de la nouă la patru. Diferențele dintre cariere pot reflecta traseele și adversarii schimbați. Sunt necesare mai multe starturi comparabile înainte de a ajusta tacticile.

## Reproducere

Rulează din rădăcina proiectului, cu Node.js și directoare temporare separate. BAL-20 și BAL-21 păstrează implicit profilul istoric pentru reproducerea rapoartelor deja publicate. În verificarea tacticilor, profilul implicit este cel nou.

```sh
npm run bal:evo01 -- --fit
npm run bal:evo01
work=$(mktemp -d)
npm run bal:21 -- "$work/old"
EVO_01=1 npm run bal:21 -- "$work/new"
npm run bal:21:report -- "$work/old" "$work/before.json"
npm run bal:21:report -- "$work/new" "$work/after.json"
node scripts/evo-01-report.mjs "$work/before.json" "$work/after.json" "$work/evo-01.csv" "$work/old" "$work/new"
cmp "$work/evo-01.csv" docs/evo-01.csv
BAL_19=1 npm run bal:depth:quick
npm run bal:depth:quick
node --test --test-isolation=none tests/free-evo01.test.mjs
npm test
```

[Datele pe țări](evo-01.csv) includ 152 de titluri comparabile pe țară. În țările de start, seria pe țară include și sezoanele active. Primele trei rânduri separă ligile străine, D1 internă în fundal și D1 activă. Coloanele cu sufixul `Old` corespund simulării anterioare.
