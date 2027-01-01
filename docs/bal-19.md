# BAL-19 · Ce schimbă tactica

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal19)

## Înainte de meci

Fondează o carieră nouă și verifică **Adversar și plan**. Indiciul ține cont de formație și de linia defensivă. Tu alegi dacă accepți recomandarea. Poți schimba planul și în timpul partidei sau poți delega în continuare.

| Situație | Ce poți încerca |
| --- | --- |
| 4-5-1, vârful are mingea și doi fundași îl închid | Dă unui mijlocaș rol ofensiv. Sprijinul reduce efectul marcajului. Dacă adversarul ține linia sus, vârful are mai mult spațiu în spate. |
| 3-5-2, adversarul ajunge ușor la poartă | Păstrează cei cinci mijlocași fără rol ofensiv. Acoperirea scade dacă ridici linia sau pierzi un mijlocaș. |
| Atac cu linia sus | Împotriva unui prim 11 de valoare apropiată poți forța șutul. Un adversar superior rămâne periculos pe contraatac, dar cele două riscuri se suprapun parțial. |
| Mentalitate defensivă cu linie medie sau înaltă | Ai mai puține opțiuni de pasă în atac. Poți coborî linia sau reveni la jocul echilibrat. |

## Reguli și salvări

La fondare, interfața setează `tacticalShapeVersion: 1`. Liga, cupele și mandatele interne și externe păstrează regula în jurnalul meciului. Ambele echipe o folosesc. Meciurile dintre două echipe conduse exclusiv de calculator rămân pe regulile lor. La reluare, jocul verifică dacă meciul și cariera au același profil tactic.

Carierele fără marcaj își păstrează regulile la încărcare, import și repornire. Repornirea voluntară reține și regulile tactice anterioare, atractivitatea clubului și activarea RPG. Ca înainte, repornirea începe progresul de la zero.

În `js/r23-match.js`, funcția `shapeEdge` folosește pozițiile și rolurile active din ultima treime. Corecția cumulată este limitată la intervalul [−0,075, 0] pentru probabilitatea șutului și intră cu ponderea 0,6 în calculul calității ocaziei. Punctele, locurile în clasament și scorul nu intră în această corecție.

## Metodă

- **Parcurs de carieră.** `npm run bal:depth:quick` înainte și după. Se pot reproduce regulile anterioare cu `BAL_17B=1 npm run bal:depth:quick`. Fiecare rulare compară 15 variante × 4 cariere din România × 2 momente × 38 de etape, în total 4.560 de partide de campionat măsurate. Scenariul al doilea pornește după delegare, când cel puțin patru rivale sunt mai slabe sau la atingerea sezonului 6. Când parcursul diferă, se schimbă și loturile. Opt sezoane per opțiune oferă un indiciu, cu o marjă mare de incertitudine.
- **Partide comparabile.** `node scripts/bal-19-paired.mjs 20` folosește 20 de ligi D5 generate separat, cu semințele 5–24. Pentru fiecare categorie sunt 6 perechi per ligă, tur și retur, adică 240 de meciuri per plan și versiune. În total sunt 8.640 de simulări. Păstrăm loturile, terenul și aceeași sămânță aleatoare la start. Adversarul începe în 4-3-3 echilibrat. Fiecare plan folosește titularii recomandați. Nu se transferă oboseala, accidentările sau dezvoltarea între partide.
- În ambele măsurători, diferențele de cel mult două puncte între mediile celor mai buni 11 jucători pun adversarul în categoria „egal”. Motorul evaluează titularii efectiv aleși, care pot fi diferiți.

## Comparația cu loturi identice

Puncte pe meci, înainte → după. În fiecare coloană, compară mai întâi primele trei rânduri pentru alegerea mentalității.

| Plan | Rival mai slab | Rival egal | Rival mai puternic |
| --- | ---: | ---: | ---: |
| Atac total | 2,663 → **2,604** | 1,571 → 1,488 | 0,446 → 0,613 |
| Echilibru | 1,775 → 1,775 | 1,579 → **1,579** | 0,771 → 0,771 |
| Apărare totală | 1,100 → 1,100 | 1,067 → 1,067 | 1,275 → **1,275** |
| Doar mentalitate defensivă | 1,563 → 1,383 | 1,363 → 1,258 | 0,938 → 0,954 |
| 4-5-1 | 1,913 → 1,617 | 1,313 → 1,104 | 0,725 → 0,683 |
| 3-5-2 | 1,700 → 1,867 | 1,125 → 1,242 | 0,658 → 0,808 |

3-5-2 a câștigat puncte în toate cele trei situații. Atacul total a recuperat teren în fața unui rival superior. În acest test particular, 4-5-1 era deja vulnerabil contra unui 4-3-3 de valoare apropiată. Prima încercare de calibrare aplica marcajul și unui vârf liber și cobora media la 0,992. În varianta de pe Test, penalizarea cere ca vârful să aibă mingea și doi fundași aproape. Urmărim în continuare situația cu adversari care aleg alte formații și cu sprijin ofensiv din linia de mijloc.

## Comparația pe cariere

Înainte, carierele mature porneau în sezoanele 6, 2, 5 și 2, cu 12, 8, 4 și 6 rivale mai slabe. După calibrare, toate patru au atins pragul în aceleași sezoane, cu 9, 8, 5 și 6 rivale mai slabe. Scenariile de start au aceleași loturi inițiale. Rezultatele următoare includ ambele scenarii.

Punctele sunt medii pe sezon. Diferențele folosesc planul echilibrat al aceleiași versiuni. Ultimele două coloane prezintă punctele pe meci în ordinea **rival mai slab / egal / mai puternic**.

| Alegere | Puncte înainte | Puncte după | Diferență înainte | Diferență după ± eroare standard | Contexte înainte | Contexte după |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| echilibrat, primul 11 recomandat | 47,4 | 47,5 | 0,0 | 0,0 ± 0,0 | 1,55 / 1,37 / 1,06 | 1,34 / 1,62 / 0,96 |
| atac total | 38,3 | 38,5 | -9,1 | -9,0 ± 6,0 | 1,77 / 1,49 / 0,46 | 1,86 / 1,25 / 0,52 |
| doar mentalitate ofensivă | 43,9 | 43,9 | -3,5 | -3,6 ± 3,1 | 1,77 / 1,48 / 0,75 | 1,59 / 1,42 / 0,80 |
| apărare totală | 49,0 | 49,8 | +1,6 | +2,3 ± 7,2 | 1,08 / 1,03 / 1,51 | 1,07 / 1,10 / 1,55 |
| doar mentalitate defensivă | 54,4 | 44,4 | +7,0 | -3,1 ± 3,8 | 1,53 / 1,51 / 1,35 | 0,98 / 1,28 / 1,16 |
| formația 4-4-2 | 45,9 | 41,9 | -1,5 | -5,6 ± 2,8 | 1,65 / 1,23 / 1,03 | 1,07 / 1,25 / 1,01 |
| formația 4-5-1 | 57,8 | 41,6 | +10,4 | -5,9 ± 6,1 | 1,50 / 1,74 / 1,41 | 1,11 / 1,28 / 0,96 |
| formația 3-5-2 | 38,8 | 42,0 | -8,6 | -5,5 ± 4,3 | 1,20 / 1,01 / 0,96 | 1,00 / 1,28 / 1,02 |
| formația 5-3-2 | 48,5 | 50,6 | +1,1 | +3,1 ± 2,9 | 1,42 / 1,55 / 1,08 | 1,25 / 1,56 / 1,21 |
| intensitate mare | 42,8 | 45,0 | -4,6 | -2,5 ± 4,5 | 1,15 / 1,38 / 0,97 | 1,59 / 1,37 / 0,90 |
| intensitate ușoară | 49,1 | 46,3 | +1,8 | -1,3 ± 5,7 | 1,47 / 1,77 / 0,97 | 1,84 / 1,42 / 0,84 |
| antrenament avansat | 42,4 | 42,9 | -5,0 | -4,6 ± 2,1 | 1,55 / 1,47 / 0,76 | 1,34 / 1,48 / 0,80 |
| fără rotație (același 11) | 44,8 | 46,4 | -2,6 | -1,1 ± 1,7 | 1,30 / 1,38 / 1,02 | 1,50 / 1,28 / 1,07 |
| se adaptează la adversar | 65,6 | 57,9 | +18,3 | +10,4 ± 4,9 | 2,27 / 1,59 / 1,59 | 1,70 / 1,37 / 1,56 |
| control: 11 slăbit | 22,1 | 22,0 | -25,3 | -25,5 ± 3,4 | 0,67 / 0,88 / 0,39 | 0,73 / 0,67 / 0,46 |

| Ținta de balans | Înainte | După |
| --- | --- | --- |
| nicio alegere fixă dominantă (≤ +3 puncte față de bază) | Deschisă · cea mai bună: formația 4-5-1 +10,4 | Deschisă · cea mai bună: formația 5-3-2 +3,1 |
| nicio capcană (≥ −8 puncte față de bază) | Deschisă · atac total -9,1, formația 3-5-2 -8,6 | Deschisă · atac total -9,0 |
| adaptarea la adversar contează (≥ +4 puncte) | Atinsă · +7,9 față de cea mai bună alegere fixă | Atinsă · +7,3 față de cea mai bună alegere fixă |
| fiecare mentalitate câștigă într-un context (atac, echilibru și apărare, câte un context fiecare) | Deschisă · atac total, apărare totală | Atinsă · atac total, echilibrat, primul 11 recomandat, apărare totală |
| control: calitatea lotului contează (≤ −8 puncte) | Atinsă · -25,3 | Atinsă · -25,5 |

**Concluzie.** Au fost atinse 3 din 5 ținte, față de 2 din 5. Dintre cele trei mentalități, atacul total a condus cu rivale mai slabe, echilibrul la egalitate și apărarea cu rivale mai puternice. Adaptarea a adus în medie 7,3 puncte peste cea mai bună alegere fixă. 4-5-1 a trecut de la +10,4 la −5,9 puncte față de echilibru, iar 3-5-2 de la −8,6 la −5,5.

**Rămân deschise** 5-3-2 (+3,125 față de pragul +3) și atacul total (−9 față de limita −8). Ambele abateri sunt mai mici decât erorile standard observate. 4-5-1 are și el o variație mare. Pragurile sunt orientative pentru Test. Înainte de o altă modificare, repetă pe un eșantion mai mare cu `npm run bal:depth` și compară 4-5-1 cu și fără mijlocaș ofensiv. Evită reglajele după patru cariere.

## Verificări tehnice

- `npm run pwa:generate` și `cmp index.html start.html` au reușit.
- `npm test` a trecut cu verificările statice 4/4, motorul sincronizat, Basic 178/178 și Free 84/84. `node --test tests/free-bal19.test.mjs tests/free-bal02.cjs` a trecut și separat.
- Am comparat două cariere de probă, cu și fără RPG, în codul de la `ab54f4b` și în BAL-19. Pentru fiecare, salvarea a fost identică octet cu octet la fiecare dintre cele șapte acțiuni până la raportul meciului.
- În Chromium, cariere noi la 768 × 308 în engleză și 1440 × 900 în română au avut trei misiuni RPG, marcajul tactic în meci și același scor după reîncărcare offline. Într-un profil de test izolat, `node scripts/ux-04.cjs <export-S8.gz>` a verificat la șase dimensiuni că navigarea offline respectă salvarea. Dimensiunile de telefon au fost emulate.
