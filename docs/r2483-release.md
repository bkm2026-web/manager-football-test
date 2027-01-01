# R24.8.3 — Unified Basic, Economic Balance, AI Contracts & Sanctions

Candidat nepublicat. Bază exactă: `MF-Football-World-R24.8.2-Candidat.zip`, SHA-256 `3d17385400791763429b6563f749ef6f57e85ca508491b02802124e2c821612f`. Niciun acces la repo live sau date reale. Arhiva este baza de dezvoltare, nu un commit Git. Două puncte de aprobare, conform deciziei proprietarului. Nu se reintroduc migrările istorice și gate-urile eliminate. 

## 1. Un singur Basic pentru carierele noi

Formularul nu mai conține selectorul de reguli sau etichete de versiune. Toate extensiile Basic sunt activate de la fondare: calendar, finanțe, lot, piață, competiții, club, manager, lot variabil, contracte și înscrieri. Se păstrează modelul sportiv calibrat din R24.7C. Preferința de temă, limba și moneda rămân independente; cele opt teme, layoutul compact și tema implicită nu sunt schimbate. Selectorul Standard/Compact din restaurare este strict format de stocare, nu mod de joc. `mf-r24.8.3` este format intern pentru carierele noi; nu se deschide în versiuni mai vechi. Carierele existente păstrează propriile reguli și progresul, fără conversie sau reducere retroactivă a soldurilor/contractelor. Restartul unei cariere existente păstrează ediția ei. Pentru noile reguli se fondează o carieră nouă.

## 2. Punctul de aprobare: economie și contracte AI

| Parametru | R24.8.2 calibrat | Basic unificat |
|---|---:|---:|
| Venit suport / 30 zile | 1.500 | 1.100 EUR |
| Operațiuni / 30 zile | 1.500 | 1.500 EUR |
| Bilet | 3 | 2 EUR |
| Sponsor local / 30 zile | 400 + 3 × reputație | 250 + reputație |
| Sponsor performanță / 30 zile | 200 + 2 × reputație | 125 + reputație |
| Bonus victorie sponsor performanță | 250 | 125 EUR |
| Premiu clasament | 1.000 + 500 × (cluburi − loc) | 500 + 200 × (cluburi − loc) |
| Încasare vânzare | 70% din valoare | 50% |
| Taxă împrumut ieșire | 10% | 5% |
| Taxă împrumut intrare | 10% | 10% |
| Rezervă operațională | 1.500 | 1.500 EUR |

Suportul include doar completarea necesară costului operațional minim la sold foarte mic: max(1100, 1500 − sold înaintea încasării). Nu elimină obligațiile salariale, care pot rămâne restante. Condiția de revânzare liber după un sezon încheiat și 900 de minute de campionat rămâne. Nu se schimbă formulele de scor. Valorile sunt parametri de design ai candidatului, nu valori impuse de proprietar.

AI: toate cluburile din țara carierei (inclusiv diviziile inactive) au loturi și contracte persistente la fondare, testate în toate cele 79 de asociații. Contracte inițiale/noi pe 2–3 sezoane, salariu fix la semnare între 10 și 48 EUR/30 zile, reînnoire automată la expirare, înlocuitor temporar la împrumutul de intrare până la finalul sezonului. Schimbarea permanentă a clubului schimbă angajatorul. Contractele active păstrează salariul și termenul, inclusiv împrumuturile; salariul jucătorului împrumutat este plătit de beneficiarul împrumutului. Clubul AI are încasări simplificate per 30 zile max(330, round(rating × 9 + 85)) și grant sezonier allocation/12 în loc de /4. Jurnalul lunar de scadențe/achitări și restanțe se reconciliază cu fondurile și tranzacțiile; disponibilul pentru transfer scade cu restanțele. Nu se creează bani prin transferuri sau plăți fictive. În UI oferta arată contractul actual AI separat de salariul oferit la recrutare.

Limite asumate: nu există negociere completă AI, contabilitate integrală pentru toate cheltuielile clubului sau contracte individuale ale tuturor ligilor străine; acestea rămân proiecții. Se păstrează contractele curente și totalurile lunare, nu arhiva completă individuală a tuturor contractelor trecute. AI poate acumula fonduri și nu există insolvență automată. Nu este dovada echilibrului universal.

### Rezultate comparative

| Scenariu | R24.8.2 (reguli calibrate) | Basic unificat | Reducere sold |
|---|---:|---:|---:|
| Andorra, activ, 5 sezoane | 116.485 EUR | 47.829 EUR | 58.94% |
| Gibraltar, revânzări, 5 sezoane | 136.599 EUR | 75.076 EUR | 45.04% |
| Canada, pasiv, 5 sezoane | 92.530 EUR | 44.502 EUR | 51.91% |
| Andorra, activ, 25 sezoane | 479.110 EUR | 97.045 EUR | 79.74% |
| Canada, pasiv, 15 sezoane | 232.015 EUR | 55.039 EUR | 76.28% |

Perechi cu aceeași asociație, seed și politică, fără modificare sintetică a soldului. Controlul rulează aceeași sursă cu marcajul nou dezactivat; paritatea cu arhiva R24.8.2 este probată separat. Rezultatele sportive și deciziile oferite pot diverge, deci efectele nu sunt atribuibile unei singure formule. Rezultatele sunt ale modelului lunar final, nu cifrele preliminare ale prototipului anual.

55 sezoane noi distincte pe patru trasee (AND25, GIB5, CAN15, ROU10), 45 sezoane de control distincte, 120 sezoane executate incluzând prefixele de 5 sezoane repetate. Prefixele sunt identice și nu sunt numărate de două ori în totalul distinct. 5.072 comenzi noi, 3.936 control; 982 restaurări la minutul 15 și 110 checkpoint-uri standard/compact pe traseele noi distincte. 7.453.204 EUR salarii AI plătite însumat în traseele noi distincte (total al simulărilor separate, nu o singură economie). Restanțe AI și manager zero la checkpoint-urile anuale verificate, nu garanție pentru orice situație; o probă sintetică separată demonstrează restanța la fonduri insuficiente. Sold ROU10 54.796 EUR. Excedentul este redus substanțial, nu eliminat; nu se promite echilibru pentru orice seed/strategie. 

## 3. Punctul de aprobare: politica sancțiunilor

Politica Basic propusă și implementată, în așteptarea acceptării proprietarului:

- Cartonaș roșu: o suspendare de un meci în categoria competițională respectivă (campionat, cupă națională, internațional). Nu se introduce acumularea galbenelor între meciuri.
- Sancțiunile neexecutate urmează fotbalistul la revenirea din împrumut și între sezoane cât timp rămâne în loturile modelate. Nu se șterg la schimbarea sezonului. Dacă jucătorul iese definitiv din loturile modelate (de exemplu, pensionare sau eliberare), nu se păstrează o sancțiune orfană.
- Cel mult o restricție activă pe post, pentru protejarea formațiilor și a lotului minim. Accidentarea are prioritate; dacă fotbalistul accidentat are și suspendare în categoria curentă, aceasta se poate executa în același meci. Restul suspendărilor sunt puse în coadă și activate succesiv determinist. O suspendare din altă competiție nu blochează coada curentă. Fotbalistul aflat în coadă și neactivat este eligibil dacă nu are altă restricție și este înscris. Nu se confundă această regulă cu suspendarea strictă instantanee din fotbalul real.
- Numai un meci efectiv disputat în categoria respectivă consumă o suspendare activă; pauza din calendar nu o consumă. Jucătorul suspendat nu trebuie înscris ca să execute sancțiunea în meciul efectiv al clubului. Cupele AI simulate pe tururi urmează aceeași activare. Ligile inactive sunt proiectate, nu simulate meci cu meci; nu se inventează executări. 

Nu se relaxează accidentările pentru a crea eligibilitate: două accidentări simultane pe același post rămân conflict defensiv. Limita calendarului natural R24.8 rămâne valabilă. Probe controlate: competiții diferite pe același post, înscriere, bye, revenire a două sancțiuni pe același post și executarea succesivă. Politica este o decizie de design a candidatului, nu un regulament oficial sau decizie deja aprobată de proprietar.

## 4. Verificări

- Static 419/419; regresie țintită finală 333/333 (11 noi incluse), Node 22.16.0. Nu s-au rulat migrări istorice.
- Fondare 79/79 asociații, contracte pentru toate cluburile domestice, format portabil verificat. Compatibilitate curentă: 39 trasee × variante de carieră, 195 comenzi byte-identice cu R24.8.2, citire încrucișată standard/compact a carierelor fără marcajul nou. Nu este o suită de migrări.
- Chromium izolat 7/7 verificări, zero erori de pagină: formular RO 390 px/EN 1440 px, 8 teme, contract AI și sancțiuni, switch în meniul principal, minut 15→30, stocare compactă. Stocare sintetică, scripturi injectate, nu PWA/telefon fizic; aceste limite nu sunt condiții suplimentare de aprobare.
- Motorul de meci, catalogul, codec-ul, CSS-ul și identitatea vizuală rămân neschimbate. Inventar PWA regenerat, fără publicare. `docs/r2483-qa/` conține datele, scripturile sunt în `scripts/`, noile teste în `tests/r2483-unified.test.mjs`.

Reproducere: `npm run pwa:generate`, `npm run check:static`, `npm run test:basic`, `node scripts/check-r2483-compat.mjs /cale/R24.8.2 docs/r2483-qa/compat.json`, `python scripts/check-r2483-browser-isolated.py . docs/r2483-qa/browser.json`. Simulare: `MFW_UNIFIED=1 node scripts/check-r2483-long.mjs /tmp/and.json AND 2026 25 calibrated active terms`; omiterea MFW_UNIFIED rulează controlul. Simulările GIB seed17 flip, CAN seed42 passive și ROU seed2917 active, toate calibrated/terms.

**Verdict:** ambele puncte au implementare și dovezi, sunt prezentate pentru aprobarea proprietarului. Nu se adaugă alte puncte de aprobare. Nu se declară contractul istoric Basic 1.2 integral demonstrat; matricea 19 D /25 P /2 N este referință istorică, nu gate curent. Nicio publicare fără acord explicit.
