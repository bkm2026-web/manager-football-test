# BAL-17b · Academia după promovare

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal17b) · [Compară sezoanele](https://bkm2026-web.github.io/manager-football-test/docs/recrutare-u20.html) · [Date pe opt țări](recrutare-u20.csv) · [Patru cariere de 16 sezoane](academii-avansate.csv)

## Ce vede managerul

Într-o carieră nouă deschide **Club → Palmares → Selecționata U20 → Generația următoare**. Poți intra și prin **Club → Academie → Promovări → Selecționata U20**. Vezi locurile estimate, baza de recrutare și, dacă o extindere o poate crește, valoarea pentru nivelul următor. Comparația proiectelor din Campus arată și acest efect după promovare.

De exemplu, în simularea din România, clubul a ajuns în D3 cu o academie Medium. Stafful estima trei locuri pentru sezonul 9. Baza inițială de 26 a urcat la 42 și ar fi ajuns la 48 cu Advanced în aceeași divizie. Baza este punctul de plecare al generatorului. Fiecare junior primește atribute proprii, iar valoarea pe post poate diferi de bază. Dacă promovezi juniori la seniori, schimbi divizia sau termini un proiect, estimarea se poate schimba.

## Cum se recrutează

Până la BAL-17, generatorul pornea de la valoarea inițială a clubului chiar și după mai multe promovări. Acum, dacă echipa joacă mai sus decât divizia de origine, se calculează diferența pozitivă dintre media cluburilor din catalogul diviziei curente și valoarea inițială a clubului. La următoarea recrutare, baza crește cu o parte din acea diferență, rotunjită la cel mai apropiat întreg.

| Nivelul academiei | Partea recuperată |
| --- | ---: |
| Basic | 50% |
| Medium | 75% |
| Advanced | 100% |

- Aceeași regulă se aplică echipei fondate de manager și rivalilor din piramida internă. La retrogradare, baza se recalculează. În divizia de origine sau mai jos, ajustarea este zero.
- Se schimbă doar generațiile recrutate ulterior. Jucătorii existenți, bonusurile obișnuite ale academiei, plafoanele și [criteriile de selecție U20](bal-17.md) se păstrează. Rezultatele viitoare pot fi diferite datorită noilor jucători.
- Jocul setează `academyPathVersion: 1` pentru carierele noi. Salvările fără marcaj păstrează regulile anterioare, inclusiv după import sau repornire.

## Ce s-a observat în opt sezoane

Am reluat cele 16 cariere din [BAL-17](academii.csv) cu noua regulă. Fiecare rând din tabel reunește 64 de observații anuale, câte opt în fiecare țară. Săgeata arată trecerea de la BAL-17 la BAL-17b.

| Plan | Media juniorilor (OVR) | Distanța medie până la prag (OVR) | Promovări la seniori | Convocări simulate |
| --- | ---: | ---: | ---: | ---: |
| Fără extindere | 33,93 → 37,13 | 25,02 → 21,38 | 38 → 54 | 0 → 0 |
| O extindere | 36,91 → 42,95 | 22,44 → 15,45 | 39 → 64 | 0 → 5 |

Cu o extindere au fost convocați cinci jucători diferiți. Doi au fost formați în Andorra, doi în San Marino și unul în Gibraltar. Trei au prins primul 11. În [România, sezonul 8](https://bkm2026-web.github.io/manager-football-test/docs/recrutare-u20.html?tara=ROU&plan=1&sezon=8), media juniorilor a trecut de la 38,67 la 53,94 OVR. Celui mai apropiat candidat îi lipseau 17 puncte, față de 33 anterior.

## Ce s-a observat în 16 sezoane

În patru cariere suplimentare, managerul a încercat a doua extindere începând cu sezonul 2, imediat ce proiectul era disponibil și avea fonduri. Am urmărit doar BAL-17b. Prima selecție poate apărea înainte de a doua extindere.

| Țară | Advanced | Prima selecție | Jucători diferiți | Convocări | Prezențe în primul 11 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Andorra | S8 | S4 | 7 | 12 | 6 |
| Gibraltar | S8 | S6 | 8 | 11 | 9 |
| România | S9 | S11 | 11 | 16 | 11 |
| San Marino | S6 | S4 | 21 | 40 | 28 |
| **Total** | | | **47** | **79** | **54** |

În [România, sezonul 11](https://bkm2026-web.github.io/manager-football-test/docs/recrutare-u20.html?tara=ROU&plan=2&sezon=11), primul convocat a fost și titular, cu clubul încă în D2. În sezonul 16, cinci jucători formați la club au intrat în lot, dintre care patru titulari.

## Cum se citesc rezultatele

- Fiecare pereche pornește din D5, cu același club, buget și generator aleator inițial (seed 7). Am delegat alcătuirea echipei, antrenamentul, contractele, transferurile și academia. Prima investiție începe în ziua 1 în scenariile cu extindere. Proiectele se finalizează când ajung la termen.
- Observăm loturile după etapa 30. Media OVR folosește toate observațiile de juniori aflați în academie. Un junior poate apărea în mai multe sezoane. Distanța măsoară câte puncte îi mai trebuie celui mai apropiat candidat până la pragul postului, inclusiv absolvenții eligibili. La egalitate de OVR, ordinea identificatorilor decide selecția.
- O convocare înseamnă un loc ocupat în lotul simulat de 18 în acel sezon. Câmpul `first` numără prima selecție a fiecărui jucător în seria observată. Calendarul oficial rămâne neschimbat.
- Avem o singură carieră pe țară și plan. Promovările, deciziile staffului și adversarii pot evolua diferit. Datele descriu aceste parcursuri. Estimarea probabilităților și izolarea efectului celei de-a doua extinderi cer mai multe serii și un lot de comparație la 16 sezoane.

## Reproducere

Din rădăcina proiectului, cu fișierul de referință `docs/academii.csv` din BAL-17 și fără variabile de mediu pentru versiunile istorice, rulează comenzile de mai jos. Datele intermediare și salvările rămân în afara repository-ului.

```sh
npm run bal:academies -- ../paired calibrated
npm run bal:academies -- ../extra long
npm run bal:academies:path -- ../paired ../extra docs
```

Generatorul verifică sezonul inițial, cheltuielile, componența numerică a selecționatei și numărul observațiilor. Comanda `npm run bal:academies -- ../original` păstrează regulile BAL-17 pentru reproducerea raportului original.

## Verificări

- `npm test` a trecut integral. Verificări statice 4/4, fișierele motorului sincronizate, Basic 177/177 și Free 80/80. Testele din `tests/free-bal17b.test.mjs` acoperă importul, repornirea, generația inițială, promovarea, retrogradarea și recrutarea rivalilor.
- În cele 79 de țări, toate cele 7.900 de cluburi pornesc fără ajustare. Am verificat și cele 316 proiecții ale clubului fondat în D4–D1, prin schimbarea diviziei în memorie. Acest control verifică formula. Simulările anuale acoperă separat cele opt țări din raport.
- În Chromium am verificat jocul la 640 × 360, 844 × 390 și 1440 × 900, inclusiv o redeschidere offline la 844 × 390. O carieră din BAL-16 a păstrat regulile vechi. Consultarea selecției și repetarea amicalului au lăsat salvarea intactă. Raportul a trecut verificările la lățimi de 320, 390, 844 și 1440 px.

### Echilibrul tactic

`npm run bal:depth:quick` a comparat 15 variante în patru cariere, la început și într-un sezon matur. **2 din 5 ținte BAL-02 atinse înainte și după.** Diferențele sunt în puncte pe sezon.

| Indicator | BAL-17 | BAL-17b | Țintă |
| --- | ---: | ---: | --- |
| Cea mai puternică alegere fixă față de bază, 4-5-1 | +8,8 | +10,4 | cel mult +3 |
| Alegeri slabe față de bază | 3-5-2 −10,1 și atac total −7,8 | 3-5-2 −8,6 și atac total −9,1 | cel puțin −8 fiecare |
| Adaptarea față de cea mai bună alegere fixă | +7,8 | +7,9 | cel puțin +4 |
| Mentalități care câștigă într-un context | 2 din 3 | 2 din 3 | toate trei |
| Primul 11 slăbit față de bază | −25,1 | −25,3 | cel mult −8 |

Regulile tactice au rămas aceleași. În prima carieră, sezonul 6 are acum 12 rivali mai slabi față de 18 în comparația inițială. Eșantionul mic și schimbarea loturilor limitează interpretarea. Rămân de verificat pe mai multe cariere dominația formației 4-5-1, pierderile în atac total și 3-5-2 și situațiile în care jocul echilibrat ar trebui să fie preferabil.
