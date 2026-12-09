# R24.8.3 — Verificări esențiale pentru Basic unificat

Candidat nepublicat; revizie exclusiv QA și documentație. Baza exactă este `MF-Football-World-R24.8.3-Candidat.zip`, SHA-256 `dd67da1c096ccc17410b458294decf7caffaa90dd20f336da9090ec4ea8ec2ae`.

## Decizie de implementare

Fluxul obișnuit de dezvoltare rulează numai verificările necesare codului și motorului reconstruit. Nu mai impune suitele moștenite din motorul clasic, Master, Challenge, migrările istorice, comparațiile obligatorii cu arhivele anterioare, audituri economice ale vechilor modele, matrice exhaustive de browser/PWA sau verificări Drive. Ele rămân ca istoric tehnic, fără să fie invocate de `npm test` sau de workflow-ul de PR. Nu se șterg rapoartele și nu se schimbă retrospectiv rezultate de test.

## Flux activ

| Verificare | Acoperire și utilizare |
|---|---|
| `npm test` | Sintaxă, legături și resurse runtime; meci, carieră, lot, înscrieri, management, finanțe, contracte și salarii AI, sancțiuni, salvare/restaurare, teme, limbă și monedă. |
| `npm run test:season` | Numai pentru schimbări relevante ale motorului, calendarului sau economiei; sezoane naturale ale noului Basic. |
| `npm run test:browser` | Numai pentru schimbări ale interfeței; smoke test RO/EN la 390 și 1440 px, fondare, navigare, teme, contracte, sancțiuni, reluare meci și stocare compactă. |
| `npm run pwa:generate` | La schimbarea resurselor runtime; regenerare inventar cache, nu test PWA real. |

`test:unit` și `test:engine` sunt aliasuri pentru `test:basic`; nu se rulează de trei ori. `npm test` nu necesită Git, Playwright sau instalarea dependențelor npm. Comenzile istorice au fost arhivate în `docs/qa-archive/package-scripts-r2483.json`. Testele și scripturile istorice rămân în locațiile originale pentru referință; nu se folosește `node --test` fără selecția suitei curente. Numărul comenzilor npm active scade de la 95 la 8, inclusiv aliasuri. Workflow-ul de PR rulează numai `npm test`; nu a fost rulat în GitHub și nu s-au modificat reguli de branch protection sau alte setări externe.

Testele noi reutilizează probe utile pentru modulele încă active și folosesc ediția Basic unificată, cu contracte AI și toate extensiile active. Sunt păstrate și verificările restrânse care protejează carierele actuale existente; nu se rulează migrări istorice. Sintaxa modulelor comune/vechi care sunt încă încărcate de pagina actuală și inventarul resurselor rămân verificate, deoarece pot bloca pornirea aplicației.

## Probe executate în această revizie

| Probă | Rezultat |
|---|---|
| Verificări statice | 413/413 PASS (asertiuni individuale asupra resurselor și sintaxei, nu simulări) |
| Suită funcțională curentă | 55/55 PASS, zero eșecuri sau teste sărite; în locul regresiei țintite anterioare de 333 teste |
| Sezoane naturale AND/CAN | 2/2 PASS; 194 comenzi și 32 restaurări la minutul 15; seed 2026, management activ |
| Chromium izolat | 7/7 PASS, zero erori de pagină |
| Integritate runtime | 72 fișiere runtime/surse identice byte cu baza; nicio eliminare din arhiva de bază |

Rapoarte: `docs/r2483-qa-essential/`. Teste efectuate cu Node 22.16.0 și Chromium izolat cu stocare sintetică. Nu s-au rulat audituri multianuale suplimentare, migrări istorice sau teste de dispozitiv/Drive/PWA real. Aceasta este simplificarea fluxului de QA, nu o validare nouă integrală a tuturor mecanismelor sau o garanție de echilibru universal.

Motorul, interfața, cele opt teme, salvările, regulile jocului și identificatorul de build R24.8.3 sunt neschimbate. Nu se adaugă condiții de aprobare: rămân exclusiv economia și contractele AI, respectiv politica sancțiunilor, conform `docs/r2483-acceptance.md`. Ambele au implementare și dovezi din R24.8.3, iar acceptarea aparține proprietarului. Nicio publicare.
