# DEV-03 · MFW RPG Campus

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev03) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

## Cum compari proiectele

1. În cariera clubului fondat, intră în **Acasă → Campus și stadion**. Pe telefon ține ecranul orizontal.
2. Apasă **Impact în lot**. Butonul este pe hartă, în paginile clădirilor și în lista de proiecte. Dacă jocul îți deschide direct o clădire recomandată, poți porni de acolo.
3. Alege **Academie**, **Antrenament** sau **Centru medical**. Vezi valorile actuale și cele de după finalizare. Apasă **?** pentru explicații și jucătorii din lotul tău.
4. Folosește **Previzualizează nivelul următor** pentru a compara desenele celor trei clădiri. Fiecare ilustrează separat următoarea investiție posibilă. Previzualizarea nu face comenzi.
5. **Vezi clădirea** deschide pagina în care poți verifica și confirma costul. După plată, **Vezi proiectul** duce la lucrarea în curs. La termen, verifică finalizarea în registrul de proiecte.

## Ce se schimbă pentru jucători

| Clădire | Ce poți compara | Ce înseamnă pentru carieră |
| --- | --- | --- |
| Academie | Bonus de potențial la selecție, experiență U20 când este disponibilă, număr de juniori, locuri estimate și absolvenți aflați la seniori | Noua generație primește bonusul de potențial în limita a 95. Locurile estimate se pot schimba dacă promovezi juniori. |
| Antrenament | Puncte suplimentare la 10 zile eligibile și jucători cu un plafon sezonier mai mare | Lista arată cine e sănătos și poate progresa la atributul ales. Programul ședințelor și limitele individuale influențează progresul real. |
| Centru medical | Durata unor accidentări noi, cu același personal, și zilele rămase pentru jucătorii accidentați | Comparația folosește exemple de 14 zile și, când motorul le oferă, 28 de zile. Data revenirii unui jucător deja accidentat se păstrează. |

Toate costurile sunt cele ale clubului din cariera deschisă. Perioada este măsurată în zile sportive. O lucrare deja plătită afișează suma achitată, progresul și timpul rămas. Întreținerea suplimentară se aplică după finalizare. Dacă alt proiect ocupă locul de infrastructură, poți compara în continuare opțiunile.

## Compatibilitate și verificare

[Comparația](../js/mfw-campus-impact.js) citește ofertele, contractele și beneficiile furnizate de joc. Funcționează pe campusul cu proiecte și trei niveluri vizibile, în română și engleză. Carierele fără acest sistem și cluburile preluate prin angajare își păstrează interfața. Harta, regulile de plată, delegarea și salvările rămân cele existente.

[Testele DEV-03](../tests/free-dev03.test.mjs) verifică ofertele în două țări, salvarea, accidentările, plafoanele individuale, achitarea, recepția și nivelul maxim. Pentru regresie rulează `node --test --test-isolation=none tests/free-dev03.test.mjs` și `npm test`.

DEV-04 va trata separat stadionul, serviciile, locurile pentru parteneri, încasările și întreținerea.

## Verificări la publicarea pe Test

- `npm test` a trecut cele patru verificări statice, verificarea motorului, 177 de teste Basic și 62 de teste Free.
- `node --test --test-isolation=none tests/free-dev03.test.mjs` a trecut cele patru scenarii dedicate.
- În Chromium am verificat previzualizarea, explicațiile, navigarea, comanda și urmărirea lucrării în română la 844 × 390 și 1440 × 900, apoi în engleză la 640 × 360 și 1280 × 720. Am verificat și reîncărcarea proiectului în cariere din România și Canada la primele două dimensiuni.
