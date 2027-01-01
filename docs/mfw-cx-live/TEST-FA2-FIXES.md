# TEST — corecții UI validate FA1/FA2 (2026-12-12)

Aprobare owner pentru integrarea remedierilor confirmate în Test, nu pentru producție. Bază 3786990485dad095a5a1e379dee6ce1657613abf. Sursă runtime exactă 81d3c0998ac584c2d4d175cb130c16f535bb49d1. Release PWA 3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36-cx5-hotfix6-fa2, semnătură 33670062eca396a4e02f1977d644fe6f0a845347cbea4ccdb106636f49afe929.

- Restaurare focus după rotația portrait/landscape (FA1).
- Ținte de secțiune de minimum 44px și eliminarea suprapunerilor măsurate la scroll Market (FA2).
- Campus accesibil din meniul Secțiuni (FA2).

Se preiau exact cele șapte bloburi runtime validate; fără merge de ramuri QA, workflow-uri, scripturi QA sau funcționalități Advanced. Motor, economie, format, codec, schema stocării și cariere neschimbate. Inventarul PWA este identic cu FA2 verificat; nu se inventează alt release.

Dovezi: [regresie 297/297, generator identic](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703512); [orientare/UI/navigare](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703518); [1024/1024 atingeri, zero sub44 și suprapuneri](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703379); [scurtături](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703594): 96/96 cazuri input PASS, 2048/2048 activări, 64 Campus, zero sub44. Verdict global shortcut FAIL din 32 observații de inventar ale triggerului selectorului Market vechi ascuns intenționat (js/r25-ui-workspace.js:180); cele nouă destinații Market au fost testate prin shortcut, fără eșec input. [Migrare .35](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017722943/job/150771703402) 10/10; [rollback FA1→FA2→FA1](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703513) 17/17; [staging](https://github.com/bkm2026-web/manager-football-test/actions/runs/49017723066/job/150771703541) 483/483 SHA.

Producție HOLD. Testarea Android fizică, originea HTTPS, lanțul istoric .34 și acceptarea finală rămân separate. Backup export JSON pentru cele trei sloturi înainte de update; nu șterge datele site-ului. Nu se reiau matricele QA pentru acest transfer de octeți identici. Se verifică deploy-ul Test și inventarul servit. Rollback coerent: revert la conținutul HF6, identificator release nou și generator oficial; nu șterge stocarea.
