# R25.10.29 — MFW Competition Center

**Candidat cumulativ nepublicat. PASS local pentru centrul de citire și navigare; HOLD pentru publicare.** Baza exactă este R25.10.28. Motorul unic R25.10.25 și formatul `mf-r25.10.25` rămân neschimbate. Nu se introduce o a doua carieră, un calendar paralel sau un motor alternativ.

## 1. Implementare efectivă

- Meniul Ligi devine Competiții. Cinci intrări: Naționale, Continentale, Mondiale, Calendar, Lume. Pentru o competiție: Clasament/Tablou, Meciuri, Calificări, Mai multe; ultimul grupează Prezentare, Statistici, Istoric și Regulament. Selector compact de tip competiție, asociație/continent, sezon și divizie, după caz. Se păstrează calendarul, înscrierea, explorarea cluburilor și acțiunile sportive originale. Comenzile principale au minimum 44 px înălțime în viewport-urile verificate; conținutul se derulează independent. RO/EN, opt teme; celelalte ecrane nu sunt redesenate.
- `js/r23-career.js`: `competitionLeague` și `competitionCups`, modele de citire detașate. `fastResults` separă rezultatele statistice externe de agregarea `standings`, fără modificarea formulei sau ordinii RNG. `foreignRanked` returnează și rezultatele folosite deja la clasament. Proiecția externă este deterministă și sincronizată cu sezonul activ; nu consumă RNG-ul carierei. Replay extern istoric acceptat numai când întregul clasament reconstituit coincide cu cel arhivat. Această verificare nu dovedește persistența individuală a scorurilor istorice; sursa rămâne replay.
- `js/r23-manager-ui.js`: render, alegere, navigare, focus, redirecționare a legăturilor contextuale, reutilizarea comenzilor existente. Nivelul național nu confundă supercupa internă cu supercupa europeană. Competițiile mondiale sunt exclusiv între cluburi. `css/r23-manager.css`: workspace compact cu controale fixe și scroll în conținut.
- Release web .29; inventarul PWA regenerat. `js/r23-match.js`, calendarul autoritar, modulul de competiții, codec-ul, economia și sesiunea locală sunt identice cu .28. Nu este necesară migrare de format pentru .29.

## 2. Surse de date și limite

| Competiție / sursă | Date disponibile |
|---|---|
| Seniori, liga activă | Clasament, program pe etape, scoruri confirmate, statistici înregistrate ale lotului managerului |
| U20, activ și arhivat | Clasamente și rezultate persistente, statistici disponibile ale juniorilor managerului; fără calificări U20 fictive |
| Naționale inactive | Membri; clasament final dacă există arhivă; fără scoruri individuale neînregistrate |
| Ligi externe curente | Aceeași simulare statistică sincronizată care produce clasamentul existent; program, rezultate calculate și viitoare fără scor |
| Ligi externe istorice | Clasament arhivat; replay al etapelor numai dacă tabelul complet coincide; altfel meciuri indisponibile |
| Cupe | Tragere confirmată, meciuri și rezultate din edițiile carierei și turneele reținute ca surse de calificare; penalty-uri și câștigător |
| Calificări | Zone de promovare/retrogradare și cote D1 existente; poziții provizorii vs clasament final, participanți confirmați numai din tragere; nu se calculează garantarea matematică înainte de final |
| Statistici | Totaluri de meciuri/goluri/egaluri sau penalty-uri; statistici individuale limitate la datele persistate ale clubului managerului; nu există clasament global de marcatori sau pase decisive inventate |

Nu sunt disponibile toate edițiile cupelor externe, toate ligile U20 externe sau scorurile istorice seniori care nu au fost salvate. Calendarul rămâne calendarul actual al carierei, nu un calendar global persistent pentru toate cluburile. Navigarea nu creează rezultate sportive. Cota de calificare nu este o înscriere confirmată.

## 3. Separarea formatelor sportive

Active: campionat seniori, U20, Cupa Națională (8 cluburi, formatul simplificat existent), Liga de Elită / Cupa Federațiilor / Cupa Orizont, Supercupa Europei, cupe regionale principale și Cupa Mondială a Campionilor de 8 cluburi. Cupele existente au meci unic, penalty-uri dacă egal după 90 de minute, fără prelungiri. Regulile de calificare din D1 rămân nemodificate.

În proiect, marcate explicit și fără acțiune de joc: Supercupa Națională (campioană vs câștigătoarea cupei, vicecampioană dacă dublă), Cupa Intercontinentală anuală (6 câștigători continentali), Campionatul Mondial al Cluburilor la 4 sezoane (32 cluburi, 8 grupe, optimi). Acestea sunt propuneri MFW inspirate de realitate, nu replici ale competițiilor reale sau formate implementate. Cotele, calendarul, arhivele și guvernanța sportivă urmează a fi dezvoltate. Vezi `docs/r25-10-29-competition-architecture.md`.

## 4. Validare locală

| Probă | Rezultat | Dovezi în `docs/r25-10-29-qa/` |
|---|---|---|
| Regresie funcțională | 267/267, inclusiv 4 teste noi | regression-final.log |
| Static essentials | 4/4, 72 digesturi PWA | regression-final.log |
| Model de citire | 174 divizii verificate; 171 cu rezultate/program proiectat ori activ, 3 cu membri; 19 divizii externe arhivate reconstituite | dedicated.log |
| Cupe și U20 | 4 cupe, 22 rezultate și 6 surse de calificare; U20 arhivat | dedicated.log |
| Compatibilitate cu arhiva exactă .28 | 73 comenzi, 75 stări identice, 150 restaurări standard/compact; 122 meciuri seniori, 122 U20 și 22 cupe | compat.json, compat.log |
| Chromium | 34 grupe PASS; 19 geometrii (10 comenzi principale verificate fiecare); 8 teme, RO/EN; 667×280, 732×292, 844×390 și 1366×768; 0 erori JS capturate | browser/report.json, browser.log |
| Service Worker VM | 11/11 | worker.log |
| Identitate fișiere runtime | vezi runtime-identity.json | runtime-identity.json |

Compatibilitatea: două etape ROU, o carieră GIB de 22 etape, Cupa Națională, Liga de Elită, Supercupa Europei și Cupa Mondială a Campionilor, trecere în sezonul 2. Pentru a exercita toate căile de cupă, GIB pornește dintr-un lot QA întărit (atribute 90, potențial 95); scorurile provin din comenzile normale, nu sunt injectate. Nu este un eșantion de echilibru sportiv. Stările standard sunt identice octet cu octet cu arhiva .28, inclusiv după fiecare comandă. Testele Chromium folosesc fișierele runtime injectate, stocare sintetică și touch emulat, nu o PWA instalată. Navigarea verificată păstrează cele trei salvări byte cu byte. Capturile sunt din jocul de test, nu machete.

## 5. Reproducere

```sh
npm test
npm run test:competition-center
node scripts/check-r25-10-29-compat.mjs /cale/MF-Football-World-R25.10.28-Repo-Complet.zip /tmp/mfw129-compat
python3 scripts/check-r25-10-29-browser.py . /tmp/mfw129-browser/report.json /tmp/mfw129-compat
node scripts/check-r25-10-6-worker.mjs /cale/repo-r25.10.28 .
```

Necesită Node, Python Playwright și Chromium local pentru testele UI, plus arhiva exactă anterioară pentru comparație. Testele nu publică nimic. Probe Android fizic, HTTPS, PWA instalată și performanță reală rămân deschise; blocarea HTTP în mediul Chromium documentată în .28 nu este retestată aici. Nu declara acceptare globală sau fizică.

## 6. Predare și NEXT

Exportă JSON pentru fiecare slot înaintea actualizării. Păstrează arhiva .28 pentru rollback; nu amesteca resursele web între release-uri. Codex trebuie să primească repository-ul complet, nu staging-ul redus. HANDOVER.md păstrează istoricul. Livrare: ZIP cumulativ, raport MD și HANDOVER.docx (identic cu fișierul din repo).

**NEXT .30 — Domestic Competition Governance & Super Cup.** Implementare sportivă a Supercupei Naționale, calificarea din cupă și evidența edițiilor interne; reguli versionate, calendar unic și testare de carieră. Apoi guvernanța continentală și mondială conform arhitecturii țintă. Fără publicare sau merge fără aprobare.
