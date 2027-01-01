# R23.3 — Managerul pe banca tehnică

9 decembrie 2026 · build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.3` · candidat local, nepublicat. Bază: arhiva completă R23.2 furnizată în conversație, nu checkout Git și nu versiunea live verificată. Scop: apropierea de 1.0 Beta, în spiritul **Start small. Dream big.** și al cartei R23.

## Ce primește managerul

- Meciul poate fi jucat în intervale de 15 minute, cu intervenții la 15, 30, 45, 60 și 75. Startul rapid până la pauză și avansul rapid până la pauză/final rămân opționale. Nu există cronometru real sau obligația de a urmări meciul continuu.
- Tactica activă și maximum cinci schimbări pe același post pentru întregul meci, fără reintrare. Managerul confirmă intervenția înainte de avans. Modificările afectează doar viitorul și nu rescriu planul de dinaintea meciului pentru etapa următoare. Închide și redeschide la orice oprire confirmată; drafturile neconfirmate nu sunt salvate.
- Scor, șuturi, momente, progresul minutelor și contribuții nominale (goluri, șuturi, pase înaintea șuturilor, parade) provin din jurnalul efectiv. Feedback-ul compară ferestre egale, până la 15 minute înainte și după ultima intervenție. Nu susține că intervenția este cauza statisticilor. Asistentul sugerează în funcție de stilul adversarului, șuturi și energie; nu schimbă automat deciziile managerului.
- Revenire: adversarul următor, ultimul rezultat, forma, puncte până la poziția țintă (promovare sau primul loc), meciuri rămase, golgheterul și tânărul cu cele mai multe minute în sezon; palmares agregat din istoricul carierei. Fără premii de conectare, penalizare pentru absență sau rezultate garantate. Datele nu măsoară retenția.
- Interfață RO/EN: cardul R23.3 accesibil din pagina existentă a carierelor. În meci, acțiuni imediat după scor; jurnalul detaliat poate fi deschis, iar butonul de tactică duce la deciziile managerului. Nicio nouă administrație economică sau piață de staff.

## Arhitectură și compatibilitate

`js/r23-match.js`: o singură funcție de avans folosită de meciul rapid și cel pe intervale, același RNG, aceleași formule de ocazii și consum de energie ca R23.2. AI încă folosește planul de la start; nu are reacție tactică nouă. Nu este simulare fizică 2D și xG rămâne estimare provizorie.

`js/r23-career.js`: comenzi kickoff și advance, fază live și minut explicit, o singură decontare la 90. Citirea unei salvări R23.1/2 nu o modifică. După intrarea explicită în modul segmentat, markerul sportVersion=3 și formatul mf-r23.3 persistă; versiunea R23.2 nu citește acest format. Aceeași cheie R23 (`mf.r23.1.preview.career`), export JSON cu checksum, import doar într-un slot liber. Exportă o copie înainte de upgrade/downgrade. Nicio migrare, conversie, suprascriere sau ștergere a carierelor R22; motorul `js/engine.js` SHA-256 `53cd9d639a3bde28c4b920513f4f8a90aa06ef6cd5542ee761fae585b87c658b`, codec, Drive/OAuth, cloud, stability, aliasul și catalogul R23 sunt identice cu baza. Actualizate ID PWA, inventar/digesturi; upgrade real netestat.

## Verificări efectuate (Node 22.16.0)

- `npm run check:static`: 339/339 PASS. `npm run test:r233`: 42/42 (30 precedente + 12 noi). Teste R22 țintite (R22 localizare, MF177 codec, R18 onboarding): 12/12. Nu s-a rulat npm test integral.
- `node scripts/check-r233-parity.mjs EXTRACTED_R232_ROOT docs/r233-qa/parity.json`: trei perechi AND2026, ROU42, CAN2917, câte două sezoane. 366 stări comparate octet cu octet pe traseul rapid R23.2 vs R23.3, inclusiv citirea exportului vechi. Separat șase sezoane în modul segmentat, 112 meciuri ale utilizatorului, 600 meciuri totale din ligile active, 336 intervenții și 560 restaurări. Reconciliere goluri, minute, puncte și păstrarea prefixului jurnalului. Politică sintetică: presing intens la 15, rezervă atacant la 45, presing redus la 60. Nu este test de performanță a utilizatorului sau de calibrare pe fotbal real.
- Chromium izolat: 11/11 parcurs nou + 14/14 parcurs anterior. Capturi în `docs/r233-qa/`, 320/390/768/1440 CSS px, schimbare RO/EN cu drafturi păstrate, reluare minut 15, tactică la 15 și 60, export/import, carieră R22 sintetică redeschisă cu aceiași bytes. Zero page errors în cele două rapoarte finale. Am compactat scorul și mutat acțiunile mai aproape după inspecția capturii inițiale; am rerulat ambele suite. Injectare de resurse locale, CSP eliminat doar în harness, localStorage/cache R22 simulate, stability/cloud/Drive excluse; nu este test PWA/HTTP/telefon/Drive real. Nu s-a încercat navigarea HTTP în această etapă.

## Ce mai lipsește înainte de 1.0 Beta

Prioritatea R23.4: recrutare și alocare sportivă simplă încă din primul sezon; decizii pentru lot în cursul carierei, nu economie contabilă, și o progresie de jucători clară. Apoi competiții internaționale simplificate și o cale de lansare sigură cu modul clasic disponibil. Testăm real pe Android, actualizare/rollback PWA, offline, export/restore și Drive; definim exact ce este disponibil pentru noua carieră. Nu promitem migrare dacă nu există. Păstrăm accesul celor aproximativ zece jucători la carierele lor și solicităm feedback voluntar despre claritatea meciului și revenire. Nu s-a verificat sau modificat repo live, nu s-a publicat și nu se declară acceptare.
