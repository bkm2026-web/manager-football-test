# AGENTS — MF – Football World (repo manager-football)

Reguli în vigoare pentru orice agent (Codex, Claude) care lucrează în acest repo. Sunt scurte intenționat. Istoricul complet al instrucțiunilor anterioare (R24–R25.10.35, UAT, CX) este în `docs/history/AGENTS-ISTORIC-pana-la-STAB-01.md`; este doar context și nu prevalează asupra acestui fișier.

## 1. Branch-uri și publicare
- `Prod` = site-ul live (managerfootballworld.com). `Test` = candidat, publicat separat din repo-ul `manager-football-test`.
- Lucrezi doar pe `Test`. Fără merge în `Prod` și fără publicare fără aprobarea explicită a proprietarului.
- Nu modifica `CNAME`, configurația Drive/OAuth (`js/drive-config.js`) sau cheile localStorage/IndexedDB fără cerere explicită.

## 2. Regula de 3 (normativă, decizia owner 12.12.2026)
Maximum trei niveluri de progresie/complexitate pentru orice funcționalitate vizibilă: **Basic, Medium, Advanced**. O singură carieră, un singur motor, fără ediții separate. Simplifică înainte de a adăuga. Document normativ: `docs/advanced-evolution-ii/RULE-OF-3.md`; gate-uri restante: `docs/advanced-evolution-ii/HANDOVER-RULE3-D.md`.

## 3. Salvări și compatibilitate
- Carierele existente nu se convertesc, nu se rescriu și nu se șterg automat. Formatele vechi rămân citibile.
- O regulă nouă de joc care schimbă rezultatele pentru salvările existente trebuie spusă explicit în CHANGELOG (ce se schimbă pentru carierele vechi). Dacă nu trebuie să le afecteze, se activează printr-un marcaj în salvare.
- Utilizatorii fac export JSON înainte de update; nu cere ștergerea datelor site-ului.

## 4. Testare — obligatoriu înainte de orice commit pe Test
- `npm test` trebuie să fie **complet verde** (static 4/4, părți motor, `test:basic`, `test:free`). CI-ul `mf-checks.yml` îl rulează la fiecare push pe `Test`.
- Nu raporta „PASS” sau numere de teste fără să le fi rulat în sesiunea curentă. Raportul conține comanda și rezultatul real.
- Când o regulă de joc se schimbă intenționat, actualizează în același commit testele vechi care verifică regula veche, cu un comentariu care numește patch-ul. Nu lăsa teste roșii „pentru mai târziu”.
- Un hash „golden” (determinism) se re-fixează doar după ce ai verificat că rezultatul e identic la două rulări și explici în comentariu de ce s-a schimbat.
- Testele care extrag funcții din `js/r23-manager-ui.js` trebuie actualizate când funcția primește dependențe noi.

## 5. Motor
- `js/engine.js` se generează din `src/engine/parts/` (`npm run engine:parts`); nu-l edita direct. Vezi `STATUS.md`.
- Blocul codec se generează din `src/engine/save-codec.js`.

## 6. Release și cache offline
- `mf-release` din `index.html` este un ID scurt: `r<versiune>-<patch>` (ex. `r25.10.36-stab1`). **Nu concatena** istoricul patch-urilor în versiune; istoricul stă în CHANGELOG.
- `index.html` și `start.html` rămân identice. După orice schimbare de fișier runtime: actualizează `?v=` (inclusiv iconițele din `manifest.webmanifest`) și rulează `npm run pwa:generate`.
- Nu schimba ID-ul de release pentru o modificare doar de documentație/QA.

## 7. Documentație și dovezi
- Înregistrează schimbările semnificative în `CHANGELOG.md` (intrare nouă sus) și pe scurt în `HANDOVER.md`. Actualizează `STATUS.md`.
- Nu adăuga în repo capturi, rapoarte JSON mari, zip-uri sau .docx de livrare. Dovezile QA merg ca artefacte CI sau atașamente la GitHub Release. Excepție: fixture-urile folosite efectiv de teste.
- Acest fișier rămâne sub ~150 de rânduri: reguli, nu note de release.

## 8. Principii de produs (decizia owner 22.12.2026)
Jocul e complex în spate și ușor în față. Orice ecran sau funcție nouă respectă:
1. O singură acțiune principală pe ecran; detaliile se deschid la cerere.
2. Rezultate corecte și explicabile: puterea echipei contează, dar nu garantează titlul.
3. Fără energie, timere, reclame forțate sau avantaje plătite în meci; jocul merge offline.
4. Nu se scot funcții folosite de jucători; cel mult se mută în stratul avansat.
5. Delegarea către staff e mereu disponibilă și dă rezultate comparabile cu managerul manual.
6. Salvarea e sacră (vezi §3).
7. Identitate: fotbalul de jos din toate țările — sate, comune, orașe mici, derby-uri locale, drumul până în prima ligă. Aceeași regulă pentru orice țară adăugată.

## 9. Balans și adâncimea deciziilor (BAL-02 / BAL-03)
- `npm run bal:depth` (BAL-02) și `npm run bal:balance` (BAL-03) măsoară jocul pe cariere reale, headless. Variante rapide: `bal:depth:quick`, `bal:balance:quick`. CI: `bal-checks.yml` (doar raport până la Poarta 1).
- Orice schimbare în motor, tactici, antrenament, finanțe AI sau progresia jucătorilor rulează cel puțin `bal:depth:quick` înainte și după; raportul arată ambele rezultate.
- `bal:depth` măsoară două scenarii: `start` (club nou, de obicei mai slab) și `matur` (carieră delegată până când clubul are cel puțin 4 rivali mai slabi). Contextul fiecărui meci (adversar mai slab / egal / mai puternic) se raportează separat.
- Ținte BAL-02: nicio alegere fixă peste +3 puncte/sezon față de bază; nicio alegere sub −8 (capcană); adaptarea la adversar ≥ +4 peste cea mai bună alegere fixă; atac, echilibru și apărare câștigă fiecare într-un context.
- BAL-03 descrie fiecare țară și divizie separat. Folosește toate sezoanele arhivate, păstrează separat liga activă și simularea de fundal și raportează erorile tehnice. Pragurile BAL-01 sunt istorice. Intervalele de rezervă sunt orientative până la validare. Metodă și comenzi în [docs/bal-03.md](docs/bal-03.md).
- Schimbările de balans pentru cariere noi se activează prin marcaj de versiune în salvare (§3); nu modifica în tăcere rezultatele carierelor existente. BAL-01b: `tacticDepthVersion` (opțiune `createCurrent`, trimisă de interfață) → `m.tacticDepthVersion` în meciurile utilizatorului; constantele în `TD` din `js/r23-match.js`.
- Scripturile de audit din `scripts/organization-*.cjs` și `progression-*.cjs` modifică motorul prin ancore de text: nu schimba semnăturile sau rândurile pe care le folosesc ca ancore (de ex. `function spatialPositions(s,k,ball,owner,possessing){`).

## 10. Rezumat pentru proprietar
La final: ce s-a schimbat pentru jucător, ce teste ai rulat (comanda + rezultatul), ce rămâne deschis. Fără auto-evaluări.
