# R23.7 — Manager Football World 1.0 Beta RC1

9 decembrie 2026 | build `3.1-seven-worlds-rc8-master-integration-r11-3-r23.7` | candidat de pre-lansare, nu aprobare de productie.

**Start small. Dream big. Conquer the football world.** Inghet functional. Baza este arhiva R23.6.1 furnizata (803 fisiere), SHA-256 `17d7e00649d82e3f4bbd4ee3cf04e51e78c8f48d28160858336b3f51a417fcab`. Nu este un checkout Git verificat. Versiunea R22 live nu a fost verificata la URL sau la commit; comparatia foloseste exact arhiva originala R22 furnizata de proprietar.

## Livrat

- Build nou sincronizat in `index.html`, `start.html`, manifest si inventarul service worker. Gameplay, modulele JS/CSS, catalogul, codec-ul, cheile si formatul de salvare sunt neschimbate fata de R23.6.1. R22, Drive/OAuth, stability si pagina istorica sunt identice cu arhiva R22 originala. Nicio migrare automata.
- Selectorii testelor browser clasice sunt delimitati la `#view`, deoarece ambele motoare au butoane de creare a carierelor. Nu relaxam numarul celor trei sloturi clasice. Adaugam in `tests/pwa.test.mjs` o proba dedicata R23 cu localStorage real, export/import, minutul meciului, offline si actualizare PWA prin interfata. Sintaxa a fost verificata; executia integrala reala ramane la CI/staging.
- `scripts/check-r237-upgrade.mjs` testeaza upgrade-ul exact din arhivele R22 si R23.6.1 in Node VM. `scripts/prepare-r237-staging.mjs` produce un site static de test cu bytes identici, fara CNAME sau workflow-uri. Pachetul staging este pentru o origine distincta; nu este patch de productie.
- Carierele R23 raman locale, cu export JSON. Drive ramane numai pentru modul clasic. Inaintea oricarui downgrade exporta fiecare slot R23: R22 nu citeste aceste cariere, iar versiuni R23 mai vechi pot sa nu citeasca formatul `mf-r23.6.1`. Nu sterge datele site-ului.

## Verificari efectuate in aceasta etapa

| Verificare | Rezultat | Dovezi |
|---|---|---|
| Static R23.7 | 347/347 PASS | `r237-qa/static.log` |
| Suita principala din test:unit:archive, pe baza R23.6.1 | 303/303 PASS | `r237-qa/unit-archive.log` |
| Grupe suplimentare finalizate din aceeasi comanda | LW32 5/5, HQ 11/11, Studio 11/11, Launch 3/3 PASS | `r237-qa/unit-archive-summary.json` |
| test:unit:archive integral | INCOMPLET, limita de executie in MON04; MON07 si Master nu au fost executate | acelasi log |
| R23.7, toate testele unitare R23 | 91/91 PASS (reluare a unui subset din cele 303, nu adunam) | `r237-qa/r23-tests.log` |
| Offline Node VM | 8/8 PASS | `r237-qa/offline-vm.log` |
| Upgrade VM R22 -> R23.7 (44 -> 50 asset-uri) | 8/8 PASS | `r237-qa/upgrade-r22.json` |
| Upgrade VM R23.6.1 -> R23.7 (50 -> 50 asset-uri) | 8/8 PASS | `r237-qa/upgrade-r2361.json` |
| Chromium izolat, sloturi, export/import, restaurare la minutul 15, conflict, mod clasic | 16/16 PASS, zero erori de pagina | `r237-qa/browser-slots.json` |
| HTTP real | BLOCAT de administratorul mediului; 0 verificari reale | `r237-qa/http-smoke.json` |
| Comparatie surse/protectii | PASS, amprente exacte | `r237-qa/integrity.json` |
| Staging, continutul site-ului | 56 fisiere identice; fara CNAME/workflows, arhiva valida | `r237-qa/staging.json` |

Node 22.16.0 disponibil, nu Node 24. Chromium izolat foloseste injectare de resurse, fara CSP real si cu stocare simulata; service worker-ul VM foloseste bytes reale, dar CacheStorage/fetch/events simulate. Nu s-au rulat noi simulari sportive lungi deoarece motorul este neschimbat. Nu s-a rulat npm test integral; istoricul Git/migrarile, suita browser/PWA reala, test:engine separat, Node24, Drive real, dispozitivele fizice si feedback-ul uman raman nevalidate. Nicio publicare, conexiune la Drive sau modificare a repo-ului live.

## Acceptanta 1.0 Beta — vezi r237-staging-checklist.md

RC1 este pregatit pentru a fi testat intr-un mediu separat. Nu inlocui live inca. Nu extindem functionalitati pana la probele reale si acordul proprietarului. Cu cei aproximativ zece jucatori, invitam voluntari, nu resetam cariere, nu promitem ca progresul este migrat intre motoare. Criteriul de produs este daca utilizatorii isi cunosc echipa, iau decizii clare si vor sa continue cariera. Nu este suficienta trecerea testelor automate.
