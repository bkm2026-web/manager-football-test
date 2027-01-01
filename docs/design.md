# Design · tema „Nocturnă de stadion”

Referința vizuală: canvasul [Manager Fotbal – redesign mobil și desktop](https://claude.ai/artifact/KFC5sZwmCLehVMCnyNm6ka), cu ecrane pentru mobil (390 px) și desktop (1440 px).

## Principii

- Gazon închis în loc de negru; textul și liniile sunt „cretă”.
- Un singur accent, galbenul reflectoarelor (`--st-accent`), doar pentru acțiunea principală a ecranului și momentele live.
- Cifrele și titlurile folosesc fontul condensat (`--st-display`), ca pe tabelele de stadion; textul folosește `--st-text`.
- O singură formă de panou, fără umbre. Contrast minim 4,5:1 pentru text, ținte de atingere de minimum 44 px.

## Tokeni

| Token | Noapte (întunecat) | Zi (luminos) | Rol |
| --- | --- | --- | --- |
| `--bg` | `#0B3325` | `#EEF3EC` | fundal |
| `--surface` | `#10412F` | `#FFFFFF` | panouri |
| `--ink` | `#F0F4EC` | `#0B3325` | text |
| `--muted` | `#A8C2B4` | `#4A6656` | text secundar |
| `--line` | `#2E5E4A` | `#D2DED5` | linii și contururi |
| `--st-deep` | `#082A1F` | `#E3ECE5` | antet, bara de jos, bara laterală |
| `--st-accent` | `#F4C53D` | `#F4C53D` | acțiunea principală, rândul clubului tău, scorul |
| `--st-accent-ink` | `#0B3325` | `#0B3325` | text pe accent |

## Fonturi

`--st-display`: Big Shoulders, apoi fonturi condensate de sistem (Bahnschrift, Avenir Next Condensed, Roboto Condensed, Arial Narrow). `--st-text`: Barlow, apoi fontul sistemului.

În 2.9.5, fonturile se folosesc doar dacă sunt instalate pe dispozitiv; altfel apar fonturile de sistem din listă. Ca să arate peste tot ca în canvas, fonturile se pot include în repository (licență SIL Open Font License), fără Google Fonts, ca jocul să rămână offline și fără date trimise către terți:

1. Descarcă Big Shoulders și Barlow de pe fonts.google.com (fișierele TTF sau WOFF2, greutățile 600–800 și 400–700).
2. Pune-le în `fonts/`, împreună cu fișierele `OFL.txt`.
3. În `css/game.css`, adaugă `url("../fonts/<fișier>")` după `local(...)` în cele două reguli `@font-face` ale temei.
4. Adaugă fișierele în `pwaAssets` din `scripts/pwa-release.mjs`, rulează `npm run pwa:generate`, apoi `npm test`.

## Faze

| ID | Fază | Ce schimbă | Criteriu de acceptare |
| --- | --- | --- | --- |
| DES-00 | Tema (2.9.5) | Doar CSS: culori, fonturi, antet, butoane, navigare, panouri, clasament | Fără schimbări de structură; 0 depășiri la 390 și 1.366 px; contrast ≥ 4,5:1 |
| DES-01 | Navigare pe mobil | 5 taburi (Meci, Echipă, Piață, Competiții, Club); Mesaje și Ghid în antet; o singură bară pentru meci | Nicio secțiune pierdută; Mesaje are insignă cu numărul nou |
| DES-02 | Centrul de comandă | Cardul meciului cu o singură acțiune principală; lista „Înainte de meci” (sponsor, contracte, accidentați) în locul celor 10 cartonașe egale | Primul meci jucat din acest ecran în 1 atingere |
| DES-03 | Echipa | Primul 11 pe teren; „Aleg eu / Alege stafful”; contur punctat pentru jucătorii adaptați, pioneză pentru posturile fixate | Folosește aceleași date ca `arrange22`; testele din `tests/lineup.test.mjs` rămân verzi |
| DES-04 | Meci live | Tabela, terenul, controalele și fazele într-un ecran, fără derulare pe 390 × 844 | Controalele `live23*` rămân aceleași |
| DES-05 | Clasament | Zona de promovare și linia obiectivului conducerii | Zonele vin din regulile ligii, nu din valori fixe |
| DES-06 | Club și finanțe | Bara salarii / venituri cu limita fair-play de 70% | Cifrele din `account176` / `payrollRule176` |
| DES-07 | Facilități | Stadionul ca element principal; facilitățile ca rânduri cu trepte de nivel | Costurile și duratele din `facilitySpecs` |
| DES-08 | Fonturi incluse | Big Shoulders și Barlow în `fonts/`, în inventarul PWA | Pornire offline cu fonturile corecte |

Fiecare fază e un PR separat, cu release ID nou și inventarul service worker-ului regenerat.
