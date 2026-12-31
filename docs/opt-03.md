# OPT-03 · Exportul și recuperarea carierei

[Joacă pe Test](https://bkm2026-web.github.io/manager-football-test/?v=r25.10.36-opt03) · [Compară trei schimbări de sezon](https://bkm2026-web.github.io/manager-football-test/docs/aud-01.html#opt-03) · [Cele 18 perechi de probe](opt-03-memorie.csv)

## Ce se schimbă pentru jucător

Din meniul carierelor, **Gestionează → Exportă** produce același JSON cu întregul istoric. Dacă slotul este compact, jocul desface salvarea o singură dată. Folosește împreună textul și numărul de octeți validați. La exportul copiei anterioare verifică și conținutul carierei înainte de descărcare. Dacă salvarea curentă este deteriorată, rămâne posibil exportul brut pentru recuperare.

Pentru a verifica o copie fără să înlocuiești progresul curent, folosește **Restaurează** într-un slot liber. La importul JSON standard jocul numără o singură dată octeții UTF-8. Limita JSON de 32 MiB, verificările de integritate, confirmarea restaurării și cheile de salvare se păstrează. Nu se execută conversii sau ștergeri automate.

## Export din slot compact

Mediane înainte și după OPT-03. Pentru fiecare sezon am măsurat trei perechi în procese Node.js separate, alternând ordinea. Referința este [OPT-02](https://github.com/bkm2026-web/manager-football-test/commit/64061aba880e14a02fe11814980b7572203cd085).

| Sezon | Memorie maximă (MiB) | Timp CPU (ms) | JSON (MB) | Compact (MB) | Gzip (MB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 8 | 101 → 78 | 149 → 98 | 4,74 | 1,15 | 0,72 |
| 9 | 96 → 81 | 191 → 108 | 4,93 | 1,23 | 0,77 |
| 16 | 121 → 103 | 327 → 197 | 8,41 | 2,21 | 1,40 |
| 17 | 123 → 104 | 265 → 156 | 8,60 | 2,29 | 1,45 |
| 28 | 170 → 138 | 436 → 255 | 13,63 | 3,71 | 2,35 |
| 29 | 170 → 140 | 747 → 314 | 13,82 | 3,79 | 2,39 |

Pe Linux, Node.js 24.22.3, am citit maximul memoriei rezidente a întregului proces din `VmHWM`. Am măsurat timpul CPU al procesului de la citirea datelor din șirul compact deja disponibil până la crearea obiectului `Blob`, inclusiv. Timpii variază între rulări. Scrierea pe disc și randarea pe telefon se verifică separat. MB înseamnă 1.000.000 de octeți, MiB înseamnă 1.048.576. Gzip este o probă de import. Butonul Exportă descarcă JSON.

## Arhive și memorie temporară

Am luat trei cariere QA distincte din România. În fiecare am capturat starea de la sfârșitul sezonului și rezultatul comenzii `season`. S28 folosește regulile istorice BAL-16 și depășește 256 de cluburi externe implicate în transferuri. Comparăm fiecare carieră cu propriul sezon următor.

- La aceste trei treceri JSON crește cu 0,18–0,19 MB. În S28 → S29, istoricul ligii crește de la 1,27 la 1,32 MB, iar secțiunea `worldAdvanced` de la 4,09 la 4,24 MB. Arhiva continentală rămâne la 2,07 MB. Dimensiunile secțiunilor se măsoară independent, fără învelișul JSON al carierei.
- La prima listare a unei cariere fără rezumat, meniul poate păstra prima stare verificată pentru o singură deschidere. După expirarea celor 15 secunde, memoria JavaScript ocupată a scăzut cu aproximativ 13 MiB în S8, 25 MiB în S16 și 42 MiB în S28. În scriptul Node am declanșat funcția de expirare după verificarea duratei și am forțat colectarea memoriei înainte și după. Este o probă pe stare, repetată în coloana `preview` a celor trei rânduri din CSV.

## Integritate

Pentru fiecare dintre cele șase stări am verificat exportul, citirea JSON și gzip, restaurarea compactă și serializarea rezultatului. În fiecare carieră am revenit de la sezonul nou la cel vechi și apoi din nou la cel nou. Am comparat integral octeții exportați și am verificat celelalte două sloturi. Scriptul Node folosește un driver în memorie.

În Chromium la 844 × 390, cu rețeaua oprită după pregătirea cache-ului, am folosit IndexedDB și fișiere descărcate efectiv. Am importat S28 în format compact, am exportat cariera, am revenit la stocarea standard și am exportat copia compactă anterioară. După confirmarea recuperării, primul slot a revenit la copia compactă. Am importat JSON în slotul 2 și am repetat exportul. Toate cele trei descărcări au coincis cu originalul de 13.366.616 octeți. Proba din browser folosește cariera dinaintea meciului din AUD-01, iar tabelul folosește sfârșitul sezonului.

Într-o probă offline separată, cu trei sloturi compacte (S28, S16, S8), Chromium a raportat 30,9 MiB de memorie JavaScript folosită după prima listare, 8,8 MiB după 16,5 secunde și 7,7 MiB la reîncărcarea cu rezumate. Am cerut colectarea memoriei înaintea fiecărei citiri și am exportat separat cele trei sloturi. Toate fișierele au coincis cu originalele. Această probă măsoară memoria JavaScript din pagină. Tabelul de mai sus măsoară memoria întregului proces la export.

## Verificări automate

`npm test` a trecut cu verificările statice 4/4, fișierele motorului sincronizate, Basic 177/177 și Free 83/83. Cele nouă teste de import, export și recuperare au trecut și separat.

## Reproducere

Folosește [exporturile sintetice AUD-01](aud-01.md#reproducere), un director nou pentru stările intermediare, Linux, Python 3, Playwright și Chromium. Scriptul de pregătire folosește motorul anterior OPT-02 pentru a reproduce exact stările din acel audit.

```sh
git worktree add --detach ../opt02-base 1011b60
git worktree add --detach ../opt03-base 64061ab
node scripts/opt-02.mjs prepare ../opt02-base ../probe ../paired/ROU-1.json.gz ../extra/ROU-2.json.gz ../previous/ROU-7-projects.json.gz
node --expose-gc scripts/opt-03.cjs ../opt03-base ../probe/8-season.gz ../probe/16-season.gz ../probe/28-season.gz > ../opt03.csv
CHROMIUM=/usr/bin/chromium node scripts/opt-03-offline.cjs ../previous/ROU-7-projects.json.gz
node --test --test-isolation=none tests/basic-current-fr02-portable.test.mjs tests/free-opt03.test.mjs
npm test
```

Rămân de verificat pe dispozitive fizice memoria disponibilă, spațiul aproape plin și transferul prin Drive. Urmează [LOG-01](mfw-rpg-roadmap.md#stabilizare-înainte-de-dev-09).
