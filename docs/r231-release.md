# R23.1 — Managerul, nu administrația

9 decembrie 2026. Candidat integrat de reconstrucție peste arhiva R23.0, fără publicare. Decizia proprietarului: „Start small. Dream big.” — managerul își creează o echipă modestă, o antrenează, ia decizii și încearcă să o ducă spre succes. Simplificare reală, nu simplă ascundere a meniurilor. Succesul este câștigat; revenirea este voluntară. Vezi `docs/r23-principii-de-design.md`.

## Cum se încearcă

Servește proiectul local prin HTTP, de exemplu `python -m http.server 8080`, apoi deschide `http://localhost:8080/` într-un browser. Nu încărca arhiva în producție. Pe pagina de cariere apare cardul **Carieră managerială R23.1 / R23.1 manager career**. Alege noul nucleu, numele managerului și clubului, asociația și culoarea. Cariera de test are un singur slot separat. Meci / Echipă / Competiții. Poți continua din același card sau exporta JSON-ul local. Din „Cariere” revii la interfața existentă; carierele R22 nu sunt convertite. Nu șterge datele browserului. Exportul nou este disponibil, importul lui nu este încă implementat.

## Implementare

- `js/r23-catalog.js`: proiecție statică reproductibilă din motorul exact R22 (79 asociații, 174 divizii, 2.590 cluburi fictive). Nu folosește economia R22 pentru generarea carierei. `scripts/generate-r23-catalog.mjs --check` verifică reproducerea. Clubul utilizatorului este adăugat în ultima divizie, la nivelul minim al catalogului local, fără să înlocuiască un adversar. Loturile de 18 jucători sunt generate pentru liga activă, cu identități fictive. Sunt disponibile toate cele 79 de asociații; numai liga domestică de start este simulată, nu universul complet simultan.
- `js/r23-match.js`: nucleu determinist nou. 4–3–3, trei axe tactice (construcție, presing, linie), atribute specifice posturilor, energie, două reprize cu faze pe intervale de cinci minute. Selecția, presingul, linia și caracteristicile jucătorilor modifică probabilitățile. Maximum cinci schimbări pe același post la pauză. Jurnalul este unica sursă de scor și statistici; intervențiile sunt consemnate și afectează doar repriza viitoare. Planul și primul 11 pregătite înainte de meci rămân ale managerului: schimbările la pauză nu rescriu automat planul pentru etapa următoare. Fără familiaritate penalizată prin explorarea meniului.
- `js/r23-career.js`: stare versionată, comenzi validate înainte de modificare, calendar tur-retur cu repaus unde numărul de echipe este impar, clasament derivat din rezultate, statistici nominale, energie recuperată între etape, o singură decontare sportivă per meci. AI folosește același nucleu de meci, cu selecție și planuri automate simple. Un sezon local complet; fără promovări, retrogradări, cupe sau sezonul 2 în acest candidat.
- `js/r23-manager-ui.js` și `css/r23-manager.css`: integrare în `index.html` și `start.html`, cu card de acces pe pagina de cariere, interfață RO/EN, analiză simplă a următorului adversar, recomandare opțională pentru XI, plan modificabil, pauză, raport, clasament, profiluri și progres vizibil. Butonul către următoarea acțiune este apropiat de raport. Nu garantăm victorii și nu penalizăm absența. Utilizatorul nu este obligat să administreze personal, sponsori, credite sau alte departamente.
- Persistență izolată: `mf.r23.1.preview.career`, un singur slot experimental, checksum pentru corupere accidentală (nu semnătură de securitate), verificare stare/revizie înainte de scriere, refuz al suprascrierii unei copii corupte sau schimbate. Folosește protecția writer existentă dacă este disponibilă. Export JSON local; nu importă MF177 și nu sincronizează slotul nou cu Drive. Nu schimbă cheile, codec-ul, configurația Drive/OAuth sau salvările R22.
- Resursele noi sunt incluse în inventarul PWA, identificator `3.1-seven-worlds-rc8-master-integration-r11-3-r23.1`. Motorul R22 și scripturile de cloud rămân identice octet cu octet. Vechiul runtime continuă să deservească vechile cariere. Această coexistență este tranzitorie, nu obiectivul final.

## Verificări executate (Node v22.16.0, 9 decembrie 2026)

| Probă | Rezultat | Dovezi |
|---|---|---|
| `npm run check:static` | 339/339 PASS | `r231-qa/static.log` |
| `node --test tests/r231-manager.test.mjs` | 19/19 PASS | `r231-qa/unit.log` |
| Proiecție catalog `--check` | PASS, 79/174/2590 | `r231-qa/catalog.log` |
| `node --test tests/lineup.test.mjs tests/r22-localization.test.mjs tests/r18-onboarding.test.mjs tests/r19-codec.test.mjs` | 19/19 PASS | `r231-qa/legacy-regression.log` |
| Chromium real prin HTTP local | BLOCKED, `ERR_BLOCKED_BY_ADMINISTRATOR` la navigare | `r231-qa/browser-http.json`, `.log` |
| Chromium real cu active injectate, DOM și clickuri reale, stocare simulată | 10/10 grupuri PASS, zero page errors, 320/390/768/1440 px, export nativ comparat | `r231-qa/browser-isolated.json`, `.log`, două capturi |
| Compatibilitate migrări istorice / `npm test` integral / Node24 / PWA update / Drive real / Android fizic | NOT RUN | necesită checkout, browser HTTP și dispozitive |

Testele noului nucleu acoperă fondarea în toate asociațiile, calendarele, loturile și identitățile, determinismul, selecția managerului, efectul presingului asupra energiei, jurnalul tactic, schimbările, punctajul, statisticile, două sezoane locale complete (ROU și AND, seed 2026), refuzul comenzilor duplicate și al salvărilor corupte sau vechi, restaurarea la pauză cu continuare exactă. În testul Chromium izolat s-a refăcut DOM-ul cu o copie a stocării simulate și s-a continuat meciul; nu este reload HTTP real. Cariera R22 sintetică din cache a rămas identică și s-a deschis ulterior. O eroare de sintaxă în scriptul de test izolat a fost corectată; verificarea ulterioară a trecut. După inspecția capturilor s-au mutat mai aproape acțiunile principale, s-a ascuns poziția de clasament înainte de primul meci și s-a clarificat că schimbările de la pauză sunt numai pentru meciul curent; testele și capturile au fost regenerate.

## Limite și următorul pas

Nu este un nou motor complet de producție. Rezultatele și probabilitățile de șut sunt provizorii, necalibrate pe meciuri reale; xG este o estimare de calitate a ocaziei. Reprizele sunt calculate la comandă, nu live minut cu minut. Formație fixă, fără faze fixe, faulturi/cartonașe, accidentări, ofsaid, moral, dezvoltare permanentă a atributelor, piață, economie sau management internațional. Nu se simulează ascuns sistemele administrative ale R22 în cariera de test. Istoricul complet și suportul pentru migrare sunt restante. Nu a fost măsurată revenirea utilizatorilor. Verificarea izolată nu certifică HTTP/CSP, localStorage real, IndexedDB, writer lock real, PWA sau Drive.

R23.2: întâi jocul efectiv ca manager — claritatea deciziilor, ritm și intervenții în timpul meciului, formații utile, consecințe explicabile, recomandări opționale. Test cu proprietarul și utilizatori reali: ce au ales, ce au observat, ce ar face diferit, de ce ar continua. Apoi R23.3: dezvoltarea lotului, promovare și continuitatea sezonului. Economia simplificată vine numai ca suport al transferurilor și construcției lotului. Nu continua auditul financiar R21. Nu publica fără aprobare explicită.
