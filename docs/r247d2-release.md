# R24.7D.2 — Squad & World Completion (candidat, nepublicat)

**Baza exactă:** `MF-Football-World-R24.7D-Candidat.zip`, 1.189 fișiere, SHA-256 `eb34f04b071708a54fd6b8899f85c37b3fd657caf4cca26f56fee17717d73dd5`, CRC verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.7d2`. Arhivă, nu checkout Git. Nu s-au accesat repository live, datele jucătorilor sau cloud. Parametrii și împărțirea incrementelor sunt propuneri tehnice ale candidatului, nu decizii aprobate de proprietar.

## 1. Lotul managerului

- Market/Piață → Lot variabil/Flexible squad → activare confirmată după export. Numai Club Basic, înainte de meci în `ready`, fără cupă curentă. `rosterBasic={version:1,openingDay,aiDeals:[]}`, format portabil `mf-r24.7d2`. Nu modifică sold, RNG, calendar, lot, regulile echilibrate sau instrumentele de management la activare. Nu activează automat pentru cariere noi ori vechi; restart păstrează opțiunea dar reconstruiește lotul de 18 inițial. Versiunea R24.7D veche nu citește noul format, nici dacă reveniți din compact la standard. Downgrade numai cu backup anterior activării. Nu șterge datele site-ului.
- Lot 18–24 jucători, minimum pe post 2 GK / 6 DEF / 6 MID / 4 FWD pentru acoperirea tuturor celor cinci formații și a regulii actuale de indisponibilitate. Limita 24 și pragurile sunt conservatoare; nu pretindem regulile de înscriere ale federațiilor reale. Cumpărarea și semnarea unui liber pot fi independente de plecare; vânzarea fără înlocuitor e permisă doar pentru surplus eligibil, cu ofertă AI și acoperirea postului. Schimburile vechi și împrumuturile reciproce rămân disponibile. 8 tranzacții proprii/fereastră, maximum o tranzacție/jucător/sezon inclusiv schimburile autonome. Recrutarea nu impune plecare și nu schimbă XI confirmat; la vânzarea unui titular XI se completează eligibil. Căpitanul plecat este eliberat de managementul existent.
- `js/r24-market.js`: `mode:'expand'` sau `'reduce'` pentru comenzi existente `market-buy`, `market-free`, `market-sell`; în jurnal `in` ori `out` este explicit null, fără jucător fictiv de înlocuire. `sizeAt` reconciliază numărul de jucători din istoricul tranzacțiilor. Clubul AI cumpărător/vânzător păstrează lot de 18 prin mecanismul de înlocuire existent. Transferul folosește soldul unic și rezerva 1500 EUR; taxele și formulele de salarii nu s-au modificat. Fiecare nou jucător intră în profiluri, scadențe, salarii și antrenament. Expirările și pensionările înlocuiesc poziția la rollover ca înainte; nu există eliberarea voluntară fără vânzare. Limita registrului salarial este extinsă până la 24 × 48 EUR/30 zile numai după activare; nu se rescriu salariile sau scadențele istorice.
- Validarea ligii, meciului, cupelor, arhivelor de jucători și loturilor istorice folosește mărimea reală și versiunea de la sezonul respectiv. Teste de unicat ID, apartenență, număr, profile, jurnal și roundtrip; formatul vechi rămâne pentru carierele fără opt-in. Edițiile standard/calibrată nu se schimbă. Nicio relaxare a plafonului incidentelor pe post, nicio acumulare nouă a cartonașelor și nicio schimbare a resetului eligibilității la rollover.

## 2. Continuitatea AI (Basic limitat)

- În divizia domestică activă, la intrarea în `ready` după prima etapă (round 1), respectiv la începutul ferestrei de mijloc (round floor(N/2)), două cluburi AI pot schimba doi jucători pe același post. Maximum un schimb pe fereastră, dacă există opțiune eligibilă. Fereastra de start poate fi ratată dacă opt-in se face după checkpoint. Alegere deterministă: cel mai mare câștig de calitate de minimum 5 pentru cumpărător; ordinea club/rol și ID stabile, cumpărătorul plătește diferența valorilor Basic, vânzătorul acceptă jucătorul mai slab și primește diferența. Nu este negociere, optimizare multi-obiectiv, wage cap sau strategie de club sofisticată.
- Registru `rosterBasic.aiDeals` cu ID, zi, sezon, fereastră, cele două cluburi, snapshot-uri fotbaliști și diferență EUR. Suma fondurilor de transfer AI nu se schimbă prin schimb; niciun debit în soldul managerului. Se păstrează ID-ul, energia, minutele și statisticile sezoniere ale jucătorilor mutați în schimb autonom. Înlocuirile forțate din tranzacțiile managerului păstrează vechea politică de reset a statisticilor curente. Registrul determină proprietarul actual și istoric pentru validarea cupelor; jucătorii implicați sunt blocați pentru alte tranzacții în sezon. Fondurile sunt reconciliate cronologic împreună cu tranzacțiile managerului și granturile anuale. Fără RNG suplimentar, comenzi extra sau procese în background.
- Core emite `roster.enabled` și `market.ai.exchange` în tranzacția existentă. UI istoric arată ultimele 12 schimburi și totalul, inclusiv numele, direcția și plata; istoricul integral rămâne în salvare. Nicio simulare AI-AI în divizii inactive sau străinătate, fără contracte și salarii AI complete, piață externă sau multiplayer.

## 3. Verificări

- Node 22.16.0: static 419/419 PASS, 268 teste distincte (256 preexistente + 12 noi) în suita R23/R24 și offline/codec/localizare selectată; nu `npm test` integral sau CI Node24. Noi: activare/restart, semnare/cumpărare, plafon, vânzare, eligibilitate, forme, salarii, AI determinist și fonduri, împrumut/cupe, paritate rapid/segmentat, compact/rollback/retry, invalid state și activare după un sezon istoric. O aserțiune inițială compara întregul obiect finance după `next`; corectată să verifice soldul și registrul, deoarece `throughDay` avansează legitim. Testele finale trec.
- 1.450 de comenzi identice byte cu runtime-ul exact R24.7D în 18 trasee (AND2026/GIB17/CAN42 × legacy/basic/club/calibrated/management/management-calibrated), câte un sezon complet, cu tranzacții și cupe unde aplicabil. Roundtrip în ambele sensuri și compacte; vechiul runtime respinge explicit noul format. Nu toate migrările istorice Git.
- Chromium izolat: 8/8 PASS, zero page errors, clickuri reale; opt-in/cancel/esec quota simulată, semnare/cumpărare fără eliberare, paritate cu comanda Node, compact minut 15–30, afișare schimb AI și istoric null, import din fixture naturală de sezon 2 și vânzare fără înlocuitor, RO/EN 390 px, restart și sloturi izolate. Assets injectate, localStorage simulată, CSP/Drive/stability excluse, fără navigare reală HTTP/HTTPS, telefon sau PWA instalată. Captură `r247d2-market-mobile.png`.
- Upgrade service worker: 8/8, Node VM, 59→59 assets reale și hash-uri, CacheStorage/fetch simulate; nu upgrade fizic. 14 fișiere protejate identice byte cu baza, incluzând motor R22, kernel meci R23, calendar, finanțe, club, competiții, codec, Drive/OAuth și CNAME (`protected.json`).

## 4. Cariere naturale (3 × 5 sezoane)

Strategie sintetică, fără editarea rezultatelor, lotului, contractelor sau soldului: sponsor local, reînnoire colectivă, rotație între toate cele cinci formații, delegări, extindere la 24 în S1 prin cumpărări/liberi, vânzări de surplus ulterior, completări S2/S4, împrumut reciproc în fiecare sezon, cupe disputate. Nu este comparație cauzală A/B a tarifului sau a strategiei. Toate cele trei cariere au traiectoria 24 → 24 → 21 → 21 → 18 la sfârșitul sezoanelor. Total **15 sezoane noi, 1.372 comenzi, 75 tranzacții proprii (9 cumpărări, 21 liberi, 30 vânzări, 15 împrumuturi), 30 schimburi autonome, 260 restaurări minut 15, 30 checkpoint-uri înainte/după rollover + 3 verificări finale**, identități unice, sold și fonduri reconciliate, fără restanțe la checkpoint-urile anuale.

| Carieră | Ediție | S1 EUR | S2 EUR | S3 EUR | S4 EUR | S5 EUR | Ultimul loc | Bytes final standard / compact |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| AND 2026 | standard | 40.106 | 56.536 | 91.846 | 114.764 | 154.971 | 8 | 362.545 / 170.530 |
| GIB 17 | calibrată | 39.927 | 50.333 | 80.329 | 103.554 | 151.751 | 7 | 332.644 / 157.538 |
| CAN 42 | calibrată | 35.446 | 43.865 | 80.307 | 101.767 | 145.666 | 3 | 316.366 / 153.002 |

Solduri înainte de rollover, mărimea finală după S5→S6. Nu demonstrează echilibru: lichidarea repetată a surplusului și semnările gratuite pot genera excedent important. Nu am ascuns rezultatul prin ajustări retroactive; următoarea calibrare trebuie să testeze oferta AI, limitele și costurile de recrutare, salariile, strategii pasive/active și exploatări posibile. Păstrăm contractele active și istoricul; nicio recapitalizare artificială.

## 5. Reproducere

```sh
npm run pwa:generate
npm run check:static
npm run test:r247d2
node --test tests/r23*.test.mjs tests/r24*.test.mjs tests/global-offline.test.mjs tests/r19-codec.test.mjs tests/r22-localization.test.mjs
node scripts/check-r247d2-compat.mjs /cale/catre/R24.7D docs/r247d2-qa/compat.json
node scripts/check-r247d2-upgrade.mjs /cale/catre/R24.7D docs/r247d2-qa/upgrade.json
python scripts/check-r247d2-browser-isolated.py . docs/r247d2-qa/browser.json
node scripts/check-r247d2-long.mjs docs/r247d2-qa/AND-2026-standard.json AND 2026 5 standard
node scripts/check-r247d2-long.mjs docs/r247d2-qa/GIB-17-calibrated.json GIB 17 5 calibrated
node scripts/check-r247d2-long.mjs docs/r247d2-qa/CAN-42-calibrated.json CAN 42 5 calibrated
```

## 6. Limite și următorul pas

Audit Basic 1.2: **17 D / 27 P / 2 N**, fără promovări noi. Vezi `docs/r247d2-squad-world-acceptance.md`. R24.7D.2 reduce lacunele B05/B08/B32, nu le închide. Propun R24.7D.3: eligibilitate (sanțiuni la rollover, reguli de înscriere), contracte și termene de ofertă, împrumuturi, reguli competiționale și audit de echilibrare a pieței. R24.8 — acceptanță finală numai după completări și gate-uri reale (CI Node24/Git/migrări, PWA/HTTPS, quota, telefon, Drive, feedback). Nu Advanced sau online. Nicio publicare, merge ori ștergere de date fără acceptanța proprietarului.
