# R24.7B - Persistence & Storage Scaling (candidat, nepublicat)

Baza exacta R24.7A: `MF-Football-World-R24.7A-Candidat.zip`, 1086 fisiere, SHA-256 `5d394deb7df4061897405bfd7a34f03cf7cdcf7eb615763fc60f49d28de51404`, CRC verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.7b`. Nu este checkout Git; SHA-ul arhivei, nu un commit, este identificatorul bazei. Nu s-au accesat repository live, datele utilizatorilor sau cloud.

## Mecanism
- `js/r24-save-codec.js`: codec local lossless versionat `mfw-local-lz1`. UTF-8 -> LZ pe bytes (token literal 1..128 bytes sau referinta 4..131 bytes cu distanta 16-bit) -> Base64 JSON. Lungimea decodata si checksum FNV-1a pe bytes sunt verificate inainte de utilizarea datelor; referinte/dimensiuni/base64 invalide respinse, limita de 16 MiB pe continutul decodat. Checksum-ul detecteaza coruptie, nu este autentificare sau criptare. Codec sincron, fara biblioteci externe, fara acces DOM/storage. Niciun camp sportiv eliminat.
- `js/r23-slots.js`: aceleasi trei chei, citire standard sau compact, export portabil, `reencode(expected, compact)` explicit, comparatie exacta a bytes-ilor, verificare round-trip inainte de scriere si readback exact. Compactarea si revenirea nu cresc revizia, nu avanseaza timpul, RNG sau starea. O singura cheie este inlocuita; nu se sterge originalul inainte de scriere. La exceptie din setItem sau readback neconfirmat nu se raporteaza succes. Nu se suprascrie automat o valoare divergenta, pentru a evita distrugerea unei scrieri concurente. Nu este tranzactie distribuita sau locking atomic inter-tab. Nu se creeaza o copie permanenta suplimentara in aceeasi quota; backupul JSON este responsabilitatea utilizatorului, recomandat si confirmat in UI.
- `js/r24-local-session.js`: foloseste decoderul slotului pentru comenzi si replay; comanda sportiva si formatul de export raman intacte. Reinnoirea reprezentarii reseteaza receipt-urile sesiunii; nu este deduplicare persistenta online.
- UI RO/EN: Meniu principal -> Administrarea carierei -> Spatiu de stocare, marime UTF-8 KiB, standard/compact, confirmare de backup inainte de activare si avertisment rollback. Carierele noi raman standard. Import intr-un slot gol cu selector standard/compact; un export normal ramane exact formatul anterior. O copie deteriorata ramane exportabila brut, nu se transforma in cariera goala. Daca revenirea la standard depaseste quota, copia compacta ramane. Limita la import: 16 MiB pentru JSON decodat, limita de anvelopa calculata separat (aprox. 21.5 MiB). Limita anterioara de import era 8 MiB. Citirea copiilor standard nu este limitata de codec.
- `C.pack`, `C.unpack`, regulile si formatul carierei `mf-r24.6` si toate editiile anterioare nu sunt modificate. Anvelopa locala compacta NU este citibila direct de R24.7A sau mai vechi. Revenirea la standard din R24.7B (daca exista spatiu), ori exportul JSON si importul intr-un slot liber compatibil, sunt calea de rollback. Nu sterge datele site-ului; nu trata copia compacta drept salvare deteriorata in versiunea veche. 17 fisiere sportive/protejate identice byte cu baza (`protected.json`). Rezerva 1500 EUR si lot fix 18 neschimbate.

## Masuratori si teste
Checkpoint sintetic natural reutilizat din R24.7A: AND seed 2026, 25 sezoane incheiate, sezon 26, revizie 1567; SHA-256 `e4910a0db7065373fb14597e13fcbb073fb95eb4cd723d15f53e2ae3f70058f8`. Nu este o noua simulare de 25 de ani si nu contine date reale. `storage.json`:

| | Standard | Compact |
|---|---:|---:|
| Bytes UTF-8, un slot | 1323343 | 665559 |
| Reprezentare UTF-16, un slot | 2645312 | 1331118 |
| Reprezentare UTF-16, trei copii | 7935936 | 3993354 |

Reducere 49.71% UTF-8, round-trip exact. Model quota 5 MiB UTF-16: a doua copie standard respinsa; trei copii compacte incap (3993564 bytes cu chei si inregistrare sintetica legacy). Toate se redeschid; comanda reala `recommend` pe un slot, paritate cu motorul, celelalte intacte, export citibil de motorul exact R24.7A. Revenirea la standard esueaza sigur cat timp cele 3 copii sunt prezente; dupa eliberarea voluntara a unui slot reuseste. 7/7 probe model. Node 22.16.0: compresie 67.25 ms, decompresie 37.55 ms, comanda completa in format compact 183.48 ms in aceasta rulare. Chromium izolat: 51.4 / 19.6 ms pentru codec, aceleasi lungimi si revizie. Acestea sunt masuratori punctuale pe mediul de test, nu promisiuni pentru telefon.

- Static 419/419 PASS. 12 teste unitare noi (350 probe fuzz deterministe incluse), 207 teste ale motorului/fundatiei/integrarii, 16 teste suplimentare, toate rulate separat. Teste: Unicode, coruptie, limita, round-trip, quota/retry/ignored write, restaurare directa, restart si export, progres 15-30, chei si ordine script. Testele au fost corectate dupa erori ale asertiunilor (scope diferit intre sloturi, kickoff deja la 15, refresh lista dupa injectarea fixture-ului); probele finale trec.
- Chromium izolat: 11/11, zero page errors, click-uri reale, export Blob exact, import prin input file, reluare minut 15 si pas pana la 30, rollback cu quota simulata, cariera de 25 sezoane, RO/EN si ecran 390px. Assets injectate, localStorage simulata, CSP/Drive/stability excluse. Nu a fost un download fizic sau test de PWA reala.
- Upgrade service worker: 8/8 probe Node VM, actual bytes/hash R24.7A si R24.7B, 58 -> 59 assets; CacheStorage/fetch simulate. Test refacut pe pachetul final.
- Quota reala Chromium: BLOCKED, navigare file:// la pagina sintetica (ERR_BLOCKED_BY_ADMINISTRATOR), dupa blocajul HTTPS al R24.7A. Zero sloturi reale testate; modelul 5 MiB nu implica limitele reale ale browserului.

## Reproducere
```sh
npm run pwa:generate
npm run check:static
npm run test:r247b
MFW_QA_FINAL_SAVE=/tmp/mfw-r247-25-year.json node scripts/check-r247-long.mjs /tmp/mfw-r247-long.json AND 2026 25 balanced
node scripts/check-r247b-storage.mjs /tmp/mfw-r247-25-year.json /cale/catre/R24.7A docs/r247b-qa/storage.json
python scripts/check-r247b-browser-isolated.py . docs/r247b-qa/browser.json /tmp/mfw-r247-25-year.json
node scripts/check-r247b-upgrade.mjs /cale/catre/R24.7A docs/r247b-qa/upgrade.json
```
Salvarea sintetica completa nu este inclusa in ZIP; scriptul o genereaza. Rapoartele `docs/r247b-qa/` includ rezultatele. `test:unit:archive` include noul test.

## Limite si urmatoarele
Compactarea este o prima optimizare, nu inlocuirea localStorage cu IndexedDB si nu capacitate nelimitata. CPU si dimensiunea decodata cresc cu cariera; la limita, export si pastrare backup, fara stergerea datelor. IndexedDB tranzactional, snapshot-uri si migrare copy/verify/switch merita evaluate daca testele reale indica necesitate. CI complet Node24, Git migrations, PWA/HTTPS, stocare reala, telefon fizic, Drive, feedback utilizatori si multiplayer raman nevalidate. Auditul Basic ramane 15 D/29 P/2 N; vezi addendum `docs/r247b-persistence-acceptance.md`. Urmeaza R24.7C echilibrare sport/economie, apoi completari Basic, nu Advanced. Nicio publicare fara acceptanta proprietarului.
