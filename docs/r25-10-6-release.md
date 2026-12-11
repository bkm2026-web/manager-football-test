# MFW — Manager Football World | R25.10.6
## Release Candidate & Performance — PWA, Android web, desktop

Candidat cumulativ nepublicat, baza exactă R25.10.5 (2.074 fișiere, SHA-256 `22b3fe766064592b0f7e09ad2a918be1a723f85042096e5766b5e91f4545db8a`). Această etapă optimizează runtime-ul comun JavaScript, nu introduce un motor distinct pe platformă sau o aplicație Android nativă. Cele 10 milestone-uri Advanced originale rămân implementate în domeniul lor documentat. Nu sunt modificate formulele sportive, economice, ale negocierilor, formatul carierei ori designul compact.

### 1. Modificări implementate

- **Validare istoric internațional (`r24-competition.js`)**: index temporar dens pentru identificatorii cluburilor, apartenență la eșaloane, cardinalități și marcajul vizitelor. Evită reconstruirea acelorași colecții pentru fiecare sezon. Se mențin verificările complete ale unicității, ordinii, rezultatelor și promovării/retrogradării; nicio eliminare de istoric. Se păstrează simulatorul și proiecțiile publice. 8 istorice alterate intenționat refuzate de ambele runtime-uri.
- **Afișare (`r24-core.js`, `r24-local-session.js`, `r23-manager-ui.js`)**: cititor de proiecții pe o copie proprie validată integral o dată, cu rezultate detașate; validarea API-ului public direct nu este ocolită. Reutilizare modele numai în cadrul aceleiași afișări Club/Lot, eliberată la final prin `finally`; fără cache global de stare, fără date perimate între revizii. Informația de stocare este calculată o dată pe ecran. Se mențin constrângerile contextului și autorității, precum și serializarea neschimbată a comenzilor.
- **Monede și limbă (`mf-money.js`, `mf-i18n.js`)**: reutilizare limitată a `Intl.NumberFormat` după locale/precizie/mod compact; fără schimbarea rotunjirilor. Nu se declanșează redesenarea interfeței legacy când interfața actuală este activă.
- **Codec (`r24-save-codec.js`)**: `Uint8Array.toBase64`/`fromBase64` când sunt disponibile, cu fallback pentru browsere vechi. Operații native pe segmente neintersectate și repetări de un octet; referințele suprapuse păstrează algoritmul secvențial. Compresia `mfw-local-lz1`, suma de control și octeții produși rămân identici. Nu se pretinde reducerea dimensiunii salvărilor.
- **Pornire (`stability.js`, `cloud-save.js`)**: Start actual nu mai citește inutil stocarea IndexedDB a carierelor istorice și nu inițializează polling-ul Drive legacy. Se păstrează blocarea exclusivă a scriitorului, confirmarea salvărilor și verificarea actualizărilor. Recuperarea explicită `?recovery=1` păstrează fluxul legacy. Advanced nu primește o nouă sincronizare cloud.
- **PWA (`sw.js`)**: la instalare, activele identice ale cache-ului anterior complet pot fi copiate numai după verificarea SHA-256 față de inventarul noii versiuni. Activele modificate, lipsă sau corupte se descarcă și se verifică normal. Se păstrează activarea explicită, izolarea versiunilor, markerul de finalizare și fallback-ul coerent. Procesarea secvențială nu introduce descărcări paralele masive. Versiunea `r11-3-r25.10.6`, 70 de digesturi.

### 2. Benchmark motor și salvări

Aceeași carieră sintetică AND, sezonul 51 (50 încheiate), din fixture-ul R25.10.5: 4.673.040 octeți standard, 2.581.723 compact. Node v22.16.0, fără Base64 nativ pe typed arrays; șapte loturi intercalate, încălzire, mediana timpului per operație. Aceleași rezultate la toate operațiile; nu sunt valori garantate pe fiecare dispozitiv.

| Operație | R25.10.5 | R25.10.6 | Reducere timp |
|---|---:|---:|---:|
| Validare completă | 38,90 ms | 18,15 ms | 53,3% |
| Comandă + salvare standard | 368,96 ms | 300,81 ms | 18,5% |
| Comandă + salvare compactă | 628,95 ms | 584,45 ms | 7,1% |
| Compresie Node (fallback) | 136,02 ms | 128,28 ms | 5,7% |
| Decompresie Node (fallback) | 64,82 ms | 64,16 ms | 1,0% |
| 300 etichete monetare | 7,48 ms | 0,44 ms | 94,1% |

Comenzile sunt kickoff (sau bye dacă nu există meci) prin sesiunea locală cu adaptor de stocare sintetic, nu măsurători ale latenței fizice a discului. Codec: 120 cazuri comparative (lungimi-limită, suprapuneri, repetări, caractere Unicode, secvențe pseudoaleatoare); codificări identice și decodificare reciprocă. 8 istorice de competiții modificate intenționat respinse în ambele versiuni. Snapshot read: proiecții identice pentru 9 domenii, verificări izolare/mutație/autorizare.

### 3. Benchmark interfață comună mobil și desktop

Chromium 144.0.7559.96, aceleași resurse locale injectate și aceeași stare matură pregătită din fixture; profil mobil tactil 732×292 și desktop 1366×768. Șapte măsurători intercalate pentru fiecare ecran, mediane eveniment sincron și layout; nu FPS, timp complet de pornire sau performanță hardware reală. Conținutul textual și salvările sunt identice; la închiderea carierei DOM-ul ascuns este gol în ambele versiuni.

| Ecran | Mobil înainte → după | Reducere | Desktop înainte → după | Reducere |
|---|---:|---:|---:|---:|
| Club | 117,9 → 92,9 ms | 21,2% | 113,6 → 110,5 ms | 2,7% |
| Lot | 338,2 → 305,2 ms | 9,8% | 277,9 → 265,5 ms | 4,5% |
| Piață | 211,0 → 198,4 ms | 6,0% | 178,3 → 156,2 ms | 12,4% |
| Meci | 39,6 → 29,1 ms | 26,5% | 40,3 → 36,8 ms | 8,7% |

În același Chromium, disponibilă calea Base64 nativă: compresie 148,70 → 93,63 ms (−37,0%); decompresie 60,57 → 58,13 ms (−4,0%). Octeții compacți sunt identici cu baza. Pornirea simulată păstrează writer lock și reduce apelurile de boot IndexedDB legacy de la 1 la 0, nu se măsoară un timp de pornire real. Primele probe din timpul dezvoltării au avut rezultate mixte; nu sunt ascunse regresii prin promisiuni generale de accelerare. Matricea finală de mai sus măsoară versiunea livrată fără alte benchmark-uri în paralel. Nu s-au măsurat bateria, FPS sau memoria totală a dispozitivului.

### 4. Actualizare PWA

11 scenarii Node VM cu fetch/CacheStorage simulate și octeții reali ai versiunilor. Din 70 de active, 13 cereri de rețea la update (inclusiv una pentru activul anterior alterat intenționat); 57 active reutilizate după verificarea criptografică. 831.424 octeți descărcați față de 4.748.861 octeți ai inventarului complet, reducere 82,5%. Nu include overhead HTTP, transferul comprimat de server sau condițiile rețelei reale; instalarea curată necesită inventarul complet. Refuz update mixt; nu se pierde cache-ul anterior; marker absent nu permite activarea, reparația verifică resursele, fallback păstrează versiunea coerentă, cache-urile terțe nu sunt șterse.

### 5. Integritate și verificări funcționale

- 180/180 teste funcționale, 0 eșecuri; 4/4 grupe statice; index/start identice, 70 digesturi. 4 teste noi (snapshot și pornire/recuperare). Harness-ul testelor care extrag funcții UI a fost actualizat pentru dependențele introduse; rularea intermediară a eșuat în harness înainte de corecție, rularea finală a trecut integral.
- 62/62 stări din 18 arhive istorice; restaurare și continuare conform probelor anterioare, repetate pe candidat după ultima optimizare a validatorului.
- Echivalență directă R25.10.5 vs R25.10.6: două sezoane noi și sezonul 51 din cariera matură AND. 189 comenzi, 48 meciuri de campionat și 6 de cupă. Fiecare stare serializată comparată; la sfârșitul fiecărui sezon atât formatul standard cât și compact identic, restaurare exactă. Solduri finale 48.516 €, 56.916 €, respectiv 66.917 €. Fără modificare a traiectoriei sportive/economice în aceste teste.
- 7/7 probe sloturi cu limită sintetică 5.242.880 unități de cod. Compresie/restaurare exactă; refuz atomic când nu încape a doua carieră matură în plus față de cea mică; conversie refuzată în lipsa spațiului; conflictul de scriere nu modifică nicio salvare. Nicio creștere de cotă reală și nicio compresie forțată.
- Regresia UI repetată după ultima optimizare: 21/21 grupe, 192/192 măsurători (8 teme × 2 limbi × 3 rezoluții × 4 ecrane), 5/5 zone scroll tactil, 0 erori JS. Dialog actualizare: 9/9 grupe, 24/24 combinații de temă/rezoluție, 0 erori JS, salvări identice. Rapoarte în `docs/r25-10-6-qa/`. Toate cele opt teme, RO/EN, cele șase monede, sloturile, Campus, meniurile retractabile și brandingul sunt păstrate.

### 6. Acceptare reală înainte de lansare

- HTTP localhost real a fost încercat în Chromium 144, dar `ERR_BLOCKED_BY_ADMINISTRATOR` a împiedicat chiar navigarea la pagina de start. Nu s-au măsurat instalarea PWA reală, pornirea offline, cota reală a browserului, memoria/bateria/FPS pe Android sau pe un desktop fizic. VM și Chromium injectat sunt probe de cod, nu substitut pentru acceptarea pe dispozitiv. Nu există un APK nativ generat în acest patch; optimizările JS se aplică runtime-ului web comun.
- Drive rămâne indisponibil pentru carierele Advanced curente; exportul/restaurarea JSON este metoda demonstrată. Economia externă complet persistentă și investițiile autonome AI rămân deschise, nu sunt extinse în acest milestone de performanță.
- Checklist pe staging HTTPS controlat: backup din toate cele 3 sloturi; profil nou, instalare curată PWA, deschidere carieră nouă și matură; actualizare din R25.10.5 cu sloturile intacte, confirmare actualizare numai din context sigur; închidere și relansare offline; verificare actualizare întreruptă/revenire; restaurare/export standard și compact, lipsă de spațiu fără pierdere; test landscape Android pe cel puțin un dispozitiv mai modest și unul recent, desktop Chrome/Edge/Firefox; măsurare startup rece/cald, comenzi, heap și sarcini lungi pe același dispozitiv și aceeași carieră înainte/după. Fără publicare sau merge fără acord.

### 7. Reproducere

Din repo, cu Node v22+ și Python Playwright/Chromium pentru testele UI. BASE = director extras din arhiva exactă R25.10.5; ARCHIVES = directorul cu arhivele istorice. `MF_CHROMIUM` permite indicarea executabilului Chromium. Fixture-ul de 50 de sezoane este inclus din auditul precedent. Testele folosesc exclusiv date sintetice.

```sh
npm run pwa:generate
npm test
npm run test:rc-performance -- "$BASE" .
npm run test:rc-browser -- "$BASE" . /tmp/mfw106-browser/report.json
npm run test:rc-worker -- "$BASE" .
node scripts/check-r25-10-6-equivalence.mjs "$BASE" .
node scripts/check-r25-10-1-compatibility.mjs "$ARCHIVES"
node scripts/check-r25-10-5-patch-compat.mjs "$ARCHIVES"
node scripts/check-r25-10-5-storage.mjs docs/r25-10-5-qa/fixtures/and-50-input.json
npm run test:patch-browser
npm run test:final-update-ui
python3 scripts/check-r25-10-6-http.py . /tmp/mfw106-http.json
```

Dovezile complete noi: `docs/r25-10-6-qa/`. Istoricul anterior rămâne în arhivă și nu este prezentat drept test nou. Candidat RC, nu lansare publică certificată.
