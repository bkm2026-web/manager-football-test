# DEV-04 · MFW RPG Campus · Stadion

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-dev04) · [Roadmap MFW RPG](mfw-rpg-roadmap.md)

În cariera clubului fondat, deschide **Acasă → Campus și stadion → Stadion**. Dacă o recomandare deschide direct altă clădire, apasă **Înapoi** pentru hartă. Pe telefon ține ecranul orizontal.

## Ce poți face

- **Tribune** arată ocuparea estimată, locurile pentru public și parteneri, locurile libere și efectul asupra încasărilor. Selectează o variantă pentru a o compara cu cea activă. Modificarea se aplică după confirmare.
- **Extindere** arată capacitatea după recepție și cum s-ar schimba veniturile și întreținerea. Poți comanda lucrarea, urmări proiectul, finaliza sau reduce capacitatea în condițiile existente. După 8.000 de locuri, extinderile adaugă câte 4.000 până la 100.000.
- **Servicii** arată investiția, termenul, încasările la meciurile de acasă și întreținerea. Un singur proiect de infrastructură poate fi în lucru. Serviciile aduc încasări după recepție și deservesc cel mult 500 de spectatori pe meci. Poți vedea și ce ai pierde sau economisi dacă le-ai închide.
- **Detalii și calcule** explică estimarea și separă încasările efective din sezon de scenariul afișat. Desenul este orientativ. Numerele provin din cariera ta.

## Locurile pentru parteneri

Am ales pentru Test trei variante. Aceste valori sunt parametri de joc și pot fi recalibrate.

| Opțiune | 500 de locuri | 2.000 de locuri | 8.000 de locuri |
| --- | ---: | ---: | ---: |
| 0% · implicit | 0 | 0 | 0 |
| 2% | 10 | 40 | 100 |
| 5% | 25 | 100 | 100 |

Partenerii cumpără în bloc locurile rezervate la fiecare meci acasă, inclusiv în cupe. Numărul se recalculează după schimbarea capacității și are plafonul de 100. La stadioanele de cel puțin 5.000 de locuri, cele două procente ating același plafon. Jocul tratează rezervarea ca vânzare de bilete, separat de contractul principal de sponsorizare.

Pe un stadion de 500 de locuri cu cerere de 250, la 5% vin 250 de suporteri și 25 de parteneri. Dacă cererea este de 500, intră 475 de suporteri și 25 de parteneri. În al doilea caz încasarea din bilete scade. Motorul folosește tariful mediu al meciului înainte de reducerea pentru parteneri. Din încasarea normală scade jumătate din valoarea medie a locurilor rezervate, rotunjită la moneda de bază. Serviciile și bonusul de audiență, când sunt active, folosesc asistența totală.

Procentul se păstrează până la o nouă decizie. Revenirea la 0% eliberează locurile pentru următoarele partide. Încasările meciurilor jucate rămân neschimbate.

## Cum citești estimarea

Netul stadionului pentru un sezon complet este venitul mediu estimat din bilete și servicii înmulțit cu meciurile de campionat de acasă, minus întreținerea stadionului și serviciilor la scadențele din sezon. Într-o divizie de 20 de echipe sunt 19 meciuri acasă. Cererea rămâne constantă în scenariu. Cupele, bonusurile de meci, sponsorii și plata inițială a lucrării se urmăresc separat. Diferența colorată compară scenariul cu situația actuală. Durata de amortizare se calculează numai pentru o diferență pozitivă. Meciurile reale pot avea o cerere diferită.

## Compatibilitate

Funcția se aplică stadionului clubului fondat în carierele cu economie globală, proiecte și trei niveluri de infrastructură. Restul carierelor păstrează comenzile existente. Vizualizarea nu face comenzi. Nu se schimbă cheile de salvare sau configurația Drive.

**Exportă o copie înainte de prima rezervare** dacă dorești să păstrezi accesul dintr-o versiune mai veche. Prima confirmare adaugă în jurnal evenimentul `partners` versiunea 1. Versiunile mai vechi nu recunosc acel eveniment, inclusiv după revenirea la 0%.

[Interfață](../js/mfw-stadium.js) · [Club și bilete](../js/r24-club.js) · [Prognoză](../js/r24-finance.js) · [Teste DEV-04](../tests/free-dev04.test.mjs)

## Comparație într-o carieră din România

Am reluat primul sezon din D5 cu aceeași inițializare (`newCareer(7)` din [bal-lib](../scripts/bal-lib.mjs)). În fiecare parcurs am comandat serviciile înainte de prima etapă și le-am finalizat la prima ocazie. Am ales un singur procent pentru întreg sezonul. Am avansat cu `nextAction` și am reîncărcat salvarea la fiecare 12 comenzi, până în sezonul doi.

| Procent rezervat | Bilete | Servicii | Încasări cumulate |
| --- | ---: | ---: | ---: |
| 0% | 11.668 € | 1.319 € | 12.987 € |
| 2% | 11.883 € | 1.368 € | 13.251 € |
| 5% | 12.217 € | 1.438 € | 13.655 € |

Sumele reprezintă încasări brute pentru 19 meciuri de campionat acasă și două de cupă acasă. În acest exemplu erau locuri disponibile. La un stadion plin, reducerea scade încasările din bilete. Rezervarea nu garantează profit.

Am verificat pentru fiecare meci de acasă că există o singură încasare din bilete și că suma din registru coincide cu cea recalculată la citirea istoricului. În sezonul doi, revenirea la 0% a păstrat toate sumele anterioare. Separat, fără opțiunea nouă, am obținut salvări identice la nivel de octet cu DEV-03 pentru inițializările 7 și 42 după 8 și respectiv 4 comenzi.

## Regresie și balans

`npm run bal:depth:quick` a comparat DEV-03 (`18a1f6f`) cu DEV-04 fără rezervări. Rezultatele raportate sunt identice pentru 15 variante pe patru cariere, la început și la maturitate. Ambele rulări ating 3 din 5 ținte orientative BAL-02.

| Indicator | Înainte | După |
| --- | ---: | ---: |
| Avantajul celei mai bune alegeri fixe (4-5-1) | +7,8 puncte | +7,8 puncte |
| Alegeri fixe sub −8 puncte | 0 | 0 |
| Adaptarea la adversar față de cea mai bună alegere fixă | +11,9 puncte | +11,9 puncte |
| Mentalități care câștigă într-un context | Atac și apărare | Atac și apărare |
| Prim 11 slab față de bază | −26,4 puncte | −26,4 puncte |

Rămân de analizat avantajul formației 4-5-1 peste ținta de +3 și lipsa unui context câștigător pentru mentalitatea echilibrată.

`node --test --test-isolation=none tests/free-dev04.test.mjs` a trecut șase scenarii dedicate. În Chromium am verificat rezervări, comenzi, anulare, navigare și reîncărcare la 844 × 390 și 1440 × 900 în română, la 640 × 360 și 1280 × 720 în engleză. În antet am separat acțiunile contextuale de butonul Înapoi. Am reluat verificările pentru ferestre mici, personal medical și serviciile stadionului.

Verificarea finală cu `npm test` a trecut 4 din 4 controale statice, verificarea motorului, 177 de teste Basic și 63 de teste Free.
