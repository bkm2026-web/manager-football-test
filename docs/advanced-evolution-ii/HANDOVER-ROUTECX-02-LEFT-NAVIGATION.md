# ROUTECX-02 — Audit și corectare meniuri laterale

Data: 15 decembrie 2026. Repository: `bkm2026-web/manager-football-test`, ramura `Test`.
Bază verificată: `134d5ebb7eb9022af5d91679cea5d188e3d77937`.
Release PWA: sufix `-routecx01-routecx02`.

## Cererea și problemele reproduse

Proprietarul a cerut continuarea auditului, cu prioritate pe meniul din stânga pe desktop. Captura de referință arată și un buton Domestic cu un fundal suplimentar în interiorul selecției.

Auditul a confirmat patru probleme:

1. În meniul principal desktop, stilul DSK adăuga padding și mărea fontul față de referința Match. Eticheta `Competitions` se rupea în mijlocul cuvântului.
2. În Club, selectorul lățimii comune căuta doar un descendent, deși atributul era pe ecranul însuși. Lățimea rămânea 109,27 px la 1366 px și 130 px la 1920 px, în loc de 116,11 și 144 px. Această problemă produsese eșecul celor opt profiluri desktop în CI anterior.
3. În Competiții, un stil istoric aplica fundal, înălțime minimă și umbră etichetei din interiorul butonului. Se suprapunea peste noul stil al butonului, iar unele etichete erau scurtate.
4. Meniurile interioare pentru pregătirea echipei și profilul jucătorului aveau prea puțin loc lângă pictogramă. `Team preparation`, `Attributes`, `Development` și unele etichete RO se rupeau în mijlocul cuvintelor.

## Modificări

- `css/mfw-desktop-cx.css`: padding și font de 13 px aliniate la meniul Match existent; etichete întregi; selectorul Club corectat; etichetele Club/Finance se pot împărți la spații.
- `css/mfw-route-cx.css`: etichete de competiții fără fundal sau umbră proprie; secțiunea selectată are fundal discret și contur, categoria selectată are accent lateral; meniul mobil primește spațiul necesar numelor complete.
- Meniurile native de detalii, când sunt extinse, folosesc 156–180 px pe desktop și 128–144 px pe landscape scund. Meniul restrâns păstrează lățimea de 52 px. Etichetele se împart la spații.
- `scripts/check-mfw-cx-final.py`: auditul verifică efectiv textul și conturul butoanelor, cuvintele întregi, lipsa unui fundal dublu și o singură selecție în fiecare grup. Parcurge meniul din stânga: My season, Calendar, Competitions, cele trei categorii și cele trei tipuri de calendar. Verifică și meniurile interioare extinse.
- Corectată variabila locală de audit care suprascria funcția `section()`. Navigarea din teste folosește în continuare controalele vizibile.
- Meniurile unui dialog sunt enumerate după proprietarul DOM real. Cele patru facilități Campus și acțiunile Projects/Staff sunt obligatorii în fixture; nu se mai omit în tăcere controale lipsă. Serviciile rămân în dialogul stadionului, nu sunt tratate ca o a cincea clădire.
- `index.html`, `start.html`, manifest și inventarul service worker actualizate pentru livrarea noilor stiluri.

Nu există modificări de JavaScript runtime, motor sportiv/economic, comenzi sau format de salvare. Nicio promovare în producție.

## Dovezi executate

### Regresie și verificări vizuale focalizate

- `npm test`: **485/485 PASS**, plus cele patru grupe statice; rulare pe stilurile finale.
- 28 capturi de ecrane principale: 21 în tema Compact la 1366×768, 1920×1080 și 812×369, plus șapte în Classic la 1366×768. Verificată vizual navigarea principală, Competiții, Club, Lot, Transferuri și Finanțe.
- **36 stări ale meniurilor interioare extinse**, pentru 1366×768 EN, 1920×1080 RO, 732×292 EN și 812×369 RO: două pagini Team, trei Finance și patru Player Profile per profil.
- **152 etichete verificate**: niciun cuvânt rupt, text în interiorul butoanelor, fără derulare sau tăiere în meniul lateral. Zero erori JavaScript; salvările identice la navigare.
- Capturile Match înainte/după sunt identice octet cu octet la 1366, 1920 și 812 px. Hash-urile sunt păstrate în [detail-navigation.json](qa-routecx-02/detail-navigation.json).

### Audit integrat

Traseele Home: **2/2 PASS**, cu **67 de opriri pe mobil și 67 pe desktop**, inclusiv cele nouă carduri, submeniurile Competiții și detaliile native. Verificarea strictă a etichetelor și carierele identice octet cu octet au trecut. [Raport](qa-routecx-02/home-routes.json).

Matricea integrată finală: **16/16 PASS**, opt teme pe mobil și desktop, RO/EN, **128 de verificări ale ecranelor principale**, zero erori JavaScript. Navigarea principală desktop păstrează stilul Match în toate cele opt teme. Ținta de conținut util: **24/24** observații mobile, minimum **83%**; **16/16** observații desktop pentru listă plus profil. [Rezumat](qa-routecx-02/summary.json); [raport integral comprimat](qa-routecx-02/cx-final.json.gz).

Au rămas șapte semnale ale observatorului pasiv, în detalii de antrenament și pe acțiunea de piață din adversar. Acestea nu sunt erori JavaScript. Verificarea focalizată a demonstrat că butoanele jucătorilor ascunse în `<details>` închis păstrează dreptunghiuri DOM, deși `checkVisibility()` este fals. Deschiderea reală, derularea și click pe ultimul jucător funcționează; cele trei salvări rămân identice. [Dovadă](qa-routecx-02/training-disclosure.json). Acțiunea din adversar este accesată prin click real în auditul desktop, fără forțare; Match nu a fost modificat.

## Reproducere

```bash
npm run pwa:generate
npm test
MF_CHROMIUM=/cale/catre/chromium python3 scripts/check-mfw-cx-final.py . /tmp/mfw-routecx02/report.json
```

Testele folosesc Chromium 158.0.8127.0 cu runtime injectat, resurse locale și cariere sintetice. Navigarea folosește click/tap reale; nu se modifică salvările utilizatorului. Emularea landscape nu certifică un Android fizic, instalarea PWA sau actualizarea pe telefon. Observațiile pasive de clipping rămân diagnostice și trebuie investigate; aserțiunile explicite de geometrie și navigare decid rezultatul.

## Continuare

Păstrează Match ca referință aprobată. Extinde auditul numai pe probleme reproduse din paginile reale și pe feedbackul proprietarului. Nu declara toate combinațiile de dispozitive sau toate stările jocului certificate din această matrice limitată.
