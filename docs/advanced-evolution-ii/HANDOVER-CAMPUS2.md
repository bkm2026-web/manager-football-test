# Campus2 — Clădiri, proiecte și personal pe harta campusului

Data: 13 decembrie 2026. Destinație: exclusiv `Test`.
Bază exactă: `40f35272f9f116cc42585eab86c832e22e550158` (Campus1).
Runtime validat: [`39aaed26fd570c70dc89652056d90966b6b596ac`](https://github.com/bkm2026-web/manager-football-test/commit/39aaed26fd570c70dc89652056d90966b6b596ac).
Rezultat Campus2: **PASS — 8/8 profiluri, fără erori de pagină**. [Execuția exactă GitHub Actions](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112924327).

## Rezultatul livrat

Campus2 este implementat pe `Test`. Harta deschide facilitățile și comenzile existente; nivelurile, proiectele și personalul sunt citite din cariera curentă. Verificarea dedicată a trecut în Chromium 160.0.8195.19, inclusiv după finalizarea proiectelor și reconstruirea paginii. Acest document și dovezile finale sunt adăugate ulterior, fără schimbarea runtime-ului validat.

## Experiența managerului

Campusul afișează imaginea completă, fără decupare. Cele patru controale sunt ancorate de stadion, academie, terenul de antrenament și centrul medical din ilustrația existentă. Imaginea este aceeași ilustrație; dimensiunile clădirilor nu pretind să reprezinte capacitatea carierei. Datele și nivelurile sunt reale.

Fiecare clădire arată Basic / Medium / Advanced. Proiectul în curs adaugă zilele rămase; proiectul ajuns la termen arată „Gata / Ready”. Nivelul curent se schimbă numai după comanda nativă de finalizare. Conturul și textul disting lucrările, fără un nivel suplimentar și fără animații obligatorii.

Harta oferă acces direct la Proiecte și Personal, cu numărul real al proiectelor și posturilor ocupate. Detaliile antrenamentului arată antrenorul asistent și specialistul activ, când există; centrul medical arată fizioterapeutul și specialistul medical. Butonul Personal deschide registrul existent. Nu se inventează un post de antrenor al academiei sau o clădire pentru scouter. Un proiect al unei facilități poate fi deschis direct din detaliile acesteia.

Lista alternativă, beneficiile exacte, costurile, confirmările, serviciile stadionului și comenzile existente rămân accesibile. Controalele hărții au minimum 44 px. Navigarea cu tastatura și revenirea după Back/Escape păstrează controlul de origine, inclusiv după reconstruirea interfeței la o comandă. Revenirea din registrul Personal sau Proiecte restaurează și pagina facilității de origine.

## Implementare

- `js/r23-manager-ui.js`: imagine locală 1672 × 941, coordonate procentuale pentru clădiri, indicatoare din `clubBasic`/`development`, legături spre dialogurile native și focus păstrat prin identificatori de controale.
- `css/mfw-cx-live.css`: imagine dimensionată după lățimea și înălțimea disponibile, marcaje stabile fără `cover`, controale compacte, derulare independentă și fallback fără container units.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release final cu sufix `campus2-focus1-map1`; regenerare prin scriptul oficial. Manifestul Campus1 păstrase referințe de pictograme din release-ul anterior; acum toate versiunile coincid.
- `scripts/check-campus2-browser.py`: verificări dedicate ale hărții, comenzilor native și revenirii, în Chromium izolat.
- `scripts/check-mfw-rule-of-3.py`: înlocuiește aserțiunea istorică despre imaginea închisă pe mobil cu cerința curentă de imagine vizibilă.
- Workflow-ul Test execută proba Campus2 și publică dovezile separat, înaintea restului regresiei vizuale existente.

Nu se modifică motorul sportiv, prețurile, salariile, regulile proiectelor, contractele sau schema salvărilor. Navigarea nu execută investiții. Niciun update în producție.

## Validări efectiv executate înaintea push-ului

- Verificare statică: 4/4 grupe, 43 scripturi la pornire, 78 resurse în inventarul PWA.
- 15/15 teste Node țintite: Rule of 3, niveluri istorice și beneficii, servicii stadion, specialiști medicali, păstrarea sloturilor și debitarea unică.
- Sintaxă JavaScript / Python și `git diff --check`: PASS.
- Fixture-urile cu proiecte în lucru și ajunse la termen sunt generate prin comenzile native; pregătirea a fost verificată în Node.
- Browser local: BLOCKED înaintea aserțiunilor, executabil Chromium absent și instalator CDN respins cu HTTP 403. Nu este un rezultat vizual PASS. Detalii în [dovezile Campus2](campus2-qa/README.md).

## Validarea finală în CI

| Verificare pe runtime-ul `39aaed2` | Rezultat |
| --- | --- |
| Campus2, opt profiluri, RO/EN, atingere și tastatură | **8/8 PASS** |
| Erori JavaScript de pagină în proba Campus2 | **0** |
| Imagine completă, patru controale fără suprapuneri, minimum 44 px | PASS |
| Back/Escape și revenire între facilități, Personal și Proiecte | PASS |
| Proiecte în lucru, gata și finalizate prin comenzile native | PASS |
| Salvări identice la navigare, celelalte sloturi păstrate, fără debit repetat | PASS |
| Regresie Node selectată pentru funcționalitățile actuale | **83/83 PASS** |
| Verificare statică esențială | **4/4 PASS** |
| Regenerare PWA prin scriptul oficial și staging allowlist, 78 resurse precache | PASS |
| Audit comun CX5, opt teme, RO/EN, mobile și desktop | **16/16 PASS** |
| Dialoguri scunde, cariere noi/progresate, scouting, medical, servicii stadion, regula de 3 și landscape | PASS |
| Execuția CI completă, ambele joburi | **SUCCESS** |

Matricea dedicată cuprinde classic RO 732×292, modern EN 1366×768, mobile RO 812×369, elite EN 732×292, minimal RO 1366×768, retro EN 812×369, stadium RO 732×292 și compact EN 1366×768. Toate cele opt teme sunt incluse într-un eșantion de opt profiluri; acesta nu este produsul cartezian al tuturor combinațiilor.

Primele două profiluri verifică suplimentar legăturile dintre dialoguri, imaginea indisponibilă și ciclul complet al proiectelor. Cariera sintetică AND pornește proiectele de stadion și antrenor prin API-ul nativ, apoi avansează nouă etape normale până la ziua sportivă 64. Finalizarea prin UI produce stadion cu 2.000 de locuri și antrenorul Alex Marin; soldul de 28.968 și cele zece înregistrări financiare rămân identice înainte și după finalizare. Aceste valori sunt exclusiv datele fixture-ului de test.

Raportul brut este păstrat în [ci-39aaed2.json](campus2-qa/ci-39aaed2.json), iar rezultatul complet al joburilor și proveniența artifactelor în [ci-run-49112924327.json](campus2-qa/ci-run-49112924327.json). Capturi reale, inspectate: [landscape RO 812×369](campus2-qa/campus-landscape-ro.png), [proiect gata RO 732×292](campus2-qa/campus-project-ready-ro.png), [desktop EN după finalizare](campus2-qa/campus-desktop-en.png). Proveniența și limitele sunt în [README-ul dovezilor](campus2-qa/README.md).

### Limitele verificării

Proba folosește harness-ul Chromium existent, cu runtime injectat, localStorage sintetic și comenzi native ale carierei. Imaginea este servită explicit din checkout, restul rețelei este blocat; CSP este eliminat pentru injecție, iar modulele de stabilitate, Drive și cloud-save sunt excluse conform harness-ului existent. Nu s-au verificat în această etapă un telefon Android fizic, PWA instalată, actualizarea reală a IndexedDB, sincronizarea cloud sau conformitatea completă de accesibilitate. Testele PWA de aici certifică inventarul și regenerarea, nu instalarea pe dispozitiv.

### Reluarea lucrului și rollback

Pentru a relua lucrul, se citește întâi HEAD-ul actual al ramurii `Test`; `39aaed2` identifică runtime-ul acestei etape, nu presupune că va rămâne ultimul commit. Se păstrează regula Basic / Medium / Advanced și modelul economic existent. Campus2 este închis pentru această etapă: CI complet PASS, raport și capturi păstrate în repo. Următoarea etapă pornește din noua cerință a utilizatorului, fără repetarea opțională a întregii matrice istorice.

Rollback: revert coerent al celor trei commituri Campus2 (`d277303`, `b741246`, `39aaed2`), cu regenerare oficială și identificator PWA nou; nu amesteca fișiere runtime din release-uri diferite și nu șterge datele site-ului.

## Prima execuție Chromium și remedierea focusului

Candidatul `d277303137df29a0b287e2c80384fa0118488f3f`, [run 49112172384](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112172384): job-ul Node/PWA a trecut. Browserul a încărcat imaginea 1672 × 941 și a validat geometria inițială în toate cele opt profiluri; șase profiluri de navigare au trecut. Cele două profiluri care exercită și legăturile dintre dialoguri au eșuat la revenirea Antrenament → Personal → Înapoi: pagina era vizibilă, focusul încă era pe antet. Rezultatul inițial rămâne FAIL, în `campus2-qa/ci-d277303.json`.

Remedierea amână focalizarea controlului de origine până la următorul cadru după reafișarea dialogului. Testul folosește așteptarea standard pentru aserțiunea de focus și păstrează aceeași cerință, cu diagnostice pentru elementul activ și dialoguri. Execuțiile următoare au confirmat corecția; rezultatul inițial rămâne istoric FAIL.

## Test comun CX5: selector precis al titlului

Prima execuție a suitei comune CX5 a identificat separat un locator ambiguu în `entry_metrics`: `.r249-careers h2` include și titlul dialogului ascuns de backup. Corecția selectează `#r23-careers-title` pentru măsurarea antetului de start, în Python și în măsurarea JS. Aserțiunile de dimensiune, suprapunere, preferințe, cele opt pagini ale carierei și cele 16 profiluri rămân identice. Acesta este un fix al probei, fără schimbări de runtime sau de release.

## A doua execuție: focus corect, conflict cu densitatea meniului

Commit `b74124625e05acad42cb2cc52141b8116c8e56e5`, [run 49112512590](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112512590): focusul și întoarcerea între dialoguri trec. Profilul RO 732×292 finalizează proiectele de stadion și antrenor prin UI: 2.000 de locuri, antrenor real, fără al doilea debit și fără modificarea celorlalte sloturi. Șapte profiluri Campus2 trec; profilul desktop suplimentar detectează etichete lățite și deplasate după rescanarea interfeței. Rezultatul este păstrat ca FAIL în `campus2-qa/ci-b741246.json`.

Cauza din sursă: dialogul campusului este descendent DOM al meniului Club. Adaptorul de densitate tratează controalele sale ca rânduri de meniu când meniul exterior este vizibil pe desktop. Fix: suprafața hărții folosește opt-out-ul nativ `data-mfw-density-skip`, iar cadrul imaginii are piste explicite și imagine absolută în suprafața cu raport fix. Se păstrează adaptorul pentru listele native. Proba dedicată așteaptă și rescanează prezentarea înaintea măsurării, ca geometria să fie validată după aplicarea stilurilor întârziate.

Commitul `39aaed2` trece toate cele opt profiluri Campus2 și ambele fluxuri extinse RO/EN. Geometria desktop rămâne stabilă și după scanarea adaptorului de densitate; finalizarea proiectelor actualizează harta și personalul fără a pierde navigarea.
