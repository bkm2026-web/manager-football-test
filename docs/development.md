# Manager Football World — R25.10.3 Advanced Audit III

R25.10.3 — Advanced Audit III, candidat nepublicat. Reduce parcurgerile istoricului extern și copiile de navigare, optimizează măsurarea salvărilor, afișează dimensiunile celor trei sloturi și eliberează DOM/referințe la închiderea carierei. Formatele, codec-ul, economia și regulile sportive sunt neschimbate. 160/160 funcționale, 4/4 statice, 30/30 stări istorice, 32/32 geometrie în Chromium izolat; 20 salvări anuale identice, carieră candidat 30 sezoane. Restanțe S30: 32.567 EUR într-un singur traseu QA. HTTP localhost blocat; PWA, cota reală, Drive și dispozitive fizice nevalidate. Vezi `docs/r25-10-3-release.md` și `docs/r25-10-3-qa/`. 10/10 milestone-uri originale rămân neschimbate; fără merge/publicare fără acord explicit.

Reproducere: `npm test`, `npm run test:advanced-long`, `npm run test:browser` (fixture QA inclusă; Python Playwright + Chromium local). Vezi raportul pentru benchmark cu versiunea precedentă și reluarea până la sezonul 30.

Instrucțiunile de versiune de mai jos sunt istorice unde au fost înlocuite.

---

# R25.10.2 — Audit II

`npm test` și `npm run test:advanced-audit` pentru probele curente; `npm run test:browser` sau scriptul separat RO/EN. Vezi `docs/r25-10-2-release.md` pentru baseline, scenariile comparative și compatibilitate. `calibration:1` este marker per meci Advanced nou, nu selector de ediție. Salvările cu meci calibrat folosesc temporar `mf-r25.10.2`; nu forța restaurarea în versiunea veche. Repetă testele relevante și regenerarea cache-ului la modificări runtime. Fără publicare.

---

# R25.10.1 — audit post-Advanced

Rulează `npm test` și probele proporționale din `docs/r25-10-1-release.md`; `npm run test:browser` execută proba de audit (poate fi împărțită RO/EN cu `--language`). `npm run test:advanced-audit -- /cale/catre/MF-Football-World-R25.10-Repo-Complet.zip ROU 3` compară motorul exact anterior. Regenerarea cache după schimbări runtime: `npm run pwa:generate`. Arhivele istorice rămân separate. Nu modifica schema sau formulele economice în numele optimizării fără probe și o decizie documentată. Nu publica.

---

# R25.10 - integrare cumulativa, verificari actuale

```sh
npm test
npm run test:browser
node scripts/check-r25-10-integration-season.mjs AND 42 10 advanced
node scripts/check-r25-10-integration-season.mjs ROU 73 3 advanced
node scripts/check-r25-10-integration-season.mjs BRA 19 3 advanced
node scripts/check-r25-10-integration-season.mjs AND 42 10 basic
node scripts/check-r25-10-compatibility.mjs /cale/catre/arhive
```

Regenerarea inventarului offline: `npm run pwa:generate` dupa schimbari runtime. Probele si limitele sunt in `docs/r25-10-release.md`. Browserul necesita Playwright Python si Chromium local (optional `MF_CHROMIUM`). Cele 10 milestone-uri originale sunt implementate, fara publicare. Nu substitui verificari comerciale, pe dispozitive fizice, Drive sau calibrare economica prin aceste probe.

---

# Dezvoltare - verificari esentiale Basic actual

Valabil pentru motorul reconstruit, editia unificata `mf-r24.8.3` si versiunile care continua aceasta arhitectura. Documentatia anterioara este istorica si nu este o lista de conditii de aprobare.

## Flux curent - QA minimal

```sh
npm test
```

Pentru modificari de motor sau schimbari care pot afecta regulile si salvarea, ruleaza verificarea statica esentiala si cele 86 de teste functionale Basic. Pentru schimbari strict vizuale, foloseste controlul static si smoke UI. Pentru modificari doar in documentatie, nu relua verificarile runtime. La candidatul final, ruleaza o singura data `npm test`. Nu necesita istoricul Git, instalarea pachetelor npm sau Chromium. Node 22.16.0 este mediul verificat la aceasta livrare, nu o cerinta de aprobare. `npm run test:basic`, `test:unit` si `test:engine` sunt aceeasi suita; nu le rula consecutiv.

| Comanda | Cand se foloseste |
|---|---|
| `npm run check:static` | Patru grupe: pornirea Basic si ordinea modulelor, resurse locale actuale, sintaxa JavaScript, inventarul cache curent. Fiecare fisier este citit o singura data; fara asertiuni duplicate sau verificari ale politicilor vechi. |
| `npm test` | Pentru modificari de motor sau de salvare si pentru candidatul final: control static + 86 teste functionale actuale. |
| `npm run test:season` | Cand se schimba motorul, calendarul sau economia: un singur sezon natural al noului Basic implicit (AND, seed 2026), inclusiv transferuri, cupe si rollover. Alege tara relevanta cu `npm run test:season -- ROU`; doua sau mai multe tari doar daca schimbarea o justifica, de exemplu `npm run test:season -- AND CAN`. |
| `npm run test:browser` | Smoke UI pentru schimbari vizuale. In R24.11: fondare, previzualizare, preferinte, teme, persistenta si restaurare separata. Probele anterioare raman disponibile manual pentru modificarile relevante ale sectiunilor lor. Necesita Python Playwright si Chromium; `MF_CHROMIUM` poate indica executabilul. Nu certifica PWA pe telefon real. |
| `npm run pwa:generate` | Numai cand se modifica resurse runtime; actualizeaza inventarul de cache al aplicatiei existente. |

Proba optionala R24.10.8 (`docs/r24108-release.md`) este focalizata pe corectiile si rezumatele din patch; nu se ruleaza automat. Benchmarkul optional R24.10.7 (`docs/r24107-release.md`) este destinat numai modificarilor de performanta relevante, nu fluxului de rutina.

Nu repeta verificari deja executate pe acelasi runtime, nu insuma artificial asertiuni si nu compara automat cu arhive anterioare. Controlul cache-ului ramane o verificare statica rapida, necesara pentru pornirea versiunii actuale; nu este test PWA real. Pentru echilibrare, foloseste scenariile suplimentare doar in functie de modificarea concreta. Scriptul curent `scripts/check-r2483-long.mjs` permite cariere sintetice pe mai multe sezoane: `MFW_UNIFIED=1 node scripts/check-r2483-long.mjs /tmp/and.json AND 2026 10 calibrated active terms`. Nu este necesar un nou audit multianual la fiecare corectie de UI sau cod minor.

Nu rula automat suitele Master, Classic, Challenge, vechile simulari economice, migrarile istorice, suitele de compatibilitate cu arhive anterioare, matricele exhaustive de browser/PWA, Drive sau testele specifice vechiului motor. Fisierele si rapoartele lor raman ca istoric tehnic, nu ca obligatii curente. Lista veche de comenzi se afla in `docs/qa-archive/package-scripts-r2483.json`.

## Reguli de lucru

Pastreaza o singura editie Basic pentru carierele noi, opt teme gratuite si selectorul lor in meniul principal. Nu schimba formatul, cheile, identitatile sau progresul carierelor existente fara o decizie explicita. Nu declara teste neexecutate ca trecute. Verificarile tehnice sunt proportionale cu schimbarea, nu checklisturi suplimentare de aprobare. Cele doua puncte stabilite de proprietar raman economia/contractele AI si politica sanctiunilor. Aprobarea si publicarea raman decizia explicita a proprietarului.

Pentru R24.11.3, proba browser tintita a finantelor este `python scripts/check-r24-11-3-finance-isolated.py . /tmp/mfw-finance/browser.json`. Ruleaza numai pentru schimbari relevante ale regulilor/avertizarilor financiare; pastreaza testele compacte anterioare pentru schimbari generale de layout.

## R24.12.1 — verificări focalizate de informație

`npm run test:ui-info` verifică proiecțiile Acasă/Finanțe și Lot/Piață folosind sursa curentă și date sintetice. Nu verifică DOM, layout sau focus. `npm run test:browser` indică proba focalizată R24.12.1; raportează BLOCKED dacă executabilul lipsește. Livrarea curentă are 86 teste funcționale trecute și browser BLOCKED. Rapoartele vechi rămân istorice.


## R25.2 - Advanced Academy

`npm test` include 97 teste functionale curente (sase noi academy), plus 4 grupe statice. `npm run test:browser` executa proba academiei in Chromium local izolat; vezi `docs/r25-2-qa/`. Probele de rollover sunt incluse in suita curenta. Nu este necesara repetarea automata a testelor istorice.


## R25.3 - Training & Dynamics

`npm test` include 104 teste functionale curente (sapte noi dynamics), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.3; dovezi in `docs/r25-3-qa/`. Roadmap original de 10 etape: `docs/advanced-roadmap.md`.


## R25.4 Advanced Tactics

Plan avansat optional, roluri de camp secundare efective si jurnal de interventie live. Documentatie: `docs/r25-4-release.md`; roadmap: `docs/advanced-roadmap.md`. Verificari: `npm test`, `npm run test:browser`; regenerare cache prin `npm run pwa:generate` la modificari runtime.


## R25.5 - Advanced Match Engine

`npm test` include 118 teste functionale curente (sapte noi pentru motor), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.5; dovezi in `docs/r25-5-qa/`. Testul de sezon si probele comparate sunt incluse in suita functionala. Roadmap: `docs/advanced-roadmap.md`.

## R25.6 - Transfer & Contract System

`npm test` include 124 teste functionale curente (6 noi), plus 4 grupe statice. `npm run test:browser` executa proba focalizata R25.6; dovezi in `docs/r25-6-qa/`. Pentru rulare separata: `python3 scripts/check-r25-6-market-browser.py . /tmp/mfw-r256/browser.json --language en` (sau `ro`). Vezi `docs/r25-6-release.md` si roadmap-ul integral.


## R25.7 - Scouting Network

`npm test` include 132 teste functionale curente (opt noi pentru scouting) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.7; 210 masuratori de geometrie in Chromium local izolat, dovezi in `docs/r25-7-qa/`. Testul de sezon este inclus in suita functionala. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.

## R25.8 - Football World

`npm test` include 140 teste functionale curente (opt noi) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.8, 210 masuratori in Chromium local izolat, dovezi in `docs/r25-8-qa/`. `node scripts/check-r25-8-world-season.mjs` verifica 10 sezoane naturale AND si toate piramidele externe, numai pentru schimbari relevante de lume/persistenta. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.


## R25.9 - Club Development & Staff

`npm test` include 146 teste functionale curente (sase noi) si 4 grupe statice. `npm run test:browser` executa proba focalizata R25.9; se poate rula separat `python3 scripts/check-r25-9-club-browser.py . /tmp/mfw-r259/ro/browser.json --language ro` (sau en). Dovezi finale: 266 masuratori in doua rulari locale, `docs/r25-9-qa/`. Testul natural de sezon este inclus in suita functionala. Roadmap: `docs/advanced-roadmap.md`. Regenerare cache: `npm run pwa:generate` la modificari runtime.
