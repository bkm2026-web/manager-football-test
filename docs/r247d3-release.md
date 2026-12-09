# R24.7D.3 — Market, Contracts & Eligibility (candidat, nepublicat)

**Baza exactă:** `MF-Football-World-R24.7D.2-Candidat.zip`, 1.216 fișiere, SHA-256 `be4426fd3848c9c7f9c7c6584e57724462258f544a815f03ff1da67a7b8973cf`, CRC verificat. Build `3.1-seven-worlds-rc8-master-integration-r11-3-r24.7d3`. Arhivă, nu checkout Git. Nu s-au accesat repository live, datele jucătorilor sau cloud. Parametrii sunt propuneri tehnice ale candidatului, nu reguli aprobate de proprietar.

## 1. Activare, oferte și contracte

- Market/Piață → Oferte, contracte și eligibilitate → Activează noile reguli de piață, cu lot variabil activ, între meciuri în `ready`, fără cupă curentă; confirmare de export. `marketTerms={version:1,openingDay,firstDeal}` și format portabil `mf-r24.7d3`. Activarea nu schimbă soldul, RNG, lotul sau contractele existente. `firstDeal` delimitează exact tranzacțiile vechi inclusiv în aceeași zi. Restart păstrează opțiunea și reconstruiește cariera. Carierele fără opt-in rămân identice byte, inclusiv R24.7D.2. Downgrade numai cu backup anterior activării, nu prin simpla revenire la stocare standard. Nicio migrare automată și nu șterge datele site-ului.
- `js/r24-market.js`: read model determinist, fără scriere, token `quote` legat de ziua sportivă, tip, ID jucător, club și preț/taxă împrumut; `expiresDay=day+1` exclusiv. Valabil doar în ziua curentă și în fereastra deschisă; verificare la comandă, plus verificarea eligibilității și bugetului curent. Oferte din etapa următoare au token nou, chiar dacă prețul nu s-a schimbat. Nu este semnătură criptografică și nu există ceas real, oferte negociate sau registru al tuturor ofertelor neconfirmate. Termenii confirmați sunt persistenți în `deal.terms`, validați la restaurare. Fără consum RNG la browsing.
- Alegerea duratei permanente 1/2/3 sezoane inclusiv cel curent, pentru cumpărare, liber și înlocuitor la vânzare. `deal.terms` conține `quote,expiresDay,years,contractEnd,wage`; expirarea este sfârșitul sezonului ales, salariul Basic existent, EUR la 30 zile. `Q.advance` inițializează profilul nou la valorile confirmate. Pentru împrumuturi, finalul sezonului curent, fără durată arbitrară și fără reînnoire a contractului împrumutat. Pentru vânzare fără înlocuitor câmpurile de contract sunt null. Contractele active și istoricul vechi nu sunt rescrise. Politica de înlocuire la expirare și reînnoirea veche sunt păstrate; nu există clauze/negociere salarială/registru integral al reînnoirilor.

## 2. Împrumut fără schimb și eligibilitate

- `market-loan` cu `mode:'expand'`: clubul managerului primește un fotbalist eligibil sub 36 ani, fără a ceda unul propriu, dacă are loc sub 24. AI își păstrează 18 printr-un înlocuitor temporar liber din pool, același post; dacă nu există, oferta nu este disponibilă. Taxă existentă (10% din valoare), debit/credit unic reconciliat, salariu la manager și profil temporar. Jurnal `kind:'loan',mode:'expand',out:null,aiReplacement:record`. ID-ul rămâne unic; temporarul AI revine în pool la final de sezon și fotbalistul împrumutat la clubul cedent. Minutele din perioada managerului și cele anterioare transferului se combină pentru dezvoltarea anuală a împrumutatului; istoria managerului/cupei se capturează înainte de revenire. Statisticile înlocuitorului temporar revin la zero în pool; fără carieră AI completă.
- `sizeAt` include împrumutul numai în sezonul său. `canReduce` și validatorul verifică acoperirea permanentă de 2 GK/6 DEF/6 MID/4 FWD fără împrumutații de intrare; maxim 24 total, maximum 8 tranzacții/fereastră, o tranzacție/jucător/sezon. După revenire se recompletează XI și se scoate profilul temporar. Core, sloturi standard/compact, cupă, istoric, proprietate și salarii rămân pe aceeași tranzacție. Împrumuturile reciproce anterioare rămân disponibile. Nu împrumut unilateral de ieșire, recall/negociere sau contracte persistente AI; acoperirea permanentă nu este registru separat de înscriere competițională.
- `js/r24-calendar.js`: după opt-in, la rollover se elimină restricțiile celor dispăruți din loturile domestice și se expiră accidentările după ziua absolută; sancțiunile pe competiție ale jucătorilor rămași se păstrează până la meciul clubului. **Excepție explicită** pentru cei mutați la returnarea împrumuturilor (inclusiv reciproce și temporarul AI): se aplică resetarea anterioară, pentru a evita două restricții simultane pe același post cu lot minim. Nu dovedește eligibilitatea completă; ligile inactive proiectate nu au executare etapă cu etapă a sancțiunilor, plafonul de un incident/post și lipsa acumulării galbenelor rămân. Regulile cupelor/calificării și kernel-ul de meci sunt identice byte.

## 3. Limitarea unei strategii de lichidare repetată

Nu adăugăm taxă artificială sau reducere de sold/contracte active. Noile semnări fără taxă (liberi inclusiv înlocuitor la vânzare), efectuate după `firstDeal`, pot fi vândute numai după cel puțin un sezon încheiat de la semnare și minimum 900 minute domestice de campionat cumulate în sezoane încheiate de la semnare. Minutele sunt preluate din arhiva existentă, nu din estimări; aceeași regulă în read model, `buyer` și validatorul istoricului. Jucătorii semnați anterior sunt exceptați. Nu limitează vânzarea fotbaliștilor formați în club sau achiziționați contra cost, nici plecarea prin expirare. UI explică motivul și progresul în Piață → Vânzări. Pragul este experimental: poate reduce lichiditatea rezervelor, nu este regulă a federațiilor reale. Test controlat de fotbalist rezervă blocat și titular cu ≥900 minute deblocat. Nu dovedește absența tuturor exploatărilor; nu se modifică tarifele R24.7C, venitul periodic, rezerva 1500 EUR sau costurile de bază.

## 4. Simulări naturale și comparație

Strategii prin comenzi publice, fără editarea scorurilor, loturilor, soldurilor sau contractelor. 35 sezoane distincte: 25 cu opt-in și 10 control fără opt-in (runtime nou demonstrat identic cu R24.7D.2 pe traseele de paritate). 3.161 comenzi, 620 restaurări minut 15, 70 checkpoint-uri înainte/după rollover + 7 verificări finale compact/standard, 70 schimburi autonome AI. Cu opt-in: 2.253 comenzi, 440 restaurări, 50 checkpoint-uri + 5 finale, 112 tranzacții (9 cumpărări, 45 liberi, 28 vânzări, 28 împrumuturi de intrare, 2 reciproce), 50 schimburi AI, 37 prezențe ale unor sancțiuni păstrate la rollover (nu jucători unici). Control: 908 comenzi, 180 restaurări, 20 checkpoint-uri + 2 finale, 60 tranzacții (36 liberi, 24 vânzări), 20 schimburi AI. Nicio restanță salarială la checkpoint-uri anuale.

### Management activ (3 × 5 sezoane cu opt-in)

Sponsor local, reînnoiri, rotație între formații, delegare, cumpărări/liberi/vânzări, împrumut când este loc în lot; recurs la reciproc dacă nu. Toate 28 de împrumuturi unilaterale s-au încheiat la rollover, cu scăderea corectă a mărimii lotului. 1.379 comenzi, 82 tranzacții proprii, 30 schimburi AI, 260 restaurări minut 15, 30 checkpoint-uri + 3 finale.

| Carieră | Ediție | S1 EUR | S2 EUR | S3 EUR | S4 EUR | S5 EUR | Împrumuturi de intrare |
|---|---|---:|---:|---:|---:|---:|---:|
| AND 2026 | standard | 44.664 | 63.424 | 95.836 | 100.063 | 128.811 | 9 |
| GIB 17 | calibrată | 46.856 | 55.129 | 90.388 | 83.476 | 109.341 | 10 |
| CAN 42 | calibrată | 45.450 | 51.200 | 82.906 | 65.792 | 87.738 | 9 |

### Politică de semnare gratuită și revânzare (2 perechi × 5 sezoane)

Aceeași inițializare și strategie: completare gratuită la 24; în fiecare fereastră vânzarea a până la 4 dintre foștii liberi eligibili și completarea lotului; fără delegare/tactică nouă; sponsor local și reînnoiri. În ediția nouă, contractele permanente noi sunt explicit 3 sezoane, în control durata provine din profilul existent; sancțiunile diferă la rollover. Nu este izolare cauzală a unui singur parametru sau comparație cu strategia activă.

| Carieră | Sold S5 control | Sold S5 opt-in | Vânzări control → opt-in | Încasări vânzări control → opt-in |
|---|---:|---:|---:|---:|
| AND 2026 standard | 197.131 € | 155.490 € | 12 → 5 | 80.850 → 36.120 € |
| GIB 17 calibrată | 188.354 € | 136.599 € | 12 → 4 | 94.080 → 35.070 € |

Reduceri sold 21,12% / 27,48%; venituri din vânzări 55,32% / 62,72%. În S1 soldurile sunt identice între perechi (54.268 / 60.970 EUR). În sezonul 5 excedentul rămâne important. Nu se pretinde economie sustenabilă, realism universal sau calibrare umană. Rezultatele complete pe sezon, minute, jurnal tranzacții, stocare și număr comenzi în `docs/r247d3-qa/*-*.json`.

## 5. Verificări tehnice

- Node 22.16.0, static 419/419 PASS, 280 teste unitare distincte selectate (268 precedente + 12 noi). Teste noi: opt-in/restart, quote expirat, contract 1–3 ani și expirare, împrumut unilateral/revenire/eligibilitate, blocare revânzare și deblocare după minute, sancțiune la rollover (fixture controlat), tampering, retry compact, cumpărare/vânzare cu înlocuitor și activare după tranzacție veche în aceeași zi. Corecții ale testelor inițiale: `journey` absent înainte de primul sezon și mod `period` în loc de `full` la avans; raportăm numai rezultatul final. Nu `npm test` integral sau CI Node24.
- 1.966 comenzi identice cu arhiva R24.7D.2 în 24 trasee (AND2026/GIB17/CAN42 × legacy/basic/club/calibrated/management/management-calibrated/roster/roster-calibrated), câte un sezon complet, roundtrip ambele sensuri și compacte. R24.7D.2 respinge noul format explicit. Prima rulare de orchestrare concurentă a depășit timeout; rerulare independentă completă, raport `compat.json`.
- Chromium izolat 9/9, zero page errors, clickuri reale, quota simulată, refuz quote expirat injectat în DOM, selectare contract, paritate Node pentru semnare liberă și împrumut, afișare progres 0/900, compact minut 15→30, termen la etapa următoare, RO/EN la 390 px, restart, slot independent. Assets injectate, localStorage simulată, CSP/Drive/stability excluse, fără navigare reală/telefon/PWA. Captură `r247d3-market-mobile.png`.
- Upgrade service worker 8/8, Node VM, 59→59 assets reale și hash-uri, CacheStorage/fetch simulate. 13 fișiere protejate identice byte cu baza, incluzând motor R22, kernel R23, finanțe, competiții, club, catalog, codec, local session, Drive/OAuth și CNAME (`protected.json`). Calendarul este modificat intenționat numai la rollover după opt-in. Cheile sloturilor și limitele de stocare sunt păstrate.

## 6. Reproducere

```sh
npm run pwa:generate
npm run check:static
npm run test:r247d3
node --test tests/r23*.test.mjs tests/r24*.test.mjs tests/global-offline.test.mjs tests/r19-codec.test.mjs tests/r22-localization.test.mjs
node scripts/check-r247d3-compat.mjs /cale/catre/R24.7D.2 docs/r247d3-qa/compat.json
node scripts/check-r247d3-upgrade.mjs /cale/catre/R24.7D.2 docs/r247d3-qa/upgrade.json
python scripts/check-r247d3-browser-isolated.py . docs/r247d3-qa/browser.json
node scripts/check-r247d3-long.mjs docs/r247d3-qa/AND-active.json AND 2026 5 standard active terms
node scripts/check-r247d3-long.mjs docs/r247d3-qa/GIB-active.json GIB 17 5 calibrated active terms
node scripts/check-r247d3-long.mjs docs/r247d3-qa/CAN-active.json CAN 42 5 calibrated active terms
node scripts/check-r247d3-long.mjs docs/r247d3-qa/AND-flip-old.json AND 2026 5 standard flip old
node scripts/check-r247d3-long.mjs docs/r247d3-qa/AND-flip-new.json AND 2026 5 standard flip terms
node scripts/check-r247d3-long.mjs docs/r247d3-qa/GIB-flip-old.json GIB 17 5 calibrated flip old
node scripts/check-r247d3-long.mjs docs/r247d3-qa/GIB-flip-new.json GIB 17 5 calibrated flip terms
```

## 7. Restanțe și următorul increment

**17 D / 27 P / 2 N**, fără promovări noi; `r247d3-market-acceptance.md`. B05/B08/B25/B26/B30/B35/B40 rămân parțiale. R24.7D.4 propus: registru de înscriere și reguli competiționale versionate, eligibilitate completă la revenirea împrumuturilor, împrumut unilateral de ieșire și decizie explicită a proprietarului asupra limitelor simulării AI Basic; apoi R24.8 gate final (Node24/Git/migrations/npm test integral, HTTPS/PWA update/rollback, quota reală, telefon fizic, Drive și feedback voluntar), nu declara Basic complet prematur. O01–O12 online nevalidate; fără Advanced și fără publicare până la acceptanță. Nu șterge datele site-ului.
