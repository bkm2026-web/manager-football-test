# R18 — Onboarding & UX · candidat

**Bază:** arhiva exactă Manager-Football-World-v1.0-Beta-R16.4-Candidat.zip. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r18`. Data: 8 decembrie 2026. R18 a fost devansat la cererea proprietarului; nu declarăm R16.5 și R17 închise. Nicio publicare, commit remote sau aprobare de merge.

## Implementare

- Start: antet compact cu fallback al siglei, cariere ocupate înaintea sloturilor libere, grilă adaptivă, păstrarea numerelor de slot, acțiunilor Continue/Delete și confirmării ștergerii. Sloturile indisponibile și în curs de ștergere nu sunt confundate cu cele libere. Ajutorul și profilul rămân vizibile; catalogul informativ este secundar. Nu se activează plăți sau drepturi noi.
- Configurare rapidă opțională (Carieră liberă + Accesibil) pe primul pas; alegerea țării, clubului, managerului și confirmarea finală rămân obligatorii. Fără țară, butonul existent rămâne dezactivat. Înapoi și editarea dificultății păstrează fluxul complet. Draftul nu scrie cariera. Progres cu numele pasului, aria-valuenow și focus pe titlu la trecerea între pași.
- Primul meci: recomandări și legături către lot, sponsor (dacă lipsește) și tutorialul existent. Nu condiționează jocul de finalizarea ghidului. Se respectă ascunderea ghidului și stările live/worker; îndrumarea inițială dispare după primul meci. Nu sunt introduse efecte sportive.
- Textele noi sunt incluse în dicționarul RO/EN. Fără traducerea numelor proprii. Cheile, codec-ul, motorul, Drive, OAuth, aliasurile istorice și logica de ștergere sunt neschimbate. `js/engine.js` SHA-256 `fecf00f8bb711361d452678dea4ecde389b57e8a32a0aa6daf24ac17c808af25`.

## QA executat

| Verificare | Rezultat | Domeniu |
| --- | --- | --- |
| `npm run check:static` | PASS 299/299 | Inventar PWA, integritate, sintaxă, identificator release |
| Node 22: regresie țintită | PASS 54/54 | R18 (4 noi), global-onboarding, global-i18n, R16.2/R16.3 localizare, R16.4 responsive, mf-interface, club-hq |
| `python scripts/check-responsive.py . /tmp/mf-r18-layout.json --assert` | PASS 286/286 | Chromium izolat, rezoluții 320–1920 px, ambele limbi, rute, teme, probe Master/live; zero abateri geometrice urmărite, zero erori JS observate |
| `npm run test:onboarding:browser` | PASS 8/8 grupuri | Clickuri reale, seed 2917, carieră sintetică existentă și una nouă în Canada, schimbare RO/EN, confirmare, primul meci simulat, anulare |

Proba de onboarding verifică deschiderea carierei existente din slotul 2, confirmarea ștergerii fără executarea ștergerii, ordinea sloturilor, configurarea rapidă, revenirea și editarea dificultății, alegerea țării și fondarea, conservarea numelui la comutarea limbii, lipsa unei cariere înaintea confirmării, rutele ghidului, simularea primului meci și păstrarea datelor sintetice din celălalt slot. Parcursul standard și anularea au fost exercitate separat. Datele sunt sintetice și stocarea simulată; nu sunt datele proprietarului.

Prima execuție a testului prin clickuri a trecut 7 grupuri, apoi a întâlnit restricția `History.replaceState` la originea `about:blank` când fixture-ul încerca să șteargă hash-ul. Proba de anulare a fost mutată înainte de navigarea cu hash; aserțiunile nu au fost relaxate. Ultima execuție a trecut. Încărcarea izolată a scripturilor nu reproduce ordinea inițializării din pagina servită; selectorul limbii este sincronizat explicit. Capturile folosesc iconul și CSS-ul livrate; testele nu validează instalarea sau service worker-ul real.

## Limite și acceptare

- Nu s-au rulat `npm test` integral, Node 24, migrările istorice Git, Master integral sau simulările 10/25 sezoane. Nu este versiune stabilă aprobată. Nu confunda probele izolate cu testarea Android fizic și Drive real.
- Proprietarul confirmase anterior instalarea și funcționarea PWA pe mobil și sincronizarea Drive. Actualizarea, offline real, restaurarea și conflictul între dispozitive rămân de confirmat.
- Ținta R18 de 80% dintre 8–12 testeri noi ajunși la primul meci în maximum cinci minute fără ajutor **nu a fost măsurată**. Recomandat: teste observate, cu și fără configurare rapidă, carieră existentă și club fondat. Măsoară timpi, abandon, reveniri și confuzii; nu presupune reducerea timpului doar din numărul de pași.
- Înainte de update, exportă carierele importante, păstrează datele browserului și folosește un slot sintetic pentru verificări. Vezi `HANDOVER.md`, `docs/roadmap.md`. Următoarele priorități: R16.5, gate R17, validare utilizatori R18, R19 performanță și arhitectură, R20 calibrare pe baza datelor.
