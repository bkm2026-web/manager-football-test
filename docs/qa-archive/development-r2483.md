# Dezvoltare și lansare

## Verificări locale

Folosește Node.js 24 și npm din rădăcina repository-ului. Playwright descarcă un Chromium compatibil. Pe Linux, folosește `--with-deps` dacă lipsesc bibliotecile de sistem.

```sh
npm ci
npx playwright-core install chromium
npm test
```

Dacă ai deja Chromium instalat, folosește `CHROMIUM_EXECUTABLE=/cale/către/chromium npm test`.

| Comandă | Acoperire |
| --- | --- |
| `npm run check:static` | Fișiere și legături locale, sintaxă JS, manifest, identificatori de versiune, liste offline și integritatea fișierelor protejate. |
| `npm run test:unit:archive` | Suitele unitare fără migrările istorice, inclusiv reziliența cloud, offline și Master. |
| `npm run test:migration` | Șase probe cu motoare istorice exacte din Git; necesită istoricul complet. |
| `npm run test:unit` | Ambele comenzi de mai sus; migrările nu sunt omise. |
| `npm run test:archive` | Static + unitare fără migrările istorice + motor. Nu verifică browserul sau migrarea istorică. |
| `npm run test:engine` | Node VM cu stocare simulată. Un sezon complet în România, Anglia și Canada. Seed 2917, dificultate Accesibil. |
| `npm run test:browser` | Chromium cu date sintetice. Navigare și salvări prin HTTP local. Instalare, actualizare și funcționare offline PWA prin HTTPS/HTTP2 local. |

Pentru distribuția ZIP fără `.git`, rulează explicit `npm run test:archive`. Nu raporta această comandă ca `npm test` complet trecut. În CI rulează toate verificările obligatorii; lipsa reviziilor Git nu este o trecere.

Testele de interfață blochează cererile externe și service worker-ul. Testele PWA pornesc un Chromium separat cu service worker și IndexedDB reale. Testul de upgrade pornește cu fișierele din producția anterioară și pregătește secvențial cache-ul vechi pentru a simula o instalare deja completă. Pentru crearea certificatului HTTPS temporar, instalează OpenSSL. Instalarea PWA pe Android fizic și Google OAuth/Drive real necesită validare separată cu proprietarul. Notează rezultatele pe SHA-ul verificat, folosind **PASS**, **FAIL**, **BLOCKED** sau **NOT RUN**.

Pentru extinderea auditului de motor poți genera un raport JSON separat de repository:

```sh
node scripts/check-engine.mjs --countries all --seasons 1 --seed 2917 --report /tmp/mf-audit.json
```

## Audit economic global (R16.1)

`npm run test:economy` verifică acoperirea, filtrarea transferurilor, perioadele parțiale, eșantioanele și filtrele de diagnostic. `npm run audit:economy -- --country CAN --profile master --seasons 3 --seed 2917 --report /tmp/mf-economy.json` rulează o carieră sintetică, cu checkpoint JSON după fiecare sezon. Pentru 10/25 sezoane și parametri, vezi [R16.1](r161-release.md). Nu înlocuiește testarea reală și nu reglează automat economia.

## PR și publicare

1. Pornește de la `main` și deschide un PR separat pentru issue. Notează SHA-ul de bază, impactul asupra salvărilor și verificările executate.
2. Verifică rezultatele **MF checks** pe commit-ul candidat înainte de merge. Proprietarul poate face obligatoriu jobul **Static, engine and browser checks** în regulile pentru `main`, după prima rulare. Starea actuală a workflow-ului nu configurează acea regulă.
3. Verifică matricea de acceptare a milestone-ului, actualizează changelog-ul și înregistrează SHA-ul versiunii anterioare. Exportă carierele care vor fi folosite în verificări manuale. Păstrează fișierele exportate în afara Git.
4. După aprobarea proprietarului, GitHub Pages preia jocul din rădăcina ramurii `main`. CI de PR nu publică. Verifică deploymentul și lansarea pe o carieră de test. Proprietarul aprobă și tag-ul de release.

## Revenire la versiunea anterioară

Deschide un PR de revert pentru commitul de release, verifică din nou CI și caută eventuale incompatibilități de salvare între versiuni. Dacă o versiune anterioară nu poate deschide o salvare nouă, păstrează exportul nou și folosește backup-ul compatibil într-un slot liber. După aprobare, verifică rularea Pages și versiunea servită. Păstrează datele din browser.

## Salvări MF-001

Verificările de migrare generează cariere sintetice din motoarele istorice păstrate în Git. Rulează testele dintr-un checkout cu istoricul complet (`git fetch --unshallow` dacă checkout-ul este superficial). Suitele folosesc 2.9.15 S1, 2.9.16 R2 și 2.9.17 Preview 1. Arhiva exactă 2.9.16 R3 rămâne necesară pentru testarea acelei versiuni.

Pentru migrarea punctuală R15.9 → R16 din arhiva exactă (fără Git), rulează separat:

```sh
node scripts/check-r16-baseline.mjs /cale/catre/R15.9/js/engine.js
```

Scriptul verifică SHA-256 al motorului R15.9 și generează două cariere sintetice (Original și Master). Nu înlocuiește cele șase cazuri istorice.

În IndexedDB, tranzacția păstrează o copie confirmată anterioară în același depozit. Jocul recitește și compară noua copie înainte să confirme salvarea. Dacă la pornire copia principală este deteriorată, încearcă copia anterioară și informează jucătorul. Mesajul de eroare permite reîncercarea din panoul **Salvare și acces offline**. Exportul periodic rămâne util, inclusiv pentru dispozitivele care folosesc fallback-ul localStorage.


## Resurse PWA și actualizări

Când modifici o resursă a jocului, folosește un identificator nou pentru versiune în ambele pagini HTML și în adresele resurselor din HTML și manifest. Rulează `npm run pwa:generate` pentru a actualiza lista de amprente SHA-256 din `sw.js`, apoi `npm test`. CI verifică aceeași listă și versiunile din legături.

Worker-ul verifică toate resursele înainte să ofere actualizarea. Jocul așteaptă confirmarea salvărilor locale înainte de activarea din interfață și păstrează o copie offline completă a versiunii anterioare. Dacă descărcarea eșuează, folosește **Joc → Salvări și sloturi → Verifică actualizările** după reconectare.

Fonturile Big Shoulders și Barlow sunt resurse offline. La înlocuirea unui fișier din `fonts/`, păstrează licența OFL și regenerează inventarul PWA. Service worker-ul verifică fiecare versiune salvată folosind inventarul ei, inclusiv cache-urile vechi care preced includerea fonturilor. Testele PWA verifică încărcarea ambelor familii offline și revenirea la versiunea precedentă când lipsește un font din cache-ul activ.

## Audit responsiv R16.4 (opțional, izolat)

Instalează Python 3, pachetul Python `playwright` și Chromium; execută `npm run test:responsive` (sau `MF_CHROMIUM=/cale/catre/chromium python scripts/check-responsive.py . /tmp/mf-responsive.json --assert`). Verifică lățimile și conținutul controlului, ieșirea din card/viewport, suprapunerea textului din bara de meci, sloturile normale și confirmarea ștergerii, limbile RO/EN, mai multe dimensiuni desktop/mobil, rutele și câteva stări Master/live. Folosește CSS-ul și fonturile din proiect cu date sintetice și rețeaua blocată; CSS este injectat local pentru a evita politica browserului de test. Testul nu verifică PWA, Drive sau navigarea HTTP de producție. Zonele cu scroll orizontal intenționat și conținutul colapsat sunt excluse; există o probă dedicată detaliilor naționalei deschise. Verificarea nu înlocuiește `npm test`.


## Onboarding R18 (opțional, izolat)

`npm run test:onboarding` verifică selecția explicită a draftului, condițiile de afișare ale ghidului și traducerile. Cele 4 teste R18 intră și în `test:unit:archive`. `npm run test:onboarding:browser` execută parcursul prin clickuri în Chromium izolat (Python Playwright + Chromium, `MF_CHROMIUM` opțional); folosește date sintetice și stocare simulată. `npm run test:responsive` păstrează matricea R16.4. Vezi [fișa R18](r18-release.md) pentru rezultate și limite.


## Codec și profilare R19

Editează `src/engine/save-codec.js`, nu blocul generat din `js/engine.js`. Rulează `npm run engine:generate`, `npm run pwa:generate`, `npm run check:static` și `npm run test:codec`. `npm run engine:check` detectează divergențele; verificarea intră și în static. Runtime-ul rămâne autonom, inclusiv pentru worker și harness-urile istorice. Benchmarkurile comparative necesită motorul exact R18 și sunt descrise în [fișa R19](r19-release.md). Nu echivala timpii Node sau Chromium izolat cu măsurătorile pe telefon.

## R20 — auditul cohortelor (QA, fără efecte asupra runtime-ului)

`npm run test:cohort` validează agregatorul de rapoarte; intră și în `test:unit:archive`. `audit:economy` folosește un univers sintetic, verifică motorul și scrie atomic JSON după fiecare sezon. Observațiile aditive `details20` și `settlement20` separă salariul anual contabilizat de suma contractelor la sfârșitul sezonului. Datele mai vechi fără aceste câmpuri rămân absente. Agregatorul acceptă rapoarte doar pentru același SHA-256 al motorului, refuză traiectoriile duplicate și compară aceleași seed-uri și același orizont în Original/Master. Rapoartele `RUNNING`, `BLOCKED` și `STOPPED` nu sunt PASS. `STOPPED` poate fi o demitere plauzibilă, nu o eroare.

```sh
npm run test:cohort
npm run audit:economy -- --country CAN --profile original --seed 2917 --seasons 10 --report /tmp/can-o.json
npm run audit:economy -- --country CAN --profile master --seed 2917 --seasons 10 --report /tmp/can-m.json
npm run audit:cohort -- /tmp/cohort.json /tmp/can-o.json /tmp/can-m.json
```

Pentru analiză, pragul de 70% salarii/venituri este cel deja folosit de joc. Pragul de 25% dintre cluburile dintr-o divizie, minimum două cluburi și cel puțin două seed-uri pereche, este doar o regulă de triere QA, nu un obiectiv economic oficial sau o regulă FFP nouă. Raportul numără club-sezoane, nu cluburi unice în ani diferiți. Nu estima mediana globală a ratingurilor din mediane de divizie: `divisionMedianRating` și `divisionMedianAge` sunt mediane neponderate ale medianelor pe divizie; `details20.roster.meanRating` provine din eșantionul individual. Datoria nu echivalează cu insolvența. Raportul de transferuri nu măsoară inflația pură. Detalii și rezultate: [R20 audit](r20-audit.md).


## R20-B — testarea calibrării antrenorilor AI Master (candidat experimental)

`npm run test:coach-wages` verifică regula nouă, termenele, grilele pe întregul univers sintetic și integritatea comparației A/B. Testele intră și în verificarea unit:archive (suita Master și comparatorul). `npm run audit:coach-ab -- /tmp/coach-ab.json old.json new.json` compară numai rapoarte complete PASS cu aceeași configurație și univers, pe SHA-urile exacte ale R20-A și candidatului. Nu folosi agregatorul de cohorte pentru a amesteca motoarele. Pentru compatibilitatea contractelor, rulează `node scripts/check-r20b-contracts.mjs /cale/catre/R20-A/js/engine.js /tmp/contracts.json`. Este o probă a codec-ului și procesorului de contracte, nu migrarea istorică Git. Vezi [fișa R20-B](r20b-release.md) pentru rezultate, excepția salariului minim și gate-urile restante.


## R20-C — auditul datoriilor (QA)

`npm run test:debt`, `npm run audit:debt` și `npm run audit:debt:summary` permit verificarea tranzacțiilor și compararea cu prefixe R20-B. `npm run audit:opening-cash` scanează bugetele locale. Opțiunea explicită `--opening-cash finer` rulează un prototip doar în VM, cu SHA distinct; nu este un flag pentru joc și nu scrie motorul. [Reproducere, limite și rezultate](r20c-release.md).


## R20-C.1 — corecție integrată a bugetelor

`npm run test:opening-cash`, `npm run audit:opening-cash:careers`, `node scripts/check-r20c1-migration.mjs` și `npm run audit:opening-cash:compare` verifică formula activă și compatibilitatea. Auditul implicit folosește runtime-ul corectat; pentru vechea formulă folosește explicit `--opening-cash legacy`, iar pentru compararea candidatului activ `--integrated`. Pentru replay-ul rezultatelor R20-C/R20-B folosește `--legacy-opening-cash` la sumarizator/comparator sau arhiva originală. [Fișa R20-C.1](r20c1-release.md).
