# MFW R25.10.25 — Unified Match Engine & Consolidated Acceptance

**Status:** motor unic integrat, candidat cumulativ nepublicat. Acceptare locală automatizată; acceptarea fizică/PWA și aprobarea proprietarului rămân deschise. Nu se face merge sau publicare.

## 1. Decizia de produs

Utilizatorii nu mai selectează motoare, generații de motor sau opțiuni experimentale. Se adoptă o singură configurație: diversitate tactică .16, calitatea contextuală a ocaziilor .18, selecția paselor .22, compactitatea defensivă .23, sprijinul selectiv GK .24. Profilul este obligatoriu la meciurile noi ale carierei curente. Automat, Semiautomat și Manual reprezintă controlul tactic, nu motoare. Live 2D, faze importante, repriză și simulare completă folosesc aceleași reguli sportive.

Toate cele patru opțiuni experimentale (.18/.22/.23/.24) și activarea veche a realismului sunt retrase din interfața curentă și din comenzile slotului curent. Returul către portar, profilul sweeper, Attack-lane și celelalte variante respinse rămân în laborator QA. Nu se integrează în acest patch un alt algoritm ofensiv neverificat. Prioritatea solicitată este consolidarea, nu proliferarea variantelor.

## 2. Baza și alegerea profilului

Bază exactă: `MF-Football-World-R25.10.24-Repo-Complet.zip`, 109711580 octeți, 4148 fișiere. SHA-256 `b1d5bb2127c6b121bd99982cc3fa8f1972766481375546af1c0047934b22924a`.

Audit de selecție efectuat cu motorul .24 original, 9 eșaloane, seed-uri de lot 25001/25002, 24 scenarii/eșalon/seed. 432 de perechi de scenarii în trei configurații, total 1296 meciuri. Aceleași loturi, formații, tactici, seed-uri sportive. Validarea deterministă a fiecărui meci a trecut. Procentele nu sunt cote țintă impuse și nu reprezintă o calibrare statistică universală.

| Indicator | .16 (realism) | .24 fără .18 | Profil integral ales |
|---|---:|---:|---:|
| Goluri/meci | 3,007 | 3,032 | 3,250 |
| Egaluri | 27,31% | 25,69% | 23,84% |
| 0–0 | 8,56% | 7,41% | 6,71% |
| Prima echipă marcatoare pierde | 10,38% | 12,00% | 13,15% |
| Victorii la ≥3 goluri | 17,13% | 16,20% | 17,36% |

Profilul integral este preferat pentru goluri, egaluri și reveniri, păstrând mecanicile validate anterior. Nu se modifică ulterior coeficienții pe baza acestui eșantion. Diferențe pe eșaloane (48 scenarii per configurație, deci interpretare prudentă):

| Eșalon | .16 goluri/meci; egaluri | .24 fără .18 | Profil integral |
|---|---:|---:|---:|
| AND-1 | 3,88; 18,75% | 3,88; 22,92% | 4,08; 25,00% |
| AND-2 | 3,92; 20,83% | 3,54; 18,75% | 4,44; 12,50% |
| ENG-1 | 3,35; 29,17% | 3,29; 22,92% | 3,19; 25,00% |
| ENG-6 | 2,02; 39,58% | 1,98; 29,17% | 2,50; 22,92% |
| GER-1 | 2,62; 14,58% | 2,77; 27,08% | 2,50; 27,08% |
| GER-4 | 2,52; 31,25% | 2,35; 22,92% | 2,35; 20,83% |
| GIB-1 | 4,25; 22,92% | 4,48; 14,58% | 4,71; 16,67% |
| ROU-1 | 2,71; 25,00% | 2,92; 33,33% | 2,77; 33,33% |
| ROU-4 | 1,79; 43,75% | 2,08; 39,58% | 2,71; 31,25% |

Gibraltar rămâne un caz cu prea multe goluri; România IV și Anglia VI se îmbunătățesc în comparație cu .16. Nu se introduc coeficienți specifici țării sau selecții de motor.

## 3. Arhitectura curentă și compatibilitatea

- `js/r23-match.js`: `engine.unified:1` fixează unicul profil spatial/calibrated/realism cu .18/.22/.23/.24. Markerul `unifiedMatchVersion:1` este validat, inclusiv replay-ul determinist. Refuză combinarea cu flaguri individuale de activare. Nu există un al doilea kernel sportiv nou. Regulile de execuție ale profilului integral .24 sunt păstrate.
- `js/r23-career.js`: `createCurrent`, `prepareCurrent`, `commandCurrent`, `unifiedEngine` formează intrarea curentă. `prepareCurrent` migrează automat carierele Basic unificate la o limită sigură, fără meci activ sau raport de rundă păstrat; după `next`/`cup-next` când starea permite. Mecanica sportivă nu depinde de adoptarea world economy. `matchEngine` și `youthMatch` aleg aceeași configurație pentru toate meciurile noi complet simulate, inclusiv partidele AI. Cupa păstrează `venue:neutral`, campionatul și U20 `venue:league`. Simulatorul statistic rapid al diviziilor inactive rămâne o aproximare pentru clasamente, nu un motor selectabil pentru meciurile jucabile.
- `js/r24-core.js`: `executeCurrent` validează intent/rev și produce fapte (inclusiv `match.policy.consolidated`), fără altă economie/ledger. `js/r24-local-session.js`: `forCurrentSlot` este fluxul autoritar al interfeței, cu CAS, restaurare, restart, backup și refuzul comenzilor de activare retrase. `js/r23-slots.js` restart folosește `createCurrent` în fluxul curent.
- `js/r23-manager-ui.js`: un singur status de motor, fără selectorii de calitate/progresie/formă/GK și fără confirmările de opt-in. Asistentul tactic rămâne (Auto implicit), plus formații, roluri, plan și control live. RO/EN, cele opt teme, șase monede, trei sloturi, workspace adaptiv și branding existente păstrate. Manage/Export nu migrează doar prin consultare; deschiderea carierei adoptă automat profilul la limita sigură. Întreruperile de salvare sunt tratate de CAS/codec existent.
- Format curent `mf-r25.10.25`, codec standard/compact comun. Marcajele tehnice vechi rămân necesare la citire/replay și în testele istorice; în cariera curentă nu sunt setări și sunt fixate la 1. API-urile primitive istorice (`C.create`, `C.command`, `Core.execute`, `forSlot`) sunt păstrate pentru compatibilitate/QA; UI nu le folosește pentru alegerea regulilor meciurilor noi. Nu se șterg date ori funcții istorice doar pentru a reduce numărul de fișiere.
- Meciul istoric și restul rundei sale se finalizează conform versiunii originale; migrarea intervine numai după limita sigură. Nu se rescriu scoruri, clasamente, jurnale și finanțe istorice. Salvările dinainte de fundația Basic unificată rămân consultabile/exportabile și pot finaliza un meci în curs, dar nu pot începe partide noi în fluxul curent; este necesară o carieră curentă/restart confirmat. Nu se pretinde migrare integrală din acea arhitectură veche. Export JSON înainte de deschiderea în .25; cititorul .24 refuză formatul nou. Restaurarea backupului original în versiunea veche este calea de rollback, nu eliminarea markerilor.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release r25.10.25 și inventar 72 asset-uri verificat. Fără publicare sau merge.

## 4. Validare persistentă — campionat, cupă, U20

20 sezoane complete (10 perechi) în Andorra, România, Anglia, Germania și Gibraltar. 5 perechi de start natural, seed 25003, și 5 perechi de start la eșalon superior, seed 25004 (GIB are un singur eșalon; start natural și pentru grupul superior). Stări superioare construite cu fixture QA și validate înainte de audit. Fiecare pereche pornește din același SHA-256 al stării inițiale. Referința este .24 integral activată la seniori, cu regulile anterioare în cupe/U20; candidatul este .25 unificat în toate aceste competiții. Observatorul nu modifică sportul; validează `M.validateBasic`, compară multisetul scorurilor cu înregistrările carierei, verifică clasament, finanțe, încheierea cupelor, trecerea de sezon și restaurarea standard/compact.

| Competiție / configurație | Meciuri | Goluri/meci | Egaluri | 0–0 | Marjă ≥3 | Primul marcator pierde | Conduce la pauză, pierde |
|---|---:|---:|---:|---:|---:|---:|---:|
| Seniori .24 integral | 1776 | 3,123 | 25,28% | 7,32% | 18,47% | 10,87% | 5,43% |
| Seniori .25 | 1776 | 3,123 | 25,28% | 7,32% | 18,47% | 10,87% | 5,43% |
| U20 .24 | 1776 | 3,295 | 34,97% | 7,66% | 8,22% | 15,79% | 9,44% |
| U20 .25 | 1776 | 3,212 | 24,10% | 5,12% | 18,47% | 13,47% | 6,95% |
| Cupe .24 | 114 | 3,825 | 14,91% | 2,63% | 36,84% | 14,41% | 6,25% |
| Cupe .25 | 106 | 3,953 | 17,92% | 3,77% | 38,68% | 5,88% | 3,75% |

Toate cele 1776 de scoruri de campionat, comparate pe pereche și pe identitatea celor două echipe, sunt identice, 10/10 perechi. Verificarea de identitate este consemnată în `persistent/summary.json`. La seniori, profilul integral se comportă exact ca înainte. U20 și cupele se schimbă prin adoptarea profilului unic: mai puține egaluri U20, dar marjele mari cresc; cupele au mai puține reveniri și un eșantion mic, dependent de parcurs și eligibilitate (114 vs 106 meciuri). Egalurile de cupă sunt scoruri sportive la 90 de minute, înaintea departajării. Nu sunt teste de calibrare universală. Menținem profilul unic și notăm aceste riscuri pentru acceptare, nu introducem motoare alternative.

Total audit: 1296 meciuri de selecție + 3552 campionat seniori + 220 cupe (toate, dintre care 68 meciuri ale managerilor) = **5068 simulări seniori**, plus 3552 U20. Din cariere, 3658 meciuri noi .25 au markerul unificat verificat. 40 restaurări finale standard/compact. Testele unitare suplimentare nu sunt incluse în numărul auditului. Primul smoke al observatorului compara ordinea execuției cu ordinea calendarului; a fost corectat la comparație sortată fără modificarea motorului. Smoke-urile excluse din statistică. Eticheta `contextual` a rândurilor auditului a fost corectată pentru a reflecta varianta reală, fără recalcularea sau alterarea rezultatelor sportive.

## 5. Rezultate QA

| Verificare | Rezultat |
|---|---:|
| Regresie funcțională | 263/263 |
| Verificări statice | 4/4 |
| Teste dedicate profil unic (incluse în regresie) | 7/7 |
| Echitate Auto–AI (ambele venue-uri și ambele părți) | 48/48 |
| Live–full | 48/48 |
| Semiautomat–Auto | 8/8 |
| Meci integral .24 vs .25, sport identic la același input | 12/12 |
| Restaurări istorice, arhiva exactă .24, standard/compact | 104/104 |
| Continuări istorice exacte | 14 campionat + 2 cupă |
| Adoptări sigure testate | 22/22 |
| Comenzi vechi respinse | 70/70 |
| Restaurări final sezon | 40/40 |
| Chromium RO/EN, inclusiv cupă | 7/7 |
| Geometrii, 8 teme × 2 viewport-uri | 16/16 |
| Service Worker VM | 11/11 |

Compatibilitatea include fixture-urile istorice de 20 și 50 sezoane, precum și combinații vechi de marker; citirea este exactă înaintea adoptării. Testul slotului verifică scriere atomică la migrare, refuzul opțiunilor retrase prin apply/submit, rev conflict, replay intent și restart. Capturile browser sunt din Chromium cu resurse locale injectate și storage sintetic; nu sunt dovezi de instalare Android. Verificarea PWA VM instalează arhiva exactă .24, respinge mixul de asset-uri, verifică hash-uri, staging cache, rollback și repair; 9 asset-uri necesare actualizării (585815 octeți) față de 72 asset-uri (4914854 octeți) pentru inventarul complet.

Încercarea HTTP locală reală a putut porni serverul loopback, dar Chromium a refuzat navigarea cu `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Nu se declară test PWA instalat, offline browser real sau storage real trecut. Android fizic, desktop real, actualizare instalată, baterie/FPS, user acceptance și staging rămân de verificat. Nicio încărcare în producție.

## 6. Reproducere și predare

Dovezi: `docs/r25-10-25-qa/selection/`, `persistent/`, `compat.json`, `regression-final.log`, `dedicated.log`, `browser/`, `worker.log`, `loopback.json`. Scripturile de selecție și de cariere păstrează sursa .24 separată, extragere în director local. Comenzi din rădăcina .25:

```sh
npm test
npm run test:unified-policy
npm run test:unified-policy-compat -- /cale/MF-Football-World-R25.10.24-Repo-Complet.zip
python3 scripts/check-r25-10-25-selection.py /cale/repo-r24 /tmp/mfw125-selection
python3 scripts/check-r25-10-25-persistent.py . /cale/repo-r24 /tmp/mfw125-persistent
npm run test:unified-policy-browser
node scripts/check-r25-10-6-worker.mjs /cale/repo-r24 .
npm run test:unified-policy-loopback
```

Arhiva păstrează dovezile și istoricul. `HANDOVER.md` este cumulativ; `HANDOVER.docx` și acest raport sunt incluse în repository și livrate separat.

## 7. NEXT — Final Acceptance & Staging

Nu mai creăm generații de motor selectabile. Acceptarea finală înseamnă testul real pe dispozitive, offline/update/rollback cu backup, cariere noi și migrate, UX și performanță, monitorizarea echilibrului U20 și cupelor cu motorul unic. Orice ajustare sportivă ulterioară se aplică versiunii comune, după testare; istoricul rămâne compatibil. Păstrăm cele 10 milestone-uri Advanced și cele 6 etape Advanced Gameplay Evolution ca implementate în limitele lor, nu resetăm roadmap-ul. Staging sau publicare numai după aprobare explicită.
