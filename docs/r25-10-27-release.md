# MFW R25.10.27 — Final Acceptance & Staging Readiness

**Status: PASS local; HOLD pentru publicare.** Candidat cumulativ nepublicat, construit din arhiva exactă R25.10.26 (4.284 fișiere, SHA-256 `073a20a1beb31631111b3254fac09a42d9220794c0e4c534fcc4cef87eb82578`). Fără merge, deployment, conturi externe sau modificări în producție. Motorul unic R25.10.25 și formatul `mf-r25.10.25` sunt neschimbate; Compact Match Command Center R25.10.26 rămâne identic. Release-ul web este .27 pentru verificarea actualizării coerente. Dintre cele 79 de fișiere runtime/deploy comparate cu arhiva .26, 75 sunt identice SHA-256, inclusiv toate fișierele JS/CSS, resursele și CNAME. Doar index.html, start.html, manifest.webmanifest și sw.js au modificări de versiune și hash-uri de release.

## 1. Acceptare funcțională

| Verificare | Rezultat nou .27 |
|---|---:|
| `npm test` — regresie funcțională | 263/263, 0 eșecuri |
| Static essentials | 4/4 |
| Restaurări istorice standard/compact din .24 | 104/104 |
| Continuări exacte (14 campionat + 2 cupe) | 16/16 |
| Migrări automate | 22/22 |
| Refuzul selectorilor/comenzilor de motor retrași | 70/70 |
| Restaurări la finalul celor 7 sezoane noi | 14/14 |
| Chromium — export/import/navigare | 12/12 grupe |
| Chromium — flux actualizare simulat | 9/9 grupe, 24 geometrii |
| Sloturi/stocare adversarială simulată | 9/9 |
| Service Worker VM .26 → .27 | 11/11 |
| Copie staging locală | 76 fișiere, static 4/4 și worker VM 11/11 |

Nicio modificare a regulilor sportive, a economiei, a codec-ului, a UI sau a schemelor de salvare. Testele .26 (64 geometrii în 8 teme, RO/EN, 667×280–1920×1080; 11 comparații UI/commandCurrent) rămân dovezi istorice incluse, nu sunt raportate ca rulări noi .27. Motorul rămâne unic pentru meciurile complete de seniori, U20 și cupe; Manual/Semiautomat/Automat sunt numai control tactic. Regulile de compatibilitate din .25 rămân în vigoare. Clasamentele diviziilor inactive rămân proiecții statistice, nu meciuri complete.

## 2. Cariere persistente (comenzi reale, fără injectarea rezultatelor sau a banilor)

| Caz | Sezoane rulate | Seniori (toate meciurile ligii active) | U20 | Cupă manager | Comenzi | Salvare finală standard / compact (bytes) |
|---|---:|---:|---:|---:|---:|---:|
| AND, seed 27001, natural | 3 | 216 | 216 | 4 | 238 | 579.631 / 242.526 |
| ROU, seed 27002, natural | 2 | 312 | 312 | 2 | 193 | 1.087.382 / 340.583 |
| Fixture AND 20 sezoane, continuare sezon 21 | 1 | 72 | 72 | 1 | 75 | 2.206.898 / 1.156.055 |
| Fixture AND 50 sezoane, continuare sezon 51 | 1 | 72 | 72 | 1 | 75 | 4.916.616 / 2.665.543 |
| Total | 7 | 672 | 672 | 8 | 581 | — |

Cele 128 de meciuri ale managerului în campionat fac parte din cele 672; cele 8 de cupă sunt suplimentare, nu reprezintă toate meciurile cupelor AI. În fiecare sezon: un meci full vs live comparat exact ignorând doar revizia (7/7), un meci semi cu acceptarea propunerilor (15 acceptări totale), un meci manual cu ordin la pauză (7 ordine). 4 achiziții negociate confirmate, 2 promovări din academie, antrenament, sponsori. Niciun contract nou de specialist în aceste patru cariere; contractele rămân acoperite de regresie. Toate rezultatele de campionat și U20 respectă punctajul, numărul de jocuri și egalitatea GF/GA; contractele AI, identitatea unică a jucătorilor, soldurile și prefixele istoricului, arhivei competițiilor și registrului financiar au fost validate. Nu s-au observat promovări/retrogradări ale clubului managerului în aceste șapte sezoane, iar destinația de eșalon calculată este verificată la fiecare rollover. Nu este o nouă calibrare a rezultatelor sportive sau o validare a tuturor țărilor.

## 3. Stocare și recuperare

Pe un adaptor sintetic cu limită de 5.242.880 unități de cod (5 Mi, incluzând cheile), trei cariere diferite (51, 21 și 2 sezoane) coexistă în format compact. Înainte de comanda de test, totalul compact este 4.162.181 bytes; totalul standard ar fi 8.210.896 bytes. După o comandă în slotul 3, 4.167.842 unități de cod ocupate, cu cheile incluse. Testele verifică: refuzul extinderii care depășește quota; restore numai în slot liber; comandă current în format compact; refuzul unei a doua sesiuni cu snapshot stale; izolarea sloturilor; refuzul JSON corupt; restore exact; eroare de quota la ocupare aproape completă; validarea exporturilor finale. Simularea nu dovedește capacitatea localStorage a unui dispozitiv sau protecția concurentă prin Web Locks în două taburi reale.

## 4. Interfață și actualizare

Chromium local, resurse injectate exact din repository, stocare sintetică, fără rețea și fără PWA instalată. Două configurații: RO 732×292 tactil, EN 1366×768 desktop. În fiecare: alegerea limbii, monedei și temei prin controalele reale (2/6/8 opțiuni); descărcarea unui JSON portabil real prin Blob/download; anularea restart și delete; compactare; refuzul unui fișier corupt și importul backupului în slotul 3; două sesiuni prin cele 8 ecrane (home, match, squad, market, finance, table, club, messages), cu 4× CPU throttle CDP. În total 12 grupe, 32 navigări, patru sesiuni, zero erori de pagină; fără overflow exterior sau pierderi de sloturi, fără noduri de panel rămase după închidere. Comenzile pre-match sunt hit-testate la revenirea în Match. Timpul median de navigare observat: 383 ms mobil emulat, 321 ms desktop emulat; maxime 1.624 și 1.530 ms; nu sunt măsurători ale unui telefon real sau garanții de latență, FPS, RAM ori baterie. Exporturile reale din test sunt sintetice.

Actualizarea din dialogul existent a trecut 9/9 grupe cu worker registration și writer lock simulate: ready/offline/failed/waiting, anulare, blocare la eșec de flush, 24 geometrii RO în 8 teme la 3 viewport-uri, confirmare exact o dată și oprirea scrierilor, salvare neschimbată. Service Worker real executat în VM cu fetch și CacheStorage simulate: 11/11 (respingerea release-ului amestecat, verificarea hash-urilor, activare explicită, fallback offline, reparare și păstrarea cache-ului anterior). La update .26→.27, 4 resurse descărcate (153.836 bytes), inventar 72 resurse (4.924.245 bytes). Aceleași 11 controale au trecut și pe copia locală de staging. Încercarea reală HTTP locală a fost blocată înainte de încărcarea paginii: `ERR_BLOCKED_BY_ADMINISTRATOR`. Nu s-a încercat ocolirea politicii mediului. În consecință instalarea, update-ul/offline și Web Locks pe origine reală rămân NOT RUN.

## 5. Staging reproductibil și fără date QA

Generatorul `scripts/build-r25-10-27-staging.mjs` construiește strict o copie nouă, separată de repository, refuzând suprascrierea și inventarul SW invalid. Copiază cele 72 de resurse hash-uite, worker-ul, aliasul istoric de redirect `start2917p1.html` și cele două licențe OFL din repository: **76 fișiere, 4.949.740 bytes**, identice sursei. Nu copiază CNAME, documentație, teste, salvări QA, laboratoare, workflow-uri GitHub, indexul istoric sau fișiere de dezvoltare. CNAME rămâne neschimbat în repository-ul canonic. Nu există upload sau publicare implicită. Configurația OAuth publică existentă rămâne în inventar; autentificarea Drive pe staging nu a fost validată și necesită autorizare explicită.

```sh
# Din rădăcina repository-ului extras; destinația nu trebuie să existe.
node scripts/build-r25-10-27-staging.mjs . ../mfw-staging-25.10.27
node scripts/check-basic-project.mjs ../mfw-staging-25.10.27
node scripts/check-r25-10-6-worker.mjs /cale/repo-r25.10.26 ../mfw-staging-25.10.27
```

Verifică procedura și gate-urile din `docs/r25-10-27-staging-checklist.md`. Nu publica întregul ZIP de repository ca document root: el include fixture-uri sintetice și istoricul de dezvoltare.

## 6. Reproducerea testelor noi

Din repository, Node 22 și Python Playwright/Chromium disponibile:

```sh
npm test
node scripts/check-r25-10-25-compat.mjs /cale/MF-Football-World-R25.10.24-Repo-Complet.zip
node scripts/check-r25-10-27-career.mjs AND 27001 3 /tmp/mfw-accept/and
node scripts/check-r25-10-27-career.mjs ROU 27002 2 /tmp/mfw-accept/rou
node scripts/check-r25-10-27-career.mjs docs/r25-10-3-qa/fixture-AND-20.json 0 1 /tmp/mfw-accept/mature20
node scripts/check-r25-10-27-career.mjs docs/r25-10-5-qa/fixtures/and-50-input.json 0 1 /tmp/mfw-accept/mature50
node scripts/check-r25-10-27-storage.mjs /tmp/mfw-accept
python3 scripts/check-r25-10-27-browser.py . /tmp/mfw-accept/browser/report.json
python3 scripts/check-r25-10-5-update-ui.py . /tmp/mfw-accept/update-ui/report.json
python3 scripts/check-r25-10-27-loopback.py . /tmp/mfw-accept/loopback.json
```

Dovezi efective: `docs/r25-10-27-qa/`, inclusiv 4 rapoarte de carieră, salvări finale standard/compact, loguri, raport compat, capturi și JSON exportate, matricea UI, manifestul staging cu hash-uri și identitatea runtime. Rapoartele vechi rămân incluse. Timpurile locale depind de încărcarea mașinii și de execuțiile paralele.

## 7. Decizie de acceptare

Local: PASS. Staging: copia pregătită și verificată static/VM, **nu este găzduită**. Publicare: HOLD până la acceptarea explicită a proprietarului, testele Android fizic și desktop pe origine HTTPS separată, instalare/actualizare/offline, reluare după întrerupere, conflicte reale între taburi și verificarea backup/rollback. Accesibilitatea la scalare mare de text, RAM/FPS/baterie, quota reală, Drive și toate combinațiile de dispozitive nu sunt validate. Limitele sportive cunoscute .25 (Gibraltar, marje U20, reveniri în cupe) nu sunt rezolvate în acest patch; nu se introduce un al doilea motor. Exportă fiecare slot JSON înainte de update. Candidat rollback web .26 cu același format de salvare, fără downgrade la .24 după adoptarea .25; restaurarea backupului se face într-un slot liber. NEXT: acceptarea pe dispozitive fizice și staging HTTPS cu aprobarea proprietarului, apoi decizie explicită GO/NO-GO pentru publicare.
