# BAL-16 · Venituri internaționale

[Deschide jocul de Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-bal16) · [Compară opt țări](https://bkm2026-web.github.io/manager-football-test/docs/finantare-cupe.html) · [Rezultate pe sezon](finantare-cupe.csv) · [Eșantionul de referință](venituri-cupe.csv)

În **Finanțe → Operațiuni → Venituri internaționale** poți alege un sezon sau întreaga carieră. Pentru un sezon anume poți porni și din **Club → Palmares → Cupe continentale → Sursele încasărilor**. Detaliile se deschid la cerere și funcționează offline.

**Ce primește clubul?** Încasările brute includ biletele, serviciile stadionului și bonusurile de meci de la sponsori. O deplasare poate aduce zero euro. Jocul nu acordă un premiu separat pentru câștigarea unui trofeu internațional. Premiul din campionatul intern apare separat în registru.

**Ce plătește clubul?** Din costul proiectelor și al contractelor de staff la semnare scădem creditul și avansul de sponsor acordate pentru aceleași proiecte. Ratele, salariile și întreținerea sunt cheltuieli ulterioare. Procentul compară încasările cu această contribuție proprie și apare numai când contribuția este pozitivă. Toți banii intră în bugetul comun. Clubul poate să fi investit chiar înaintea primei calificări.

## Ce arată carierele

În cele 24 de cariere [BAL-13](bal-13.md), am verificat 444 de sezoane și 304 meciuri internaționale. Cele 153 de partide acasă au adus **252.588 €**, integral din bilete. Cupele continentale principale au generat 235.994 €, iar celelalte competiții internaționale au adăugat 16.594 €. Meciurile din campionat, cupa și supercupa națională sunt excluse.

### Cât acoperă încasările

Cu proiecte delegate, cluburile au încasat **53.822 €**, echivalentul a **10,8%** din cei 496.829 € plătiți din fonduri proprii. Nu au folosit credite sau avansuri la semnare. În [Andorra](https://bkm2026-web.github.io/manager-football-test/docs/finantare-cupe.html?tara=AND) proporția a fost de 32,6%. În Anglia, Brazilia, Canada și România a fost zero. În Papua Noua Guinee, serviciile stadionului au adăugat 294 € la cele 3.705 € din bilete.

| Rezultat pe 161 de sezoane | Delegare de bază | Cu proiecte delegate |
| --- | ---: | ---: |
| Meciuri internaționale (acasă) | 115 (58) | 55 (30) |
| Bilete | 97.400 € | 50.201 € |
| Servicii | 0 € | 3.621 € |
| Bonusuri de sponsor din meciuri internaționale | 0 € | 0 € |
| Premii interne, toate diviziile | 529.781 € | 499.016 € |
| Titluri D1 ale clubului fondat | 30 | 19 |
| Campioane cu sold inițial sub mediană | 42 | 42 |
| Campioane cu sold inițial maxim | 10 | 13 |
| Reveniri peste mediană în următorii cinci ani | 473 din 1.208 | 472 din 1.208 |

### Poate un club să recupereze diferența?

Da, în aceste simulări. În 945 din 2.416 observații (39,1%), clubul a trecut din jumătatea inferioară a D1 după sold în cea superioară în cel mult cinci ani. Din 322 de titluri, 84 au fost câștigate de cluburi care au început sezonul sub mediană. Doar în două sezoane, în Gibraltar și San Marino, scăderea încasărilor internaționale din soldul final al clubului fondat l-ar fi coborât sub mediana rivalilor.

**Limită importantă.** În [conturile rivalilor AI](../js/r24-market.js), încasările comerciale se bazează pe meciurile de ligă. Cele 31.878 de solduri anuale AI se explică integral fără încasări suplimentare de cupă. Avantajul încasărilor directe din cupe revine în prezent clubului managerului. Datele de mai sus nu prezic ce s-ar întâmpla dacă am introduce premii internaționale.

**Decizie pentru Test.** Păstrăm regulile actuale. Înainte de a propune premii, trebuie comparată o regulă comună pentru clubul fondat și AI pe mai multe starturi. Merită investigat separat de ce delegarea proiectelor coincide cu mai puține calificări și titluri în unele țări. O singură pereche pe țară nu stabilește cauza.

## Cum am verificat

- Cele opt perechi folosesc același start 7 din D5 și aceeași durată în fiecare țară. Delegarea de bază acoperă titularii, antrenamentul, contractele jucătorilor, transferurile și academia. A doua carieră adaugă proiectele campusului și angajările de staff. Rezultatele pot schimba numărul calificărilor. Diferența între cariere nu izolează efectul unui singur proiect.
- Cele opt cariere de bază refac o parte din cele 24. Verificăm pentru fiecare sezon divizia, locul, punctele, numărul de meciuri internaționale, terenul și încasările. În total, comparația acoperă 161 de sezoane cu fiecare profil. Duratele variază între 16 și 27 de sezoane. Totalurile acordă o pondere mai mare carierelor lungi.
- Pentru venituri identificăm meciul din registru. Pentru investiții folosim ziua sportivă a plății. În România, 899 € plătiți pentru antrenor în prima zi din S28 apar în joc la S28 și sunt excluși din comparația pe 27 de sezoane.
- Pentru fiecare sezon, [verificarea soldurilor](../scripts/bal-ledger.mjs) reconciliază registrul clubului fondat și conturile celor 99 de rivali din țară. Soldurile sunt instantanee la schimbarea sezonului, care pot include operațiuni de la începutul anului următor. Bugetul pentru transferuri depinde și de obligațiile clubului.
- În D1 comparăm soldul inițial al campioanei cu mediana celor 20 de cluburi (`lowTitle`) și cu maximul (`richTitle`, inclusiv egalități). Pentru fiecare sezon cu cinci sezoane ulterioare complete, urmărim cluburile aflate strict sub mediană (`cohort`). O revenire (`recovered`) cere ca același club să înceapă cel puțin unul dintre următoarele cinci sezoane în D1 strict peste mediana acelui an. Un club retrogradat poate reveni. Observațiile se pot repeta pentru același club.
- `crosses` indică un sold final al clubului fondat cel puțin egal cu mediana celor 19 rivali din divizia sa, care ar coborî sub ea la scăderea încasărilor internaționale ale sezonului. Este un calcul contabil cu toate celelalte sume fixe. O carieră jucată fără acești bani ar putea evolua diferit.

## Reproducere

Păstrează arhivele în afara Git. Dacă lipsesc datele de referință, regenerează mai întâi fișierele `.matches.gz` conform [BAL-13](bal-13.md).

```sh
npm run bal:cup-economy -- ../bal16-date
npm run bal:cup-economy:report -- ../bal16-date ../bal13-date docs
node --test --test-isolation=none tests/free-bal16.test.mjs
npm test
```
