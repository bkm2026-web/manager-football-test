# MGMT-15 – Recrutarea cluburilor AI

Cluburile din divizia activă caută rezerve care le pot îmbunătăți primul 11. Politica se aplică în carierele actuale cu piața globală și calendarul complet, indiferent cine conduce transferurile managerului. Motorul de meci, valorile jucătorilor, prețurile și regulile de promovare rămân neschimbate.

## Decizia de transfer

- La o rundă eligibilă se poate încheia un singur schimb direct. Fiecare club apare cel mult o dată pe fereastră, indiferent de sensul schimbului. Un jucător mutat rămâne blocat până la sfârșitul sezonului.
- Cluburile păstrează titularii naturali din 4-3-3, acoperirea necesară în caz de indisponibilitate și jucătorii cu peste 45 de minute pe rundă. Ambele rezerve trebuie să fie disponibile și să joace pe același post.
- Cumpărătorul caută un jucător de maximum 30 de ani cu cel puțin 2 OVR peste ultimul titular natural pe post. Scorul dă prioritate deficitului față de mediana celorlalte cluburi AI din divizie. Punctajul scade cu vârsta, costurile și diferența dintre rezerve.
- Vânzătorul primește un înlocuitor de maximum 34 de ani și diferența de valoare. Diferența admisă între cei doi jucători este de 5–10 OVR. Cumpărătorul trebuie să acopere prețul și cinci perioade de creștere salarială din bugetul rămas după rezerve, fără restanțe.
- O negociere deschisă, avansarea pe zile intermediare și o cupă în desfășurare sau suspendată blochează aceste schimburi. Dacă nu există o pereche potrivită, cluburile pot aștepta.
- Tranzacțiile noi poartă marcajul `recruitment: 1`. Operațiunile anterioare se verifică după regula originală. O fereastră în care s-a făcut deja un schimb prin vechea regulă rămâne închisă pentru alte schimburi AI. Noul cod citește salvările vechi. O versiune anterioară poate respinge o salvare care conține mai multe schimburi în aceeași fereastră.

## Comparația cu MGMT-14

Am reluat aceleași 12 cariere din șase țări, din salvări identice la sfârșitul S10. Am păstrat toate delegările și am simulat S11–15. [Rezultatele celor 60 de perechi de sezoane](mgmt15-results.json) includ separat sezoanele jucate în aceeași divizie.

| Indicator | MGMT-14 | MGMT-15 |
|---|---:|---:|
| Schimburi directe între adversari | 120 | 358 |
| Participări ale cluburilor AI la cel puțin un schimb, din 830 | 205 | 517 |
| Ponderea participării | 24,7% | 62,3% |
| Titluri câștigate de clubul managerului în D1 | 37 din 48 | 31 din 49 |
| Titluri în cele 48 de sezoane comune în D1 | 37 | 31 |
| Puncte în cele 1.364 de meciuri de D1 din sezoanele comune | 3.288 | 3.209 |
| Restanțe maxime observate la clubul managerului | 0 | 0 |

Participarea numără un club o dată în fiecare sezon, chiar dacă tranzacționează în ambele ferestre. Numitorul adună adversarii din divizia activă în fiecare sezon. Un schimb implică doi jucători. Vânzările către manager, academia și înlocuirile de la trecerea dintre sezoane sunt excluse.

| Țară | Schimburi AI înainte → după | Titluri în D1 înainte → după |
|---|---:|---:|
| România | 20 → 63 | 9/10 → 2/10 |
| Anglia | 20 → 56 | Fără participări în D1 |
| Brazilia | 20 → 90 | 0/8 → 0/9 |
| Japonia | 20 → 78 | 10/10 → 10/10 |
| Danemarca | 20 → 44 | 8/10 → 9/10 |
| Canada | 20 → 27 | 10/10 → 10/10 |

Scăderea numărului total de titluri provine din România. În Danemarca, echipele managerului au câștigat un titlu în plus. În Japonia și Canada, dominația s-a păstrat. Două cariere pe țară și cinci sezoane succesive permit verificarea mecanismului, dar nu stabilesc dificultatea generală.

Pentru MGMT-16 merită urmărite continuitatea contractelor și calitatea înlocuitorilor la adversari, inclusiv atunci când managerul cumpără un titular. Actuala regulă protejează primul 11 în schimburile directe între cluburi AI. Nu acoperă toate transferurile cu managerul și nu introduce transferuri internaționale între două cluburi AI.

## Reproducere

Folosește Node.js 24. În copia [MGMT-14](https://github.com/bkm2026-web/manager-football-test/commit/fe23814a41514d6fa37cfab93d6b1a9d4aa04904) generează salvările de referință cu `node scripts/audit-mgmt14.mjs --run ../mfw14 15`. Păstrează directorul de referință separat de cel de lucru. Din copia MGMT-15 rulează următoarele comenzi cu aceleași căi către directoare.

```sh
node --test tests/basic-current-mgmt10.test.mjs tests/basic-current-mgmt15.test.mjs
node scripts/audit-mgmt15.mjs --run ../mfw14 ../mfw15 > ../mfw15-results.json
node scripts/audit-mgmt15.mjs ../mfw14 ../mfw15 > ../mfw15-check.json
cmp ../mfw15-check.json docs/mgmt15-results.json
```

Scriptul verifică identitatea salvărilor S10, istoricul clasamentelor, separarea jucătorilor pe sezon și a cluburilor pe fereastră. Testul MGMT-10 acoperă acum ambele cazuri observate la trecerea în S4. În calendarul anterior este promovat automat un junior. Cu recrutarea actuală nu există un candidat eligibil în acea carieră, iar cele două locuri rămân disponibile pentru o promovare manuală și transferuri.
