# MGMT-16 – Continuitatea loturilor AI

Cluburile din toate diviziile țării managerului pot promova juniori înainte de retragerea veteranilor. Schimburile ulterioare între cluburi AI rămân în divizia activă. Se aplică în carierele cu piață globală și calendar complet. Deciziile managerului, motorul de meci, prețurile și regulile de promovare în ligă rămân neschimbate.

## Deciziile clubului

- La expirare, titularii naturali sub 30 de ani și jucătorii de maximum 23 de ani primesc trei sezoane. De la 33 de ani, prelungirile sunt de un sezon. Celelalte prelungiri acoperă două sezoane. Vârsta este cea de la începutul noului sezon. Contractele încă valabile își păstrează salariul și durata.
- După revenirea împrumutaților, un club poate înlocui cel mult o rezervă de 30–35 de ani la final de contract. Sunt protejați primii 11 pe posturi în 4-3-3, jucătorii cu peste 45 de minute pe rundă în divizia activă și posturile cu o retragere în acel an. Retragerile la 37 de ani se tratează separat.
- Juniorul trebuie să aibă minimum 18 ani înainte de trecerea la noul sezon și cel puțin 2 OVR peste rezervă pe același post. Dacă salariul crește, clubul trebuie să fie la zi cu plățile și să acopere diferența pe 12 perioade din bugetul rămas după rezerve. Juniorul își păstrează identitatea și potențialul. Veteranul devine liber de contract.
- Când managerul cumpără definitiv un jucător din țară, clubul alege cel mai tânăr dintre jucătorii liberi cu rating maxim pe acel post. Dacă înlocuitorul e mai slab și postul rămâne deficitar, clubul are prioritate suplimentară la recrutare în sezonul respectiv. Se aplică în continuare limitele MGMT-15 privind bugetul, titularii și numărul de schimburi.

## Rezultate comparative

Am reluat 12 salvări identice de la finalul sezonului 10, cu toate deciziile delegate, pentru sezoanele 11–15. Am comparat cu [MGMT-15](https://github.com/bkm2026-web/manager-football-test/commit/3b8c8a18dc29566a459013beba9c8478b3946d89). [Datele pe carieră și sezon](mgmt16-results.json) includ și cele 57 de perechi de sezoane jucate în aceeași divizie.

| Indicator | MGMT-15 | MGMT-16 |
|---|---:|---:|
| Observații anuale ale cluburilor AI din țară | 3.020 | 3.020 |
| Juniori promovați de cluburile AI | 2.757 | 3.738 |
| Rezerve înlocuite prin promovarea unui junior înainte de retragere | 0 | 1.752 |
| Vârsta medie a lotului | 27,63 | 26,89 |
| OVR mediu al primului 11 natural | 70,93 | 71,30 |
| Schimburi între cluburile AI | 358 | 410 |
| Jucători liberi în medie pe salvare la schimbarea sezonului | 40,63 | 89,75 |
| Restanțe AI la verificările anuale | 0 | 0 |
| Restanțe maxime observate la manager | 0 | 0 |
| Puncte ale managerului în 1.402 meciuri de D1 | 3.271 | 3.237 |
| Titluri obținute de manager în D1 | 31/49 | 30/49 |

În cele 1.752 de înlocuiri voluntare, juniorii au avut în medie cu 10,94 OVR peste rezervele înlocuite. Diferența privește perechile de jucători. Primul 11 a câștigat doar 0,37 OVR în medie. O parte din promovările timpurii reduc necesarul de înlocuiri la retragere în sezoanele următoare.

| Țară | Titlurile managerului înainte → după | Înlocuiri voluntare AI |
|---|---:|---:|
| România | 2/10 → 3/10 | 352 |
| Anglia | Fără sezoane în D1 | 541 |
| Brazilia | 0/9 → 0/9 | 375 |
| Japonia | 10/10 → 10/10 | 300 |
| Canada | 10/10 → 9/10 | 49 |
| Danemarca | 9/10 → 8/10 | 135 |

**Limite.** Două cariere pe țară și cinci sezoane consecutive nu stabilesc dificultatea generală. Loturile au întinerit, dar dominația din Japonia persistă. Piața liberă s-a extins. În aceste rulări, managerul delegat a semnat trei jucători liberi înainte și doi după, toți sub 30 de ani. Efectul asupra managerului care alege manual merită verificat separat. Auditul folosește soldurile AI de la granițele dintre sezoane și poate omite restanțe stinse în cursul sezonului.

## Reproducere

Folosește Node.js 24 și salvările MGMT-15 obținute după [instrucțiunile auditului precedent](mgmt15-recruitment.md). Păstrează baza de referință separată și folosește un director nou pentru prima rulare.

```sh
node --test tests/basic-current-mgmt10.test.mjs tests/basic-current-mgmt15.test.mjs tests/basic-current-mgmt16.test.mjs tests/r244-market-basic.test.mjs
node scripts/audit-mgmt16.mjs --run ../mfw15 ../mfw16 > ../mfw16-results.json
node scripts/audit-mgmt16.mjs ../mfw15 ../mfw16 > ../mfw16-check.json
cmp ../mfw16-check.json docs/mgmt16-results.json
```

Auditul validează salvările anuale, istoricul, structura loturilor, păstrarea contractelor valabile și trecerea rezervelor în piața liberă. Testele acoperă și identitatea juniorului, salariul, absența unei promovări când grupa este prea slabă, limita de numerar la cumpărare și împrumut, precum și prioritatea de recrutare după vânzare.
