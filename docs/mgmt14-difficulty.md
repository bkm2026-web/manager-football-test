# MGMT-14 – Dificultatea carierelor cu toate deciziile delegate

Audit realizat pe versiunea [MGMT-13](https://github.com/bkm2026-web/manager-football-test/commit/4209181ea77601a2585629763606e0c5d96a7a5e). [Rezultate pe sezon](mgmt14-seasons.json). Regulile jocului au rămas neschimbate.

**După sezonul 10, echipele care ajung în D1 câștigă des.** În S11–15 au obținut 37 de titluri în 48 de participări (77,1%). Cele cinci cluburi care au jucat neîntrerupt în D1 din S6 au trecut de la 18 titluri din 25 la 23 din 25. Nicio echipă din eșantion nu a retrogradat din D1 în cele 102 participări.

**În Anglia, promovarea rămâne dificilă.** Din D6, Eastbridge a urcat până în D3 și a retrogradat de trei ori. Hillford a câștigat D5 abia în S15. Ambele încep S16 în D4.

**Valoarea lotului explică doar o parte din rezultate.** În S11–15, cluburile din România au câștigat 9 titluri în 10 participări, iar cele din Brazilia niciunul în 8 participări. În ambele țări, primul 11 era în medie sub mediana adversarilor la începutul sezonului, cu 3,4 și respectiv 4,0 OVR.

**Prioritatea următorului test este recrutarea adversarilor.** În S11–15, jucătorii aduși prin transferuri sau semnați liber au ocupat 92,2% din locurile de titular în D1. Merită testată capacitatea cluburilor AI de a înlocui jucătorii vânduți înainte de orice ajustare globală a dificultății.

## Parcursul celor 12 cariere

Fiecare țară are două cariere distincte, cu inițializările 42 și 123. Coloanele S10 și S15 indică divizia și locul la final. Debutul în D1 este primul sezon efectiv jucat acolo. Seria maximă numără titlurile consecutive.

| Țară | Club | Seed | Start | Debut D1 | Primul titlu | Titluri / sezoane D1 | Serie maximă | S10 | S15 |
|---|---|---:|---|---|---|---:|---:|---|---|
| ROU | Campus QA | 42 | D4 | S8 | S12 | 4 / 8 | 4 | D1 · 2 | D1 · 1 |
| ROU | Campus QA | 123 | D4 | S8 | S10 | 6 / 8 | 6 | D1 · 1 | D1 · 1 |
| ENG | Eastbridge Town | 42 | D6 | — | — | 0 / 0 | 0 | D3 · 11 | D4 · 6 |
| ENG | Hillford Athletic | 123 | D6 | — | — | 0 / 0 | 0 | D5 · 8 | D5 · 1 |
| BRA | Estrela do Vale | 42 | D4 | S8 | — | 0 / 8 | 0 | D1 · 7 | D1 · 4 |
| BRA | União das Pedras | 123 | D4 | S13 | — | 0 / 3 | 0 | D2 · 5 | D1 · 5 |
| JPN | Aoba United | 42 | D3 | S4 | S7 | 9 / 12 | 9 | D1 · 1 | D1 · 1 |
| JPN | Minato Stars | 123 | D3 | S8 | S9 | 7 / 8 | 7 | D1 · 1 | D1 · 1 |
| DEN | Nordhavn Boldklub | 42 | D2 | S4 | S6 | 10 / 12 | 10 | D1 · 1 | D1 · 1 |
| DEN | Søpark IF | 123 | D2 | S3 | S7 | 6 / 13 | 2 | D1 · 1 | D1 · 1 |
| CAN | Lakeview United | 42 | D1 | S1 | S8 | 8 / 15 | 8 | D1 · 1 | D1 · 1 |
| CAN | Maple Heights | 123 | D1 | S1 | S4 | 9 / 15 | 8 | D1 · 1 | D1 · 1 |

## Ce se întâmplă după promovare

| Interval | Sezoane D1 | Titluri | Pondere | Podiumuri | Pct./meci | OVR club | OVR median adversari | Titularizări din transferuri |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| S1–5 | 17 | 1 | 5,9% | 5 | 1,67 | 71,4 | 72,1 | 37,5% |
| S6–10 | 37 | 21 | 56,8% | 30 | 2,24 | 78,9 | 77,3 | 76,4% |
| S11–15 | 48 | 37 | 77,1% | 39 | 2,41 | 84,0 | 80,9 | 92,2% |

În primele zece sezoane, echipele au câștigat 22 din 54 de campionate disputate în D1. În ultimele cinci au câștigat 37 din 48. Componența grupului se schimbă pe măsură ce alte echipe promovează.

Pentru o comparație cu aceleași cluburi, am separat cele 5 cariere prezente neîntrerupt în D1 din S6 până în S15 (JPN 42, DEN 42, DEN 123, CAN 42, CAN 123). Aceste echipe au câștigat 18 din 25 de titluri în S6–10 și 23 din 25 în S11–15. Media punctelor pe meci a trecut de la 2,44 la 2,71. Avantajul mediu al primului 11 față de mediana adversarilor a trecut de la 3,9 la 7,0 OVR.

## Piața transferurilor și lotul

În S11–15, în D1, 39 din cele 69 de sosiri provin direct de la adversari din aceeași divizie. În 18 din 48 de sezoane, clubul avea deja la start un prim 11 mai valoros decât al tuturor adversarilor.

Funcția `aiWindow` din [r24-market.js](../js/r24-market.js) permite cel mult un schimb direct între cluburi AI în fiecare fereastră a diviziei active. În cele 180 de sezoane am numărat 360 de astfel de schimburi. În D1, în S11–15, au participat la cel puțin un schimb 163 din 682 de apariții ale adversarilor pe sezon (23,9%). Un club se numără o dată pe sezon, inclusiv atunci când participă în ambele ferestre. Acest indicator exclude tranzacțiile cu managerul, juniorii și înlocuirile de la trecerea între sezoane.

O comparație controlată ar trebui să păstreze aceleași cariere și să schimbe doar recrutarea adversarilor. Pentru Anglia merită o probă separată cu echipe din diviziile 3–5. Datele nu justifică o penalizare globală a delegării.

## Metodă și limite

- 4.768 de meciuri de campionat și 676 de meciuri de cupă cu asistent automat. Un titlu este primul loc în D1. Cupele și câștigarea unei divizii inferioare sunt excluse.
- 239 de sosiri, 158 de vânzări, 73 de promovări U20 și 85.375 de minute de campionat în sezonul promovării. Restanțe maxime observate la verificările financiare ale scriptului — 0.
- Cluburi fondate în ultima divizie disponibilă. Canada are o singură divizie. Loturile de start, capitalul și lungimea calendarelor diferă între țări. Am folosit aceleași două inițializări pe țară, fără selecția carierelor după rezultat.
- Primul 11, antrenamentul colectiv, contractele, transferurile cu listarea rezervelor și promovările U20 au fost delegate. Scriptul verifică setările la fiecare pas. Asistentul conduce meciurile, iar trecerea la sezonul următor folosește comanda standard. Stafful și facilitățile rămân la nivelul inițial.
- OVR este media celui mai bun 11 natural în 4-3-3 la startul sezonului, fără efectul oboselii. Pentru fiecare sezon am calculat mediana valorilor adversarilor, apoi am făcut media pe interval. Titularizările se bazează pe componența reală la startul fiecărui meci de ligă. Un jucător cumpărat sau semnat liber este urmărit și în anii următori.
- Fiecare sezon încheiat a fost salvat, comprimat și restaurat. Am verificat identitatea datelor după restaurare, continuitatea lotului, clasamentul și istoricul la trecerea dintre sezoane.
- Sezoanele succesive ale aceleiași echipe sunt dependente. Două cariere pe țară oferă exemple, fără a stabili o probabilitate generală de promovare sau de titlu. Lipsesc un grup cu decizii manuale și o comparație controlată între versiuni.

## Reproducere

Din rădăcina proiectului, cu Node.js 24, într-un director nou de rezultate din afara proiectului. Comanda cu `--run` poate fi reluată din ultimul sezon complet. Pentru verificarea salvărilor deja existente se omite `--run`. Ultimul argument opțional poate restrânge analiza la una sau mai multe țări, de exemplu `ROU ENG`.

```sh
node --test tests/basic-current-mgmt14.test.mjs
node scripts/audit-mgmt14.mjs --run ../mfw14 15 > ../mfw14-results.json
node scripts/audit-mgmt14.mjs ../mfw14 15 > ../mfw14-check.json
cmp ../mfw14-check.json docs/mgmt14-seasons.json
```
