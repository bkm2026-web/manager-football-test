# R19 candidat — performanță și arhitectură incrementală

Data: 8 decembrie 2026. Bază: arhiva exactă `Manager-Football-World-v1.0-Beta-R18-Candidat.zip`. Fără commit, merge sau publicare. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r19`.

## Intervenție

- Codificarea MF177 rămâne lossless. Hash-ul celor 12 atribute implicite de tip `extra` reutilizează hash-ul ID-ului jucătorului și hash-ul sufixului de trei caractere ASCII, modulo 2^32. Ordinea cheilor, măștile, verificările, formatul MF177 și suportul packed18 rămân intacte.
- Sursa codec-ului este `src/engine/save-codec.js`; `npm run engine:generate` o inserează în blocul generat din `js/engine.js`. `npm run engine:check` și `npm run check:static` detectează divergențe. Worker-ul primește și tabela de sufixe. Motorul distribuit rămâne autonom; nu există resursă nouă de runtime, import de rețea sau dependență de build la instalare. Este prima extracție de sursă, nu modularizarea completă a motorului.
- Fără schimbări ale cheilor de salvare, fluxului de confirmare/backup, formulelor sportive/economice, configurației Drive/OAuth, fonturilor, UI sau aliasurilor istorice. Inventarul PWA regenerat.

## Măsurători comparative

Node 22.16.0, VM, fixture sintetic Canada, club fondat, Accesibil, seed 2917. Profilul Master este selectat după inițializare (balanced). Pentru fiecare profil: aceeași stare inițială pentru ambele motoare, o încălzire, cinci probe alternate, GC explicit înaintea măsurării, mediana `JSON.stringify(packState177(...))` și `JSON.stringify(parseCareer177(...))`. Unele probe au rulat concomitent cu regresia, deci timpii sunt orientativi; nu reprezintă un benchmark pe telefon.

| Operațiune | R18 (ms) | R19 (ms) | Diferență |
| --- | ---: | ---: | ---: |
| Pack Original | 1215,41 | 987,70 | -18,7% |
| Unpack Original | 1362,82 | 1212,66 | -11,0% |
| Pack Master | 1087,57 | 889,03 | -18,3% |
| Unpack Master | 1242,57 | 987,07 | -20,6% |

În ambele profiluri, JSON-ul compact și JSON-ul expandat au aceleași amprente SHA-256 ca R18 în toate probele. Dimensiunile raw/compact/gzip sunt egale între versiuni: Original 27.245.646/11.835.693/1.581.331 bytes; Master 27.245.674/11.835.721/1.581.346 bytes. Compresia a fost măsurată o singură dată pe profil; nu se revendică reducere de dimensiune sau RAM. Round-trip gzip verificat.

Încărcare 1/3/6 sloturi: o probă per caz, același fixture Original clonat în localStorage simulat. R18 → R19 (ms): 2456,56 → 2372,90; 6087,79 → 5453,48; 11201,49 → 10313,04. Aserțiuni: toate sloturile prezente, zero erori de salvare, amprenta carierei selectate identică. Nu este măsurarea pornirii complete PWA sau IndexedDB real. Rămâne necesară profilarea RAM și a performanței UI pe dispozitive, inclusiv cariere lungi.

## Reproducere

```sh
npm run engine:check
npm run test:codec
npm run benchmark:codec -- /path/to/R18/js/engine.js /tmp/codec.json
npm run benchmark:slots -- /path/to/R18/js/engine.js /tmp/slots.json
node scripts/check-r19-parity.mjs /path/to/R18/js/engine.js /tmp/parity.json
npm run test:codec:browser
```

## QA

- PASS 300/300 static (include noua verificare a sursei), 5/5 teste codec: peste 20.000 ID-uri, cazuri Unicode, câmpuri modificate/lipsă, măști și ordine, packed18, date corupte, execuția codului generat pentru worker simulat.
- PASS 50/50 regresie țintită: `tests/engine.test.mjs tests/r14-3-cloud-resilience.test.mjs tests/r16-release.test.mjs tests/r161-global-economy.test.mjs tests/global-offline.test.mjs tests/master-r16-staff.test.mjs tests/mf31-persistence-economy.test.mjs`.
- PASS worker real Chromium 144, cu DOM și scripturi locale injectate, cereri externe blocate, stocare simulată. Un worker construit, mesaj recepționat, worker terminat, egalitate exactă cu ruta directă, gzip și restaurare validate. Prima probă pe DOM gol a blocat inițializarea; harness-ul a fost corectat folosind HTML-ul și ordinea de scripturi a jocului, apoi a trecut fără erori JavaScript. Nu verifică actualizarea PWA sau Drive real.
- PASS 2/2 paritate și citire încrucișată R18/R19 (Original/Master): aceeași carieră sintetică, seed 2917, Canada, club fondat, Accesibil; seed 42 la prima etapă. Salvările compacte înainte și după etapă și starea completă după etapă au amprente SHA-256 identice. Fiecare motor citește efectiv salvarea celuilalt înainte de etapă. Nu este test de sezoane complete.
- Dovezi: `docs/r19-qa/` (JSON și loguri).
- NOT RUN: Node 24, `npm test` integral, migrările istorice Git, suita Master integrală, sezoane complete noi, întreaga matrice responsive/onboarding R18, Android fizic și Drive real. R17 rămâne parțial validat de proprietar, nu complet. Nu publica pe baza acestui patch singur.

## Următorii pași

R19 continuare: măsurători pe două clase reale de Android și desktop (pornire, încărcarea sloturilor, salvare, import, RAM, timp UI și simulări). Profilarea trebuie să aleagă următorul modul; nu schimba algoritmii sportivi în același patch cu refactorizarea. R16.5 rămâne prioritar înaintea R20: simulări 10/25 sezoane, mai multe seed-uri și ambele profiluri, fără recalibrare prematură. Exportă carierele importante înaintea actualizării și păstrează datele browserului.
