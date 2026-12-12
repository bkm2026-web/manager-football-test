# R25.10.36 — Interfață adaptivă pentru carieră

Candidat local din 12 decembrie 2026. **Advanced OPEN · release HOLD.** Baza este commitul `f24f93ccbbdbcfde71e82afca5c65f0d9c70c778` din ramura `Test` a repository-ului `bkm2026-web/manager-football-test`. Build PWA `3.1-seven-worlds-rc8-master-integration-r11-3-r25.10.36`.

## Integrare

- Competiții afișează selectorul etapei lângă filele existente și folosește rânduri informative de 27 px în landscape scund. Clasamentul păstrează coloanele și are scroll orizontal local. Competiția, echipele, scorurile, zilele, istoricul și calendarul provin din cariera activă.
- Cariera folosește un antet comun, o navigare laterală compactă pe două coloane în landscape scund și navigare jos pe telefoane în portret. Pe desktop navigarea extinsă are 160 px sau 176 px la lățimi mari. Setările anterioare de limbă, temă și meniu extins rămân valabile.
- Controalele de navigare, cele principale din Competiții și rândurile interactive din Lot folosesc spațiu tactil extins. Filele Competiții marchează selecția cu accentul temei. Scrollul tabelelor rămâne local. Porțile de acces la salvări, selectorul de competiție și modalele folosesc fluxurile existente.
- PWA permite rotirea în ambele orientări. Ecranul de orientare anterior se aplică în continuare în portret de la 640 px. Modurile separate Compact și Confortabil sunt amânate. Candidatul folosește afișare adaptivă.

## Comparație la 732 × 292

Chromium 156, EN, tema Compact, carieră sintetică România D4, clubul Q, sezonul 1, seed 42, prima etapă. Fereastra și datele sunt aceleași în ambele capturi.

| Măsurătoare | R25.10.35 | R25.10.36 |
| --- | ---: | ---: |
| Meciuri vizibile integral înainte de scroll | 1 | 4 |
| Rânduri de comenzi în Competiții | 3 | 2 |
| Lățime rail lateral restrâns | 42 px | 94 px |
| Înălțime antet | 49,2 px | 46 px |

Rândurile de comenzi au scăzut cu o treime. Rail-ul compact ocupă aproximativ 13% din lățimea ferestrei și păstrează două coloane. Lista păstrează toate cele șase meciuri ale aceleiași etape.

[Înainte](r25-10-36-qa/capturi/competitions-before-en-732x292.png) · [După](r25-10-36-qa/capturi/table-en-732x292.png)

## Acceptare

| Probă | Stare | Mediu și dovezi |
| --- | --- | --- |
| UI-01, UI-02, UI-03, UI-04, UI-06 | PASS în domeniul măsurat | Chromium 156 izolat. Matricea verifică antetul, spațiul de lucru, navigarea, țintele măsurate și meciurile vizibile. Acoperă 8 viewports, RO/EN, 8 teme și 8 rute. Contrastul a fost inspectat vizual pe capturile Compact. [Matrice](r25-10-36-qa/matrix.json) |
| UI-05, UI-07 | PASS în traseele exercitate | Datele carierei au păstrat aceleași valori în matrice. Comenzile etapei, selectorul modal, istoricul, calendarul și setările globale au fost exercitate. Proba de calendar a trecut în 18 grupuri. [Calendar](r25-10-36-qa/calendar.json) |
| UI-08 | PASS pentru recuperare și cariere mature | Modelul Chromium a trecut 18 grupe, cu toate temele, erori simulate, export de urgență și S10/S25/S50. [Model Chromium](r25-10-36-qa/storage-browser.json) |
| UI-09 | BLOCKED | Captura Android furnizată descrie problema inițială. Validarea .36 pe telefon fizic necesită dispozitivul și originea HTTPS de acceptare. |
| UI-10, teste Node și worker | PASS | Funcțional 297/297, static 4/4, teste specifice stocării 3/3, worker VM 11/11. [Regresie](r25-10-36-qa/candidate-unit.log) · [PWA VM](r25-10-36-qa/static-worker.log) |
| UI-10, script de navigare moștenit | FAIL preexistent | Scenariul lung cu fixture-ul vechi eșuează la compararea salvărilor și pe .35, și pe .36. Matricea nouă folosește cariere din `createCurrent` și compară aceleași date înainte și după navigare. [Bază](r25-10-36-qa/legacy-nav-baseline.log) · [Candidat](r25-10-36-qa/legacy-nav-candidate.log) |
| Actualizare .35 → .36 | PASS local | 10 grupe native în Chromium cu Service Worker și IndexedDB reale pe loopback HTTP. Trei sloturi S10/S25/S50, blocare a celei de-a doua file, activare explicită, salvare offline, restart, descărcarea și revenirea la copia anterioară. [Raport](r25-10-36-qa/native-35-36.json) |
| Lanț nativ .33 → .34 → .35 → .36 | BLOCKED | Git conține .33 și .35. Arhiva exactă .34 lipsește din intrările primite. Scriptul nativ .35 este păstrat. Proba .35 → .36 din tabel are propriul script. |

Mediul de regresie folosește Node 24.22.3. Testarea pe Android, instalarea PWA pe telefon, HTTPS pe dispozitiv și validarea tuturor stărilor rare rămân deschise.

## Reproducere și revenire

```sh
npm test
npm run test:storage-release-gate
npm run test:rc-worker -- /cale/catre/copia-35 .
python3 scripts/check-r25-10-36-ui.py /cale/catre/copia-35 /tmp/mfw-36-before --baseline
python3 scripts/check-r25-10-36-ui.py . /tmp/mfw-36-after
python3 scripts/check-r25-10-36-native.py . /cale/catre/copia-35 /tmp/mfw-36-native.json
```

Exportă carierele în JSON înaintea testului de actualizare și verifică exporturile. Pentru revenire, pornește commitul de bază într-un profil sau la o origine de test separată și verifică un import din exportul compatibil, într-un slot liber. Păstrează copia JSON și datele browserului original. Orice publicare cere acceptarea fizică și acordul proprietarului.
