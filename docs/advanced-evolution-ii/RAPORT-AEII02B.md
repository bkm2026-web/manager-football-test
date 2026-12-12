# AEII-02B — RAPORT / Sporting Clock experimental

Status: DESIGN EXECUTABLE, verificat izolat V8; integrare, CI Node nou și acceptarea completă OPEN. Nicio activare în aplicație.

Bază: 7cd2c453243625be10a638894380da06d6fc33f8; ramură advanced-evolution-ii; Test rămâne la 3786990485dad095a5a1e379dee6ce1657613abf (HOTFIX6). Planner 02A a trecut 4/4 în CI 49004397119 (Node 305/305).

## Contract executabil
- `scripts/lib/aeii02-clock.mjs`: createClock(input), clockView(input,state), applyClock(input,state,command). Depinde de planSeason din 02A, fără duplicarea plannerului.
- State QA: version, planKey (versiune și parametrii planului), day absolut, cursor al prefixului de ferestre confirmate, revision. Nu este schema finală a salvării. Ziua inițială este limita de dinaintea sezonului; 365 de evenimente day.opened pentru sezonul întreg.
- advance(targetDay,expectedRevision): oprire la prima fereastră nerezolvată, inclusiv dacă se cere salt până la final; emitere day.opened ordonat și window.due. Dacă nu se avansează, nu emite evenimente și nu schimbă revizia.
- acknowledge(windowId,disposition,sourceRef,expectedRevision): numai fereastra exactă aflată la ziua curentă; disposition played/bye/not-applicable; referință nenulă, maxim 256 caractere. Nu adjudecă meciuri, nu confirmă proveniența referinței (responsabilitatea adaptorului autoritar) și nu execută efecte de domeniu. Nu permite duplicarea unei confirmări pentru slotul deja consumat. Identitatea evenimentului este stabilă în cadrul planului/carieră; va fi namespaced la integrare.
- Planul se reconstruiește și se validează shape-ul stării, planKey, ziua, cursorul și revizia. Nu acceptă regresul datei, ieșirea din sezon, rezolvarea anticipată, comenzi stale sau plan incompatibil. Aceste verificări nu dovedesc autenticitatea istoricului dacă un actor rescrie toată starea; validarea de carieră și persistența autoritară rămân obligatorii.
- Funcțiile sunt pure. Nu scriu localStorage, IndexedDB, economie, rezultate sau salvări. Comenzile nu devin live doar fiindcă testele trec. Cazurile de test folosesc referințe QA, nu rezultate reale.

## Verificări efective
Funcția planSeason a fost verificată ca text exact față de fișierul GitHub din HEAD. Reducerul și funcțiile test au fost executate în V8 înainte de serializarea acelorași funcții în blob-uri. Testele compara două avansuri (1 zi și până la ziua 365), în aceleași 12 combinații: 9/17/37 cluburi × normal/world × cu/fără supercupă.

| Control | Rezultat |
|---|---:|
| Variante de sezon, pereche daily/bulk | 12/12 |
| Tranziții simulate total în ambele variante | 6548 |
| Ferestre confirmate per total un parcurs din fiecare variantă | 720 |
| Evenimente distincte per plan, sumă pe cele 12 variante | 5820 |
| Zile deschise per sezon | 365 |
| Ordine, stabilitate ID, identitate facts daily/bulk | PASS |
| Replay determinist din JSON și lipsă mutație input | PASS |
| Refuz stale/duplicate, salt peste fereastră, dată invalidă, shape invalid | PASS |

Numărul de evenimente include day.opened, window.due și window.acknowledged, nu meciuri efectiv jucate. Nu însumează evenimentele duplicate din a doua execuție de comparație. Testele Node noi (2 cazuri) sunt încă PENDING la acest checkpoint; suita basic-current le preia automat.

## Reproducere
```sh
node --test tests/basic-current-aeii02-planner.test.mjs tests/basic-current-aeii02-clock.test.mjs
npm test
npm run test:aeii-baseline
```

## NEXT
- Continuă auditul real și acceptarea AEII-01. Android, .34 autentic și gate semantic rămân OPEN.
- 02C: proiectează adaptorul pentru ferestre reale, inclusiv cupa suspendată între runde și tablourile paralele; verifică cine produce referința autoritară și regula de finalizare/not-applicable. Nu admite arbitrar acknowledge din UI.
- 02D: un singur orchestrator sportiv și o tranzacție CAS care persistă rezultatul, efectele și starea ceasului; diferențiază deduplicarea logică din reducer de exactly-once persistent. Teste de retry/restore/reload și efecte economice reale.
- 02E: migrare numai la rollover și reguli istorice intacte; runtime nou, UI și PWA doar după acceptarea dependențelor. Nu se declară release sau GO producție.
