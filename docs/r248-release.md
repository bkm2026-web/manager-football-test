# R24.8 — Basic Final Acceptance (candidat de audit, nepublicat)

**Verdict NO-GO:** Basic 1.2 nu este încă acceptat integral. Baza exactă `MF-Football-World-R24.7D.4-Candidat.zip`, 1.255 fișiere, SHA-256 `6d6d72d2b0f1b842fd96e99a83dcec5b53c7f89aa7bd6704fd7214b27e721099`, CRC verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.8`. Arhivă locală, nu checkout Git și nu acces la repo live, datele utilizatorilor sau cloud. Contractul Basic 1.2 nu este modificat. Matrice consolidată: `docs/r248-acceptance.md`; procedura de staging: `docs/r248-staging-checklist.md`.

## 1. Remediere punctuală, compatibilitate

- Defect de import din R24.7B–D.4: dacă fișierul importat era un envelope compact și managerul alegea explicit Standard în UI, `restore(value,false)` păstra anvelopa compactă. În `js/r23-slots.js` alegerea explicită false scrie JSON-ul portabil validat, true scrie/menține compact, iar omiterea parametrului păstrează comportamentul anterior (reprezentarea sursă). Slotul trebuie să fie liber; comparația raw și readback sunt neschimbate. Niciun succes raportat la eșec quota, retry compact posibil. Exportul, RNG, revizia, timpul, contractele și starea sportivă nu se modifică. Test Node + click/import real în Chromium izolat.
- `js/r23-career.js`, `r23-match.js`, calendar, piață, finanțe, lot, catalog, codec, `index1.0.html`, Drive/OAuth și cheile sloturilor rămân identice byte cu R24.7D.4. `runtime-parity.json`: 58/59 fișiere identice în toate arborii js/css/catalog/fonts/src; numai `js/r23-slots.js` diferă. Resursele HTML/manifest și sw au build nou/hash-uri regenerate. Formatul portabil cel mai recent **rămâne `mf-r24.7d4`**, nu `mf-r24.8`. Nicio migrare, reechilibrare, activare implicită sau creștere a lotului. Rollback către R24.7D.4 poate citi aceleași formate, inclusiv envelope compact; păstrează exportul înainte de update. Pentru versiuni mai vechi decât ediția activată, rămân necesare backup-urile compatibile anterior activării. Nu șterge datele site-ului.
- `compat.json`: 13 ediții × AND/GIB/CAN, 195 comenzi identice byte, start, minut 15, raport, next, citire standard și compact în ambele sensuri cu motorul exact R24.7D.4. Acesta nu înlocuiește migrările istorice Git.

## 2. Reevaluare eligibilitate și audit Basic

Limita maximă de accidentare generată de kernel este 28 zile. Pentru cele 174 divizii din catalog, verificăm atât mărimea de bază, cât și +1 (clubul managerului), în formula reală a zilei de campionat; conservator 3 runde de cupă națională în divizii inferioare și până la 10 runde în prima ligă (3 națională, 3 continentală, 1 Supercupă, 3 mondială). Ultima zi maximă 338; expirare cel târziu la 366, egal cu prima zi a sezonului următor. `prune` elimină accidentarea ajunsă la termen, nu suspendarea. Conflictul `registrationInjuryConflict` la rollover nu a apărut natural și nu rezultă din acest calendar legal curent. Păstrăm protecția defensivă; nu este demonstrație pentru alt catalog, durate mai lungi, istoric modificat sau toate coliziunile de sancțiuni. Coada sancțiunilor este încă provizorie și poate permite joc înaintea activării; proprietarul trebuie să decidă politica strictă versus simplificată. Nu ștergem sancțiuni ca să treacă testele.

Matrice B01–B46: **19 D / 25 P / 2 N**, anterior 17/27/2. B30 promovat pe test integrat watchlist/scouting datat cu sursă și estimare/restore/quote expirat fără mutație la refuz; B45 promovat pe scenariul explicit local/fixture: opt proiecții private refuzate actorului rival, alt scope respins, public fără date rezervate, RO/EN și monedă schimbate prin UI fără rescrierea salvării sau a proiecțiilor. Nu registru complet al ofertelor sau securitate online. B42 rămâne P; motorul efectiv gestionează doar clubul fondatorului. O01–O12 online rămân 12/12 nevalidate. B20 și B22 rămân N. Toate cele 25 P sunt inventariate în matrice, fără derogări tacite.

## 3. Longevitate: ediția complet activată R24.7D.4, motor identic în R24.8

45 sezoane **executate în acest audit**, 3 traiectorii (AND/GIB/CAN); CAN primele 5 sezoane refac configurația anterioară R24.7D.4, nu le numărăm a doua oară ca traiectorii independente. AND și GIB au ediția sportivă opusă probei istorice D.4, nu este un A/B cu orizont egal și nu deducem efect cauzal. Politica activă din `check-r247d4-long.mjs`: sponsor, reînnoiri, rotație formații, delegare, cumpărări/liberi/vânzări, împrumuturi și înscrieri la ferestre; fără modificare sintetică a scorurilor, loturilor, soldurilor sau contractelor.

| Carieră | Seed | Ediție | Sezoane | Sold final sezon | Comenzi | Standard/compact după rollover (bytes UTF-8) |
|---|---:|---|---:|---:|---:|---:|
| AND | 2026 | calibrată | 25 | 479.110 EUR | 2.290 | 1.502.827 / 722.919 |
| GIB | 17 | standard | 10 | 321.377 EUR | 1.065 | 629.696 / 297.926 |
| CAN | 42 | calibrată | 10 | 214.243 EUR | 953 | 633.516 / 300.154 |

4.308 comenzi; 274 tranzacții manager (8 cumpărări, 49 liberi, 39 vânzări, 88 împrumuturi ieșire, 15 intrare, 75 reciproce); 90 schimburi autonome AI, 784 roundtrip-uri minut 15, 90 checkpoint-uri anuale + 3 finale standard/compact. Verificări: ID-uri unice în stări incluzând pool/rezerve, lot/listă, sold registru, fonduri AI și tranzacții reconciliate, salariu/scadență împrumuturi de ieșire conservate la revenire; toate cele 103 împrumuturi unilaterale finalizate cu revenire în traseele respective. Zero arierate salariale la checkpoint-urile anuale, nu dovadă că nu pot apărea în alte strategii. 136 prezențe de sancțiuni păstrate la rollover (nu jucători unici). Solduri mari și chiar creștere la cluburi pasive rămân risc anterior; noile probe sunt management activ, nu A/B. Nu declarăm echilibru universal.

AND după 25 sezoane: reducere compact UTF-8 51,896%; trei copii compacte identice ar reprezenta aproximativ 4.337.514 bytes UTF-16 (plus chei), sub modelul 5 MiB. Aceasta este **proiecție aritmetică** pe envelope ASCII, nu experiment quota cu trei cariere și nu quota reală. Nu s-au măsurat timpi/RAM pe telefon. R24.7B are separat test model efectuat pe checkpoint vechi. Continuă evaluarea adapterului IndexedDB dacă datele reale o impun.

## 4. Verificări executate și limite

Mediu Node 22.16.0 (nu Node24); Chromium local. QA în `docs/r248-qa/`.

| Probă | Stare | Rezultat |
|---|---|---|
| Static, inventar PWA și fișiere protejate | PASS | 419/419 |
| Regresii țintite (R23/R24 + offline/codec/localizare) | PASS | 298/298, 7 teste R24.8 noi incluse; nu aduna rerulările |
| Fondare ediția completă | PASS | 79/79 asociații; catalog 174 divizii × 2 mărimi verificat |
| Cross-read și comenzi R24.7D.4 | PASS | 39 trasee, 195 comenzi exacte |
| Chromium izolat | PASS | 10/10, zero page errors, DOM 390 px, două preferințe, import compact explicit standard, alt slot intact |
| Upgrade Service Worker Node VM | PASS | 8/8, bytes/hash real al asset-urilor; CacheStorage/fetch/events simulate |
| Motor clasic Node VM (`test:engine`) | PASS | ROU/ENG/CAN seed2917, câte un sezon, 54/55/17 meciuri manager, fără erori/avertismente în raport |
| Suita extinsă a arhivei (`test:unit:archive`) | PASS | 637/637 execuții în suita arhivei, inclusiv 87 Master, 8 offline. Suita a pornit cu 6 din cele 7 teste R24.8; B30 adăugat ulterior a trecut în regresia finală 298/298. Nu cumula suitele suprapuse și nu echivala cu `npm test`. |
| Migrări istorice `test:migration` | BLOCKED | Runner 0/6 PASS, 6 erori `git show`, lipsă `.git`; codul migrărilor nu a putut fi probat |
| HTTP loopback real | BLOCKED | `net::ERR_BLOCKED_BY_ADMINISTRATOR`, zero probe de stocare efectivă |
| CI Node24, PWA/HTTPS, telefon/desktop fizic, quota reală și Drive autorizat | NOT RUN | Nu se pot certifica prin izolat/VM; lipsesc Git/Node24/originea accesibilă/dispozitive/cont de test |
| Feedback real al jucătorilor | NOT RUN | Nicio accesare de date reale; necesită sesiuni voluntare |

Chromium izolat = assets injectate, CSP eliminat pentru harness, stocare simulată, rețea blocată, module Stability/Drive/Cloud excluse. Nu este PWA instalată sau validare de securitate pe web. Preferințele au fost schimbate efectiv prin UI; autoritatea e un fixture local, nu autentificare server. `origin.json` înregistrează încercarea directă fără ocolirea politicii browserului.

### Reproducere

```sh
npm run pwa:generate
npm run check:static
npm run test:r248
node --test tests/r23*.test.mjs tests/r24*.test.mjs tests/global-offline.test.mjs tests/r19-codec.test.mjs tests/r22-localization.test.mjs
node scripts/check-r248-compat.mjs /cale/catre/R24.7D.4 docs/r248-qa/compat.json
node scripts/check-r248-upgrade.mjs /cale/catre/R24.7D.4 docs/r248-qa/upgrade.json
python scripts/check-r248-browser-isolated.py . docs/r248-qa/browser.json
python scripts/check-r248-origin.py docs/r248-qa/origin.json
node scripts/check-r247d4-long.mjs docs/r248-qa/AND-25-active.json AND 2026 25 calibrated active terms
node scripts/check-r247d4-long.mjs docs/r248-qa/GIB-10-active.json GIB 17 10 standard active terms
node scripts/check-r247d4-long.mjs docs/r248-qa/CAN-10-active.json CAN 42 10 calibrated active terms
npm run test:engine
npm run test:unit:archive
# Numai in checkout Git complet si cu Node24/Playwright instalat:
npm ci
npm test
```

## 5. Gate și propunere următoare

Nu publicăm, nu mergem în Advanced/multiplayer și nu declaram Basic complet. R24.8.1 propus: (1) decizie proprietar asupra scope-ului (Basic 1.2 strict sau standard nou revizuit explicit) și politica sancțiunilor; (2) staging separat, Git/CI, PWA, sloturi și telefoane reale; (3) corecții prioritare ale problemelor demonstrate și calibrare economică pe scenarii adverse; (4) feedback voluntar și acceptanță proprietar. Documentează exact orice derogare, nu o ascunde în matrice. R24.8 nu aprobă lansarea.
