# MFW — HANDOVER AEII-01 / checkpoint 1
Repository: https://github.com/bkm2026-web/manager-football-test
Ramură: advanced-evolution-ii. Test rămâne separat la 3786990485dad095a5a1e379dee6ce1657613abf.

Într-o sesiune nouă verifică HEAD și citește docs/advanced-evolution-ii/{ROADMAP.md,STATUS.md,ARCHITECTURE.md,RAPORT-AEII01.md}. AGENTS.md și HANDOVER.md rădăcină conțin istoric; acest checkpoint nu le șterge. Verifică ultima execuție Actions pentru commit-ul de QA; descarcă artefactele și atașează rezultate reale, cu SHA și mediu. Dacă nu există rulare, nu declara PASS.

Comenzi din checkout integral:
```sh
npm run test:aeii-baseline
npm test
git worktree add --detach /tmp/mfw-worker-r251035 f24f93ccbbdbcfde71e82afca5c65f0d9c70c778
npm run test:rc-worker -- /tmp/mfw-worker-r251035 .
npm run test:aeii-ui
git worktree add --detach /tmp/mfw-r251035 f24f93ccbbdbcfde71e82afca5c65f0d9c70c778
python3 scripts/check-r25-10-36-native.py . /tmp/mfw-r251035 /tmp/mfw-aeii01-native.json --candidate-release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6
```
Browser: Python Playwright și Chromium aprobat; MF_CHROMIUM sau --chromium pentru testele care cer executabil. Folosește un director worktree nou dacă există deja. Nu utiliza profilele personale și nu șterge date de site.

NEXT: investighează rezultate CI, remediază doar pe dovezi, audit semantic + UI real, acceptare fizică A01–A12 din docs/r25-10-35-release-gate.md, adaptate candidatului actual fără eliminarea probelor. Recuperează .34 autentic pentru lanțul complet, nu substitui .35 drept .34. Menține HOLD la lipsa dovezilor. Doar după acceptarea AEII-01 începe AEII-02: Calendar & Sporting Time Advanced. Nicio publicare/merge; nu modifica Test sau schema de salvare în acest checkpoint.

Dovadă: run 49001566275, static 4/4 și Node 301/301 pentru runtime identic cu Test/HF6. Fixul CI fixează Ubuntu 24.04 pentru Playwright 1.51 și transmite rădăcinile obligatorii Worker VM. Verifică noua rulare înainte de a declara worker sau browser PASS.

Checkpoint 3: run 49001980874 confirmă 301/301 Node, 4/4 static, 11/11 worker VM și job UI PASS (512 măsurători). Native 2 probe trecute, apoi wait_for_function blocat de CSP. Harness folosește acum polling via page.evaluate; verifică noua rulare. Nu dezactiva CSP și nu confunda loopback desktop cu Android/HTTPS fizic. Auditul exhaustiv și lanțul istoric rămân OPEN.

Checkpoint 4: run 49002911751 regression PASS, native încă FAIL după 2 probe (diagnostic incomplet în reload). Noul harness reîncearcă exclusiv erori de context de execuție distrus la navigare și salvează traceback. Rulează `python3 scripts/check-aeii01-page-census.py . /tmp/mfw-aeii01-ui/page-census.json` în același mediu Chromium; PASS_STRUCTURAL nu înseamnă acceptarea semantică. Deschide artefactul și verifică review, dialoguri, meniuri neexercitate. Citește AEII02-CALENDAR-DESIGN.md pentru următoarea etapă, fără să sari gate-urile.

Checkpoint 5: native .35→HF6 10/10 PASS confirmat pe run 49003360021, job 150725083014. Pentru noua probă directă: `git worktree add --detach /tmp/mfw-r251033 d7037f5e22c31369a65a25dced1a98c3ec490d5f`, apoi `python3 scripts/check-r25-10-36-native.py . /tmp/mfw-r251033 /tmp/mfw-aeii01-legacy-native.json --baseline-release r25.10.33 --candidate-release 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6` cu Chromium aprobat. Verifică noua rulare și artefactele. Nu substitui lipsa arhivei .34 cu o versiune reconstituită. Acceptarea fizică rămâne obligatorie; checklist-ul original este în docs/r25-10-35-release-gate.md. Nicio publicare fără acord.

Checkpoint 7: CI 49003686921 complet SUCCESS, inclusiv .33→HF6 direct (10/10) și .35→HF6 (10/10). Baseline automated PASS, dar AEII-01 OPEN. 49004018377: urmărește rezultatul census extins. .34 executabilă și probele Android rămân deschise; nu relaxa gate-urile. AEII-02A are planner experimental în scripts/lib/aeii02-planner.mjs și teste în tests/basic-current-aeii02-planner.test.mjs; nu este runtime și nu înlocuiește acceptarea AEII-01. Citește RAPORT-AEII02A.md și rulează `node --test tests/basic-current-aeii02-planner.test.mjs` plus npm test. După acceptarea dependenței, integrează în calendarul autoritar conform 02B–02E, nu crea motor/economie paralele.

Checkpoint 8: run 49004397119 regression SUCCESS (305/305 Node inclusiv 4/4 planner, static 4/4, worker 11/11), native SUCCESS; UI încă neconfirmat la inspecție. Run 49004018377 a semnalat 68 de profile Squad/Market fără body din cauza selectorului QA care nu traversa .r24114-profile-layout. Harness corectat, extins la taburile profilului; verifică noul run și artefactele. AEII-02B reducer izolat în scripts/lib/aeii02-clock.mjs, teste `node --test tests/basic-current-aeii02-clock.test.mjs`, raport RAPORT-AEII02B.md. Nu îl importa în runtime înainte de acceptarea dependenței și integrarea tranzacțională a efectelor; testele pure nu certifică exact-once persistent. NEXT: rezultate CI, contractul de integrare competiții/ceas și acceptarea semantică, Android, .34 autentic. Producție HOLD.
