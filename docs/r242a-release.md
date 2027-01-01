# R24.2A — MFW Basic Foundation / Career Core

**Complete management. Simple gameplay. Endless ambition.**

Data: 9 decembrie 2026. Candidat local, nepublicat. Baza exacta: `MF-Football-World-R24.1.3-Candidat.zip`, SHA-256 `48106f1d664358538bd545f82121bf7ec6549345f23f9da7af849bca0cf4353d`. Build: `3.1-seven-worlds-rc8-master-integration-r11-3-r24.2a`. Specificatia aprobata in discutia de produs: MFW Basic 1.0, Audit 1.1 si Multiplayer 1.2; cele sase documente sunt pastrate in `docs/mfw-basic-*.md`.

## 1. Ce livreaza incrementul

Primul pas al fundatiei, nu lansarea Basic completa. Cele cinci domenii au aceeasi interfata de comanda/query si o singura cale de commit. Interfata actuala foloseste efectiv noua cale pentru actiunile sportive. Nu schimbam rezultate, formule, regulamente, bugete, loturi, chei sau formatul carierei. Nu adaugam module goale care pretind functionalitati avansate. Niciun server, cont sau serviciu online obligatoriu.

```
Match / Squad / Market / Competition / Club (UI actual)
                    |
          MFWLocalSession.forSlot(adapter, id)
          apply / submit / view / readView
                    |
          MFWCore: protocol 1, scope, revision
          execute / query / clock / facts
                    |
        r23-career.js + r23-match.js + catalog
       (regulile existente, API si bytes intacte)
                    |
           r23-slots.js / stocare locala
```

Interfata mai foloseste direct starea locala pentru componentele detaliate istorice. Query-urile noi sunt folosite la Match live, Squad, Market, Competition si Club. Inlocuirea progresiva a regulilor monolitice interne se face cand implementam fiecare mecanism Basic; nu este deja finalizata. O singura sursa pentru fiecare valoare, fara dublarea calculelor existente.

## 2. Contractele implementate

- `js/r24-core.js` este headless (CommonJS si browser-global, fara DOM, storage, retea sau ceas real). `domains` clasifica toate comenzile existente: Match, Market, Competition; Squad si Club au read models, dar nu au inca actiuni sportive/financiare independente. Fondarea, restore, restart, delete apartin ciclului de viata al sesiunii.
- `intent(worldId, revision, commandId, action)` -> `{protocol,worldId,expectedRevision,commandId,type,payload}`. `execute(state,intent,trustedContext)` -> `{nextState,facts}` sau eroare. Motorul existent ramane sursa validarii sportive. `commandDomain` refuza comenzi necunoscute. `query(state,{worldId,view},context)` -> date detasate; modificarile rezultatului nu ating cariera.
- `authority(worldId,mandates)` separa actorul de club. In cariera locala exista doar mandatul fondatorului, `manager:founder` -> `r23:club`. `local:slot:1/2/3` este namespace local al adaptorului, nu ID global permanent, nici cont. Identitatile istorice nu se rescriu. Importul in alt slot primeste alt scope; restartul/delete refolosesc slotul. Un worldId persistent per lume si mandate multi-club autoritare necesita migrare ulterioara explicita. Nu exista autentificare online.
- `ref(worldId,kind,id)` reprezinta identitati scoped. `clock` furnizeaza sezon, competitie, index de runda, faza, minut si referinta de meci. Referinta determinista e compusa din sezon, competitie, runda si cele doua ID-uri de club, fara schimbarea rezultatelor persistate. La pauza de etapa nu inventam fixture. Acesta e un read model al timpului existent, nu un calendar nou de date/scadente, eligibilitate sau programare simultana.
- Faptele tranzitiei: `command.applied`, `fixture.finalized` (rezultatele reale adaugate in runda, inclusiv cele AI deja calculate), `market.recruited` (jucator intrat/iesit, cost, runda, sursa veche sau fereastra), `season.started`. Faptele sunt returnate, nu constituie jurnal persistent, inbox, contabilitate sau event sourcing. Nu declanseaza efecte suplimentare.
- `js/r24-local-session.js`: un singur traseu de scriere pentru comenzile curente. Porneste de la raw-ul confirmat, verifica scope/revizie si compara din nou raw in slot inainte de commit. Confirmare dupa readback. In sesiunea activa, ID-urile deja confirmate sunt rezervate; repetarea imediata cu continut identic returneaza ultima confirmare, fara alta scriere. ID reutilizat cu alt continut, revizie sau raw vechi -> eroare. Retinem raw doar pentru ultima confirmare, nu copii complete per comanda. Dupa alta comanda, retry-ul vechi cere reconciliere prin redeschidere; dupa restart/restore/delete/redeschidere, cache-ul local de confirmari nu este persistent. Nu pretindem exact-once durabil ori atomicitate intre file; nu suprascriem o valoare divergenta pentru a simula rollback. Erori de quota/ignorarea scrierii testate; dupa readback incert utilizatorul pastreaza copia cunoscuta si redeschide pentru verificare.
- Public view include cluburi, tabel si rezultate publice ale campionatului. Owner views includ datele domeniului propriu, fara planul live al adversarului sau seed in noul read model Match. Accesul nepermis este refuzat in fixture. Starea locala ramane inspectabila de utilizator; aceasta nu este protectie anti-cheat sau filtrare server testata.
- Versiune protocol `1`, eticheta reguli `r24.1-legacy`. Nu modificam schema persistata. Separarea versiunilor de catalog/reguli/engine si negocierile online se completeaza cand exista reguli noi si server.

## 3. Ce ramane intact

`js/r23-career.js`, `js/r23-match.js`, `js/r23-catalog.js`, `js/r23-slots.js`, `js/engine.js`, `src/engine/save-codec.js`, `js/drive-config.js`, `js/cloud-save.js`, `js/stability.js`, `index1.0.html` sunt identice byte cu baza R24.1.3. Nicio noua cheie sau migrare; salvarile continua cu formatele R23-R24 existente. Meniu principal cu setari si Manage career; cinci taburi, fara Classic Mode si fara dubluri Your journey. Am corectat doar textul vechi care spunea sa exporti din Club (exportul este in Manage career). CNAME, configurarile serviciilor externe, sloturile istorice si ruta de recuperare neatinse.

## 4. Dovezi de verificare

- Node `v22.16.0`. Static final: 363/363. Teste existente R23/R24: 105/105. Teste noi Core: 14/14. Regresii suplimentare offline/R22/codec: 16/16. Total unitare distincte rulate: 135/135. Nu include testele de browser/upgrade/paritate.
- Teste Core: fondare in toate cele 79 asociatii, cate un seed (42), query pentru cinci domenii; scope si mandate sintetice; respingeri fara mutatii; identitati de meci, bye, doua planuri independente in motor; deduplicare locala; quota/ignored write; slot/restart/restore; 132 tranzitii domestice in doua sezoane si 10 tranzitii cupa (7 rezultate unice), paritate raw; comenzi vechi de recrutare; UMD headless.
- Chromium izolat: 12/12 probe, zero page errors, executie finala completa; 4 tranzitii cu rezultate, fapte si view identice in Node si Chromium. Clickuri reale folosind `MFWLocalSession`; toate cele cinci domenii, fault injection, retry, schimbare preferinte, reluare minut 30, export/restart/delete/import. Stocare simulata, CSP eliminat, retea blocata; stability/cloud/Drive neincarcate. Nu este test de instalare PWA sau telefon fizic.
- Upgrade Node VM: 8/8; actual worker si bytes R24.1.3 -> R24.2A, 50 -> 52 resurse, cache/fetch simulate. Asset nou corupt respins, vechiul cache conservat, activare explicita, fallback offline si reparare. Nu este test SW real.
- Paritate de durata: o cariera naturala AND, seed 2026, 25 sezoane domestice (cupele internationale optionale omise in acest scenariu), 1.375 tranzitii, 1.800 rezultate oficiale, raw identic fata de C.command + pack la fiecare pas. Sezonul 26 inceput. Dimensiune salvare 52.265 B dupa 1 sezon, 84.102 dupa 5, 111.787 dupa 10, 161.944 dupa 25. Timpi cumulati Node in acest run: legacy 6.524 ms, session 9.296 ms; circa 4,74 vs 6,76 ms/comanda. Masurare orientativa, nu benchmark pe mobil ori garantie de latenta. Compara C.command + pack cu session care include si readback/receipts; nu atribui toata diferenta motorului sportiv. Raport complet `docs/r242a-qa/long.json`.
- Testul PWA existent a fost corectat pentru export din Manage career in loc de tabul sportiv. Sintaxa verificata, executia reala NOT RUN.

## 5. Matricea cerintelor (nu declararea Basic complet)

| Criterii | Stadiu dupa R24.2A |
|---|---|
| B01/B02 | Dovezi locale PASS: 79 fondari, comenzi deterministe, respingeri fara mutatii. |
| B03/B11/B12 | Regresii pentru mecanismele actuale PASS; noile reguli Basic nu exista inca. |
| B17/B18/B19 | Probe de compatibilitate si lifecycle locale PASS; acceptanta reala partiala. |
| B41 | Paritate headless PASS in scenariile testate, inclusiv Chromium real izolat. |
| B42 | Partial: namespace local si fixture doua lumi/mandate; motorul efectiv ramane centrat pe un singur club uman. |
| B43 | Partial: tranzitie pura, raw CAS, revizie, readback, retry local; nu deduplicare persistenta, rollback distribuit sau concurenta reala demonstrata. |
| B44 | Partial: doua planuri in kernel si fapte de finalizare testate; calendar/autoritate multi-manager reale raman viitoare. |
| B45 | Partial: read models si respingere acces in fixture; UI vechi local foloseste inca snapshot complet; serverul online nu exista. |
| B46 | Partial: lifecycle si update simulate validate; PWA real/telefon/CI restante. |
| B21 | Un caz de 25 sezoane PASS; matricea de tari/seed-uri, memorie si dispozitive fizice ramane de completat. |
| B04-B10, B13-B16, B23-B40 (parti lipsa) | Functii Basic noi restante; nu marcate PASS prin testarea motorului anterior. |
| B20/B22 | Acceptanta pe dispozitive, CI real si feedback utilizatori NOT RUN pentru aceasta versiune. |
| O01-O12 | Gate online NOT RUN / neimplementat, nu functie oferita. |

## 6. Urmatoarele etape — toate la nivel Basic

| Increment | Continut |
|---|---|
| R24.2B | Calendar/eligibilitate si Match: disciplina, accidentari, faze fixe. Date si reguli noi doar dupa decizia de migrare. |
| R24.3A | Resurse comune minime, sold/categorii/scadente; nu echivalam automat alocarea sezoniera cu numerarul. |
| R24.3B | Squad Basic: potential, forma, moral, antrenament, contracte si salarii conectate la resurse. |
| R24.4 | Market Basic: proprietate unica, vanzari, achizitii, imprumuturi, liberi, scouting. |
| R24.5 | Competition Basic: calendar integrat, cupe interne, reguli si continuitate AI. |
| R24.6 | Club Basic: stadion, academie, facilitati, staff, suporteri, sponsori, reputatie; conectate la acelasi sold. |
| R24.7 | Integrari, echilibrare, probe 46 de criterii Basic, telefon si acceptanta utilizatorilor. |

Comunicarea, analiza, delegarea si AI se adauga cu domeniul relevant. Nicio aprofundare Advanced pana nu este complet pachetul Basic. Multiplayer asincron ulterior; infrastructura, autorizarea, deduplicarea persistenta, securitatea, regulile si gate O01-O12 se proiecteaza si testeaza distinct inainte de pilot.

## 7. Instalare si limite

Arhiva completa pentru staging; patch incremental numai peste R24.1.3 exact. Exportati carierele voluntar inainte de update; nu stergeti datele browserului. Nu este nevoie de conversie a salvarilor in R24.2A. Rollback-ul codului la R24.1.3 este compatibil cu formatele neschimbate, pentru cazurile verificate; pastrati totusi backup-ul. Nu schimbati domeniul sau setarile Drive. CI cu Node24, istoric Git, `npm test` integral, HTTP/HTTPS SW, PWA fizic, cloud si testare dispozitive nu au fost executate aici. Nu declara validate. Repository live neaccesat si nemodificat; publicarea necesita aprobarea proprietarului.
