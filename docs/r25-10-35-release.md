# R25.10.35 — Native Storage Acceptance & Release Gate

**Candidat cumulativ pentru acceptare, nepublicat. GO/NO-GO: HOLD.** Bază: arhiva exactă R25.10.34, 4.546 fișiere, SHA-256 `3b28239772c177f24b85b4d6b5fe81872186d7cab7a444c902403c9ec51d7663`, CRC integral PASS. Motor unic .25, carieră sportivă .33, codec DEFLATE, API de sesiune și schema IndexedDB .34 neschimbate. Trei sloturi, RO/EN, opt teme. Nu există schimbări de economie, competiții sau echilibru sportiv. Nu există publicare, merge ori modificare a originului de producție.

## 1. Remedieri și reproducerea defectelor

- `js/r25-career-storage.js`: inițializarea reutiliza `started=true` și, după o respingere, o nouă chemare `start()` putea întoarce o promisiune rezolvată cu `blocked`. UI interpreta orice rezolvare ca succes. Noua implementare păstrează promisiunea de inițializare, inclusiv respingerea, independent de tranzacțiile ulterioare. O reîncărcare creează un vault nou. Nu se inventează sloturi, nu se comută pe o copie veche și nu se schimbă schema bazei.
- După `onblocked`/timeout, un `onupgradeneeded` întârziat nu mai creează object store: tranzacția de upgrade este anulată. O conexiune livrată tardiv este închisă. Deschiderea normală și fallback-ul `durability: strict` rămân cele existente.
- `js/r23-manager-ui.js`: numai modurile `indexeddb` și `legacy` sunt considerate pornire reușită. La eroare, `storageReady=false`, ecran fail-closed. Notificările repetate și schimbarea limbii nu expun sloturi goale. Reîncearcă reîncarcă pagina; nu șterge date. Dacă există valori locale vechi din migrare, se oferă export brut per slot, cu avertisment că pot fi mai vechi decât ultima revizie confirmată. Nu se exportă indicatorii IndexedDB ca salvări.
- `css/r25-start-workspace.css`: panou de recuperare unitar, responsiv, cu retry și exporturi; controale minimum 44 px în configurațiile verificate. Patru coloane desktop, două pe viewport-uri compacte. A fost eliminată repetiția avertismentului în fiecare buton. Opt teme × două limbi verificate pentru accesul la recuperare.

Cele trei teste noi din `tests/basic-current-storage-release-gate.test.mjs` au eșuat toate pe codul .34, apoi au trecut 3/3 pe .35. Loguri before/after păstrate. Ele demonstrează două căi de pornire nereușită (DB inaccesibilă, respectiv DB absentă după migrare) și upgrade întârziat; sunt teste cu model, nu dovezi de evenimente IDB reale pe telefon. Interfața a trecut și probe de export de urgență byte-identic. `storageReady` nu expune progres neconfirmat.

## 2. Acceptarea locală și integritatea runtime

| Verificare | Rezultat | Mediu |
|---|---:|---|
| Regresie funcțională finală | 297/297 | Node |
| Verificări statice | 4/4 | inventar, resurse, sintaxă, cache |
| Teste noi gate, incluse în regresie | 3/3 | model IDB / evenimente controlate |
| Teste stocare .34, incluse în regresie | 8/8 | model IDB |
| Chromium probe noi | 18/18 | RO 732×292 tactil, EN 1366×768, IDB model |
| Chromium regresie .34 | 18/18 | aceleași două configurații, IDB model |
| Teme pe ecranul de recuperare | 8/8 în ambele limbi | geometrie, vizibilitate, 44 px |
| Service Worker | 11/11 | CacheStorage și fetch în VM |
| Resurse cache identice SHA-256 față de .34 | 68/74 | arhiva exactă |
| Staging local | 78 fișiere | generator allowlist; fără domeniu/QA |
| Acceptare nativă reală | BLOCKED, 0 probe native finalizate | restricție Chromium |

Cele șase resurse cache modificate sunt `css/r25-start-workspace.css`, `js/r25-career-storage.js`, `js/r23-manager-ui.js`, `index.html`, `start.html`, `manifest.webmanifest`. `sw.js` regenerat din inventar: 74 resurse, 5.102.405 bytes, în simularea VM update-ul a cerut 7 resurse / 613.635 bytes. Motorul, cariera, regulile calendarului, economia, competițiile, codec-ul și sesiunile sunt identice. Testul worker păstrează cache-ul anterior, respinge un deployment mixt și repară resursele neconfirmate; nu reprezintă instalare PWA fizică. Nu s-au rulat noi sezoane complete.

## 3. Cariere mature: măsurători reproducibile

Fixture-uri AND S10/S25/S50 din auditul .33, aceleași date validate, cu sezonul următor deschis. Toate trei au trecut deschiderea compactă, calendarul istoric și comparația byte-identică în RO/EN. Node: cinci repetări per operație, mediană, verificare rezultat la fiecare repetare. Timpurile sunt locale, în timpul probelor QA, nu benchmark pe dispozitiv fizic și nu comparație directă cu timpii .33.

| Sezoane încheiate | Compact bytes | Despachetare + validare compactă, ms | Calendar istoric, ms | Comandă bye + pack, ms | Compresie rezultat, ms |
|---:|---:|---:|---:|---:|---:|
| 10 | 534.132 | 134,31 | 1,76 | 244,93 | 88,67 |
| 25 | 1.266.856 | 185,27 | 2,70 | 394,97 | 192,99 |
| 50 | 2.480.980 | 403,16 | 2,96 | 560,55 | 371,18 |

În Chromium DOM cu stocare model, timpii observați pentru deschiderea S50 în ultima rundă: RO 947,22 ms, EN 1.037,65 ms. Boot UI cu toate cele trei fixture-uri: 1.942,36 / 1.938,08 ms (de la injectarea UI). Acestea sunt observații individuale, includ automatizarea, validarea și întârzierile modelului, nu I/O nativ. Nu s-a măsurat FPS, RAM sau baterie pe Android. Încărcarea parțială a arhivei rămâne neimplementată. Limita portabilă 16 MiB și backup-ul unic per slot rămân neschimbate; dimensiunile copiilor anterioare se adaugă celor active.

## 4. Gate nativ pregătit pentru executare de către Codex

`docs/r25-10-35-release-gate.md` definește 12 probe de acceptare, rollback și decizia GO/HOLD. Noul script `scripts/check-r25-10-35-native.py` construiește staging-urile .33/.34/.35 din inventare verificate (77/78/78 fișiere), generează fixture-uri compacte în director temporar și deschide un profil Chromium separat, cu server exclusiv loopback. Nu servește fixture-urile sau documentația. Secvență proiectată: .33→.34→.35, migrare reală, trei sloturi mature, al doilea tab, navigare S50, offline reload, comandă sportivă, restart browser și recuperare/export. Raportează exit 0 PASS local, 1 FAIL, 2 BLOCKED. Android/HTTPS rămân gate separat.

În această sesiune atât scriptul .34, cât și gate-ul nou .35 au fost oprite la prima navigare, `ERR_BLOCKED_BY_ADMINISTRATOR`. Inventarele de staging au fost construite/verificate; **0 probe IDB/PWA native au fost finalizate.** Secvența ulterioară a scriptului nu a fost validată end-to-end în browser nativ. Nu s-a ocolit politica mediului. Dovezi `native-baseline.json`, `native-gate.json`, `logs/native-gate.log`. Rezultatele Node/model/VM sunt utile, dar nu pot înlocui acceptarea nativă. Nu declara produsul aprobat.

```sh
npm test
npm run test:storage-release-gate
npm run test:storage-release-browser
npm run test:storage-mature
npm run test:storage-native -- . /path/to/MF-Football-World-R25.10.33-Repo-Complet.zip /path/to/MF-Football-World-R25.10.34-Repo-Complet.zip /tmp/mfw135-native.json
```

**Migrare și rollback:** exportă JSON înainte de actualizare, verifică importul în profil separat, repetă după migrare. .34/.35 folosesc aceiași indicatori, marker și DB. .33 nu citește direct sloturile migrate; rollback prin import de exporturi portabile pe profil/origin de test separat. Nu șterge datele site-ului. Datele de urgență pot fi vechi. Candidat doar pentru testare controlată, fără publicare sau merge. Toate testele fizice necesită mediu aprobat și feedback efectiv.

## 5. Predare și NEXT

Repository cumulativ, raport MD și HANDOVER.docx. Dovezi în `docs/r25-10-35-qa/`, scripturile de reproducere în `scripts/`, testele în `tests/`. Logurile înainte și după remediere, înainte și după rafinarea interfeței, au fost păstrate. Următoarea acțiune este **executarea acceptării native de către Codex în mediul autorizat și testarea pe telefon**, nu incrementarea repetată a versiunii fără dovezi noi. După PASS și acord explicit, se poate discuta publicarea; în caz de FAIL se remediază punctual problema observată. Calendarul competițional intercalat, recuperarea fiziologică și optimizarea încărcării istoricului rămân dezvoltări ulterioare, separate de release gate.
