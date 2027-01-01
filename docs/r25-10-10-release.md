# R25.10.10 — Player Development, Training & Dynamics Evolution

Candidat cumulativ nepublicat, baza R25.10.9 (2.200 fișiere). Etapa 2 din 6 a aprofundării gameplay-ului; nu modifică stadiul celor zece milestone-uri Advanced originale.

## Mecanici implementate

- Program repetitiv de șapte zile sportive, cu șase tipuri de sesiuni: echipă, tehnică, tactică, fizic, recuperare, odihnă. Program inițial: recuperare, echipă, tehnică, tactică, fizic, recuperare, odihnă. Managerul poate modifica fiecare zi înaintea unei partide eligibile; programul nu avansează în meniuri sau în timpul redării. Zilele sunt relative la calendarul sportiv, nu la calendarul real.
- Trei atribute individuale persistente, distincte de cele șase inițiale: tehnică, decizii, calm. Inițializarea este deterministă din atributele existente. Progres individual pe fiecare atribut, 28 puncte per creștere, cel mult patru creșteri tehnico-mentale cumulate pe sezon, limite de vârstă și potențial. OVR rămâne calculat din atributele inițiale. Creșterile atributelor de bază sunt limitate la 6 până la 23 ani, 4 între 24 și 28, 2 între 29 și 35, 0 de la 36; potențialul și plafonul atributelor rămân obligatorii.
- Ritm de joc, încărcare fizică, minute recente ponderate (0–90), recuperare și efectul intensității individuale/colective. Sesiunile intense cresc solicitarea; supraîncărcarea limitează progresul. Jucătorii accidentați nu primesc progres de antrenament. Recuperarea/odihna reduc încărcarea, dar pot reduce ritmul. Sesiunea fizică contribuie la dezvoltarea de bază doar dacă ținta este rezistența. Nivelul de pregătire și coeziunea sunt afișate în panoul existent.
- Discuții individuale: laudă, încurajare, provocare. Reacția depinde de personalitate, moral și formă; interval minim 14 zile sportive. Personalitățile competitive pot pierde moral dacă nu primesc minute. Nu există bonusuri financiare sau creșteri gratuite de OVR din conversații.
- Meci 2D: snapshot-ul de pregătire influențează pasele, driblingul, apărarea, finalizarea și portarul. Ritmul și suprasolicitarea influențează eficiența; riscul de accidentare și alegerea jucătorului accidentat depind și de încărcare/oboseală. Simularea completă, live și redarea 2D folosesc același motor. AI primește o proiecție deterministă de pregătire bazată pe atribute/energie; nu primește încă planificare autonomă persistentă.
- Cupă: pregătire, energie și progres tehnico-mental între meciurile eligibile, fără a dubla zilele când ceasul revine la campionat. Dezvoltarea atributelor de bază este rezervată campionatului, ca să păstrăm consistența snapshot-urilor de cupă. Reset anual controlat; profiluri create pentru achiziții și promovări, iar revenirea din împrumut normalizează contoarele sezoniere.

## Arhitectură și compatibilitate

`js/r24-squad.js`: `squad.trainingEvolution` versiunea 1 (openingDay, throughDay, week), `players[id].training`, dezvoltare, validare, model pentru UI. `js/r23-career.js`: activare automată la limite sportive sigure; inițializarea nu consumă RNG și nu alterează lotul, registrul financiar ori istoricul; format portabil `mf-r25.10.10`. Meciurile vechi în curs se termină cu vechile reguli. `js/r23-match.js`: snapshot pregătire, efecte sportive și validare replay. `js/r24-market.js`: compatibilitatea profilurilor inclusiv împrumuturi. `js/r24-core.js`: comenzile `training-week` (day 0–6, session), `player-talk` (id, message), fapte `training.session.changed`, `training.conversation`. Selectorul repetat este no-op în sesiunea locală; conversația prematură refuzată atomic. Codec-ul existent și cheile sloturilor rămân neschimbate; cititorii vechi refuză explicit noul format. Exportă backup JSON înainte de actualizare.

`js/r23-manager-ui.js`, `css/r23-manager.css`: program în Lot > Pregătire și instrumente > Pregătirea echipei; atribute și conversații în Profil > Dezvoltare. Selecții tematice RO/EN, etichete de zi lizibile, progres individual vizibil. Păstrate cele opt teme, șase monede, trei sloturi, navigarea adaptivă, motorul Canvas 2D, brandingul și Campus. Nu se introduc noi carduri principale. Actualizate versiunile entry/manifest și inventarul SHA-256 al service worker.

## Rezultate controlate (128 seed-uri pentru fiecare scenariu)

| Pregătire | Goluri marcate / meci | Pase reușite | xG / meci | Accidentări (total) | V / E / Î |
|---|---:|---:|---:|---:|---:|
| Neutră | 1,55 | 78,13% | 1,45 | 18 | 40 / 38 / 50 |
| Ritm 95, încărcare 10 | 1,63 | 79,21% | 1,71 | 25 | 39 / 50 / 39 |
| Ritm 40, încărcare 95 | 0,80 | 72,70% | 0,84 | 58 | 9 / 25 / 94 |
| Atribute tehnico-mentale 85 vs 55 | 1,62 | 80,40% | 1,82 | 27 | 43 / 41 / 44 |

512 meciuri sintetice, loturi și seed-uri pereche; numai pregătirea echipei managerului diferă. Nu sunt date reale de competiție și nu reprezintă o rată clinică a accidentărilor. Rezultatele compară scenariile integrale, nu efectul independent al fiecărui atribut. 32 de comparații full/live identice (primele opt seed-uri din fiecare scenariu); toate jurnalele validate. Un sezon de carieră cu cupă și rollover este testat separat. Nu se garantează un avantaj al oricărei strategii de antrenament în toate ligile.

## Verificări executate

| Probă | Rezultat |
|---|---:|
| Funcționale, trei loturi finale (57 + 75 + 60) | 192/192 |
| Teste noi din total | 6/6 |
| Statice / inventar PWA | 4/4; 72 amprente |
| Restaurări istorice din 13 arhive | 52/52 |
| Migrări suplimentare, R25.10.8 și R25.10.9 | 2/2 |
| Simulări sportive controlate | 512/512 |
| Identitate full/live | 32/32 |
| Probe browser (RO/EN) | 6/6 |
| Geometrie (8 teme × 2 profiluri) | 16/16 |
| Scenarii worker VM | 11/11 |

Rularea monolitică inițială a depășit limita de timp. Au fost actualizate testele de migrare care presupuneau structura veche a profilului (se verifică păstrarea câmpurilor originale plus inițializarea separată), iar comanda Core a fost corectată după proba UI. Loturile finale au trecut după modificările motorului; ultima corecție exclusiv CSS de lizibilitate a fost reverificată prin browser și static. Testul browser folosește resurse locale injectate și stocare sintetică, nu instalarea PWA reală. În worker-ul simulat, 10 din 72 resurse au necesitat descărcare, inclusiv una veche alterată intenționat (807.849 din 4.835.756 octeți). Zero erori JavaScript observate în proba browser finală. Dovezi în `docs/r25-10-10-qa/`, inclusiv 4 capturi.

## Reproducere și operare

- `npm run pwa:generate`, `npm run check:static`, `npm run test:basic` (poate fi împărțit pe fișiere, vezi logurile QA).
- `npm run test:training`, `npm run test:training-audit`, `npm run test:training-browser`.
- `npm run test:training-compat` cu arhivele istorice disponibile în `/mnt/data` (sau `node scripts/check-r25-10-10-compat.mjs <director-arhive>`).
- `node scripts/check-r25-10-6-worker.mjs <director-R25.10.9> .`.
- Folosește server static HTTP(S) pentru staging, testează actualizarea PWA fără cache amestecat și exportul/restaurarea; nu publica sau face merge fără aprobarea proprietarului.

## Limite și următorul milestone

Nu există încă planificare autonomă persistentă pentru loturile AI, programe separate de pregătire specifică adversarului, relații interpersonale complexe sau accidentări generate direct în timpul antrenamentelor. Cele trei atribute suplimentare nu rescriu formula OVR sau prețurile. Nu au fost calibrate toate țările și carierele lungi cu noile reguli; Android fizic, FPS, bateria și instalarea PWA reală rămân nevalidate. Motorul rămâne discret 2D, nu fizică continuă. Nu sunt livrate APK sau Drive nou. Urmează R25.10.11 — Academy & Youth Football Evolution: academii U20, program de dezvoltare, meciuri de juniori, integrarea promovărilor în seniori, simulare proporțională AI, control al mărimii salvărilor și verificare a calendarului/finanțelor.

Se livrează obligatoriu și `HANDOVER.docx` în rădăcina repository-ului, plus copia separată Word; regula rămâne valabilă pentru următoarele livrări. `HANDOVER.md` păstrează istoricul tehnic. Candidat local, nepublicat.
