# AEII-02A — RAPORT / planner experimental (design & QA)

Status: DESIGN EXECUTABLE / verificat izolat, CI complet PENDING; integrare runtime și acceptare milestone OPEN.

Repository: bkm2026-web/manager-football-test; ramură advanced-evolution-ii; bază c60bc4f16ae82081a6b2a2c02a191708bdbc6b0b. Baza Test: 3786990485dad095a5a1e379dee6ce1657613abf, nemodificată.
Dovezi baseline: https://github.com/bkm2026-web/manager-football-test/actions/runs/49003686921.

## Implementare
- `scripts/lib/aeii02-planner.mjs`: funcție pură planSeason({season,leagueKey,clubs,worldEdition,domesticSuper}). Nu este în inventarul PWA și nu este apelată de aplicație. Parametrii worldEdition/domesticSuper provin ulterior din mecanicile autoritare, nu din decizii proprii ale plannerului.
- Folosește numărul de runde double round robin existent: 2*(clubs+clubs%2-1). O fereastră poate conține bye, fără rezultat artificial. Toate sloturile sunt reserved, fixture/result null; tip continental comun cu alternativele elite/federation/horizon/regional. ID stabil per sezon și rundă, dependențe de ferestre rezolvate (inclusiv eliminare sau neparticipare), nu rezultate fabricate.
- Ziua 1 supercupa rezervată dacă se aplică; liga începe ziua 6. National 3, continental 7, super 1 intercalate după procentajele propuse 12,20,28,34,42,50,58,66,74,82,90 din rundele ligii. Intercontinental 3 și Club World 7 (în ediția mondială) după liga completă. Rezervă ferestrele, nu schimbă calificările.
- Gap minim 3, preferință 7 între etape fără cupă, 3 după ligă înaintea cupei, 4 pentru alte ferestre. Alocă zilele suplimentare proporțional, determinist, până la ziua 365. Dacă minimul nu încape, aruncă calendarCapacity; input invalid calendarInput.
- Planul este exclusiv pentru o divizie activă și ferestre comune de competiții, nu calendarul tuturor cluburilor lumii. Nu dovedește că actuala orchestrare poate întrerupe/reporni cupe sau simula echitabil AI. Zilele de deplasare, fiziologia, amânări, scadențele și ceasul persistent nu sunt implementate aici.

## Verificări efective
Sursa catalogului: js/r23-catalog.js din baza de mai sus, 79 țări, 174 divizii, cluburi de catalog 8–36; maximum 37 cu fondator.
Aceeași funcție serializată în blob-ul de cod a fost executată în V8 direct împotriva catalogului recuperat prin GitHub. Aceeași funcție verifyPlan este inclusă în testul Node.
| Control | Rezultat |
|---|---:|
| Divizii × fondator/no founder × normal/world × super/no super | 1392/1392 |
| Ferestre rezervate verificate | 66496 |
| Gap minim | 3 zile |
| Ultima zi minimă/maximă | 108/365 |
| Configurații care ating ziua 365 | 36 |
| Număr maxim cluburi | 37 |
| Input invalid sau imposibil respins | 7/7 |

În toate cazurile: număr și ordine runde, cup windows 14/21, ID-uri unice, referințe către dependențe anterioare, zile absolute/relative valide, gap minim, intercalare, determinism, fără mutație input și fără rezultate fictive.
Testele Node adăugate au patru cazuri: matricea, respingerea input, ID-uri distincte între sezoane, verificarea byte-identică a fixture-ului S10 și calendarului existent. Ultimul test necesită checkout și runtime real; nu a fost rulat în V8 și nu se declară PASS înainte de CI.

## Reproducere
```sh
node --test tests/basic-current-aeii02-planner.test.mjs
npm test
npm run test:aeii-baseline
```
Suita basic-current include automat fișierul nou. GitHub Actions va verifica runtime-ul identic cu HF6. Rezultatele trebuie consemnate pentru commitul efectiv.

## NEXT
1. Finalizează census și acceptarea AEII-01; nu confunda rezultatele de desktop cu Android. Arhiva autentică .34 (SHA-256 documentat în istoricul de predare) încă lipsește.
2. După acceptare, finalizează 02A contractul de planner; stabilește politica datelor cu owner dacă apare necesitatea schimbării procentelor. Leagă-l de sursa unică r24-calendar.js, cu date istorice legacy și marker explicit la rollover.
3. AEII-02B/C: ceas independent și cup state. Verifică prerechizitele din r23-career.js (nationalWinner, continentalBerths, globalPrerequisites, globalNext, sealGlobalBackground). Orchestrarea actuală permite cupe după league complete; planul singur NU este implementare a competițiilor intercalate.
4. AEII-02D/E: domenii dependente, UI, migrare, replay, natural S10/S25/S50, native și final acceptance. Nu modifica motorul, economia sau salvările fără probe.

## Confirmare CI
Run 49004397119, job 150728425419, commit 7cd2c453243625be10a638894380da06d6fc33f8: 4/4 teste AEII-02A PASS, inclusiv fixture S10 și calendar existent neschimbat; suita cumulativă Node 305/305, static 4/4, Worker VM 11/11. Matricea 1392/1392, 66496 ferestre, gap minim 3 și final maxim 365 confirmate în Node. Acesta este PASS al plannerului izolat, nu al integrării sportive sau milestone-ului complet.
