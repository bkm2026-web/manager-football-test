# BAL-17 · De la academie la selecționata U20

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal17) · [Compară opt țări](https://bkm2026-web.github.io/manager-football-test/docs/academii.html) · [Date despre academii](academii.csv) · [Rezultatele celor 896 de amicale](amicale-u20.csv)

## În joc

Deschide **Club → Academie → Promovări → Selecționata U20** sau **Club → Palmares → Selecționata U20**. Vezi cine ar fi convocat acum, ce junior al tău este cel mai aproape de lot și dacă pragul actual depășește potențialul lui. Detaliile arată titularii, rezervele, academiile de origine și generațiile din sezoanele încheiate.

**Selecția se recalculează la cerere.** Cariera activă nu arhivează convocări oficiale, cetățenia sportivă sau turnee ale naționalelor de seniori. În acest experiment, echipa țării reprezintă academiile interne. Folosim juniorii de 17–19 ani și absolvenții documentați care au sub 20 de ani și încă joacă în țară. La un transfer intern, meritul rămâne la academia de origine. Nu presupunem că jucătorii plecați din campionatele simulate individual mai sunt disponibili.

- Selecția folosește valoarea actuală pe post din motorul de meci. La egalitate decide ordinea identificatorilor. Lotul are 2 portari, 6 fundași, 6 mijlocași și 4 atacanți. Primul 11 joacă în 4-3-3.
- Pentru cel mai apropiat junior comparăm jucătorii încă în academie cu ultimul convocat pe postul lor. În raportul pe țări includem la măsurarea distanței și absolvenții eligibili din loturile de seniori.
- Pentru generațiile trecute arătăm promovările la seniori și câștigurile la atribute din arhiva U20. Nu reconstruim convocări istorice din loturile de astăzi.
- **Simulează un amical** folosește motorul de meci al jocului pe teren neutru. Adversarii sunt cele opt loturi de referință din BAL-17, cu excluderea țării tale. Loturile de referință sunt fixe. Meciul folosește energie maximă, aceleași instrucțiuni și un generator aleator separat. La același lot și aceeași etapă, același adversar produce același rezultat. Minutele jucătorilor formați la club apar sub scor. Nu se modifică rezultatele oficiale, energia, banii, programul sau salvarea.

## Ce a schimbat investiția

**Extinderea academiei a ajutat mai ales generațiile care au intrat după finalizarea lucrării.** În sezoanele 1–3, media juniorilor a fost de 33,04 OVR la academia inițială și 33,22 la cea extinsă. În sezoanele 4–8, mediile au fost de 34,45 și 39,04. O generație poate include juniori observați și în sezonul precedent.

| Indicator în opt țări, câte opt sezoane | Academia inițială | Academia extinsă |
| --- | ---: | ---: |
| Valoare medie în academie | 33,93 | 36,91 |
| Promovări până la etapa 30, cumulat | 38 | 39 |
| Distanță medie până la pragul selecției | 25,02 | 22,44 |
| Convocări de la clubul fondat | 0 | 0 |
| Valoarea medie a titularilor selecționatei | 72,58 | 72,52 |
| Amicale câștigate / egale / pierdute | 187 / 56 / 205 | 185 / 58 / 205 |

În [România, sezonul 8](https://bkm2026-web.github.io/manager-football-test/docs/academii.html?tara=ROU&sezon=8), proiectul a costat 8.992 €. Media academiei a urcat de la 35,72 la 38,67. Distanța celui mai apropiat candidat a scăzut de la 37 la 33 de puncte. Ambele selecționate au câștigat cinci amicale, au remizat o dată și au pierdut o dată.

**Punct de urmărit.** Niciun jucător format la cele 16 cluburi fondate în D5 nu a prins selecția în cele 128 de observații. Cel mai mic decalaj a fost de cinci puncte în San Marino. Toate cele 2.304 locuri au revenit academiilor AI cu nivel peste cel inițial la data observației. Aceasta nu stabilește nivelul academiei la intrarea fiecărui jucător și nici cât de des s-ar califica în alte etape. Merită urmărite academiile ajunse la nivel maxim după stabilizarea în D1, pe mai multe starturi, înainte de o ajustare a progresiei. Nu am relaxat criteriile de selecție.

## Metodă

În fiecare țară, două cariere pornesc din D5 cu același club și același start 7. În a doua, managerul comandă în prima zi prima extindere a academiei și finalizează lucrarea când este disponibilă. Verificăm nivelul efectiv după 30 de etape în fiecare sezon. În ambele cariere delegăm titularii, antrenamentul, contractele jucătorilor, transferurile și promovările din academie. Costul proiectului poate schimba și traseul clubului. Comparația nu izolează un singur efect.

Valorile medii în academie sunt ponderate cu numărul de juniori prezenți. Promovările cuprind doar partea observată a fiecărui sezon. La fiecare observație comparăm jucătorii eligibili din cele 100 de cluburi. Fiecare selecționată joacă împotriva celor șapte loturi ale celorlalte țări de la etapa 30 din sezonul 8, în varianta de bază. Păstrăm aceleași condiții și aceeași inițializare pentru ambele variante ale fiecărui duel. În joc, inițializarea depinde de carieră și de etapă, deci scorurile pot diferi de cele din raport.

## Reproducere

Păstrează arhivele comprimate în afara Git. Raportul regenerează cele două tabele și atributele loturilor de referință din `js/mfw-u20-references.js`. Dacă se schimbă datele folosite în joc, actualizează și versiunea PWA.

```sh
npm run bal:academies -- ../bal17-date
npm run bal:academies:report -- ../bal17-date docs js
npm run pwa:generate
node --test --test-isolation=none tests/free-bal17.test.mjs
npm test
```
