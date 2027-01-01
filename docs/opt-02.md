# OPT-02 · Simularea și salvarea carierei

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-opt02) · [Compară sezoanele](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-02) · [Cele 54 de probe](opt-02-timpi.csv)

## Ce se schimbă

La fiecare verificare a salvării, jocul grupează investițiile cluburilor după beneficiar. Înainte de o plată, caută doar investițiile clubului respectiv, în ordinea inițială, până în ziua precedentă. Refolosește atractivitatea aceluiași club doar în sezonul pentru care a fost calculată. Încasările din bilete, salariile, operațiunile, datoriile, investițiile și soldurile se verifică în continuare pentru fiecare club și fiecare lună. La o nouă validare se reconstruiesc toate aceste grupări.

În S28, tranzacțiile AI ating 413 cluburi externe. Lista de loturi reutilizabile are 256 de locuri. La verificarea transferurilor internaționale, jocul limitează câte loturi intră în această listă pe parcursul unei parcurgeri. Verifică și loturile de după limită, inclusiv identitatea fiecărui jucător. Capacitatea rămâne 256.

## Rezultate în milisecunde

Valorile sunt mediane din câte trei probe, în ordinea OPT-01 → OPT-02. O durată mai mică înseamnă o așteptare mai scurtă.

| Carieră | Meci simulat | Avans în calendar | Salvare după meci | Sezon nou |
| --- | ---: | ---: | ---: | ---: |
| S8 | 365 → 313 | 345 → 235 | 150 → 104 | 1666 → 1659 |
| S16 | 746 → 575 | 736 → 545 | 324 → 222 | 2826 → 2697 |
| S28 | 1445 → 939 | 2563 → 2223 | 604 → 396 | 5771 → 5282 |

S8 și S16 pornesc înaintea unei partide de Cupă Națională. S28 pornește înaintea unui meci de campionat. Avansul în calendar trece de la raportul meciului la următoarea dată de joc. Schimbarea de sezon pornește după ultima rundă, la comanda `season`. Timpii variază între probe, mai ales la trecerea dintre sezoane.

Am folosit Node.js 24.22.3 și sesiunea locală cu un slot JSON în memorie. Pentru fiecare acțiune, am rulat o pereche de încălzire, apoi trei perechi în ordine alternată. Am cronometrat `slot.apply`, inclusiv citirea, validarea și scrierea în memorie. Coloana de salvare măsoară separat încă o validare și serializare cu `C.pack` pe starea de după meci. Această valoare nu se adună la durata comenzii. Randarea, IndexedDB, compresia și viteza unui telefon real se măsoară separat.

Pentru fiecare dintre cele nouă situații, scriptul verifică o singură scriere, compară salvarea completă cu rezultatul motorului din 1011b60 și compară evenimentele sesiunilor. Toate rezultatele măsurate au coincis. Verificarea se referă la aceste scenarii. Cariera, formulele sportive, formatul exportului și cheile de stocare rămân neschimbate.

## Verificarea în browser

În Chromium, la 844 × 390 cu atingere simulată și la 1440 × 900, am importat pe rând cele trei cariere în profiluri izolate. Am oprit rețeaua și am ales „Simulează 1 etapă”. În toate cele șase probe, conținutul salvat în IndexedDB a coincis cu rezultatul motorului din OPT-01 atât după simulare, cât și după reîncărcare și redeschidere. Timpii din tabel sunt separați de aceste probe. Pe Android fizic durata poate fi diferită.

## Reproducere

Folosește [cele trei exporturi QA din AUD-01](aud-01.md#reproducere) și un director de probe nou. Pentru verificarea offline ai nevoie de Python 3, Playwright și Chromium. Scriptul de pregătire continuă fiecare carieră cu regulile anterioare până la trecerea dintre sezoane. Scrie doar copii de test în afara proiectului. Pentru măsurători oprește alte simulări paralele.

```sh
git worktree add --detach ../opt02-base 1011b60
node scripts/opt-02.mjs prepare ../opt02-base ../opt02-qa ../paired/ROU-1.json.gz ../extra/ROU-2.json.gz ../previous/ROU-7-projects.json.gz
node scripts/opt-02.mjs compare ../opt02-base ../opt02-qa > ../opt02-timpi.csv
CHROMIUM=/usr/bin/chromium node scripts/opt-02-offline.cjs ../opt02-base ../paired/ROU-1.json.gz ../extra/ROU-2.json.gz ../previous/ROU-7-projects.json.gz
node --test --test-isolation=none tests/free-opt02.test.mjs
npm test
```

[OPT-03](mfw-rpg-roadmap.md#stabilizare-înainte-de-dev-09) va verifica memoria, creșterea arhivelor și recuperarea carierei.
