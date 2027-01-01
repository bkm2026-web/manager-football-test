# R25.10.12 — Transfer Market & Scouting Evolution

**Candidat cumulativ nepublicat** · 11 decembrie 2026 · Bază exactă: ZIP R25.10.11 furnizat. Etapa 4/6 din Advanced Gameplay Evolution; cele 10 milestone-uri Advanced originale nu sunt renumerotate și nu se schimbă domeniul lor.

## 1. Mecanici implementate

### Negocieri în mai multe runde

- Piață > Negocieri: birou persistent pentru maximum opt propuneri simultane. Pentru o achiziție, semnarea unui liber de contract sau o vânzare, managerul alege jucătorii, modul de transfer, taxa, salariul și durata contractului (unde se aplică), apoi trimite propunerea. Propunerea nu rezervă bani, nu înscrie jucătorul, nu consumă o tranzacție și nu avansează timpul sportiv.
- Contraoferta este deterministă: sistemul utilizează limitele existente ale clubului, capacitatea financiară și pragurile salariale. O rundă de concesii mută fiecare procent neagreat cu cel mult 5 puncte procentuale spre o combinație acceptabilă. Pot exista până la cinci runde în alegerile curente. Dacă termenii inițiali sunt acceptabili, prima rundă este deja agreată. Managerul acceptă următoarea rundă, renunță sau confirmă numai când condițiile sunt agreate. O propunere imposibilă chiar la pragul acceptabil este refuzată fără modificarea salvării.
- Biroul afișează identitatea jucătorului, clubul, intrarea și ieșirea din lot, durata contractului și valorile monetare curente/contraofertei în moneda selectată. Confirmarea revalidează cotația, apartenența, disponibilitatea, limitele lotului, suma, finanțele și termenii. Se reutilizează operația de transfer din R24/R25, fără motor economic paralel. Se înregistrează în tranzacția confirmată și ID-ul negocierii, numărul de runde și procentele inițiale; condițiile finale rămân în `deal.negotiation` și `deal.terms`.
- Propunerile expiră la schimbarea zilei sportive, închiderea ferestrei, începerea unui meci sau confirmarea oricărei alte tranzacții. Anularea tuturor celorlalte propuneri la decontarea unei tranzacții este deliberat conservatoare: nu există rezervări de jucători sau fonduri și nu se reutilizează oferte posibil devenite invalide. Dacă o cotă sau proprietatea devine nevalidă, propunerea este eliminată; dacă alte condiții se schimbă, o rundă sau confirmarea poate fi refuzată. Se poate anula și iniția o nouă propunere.

### Oferte concurente

- Pentru un jucător vandabil, până la trei cluburi AI din eșalonul activ, selectate în ordinea criteriului existent de nevoie sportivă, pot avea oferte. Fiecare are cotație legată de club și plafon în funcție de calitatea înlocuitorului și bugetul real. Managerul selectează cumpărătorul din profilul de vânzare; poate păstra propuneri distincte pentru același jucător și cluburi diferite înainte de a alege.
- Confirmarea unui cumpărător alternativ execută transferul către clubul respectiv, înregistrează proprietatea și contractul în conturile existente, actualizează soldul managerului și soldul AI în sensuri opuse. Se păstrează restricțiile de revânzare, înlocuire, împrumut și eligibilitate. Nu există ofertă fictivă fără contraparte din lotul activ.

### Căutare cu incertitudine și talente

- În Scouting > Descoperă jucători, filtrul de club include Toate cluburile și Talente U23 și absolvenți, pe lângă filtrele existente. Căutarea din divizia activă și lista liberilor utilizează intervale OVR cuantizate (lățime nominală 10, 6 după observare terminată, 3 după raport detaliat terminat în sezonul curent), nu valoarea exactă în rândul de descoperire. Sortarea folosește mijlocul intervalului. Limitele sunt 15–95; intervalele pot fi mai mici la margini. Rapoartele plătite existente păstrează costul, durata, capacitatea și estimarea potențialului. Raportul în lucru nu îngustează intervalul și nu dezvăluie potențialul.
- Absolvenții academiilor existenți în loturile seniorilor sau pe lista liberilor sunt marcați după ID și pot fi monitorizați/transferați numai conform regulilor existente. Pentru noii absolvenți AI după activare se păstrează potențialul U20 în `marketBasic.potential` la promovare și se plafonează progresul senior AI la potențialul cunoscut. Identitatea și contractul senior rămân aceleași; la o semnare ulterioară în clubul managerului profilul senior folosește mecanismul existent de restaurare a potențialului. Potențialul absolvenților istorici anteriori activării nu este reconstruit artificial.

## 2. Arhitectură și compatibilitate

| Fișier | Responsabilitate |
|---|---|
| `js/r24-market.js` | `marketEvolution.version:1`, openingDay, serial, threads; cotații, concesii, validare, alternative de cumpărare, audit în deal, proiecția scouting. |
| `js/r23-career.js` | Migrare la limită sigură, format portabil, rutarea comenzilor, decontare prin același flux senior, potențialul absolvenților. |
| `js/r24-core.js` | `market-propose`, `market-counter`, `market-cancel`, `market-confirm`; fapte de domeniu și registrul existent `market.deal`. |
| `js/r23-manager-ui.js` | Birou de negocieri RO/EN, profilul de ofertă, cumpărător selectabil, estimări și filtre scouting; preview financiar la confirmare. |
| `index.html`, `start.html`, `manifest.webmanifest`, `sw.js` | Release comun și inventar SHA-256 pentru 72 active. |

Formatul nou este **`mf-r25.10.12`**. Migrarea este automată doar în `ready`, fără cupă deschisă, după ce modulele necesare sunt active. Citirea salvărilor vechi nu le rescrie. În testele de migrare efectuate, toate celelalte câmpuri rămân identice (în afara reviziei și markerului nou). Un meci început pe format anterior rămâne pe regulile sale. Cititorul exact R25.10.11 refuză explicit formatul nou; **exportă backup JSON înainte de continuare**. Codec-ul, sloturile și motorul spațial/U20 rămân comune. Validarea verifică structura negocierilor, serialele, ziua, cotația și concesiile; validarea decontării verifică din nou regulile comerciale. Nu este mecanism criptografic antitrișare.

## 3. Dovezi și validare

| Probă executată pe R25.10.12 | Rezultat |
|---|---:|
| Regresie funcțională `npm test` | 204/204 |
| Verificări statice și inventar PWA | 4/4; 72 active |
| Teste dedicate pieței (incluse în cele 204) | 7/7 |
| Compatibilitate cu sursa exactă R25.10.11, AND și ROU | 12 stări, 24 restaurări standard/compact; 6 migrări, 6 amânate |
| Carieră naturală AND, absolvenți | 2 sezoane; 7 observații de absolvenți activi în căutare; potențial și contracte verificate |
| Service worker VM, baza exactă .11 | 11/11 |
| Chromium local | 8/8 grupe; 16/16 geometrii (8 teme × 2 configurații) |

Dovezi: `docs/r25-10-12-qa/regression.log`, `market-tests.log`, `compat.json`, `worker.log`, `browser.log`, `browser/report.json` și capturile locale. Testele folosesc loturi generate determinist; nu reprezintă certificare de distribuție. Arhivele istorice anterioare R25.10.11 nu au fost furnizate separat pentru această rundă; rezultatele istorice din repo rămân documentate, nu sunt prezentate drept retestate.

În testul dedicat, o propunere salarială de 90% pentru un contract de un sezon a parcurs 5 runde până la 110%. Înainte de confirmare: registrul financiar, lotul și RNG-ul sunt identice. Achiziția plătită și vânzarea către cumpărătorul alternativ au o singură decontare și actualizează contractul/proprietatea corect. Au fost probate cotația altui club, cotația expirată, bugetul insuficient, refuzul confirmării premature, comanda duplicată, anularea, expirarea în timpul etapei, restaurarea compactă și modificări nevalide ale stării/auditului.

### Impact asupra salvărilor

Lungimi locale (caractere JavaScript; formatul compact este ASCII) ale salvării generate la deschiderea carierei (seed 42), înainte și după migrare și cu opt propuneri simultane, fără tranzacții confirmate:

| Țară | .11 standard / compact | .12 gol standard / compact | .12 opt propuneri standard / compact |
|---|---:|---:|---:|
| Andorra | 256.465 / 62.642 | 256.546 / 62.722 | 259.067 / 63.450 |
| România | 822.133 / 198.762 | 822.214 / 198.842 | 824.737 / 199.570 |

Costul de stocare al markerului gol este de aproximativ 80 caractere; opt propuneri adaugă aproximativ 0,8 kB compact față de baza .11 în aceste scenarii. Mediana locală pentru citire + migrare, 5 repetări: 9,58 ms AND și 23,01 ms ROU (execuție Node în mediul de test, fără extrapolare la dispozitive). Worker VM: 556.170 B de update față de 4.874.028 B inventar integral, 7 cereri de update în scenariul simulat. Nu sunt măsurători de rețea reală.

### Comenzi de reproducere

```sh
npm test
npm run test:market-evolution
npm run test:market-browser
npm run test:market-compat -- /cale/catre/R25.10.11-extras
node scripts/check-r25-10-6-worker.mjs /cale/catre/R25.10.11-extras .
npm run pwa:generate
```

## 4. Limite și decizii de implementare

- Concesii determinate de praguri, nu agenți autonomi cu preferințe, negocieri asincrone sau licitații dinamice. Cumpărătorii concurenți există pentru vânzări ale managerului, nu pentru toate tranzacțiile AI/AI ori pentru achiziții disputate de alte cluburi. Maximum trei alternative afișate. Nu se introduc comisioane de agent, bonusuri contractuale noi sau schimburi internaționale persistente.
- Biroul de negocieri este fluxul UI pentru semnări permanente; comenzile directe `market-buy`, `market-free`, `market-sell` rămân suportate la nivel de domeniu, pentru compatibilitate cu clienții/testele existente. Împrumuturile și prelungirile păstrează mecanicile .11.
- Intervalul OVR din căutare este o aproximație deterministă; profilul ofertei păstrează atributele și OVR-ul cunoscute anterior. Rapoartele sunt datate; nu se introduce un sistem de mascare integrală a tuturor atributelor. Filtrul talentelor include U23 și absolvenți seniori eligibili din piața locală, nu transferuri de juniori U20 ori scouting global persistent. Potențialul este păstrat pentru viitorii absolvenți, dar AI nu are profil de dezvoltare senior echivalent cu al managerului.
- Simulările și probele browser nu demonstrează echilibrul tuturor țărilor, performanța pe zeci de sezoane, instalarea PWA reală, offline pe dispozitiv fizic, Android, baterie, memorie sau FPS. Nu s-a publicat, nu s-a făcut merge, nu s-a creat APK sau integrare Drive nouă.

## 5. Continuare

R25.10.13 — World, Economy & Staff Evolution: aprofundarea lumii persistente, economiei comune și staffului, fără duplicarea registrelor, contractelor ori codec-ului. R25.10.14 — integrare și echilibrare. Păstrează cele zece milestone-uri Advanced originale, versiunile cumulative și compatibilitatea documentată. Livrează întotdeauna ZIP complet, raport MD și HANDOVER.docx separat și inclus în repo; păstrează istoricul HANDOVER.md. Nicio publicare sau merge fără aprobarea proprietarului.
