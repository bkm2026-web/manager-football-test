# Manager Football World — R25.10.15

**Tactical Assistant & Fair Play Balance** · 11 decembrie 2026  
Bază exactă: R25.10.14. Candidat cumulativ nepublicat, extensie de corectitudine a Advanced Gameplay Evolution (6/6 deja implementate). Nu este un milestone suplimentar din cele zece Advanced originale și nu este acceptare comercială.

## 1. Obiectiv și implementare

Auditul .14 pe 128 seed-uri comune a arătat că managerul care nu intervine are mai puține schimbări și mai puține victorii decât AI-ul adaptiv. Soluția aprobată este delegarea aceleiași politici, nu reducerea dificultății adversarului sau acordarea unui bonus de scor. Motorul spațial, atributele, ocaziile, RNG-ul și regulile economice nu sunt recalibrate.

În centrul de meci (campionat și cupe), înainte de start, alegi una dintre cele trei opțiuni:

| Mod | Comportament |
|---|---|
| Automat | Aplică politica adversarului și echipei managerului la minutele 15, 30, 45, 60 și 75; schimbările de jucători sunt evaluate la 45/60/75. Funcționează în live 2D, highlights, simularea reprizei și simularea completă. |
| Semiautomat | La checkpoint, asistentul propune modificările de plan, formație și eventual o schimbare. Lista este calculată read-only; numai Acceptă propunerea și continuă 5′ o aplică. Continuarea normală o poate ignora. |
| Manual | Comportamentul istoric. Nicio nouă decizie automată în numele managerului. Schimbările medicale preexistente rămân valabile. |

Modul Automat este implicit la deschiderea carierei în interfața actuală; selecția este păstrată în sesiunea de interfață, nu într-o preferință de salvare globală. Alegerea devine parte din meci la confirmarea startului. Modul ales este fix pentru meciul respectiv. Managerul păstrează selecția titularilor și planul inițial; poate interveni manual la limitele existente de cinci minute inclusiv în Automat, însă un checkpoint ulterior poate adapta planul din nou. Lățimea și sarcinile individuale nu sunt rescrise de asistent; parametrii de reacție sunt cei ai AI-ului existent. În Manual/Semiautomat, o avansare rapidă peste intervale cere confirmare că propunerile neaprobate nu sunt aplicate. Redarea automată 2D este distinctă de delegarea tactică; lanțul voluntar de redare se oprește la o propunere semiautomată sau la pauză, pe lângă protecțiile existente.

Nu există plată nouă, bonus artificial, cerință de personal plătit sau dezactivare a adversarului. Substituțiile respectă plafonul de cinci, eligibilitatea, jucătorii inactivi, postul, absența reintrării, energia și același criteriu de calitate. Politica examinează maximum o substituție tactică pe checkpoint de schimbări; regulile medicale existente rămân comune. Deciziile semiautomate acceptate sunt înregistrate prin ordinul tactic obișnuit; nu există un jurnal paralel.

## 2. Arhitectură și compatibilitate

| Fișier | Responsabilitate |
|---|---|
| `js/r23-match.js` | `spatialProposal` extrage politica deterministă comună. `spatialAI` aplică aceeași funcție ambelor părți în modul auto, pe snapshot de tactici anterior checkpoint-ului. `assistantAdvice` reconstruiește observația anterioară și calculează propunerea read-only. Replay-ul determinist verifică markerul, jurnalul, ordinele și RNG-ul. |
| `js/r23-career.js` | `chooseAssistant`, `coachMatch`; opțiunea `assistantMode` la `start`, `kickoff` și `cup-kickoff`; `acceptAssistant: true` la `advance` și `cup-advance`, recomputată autoritativ; interzice amestecarea cu ordine manuale în aceeași comandă. |
| `js/r24-core.js` | Fapte `match.assistant.selected` și `match.assistant.accepted`; aceeași autoritate, revizie, atomicitate și salvare locală. |
| `js/r23-manager-ui.js`, `css/r23-manager.css` | Selector și stare RO/EN, lista concretă de propuneri și butonul de acceptare, atenționări la avansarea rapidă, diferențiere de redare automată. |
| `index.html`, `start.html`, `manifest.webmanifest`, `sw.js` | Release comun R25.10.15 și inventar PWA regenerat, 72 active SHA-256. |
| `tests/basic-current-tactical-assistant.test.mjs`, `scripts/check-r25-10-15-*` | Regresie, comparație exactă, compatibilitate și browser. |

Contract de persistență: `assistantVersion:1` în carieră și `match.assistantMode: 'auto'|'semi'` în meciurile care utilizează funcția, inclusiv în `world.current.match`. Anvelopa `mf-r25.10.15` se folosește din prima adoptare confirmată. Markerul rămâne după încheierea meciului și sezon. Modul manual (sau omiterea opțiunii în API-urile istorice) nu adaugă markerul; dacă markerul este deja prezent, formatul .15 se păstrează. `aiSides` desemnează în continuare adversarul real; nu se falsifică identitatea managerului și nu se aplică resetarea planului AI la titularii managerului.

Citirea salvărilor .14 nu le rescrie și `prepareAdvanced` nu adaugă automat markerul nou. Meciurile începute cu .14 se termină pe regulile lor (testate inclusiv cupa). Prima alegere Auto sau Semi are loc la startul unui meci nou, cu modulele .14 active. Cititorul exact .14 refuză explicit .15. Codec-ul compact rămâne același. Exportă backup JSON înainte de prima adoptare; nu edita anvelopa sau markerul pentru a retrograda.

## 3. Audit sportiv pereche (aceleași seed-uri ca .14)

Scriptul `check-r25-10-15-fair-play.mjs` folosește aceleași echipe neutre, atribute 55, stamina 65, energie 100 și exact aceleași 128 seed-uri ca auditul .14. Rulează motorul original din ZIP-ul arhivat și motorul candidat. Cele 1.024 simulări includ 384 perechi exact identice .14/.15 pentru manual și ambele AI, 256 simulări Auto (manager acasă/deplasare) comparate cu baseline-ul ambelor AI. Compararea exclude doar metadatele de autoritate `aiSides` și `assistantMode`; conținutul sportiv, inclusiv RNG, poziții, jurnal, scor, planuri, energie și minute, este identic.

| Control | Victorii acasă | Egaluri | Victorii deplasare | Schimbări acasă/deplasare |
|---|---:|---:|---:|---:|
| Manager manual acasă | 29 | 43 | 56 | 27 / 176 |
| Manager manual deplasare | 46 | 45 | 37 | 188 / 22 |
| Ambele echipe AI | 36 | 53 | 39 | 183 / 182 |
| Manager Auto acasă | 36 | 53 | 39 | 183 / 182 |
| Manager Auto deplasare | 36 | 53 | 39 | 183 / 182 |

Agregare din perspectiva managerului (256 meciuri pe mod, 128 acasă + 128 deplasare):

| Mod | Victorii | Egaluri | Înfrângeri | Schimbări manager | Schimbări AI |
|---|---:|---:|---:|---:|---:|
| Manual pasiv | 66 (25,8%) | 88 (34,4%) | 102 (39,8%) | 49 | 364 |
| Automat | 75 (29,3%) | 106 (41,4%) | 75 (29,3%) | 365 | 365 |

**Rezultat:** diferența de delegare este eliminată exact în controlul cu aceleași echipe și aceleași planuri inițiale; motorul sportiv nu este reechilibrat artificial. Egalitatea agregată nu garantează procente identice pentru echipe, forme sau strategii diferite. Nu este dovadă de echilibru universal, neutralitate perfectă a terenului sau calibrare pe meciuri reale.

## 4. Validare locală

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Regresie funcțională completă | 218/218 | `regression.log` (include cele 6 teste noi) |
| Statice | 4/4 | `regression.log` |
| Teste dedicate | 6/6 | `assistant-tests.log` |
| Comparații manual/AI exacte cu .14 | 384/384 | `fair-play.jsonl` |
| Comparații Auto exacte cu AI vs AI | 256/256 | `fair-play.jsonl` |
| Restaurări standard/compact | 48/48 | `compat.json`: 22 stări .14 + 2 fixture-uri istorice, câte 2 formate |
| Continuări meci .14 | 4/4 | AND/ROU, campionat și cupă, octeți identici |
| Adoptări .15 și refuz .14 | 4/4 | AND/ROU, campionat și cupă |
| Chromium | 11 grupe, 16 geometrii | `browser/report.json`, capturi RO/EN; opt teme, desktop 1366×768 și landscape tactil emulat 732×292 |
| Worker VM | 11/11 | `worker.log`, 72 active, 8 resurse cerute la update |

Testele noi verifică 32 seed-uri suplimentare cu ambele poziții, 12 comparații full/live/half, 48 rulări semiautomate (24 seed-uri × 2 poziții) în care acceptarea fiecărei propuneri reproduce starea sportivă Auto, ignorarea rămâne identică manualului, validare a jurnalului, refuz payload mixt, fapte de domeniu, o carieră AND completă cu campionat/cupă/rollover asistate și portabilitate. Testele browser folosesc comenzi reale de interfață, nu doar API; compară salvarea rezultată cu comanda autoritativă, verifică selectorul și acceptarea, precum și cupa rapidă.

Limită de test: Chromium folosește resurse locale injectate și stocare sintetică, nu PWA instalată sau Android fizic. VM-ul worker simulează CacheStorage/fetch. Cele două fixture-uri de 20/50 sezoane au fost doar restaurate în această rundă; continuările lor au fost acoperite în .14. Nu s-au rulat noi cariere de zeci de sezoane cu delegare, playtest uman extins sau cupe internaționale dedicate. Nu s-a testat universal orice formație, lot, seed sau situație de accidentare. Nu s-au măsurat FPS, consumul bateriei, memoria sau cota de stocare fizică.

## 5. Reproducere și pasul următor

Din rădăcina repository-ului:

```sh
npm test
npm run test:tactical-assistant
npm run test:fair-play -- 128 /cale/MF-Football-World-R25.10.14-Repo-Complet.zip
npm run test:assistant-compat -- /cale/MF-Football-World-R25.10.14-Repo-Complet.zip
npm run test:assistant-browser
node scripts/check-r25-10-6-worker.mjs /cale/repo-r25.10.14 .
npm run pwa:generate
```

Loguri: `docs/r25-10-15-qa/`. Urmează Final Acceptance & Staging: validare fizică, playtest tactic/economic activ și delegat, reluare din suspendare, actualizare offline reală, cote de stocare, export/restore și aprobarea proprietarului. O îmbunătățire distinctă posibilă este comutarea autoritativă a modului de asistent în cursul meciului, cu ordine de schimbare de mod în jurnal; aceasta nu este implementată în .15. Nicio publicare, merge sau distribuție fără aprobarea proprietarului.
