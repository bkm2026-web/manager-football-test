# Campus2 — Clădiri, proiecte și personal pe harta campusului

Data: 13 decembrie 2026. Destinație: exclusiv `Test`.
Bază exactă: `40f35272f9f116cc42585eab86c832e22e550158` (Campus1).

## Experiența managerului

Campusul afișează imaginea completă, fără decupare. Cele patru controale sunt ancorate de stadion, academie, terenul de antrenament și centrul medical din ilustrația existentă. Imaginea este aceeași ilustrație; dimensiunile clădirilor nu pretind să reprezinte capacitatea carierei. Datele și nivelurile sunt reale.

Fiecare clădire arată Basic / Medium / Advanced. Proiectul în curs adaugă zilele rămase; proiectul ajuns la termen arată „Gata / Ready”. Nivelul curent se schimbă numai după comanda nativă de finalizare. Conturul și textul disting lucrările, fără un nivel suplimentar și fără animații obligatorii.

Harta oferă acces direct la Proiecte și Personal, cu numărul real al proiectelor și posturilor ocupate. Detaliile antrenamentului arată antrenorul asistent și specialistul activ, când există; centrul medical arată fizioterapeutul și specialistul medical. Butonul Personal deschide registrul existent. Nu se inventează un post de antrenor al academiei sau o clădire pentru scouter. Un proiect al unei facilități poate fi deschis direct din detaliile acesteia.

Lista alternativă, beneficiile exacte, costurile, confirmările, serviciile stadionului și comenzile existente rămân accesibile. Comenzile tactile au minimum 44 px. Navigarea cu tastatura și revenirea după Back/Escape păstrează controlul de origine, inclusiv după reconstruirea interfeței la o comandă. Revenirea din registrul Personal sau Proiecte restaurează și pagina facilității de origine.

## Implementare

- `js/r23-manager-ui.js`: imagine locală 1672 × 941, coordonate procentuale pentru clădiri, indicatoare din `clubBasic`/`development`, legături spre dialogurile native și focus păstrat prin identificatori de controale.
- `css/mfw-cx-live.css`: imagine dimensionată după lățimea și înălțimea disponibile, marcaje stabile fără `cover`, controale compacte, derulare independentă și fallback fără container units.
- `index.html`, `start.html`, `manifest.webmanifest`, `sw.js`: release cu sufix `campus2`; regenerare prin scriptul oficial. Manifestul Campus1 păstrase referințe de pictograme din release-ul anterior; acum toate versiunile coincid.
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

## Închiderea verificării

La commitul candidat, verificarea Chromium din GitHub Actions este încă în așteptare. Agentul trebuie să citească rezultatele și capturile exacte pentru commit, să remedieze problemele concrete și să consemneze rezultatul final aici. Nu declara browser PASS înaintea execuției.

Matricea dedicată: toate cele opt teme într-un eșantion de opt profiluri; RO/EN; 732×292, 812×369 și 1366×768; atingere/tastatură; cele patru facilități; Back/Escape; imagine încărcată; proiecte în lucru/ajunse la termen/finalizate; personal real; salvări nemodificate la navigare. Acesta nu este produsul cartezian al tuturor combinațiilor și nu reprezintă un test Android fizic sau PWA instalată.

Rollback: revert coerent al commitului Campus2 și al eventualelor remedieri aferente; nu amesteca fișiere runtime din release-uri diferite și nu șterge datele site-ului.

## Prima execuție Chromium și remedierea focusului

Candidatul `d277303137df29a0b287e2c80384fa0118488f3f`, [run 49112172384](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112172384): job-ul Node/PWA a trecut. Browserul a încărcat imaginea 1672 × 941 și a validat geometria inițială în toate cele opt profiluri; șase profiluri de navigare au trecut. Cele două profiluri care exercită și legăturile dintre dialoguri au eșuat la revenirea Antrenament → Personal → Înapoi: pagina era vizibilă, focusul încă era pe antet. Rezultatul inițial rămâne FAIL, în `campus2-qa/ci-d277303.json`.

Remedierea amână focalizarea controlului de origine până la următorul cadru după reafișarea dialogului. Testul folosește așteptarea standard pentru aserțiunea de focus și păstrează aceeași cerință, cu diagnostice pentru elementul activ și dialoguri. Urmează execuția exactă a remedierii; rezultatul inițial nu este prezentat drept PASS.

## Test comun CX5: selector precis al titlului

Prima execuție a suitei comune CX5 a identificat separat un locator ambiguu în `entry_metrics`: `.r249-careers h2` include și titlul dialogului ascuns de backup. Corecția selectează `#r23-careers-title` pentru măsurarea antetului de start, în Python și în măsurarea JS. Aserțiunile de dimensiune, suprapunere, preferințe, cele opt pagini ale carierei și cele 16 profiluri rămân identice. Acesta este un fix al probei, fără schimbări de runtime sau de release.

## A doua execuție: focus corect, conflict cu densitatea meniului

Commit `b74124625e05acad42cb2cc52141b8116c8e56e5`, [run 49112512590](https://github.com/bkm2026-web/manager-football-test/actions/runs/49112512590): focusul și întoarcerea între dialoguri trec. Profilul RO 732×292 finalizează proiectele de stadion și antrenor prin UI: 2.000 de locuri, antrenor real, fără al doilea debit și fără modificarea celorlalte sloturi. Șapte profiluri Campus2 trec; profilul desktop suplimentar detectează etichete lățite și deplasate după rescanarea interfeței. Rezultatul este păstrat ca FAIL în `campus2-qa/ci-b741246.json`.

Cauza din sursă: dialogul campusului este descendent DOM al meniului Club. Adaptorul de densitate tratează controalele sale ca rânduri de meniu când meniul exterior este vizibil pe desktop. Fix: suprafața hărții folosește opt-out-ul nativ `data-mfw-density-skip`, iar cadrul imaginii are piste explicite și imagine absolută în suprafața cu raport fix. Se păstrează adaptorul pentru listele native. Proba dedicată așteaptă și rescanează prezentarea înaintea măsurării, ca geometria să fie validată după aplicarea stilurilor întârziate.
