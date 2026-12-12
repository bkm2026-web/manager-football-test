# AEII-01 — Architecture & Release Baseline: contracte de domeniu

Bază de runtime: Test @ 3786990485dad095a5a1e379dee6ce1657613abf. Ramură de lucru: advanced-evolution-ii. Identificator runtime: 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6.

## Inventar verificat în surse

| Domeniu | Sursă autoritară și interfață existentă | Contract pentru evoluție |
|---|---|---|
| Orchestrare | js/r23-career.js: createCurrent, prepareCurrent, commandCurrent, validate, pack/unpack | Un singur agregat de carieră, o revizie per comandă confirmată; adoptare la limite sigure, fără rescrierea meciurilor istorice. |
| Comenzi și autoritate | js/r24-core.js: domains, intent, executeCurrent, query, snapshotReader | Un domeniu per tip de comandă; verificare worldId, mandat, expectedRevision; citiri detașate, fără efecte laterale. |
| Sesiune | js/r24-local-session.js: forCurrentSlot, submit, apply | CAS pe bytes; retry idempotent pentru ultima comandă în sesiune. Receipts în memorie NU asigură deduplicare persistentă după restart. |
| Timp sportiv | js/r24-calendar.js: clock, calendar, leagueDay, cupDate, settle, registration | Zile absolute, sezon 365 zile, ferestre actuale după ligă; AEII-02 va defini cronologia intercalată și avansul unic. Nicio mutație la consultare. |
| Competiții | js/r24-competition.js + r23-career.js | Rezultate/tablouri și calificări din sursele canonice; menținere istoric și ID club/meci. |
| Motor sportiv | js/r23-match.js: create, advance, coach, score, stats | Un singur motor unificat pentru meciurile noi complet simulate; fără duplicare de RNG sau rezultate. |
| Finanțe | js/r24-finance.js: advance, validate, gate, view, outlook | finance.balance = openingCash + suma entries; ID unic, zi ordonată, sold nenegativ; throughDay = calendar.clock.day. Obligațiile folosesc registrul actual. |
| Lot și contracte | js/r24-squad.js: command, renew-contract, bill, advance, validate | Salarii/expirări existente și reguli de înregistrare; nu crea un al doilea tabel de contracte fără migrare/reconciliere. |
| Club | js/r24-club.js: clubBasic, command, advance, finance, view | Investiții, staff, sponsori și proiecte deja existente; efecte financiare validate în registru. |
| Piață și AI | js/r24-market.js: command, evolutionCommand, confirmEvolution, advanceAccounts, syncContracts | Proprietate unică, transfer atomic, termene, scouting și conturi AI; fără plăți paralele. |
| Portabilitate | js/r24-save-codec.js, js/r23-slots.js | Codec lossless/format sportiv separat de stocare; trei sloturi, export portabil, backup anterior. |
| Persistență | js/r25-career-storage.js: create, nativeDriver, perform, recover | Confirmare IDB înainte de publicare UI, fail closed, CAS și recuperare verificată. |

## Reguli de proiectare pentru AEII-02 și AEII-03

Acestea sunt specificații, nu mecanici noi implementate.
- Definește o cheie stabilă per eveniment calendaristic și per efect financiar, independentă de numărul de click-uri și de timestamp-ul real. Identitatea trebuie să includă sursa, ziua/ediția și entitatea afectată. Nu folosi commandId de sesiune drept unic mecanism persistent.
- Un singur punct de avans; planificare, disponibilitate, decontare și rezultate trebuie să folosească aceeași zi sportivă. Ordinea exactă a evenimentelor simultane trebuie stabilită și testată înainte de schimbarea runtime.
- Contractele și proiectele consumă buget real și produc obligații datate. Fiecare efect economic se reconciliază cu finance.entries sau contul AI autoritar existent, fără registru paralel.
- Planifică migrarea prin marker de reguli la rollover, în formatul deja versionat. Nu schimba schema IDB doar pentru extinderea sportivă. Importul/exportul și rollback-ul prin profil separat rămân obligatorii.
- Conservă instrumentarea existentă. Datele viitoare pentru analiză au proveniență și granularitate explicită; arhiva agregată nu trebuie să inventeze evenimente detaliate.
- Înainte de schimbări de volum, măsoară S10/S25/S50: bytes portabili și comprimați, timp decode/validate, timp query și avans, memorie și fluiditate. Pragurile fizice se stabilesc cu owner pe hardware reprezentativ, nu se declară pe baza simulării.

## Acceptance

Nicio schimbare runtime în acest checkpoint. Nu se declară GO doar pentru trecerea CI. Verificarea fizică Android/HTTPS A01–A12 și auditul real al tuturor subpaginilor rămân criterii obligatorii. Defectele cunoscute ale filtrului semantic (media decorativă, buton dezactivat) sunt OPEN; matricea UI nouă semnalează pagini suspecte, nu certifică utilitatea lor și nu șterge conținut. Revizuirea fiecărei destinații explicit create rămâne manuală/funcțională.
