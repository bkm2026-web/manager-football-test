# AEII-01 — RAPORT checkpoint 1

Status: OPEN / QA pregătit; runtime neschimbat. Nu este release și nu se schimbă versiunea aplicației.

## Verificări realizate
- HEAD inițial al ramurii Advanced: 4c681b7e6a5e6253ff3cf81bd94b7c1d335a28cb. Test: 3786990485dad095a5a1e379dee6ce1657613abf.
- Inventar module și contracte: vezi ARCHITECTURE.md, bazat pe sursele din commit-ul inițial.
- Arborele Git al patch-ului de teste pregătit (39c614cdc73f650bef9f62787e62a08c7b524755) a fost comparat cu baza: numai package.json, scripts și tests diferă. Fișierele runtime și SW au aceleași blob-uri.
- Identificat commit-ul .35 autentic: f24f93ccbbdbcfde71e82afca5c65f0d9c70c778; verificat meta release. Fixture-uri S10/S25/S50 există în repo.
- Checkout local: BLOCKED, git ls-remote nu rezolvă github.com (DNS). Nu există rezultate noi de Node/Chromium local pentru HEAD.
- Adăugate patru teste cross-domain în suita actuală, test de identitate byte a baseline-ului, matrice de UI pentru landscape + blocare portrait și parametru explicit candidate-release pentru test nativ .35→HOTFIX6. Testele istorice rămân disponibile. Pragurile de densitate sunt specifice controalelor modificate; măsurătorile nu înlocuiesc acceptarea de accesibilitate fizică.

## Execuție CI
Workflow .github/workflows/aeii01-baseline.yml, numai ramura Advanced, permisiuni contents:read, fără deploy. Trei joburi: regresie/worker, UI real injectat cu storage sintetic, upgrade nativ .35→HF6 pe profil temporar și loopback. Matricea completă UI propune 2 limbi x 8 teme x 4 viewports x 8 rute = 512 măsurători + orientare. Nu presupune PASS înainte de rezultate. Rapoartele UI/nativ se atașează ca artefacte. Orice eșec trebuie investigat, nu ascuns.

## Gate-uri încă OPEN
Regresie candidat, matrice UI, audit subpagini, criterii tactile fizice, A01–A12 HTTPS Android, lanțul .33→.34→.35→HF6 (arhiva .34 nu a fost identificată în istoricul consultat), S50 pe telefon, rollback. Workflow-ul nu certifică aceste probe fizice. Nu trece la AEII-02 fără baseline acceptat. Producție HOLD.

## CI run 49001566275 — rezultate reale pentru 6c50d770b2a487696a7937aba5f237d2e1edffc4

Sursa: https://github.com/bkm2026-web/manager-football-test/actions/runs/49001566275
- Identitate runtime: PASS.
- npm test: PASS, static 4/4 (79 fișiere citite), Node 301/301, 0 eșecuri/anulări/skip. Cele patru probe AEII sunt incluse (subtestele 25–28). Node v22.23.5.
- Worker VM: NOT RUN, scriptul cere PREVIOUS_ROOT CURRENT_ROOT; invocarea CI inițială nu le-a furnizat. Nu este un eșec al workerului măsurat.
- UI și native: NOT RUN, Playwright 1.51.0 instalat, dar instalarea Chromium a eșuat pe ubuntu26.04-x64 (ubuntu-latest). Nu există rezultate de browser pentru acest run.
- Run general FAILURE din cele trei erori de pregătire/invocare.
- Remediere: ubuntu-24.04 explicit, worktree separat .35 autentic pentru testul Worker VM și transmiterea ambelor argumente. Nicio modificare la runtime, aserțiuni sau salvări. CI trebuie retestat.

## CI run 49001980874 — rezultate pentru 51f9216e4c6d1fdf37799616c657c0d732d075e0

Sursa: https://github.com/bkm2026-web/manager-football-test/actions/runs/49001980874
- Regression: SUCCESS. Node 301/301, static 4/4, identitatea runtime PASS.
- Worker VM: 11/11 PASS. Actualizare .35 → HOTFIX6: 13 resurse descărcate din 78, 937065 bytes din 5173027 bytes. Cache anterior coerent, refuz al amestecului, reparare și fallback validate în VM, nu pe dispozitiv fizic.
- UI: SUCCESS. Scriptul impune 512 măsurători (8 rute x 4 viewports x 8 teme x 2 limbi), zero erori, zero pagini suspecte în eșantionul măsurat și blocare portrait. Artefact aeii01-ui ID 16628950091. Nu este un audit exhaustiv al tuturor subpaginilor sau al accesibilității tactile.
- Native: FAIL după 2 probe confirmate (pornire .35 IndexedDB + Service Worker reale; trei salvări S10/S25/S50 verificate portabil). Blocaj la așteptarea activării update-ului: Playwright wait_for_function refuzat de CSP, unsafe-eval interzis. Artefact ID 16628332273.
- Corecție exclusiv harness: înlocuirea celor cinci apeluri wait_for_function cu polling via page.evaluate, aceleași predicate, timeout-uri explicite, fără bypass_csp și fără schimbare de CSP sau runtime. Excepțiile JavaScript nu sunt ignorate. Necesită rerulare; nu se declară migrarea completă PASS.
- Rămân OPEN: acceptarea nativă completă, lanțul .33/.34/.35/HF6, A01–A12 fizic, audit complet subpagini, rollback și aprobarea producției.

## Checkpoint 4 — CI run 49002911751
- HEAD 23ed6ae3f998a58675ec30c9f3e889f2726a5927: regression SUCCESS; native FAIL după aceleași două probe reale (pornirea .35 și trei salvări mature).
- CSP nu mai apare în mesajul de eșec. La reîncărcarea în urma activării, diagnosticul a indicat controller=true dar release/writer/mode absente; cauza exactă nu a fost păstrată de harness. Posibilă cursă de navigare, nu defect runtime demonstrat. Corectat polling-ul strict pentru dispariția contextului de execuție la navigare, păstrată politica CSP, timeout, predicate și toate aserțiunile; traceback complet și diagnostice cu cauza inițială.
- UI run curent încă în execuție la inspecție; PASS anterior pentru matricea identică rămâne dovadă. Adăugat census separat de subpagini generate, RO/EN compact la 844x390, 8 rute, inventar dialoguri închise și alte meniuri, verificări de țintă/activare tab și bytes. Candidatul de census nu este încă executat. Semantica necesită review, niciun auto-delete și nicio certificare de toate stările jocului.
- Pregătire AEII-02: document AEII02-CALENDAR-DESIGN.md; fără cod sportiv sau migrare implementate. AEII-01 OPEN; fizic A01–A12 și lanț istoric complet rămân nevalidate.

## Checkpoint 5 — native acceptance PASS (desktop loopback)
- Run 49003360021, job 150725083014, HEAD 2e886931467cb14d2f9fc92e445c4ad68015948e: SUCCESS, 10/10 probe native, artifact 16628743181. Link: https://github.com/bkm2026-web/manager-football-test/actions/runs/49003360021. Probe: .35 boot; S10/S25/S50; actual update to HF6 with exact active/prior records; second-tab writer exclusion; read-only S50; offline reload; offline sporting command and other slots untouched; profile/process restart; prior portable JSON download; native recovery. Fixul de polling a permis finalizarea fără relaxare CSP. Nu echivalează cu Android fizic sau lanț istoric complet.
- Git: .33 autentic d7037f5e22c31369a65a25dced1a98c3ec490d5f (meta release verificat), .35 autentic f24f93ccbbdbcfde71e82afca5c65f0d9c70c778. Istoricul consultat trece direct .33→.35, căutarea commitului .34 fără rezultate, release-uri inexistente și inventar Git recursiv netrunchiat fără arhiva executabilă .34 (există doar documente/QA .34). Nu s-a reconstruit artificial .34.
- Adăugată probă distinctă .33→HF6 cu verificarea exactă a bytes legacy, marker FINAL, trei pointeri, exporturi S10/S25/S50 și aceleași teste de progres/recuperare. Rezultatul este PENDING până la noul CI. Nu substituie .33→.34→.35→HF6.
- La inspecție joburile regression și UI/census din run 49003360021 încă rulează. Rezultatele anterioare 301/301, 4/4, 11/11 și matricea UI 512 rămân valabile ca dovezi pentru runtime identic. AEII-01 OPEN: census, lanț istoric, A01–A12 fizic și aprobare. Nicio schimbare runtime, niciun deploy.

## Checkpoint 6
Run 49003360021: toate joburile SUCCESS. Census PASS_STRUCTURAL: 16 eșantioane, 52 destinații, 118 dialoguri inventariate, 4 tranziții, 8 alte meniuri, zero erori/ținte invalide; gate semantic manual OPEN. Extins census cu navigarea prin API-ul compactDialog, deschidere/back, inventar conținut și verificare geometrie; nu reprezintă test fizic de atingere. Rezultatele noii probe încă neconfirmate. Migrarea directă .33 rămâne în verificare. AEII-01 OPEN; fără modificări runtime.

## Checkpoint 7 — automatizare baseline și pregătire izolată 02A
- Run 49003686921 (ec4e8695fc288fb48e2092a3dd7d297b4657f5ef): toate cele trei joburi SUCCESS. Native .35→HF6 10/10 și .33→HF6 direct 10/10; artifact 16629730240 și 16628839183. .33 a migrat bytes originali, marker FINAL și pointeri, exporturi S10/S25/S50 identice. Run anterior 49003360021 complet verde: static 4/4, Node 301/301, worker 11/11, UI 512/512, census structural 52 ținte, 118 dialoguri, 4 tranziții, zero ținte invalide.
- Run 49004018377 (c60bc4f): native și regression SUCCESS la momentul inspecției; UI/census extins încă în execuție. Nu declara auditul semantic complet PASS.
- AEII-01: OPEN, automated baseline PASS; acceptarea Android A01–A12 și .34 autentic rămân BLOCKED/OPEN, auditul semantic incomplet. Nu se modifică gate-ul ROADMAP și nu se declară acceptarea completă.
- Decizie de lucru: pregătire executabilă izolată 02A în scripts/lib, exclusiv QA/design, fără script încărcat în joc, fără schema salvată, fără schimbare de calendar sportiv. Contractul de producție rămâne neactivat până la acceptarea dependenței. Vezi RAPORT-AEII02A.md.

## Checkpoint 8 — regresie 305/305 și diagnostic census
- Run 49004397119, job 150728425419, HEAD 7cd2c453243625be10a638894380da06d6fc33f8: regression SUCCESS; static 4/4, Node 305/305, toate cele patru probe AEII-02A PASS, worker VM 11/11; identitate runtime PASS. Native job 150728425448 SUCCESS. UI la inspecție încă în curs.
- Run 49004018377, job 150727209221: census FAIL, 118/118 încercări de deschidere dialog, 16 tranziții generate, 68 semnalări toate în profilele Squad/Market (34 x RO/EN), zero excepții/pageErrors. Cauză constatată din surse: compactDialog mută .r24112-dialog-content pentru profile în .r24114-profile-layout > .r24114-profile-details, iar harness căuta exclusiv copil direct al dialogului. Nu este dovadă că profilele sunt defecte. Corectat selectorul numai în QA; adăugate probe de deschidere/închidere și fiecare tab al profilului, aria-pressed, vizibilitate și conținut. Nu relaxăm criteriul și nu declarăm PASS înainte de rerulare. Audit semantic fizic rămâne OPEN.
- AEII-02B: reducer experimental de ceas în scripts/lib, nicio activare runtime. Probe izolate V8, vezi RAPORT-AEII02B.md. AEII-01 gate complet OPEN, Android/lanț .34 și census rămân deschise; nicio derogare de integrare sau publicare.
